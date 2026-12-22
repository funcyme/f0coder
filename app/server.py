"""Lokalny serwer: source/target audio + opcjonalny CSV pitch, podgląd vocodera z buforem."""

from __future__ import annotations

import asyncio
import base64
import logging
import math
import tempfile
import threading
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.engine import PREVIEW_SEGMENT_SEC, SPEC_FMAX, SPEC_FMIN, SR, VocoderEngine, load_audio, wav_bytes
from app.pitch import BACKENDS, DEFAULT_BACKEND, PitchExtractor, normalize_backend, pitch_csv_bytes

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("vocoder")
STATIC = Path(__file__).resolve().parent / "static"
engine = VocoderEngine()
pitch_extractor = PitchExtractor()
sessions: dict[str, "SessionRecord"] = {}
session_order: list[str] = []
preview_jobs: dict[str, "PreviewJob"] = {}
render_jobs: dict[str, "RenderJob"] = {}
infer_lock = asyncio.Lock()
MAX_SESSIONS = 8
MAX_PREVIEW_JOBS = 24
MAX_RENDER_JOBS = 8


class SessionRecord:
    def __init__(
        self,
        prepared,
        target_y: np.ndarray,
        source_pitch_csv: bytes,
        target_pitch_csv: bytes,
        source_pitch_extracted: bool,
        target_pitch_extracted: bool,
        pitch_backend: str,
    ) -> None:
        self.prepared = prepared
        self.target_y = target_y
        self.source_pitch_csv = source_pitch_csv
        self.target_pitch_csv = target_pitch_csv
        self.source_pitch_extracted = source_pitch_extracted
        self.target_pitch_extracted = target_pitch_extracted
        self.pitch_backend = pitch_backend
        self.preview_gen = 0
        self.gen_lock = asyncio.Lock()


class PreviewJob:
    def __init__(
        self,
        session_id: str,
        offset: float,
        start: float,
        duration: float,
        gap_mode: str,
        hold_max_ms: float | None = None,
    ) -> None:
        self.id = uuid.uuid4().hex
        self.session_id = session_id
        self.offset = offset
        self.start = start
        self.duration = duration
        self.gap_mode = gap_mode
        self.hold_max_ms = hold_max_ms
        self.target_end = start + duration
        self.progress = 0.0
        self.message = "W kolejce"
        self.status = "queued"  # queued | running | ready | cancelled | error
        self.error: str | None = None
        self.chunks: list[bytes] = []
        self.chunk_starts: list[float] = []
        self.buffered_sec = 0.0
        self.audio_start = start
        self.created = time.time()
        self.lock = threading.Lock()

    def set_progress(self, value: float, message: str) -> None:
        with self.lock:
            if self.status in ("cancelled", "error"):
                return
            self.progress = float(max(0.0, min(1.0, value)))
            self.message = message
            if self.status == "queued":
                self.status = "running"

    def add_chunk(self, wav, chunk_start: float) -> None:
        data = wav_bytes(np.asarray(wav, dtype=np.float32))
        with self.lock:
            if self.status in ("cancelled", "error"):
                return
            self.chunks.append(data)
            self.chunk_starts.append(float(chunk_start))
            self.buffered_sec = float(chunk_start - self.start + (len(wav) / SR))
            self.status = "running"

    def snapshot(self) -> dict[str, object]:
        with self.lock:
            chunks_ready = len(self.chunks)
            return {
                "job_id": self.id,
                "status": self.status,
                "progress": round(self.progress, 4),
                "message": self.message,
                "error": self.error,
                "audio_start": self.audio_start,
                "target_sec": round(self.duration, 4),
                "buffered_sec": round(self.buffered_sec, 4),
                "chunks_ready": chunks_ready,
                "playable": chunks_ready > 0,
                "ready": self.status == "ready",
            }


class RenderJob:
    def __init__(
        self,
        session_id: str,
        offset: float,
        gap_mode: str,
        scope: str,
        start: float | None,
        duration: float | None,
        hold_max_ms: float | None,
        filename: str,
    ) -> None:
        self.id = uuid.uuid4().hex
        self.session_id = session_id
        self.offset = offset
        self.gap_mode = gap_mode
        self.scope = scope
        self.start = start
        self.duration = duration
        self.hold_max_ms = hold_max_ms
        self.filename = filename
        self.progress = 0.0
        self.message = "W kolejce"
        self.status = "queued"  # queued | running | ready | cancelled | error
        self.error: str | None = None
        self.data: bytes | None = None
        self.created = time.time()
        self.lock = threading.Lock()

    def set_progress(self, value: float, message: str) -> None:
        with self.lock:
            if self.status in ("cancelled", "error"):
                return
            self.progress = float(max(0.0, min(1.0, value)))
            self.message = message
            if self.status == "queued":
                self.status = "running"

    def snapshot(self) -> dict[str, object]:
        with self.lock:
            return {
                "job_id": self.id,
                "status": self.status,
                "progress": round(self.progress, 4),
                "message": self.message,
                "error": self.error,
                "filename": self.filename,
                "ready": self.status == "ready",
            }


class PreviewIn(BaseModel):
    session_id: str
    offset: float
    start: float = 0.0
    duration: float = 5.0
    gap_mode: str = "hold_last"
    hold_max_ms: float | None = None


class RenderIn(BaseModel):
    session_id: str
    offset: float
    gap_mode: str = "hold_last"
    scope: str = "full"  # full | preview
    start: float | None = None
    duration: float | None = None
    hold_max_ms: float | None = None


def _finite(name: str, value: float) -> None:
    if not math.isfinite(value):
        raise HTTPException(status_code=400, detail=f"{name} musi być liczbą.")


def _get_session(session_id: str) -> SessionRecord:
    record = sessions.get(session_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Nie ma takiej sesji. Wczytaj pliki ponownie.")
    return record


def _remember(session_id: str, record: SessionRecord) -> None:
    sessions[session_id] = record
    session_order.append(session_id)
    while len(session_order) > MAX_SESSIONS:
        old = session_order.pop(0)
        sessions.pop(old, None)


def _remember_job(job: PreviewJob) -> None:
    preview_jobs[job.id] = job
    if len(preview_jobs) > MAX_PREVIEW_JOBS:
        stale = sorted(preview_jobs.values(), key=lambda j: j.created)
        for item in stale[: max(0, len(preview_jobs) - MAX_PREVIEW_JOBS)]:
            if item.status in ("ready", "cancelled", "error"):
                preview_jobs.pop(item.id, None)


def _remember_render_job(job: RenderJob) -> None:
    render_jobs[job.id] = job
    if len(render_jobs) > MAX_RENDER_JOBS:
        stale = sorted(render_jobs.values(), key=lambda j: j.created)
        for item in stale[: max(0, len(render_jobs) - MAX_RENDER_JOBS)]:
            if item.status in ("ready", "cancelled", "error"):
                render_jobs.pop(item.id, None)


def _normalize_hold_max_ms(value: float | None) -> float | None:
    if value is None:
        return None
    if not math.isfinite(value) or value <= 0:
        return None
    return float(value)


def _downsample(times, freqs, max_points: int = 4000) -> tuple[list[float], list[float]]:
    n = len(times)
    if n <= max_points:
        return (
            [round(float(v), 6) for v in times],
            [round(float(v), 3) for v in freqs],
        )
    idx = [int(i * (n - 1) / (max_points - 1)) for i in range(max_points)]
    return (
        [round(float(times[i]), 6) for i in idx],
        [round(float(freqs[i]), 3) for i in idx],
    )


async def _load_models() -> None:
    try:
        await asyncio.to_thread(engine.ensure_loaded)
    except Exception:
        log.exception("Nie udało się wczytać modelu vocodera")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.model_task = asyncio.create_task(_load_models())
    yield


app = FastAPI(lifespan=lifespan)


async def _read_optional_upload(upload: UploadFile | None) -> bytes:
    if upload is None:
        return b""
    data = await upload.read()
    return data or b""


async def _resolve_pitch_csv(
    pitch_bytes: bytes,
    audio_path: Path,
    label: str,
    backend: str,
) -> tuple[bytes, bool]:
    if pitch_bytes:
        return pitch_bytes, False
    try:
        times, freqs = await asyncio.to_thread(pitch_extractor.extract_path, audio_path, backend)
        return pitch_csv_bytes(times, freqs), True
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=f"{label}: {exc}") from exc
    except (RuntimeError, ImportError) as exc:
        raise HTTPException(status_code=503, detail=f"{label}: {exc}") from exc
    except Exception as exc:
        log.exception("Ekstrakcja pitchu nieudana (%s)", label)
        raise HTTPException(status_code=500, detail=f"{label}: {exc}") from exc


@app.get("/api/status")
async def status() -> dict[str, object]:
    import onnxruntime as ort

    from app.engine import _preload_ort_cuda

    try:
        _preload_ort_cuda()
    except Exception:
        pass
    providers = list(ort.get_available_providers())
    return {
        "model_ready": engine.ready,
        "model_error": engine.error,
        "pitch_backends": list(BACKENDS),
        "pitch_default_backend": DEFAULT_BACKEND,
        "ort_providers": providers,
        "ort_cuda": "CUDAExecutionProvider" in providers,
    }


@app.post("/api/pitch/extract")
async def extract_pitch_csv(
    audio: UploadFile = File(..., description="Plik audio do ekstrakcji pitchu"),
    pitch_backend: str = Form(DEFAULT_BACKEND),
) -> Response:
    """Niezależna ekstrakcja F0 → CSV (bez sesji vocodera)."""
    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Plik audio jest pusty.")
    try:
        backend = normalize_backend(pitch_backend)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    suffix = Path(audio.filename or "audio.wav").suffix or ".wav"
    stem = Path(audio.filename or "audio").stem or "audio"
    tmp = tempfile.NamedTemporaryFile(suffix=suffix, delete=False)
    try:
        tmp.write(audio_bytes)
        tmp.close()
        try:
            times, freqs = await asyncio.to_thread(
                pitch_extractor.extract_path,
                Path(tmp.name),
                backend,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except (RuntimeError, ImportError) as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except Exception as exc:
            log.exception("Niezależna ekstrakcja pitchu nieudana")
            raise HTTPException(status_code=500, detail=str(exc)) from exc
    finally:
        Path(tmp.name).unlink(missing_ok=True)

    data = pitch_csv_bytes(times, freqs)
    filename = f"{stem}_pitch_{backend}.csv"
    log.info("ekstrakcja pitchu backend=%s frames=%s → %s", backend, len(freqs), filename)
    return Response(
        content=data,
        media_type="text/csv",
        headers={
            "Cache-Control": "no-store",
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


@app.post("/api/session")
async def create_session(
    source_audio: UploadFile = File(..., description="Source audio"),
    target_audio: UploadFile = File(..., description="Target audio"),
    source_pitch: UploadFile | None = File(None, description="Source pitch CSV (opcjonalny)"),
    target_pitch: UploadFile | None = File(None, description="Target pitch CSV (opcjonalny)"),
    pitch_backend: str = Form(DEFAULT_BACKEND),
) -> dict[str, object]:
    src_audio_bytes = await source_audio.read()
    tgt_audio_bytes = await target_audio.read()
    src_pitch_bytes = await _read_optional_upload(source_pitch)
    tgt_pitch_bytes = await _read_optional_upload(target_pitch)
    if not src_audio_bytes:
        raise HTTPException(status_code=400, detail="Plik source audio jest pusty.")
    if not tgt_audio_bytes:
        raise HTTPException(status_code=400, detail="Plik target audio jest pusty.")

    try:
        backend = normalize_backend(pitch_backend)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    src_suffix = Path(source_audio.filename or "source.wav").suffix or ".wav"
    tgt_suffix = Path(target_audio.filename or "target.wav").suffix or ".wav"
    src_tmp = tempfile.NamedTemporaryFile(suffix=src_suffix, delete=False)
    tgt_tmp = tempfile.NamedTemporaryFile(suffix=tgt_suffix, delete=False)
    try:
        src_tmp.write(src_audio_bytes)
        src_tmp.close()
        tgt_tmp.write(tgt_audio_bytes)
        tgt_tmp.close()
        src_path = Path(src_tmp.name)
        tgt_path = Path(tgt_tmp.name)
        try:
            src_pitch_bytes, src_extracted = await _resolve_pitch_csv(
                src_pitch_bytes, src_path, "Source pitch", backend
            )
            tgt_pitch_bytes, tgt_extracted = await _resolve_pitch_csv(
                tgt_pitch_bytes, tgt_path, "Target pitch", backend
            )
            prepared = await asyncio.to_thread(
                engine.prepare_from_csv,
                src_path,
                tgt_pitch_bytes,
                src_pitch_bytes,
                source_audio.filename or "source.wav",
            )
            target_y = await asyncio.to_thread(load_audio, tgt_path)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
    finally:
        Path(src_tmp.name).unlink(missing_ok=True)
        Path(tgt_tmp.name).unlink(missing_ok=True)

    session_id = uuid.uuid4().hex
    _remember(
        session_id,
        SessionRecord(
            prepared,
            target_y,
            src_pitch_bytes,
            tgt_pitch_bytes,
            src_extracted,
            tgt_extracted,
            backend,
        ),
    )
    offset_min, offset_max = engine.offset_bounds(prepared)
    apply_t, apply_f = _downsample(prepared.times, prepared.freqs)
    ref_t, ref_f = _downsample(prepared.ref_times, prepared.ref_freqs)
    log.info(
        "sesja %s audio=%.2fs target=%.2fs klatki=%s apply=%s ref=%s backend=%s extracted=%s/%s",
        session_id[:8],
        prepared.duration,
        len(target_y) / SR,
        prepared.n_frames,
        len(prepared.times),
        len(prepared.ref_times),
        backend,
        src_extracted,
        tgt_extracted,
    )
    return {
        "session_id": session_id,
        "duration": prepared.duration,
        "target_duration": float(len(target_y) / SR),
        "offset_min": offset_min,
        "offset_max": offset_max,
        "spec_fmin": SPEC_FMIN,
        "spec_fmax": SPEC_FMAX,
        "audio_stem": prepared.audio_stem,
        "times": apply_t,
        "freqs": apply_f,
        "ref_times": ref_t,
        "ref_freqs": ref_f,
        "spectrogram": base64.b64encode(prepared.spec_png).decode("ascii"),
        "pitch_backend": backend,
        "source_pitch_extracted": src_extracted,
        "target_pitch_extracted": tgt_extracted,
    }


@app.get("/api/session/{session_id}/audio")
async def session_audio(session_id: str) -> Response:
    record = _get_session(session_id)
    data = await asyncio.to_thread(wav_bytes, record.prepared.y)
    return Response(content=data, media_type="audio/wav", headers={"Cache-Control": "no-store"})


@app.get("/api/session/{session_id}/target")
async def session_target(session_id: str) -> Response:
    record = _get_session(session_id)
    data = await asyncio.to_thread(wav_bytes, record.target_y)
    return Response(content=data, media_type="audio/wav", headers={"Cache-Control": "no-store"})


@app.get("/api/session/{session_id}/pitch/{which}")
async def session_pitch_csv(session_id: str, which: str) -> Response:
    record = _get_session(session_id)
    key = which.strip().lower()
    if key in ("source", "ref", "src"):
        data = record.source_pitch_csv
        extracted = record.source_pitch_extracted
        stem = f"{record.prepared.audio_stem}_source_pitch"
    elif key in ("target", "apply", "tgt"):
        data = record.target_pitch_csv
        extracted = record.target_pitch_extracted
        stem = f"{record.prepared.audio_stem}_target_pitch"
    else:
        raise HTTPException(status_code=400, detail='which musi być "source" albo "target".')
    if not data:
        raise HTTPException(status_code=404, detail="Brak CSV pitchu w sesji.")
    suffix = "_extracted" if extracted else ""
    filename = f"{stem}{suffix}.csv"
    return Response(
        content=data,
        media_type="text/csv",
        headers={
            "Cache-Control": "no-store",
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


@app.post("/api/preview")
async def preview(body: PreviewIn) -> Response:
    _finite("offset", body.offset)
    _finite("start", body.start)
    _finite("duration", body.duration)
    hold_max_ms = _normalize_hold_max_ms(body.hold_max_ms)
    record = _get_session(body.session_id)
    async with record.gen_lock:
        record.preview_gen += 1
        mine = record.preview_gen
    try:
        await asyncio.to_thread(engine.ensure_loaded)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    async with infer_lock:
        async with record.gen_lock:
            if mine != record.preview_gen:
                return Response(status_code=204)
        try:
            wav, start = await asyncio.to_thread(
                engine.preview,
                record.prepared,
                body.offset,
                body.start,
                body.duration,
                body.gap_mode,
                None,
                30.0,
                hold_max_ms,
            )
        except (RuntimeError, ValueError) as exc:
            raise HTTPException(
                status_code=400 if isinstance(exc, ValueError) else 503,
                detail=str(exc),
            ) from exc
        async with record.gen_lock:
            if mine != record.preview_gen:
                return Response(status_code=204)

    log.info("podgląd offset=%.3f start=%.3f próbek=%s", body.offset, start, len(wav))
    data = wav_bytes(wav)
    return Response(
        content=data,
        media_type="audio/wav",
        headers={
            "Cache-Control": "no-store",
            "X-Audio-Start": f"{start:.6f}",
        },
    )


@app.post("/api/preview/jobs")
async def start_preview_job(body: PreviewIn) -> dict[str, object]:
    _finite("offset", body.offset)
    _finite("start", body.start)
    _finite("duration", body.duration)
    hold_max_ms = _normalize_hold_max_ms(body.hold_max_ms)
    record = _get_session(body.session_id)

    async with record.gen_lock:
        record.preview_gen += 1
        mine = record.preview_gen
        for job in list(preview_jobs.values()):
            if job.session_id == body.session_id and job.status in ("queued", "running"):
                with job.lock:
                    job.status = "cancelled"
                    job.message = "Anulowano"

    target_dur = min(float(body.duration), float(record.prepared.duration))
    job = PreviewJob(
        body.session_id,
        body.offset,
        body.start,
        target_dur,
        body.gap_mode,
        hold_max_ms,
    )
    _remember_job(job)

    async def run() -> None:
        try:
            await asyncio.to_thread(engine.ensure_loaded)
        except RuntimeError as exc:
            with job.lock:
                job.status = "error"
                job.error = str(exc)
                job.message = "Błąd modelu"
            return

        async with infer_lock:
            async with record.gen_lock:
                if mine != record.preview_gen:
                    with job.lock:
                        job.status = "cancelled"
                        job.message = "Anulowano"
                    return

            with job.lock:
                job.status = "running"
                job.message = "Segment 1"

            cursor = float(body.start)
            end = min(float(body.start) + target_dur, float(record.prepared.duration))
            seg_i = 0
            total = max(end - cursor, 0.1)

            try:
                while cursor < end - 1e-4:
                    with job.lock:
                        if job.status == "cancelled":
                            return
                    async with record.gen_lock:
                        if mine != record.preview_gen:
                            with job.lock:
                                job.status = "cancelled"
                                job.message = "Anulowano"
                            return

                    seg_dur = min(PREVIEW_SEGMENT_SEC, end - cursor)
                    if seg_dur < 0.05:
                        break
                    seg_i += 1
                    job.set_progress(
                        (cursor - body.start) / total,
                        f"Segment {seg_i} · {cursor - body.start:.1f}/{total:.1f} s",
                    )
                    wav, _ = await asyncio.to_thread(
                        engine.preview,
                        record.prepared,
                        body.offset,
                        cursor,
                        seg_dur,
                        body.gap_mode,
                        None,
                        None,
                        hold_max_ms,
                    )
                    job.add_chunk(wav, cursor)
                    cursor += seg_dur
            except (RuntimeError, ValueError) as exc:
                with job.lock:
                    if job.status != "cancelled":
                        job.status = "error"
                        job.error = str(exc)
                        job.message = "Błąd syntezy"
                return

            async with record.gen_lock:
                if mine != record.preview_gen:
                    with job.lock:
                        job.status = "cancelled"
                        job.message = "Anulowano"
                    return

            with job.lock:
                if job.status == "cancelled":
                    return
                job.progress = 1.0
                job.message = "Gotowe"
                job.status = "ready"
            log.info(
                "job podglądu %s offset=%.3f start=%.3f segments=%s buffered=%.2fs",
                job.id[:8],
                body.offset,
                body.start,
                seg_i,
                job.buffered_sec,
            )

    asyncio.create_task(run())
    return job.snapshot()


@app.get("/api/preview/jobs/{job_id}")
async def preview_job_status(job_id: str) -> dict[str, object]:
    job = preview_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Brak takiego joba podglądu.")
    return job.snapshot()


@app.post("/api/preview/jobs/{job_id}/cancel")
async def cancel_preview_job(job_id: str) -> dict[str, object]:
    job = preview_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Brak takiego joba podglądu.")
    record = sessions.get(job.session_id)
    with job.lock:
        if job.status in ("queued", "running"):
            job.status = "cancelled"
            job.message = "Anulowano"
    if record is not None:
        async with record.gen_lock:
            record.preview_gen += 1
    return job.snapshot()


@app.get("/api/preview/jobs/{job_id}/chunks/{chunk_idx}")
async def preview_job_chunk(job_id: str, chunk_idx: int) -> Response:
    job = preview_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Brak takiego joba podglądu.")
    with job.lock:
        if chunk_idx < 0 or chunk_idx >= len(job.chunks):
            return JSONResponse(
                status_code=409,
                content={
                    "detail": "Segment jeszcze niegotowy.",
                    "chunks_ready": len(job.chunks),
                    "status": job.status,
                },
            )
        data = job.chunks[chunk_idx]
        start = job.chunk_starts[chunk_idx]
    return Response(
        content=data,
        media_type="audio/wav",
        headers={
            "Cache-Control": "no-store",
            "X-Audio-Start": f"{start:.6f}",
            "X-Chunk-Index": str(chunk_idx),
        },
    )


def _parse_render_scope(body: RenderIn) -> tuple[str, float | None, float | None]:
    scope = (body.scope or "full").strip().lower()
    start = None
    duration = None
    if scope in ("preview", "selection", "sel"):
        if body.start is None or body.duration is None:
            raise HTTPException(
                status_code=400,
                detail="Dla scope=preview wymagane są start i duration.",
            )
        _finite("start", body.start)
        _finite("duration", body.duration)
        start = body.start
        duration = body.duration
        scope = "preview"
    elif scope not in ("full", "całość", "all"):
        raise HTTPException(status_code=400, detail='scope musi być "full" albo "preview".')
    else:
        scope = "full"
    return scope, start, duration


@app.post("/api/render")
async def render(body: RenderIn) -> Response:
    _finite("offset", body.offset)
    record = _get_session(body.session_id)
    scope, start, duration = _parse_render_scope(body)
    hold_max_ms = _normalize_hold_max_ms(body.hold_max_ms)

    try:
        await asyncio.to_thread(engine.ensure_loaded)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    async with infer_lock:
        try:
            wav = await asyncio.to_thread(
                engine.render,
                record.prepared,
                body.offset,
                body.gap_mode,
                start,
                duration,
                None,
                hold_max_ms,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except RuntimeError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
    suffix = "_preview.wav" if start is not None else "_resynth.wav"
    filename = f"{record.prepared.audio_stem}{suffix}"
    data = wav_bytes(wav)
    log.info("render %s próbek=%s", filename, len(wav))
    return Response(
        content=data,
        media_type="audio/wav",
        headers={
            "Cache-Control": "no-store",
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


@app.post("/api/render/jobs")
async def start_render_job(body: RenderIn) -> dict[str, object]:
    _finite("offset", body.offset)
    record = _get_session(body.session_id)
    scope, start, duration = _parse_render_scope(body)
    hold_max_ms = _normalize_hold_max_ms(body.hold_max_ms)
    suffix = "_preview.wav" if start is not None else "_resynth.wav"
    filename = f"{record.prepared.audio_stem}{suffix}"

    for old in list(render_jobs.values()):
        if old.session_id == body.session_id and old.status in ("queued", "running"):
            with old.lock:
                old.status = "cancelled"
                old.message = "Anulowano"

    job = RenderJob(
        body.session_id,
        body.offset,
        body.gap_mode,
        scope,
        start,
        duration,
        hold_max_ms,
        filename,
    )
    _remember_render_job(job)

    async def run() -> None:
        try:
            await asyncio.to_thread(engine.ensure_loaded)
        except RuntimeError as exc:
            with job.lock:
                job.status = "error"
                job.error = str(exc)
                job.message = "Błąd modelu"
            return

        def on_progress(value: float, message: str) -> None:
            with job.lock:
                if job.status == "cancelled":
                    return
            job.set_progress(value, message)

        async with infer_lock:
            with job.lock:
                if job.status == "cancelled":
                    return
                job.status = "running"
                job.message = "Start syntezy"
            try:
                wav = await asyncio.to_thread(
                    engine.render,
                    record.prepared,
                    body.offset,
                    body.gap_mode,
                    start,
                    duration,
                    on_progress,
                    hold_max_ms,
                )
            except ValueError as exc:
                with job.lock:
                    if job.status != "cancelled":
                        job.status = "error"
                        job.error = str(exc)
                        job.message = "Błąd parametrów"
                return
            except RuntimeError as exc:
                with job.lock:
                    if job.status != "cancelled":
                        job.status = "error"
                        job.error = str(exc)
                        job.message = "Błąd syntezy"
                return

            data = wav_bytes(wav)
            with job.lock:
                if job.status == "cancelled":
                    return
                job.data = data
                job.progress = 1.0
                job.message = "Gotowe"
                job.status = "ready"
            log.info("job render %s %s próbek=%s", job.id[:8], filename, len(wav))

    asyncio.create_task(run())
    return job.snapshot()


@app.get("/api/render/jobs/{job_id}")
async def render_job_status(job_id: str) -> dict[str, object]:
    job = render_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Brak takiego joba renderu.")
    return job.snapshot()


@app.post("/api/render/jobs/{job_id}/cancel")
async def cancel_render_job(job_id: str) -> dict[str, object]:
    job = render_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Brak takiego joba renderu.")
    with job.lock:
        if job.status in ("queued", "running"):
            job.status = "cancelled"
            job.message = "Anulowano"
    return job.snapshot()


@app.get("/api/render/jobs/{job_id}/download")
async def render_job_download(job_id: str) -> Response:
    job = render_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Brak takiego joba renderu.")
    with job.lock:
        if job.status != "ready" or job.data is None:
            raise HTTPException(status_code=409, detail="Render jeszcze niegotowy.")
        data = job.data
        filename = job.filename
    return Response(
        content=data,
        media_type="audio/wav",
        headers={
            "Cache-Control": "no-store",
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


app.mount("/", StaticFiles(directory=STATIC, html=True), name="static")

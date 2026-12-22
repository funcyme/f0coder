"""Vocoder NSF-HiFiGAN: mel i f0 z RMVPE / CSV.

Pitch (czas, Hz) trafia na klatki modelu przez przesunięcie w czasie.
W lukach (f0==0): oryginalne audio albo stały ton z ostatniego znanego pitchu.
"""

from __future__ import annotations

import io
import logging
import shutil
import threading
import unicodedata
import urllib.request
import zipfile
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
from PIL import Image

# torch przed onnxruntime — ładuje CUDA/cuDNN DLL używane potem przez ORT
try:
    import torch  # noqa: F401
except Exception:
    torch = None  # type: ignore

import onnxruntime as ort

log = logging.getLogger("vocoder")


def _preload_ort_cuda() -> None:
    """Wymusza załadowanie bibliotek CUDA/cuDNN z torch / nvidia-* przed sesją ORT."""
    preload = getattr(ort, "preload_dlls", None)
    if not callable(preload):
        return
    try:
        preload(cuda=True, cudnn=True, directory="")
    except TypeError:
        try:
            preload()
        except Exception as exc:
            log.warning("ort.preload_dlls(): %s", exc)
    except Exception as exc:
        log.warning("ort.preload_dlls(directory=''): %s", exc)

SR = 44100
HOP = 512
N_FFT = 2048
WIN = 2048
N_MELS = 128
FMIN = 40.0
FMAX = 16000.0
F0_MIN = 82.41
F0_MAX = 2489.02
CROSSFADE = 1024
CHUNK_FRAMES = 4096
PREVIEW_CHUNK_FRAMES = 256
PREVIEW_SEGMENT_SEC = 1.25
PREVIEW_CONTEXT = 0.25
GAP_CROSSFADE = 256
SPEC_FMIN = 50.0
SPEC_FMAX = 2000.0

MODEL_URL = (
    "https://github.com/openvpi/vocoders/releases/download/"
    "pc-nsf-hifigan-44.1k-hop512-128bin-2025.02/"
    "pc_nsf_hifigan_44.1k_hop512_128bin_2025.02.oudep"
)
ARCHIVE_NAME = "pc_nsf_hifigan_44.1k_hop512_128bin_2025.02.oudep"

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "models"

ProgressCb = Callable[[float, str], None]


@dataclass
class Prepared:
    y: np.ndarray
    mel: np.ndarray
    times: np.ndarray
    freqs: np.ndarray
    ref_times: np.ndarray
    ref_freqs: np.ndarray
    duration: float
    spec_png: bytes
    audio_stem: str

    @property
    def n_frames(self) -> int:
        return int(self.mel.shape[1])


class VocoderEngine:
    def __init__(self, model_dir: Path = MODEL_DIR) -> None:
        self.model_dir = model_dir
        self.session: ort.InferenceSession | None = None
        self.output_name = "waveform"
        self.ready = False
        self.error: str | None = None
        self._load_lock = threading.Lock()

    def ensure_loaded(self) -> None:
        if self.session is not None:
            return
        with self._load_lock:
            if self.session is not None:
                return
            try:
                path = self._ensure_onnx()
                _preload_ort_cuda()
                providers = self._providers()
                log.info("Ładowanie ONNX %s, providers=%s", path, providers)
                session = ort.InferenceSession(str(path), providers=providers)
                active = session.get_providers()
                log.info("Aktywne providers sesji: %s", active)
                if "CUDAExecutionProvider" not in active:
                    log.warning(
                        "Sesja bez CUDA (dostępne=%s). Sprawdź onnxruntime-gpu i CUDA w środowisku.",
                        ort.get_available_providers(),
                    )
                outputs = [item.name for item in session.get_outputs()]
                if "waveform" in outputs:
                    self.output_name = "waveform"
                elif outputs:
                    self.output_name = outputs[0]
                else:
                    raise RuntimeError("Model ONNX nie ma wyjścia.")
                inputs = {item.name for item in session.get_inputs()}
                if "mel" not in inputs or "f0" not in inputs:
                    raise RuntimeError(f"Model ma inne wejścia niż mel i f0: {sorted(inputs)}")
                for item in session.get_inputs():
                    log.info("wejście %s %s %s", item.name, item.shape, item.type)
                self.session = session
                self.ready = True
                self.error = None
            except Exception as exc:
                self.error = str(exc)
                self.ready = False
                self.session = None
                raise RuntimeError(self.error) from exc

    def prepare(
        self,
        audio_path: Path,
        apply_times: np.ndarray,
        apply_freqs: np.ndarray,
        ref_times: np.ndarray,
        ref_freqs: np.ndarray,
        audio_name: str,
    ) -> Prepared:
        y = load_audio(audio_path)
        if y.size < N_FFT:
            raise ValueError("Nagranie jest za krótkie.")
        mel = extract_mel(y)
        times, freqs = normalize_pitch(apply_times, apply_freqs)
        ref_times_n, ref_freqs_n = normalize_pitch(ref_times, ref_freqs)
        png = render_spectrogram(y)
        stem = sanitize_stem(audio_name)
        return Prepared(
            y=y,
            mel=mel,
            times=times,
            freqs=freqs,
            ref_times=ref_times_n,
            ref_freqs=ref_freqs_n,
            duration=float(len(y) / SR),
            spec_png=png,
            audio_stem=stem,
        )

    def prepare_from_csv(
        self,
        audio_path: Path,
        apply_csv: bytes,
        ref_csv: bytes,
        audio_name: str,
    ) -> Prepared:
        times, freqs = load_pitch_csv(apply_csv)
        ref_times, ref_freqs = load_pitch_csv(ref_csv)
        return self.prepare(audio_path, times, freqs, ref_times, ref_freqs, audio_name)

    def offset_bounds(self, prepared: Prepared) -> tuple[float, float]:
        offset_min = -float(prepared.times[-1]) - 1.0
        offset_max = float(prepared.duration - prepared.times[0]) + 1.0
        return offset_min, offset_max

    def preview(
        self,
        prepared: Prepared,
        offset: float,
        start: float,
        duration: float,
        gap_mode: str = "original",
        progress: ProgressCb | None = None,
        max_duration: float | None = 30.0,
        hold_max_ms: float | None = None,
    ) -> tuple[np.ndarray, float]:
        self.ensure_loaded()
        gap_mode = normalize_gap_mode(gap_mode)
        limit = float(prepared.duration if max_duration is None else max_duration)
        return self._synth_range(
            prepared,
            offset,
            start,
            duration,
            gap_mode,
            max_duration=limit,
            progress=progress,
            chunk_frames=PREVIEW_CHUNK_FRAMES,
            hold_max_ms=hold_max_ms,
        )

    def render(
        self,
        prepared: Prepared,
        offset: float,
        gap_mode: str = "original",
        start: float | None = None,
        duration: float | None = None,
        progress: ProgressCb | None = None,
        hold_max_ms: float | None = None,
    ) -> np.ndarray:
        self.ensure_loaded()
        gap_mode = normalize_gap_mode(gap_mode)
        report = progress or (lambda _p, _m: None)
        if start is None or duration is None:
            report(0.02, "Mapowanie pitchu")
            f0 = map_f0_frames(prepared.times, prepared.freqs, offset, 0, prepared.n_frames)
            ref = map_f0_frames(prepared.ref_times, prepared.ref_freqs, 0.0, 0, prepared.n_frames)
            f0 = apply_gap_mode_f0(f0, ref, gap_mode, seed=0.0, hold_max_ms=hold_max_ms)
            report(0.08, "Synteza vocodera")
            if prepared.n_frames > CHUNK_FRAMES:
                wav = self._infer_chunked(
                    prepared.mel,
                    f0,
                    progress=lambda p, msg: report(0.08 + 0.84 * p, msg),
                )
            else:
                wav = self._infer(prepared.mel, f0)
                report(0.92, "Synteza gotowa")
            wav = match_length(wav, prepared.n_frames * HOP)
            report(0.95, "Łączenie luk")
            wav = fill_gaps_with_original(wav, prepared.y, f0[0], 0)
            wav = match_length(wav, len(prepared.y))
            report(1.0, "Gotowe")
            return np.clip(wav, -1.0, 1.0).astype(np.float32)

        wav, _ = self._synth_range(
            prepared,
            offset,
            start,
            duration,
            gap_mode,
            max_duration=prepared.duration,
            progress=progress,
            hold_max_ms=hold_max_ms,
        )
        return np.clip(wav, -1.0, 1.0).astype(np.float32)

    def _synth_range(
        self,
        prepared: Prepared,
        offset: float,
        start: float,
        duration: float,
        gap_mode: str,
        max_duration: float,
        progress: ProgressCb | None = None,
        chunk_frames: int = CHUNK_FRAMES,
        hold_max_ms: float | None = None,
    ) -> tuple[np.ndarray, float]:
        gap_mode = normalize_gap_mode(gap_mode)
        start = float(np.clip(start, 0.0, max(prepared.duration - 0.05, 0.0)))
        duration = float(np.clip(duration, 0.1, max(0.1, max_duration)))
        end = min(start + duration, prepared.duration)
        if end <= start:
            raise ValueError("Zakres podglądu jest pusty.")

        report = progress or (lambda _p, _m: None)
        report(0.05, "Przygotowanie okna")

        ctx = PREVIEW_CONTEXT
        synth_start = max(0.0, start - ctx)
        synth_end = min(prepared.duration, end + ctx)
        i0 = int(synth_start * SR / HOP)
        i1 = int(np.ceil(synth_end * SR / HOP))
        i0 = max(0, min(i0, prepared.n_frames - 1))
        i1 = max(i0 + 1, min(i1, prepared.n_frames))

        mel = prepared.mel[:, i0:i1, :]
        f0 = map_f0_frames(prepared.times, prepared.freqs, offset, i0, i1 - i0)
        ref = map_f0_frames(prepared.ref_times, prepared.ref_freqs, 0.0, i0, i1 - i0)
        seed = last_f0_before(prepared.times, prepared.freqs, offset, i0) if gap_mode == "hold_last" else 0.0
        f0 = apply_gap_mode_f0(f0, ref, gap_mode, seed=seed, hold_max_ms=hold_max_ms)

        report(0.12, "Synteza vocodera")
        n_frames = i1 - i0
        if n_frames > chunk_frames:
            wav = self._infer_chunked(
                mel,
                f0,
                chunk_frames=chunk_frames,
                progress=lambda p, msg: report(0.12 + 0.78 * p, msg),
            )
        else:
            wav = self._infer(mel, f0)
            report(0.90, "Synteza gotowa")
        target_len = n_frames * HOP
        wav = match_length(wav, target_len)

        abs_start = i0 * HOP
        report(0.93, "Łączenie luk")
        wav = fill_gaps_with_original(
            wav,
            prepared.y,
            f0[0],
            abs_start,
        )

        cut0 = int(round((start - synth_start) * SR))
        cut1 = cut0 + int(round((end - start) * SR))
        cut0 = max(0, min(cut0, len(wav)))
        cut1 = max(cut0, min(cut1, len(wav)))
        report(1.0, "Podgląd gotowy")
        return wav[cut0:cut1].astype(np.float32), start

    def _infer(self, mel: np.ndarray, f0: np.ndarray) -> np.ndarray:
        assert self.session is not None
        out = self.session.run(
            [self.output_name],
            {"mel": mel.astype(np.float32), "f0": f0.astype(np.float32)},
        )[0]
        return np.squeeze(out).astype(np.float32)

    def _infer_chunked(
        self,
        mel: np.ndarray,
        f0: np.ndarray,
        chunk_frames: int = CHUNK_FRAMES,
        progress: ProgressCb | None = None,
    ) -> np.ndarray:
        n_frames = mel.shape[1]
        pieces: list[np.ndarray] = []
        report = progress or (lambda _p, _m: None)
        starts = list(range(0, n_frames, chunk_frames))
        total = max(1, len(starts))
        for idx, start in enumerate(starts):
            end = min(start + chunk_frames, n_frames)
            wav = self._infer(mel[:, start:end, :], f0[:, start:end])
            wav = match_length(wav, (end - start) * HOP)
            pieces.append(wav)
            report((idx + 1) / total, f"Synteza {idx + 1}/{total}")
        merged = np.array([], dtype=np.float32)
        for piece in pieces:
            merged = merge_with_crossfade(merged, piece, CROSSFADE)
        return merged

    def _providers(self) -> list[str]:
        available = ort.get_available_providers()
        if "CUDAExecutionProvider" in available:
            return ["CUDAExecutionProvider", "CPUExecutionProvider"]
        return ["CPUExecutionProvider"]

    def _ensure_onnx(self) -> Path:
        self.model_dir.mkdir(parents=True, exist_ok=True)
        existing = sorted(self.model_dir.rglob("*.onnx"))
        if existing:
            return existing[0]

        archive = self.model_dir / ARCHIVE_NAME
        log.info("Pobieranie modelu:\n%s", MODEL_URL)
        urllib.request.urlretrieve(MODEL_URL, archive)
        try:
            with zipfile.ZipFile(archive, "r") as zf:
                zf.extractall(self.model_dir)
        except zipfile.BadZipFile:
            try:
                shutil.unpack_archive(str(archive), str(self.model_dir))
            except Exception as exc:
                raise RuntimeError(
                    "Nie udało się rozpakować archiwum modelu. "
                    "Pobierz ręcznie i włóż .onnx do katalogu models/."
                ) from exc

        onnx_files = sorted(self.model_dir.rglob("*.onnx"))
        if not onnx_files:
            raise FileNotFoundError("Brak pliku .onnx po rozpakowaniu modelu.")
        return onnx_files[0]


def load_audio(path: Path) -> np.ndarray:
    y, _ = librosa.load(path, sr=SR, mono=True)
    return y.astype(np.float32)


def extract_mel(y: np.ndarray) -> np.ndarray:
    mel = librosa.feature.melspectrogram(
        y=y,
        sr=SR,
        n_fft=N_FFT,
        hop_length=HOP,
        win_length=WIN,
        n_mels=N_MELS,
        fmin=FMIN,
        fmax=FMAX,
        power=1.0,
        center=False,
    )
    mel = np.log(np.clip(mel, 1e-5, None))
    return mel.T.astype(np.float32)[None, :, :]


def normalize_pitch(times: np.ndarray, freqs: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    t_arr = np.asarray(times, dtype=np.float64).reshape(-1)
    f_arr = np.asarray(freqs, dtype=np.float32).reshape(-1)
    if t_arr.size != f_arr.size:
        raise ValueError("Pitch: liczba czasów i częstotliwości się nie zgadza.")
    if t_arr.size < 2:
        raise ValueError("Pitch musi mieć co najmniej 2 punkty (czas, Hz).")
    f_arr = np.nan_to_num(f_arr, nan=0.0, posinf=0.0, neginf=0.0)
    f_arr[f_arr < 0.0] = 0.0
    order = np.argsort(t_arr)
    return t_arr[order], f_arr[order]


def load_pitch_csv(data: bytes) -> tuple[np.ndarray, np.ndarray]:
    text = data.decode("utf-8", errors="replace")
    times: list[float] = []
    freqs: list[float] = []
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.replace(";", ",").split(",")
        if len(parts) < 2:
            continue
        try:
            t = float(parts[0])
            f = float(parts[1])
        except ValueError:
            continue
        if not np.isfinite(t) or not np.isfinite(f):
            continue
        times.append(t)
        freqs.append(max(0.0, f))
    return normalize_pitch(
        np.asarray(times, dtype=np.float64),
        np.asarray(freqs, dtype=np.float32),
    )


def normalize_gap_mode(gap_mode: str) -> str:
    mode = (gap_mode or "original").strip().lower()
    if mode in ("original", "orig", "audio"):
        return "original"
    if mode in ("hold_last", "hold", "last"):
        return "hold_last"
    raise ValueError('gap_mode musi być "original" albo "hold_last".')


def hold_max_frames(hold_max_ms: float | None) -> int | None:
    if hold_max_ms is None:
        return None
    ms = float(hold_max_ms)
    if not np.isfinite(ms) or ms <= 0:
        return None
    return max(1, int(np.ceil((ms / 1000.0) * SR / HOP)))


def apply_gap_mode_f0(
    apply_f0: np.ndarray,
    ref_f0: np.ndarray | None,
    gap_mode: str,
    seed: float = 0.0,
    hold_max_ms: float | None = None,
) -> np.ndarray:
    """Uzupełnij luki w apply_f0 wg gap_mode.

    hold_last: trzymaj ostatni pitch; opcjonalnie po hold_max_ms wróć do pitchu source (ref).
    original: zostaw zera (później fill_gaps_with_original).
    """
    mode = normalize_gap_mode(gap_mode)
    if mode == "original":
        return np.asarray(apply_f0, dtype=np.float32)
    return hold_last_f0(
        apply_f0,
        seed=seed,
        fallback=ref_f0,
        max_hold_frames=hold_max_frames(hold_max_ms),
    )


def hold_last_f0(
    f0: np.ndarray,
    seed: float = 0.0,
    fallback: np.ndarray | None = None,
    max_hold_frames: int | None = None,
) -> np.ndarray:
    """W lukach (0) trzymaj ostatni znany pitch; początek bez historii zostaje 0.

    Gdy max_hold_frames > 0: po tylu klatkach ciągłej luki użyj fallback (source pitch),
    a gdy i on jest 0 — zostaw lukę.
    """
    out = np.asarray(f0, dtype=np.float32).copy()
    flat = out.reshape(-1)
    raw = flat.copy()
    seed_v = float(seed) if seed and seed > 0.0 else 0.0
    if seed_v > 0.0 and flat.size:
        # wirtualna klatka przed oknem — seed wypełnia wiodące zera
        extended = np.empty(flat.size + 1, dtype=np.float32)
        extended[0] = seed_v
        extended[1:] = flat
        voiced = extended > 0.0
        idx = np.where(voiced, np.arange(len(extended), dtype=np.int32), 0)
        np.maximum.accumulate(idx, out=idx)
        flat[:] = extended[idx][1:]
    else:
        voiced = flat > 0.0
        if np.any(voiced):
            idx = np.where(voiced, np.arange(len(flat), dtype=np.int32), 0)
            np.maximum.accumulate(idx, out=idx)
            flat[:] = flat[idx]

    if max_hold_frames is None or max_hold_frames <= 0:
        return out

    fb = None
    if fallback is not None:
        fb_arr = np.asarray(fallback, dtype=np.float32).reshape(-1)
        if fb_arr.size == flat.size:
            fb = fb_arr

    i = 0
    n = len(raw)
    while i < n:
        if raw[i] > 0.0:
            i += 1
            continue
        j = i
        while j < n and raw[j] <= 0.0:
            j += 1
        for k in range(i, j):
            if (k - i) < max_hold_frames:
                continue  # flat[k] już z hold
            flat[k] = fb[k] if fb is not None and fb[k] > 0.0 else 0.0
        i = j
    return out


def last_f0_before(
    times: np.ndarray,
    freqs: np.ndarray,
    offset: float,
    frame0: int,
) -> float:
    """Ostatni niezerowy f0 przed klatką frame0 (do seeda hold w podglądzie)."""
    if frame0 <= 0:
        return 0.0
    lookback = min(frame0, 512)
    prior = map_f0_frames(times, freqs, offset, frame0 - lookback, lookback)
    flat = prior.reshape(-1)
    voiced = np.flatnonzero(flat > 0.0)
    if voiced.size == 0:
        return 0.0
    return float(flat[voiced[-1]])


def map_f0_frames(
    times: np.ndarray,
    freqs: np.ndarray,
    offset: float,
    frame0: int,
    n_frames: int,
) -> np.ndarray:
    """Dla każdej klatki mel: f0 z CSV w czasie (t_frame - offset). 0 = luka."""
    frame_times = (np.arange(n_frames, dtype=np.float64) + frame0) * (HOP / SR)
    query = frame_times - float(offset)
    out = np.zeros(n_frames, dtype=np.float32)

    voiced = freqs > 0.0
    if not np.any(voiced):
        return out[None, :]

    vt = times[voiced]
    vf = freqs[voiced].astype(np.float64)

    # interpolacja tylko wewnątrz sąsiednich voiced; między lukami zostaje 0
    # najpierw liniowa interpolacja na voiced, potem maska luk z oryginalnej krzywej
    interp = np.interp(query, vt, vf, left=0.0, right=0.0).astype(np.float32)

    # punkty CSV przesunięte: t' = times + offset; luka gdy najbliższy sample CSV ma f0==0
    # lub query poza zakresem danych
    csv_t = times
    csv_f = freqs
    # indeks najbliższego punktu CSV dla każdego query
    idx = np.searchsorted(csv_t, query, side="left")
    idx0 = np.clip(idx - 1, 0, len(csv_t) - 1)
    idx1 = np.clip(idx, 0, len(csv_t) - 1)
    d0 = np.abs(query - csv_t[idx0])
    d1 = np.abs(query - csv_t[idx1])
    nearest = np.where(d0 <= d1, idx0, idx1)
    nearest_f = csv_f[nearest]
    in_range = (query >= csv_t[0]) & (query <= csv_t[-1])
    # luka gdy najbliższy punkt ma 0 albo poza zakresem
    # dodatkowo: jeśli query leży w segmencie między dwoma zerami / zero-voiced
    left_f = csv_f[idx0]
    right_f = csv_f[idx1]
    both_voiced = (left_f > 0) & (right_f > 0)
    use = in_range & both_voiced & (nearest_f > 0)

    out[use] = interp[use]
    voiced_mask = out > 0.0
    if np.any(voiced_mask):
        out[voiced_mask] = np.clip(out[voiced_mask], F0_MIN, F0_MAX)
    return out[None, :]


def fill_gaps_with_original(
    synth: np.ndarray,
    original: np.ndarray,
    f0_frames: np.ndarray,
    abs_sample_start: int,
) -> np.ndarray:
    """Gdzie f0==0, wstaw oryginalne audio z krótkim crossfade."""
    out = synth.astype(np.float32).copy()
    n = len(out)
    if n == 0:
        return out

    frame_voiced = f0_frames > 0.0
    sample_voiced = np.repeat(frame_voiced, HOP)
    if len(sample_voiced) < n:
        sample_voiced = np.pad(sample_voiced, (0, n - len(sample_voiced)), constant_values=False)
    else:
        sample_voiced = sample_voiced[:n]

    gap = ~sample_voiced
    if not np.any(gap):
        return out

    orig_slice = np.zeros(n, dtype=np.float32)
    src0 = abs_sample_start
    src1 = abs_sample_start + n
    avail0 = max(0, src0)
    avail1 = min(len(original), src1)
    dst0 = avail0 - src0
    dst1 = dst0 + (avail1 - avail0)
    if avail1 > avail0:
        orig_slice[dst0:dst1] = original[avail0:avail1]

    fade = GAP_CROSSFADE
    result = out.copy()
    result[gap] = orig_slice[gap]

    edges = np.where(np.diff(gap.astype(np.int8)) != 0)[0] + 1
    for edge in edges:
        a = max(0, edge - fade)
        b = min(n, edge + fade)
        if b - a < 2:
            continue
        span = b - a
        synth_part = out[a:b]
        orig_part = orig_slice[a:b]
        mid = edge - a
        if gap[min(edge, n - 1)]:
            mix = synth_part.copy()
            if mid > 0:
                fo = np.linspace(1.0, 0.0, mid, dtype=np.float32)
                mix[:mid] = synth_part[:mid] * fo + orig_part[:mid] * (1.0 - fo)
            if span - mid > 0:
                mix[mid:] = orig_part[mid:]
            result[a:b] = mix
        else:
            mix = orig_part.copy()
            if mid > 0:
                mix[:mid] = orig_part[:mid]
            if span - mid > 0:
                fo = np.linspace(0.0, 1.0, span - mid, dtype=np.float32)
                mix[mid:] = orig_part[mid:] * (1.0 - fo) + synth_part[mid:] * fo
            result[a:b] = mix

    return result


def merge_with_crossfade(base: np.ndarray, new: np.ndarray, crossfade_samples: int) -> np.ndarray:
    if base.size == 0:
        return new
    fade = min(crossfade_samples, len(base), len(new))
    if fade <= 0:
        return np.concatenate([base, new], axis=0)
    fade_out = np.linspace(1.0, 0.0, fade, dtype=np.float32)
    fade_in = 1.0 - fade_out
    mixed = base[-fade:] * fade_out + new[:fade] * fade_in
    return np.concatenate([base[:-fade], mixed, new[fade:]], axis=0)


def match_length(wav: np.ndarray, target: int) -> np.ndarray:
    wav = np.asarray(wav, dtype=np.float32).reshape(-1)
    if len(wav) > target:
        return wav[:target]
    if len(wav) < target:
        return np.pad(wav, (0, target - len(wav)))
    return wav


def render_spectrogram(y: np.ndarray) -> bytes:
    """Lekki PNG spektrogramu (czas × log-freq) do tła timeline."""
    hop = HOP * 2
    n_fft = 1024
    S = np.abs(librosa.stft(y, n_fft=n_fft, hop_length=hop, win_length=n_fft))
    freqs = librosa.fft_frequencies(sr=SR, n_fft=n_fft)
    fmask = (freqs >= SPEC_FMIN) & (freqs <= SPEC_FMAX)
    S = S[fmask]
    S = librosa.amplitude_to_db(S, ref=np.max)
    S = np.clip((S + 80.0) / 80.0, 0.0, 1.0)
    # downscale szerokości do max ~2000 px
    max_w = 2000
    if S.shape[1] > max_w:
        idx = np.linspace(0, S.shape[1] - 1, max_w).astype(np.int32)
        S = S[:, idx]
    # odwróć częstotliwość (wysokie u góry), skala koloru
    img = (S[::-1] * 255).astype(np.uint8)
    # prosty heatmap: ciemny → żółtawy
    rgb = np.zeros((img.shape[0], img.shape[1], 3), dtype=np.uint8)
    rgb[:, :, 0] = (img * 0.85).astype(np.uint8)
    rgb[:, :, 1] = (img * 0.65).astype(np.uint8)
    rgb[:, :, 2] = (img * 0.25).astype(np.uint8)
    # niski obraz — tło timeline, nie pełny spektrogram
    h = min(96, rgb.shape[0])
    im = Image.fromarray(rgb, mode="RGB")
    if rgb.shape[0] != h:
        im = im.resize((rgb.shape[1], h), Image.Resampling.BILINEAR)
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def wav_bytes(y: np.ndarray, sr: int = SR) -> bytes:
    buf = io.BytesIO()
    sf.write(buf, np.clip(y, -1.0, 1.0), sr, format="WAV", subtype="PCM_16")
    return buf.getvalue()


def sanitize_stem(name: str) -> str:
    stem = Path(name).stem or "audio"
    stem = unicodedata.normalize("NFKD", stem)
    stem = "".join(ch for ch in stem if ch.isalnum() or ch in ("-", "_", " "))
    stem = stem.strip().replace(" ", "_") or "audio"
    return stem[:80]

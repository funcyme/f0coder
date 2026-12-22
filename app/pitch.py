"""Ekstrakcja F0 (logika z pitch_extraction.ipynb): rmvpe / fcpe / crepe / swiftf0 / pesto."""

from __future__ import annotations

import importlib.util
import logging
import threading
import urllib.request
from pathlib import Path

import librosa
import numpy as np
import torch

log = logging.getLogger("vocoder")

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "models"
RMVPE_PT = MODEL_DIR / "rmvpe.pt"
RMVPE_PY = MODEL_DIR / "rmvpe.py"
RMVPE_PT_URL = "https://huggingface.co/IAHispano/Applio/resolve/main/Resources/rmvpe.pt"
RMVPE_PY_URL = "https://raw.githubusercontent.com/SayanoAI/Applio-RVC-Fork/main/rmvpe.py"

DEFAULT_SR = 16000
DEFAULT_BACKEND = "swiftf0"
BACKENDS = ("rmvpe", "fcpe", "crepe", "swiftf0", "pesto")

# Parametry jak w pitch_extraction.ipynb
CREPE_MODEL = "full"
F0_MIN = 50.0
F0_MAX = 1100.0
CONFIDENCE = 0.5
RMVPE_THRESHOLD = 0.03
FCPE_THRESHOLD = 0.006
HOP_SIZE = 160


def sanitize_f0(f0: np.ndarray) -> np.ndarray:
    out = np.asarray(f0, dtype=np.float64).reshape(-1)
    out = np.nan_to_num(out, nan=0.0, posinf=0.0, neginf=0.0)
    out[out < 0.0] = 0.0
    return out


def pitch_csv_bytes(times: np.ndarray, freqs: np.ndarray, header: bool = False) -> bytes:
    lines: list[str] = []
    if header:
        lines.append("time,frequency")
    for t, f in zip(
        np.asarray(times, dtype=np.float64).reshape(-1),
        np.asarray(freqs, dtype=np.float64).reshape(-1),
        strict=True,
    ):
        lines.append(f"{float(t):.6f},{float(f):.6f}")
    return ("\n".join(lines) + "\n").encode("utf-8")


def normalize_backend(name: str | None) -> str:
    backend = (name or DEFAULT_BACKEND).strip().lower()
    if backend not in BACKENDS:
        raise ValueError(f"Nieznany backend pitchu: {backend!r}. Dostępne: {', '.join(BACKENDS)}")
    return backend


class PitchExtractor:
    def __init__(self, model_dir: Path = MODEL_DIR) -> None:
        self.model_dir = model_dir
        self._rmvpe = None
        self._rmvpe_device = "cpu"
        self._lock = threading.Lock()
        self.ready = False
        self.error: str | None = None

    def extract_path(
        self,
        path: Path,
        backend: str = DEFAULT_BACKEND,
    ) -> tuple[np.ndarray, np.ndarray]:
        backend = normalize_backend(backend)
        audio, sr = librosa.load(str(path), sr=DEFAULT_SR, mono=True)
        return self.extract_audio(audio.astype(np.float32), sr=sr, backend=backend)

    def extract_audio(
        self,
        audio: np.ndarray,
        sr: int = DEFAULT_SR,
        backend: str = DEFAULT_BACKEND,
    ) -> tuple[np.ndarray, np.ndarray]:
        backend = normalize_backend(backend)
        audio = np.asarray(audio, dtype=np.float32).reshape(-1)
        if audio.size < DEFAULT_SR // 10:
            raise ValueError("Nagranie jest za krótkie do ekstrakcji pitchu.")

        device = "cuda" if torch.cuda.is_available() else "cpu"
        if backend == "swiftf0":
            device = "cpu"

        log.info("Ekstrakcja pitchu backend=%s device=%s samples=%s", backend, device, audio.size)
        try:
            if backend == "rmvpe":
                times, f0 = self._extract_rmvpe(audio, device)
            elif backend == "fcpe":
                times, f0 = self._extract_fcpe(audio, sr, device)
            elif backend == "crepe":
                times, f0 = self._extract_crepe(audio, sr, device)
            elif backend == "swiftf0":
                times, f0 = self._extract_swiftf0(audio, sr)
            else:
                times, f0 = self._extract_pesto(audio, sr, device)
        except Exception as exc:
            self.error = str(exc)
            self.ready = False
            raise

        f0 = sanitize_f0(f0)
        times = np.asarray(times, dtype=np.float64).reshape(-1)
        if len(times) != len(f0) or len(times) < 2:
            raise ValueError(f"Zły wynik pitchu: times={len(times)} f0={len(f0)}")
        self.ready = True
        self.error = None
        return times, f0.astype(np.float32)

    def _extract_rmvpe(self, audio: np.ndarray, device: str) -> tuple[np.ndarray, np.ndarray]:
        model = self._ensure_rmvpe(device)
        f0 = np.asarray(model.infer_from_audio(audio, thred=RMVPE_THRESHOLD), dtype=np.float64).reshape(-1)
        times = np.arange(len(f0), dtype=np.float64) * 0.010
        return times, f0

    def _extract_fcpe(self, audio: np.ndarray, sr: int, device: str) -> tuple[np.ndarray, np.ndarray]:
        try:
            from torchfcpe import spawn_bundled_infer_model
        except ImportError as exc:
            raise RuntimeError("Brak pakietu torchfcpe — doinstaluj albo wybierz inny backend.") from exc
        model = spawn_bundled_infer_model(device=device)
        target_len = (len(audio) // HOP_SIZE) + 1
        tensor = torch.from_numpy(audio).float().unsqueeze(0).unsqueeze(-1).to(device)
        f0 = model.infer(
            tensor,
            sr=sr,
            decoder_mode="local_argmax",
            threshold=FCPE_THRESHOLD,
            f0_min=F0_MIN,
            f0_max=F0_MAX,
            interp_uv=False,
            output_interp_target_length=target_len,
        )
        if isinstance(f0, torch.Tensor):
            f0 = f0.detach().cpu().numpy()
        f0 = np.asarray(f0, dtype=np.float64).reshape(-1)
        times = np.arange(len(f0), dtype=np.float64) * (HOP_SIZE / float(sr))
        return times, f0

    def _extract_crepe(self, audio: np.ndarray, sr: int, device: str) -> tuple[np.ndarray, np.ndarray]:
        try:
            import torchcrepe
        except ImportError as exc:
            raise RuntimeError("Brak pakietu torchcrepe — doinstaluj albo wybierz inny backend.") from exc
        tensor = torch.from_numpy(audio).float().unsqueeze(0).to(device)
        f0, periodicity = torchcrepe.predict(
            tensor,
            sr,
            hop_length=HOP_SIZE,
            fmin=F0_MIN,
            fmax=F0_MAX,
            model=CREPE_MODEL,
            batch_size=512,
            device=device,
            return_periodicity=True,
        )
        f0 = f0.detach().cpu().numpy().reshape(-1).astype(np.float64)
        conf = periodicity.detach().cpu().numpy().reshape(-1)
        f0[conf < CONFIDENCE] = 0.0
        times = (np.arange(len(f0), dtype=np.float64) * HOP_SIZE) / float(sr)
        return times, f0

    def _extract_swiftf0(self, audio: np.ndarray, sr: int) -> tuple[np.ndarray, np.ndarray]:
        try:
            from swift_f0 import SwiftF0
        except ImportError as exc:
            raise RuntimeError("Brak pakietu swift-f0 — doinstaluj albo wybierz inny backend.") from exc
        result = SwiftF0().detect(audio, sr, fmin=F0_MIN, fmax=F0_MAX)
        times = np.asarray(result.timestamps, dtype=np.float64).reshape(-1)
        f0 = np.asarray(result.pitch_hz, dtype=np.float64).reshape(-1)
        conf = np.asarray(result.confidence, dtype=np.float64).reshape(-1)
        f0[conf < CONFIDENCE] = 0.0
        return times, f0

    def _extract_pesto(self, audio: np.ndarray, sr: int, device: str) -> tuple[np.ndarray, np.ndarray]:
        try:
            import pesto
        except ImportError as exc:
            raise RuntimeError("Brak pakietu pesto-pitch — doinstaluj albo wybierz inny backend.") from exc
        step_ms = (HOP_SIZE / float(sr)) * 1000.0
        x = torch.from_numpy(audio).float().to(device)
        timesteps, pitch, confidence, _ = pesto.predict(
            x, sr, step_size=step_ms, model_name="mir-1k_g7", convert_to_freq=True
        )
        times = timesteps.detach().cpu().numpy().astype(np.float64).reshape(-1) / 1000.0
        f0 = pitch.detach().cpu().numpy().astype(np.float64).reshape(-1)
        conf = confidence.detach().cpu().numpy().astype(np.float64).reshape(-1)
        f0[conf < CONFIDENCE] = 0.0
        return times, f0

    def _ensure_rmvpe(self, device: str):
        with self._lock:
            if self._rmvpe is not None and self._rmvpe_device == device:
                return self._rmvpe
            self._ensure_rmvpe_files()
            module = self._load_rmvpe_module()
            is_half = device == "cuda"
            log.info("Ładowanie RMVPE %s device=%s half=%s", RMVPE_PT, device, is_half)
            self._rmvpe = module.RMVPE(str(RMVPE_PT), is_half=is_half, onnx=False, device=device)
            self._rmvpe_device = device
            return self._rmvpe

    def _ensure_rmvpe_files(self) -> None:
        self.model_dir.mkdir(parents=True, exist_ok=True)
        if not RMVPE_PY.is_file() or RMVPE_PY.stat().st_size < 1000:
            log.info("Pobieranie rmvpe.py…\n%s", RMVPE_PY_URL)
            urllib.request.urlretrieve(RMVPE_PY_URL, RMVPE_PY)
        if not RMVPE_PT.is_file() or RMVPE_PT.stat().st_size < 1_000_000:
            log.info("Pobieranie rmvpe.pt (~181 MB)…\n%s", RMVPE_PT_URL)
            urllib.request.urlretrieve(RMVPE_PT_URL, RMVPE_PT)

    def _load_rmvpe_module(self):
        spec = importlib.util.spec_from_file_location("vocoder_rmvpe", RMVPE_PY)
        if spec is None or spec.loader is None:
            raise RuntimeError(f"Nie udało się wczytać {RMVPE_PY}")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        if not hasattr(module, "RMVPE"):
            raise RuntimeError("rmvpe.py nie zawiera klasy RMVPE.")
        return module

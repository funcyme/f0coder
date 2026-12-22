#!/usr/bin/env bash
# Lokalny start aplikacji vocoder.
# Użycie: ./run.sh
# Opcje: HOST=0.0.0.0 PORT=8765 SKIP_PIP=1 ./run.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8765}"
SKIP_PIP="${SKIP_PIP:-0}"

if command -v python >/dev/null 2>&1; then
  PYTHON=python
elif command -v python3 >/dev/null 2>&1; then
  PYTHON=python3
else
  echo "Brak python / python3 w PATH" >&2
  exit 1
fi

if [[ "$SKIP_PIP" != "1" && -f "$ROOT/requirements.txt" ]]; then
  "$PYTHON" -m pip install -q -r "$ROOT/requirements.txt"
  # Wymusza binaria GPU gdy inny pakiet wcześniej podmienił onnxruntime na CPU.
  "$PYTHON" -m pip install -q --force-reinstall "onnxruntime-gpu[cuda,cudnn]"
  # Torch czasem podciąga NumPy 2.5, a Numba/librosa tego nie lubią.
  "$PYTHON" -m pip install -q "numpy>=1.26,<2.5"
fi

export PYTHONPATH="${ROOT}${PYTHONPATH:+:$PYTHONPATH}"
mkdir -p "$ROOT/models"

echo "Start vocoder: http://${HOST}:${PORT}"
exec "$PYTHON" -m uvicorn app.server:app --host "$HOST" --port "$PORT"

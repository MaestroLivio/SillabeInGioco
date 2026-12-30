#!/usr/bin/env bash
# Prepara la voce Piper usata per rigenerare l'audio dell'app.
#
# Installa piper-tts in un ambiente Python locale (cache/voce/venv) e scarica
# il modello italiano it_IT-serena-high (CC BY 4.0) in cache/voce/model.
# La cartella cache/ è già esclusa da git: non finisce nel repository.
#
# Uso:
#   bash scripts/voce/setup.sh
#
# Richiede: python3 (≥ 3.9), curl. Per l'IPA delle sillabe serve espeak-ng
# nel PATH (es. macOS: brew install espeak-ng; Debian/Ubuntu: apt install espeak-ng).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DEFAULT="$ROOT/cache/voce"
if [[ "$(uname)" == Darwin && ! -f "$DEFAULT/model/it_IT-serena-high.onnx" ]]; then
  DEFAULT="$HOME/Library/Application Support/SillabeInGioco/voce"
fi
CACHE="${VOICE_CACHE:-$DEFAULT}"
VENV="$CACHE/venv"
MODEL_DIR="$CACHE/model"
MODEL="it_IT-serena-high"
BASE="https://huggingface.co/committa/$MODEL/resolve/main"

echo "→ Voce Piper in $CACHE"
mkdir -p "$CACHE" "$MODEL_DIR"

# Su volumi exFAT (chiavette USB) macOS crea file AppleDouble «._*» accanto a
# ogni file: Python li legge come moduli .pth e si ferma con un errore di
# decodifica. Si eliminano prima di ogni chiamata a Python.
pulisci_venv() { find "$VENV" -name '._*' -delete 2>/dev/null || true; }

if [ ! -x "$VENV/bin/python" ]; then
  python3 -m venv "$VENV"
fi
pulisci_venv
"$VENV/bin/python" -m pip install --quiet --upgrade pip
pulisci_venv
"$VENV/bin/python" -m pip install --quiet "piper-tts[alignment]==1.9.2"
pulisci_venv
"$VENV/bin/python" -c "import onnx, piper" >/dev/null

for f in "$MODEL.onnx" "$MODEL.onnx.json"; do
  if [ ! -s "$MODEL_DIR/$f" ]; then
    echo "→ Scarico $f (109 MB circa)…"
    curl -fL --retry 3 --retry-delay 2 -o "$MODEL_DIR/$f.part" "$BASE/$f"
    mv "$MODEL_DIR/$f.part" "$MODEL_DIR/$f"
  fi
done

if ! command -v espeak-ng >/dev/null 2>&1; then
  echo "! espeak-ng non trovato nel PATH: serve per l'IPA delle sillabe." >&2
  echo "  macOS: brew install espeak-ng · Debian/Ubuntu: sudo apt install espeak-ng" >&2
fi

pulisci_venv
echo "✔ Voce pronta: $MODEL_DIR/$MODEL.onnx"
echo "  Python: $VENV/bin/python"

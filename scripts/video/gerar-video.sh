#!/usr/bin/env bash
# Gera o vídeo de instrução a partir de scripts/video/roteiro.js, gravando a
# aplicação de verdade num navegador sem interface.
#
# Pré-requisitos:
#   1. Uma base RECÉM-CRIADA e um servidor do simulador no ar apontando para ela
#      (o roteiro cria, altera, congela e consolida cenários):
#        createdb fci_demo && PGDATABASE=fci_demo npm run setup
#        PGDATABASE=fci_demo PORT=3015 npm start
#   2. Os cenários de demonstração:
#        FCI_URL=http://127.0.0.1:3015 node scripts/video/preparar-base.js
#   3. Chromium, playwright-core (npm install --no-save playwright-core),
#      python3 com venv e ffmpeg.
#
#   FCI_URL=http://127.0.0.1:3015 bash scripts/video/gerar-video.sh
#
# A gravação é em tempo real: leva o tempo do próprio vídeo (cerca de 30 min).
# Na primeira execução instala o Piper num ambiente isolado e baixa a voz
# pt_BR-cadu-medium (~63 MB) do huggingface.co — o mesmo do guia em áudio.
set -euo pipefail
RAIZ=$(cd "$(dirname "$0")/../.." && pwd)
TRAB=${TRAB:-$RAIZ/.video-build}
VOZES=${VOZES:-$RAIZ/.audio-build}
SAIDA=${SAIDA:-$RAIZ/docs/video/guia-simulador-fci.mp4}
: "${FCI_URL:?informe FCI_URL, o endereço do servidor com a base de demonstração}"
VOZ=pt_BR-cadu-medium
URL=https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium
mkdir -p "$TRAB" "$VOZES" "$(dirname "$SAIDA")"

if [ ! -x "$VOZES/venv/bin/python" ]; then
  python3 -m venv "$VOZES/venv"
  "$VOZES/venv/bin/pip" install -q piper-tts
fi
"$VOZES/venv/bin/python" -c "import numpy" 2>/dev/null || "$VOZES/venv/bin/pip" install -q numpy
for arq in "$VOZ.onnx" "$VOZ.onnx.json"; do
  [ -s "$VOZES/$arq" ] || curl -sfL -o "$VOZES/$arq" "$URL/$arq"
done

cd "$RAIZ"
node scripts/video/gravar.js exportar "$TRAB"
"$VOZES/venv/bin/python" scripts/video/sintetiza.py "$TRAB/roteiro.json" "$TRAB" "$VOZES/$VOZ.onnx"
node scripts/video/gravar.js gravar "$TRAB"
python3 scripts/video/montar.py "$TRAB" "$SAIDA"
cp "$TRAB/legendas.srt" "${SAIDA%.mp4}.srt"
echo "gerado: $SAIDA"

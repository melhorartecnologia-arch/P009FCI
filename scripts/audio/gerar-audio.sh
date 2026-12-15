#!/usr/bin/env bash
# Gera o guia em áudio a partir de docs/audio/roteiro.txt.
#
#   bash scripts/audio/gerar-audio.sh            # grava docs/audio/guia-simulador-fci.mp3
#   SAIDA=/tmp/teste.mp3 bash scripts/audio/gerar-audio.sh
#
# Requer python3 (com venv) e ffmpeg. Na primeira execução instala o Piper num
# ambiente isolado e baixa a voz pt_BR-cadu-medium (~63 MB) do huggingface.co.
set -euo pipefail
RAIZ=$(cd "$(dirname "$0")/../.." && pwd)
TRAB=${TRAB:-$RAIZ/.audio-build}
SAIDA=${SAIDA:-$RAIZ/docs/audio/guia-simulador-fci.mp3}
VOZ=pt_BR-cadu-medium
URL=https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium
mkdir -p "$TRAB"

if [ ! -x "$TRAB/venv/bin/python" ]; then
  python3 -m venv "$TRAB/venv"
  "$TRAB/venv/bin/pip" install -q piper-tts
fi
for arq in "$VOZ.onnx" "$VOZ.onnx.json"; do
  [ -s "$TRAB/$arq" ] || curl -sfL -o "$TRAB/$arq" "$URL/$arq"
done

"$TRAB/venv/bin/python" "$RAIZ/scripts/audio/sintetiza.py" \
  "$RAIZ/docs/audio/roteiro.txt" "$TRAB/guia.wav" "$TRAB/capitulos.json" "$TRAB/$VOZ.onnx"

# capítulos e etiquetas embutidos no MP3
python3 - "$TRAB" <<'PY'
import json, sys
t = sys.argv[1]
d = json.load(open(f'{t}/capitulos.json', encoding='utf-8'))
L = [';FFMETADATA1', 'title=Guia em áudio do Simulador FCI', 'artist=Cervejaria Cidade Imperial',
     'album=Simulador FCI · Manual de Funcionalidades', 'genre=Speech',
     'comment=Guia de uso para acompanhar o Manual de Funcionalidades. Ambiente gerencial sem validade fiscal (RN-12).']
for i, c in enumerate(d['capitulos'], 1):
    L += ['', '[CHAPTER]', 'TIMEBASE=1/1000', f'START={int(c["inicio"]*1000)}', f'END={int(c["fim"]*1000)}',
          f'title={i:02d} · {c["titulo"]}']
open(f'{t}/meta.txt', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
PY

# volume em duas passadas: mede e depois corrige, respeitando o teto de pico
FILTRO="highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11"
MED=$(ffmpeg -nostdin -i "$TRAB/guia.wav" -af "$FILTRO:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
LN=$(python3 -c "import json,sys; m=json.loads(sys.argv[1]); print('measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}'.format(**m))" "$MED")
ffmpeg -nostdin -y -loglevel error -i "$TRAB/guia.wav" -i "$TRAB/meta.txt" -map 0:a -map_metadata 1 -map_chapters 1 \
  -af "$FILTRO:$LN:linear=true" -ar 22050 -ac 1 -c:a libmp3lame -b:a 64k -id3v2_version 3 "$SAIDA"
echo "gerado: $SAIDA"

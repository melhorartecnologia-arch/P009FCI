"""Monta o vídeo final a partir dos quadros capturados e da narração.

Para cada capítulo, os quadros (com o horário em que chegaram) viram vídeo a
25 quadros/s; o áudio do capítulo é completado com silêncio até um número
inteiro de quadros, para que a soma dos capítulos não acumule defasagem entre
voz e imagem. No fim: volume normalizado, legendas por frase, capítulos.
"""
import json, math, os, subprocess, sys, wave, textwrap

PASTA, SAIDA = sys.argv[1:3]
FPS = 25
rot = json.load(open(f'{PASTA}/roteiro.json', encoding='utf-8'))

def ff(*args):
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', *args], check=True)

def ts(s):
    h, r = divmod(s, 3600); m, r = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{int(r):02d},{int(round((r - int(r)) * 1000)):03d}'.replace(',1000', ',999')

videos, audios, legendas, capitulos = [], [], [], []
desloc = 0.0
for cap in rot['capitulos']:
    nn = f"{cap['numero']:02d}"
    q = json.load(open(f'{PASTA}/quadros{nn}/quadros.json'))
    linha = json.load(open(f'{PASTA}/linha{nn}.json'))
    D = math.ceil(linha['duracao'] * FPS) / FPS            # inteiro de quadros

    # áudio do capítulo completado até D
    with wave.open(f'{PASTA}/cap{nn}.wav') as w:
        sr, dados = w.getframerate(), w.readframes(w.getnframes())
    falta = int(round(D * sr)) - len(dados) // 2
    with wave.open(f'{PASTA}/capA{nn}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(dados + b'\x00\x00' * max(0, falta))
    audios.append(f'{PASTA}/capA{nn}.wav')

    # quadros → lista do concat com a duração de cada um
    qs = sorted(q['quadros'], key=lambda x: x['t'])
    antes = [x for x in qs if x['t'] <= 0]
    depois = [x for x in qs if 0 < x['t'] < D]
    seq = ([antes[-1]] if antes else [qs[0]]) + depois
    tempos = [0.0] + [x['t'] for x in depois]
    base = os.path.abspath(f'{PASTA}/quadros{nn}')
    L = ['ffconcat version 1.0']
    for i, x in enumerate(seq):
        fim = tempos[i + 1] if i + 1 < len(seq) else D
        L += [f"file '{base}/{x['arq']}'", f'duration {max(0.001, fim - tempos[i]):.4f}']
    L.append(f"file '{base}/{seq[-1]['arq']}'")
    open(f'{PASTA}/lista{nn}.txt', 'w').write('\n'.join(L) + '\n')
    ff('-f', 'concat', '-safe', '0', '-i', f'{PASTA}/lista{nn}.txt', '-t', f'{D:.3f}',
       '-vf', f'fps={FPS},scale=1920:1080:flags=lanczos,format=yuv420p', '-an',
       '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-tune', 'stillimage', '-g', '250', f'{PASTA}/capV{nn}.mp4')
    videos.append(f'{PASTA}/capV{nn}.mp4')

    # legendas: uma por frase, quebrada em até duas linhas de ~46 caracteres
    textos = [t if isinstance(t, str) else t['texto'] for par in cap['paragrafos'] for t in par]
    for t, f in zip(textos, linha['frases']):
        linhas = textwrap.wrap(' '.join(t.split()), 46)
        blocos = [linhas[i:i + 2] for i in range(0, len(linhas), 2)]
        total = sum(len(' '.join(b)) for b in blocos)
        ini, dur = desloc + f['ini'], max(0.6, f['fim'] - f['ini'] - 0.25)
        for b in blocos:
            d = dur * len(' '.join(b)) / total
            legendas.append((ini, ini + d, '\n'.join(b))); ini += d
    capitulos.append((desloc, cap['titulo']))
    print(f"cap {nn} · {cap['titulo']:36} {D/60:5.2f} min · {len(seq)} quadros", flush=True)
    desloc += D

# vídeo e áudio inteiros
open(f'{PASTA}/videos.txt', 'w').write(''.join(f"file '{os.path.abspath(v)}'\n" for v in videos))
ff('-f', 'concat', '-safe', '0', '-i', f'{PASTA}/videos.txt', '-c', 'copy', f'{PASTA}/video.mp4')
open(f'{PASTA}/audios.txt', 'w').write(''.join(f"file '{os.path.abspath(a)}'\n" for a in audios))
ff('-f', 'concat', '-safe', '0', '-i', f'{PASTA}/audios.txt', '-c', 'copy', f'{PASTA}/audio.wav')

# volume em duas passadas
FILTRO = 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11'
med = subprocess.run(['ffmpeg', '-nostdin', '-i', f'{PASTA}/audio.wav', '-af', FILTRO + ':print_format=json', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
m = json.loads(med[med.rindex('{'):med.rindex('}') + 1])
LN = 'measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}'.format(**m)
ff('-i', f'{PASTA}/audio.wav', '-af', f'{FILTRO}:{LN}:linear=true', '-ar', '44100', '-c:a', 'aac', '-b:a', '96k', f'{PASTA}/audio.m4a')

with open(f'{PASTA}/legendas.srt', 'w', encoding='utf-8') as s:
    for i, (a, b, t) in enumerate(legendas, 1):
        s.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
M = [';FFMETADATA1', 'title=Simulador FCI — Guia de uso em vídeo', 'artist=Cervejaria Cidade Imperial',
     'comment=Ambiente gerencial sem validade fiscal (RN-12).']
for i, (ini, titulo) in enumerate(capitulos):
    fim = capitulos[i + 1][0] if i + 1 < len(capitulos) else desloc
    M += ['', '[CHAPTER]', 'TIMEBASE=1/1000', f'START={int(ini * 1000)}', f'END={int(fim * 1000)}', f'title={i + 1:02d} · {titulo}']
open(f'{PASTA}/meta.txt', 'w', encoding='utf-8').write('\n'.join(M) + '\n')
json.dump([{'inicio': round(a, 2), 'titulo': t} for a, t in capitulos], open(f'{PASTA}/capitulos.json', 'w'), ensure_ascii=False, indent=1)
ff('-i', f'{PASTA}/video.mp4', '-i', f'{PASTA}/audio.m4a', '-i', f'{PASTA}/legendas.srt', '-i', f'{PASTA}/meta.txt',
   '-map', '0:v', '-map', '1:a', '-map', '2:s', '-map_metadata', '3', '-map_chapters', '3',
   '-c:v', 'copy', '-c:a', 'copy', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=por',
   '-metadata:s:a:0', 'language=por', '-movflags', '+faststart', SAIDA)
print(f'\nvídeo: {SAIDA} · {desloc / 60:.2f} min · {len(legendas)} legendas · {len(capitulos)} capítulos')

"""Sintetiza a narração do vídeo frase a frase e grava a linha do tempo.

Entrada: roteiro.json exportado por gravar.js. Saída, por capítulo NN:
  capNN.wav     narração do capítulo
  linhaNN.json  { duracao, fimIntro, frases: [{ini, fim}] } em segundos

O diretor de gravação dispara as ações de cada frase no instante «ini».
"""
import json, re, sys, wave
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROTEIRO, PASTA, MODELO = sys.argv[1:4]
voz = PiperVoice.load(MODELO)
SR = voz.config.sample_rate
cfg = SynthesisConfig(length_scale=1.15, sentence_silence=0.36)

# grafias fonéticas só na síntese, conferidas por reconhecimento de fala
PRONUNCIA = [(r'\bPricing\b', 'Práicing'), (r'\bTI\b', 'tê i'), (r'\bSGI\b', 'esse gê i'), (r'\bWeiss\b', 'Váis')]
def pronuncia(t):
    for p, s in PRONUNCIA: t = re.sub(p, s, t)
    return t

def silencio(seg): return np.zeros(int(SR * seg), np.int16)
def sinal():
    partes = []
    for f in (660.0, 880.0):
        t = np.arange(int(SR * 0.16)) / SR
        env = np.sin(np.pi * t / t[-1]) ** 2
        partes += [(0.10 * env * np.sin(2 * np.pi * f * t) * 32767).astype(np.int16), silencio(0.05)]
    return np.concatenate(partes)
def falar(texto):
    return np.concatenate([c.audio_int16_array for c in voz.synthesize(pronuncia(' '.join(texto.split())), syn_config=cfg)])

rot = json.load(open(ROTEIRO, encoding='utf-8'))
for cap in rot['capitulos']:
    nn = f"{cap['numero']:02d}"
    partes, pos = [], 0
    def junta(a):
        global pos
        partes.append(a); pos += len(a)
    junta(silencio(0.5)); junta(sinal()); junta(silencio(0.5))
    junta(falar(cap['anuncio']))
    fim_intro = pos / SR + 0.25
    junta(silencio(0.9))
    frases = []
    for j, par in enumerate(cap['paragrafos']):
        for fr in par:
            texto, pausa = (fr, 0) if isinstance(fr, str) else (fr['texto'], fr.get('pausa', 0))
            a = falar(texto)
            frases.append({'ini': round(pos / SR, 3), 'fim': round((pos + len(a)) / SR, 3)})
            junta(a)
            junta(silencio(0.25 + pausa))    # respiro entre frases (+ tempo de tela para a ação)
        if j < len(cap['paragrafos']) - 1: junta(silencio(0.8))
    junta(silencio(1.4))
    audio = np.concatenate(partes)
    with wave.open(f'{PASTA}/cap{nn}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(audio.tobytes())
    json.dump({'duracao': round(pos / SR, 3), 'fimIntro': round(fim_intro, 3), 'frases': frases},
              open(f'{PASTA}/linha{nn}.json', 'w'), indent=1)
    print(f"cap {nn} · {cap['titulo']:36} {pos / SR / 60:5.2f} min · {len(frases)} frases", flush=True)

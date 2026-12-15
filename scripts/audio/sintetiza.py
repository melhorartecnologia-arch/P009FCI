"""Sintetiza o roteiro em áudio, com pausas, sinal entre capítulos e marcas."""
import re, json, wave, sys
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROTEIRO, SAIDA_WAV, SAIDA_CAP, MODELO = sys.argv[1:5]
voz = PiperVoice.load(MODELO)
SR = voz.config.sample_rate
cfg = SynthesisConfig(length_scale=1.12, sentence_silence=0.32)

# Pronúncia: grafias fonéticas aplicadas só na síntese, conferidas por
# reconhecimento de fala. O roteiro escrito permanece com a grafia normal.
PRONUNCIA = [
    (r'\bPricing\b', 'Práicing'),   # lido como palavra portuguesa: «precinio»
    (r'\bTI\b', 'tê i'),            # «a TI enviou» saía «a tea»
    (r'\bSGI\b', 'esse gê i'),      # saía «os g»
    (r'\bWeiss\b', 'Váis'),         # saía em inglês, «waste»
]
def pronuncia(texto):
    for padrao, troca in PRONUNCIA:
        texto = re.sub(padrao, troca, texto)
    return texto

def silencio(seg):
    return np.zeros(int(SR * seg), np.int16)

def sinal():
    """Dois tons curtos e baixos, com envelope suave, marcando a troca de capítulo."""
    partes = []
    for f in (660.0, 880.0):
        t = np.arange(int(SR * 0.16)) / SR
        env = np.sin(np.pi * t / t[-1]) ** 2
        partes.append((0.10 * env * np.sin(2 * np.pi * f * t) * 32767).astype(np.int16))
        partes.append(silencio(0.05))
    return np.concatenate(partes)

def falar(texto):
    return np.concatenate([c.audio_int16_array for c in voz.synthesize(pronuncia(texto), syn_config=cfg)])

NUM = ['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez',
       'onze', 'doze', 'treze', 'catorze', 'quinze']
texto = open(ROTEIRO, encoding='utf-8').read()
capitulos = [c for c in re.split(r'^# ', texto, flags=re.M) if c.strip()]

faixas, marcas, pos = [], [], 0
for i, cap in enumerate(capitulos):
    titulo, corpo = cap.split('\n', 1)
    titulo = titulo.strip()
    if i > 0:
        bloco = np.concatenate([silencio(1.0), sinal(), silencio(0.8)])
        faixas.append(bloco); pos += len(bloco)
    marcas.append({'titulo': titulo, 'inicio': pos / SR})
    # a abertura começa direto pela saudação; os demais capítulos se anunciam
    if i > 0:
        anuncio = 'Encerramento.' if titulo == 'Encerramento' else f'Parte {NUM[i]}. {titulo}.'
        a = falar(anuncio); faixas += [a, silencio(0.9)]; pos += len(a) + int(SR * 0.9)
    paragrafos = [p.strip() for p in corpo.strip().split('\n\n') if p.strip()]
    for j, par in enumerate(paragrafos):
        a = falar(' '.join(par.split()))
        faixas.append(a); pos += len(a)
        if j < len(paragrafos) - 1:
            faixas.append(silencio(0.85)); pos += int(SR * 0.85)
    print(f'{i+1:2} {titulo:38} {marcas[-1]["inicio"]/60:6.2f} min', flush=True)

faixas.append(silencio(1.5)); pos += int(SR * 1.5)
audio = np.concatenate(faixas)
with wave.open(SAIDA_WAV, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(audio.tobytes())
for k, m in enumerate(marcas):
    m['fim'] = marcas[k + 1]['inicio'] if k + 1 < len(marcas) else pos / SR
json.dump({'duracao': pos / SR, 'capitulos': marcas}, open(SAIDA_CAP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'\nduração total: {pos/SR/60:.1f} min · {SR} Hz')

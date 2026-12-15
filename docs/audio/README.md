# Guia em áudio do Simulador FCI

Áudio de **29 minutos** que conduz o uso do sistema, do primeiro acesso ao
relatório executivo. Foi feito para ser ouvido com o
[Manual de Funcionalidades](../MANUAL_FUNCIONALIDADES.pdf) aberto ao lado: a narração diz em que
página abrir e comenta as figuras.

- **[`guia-simulador-fci.mp3`](guia-simulador-fci.mp3)** — MP3 mono 64 kbps, com os 14 capítulos
  marcados no próprio arquivo; players que leem capítulos (VLC, Apple Podcasts, Pocket Casts)
  permitem saltar direto a cada parte.
- **[`roteiro.txt`](roteiro.txt)** — a transcrição completa, para leitura ou consulta.

## Capítulos

| # | Início | Capítulo | Abra o manual na página |
| --- | --- | --- | --- |
| 1 | 00:00 | Abertura | 1 e 2 — como ler as fichas e o mapa das funcionalidades |
| 2 | 01:45 | Os conceitos que movem o sistema | 45 — apêndice A, as 12 regras de negócio |
| 3 | 04:24 | Primeiro acesso e perfis | 45 — apêndice B, matriz de permissões |
| 4 | 06:03 | Cenários | 3 a 7 — área 1 |
| 5 | 08:19 | Estrutura do produto | 9 — área 2 |
| 6 | 09:56 | Substituição de componentes | 11 a 13 — área 3 |
| 7 | 12:25 | Validação e modo avançado | 14 a 18 — áreas 4 e 5 |
| 8 | 15:10 | Alterações em massa | 20 e 21 — área 6 |
| 9 | 16:26 | Origem e câmbio | 22 a 25 — áreas 7 e 8 |
| 10 | 18:55 | Cálculo e volumes | 26 a 32 — áreas 9 e 10 |
| 11 | 21:41 | Comparação de cenários | 33 a 36 — área 11 |
| 12 | 24:06 | Alertas, relatório e decisão | 37 a 39 — área 12, e página 7 |
| 13 | 26:15 | Dados mestres | 40 e 41 — área 13 |
| 14 | 27:31 | Encerramento | 2 — mapa das funcionalidades |

## Como foi produzido

Voz sintética neural em português do Brasil (Piper, voz `pt_BR-cadu-medium`), gerada offline a
partir do roteiro. Entre as vozes disponíveis, foi escolhida a de melhor inteligibilidade medida por
reconhecimento automático de fala. As siglas que a voz pronunciava errado — Pricing, TI, SGI e o nome
Weiss — recebem grafia fonética só no momento da síntese; o roteiro escrito mantém a grafia normal.
Volume normalizado em −17 LUFS, a faixa usual para conteúdo falado.

Para regenerar o áudio depois de alterar o roteiro, edite `roteiro.txt` mantendo os capítulos
marcados por `# Título` e os parágrafos separados por linha em branco, e rode:

```bash
bash scripts/audio/gerar-audio.sh
```

Requer `python3` e `ffmpeg`. Na primeira execução o script instala o Piper num ambiente isolado e
baixa a voz (~63 MB). Se o roteiro mudar de páginas ou de figuras, confira as citações contra o
manual: a narração diz em que página abrir. A voz tem pequena variação aleatória entre gerações.

> Ambiente gerencial sem validade fiscal (RN-12): o simulador não gera, não assina e não transmite a
> Ficha de Conteúdo de Importação oficial.

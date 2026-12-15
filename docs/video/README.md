# Vídeo de instrução — Simulador FCI

**`guia-simulador-fci.mp4`** — 28 min 53 s, 1920×1080, narrado em português, com
14 capítulos marcados no arquivo e legendas embutidas (também em
`guia-simulador-fci.srt`, para players que preferem o arquivo à parte).

O vídeo percorre o sistema de ponta a ponta numa única história: a troca do
rótulo importado pelo nacional na Água Mineral 1,5 L, que leva o produto de
**58,0% para 39,5%** de conteúdo de importação e o tira da alíquota de 4%. No
caminho passa por todas as áreas — cenários, estrutura, substituição, validação
técnica, alterações em massa, origem, câmbio, volumes, comparação, relatório e
dados mestres —, trocando de perfil quando a tarefa pertence a outra área.

## Capítulos

| Início | Capítulo | Manual de Funcionalidades |
| --- | --- | --- |
| 00:00 | Abertura | — |
| 01:40 | Os conceitos que movem o sistema | cap. 9 |
| 04:06 | Primeiro acesso e perfis | cap. 5 e apêndice B |
| 05:54 | Cenários | cap. 1 |
| 08:14 | Estrutura do produto | cap. 2 |
| 10:01 | Substituição de componentes | cap. 3 |
| 12:14 | Validação e modo avançado | cap. 4 e 5 |
| 15:13 | Alterações em massa | cap. 6 |
| 16:32 | Origem e câmbio | cap. 7 e 8 |
| 19:02 | Cálculo e volumes | cap. 9 e 10 |
| 21:08 | Comparação de cenários | cap. 11 |
| 23:31 | Alertas, relatório e decisão | cap. 12 |
| 25:50 | Dados mestres | cap. 13 |
| 27:22 | Encerramento | — |

Os capítulos aparecem no VLC, no QuickTime e na maioria dos players; as
legendas podem ser ligadas no menu de legendas.

## Como foi produzido

- **As imagens são a aplicação real**, gravada num navegador enquanto um
  roteiro executa cada clique e digitação no momento em que a narração fala
  dele. Nada foi desenhado ou montado à mão.
- **Os dados são de demonstração**, criados por `scripts/video/preparar-base.js`
  numa base vazia. Os percentuais servem para mostrar os recursos e não são os
  da operação.
- **A voz é sintética** (Piper, voz neural pt_BR), a mesma do guia em áudio.
  Para um público amplo, vale regravar a narração com uma voz humana usando as
  legendas como roteiro.

## Como regerar

O roteiro — falas e ações — fica em `scripts/video/roteiro.js`. Depois de
alterá-lo, numa base **recém-criada**:

```bash
createdb fci_demo && PGDATABASE=fci_demo npm run setup
PGDATABASE=fci_demo PORT=3015 npm start            # em outro terminal
FCI_URL=http://127.0.0.1:3015 node scripts/video/preparar-base.js
FCI_URL=http://127.0.0.1:3015 node scripts/video/gravar.js ensaiar .video-build/ensaio   # opcional, ~3 min
FCI_URL=http://127.0.0.1:3015 bash scripts/video/gerar-video.sh
```

O ensaio roda todas as ações sem gravar e salva uma captura por fala, para
conferir o roteiro antes da gravação, que leva o tempo do próprio vídeo. O
gerador termina com erro se alguma ação falhar. Como o roteiro altera e
consolida cenários, cada gravação precisa de uma base nova.

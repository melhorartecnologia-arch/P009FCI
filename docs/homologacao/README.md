# Homologação · 21 a 24/12/2026

| Arquivo | O que é |
| --- | --- |
| `ROTEIRO_TESTES.pdf` | Roteiro passo a passo dos 28 casos de teste (CT-00 a CT-27), com resultado esperado e espaço de registro. Anexos: registro de defeitos, cobertura dos 10 testes do relatório consolidado, parecer de aceite e pontos já conhecidos. |
| `roteiro-testes.html` | Fonte do PDF, gerada pelo script abaixo. |
| `plano-slides/` | Cópia das fontes do plano de teste e validação em slides (13 slides). |
| `fontes/` | IBM Plex Sans e Mono (licença SIL OFL, em `LICENSE-IBM-Plex.txt`). |

## Regerar o roteiro

```bash
node scripts/homologacao/gerar-roteiro.js
```

Os casos ficam em `scripts/homologacao/casos.js`. Precisa do Playwright com Chromium e do `pdfunite` (poppler-utils).

Os resultados esperados foram conferidos na aplicação, numa base recém-criada com `npm run setup` (carga de demonstração). Se a carga mudar, os números dos casos precisam ser conferidos de novo.

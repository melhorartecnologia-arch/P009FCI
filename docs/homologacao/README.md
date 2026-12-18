# Homologação · 21 a 24/12/2026

| Arquivo | O que é |
| --- | --- |
| `ROTEIRO_TESTES.pdf` | Roteiro passo a passo dos 28 casos de teste (CT-00 a CT-27), com resultado esperado, campos para os itens escolhidos pelas áreas e espaço de registro. Anexos: registro de defeitos, cobertura dos 10 testes do relatório consolidado, parecer de aceite e pontos já conhecidos. |
| `PLANO_TESTE_VALIDACAO.pdf` | Plano de teste e validação em PDF, um slide por página (13 slides), sem as notas do apresentador. Gerado por `node scripts/homologacao/gerar-plano-pdf.js`. |
| `roteiro-testes.html` | Fonte do PDF, gerada pelo script abaixo. |
| `plano-slides/` | Cópia das fontes do plano de teste e validação em slides (13 slides). |
| `fontes/` | IBM Plex Sans e Mono (licença SIL OFL, em `LICENSE-IBM-Plex.txt`). |

## Regerar o roteiro

```bash
node scripts/homologacao/gerar-roteiro.js
```

Os casos ficam em `scripts/homologacao/casos.js`. Precisa do Playwright com Chromium e do `pdfunite` (poppler-utils).

Os produtos e insumos dos testes são escolhidos pelas áreas e anotados na tabela 3.1 do roteiro. Os resultados esperados são regras de comportamento (cálculo, permissões, mensagens), conferidas na aplicação; os valores de cada item são anotados no ponto de partida (tabela 3.2) e nos campos de cada caso.

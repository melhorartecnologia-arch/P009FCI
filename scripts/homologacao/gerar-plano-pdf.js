#!/usr/bin/env node
/**
 * Exporta o plano de teste e validação (slides em docs/homologacao/plano-slides)
 * para PDF, um slide por página em 1920 × 1080, sem as notas do apresentador.
 *
 *   node scripts/homologacao/gerar-plano-pdf.js
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '../..');
const DIR = path.join(RAIZ, 'docs/homologacao');
const SLIDES = path.join(DIR, 'plano-slides');
const deck = JSON.parse(fs.readFileSync(path.join(SLIDES, 'deck.json'), 'utf8'));
const css = fs.readFileSync(path.join(SLIDES, 'deck.css'), 'utf8');
const corpo = deck.order.map((id) => fs.readFileSync(path.join(SLIDES, 'slides', `${id}.html`), 'utf8')).join('\n');

const fonte = (familia, arq, peso) =>
  `@font-face{font-family:'${familia}';src:url('fontes/${arq}') format('woff2');font-weight:${peso}}`;
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${deck.title}</title><style>
${fonte('IBM Plex Sans', 'ibm-plex-sans-latin-400-normal.woff2', 400)}
${fonte('IBM Plex Sans', 'ibm-plex-sans-latin-500-normal.woff2', 500)}
${fonte('IBM Plex Sans', 'ibm-plex-sans-latin-600-normal.woff2', 600)}
${fonte('IBM Plex Sans', 'ibm-plex-sans-latin-700-normal.woff2', 700)}
${fonte('IBM Plex Mono', 'ibm-plex-mono-latin-400-normal.woff2', 400)}
${fonte('IBM Plex Mono', 'ibm-plex-mono-latin-500-normal.woff2', 500)}
${fonte('IBM Plex Mono', 'ibm-plex-mono-latin-600-normal.woff2', 600)}
@page{size:1920px 1080px;margin:0}
html,body{margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
${css}
section{width:1920px;height:1080px;position:relative;overflow:hidden;break-after:page}
section:last-of-type{break-after:auto}
aside{display:none}
.entra{animation:none!important;opacity:1!important;transform:none!important}
</style></head><body>${corpo}</body></html>`;

const TMP = path.join(DIR, '.plano.tmp.html');
const PDF = path.join(DIR, 'PLANO_TESTE_VALIDACAO.pdf');

(async () => {
  fs.writeFileSync(TMP, html);
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + TMP, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: PDF, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  fs.unlinkSync(TMP);
  console.log('PDF :', path.relative(RAIZ, PDF), `(${deck.order.length} slides)`);
})().catch((e) => { console.error(e); process.exit(1); });

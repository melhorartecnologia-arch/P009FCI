'use strict';
/**
 * Exporta o roteiro para a síntese, ensaia e grava os capítulos.
 *   node scripts/video/gravar.js exportar <pasta>
 *   node scripts/video/gravar.js ensaiar  <pasta> [números dos capítulos]
 *   node scripts/video/gravar.js gravar   <pasta> [números dos capítulos]
 *
 * O ensaio executa as ações em sequência, sem câmera, e salva uma imagem ao fim
 * de cada frase: confere seletores e estados antes da gravação em tempo real.
 */
const fs = require('fs');
const path = require('path');
const { Diretor } = require('./diretor');
const roteiro = require(process.env.FCI_ROTEIRO || './roteiro');

const [cmd, pasta, ...nums] = process.argv.slice(2);
const BASE = process.env.FCI_URL || 'http://127.0.0.1:3000';
const SENHA = process.env.SEED_SENHA || 'cci@2026';
const caps = roteiro.capitulos.map((c, i) => ({ ...c, numero: i + 1, frases: c.paragrafos.flat() }));

/** Identificadores dos cenários pelo nome (o primeiro com aquele nome). */
async function resolverIds() {
  const J = { 'Content-Type': 'application/json' };
  const r = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: J, body: JSON.stringify({ email: 'custos@cci.local', senha: SENHA }) });
  const { token } = await r.json();
  const { cenarios } = await (await fetch(BASE + '/api/cenarios?limite=500', { headers: { Authorization: 'Bearer ' + token } })).json();
  const ids = {};
  for (const [chave, nome] of Object.entries(roteiro.cenarios || {})) {
    const achados = cenarios.filter((c) => c.nome === nome).sort((a, b) => a.id - b.id);
    if (achados.length) ids[chave] = roteiro.maisRecente?.includes(chave) ? achados[achados.length - 1].id : achados[0].id;
  }
  return ids;
}

(async () => {
  if (cmd === 'exportar') {
    fs.mkdirSync(pasta, { recursive: true });
    fs.writeFileSync(path.join(pasta, 'roteiro.json'), JSON.stringify({
      capitulos: caps.map((c) => ({ numero: c.numero, titulo: c.titulo, anuncio: c.anuncio,
        paragrafos: c.paragrafos.map((p) => p.map((f) => ({ texto: f.texto, pausa: f.pausa || 0 }))) })),
    }, null, 1));
    const palavras = caps.reduce((s, c) => s + c.frases.reduce((a, f) => a + f.texto.split(/\s+/).length, 0), 0);
    console.log(`${caps.length} capítulos · ${caps.reduce((s, c) => s + c.frases.length, 0)} frases · ${palavras} palavras`);
    for (const c of caps) console.log(`  ${String(c.numero).padStart(2)} ${c.titulo.padEnd(38)} ${c.frases.reduce((a, f) => a + f.texto.split(/\s+/).length, 0)} palavras`);
    return;
  }
  if (cmd === 'gravar' || cmd === 'ensaiar') {
    const d = new Diretor({ base: BASE, senha: SENHA, chromiumPath: process.env.FCI_CHROMIUM || '/opt/pw-browsers/chromium' });
    await d.abrir();
    const alvo = nums.length ? caps.filter((c) => nums.includes(String(c.numero))) : caps;
    let falhas = 0;
    for (const c of alvo) {
      const nn = String(c.numero).padStart(2, '0');
      d.ids = await resolverIds();
      if (cmd === 'ensaiar') {
        d.pastaEnsaio = path.join(pasta, 'ensaio');
        fs.mkdirSync(d.pastaEnsaio, { recursive: true });
        const f = await d.capitulo(c, null, null);
        falhas += f;
        console.log(`cap ${nn} · ${c.titulo.padEnd(36)} ${f ? f + ' ação(ões) falharam' : 'ok'}`);
        continue;
      }
      const linha = JSON.parse(fs.readFileSync(path.join(pasta, `linha${nn}.json`), 'utf8'));
      const dir = path.join(pasta, `quadros${nn}`);
      fs.rmSync(dir, { recursive: true, force: true });
      const t = Date.now();
      const n = await d.capitulo(c, linha, dir);
      console.log(`cap ${nn} · ${c.titulo.padEnd(36)} ${n} quadros · ${((Date.now() - t) / 60000).toFixed(1)} min de gravação`);
    }
    await d.fechar();
    if (d.atrasos.length) { console.log('\natrasos de ação:'); d.atrasos.forEach((a) => console.log('  ' + a)); }
    if (d.falhasAcao) console.log(`\n${d.falhasAcao} ação(ões) falharam na gravação`);
    process.exit(falhas || d.falhasAcao ? 1 : 0);
  }
  console.error('uso: gravar.js exportar|ensaiar|gravar <pasta> [capítulos]'); process.exit(2);
})().catch((e) => { console.error('FALHA:', e.stack || e.message); process.exit(1); });

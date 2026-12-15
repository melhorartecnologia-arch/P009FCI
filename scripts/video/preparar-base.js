'use strict';
/**
 * Prepara a base de demonstração do vídeo, depois de `npm run setup`:
 * três hipóteses que contam uma história (orçamento, estresse cambial e troca
 * do rótulo importado pelo nacional na Água Mineral) e uma revisão congelada.
 * Tudo pela API, como faria um usuário.
 *   FCI_URL=http://127.0.0.1:3000 node scripts/video/preparar-base.js
 */
const BASE = process.env.FCI_URL || 'http://127.0.0.1:3000';
const SENHA = process.env.SEED_SENHA || 'cci@2026';
const J = { 'Content-Type': 'application/json' };
const login = async (e) => ({ ...J, Authorization: 'Bearer ' + (await (await fetch(BASE + '/api/auth/login',
  { method: 'POST', headers: J, body: JSON.stringify({ email: e, senha: SENHA }) })).json()).token });
const chamar = async (H, m, u, b) => {
  const r = await fetch(BASE + '/api' + u, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status >= 300) throw new Error(`${m} ${u} → ${r.status} ${j.erro || ''}`);
  return j;
};

(async () => {
  const cu = await login('custos@cci.local'), ct = await login('controladoria@cci.local'), co = await login('compras@cci.local');
  const { cenarios } = await chamar(cu, 'GET', '/cenarios');
  if (cenarios.length) throw new Error(`a base já tem ${cenarios.length} cenário(s): use uma base recém-criada`);
  const novo = async (nome, tipo, ciclo) => (await chamar(cu, 'POST', '/cenarios', { nome, tipo, ciclo })).cenario.id;

  const rev = await novo('Revisão Novembro/2026', 'revisao', 'Nov/2026');
  await chamar(ct, 'POST', `/cenarios/${rev}/gov/congelar`, {});
  const a = await novo('Orçamento Anual 2027', 'orcamento', '2027');
  const b = await novo('Estresse cambial — dólar a R$ 6,40', 'revisao', 'Dez/2026');
  await chamar(co, 'PUT', `/cenarios/${b}/sim/cambio`, { moeda: 'USD', cotacao: 6.4 });
  await chamar(cu, 'POST', `/cenarios/${b}/gov/direcionamentos`, { area: 'Compras', prioridade: 'alta',
    texto: 'Avaliar contrato de câmbio a termo para os insumos em dólar antes do fechamento do orçamento.' });
  const c = await novo('Rótulo nacional na Água Mineral', 'revisao', 'Dez/2026');
  await chamar(cu, 'POST', `/cenarios/${c}/sim/substituicao`, { prodId: 'PA-9003', idx: 2, refSubstituto: 'MP-4001', modo: 'integral' });
  await chamar(cu, 'POST', `/cenarios/${a}/duplicar`, {});
  await chamar(cu, 'PUT', '/comparacao/selecao', { cenarioIds: [a, b, c] });
  console.log('cenários de demonstração:', { rev, a, b, c });
})().catch((e) => { console.error('FALHA:', e.message); process.exit(1); });

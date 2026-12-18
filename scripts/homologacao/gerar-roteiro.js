#!/usr/bin/env node
/**
 * Gera o roteiro de testes e validação em HTML e PDF.
 *
 *   node scripts/homologacao/gerar-roteiro.js
 *
 * Saídas: docs/homologacao/roteiro-testes.html e docs/homologacao/ROTEIRO_TESTES.pdf
 * Os casos ficam em scripts/homologacao/casos.js.
 */
const fs = require('fs');
const path = require('path');
const { CASOS, DIAS, ITENS } = require('./casos');

const RAIZ = path.resolve(__dirname, '../..');
const DESTINO = path.join(RAIZ, 'docs/homologacao');
const HTML = path.join(DESTINO, 'roteiro-testes.html');
const PDF = path.join(DESTINO, 'ROTEIRO_TESTES.pdf');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// «…» e números em destaque discreto; o resto é texto puro
const rico = (s) => esc(s).replace(/«([^»]+)»/g, '<q>$1</q>');

const ACESSOS = [
  ['TI', 'ti@cci.local', 'Administrador'],
  ['Custos', 'custos@cci.local', 'Simulador'],
  ['Compras', 'compras@cci.local', 'Simulador'],
  ['Pricing', 'pricing@cci.local', 'Simulador'],
  ['Fiscal', 'fiscal@cci.local', 'Simulador'],
  ['Controladoria', 'controladoria@cci.local', 'Validador'],
  ['SGI/CGI', 'sgi@cci.local', 'Validador'],
  ['Industrial', 'industrial@cci.local', 'Especialista'],
  ['PCP', 'pcp@cci.local', 'Especialista'],
  ['Negócio', 'negocio@cci.local', 'Aprovador'],
];

const CRONOGRAMA = {
  seg: [['08h30', 'Abertura e preparação', 'CT-00'], ['09h30', 'Acesso e cenários', 'CT-01 a CT-04'], ['13h30', 'Estrutura e cálculo', 'CT-05 a CT-08'], ['16h00', 'Integrações e parâmetros', 'CT-09'], ['17h00', 'Registro do dia', '—']],
  ter: [['08h30', 'Substituição integral e parcial', 'CT-10 · CT-11'], ['10h30', 'Proporções e reversão', 'CT-12 · CT-13'], ['13h30', 'Modo avançado e validação técnica', 'CT-14 · CT-15'], ['15h30', 'Lote e perfis restritos', 'CT-16 · CT-17'], ['17h00', 'Registro do dia', '—']],
  qua: [['08h30', 'Origem e CST', 'CT-18 · CT-19'], ['10h00', 'Câmbio e valor aduaneiro', 'CT-20 a CT-22'], ['13h30', 'Saídas e comparação', 'CT-23 · CT-24'], ['15h30', 'Conciliação com o Fiscal', 'CT-25'], ['17h00', 'Triagem final · correção à noite', '—']],
  qui: [['08h30', 'Alertas, relatório e direcionamentos', 'CT-26'], ['09h15', 'Congelar e consolidar', 'CT-27'], ['10h00', 'Reteste dos defeitos corrigidos', 'Anexo A'], ['11h00', 'Parecer de aceite', 'Anexo C']],
};

const COBERTURA = [
  ['1', 'Integridade da estrutura', 'CT-06 · CT-07'],
  ['2', 'Substituição integral', 'CT-10'],
  ['3', 'Substituição parcial', 'CT-11 · CT-12'],
  ['4', 'Origem fiscal divergente', 'CT-18'],
  ['5', 'Variação cambial', 'CT-20'],
  ['6', 'Custos internacionais', 'CT-21'],
  ['7', 'Alteração em lote', 'CT-16'],
  ['8', 'Controle de acesso', 'CT-01 · CT-17'],
  ['9', 'Rastreabilidade', 'CT-03 · CT-04'],
  ['10', 'Conciliação', 'CT-08 · CT-25'],
];

// Situação prévia vem da análise de aderência feita sobre o relatório consolidado
const REGISTROS = [
  ['01', 'Unidade de simulação', 'Parcial', 'CT-05 · CT-08'],
  ['02', 'Exclusão de componentes obrigatórios', 'Atende', 'CT-06'],
  ['03', 'Substituição nacional e importado', 'Atende', 'CT-10 · CT-11 · CT-13'],
  ['04', 'Percentual versus quantidade', 'Atende', 'CT-11 · CT-12'],
  ['05', 'Equivalência técnica dos materiais', 'Parcial', 'CT-14 · CT-15'],
  ['06', 'Materialidade dos insumos', 'Atende', 'CT-05 · CT-24'],
  ['07', 'Controle de permissões', 'Parcial', 'CT-01 · CT-07 · CT-17'],
  ['08', 'Simulação em lote', 'Atende', 'CT-16'],
  ['09', 'Comparação de cenários', 'Atende', 'CT-02 a CT-04 · CT-24'],
  ['10', 'Origem fiscal versus cadastro', 'Parcial', 'CT-18'],
  ['11', 'Participação e conteúdo importado', 'Atende', 'CT-18 · CT-19'],
  ['12', 'Componentes do custo de importação', 'Diverge', 'CT-08 · CT-21'],
  ['13', 'Definição do custo-base', 'Parcial', 'CT-23'],
  ['14', 'Simulação cambial', 'Parcial', 'CT-20'],
  ['15', 'Origem dos dados', 'Parcial', 'CT-09'],
  ['16', 'Segregação de custos no Portal', 'Parcial', 'CT-21'],
  ['17', 'Moeda e dupla conversão', 'Parcial', 'CT-20'],
  ['18', 'Cadastros incompletos', 'Parcial', '— (sem caso direto)'],
  ['19', 'Dependência da integração', 'Parcial', 'CT-09 · CT-22'],
];

const CONHECIDOS = [
  ['divergencia', 'CT-21', 'Valor aduaneiro', 'O sistema soma II, IPI e PIS/COFINS de importação, como pede a ERS (RF-059). A discussão de 01/09 os excluiu.'],
  ['parcial', 'CT-18', 'Origem do cadastro', 'A divergência entre cadastro e classificação é sinalizada como aviso. A regra oficial de origem ainda depende do Fiscal.'],
  ['parcial', 'CT-20', 'Frete e seguro', 'São tratados em reais. Se chegarem em moeda estrangeira, entram sem conversão.'],
  ['parcial', 'CT-25', 'Conciliação', 'Não há rotina automática. O confronto com os casos do Fiscal é feito à mão.'],
  ['atencao', 'CT-17', 'Lote pelo Pricing', 'Pela matriz da ERS, o Pricing aplica alteração em lote, inclusive em itens de estrutura. Ajuste 5 do plano.'],
  ['atencao', 'CT-23', 'Preço zero aceito', 'Encontrado ao preparar este roteiro: preço 0,00 numa UF é aceito sem aviso e derruba a média, elevando o CI%.'],
];
const ROTULO_K = { divergencia: 'Divergência', parcial: 'Parcial', atencao: 'Atenção' };

// ---------------------------------------------------------------------------

function caixas(id) {
  return `<div class="reg">
    <div class="reg-id">${id}</div>
    <div class="reg-l"><span class="cx"></span>Passou</div>
    <div class="reg-l"><span class="cx"></span>Falhou</div>
    <div class="reg-l"><span class="cx"></span>Bloqueado</div>
    <div class="reg-l"><span class="cx"></span>Divergência conhecida</div>
    <div class="reg-c">Defeito nº <span class="ln"></span></div>
    <div class="reg-c">Evidência <span class="ln lg"></span></div>
    <div class="reg-c">Executado em <span class="ln sm"></span>/12 às <span class="ln sm"></span></div>
  </div>`;
}

function tabelaLote() {
  const linha = '<tr><td></td><td></td><td></td><td></td><td></td></tr>';
  return `<table class="t-preencher">
    <thead><tr><th style="width:30%">Produto afetado</th><th style="width:14%">CI% antes</th><th style="width:14%">CI% depois</th><th style="width:16%">Muda de faixa?</th><th>Confere com a aba Cálculo?</th></tr></thead>
    <tbody>${linha.repeat(5)}</tbody></table>`;
}

function itensDoCaso(c) {
  if (!c.itens || !c.itens.length) return '';
  return `<p class="itens"><b>Itens.</b> ${c.itens.map((i) => `<span class="it">${esc(i)}</span>`).join(' ')} <span class="dica">códigos na tabela 3.1</span></p>`;
}

function camposDoCaso(c) {
  if (!c.campos || !c.campos.length) return '';
  return `<div class="campos">${c.campos.map((k) => `<div><span>${esc(k)}</span><i></i></div>`).join('')}</div>`;
}

function tabelaConciliacao() {
  const linha = '<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
  return `<table class="t-preencher">
    <thead><tr><th style="width:22%">Produto</th><th style="width:12%">CI% Fiscal</th><th style="width:12%">CI% simulador</th><th style="width:11%">Diferença (p.p.)</th><th>Causa da diferença</th><th style="width:13%">Conhecida?</th></tr></thead>
    <tbody>${linha.repeat(3)}</tbody></table>`;
}

function caso(c) {
  const tag = c.conhecido ? `<span class="k-tag ${c.conhecido}">${ROTULO_K[c.conhecido]}</span>` : '';
  return `<article class="caso" id="${c.id}">
    <header class="caso-cab">
      <p class="caso-id">${c.id}</p>
      <h3>${esc(c.titulo)}</h3>${tag}
    </header>
    <dl class="meta">
      <div><dt>Quando</dt><dd>${DIAS[c.dia].nome.split('-')[0]} ${DIAS[c.dia].data} · ${c.hora}</dd></div>
      <div><dt>Perfil</dt><dd>${esc(c.perfis)}</dd></div>
      <div><dt>Cobre</dt><dd>${esc(c.cobre)}</dd></div>
    </dl>
    <p class="obj"><b>Objetivo.</b> ${rico(c.objetivo)}</p>
    <p class="pre"><b>Antes de começar.</b> ${c.pre.map(rico).join(' ')}</p>
    ${itensDoCaso(c)}${camposDoCaso(c)}
    <table class="passos">
      <thead><tr><th class="n">#</th><th>Ação</th><th>Resultado esperado</th><th class="ok">OK</th></tr></thead>
      <tbody>${c.passos.map((p, i) => `<tr><td class="n">${i + 1}</td><td>${rico(p[0])}</td><td>${rico(p[1])}</td><td class="ok"><span class="cx"></span></td></tr>`).join('')}</tbody>
    </table>
    ${c.tabela === 'conciliacao' ? tabelaConciliacao() : c.tabela === 'lote' ? tabelaLote() : ''}
    ${c.nota ? `<p class="nota ${c.conhecido || ''}">${rico(c.nota)}</p>` : ''}
    ${caixas(c.id)}
  </article>`;
}

function dia(chave) {
  const d = DIAS[chave];
  const casos = CASOS.filter((c) => c.dia === chave);
  return `<section class="dia">
    <header class="dia-cab">
      <p class="olho">${d.nome} · ${d.data}</p>
      <h2>${esc(d.titulo)}</h2>
      <p class="hor">${d.horario} · ${casos.length} casos</p>
    </header>
    <table class="agenda">${CRONOGRAMA[chave].map((b) => `<tr><td class="h">${b[0]}</td><td>${esc(b[1])}</td><td class="c">${b[2]}</td></tr>`).join('')}</table>
    <p class="saida">${esc(d.saida)}</p>
    ${casos.map(caso).join('')}
    ${chave === 'qui' ? reteste() : ''}
  </section>`;
}

function reteste() {
  return `<article class="caso">
    <header class="caso-cab"><p class="caso-id">10h00</p><h3>Reteste</h3></header>
    <p class="obj"><b>Objetivo.</b> Repetir os passos que falharam, para cada defeito corrigido na janela de quarta à noite.</p>
    <table class="passos">
      <thead><tr><th class="n">#</th><th>Ação</th><th>Resultado esperado</th><th class="ok">OK</th></tr></thead>
      <tbody>
        <tr><td class="n">1</td><td>No Anexo A, separe os defeitos marcados como corrigidos.</td><td>Lista do reteste, em ordem de severidade.</td><td class="ok"><span class="cx"></span></td></tr>
        <tr><td class="n">2</td><td>Para cada um, repita o caso inteiro, não só o passo que falhou.</td><td>O caso passa do início ao fim.</td><td class="ok"><span class="cx"></span></td></tr>
        <tr><td class="n">3</td><td>Rode de novo CT-08 e CT-16.</td><td>Mesmos números anotados na primeira execução: a correção não mexeu no cálculo-base nem no lote.</td><td class="ok"><span class="cx"></span></td></tr>
        <tr><td class="n">4</td><td>Atualize a coluna «Reteste» do Anexo A.</td><td>Cada defeito como fechado ou reaberto.</td><td class="ok"><span class="cx"></span></td></tr>
      </tbody>
    </table>
  </article>`;
}

const CSS = `
@font-face{font-family:'Plex';src:url('fontes/ibm-plex-sans-latin-400-normal.woff2') format('woff2');font-weight:400}
@font-face{font-family:'Plex';src:url('fontes/ibm-plex-sans-latin-400-italic.woff2') format('woff2');font-weight:400;font-style:italic}
@font-face{font-family:'Plex';src:url('fontes/ibm-plex-sans-latin-500-normal.woff2') format('woff2');font-weight:500}
@font-face{font-family:'Plex';src:url('fontes/ibm-plex-sans-latin-600-normal.woff2') format('woff2');font-weight:600}
@font-face{font-family:'Plex';src:url('fontes/ibm-plex-sans-latin-700-normal.woff2') format('woff2');font-weight:700}
@font-face{font-family:'PlexMono';src:url('fontes/ibm-plex-mono-latin-400-normal.woff2') format('woff2');font-weight:400}
@font-face{font-family:'PlexMono';src:url('fontes/ibm-plex-mono-latin-500-normal.woff2') format('woff2');font-weight:500}
@font-face{font-family:'PlexMono';src:url('fontes/ibm-plex-mono-latin-600-normal.woff2') format('woff2');font-weight:600}
:root{--escuro:#221F1D;--tinta:#2B2724;--suave:#6E6760;--linha:#DDD6CA;--claro:#F4F1EA;--painel:#FBF9F4;--ouro:#C9A05A;--ouro-d:#8F6825;
  --div:#A03D2C;--div-bg:#F5E5E0;--par:#8A5E12;--par-bg:#F6ECD6;--ate:#2F5F7A;--ate-bg:#E4EEF3;--ok:#2F6B46}
@page{size:A4;margin:16mm 15mm 17mm 15mm}
@page capa{margin:0}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:'Plex','DejaVu Sans',sans-serif;font-size:9.4pt;line-height:1.45;color:var(--tinta);background:#fff}
.mono,.caso-id,.c,.h,td.n{font-family:'PlexMono','DejaVu Sans Mono',monospace}
q{quotes:'«' '»'}
h1,h2,h3{margin:0;font-weight:600;letter-spacing:-.01em}
p{margin:0}

/* Capa */
.capa{page:capa;height:297mm;background:var(--escuro);color:#F4F1EA;padding:26mm 22mm 20mm;display:flex;flex-direction:column;break-after:page}
.capa .marca{display:flex;align-items:center;gap:10px;font-size:9pt;color:#BDB4A6;letter-spacing:.04em}
.capa .cubo{width:30px;height:30px;border:1.5px solid var(--ouro);color:var(--ouro);display:grid;place-items:center;font-family:'PlexMono';font-size:8pt;font-weight:600}
.capa .olho{margin-top:62mm;color:var(--ouro);font-family:'PlexMono';font-size:9pt;letter-spacing:.14em;text-transform:uppercase}
.capa h1{font-size:34pt;line-height:1.08;margin-top:6mm;font-weight:600;max-width:150mm}
.capa .sub{margin-top:7mm;font-size:12pt;color:#D8D0C3;max-width:140mm;line-height:1.5}
.capa .numeros{margin-top:auto;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #4A443F;padding-top:7mm;gap:6mm}
.capa .numeros b{display:block;font-size:22pt;font-weight:600;color:#F4F1EA;font-family:'PlexMono'}
.capa .numeros span{font-size:8.5pt;color:#BDB4A6}
.capa .rod{margin-top:9mm;font-size:8pt;color:#8F877C}

/* Seções */
.secao{break-before:page}
.secao>h2,.anexo>h2{font-size:17pt;margin-bottom:2mm}
.secao>.lead,.anexo>.lead{color:var(--suave);font-size:10pt;margin-bottom:4mm;max-width:165mm}
h4{font-size:10.5pt;font-weight:600;margin:4.5mm 0 1.8mm;color:var(--escuro)}
.secao p+p{margin-top:2mm}
ul.lista{margin:1mm 0 0;padding-left:4.5mm}
ul.lista li{margin:.7mm 0}
.grade2{display:grid;grid-template-columns:1fr 1fr;gap:6mm}

table{border-collapse:collapse;width:100%}
th{font-size:7.6pt;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--suave);text-align:left;padding:1.6mm 2mm;border-bottom:1.2px solid var(--escuro)}
td{padding:1.7mm 2mm;border-bottom:.6px solid var(--linha);vertical-align:top}
tr{break-inside:avoid}
.t-simples td.mono{font-size:8.6pt}
.t-num td:nth-child(n+3){text-align:right;font-family:'PlexMono'}
.t-num th:nth-child(n+3){text-align:right}

.status{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:2mm}
.status div{border:1px solid var(--linha);background:var(--painel);padding:2.5mm 3mm;border-radius:2px}
.status b{display:block;font-size:9.6pt;margin-bottom:1mm}
.status p{font-size:8.4pt;color:var(--suave)}
.sev td:first-child{font-weight:600;width:22%}

/* Dias */
.dia{break-before:page}
.dia-cab{border-bottom:2px solid var(--escuro);padding-bottom:3mm;margin-bottom:3mm;display:grid;grid-template-columns:1fr auto;align-items:end;column-gap:6mm}
.dia-cab .olho{grid-column:1/3;font-family:'PlexMono';font-size:8.4pt;letter-spacing:.12em;text-transform:uppercase;color:var(--ouro-d)}
.dia-cab h2{font-size:20pt;margin-top:1mm}
.dia-cab .hor{font-family:'PlexMono';font-size:9pt;color:var(--suave)}
.semana tr.ini td{border-top:1.2px solid var(--escuro)}
.semana td{padding:1mm 2mm;font-size:8.8pt}
.secao ul.lista,.secao .t-simples td,.secao .sev td,.secao .agenda td{font-size:8.7pt}
.secao .t-simples td,.secao .sev td,.secao .agenda td{padding-top:1.1mm;padding-bottom:1.1mm}
.status div{padding:2mm 2.6mm}
.semana td.h{color:var(--ouro-d);font-weight:600}
.agenda td{border-bottom:.6px solid var(--linha);padding:1.3mm 2mm}
.agenda td.h{width:16mm;color:var(--ouro-d);font-weight:600}
.agenda td.c{text-align:right;color:var(--suave);font-size:8.6pt;width:34mm}
.saida{margin:3mm 0 6mm;background:var(--claro);padding:2.6mm 3.5mm;font-size:8.8pt;border-left:3px solid var(--ouro)}

/* Caso */
.caso{margin:0 0 6mm;border:1px solid var(--linha);border-radius:3px;overflow:hidden;break-inside:avoid}
.caso-cab{background:var(--escuro);color:#F4F1EA;padding:2.6mm 4mm;display:flex;align-items:baseline;gap:4mm;break-after:avoid}
.caso-id{color:var(--ouro);font-weight:600;font-size:10pt}
.caso-cab h3{font-size:11.5pt;flex:1}
.k-tag{font-size:7.4pt;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:.6mm 2.2mm;border-radius:2px}
.k-tag.divergencia{background:var(--div-bg);color:var(--div)}
.k-tag.parcial{background:var(--par-bg);color:var(--par)}
.k-tag.atencao{background:var(--ate-bg);color:var(--ate)}
.meta{display:grid;grid-template-columns:40mm 1fr 1fr;margin:0;background:var(--painel);border-bottom:1px solid var(--linha);break-after:avoid}
.meta div{padding:2mm 4mm;border-right:1px solid var(--linha)}
.meta div:last-child{border-right:0}
.meta dt{font-size:7pt;text-transform:uppercase;letter-spacing:.08em;color:var(--suave)}
.meta dd{margin:.4mm 0 0;font-size:8.6pt;font-weight:500}
.obj,.pre{padding:2.4mm 4mm 0;font-size:9pt}
.pre{color:#4A443F;padding-bottom:2.5mm}
.passos{margin:0}
.passos th{background:#fff;border-top:1px solid var(--linha)}
.passos th:first-child,.passos td:first-child{padding-left:4mm}
.passos th:last-child,.passos td:last-child{padding-right:4mm}
.passos td.n,.passos th.n{width:9mm;color:var(--ouro-d);font-weight:600}
.passos td:nth-child(2){width:46%}
.passos td.ok,.passos th.ok{width:11mm;text-align:center}
.cx{display:inline-block;width:3.4mm;height:3.4mm;border:1px solid #8F877C;border-radius:1px;vertical-align:-.6mm}
.nota{margin:3mm 4mm 0;padding:2.4mm 3mm;font-size:8.6pt;background:var(--claro);border-left:3px solid var(--ouro)}
.nota.divergencia{background:var(--div-bg);border-color:var(--div)}
.nota.parcial{background:var(--par-bg);border-color:var(--par)}
.nota.atencao{background:var(--ate-bg);border-color:var(--ate)}
.reg{display:flex;flex-wrap:wrap;gap:2mm 6mm;padding:3mm 4mm;margin-top:3mm;border-top:1px dashed var(--linha);font-size:8.4pt;color:#4A443F;break-inside:avoid}
.reg-id{font-family:'PlexMono';font-weight:600;color:var(--ouro-d)}
.reg-l{display:flex;gap:1.6mm;align-items:center}
.reg-c{display:flex;gap:1.6mm;align-items:flex-end}
.ln{display:inline-block;width:18mm;border-bottom:.8px solid #8F877C;height:3.6mm}
.ln.lg{width:52mm}.ln.sm{width:8mm}
.t-preencher{margin:3mm 0 0}
.t-itens td{padding:1.1mm 2mm;font-size:8.6pt}
.t-itens td.campo{border:.6px solid var(--linha);height:7.6mm}
.t-itens td.id{color:var(--ouro-d);font-weight:600}
.t-itens tr.grupo td{font-size:7.6pt;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:var(--suave);background:var(--claro);padding:1.3mm 2mm}
.itens{padding:0 4mm 2.4mm;font-size:8.8pt}
.itens .it{display:inline-block;font-family:'PlexMono';font-weight:600;font-size:8.4pt;color:var(--ouro-d);border:1px solid var(--ouro);border-radius:2px;padding:0 1.6mm;margin-right:1mm}
.itens .dica{color:var(--suave);font-size:8pt;margin-left:1.5mm}
.campos{display:grid;grid-template-columns:repeat(auto-fill,minmax(36mm,1fr));gap:2mm;padding:0 4mm 3mm}
.campos div{border:1px solid var(--linha);border-radius:2px;padding:1.2mm 2mm 0;height:11mm;background:#fff}
.campos span{display:block;font-size:6.8pt;text-transform:uppercase;letter-spacing:.06em;color:var(--suave)}
.t-preencher th{padding-left:4mm}
.t-preencher td{height:9mm;border:.6px solid var(--linha)}
.caso .t-preencher{width:calc(100% - 8mm);margin:3mm 4mm 0}

/* Anexos */
.anexo{break-before:page}
.t-defeitos td{height:10.5mm;border:.6px solid var(--linha)}
.t-defeitos th{font-size:7pt}
.situ{font-size:7.6pt;font-weight:600;text-transform:uppercase;letter-spacing:.05em}
.situ.Atende{color:var(--ok)}.situ.Parcial{color:var(--par)}.situ.Diverge{color:var(--div)}
.t-parecer td{padding:.75mm 2mm;font-size:8.7pt}
.t-parecer td.campo{border:.6px solid var(--linha);width:22mm}
.legenda{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5mm 5mm;font-size:8.4pt;margin:2mm 0 4mm}
.legenda b{font-family:'PlexMono';color:var(--ouro-d);margin-right:1.5mm}
.lista-k{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.lista-k div{border:1px solid var(--linha);padding:3mm;border-radius:2px;break-inside:avoid}
.lista-k h3{font-size:10pt;margin:1.2mm 0 1mm}
.lista-k p{font-size:8.6pt;color:#4A443F}
.assin{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8mm;margin-top:7mm}
.assin div{border-top:.8px solid var(--tinta);padding-top:1.5mm;font-size:8.4pt;color:var(--suave)}
`;

function documento() {
  const totalPassos = CASOS.reduce((a, c) => a + c.passos.length, 0);
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Roteiro de testes e validação · Simulador FCI</title>
<style>${CSS}</style></head><body>

<section class="capa">
  <div class="marca"><div class="cubo">CCI</div><div>Simulador FCI · Cervejaria Cidade Imperial</div></div>
  <p class="olho">Homologação · 21 a 24 de dezembro de 2026</p>
  <h1>Roteiro de testes e validação</h1>
  <p class="sub">O passo a passo para executar cada caso de teste, com o resultado esperado já conferido na aplicação e o espaço para registrar o que aconteceu. Acompanha o plano de teste e validação em slides.</p>
  <div class="numeros">
    <div><b>${CASOS.length}</b><span>casos de teste</span></div>
    <div><b>${totalPassos}</b><span>passos com resultado esperado</span></div>
    <div><b>10</b><span>testes do relatório consolidado cobertos</span></div>
    <div><b>3½</b><span>dias, de segunda a quinta de manhã</span></div>
  </div>
  <p class="rod">Os produtos e insumos dos testes são escolhidos pelas áreas e anotados na tabela 3.1 antes do início. Documento de trabalho da homologação: não define responsáveis.</p>
</section>

<section class="secao">
  <h2>1. Como usar este roteiro</h2>
  <p class="lead">Cada caso tem um objetivo, o que precisa estar pronto antes, os passos com o resultado esperado ao lado, e uma faixa de registro no fim. Execute na ordem do cronograma: vários casos usam cenários criados em casos anteriores.</p>

  <div class="grade2">
    <div>
      <h4>1.1 Convenções</h4>
      <ul class="lista">
        <li>Percentuais como na tela, com uma casa decimal. Entre parênteses, o valor com mais casas que aparece na memória de cálculo.</li>
        <li>Diferença de até 0,1 p.p. contra o esperado é arredondamento, não defeito.</li>
        <li>Texto entre «aspas» é rótulo de botão, nome de cenário ou trecho da mensagem do sistema. A mensagem pode ter mais texto do que o citado.</li>
        <li>Os códigos dos cenários (CEN-nnn) variam. Os nomes «HML · …» sugeridos aqui são o que liga um caso ao outro.</li>
        <li>Marque a coluna OK de cada passo. Um passo que falha faz o caso falhar, mas siga até o fim se os passos seguintes não dependerem dele.</li>
      </ul>
    </div>
    <div>
      <h4>1.2 Acessos por área</h4>
      <table class="t-simples">
        <thead><tr><th>Área</th><th>Login</th><th>Perfil</th></tr></thead>
        <tbody>${ACESSOS.map((a) => `<tr><td>${a[0]}</td><td class="mono">${a[1]}</td><td>${a[2]}</td></tr>`).join('')}</tbody>
      </table>
      <p style="margin-top:2mm;font-size:8.4pt;color:var(--suave)">As senhas são entregues pela TI. Use um navegador por login, ou saia antes de trocar de área.</p>
    </div>
  </div>

  <h4>1.3 Como registrar o resultado de cada caso</h4>
  <div class="status">
    <div><b>Passou</b><p>Todos os passos deram o resultado esperado.</p></div>
    <div><b>Falhou</b><p>Algum passo deu outro resultado. Abra um defeito no Anexo A e anote o número.</p></div>
    <div><b>Bloqueado</b><p>Não foi possível executar: ambiente fora, dado ausente, caso anterior com falha.</p></div>
    <div><b>Divergência conhecida</b><p>Resultado já previsto (Anexo D). Executa, anota e leva ao parecer, sem abrir defeito.</p></div>
  </div>

  <div class="grade2" style="margin-top:2mm">
    <div>
      <h4>1.4 Severidade do defeito</h4>
      <table class="sev"><tbody>
        <tr><td>Bloqueante</td><td>Impede seguir o roteiro ou dá um CI% errado sem aviso. Corrige antes de quinta.</td></tr>
        <tr><td>Alta</td><td>Resultado errado com contorno conhecido, ou permissão indevida. Corrige na janela de quarta ou vira decisão no parecer.</td></tr>
        <tr><td>Média</td><td>Funciona, mas confunde: mensagem, rótulo, ordem. Vai para a rodada seguinte.</td></tr>
        <tr><td>Baixa</td><td>Acabamento visual. Vai para a rodada seguinte.</td></tr>
      </tbody></table>
    </div>
    <div>
      <h4>1.5 Fluxo dos defeitos</h4>
      <table class="agenda"><tbody>
        <tr><td class="h">Na hora</td><td>Registrar no Anexo A, com o caso, o passo e a evidência (captura de tela).</td></tr>
        <tr><td class="h">17h00</td><td>Triagem do dia: confirmar severidade e o que entra na correção.</td></tr>
        <tr><td class="h">Qua noite</td><td>Janela única de correção. O ambiente não muda em outro horário.</td></tr>
        <tr><td class="h">Qui 10h</td><td>Reteste dos corrigidos, repetindo o caso inteiro.</td></tr>
      </tbody></table>
    </div>
  </div>

</section>

<section class="secao">
  <h2>2. A semana</h2>
  <p class="lead">Segunda a quarta em período integral; quinta só de manhã, véspera de Natal. A única janela de correção é quarta à noite.</p>
  <table class="semana">
    <thead><tr><th style="width:24%">Dia</th><th style="width:14%">Hora</th><th>Bloco</th><th style="width:22%">Casos</th></tr></thead>
    <tbody>${['seg', 'ter', 'qua', 'qui'].map((k) => CRONOGRAMA[k].map((b, i) => `<tr class="${i === 0 ? 'ini' : ''}"><td>${i === 0 ? `<b>${DIAS[k].nome}</b> · ${DIAS[k].data}<br><span style="color:var(--suave);font-size:8.4pt">${esc(DIAS[k].titulo)}</span>` : ''}</td><td class="h">${b[0]}</td><td>${esc(b[1])}</td><td class="c" style="text-align:left">${b[2]}</td></tr>`).join('')).join('')}</tbody>
  </table>

  <h4>2.1 Regra de faixas</h4>
  <p style="font-size:8.8pt;color:#4A443F;margin-bottom:2mm">É a regra que os resultados esperados mandam conferir. Fator é o peso com que um intermediário entra na parcela importada do produto que o usa.</p>
  <table class="t-simples">
    <thead><tr><th>CI%</th><th>Faixa</th><th>Fator na cascata</th><th>Alíquota interestadual</th></tr></thead>
    <tbody>
      <tr><td>Até 40%</td><td>Nacional · Nacional com conteúdo de importação</td><td class="mono">0</td><td>7% ou 12%, conforme o destino</td></tr>
      <tr><td>Acima de 40% até 70%</td><td>Nacional com CI acima de 40%</td><td class="mono">0,5</td><td>4%</td></tr>
      <tr><td>Acima de 70%</td><td>Equiparado a importado</td><td class="mono">1</td><td>4%</td></tr>
    </tbody>
  </table>
</section>

<section class="secao">
  <h2>3. Itens de teste</h2>
  <h4 style="margin-top:0">3.1 Itens escolhidos pelas áreas</h4>
  <p class="lead">Preenchida antes de segunda, com itens que já estejam carregados no ambiente de homologação. Os casos citam os itens pelo identificador da primeira coluna. A coluna «Área» indica quem escolhe.</p>
  <table class="t-itens">
    <thead><tr><th style="width:6%">ID</th><th style="width:47%">O que escolher</th><th style="width:11%">Área</th><th style="width:13%">Código</th><th>Descrição</th></tr></thead>
    <tbody>${ITENS.map((it) => it.grupo
      ? `<tr class="grupo"><td colspan="5">${esc(it.grupo)}</td></tr>`
      : `<tr><td class="mono id">${it.id}</td><td>${esc(it.o)}</td><td>${esc(it.area)}</td><td class="campo"></td><td class="campo"></td></tr>`).join('')}</tbody>
  </table>

  <h4>3.2 Ponto de partida</h4>
  <p style="font-size:8.8pt;color:#4A443F;margin-bottom:2mm">Preenchido no CT-02, no cenário «HML · Base», sem nenhuma alteração. Vários casos comparam o resultado com estes valores.</p>
  <table class="t-itens">
    <thead><tr><th style="width:7%">ID</th><th style="width:15%">Código</th><th style="width:13%">CI%</th><th>Faixa</th><th style="width:12%">Alíquota</th><th style="width:14%">FCI vigente</th></tr></thead>
    <tbody>${['P1', 'P2', 'P3', 'P4', 'P5', 'P6'].map((id) => `<tr><td class="mono id">${id}</td><td class="campo"></td><td class="campo"></td><td class="campo"></td><td class="campo"></td><td class="campo"></td></tr>`).join('')}</tbody>
  </table>
</section>

${['seg', 'ter', 'qua', 'qui'].map(dia).join('')}

<section class="anexo">
  <h2>Anexo A · Registro de defeitos</h2>
  <p class="lead">Uma linha por defeito. A coluna «Reteste» é preenchida na quinta às 10h.</p>
  <table class="t-defeitos">
    <thead><tr><th style="width:7%">Nº</th><th style="width:9%">Caso · passo</th><th>O que aconteceu</th><th style="width:16%">Esperado</th><th style="width:10%">Severidade</th><th style="width:11%">Evidência</th><th style="width:9%">Decisão 17h</th><th style="width:9%">Reteste</th></tr></thead>
    <tbody>${'<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(18)}</tbody>
  </table>
</section>

<section class="anexo">
  <h2>Anexo B · Cobertura dos testes do relatório</h2>
  <p class="lead">Os dez testes de homologação propostos no relatório consolidado e os casos deste roteiro que os executam.</p>
  <table class="t-simples">
    <thead><tr><th style="width:10%">Teste</th><th>Descrição no relatório</th><th style="width:30%">Casos</th></tr></thead>
    <tbody>${COBERTURA.map((c) => `<tr><td class="mono">${c[0]}</td><td>${c[1]}</td><td class="mono">${c[2]}</td></tr>`).join('')}</tbody>
  </table>

  <h4 style="margin-top:9mm">Anexo D · Pontos já conhecidos</h4>
  <p style="font-size:8.8pt;color:#4A443F;margin-bottom:3mm">Entram como divergência conhecida, não como defeito novo, salvo o último, que é defeito. Os quatro primeiros estão no plano em slides; os dois últimos foram encontrados ao preparar este roteiro.</p>
  <div class="lista-k">${CONHECIDOS.map((k) => `<div><span class="k-tag ${k[0]}">${ROTULO_K[k[0]]} · ${k[1]}</span><h3>${k[2]}</h3><p>${esc(k[3])}</p></div>`).join('')}</div>
</section>

<section class="anexo">
  <h2>Anexo C · Parecer de aceite</h2>
  <p class="lead">Preenchido na quinta às 11h. Cada registro do relatório consolidado recebe uma classificação, com base no resultado dos casos. Os registros 20 a 26 são da frente de apuração no Protheus e ficam fora deste aceite.</p>
  <div class="legenda">
    <div><b>RH</b>Resolvida e homologada</div><div><b>RT</b>Resolvida, aguardando teste</div><div><b>ED</b>Em desenvolvimento</div>
    <div><b>PD</b>Pendente de definição</div><div><b>FE</b>Fora do escopo, com justificativa</div><div><b>CD</b>Cancelada por decisão formal</div>
  </div>
  <table class="t-parecer">
    <thead><tr><th style="width:7%">Reg.</th><th>Tema</th><th style="width:12%">Análise prévia</th><th style="width:24%">Casos</th><th style="width:12%">Classificação</th></tr></thead>
    <tbody>${REGISTROS.map((r) => `<tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td><span class="situ ${r[2]}">${r[2]}</span></td><td class="mono" style="font-size:8.2pt">${r[3]}</td><td class="campo"></td></tr>`).join('')}</tbody>
  </table>
  <h4>Critérios de saída</h4>
  <table class="t-simples"><tbody>
    <tr><td style="width:7mm"><span class="cx"></span></td><td>Os 28 casos executados, cada um com evidência.</td></tr>
    <tr><td><span class="cx"></span></td><td>Nenhum defeito bloqueante aberto.</td></tr>
    <tr><td><span class="cx"></span></td><td>Defeitos de severidade alta corrigidos ou com decisão registrada.</td></tr>
    <tr><td><span class="cx"></span></td><td>As divergências conhecidas com decisão de quem responde por elas.</td></tr>
    <tr><td><span class="cx"></span></td><td>Registros 01 a 19 classificados nesta tabela.</td></tr>
  </tbody></table>
  <div class="assin"><div>Data</div><div>Parecer: aceito · aceito com ressalvas · não aceito</div><div>Assinaturas</div></div>
</section>

</body></html>`;
}

async function main() {
  fs.mkdirSync(DESTINO, { recursive: true });
  fs.writeFileSync(HTML, documento());
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + HTML, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // Capa sem rodapé: gerada à parte e unida ao corpo
  const CAPA = PDF.replace(/\.pdf$/, '.capa.tmp.pdf');
  const CORPO = PDF.replace(/\.pdf$/, '.corpo.tmp.pdf');
  await page.pdf({ path: CAPA, format: 'A4', printBackground: true, preferCSSPageSize: true, pageRanges: '1' });
  await page.evaluate(() => document.querySelector('.capa').remove());
  await page.pdf({
    path: CORPO, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;font-size:7px;color:#8F877C;padding:0 15mm;display:flex;justify-content:space-between;font-family:sans-serif">
      <span>Simulador FCI · Roteiro de testes e validação · 21 a 24/12/2026</span><span>página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  require('child_process').execFileSync('pdfunite', [CAPA, CORPO, PDF]);
  fs.unlinkSync(CAPA); fs.unlinkSync(CORPO);
  console.log('HTML:', path.relative(RAIZ, HTML));
  console.log('PDF :', path.relative(RAIZ, PDF));
}

main().catch((e) => { console.error(e); process.exit(1); });

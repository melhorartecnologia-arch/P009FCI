'use strict';
/**
 * Diretor de gravação do vídeo de instrução.
 *
 * Cada capítulo tem uma linha do tempo vinda da síntese de voz: o instante em
 * que cada frase começa. O diretor executa as ações da frase nesse instante,
 * medido por relógio absoluto a partir do início do capítulo, de modo que um
 * atraso numa ação não se acumula nas seguintes. Os quadros vêm do screencast
 * do Chromium, em JPEG de alta qualidade, com o horário de chegada de cada um;
 * a montagem refaz o vídeo a partir desses horários.
 */
let chromium;
try { ({ chromium } = require('playwright-core')); } catch {
  console.error('playwright-core não está instalado: npm install --no-save playwright-core'); process.exit(2);
}
const fs = require('fs');
const path = require('path');

// Janela de 1920 × 1080 pixels reais, com a interface ampliada em 25% pelo
// script de efeitos: texto nítido e grande. (O screencast ignora o fator de
// escala do dispositivo e entregaria quadros no tamanho lógico da janela.)
const VISTA = { width: 1920, height: 1080 };
const ESCALA = 1;
const ZOOM = 1.25;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const agora = () => Date.now() / 1000;

class Diretor {
  constructor({ base, senha, chromiumPath }) {
    this.base = base;
    this.senha = senha;
    this.chromiumPath = chromiumPath;
    this.paginas = new Map();      // usuário → página autenticada
    this.cursor = new Map();       // página → última posição do cursor
    this.atual = null;
    this.atrasos = [];
  }

  async abrir() {
    this.browser = await chromium.launch({ executablePath: this.chromiumPath, headless: true });
  }
  async fechar() { await this.browser.close(); }

  /* ------------------------------------------------------ páginas e login */
  async pagina(email, hash = '#/cenarios', { semLogin = false } = {}) {
    const ctx = await this.browser.newContext({ viewport: VISTA, deviceScaleFactor: ESCALA, locale: 'pt-BR' });
    await ctx.addInitScript((z) => { window.__FX_ZOOM = z; }, ZOOM);
    await ctx.addInitScript({ path: path.join(__dirname, 'efeitos.js') });
    const p = await ctx.newPage();
    // confirmações e justificativas nativas: aceitas, com texto quando pedem
    p.on('dialog', (d) => d.accept(d.type() === 'prompt' ? (this.respostaPrompt || 'Conferido.') : undefined));
    p.on('pageerror', (e) => console.error(`  [erro na página ${email}] ${e.message}`));
    await p.goto(this.base + '/#/login', { waitUntil: 'domcontentloaded' });
    if (!semLogin) {
      // autenticação fora de câmera: grava a sessão como a tela de login faria
      await p.evaluate(async ({ email, senha }) => {
        const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, senha }) });
        const j = await r.json();
        localStorage.setItem('fci.token', j.token);
        localStorage.setItem('fci.usuario', JSON.stringify(j.usuario));
      }, { email, senha: this.senha });
      await p.goto(this.base + '/' + hash, { waitUntil: 'domcontentloaded' });
      await p.waitForSelector('.sidebar', { timeout: 15000 });
    }
    await p.waitForTimeout(900);
    this.cursor.set(p, { x: VISTA.width * 0.62, y: VISTA.height * 0.58 });
    await p.mouse.move(VISTA.width * 0.62, VISTA.height * 0.58);
    return p;
  }

  /* ------------------------------------------------------------- captura */
  async capturar(p, pasta) {
    this.pasta = pasta;
    fs.mkdirSync(pasta, { recursive: true });
    this.quadros = this.quadros || [];
    this.n = this.n || 0;
    const cdp = await p.context().newCDPSession(p);
    cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
      const t = agora();
      const arq = path.join(pasta, `q${String(this.n++).padStart(6, '0')}.jpg`);
      fs.writeFileSync(arq, Buffer.from(data, 'base64'));
      this.quadros.push({ arq, t });
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
    this.cdp = cdp;
    this.atual = p;
  }
  async pararCaptura() {
    if (!this.cdp) return;
    await this.cdp.send('Page.stopScreencast').catch(() => {});
    await this.cdp.detach().catch(() => {});
    this.cdp = null;
  }
  /** Troca a página filmada (outro perfil), sem relogar em cena. */
  async usar(usuario) {
    const p = this.paginas.get(usuario);
    if (!p) throw new Error(`perfil ${usuario} não preparado no capítulo`);
    if (p === this.atual) return;
    if (!this.pasta || !this.cdp) { this.atual = p; return; }   // ensaio: sem câmera
    await this.pararCaptura();
    await this.capturar(p, this.pasta);
  }

  /* -------------------------------------------------------------- ações */
  get p() { return this.atual; }
  async alvo(sel) {
    const loc = this.p.locator(sel).first();
    await loc.waitFor({ state: 'visible', timeout: 10000 });
    return loc;
  }
  async moverPara(x, y, ms = 650) {
    const de = this.cursor.get(this.p) || { x: 700, y: 500 };
    const ini = Date.now();
    for (;;) {
      const k = Math.min(1, (Date.now() - ini) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      await this.p.mouse.move(de.x + (x - de.x) * e, de.y + (y - de.y) * e);
      if (k >= 1) break;
      await espera(8);
    }
    this.cursor.set(this.p, { x, y });
  }
  async aVista(sel) {
    const loc = await this.alvo(sel);
    const b = await loc.boundingBox();
    if (!b || b.y < 90 || b.y + Math.min(b.height, 240) > VISTA.height - 24) {
      const h = await loc.elementHandle();
      await this.p.evaluate((el) => window.__fx.rolarAte(el, 0.25), h);
      await espera(150);
    }
    return loc;
  }
  async apontar(sel, ms = 650) {
    const loc = await this.aVista(sel);
    const b = await loc.boundingBox();
    await this.moverPara(b.x + Math.min(b.width / 2, 200), b.y + b.height / 2, ms);
    return loc;
  }
  async clicar(sel, { ms = 650 } = {}) {
    await this.apontar(sel, ms);
    await espera(140);
    const c = this.cursor.get(this.p);
    if (this.t0 && process.env.FCI_VIDEO_DEPURAR) console.log(`    clique ${sel} em ${(agora() - this.t0).toFixed(2)} s`);
    await this.p.mouse.down(); await espera(70); await this.p.mouse.up();
    await espera(250);
  }
  async digitar(sel, texto, { limpar = true, atraso = 55 } = {}) {
    await this.clicar(sel);
    if (limpar) { await this.p.keyboard.press('Control+A'); await this.p.keyboard.press('Delete'); }
    await this.p.keyboard.type(texto, { delay: atraso });
  }
  /** Número em campo de formulário, disparando o «change» como faria o usuário. */
  async valor(sel, texto) {
    await this.digitar(sel, String(texto), { atraso: 90 });
    await this.p.keyboard.press('Tab');
    await espera(400);
  }
  async selecionar(sel, valor) {
    await this.apontar(sel);
    await espera(120);
    await this.p.locator(sel).first().selectOption(valor);
    await espera(400);
  }
  async destacar(sel, rotulo, segundos = 4, folga = 6) {
    const loc = await this.aVista(sel);
    const h = await loc.elementHandle();
    await this.p.evaluate(([el, r, s, f]) => window.__fx.destacar(el, r, s, f), [h, rotulo || '', segundos, folga]);
  }
  /** Balão de dica junto ao elemento; sem texto, usa o title do próprio botão
   *  (é ali que a aplicação explica a permissão que falta). */
  async dica(sel, texto, segundos = 4.5) {
    const loc = await this.apontar(sel);
    const h = await loc.elementHandle();
    await this.p.evaluate(([el, t, s]) => window.__fx.dica(el, t || el.getAttribute('title') || '', s), [h, texto || '', segundos]);
  }
  async limpar() { await this.p.evaluate(() => window.__fx.limpar()); }
  async rolarAte(sel, fracao = 0.22) {
    const loc = await this.alvo(sel);
    const h = await loc.elementHandle();
    await this.p.evaluate(([el, f]) => window.__fx.rolarAte(el, f), [h, fracao]);
  }
  async rolar(delta, conteiner = '.main') {
    await this.p.evaluate(([c, d]) => window.__fx.rolar(c, d), [conteiner, delta]);
  }
  async topo() { await this.p.evaluate(() => window.__fx.rolar('.main', -100000, 600)); }
  async ir(hash, aguardar) {
    await this.p.evaluate((h) => { window.location.hash = h; }, hash);
    if (aguardar) await this.p.waitForSelector(aguardar, { timeout: 15000 });
    await espera(700);
  }
  async titulo(selo, t, sub) { await this.p.evaluate(([a, b, c]) => window.__fx.titulo(a, b, c), [selo, t, sub]); }
  async semTitulo() { await this.p.evaluate(() => window.__fx.semTitulo()); }
  async recarregar(aguardar) {
    await this.p.reload({ waitUntil: 'domcontentloaded' });
    if (aguardar) await this.p.waitForSelector(aguardar, { timeout: 15000 });
    await espera(700);
  }
  /** Executa fn com outra página como atual, sem trocar a filmada (preparação). */
  async com(usuario, fn) {
    const antes = this.atual;
    this.atual = this.paginas.get(usuario);
    try { await fn(this); } finally { this.atual = antes; }
  }
  /** Ação condicional: só se o elemento aparecer no prazo. */
  async seExistir(sel, fn, ms = 2500) {
    const ok = await this.p.locator(sel).first().waitFor({ state: 'visible', timeout: ms }).then(() => true, () => false);
    if (ok) await fn(this);
    return ok;
  }
  async tecla(k) { await this.p.keyboard.press(k); await espera(300); }
  esperar(seg) { return espera(seg * 1000); }

  /* ---------------------------------------------------------- ensaio */
  /** Executa as ações em sequência, sem câmera nem relógio: valida seletores
   *  e o encadeamento de estados antes da gravação em tempo real. */
  async ensaiar(cap) {
    let falhas = 0;
    this.capturaEnsaio = this.capturaEnsaio || 0;
    for (const [i, fr] of cap.frases.entries()) {
      for (const a of fr.acoes || []) {
        try { await a.f(this); }
        catch (e) { falhas++; console.error(`  [falhou] frase ${i + 1}: ${e.message.split('\n')[0]}`); }
      }
      await espera(Math.min(2500, 250 + fr.texto.length * 8));
      if (this.pastaEnsaio) await this.p.screenshot({ path: path.join(this.pastaEnsaio, `c${String(cap.numero).padStart(2, '0')}-f${String(i + 1).padStart(2, '0')}.jpg`), quality: 60 });
    }
    for (const p of this.paginas.values()) await p.context().close();
    return falhas;
  }

  /* ---------------------------------------------------------- capítulo */
  /**
   * cap: { numero, titulo, sub, perfis: {nome: [email, hash]}, inicio: nome, frases: [{acoes:[{em, f}]}] }
   * linha: { duracao, fimIntro, frases: [{ini, fim}] }
   */
  async capitulo(cap, linha, pasta) {
    this.paginas = new Map(); this.quadros = []; this.n = 0; this.pasta = pasta; this.cdp = null;
    for (const [nome, [email, hash, opc]] of Object.entries(cap.perfis)) {
      const h = typeof hash === 'function' ? hash(this.ids || {}) : hash;
      this.paginas.set(nome, await this.pagina(email, h, opc || {}));
    }
    const ini = this.paginas.get(cap.inicio);
    this.atual = ini;
    if (cap.preparar) await cap.preparar(this);                       // fora de câmera
    if (!linha) return this.ensaiar(cap);
    await this.titulo(cap.selo, cap.titulo, cap.sub);
    await espera(700);
    await this.capturar(this.atual, pasta);
    const t0 = agora() + 0.4;
    this.t0 = t0;

    const eventos = [{ t: linha.fimIntro, f: (d) => d.semTitulo(), rotulo: 'fim da cartela' }];
    cap.frases.forEach((fr, i) => {
      const L = linha.frases[i];
      for (const a of fr.acoes || []) eventos.push({ t: L.ini + (a.em || 0) * (L.fim - L.ini), f: a.f, rotulo: `frase ${i + 1}` });
    });
    eventos.sort((a, b) => a.t - b.t);
    for (const ev of eventos) {
      const falta = t0 + ev.t - agora();
      if (falta > 0) await espera(falta * 1000);
      else if (falta < -0.6) this.atrasos.push(`${cap.titulo} · ${ev.rotulo}: ${(-falta).toFixed(1)} s de atraso`);
      try { await ev.f(this); }
      catch (e) { this.falhasAcao = (this.falhasAcao || 0) + 1; console.error(`  [ação falhou] ${cap.titulo} · ${ev.rotulo}: ${e.message.split('\n')[0]}`); }
    }
    const resto = t0 + linha.duracao + 0.3 - agora();
    if (resto > 0) await espera(resto * 1000);
    await this.pararCaptura();
    const q = this.quadros.map((x) => ({ arq: path.basename(x.arq), t: +(x.t - t0).toFixed(4) }));
    fs.writeFileSync(path.join(pasta, 'quadros.json'), JSON.stringify({ duracao: linha.duracao, quadros: q }));
    for (const p of this.paginas.values()) await p.context().close();
    return q.length;
  }
}

module.exports = { Diretor, VISTA, ESCALA };

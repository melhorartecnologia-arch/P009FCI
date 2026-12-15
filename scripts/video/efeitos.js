/**
 * Efeitos visuais injetados na página durante a gravação do vídeo.
 *
 * O navegador sem interface não desenha o ponteiro do mouse nem as dicas
 * nativas (atributo title). Este script, carregado antes da aplicação, desenha
 * um cursor que segue os eventos de mouse, um efeito no clique, destaques em
 * volta dos elementos comentados pela narração, um balão de dica e as cartelas
 * de título dos capítulos. Tudo fica acima da aplicação e ignora o mouse.
 */
(() => {
  if (window.__fx) return;
  const OURO = '#B38335';
  // Zoom da gravação: a janela tem 1920 × 1080 pixels reais e a interface é
  // ampliada para ser legível no vídeo. Coordenadas de mouse e de
  // getBoundingClientRect chegam em pixels da janela; os efeitos, por estarem
  // dentro do documento ampliado, posicionam-se em pixels do CSS — daí a
  // divisão por Z em toda posição. Alturas em «vh» também seriam ampliadas e
  // passariam da tela, então são fixadas na altura útil.
  const Z = window.__FX_ZOOM || 1;
  const ALT = Math.round(window.innerHeight / Z), LARG = Math.round(window.innerWidth / Z);
  const zoomCss = Z === 1 ? '' : `
    html{zoom:${Z};}
    #app,.login-tela{min-height:${ALT}px !important;}
    .layout{grid-template-rows:${ALT}px !important;}
    .main,.sidebar,.painel-lateral{height:${ALT}px !important;}
    .painel-lateral{max-width:${Math.round(LARG * 0.92)}px !important;}
    .modal{max-height:${Math.round(ALT * 0.9)}px !important;}`;
  const css = zoomCss + `
    #__fx-cursor{position:fixed;left:0;top:0;width:26px;height:26px;z-index:2147483646;pointer-events:none;
      transform:translate(-200px,-200px);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));}
    .__fx-onda{position:fixed;z-index:2147483646;pointer-events:none;width:14px;height:14px;margin:-7px 0 0 -7px;
      border-radius:50%;border:3px solid ${OURO};animation:__fxOnda .55s ease-out forwards;}
    @keyframes __fxOnda{from{opacity:.95;transform:scale(.6)}to{opacity:0;transform:scale(3.6)}}
    .__fx-destaque{position:fixed;z-index:2147483640;pointer-events:none;border:3px solid ${OURO};border-radius:10px;
      box-shadow:0 0 0 5px rgba(179,131,53,.22),0 0 22px rgba(179,131,53,.45);opacity:0;transition:opacity .35s ease;}
    .__fx-destaque.vis{opacity:1;}
    .__fx-rotulo{position:absolute;left:-3px;top:-31px;background:${OURO};color:#fff;font:600 13px/1 system-ui,sans-serif;
      padding:7px 11px;border-radius:7px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.2);}
    .__fx-dica{position:fixed;z-index:2147483645;pointer-events:none;max-width:380px;background:#272525;color:#f3efe8;
      font:500 13px/1.45 system-ui,sans-serif;padding:9px 12px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);
      opacity:0;transition:opacity .25s ease;}
    .__fx-dica.vis{opacity:1;}
    #__fx-titulo{position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#272525;display:flex;
      flex-direction:column;align-items:center;justify-content:center;gap:18px;opacity:0;transition:opacity .5s ease;}
    #__fx-titulo.vis{opacity:1;}
    #__fx-titulo .selo{font:700 15px/1 system-ui,sans-serif;letter-spacing:4px;color:${OURO};}
    #__fx-titulo .t{font:700 54px/1.1 system-ui,sans-serif;color:#f3efe8;text-align:center;max-width:1200px;}
    #__fx-titulo .s{font:400 22px/1.4 system-ui,sans-serif;color:#c7c1b8;text-align:center;max-width:1000px;}
    #__fx-titulo .linha{width:120px;height:4px;background:${OURO};border-radius:2px;}
  `;
  const SETA = `<svg viewBox="0 0 26 26" width="26" height="26"><path d="M3 2 L3 21 L8.2 16.4 L11.6 24 L15 22.5 L11.7 15 L18.5 15 Z"
    fill="#1d1b1b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

  let cursor, ultimo = { x: -200, y: -200 };
  function montar() {
    if (document.getElementById('__fx-cursor')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    cursor = document.createElement('div'); cursor.id = '__fx-cursor'; cursor.innerHTML = SETA;
    document.body.appendChild(cursor);
    mover(ultimo.x, ultimo.y);
  }
  function mover(x, y) {
    ultimo = { x, y };
    if (cursor) cursor.style.transform = `translate(${x / Z - 3}px,${y / Z - 2}px)`;
  }
  document.addEventListener('mousemove', (e) => mover(e.clientX, e.clientY), true);
  document.addEventListener('mousedown', (e) => {
    const o = document.createElement('div'); o.className = '__fx-onda';
    o.style.left = e.clientX / Z + 'px'; o.style.top = e.clientY / Z + 'px';
    document.body.appendChild(o); setTimeout(() => o.remove(), 650);
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();

  const destaques = new Set();
  function acompanhar(caixa, el, folga) {
    function pos() {
      if (!caixa.isConnected) return;
      const r = el.getBoundingClientRect();
      caixa.style.left = (r.left / Z - folga) + 'px'; caixa.style.top = (r.top / Z - folga) + 'px';
      caixa.style.width = (r.width / Z + folga * 2) + 'px'; caixa.style.height = (r.height / Z + folga * 2) + 'px';
      requestAnimationFrame(pos);
    }
    pos();
  }

  window.__fx = {
    destacar(seletor, rotulo, segundos, folga = 6) {
      const el = typeof seletor === 'string' ? document.querySelector(seletor) : seletor;
      if (!el) return false;
      const c = document.createElement('div'); c.className = '__fx-destaque';
      if (rotulo) { const r = document.createElement('div'); r.className = '__fx-rotulo'; r.textContent = rotulo; c.appendChild(r); }
      document.body.appendChild(c); destaques.add(c);
      acompanhar(c, el, folga);
      requestAnimationFrame(() => c.classList.add('vis'));
      if (segundos) setTimeout(() => { c.classList.remove('vis'); setTimeout(() => { c.remove(); destaques.delete(c); }, 400); }, segundos * 1000);
      return true;
    },
    limpar() {
      for (const c of destaques) { c.classList.remove('vis'); setTimeout(() => c.remove(), 400); }
      destaques.clear();
      document.querySelectorAll('.__fx-dica').forEach((d) => { d.classList.remove('vis'); setTimeout(() => d.remove(), 300); });
    },
    dica(seletor, texto, segundos) {
      const el = typeof seletor === 'string' ? document.querySelector(seletor) : seletor;
      if (!el) return false;
      const t = texto || el.getAttribute('title') || '';
      if (!t) return false;
      const b = el.getBoundingClientRect();
      const r = { left: b.left / Z, top: b.top / Z, width: b.width / Z, bottom: b.bottom / Z };
      const d = document.createElement('div'); d.className = '__fx-dica'; d.textContent = t;
      document.body.appendChild(d);
      const w = Math.min(380, d.offsetWidth);
      let left = r.left + r.width / 2 - w / 2; left = Math.max(12, Math.min(LARG - w - 12, left));
      let top = r.bottom + 12; if (top + d.offsetHeight > ALT - 12) top = r.top - d.offsetHeight - 12;
      d.style.left = left + 'px'; d.style.top = top + 'px';
      requestAnimationFrame(() => d.classList.add('vis'));
      if (segundos) setTimeout(() => { d.classList.remove('vis'); setTimeout(() => d.remove(), 300); }, segundos * 1000);
      return true;
    },
    titulo(selo, titulo, sub) {
      let t = document.getElementById('__fx-titulo');
      if (!t) { t = document.createElement('div'); t.id = '__fx-titulo'; document.body.appendChild(t); }
      t.innerHTML = `<div class="selo">${selo || ''}</div><div class="t">${titulo || ''}</div><div class="linha"></div><div class="s">${sub || ''}</div>`;
      requestAnimationFrame(() => t.classList.add('vis'));
    },
    semTitulo() {
      const t = document.getElementById('__fx-titulo');
      if (t) { t.classList.remove('vis'); setTimeout(() => t.remove(), 550); }
    },
    // rolamento suave do contêiner que de fato rola (a aplicação rola em .main)
    rolarAte(seletor, fracao = 0.22, ms = 750) {
      const el = typeof seletor === 'string' ? document.querySelector(seletor) : seletor;
      if (!el) return Promise.resolve(false);
      let p = el.parentElement;
      while (p && !(p.scrollHeight > p.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
      const alvo = p || document.scrollingElement;
      const rEl = el.getBoundingClientRect(), rC = p ? p.getBoundingClientRect() : { top: 0, height: window.innerHeight };
      const destino = Math.max(0, Math.min(alvo.scrollHeight - alvo.clientHeight,
        alvo.scrollTop + ((rEl.top - rC.top) - rC.height * fracao) / Z));
      return window.__fx._animar(alvo, destino, ms);
    },
    rolar(seletorConteiner, delta, ms = 700) {
      const alvo = document.querySelector(seletorConteiner) || document.scrollingElement;
      const destino = Math.max(0, Math.min(alvo.scrollHeight - alvo.clientHeight, alvo.scrollTop + delta));
      return window.__fx._animar(alvo, destino, ms);
    },
    _animar(alvo, destino, ms) {
      const ini = alvo.scrollTop, dist = destino - ini, t0 = performance.now();
      return new Promise((ok) => {
        if (Math.abs(dist) < 2) return ok(true);
        function passo(t) {
          const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          alvo.scrollTop = ini + dist * e;
          if (k < 1) requestAnimationFrame(passo); else ok(true);
        }
        requestAnimationFrame(passo);
      });
    },
  };
})();

/* ===== MÚSICA DA TELA DO GLOBO (TEMPORÁRIO · apresentação para a diretoria/investidores) =====
   Regras combinadas com a diretoria:
   - começa a tocar quando a pessoa clica em "Entrar" na tela de abertura (a música da abertura sai em fade
     e esta entra em fade);
   - toca só na tela do globo; rolar a página, clicar nos polos e nas setas dos imóveis continua com a música;
   - ao abrir outra tela/modal (login, Anunciar, Data Room, Match, Governança, detalhe de imóvel...) ela para
     com um fade curto; ao voltar para o globo, continua de onde parou;
   - volume 18%, em loop; ícone de som fixo na tela para silenciar/ativar (a escolha fica lembrada na sessão).

   PARA RETIRAR (quando o site for para o público): troque LIGADO para false abaixo
   (ou apague a linha <script src="musica-site.js"> do page.html e o arquivo assets/musica-site.mp3). */
(function () {
  const LIGADO = true;
  const VOLUME = 0.18;            // 18%
  const FADE_ENTRADA_MS = 1000;   // entra suave ao clicar em Entrar
  const FADE_CORTE_MS = 500;      // fade curto ao sair da tela do globo
  if (!LIGADO) return;

  const TXT = {
    pt: { som: 'Ativar música', mudo: 'Silenciar música' },
    en: { som: 'Turn music on', mudo: 'Mute music' },
    es: { som: 'Activar música', mudo: 'Silenciar música' },
    ar: { som: 'تشغيل الموسيقى', mudo: 'كتم الموسيقى' }
  };
  let idioma = 'pt';
  try { idioma = localStorage.getItem('wg-idioma') || 'pt'; } catch (e) { /* sem storage */ }
  const t = TXT[idioma] || TXT.pt;

  const CHAVE_MUDO = 'wg-musica-site-mudo';
  let silenciado = false;               // escolha da pessoa (ícone)
  try { silenciado = sessionStorage.getItem(CHAVE_MUDO) === '1'; } catch (e) { /* sem storage */ }
  if (window.__wgMusicaMudo) silenciado = true;   // já tinha silenciado na abertura

  let iniciada = false;                 // só depois do clique em Entrar
  let outraTela = false;                // há tela/modal aberto por cima do globo

  // ---------- áudio (volume por ganho no iPhone, onde o Safari ignora audio.volume) ----------
  const audio = new Audio('assets/musica-site.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = VOLUME;
  const volumeIgnorado = Math.abs(audio.volume - VOLUME) > 0.001;
  let ctx = null, ganho = null;
  function prepararGanho() {
    if (!volumeIgnorado) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        ganho = ctx.createGain();
        ganho.gain.value = 0;
        ctx.createMediaElementSource(audio).connect(ganho);
        ganho.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* segue sem ganho */ }
  }
  function volGet() { return ganho ? ganho.gain.value : audio.volume; }
  function volSet(v) {
    v = Math.min(1, Math.max(0, v));
    if (ganho) ganho.gain.value = v; else audio.volume = v;
  }

  // fade por relógio (dura o tempo certo mesmo com a página ocupada); novo fade cancela o anterior
  let fadeTmr = null;
  function fadeA(alvo, ms, aoFim) {
    if (fadeTmr) { clearInterval(fadeTmr); fadeTmr = null; }
    const v0 = volGet(), ini = performance.now();
    if (ms <= 0 || Math.abs(v0 - alvo) < 0.001) { volSet(alvo); if (aoFim) aoFim(); return; }
    fadeTmr = setInterval(function () {
      const f = Math.min(1, (performance.now() - ini) / ms);
      volSet(v0 + (alvo - v0) * f);
      if (f >= 1) { clearInterval(fadeTmr); fadeTmr = null; if (aoFim) aoFim(); }
    }, 30);
  }

  // ---------- ícone de som fixo ----------
  const ICO_ON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  const ICO_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5"/><path d="M21 9.5l-5 5"/></svg>';
  const css = document.createElement('style');
  css.id = 'musica-site-css';
  css.textContent =
    '#msSom{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:62px;z-index:30;width:40px;height:40px;display:none;align-items:center;justify-content:center;padding:0;cursor:pointer;color:#dcdcdc;background:rgba(10,16,12,.55);border:1px solid rgba(255,255,255,.25);border-radius:50%;opacity:.88;transition:opacity .2s,color .2s,border-color .2s}' +
    '#msSom.visivel{display:flex}' +
    '#msSom:hover,#msSom:focus-visible{opacity:1;color:#fff;border-color:rgba(255,255,255,.55);outline:none}' +
    '#msSom.mudo{color:#18e060;border-color:rgba(24,224,96,.55)}';
  document.head.appendChild(css);
  const icone = document.createElement('button');
  icone.type = 'button';
  icone.id = 'msSom';
  document.body.appendChild(icone);

  // mantém o ícone sempre à vista: acima da faixa de cookies enquanto ela estiver aberta
  function posicionar() {
    let b = 62;
    const c = document.getElementById('cookiesFaixa');
    if (c && !c.hidden) {
      const cs = getComputedStyle(c);
      if (cs.display !== 'none' && cs.visibility !== 'hidden') {
        const r = c.getBoundingClientRect();
        if (r.height > 10 && r.top < innerHeight) b = Math.max(b, Math.round(innerHeight - r.top + 10));
      }
    }
    icone.style.bottom = b + 'px';
  }

  function deveTocar() { return iniciada && !silenciado && !outraTela; }
  function rotular() {
    const tocando = !silenciado;
    icone.innerHTML = tocando ? ICO_ON : ICO_OFF;
    icone.classList.toggle('mudo', !tocando);
    icone.setAttribute('aria-label', tocando ? t.mudo : t.som);
    icone.title = tocando ? t.mudo : t.som;
    // o ícone só aparece na tela do globo, depois do Entrar
    icone.classList.toggle('visivel', iniciada && !outraTela);
    posicionar();
  }

  // ---------- convivência com o botão antigo de "trilha sonora" (som ambiente do topo) ----------
  // nunca tocam juntos: a música do globo desliga o som ambiente; ligar o som ambiente silencia a música do globo
  function ambienteLigado() {
    const b = document.getElementById('btnSom');
    return !!b && b.getAttribute('aria-pressed') === 'true';
  }
  function desligarAmbiente() {
    const b = document.getElementById('btnSom');
    if (b && ambienteLigado()) b.click();
  }
  const btnAmbiente = document.getElementById('btnSom');
  if (btnAmbiente) {
    btnAmbiente.addEventListener('click', function () {
      setTimeout(function () {
        if (ambienteLigado() && iniciada && !silenciado) {
          silenciado = true;
          try { sessionStorage.setItem(CHAVE_MUDO, '1'); } catch (e) { /* sem storage */ }
          aplicar(false);
        }
      }, 80);
    });
  }

  // ---------- liga/desliga conforme o estado ----------
  function aplicar(instantaneo) {
    rotular();
    if (deveTocar()) {
      desligarAmbiente();
      prepararGanho();
      if (audio.paused) volSet(0);          // sempre entra em fade-in
      const p = audio.play();
      if (p && p.catch) p.catch(function () { /* bloqueado: o próximo gesto tenta de novo */ });
      fadeA(VOLUME, instantaneo ? 0 : (audio.__primeira ? FADE_ENTRADA_MS : FADE_CORTE_MS));
    } else if (!audio.paused) {
      fadeA(0, FADE_CORTE_MS, function () { if (!deveTocar()) audio.pause(); });
    }
  }

  icone.addEventListener('click', function () {
    silenciado = !silenciado;
    try { sessionStorage.setItem(CHAVE_MUDO, silenciado ? '1' : '0'); } catch (e) { /* sem storage */ }
    audio.__primeira = false;
    aplicar(false);
  });

  // ---------- detecta "outra tela" aberta por cima do globo ----------
  const IGNORAR = { abertura: 1, cookiesFaixa: 1, toast: 1, msSom: 1, abMusicaBox: 1, abSomDica: 1 };
  const SELETORES = '[id$="Overlay"],.jornada,.ck-overlay,.ao-ov,.sim-ov,.sel-ov,.dr-ov,#modal';
  function visivel(el) {
    if (!el || el.hidden || IGNORAR[el.id]) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    if (cs.pointerEvents === 'none') return false;                 // camada decorativa (efeitos da abertura etc.)
    const r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 40;
  }
  function cobreTela(el) {
    const r = el.getBoundingClientRect();
    return r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.6;
  }
  function haOutraTela() {
    // 1) as telas conhecidas
    const lista = document.querySelectorAll(SELETORES);
    for (let i = 0; i < lista.length; i++) {
      const el = lista[i];
      if (IGNORAR[el.id]) continue;
      if (visivel(el) && cobreTela(el)) return true;
    }
    // 2) qualquer camada fixa grande criada direto no body (telas novas)
    const filhos = document.body.children;
    for (let i = 0; i < filhos.length; i++) {
      const el = filhos[i];
      const tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CANVAS' || tag === 'LINK' || tag === 'NOSCRIPT' || tag === 'svg') continue;
      if (/(^|\s)abertura/.test(el.className + '')) continue;
      if (IGNORAR[el.id] || !visivel(el)) continue;
      const pos = getComputedStyle(el).position;
      if ((pos === 'fixed' || pos === 'absolute') && cobreTela(el) && !el.closest('#abertura')) {
        if (el.querySelector('canvas') && !el.querySelector('button, input, a')) continue;   // fundo decorativo
        return true;
      }
    }
    return false;
  }
  let agendado = false;
  function verificar() {
    agendado = false;
    posicionar();
    const novo = haOutraTela();
    if (novo !== outraTela) { outraTela = novo; aplicar(false); }
  }
  function agendar() {
    if (agendado || !iniciada) return;
    agendado = true;
    setTimeout(verificar, 120);
  }
  new MutationObserver(agendar).observe(document.body, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'style']
  });
  window.addEventListener('hashchange', agendar);
  window.addEventListener('resize', agendar);

  // ---------- começa no clique em "Entrar" (gesto do usuário: o navegador permite o som) ----------
  function iniciar() {
    if (iniciada) return;
    iniciada = true;
    audio.__primeira = true;
    outraTela = haOutraTela();
    aplicar(false);
    audio.__primeira = false;
  }
  const btnEntrar = document.getElementById('abEntrar');
  if (btnEntrar) {
    btnEntrar.addEventListener('click', iniciar);
  } else {
    // sem tela de abertura (ou abertura da música desligada): começa no primeiro gesto da pessoa
    const ev = ['pointerup', 'touchend', 'click', 'keydown'];
    const f = function () { ev.forEach(function (n) { document.removeEventListener(n, f, true); }); iniciar(); };
    ev.forEach(function (n) { document.addEventListener(n, f, true); });
  }
  rotular();
})();

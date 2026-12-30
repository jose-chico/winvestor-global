/* ===== MÚSICA NA TELA DE ABERTURA (TEMPORÁRIO · apresentação para a diretoria/investidores) =====
   Enquanto este arquivo estiver ligado, a tela de abertura fica parada tocando a música (em loop)
   e só sai quando alguém clica em "Entrar". Depois do clique o fluxo do site segue normal.

   Regras (especificação da diretoria):
   - toca sozinha ao abrir/F5; se o navegador bloquear, o primeiro toque/clique em qualquer lugar liga;
   - volume inicial moderado (VOLUME abaixo); o usuário ajusta pelos botões do aparelho;
   - ícone discreto de som no canto para silenciar/ativar;
   - ao clicar em Entrar: fade-out de ~1 s.

   PARA RETIRAR (quando o site for para o público): troque LIGADO para false abaixo
   (ou apague a linha <script src="musica-abertura.js"> do page.html e o arquivo assets/musica-abertura.mp3). */
(function () {
  const LIGADO = true;
  const VOLUME = 0.18;          // 15% a 20%
  const FADE_MS = 1000;         // fade-out ao clicar em Entrar
  if (!LIGADO) return;
  const el = document.getElementById('abertura');
  if (!el) return;

  const TXT = {
    pt: { entrar: 'Entrar', som: 'Ativar som', mudo: 'Silenciar som' },
    en: { entrar: 'Enter', som: 'Turn sound on', mudo: 'Mute sound' },
    es: { entrar: 'Entrar', som: 'Activar sonido', mudo: 'Silenciar sonido' },
    ar: { entrar: 'دخول', som: 'تشغيل الصوت', mudo: 'كتم الصوت' }
  };
  let idioma = 'pt';
  try { idioma = localStorage.getItem('wg-idioma') || 'pt'; } catch (e) { /* sem storage */ }
  const t = TXT[idioma] || TXT.pt;

  // segura a saída automática da abertura (o script de saída consulta este sinal)
  window.__wgSegurar = true;

  const ICO_ON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  const ICO_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5"/><path d="M21 9.5l-5 5"/></svg>';

  // estilo próprio (isolado)
  const css = document.createElement('style');
  css.id = 'musica-abertura-css';
  css.textContent =
    '#abertura.com-musica{animation:none!important}' +
    '#abMusicaBox{pointer-events:none}' +
    '#abEntrar{pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:12px;height:56px;min-width:208px;padding:0 32px;font:700 16px/1 Montserrat,"Segoe UI",system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#1a1306;background:#d9ae62;border:0;border-radius:12px;box-shadow:none;transition:background .2s}' +
    '#abEntrar:hover{background:#f2cd84}' +
    '#abEntrar:focus-visible{outline:2px solid #f2cd84;outline-offset:4px}' +
    '#abEntrar svg{flex:none}' +
    '#abertura[dir=rtl] #abEntrar svg{transform:scaleX(-1)}' +
    '@media (max-width:560px){#abEntrar{width:100%;max-width:326px}}' +
    '#abSomDica{position:absolute;top:max(32px,calc(env(safe-area-inset-top) + 16px));right:max(40px,env(safe-area-inset-right));z-index:3;width:48px;height:48px;display:grid;place-items:center;padding:0;cursor:pointer;color:#cbd5e1;background:transparent;border:1px solid rgba(148,163,184,.35);border-radius:50%;transition:border-color .2s,opacity .6s}' +
    '#abSomDica:hover,#abSomDica:focus-visible{border-color:#d9ae62;color:#f8fafc;outline:none}' +
    '#abSomDica:focus-visible{outline:2px solid #f2cd84;outline-offset:4px}' +
    '#abertura[dir=rtl] #abSomDica{right:auto;left:max(40px,env(safe-area-inset-left))}' +
    '@media (max-width:560px){#abSomDica{top:max(24px,calc(env(safe-area-inset-top) + 12px));right:max(24px,env(safe-area-inset-right))}#abertura[dir=rtl] #abSomDica{right:auto;left:max(24px,env(safe-area-inset-left))}}' +
    '#abertura.saiu #abSomDica{opacity:0}';
  document.head.appendChild(css);
  el.classList.add('com-musica');

  const box = document.createElement('div');
  box.id = 'abMusicaBox';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'abEntrar';
  btn.innerHTML = '<span></span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  btn.firstChild.textContent = t.entrar;
  box.appendChild(btn);
  el.appendChild(box);
  const dica = document.createElement('button');
  dica.type = 'button';
  dica.id = 'abSomDica';
  el.appendChild(dica);

  // áudio em loop, volume moderado
  const audio = new Audio('assets/musica-abertura.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  let saindo = false;
  let pausadoManual = false;

  // volume: usa audio.volume; no iPhone/iPad o Safari ignora esse valor, então usa um ganho (Web Audio)
  let ctx = null, ganho = null;
  audio.volume = VOLUME;
  const volumeIgnorado = Math.abs(audio.volume - VOLUME) > 0.001;
  function prepararGanho() {
    if (!volumeIgnorado) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        ganho = ctx.createGain();
        ganho.gain.value = VOLUME;
        ctx.createMediaElementSource(audio).connect(ganho);
        ganho.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* segue sem ganho */ }
  }
  function volAtual() { return ganho ? ganho.gain.value : audio.volume; }
  function volDefinir(v) { if (ganho) ganho.gain.value = v; else audio.volume = v; }

  function audivel() { return !audio.paused && !audio.muted; }
  function rotular() {
    const tocando = audivel();
    dica.innerHTML = tocando ? ICO_ON : ICO_OFF;
    dica.classList.toggle('mudo', !tocando);
    dica.setAttribute('aria-label', tocando ? t.mudo : t.som);
    dica.title = tocando ? t.mudo : t.som;
  }
  ['play', 'pause', 'volumechange'].forEach(function (n) { audio.addEventListener(n, rotular); });
  rotular();

  // tenta ligar o som; devolve uma promessa que diz se realmente está tocando com som
  function liberarSom() {
    if (saindo) return Promise.resolve(true);
    prepararGanho();
    audio.muted = false;
    const p = audio.play();
    const conferir = function () {
      return new Promise(function (ok) {
        setTimeout(function () { ok(audivel()); }, 250);
      });
    };
    if (p && p.then) return p.then(conferir, function () { return false; });
    return conferir();
  }
  // no celular o navegador só libera o som quando o dedo LEVANTA (touchend/pointerup/click), não quando encosta;
  // por isso escuta todos e só para de escutar depois que o som realmente ligou
  function esperarGesto() {
    const ev = ['pointerup', 'touchend', 'click', 'keydown'];
    const f = function (e) {
      if (pausadoManual) return;
      if (e && e.target && (btn.contains(e.target) || dica.contains(e.target))) return;   // Entrar e o ícone de som têm sua própria ação
      liberarSom().then(function (tocando) {
        if (tocando) {
          ev.forEach(function (n) { document.removeEventListener(n, f, true); });
        } else {
          audio.muted = true;                                   // não deu: volta ao mudo e tenta no próximo toque
          audio.play().catch(function () { /* segue esperando */ });
        }
      });
    };
    ev.forEach(function (n) { document.addEventListener(n, f, true); });
  }

  // ícone: silencia/ativa
  dica.addEventListener('click', function () {
    if (saindo) return;
    if (audivel()) { pausadoManual = true; window.__wgMusicaMudo = true; audio.pause(); }
    else { pausadoManual = false; window.__wgMusicaMudo = false; liberarSom(); }
  });

  // 1) tenta tocar com som; 2) se o navegador bloquear, toca mudo e liga o som no primeiro gesto
  const tentativa = audio.play();
  if (tentativa && tentativa.catch) {
    tentativa.catch(function () {
      audio.muted = true;
      const m = audio.play();
      if (m && m.catch) m.catch(function () { /* nem mudo: o gesto inicia */ });
      esperarGesto();
    });
  }

  // clicou em Entrar: fade-out de ~1 s e libera o fluxo normal do site
  btn.addEventListener('click', function () {
    if (saindo) return;
    saindo = true;
    btn.disabled = true;
    box.style.transition = 'opacity .5s';
    box.style.opacity = '0';
    // fade por relógio (não por contagem de passos): dura ~1 s mesmo se a página estiver ocupada carregando
    const v0 = audivel() ? volAtual() : 0, ini = performance.now();
    const tmr = setInterval(function () {
      const f = Math.min(1, (performance.now() - ini) / FADE_MS);
      volDefinir(v0 * (1 - f));
      if (f >= 1) { clearInterval(tmr); audio.pause(); }
    }, 40);
    window.__wgSegurar = false;
  });
})();

/* ===== MÚSICA NA TELA DE ABERTURA (TEMPORÁRIO · apresentação para a diretoria/investidores) =====
   Enquanto este arquivo estiver ligado, a tela de abertura fica parada tocando a música (em loop)
   e só sai quando alguém clica em "Entrar". Depois do clique o fluxo do site segue normal.

   PARA RETIRAR (quando o site for para o público): troque LIGADO para false abaixo
   (ou apague a linha <script src="musica-abertura.js"> do page.html e a pasta assets/musica-abertura.mp3). */
(function () {
  const LIGADO = true;
  if (!LIGADO) return;
  const el = document.getElementById('abertura');
  if (!el) return;

  const TXT = {
    pt: { entrar: 'Entrar', som: 'Toque para ouvir' },
    en: { entrar: 'Enter', som: 'Tap to listen' },
    es: { entrar: 'Entrar', som: 'Toca para escuchar' },
    ar: { entrar: 'دخول', som: 'اضغط للاستماع' }
  };
  let idioma = 'pt';
  try { idioma = localStorage.getItem('wg-idioma') || 'pt'; } catch (e) { /* sem storage */ }
  const t = TXT[idioma] || TXT.pt;

  // segura a saída automática da abertura (o script de saída consulta este sinal)
  window.__wgSegurar = true;

  // estilo próprio (isolado)
  const css = document.createElement('style');
  css.id = 'musica-abertura-css';
  css.textContent =
    '#abertura.com-musica{animation:none!important}' +
    '#abMusicaBox{position:absolute;left:0;right:0;bottom:max(22px,env(safe-area-inset-bottom));z-index:3;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none}' +
    '#abEntrar{pointer-events:auto;cursor:pointer;font:700 13px/1 Montserrat,"Segoe UI",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#18e060;background:rgba(10,16,12,.55);border:1px solid rgba(24,224,96,.55);border-radius:999px;padding:11px 22px;min-height:40px;transition:background .2s,color .2s,box-shadow .2s;opacity:0;animation:aberturaEntra 1s 1.2s cubic-bezier(.2,.7,.2,1) forwards}' +
    '#abEntrar:hover,#abEntrar:focus-visible{background:#18e060;color:#04110a;box-shadow:0 0 18px rgba(24,224,96,.45);outline:none}' +
    '#abSomDica{pointer-events:none;font:500 12px/1 Montserrat,"Segoe UI",system-ui,sans-serif;letter-spacing:.06em;color:#dcdcdc;opacity:.75}' +
    '#abSomDica[hidden]{display:none}';
  document.head.appendChild(css);
  el.classList.add('com-musica');

  const box = document.createElement('div');
  box.id = 'abMusicaBox';
  const dica = document.createElement('div');
  dica.id = 'abSomDica';
  dica.hidden = true;
  dica.textContent = '🔊 ' + t.som;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'abEntrar';
  btn.textContent = t.entrar + ' ›';
  box.appendChild(dica);
  box.appendChild(btn);
  el.appendChild(box);

  // áudio em loop
  const audio = new Audio('assets/musica-abertura.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 1;
  let saindo = false;

  // tenta ligar o som; devolve uma promessa que diz se realmente está tocando com som
  function liberarSom() {
    if (saindo) return Promise.resolve(true);
    audio.muted = false;
    const p = audio.play();
    const conferir = function () {
      return new Promise(function (ok) {
        setTimeout(function () { ok(!audio.paused && !audio.muted); }, 250);
      });
    };
    if (p && p.then) return p.then(conferir, function () { return false; });
    return conferir();
  }
  // no celular o navegador só libera o som quando o dedo LEVANTA (touchend/pointerup/click), não quando encosta;
  // por isso escuta todos e só para de escutar depois que o som realmente ligou
  function esperarGesto() {
    dica.hidden = false;
    const ev = ['pointerup', 'touchend', 'click', 'keydown'];
    const f = function (e) {
      if (e && e.target && btn.contains(e.target)) return;   // clicar em Entrar não liga a música
      liberarSom().then(function (tocando) {
        if (tocando) {
          ev.forEach(function (n) { document.removeEventListener(n, f, true); });
          dica.hidden = true;
        } else {
          audio.muted = true;                                   // não deu: volta ao mudo e tenta no próximo toque
          audio.play().catch(function () { /* segue esperando */ });
        }
      });
    };
    ev.forEach(function (n) { document.addEventListener(n, f, true); });
  }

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

  // clicou em Entrar: some a música suave e libera o fluxo normal do site
  btn.addEventListener('click', function () {
    if (saindo) return;
    saindo = true;
    btn.disabled = true;
    box.style.transition = 'opacity .5s';
    box.style.opacity = '0';
    const passos = 20;
    let i = 0;
    const v0 = audio.muted ? 0 : audio.volume;
    const tmr = setInterval(function () {
      i++;
      audio.volume = Math.max(0, v0 * (1 - i / passos));
      if (i >= passos) { clearInterval(tmr); audio.pause(); }
    }, 90);
    window.__wgSegurar = false;
  });
})();

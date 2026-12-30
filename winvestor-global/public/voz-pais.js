/* Mobile — comando de voz por país, setas da barra de países e pausa do giro automático.
   Só adiciona: reaproveita o mesmo caminho do toque no anel (WinVitrine.tocarDestino). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const mobile = () => window.matchMedia('(max-width: 1020px)').matches;
  const VW = () => window.WinVitrine || null;
  const idioma = () => { const v = VW(); return (v && v.idioma) || 'pt'; };
  const t = k => { const v = VW(); return v && v.t ? v.t(k) : k; };
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0600-\u06ff ]/g, ' ').replace(/\s+/g, ' ').trim();
  // nome falado → destino do globo (os mesmos ids do anel)
  const ALIAS = {
    'Brasil': ['brasil', 'brazil', 'brasile', 'البرازيل'],
    'EUA': ['estados unidos', 'eua', 'usa', 'united states', 'america', 'estados unidos da america', 'الولايات المتحدة', 'امريكا', 'أمريكا'],
    'Arábia Saudita': ['arabia saudita', 'arabia', 'saudi arabia', 'saudi', 'arabia saudi', 'السعودية', 'المملكة العربية السعودية'],
    'Índia': ['india', 'الهند'],
    'Europa': ['europa', 'europe', 'اوروبا', 'أوروبا'],
    'Japão': ['japao', 'japan', 'japon', 'اليابان']
  };
  function achar(txt) {
    const n = norm(txt); if (!n) return null;
    for (const id of Object.keys(ALIAS)) if (ALIAS[id].some(a => { const x = norm(a); return n === x || (' ' + n + ' ').includes(' ' + x + ' '); })) return id;
    // países europeus do próprio mapa (Portugal, Espanha…) — usa os nomes que o site já conhece
    const PW = window.POLOS_WG;
    if (PW && PW.EUROPA) for (const id of PW.EUROPA) {
      const d = PW.destino(id); if (!d || !d.tit) continue;
      const nomes = [id].concat(Object.values(d.tit));
      if (nomes.some(x => { const y = norm(x).replace(/^(invista|invest|invierta)( em| in| en| no| na)? /, ''); return y && (n === y || (' ' + n + ' ').includes(' ' + y + ' ')); })) return id;
    }
    return null;
  }
  // sobra do texto depois de tirar o nome do país e palavras de ligação: se sobrar algo (tipo, cidade, estado), é uma busca completa
  const LIGA = new Set('em no na nos nas de do da dos das a o os as um uma e quero busco procuro cidade estado regiao in the at of city state for want looking look find en la el los las ciudad estado busco quiero'.split(' '));
  function sobra(txt) {
    let n = ' ' + norm(txt) + ' ';
    Object.keys(ALIAS).forEach(id => ALIAS[id].forEach(a => { const x = norm(a); if (x) n = n.split(' ' + x + ' ').join('  '); }));
    return n.split(' ').filter(w => w && !LIGA.has(w));
  }
  const PLURAL_PT = { Casa: 'Casas', Apartamento: 'Apartamentos', Comercial: 'Imóveis comerciais', Resort: 'Resorts e hotéis', Terreno: 'Terrenos e fazendas' };
  function pedirPais(tipo) {
    const v = VW(), pt = idioma() === 'pt' && tipo && PLURAL_PT[tipo];
    if (v && v.toast) v.toast(pt ? pt + ' em qual país?' : t('vozQualPais'));
    const w = document.querySelector('.polos-wrap'); if (w) { w.classList.add('pedir-pais'); setTimeout(() => w.classList.remove('pedir-pais'), 4500); }
  }
  function aplicar(txt) {
    const id = achar(txt), v = VW();
    const extra = sobra(txt).length > 0;
    if (extra && v && v.buscarTexto) {                    // busca completa: tipo + cidade/estado (+ país)
      if (id) v.tocarDestino(id);
      const r = v.buscarTexto(txt, !!id); rolarBarra();
      if (!r.ok) pedirPais(r.tipo);
      return true;
    }
    if (!id || !v) { if (v && v.toast) v.toast(t('vozNaoAchei')); return false; }
    v.tocarDestino(id); rolarBarra(); return true;
  }

  // ---- campo + microfone ----
  function iniciar() {
    const campo = $('vozPaisTxt'), btn = $('vozPaisBtn'); if (!campo || !btn) return;
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pausar(); aplicar(campo.value); } });
    campo.addEventListener('focus', pausar);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null;
    btn.addEventListener('click', () => {
      pausar();
      const v = VW();
      if (rec) { try { rec.stop(); } catch (_) {} return; }
      if (!SR) { if (v && v.toast) v.toast(t('vozSemSuporte')); campo.focus(); return; }
      rec = new SR();
      rec.lang = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-SA' }[idioma()] || 'pt-BR';
      rec.interimResults = true;
      const caixa = campo.closest('.voz-pais');
      rec.onstart = () => { caixa.classList.add('ouvindo'); campo.placeholder = t('vozOuvindo'); };
      rec.onresult = e => {
        let txt = ''; for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
        campo.value = txt;                       // transcrição editável enquanto fala
        if (e.results[e.results.length - 1].isFinal) aplicar(txt);
      };
      rec.onerror = () => { if (v && v.toast) v.toast(t('vozSemSuporte')); };
      rec.onend = () => { rec = null; caixa.classList.remove('ouvindo'); campo.placeholder = t('vozPaisPh'); };
      try { rec.start(); } catch (_) { rec = null; caixa.classList.remove('ouvindo'); }
    });
  }

  // ---- barra de países: setas manuais; o país ativo fica à vista ----
  function rolarBarra() {
    const anel = $('polosAnel'); if (!anel) return;
    setTimeout(() => { const a = anel.querySelector('.ativo'); if (a && anel.scrollWidth > anel.clientWidth) { try { anel.scrollTo({ left: a.offsetLeft - anel.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } catch (_) {} } atualizarSetas(); }, 60);
  }
  function atualizarSetas() {
    const anel = $('polosAnel'), w = anel && anel.closest('.polos-wrap'); if (!w) return;
    const rtl = getComputedStyle(anel).direction === 'rtl', x = Math.abs(anel.scrollLeft), max = anel.scrollWidth - anel.clientWidth;
    const ini = x <= 2, fim = x >= max - 2;
    w.classList.toggle('sem-ini', ini); w.classList.toggle('sem-fim', fim); w.classList.toggle('sem-rolagem', max <= 2);
    w.dataset.rtl = rtl ? '1' : '0';
  }
  function setas() {
    const anel = $('polosAnel'); if (!anel) return;
    document.querySelectorAll('.pa-seta').forEach(b => b.addEventListener('click', () => {
      pausar(); const rtl = getComputedStyle(anel).direction === 'rtl'; const dir = (b.classList.contains('pa-dir') ? 1 : -1) * (rtl ? -1 : 1);
      anel.scrollBy({ left: dir * anel.clientWidth * 0.7, behavior: 'smooth' });
    }));
    anel.addEventListener('scroll', atualizarSetas, { passive: true });
    anel.addEventListener('click', () => { pausar(); rolarBarra(); });
    new MutationObserver(() => { atualizarSetas(); }).observe(anel, { childList: true });
    window.addEventListener('resize', atualizarSetas);
    atualizarSetas();
  }

  // ---- qualquer toque em país, globo ou microfone pausa o giro automático ----
  function pausar() { const v = VW(); if (v && v.pausarLoop) v.pausarLoop(20000); }
  function pausas() {
    ['globoPalco', 'polosAnel'].forEach(id => { const el = $(id); if (el) el.addEventListener('pointerdown', pausar, { passive: true }); });
  }

  // ---- abertura silenciosa no país do idioma/região do aparelho (só mobile, uma vez por visita) ----
  const REGIAO = { US: 'EUA', SA: 'Arábia Saudita', IN: 'Índia', JP: 'Japão',
    PT: 'Europa', ES: 'Europa', FR: 'Europa', DE: 'Europa', IT: 'Europa', GB: 'Europa', NL: 'Europa', CH: 'Europa', IE: 'Europa', BE: 'Europa', AT: 'Europa' };
  function abrirNoPais() {
    if (!mobile()) return;
    try { if (sessionStorage.getItem('wgPaisDetectado')) return; sessionStorage.setItem('wgPaisDetectado', '1'); } catch (_) {}
    const lang = String((navigator.languages && navigator.languages[0]) || navigator.language || '');
    const reg = (lang.split('-')[1] || '').toUpperCase(), id = REGIAO[reg];
    const v = VW(); if (id && v && v.tocarDestino) { v.tocarDestino(id); rolarBarra(); }
  }

  function boot() { iniciar(); setas(); pausas(); setTimeout(abrirNoPais, 1200); }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();

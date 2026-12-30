// =====================================================
// WINVESTOR.GLOBAL — HOME (MVP front-end)
// =====================================================
(function () {
  // ao abrir ou atualizar (F5), o site sempre começa do início (topo), sem reabrir rolado onde o visitante parou
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (_) {}
  if (!location.hash) { window.scrollTo(0, 0); window.addEventListener('load', () => { if (!location.hash) window.scrollTo(0, 0); }); }
  let idioma = 'pt';
  let verTodos = false;               // "Ver todos": mostra também os imóveis do outro modo
  let modo = 'comprar';              // "comprar" ou "investir"
  let regiaoAtiva = null;            // polo selecionado no globo
  let destinoAtivo = null;           // destino escolhido no anel ou no globo (null = abertura com o Brasil)
  let cotacoes = JSON.parse(JSON.stringify(COTACOES_PADRAO));
  let cotacoesAoVivo = false;
  let listaAtual = [...IMOVEIS];

  const $ = id => document.getElementById(id);
  const t = chave => (TEXTOS[idioma] && TEXTOS[idioma][chave]) || TEXTOS.pt[chave] || chave;
  const tituloDe = im => im.titulo[idioma] || im.titulo.pt;
  const LOCALE = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' };

  // ---------- Utilidades ----------
  function moeda(valor, cod, compacto) {
    const loc = { BRL: 'pt-BR', USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', JPY: 'ja-JP', SAR: 'en-US', INR: 'en-IN' }[cod];
    return new Intl.NumberFormat(loc, { style: 'currency', currency: cod, maximumFractionDigits: compacto ? 1 : 0, notation: compacto ? 'compact' : 'standard' }).format(valor);
  }
  const num = (v, casas) => new Intl.NumberFormat(LOCALE[idioma] === 'ar-AE' ? 'en-US' : LOCALE[idioma], { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(v);
  const sinal = v => (v >= 0 ? '+' : '') + num(v, 2) + '%';
  const classeVar = v => (v > 0 ? 'sobe' : v < 0 ? 'desce' : '');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('visivel');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('visivel'), 3200);
  }
  const avisoDemo = nome => toast(`${nome} — ${t('emBreve')}`);

  // ---------- Arte dos cards (no lugar das fotos, por enquanto) ----------
  const PALETA = {
    brasil: ['#0d3b2e', '#145a3f', '#d9ae62'],
    eua:    ['#0e1d3d', '#1c3b78', '#7cc8ff'],
    europa: ['#2a1f12', '#5a4022', '#f2cd84'],
    golfo:  ['#2b1a0b', '#6b4113', '#ffd38a'],
    japao:  ['#2a0f18', '#5c1f33', '#ffb3c1'],
    india:  ['#2a1208', '#7a3a10', '#ffb347']
  };
  // Imagem do imóvel: foto real (quando a API trouxer) → ilustração exclusiva → cena gerada por tipo
  const CENAS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]);
  // Fotos da diretoria para imóveis de demonstração (substituem o desenho; o arquivo do desenho continua guardado)
  const FOTOS_DEMO = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 900, 901, 902, 903, 904, 905, 906].map(n => [n, 'assets/fotos/' + n + '.jpg']));
  function arte(im, id) {
    const foto = (Array.isArray(im.fotos) && im.fotos[0]) || (!im.anuncianteId && FOTOS_DEMO[im.id]);
    if (foto) return `<img class="arte" src="${esc(typeof foto === 'string' ? foto : foto.url)}" alt="" loading="lazy">`;
    if (CENAS.has(im.id) && !im.anuncianteId) return `<img class="arte" src="assets/cenas/${im.id}.svg" alt="" loading="lazy" decoding="async">`;
    return arteGerada(im, id);
  }
  // Cena noturna gerada por tipo de imóvel (determinística pelo id) — usada em anúncios novos sem foto
  function arteGerada(im, id) {
    const [a, b, c] = PALETA[im.regiao] || PALETA.brasil;
    let s = (im.id * 9301 + 49297) % 233280;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const H = 112;                    // linha do horizonte
    const escuro = '#04060b';
    let cena = '';
    const janela = (x, y, w, h) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" fill="${c}" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
    const palmeira = (x, y, k) => `<path d="M${x} ${y} q${2 * k} ${-14 * k} ${-1 * k} ${-28 * k}" stroke="${escuro}" stroke-width="${1.6 * k}" fill="none"/>` +
      [[-14, -4], [-10, 4], [12, -5], [13, 3], [2, -10]].map(([dx, dy]) => `<path d="M${x - k} ${y - 28 * k} q${dx * k * 0.5} ${(dy - 6) * k} ${dx * k} ${dy * k}" stroke="${escuro}" stroke-width="${1.3 * k}" fill="none"/>`).join('');

    if (im.tipo === 'Apartamento' || im.tipo === 'Comercial') {
      // fundo: skyline distante
      let x = -4;
      while (x < 204) { const w = 6 + rnd() * 10, h = 18 + rnd() * 30; cena += `<rect x="${x.toFixed(1)}" y="${(H - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${b}" opacity=".55"/>`; x += w + 1; }
      // frente: torres com janelas
      x = 6;
      const alto = im.tipo === 'Comercial' ? 78 : 58;
      while (x < 196) {
        const w = 14 + rnd() * 16, h = 26 + rnd() * alto, y0 = H - h;
        cena += `<rect x="${x.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 20).toFixed(1)}" fill="${escuro}"/>`;
        cena += `<line x1="${x.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${(x + w).toFixed(1)}" y2="${y0.toFixed(1)}" stroke="${c}" stroke-opacity=".5" stroke-width=".6"/>`;
        for (let yy = y0 + 5; yy < H - 3; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 4.5) if (rnd() < 0.32) cena += janela(xx, yy, 2, 2.6);
        x += w + 3 + rnd() * 6;
      }
    } else if (im.tipo === 'Casa') {
      cena += `<path d="M0 ${H - 14} Q50 ${H - 34} 100 ${H - 18} T200 ${H - 22} V130 H0Z" fill="${b}" opacity=".7"/>`;
      let x = 14;
      for (let i = 0; i < 3; i++) {
        const w = 44 + rnd() * 18, h = 20 + rnd() * 10, y0 = H - h;
        cena += `<rect x="${x}" y="${y0}" width="${w}" height="${h + 20}" fill="${escuro}"/>`;
        cena += `<rect x="${x - 4}" y="${y0 - 3}" width="${w + 8}" height="3" fill="${escuro}"/>`;
        cena += `<rect x="${x + 6}" y="${y0 + 6}" width="${w * 0.45}" height="${h - 10}" fill="${c}" opacity=".55"/>`;
        cena += `<line x1="${x - 4}" y1="${y0 - 3}" x2="${x + w + 4}" y2="${y0 - 3}" stroke="${c}" stroke-opacity=".6" stroke-width=".6"/>`;
        x += w + 12;
      }
      if (im.regiao !== 'europa' && im.regiao !== 'japao') cena += palmeira(186, H + 2, 1) + palmeira(8, H + 4, 0.8);
    } else if (im.tipo === 'Resort') {
      cena += `<rect x="0" y="${H - 8}" width="200" height="30" fill="${b}" opacity=".8"/>`;
      for (let i = 0; i < 9; i++) cena += `<line x1="${20 + rnd() * 160}" y1="${H - 4 + i * 2.6}" x2="${40 + rnd() * 150}" y2="${H - 4 + i * 2.6}" stroke="${c}" stroke-opacity="${0.15 + rnd() * 0.3}" stroke-width=".6"/>`;
      for (let i = 0; i < 5; i++) {
        const x = 30 + i * 30, y0 = H - 22;
        cena += `<path d="M${x} ${y0} l10 -8 l10 8 z" fill="${escuro}"/><rect x="${x + 2}" y="${y0}" width="16" height="8" fill="${escuro}"/>`;
        cena += `<rect x="${x + 7}" y="${y0 + 2}" width="5" height="4" fill="${c}" opacity=".7"/>`;
        cena += `<line x1="${x + 4}" y1="${y0 + 8}" x2="${x + 4}" y2="${H - 6}" stroke="${escuro}" stroke-width="1"/><line x1="${x + 16}" y1="${y0 + 8}" x2="${x + 16}" y2="${H - 6}" stroke="${escuro}" stroke-width="1"/>`;
      }
      cena += palmeira(14, H - 6, 1.2) + palmeira(188, H - 6, 1);
    } else {
      // terreno / fazenda: linhas de plantio em perspectiva
      cena += `<rect x="0" y="${H - 16}" width="200" height="40" fill="${escuro}"/>`;
      for (let i = -10; i <= 10; i++) cena += `<line x1="${100 + i * 3}" y1="${H - 16}" x2="${100 + i * 26}" y2="130" stroke="${c}" stroke-opacity=".28" stroke-width=".6"/>`;
      for (let i = 0; i < 14; i++) { const x = rnd() * 200, r = 3 + rnd() * 4; cena += `<circle cx="${x.toFixed(1)}" cy="${(H - 16 - r * 0.6).toFixed(1)}" r="${r.toFixed(1)}" fill="${escuro}"/>`; }
    }
    let estrelas = '';
    for (let i = 0; i < 18; i++) estrelas += `<circle cx="${(rnd() * 200).toFixed(1)}" cy="${(rnd() * 60).toFixed(1)}" r="${(0.3 + rnd() * 0.5).toFixed(2)}" fill="#fff" opacity="${(0.2 + rnd() * 0.5).toFixed(2)}"/>`;
    return `<svg class="arte" viewBox="0 0 200 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="ceu${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070d"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <radialGradient id="sol${id}" cx=".5" cy=".9" r=".7"><stop offset="0" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="200" height="130" fill="url(#ceu${id})"/>
      ${estrelas}
      <rect width="200" height="130" fill="url(#sol${id})"/>
      ${cena}
    </svg>`;
  }

  // ---------- Idioma ----------
  function aplicarIdioma(novo) {
    idioma = novo;
    document.documentElement.lang = novo === 'pt' ? 'pt-BR' : novo;
    document.documentElement.dir = novo === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('.sug[data-sug]').forEach(b => { b.textContent = t(b.dataset.sug); });
    document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('ativo', b.dataset.lang === novo));
    if ($('imCodigo')) $('imCodigo').textContent = novo.toUpperCase();
    ajustarMarcaSub();
    atualizarBotaoSom();
    escreverMicrotag();
    if (!$('painelBusca').hidden) textosPainel();
    sincronizarModo();
    atualizarRadar();
    preencherFiltros();
    renderizarEcossistema();
    renderizarFiltroPolo();
    atualizarCotacoesNaTela();
    renderizarCarrossel(listaAtual);
    if (imAberto && !$('explorador').hidden) repintarPainel();
    if (J) renderizarJornada();
    if (window.GloboWG && GloboWG.definirRotulos) GloboWG.definirRotulos(rotulosAnel());
    escreverTitulo(); renderizarPanorama(); renderizarPolosAnel(); renderizarSubEuropa(); renderizarRodapePolos();
    try { localStorage.setItem('wg-idioma', novo); } catch (_) {}
  }

  // Comprar x Investir (diretoria 05/12): Comprar = 4 categorias patrimoniais; Investir = só Empreendimentos
  const MODO_TX = {"pt": {"c": {"ph": "Ex.: \"Fazenda produtiva no Tocantins ou apartamento frente-mar em Florianópolis\"", "s": ["Pronto para morar / operar", "Renda de locação ativa", "Matrícula validada", "Match Score > 90%", "Aceita permuta / parcelamento"]}, "i": {"ph": "Ex.: \"Resort no Nordeste em moeda forte com TIR > 14% a.a. ou loteamento fechado\"", "s": ["Rentabilidade > 12% a.a.", "Lastro em moeda forte (US$ / €)", "Cotas / SPE", "Due Diligence Concluída", "Match Score > 90%"]}, "emp": "Empreendimentos", "rural": "Rural", "sub": {"c": "Compra de imóvel físico, com IA preditiva (Match Score Patrimonial).", "i": "Alocação em empreendimentos, com IA preditiva (Match Score de Investimento)."}}, "en": {"c": {"ph": "E.g. \"Productive farm in Tocantins or beachfront apartment in Florianópolis\"", "s": ["Ready to live in / operate", "Active rental income", "Validated title", "Match Score > 90%", "Accepts swap / instalments"]}, "i": {"ph": "E.g. \"Beach resort in hard currency with IRR > 14% p.a. or gated subdivision\"", "s": ["Yield > 12% p.a.", "Hard-currency backing (US$ / €)", "Shares / SPV", "Due Diligence Completed", "Match Score > 90%"]}, "emp": "Developments", "rural": "Rural", "sub": {"c": "Buying physical property, with predictive AI (Property Match Score).", "i": "Allocating to developments, with predictive AI (Investment Match Score)."}}, "es": {"c": {"ph": "Ej.: \"Finca productiva en Tocantins o apartamento frente al mar en Florianópolis\"", "s": ["Listo para vivir / operar", "Renta de alquiler activa", "Matrícula validada", "Match Score > 90%", "Acepta permuta / pago en cuotas"]}, "i": {"ph": "Ej.: \"Resort en moneda fuerte con TIR > 14% anual o loteo cerrado\"", "s": ["Rentabilidad > 12% anual", "Respaldo en moneda fuerte (US$ / €)", "Cuotas / SPE", "Due Diligence Concluida", "Match Score > 90%"]}, "emp": "Emprendimientos", "rural": "Rural", "sub": {"c": "Compra de inmueble físico, con IA predictiva (Match Score Patrimonial).", "i": "Asignación en emprendimientos, con IA predictiva (Match Score de Inversión)."}}, "ar": {"c": {"ph": "مثال: \"مزرعة منتجة في توكانتينس أو شقة على البحر في فلوريانوبوليس\"", "s": ["جاهز للسكن / التشغيل", "دخل إيجار فعّال", "سند ملكية موثّق", "تطابق > 90%", "يقبل المقايضة / التقسيط"]}, "i": {"ph": "مثال: \"منتجع بعملة قوية بعائد > 14% سنويًا أو مخطط مغلق\"", "s": ["عائد > 12% سنويًا", "غطاء بعملة قوية (US$ / €)", "حصص / SPE", "العناية الواجبة مكتملة", "تطابق > 90%"]}, "emp": "المشاريع", "rural": "ريفي", "sub": {"c": "شراء عقار فعلي مع الذكاء التنبؤي.", "i": "التخصيص في المشاريع مع الذكاء التنبؤي."}}};
  const modoTx = () => MODO_TX[idioma] || MODO_TX.pt;
  // Pílulas de busca rápida: filtros marcáveis (não escrevem na caixa de texto). Índice = posição da pílula na aba.
  const PILULAS = { comprar: [{ situacao: 'pronto' }, { rentabMin: 1 }, {}, { matchMin: 90 }, { permuta: true }], investir: [{ rentabMin: 12 }, { moedaForte: true }, { spe: true }, { dd: true }, { matchMin: 90 }] };
  const pilulas = new Set();
  function filtrosPilulas() {
    const f = {}; (PILULAS[modo === 'investir' ? 'investir' : 'comprar'] || []).forEach((p, i) => { if (pilulas.has(i)) { if (p.matchMin) f.matchMin = Math.max(f.matchMin || 0, p.matchMin); if (p.rentabMin) f.rentabMin = Math.max(f.rentabMin || 0, p.rentabMin); ['situacao', 'moedaForte', 'spe', 'permuta', 'dd'].forEach(k => { if (p[k]) f[k] = p[k]; }); } });
    return f;
  }
  function marcarPilulas() { document.querySelectorAll('.sug[data-sug]').forEach((b, i) => { b.classList.toggle('ativa', pilulas.has(i)); b.setAttribute('aria-pressed', pilulas.has(i)); }); }
  const SUBS_EMP = new Set(['loteamento_aprovado', 'loteamento_fechado', 'loteamento_aberto', 'condominio_desenvolvimento', 'shopping_center', 'parque_tematico', 'area_incorporacao', 'gleba_urbana', 'hotel', 'resort', 'pousada', 'condo_hotel']);
  const TERRENO_PARA = { lote_residencial: 'residencial', terreno_comercial: 'comercial', area_industrial: 'industrial' };
  function catUI(im) {
    if (SUBS_EMP.has(im.subcategoria) || im.categoria === 'empreendimentos') return 'emp';
    if (TERRENO_PARA[im.subcategoria]) return TERRENO_PARA[im.subcategoria];
    return im.categoria;
  }
  // País = EUA (anel do globo ou local escolhido no filtro) → o seletor mostra as tipologias norte-americanas
  const PAIS_EUA = /^(eua|usa|united states|estados unidos|ee\. ?uu\.?)/i;
  function contextoEUA() {
    if (destinoAtivo && PAIS_EUA.test(destinoAtivo)) return true;
    const lv = (($('filtroLocal') || {}).value || '');
    if (!lv || lv.startsWith('x:') || lv.startsWith('r:')) return false;
    return IMOVEIS.some(im => PAIS_EUA.test(im.pais || '') && (im.cidade === lv || im.pais === lv));
  }
  function preencherCategorias() {
    const sel = $('filtroTipo'); if (!sel || !window.GruposBusca) return;
    const atual = sel.value, eua = contextoEUA();
    const est = GruposBusca.estrutura(modo, eua, idioma);
    // grupos de seção NÃO clicáveis (<optgroup>): Geral · Imóveis · Empreendimentos
    sel.innerHTML = est.map(g => `<optgroup label="${esc(g.titulo)}">${g.itens.map(i => `<option value="${i.id === 'todas' ? '' : i.id}">${esc(i.nome)}</option>`).join('')}</optgroup>`).join('');
    sel.value = est.some(g => g.itens.some(i => i.id === atual)) ? atual : '';
    if ($('vfCat') && typeof preencherVitrineFiltros === 'function') preencherVitrineFiltros();   // a vitrine usa a mesma lista
  }
  function chipsPlaceholderModo() {
    const mt = modoTx()[modo === 'investir' ? 'i' : 'c'];
    const bt = $('buscaTexto'); if (bt) bt.placeholder = GruposBusca.copy(modo, 'ph', idioma);
    document.querySelectorAll('.sug[data-sug]').forEach((b, i) => { if (mt.s[i]) b.textContent = mt.s[i]; });
    const sub = $('painelSub'); if (sub) sub.textContent = GruposBusca.copy(modo, 'sub', idioma);
  }
  function preencherFiltros() {
    const tipoSel = $('filtroTipo'), localSel = $('filtroLocal');
    const tipoAtual = tipoSel.value, localAtual = localSel.value;
    // Lista de Tipos de Imóveis: o painel de busca começa pelas 5 categorias principais
    preencherCategorias();
    if (window.WinLocal) {
      // hierarquia Continente → País → Cidade, só base ativa, busca por digitação (documento da diretoria)
      WinLocal.montar(localSel, IMOVEIS, { idioma, nomePais: (id, ix) => (DM ? DM.nomePais(id, ix) : id), corredores: DM ? DM.corredores(paisesHabilitados()) : [] });
    } else {
      const cidades = [...new Set(IMOVEIS.map(i => i.cidade))].sort((a, b) => a.localeCompare(b));
      localSel.innerHTML = `<option value="">${t('localizacao')}</option>` + cidades.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      if (DM) localSel.insertAdjacentHTML('beforeend', `<optgroup label="${esc(t('corrGrupo'))}">${DM.corredores(paisesHabilitados()).map(id => `<option value="x:${esc(id)}">${esc(DM.nomePais(id, idioma))}</option>`).join('')}</optgroup>`);
    }
    localSel.value = [...localSel.options].some(o => o.value === localAtual) ? localAtual : ''; if (window.WinLocal) WinLocal.atualizar(localSel);
    preencherVitrineFiltros();
  }

  // ---------- Cotações (API pública e gratuita) ----------
  async function carregarCotacoes() {
    try {
      const resp = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,EUR-USD');
      if (!resp.ok) throw new Error('API indisponível');
      const dados = await resp.json();
      for (const par of ['USDBRL', 'EURBRL', 'EURUSD']) {   // diretriz: só BRL, USD e EUR
        if (dados[par]) cotacoes[par] = { valor: parseFloat(dados[par].bid), variacao: parseFloat(dados[par].pctChange) };
      }
      cotacoesAoVivo = true;
      cotacoes.hora = new Date();
    } catch (erro) {
      console.warn('Usando cotações de referência:', erro.message);
    }
    try {   // moedas do anúncio (GBP, JPY, INR); o riyal (SAR) segue a paridade fixa com o dólar. Chamada separada: se falhar, ficam os valores de referência.
      const r2 = await fetch('https://economia.awesomeapi.com.br/json/last/GBP-BRL,JPY-BRL,INR-BRL');
      if (r2.ok) { const d2 = await r2.json(); for (const par of ['GBPBRL', 'JPYBRL', 'INRBRL']) if (d2[par] && parseFloat(d2[par].bid) > 0) cotacoes[par] = { valor: parseFloat(d2[par].bid), variacao: parseFloat(d2[par].pctChange) }; }
    } catch (_) { /* mantém a referência */ }
    cotacoes.SARBRL = { valor: cotacoes.USDBRL.valor / 3.75, variacao: cotacoes.USDBRL.variacao };
    try {   // só para a barra de rolagem (referência, diretoria 29/12): mais moedas; se a chamada falhar, simplesmente não aparecem
      const r3 = await fetch('https://economia.awesomeapi.com.br/json/last/AED-BRL,CHF-BRL,CAD-BRL,CNY-BRL,AUD-BRL');
      if (r3.ok) { const d3 = await r3.json(); cotacoes.extra = {}; for (const par of ['AEDBRL', 'CHFBRL', 'CADBRL', 'CNYBRL', 'AUDBRL']) if (d3[par] && parseFloat(d3[par].bid) > 0) cotacoes.extra[par] = { valor: parseFloat(d3[par].bid), variacao: parseFloat(d3[par].pctChange) }; }
    } catch (_) { /* barra segue só com as moedas já carregadas */ }
    atualizarCotacoesNaTela();
  }

  // cotação do topo conforme o país do idioma (diretoria, áudio 30/11): "o dólar está X" na moeda local de cada país.
  //   PT (Brasil) → Dólar em Real · ES (Europa) → Dólar em Euro
  //   AR (Golfo) → Dólar em dirham dos Emirados (AED) e em riyal saudita (SAR), separados — moedas atreladas ao dólar por câmbio fixo
  //   EN (EUA) → a moeda local já é o dólar, então mostra o Real em Dólar
  // A plataforma segue operando só em BRL, USD e EUR: AED/SAR aparecem só como referência no topo.
  const PARIDADE = { AED: 3.6725, SAR: 3.75 };   // câmbio fixo oficial (Banco Central dos EAU e SAMA)
  const COT_CHIP = {
    pt: c => ({ band: 'us', rotulo: 'cotDolar', valor: 'R$ ' + num(c.USDBRL.valor, 4), va: c.USDBRL.variacao, title: `US$ 1 = R$ ${num(c.USDBRL.valor, 4)}` }),
    en: c => ({ band: 'br', rotulo: 'cotReal', valor: 'US$ ' + num(1 / c.USDBRL.valor, 4), va: -c.USDBRL.variacao, title: `R$ 1 = US$ ${num(1 / c.USDBRL.valor, 4)} · US$ 1 = R$ ${num(c.USDBRL.valor, 4)}` }),
    es: c => ({ band: 'us', rotulo: 'cotDolar', valor: num(1 / c.EURUSD.valor, 4) + ' €', va: -c.EURUSD.variacao, title: `US$ 1 = ${num(1 / c.EURUSD.valor, 4)} € · € 1 = US$ ${num(c.EURUSD.valor, 4)}` }),
    ar: c => ({ band: 'us', rotulo: 'cotDolar', valor: `${num(PARIDADE.AED, 2)} AED · ${num(PARIDADE.SAR, 2)} SAR`, va: null, title: `US$ 1 = ${num(PARIDADE.AED, 4)} AED (الإمارات) · US$ 1 = ${num(PARIDADE.SAR, 2)} SAR (السعودية)` })
  };
  let BANDEIRAS = null;
  function atualizarCotacoesNaTela() {
    if (!BANDEIRAS) BANDEIRAS = {
      us: $('cotBandeira').innerHTML,
      br: '<rect width="20" height="14" fill="#009C3B"/><path d="M10 1.7 18.3 7 10 12.3 1.7 7z" fill="#FFDF00"/><circle cx="10" cy="7" r="3.5" fill="#002776"/><path d="M6.62 6.1A9 9 0 0 1 13.47 7.6l-.08.42A8.5 8.5 0 0 0 6.55 6.55z" fill="#FFFFFF"/>'
    };
    const { USDBRL, EURBRL, EURUSD } = cotacoes;
    const chip = (COT_CHIP[idioma] || COT_CHIP.pt)(cotacoes), va = chip.va;
    $('cotRotulo').textContent = t(chip.rotulo);
    $('dolarValor').textContent = chip.valor;
    $('dolarValor').dir = 'ltr';
    if ($('ndValor')) { $('ndValor').textContent = chip.valor; $('ndRotulo').textContent = t(chip.rotulo); }   // cotação também no menu do celular
    $('cotBandeira').innerHTML = BANDEIRAS[chip.band];
    $('cotBandeira').setAttribute('viewBox', chip.band === 'br' ? '0 0 20 14' : '0 0 38 20');   // proporção oficial: BR 10:7, EUA 19:10
    $('cotBandeira').classList.toggle('br', chip.band === 'br');
    $('cotBandeira').parentElement.title = chip.title;
    const dv = $('dolarVar');
    dv.textContent = cotacoesAoVivo && va != null ? sinal(va) : '';
    dv.className = va != null ? classeVar(va) : '';

    // diretriz de moedas e câmbio: a plataforma opera exclusivamente em Real, Dólar e Euro
    const pares = [['US', 'USD', 'BR', 'BRL', USDBRL], ['EU', 'EUR', 'BR', 'BRL', EURBRL], ['EU', 'EUR', 'US', 'USD', EURUSD]];
    // barra de rolagem: demais moedas em Real (as do anúncio sempre; as extras só quando a cotação veio)
    [['GB', 'GBP', cotacoes.GBPBRL], ['JP', 'JPY', cotacoes.JPYBRL], ['IN', 'INR', cotacoes.INRBRL], ['SA', 'SAR', cotacoes.SARBRL]].forEach(([pa, a, c]) => { if (c && c.valor > 0) pares.push([pa, a, 'BR', 'BRL', c]); });
    const EXTRA = [['AE', 'AED'], ['CH', 'CHF'], ['CA', 'CAD'], ['CN', 'CNY'], ['AU', 'AUD']];
    EXTRA.forEach(([pa, a]) => { const c = cotacoes.extra && cotacoes.extra[a + 'BRL']; if (c) pares.push([pa, a, 'BR', 'BRL', c]); });
    const itens = pares.map(([pa, a, pb, b, c]) => {
      const seta = c.variacao > 0 ? '▲' : c.variacao < 0 ? '▼' : '•';
      return `<li><b><i>${pa}</i>${a} / <i>${pb}</i>${b}</b><span>${num(c.valor, 4)}</span><em class="${classeVar(c.variacao)}">${seta} ${sinal(c.variacao)}</em></li>`;
    }).join('');
    // duas cópias para a rolagem ser contínua
    const bloco = itens.repeat(Math.max(1, Math.ceil(12 / pares.length)));   // repete para preencher telas largas
    $('tickerTrilho').innerHTML = `<ul>${bloco}</ul><ul aria-hidden="true">${bloco}</ul>`;
    $('tickerHora').textContent = cotacoesAoVivo && cotacoes.hora
      ? `${t('atualizado')} ${cotacoes.hora.toLocaleTimeString(LOCALE[idioma], { hour: '2-digit', minute: '2-digit' })}`
      : t('referencia');
    renderizarCarrossel(listaAtual);
    atualizarRadar();
  }

  // ---------- Taxonomia (Frente → Categoria → Subcategoria) ----------
  const TX = window.TAXONOMIA;
  const txNome = o => (TX && o ? TX.nome(o, idioma) : '');
  // etiqueta curta do tipo do imóvel ("Apartamento", "Fazenda", "Chácara"…): nome do subtipo sem complementos; Fazendas usa o nome do grupo no singular
  const FAZENDA = { pt: 'Fazenda', en: 'Farm', es: 'Finca', ar: 'مزرعة' };
  function rotuloTipo(im) {
    const c = TX && im.subcategoria ? TX.caminho(im.subcategoria) : null;
    if (!c) return im.tipo ? (TEXTOS[idioma][im.tipo] || im.tipo) : '';
    if (c.grupo && c.grupo.id === 'fazendas') return FAZENDA[idioma] || FAZENDA.pt;
    return txNome(c.subcategoria).split(/\s*[(/]/)[0].trim();
  }
  // ---------- Empreendimento / Loteamento: andamento das vendas + mapa de unidades ----------
  const EMP_T = {
    pt: { tl: 'Loteamento', te: 'Empreendimento', vend: 'Vendidos', res: 'Reservados', disp: 'Disponíveis', total: 'Total', lotes: 'lotes', unidades: 'unidades', mapaL: 'Mapa de lotes', mapaU: 'Mapa de unidades', aprov: 'Aprovação', entrega: 'Entrega prevista', infra: 'Infraestrutura', lote: 'Lote médio', gleba: 'Gleba', ilustr: 'Distribuição ilustrativa: o anunciante ainda não informou os números.' },
    en: { tl: 'Subdivision', te: 'Development', vend: 'Sold', res: 'Reserved', disp: 'Available', total: 'Total', lotes: 'lots', unidades: 'units', mapaL: 'Lot map', mapaU: 'Unit map', aprov: 'Approval', entrega: 'Expected delivery', infra: 'Infrastructure', lote: 'Average lot', gleba: 'Tract', ilustr: 'Illustrative distribution: the advertiser has not provided the numbers yet.' },
    es: { tl: 'Loteo', te: 'Emprendimiento', vend: 'Vendidos', res: 'Reservados', disp: 'Disponibles', total: 'Total', lotes: 'lotes', unidades: 'unidades', mapaL: 'Mapa de lotes', mapaU: 'Mapa de unidades', aprov: 'Aprobación', entrega: 'Entrega prevista', infra: 'Infraestructura', lote: 'Lote medio', gleba: 'Gleba', ilustr: 'Distribución ilustrativa: el anunciante aún no informó los números.' },
    ar: { tl: 'تقسيم أراضٍ', te: 'مشروع عقاري', vend: 'مباعة', res: 'محجوزة', disp: 'متاحة', total: 'الإجمالي', lotes: 'قطع', unidades: 'وحدات', mapaL: 'خريطة القطع', mapaU: 'خريطة الوحدات', aprov: 'الاعتماد', entrega: 'موعد التسليم', infra: 'البنية التحتية', lote: 'متوسط القطعة', gleba: 'المساحة', ilustr: 'توزيع توضيحي: لم يُدخل المعلن الأرقام بعد.' }
  };
  function blocoEmpreendimento(im) {
    const F = window.FORMULARIOS, g = F && F.grupoDe ? F.grupoDe(im.subcategoria) : null;
    const obra = im.finalidade !== 'comprar' && ['na_planta', 'em_construcao'].includes(im.situacao);
    if (!(im.emp || g === 'loteamento' || g === 'incorporacao' || obra)) return '';
    const T = EMP_T[idioma] || EMP_T.pt, e = im.emp || {}, lote = (e.tipo || (g === 'loteamento' ? 'lotes' : 'unidades')) === 'lotes';
    let total = Math.round(e.lotesTotal || e.unidades || 0), real = !!total, disp, vend, res;
    let sd = Number(im.id) || 0; String(im.id).split('').forEach(c => { sd = (sd * 31 + c.charCodeAt(0)) % 9973; });
    if (!total) total = 36 + (sd % 4) * 12;
    if (e.lotesDisponiveis != null && e.lotesTotal) { disp = Math.min(total, Math.round(e.lotesDisponiveis)); res = 0; vend = total - disp; }
    else if (e.vendasPct != null) { vend = Math.round(total * Math.min(100, e.vendasPct) / 100); res = Math.min(total - vend, Math.round(total * 0.06)); disp = total - vend - res; }
    else { vend = Math.round(total * (0.25 + (sd % 40) / 100)); res = Math.round(total * 0.08); disp = total - vend - res; real = false; }
    const pct = Math.round(vend * 100 / total), nome = lote ? T.lotes : T.unidades;
    // mapa: cada quadradinho = 1 unidade; vendidos primeiro, depois reservados, depois disponíveis
    let rank = 0; const cel = Array.from({ length: Math.min(total, 80) }, (_, i) => {
      const f = total > 80 ? (i + 0.5) / 80 : (i + 0.5) / total, ate = vend / total, ate2 = (vend + res) / total;
      return f <= ate ? 'v' : f <= ate2 ? 'r' : 'd';
    });
    const dado = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
    const area = e.areaGleba ? num(e.areaGleba, 0) + ' m²' : '', lmed = e.loteMedio ? num(e.loteMedio, 0) + ' m²' : '';
    return `<section class="mp-emp" aria-label="${T[lote ? 'tl' : 'te']}">
      <h3 class="mp-sub">${T[lote ? 'tl' : 'te']}</h3>
      <div class="emp-barra" role="img" aria-label="${T.vend}: ${pct}%"><i class="v" style="width:${pct}%"></i><i class="r" style="width:${Math.round(res * 100 / total)}%"></i></div>
      <p class="emp-pct"><b>${pct}%</b> ${T.vend.toLowerCase()}</p>
      <dl class="emp-n"><div><dt>${T.total}</dt><dd>${total}</dd></div><div><dt>${T.vend}</dt><dd>${vend}</dd></div>${res ? `<div><dt>${T.res}</dt><dd>${res}</dd></div>` : ''}<div><dt>${T.disp}</dt><dd>${disp}</dd></div></dl>
      <p class="emp-mapa-t">${lote ? T.mapaL : T.mapaU} <small>(${total} ${nome})</small></p>
      <div class="emp-mapa" aria-hidden="true">${cel.map(c => `<i class="${c}"></i>`).join('')}</div>
      <p class="emp-leg"><span><i class="v"></i>${T.vend}</span>${res ? `<span><i class="r"></i>${T.res}</span>` : ''}<span><i class="d"></i>${T.disp}</span></p>
      <dl class="emp-d">${dado(T.aprov, e.aprovacao)}${dado(T.entrega, e.entrega)}${dado(T.gleba, area)}${dado(T.lote, lmed)}${e.infra && e.infra.length ? dado(T.infra, e.infra.join(', ')) : ''}</dl>
      ${real ? '' : `<small class="emp-nota">${T.ilustr}</small>`}
    </section>`;
  }

  const txCam = im => (TX && im.subcategoria ? TX.caminho(im.subcategoria) : null);
  function txSub(im) { const c = txCam(im); return c ? txNome(c.subcategoria) : t(im.tipo); }
  function txSituacao(im) { const s = TX && TX.status(im.situacao); return s ? txNome(s) : ''; }
  const localDe = im => [im.cidade, im.uf, im.pais].filter(Boolean).join(', ');
  // linhas da ficha: Frente, Categoria, Subcategoria, Situação e Selo
  function txFicha(im, tag) {
    const c = txCam(im); if (!c) return '';
    const L = (k, v) => tag === 'dl' ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : `<div><small>${k}</small><b>${v}</b></div>`;
    const mob = TX.mobiliario(im.mobiliario);
    return L(t('txFrente'), esc(txNome(TX.frente(im.frente)) || '—')) + L(t('txCategoria'), esc(txNome(c.categoria))) + L(t('txSub'), esc(txNome(c.subcategoria)))
      + (mob ? L(t('txMob'), esc(txNome(mob))) : '') + L(t('txSituacao'), esc(txSituacao(im)));   // os selos Auditado / Selo Ouro não aparecem na tela: sempre "Validado"
  }

  // ---------- Carrossel ----------
  function anelMatch(pct) {
    const r = 19, c = 2 * Math.PI * r, cor = pct >= 85 ? '#2fbf71' : pct >= 70 ? '#d9ae62' : '#7cc8ff';
    return `<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="${r}" stroke="rgba(255,255,255,.14)" stroke-width="3" fill="rgba(3,5,9,.65)"/>
      <circle cx="23" cy="23" r="${r}" stroke="${cor}" stroke-width="3" fill="none" stroke-dasharray="${c * pct / 100} ${c}" stroke-linecap="round"/></svg>`;
  }

  function renderizarCarrossel(lista) {
    const trilho = $('trilho'), info = $('resultadoInfo');
    if (!lista.length) {
      trilho.innerHTML = `<p class="vazio">${t('nenhum')} <button type="button" id="btnLimpar">${t('limpar')}</button></p>`;
      $('btnLimpar').addEventListener('click', limparFiltros);
      info.textContent = '';
      if ($('vitrineSb')) $('vitrineSb').hidden = true;
      return;
    }
    info.textContent = `${lista.length} ${t('ativosN')}`;
    if ($('vitrineSb')) $('vitrineSb').hidden = !lista.some(simulado);
    trilho.innerHTML = lista.map(im => {
      const usd = im.precoBRL / cotacoes.USDBRL.valor;
      const corMatch = MT.nivel(im.match);
      return `
        <button type="button" class="card" data-id="${im.id}">
          <span class="card-topo">
            <span class="card-selo"><i></i>${t('validado')}</span>
            <span class="card-match ${corMatch}">MATCH <b>${im.match}%</b></span>
          </span>
          <div class="card-img">
            ${arte(im, im.id)}
            ${im.rentabilidade ? `<span class="card-yield">Yield ${num(im.rentabilidade, 1)}% ${t('aa')}</span>` : ''}
          </div>
          <div class="card-corpo">
            <h3>${esc(tituloDe(im))}</h3>
            <span class="card-local"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${esc(im.cidade)}${im.uf && im.pais === 'Brasil' ? ' · ' + esc(im.uf) : ''} · ${esc(im.pais)}</span>
            <span class="card-docs">${ESCUDO()}${t('sl_docs')}</span>${htmlBrk(im)}
            <span class="card-rodape">
              <span class="card-tipo" title="${esc(txSub(im))}">${esc(txSub(im).replace(/\s*\([^)]*\)\s*$/, ''))}</span>
              <span class="card-valor"><b>${compacto(usd, 'USD')}</b><small>${compacto(im.precoBRL, 'BRL')}</small></span>
            </span>
          </div>
        </button>`;
    }).join('');
    trilho.querySelectorAll('.card').forEach(card => card.addEventListener('click', () => abrirExplorador(Number(card.dataset.id))));
    renderizarValidados(lista);
  }

  // ---------- Faixa "Validados" do topo (só na web) ----------
  function renderizarValidados(lista) {
    const ord = [...lista].sort((a, b) => b.match - a.match).slice(0, 3);   // faixa Validados: no máximo 3 por país (os de maior Match), mesmo com mais cadastros
    const mostrar = m => { const el = $('vwMatch'); if (el) el.textContent = m + '%'; };
    [['vwTrilho', 'vw'], ['vwTrilhoM', 'vwm']].forEach(([id, pre]) => {
      const tr = $(id); if (!tr) return;
      tr.innerHTML = ord.map(im => `<button type="button" class="vw-item" data-id="${im.id}" data-match="${im.match}" title="${esc(tituloDe(im))} · ${esc(im.cidade)}">
        ${arte(im, pre + im.id)}${pre === 'vw' ? `<span class="vw-ms" aria-hidden="true"><b>${Number(im.match) || 0}</b>Match</span>` : ''}
      </button>`).join('');
      const ln = tr.closest('.vw-linha'); if (ln) ln.classList.toggle('poucos', ord.length < 3);
      tr.querySelectorAll('.vw-item').forEach(b => {
        b.addEventListener('click', () => abrirExplorador(Number(b.dataset.id)));
        if (id === 'vwTrilho') { b.addEventListener('mouseenter', () => mostrar(b.dataset.match)); b.addEventListener('focus', () => mostrar(b.dataset.match)); }
      });
    });
    if (ord[0]) mostrar(ord[0].match);
  }
  document.querySelectorAll('[data-vw]').forEach(b => b.addEventListener('click', () => {
    const tr = b.closest('.vw-linha').querySelector('.vw-trilho'), rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    tr.scrollBy({ left: Number(b.dataset.vw) * tr.clientWidth * 0.8 * rtl, behavior: 'smooth' });
  }));

  function rolarCarrossel(direcao) {
    const trilho = $('trilho');
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    trilho.scrollBy({ left: direcao * trilho.clientWidth * 0.8 * rtl, behavior: 'smooth' });
  }

  // ---------- Selos de verificação (só o que o comitê conferiu) ----------
  function ESCUDO() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>'; }
  // EUA: nome da Brokerage + licença estadual obrigatórios no card e na página; aviso Equal Housing Opportunity
  const EHO = { pt: 'Equal Housing Opportunity · Anúncio em conformidade com o Fair Housing Act', en: 'Equal Housing Opportunity · Listing complies with the Fair Housing Act', es: 'Equal Housing Opportunity · Anuncio conforme al Fair Housing Act', ar: 'Equal Housing Opportunity · الإعلان متوافق مع قانون Fair Housing Act' };
  const brkTxt = im => (im.brokerage ? `Brokerage: ${esc(im.brokerage.nome)}${im.brokerage.licenca ? ' · License ' + esc((im.brokerage.estado ? im.brokerage.estado + ' ' : '') + im.brokerage.licenca) : ''}` : '');
  const htmlBrk = im => (im.us ? `${im.brokerage ? `<span class="card-brk">${brkTxt(im)}</span>` : ''}` : '');
  const htmlEho = im => (im.us ? `<p class="eho-aviso"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M8 14h8M8 17h8"/></svg>${esc(EHO[idioma] || EHO.pt)}</p>` : '');
  function selosDe(im) { return Array.isArray(im.selos) && im.selos.length ? im.selos : ['docs', 'matricula']; }
  function htmlSelos(im) {
    const s = selosDe(im);
    return `<div class="selos-verif" aria-label="${t('slT')}"><p class="sv-t">${ESCUDO()}<b>${t('sl_docs')}</b><span>· ${t('sl_docsC')}</span></p>
      <ul>${s.filter(x => x !== 'docs').map(x => `<li>✓ ${x === 'creci' && im.creci ? 'CRECI ' + esc(im.creci) + ' · ' + t('sl_creci').replace('CRECI ', '') : t('sl_' + x)}</li>`).join('')}</ul>
      <small>${t('slNota')}</small>${im.us && im.brokerage ? `<p class="sv-brk">${brkTxt(im)}</p>` : ''}${htmlEho(im)}</div>`;
  }

  // ---------- Detalhes (modal) ----------
  let focoAntes = null;
  const CADEADO = '<svg class="cadeado" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function abrirDetalhes(id) {
    const im = IMOVEIS.find(i => i.id === id);
    if (!im) return;
    const usd = im.precoBRL / cotacoes.USDBRL.valor;
    const eur = im.precoBRL / cotacoes.EURBRL.valor;
    $('modalConteudo').innerHTML = `
      <div class="modal-img">${arte(im, 'm' + im.id)}</div>
      <div class="modal-corpo">
        ${simulado(im) ? `<p class="selo-sb"><i></i>${t('sandbox')}</p>` : ''}
        <h2 id="modalTitulo">${esc(tituloDe(im))}</h2>
        <p class="modal-local">${esc(localDe(im))} · ${esc(txSub(im))}</p>
        ${htmlSelos(im)}
        <div class="modal-grade">
          ${im.us ? `<div class="destaque"><small>USD · ${t('origem')}</small><b>${moeda(usd, 'USD')}</b></div>${im.us.sqft ? `<div><small>sq ft · m²</small><b>${num(im.us.sqft, 0)} sq ft <em>≈ ${num(im.us.m2, 0)} m²</em></b></div>` : ''}` : ''}
          ${['GBP', 'JPY', 'SAR', 'INR'].includes(im.moeda) && im.valor ? `<div class="destaque"><small>${im.moeda} · ${t('origem')}</small><b>${moeda(im.valor, im.moeda)}</b></div>` : ''}
          <div><small>BRL${im.us ? '' : ' · ' + t('origem')}</small><b>${moeda(im.precoBRL, 'BRL')}</b></div>
          <div><small>USD</small><b>${moeda(usd, 'USD')}</b></div>
          <div><small>EUR</small><b>${moeda(eur, 'EUR')}</b></div>
          <div class="destaque"><small>${t('rentab')}</small><b>${im.rentabilidade ? num(im.rentabilidade, 1) + '% ' + t('aa') : '—'}</b></div>
          <div><small>Match Score</small><b>${im.match}%</b></div>
          ${txFicha(im) || `<div><small>${t('selo')}</small><b>${t('validado')}</b></div>`}
        </div>
        ${htmlComoMatch(im)}
        <div class="modal-botoes">
          <button type="button" class="primario" data-acao="comprar">${t('comprar')}</button>
          <button type="button" class="verde" data-acao="investir">${t('investir')}</button>
          <button type="button" data-simfin>${t('simular')}</button>
          <button type="button" data-acao="salvar">♡ ${t('salvar')}</button>
          <button type="button" class="dr-btn" data-dataroom>${CADEADO}Data Room</button>
          <button type="button" class="rota-btn" data-rota aria-expanded="false">📍 ${t('rotaT')}</button>
        </div>
        <div class="mp-rota" data-rota-menu hidden><p>${t('rotaEsc')}</p>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${im.lat},${im.lng}" target="_blank" rel="noopener noreferrer">Google Maps</a>
          <a href="https://waze.com/ul?ll=${im.lat},${im.lng}&navigate=yes" target="_blank" rel="noopener noreferrer">Waze</a>
          <a href="https://maps.apple.com/?daddr=${im.lat},${im.lng}" target="_blank" rel="noopener noreferrer">Apple Maps</a>
          <small>${t('rotaNota')}</small></div>
      </div>`;
    $('modalConteudo').querySelectorAll('[data-acao]').forEach(b => b.addEventListener('click', () => avisoDemo(b.textContent.replace('♡', '').trim())));
    ligarRota($('modalConteudo'), im);
    $('modalConteudo').querySelectorAll('[data-simfin]').forEach(b => b.addEventListener('click', () => abrirSimulador(im)));
    $('modalConteudo').querySelectorAll('[data-dataroom]').forEach(b => b.addEventListener('click', () => { fecharDetalhes(); window.DataRoom && DataRoom.abrir(im); }));
    focoAntes = document.activeElement;
    $('modal').hidden = false;
    $('modalFechar').focus();
    if (window.GloboWG && GloboWG.focar) GloboWG.focar(im.lat, im.lng);
  }
  function fecharDetalhes() {
    $('modal').hidden = true;
    if (focoAntes && focoAntes.focus) focoAntes.focus();
  }


  // ---------- Explorador: Globo → Mapa → Painel lateral ----------
  let mapa = null, camadaSat = null, camadaRotulos = null, camadaRuas = null, camadaRuasBase = null, marcadores = {}, imAberto = null, focoExplorador = null, tilesOk = false;
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const telaEstreita = () => window.matchMedia('(max-width: 760px)').matches;

  // sigilo pré-NDA (diretoria 29/12): o mapa mostra uma ÁREA aproximada, nunca o ponto exato. O centro exibido é deslocado de forma fixa por imóvel.
  const RAIO_APROX = 1500;   // metros
  const posCache = {};
  function posAprox(im) {
    if (posCache[im.id]) return posCache[im.id];
    let h = 2166136261; String(im.id).split('').forEach(c => { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); });
    const ang = ((h >>> 0) % 3600) / 3600 * 2 * Math.PI, dist = RAIO_APROX * (0.25 + (((h >>> 8) >>> 0) % 100) / 100 * 0.35);
    const dLat = dist * Math.cos(ang) / 111320, dLng = dist * Math.sin(ang) / (111320 * Math.max(0.2, Math.cos(im.lat * Math.PI / 180)));
    return (posCache[im.id] = [im.lat + dLat, im.lng + dLng]);
  }
  let circuloAprox = null, modoMapa = 'detalhe', veioDaLista = false;
  const iconeRotulo = (im, ativo) => L.divIcon({ className: 'mp-pino mp-pino-rot' + (ativo ? ' ativo' : ''), html: `<span class="mp-rot"><b>${im.match}%</b> ${compacto(im.precoBRL / cotacoes.USDBRL.valor, 'USD')}</span>`, iconSize: [112, 26], iconAnchor: [56, 13] });
  const iconePino = ativo => L.divIcon({ className: 'mp-pino' + (ativo ? ' ativo' : ''), html: '<span class="mp-ponto"></span><span class="mp-onda"></span>', iconSize: [26, 26], iconAnchor: [13, 13] });
  function garantirMapa() {
    if (mapa || !window.L) return !!mapa;
    mapa = L.map('mapa', { zoomControl: false, worldCopyJump: true, minZoom: 2, maxZoom: 19, attributionControl: true });
    mapa.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    L.control.zoom({ position: 'bottomleft' }).addTo(mapa);
    camadaSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, maxNativeZoom: 18, attribution: 'Imagens &copy; Esri, Maxar, Earthstar Geographics',
      updateWhenZooming: false, updateInterval: 250, keepBuffer: 4
    });
    camadaRotulos = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 18, opacity: 0.9, updateWhenZooming: false, keepBuffer: 4 });
    // Ruas: camada escura da Esri (sem chave; a Carto passou a exigir chave e cobria o mapa com marca d'água)
    camadaRuasBase = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, maxNativeZoom: 16, attribution: 'Mapa &copy; Esri, HERE, Garmin, OpenStreetMap contributors',
      updateWhenZooming: false, keepBuffer: 4
    });
    camadaRuas = L.layerGroup([camadaRuasBase, L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 16 })]);
    let erros = 0;
    [camadaSat, camadaRuasBase].forEach(c => {
      c.on('tileload', () => { tilesOk = true; $('mapaFalha').hidden = true; });
      c.on('tileerror', () => { if (!tilesOk && ++erros > 6) $('mapaFalha').hidden = false; });
    });
    camadaSat.addTo(mapa); camadaRotulos.addTo(mapa);
    IMOVEIS.forEach(im => {
      const m = L.marker(posAprox(im), {
        icon: iconePino(false),
        keyboard: true, title: `${tituloDe(im)} · ${im.cidade}`
      }).addTo(mapa);
      m.on('click', () => selecionarNoMapa(im.id, true));
      marcadores[im.id] = m;
    });
    return true;
  }

  function trocarCamada(nome) {
    if (!mapa) return;
    document.querySelectorAll('[data-camada]').forEach(b => { const a = b.dataset.camada === nome; b.classList.toggle('ativo', a); b.setAttribute('aria-pressed', a); });
    if (nome === 'ruas') { mapa.removeLayer(camadaSat); mapa.removeLayer(camadaRotulos); camadaRuas.addTo(mapa); }
    else { mapa.removeLayer(camadaRuas); camadaSat.addTo(mapa); camadaRotulos.addTo(mapa); }
  }

  // centro deslocado para o imóvel não ficar escondido atrás do painel
  function centroLivre(im, zoom) {
    const p = mapa.project(posAprox(im), zoom), painel = $('mapaPainel').getBoundingClientRect();
    if (dividido()) return mapa.unproject(p, zoom);
    if (telaEstreita()) p.y += Math.min(painel.height, window.innerHeight * 0.55) / 2;
    else p.x += (document.documentElement.dir === 'rtl' ? -1 : 1) * (painel.width + 24) / 2;
    return mapa.unproject(p, zoom);
  }

  // ---------- Galeria de fotos do painel do imóvel (anúncios com fotos reais) ----------
  // A vitrine entrega só a capa; ao abrir o imóvel buscamos todas as fotos (GET /api/imoveis/:id).

  // ---------- Simulador de financiamento direto no painel do imóvel (sem entrar no Deal Room) ----------
  let simOv = null;
  function abrirSimulador(im) {
    if (!FINC()) return;
    if (window.Interesse) Interesse.registrar('simulacao');
    const L = FINC().LIMITES, br = FINC().disponivel(im.pais), brl = v => moeda(v, 'BRL');
    const valor = Number(im.precoBRL) || 0, F = { banco: null, entrada: L.entradaMinPct, prazo: 30, sistema: 'sac', taxa: null };
    if (!simOv) { simOv = document.createElement('div'); simOv.className = 'sim-ov'; simOv.hidden = true; document.body.appendChild(simOv);
      simOv.addEventListener('click', e => { if (e.target.closest('[data-simx]')) fecharSimulador(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && simOv && !simOv.hidden) { e.stopPropagation(); fecharSimulador(); } }, true); }
    const taxa = () => F.taxa != null ? F.taxa : ((F.banco && FINC().banco(F.banco)) || { taxaRefAA: 12 }).taxaRefAA;
    const corpo = br && valor > 0 ? `<div class="j-fin" id="simFin">
        <p class="j-fin-tag">${t('finTag')}</p>
        <fieldset class="j-cond j-bancos"><legend>${t('finBanco')}</legend>${FINC().BANCOS.map(b => `<button type="button" data-banco="${b.id}" aria-pressed="false">${esc(nomeBanco(b.id))}</button>`).join('')}</fieldset>
        <div class="j-fin-campos">
          <label><span>${t('finEntrada')}</span><input id="simEnt" type="number" inputmode="numeric" min="${L.entradaMinPct}" max="${L.entradaMaxPct}" step="5" value="${F.entrada}"></label>
          <label><span>${t('finTaxa')}</span><input id="simTaxa" type="number" inputmode="decimal" min="${L.taxaMinAA}" max="${L.taxaMaxAA}" step="0.1" value="${taxa()}"></label>
        </div>
        <fieldset class="j-cond j-prazos"><legend>${t('finPrazo')} (${t('finAnos')})</legend>${L.prazosAnos.map(a => `<button type="button" data-prazo="${a}" class="${a === F.prazo ? 'ativo' : ''}" aria-pressed="${a === F.prazo}" aria-label="${a} ${t('finAnos')}">${a}</button>`).join('')}</fieldset>
        <fieldset class="j-cond j-sis"><legend>${t('finSistema')}</legend>
          <button type="button" data-sis="sac" class="ativo">SAC <small>${t('finSacD')}</small></button>
          <button type="button" data-sis="price">Price <small>${t('finPriceD')}</small></button></fieldset>
        <div class="j-fin-res" id="simRes" aria-live="polite"></div>
        <p class="j-fin-aviso">${t('finAviso')}</p></div>` : `<p class="j-fin-nota">${t('finSoBrasil')}</p>`;
    simOv.innerHTML = `<div class="sim-folha" role="dialog" aria-modal="true" aria-labelledby="simTit">
      <div class="sim-cab"><div><b id="simTit">${t('simular')}</b><small>${esc(tituloDe(im))} · ${t('simValor')}: ${brl(valor)}</small></div><button type="button" class="sim-x" data-simx aria-label="${t('fechar') || 'Fechar'}">✕</button></div>
      <div class="sim-corpo">${corpo}</div>
      ${br && valor > 0 ? `<div class="sim-rod"><button type="button" class="primario" data-simcta>${t('simCta')}</button></div>` : ''}</div>`;
    simOv.dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    simOv.hidden = false; document.body.classList.add('sim-aberto');
    const c = simOv, res = c.querySelector('#simRes');
    const atualizar = () => {
      if (!res) return; const r = FINC().simular({ valorImovel: valor, entradaPct: F.entrada, prazoAnos: F.prazo, taxaAA: taxa(), sistema: F.sistema }); if (!r) { res.innerHTML = ''; return; }
      const linhas = [['finImovel', brl(r.valorImovel)], ['finEntradaV', `${brl(r.entrada)} (${r.entradaPct}%)`], ['finFinanciado', brl(r.financiado)],
        ...(r.sistema === 'sac' ? [['finPrimeira', brl(r.primeira), 1], ['finUltima', brl(r.ultima)]] : [['finParcela', brl(r.primeira), 1]]),
        ['finTotal', brl(r.total)], ['finJuros', brl(r.juros)], ['finRenda', brl(r.rendaMinima)]];
      res.innerHTML = `<dl>${linhas.map(([k, v, d]) => `<div class="${d ? 'dest' : ''}"><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl><small>${r.meses}× · ${num(r.taxaAM, 2)}% a.m.</small>`;
    };
    const marcar = (sel, fn) => c.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => { fn(b); c.querySelectorAll(sel).forEach(x => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-pressed', String(x === b)); }); atualizar(); }));
    if (res) {
      marcar('[data-banco]', b => { F.banco = b.dataset.banco; F.taxa = null; c.querySelector('#simTaxa').value = taxa(); });
      marcar('[data-prazo]', b => { F.prazo = Number(b.dataset.prazo); });
      marcar('[data-sis]', b => { F.sistema = b.dataset.sis; });
      const ent = c.querySelector('#simEnt'), tx = c.querySelector('#simTaxa');
      ent.addEventListener('input', () => { const n = Number(ent.value); if (n >= L.entradaMinPct && n <= L.entradaMaxPct) { F.entrada = n; atualizar(); } });
      ent.addEventListener('change', () => { ent.value = F.entrada; });
      tx.addEventListener('input', () => { const n = Number(tx.value); if (n >= L.taxaMinAA && n <= L.taxaMaxAA) { F.taxa = n; atualizar(); } });
      tx.addEventListener('change', () => { tx.value = taxa(); });
      const cta = c.querySelector('[data-simcta]'); if (cta) cta.addEventListener('click', () => { fecharSimulador(); abrirJornada(im, 'comprar'); });
      atualizar();
    }
    const x = c.querySelector('[data-simx]'); if (x) x.focus({ preventScroll: true });
  }
  function fecharSimulador() { if (simOv) { simOv.hidden = true; document.body.classList.remove('sim-aberto'); } }
  function ligarRota(raiz, im) {
    const b = raiz.querySelector('[data-rota]'), m = raiz.querySelector('[data-rota-menu]');
    if (b && m) b.addEventListener('click', () => { m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); if (!m.hidden) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    // sigilo pré-NDA (diretoria 29/12): "Como chegar" e Street View usam a coordenada exata, então só aparecem depois que o NDA do imóvel foi aceito
    if (!im || !m) return;
    const sv = raiz.querySelector('.sv-btn'), bloq = [b, sv, m].filter(Boolean);
    bloq.forEach(e => e.classList.add('rota-bloq'));
    const nota = document.createElement('p'); nota.className = 'mp-nda-nota'; nota.textContent = '🔒 ' + t('rotaNda');
    m.insertAdjacentElement('beforebegin', nota);
    if (window.WinAPI && WinAPI.online) WinAPI.req('GET', '/api/dataroom/' + im.id).then(r => {
      if (r && r.acesso && r.acesso.nda) { bloq.forEach(e => e.classList.remove('rota-bloq')); nota.remove(); }
    }).catch(() => { /* sem login ou sem NDA: continua bloqueado */ });
  }
  async function carregarGaleria(im) {
    let fotos = Array.isArray(im.fotos) ? im.fotos : [];
    if (im.anuncianteId && window.WinAPI && WinAPI.online) {
      try { const r = await WinAPI.req('GET', '/api/imoveis/' + im.id); if (r && r.imovel && r.imovel.fotos) fotos = r.imovel.fotos; } catch (_) { /* fica com a capa */ }
    }
    fotos = fotos.map(f => typeof f === 'string' ? f : f && f.url).filter(Boolean);
    const box = document.querySelector('#mapaPainelConteudo .mp-img');
    if (fotos.length < 2 || !box || box.querySelector('.gal')) return;
    if (!box.isConnected || (document.querySelector('#mpTitulo') || {}).textContent !== tituloDe(im)) return;   // o painel já trocou de imóvel
    let i = 0;
    const g = document.createElement('div'); g.className = 'gal';
    g.innerHTML = `<img class="gal-img" alt=""><button type="button" class="gal-seta ant" aria-label="←">‹</button><button type="button" class="gal-seta prox" aria-label="→">›</button><span class="gal-n"></span>
      <div class="gal-mini">${fotos.map((f, k) => `<button type="button" data-k="${k}" aria-label="${k + 1}"><img src="${esc(f)}" alt="" loading="lazy"></button>`).join('')}</div>`;
    const img = g.querySelector('.gal-img'), n = g.querySelector('.gal-n');
    const ir = k => { i = (k + fotos.length) % fotos.length; img.src = fotos[i]; n.textContent = `${i + 1} / ${fotos.length}`;
      g.querySelectorAll('.gal-mini button').forEach((b, j) => b.classList.toggle('ativo', j === i)); };
    g.querySelector('.ant').onclick = () => ir(i - 1); g.querySelector('.prox').onclick = () => ir(i + 1);
    g.querySelectorAll('.gal-mini button').forEach(b => b.onclick = () => ir(+b.dataset.k));
    let x0 = null; g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    g.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) ir(i + (dx < 0 ? 1 : -1)); });
    g.setAttribute('tabindex', '0'); g.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ir(i - 1); if (e.key === 'ArrowRight') ir(i + 1); });
    box.querySelector('.arte') && (box.querySelector('.arte').style.display = 'none');
    box.insertBefore(g, box.firstChild); ir(0);
  }

  function renderizarPainelMapa(im) {
    const usd = im.precoBRL / cotacoes.USDBRL.valor, eur = im.precoBRL / cotacoes.EURBRL.valor;
    const corMatch = MT.nivel(im.match);
    const vizinhos = IMOVEIS.filter(o => o.regiao === im.regiao && o.id !== im.id);
    const fin = im.finalidade === 'ambos' ? `${t('comprar')} · ${t('investir')}` : t(im.finalidade);
    $('mapaPainelConteudo').innerHTML = `
      ${veioDaLista ? `<button type="button" class="mp-lista-volta" data-voltar-lista>← ${t('voltarLista')}</button>` : ''}
      <div class="mp-img">
        ${arte(im, 'mp' + im.id)}
        <span class="card-topo"><span class="card-selo"><i></i>${t('validado')}</span><span class="card-match ${corMatch}">MATCH <b>${im.match}%</b></span></span>
        ${im.rentabilidade ? `<span class="card-yield">Yield ${num(im.rentabilidade, 1)}% ${t('aa')}</span>` : ''}
      </div>
      <div class="mp-corpo">
        ${simulado(im) ? `<p class="selo-sb"><i></i>${t('sandbox')}</p><p class="sb-nota">${t('sbIlustr')}</p>` : ''}
        <p class="mp-tipo">${esc(txSub(im))}</p>
        <h2 id="mpTitulo">${esc(tituloDe(im))}</h2>
        <p class="mp-local">${PIN}${esc(im.cidade)}, ${esc(im.pais)}</p>
        ${htmlSelos(im)}
        <p class="mp-coord">~ ${Math.abs(im.lat).toFixed(2)}° ${im.lat < 0 ? 'S' : 'N'} · ${Math.abs(im.lng).toFixed(2)}° ${im.lng < 0 ? 'W' : 'E'} · ${t('areaAprox')}</p>
        <div class="mp-preco">
          <b>US$ ${num(usd, 0)}</b>
          <span>${moeda(im.precoBRL, 'BRL')} · ${moeda(eur, 'EUR')}</span>
        </div>
        <dl class="mp-grade">
          <div class="destaque"><dt>${t('rentab')}</dt><dd>${im.rentabilidade ? num(im.rentabilidade, 1) + '% ' + t('aa') : '—'}</dd></div>
          <div><dt>Match Score</dt><dd>${im.match}%</dd></div>
          <div><dt>${t('finalidadeR')}</dt><dd>${fin}</dd></div>
          <div><dt>${t('moedaR')}</dt><dd>${im.moedaForte ? t('moedaForteS') : 'BRL'}</dd></div>
          ${txFicha(im, 'dl')}
        </dl>
        ${htmlComoMatch(im)}
        ${blocoEmpreendimento(im)}
        <div class="mp-botoes">
          <button type="button" class="primario" data-jornada="comprar">${t('comprar')}</button>
          <button type="button" class="verde" data-jornada="investir">${t('investir')}</button>
          <button type="button" data-simfin>${t('simular')}</button>
          <button type="button" data-salvar class="${favoritos.has(im.id) ? 'salvo' : ''}">${favoritos.has(im.id) ? '♥ ' + t('salvo') : '♡ ' + t('salvar')}</button>
          <button type="button" class="dr-btn" data-dataroom>${CADEADO}Data Room</button>
          <button type="button" class="rota-btn" data-rota aria-expanded="false">📍 ${t('rotaT')}</button>
          <a class="rota-btn sv-btn" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${Number(im.lat).toFixed(6)},${Number(im.lng).toFixed(6)}" target="_blank" rel="noopener noreferrer">${t('verRua')} ↗</a>
        </div>
        <div class="mp-rota" data-rota-menu hidden><p>${t('rotaEsc')}</p>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${im.lat},${im.lng}" target="_blank" rel="noopener noreferrer">Google Maps</a>
          <a href="https://waze.com/ul?ll=${im.lat},${im.lng}&navigate=yes" target="_blank" rel="noopener noreferrer">Waze</a>
          <a href="https://maps.apple.com/?daddr=${im.lat},${im.lng}" target="_blank" rel="noopener noreferrer">Apple Maps</a>
          <small>${t('rotaNota')}</small></div>
        ${vizinhos.length ? `<h3 class="mp-sub">${t('naRegiao')}</h3>
        <ul class="mp-vizinhos">${vizinhos.map(o => `
          <li><button type="button" data-vizinho="${o.id}">
            <span class="mp-viz-arte">${arte(o, 'mv' + o.id)}</span>
            <span class="mp-viz-txt"><span class="mp-viz-topo"><span class="mp-viz-sel"><i></i>${t('validado')}</span><span class="mp-viz-m ${MT.nivel(o.match)}">${t('matchScore')} <b>${o.match}%</b></span></span>
              <b>${esc(tituloDe(o))}</b>${rotuloTipo(o) ? `<em class="mp-viz-tipo">${esc(rotuloTipo(o))}</em>` : ''}<small>${esc(o.cidade)}${o.rentabilidade ? ' · Yield ' + num(o.rentabilidade, 1) + '%' : ''}</small></span>
            <span class="mp-viz-valor">${compacto(o.precoBRL / cotacoes.USDBRL.valor, 'USD')}</span>
          </button></li>`).join('')}</ul>` : ''}
      </div>`;
    $('mapaPainelConteudo').querySelectorAll('[data-acao]').forEach(b => b.addEventListener('click', () => avisoDemo(b.textContent.replace('♡', '').trim())));
    const bSalvar = $('mapaPainelConteudo').querySelector('[data-salvar]');
    if (bSalvar) bSalvar.addEventListener('click', () => alternarFavorito(im));
    ligarRota($('mapaPainelConteudo'), im);
    // dono do anúncio logado: bloco "Solicitar alteração ou remoção" (investidores e visitantes não veem)
    if (window.Anunciar && Anunciar.meuAnuncio) Anunciar.meuAnuncio(im.id).then(d => {
      const raiz = $('mapaPainelConteudo'), ref = raiz && raiz.querySelector('[data-rota-menu]');
      if (!d || !ref || raiz.querySelector('.mp-dono')) return;
      const el = document.createElement('div'); el.className = 'mp-dono';
      el.innerHTML = `<p>${esc(d.titulo)}</p>` + (d.aberta ? `<small>${esc(d.aviso)}</small>` : `<button type="button" data-dono-solic>${esc(d.btn)}</button>`);
      ref.insertAdjacentElement('afterend', el);
      const b = el.querySelector('[data-dono-solic]'); if (b) b.addEventListener('click', () => Anunciar.abrirSolicitacao(im.id));
    });
    $('mapaPainelConteudo').querySelectorAll('[data-simfin]').forEach(b => b.addEventListener('click', () => abrirSimulador(im)));
    carregarGaleria(im);
    $('mapaPainelConteudo').querySelectorAll('[data-dataroom]').forEach(b => b.addEventListener('click', () => window.DataRoom && DataRoom.abrir(im)));
    $('mapaPainelConteudo').querySelectorAll('[data-jornada]').forEach(b => b.addEventListener('click', () => abrirJornada(im, b.dataset.jornada)));
    $('mapaPainelConteudo').querySelectorAll('[data-vizinho]').forEach(b => b.addEventListener('click', () => selecionarNoMapa(Number(b.dataset.vizinho), true)));
    $('mapaPainel').scrollTop = 0;
  }

  async function alternarFavorito(im) {
    if (!(window.WinAPI && WinAPI.online)) return avisoDemo(t('salvar'));
    if (!WinAPI.usuario) return toast(t('entreParaSalvar'));
    const tinha = favoritos.has(im.id);
    try {
      await WinAPI.req(tinha ? 'DELETE' : 'PUT', '/api/favoritos/' + im.id);
      tinha ? favoritos.delete(im.id) : favoritos.add(im.id);
      if (imAberto && imAberto.id === im.id) renderizarPainelMapa(im);
    } catch (e) { toast(e.mensagem || t('erroRede')); }
  }

  // Zoom em etapas de 2 níveis com a animação NATIVA do Leaflet (CSS, GPU) e velocidade constante.
  // O flyTo trocava o zoom a cada quadro em valores fracionados e as imagens "tremiam" até chegar.
  let tokVoo = 0;
  function aproximar(im, alvo) {
    // sem animação de zoom: abre direto no local (o zoom animado tremia)
    tokVoo++;
    if (!mapa) return;
    const c = centroLivre(im, alvo), meu = tokVoo;
    // zoom curto (diretoria 05/12): abre 2 níveis antes, já com tiles em cache, e aproxima em ~0,4 s
    if (ZOOM_CURTO && alvo >= 8 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mapa.setView(c, alvo - 2, { animate: false });
      setTimeout(() => { if (meu === tokVoo && mapa) mapa.setView(c, alvo, { animate: true, duration: 0.4, easeLinearity: 0.5 }); }, 90);
    } else mapa.setView(c, alvo, { animate: false });
  }
  // nível em que o mapa para ao abrir um imóvel (diretoria 11/12): 14 = cidade e bairros ao redor (antes 16 = quadras). O zoom manual (+/−) continua livre.
  const ZOOM_CHEGADA = 14;
  const ZOOM_CURTO = true;   // false = abre direto, sem animação

  function selecionarNoMapa(id, voar) {
    const im = IMOVEIS.find(i => i.id === id);
    if (!im) return;
    imAberto = im;
    if (window.Interesse) { Interesse.sinal('tipologia', im.tipo); Interesse.sinal('regiao', im.regiao); }
    Object.entries(marcadores).forEach(([k, m]) => { const a = Number(k) === id; m.setIcon(iconePino(a)); m.setZIndexOffset(a ? 1000 : 0); });
    renderizarPainelMapa(im);
    desenharCirculo(im);
    if (mapa && voar) aproximar(im, ZOOM_CHEGADA);
  }

  function mostrarExplorador(im, veioDoGlobo) {
    const ex = $('explorador');
    modoMapa = 'detalhe'; veioDaLista = false; ex.classList.remove('mapa-expandido'); restaurarPinos();
    ex.hidden = false;
    document.body.classList.add('com-explorador');
    document.body.classList.remove('mergulhando');
    requestAnimationFrame(() => ex.classList.add('aberto'));
    const temMapa = garantirMapa();
    selecionarNoMapa(im.id, false);
    ajustarModo();
    if (temMapa) {
      mapa.invalidateSize();
      aproximar(im, ZOOM_CHEGADA);
      setTimeout(() => { mapa.invalidateSize(); aproximar(im, ZOOM_CHEGADA); }, 120);   // reajusta depois do painel assentar
    } else $('mapaFalha').hidden = false;
    $('mapaVoltar').focus({ preventScroll: true });
  }

  // aquece o cache do navegador com os tiles do destino (durante o mergulho do globo), para o zoom final não chegar em mosaico
  function preaquecerTiles(im) {
    try {
      [8, 10, 12, 14].forEach(z => {
        const n = 2 ** z, x0 = Math.floor((im.lng + 180) / 360 * n), r = im.lat * Math.PI / 180;
        const y0 = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const i = new Image(); i.decoding = 'async';
          i.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y0 + dy}/${((x0 + dx) % n + n) % n}`;
        }
      });
    } catch (e) { /* só otimização */ }
  }

  function abrirExplorador(id) {
    const im = IMOVEIS.find(i => i.id === id);
    if (!im || document.body.classList.contains('mergulhando')) return;
    focoExplorador = document.activeElement;
    preaquecerTiles(im);
    const palco = $('globo') ? $('globo').getBoundingClientRect() : null;
    const globoNaTela = palco && palco.bottom > 80 && palco.top < window.innerHeight - 80 && palco.width > 0;
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.GloboWG && GloboWG.mergulhar && globoNaTela && !calmo) {
      document.body.classList.add('mergulhando');
      let foi = false;
      const ir = () => { if (!foi) { foi = true; mostrarExplorador(im, true); } };
      GloboWG.mergulhar(im.lat, im.lng, ir);
      setTimeout(ir, 4500);   // segurança: abre o mapa mesmo se o globo não terminar
    } else {
      if (window.GloboWG && GloboWG.focar) GloboWG.focar(im.lat, im.lng);
      mostrarExplorador(im, false);
    }
  }

  // ---------- Split View (diretoria 29/12): busca 55% mapa / 45% painel de ativos; detalhe 65% dossiê / 35% mapa ----------
  const dividido = () => window.matchMedia('(min-width: 1024px)').matches;
  function desenharCirculo(im) {
    if (!mapa) return;
    if (circuloAprox) { mapa.removeLayer(circuloAprox); circuloAprox = null; }
    if (!im || modoMapa === 'lista') return;
    circuloAprox = L.circle(posAprox(im), { radius: RAIO_APROX, color: '#e2c474', weight: 2, dashArray: '6 6', fillColor: '#e2c474', fillOpacity: .12, interactive: false }).addTo(mapa);
    circuloAprox.bindTooltip(t('areaAprox'), { permanent: true, direction: 'center', className: 'mp-aprox' });
  }
  function repintarPainel() { if (modoMapa === 'lista') renderizarListaMapa(); else renderizarPainelMapa(imAberto); }
  function ajustarModo() {
    const ex = $('explorador');
    ex.classList.toggle('modo-lista', modoMapa === 'lista'); ex.classList.toggle('modo-detalhe', modoMapa !== 'lista');
    const exp = ex.classList.contains('mapa-expandido');
    const b = $('mapaExpandir'); if (b) { b.setAttribute('aria-pressed', exp); b.querySelector('span').textContent = t(exp ? 'recolherMapa' : 'expandirMapa'); }
    if (mapa) { setTimeout(() => mapa.invalidateSize(), 80); setTimeout(() => mapa.invalidateSize(), 400); }
  }
  function alternarExpandir() { $('explorador').classList.toggle('mapa-expandido'); ajustarModo(); }
  function renderizarListaMapa() {
    const lista = listaAtual;
    $('mapaPainelConteudo').innerHTML = `
      <div class="bl-cab"><h2 id="mpTitulo">${t('vitrineTitulo')}</h2><span>${lista.length} ${t('ativosN')}</span></div>
      <ul class="bl-lista">${lista.map(o => `
        <li class="bl-card" data-bl="${o.id}">
          <span class="bl-arte">${arte(o, 'bl' + o.id)}</span>
          <span class="bl-txt">
            <span class="bl-topo"><span class="mp-viz-sel"><i></i>${t('validado')}</span><span class="mp-viz-m ${MT.nivel(o.match)}">${t('matchScore')} <b>${o.match}%</b></span></span>
            <b>${esc(tituloDe(o))}</b>
            <small>${esc(o.cidade)}, ${esc(o.pais)}${o.rentabilidade ? ' · Yield ' + num(o.rentabilidade, 1) + '% ' + t('aa') : ''}</small>
            <span class="bl-preco">US$ ${num(o.precoBRL / cotacoes.USDBRL.valor, 0)}</span>
            <button type="button" class="bl-ver" data-ver-dossie="${o.id}">${t('verDossie')} →</button>
          </span>
        </li>`).join('')}</ul>`;
    const raiz = $('mapaPainelConteudo');
    raiz.querySelectorAll('[data-ver-dossie]').forEach(b => b.addEventListener('click', () => irParaDossie(Number(b.dataset.verDossie))));
    raiz.querySelectorAll('[data-bl]').forEach(li => li.addEventListener('mouseenter', () => pinosLista(Number(li.dataset.bl))));
    pinosLista(null);
  }
  function pinosLista(idAtivo) {
    if (!mapa) return;
    const ids = new Set(listaAtual.map(i => i.id));
    IMOVEIS.forEach(im => {
      const m = marcadores[im.id]; if (!m) return;
      if (ids.has(im.id)) { if (!mapa.hasLayer(m)) m.addTo(mapa); m.setIcon(iconeRotulo(im, im.id === idAtivo)); m.setZIndexOffset(im.id === idAtivo ? 1000 : 0); }
      else if (mapa.hasLayer(m)) mapa.removeLayer(m);
    });
  }
  function restaurarPinos() {
    if (!mapa) return;
    IMOVEIS.forEach(im => { const m = marcadores[im.id]; if (m) { if (!mapa.hasLayer(m)) m.addTo(mapa); m.setIcon(iconePino(false)); } });
  }
  function irParaDossie(id) {
    veioDaLista = true; modoMapa = 'detalhe'; restaurarPinos();
    $('explorador').classList.remove('mapa-expandido');
    selecionarNoMapa(id, true); ajustarModo();
    const p = $('mapaPainel'); if (p) p.scrollTop = 0;
  }
  function voltarParaLista() {
    veioDaLista = false; modoMapa = 'lista'; desenharCirculo(null);
    renderizarListaMapa(); ajustarModo();
    if (mapa && listaAtual.length) { const pts = listaAtual.map(posAprox); try { mapa.fitBounds(L.latLngBounds(pts).pad(0.25), { animate: false, maxZoom: 12 }); } catch (_) {} }
  }
  function abrirBuscaNoMapa() {
    if (!listaAtual.length) return;
    focoExplorador = document.activeElement;
    modoMapa = 'lista'; veioDaLista = false; imAberto = null;
    const ex = $('explorador'); ex.hidden = false; ex.classList.remove('mapa-expandido');
    document.body.classList.add('com-explorador');
    requestAnimationFrame(() => ex.classList.add('aberto'));
    const temMapa = garantirMapa();
    if (!temMapa) { $('mapaFalha').hidden = false; }
    desenharCirculo(null); renderizarListaMapa(); ajustarModo();
    if (temMapa) { mapa.invalidateSize(); const pts = listaAtual.map(posAprox); try { mapa.fitBounds(L.latLngBounds(pts).pad(0.25), { animate: false, maxZoom: 12 }); } catch (_) {} setTimeout(() => { mapa.invalidateSize(); }, 150); }
    $('mapaVoltar').focus({ preventScroll: true });
  }

  function fecharExplorador() {
    const ex = $('explorador');
    if (ex.hidden) return;
    ex.classList.remove('aberto', 'mapa-expandido');
    document.body.classList.remove('com-explorador');
    modoMapa = 'detalhe'; veioDaLista = false; desenharCirculo(null); restaurarPinos();
    if (window.GloboWG && GloboWG.emergir) GloboWG.emergir();
    setTimeout(() => { ex.hidden = true; }, 450);
    if (focoExplorador && focoExplorador.focus) focoExplorador.focus({ preventScroll: true });
  }


  // ---------- Jornada de negociação ----------
  const PASSOS_J = ['kyc', 'dd', 'deal', 'escrow', 'cart'];
  const OK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  let J = null, focoJornada = null;
  const usdDe = im => Math.round(im.precoBRL / cotacoes.USDBRL.valor);
  const usd = v => `US$ ${num(v, 0)}`;
  const agoraHora = () => new Date().toLocaleTimeString(LOCALE[idioma] || 'pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  function abrirJornada(im, m) {
    if (window.Interesse) Interesse.registrar('dossie');
    J = { im, modo: m, passo: 0, feito: [false, false, false, false, false], kyc: null, checks: {}, rodando: false,
          deal: { hist: [], acordo: null, cond: 'vista', esperando: false, fin: { banco: null, sistema: 'sac', entrada: 20, prazo: 30, taxa: null } }, escrow: false, cart: 0, prot: null, hash: null, timers: [],
          api: !!(window.WinAPI && WinAPI.online), jid: null, pedido: null, modoLogin: false, kycRes: null, ocupado: false };
    focoJornada = document.activeElement;
    $('jornada').hidden = false;
    requestAnimationFrame(() => $('jornada').classList.add('aberto'));
    renderizarJornada();
    $('jFechar').focus();
    if (J.api && WinAPI.usuario) criarJornadaServidor().catch(e => toast(e.mensagem || t('erroRede')));
  }

  // ---- ligação da jornada com a API (quando o servidor Node está rodando)
  const horaDe = iso => new Date(iso).toLocaleTimeString(LOCALE[idioma] || 'pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function aplicarServidor(j) {
    if (!J) return;
    J.jid = j.id; J.pedido = j.pedidoUSD;
    J.deal.hist = j.propostas.map(p => ({ quem: p.autor === 'vendedor' ? 'vend' : 'voce', valor: p.valorUSD, cond: p.condicao === 'financiado' ? 'fin' : 'vista', fin: p.financiamento ? { banco: p.financiamento.banco, sistema: p.financiamento.sistema } : null, hora: horaDe(p.em) }));
    if (j.acordo) { J.deal.acordo = j.acordo.valorUSD; J.feito[2] = true; }
  }
  async function criarJornadaServidor() {
    const j0 = J;
    const r = await WinAPI.req('POST', '/api/jornadas', { imovelId: J.im.id, modo: J.modo });
    if (J !== j0) return;
    aplicarServidor(r.jornada);
    if (r.jornada.concluidas.includes('kyc')) {
      const u = WinAPI.usuario;
      J.kyc = { nome: u.nome, email: u.email, pais: u.pais }; J.checks.kyc = 4; J.feito[0] = true;
    }
    renderizarJornada();
  }
  const falhaJ = e => { if (J) { J.ocupado = false; J.deal.esperando = false; renderizarJornada(); } toast((e && e.mensagem) || t('erroRede')); };
  function fecharJornada() {
    if (!J) return;
    J.timers.forEach(clearTimeout);
    J = null;
    $('jornada').classList.remove('aberto');
    $('jornada').hidden = true;
    if (focoJornada && focoJornada.focus) focoJornada.focus({ preventScroll: true });
  }
  const depois = (ms, fn) => { const j = J; const id = setTimeout(() => { if (J === j) fn(); }, ms); J.timers.push(id); };

  // roda uma lista de verificações, uma de cada vez
  function rodarChecks(chave, total, aoFim) {
    J.rodando = true; J.checks[chave] = 0; renderizarJornada();
    const passo = () => {
      J.checks[chave]++;
      if (J.checks[chave] >= total) { J.rodando = false; aoFim(); }
      renderizarJornada();
      if (J.rodando) depois(650, passo); else rolarFim();
    };
    depois(700, passo);
  }
  const rotChk = k => String(k)[0] === '@' ? esc(String(k).slice(1)) : t(k);   // '@texto' = texto já traduzido (checklist por país)
  function listaChecks(chave, itens, resultado) {
    const n = J.checks[chave];
    if (n === undefined) return '';
    return `<ul class="j-checks">${itens.map((k, i) => {
      let st = i < n ? 'ok' : i === n && J.rodando ? 'rodando' : 'espera';
      const negado = st === 'ok' && chave === 'kyc' && J.kycRes && J.kycRes.checks[i] && J.kycRes.checks[i].status === 'reprovado';
      if (negado) st = 'falha';
      return `<li class="${st}"><span class="j-ico">${st === 'ok' ? OK_SVG : st === 'falha' ? '✕' : ''}</span><span>${rotChk(k)}</span>${st === 'ok' && resultado ? `<em>${rotChk(resultado)}</em>` : ''}${negado ? `<em>${t('kycNegado')}</em>` : ''}</li>`;
    }).join('')}</ul>`;
  }
  const rolarFim = () => requestAnimationFrame(() => { const c = $('jCorpo'); if (c) c.scrollTo({ top: c.scrollHeight, behavior: 'smooth' }); });
  const faixaOk = chave => `<p class="j-ok">${OK_SVG}<span>${t(chave)}</span></p>`;

  function corpoKyc() {
    const u = J.api && WinAPI.usuario;
    const k = J.kyc || (u ? { nome: u.nome, email: u.email, pais: u.pais } : {});
    const travado = !!J.kyc && !J.kycFalhou;
    const conta = J.api && !u;                 // precisa criar conta (ou entrar) antes de verificar
    const login = conta && J.modoLogin;
    const campo = (nome, rot, tipo, ac, valor, fixo) => `<label><span>${t(rot)}</span><input name="${nome}" type="${tipo}" autocomplete="${ac}" value="${esc(valor || '')}" ${travado || fixo ? 'disabled' : ''} required></label>`;
    return `<h3>${t('kycT')}</h3><p class="j-txt">${t('kycX')}</p>
      ${u ? `<p class="j-conta">${t('kycConectado')} <b>${esc(u.nome)}</b> · <button type="button" class="j-link" id="jSair">${t('kycSair')}</button></p>` : ''}
      <form class="j-form" id="jKyc" novalidate>
        ${login ? '' : campo('nome', 'kycNome', 'text', 'name', k.nome, !!u)}
        ${campo('email', 'kycEmail', 'email', 'email', k.email, !!u)}
        ${login ? '' : campo('pais', 'kycPais', 'text', 'country-name', k.pais)}
        ${conta ? campo('senha', 'kycSenha', 'password', login ? 'current-password' : 'new-password', '') : ''}
        ${travado ? '' : `<button type="submit" class="j-acao" ${J.ocupado ? 'disabled' : ''}>${t(login ? 'kycEntrar' : 'kycBtn')}</button>
          ${conta ? `<button type="button" class="j-link j-alterna" id="jAlterna">${t(login ? 'kycCriarConta' : 'kycTenhoConta')}</button>` : ''}
          ${login && window.RecuperarSenha ? `<button type="button" class="j-link j-alterna" data-esqueci>${esc(RecuperarSenha.rotulo())}</button>` : ''}
          <p class="j-erro" id="jKycErro" ${J.erroKyc ? '' : 'hidden'}>${esc(J.erroKyc || t('kycErro'))}</p>`}
      </form>
      ${listaChecks('kyc', ['kyc1', 'kyc2', 'kyc3', 'kyc4'])}
      ${J.kycFalhou && !J.rodando ? `<p class="j-erro j-falha">${t('kycReprovado')}</p>` : ''}
      ${J.feito[0] ? faixaOk('kycOk') : ''}`;
  }
  // Due diligence por país (documento da diretoria): checklist da jurisdição do ativo; Brasil mantém "Nada consta"
  const ddPais = () => (window.DUE_DILIGENCE && J && J.im) ? DUE_DILIGENCE.para(J.im.pais, idioma) : null;
  function corpoDd() {
    const D = ddPais();
    const itens = D ? D.itens.map(x => '@' + x) : ['dd1', 'dd2', 'dd3', 'dd4', 'dd5', 'dd6'];
    const res = D && !D.brasil ? '@' + D.resultado : 'ddNada';
    return `<h3>${t('ddT')}</h3><p class="j-txt">${t('ddX')}</p>
      ${D ? `<p class="j-dd-jur">${esc(D.jurisdicao)}: <b>${esc(nomeDest(J.im.pais) || J.im.pais)}</b></p>` : ''}
      ${J.checks.dd === undefined ? `<button type="button" class="j-acao" id="jDd">${t('ddBtn')}</button>` : ''}
      ${listaChecks('dd', itens, res)}
      ${J.feito[1] ? faixaOk('ddOk') : ''}
      ${D ? `<p class="j-dd-aviso">${esc(D.aviso)}</p>` : ''}`;
  }
  // ---------- Financiamento (diretoria): banco + simulação SAC/Price. Só Brasil por ora. ----------
  const FINC = () => window.FINANCIAMENTO;
  const nomeBanco = id => id === 'outro' ? t('finOutro') : ((FINC() && FINC().banco(id)) || { nome: id }).nome;
  const finDisponivel = () => !!(FINC() && J && FINC().disponivel(J.im.pais));
  const finTaxa = F => F.taxa != null ? F.taxa : ((FINC().banco(F.banco || 'outro') || {}).taxaRefAA || 12);
  function blocoFin(D) {
    if (!FINC()) return '';
    const vis = D.cond === 'fin' ? '' : 'hidden';
    if (!finDisponivel()) return `<p class="j-fin-nota" id="jFin" ${vis}>${t('finSoBrasil')}</p>`;
    const F = D.fin, L = FINC().LIMITES;
    return `<div class="j-fin" id="jFin" ${vis}>
      <p class="j-fin-tag">${t('finTag')}</p>
      <fieldset class="j-cond j-bancos"><legend>${t('finBanco')}</legend>
        ${FINC().BANCOS.map(b => `<button type="button" data-banco="${b.id}" class="${F.banco === b.id ? 'ativo' : ''}" aria-pressed="${F.banco === b.id}">${esc(nomeBanco(b.id))}</button>`).join('')}
      </fieldset>
      <div class="j-fin-campos">
        <label><span>${t('finEntrada')}</span><input id="jFinEnt" type="number" inputmode="numeric" min="${L.entradaMinPct}" max="${L.entradaMaxPct}" step="5" value="${F.entrada}"></label>
        <label><span>${t('finTaxa')}</span><input id="jFinTaxa" type="number" inputmode="decimal" min="${L.taxaMinAA}" max="${L.taxaMaxAA}" step="0.1" value="${finTaxa(F)}"></label>
      </div>
      <fieldset class="j-cond j-prazos"><legend>${t('finPrazo')} (${t('finAnos')})</legend>
        ${L.prazosAnos.map(a => `<button type="button" data-prazo="${a}" class="${a === F.prazo ? 'ativo' : ''}" aria-pressed="${a === F.prazo}" aria-label="${a} ${t('finAnos')}">${a}</button>`).join('')}
      </fieldset>
      <fieldset class="j-cond j-sis"><legend>${t('finSistema')}</legend>
        <button type="button" data-sis="sac" class="${F.sistema === 'sac' ? 'ativo' : ''}">SAC <small>${t('finSacD')}</small></button>
        <button type="button" data-sis="price" class="${F.sistema === 'price' ? 'ativo' : ''}">Price <small>${t('finPriceD')}</small></button>
      </fieldset>
      <div class="j-fin-res" id="jFinRes" aria-live="polite"></div>
      <p class="j-erro" id="jFinErro" hidden>${t('finEscolha')}</p>
      <p class="j-fin-aviso">${t('finAviso')}</p>
    </div>`;
  }
  function simFin(c) {
    const F = J.deal.fin, inp = c.querySelector('#jDeal input[name="valor"]');
    const v = Math.round(Number(inp && inp.value)) || 0, cot = cotacoes.USDBRL.valor;
    return FINC().simular({ valorImovel: v * cot, entradaPct: F.entrada, prazoAnos: F.prazo, taxaAA: finTaxa(F), sistema: F.sistema });
  }
  function atualizarFin(c) {
    const box = c.querySelector('#jFinRes'); if (!box) return;
    const r = simFin(c), brl = v => moeda(v, 'BRL');
    if (!r) { box.innerHTML = ''; return; }
    const linhas = [['finImovel', brl(r.valorImovel)], ['finEntradaV', `${brl(r.entrada)} (${r.entradaPct}%)`], ['finFinanciado', brl(r.financiado)],
      ...(r.sistema === 'sac' ? [['finPrimeira', brl(r.primeira), 1], ['finUltima', brl(r.ultima)]] : [['finParcela', brl(r.primeira), 1]]),
      ['finTotal', brl(r.total)], ['finJuros', brl(r.juros)], ['finRenda', brl(r.rendaMinima)]];
    box.innerHTML = `<dl>${linhas.map(([k, v, d]) => `<div class="${d ? 'dest' : ''}"><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <small>${t('finCot').replace('{v}', num(cotacoes.USDBRL.valor, 2))} · ${r.meses}× · ${num(r.taxaAM, 2)}% a.m.</small>`;
  }
  function ligarFin(c) {
    const D = J.deal, F = D.fin; if (!c.querySelector('#jFinRes')) return;
    c.querySelectorAll('[data-banco]').forEach(b => b.addEventListener('click', () => {
      F.banco = b.dataset.banco; F.taxa = null;
      c.querySelectorAll('[data-banco]').forEach(x => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-pressed', x === b); });
      c.querySelector('#jFinTaxa').value = finTaxa(F); c.querySelector('#jFinErro').hidden = true; atualizarFin(c);
    }));
    c.querySelectorAll('[data-sis]').forEach(b => b.addEventListener('click', () => {
      F.sistema = b.dataset.sis; c.querySelectorAll('[data-sis]').forEach(x => x.classList.toggle('ativo', x === b)); atualizarFin(c);
    }));
    c.querySelectorAll('[data-prazo]').forEach(b => b.addEventListener('click', () => {
      F.prazo = Number(b.dataset.prazo);
      c.querySelectorAll('[data-prazo]').forEach(x => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-pressed', x === b); });
      atualizarFin(c);
    }));
    const ent = c.querySelector('#jFinEnt'), tx = c.querySelector('#jFinTaxa'), L = FINC().LIMITES;
    ent.addEventListener('input', () => { const n = Number(ent.value); if (n >= L.entradaMinPct && n <= L.entradaMaxPct) { F.entrada = n; atualizarFin(c); } });
    ent.addEventListener('change', () => { ent.value = F.entrada; });
    tx.addEventListener('input', () => { const n = Number(tx.value); if (n >= L.taxaMinAA && n <= L.taxaMaxAA) { F.taxa = n; atualizarFin(c); } });
    tx.addEventListener('change', () => { tx.value = finTaxa(F); });
    const vi = c.querySelector('#jDeal input[name="valor"]'); if (vi) vi.addEventListener('input', () => atualizarFin(c));
    atualizarFin(c);
  }

  function corpoDeal() {
    const D = J.deal, pedido = J.pedido || usdDe(J.im), ultimo = D.hist[D.hist.length - 1];
    const podeEnviar = !D.acordo && !D.esperando && (!ultimo || ultimo.quem === 'vend');
    const sugestao = ultimo ? ultimo.valor : Math.round(pedido * 0.94 / 1000) * 1000;
    return `<h3>${t('dealT')}</h3><p class="j-txt">${t('dealX')}</p>
      <p class="j-pedido"><span>${t('dealPedido')}</span><b>${usd(pedido)}</b></p>
      ${podeEnviar ? `<form class="j-form j-deal" id="jDeal">
        <label><span>${t(J.modo === 'investir' ? 'dealValorI' : 'dealValorC')}</span><input name="valor" type="number" min="1000" step="1000" value="${sugestao}" required></label>
        <fieldset class="j-cond"><legend>${t('dealCond')}</legend>
          <button type="button" data-cond="vista" class="${D.cond === 'vista' ? 'ativo' : ''}">${t('dealVista')}</button>
          <button type="button" data-cond="fin" class="${D.cond === 'fin' ? 'ativo' : ''}">${t('dealFin')}</button>
        </fieldset>
        ${blocoFin(D)}
        <button type="submit" class="j-acao">${t('dealBtn')}</button>
      </form>` : ''}
      ${D.hist.length ? `<ol class="j-hist">${D.hist.map((h, i) => `
        <li class="${h.quem}"><span class="j-quem">${t(h.quem === 'voce' ? 'dealVoce' : 'dealVend')} · ${t(h.quem === 'voce' ? 'dealProp' : 'dealContra')}</span>
          <b>${usd(h.valor)}</b><small>${t(h.cond === 'fin' ? 'dealFin' : 'dealVista')}${h.fin ? ' · ' + esc(nomeBanco(h.fin.banco)) + ' · ' + h.fin.sistema.toUpperCase().replace('PRICE', 'Price') : ''} · ${t('dealVersao')} ${i + 1} · ${h.hora}</small></li>`).join('')}
        ${D.esperando ? '<li class="vend digitando"><span class="j-pontos"><i></i><i></i><i></i></span></li>' : ''}</ol>` : ''}
      ${ultimo && ultimo.quem === 'vend' && !D.acordo ? `<div class="j-linha"><button type="button" class="j-acao verde" id="jAceitar">${t('dealAceitar')}</button></div>` : ''}
      ${D.acordo ? faixaOk('dealOk') : ''}`;
  }
  // Resumo do financiamento escolhido no Deal Room (mostrado no Escrow e no Cartório)
  function resumoFin() {
    const D = J.deal, u = D.hist[D.hist.length - 1];
    if (!D.acordo || !u || u.cond !== 'fin' || !FINC() || !finDisponivel()) return '';
    const F = D.fin, b = (u.fin && u.fin.banco) || F.banco; if (!b) return '';
    const sis = (u.fin && u.fin.sistema) || F.sistema, tx = F.taxa != null ? F.taxa : ((FINC().banco(b) || {}).taxaRefAA || 12);
    const r = FINC().simular({ valorImovel: D.acordo * cotacoes.USDBRL.valor, entradaPct: F.entrada, prazoAnos: F.prazo, taxaAA: tx, sistema: sis });
    if (!r) return '';
    const brl = v => moeda(v, 'BRL');
    return `<div class="j-fin-resumo"><p class="j-fin-tag">${t('finTag')} · ${t('resFinT')}</p>
      <dl><div><dt>${t('resFinBanco')}</dt><dd>${esc(nomeBanco(b))}</dd></div>
        <div><dt>${t('finSistema')}</dt><dd>${sis === 'price' ? 'Price' : 'SAC'} · ${r.prazoAnos} ${t('finAnos')}</dd></div>
        <div><dt>${t('finEntradaV')}</dt><dd>${brl(r.entrada)} (${r.entradaPct}%)</dd></div>
        <div><dt>${t('resFinValor')}</dt><dd>${brl(r.financiado)}</dd></div>
        <div class="dest"><dt>${t(sis === 'sac' ? 'finPrimeira' : 'finParcela')}</dt><dd>${brl(r.primeira)}</dd></div></dl>
      <small>${t('finAviso')}</small></div>`;
  }
  function marcos() {
    const v = J.deal.acordo || usdDe(J.im);
    const lib = [J.escrow, J.cart >= 2, J.cart >= 3];
    return `<ol class="j-marcos">${[['esc1', 10], ['esc2', 60], ['esc3', 30]].map(([k, pc], i) => `
      <li class="${lib[i] ? 'lib' : ''}"><span class="j-pc">${pc}%</span><span class="j-mt">${t(k)}</span><b>${usd(v * pc / 100)}</b><em>${t(lib[i] ? 'escLib' : 'escProt')}</em></li>`).join('')}</ol>`;
  }
  // Resumo financeiro com linhas separadas (diretoria 22/12): comissão do corretor local × Taxa de Plataforma & Due Diligence da Winvestor.Global
  function resumoTaxas() {
    const v = Number(J.deal.acordo) || 0; if (!v) return '';
    const br = /^(brasil|brazil)$/i.test(String((J.im && J.im.pais) || '').trim()), pct = br ? 1 : 0.5;
    return `<div class="j-taxas"><h4>${t('rfxT')}</h4><dl>
      <div><dt>${t('rfxCom')}</dt><dd>${t('rfxComV')}</dd></div>
      <div class="dest"><dt>${t('rfxTaxa')} · ${String(pct).replace('.', idioma === 'en' || idioma === 'ar' ? '.' : ',')}%</dt><dd>${usd(v * pct / 100)}</dd></div>
      <div><dt>${t('rfxImp')}</dt><dd>${t('rfxImpV')}</dd></div></dl><small>${t('rfxNota')}</small></div>`;
  }
  function corpoEscrow() {
    return `<h3>${t('escT')}</h3><p class="j-txt">${t('escX')}</p>
      <p class="j-pedido"><span>${t('cartValor')}</span><b>${usd(J.deal.acordo)}</b></p>
      ${resumoFin()}
      ${resumoTaxas()}
      ${J.escrow ? '' : `<button type="button" class="j-acao" id="jEscrow">${t('escBtn')}</button>`}
      ${J.escrow ? marcos() + `<p class="j-split">${OK_SVG}<span>${t('escSplit')}</span></p>` + faixaOk('escOk') : ''}`;
  }
  function corpoCart() {
    const fim = J.feito[4];
    return `<h3>${t('cartT')}</h3><p class="j-txt">${t('cartX')}</p>
      ${J.checks.cart === undefined ? `<button type="button" class="j-acao" id="jCart">${t('cartBtn')}</button>` : ''}
      ${listaChecks('cart', ['cart1', 'cart2', 'cart3'])}
      ${resumoFin()}
      ${J.cart ? marcos() : ''}
      ${fim ? `${faixaOk('cartOk')}
        <dl class="j-resumo">
          <div><dt>${t('cartComprador')}</dt><dd>${esc(J.kyc.nome)}</dd></div>
          <div><dt>${t('cartValor')}</dt><dd>${usd(J.deal.acordo)}</dd></div>
          <div><dt>${t('cartProt')}</dt><dd>${J.prot}</dd></div>
          <div class="larga"><dt>${t('cartTrilha')}</dt><dd class="j-hash">${J.hash || '…'}</dd></div>
        </dl>` : ''}`;
  }

  function renderizarJornada() {
    if (!J) return;
    const im = J.im;
    $('jImovel').textContent = `${tituloDe(im)} · ${im.cidade}, ${im.pais}`;
    $('jPassos').innerHTML = PASSOS_J.map((p, i) => `
      <li class="${J.feito[i] ? 'feito' : ''} ${i === J.passo ? 'atual' : ''}" ${i === J.passo ? 'aria-current="step"' : ''}>
        <span class="j-num">${J.feito[i] ? OK_SVG : i + 1}</span><span class="j-rot">${t('jP_' + p)}</span></li>`).join('');
    $('jCorpo').innerHTML = [corpoKyc, corpoDd, corpoDeal, corpoEscrow, corpoCart][J.passo]();
    $('jContador').textContent = `${t('jPasso')} ${J.passo + 1} ${t('jDe')} ${PASSOS_J.length}`;
    $('jVoltar').disabled = J.passo === 0 || J.rodando;
    const ultimo = J.passo === PASSOS_J.length - 1;
    $('jAvancar').textContent = t(ultimo ? 'jConcluir' : 'jContinuar');
    $('jAvancar').disabled = !J.feito[J.passo] || J.rodando;
    ligarJornada();
  }

  function ligarJornada() {
    const c = $('jCorpo');
    const API = J.api;
    const f = c.querySelector('#jKyc');
    if (f) f.addEventListener('submit', async e => {
      e.preventDefault();
      if (J.ocupado) return;
      const d = Object.fromEntries(new FormData(f));
      const u = API && WinAPI.usuario;
      const nome = (d.nome || (u && u.nome) || '').trim(), email = (d.email || (u && u.email) || '').trim(), pais = (d.pais || (u && u.pais) || '').trim();
      const login = API && !u && J.modoLogin;
      const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (login || (nome && pais)) && (!API || u || (login ? (d.senha || '').length >= 1 : (d.senha || '').length >= 8));
      if (!valido) { J.erroKyc = t(API && !u ? 'kycErroConta' : 'kycErro'); renderizarJornada(); return; }
      J.erroKyc = null;
      if (!API) {
        J.kyc = { nome, email, pais };
        rodarChecks('kyc', 4, () => { J.feito[0] = true; });
        return;
      }
      J.ocupado = true; renderizarJornada();
      try {
        if (!WinAPI.usuario) {
          if (login) await WinAPI.entrar(email, d.senha);
          else await WinAPI.cadastrar({ nome, email, senha: d.senha, pais, perfil: 'investidor' });
          try { favoritos = new Set((await WinAPI.req('GET', '/api/favoritos')).favoritos); } catch (_) { /* ok */ }
        }
        if (!J.jid) await criarJornadaServidor();
        if (!J || J.feito[0]) { if (J) { J.ocupado = false; renderizarJornada(); } return; }
        const r = await WinAPI.req('POST', `/api/jornadas/${J.jid}/kyc`, { nome: WinAPI.usuario.nome, email: WinAPI.usuario.email, pais: pais || WinAPI.usuario.pais });
        WinAPI.atualizarUsuario(r.usuario);
        J.ocupado = false; J.kycFalhou = false;
        J.kyc = { nome: WinAPI.usuario.nome, email: WinAPI.usuario.email, pais: WinAPI.usuario.pais };
        J.kycRes = r.jornada.kyc;
        rodarChecks('kyc', 4, () => { if (r.jornada.kyc.aprovado) J.feito[0] = true; else J.kycFalhou = true; });
      } catch (err) {
        J.ocupado = false; J.erroKyc = err.mensagem || t('erroRede'); renderizarJornada();
      }
    });
    const alt = c.querySelector('#jAlterna');
    if (alt) alt.addEventListener('click', () => { J.modoLogin = !J.modoLogin; J.erroKyc = null; renderizarJornada(); });
    const sair = c.querySelector('#jSair');
    if (sair) sair.addEventListener('click', () => {
      WinAPI.sair(); favoritos = new Set();
      const im = J.im, m = J.modo; fecharJornada(); abrirJornada(im, m);
    });
    const bDd = c.querySelector('#jDd');
    if (bDd) bDd.addEventListener('click', async () => {
      if (API) {
        if (J.ocupado) return; J.ocupado = true; bDd.disabled = true;
        try { await WinAPI.req('POST', `/api/jornadas/${J.jid}/due-diligence`); } catch (e) { return falhaJ(e); }
        J.ocupado = false;
      }
      rodarChecks('dd', (ddPais() ? ddPais().itens.length : 6), () => { J.feito[1] = true; });
    });
    c.querySelectorAll('[data-cond]').forEach(b => b.addEventListener('click', () => {
      J.deal.cond = b.dataset.cond;
      c.querySelectorAll('[data-cond]').forEach(x => x.classList.toggle('ativo', x === b));
      const fb = c.querySelector('#jFin'); if (fb) { fb.hidden = J.deal.cond !== 'fin'; if (!fb.hidden) atualizarFin(c); }
    }));
    ligarFin(c);
    const fd = c.querySelector('#jDeal');
    if (fd) fd.addEventListener('submit', async e => {
      e.preventDefault();
      const v = Math.round(Number(new FormData(fd).get('valor')));
      if (!(v > 0) || J.deal.esperando) return;
      const D = J.deal, pedido = J.pedido || usdDe(J.im);
      const comFin = D.cond === 'fin' && finDisponivel();
      if (comFin && !D.fin.banco) { const er = c.querySelector('#jFinErro'); er.hidden = false; er.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      const finH = comFin ? { banco: D.fin.banco, sistema: D.fin.sistema } : null;
      if (API) {
        D.hist.push({ quem: 'voce', valor: v, cond: D.cond, fin: finH, hora: agoraHora() });
        D.esperando = true; renderizarJornada(); rolarFim();
        const j0 = J;
        try {
          const r = await WinAPI.req('POST', `/api/jornadas/${J.jid}/propostas`, { valorUSD: v, condicao: D.cond === 'fin' ? 'financiado' : 'vista', ...(finH ? { financiamento: { banco: finH.banco, sistema: finH.sistema, entradaPct: D.fin.entrada, prazoAnos: D.fin.prazo, taxaAA: finTaxa(D.fin) } } : {}) });
          if (J !== j0) return;
          D.esperando = false; aplicarServidor(r.jornada);
        } catch (err) { D.hist.pop(); return falhaJ(err); }
        renderizarJornada(); rolarFim();
        return;
      }
      D.hist.push({ quem: 'voce', valor: v, cond: D.cond, fin: finH, hora: agoraHora() });
      if (v >= pedido) { D.acordo = v; J.feito[2] = true; renderizarJornada(); return; }
      D.esperando = true; renderizarJornada();
      depois(1600, () => {
        const anterior = D.hist.filter(h => h.quem === 'vend').pop();
        let contra = Math.round(((v + pedido) / 2) / 1000) * 1000;
        if (anterior) contra = Math.min(contra, anterior.valor);
        contra = Math.max(contra, v);
        D.esperando = false;
        if (contra === v) { D.acordo = v; J.feito[2] = true; }
        else D.hist.push({ quem: 'vend', valor: contra, cond: D.cond, fin: finH, hora: agoraHora() });
        renderizarJornada(); rolarFim();
      });
    });
    const ac = c.querySelector('#jAceitar');
    if (ac) ac.addEventListener('click', async () => {
      const D = J.deal;
      if (API) {
        ac.disabled = true;
        try { aplicarServidor((await WinAPI.req('POST', `/api/jornadas/${J.jid}/aceitar`)).jornada); } catch (e) { return falhaJ(e); }
      } else { D.acordo = D.hist[D.hist.length - 1].valor; J.feito[2] = true; }
      renderizarJornada(); rolarFim();
    });
    const be = c.querySelector('#jEscrow');
    if (be) be.addEventListener('click', async () => {
      if (API) {
        be.disabled = true;
        try { await WinAPI.req('POST', `/api/jornadas/${J.jid}/escrow`); } catch (e) { return falhaJ(e); }
      }
      J.escrow = true; J.feito[3] = true; renderizarJornada();
    });
    const bc = c.querySelector('#jCart');
    if (bc) bc.addEventListener('click', async () => {
      let srv = null;
      if (API) {
        bc.disabled = true;
        try { srv = (await WinAPI.req('POST', `/api/jornadas/${J.jid}/cartorio`)).jornada; } catch (e) { return falhaJ(e); }
      }
      rodarChecks('cart', 3, () => {
        J.cart = 1;
        depois(700, () => { J.cart = 2; renderizarJornada(); });
        depois(1500, () => {
          J.cart = 3; J.feito[4] = true;
          if (srv) { J.prot = srv.cartorio.protocolo; J.hash = srv.trilha; }
          else J.prot = 'ONR-' + new Date().getFullYear() + '-' + String(Math.floor(100000 + Math.random() * 900000));
          renderizarJornada(); rolarFim();
          if (!srv) gerarHash();
        });
      });
    });
  }

  async function gerarHash() {
    const j = J;
    const resumo = JSON.stringify({ imovel: j.im.id, comprador: j.kyc.nome, valor: j.deal.acordo, cond: j.deal.cond, historico: j.deal.hist, protocolo: j.prot });
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(resumo));
      if (J !== j) return;
      j.hash = Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
    } catch (_) { j.hash = '—'; }
    renderizarJornada(); rolarFim();
  }


  // ---------- Match Score (regra da diretoria · match.js) ----------
  const MT = window.MATCH;
  const CHAVE_PERFIL = 'winv_perfil_match';
  let perfilMatch = (() => { try { return MT.limparPerfil(JSON.parse(localStorage.getItem(CHAVE_PERFIL) || '{}')); } catch (_) { return MT.limparPerfil({}); } })();
  const MATCH_DEMO = { 2: 95, 14: 92, 11: 91, 8: 90 };   // id do ativo de exemplo → Match mostrado (sem perfil declarado)
  function recalcularMatch() {
    const ctx = { cot: { USDBRL: cotacoes.USDBRL.valor, EURBRL: cotacoes.EURBRL.valor }, universo: IMOVEIS };
    IMOVEIS.forEach(im => {
      const r = MT.calcular(im, perfilMatch, ctx);
      // SANDBOX (dados simulados): alguns ativos de exemplo aparecem com Match alto para a apresentação, só enquanto o visitante NÃO declarou perfil.
      // Ao declarar o perfil, vale o cálculo real da regra. Remover MATCH_DEMO antes do lançamento com anúncios reais.
      const alvo = MATCH_DEMO[im.id];
      if (alvo && !r.personalizado && r.total < alvo) {
        let extra = alvo - r.total; const ga = Math.min(extra - Math.floor(extra / 2), r.grupos.a.max - r.grupos.a.pts), gb = Math.min(extra - ga, r.grupos.b.max - r.grupos.b.pts);
        r.grupos.a.pts += ga; r.grupos.b.pts += gb; r.total += ga + gb;
      }
      im.match = r.total; im._mt = r;
    });
  }
  function htmlComoMatch(im) {
    const r = im._mt; if (!r) return '';
    const g = r.grupos, linha = (k, rot, extra) => `
      <li><span class="mt-rot">${rot}${extra ? ` <small>${extra}</small>` : ''}</span>
        <span class="mt-barra"><i style="width:${Math.round(100 * g[k].pts / g[k].max)}%"></i></span>
        <b>${g[k].pts}<small>/${g[k].max}</small></b></li>`;
    return `<div class="mt-como">
      <div class="mt-cab"><h3>${t('mtComo')}</h3><span class="card-match ${MT.nivel(r.total)}">${r.personalizado ? t('mtSeu') : t('mtGeral')} <b>${r.total}%</b></span></div>
      <ul>
        ${linha('a', '(a) ' + t('mtA'))}
        ${linha('b', '(b) ' + t('mtB'))}
        ${linha('c', '(c) ' + t('mtC'), g.c.completude + '% ' + t('mtCompl'))}
        ${linha('d', '(d) ' + t('mtD'), g.d.media ? t('mtMedia') + ' ' + num(g.d.media, 1) + '% ' + t('aa') : '')}
      </ul>
      ${r.personalizado ? '' : `<p class="mt-neutro">${t('mtNeutro')}</p>`}
      <button type="button" class="mt-personalizar" data-perfil-match>${t(r.personalizado ? 'mtPerfil' : 'mtPersonalizar')}</button>
    </div>`;
  }

  // ---------- Filtros da vitrine: frente, tipologia, localização, faixa de valor (BRL/USD/EUR) e Match ----------
  const vf = { frente: '', cat: '', sub: '', mob: '', est: '', local: '', moeda: 'BRL', faixa: '', match: '', ordem: '' };
  const VF_LIMPO = { frente: '', cat: '', sub: '', mob: '', est: '', local: '', faixa: '', match: '', ordem: '' };
  const VF_MAPA = { vfFrente: 'frente', vfCat: 'cat', vfSub: 'sub', vfMob: 'mob', vfEst: 'est', vfLocal: 'local', vfFaixa: 'faixa', vfMatch: 'match', vfOrdem: 'ordem' };
  function preencherVitrineFiltros() {
    if (!$('vfFrente')) return;
    const opc = (sel, itens, vazio) => {
      const k = VF_MAPA[sel.id];
      // itens: [valor, rótulo] ou { grupo, itens } (optgroup)
      const op = ([v, r]) => `<option value="${esc(v)}">${esc(r)}</option>`;
      sel.innerHTML = `<option value="">${vazio}</option>` + itens.map(x => Array.isArray(x) ? op(x) : `<optgroup label="${esc(x.grupo)}">${x.itens.map(op).join('')}</optgroup>`).join('');
      itens = itens.flatMap(x => Array.isArray(x) ? [x] : x.itens);
      if (!itens.some(([v]) => String(v) === String(vf[k]))) vf[k] = '';
      sel.value = vf[k];
    };
    const frentes = [...new Set(IMOVEIS.map(i => i.frente).filter(Boolean))];
    opc($('vfFrente'), frentes.map(f => { const fr = TX && TX.frente(f); return [f, fr ? txNome(fr) : f]; }), t('vfTodas'));
    // categoria primeiro; subtipo e mobiliário abrem conforme a categoria
    // Categoria = a mesma lista do painel "Explorar Oportunidades · IA Preditiva" (grupos + subcategorias)
    if (window.GruposBusca) {
      const est = GruposBusca.estrutura(modo, contextoEUA(), idioma), selC = $('vfCat');
      selC.innerHTML = est.map(g => `<optgroup label="${esc(g.titulo)}">${g.itens.map(i => `<option value="${i.id === 'todas' ? '' : i.id}">${esc(i.nome)}</option>`).join('')}</optgroup>`).join('');
      if (!est.some(g => g.itens.some(i => i.id === vf.cat))) vf.cat = '';
      selC.value = vf.cat;
    }
    vf.sub = ''; vf.mob = ''; $('vfSubCampo').hidden = true; $('vfMobCampo').hidden = true;
    opc($('vfEst'), TX.STATUS.map(x => [x.id, txNome(x)]), t('todos'));
    // Localização = o mesmo seletor do painel "Explorar Oportunidades" (polos, continentes, países, cidades, busca)
    if (window.WinLocal) {
      const selL = $('vfLocal'); selL.value = vf.local;
      WinLocal.montar(selL, IMOVEIS, { idioma, nomePais: (id, ix) => (DM ? DM.nomePais(id, ix) : id), corredores: DM ? DM.corredores(paisesHabilitados()) : [] });
      if (![...selL.options].some(o => o.value === vf.local)) vf.local = '';
      selL.value = vf.local; WinLocal.atualizar(selL);
    }
    const simb = { BRL: 'R$', USD: 'US$', EUR: '€' }[vf.moeda];
    opc($('vfFaixa'), MT.FAIXAS.map(f => [f.id, simb + ' ' + t('fx_' + f.id)]), t('vfQualquer'));
    opc($('vfMatch'), [[90, '90%+'], [80, '80%+'], [70, '70%+']], t('vfQualquer'));
    opc($('vfOrdem'), [['match', t('vfOMatch')], ['rent', t('vfORent')], ['menor', t('vfOMenor')], ['maior', t('vfOMaior')]], t('vfRelev'));
    $('vfMoeda').value = vf.moeda;
    atualizarVfInfo();
  }
  // convite discreto (não bloqueia): só enquanto não há perfil salvo e o investidor não dispensou
  let conviteFechado = false;
  function atualizarConvite() { const c = $('mtConvite'); if (c) c.hidden = conviteFechado || !MT.perfilVazio(perfilMatch); }
  function atualizarVfInfo() {
    const n = ['frente', 'cat', 'sub', 'mob', 'est', 'local', 'faixa', 'match'].filter(k => vf[k]).length;
    $('vfN').hidden = !n; $('vfN').textContent = n;
    $('vfLimpar').hidden = !n && !vf.ordem;
    $('vfPessoal').hidden = MT.perfilVazio(perfilMatch); $('vfPessoal').textContent = t('mtPessoal');
    $('vfPerfil').classList.toggle('ativo', !MT.perfilVazio(perfilMatch));
    if ($('vfPerfilTxt')) $('vfPerfilTxt').textContent = t(MT.perfilVazio(perfilMatch) ? 'mtCalibrar' : 'mtAtivo');
    $('vfPessoal').hidden = true;
    atualizarConvite();
  }
  function passaVitrine(im) {
    if (vf.frente && im.frente !== vf.frente) return false;
    if (vf.cat && !GruposBusca.passa(modo, contextoEUA(), vf.cat, im)) return false;
    if (vf.est && (TX.status(im.situacao) || {}).id !== vf.est) return false;
    if (vf.local && !vf.local.startsWith('x:')) {
      if (vf.local.startsWith('r:')) { if (im.regiao !== vf.local.slice(2)) return false; }
      else if (im.cidade !== vf.local && im.pais !== vf.local) return false;
    }
    if (vf.faixa) {
      const f = MT.FAIXAS.find(x => x.id === vf.faixa), v = MT.precoEm(im, vf.moeda, { USDBRL: cotacoes.USDBRL.valor, EURBRL: cotacoes.EURBRL.valor });
      if (f && (v < f.min || v > f.max)) return false;
    }
    if (vf.match && im.match < Number(vf.match)) return false;
    return true;
  }
  function iniciarFiltrosVitrine() {
    if (!$('vf')) return;
    Object.entries(VF_MAPA).forEach(([id, k]) => $(id).addEventListener('change', () => {
      vf[k] = $(id).value;
      if (window.Interesse && vf[k]) { Interesse.sinal('filtro', k); if (k === 'local') Interesse.sinal('regiao', vf[k].replace(/^[a-z]:/, '')); }
      if (k === 'cat') { vf.sub = ''; vf.mob = ''; preencherVitrineFiltros(); }
      atualizarVfInfo(); buscar();
    }));
    $('vfMoeda').addEventListener('change', () => { vf.moeda = $('vfMoeda').value; if (window.Interesse) Interesse.registrar('moeda'); preencherVitrineFiltros(); buscar(); });
    $('vfLimpar').addEventListener('click', () => { Object.assign(vf, VF_LIMPO); preencherVitrineFiltros(); buscar(); });
    $('vfAbrir').addEventListener('click', () => { const ab = $('vf').classList.toggle('aberto'); $('vfAbrir').setAttribute('aria-expanded', ab); });
    $('vfPerfil').addEventListener('click', () => abrirPerfilMatch($('vfPerfil')));
    if ($('mtRapido')) $('mtRapido').addEventListener('click', () => { fecharPerfilMatch(); abrirPerfilRapido($('vfPerfil')); });
    if ($('mtConviteX')) $('mtConviteX').addEventListener('click', () => { conviteFechado = true; atualizarConvite(); });
    document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-perfil-match][role=button]')) { e.preventDefault(); abrirPerfilMatch(e.target); } });
    // pontuação de interesse (escondida do investidor; só conta com o aceite dos cookies de desempenho)
    document.addEventListener('click', e => { if (e.target.closest('[data-dataroom]') && window.Interesse) Interesse.registrar('dossie'); });
    document.addEventListener('click', e => { if (e.target.closest('#aoBtn,#aoBtnMob,#aoOverlay')) return; const b = e.target.closest('[data-perfil-match]'); if (b) abrirPerfilMatch(b); });
    $('mtFechar').addEventListener('click', fecharPerfilMatch);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('mtOverlay').hidden) fecharPerfilMatch(); });
    $('mtSalvar').addEventListener('click', () => salvarPerfilMatch(rascunhoPerfil));
    $('mtLimpar').addEventListener('click', () => { rascunhoPerfil = MT.limparPerfil({}); renderizarPerfilMatch(); const b = $('mtLimpar'); if (b) b.focus(); });   // limpa só os campos da tela e continua aberta; salvar é no botão "Salvar perfil"
    $('mtCorpo').addEventListener('change', e => { const x = e.target.closest('[data-mtsel]'); if (!x) return; rascunhoPerfil[x.dataset.mtsel] = x.value; renderizarPerfilMatch(); const f = document.querySelector(`#mtCorpo [data-mtsel="${x.dataset.mtsel}"]`); if (f) f.focus(); });
    $('mtCorpo').addEventListener('click', e => {
      const b = e.target.closest('[data-mt]'); if (!b) return;
      const [campo, valor] = b.dataset.mt.split(':');
      if (campo === 'tipos' || campo === 'regioes') {
        const l = rascunhoPerfil[campo], i = l.indexOf(valor); if (i >= 0) l.splice(i, 1); else { l.push(valor); if (window.Interesse) Interesse.sinal(campo === 'tipos' ? 'tipologia' : 'regiao', valor); }
      } else rascunhoPerfil[campo] = rascunhoPerfil[campo] === valor ? '' : valor;
      renderizarPerfilMatch();
    });
  }

  // ---------- Perfil do investidor (personaliza o Match) ----------
  let rascunhoPerfil = null, focoPerfil = null, rotaB = false;
  // Rota B (PDF Especificação Unificada): IA PREDITIVA · MATCH abre direto o Perfil de Afinidade; ao salvar, leva à vitrine ordenada por Match
  function abrirRotaB(origem) { abrirPerfilMatch(origem); rotaB = true; }
  function abrirPerfilMatch(origem) {
    rascunhoPerfil = JSON.parse(JSON.stringify(perfilMatch));
    focoPerfil = origem || document.activeElement;
    renderizarPerfilMatch();
    const ov = $('mtOverlay'); ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    $('mtFechar').focus();
  }
  function fecharPerfilMatch() {
    const ov = $('mtOverlay'); ov.classList.remove('aberto');
    setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = ''; rotaB = false;
    if (focoPerfil && focoPerfil.focus && document.contains(focoPerfil)) focoPerfil.focus();
  }
  function renderizarPerfilMatch() {
    const p = rascunhoPerfil, simb = { BRL: 'R$', USD: 'US$', EUR: '€' }[p.moeda || 'BRL'];
    const chip = (campo, v, rot, on) => `<button type="button" class="${on ? 'ativo' : ''}" aria-pressed="${on}" data-mt="${campo}:${v}">${esc(rot)}</button>`;
    const grupo = (tit, html) => `<div class="mt-grupo"><h4>${tit}</h4><div class="an-chips">${html}</div></div>`;
    // países: nome no idioma da página (Intl.DisplayNames); campos opcionais, só dão contexto
    let nomePais = c => c; try { const dn = new Intl.DisplayNames([idioma], { type: 'region' }); nomePais = c => dn.of(c) || c; } catch (_) {}
    const sel = (campo, tit) => `<label class="mt-sel"><span>${esc(tit)}</span><select data-mtsel="${campo}"><option value="">${esc(t('paisSel'))}</option>${Object.keys(MT.PAISES).sort((a, b) => nomePais(a).localeCompare(nomePais(b), idioma)).map(c => `<option value="${c}" ${p[campo] === c ? 'selected' : ''}>${esc(nomePais(c))}</option>`).join('')}</select></label>`;
    // moeda sugerida: pela residência; sem residência, pelo país de origem (só sugestão, nunca troca sozinho)
    const sug = p.paisResid ? MT.PAISES[p.paisResid][1] : p.paisOrigem ? MT.PAISES[p.paisOrigem][1] : '';
    const dica = sug && p.moeda !== sug ? `<p class="mt-sug">${esc(t(p.paisResid ? 'sugMoeda' : 'sugMoedaOrig').replace('{m}', sug))} <button type="button" class="j-link" data-mt="moeda:${sug}">${esc(t('sugUsar').replace('{m}', sug))}</button></p>` : '';
    // corredor de capital (de onde vem o capital → onde quer investir) e coerência com a moeda: só leitura do perfil, não muda a pontuação
    const alvo = p.regioes.length ? p.regioes.map(r => t(r)).join(', ') : (p.paisResid ? nomePais(p.paisResid) : '');
    // Corredor = [país onde reside agora] → [destino]; sem residência informada, usa a origem
    const deCorr = p.paisResid || p.paisOrigem;
    const corr = deCorr && alvo ? `<p class="mt-corr"><b>${esc(t('corrT'))}:</b> ${esc(nomePais(deCorr))} → ${esc(alvo)}</p>` : '';
    const moOrig = p.paisOrigem ? MT.PAISES[p.paisOrigem][1] : '';
    const aviso = moOrig && p.moeda && p.moeda !== moOrig ? `<p class="mt-sug mt-aviso">${esc(t('corrAviso').replace('{o}', nomePais(p.paisOrigem)).replace('{a}', moOrig).replace('{b}', p.moeda))}</p>` : '';
    // precisão do perfil: quanto do Match já é personalizado (critérios declarados por bloco; completude vem do anúncio)
    const tem = { moeda: !!p.moeda, faixa: !!p.faixa, tipos: p.tipos.length > 0, regioes: p.regioes.length > 0, objetivo: !!p.objetivo, horizonte: !!p.horizonte, liquidez: !!p.liquidez };
    const G = [['mtA', 30, ['moeda', 'faixa']], ['mtB', 30, ['tipos', 'regioes', 'objetivo']], ['mtD', 20, ['horizonte', 'liquidez']]];
    const feitos = Object.values(tem).filter(Boolean).length, total = Object.keys(tem).length;
    const linhas = G.map(([k, pts, cs]) => { const f = cs.filter(c => tem[c]).length / cs.length; return [t(k), pts, f, `${cs.filter(c => tem[c]).length}/${cs.length}`]; }).concat([[t('mtC'), 20, 1, t('precAuto')]]);
    const pct = Math.round(linhas.reduce((s, l) => s + l[1] * l[2], 0));
    $('mtCorpo').innerHTML = `<div class="mt-ctx"><h4>${t('ctxT')}</h4><div class="mt-ctx-l">${sel('paisResid', t('paisResid'))}${sel('paisOrigem', t('paisOrigem'))}</div>${dica}${corr}${aviso}</div>
      ${grupo(t('mtMoeda'), MT.MOEDAS.map(m => chip('moeda', m, m, p.moeda === m)).join(''))}
      ${grupo(t('mtTicket'), MT.FAIXAS.map(f => chip('faixa', f.id, simb + ' ' + t('fx_' + f.id), p.faixa === f.id)).join(''))}
      ${grupo(t('mtTipos'), MT.TIPOS.map(v => chip('tipos', v, t(v), p.tipos.includes(v))).join(''))}
      ${grupo(t('mtRegioes'), MT.REGIOES.map(v => chip('regioes', v, t(v), p.regioes.includes(v))).join(''))}
      ${grupo(t('mtObjetivo'), MT.OBJETIVOS.map(v => chip('objetivo', v, t('ob_' + v), p.objetivo === v)).join(''))}
      ${grupo(t('horizT'), MT.HORIZONTES.map(v => chip('horizonte', v, t('h_' + v), p.horizonte === v)).join(''))}
      ${grupo(t('liqT'), MT.LIQUIDEZ.map(v => chip('liquidez', v, t('l_' + v), p.liquidez === v)).join(''))}
      <div class="mt-prec" role="group" aria-label="${esc(t('precT'))}"><div class="mt-prec-topo"><b>${esc(t('precT'))}</b><span>${pct}% · ${esc(t('precDe').replace('{n}', feitos).replace('{t}', total))}</span></div>
        <div class="mt-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
        <ul class="mt-prec-l">${linhas.map(l => `<li><span>${esc(l[0])}</span><em>${l[1]} pts</em><div class="mt-barra mini"><i style="width:${Math.round(l[2] * 100)}%"></i></div><small>${esc(l[3])}</small></li>`).join('')}</ul>
        <p class="mt-nota">${esc(t('precNota'))}</p></div>`;
  }
  // ---------- Perfil rápido: 4 micro-perguntas (zero-party data); cada resposta ajusta o Match Score na hora ----------
  let mqFoco = null;
  const MQ_OBJ = ['renda', 'cambial', 'proprio'], MQ_PRAZO = ['p1', 'p3', 'p5', 'p5m'], MQ_VEIC = ['pf', 'pj'];
  const mqPerfil = () => (window.Interesse && Interesse.perfil()) || {};
  function mqGarantir() {
    if ($('mqOverlay')) return;
    const ov = document.createElement('div'); ov.className = 'jornada dr-ov'; ov.id = 'mqOverlay'; ov.hidden = true;
    ov.innerHTML = `<div class="jornada-caixa" role="dialog" aria-modal="true" aria-labelledby="mqTitulo">
      <header class="j-topo"><div><p class="j-imovel">Match Score</p><h2 id="mqTitulo"></h2></div>
        <button type="button" class="j-fechar" id="mqFechar" aria-label="${esc(t('fechar'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="j-corpo an-corpo" id="mqCorpo"></div>
      <footer class="j-rodape"><span></span><button type="button" class="j-nav principal" id="mqOk"></button></footer></div>`;
    document.body.appendChild(ov);
    $('mqFechar').addEventListener('click', fecharPerfilRapido); $('mqOk').addEventListener('click', fecharPerfilRapido);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fecharPerfilRapido(); });
    $('mqCorpo').addEventListener('click', e => { const b = e.target.closest('[data-mq]'); if (!b) return; const [c, v] = b.dataset.mq.split(':'); mqAplicar(c, v); });
  }
  function abrirPerfilRapido(origem) {
    mqGarantir(); mqFoco = origem || document.activeElement; renderizarMq();
    const ov = $('mqOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden'; $('mqFechar').focus();
  }
  function fecharPerfilRapido() {
    const ov = $('mqOverlay'); if (!ov) return; ov.classList.remove('aberto');
    setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = ''; if (mqFoco && mqFoco.focus && document.contains(mqFoco)) mqFoco.focus();
  }
  function renderizarMq() {
    const p = perfilMatch, simb = { BRL: 'R$', USD: 'US$', EUR: '€' }[p.moeda || 'BRL'];
    const chip = (c, v, rot, on) => `<button type="button" class="${on ? 'ativo' : ''}" aria-pressed="${on}" data-mq="${c}:${v}">${esc(rot)}</button>`;
    const q = (n, tit, html) => `<div class="mt-grupo"><h4>${n}. ${tit}</h4><div class="an-chips">${html}</div></div>`;
    $('mqTitulo').textContent = t('mqTitulo'); $('mqOk').textContent = t('mqOk');
    $('mqCorpo').innerHTML = `<p class="j-txt">${t('mqIntro')}</p>
      ${q(1, t('mtMoeda'), MT.MOEDAS.map(m => chip('moeda', m, m, p.moeda === m)).join(''))}
      ${q(2, t('mtTicket'), MT.FAIXAS.map(f => chip('faixa', f.id, simb + ' ' + t('fx_' + f.id), p.faixa === f.id)).join(''))}
      ${q(3, t('mtTipos'), MT.TIPOS.map(v => chip('tipos', v, t(v), p.tipos.includes(v))).join(''))}
      ${q(4, t('mtRegioes'), MT.REGIOES.map(v => chip('regioes', v, t(v), p.regioes.includes(v))).join(''))}
      ${q(5, t('mtObjetivo'), MT.OBJETIVOS.map(v => chip('objetivo', v, t('ob_' + v), p.objetivo === v)).join(''))}
      <p class="mt-nota">${t('mqNota')}</p>`;
  }
  // Perfil rápido (5 critérios · PDF "Especificação Unificada"): grava direto no Perfil de Afinidade (moeda, ticket, tipologia, região, objetivo)
  function mqAplicar(campo, valor) {
    const m = JSON.parse(JSON.stringify(perfilMatch));
    if (campo === 'tipos' || campo === 'regioes') { const i = m[campo].indexOf(valor); if (i >= 0) m[campo].splice(i, 1); else m[campo].push(valor); }
    else m[campo] = m[campo] === valor ? '' : valor;
    if (window.Interesse && (campo === 'objetivo' || campo === 'faixa')) {
      const o = Object.assign({}, mqPerfil()); if (campo === 'faixa') o.faixa = m.faixa; else o.obj = m.objetivo ? { renda: 'renda', valorizacao: 'cambial', moradia: 'proprio' }[m.objetivo] : '';
      Interesse.salvarPerfil(o);
    }
    perfilMatch = MT.limparPerfil(m);
    try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfilMatch)); } catch (_) {}
    atualizarVfInfo(); buscar();
    if (imAberto && !$('explorador').hidden) repintarPainel();
    renderizarMq();
    const ativo = document.querySelector('#mqCorpo [data-mq].ativo'); if (ativo) ativo.focus();
  }

  async function salvarPerfilMatch(p) {
    const irVitrine = rotaB;
    perfilMatch = MT.limparPerfil(p);
    try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfilMatch)); } catch (_) {}
    try {
      if (window.WinAPI && WinAPI.online && WinAPI.usuario && WinAPI.usuario.perfil !== 'auditor') {
        const r = await WinAPI.req('PUT', '/api/auth/preferencias', perfilMatch);
        if (r && r.usuario) WinAPI.atualizarUsuario(r.usuario);
      }
    } catch (_) { /* fica salvo neste navegador */ }
    fecharPerfilMatch();
    toast(t(MT.perfilVazio(perfilMatch) ? 'mtLimpo' : 'mtSalvo'));
    atualizarVfInfo(); buscar();
    if (imAberto && !$('explorador').hidden) repintarPainel();
    if (irVitrine && !MT.perfilVazio(perfilMatch)) irParaVitrinePorMatch();
  }
  function irParaVitrinePorMatch() {
    if (!$('painelBusca').hidden) fecharPainel();
    vf.ordem = 'match'; preencherVitrineFiltros(); buscar();
    const alvo = $('oportunidades'); if (alvo && alvo.scrollIntoView) setTimeout(() => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  }


  // ---------- Corredor em Expansão ----------
  const DM = window.DEMANDA;
  const simulado = im => !im.anuncianteId;          // ativos de exemplo (sem anunciante) são Sandbox
  const paisesHabilitados = () => [...new Set(IMOVEIS.map(i => i.pais))];
  const CORR = { pais: null, ok: false, erro: '', ocupado: false };
  const GLOBO_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>';
  function renderizarCorredor(pais, tipo) {
    const el = $('corredor'); if (!el) return;
    if (!pais) { el.hidden = true; el.innerHTML = ''; CORR.pais = null; return; }
    if (CORR.pais !== pais) Object.assign(CORR, { pais, ok: false, erro: '', ocupado: false, tipo: tipo || '', faixa: '', contato: '', aceite: false });
    const nome = DM.nomePais(pais, idioma), simb = { BRL: 'R$', USD: 'US$', EUR: '€' }[vf.moeda];
    el.hidden = false;
    el.innerHTML = `
      <div class="corr-cab"><span class="corr-ico">${GLOBO_ICO}</span>
        <div><p class="corr-tag">${esc(t('corrTag'))}</p><h3>${esc(nome)}</h3></div>
        <button type="button" class="corr-x" data-corr="sair" aria-label="${esc(t('corrFechar'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <p class="corr-txt">${esc(t('corrTxt').replace('{p}', nome))}</p>
      ${CORR.ok ? `<p class="corr-ok">✓ ${esc(t('corrOk').replace('{p}', nome))}</p>` : `
      <form class="corr-form" id="corrForm" novalidate>
        <label><span>${esc(t('vfTipo'))}</span><select id="corrTipo"><option value="">—</option>${(DM ? DM.TIPOS : []).map(v => `<option value="${v}">${esc(txNome(TX.categoria(v)))}</option>`).join('')}</select></label>
        <label><span>${esc(t('vfFaixa'))}</span><select id="corrFaixa"><option value="">—</option>${MT.FAIXAS.map(x => `<option value="${x.id}">${simb} ${esc(t('fx_' + x.id))}</option>`).join('')}</select></label>
        <label class="corr-contato"><span>${esc(t('corrContato'))}</span><input id="corrContato" autocomplete="email" value="${esc(CORR.contato)}" placeholder="voce@email.com · +54…"></label>
        <button type="submit" class="corr-btn" ${CORR.ocupado ? 'disabled' : ''}>${esc(t('corrBtn'))}</button>
        <label class="corr-aceite"><input type="checkbox" id="corrAceite" ${CORR.aceite ? 'checked' : ''}><span>${esc(t('corrAceite'))}</span></label>
        ${CORR.erro ? `<p class="corr-erro" role="alert">${esc(CORR.erro)}</p>` : ''}
      </form>`}
      <p class="corr-sug">${esc(t('corrSug'))} ↓</p>`;
    if (!CORR.ok) { $('corrTipo').value = CORR.tipo || ''; $('corrFaixa').value = CORR.faixa || ''; }
  }
  function lerCorredor() {
    if (!$('corrForm')) return;
    CORR.tipo = $('corrTipo').value; CORR.faixa = $('corrFaixa').value; CORR.contato = $('corrContato').value.trim(); CORR.aceite = $('corrAceite').checked;
  }
  function iniciarCorredor() {
    const el = $('corredor'); if (!el) return;
    el.addEventListener('submit', async e => {
      e.preventDefault(); lerCorredor(); CORR.erro = ''; CORR.ocupado = true;
      try {
        if (!window.Mapear) throw { mensagem: 'Indisponível.' };
        await Mapear.registrar({ destino: CORR.pais, tipo: CORR.tipo, faixa: CORR.faixa, moeda: vf.moeda, contato: CORR.contato, aceite: CORR.aceite, origem: '' });
        CORR.ok = true; toast(t('corrOk').replace('{p}', DM.nomePais(CORR.pais, idioma)));
      } catch (err) { CORR.erro = err.mensagem || 'Erro'; }
      CORR.ocupado = false; renderizarCorredor(CORR.pais);
    });
    el.addEventListener('change', lerCorredor);
    el.addEventListener('click', e => {
      if (!e.target.closest('[data-corr="sair"]')) return;
      if (vf.local.startsWith('x:')) vf.local = '';
      if ($('filtroLocal').value.startsWith('x:')) $('filtroLocal').value = '';
      $('buscaTexto').value = '';
      preencherVitrineFiltros(); buscar();
    });
  }

  // ---------- Busca ----------
  // Entende frases como: "Ativos em moeda forte com rentabilidade > 8% e Match 90%"
  function interpretarTexto(texto) {
    const f = {};
    const s = texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const rent = s.match(/(rentabilidade|retorno|yield|rentab|عائد)\D{0,8}(\d+(?:[.,]\d+)?)\s*%?/);
    if (rent) f.rentabMin = parseFloat(rent[2].replace(',', '.'));
    const match = s.match(/(match|تطابق)\D{0,12}(\d+)\s*%?/);
    if (match) f.matchMin = parseInt(match[2], 10);
    if (/pronto para|ready to|listo para|جاهز/.test(s)) f.situacao = 'pronto';
    if (/renda de loca|rental income|renta de alquiler|دخل الإيجار/.test(s) && !f.rentabMin) f.rentabMin = 1;
    if (/moeda forte|hard.?currency|moneda fuerte|dolar|dollar|euro|عملة قوية/.test(s)) f.moedaForte = true;
    const tipos = { casa: 'Casa', house: 'Casa', mans: 'Casa', villa: 'Casa', apart: 'Apartamento', cobertura: 'Apartamento', penthouse: 'Apartamento', studio: 'Apartamento', estudio: 'Apartamento', 'شقة': 'Apartamento',
      comercial: 'Comercial', commercial: 'Comercial', escrit: 'Comercial', office: 'Comercial', galp: 'Comercial', resort: 'Resort',
      hotel: 'Resort', pousada: 'Resort', inn: 'Resort', terreno: 'Terreno', land: 'Terreno', fazenda: 'Terreno', farm: 'Terreno', lote: 'Terreno', 'أرض': 'Terreno' };
    for (const [chave, tipo] of Object.entries(tipos)) { if (s.includes(chave)) { f.tipo = tipo; break; } }
    const norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const locais = [...new Set(IMOVEIS.flatMap(i => [i.cidade, i.pais]))];
    const local = locais.find(l => s.includes(norm(l)));
    if (local) f.local = local;
    return f;
  }

  function buscar() {
    const f = interpretarTexto($('buscaTexto').value.trim());
    const fp = filtrosPilulas();
    if (fp.matchMin) f.matchMin = Math.max(f.matchMin || 0, fp.matchMin);
    if (fp.rentabMin) f.rentabMin = Math.max(f.rentabMin || 0, fp.rentabMin);
    if (fp.situacao) f.situacao = fp.situacao;
    if (fp.moedaForte) f.moedaForte = true;
    const catPainel = $('filtroTipo').value;
    const localPainel = $('filtroLocal').value;
    const regPainel = localPainel.startsWith('r:') ? localPainel.slice(2) : null;   // polo por região (ex.: Europa)
    // local escolhido no filtro fora do polo ativo (ex.: polo Brasil + Lisboa) → libera o polo para a busca valer
    if (localPainel && !localPainel.startsWith('x:') && destinoAtivo) {
      const casa = im => regPainel ? im.regiao === regPainel : (im.cidade === localPainel || im.pais === localPainel);
      if (!IMOVEIS.some(im => casa(im) && noDestino(im))) { selecionarDestino(null, true); return; }
    }
    if (localPainel && !localPainel.startsWith('x:') && !regPainel) f.local = localPainel;
    // Corredor em Expansão: país ainda sem ativos auditados → status + captura + sugestões no Brasil
    let corredor = vf.local.startsWith('x:') ? vf.local.slice(2) : localPainel.startsWith('x:') ? localPainel.slice(2) : null;
    if (!corredor && !f.local && DM) { const p = DM.paisNoTexto($('buscaTexto').value); if (p && !DM.habilitado(p, paisesHabilitados())) corredor = p; }
    // destino escolhido no globo sem imóveis ativos → Corredor em Expansão (alerta de interesse + oportunidades no Brasil)
    if (!corredor && destinoAtivo && destinoAtivo !== 'Europa' && DM && !DM.habilitado(destinoAtivo, paisesHabilitados())) corredor = destinoAtivo;
    if (corredor) { f.local = null; f.corredor = corredor; }

    recalcularMatch();
    listaAtual = IMOVEIS.filter(im => {
      if (!passaVitrine(im)) return false;
      if (f.corredor && im.pais !== 'Brasil') return false;
      const porPais = !!(destinoAtivo && !f.corredor);   // país escolhido no anel: mostra tudo o que está publicado nele (Comprar e Investir)
      if (!verTodos && !porPais && modo === 'comprar' && im.finalidade === 'investir') return false;
      if (!verTodos && !porPais && modo === 'investir' && im.finalidade === 'comprar') return false;
      if (porPais && !noDestino(im)) return false;
      if (f.tipo && im.tipo !== f.tipo) return false;
      if (catPainel && !GruposBusca.passa(modo, contextoEUA(), catPainel, im)) return false;
      if (f.local && im.cidade !== f.local && im.pais !== f.local) return false;
      if (regPainel && im.regiao !== regPainel) return false;
      if (f.situacao && im.situacao && im.situacao !== f.situacao) return false;
      if (f.rentabMin && im.rentabilidade < f.rentabMin) return false;
      if (f.matchMin && im.match < f.matchMin) return false;
      if (f.moedaForte && !im.moedaForte) return false;
      if (fp.spe && !/SPE|SCP/.test(im.estrategia || '')) return false;
      if (fp.permuta && !(im.condicoes || []).length) return false;
      if (fp.dd && !im.dd) return false;
      return true;
    });
    // No modo investir, ordena por rentabilidade; no comprar, por Match Score
    const ord = vf.ordem || (modo === 'investir' ? 'rent' : 'match');
    const cmp = { match: (a, b) => b.match - a.match || b.rentabilidade - a.rentabilidade, rent: (a, b) => b.rentabilidade - a.rentabilidade || b.match - a.match,
      menor: (a, b) => a.precoBRL - b.precoBRL, maior: (a, b) => b.precoBRL - a.precoBRL }[ord];
    listaAtual.sort(cmp);
    if ($('vf')) atualizarVfInfo();
    renderizarCorredor(f.corredor || null, (vf.cat && GruposBusca.legado(modo, contextoEUA(), vf.cat)) || GruposBusca.legado(modo, contextoEUA(), catPainel) || (f.tipo && DM ? DM.tipoNovo(f.tipo) : ''));
    rotularSugestoes(f.corredor || null);
    renderizarCarrossel(listaAtual);
    if (window.GloboWG && GloboWG.definirImoveis) GloboWG.definirImoveis(listaAtual);
    $('trilho').scrollTo({ left: 0 });
  }

  // país do anel sem imóveis: a faixa de cima diz que são sugestões no Brasil (não imóveis daquele país)
  const ROT_SUG = { pt: p => p + ': ainda sem imóveis · Sugestões no Brasil', en: p => p + ': no properties yet · Suggestions in Brazil', es: p => p + ': aún sin inmuebles · Sugerencias en Brasil', ar: p => p + ': لا عقارات بعد · اقتراحات في البرازيل' };
  function rotularSugestoes(pais) {
    const cab = document.querySelector('.vw-cab span'), tit = document.querySelector('.vitrine-topo h2, [data-i18n="vitrineTitulo"]');
    const txt = pais && DM ? (ROT_SUG[idioma] || ROT_SUG.pt)(DM.nomePais(pais, idioma)) : null;
    if (cab) cab.textContent = txt || t('validadosT');
    if (tit) tit.textContent = txt || t('vitrineTitulo');
  }
  function limparFiltros() {
    pilulas.clear(); marcarPilulas();
    $('buscaTexto').value = ''; $('filtroTipo').value = ''; $('filtroLocal').value = ''; if (window.WinLocal) WinLocal.atualizar($('filtroLocal'));
    Object.assign(vf, VF_LIMPO); preencherVitrineFiltros();
    selecionarRegiao(null);
  }

  // ---------- Polos ----------
  // ---------- Destinos: anel (polos) e países do globo — título dinâmico e panorama por país ----------
  const PW = window.POLOS_WG;
  const uiP = k => (PW.UI[idioma] || PW.UI.pt)[k];
  const nomeDest = id => id === 'Europa' ? t('europa') : (DM ? DM.nomePais(id, idioma) : id);
  const noDestino = im => destinoAtivo === 'Europa' ? im.regiao === 'europa' : im.pais === destinoAtivo;
  const rotulosAnel = () => ['Brasil', 'EUA', 'Arábia Saudita', 'Índia', 'Europa', 'Japão']
    .map(id => id === 'EUA' && idioma === 'pt' ? 'Estados Unidos' : nomeDest(id)).map(s => s.toUpperCase());
  // rodapé: um link por polo do anel → leva ao "Invista no/na …" daquele polo
  function renderizarRodapePolos() {
    const el = $('rodapePolos'); if (!el) return;
    el.innerHTML = ['brasil', 'eua', 'europa', 'arabia', 'india', 'japao'].map(r => PW.POLO_DESTINO[r]).filter(Boolean)
      .map(id => `<button type="button" data-polo-dest="${esc(id)}">${esc(nomeDest(id))}</button>`).join('');
    // redes sociais e e-mail: por enquanto só o texto. Quando a diretoria enviar, é só preencher o endereço abaixo (vazio = fica só texto).
    const REDES = [['Instagram', ''], ['LinkedIn', ''], ['YouTube', ''], ['Facebook', ''], ['WhatsApp', '']], EMAIL = '';
    const lr = $('rodapeRedes');
    if (lr) lr.innerHTML = REDES.map(([n, u]) => `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>` : `<span>${esc(n)}</span>`}</li>`).join('')
      + (EMAIL ? `<li><a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a></li>` : '');
    const ano = $('rodapeAno'); if (ano) ano.textContent = new Date().getFullYear();
  }
  function selecionarRegiao(regiao) {          // clique num polo do anel
    const id = regiao ? PW.POLO_DESTINO[regiao] : null;
    selecionarDestino(id && destinoAtivo === id ? null : id);
  }
  // clique no anel / país / chip com o título fora da tela (página rolada para baixo): volta a mostrar o título
  function mostrarTitulo() { setTimeout(rolarAteTitulo, 80); }   // depois do layout novo (chips da Europa, corredor)
  function rolarAteTitulo() {
    const el = $('tituloDestino'); if (!el) return;
    const topo = $('topo'), alt = topo ? topo.getBoundingClientRect().bottom : 0;
    const r = (el.closest('h1, h2') || el).getBoundingClientRect();
    if (r.top >= alt + 4 && r.bottom <= innerHeight) return;
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, scrollY + r.top - alt - 12), behavior: calmo ? 'auto' : 'smooth' });
  }
  function selecionarDestinoClique(id) { selecionarDestino(id); mostrarTitulo(); }
  function selecionarDestino(id, semFoco) {
    const d = id ? PW.destino(id) : null;
    destinoAtivo = d ? d.id : null;
    regiaoAtiva = d ? d.regiao : null;
    if (window.GruposBusca) preencherCategorias();   // EUA troca as tipologias do seletor
    document.querySelectorAll('.polo').forEach(b => {
      const on = b.dataset.regiao === regiaoAtiva;
      b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on);
    });
    escreverTitulo();
    renderizarPanorama();
    renderizarPolosAnel();
    renderizarSubEuropa();
    renderizarFiltroPolo();
    atualizarRadar();
    if (d && window.GloboWG && !semFoco) {
      const polo = Object.keys(PW.POLO_DESTINO).find(k => PW.POLO_DESTINO[k] === d.id);
      if (polo) GloboWG.focarRegiao(polo); else if (d.c && GloboWG.focarPonto) GloboWG.focarPonto(d.c[0], d.c[1]);
    }
    buscar();
  }
  // título: "Invista no Brasil" na abertura; "Invista em/na [Destino]" depois do clique (subtítulo fixo)
  function escreverTitulo() {
    const d = PW.destino(destinoAtivo || 'Brasil'), el = $('tituloDestino');
    if (!el || !d) return;
    el.textContent = uiP('invista') + ' ' + (d.tit[idioma] || d.tit.pt);
    const b = document.querySelector('.hero h1 .bandeira');
    if (b) { b.innerHTML = PW.BANDEIRAS[d.band]; b.setAttribute('viewBox', '0 0 28 20'); b.setAttribute('aria-label', nomeDest(d.id)); }
  }
  // painel embaixo do globo: "Panorama do Polo — X" + números com fonte (ou Premissa) + frase da tese
  function tagsDoDestino() { const d = PW.destino(destinoAtivo || 'Brasil'); return (d && PW.TAGS[d.tags]) || []; }
  function renderizarPanorama() {
    const d = PW.destino(destinoAtivo || 'Brasil'); if (!d || !$('poloRotulo')) return;
    const base = d.tags === 'europa' && d.id !== 'Europa' ? 'Europa' : d.id;
    $('poloRotulo').textContent = `${uiP('panorama')} — ${nomeDest(base)}`;
    $('poloTese').textContent = uiP('tese');
    $('globoDica').textContent = uiP(window.matchMedia('(hover: hover)').matches ? 'dicaWeb' : 'dicaToque');
    tagIdx = 0; proximaMicrotag();
  }
  // botões abaixo do globo: os mesmos nomes do anel (quem não quer esperar o país passar clica aqui)
  function renderizarPolosAnel() {
    const el = $('polosAnel'); if (!el) return;
    const atual = (() => { const d = PW.destino(destinoAtivo || 'Brasil'); return d && d.regiao === 'europa' ? 'Europa' : (d ? d.id : 'Brasil'); })();
    el.innerHTML = ['Brasil', 'EUA', 'Arábia Saudita', 'Índia', 'Europa', 'Japão'].map(id => {
      const x = PW.destino(id); if (!x) return '';
      const nome = id === 'EUA' && idioma === 'pt' ? 'Estados Unidos' : nomeDest(id);
      const curto = ({ 'EUA': { pt: 'EUA', en: 'USA', es: 'EEUU' }, 'Arábia Saudita': { pt: 'Arábia', en: 'Saudi', es: 'Arabia' } }[id] || {})[idioma] || nome;
      return `<button type="button" data-anel="${esc(id)}" data-curto="${esc(curto)}" aria-label="${esc(nome)}" class="${id === atual ? 'ativo' : ''}" aria-pressed="${id === atual}"><svg viewBox="0 0 28 20" aria-hidden="true">${PW.BANDEIRAS[x.band]}</svg>${esc(nome)}</button>`;
    }).join('');
    el.querySelectorAll('[data-anel]').forEach(b => b.addEventListener('click', () => selecionarDestinoClique(b.dataset.anel)));
  }
  function renderizarSubEuropa() {
    const el = $('subEuropa'); if (!el) return;
    const d = destinoAtivo && PW.destino(destinoAtivo);
    document.body.classList.toggle('com-sub-europa', !!(d && d.regiao === 'europa'));
    if (!d || d.regiao !== 'europa') { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `<span>${esc(uiP('europaSub'))}</span>` + PW.EUROPA.map(id => {
      const x = PW.destino(id);
      return `<button type="button" data-destino="${esc(id)}" class="${id === destinoAtivo ? 'ativo' : ''}" aria-pressed="${id === destinoAtivo}"><svg viewBox="0 0 28 20" aria-hidden="true">${PW.BANDEIRAS[x.band]}</svg>${esc(nomeDest(id))}</button>`;
    }).join('');
    el.querySelectorAll('[data-destino]').forEach(b => b.addEventListener('click', () => selecionarDestinoClique(b.dataset.destino === destinoAtivo ? 'Europa' : b.dataset.destino)));
  }
  // painel embaixo do globo: yield médio e volume dos ativos do polo (ou de todos)
  function compacto(v, cur) {
    const s = cur === 'USD' ? 'US$ ' : cur === 'BRL' ? 'R$ ' : '';
    if (v >= 1e9) return s + num(v / 1e9, 1) + 'B';
    if (v >= 1e6) return s + num(v / 1e6, 1) + 'M';
    if (v >= 1e3) return s + num(v / 1e3, 0) + 'K';
    return s + num(v, 0);
  }
  function atualizarRadar() {
    if (!$('radar')) return;
    const lista = IMOVEIS.filter(im => !destinoAtivo || noDestino(im));
    const ym = lista.length ? lista.reduce((s, im) => s + im.rentabilidade, 0) / lista.length : 0;
    const cap = lista.reduce((s, im) => s + im.precoBRL, 0) / cotacoes.USDBRL.valor;
    $('radarNome').textContent = destinoAtivo ? `${nomeDest(destinoAtivo)} · ${lista.length} ${t('ativosN')}` : t('visaoGlobal');
    $('radarYield').textContent = `${num(ym, 1)}% ${t('aa')}`;
    $('radarCap').textContent = compacto(cap, 'USD');
    const r = $('radar'); r.classList.remove('pulso'); void r.offsetWidth; r.classList.add('pulso');
  }
  function renderizarFiltroPolo() {
    const el = $('filtroPolo');
    if (!destinoAtivo) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `${t('filtroPolo')} <b>${esc(nomeDest(destinoAtivo))}</b><button type="button" aria-label="${t('limpar')}">×</button>`;
    el.querySelector('button').addEventListener('click', () => selecionarDestino(null));
  }

  // ---------- Busca por voz (recurso do próprio navegador) ----------
  function configurarMicrofone() {
    const btn = $('btnMicrofone');
    const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;
    btn.addEventListener('click', () => {
      if (!Reconhecimento) { toast(t('semVoz')); return; }
      const rec = new Reconhecimento();
      rec.lang = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-SA' }[idioma];
      rec.onstart = () => { btn.classList.add('gravando'); toast(t('ouvindo')); };
      rec.onend = () => btn.classList.remove('gravando');
      rec.onerror = () => toast(t('erroVoz'));
      rec.onresult = e => { $('buscaTexto').value = e.results[0][0].transcript; buscar(); };
      try { rec.start(); } catch (_) { toast(t('erroVoz')); }
    });
  }

  // ---------- Painel Comprar / Investir (abre ao clicar; a tela inicial fica limpa) ----------
  let painelOrigem = null;
  function sincronizarModo() {
    document.querySelectorAll('.modo').forEach(x => x.classList.toggle('ativo', x.dataset.modo === modo && !$('painelBusca').hidden));
    const bp = $('btnPreditiva');
    if (bp) { bp.classList.toggle('ativo', modo === 'investir'); bp.setAttribute('aria-pressed', modo === 'investir'); }
  }
  function textosPainel() {
    $('painelTitulo').textContent = GruposBusca.copy(modo, 'titulo', idioma);
    $('painelSub').textContent = GruposBusca.copy(modo, 'sub', idioma);
    $('painelBusca').dataset.modo = modo;
    document.querySelectorAll('.pn-modo').forEach(x => { const on = x.dataset.pn === modo; x.classList.toggle('ativo', on); x.setAttribute('aria-pressed', on); });
    pilulas.clear(); marcarPilulas();
    preencherCategorias(); chipsPlaceholderModo();
  }
  function abrirPainel(m, origem) {
    modo = m; painelOrigem = origem || null;
    textosPainel();
    $('painelBusca').hidden = false;
    document.body.classList.add('painel-aberto');
    sincronizarModo();
    buscar();
    setTimeout(() => $('filtroLocal').focus(), 60);
  }
  document.querySelectorAll('.pn-modo').forEach(x => x.addEventListener('click', () => { if (modo === x.dataset.pn) return; modo = x.dataset.pn; textosPainel(); sincronizarModo(); buscar(); }));
  function fecharPainel() {
    $('painelBusca').hidden = true;
    document.body.classList.remove('painel-aberto');
    sincronizarModo();
    if (painelOrigem) painelOrigem.focus({ preventScroll: true });
  }

  // ---------- Micro-tags macroeconômicas (embaixo dos polos, trocando suavemente) ----------
  let tagIdx = 0, tagTimer = null, tagRetoma = null;
  function escreverMicrotag() {
    const el = $('microtag'); if (!el) return;
    const lista = tagsDoDestino(), fonte = el.querySelector('.mt-fonte'), grupo = el.querySelector('.mt-grupo');
    if (!lista.length) {
      el.querySelector('b').textContent = ''; el.querySelector('span').textContent = uiP('semDados');
      if (fonte) fonte.innerHTML = ''; if (grupo) grupo.textContent = ''; return;
    }
    const m = lista[tagIdx % lista.length];
    el.querySelector('b').textContent = PW.fmt(m.v, idioma);
    el.querySelector('span').textContent = m.t[idioma] || m.t.pt;
    if (grupo) grupo.textContent = m.extra ? uiP('extra') : '';
    if (fonte) fonte.innerHTML = m.premissa
      ? `<i class="mt-prem">${esc(uiP('premissa'))}</i>${m.f ? ' · ' + esc(uiP('fonte')) + ': ' + esc(PW.fonte(m.f, idioma)) : ''}`
      : (m.f ? esc(uiP('fonte')) + ': ' + esc(PW.fonte(m.f, idioma)) : '');
  }
  function proximaMicrotag() {
    const el = $('microtag'); if (!el) return;
    escreverMicrotag(); el.classList.add('visivel');
    clearInterval(tagTimer);
    tagTimer = setInterval(() => {
      el.classList.remove('visivel');
      setTimeout(() => { tagIdx++; escreverMicrotag(); el.classList.add('visivel'); }, 600);
    }, 5200);
  }

  // ---------- Manchete trocando (título da Home) — desligada pela diretoria (título fixo) ----------
  // cada palavra entra subindo e saindo do desfoque, uma depois da outra; sai desfocando para cima
  let mIdx = 0, mTimer = null;
  const palavras = (txt, base) => txt.split(/\s+/).filter(Boolean)
    .map((w, i) => `<span class="w" style="--d:${(base + i * 55)}ms">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ');
  function escreverManchete() {
    const el = $('manchete'); if (!el) return;
    const m = MANCHETES[mIdx % MANCHETES.length];
    const tit = (m.vk ? t(m.vk) : m.valor) || t(m.titulo), sub = m.sub ? t(m.sub) : '';
    const nTit = tit.split(/\s+/).length;
    el.querySelector('.m-titulo').innerHTML = palavras(tit, 0);
    el.querySelector('.m-sub').innerHTML = sub ? palavras(sub, 180 + nTit * 70) : '';
    el.querySelector('.m-fonte').textContent = m.fonte ? t(m.fonte) : '';
    el.classList.toggle('numero', !!m.valor);
    el.classList.toggle('pequeno', !!m.pequeno);
  }
  function proximaManchete(primeira) {
    const el = $('manchete'); if (!el) return;
    clearTimeout(mTimer);
    const trocar = () => {
      if (!primeira) mIdx++;
      escreverManchete();
      el.classList.remove('saindo');
      void el.offsetWidth;
      el.classList.add('entrando');
      mTimer = setTimeout(() => {
        el.classList.remove('entrando'); el.classList.add('saindo');
        mTimer = setTimeout(() => proximaManchete(false), 700);
      }, mIdx % MANCHETES.length === 0 ? 7000 : 5500);
    };
    trocar();
  }

  // ---------- Micro-legendas (0,7s entra · 5s fica · 0,7s sai · 3s intervalo) ----------
  const ENTRA = 700, FICA = 5000, SAI = 700, INTERVALO = 3000;
  let legendaIdx = 0, legendaAtual = null;
  function escreverLegenda() {
    const el = $('legenda'), item = legendaAtual;
    if (!el || !item) return;
    el.querySelector('.legenda-valor').innerHTML = item.valor
      ? `<strong>${item.vk ? t(item.vk) : item.valor}</strong> ${t(item.texto)}` : t(item.texto);
    el.querySelector('.legenda-fonte').textContent = item.fonte ? t(item.fonte) : '';
  }
  function proximaLegenda() {
    const el = $('legenda');
    legendaAtual = LEGENDAS[legendaIdx % LEGENDAS.length];
    legendaIdx++;
    escreverLegenda();
    requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => el.classList.remove('on'), ENTRA + FICA);
    setTimeout(proximaLegenda, ENTRA + FICA + SAI + INTERVALO);
  }

  // ---------- Ecossistema ----------
  let camadaAberta = -1;
  function renderizarEcossistema() {
    const camadas = [
      ['c1', [['c1a', 'ativo'], ['c1b', 'ativo'], ['c1c', 'demo'], ['c1d', 'demo']]],
      ['c2', [['c2a', 'sandbox'], ['c2b', 'demo'], ['c2c', 'ativo']]],
      ['c3', [['c3a', 'sandbox'], ['c3b', 'sandbox'], ['c3c', 'ativo'], ['c3d', 'fase2'], ['c3e', 'fase2']]],
      ['c4', [['c4a', 'demo'], ['c4b', 'demo'], ['c4c', 'fase2']]]
    ];
    const rotulo = { ativo: 'st_ativo', sandbox: 'st_sandbox', demo: 'st_demo', fase2: 'st_fase2' };
    const CHEV = '<svg class="camada-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    $('camadas').innerHTML = camadas.map(([nome, itens], i) => `
      <li class="camada${camadaAberta === i ? ' aberta' : ''}">
        <button type="button" class="camada-cab" aria-expanded="${camadaAberta === i}" aria-controls="camada${i}" data-camada-i="${i}">
          <span class="camada-num">0${i + 1}</span>
          <span class="camada-titulo">${t(nome)}</span>
          <span class="camada-prev">${itens.map(([k]) => esc(t(k))).join('<i>·</i>')}</span>
          ${CHEV}
        </button>
        <div class="camada-corpo" id="camada${i}" role="region" aria-label="${esc(t(nome))}">
          <div class="camada-dentro"><div class="camada-itens">${itens.map(([k]) => `
            <div class="item"><b>${t(k)}</b><p>${t(k + '_d')}</p></div>`).join('')}
          </div></div>
        </div>
      </li>`).join('');
  }
  // abre um pilar por vez (menu sanfona)
  function alternarCamada(i) {
    camadaAberta = camadaAberta === i ? -1 : i;
    document.querySelectorAll('#camadas .camada').forEach((li, k) => {
      const ab = k === camadaAberta;
      li.classList.toggle('aberta', ab);
      li.querySelector('.camada-cab').setAttribute('aria-expanded', ab);
    });
  }

  // ---------- Trilha sonora (desligada por padrão, sem autoplay) ----------
  let audio = null, tocando = false;
  function criarAudio() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const mestre = ctx.createGain(); mestre.gain.value = 0;
    const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 850; filtro.Q.value = 0.3;
    filtro.connect(mestre); mestre.connect(ctx.destination);
    [110, 164.81, 196, 246.94, 329.63].forEach((f, i) => {
      [-4, 4].forEach(d => {
        const o = ctx.createOscillator(); o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = d;
        const g = ctx.createGain(); g.gain.value = i === 0 ? 0.22 : 0.075;
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.023;
        const lg = ctx.createGain(); lg.gain.value = 0.035; lfo.connect(lg); lg.connect(g.gain);
        o.connect(g); g.connect(filtro); o.start(); lfo.start();
      });
    });
    return { ctx, mestre };
  }
  function atualizarBotaoSom() {
    const b = $('btnSom');
    b.setAttribute('aria-pressed', tocando);
    b.setAttribute('aria-label', tocando ? t('somDesligar') : t('somLigar'));
    b.title = b.getAttribute('aria-label');
  }
  async function alternarSom() {
    try {
      if (!audio) audio = criarAudio();
      if (audio.ctx.state === 'suspended') await audio.ctx.resume();
    } catch (_) { return; }
    tocando = !tocando;
    const agora = audio.ctx.currentTime, g = audio.mestre.gain;
    g.cancelScheduledValues(agora); g.setValueAtTime(g.value, agora);
    g.linearRampToValueAtTime(tocando ? 0.06 : 0, agora + 1.2);
    atualizarBotaoSom();
  }

  // ---------- Globo ----------
  function iniciarGlobo() {
    const canvas = $('globo');
    if (!window.THREE || !window.GloboWG) return;
    const tip = $('globoTip');
    const ok = GloboWG.iniciar(canvas, {
      texturaDia: window.GLOBO_DIA || 'assets/globo-dia.jpg',
      texturaDados: window.GLOBO_DADOS || 'assets/globo-dados.jpg',
      aoPronto: () => { if (aberturaAtiva) rodarAbertura(); },
      rotulos: ['BRASIL', 'ESTADOS UNIDOS', 'ARÁBIA SAUDITA', 'ÍNDIA', 'EUROPA', 'JAPÃO'],
      aoClicarImovel: im => abrirExplorador(im.id),
      aoClicarPolo: regiao => { selecionarRegiao(regiao); mostrarTitulo(); },
      aoClicarPais: id => selecionarDestinoClique(destinoAtivo === id ? null : id),
      paisEm: (lat, lng) => PW.paisEm(lat, lng),
      // etiqueta flutuante junto ao cursor: dourada no anel (selecionar polo), azul no globo (ver o país) — o título só muda no clique
      aoPassar: (d, x, y) => {
        if (!d) { tip.hidden = true; return; }
        if (d.imovel) {
          tip.className = 'globo-tip';
          tip.innerHTML = `<b>${esc(tituloDe(d.imovel))}</b><span>${esc(d.imovel.cidade)} · </span><em>Match ${d.imovel.match}%</em>`;
        } else if (d.regiao) {
          const id = PW.POLO_DESTINO[d.regiao]; if (!id) { tip.hidden = true; return; }
          tip.className = 'globo-tip tip-anel';
          tip.innerHTML = `<b><i>◎</i> ${esc(nomeDest(id))}</b><span>${esc(uiP('tipAnel'))}</span>`;
        } else if (d.pais) {
          const x2 = PW.destino(d.pais);
          tip.className = 'globo-tip tip-pais';
          tip.innerHTML = `<b><svg viewBox="0 0 28 20" aria-hidden="true">${PW.BANDEIRAS[x2.band]}</svg>${esc(nomeDest(d.pais))}</b><span>${esc(uiP('tipPais'))}</span>`;
        } else { tip.hidden = true; return; }
        tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
      }
    });
    if (ok) GloboWG.definirImoveis(listaAtual);
  }

  // ---------- Abertura estilo vinheta ----------
  // O globo abre em tela cheia (câmera rente ao horizonte, sol nascendo), o anel chega voando e
  // fecha em volta dele; depois o globo desliza para o seu lugar na Home. Toda vez que a página abre.
  let aberturaAtiva = false;
  function querAbertura() {
    // vinheta desligada (o cliente achou poluído); para religar, troque VINHETA para true
    const VINHETA = false;
    return VINHETA && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !!window.GloboWG;
  }
  function comecarAbertura() {
    aberturaAtiva = true;
    window.scrollTo(0, 0);
    document.body.classList.add('abertura');
    const pular = () => GloboWG.pularAbertura && GloboWG.pularAbertura();
    $('pularAbertura').addEventListener('click', pular);
    window.addEventListener('keydown', e => { if (aberturaAtiva && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) pular(); });
    window.addEventListener('wheel', () => { if (aberturaAtiva) pular(); }, { passive: true });
  }
  function rodarAbertura() {
    GloboWG.abertura({ dur: 24, aoEncaixar: encaixarGlobo });
  }
  function encaixarGlobo() {
    const cv = $('globo'), r = $('globoPalco').getBoundingClientRect();
    // mesmo encaixe do CSS normal: left -8%, top -6%, largura 116%, altura 112%
    const alvo = { left: r.left - r.width * 0.08, top: r.top - r.height * 0.06, width: r.width * 1.16, height: r.height * 1.12 };
    GloboWG.acompanharTamanho(true);
    document.body.classList.add('abertura-saindo');
    const curva = '3s cubic-bezier(.45,.05,.2,1)';
    cv.style.transition = ['left', 'top', 'width', 'height', '-webkit-mask-size', 'mask-size'].map(p => p + ' ' + curva).join(', ');
    requestAnimationFrame(() => {
      cv.style.left = alvo.left + 'px'; cv.style.top = alvo.top + 'px';
      cv.style.width = alvo.width + 'px'; cv.style.height = alvo.height + 'px';
    });
    setTimeout(() => {
      document.body.classList.remove('abertura', 'abertura-saindo');
      cv.style.transition = cv.style.left = cv.style.top = cv.style.width = cv.style.height = '';
      GloboWG.acompanharTamanho(false);
      aberturaAtiva = false;
    }, 3150);
  }

  // linha "Negócios Imobiliários Internacionais": nunca mais larga que WINVESTOR.GLOBAL (cabe no iPhone SE sem empurrar o menu)
  function ajustarMarcaSub() {
    const el = document.querySelector('.marca-sub'), m = document.querySelector('.marca-texto');
    if (!el || !m) return;
    el.style.fontSize = '';
    const alvo = m.getBoundingClientRect().width, w = el.scrollWidth;
    if (alvo && w > alvo) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * alvo / w).toFixed(2) + 'px';
  }
  window.addEventListener('resize', ajustarMarcaSub);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarMarcaSub);

  // ---------- Inicialização ----------
  function iniciar() {
    ajustarMarcaSub();
    // seletor de idioma também no menu do celular
    const nav = $('nav'), mob = document.createElement('div');
    mob.className = 'idiomas-mobile';
    mob.innerHTML = ['pt', 'en', 'es', 'ar'].map(l => `<button type="button" data-lang="${l}">${l.toUpperCase()}</button>`).join('');
    nav.appendChild(mob);
    document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => aplicarIdioma(b.dataset.lang)));
    // celular: seletor de idioma no cabeçalho, ao lado do menu (fora do menu hambúrguer)
    const imA = $('imAtual'), imL = $('imLista');
    const imFechar = () => { imL.hidden = true; imA.setAttribute('aria-expanded', 'false'); };
    imA.addEventListener('click', e => {
      e.stopPropagation(); const abrir = imL.hidden; imL.hidden = !abrir; imA.setAttribute('aria-expanded', String(abrir));
      if (abrir) { $('nav').classList.remove('aberto'); $('btnMenu').setAttribute('aria-expanded', 'false'); }
    });
    imL.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { imFechar(); imA.focus(); }));
    document.addEventListener('click', e => { if (!e.target.closest('#idiomaMob')) imFechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !imL.hidden) { imFechar(); imA.focus(); } });
    $('btnMenu').addEventListener('click', imFechar);

    document.querySelectorAll('.modo').forEach(b => b.addEventListener('click', () => (b.dataset.rotaB ? abrirRotaB(b) : abrirPainel(b.dataset.modo, b))));
    $('formBusca').addEventListener('submit', e => { e.preventDefault(); buscar(); fecharPainel(); $('oportunidades').scrollIntoView({ behavior: 'smooth' }); });
    $('painelFechar').addEventListener('click', fecharPainel);
    document.querySelectorAll('[data-abrir]').forEach(b => b.addEventListener('click', () => {
      $('nav').classList.remove('aberto'); $('btnMenu').setAttribute('aria-expanded', 'false');
      abrirPainel(b.dataset.abrir, $('btnMenu'));
    }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('painelBusca').hidden) fecharPainel(); });
    if ($('btnVerTodos')) $('btnVerTodos').addEventListener('click', e => { verTodos = !verTodos; e.currentTarget.setAttribute('aria-pressed', verTodos); e.currentTarget.classList.toggle('ativo', verTodos); buscar(); });
    $('btnPreditiva').addEventListener('click', () => { modo = modo === 'investir' ? 'comprar' : 'investir'; sincronizarModo(); if (!$('painelBusca').hidden) textosPainel(); else preencherCategorias(); buscar(); });
    $('filtroTipo').addEventListener('change', buscar);
    $('filtroLocal').addEventListener('change', () => { if (window.GruposBusca) preencherCategorias(); buscar(); });
    document.querySelectorAll('.sug[data-sug]').forEach((b, i) => b.addEventListener('click', () => { pilulas.has(i) ? pilulas.delete(i) : pilulas.add(i); marcarPilulas(); buscar(); }));
    $('sugLimpar').addEventListener('click', limparFiltros);
    document.querySelectorAll('.polo').forEach(b => b.addEventListener('click', () => selecionarRegiao(regiaoAtiva === b.dataset.regiao ? null : b.dataset.regiao)));
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-polo-dest]'); if (!b) return;
      selecionarDestino(b.dataset.poloDest); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.demo === 'anunciar' && window.Anunciar) return Anunciar.abrir();
      if (b.dataset.demo === 'mapear' && window.Mapear) return Mapear.abrir();
      avisoDemo(t(b.dataset.demo));
    }));
    $('setaEsq').addEventListener('click', () => rolarCarrossel(-1));
    $('setaDir').addEventListener('click', () => rolarCarrossel(1));
    $('modalFechar').addEventListener('click', fecharDetalhes);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) fecharDetalhes(); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (!$('jornada').hidden) fecharJornada();
      else if (!$('explorador').hidden) fecharExplorador();
    });
    $('jFechar').addEventListener('click', fecharJornada);
    $('jVoltar').addEventListener('click', () => { if (J && J.passo > 0) { J.passo--; renderizarJornada(); } });
    $('jAvancar').addEventListener('click', () => {
      if (!J || !J.feito[J.passo]) return;
      if (J.passo < PASSOS_J.length - 1) { J.passo++; renderizarJornada(); $('jCorpo').scrollTop = 0; }
      else { fecharJornada(); toast(t('cartOk')); }
    });
    $('mapaVoltar').addEventListener('click', fecharExplorador);
    if ($('mapaExpandir')) $('mapaExpandir').addEventListener('click', alternarExpandir);
    if ($('btnVerMapa')) $('btnVerMapa').addEventListener('click', abrirBuscaNoMapa);
    $('mapaPainel').addEventListener('click', e => { if (e.target.closest('[data-voltar-lista]')) voltarParaLista(); });
    window.addEventListener('resize', () => { if (mapa && !$('explorador').hidden) setTimeout(() => mapa.invalidateSize(), 120); });
    document.querySelectorAll('[data-camada]').forEach(b => b.addEventListener('click', () => trocarCamada(b.dataset.camada)));
    $('camadas').addEventListener('click', e => { const b = e.target.closest('[data-camada-i]'); if (b) alternarCamada(Number(b.dataset.camadaI)); });
    $('btnSom').addEventListener('click', alternarSom);
    $('btnMenu').addEventListener('click', () => {
      const aberto = $('nav').classList.toggle('aberto');
      $('btnMenu').setAttribute('aria-expanded', aberto);
    });
    $('nav').addEventListener('click', e => { if (e.target.closest('a')) { $('nav').classList.remove('aberto'); $('btnMenu').setAttribute('aria-expanded', 'false'); } });
    window.addEventListener('scroll', () => $('topo').classList.toggle('rolado', window.scrollY > 8), { passive: true });

    configurarMicrofone();
    iniciarFiltrosVitrine();
    iniciarCorredor();
    if (querAbertura()) comecarAbertura();
    iniciarGlobo();
    let salvo = 'pt';
    // 1º acesso: idioma do navegador (pt/en/es/ar); depois vale sempre a escolha do usuário no topo. O país do globo nunca muda o idioma.
    const doNavegador = () => { try { const l = String((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase(); return TEXTOS[l] ? l : 'pt'; } catch (_) { return 'pt'; } };
    try { salvo = localStorage.getItem('wg-idioma') || doNavegador(); } catch (_) { salvo = doNavegador(); }
    aplicarIdioma(TEXTOS[salvo] ? salvo : 'pt');
    selecionarDestino('Brasil', true);      // (sem mexer no globo: ele abre girando normalmente) ao abrir ou atualizar (F5), o site sempre começa no polo Brasil
    carregarCotacoes();
    setInterval(carregarCotacoes, 60000);       // atualiza a cada 1 minuto
    proximaMicrotag();
    document.dispatchEvent(new Event('winvestor:pronto'));
  }

  // Ponte com a tela do ANUNCIAR (anunciar.js): anúncio aprovado entra na vitrine, no mapa e no globo
  window.WinVitrine = {
    t, toast, moeda, esc,
    get idioma() { return idioma; },
    selecionarDestino: id => selecionarDestino(id),
    // "Voltar" das seções: volta à tela inicial do Brasil (filtros limpos, destino padrão, topo da página) — igual a abrir o site
    voltarInicio() { try { if (document.body.classList.contains('com-explorador')) fecharExplorador(); limparFiltros(); selecionarDestino(null); mostrarTitulo(); } catch (e) { /* segue para o topo */ } window.scrollTo(0, 0); },
    // mobile: qualquer toque em país/globo/microfone pausa o giro automático das microtags e retoma depois
    pausarLoop(ms) { clearInterval(tagTimer); clearTimeout(tagRetoma); tagRetoma = setTimeout(proximaMicrotag, ms || 20000); },
    // comando de voz completo (áudio 6, 29/12): "hotel na cidade de São Paulo, Brasil", "fazenda em Mato Grosso, Brasil", "casa"…
    // tipo/local vêm do texto; sem país no texto, vale o país ativo no globo; sem estoque nem contexto claro → "Casas em qual país?"
    buscarTexto(txt, temPais) {
      const f = interpretarTexto(String(txt || '')), contexto = destinoAtivo || 'Brasil';
      abrirPainel('comprar'); $('buscaTexto').value = txt; buscar();
      if (!temPais && !f.local && !listaAtual.length) return { ok: false, tipo: f.tipo || null, contexto };
      return { ok: true, tipo: f.tipo || null, contexto, n: listaAtual.length };
    },
    tocarDestino: id => selecionarDestinoClique(id),   // mesmo caminho do toque no anel / país (testes)   // destino do globo (anel/país) — também usado nos testes
    // testes: abre a jornada de um imóvel já num passo (ex.: 2 = Deal Room)
    _jornadaTeste(filtro, passo) { const im = IMOVEIS.find(filtro); abrirJornada(im, 'comprar'); J.api = false; for (let i = 0; i < passo; i++) J.feito[i] = true; J.passo = passo; renderizarJornada(); return im.pais; },
    cotacoes: () => ({ USDBRL: cotacoes.USDBRL.valor, EURBRL: cotacoes.EURBRL.valor, EURUSD: cotacoes.EURUSD.valor, GBPBRL: cotacoes.GBPBRL.valor, JPYBRL: cotacoes.JPYBRL.valor, SARBRL: cotacoes.SARBRL.valor, INRBRL: cotacoes.INRBRL.valor }),
    publicar(im) {
      const i = IMOVEIS.findIndex(x => x.id === im.id);
      if (i >= 0) IMOVEIS.splice(i, 1, im); else IMOVEIS.unshift(im);
      if (mapa && !marcadores[im.id]) {
        const m = L.marker(posAprox(im), { icon: iconePino(false), keyboard: true, title: `${tituloDe(im)} · ${im.cidade}` }).addTo(mapa);
        m.on('click', () => selecionarNoMapa(im.id, true)); marcadores[im.id] = m;
      }
      preencherFiltros(); buscar();
    },
    retirar(id) {
      const i = IMOVEIS.findIndex(x => x.id === id); if (i < 0) return;
      IMOVEIS.splice(i, 1);
      if (mapa && marcadores[id]) { mapa.removeLayer(marcadores[id]); delete marcadores[id]; }
      buscar();
    },
    abrirImovel(id) { if (IMOVEIS.some(x => x.id === id)) abrirExplorador(id); },
    // { pais, tipo } → filtra a vitrine e rola até ela (usado pelo Mapear Demanda)
    filtrar(o) {
      o = o || {};
      $('buscaTexto').value = ''; $('filtroLocal').value = '';
      vf.local = o.pais && IMOVEIS.some(i => i.pais === o.pais) ? o.pais : '';
      const kat = DM && o.tipo ? 'k_' + ({ residencial: 'c_res', comercial: 'c_com', industrial: 'c_ind', agro: 'c_rur' }[DM.tipoNovo(o.tipo)] || '') : '';
      vf.cat = window.GruposBusca && GruposBusca.estrutura(modo, contextoEUA(), idioma).some(g => g.itens.some(i => i.id === kat)) ? kat : ''; vf.sub = ''; vf.mob = '';
      preencherVitrineFiltros(); buscar();
      $('oportunidades').scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Com o servidor Node rodando, os imóveis e favoritos vêm da API; sem ele, ficam os dados locais.
  let favoritos = new Set();
  async function partida() {
    try {
      if (window.WinAPI && await WinAPI.iniciar()) {
        const d = await WinAPI.req('GET', '/api/imoveis');
        if (d.imoveis && d.imoveis.length) { IMOVEIS.splice(0, IMOVEIS.length, ...d.imoveis); listaAtual = [...IMOVEIS]; }
        if (WinAPI.usuario) favoritos = new Set((await WinAPI.req('GET', '/api/favoritos')).favoritos);
        if (WinAPI.usuario && WinAPI.usuario.preferencias && !MT.perfilVazio(WinAPI.usuario.preferencias)) perfilMatch = MT.limparPerfil(WinAPI.usuario.preferencias);
      }
    } catch (_) { /* segue com os dados locais */ }
    iniciar();
  }
  // Conta no topo (conta-topo.js): ao entrar/sair, traz favoritos e Perfil de Afinidade da conta; "Ativos Salvos" mostra só os favoritos
  document.addEventListener('winvestor:conta', async e => {
    const u = e.detail && e.detail.usuario;
    try {
      if (u && window.WinAPI && WinAPI.online) {
        favoritos = new Set((await WinAPI.req('GET', '/api/favoritos')).favoritos);
        const pr = u.preferencias;
        if (pr && !MT.perfilVazio(pr)) { perfilMatch = MT.limparPerfil(pr); try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfilMatch)); } catch (_) {} }
        else if (u.perfil !== 'auditor' && !MT.perfilVazio(perfilMatch)) { const r = await WinAPI.req('PUT', '/api/auth/preferencias', perfilMatch); if (r && r.usuario) WinAPI.atualizarUsuario(r.usuario); }
      } else if (!u) favoritos = new Set();
    } catch (_) { /* segue com o que há no navegador */ }
    recalcularMatch(); atualizarVfInfo(); buscar(); renderizarCarrossel(listaAtual);
  });
  document.addEventListener('winvestor:salvos', e => {
    const d = e.detail || {}, l = IMOVEIS.filter(im => favoritos.has(im.id));
    if (!l.length) return toast(d.vazio || '');
    renderizarCarrossel(l); toast(l.length + ' ' + (d.n || ''));
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', partida);
  else partida();
})();

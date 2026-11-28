// =====================================================
// WINVESTOR.GLOBAL — HOME (MVP front-end)
// =====================================================
(function () {
  let idioma = 'pt';
  let modo = 'comprar';              // "comprar" ou "investir"
  let regiaoAtiva = null;            // polo selecionado no globo
  let cotacoes = JSON.parse(JSON.stringify(COTACOES_PADRAO));
  let cotacoesAoVivo = false;
  let listaAtual = [...IMOVEIS];

  const $ = id => document.getElementById(id);
  const t = chave => (TEXTOS[idioma] && TEXTOS[idioma][chave]) || TEXTOS.pt[chave] || chave;
  const tituloDe = im => im.titulo[idioma] || im.titulo.pt;
  const LOCALE = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' };

  // ---------- Utilidades ----------
  function moeda(valor, cod, compacto) {
    const loc = { BRL: 'pt-BR', USD: 'en-US', EUR: 'de-DE' }[cod];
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
    japao:  ['#2a0f18', '#5c1f33', '#ffb3c1']
  };
  // Cena noturna gerada por tipo de imóvel (determinística pelo id)
  function arte(im, id) {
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
    if (window.GloboWG && GloboWG.definirRotulos) GloboWG.definirRotulos([t('brasil'), novo === 'pt' ? 'ESTADOS UNIDOS' : t('eua'), t('europa'), t('golfo'), t('japao')].map(s => s.toUpperCase()));
    try { localStorage.setItem('wg-idioma', novo); } catch (_) {}
  }

  function preencherFiltros() {
    const tipoSel = $('filtroTipo'), localSel = $('filtroLocal');
    const tipoAtual = tipoSel.value, localAtual = localSel.value;
    tipoSel.innerHTML = `<option value="">${t('tipoAtivo')}</option>` +
      ['Casa', 'Apartamento', 'Comercial', 'Terreno', 'Resort'].map(v => `<option value="${v}">${t(v)}</option>`).join('');
    const cidades = [...new Set(IMOVEIS.map(i => i.cidade))].sort((a, b) => a.localeCompare(b));
    localSel.innerHTML = `<option value="">${t('localizacao')}</option>` + cidades.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    tipoSel.value = tipoAtual; localSel.value = localAtual;
  }

  // ---------- Cotações (API pública e gratuita) ----------
  async function carregarCotacoes() {
    try {
      const resp = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,EUR-USD,GBP-BRL,JPY-BRL');
      if (!resp.ok) throw new Error('API indisponível');
      const dados = await resp.json();
      for (const par of ['USDBRL', 'EURBRL', 'EURUSD', 'GBPBRL', 'JPYBRL']) {
        if (dados[par]) cotacoes[par] = { valor: parseFloat(dados[par].bid), variacao: parseFloat(dados[par].pctChange) };
      }
      cotacoesAoVivo = true;
      cotacoes.hora = new Date();
    } catch (erro) {
      console.warn('Usando cotações de referência:', erro.message);
    }
    atualizarCotacoesNaTela();
  }

  function atualizarCotacoesNaTela() {
    const { USDBRL, EURBRL, EURUSD, GBPBRL } = cotacoes;
    $('dolarValor').textContent = 'R$ ' + num(USDBRL.valor, 2);
    const dv = $('dolarVar');
    dv.textContent = cotacoesAoVivo ? sinal(USDBRL.variacao) : '';
    dv.className = classeVar(USDBRL.variacao);

    const aed = { valor: USDBRL.valor / PARIDADE_USD.AED, variacao: USDBRL.variacao };
    const sar = { valor: USDBRL.valor / PARIDADE_USD.SAR, variacao: USDBRL.variacao };
    const pares = [
      ['US', 'USD', 'BR', 'BRL', USDBRL], ['EU', 'EUR', 'BR', 'BRL', EURBRL], ['EU', 'EUR', 'US', 'USD', EURUSD], ['GB', 'GBP', 'BR', 'BRL', GBPBRL],
      ['AE', 'AED', 'BR', 'BRL', aed], ['SA', 'SAR', 'BR', 'BRL', sar]
    ];
    if (cotacoes.JPYBRL) pares.push(['JP', 'JPY', 'BR', 'BRL', cotacoes.JPYBRL]);
    const itens = pares.map(([pa, a, pb, b, c]) => {
      const seta = c.variacao > 0 ? '▲' : c.variacao < 0 ? '▼' : '•';
      return `<li><b><i>${pa}</i>${a} / <i>${pb}</i>${b}</b><span>${num(c.valor, 4)}</span><em class="${classeVar(c.variacao)}">${seta} ${sinal(c.variacao)}</em></li>`;
    }).join('');
    // duas cópias para a rolagem ser contínua
    $('tickerTrilho').innerHTML = `<ul>${itens}${itens}</ul><ul aria-hidden="true">${itens}${itens}</ul>`;
    $('tickerHora').textContent = cotacoesAoVivo && cotacoes.hora
      ? `${t('atualizado')} ${cotacoes.hora.toLocaleTimeString(LOCALE[idioma], { hour: '2-digit', minute: '2-digit' })}`
      : t('referencia');
    renderizarCarrossel(listaAtual);
    atualizarRadar();
  }

  // ---------- Carrossel ----------
  function anelMatch(pct) {
    const r = 19, c = 2 * Math.PI * r, cor = pct >= 90 ? '#2fbf71' : pct >= 85 ? '#d9ae62' : '#7cc8ff';
    return `<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="${r}" stroke="rgba(255,255,255,.14)" stroke-width="3" fill="rgba(3,5,9,.65)"/>
      <circle cx="23" cy="23" r="${r}" stroke="${cor}" stroke-width="3" fill="none" stroke-dasharray="${c * pct / 100} ${c}" stroke-linecap="round"/></svg>`;
  }

  function renderizarCarrossel(lista) {
    const trilho = $('trilho'), info = $('resultadoInfo');
    if (!lista.length) {
      trilho.innerHTML = `<p class="vazio">${t('nenhum')} <button type="button" id="btnLimpar">${t('limpar')}</button></p>`;
      $('btnLimpar').addEventListener('click', limparFiltros);
      info.textContent = '';
      return;
    }
    info.textContent = `${lista.length} ${t('ativosN')}`;
    trilho.innerHTML = lista.map(im => {
      const usd = im.precoBRL / cotacoes.USDBRL.valor;
      const corMatch = im.match >= 90 ? 'alto' : im.match >= 85 ? 'medio' : 'base';
      return `
        <button type="button" class="card" data-id="${im.id}">
          <span class="card-topo">
            <span class="card-selo"><i></i>${t('validado')}</span>
            <span class="card-match ${corMatch}">MATCH <b>${im.match}%</b></span>
          </span>
          <div class="card-img">
            ${arte(im, im.id)}
            <span class="card-yield">Yield ${num(im.rentabilidade, 1)}% ${t('aa')}</span>
          </div>
          <div class="card-corpo">
            <h3>${esc(tituloDe(im))}</h3>
            <span class="card-local"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${esc(im.cidade)} · ${esc(im.pais)}</span>
            <span class="card-rodape">
              <span class="card-tipo">${t(im.tipo)}</span>
              <span class="card-valor"><b>${compacto(usd, 'USD')}</b><small>${compacto(im.precoBRL, 'BRL')}</small></span>
            </span>
          </div>
        </button>`;
    }).join('');
    trilho.querySelectorAll('.card').forEach(card => card.addEventListener('click', () => abrirDetalhes(Number(card.dataset.id))));
  }

  function rolarCarrossel(direcao) {
    const trilho = $('trilho');
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    trilho.scrollBy({ left: direcao * trilho.clientWidth * 0.8 * rtl, behavior: 'smooth' });
  }

  // ---------- Detalhes (modal) ----------
  let focoAntes = null;
  function abrirDetalhes(id) {
    const im = IMOVEIS.find(i => i.id === id);
    if (!im) return;
    const usd = im.precoBRL / cotacoes.USDBRL.valor;
    const eur = im.precoBRL / cotacoes.EURBRL.valor;
    $('modalConteudo').innerHTML = `
      <div class="modal-img">${arte(im, 'm' + im.id)}</div>
      <div class="modal-corpo">
        <h2 id="modalTitulo">${esc(tituloDe(im))}</h2>
        <p class="modal-local">${esc(im.cidade)}, ${esc(im.pais)} · ${t(im.tipo)}</p>
        <div class="modal-grade">
          <div><small>BRL · ${t('origem')}</small><b>${moeda(im.precoBRL, 'BRL')}</b></div>
          <div><small>USD</small><b>${moeda(usd, 'USD')}</b></div>
          <div><small>EUR</small><b>${moeda(eur, 'EUR')}</b></div>
          <div class="destaque"><small>${t('rentab')}</small><b>${num(im.rentabilidade, 1)}% ${t('aa')}</b></div>
          <div><small>Match Score</small><b>${im.match}%</b></div>
          <div><small>${t('selo')}</small><b>${t('validado')}</b></div>
        </div>
        <div class="modal-botoes">
          <button type="button" class="primario" data-acao="comprar">${t('comprar')}</button>
          <button type="button" class="verde" data-acao="investir">${t('investir')}</button>
          <button type="button" data-acao="simular">${t('simular')}</button>
          <button type="button" data-acao="salvar">♡ ${t('salvar')}</button>
        </div>
      </div>`;
    $('modalConteudo').querySelectorAll('[data-acao]').forEach(b => b.addEventListener('click', () => avisoDemo(b.textContent.replace('♡', '').trim())));
    focoAntes = document.activeElement;
    $('modal').hidden = false;
    $('modalFechar').focus();
    if (window.GloboWG && GloboWG.focar) GloboWG.focar(im.lat, im.lng);
  }
  function fecharDetalhes() {
    $('modal').hidden = true;
    if (focoAntes && focoAntes.focus) focoAntes.focus();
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
    if (/moeda forte|hard.?currency|moneda fuerte|dolar|dollar|euro|عملة قوية/.test(s)) f.moedaForte = true;
    const tipos = { casa: 'Casa', house: 'Casa', mans: 'Casa', villa: 'Casa', apart: 'Apartamento', cobertura: 'Apartamento', penthouse: 'Apartamento', studio: 'Apartamento', estudio: 'Apartamento', 'شقة': 'Apartamento',
      comercial: 'Comercial', commercial: 'Comercial', escrit: 'Comercial', office: 'Comercial', galp: 'Comercial', resort: 'Resort',
      terreno: 'Terreno', land: 'Terreno', fazenda: 'Terreno', farm: 'Terreno', lote: 'Terreno', 'أرض': 'Terreno' };
    for (const [chave, tipo] of Object.entries(tipos)) { if (s.includes(chave)) { f.tipo = tipo; break; } }
    const norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const locais = [...new Set(IMOVEIS.flatMap(i => [i.cidade, i.pais]))];
    const local = locais.find(l => s.includes(norm(l)));
    if (local) f.local = local;
    return f;
  }

  function buscar() {
    const f = interpretarTexto($('buscaTexto').value.trim());
    if ($('filtroTipo').value) f.tipo = $('filtroTipo').value;
    if ($('filtroLocal').value) f.local = $('filtroLocal').value;

    listaAtual = IMOVEIS.filter(im => {
      if (modo === 'comprar' && im.finalidade === 'investir') return false;
      if (modo === 'investir' && im.finalidade === 'comprar') return false;
      if (regiaoAtiva && im.regiao !== regiaoAtiva) return false;
      if (f.tipo && im.tipo !== f.tipo) return false;
      if (f.local && im.cidade !== f.local && im.pais !== f.local) return false;
      if (f.rentabMin && im.rentabilidade < f.rentabMin) return false;
      if (f.matchMin && im.match < f.matchMin) return false;
      if (f.moedaForte && !im.moedaForte) return false;
      return true;
    });
    // No modo investir, ordena por rentabilidade; no comprar, por Match Score
    listaAtual.sort((a, b) => modo === 'investir' ? b.rentabilidade - a.rentabilidade : b.match - a.match);
    renderizarCarrossel(listaAtual);
    if (window.GloboWG && GloboWG.definirImoveis) GloboWG.definirImoveis(listaAtual);
    $('trilho').scrollTo({ left: 0 });
  }

  function limparFiltros() {
    $('buscaTexto').value = ''; $('filtroTipo').value = ''; $('filtroLocal').value = '';
    selecionarRegiao(null);
  }

  // ---------- Polos ----------
  function selecionarRegiao(regiao) {
    regiaoAtiva = regiao;
    document.querySelectorAll('.polo').forEach(b => {
      const on = b.dataset.regiao === regiao;
      b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on);
    });
    renderizarFiltroPolo();
    atualizarRadar();
    if (regiao && window.GloboWG) GloboWG.focarRegiao(regiao);
    buscar();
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
    const lista = IMOVEIS.filter(im => !regiaoAtiva || im.regiao === regiaoAtiva);
    const ym = lista.length ? lista.reduce((s, im) => s + im.rentabilidade, 0) / lista.length : 0;
    const cap = lista.reduce((s, im) => s + im.precoBRL, 0) / cotacoes.USDBRL.valor;
    $('radarNome').textContent = regiaoAtiva ? `${t(regiaoAtiva)} · ${lista.length} ${t('ativosN')}` : t('visaoGlobal');
    $('radarYield').textContent = `${num(ym, 1)}% ${t('aa')}`;
    $('radarCap').textContent = compacto(cap, 'USD');
    const r = $('radar'); r.classList.remove('pulso'); void r.offsetWidth; r.classList.add('pulso');
  }
  function renderizarFiltroPolo() {
    const el = $('filtroPolo');
    if (!regiaoAtiva) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `${t('filtroPolo')} <b>${t(regiaoAtiva)}</b><button type="button" aria-label="${t('limpar')}">×</button>`;
    el.querySelector('button').addEventListener('click', () => selecionarRegiao(null));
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
    $('painelTitulo').textContent = t(modo === 'investir' ? 'painelInvestir' : 'painelComprar');
    $('painelSub').textContent = t(modo === 'investir' ? 'painelSubI' : 'painelSubC');
    $('painelBusca').dataset.modo = modo;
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
  function fecharPainel() {
    $('painelBusca').hidden = true;
    document.body.classList.remove('painel-aberto');
    sincronizarModo();
    if (painelOrigem) painelOrigem.focus({ preventScroll: true });
  }

  // ---------- Micro-tags macroeconômicas (embaixo dos polos, trocando suavemente) ----------
  let tagIdx = 0, tagTimer = null;
  const TAGS = () => MANCHETES.filter(m => m.valor);
  function escreverMicrotag() {
    const el = $('microtag'); if (!el) return;
    const lista = TAGS(), m = lista[tagIdx % lista.length];
    el.querySelector('b').textContent = m.valor;
    el.querySelector('span').textContent = t(m.sub);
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
    const tit = m.valor || t(m.titulo), sub = m.sub ? t(m.sub) : '';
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
      ? `<strong>${item.valor}</strong> ${t(item.texto)}` : t(item.texto);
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
  function renderizarEcossistema() {
    const camadas = [
      ['c1', [['c1a', 'ativo'], ['c1b', 'ativo'], ['c1c', 'demo']]],
      ['c2', [['c2a', 'sandbox'], ['c2b', 'demo'], ['c2c', 'ativo']]],
      ['c3', [['c3a', 'sandbox'], ['c3b', 'sandbox'], ['c3c', 'ativo']]],
      ['c4', [['c4a', 'demo'], ['c4b', 'demo'], ['c4c', 'fase2']]]
    ];
    const rotulo = { ativo: 'st_ativo', sandbox: 'st_sandbox', demo: 'st_demo', fase2: 'st_fase2' };
    $('camadas').innerHTML = camadas.map(([nome, itens], i) => `
      <li class="camada">
        <div class="camada-nome"><span>0${i + 1}</span>${t(nome)}</div>
        <div class="camada-itens">${itens.map(([k, st]) => `
          <div class="item"><b>${t(k)}</b></div>`).join('')}
        </div>
      </li>`).join('');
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
      rotulos: ['BRASIL', 'ESTADOS UNIDOS', 'EUROPA', 'ARÁBIA SAUDITA / DUBAI', 'JAPÃO'],
      aoClicarImovel: im => abrirDetalhes(im.id),
      aoClicarPolo: regiao => selecionarRegiao(regiaoAtiva === regiao ? null : regiao),
      aoPassarImovel: (im, x, y) => {
        if (!im) { tip.hidden = true; return; }
        tip.innerHTML = `<b>${esc(tituloDe(im))}</b><span>${esc(im.cidade)} · </span><em>Match ${im.match}%</em>`;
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

  // ---------- Inicialização ----------
  function iniciar() {
    // seletor de idioma também no menu do celular
    const nav = $('nav'), mob = document.createElement('div');
    mob.className = 'idiomas-mobile';
    mob.innerHTML = ['pt', 'en', 'es', 'ar'].map(l => `<button type="button" data-lang="${l}">${l.toUpperCase()}</button>`).join('');
    nav.appendChild(mob);
    document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => aplicarIdioma(b.dataset.lang)));

    document.querySelectorAll('.modo').forEach(b => b.addEventListener('click', () => abrirPainel(b.dataset.modo, b)));
    $('formBusca').addEventListener('submit', e => { e.preventDefault(); buscar(); fecharPainel(); $('oportunidades').scrollIntoView({ behavior: 'smooth' }); });
    $('painelFechar').addEventListener('click', fecharPainel);
    document.querySelectorAll('[data-abrir]').forEach(b => b.addEventListener('click', () => {
      $('nav').classList.remove('aberto'); $('btnMenu').setAttribute('aria-expanded', 'false');
      abrirPainel(b.dataset.abrir, $('btnMenu'));
    }));
    $('painelBusca').addEventListener('click', e => { if (e.target.id === 'painelBusca') fecharPainel(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('painelBusca').hidden) fecharPainel(); });
    $('btnPreditiva').addEventListener('click', () => { modo = modo === 'investir' ? 'comprar' : 'investir'; sincronizarModo(); buscar(); });
    $('filtroTipo').addEventListener('change', buscar);
    $('filtroLocal').addEventListener('change', buscar);
    document.querySelectorAll('.sug[data-sug]').forEach(b => b.addEventListener('click', () => { $('buscaTexto').value = b.textContent; buscar(); }));
    $('sugLimpar').addEventListener('click', limparFiltros);
    document.querySelectorAll('.polo').forEach(b => b.addEventListener('click', () => selecionarRegiao(regiaoAtiva === b.dataset.regiao ? null : b.dataset.regiao)));
    document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => avisoDemo(t(b.dataset.demo))));
    $('setaEsq').addEventListener('click', () => rolarCarrossel(-1));
    $('setaDir').addEventListener('click', () => rolarCarrossel(1));
    $('modalFechar').addEventListener('click', fecharDetalhes);
    $('modal').addEventListener('click', e => { if (e.target.id === 'modal') fecharDetalhes(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) fecharDetalhes(); });
    $('btnSom').addEventListener('click', alternarSom);
    $('btnMenu').addEventListener('click', () => {
      const aberto = $('nav').classList.toggle('aberto');
      $('btnMenu').setAttribute('aria-expanded', aberto);
    });
    $('nav').addEventListener('click', e => { if (e.target.closest('a')) { $('nav').classList.remove('aberto'); $('btnMenu').setAttribute('aria-expanded', 'false'); } });
    window.addEventListener('scroll', () => $('topo').classList.toggle('rolado', window.scrollY > 8), { passive: true });

    configurarMicrofone();
    if (querAbertura()) comecarAbertura();
    iniciarGlobo();
    let salvo = 'pt';
    try { salvo = localStorage.getItem('wg-idioma') || 'pt'; } catch (_) {}
    aplicarIdioma(TEXTOS[salvo] ? salvo : 'pt');
    buscar();
    carregarCotacoes();
    setInterval(carregarCotacoes, 60000);       // atualiza a cada 1 minuto
    proximaMicrotag();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();

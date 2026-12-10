// =====================================================
// WINVESTOR.GLOBAL — FILTRO DE LOCALIZAÇÃO (modal "Comprar imóvel" / "Investir")
// Especificação da diretoria: "Todas as localizações" no topo; polos em destaque; hierarquia Continente → País → Cidade
// (sem misturar níveis); rótulo "Cidade — UF" (Brasil) ou "Cidade — País" (exterior); só a base ativa; busca por digitação.
// O <select id="filtroLocal"> continua existindo (guarda o valor e dispara 'change'): valores = '' | cidade | país | 'r:região' | 'x:país' (corredor).
// =====================================================
(function () {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  const CONT = {
    sul: L('América do Sul', 'South America', 'América del Sur', 'أمريكا الجنوبية'),
    norte: L('América do Norte', 'North America', 'América del Norte', 'أمريكا الشمالية'),
    europa: L('Europa', 'Europe', 'Europa', 'أوروبا'),
    oriente: L('Oriente Médio', 'Middle East', 'Oriente Medio', 'الشرق الأوسط'),
    asia: L('Ásia', 'Asia', 'Asia', 'آسيا'),
    outros: L('Outros', 'Other', 'Otros', 'أخرى')
  };
  const ORDEM = ['sul', 'norte', 'europa', 'oriente', 'asia', 'outros'];
  const CONT_DE = { 'Brasil': 'sul', 'EUA': 'norte', 'Alemanha': 'europa', 'Espanha': 'europa', 'Irlanda': 'europa', 'Itália': 'europa', 'Portugal': 'europa', 'Reino Unido': 'europa', 'Suíça': 'europa', 'França': 'europa', 'EAU': 'oriente', 'Arábia Saudita': 'oriente', 'Índia': 'asia', 'Japão': 'asia' };
  const REGIAO_CONT = { brasil: 'sul', eua: 'norte', europa: 'europa', golfo: 'oriente', india: 'asia', japao: 'asia' };
  // polos estratégicos do globo (aparecem em destaque no topo)
  const POLOS = [['Brasil', 'Brasil'], ['EUA', 'EUA'], ['r:europa', 'Europa'], ['Arábia Saudita', 'Arábia Saudita'], ['Índia', 'Índia'], ['Japão', 'Japão']];
  const T = {
    todas: L('Todas as localizações', 'All locations', 'Todas las ubicaciones', 'كل المواقع'),
    polos: L('Polos em destaque', 'Featured hubs', 'Polos destacados', 'المراكز المميزة'),
    todoPais: L('todas as cidades', 'all cities', 'todas las ciudades', 'كل المدن'),
    buscar: L('Digite cidade, estado ou país', 'Type a city, state or country', 'Escriba ciudad, estado o país', 'اكتب مدينة أو ولاية أو بلدًا'),
    nada: L('Nenhuma localização encontrada.', 'No location found.', 'No se encontró ninguna ubicación.', 'لم يتم العثور على موقع.'),
    corr: L('Corredores em expansão (ainda sem ativos)', 'Expanding corridors (no assets yet)', 'Corredores en expansión (aún sin activos)', 'ممرات قيد التوسع (بلا أصول بعد)'),
    fechar: L('Fechar', 'Close', 'Cerrar', 'إغلاق')
  };
  const UF = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
  const ESTADO_EXT = { Miami: 'Flórida', Orlando: 'Flórida', 'Nova York': 'Nova York' };
  const sem = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tx = (o, i) => o[i] || o.pt;

  // estrutura da base ativa: { cont:{ pais:{ cidades:[{cidade, uf}] } } }
  function estrutura(imoveis) {
    const out = {};
    imoveis.forEach(im => {
      const c = CONT_DE[im.pais] || REGIAO_CONT[im.regiao] || 'outros';
      const p = (out[c] = out[c] || {})[im.pais] = out[c][im.pais] || { cidades: new Map() };
      if (!p.cidades.has(im.cidade)) p.cidades.set(im.cidade, im.uf || null);
    });
    return out;
  }
  // todas as linhas selecionáveis (para a busca): { v, rotulo, ctx, nivel }
  // catálogo de cidades do Brasil (capitais e polos de turismo/negócios): digitável mesmo sem ativos ainda
  const CATALOGO_BR = [["Rio Branco", "AC"], ["Maceió", "AL"], ["Macapá", "AP"], ["Manaus", "AM"], ["Parintins", "AM"], ["Salvador", "BA"], ["Porto Seguro", "BA"], ["Ilhéus", "BA"], ["Lauro de Freitas", "BA"], ["Camaçari", "BA"], ["Feira de Santana", "BA"], ["Fortaleza", "CE"], ["Jericoacoara", "CE"], ["Aquiraz", "CE"], ["Brasília", "DF"], ["Vitória", "ES"], ["Vila Velha", "ES"], ["Guarapari", "ES"], ["Serra", "ES"], ["Goiânia", "GO"], ["Anápolis", "GO"], ["Caldas Novas", "GO"], ["São Luís", "MA"], ["Cuiabá", "MT"], ["Rondonópolis", "MT"], ["Sinop", "MT"], ["Campo Grande", "MS"], ["Dourados", "MS"], ["Bonito", "MS"], ["Belo Horizonte", "MG"], ["Uberlândia", "MG"], ["Juiz de Fora", "MG"], ["Poços de Caldas", "MG"], ["Belém", "PA"], ["Santarém", "PA"], ["João Pessoa", "PB"], ["Campina Grande", "PB"], ["Cabedelo", "PB"], ["Curitiba", "PR"], ["Londrina", "PR"], ["Maringá", "PR"], ["Foz do Iguaçu", "PR"], ["Cascavel", "PR"], ["Recife", "PE"], ["Porto de Galinhas", "PE"], ["Caruaru", "PE"], ["Teresina", "PI"], ["Rio de Janeiro", "RJ"], ["Niterói", "RJ"], ["Búzios", "RJ"], ["Cabo Frio", "RJ"], ["Angra dos Reis", "RJ"], ["Paraty", "RJ"], ["Petrópolis", "RJ"], ["Natal", "RN"], ["Porto Alegre", "RS"], ["Gramado", "RS"], ["Canela", "RS"], ["Caxias do Sul", "RS"], ["Porto Velho", "RO"], ["Boa Vista", "RR"], ["Florianópolis", "SC"], ["Balneário Camboriú", "SC"], ["Itajaí", "SC"], ["Joinville", "SC"], ["Blumenau", "SC"], ["Bombinhas", "SC"], ["Itapema", "SC"], ["São Paulo", "SP"], ["Guarujá", "SP"], ["Santos", "SP"], ["São Vicente", "SP"], ["Praia Grande", "SP"], ["Ubatuba", "SP"], ["Ilhabela", "SP"], ["São Sebastião", "SP"], ["Campinas", "SP"], ["Ribeirão Preto", "SP"], ["São José dos Campos", "SP"], ["Sorocaba", "SP"], ["Jundiaí", "SP"], ["Barueri", "SP"], ["Aracaju", "SE"], ["Palmas", "TO"], ["Araguaína", "TO"]].map(([cidade, uf]) => ({ cidade, uf, pais: 'Brasil', regiao: 'brasil' }));
  function linhas(imoveis, ctx) {
    const idi = ctx.idioma, E = estrutura(imoveis.concat(CATALOGO_BR.filter(c => !imoveis.some(i => i.cidade === c.cidade)))), res = [];
    ORDEM.forEach(c => {
      if (!E[c]) return;
      Object.keys(E[c]).sort((a, b) => ctx.nomePais(a, idi).localeCompare(ctx.nomePais(b, idi))).forEach(p => {
        const pn = ctx.nomePais(p, idi);
        res.push({ v: p, rotulo: pn, ctx: tx(CONT[c], idi), nivel: 'pais', cont: c, pais: p });
        [...E[c][p].cidades.entries()].sort((a, b) => a[0].localeCompare(b[0])).forEach(([cid, uf]) => {
          const rot = p === 'Brasil' && uf ? `${cid} — ${uf}` : `${cid} — ${pn}`;
          const est = p === 'Brasil' && uf && UF[uf] ? `${UF[uf]}, ${pn}` : (ESTADO_EXT[cid] ? `${ESTADO_EXT[cid]}, ${pn}` : pn);
          res.push({ v: cid, rotulo: rot, ctx: est + ' · ' + tx(CONT[c], idi), nivel: 'cidade', cont: c, pais: p });
        });
      });
    });
    return res;
  }
  // valores existentes no <select> (para o código atual continuar lendo .value)
  function opcoesHtml(imoveis, ctx) {
    const idi = ctx.idioma, ls = linhas(imoveis, ctx), regs = [...new Set(imoveis.map(i => i.regiao))];
    let h = `<option value="">${esc(tx(T.todas, idi))}</option>`;
    h += ls.map(l => `<option value="${esc(l.v)}">${esc(l.rotulo)}</option>`).join('');
    if (imoveis.some(i => i.regiao === 'europa')) h += `<option value="r:europa">${esc(ctx.nomePais('Europa', idi))}</option>`;
    if (ctx.corredores && ctx.corredores.length) h += `<optgroup label="${esc(tx(T.corr, idi))}">${ctx.corredores.map(id => `<option value="x:${esc(id)}">${esc(ctx.nomePais(id, idi))}</option>`).join('')}</optgroup>`;
    return h;
  }

  let painel = null, atual = null;
  const rotuloDe = (sel) => { const o = sel.options[sel.selectedIndex]; return o ? o.text : ''; };

  function montar(select, imoveis, ctx) {
    const idi = ctx.idioma, todas = tx(T.todas, idi);
    const antes = select.value;
    select.innerHTML = opcoesHtml(imoveis, ctx);
    select.value = [...select.options].some(o => o.value === antes) ? antes : '';
    select.setAttribute('data-nativo', ''); select.classList.add('loc-oculto'); select.tabIndex = -1; select.setAttribute('aria-hidden', 'true');
    let btn = select.parentElement.querySelector('.loc-botao');
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'loc-botao'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
      select.parentElement.appendChild(btn);
      btn.addEventListener('click', () => abrir(select, btn));
      select.addEventListener('change', () => { btn.querySelector('span').textContent = rotuloDe(select) || todas; btn.classList.toggle('vazio', !select.value); });
    }
    select._loc = { imoveis, ctx };
    btn.innerHTML = `<span>${esc(rotuloDe(select) || todas)}</span>`;
    btn.classList.toggle('vazio', !select.value);
  }

  function criarPainel() {
    painel = document.createElement('div'); painel.className = 'loc-painel'; painel.hidden = true; painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-modal', 'true');
    painel.innerHTML = `<div class="loc-cab"><input type="search" class="loc-busca" autocomplete="off" spellcheck="false"><button type="button" class="loc-x" aria-label="Fechar">✕</button></div><div class="loc-lista" role="listbox"></div>`;
    document.body.appendChild(painel);
    const campo = painel.querySelector('.loc-busca');
    campo.addEventListener('input', () => listar(campo.value));
    painel.querySelector('.loc-x').addEventListener('click', fechar);
    painel.addEventListener('click', e => { if (e.target === painel) return fechar(); const g = e.target.closest('[data-tog]'); if (g) { const sub = g.nextElementSibling, abrir = sub.hidden; sub.hidden = !abrir; g.setAttribute('aria-expanded', abrir); if (abrir) g.scrollIntoView({ block: 'nearest' }); return; } const b = e.target.closest('[data-v]'); if (b) escolher(b.dataset.v); });
    document.addEventListener('keydown', e => {
      if (painel.hidden) return;
      if (e.key === 'Escape') { e.stopPropagation(); fechar(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const itens = [...painel.querySelectorAll('.loc-lista [data-v],.loc-lista [data-tog]')].filter(x => x.offsetParent); if (!itens.length) return; e.preventDefault();
        const i = itens.indexOf(document.activeElement), n = e.key === 'ArrowDown' ? Math.min(itens.length - 1, i + 1) : Math.max(0, i - 1);
        (i < 0 && e.key === 'ArrowUp' ? painel.querySelector('.loc-busca') : itens[n < 0 ? 0 : n]).focus();
      }
      if (e.key === 'Enter' && document.activeElement === painel.querySelector('.loc-busca')) { const p = painel.querySelector('.loc-lista [data-v]'); if (p) { e.preventDefault(); escolher(p.dataset.v); } }
    }, true);
    window.addEventListener('resize', () => { if (!painel.hidden && atual) posicionar(); });
  }
  const item = (v, rot, sub, cls, ativo) => `<button type="button" role="option" data-v="${esc(v)}" class="loc-item ${cls || ''} ${ativo ? 'ativo' : ''}" aria-selected="${!!ativo}"><b>${esc(rot)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;

  function listar(q) {
    const { imoveis, ctx } = atual.sel._loc, idi = ctx.idioma, val = atual.sel.value, lista = painel.querySelector('.loc-lista');
    const ls = linhas(imoveis, ctx), n = sem(q).trim();
    let h = '';
    if (n) {
      const ach = ls.filter(l => sem(l.rotulo + ' ' + l.ctx).includes(n) || (l.nivel === 'pais' && sem(ctx.nomePais(l.pais, idi)).includes(n)));
      const cor = (ctx.corredores || []).filter(id => sem(ctx.nomePais(id, idi)).includes(n));
      h = ach.map(l => item(l.v, l.rotulo, l.nivel === 'pais' ? tx(T.todoPais, idi) + ' · ' + l.ctx : l.ctx, l.nivel === 'pais' ? 'loc-pais' : 'loc-cidade', val === l.v)).join('');
      if (cor.length) h += `<p class="loc-grupo">${esc(tx(T.corr, idi))}</p>` + cor.map(id => item('x:' + id, ctx.nomePais(id, idi), '', 'loc-cidade', val === 'x:' + id)).join('');
      if (!h) h = `<p class="loc-nada">${esc(tx(T.nada, idi))}</p>`;
    } else {
      h += item('', tx(T.todas, idi), '', 'loc-todas', !val);
      const temPolo = POLOS.filter(([v]) => v.startsWith('r:') ? imoveis.some(i => i.regiao === v.slice(2)) : imoveis.some(i => i.pais === v));
      if (temPolo.length) h += `<p class="loc-grupo">${esc(tx(T.polos, idi))}</p><div class="loc-polos">` + temPolo.map(([v, id]) => item(v, ctx.nomePais(id, idi), '', 'loc-polo', val === v)).join('') + '</div>';
      // cada país é um menu que abre/fecha (não deixa tudo aberto); abre sozinho o país da cidade já escolhida
      const sel = ls.find(l => l.v === val && l.nivel === 'cidade'), abrirPais = sel && sel.pais;
      let cont = null, aberto = false;
      const fecha = () => { if (aberto) { h += '</div>'; aberto = false; } };
      ls.forEach(l => {
        if (l.cont !== cont) { fecha(); cont = l.cont; h += `<p class="loc-grupo">${esc(tx(CONT[cont], idi))}</p>`; }
        if (l.nivel === 'pais') {
          fecha(); const on = abrirPais === l.pais;
          h += `<button type="button" class="loc-item loc-pais loc-tog" data-tog="${esc(l.pais)}" aria-expanded="${on}"><b>${esc(l.rotulo + ' — ' + tx(T.todoPais, idi))}</b><i class="loc-seta" aria-hidden="true">▾</i></button><div class="loc-sub"${on ? '' : ' hidden'}>`;
          aberto = true;
          h += item(l.v, tx(T.todoPais, idi).replace(/^./, c => c.toUpperCase()) + ' · ' + l.rotulo, '', 'loc-cidade', val === l.v);
        } else h += item(l.v, l.rotulo, '', 'loc-cidade', val === l.v);
      });
      fecha();
      if (ctx.corredores && ctx.corredores.length) h += `<p class="loc-grupo">${esc(tx(T.corr, idi))}</p>` + ctx.corredores.map(id => item('x:' + id, ctx.nomePais(id, idi), '', 'loc-cidade', val === 'x:' + id)).join('');
    }
    lista.innerHTML = h;
  }
  function posicionar() {
    const r = atual.btn.getBoundingClientRect(), estreito = window.innerWidth <= 760;
    painel.classList.toggle('loc-folha', estreito);
    if (estreito) { painel.style.cssText = ''; return; }
    const larg = Math.max(360, r.width), esq = Math.min(Math.max(8, r.left - 14), window.innerWidth - larg - 8);
    painel.style.left = esq + 'px'; painel.style.width = larg + 'px'; painel.style.top = (r.bottom + 6) + 'px';
    painel.style.maxHeight = Math.max(240, window.innerHeight - r.bottom - 20) + 'px';
  }
  function abrir(sel, btn) {
    if (!painel) criarPainel();
    atual = { sel, btn }; const idi = sel._loc.ctx.idioma;
    painel.dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    painel.classList.toggle('loc-vf', sel.id === 'vfLocal');   // na vitrine: visual escuro e sem microfone
    painel.querySelector('.loc-busca').toggleAttribute('data-sem-mic', sel.id === 'vfLocal');
    painel.querySelector('.loc-busca').placeholder = tx(T.buscar, idi); painel.querySelector('.loc-busca').value = '';
    painel.querySelector('.loc-x').setAttribute('aria-label', tx(T.fechar, idi));
    listar(''); painel.hidden = false; document.body.classList.add('loc-aberto'); btn.setAttribute('aria-expanded', 'true'); posicionar();
    requestAnimationFrame(() => { painel.classList.add('aberto'); const at = painel.querySelector('.loc-item.ativo'); if (at) at.scrollIntoView({ block: 'nearest' }); if (window.matchMedia('(pointer: fine)').matches) painel.querySelector('.loc-busca').focus({ preventScroll: true }); });
  }
  function fechar() {
    if (!painel || painel.hidden) return;
    painel.classList.remove('aberto'); painel.hidden = true; document.body.classList.remove('loc-aberto');
    if (atual) { atual.btn.setAttribute('aria-expanded', 'false'); atual.btn.focus({ preventScroll: true }); }
  }
  function escolher(v) {
    const sel = atual.sel; fechar();
    if (sel.value === v) return;
    sel.value = v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  document.addEventListener('mousedown', e => { if (painel && !painel.hidden && !painel.contains(e.target) && !(atual && atual.btn.contains(e.target))) fechar(); });
  function atualizar(select) { const b = select && select.parentElement && select.parentElement.querySelector('.loc-botao'); if (!b || !select._loc) return; b.querySelector('span').textContent = rotuloDe(select) || tx(T.todas, select._loc.ctx.idioma); b.classList.toggle('vazio', !select.value); }
  window.WinLocal = { montar, atualizar, linhas, opcoesHtml, fechar };
})();

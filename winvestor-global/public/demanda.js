// =====================================================
// WINVESTOR.GLOBAL — MAPEAR DEMANDA E CORREDORES EM EXPANSÃO (front-end e back-end usam este arquivo)
// Documento "Regra de Negócios", item 4: quem busca um país ainda não habilitado vê o status
// "Corredor em Expansão", registra a intenção (país, tipologia e ticket) e recebe sugestões no Brasil.
// A amostra de demanda abaixo é SANDBOX (dados simulados). Na Fase 2 ela é substituída pela
// captação global real (camadas 3 e 4: scraping de mercado e IA comportamental).
// =====================================================
(function (raiz) {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  // id = nome usado no campo "pais" dos imóveis
  const PAISES = [
    { id: 'Brasil', n: L('Brasil', 'Brazil', 'Brasil', 'البرازيل'), regiao: 'brasil', a: ['brasil', 'brazil'] },
    { id: 'EUA', n: L('EUA', 'USA', 'EE. UU.', 'الولايات المتحدة'), regiao: 'eua', a: ['eua', 'estados unidos', 'united states', 'u.s.a'] },
    { id: 'Portugal', n: L('Portugal', 'Portugal', 'Portugal', 'البرتغال'), regiao: 'europa', a: ['portugal'] },
    { id: 'Espanha', n: L('Espanha', 'Spain', 'España', 'إسبانيا'), regiao: 'europa', a: ['espanha', 'spain', 'espana'] },
    { id: 'EAU', n: L('Emirados Árabes', 'UAE', 'Emiratos Árabes', 'الإمارات'), regiao: 'golfo', a: ['emirados', 'uae', 'eau', 'emiratos'] },
    { id: 'Arábia Saudita', n: L('Arábia Saudita', 'Saudi Arabia', 'Arabia Saudita', 'السعودية'), regiao: 'golfo', a: ['arabia saudita', 'saudi arabia', 'السعودية'] },
    { id: 'Japão', n: L('Japão', 'Japan', 'Japón', 'اليابان'), regiao: 'japao', a: ['japao', 'japan', 'japon', 'اليابان'] },
    { id: 'Índia', n: L('Índia', 'India', 'India', 'الهند'), regiao: 'india', a: ['india', 'índia', 'mumbai', 'nova delhi', 'new delhi', 'bangalore', 'الهند'] },
    // praças em expansão (sem ativos habilitados ainda)
    { id: 'Argentina', n: L('Argentina', 'Argentina', 'Argentina', 'الأرجنتين'), regiao: 'latam', a: ['argentina', 'buenos aires', 'الأرجنتين'] },
    { id: 'Uruguai', n: L('Uruguai', 'Uruguay', 'Uruguay', 'الأوروغواي'), regiao: 'latam', a: ['uruguai', 'uruguay', 'montevideu', 'montevideo', 'punta del este'] },
    { id: 'Chile', n: L('Chile', 'Chile', 'Chile', 'تشيلي'), regiao: 'latam', a: ['chile'] },
    { id: 'Paraguai', n: L('Paraguai', 'Paraguay', 'Paraguay', 'باراغواي'), regiao: 'latam', a: ['paraguai', 'paraguay', 'assuncao', 'asuncion'] },
    { id: 'Colômbia', n: L('Colômbia', 'Colombia', 'Colombia', 'كولومبيا'), regiao: 'latam', a: ['colombia', 'bogota', 'medellin'] },
    { id: 'México', n: L('México', 'Mexico', 'México', 'المكسيك'), regiao: 'latam', a: ['mexico', 'cancun'] },
    { id: 'Canadá', n: L('Canadá', 'Canada', 'Canadá', 'كندا'), regiao: 'america_norte', a: ['canada', 'toronto', 'vancouver', 'montreal'] },
    { id: 'Reino Unido', n: L('Reino Unido', 'United Kingdom', 'Reino Unido', 'المملكة المتحدة'), regiao: 'europa_x', a: ['reino unido', 'united kingdom', 'inglaterra', 'england', 'londres', 'london'] },
    { id: 'França', n: L('França', 'France', 'Francia', 'فرنسا'), regiao: 'europa_x', a: ['franca', 'france', 'francia', 'paris'] },
    { id: 'Itália', n: L('Itália', 'Italy', 'Italia', 'إيطاليا'), regiao: 'europa_x', a: ['italia', 'italy', 'milao', 'milan'] },
    { id: 'Alemanha', n: L('Alemanha', 'Germany', 'Alemania', 'ألمانيا'), regiao: 'europa_x', a: ['alemanha', 'germany', 'alemania', 'berlim', 'berlin'] },
    { id: 'Suíça', n: L('Suíça', 'Switzerland', 'Suiza', 'سويسرا'), regiao: 'europa_x', a: ['suica', 'switzerland', 'suiza', 'zurique', 'zurich', 'genebra', 'geneva'] },
    { id: 'Irlanda', n: L('Irlanda', 'Ireland', 'Irlanda', 'أيرلندا'), regiao: 'europa_x', a: ['irlanda', 'ireland', 'dublin'] },
    { id: 'Catar', n: L('Catar', 'Qatar', 'Catar', 'قطر'), regiao: 'golfo_x', a: ['catar', 'qatar', 'doha'] },
    { id: 'Singapura', n: L('Singapura', 'Singapore', 'Singapur', 'سنغافورة'), regiao: 'asia', a: ['singapura', 'singapore', 'singapur'] },
    { id: 'Austrália', n: L('Austrália', 'Australia', 'Australia', 'أستراليا'), regiao: 'oceania', a: ['australia', 'sydney', 'melbourne'] },
    { id: 'Angola', n: L('Angola', 'Angola', 'Angola', 'أنغولا'), regiao: 'africa', a: ['angola', 'luanda'] },
    { id: 'África do Sul', n: L('África do Sul', 'South Africa', 'Sudáfrica', 'جنوب أفريقيا'), regiao: 'africa', a: ['africa do sul', 'south africa', 'sudafrica'] }
  ];
  // países com ativos auditados hoje (o resto é Corredor em Expansão)
  const HABILITADOS = ['Brasil', 'EUA', 'Portugal', 'Espanha', 'EAU', 'Arábia Saudita', 'Japão', 'Índia'];   // mesmos polos do anel do globo
  // tipologia = as 5 categorias da Lista de Tipos de Imóveis (as demandas antigas são convertidas)
  const TIPOS = ['residencial', 'comercial', 'industrial', 'agro', 'terrenos', 'empreendimentos'];
  const TIPO_ANTIGO = { Casa: 'residencial', Apartamento: 'residencial', Comercial: 'comercial', Resort: 'comercial', Terreno: 'terrenos' };
  const tipoNovo = v => TIPO_ANTIGO[v] || v;
  const MOEDAS = ['BRL', 'USD', 'EUR'];
  const FAIXAS = ['ate1', '1a5', '5a20', '20mais'];
  const OBJETIVOS = ['renda', 'valorizacao', 'moradia'];
  const MEIO_FAIXA = { ate1: 0.5e6, '1a5': 2.5e6, '5a20': 10e6, '20mais': 30e6 };
  const EUROPA = ['Portugal', 'Espanha', 'Reino Unido', 'França', 'Itália', 'Alemanha', 'Suíça', 'Irlanda'];

  const semAcento = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const pais = id => PAISES.find(p => p.id === id) || null;
  const nomePais = (id, idioma) => { if (id === 'Europa') return L('Europa', 'Europe', 'Europa', 'أوروبا')[idioma] || 'Europa'; const p = pais(id); return p ? (p.n[idioma] || p.n.pt) : id; };
  const habilitado = (id, lista) => (lista || HABILITADOS).includes(id);
  const corredores = lista => PAISES.filter(p => !habilitado(p.id, lista)).map(p => p.id);

  // acha um país citado num texto livre (pt/en/es/ar) — devolve o id ou null
  function paisNoTexto(texto) {
    const s = ' ' + semAcento(texto).replace(/[^a-z0-9؀-ۿ]+/g, ' ') + ' ';
    for (const p of PAISES) for (const a of p.a) if (s.includes(' ' + semAcento(a) + ' ')) return p.id;
    return null;
  }

  // ticket médio em USD de uma demanda (meio da faixa, convertido pela moeda informada)
  function ticketUSD(d, cot) {
    const v = MEIO_FAIXA[d.faixa] || 0, usdbrl = (cot && cot.USDBRL) || 5.3, eurbrl = (cot && cot.EURBRL) || 6.15;
    if (d.moeda === 'EUR') return v * eurbrl / usdbrl;
    if (d.moeda === 'BRL') return v / usdbrl;
    return v;
  }

  // ---------- amostra SANDBOX (determinística, igual no site e no servidor) ----------
  function amostra(qtd = 240) {
    let s = 20261127;
    const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    const sorteia = pesos => { const tot = pesos.reduce((t, p) => t + p[1], 0); let r = rnd() * tot; for (const [v, w] of pesos) { if ((r -= w) <= 0) return v; } return pesos[0][0]; };
    // onde vivem os brasileiros no exterior (proporção aproximada, só para a simulação)
    const ORIGEM = [['EUA', 30], ['Portugal', 14], ['Paraguai', 7], ['Reino Unido', 7], ['Japão', 7], ['Itália', 5], ['Espanha', 5], ['Alemanha', 4], ['Canadá', 4], ['França', 3], ['Suíça', 3], ['Irlanda', 3], ['Austrália', 2], ['Argentina', 2], ['EAU', 2], ['Catar', 1], ['Angola', 1]];
    const DESTINO = [['Brasil', 62], ['EUA', 8], ['Portugal', 7], ['EAU', 4], ['Espanha', 3], ['Japão', 2], ['Arábia Saudita', 1], ['Índia', 4], ['Argentina', 4], ['Uruguai', 3], ['Chile', 2], ['Paraguai', 1], ['México', 1], ['Reino Unido', 1], ['Itália', 1]];
    const TIPO = [['residencial', 46], ['comercial', 18], ['terrenos', 8], ['agro', 8], ['industrial', 6], ['empreendimentos', 14]];
    const FAIXA = [['ate1', 40], ['1a5', 38], ['5a20', 16], ['20mais', 6]];
    const OBJ = [['renda', 40], ['valorizacao', 35], ['moradia', 25]];
    const lista = [];
    for (let i = 0; i < qtd; i++) {
      const origem = sorteia(ORIGEM);
      const moeda = rnd() < 0.15 ? 'BRL' : EUROPA.includes(origem) ? 'EUR' : 'USD';
      lista.push({ id: 'sb' + (i + 1), sandbox: true, origem, destino: sorteia(DESTINO), tipo: sorteia(TIPO), faixa: sorteia(FAIXA), moeda, objetivo: sorteia(OBJ) });
    }
    return lista;
  }

  // ---------- agregação anônima (o anunciante vê contagens, nunca contatos) ----------
  // filtro: { tipo, destino: 'brasil'|'eua'|'europa'|'golfo'|'japao'|'corredor' } · hab: países habilitados
  function agregar(lista, filtro, cot, hab) {
    filtro = filtro || {};
    const destRegiao = id => (habilitado(id, hab) ? (pais(id) || {}).regiao : 'corredor');
    lista = (lista || []).map(d => (TIPO_ANTIGO[d.tipo] ? { ...d, tipo: tipoNovo(d.tipo) } : d));
    const l = lista.filter(d => (!filtro.tipo || (d.tipo === 'empreendimentos' ? 'terrenos' : d.tipo) === (filtro.tipo === 'empreendimentos' ? 'terrenos' : filtro.tipo)) && (!filtro.destino || destRegiao(d.destino) === filtro.destino));
    const conta = (campo) => {
      const m = {}; l.forEach(d => { if (d[campo]) m[d[campo]] = (m[d[campo]] || 0) + 1; });
      return Object.entries(m).sort((a, b) => b[1] - a[1]);
    };
    const capital = l.reduce((s, d) => s + ticketUSD(d, cot), 0);
    // valor (US$) por país de origem e de destino; no destino a Europa é agrupada em um só polo, como no anel do globo
    const soma = (campo, chave) => { const m = {}; l.forEach(d => { const k = d[campo] && chave(d[campo]); if (k) m[k] = (m[k] || 0) + ticketUSD(d, cot); }); return m; };
    const EUROPA_R = ['europa', 'europa_x'], noEuropa = id => EUROPA_R.includes((pais(id) || {}).regiao);
    const chaveDest = id => (noEuropa(id) ? 'Europa' : id);
    const contaPor = (campo, chave) => { const m = {}; l.forEach(d => { const k = d[campo] && chave(d[campo]); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const vOrig = soma('origem', x => x), vDest = soma('destino', chaveDest);
    const origem = conta('origem').map(([id, n]) => [id, n, false, Math.round(vOrig[id] || 0)]);
    const destinos = contaPor('destino', chaveDest).map(([id, n]) => [id, n, id === 'Europa' ? !l.some(d => noEuropa(d.destino) && habilitado(d.destino, hab)) : !habilitado(id, hab), Math.round(vDest[id] || 0)]);
    return {
      n: l.length, nSandbox: l.filter(d => d.sandbox).length, nReal: l.filter(d => !d.sandbox).length,
      capitalUSD: Math.round(capital), ticketMedioUSD: l.length ? Math.round(capital / l.length) : 0,
      origem, destino: destinos, tipos: conta('tipo'),
      faixas: FAIXAS.map(f => [f, l.filter(d => d.faixa === f).length]),
      objetivos: OBJETIVOS.map(o => [o, l.filter(d => d.objetivo === o).length]),
      corredores: destinos.filter(d => d[2]).length
    };
  }

  // valida uma demanda vinda de formulário/API. Devolve { erro } ou { demanda }
  function limpar(b, validarContato) {
    b = b || {};
    const ids = PAISES.map(p => p.id);
    if (!ids.includes(b.destino)) return { erro: 'Escolha o país onde quer investir.' };
    if (!TIPOS.includes(tipoNovo(b.tipo))) return { erro: 'Escolha a categoria do imóvel.' };
    if (!FAIXAS.includes(b.faixa)) return { erro: 'Escolha a faixa de ticket.' };
    const contato = String(b.contato || '').trim();
    if (!contato || (validarContato && !validarContato(contato))) return { erro: 'Informe um e-mail ou WhatsApp com DDI (ex.: +351…).' };
    if (b.aceite !== true) return { erro: 'Autorize o contato (LGPD) para registrar.' };
    return {
      demanda: {
        destino: b.destino, tipo: tipoNovo(b.tipo), faixa: b.faixa,
        moeda: MOEDAS.includes(b.moeda) ? b.moeda : 'USD',
        objetivo: OBJETIVOS.includes(b.objetivo) ? b.objetivo : '',
        origem: ids.includes(b.origem) ? b.origem : '',
        nome: String(b.nome || '').trim().slice(0, 80), contato: contato.slice(0, 120)
      }
    };
  }

  const DEMANDA = { PAISES, HABILITADOS, TIPOS, tipoNovo, MOEDAS, FAIXAS, OBJETIVOS, pais, nomePais, habilitado, corredores, paisNoTexto, ticketUSD, amostra, agregar, limpar, semAcento };
  if (typeof module !== 'undefined' && module.exports) module.exports = DEMANDA;
  else raiz.DEMANDA = DEMANDA;
})(typeof window !== 'undefined' ? window : globalThis);

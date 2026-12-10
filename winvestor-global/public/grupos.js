/* Winvestor.Global — taxonomia do seletor do modal "Comprar / Investir" (grupos não clicáveis + itens).
   Regras (PDF de UX/Copywriting): grupo "Geral", "Imóveis" (unidades prontas/avulsas) e "Empreendimentos" (lançamentos e projetos).
   Quando o País = EUA, os itens refletem as tipologias norte-americanas. Cada item tem um predicado sobre o imóvel da vitrine. */
(function (raiz, fab) { if (typeof module === 'object' && module.exports) module.exports = fab(); else raiz.GruposBusca = fab(); })(typeof self !== 'undefined' ? self : this, function () {
  const L = (pt, en, es, ar) => ({ pt, en: en || pt, es: es || pt, ar: ar || pt });

  // valores do campo "estratégia" (opcional, todos os anúncios) — mesmos textos de formularios.js
  const ESTRATEGIAS = ['Renda de locação (Yield)', 'Short-Term Rental (Temporada)', 'Ativo corporativo / Sale & Leaseback', 'Galpão logístico locado', 'Terra produtiva / Agronegócio',
    'Incorporação em captação (SPE / SCP)', 'Loteamento / Desenvolvimento urbano', 'Parceria em terreno (Permuta / JV)', 'Operação estruturada (CRI / Built-to-Suit)', 'Built-to-Suit (BTS)', 'CRI (Certificado de Recebíveis Imobiliários)', 'Fundos & Club Deals'];
  const [E_YIELD, E_STR, E_SLB, E_GALPAO, E_TERRA, E_SPE, E_LOTE, E_JV, E_CRI, E_BTS, E_CRI2, E_FUNDOS] = ESTRATEGIAS;

  const sub = (...ids) => im => ids.includes(im.subcategoria);
  const NA_OBRA = im => ['na_planta', 'em_construcao'].includes(im.situacao);
  const est = e => im => im.estrategia === e;
  const ou = (...f) => im => f.some(x => x(im));
  const usTipo = t => im => !!(im.us && im.us.tipo === t);
  const temUS = im => !!(im.us && im.us.tipo);

  const APTOS = ['apto_padrao', 'apto_alto_padrao', 'duplex', 'triplex', 'cobertura', 'studio_loft', 'garden', 'flat'];
  const CASAS = ['casa_rua', 'sobrado', 'casa_condominio', 'villa', 'casa_vila', 'geminada', 'casa_praia', 'casa_campo', 'chale'];
  const COMERC = ['sala_comercial', 'conjunto_comercial', 'andar_corporativo', 'predio_monousuario', 'predio_multiusuario', 'loja_rua', 'loja_shopping', 'ponto_comercial', 'clinica'];
  const GALPOES = ['galpao_logistico', 'galpao_industrial', 'condominio_logistico', 'centro_distribuicao', 'armazem', 'data_center', 'terminal_intermodal'];
  const TERRENOS = ['lote_residencial', 'terreno_comercial', 'area_industrial'];
  const LOTEAM = ['loteamento_fechado', 'loteamento_aberto', 'loteamento_aprovado', 'condominio_desenvolvimento', 'gleba_urbana'];
  const HOSP = ['hotel', 'resort', 'pousada', 'condo_hotel', 'parque_tematico'];

  const GERAL = { id: 'geral', nome: L('Geral', 'General', 'General', 'عام') };
  const GR_IMOVEIS = L('IMÓVEIS · Unidades prontas e avulsas', 'PROPERTIES · Ready and single units', 'INMUEBLES · Unidades listas e individuales', 'العقارات · وحدات جاهزة ومنفردة');
  const GR_EMP = L('EMPREENDIMENTOS · Lançamentos e projetos', 'DEVELOPMENTS · Launches and projects', 'EMPRENDIMIENTOS · Lanzamientos y proyectos', 'المشاريع · إطلاقات ومشاريع');

  // ---- Brasil / padrão: dropdown hierárquico (categoria → subtipos) ----
  const cat = (id, titulo, subtipos, legado) => {
    const itens = subtipos.map(([sid, nome, casa]) => ({ id: sid, grupo: id, nome, casa, legado }));
    const todos = { id: 'k_' + id, grupo: id, nome: L('Todos · ' + titulo.pt, 'All · ' + titulo.en, 'Todos · ' + titulo.es, 'الكل · ' + titulo.ar), casa: im => itens.some(x => x.casa(im)), legado };
    TITULOS[id] = titulo; return [todos, ...itens];
  };
  const TITULOS = {};
  const TODAS = (pt, en, es, ar) => ({ id: 'todas', grupo: 'geral', nome: L(pt, en, es, ar), casa: () => true, legado: '' });
  const estAny = (...e) => im => e.includes(im.estrategia);
  const cond = c => im => (im.condicoes || []).includes(c);
  void cond;

  const COMPRAR = [TODAS('Todas as categorias', 'All categories', 'Todas las categorías', 'جميع الفئات'),
    ...cat('c_res', L('Residencial', 'Residential', 'Residencial', 'سكني'), [
      ['s_casas', L('Casas de Alto Padrão', 'Luxury Houses', 'Casas de Alto Nivel', 'منازل فاخرة'), sub(...CASAS)],
      ['s_aptos', L('Apartamentos', 'Apartments', 'Apartamentos', 'شقق'), sub('apto_padrao', 'apto_alto_padrao', 'duplex', 'triplex', 'studio_loft', 'garden', 'flat')],
      ['s_cob', L('Coberturas', 'Penthouses', 'Áticos', 'بنتهاوس'), sub('cobertura')],
      ['s_cond', L('Condomínios Fechados', 'Gated Communities', 'Condominios Cerrados', 'مجمعات مغلقة'), sub('casa_condominio', 'loteamento_fechado')],
      ['s_lotes', L('Terrenos Residenciais', 'Residential Land', 'Terrenos Residenciales', 'أراضٍ سكنية'), sub('lote_residencial')]
    ], 'residencial'),
    ...cat('c_com', L('Comercial & Corporativo', 'Commercial & Corporate', 'Comercial y Corporativo', 'تجاري ومؤسسي'), [
      ['s_lajes', L('Lajes Corporativas', 'Corporate Floors', 'Plantas Corporativas', 'طوابق مؤسسية'), sub('andar_corporativo', 'conjunto_comercial')],
      ['s_monousuario', L('Prédios Monousuário', 'Single-Tenant Buildings', 'Edificios Monousuario', 'مبانٍ لمستأجر واحد'), sub('predio_monousuario', 'predio_multiusuario')],
      ['s_salas', L('Salas Comerciais', 'Office Suites', 'Oficinas', 'مكاتب تجارية'), sub('sala_comercial')],
      ['s_lojas', L('Lojas / Street Retail', 'Shops / Street Retail', 'Locales / Street Retail', 'محلات / تجزئة الشوارع'), sub('loja_rua', 'loja_shopping', 'ponto_comercial', 'shopping_center')],
      ['s_hoteis', L('Hotéis & Resorts', 'Hotels & Resorts', 'Hoteles y Resorts', 'فنادق ومنتجعات'), sub('hotel', 'resort', 'pousada', 'condo_hotel')]
    ], 'comercial'),
    ...cat('c_ind', L('Industrial & Logístico', 'Industrial & Logistics', 'Industrial y Logístico', 'صناعي ولوجستي'), [
      ['s_galpoes', L('Galpões Logísticos (AAA)', 'Logistics Warehouses (AAA)', 'Naves Logísticas (AAA)', 'مستودعات لوجستية (AAA)'), sub('galpao_logistico', 'centro_distribuicao', 'armazem', 'data_center')],
      ['s_condind', L('Condomínios Industriais', 'Industrial Parks', 'Parques Industriales', 'مجمعات صناعية'), sub('condominio_logistico', 'galpao_industrial')],
      ['s_porto', L('Áreas Portuárias & Retroportuárias', 'Port & Back-Port Areas', 'Áreas Portuarias y Retroportuarias', 'مناطق الموانئ وما خلفها'), sub('terminal_intermodal')],
      ['s_terrind', L('Terrenos Industriais', 'Industrial Land', 'Terrenos Industriales', 'أراضٍ صناعية'), sub('area_industrial')]
    ], 'industrial'),
    ...cat('c_rur', L('Rural & Agronegócio', 'Rural & Agribusiness', 'Rural y Agronegocio', 'ريفي وأعمال زراعية'), [
      ['s_fazendas', L('Fazendas Produtivas (Grãos / Pecuária)', 'Productive Farms (Grain / Livestock)', 'Fincas Productivas (Granos / Ganadería)', 'مزارع منتجة (حبوب / ماشية)'), sub('fazenda_agricultura', 'fazenda_pecuaria', 'dupla_aptidao', 'gleba_rural')],
      ['s_floresta', L('Áreas de Reflorestamento', 'Reforestation Areas', 'Áreas de Reforestación', 'مناطق إعادة التشجير'), sub('area_florestal')],
      ['s_haras', L('Haras & Propriedades Rurais', 'Stud Farms & Rural Properties', 'Haras y Propiedades Rurales', 'مزارع خيول وعقارات ريفية'), sub('haras', 'sitio', 'chacara')]
    ], 'agro'),
    ...cat('c_esp', L('Ativos Especiais', 'Special Assets', 'Activos Especiales', 'أصول خاصة'), [
      ['s_cemit', L('Cemitérios & Parques Memoriais', 'Cemeteries & Memorial Parks', 'Cementerios y Parques Memoriales', 'مقابر وحدائق تذكارية'), sub('cemiterio')],
      ['s_hosp', L('Hospitais & Clínicas', 'Hospitals & Clinics', 'Hospitales y Clínicas', 'مستشفيات وعيادات'), sub('hospital', 'clinica')],
      ['s_postos', L('Postos & Centros Automotivos', 'Fuel Stations & Automotive Centres', 'Gasolineras y Centros Automotrices', 'محطات وقود ومراكز سيارات'), sub('posto_automotivo')]
    ], 'comercial')];

  const INVESTIR = [TODAS('Todas as oportunidades', 'All opportunities', 'Todas las oportunidades', 'جميع الفرص'),
    ...cat('i_emp', L('Empreendimentos Imobiliários', 'Real Estate Developments', 'Emprendimientos Inmobiliarios', 'مشاريع عقارية'), [
      ['t_lote', L('Loteamentos Urbanos', 'Urban Subdivisions', 'Loteos Urbanos', 'تقسيمات حضرية'), ou(est(E_LOTE), sub(...LOTEAM))],
      ['t_incorp', L('Incorporação Residencial', 'Residential Development', 'Promoción Residencial', 'تطوير سكني'), ou(sub('area_incorporacao', 'condominio_desenvolvimento'), im => im.categoria === 'residencial' && NA_OBRA(im))],
      ['t_multi', L('Multipropriedade & Resorts', 'Timeshare & Resorts', 'Multipropiedad y Resorts', 'ملكية مشتركة ومنتجعات'), sub(...HOSP)],
      ['t_retro', L('Retrofit Urbano', 'Urban Retrofit', 'Retrofit Urbano', 'تجديد حضري'), sub('retrofit_urbano')]
    ], 'emp'),
    ...cat('i_inf', L('Infraestrutura & Renda', 'Infrastructure & Income', 'Infraestructura y Renta', 'البنية التحتية والدخل'), [
      ['t_bts', L('Galpões Built-to-Suit (BTS)', 'Built-to-Suit Warehouses (BTS)', 'Naves Built-to-Suit (BTS)', 'مستودعات البناء حسب الطلب (BTS)'), estAny(E_BTS, E_CRI)],
      ['t_parques', L('Parques Logísticos', 'Logistics Parks', 'Parques Logísticos', 'مجمعات لوجستية'), ou(sub('condominio_logistico'), est(E_GALPAO))],
      ['t_solar', L('Energia Solar / Usinas', 'Solar Energy / Plants', 'Energía Solar / Plantas', 'الطاقة الشمسية / المحطات'), sub('usina_solar')]
    ], 'industrial'),
    ...cat('i_est', L('Estruturação & Dívida', 'Structuring & Debt', 'Estructuración y Deuda', 'الهيكلة والدين'), [
      ['t_spe', L('Cotas de SPE / SCP', 'SPV / SCP Shares', 'Cuotas de SPE / SCP', 'حصص SPE / SCP'), est(E_SPE)],
      ['t_cri', L('CRI (Certificados de Recebíveis Imobiliários)', 'CRI (Real Estate Receivables Certificates)', 'CRI (Certificados de Cuentas por Cobrar Inmobiliarias)', 'CRI (شهادات المستحقات العقارية)'), estAny(E_CRI2, E_CRI)],
      ['t_fundos', L('Fundos & Club Deals', 'Funds & Club Deals', 'Fondos y Club Deals', 'صناديق وصفقات النادي'), est(E_FUNDOS)]
    ], 'emp')];

  // ---- Adaptação internacional (País = EUA): tipologias norte-americanas, no idioma escolhido ----
  const US_IMOVEIS = [
    { id: 'u_sfh', nome: L('Single-Family Home', 'Single-Family Home', 'Single-Family Home (casa unifamiliar)', 'Single-Family Home (منزل أسرة واحدة)'), casa: ou(usTipo('Single-Family Home'), im => !temUS(im) && sub(...CASAS)(im)), legado: 'residencial' },
    { id: 'u_condo', nome: L('Condo', 'Condo', 'Condo (condominio)', 'Condo (شقة تمليك)'), casa: ou(usTipo('Condo'), im => !temUS(im) && sub(...APTOS)(im)), legado: 'residencial' },
    { id: 'u_town', nome: L('Townhouse', 'Townhouse', 'Townhouse (casa adosada)', 'Townhouse (منزل متلاصق)'), casa: ou(usTipo('Townhouse'), im => !temUS(im) && sub('geminada', 'casa_vila')(im)), legado: 'residencial' },
    { id: 'u_multi', nome: L('Multi-Family', 'Multi-Family', 'Multi-Family (multifamiliar)', 'Multi-Family (متعدد الأسر)'), casa: ou(usTipo('Multi-Family'), im => !temUS(im) && sub('predio_multiusuario')(im)), legado: 'residencial' },
    { id: 'u_com', nome: L('Commercial', 'Commercial', 'Commercial (comercial)', 'Commercial (تجاري)'), casa: ou(usTipo('Commercial'), im => !temUS(im) && (sub(...COMERC)(im) || sub(...GALPOES)(im))), legado: 'comercial' },
    { id: 'u_land', nome: L('Land/Lot', 'Land/Lot', 'Land/Lot (terreno/lote)', 'Land/Lot (أرض/قطعة)'), casa: ou(usTipo('Land/Lot'), im => !temUS(im) && sub(...TERRENOS)(im)), legado: 'residencial' }
  ].map(i => ({ ...i, grupo: 'imoveis' }));
  const US_EMP = [
    { id: 'u_pre', grupo: 'emp', nome: L('Pre-Construction Developments', 'Pre-Construction Developments', 'Pre-Construction Developments (preventa)', 'Pre-Construction Developments (قبل الإنشاء)'), casa: im => NA_OBRA(im) || im.subcategoria === 'area_incorporacao' || (im.us && (im.us.estrategia || []).includes('Pre-Construction')), legado: 'emp' },
    { id: 'u_mpc', grupo: 'emp', nome: L('Master-Planned Communities', 'Master-Planned Communities', 'Master-Planned Communities (comunidades planificadas)', 'Master-Planned Communities (مجتمعات مخططة)'), casa: sub(...LOTEAM), legado: 'emp' }
  ];

  // Lista de itens para o contexto: modo ('comprar' | 'investir') e país (EUA troca as tipologias)
  function itens(modo, eua) {
    const base = modo === 'investir' ? INVESTIR : COMPRAR;
    if (!eua) return base;
    if (modo === 'investir') return base.filter(i => i.grupo !== 'emp').concat(US_EMP);
    return base.filter(i => i.grupo === 'geral').concat(US_IMOVEIS, US_EMP);
  }
  TITULOS.geral = GERAL.nome; TITULOS.imoveis = GR_IMOVEIS; TITULOS.emp = GR_EMP;
  const achar = (modo, eua, id) => itens(modo, eua).find(i => i.id === id) || null;
  const nome = (n, idioma) => (n && (n[idioma] || n.pt)) || '';

  // [{ grupo, titulo, itens:[{id, nome}] }] na ordem do seletor; cada grupo vira um <optgroup> (cabeçalho não clicável)
  function estrutura(modo, eua, idioma) {
    const ordem = []; const todos = itens(modo, eua);
    todos.forEach(i => { if (!ordem.includes(i.grupo)) ordem.push(i.grupo); });
    return ordem.map(g => ({ grupo: g, titulo: nome(TITULOS[g], idioma), itens: todos.filter(i => i.grupo === g).map(i => ({ id: i.id, nome: nome(i.nome, idioma) })) }));
  }
  // o imóvel passa pelo item? (id vazio = todas)
  function passa(modo, eua, id, im) { if (!id || id === 'todas') return true; const it = achar(modo, eua, id); return it ? !!it.casa(im) : true; }
  function legado(modo, eua, id) { const it = achar(modo, eua, id); return it ? it.legado : ''; }

  // placeholders e textos do cabeçalho do modal (copy sem redundância)
  const TIT = L('Explorar Oportunidades · IA Preditiva', 'Explore Opportunities · Predictive AI', 'Explorar Oportunidades · IA Predictiva', 'استكشف الفرص · الذكاء الاصطناعي التنبؤي');
  const PH = L('Ex.: Galpão logístico em Curitiba, resort no Nordeste, yield > 10%...', 'E.g. Logistics warehouse in Curitiba, resort in the Northeast, yield > 10%...', 'Ej.: Nave logística en Curitiba, resort en el Nordeste, yield > 10%...', 'مثال: مستودع لوجستي في كوريتيبا، منتجع في الشمال الشرقي، عائد > 10%...');
  const COPY = {
    comprar: { titulo: TIT, ph: PH, aba: L('Comprar Ativo', 'Buy Asset', 'Comprar Activo', 'شراء أصل'),
      sub: L('Seleção inteligente com Match Score Patrimonial.', 'Smart selection with Wealth Match Score.', 'Selección inteligente con Match Score Patrimonial.', 'اختيار ذكي بمؤشر المطابقة الثروية.') },
    investir: { titulo: TIT, ph: PH, aba: L('Investir em Empreendimentos', 'Invest in Developments', 'Invertir en Emprendimientos', 'الاستثمار في المشاريع'),
      sub: L('Alocação em projetos e estruturações validadas.', 'Allocation in validated projects and structures.', 'Asignación en proyectos y estructuraciones validados.', 'التخصيص في مشاريع وهياكل موثّقة.') }
  };
  const copy = (modo, campo, idioma) => nome(COPY[modo === 'investir' ? 'investir' : 'comprar'][campo], idioma);

  return { ESTRATEGIAS, estrutura, passa, legado, itens, copy, COPY };
});

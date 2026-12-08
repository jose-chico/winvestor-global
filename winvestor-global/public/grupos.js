/* Winvestor.Global — taxonomia do seletor do modal "Comprar / Investir" (grupos não clicáveis + itens).
   Regras (PDF de UX/Copywriting): grupo "Geral", "Imóveis" (unidades prontas/avulsas) e "Empreendimentos" (lançamentos e projetos).
   Quando o País = EUA, os itens refletem as tipologias norte-americanas. Cada item tem um predicado sobre o imóvel da vitrine. */
(function (raiz, fab) { if (typeof module === 'object' && module.exports) module.exports = fab(); else raiz.GruposBusca = fab(); })(typeof self !== 'undefined' ? self : this, function () {
  const L = (pt, en, es, ar) => ({ pt, en: en || pt, es: es || pt, ar: ar || pt });

  // valores do campo "estratégia" (opcional, todos os anúncios) — mesmos textos de formularios.js
  const ESTRATEGIAS = ['Renda de locação (Yield)', 'Short-Term Rental (Temporada)', 'Ativo corporativo / Sale & Leaseback', 'Galpão logístico locado', 'Terra produtiva / Agronegócio',
    'Incorporação em captação (SPE / SCP)', 'Loteamento / Desenvolvimento urbano', 'Parceria em terreno (Permuta / JV)', 'Operação estruturada (CRI / Built-to-Suit)'];
  const [E_YIELD, E_STR, E_SLB, E_GALPAO, E_TERRA, E_SPE, E_LOTE, E_JV, E_CRI] = ESTRATEGIAS;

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

  // ---- Brasil / padrão ----
  const COMPRAR = [
    { id: 'todas', grupo: 'geral', nome: L('Todas as categorias', 'All categories', 'Todas las categorías', 'جميع الفئات'), casa: () => true, legado: '' },
    { id: 'c_apto', grupo: 'imoveis', nome: L('Apartamentos & Coberturas', 'Apartments & Penthouses', 'Apartamentos y Áticos', 'شقق وبنتهاوس'), casa: sub(...APTOS), legado: 'residencial' },
    { id: 'c_casa', grupo: 'imoveis', nome: L('Casas & Condomínios Fechados', 'Houses & Gated Communities', 'Casas y Condominios Cerrados', 'منازل ومجمعات مغلقة'), casa: sub(...CASAS), legado: 'residencial' },
    { id: 'c_comercial', grupo: 'imoveis', nome: L('Salas, Lajes & Lojas Comerciais', 'Offices, Floors & Retail Units', 'Oficinas, Plantas y Locales Comerciales', 'مكاتب وطوابق ومحلات تجارية'), casa: sub(...COMERC), legado: 'comercial' },
    { id: 'c_galpao', grupo: 'imoveis', nome: L('Galpões & Áreas Logísticas', 'Warehouses & Logistics Areas', 'Galpones y Áreas Logísticas', 'مستودعات ومناطق لوجستية'), casa: sub(...GALPOES), legado: 'industrial' },
    { id: 'c_terreno', grupo: 'imoveis', nome: L('Terrenos & Lotes Urbanos', 'Urban Land & Lots', 'Terrenos y Lotes Urbanos', 'أراضٍ وقطع حضرية'), casa: sub(...TERRENOS), legado: 'residencial' },
    { id: 'c_rural', grupo: 'imoveis', nome: L('Fazendas & Propriedades Rurais', 'Farms & Rural Properties', 'Fincas y Propiedades Rurales', 'مزارع وعقارات ريفية'), casa: im => im.categoria === 'agro', legado: 'agro' },
    { id: 'c_lanc', grupo: 'emp', nome: L('Lançamentos Residenciais (Na Planta / Em Obras)', 'Residential Launches (Off-Plan / Under Construction)', 'Lanzamientos Residenciales (En Planos / En Obra)', 'إطلاقات سكنية (على الخريطة / قيد الإنشاء)'),
      casa: im => (im.categoria === 'residencial' && NA_OBRA(im)) || im.subcategoria === 'area_incorporacao', legado: 'emp' },
    { id: 'c_mixed', grupo: 'emp', nome: L('Empreendimentos Comerciais & Mixed-Use', 'Commercial & Mixed-Use Developments', 'Emprendimientos Comerciales y Mixed-Use', 'مشاريع تجارية ومتعددة الاستخدام'),
      casa: im => (im.categoria === 'comercial' && NA_OBRA(im)) || im.subcategoria === 'shopping_center', legado: 'emp' },
    { id: 'c_lote', grupo: 'emp', nome: L('Loteamentos & Condomínios Planejados', 'Subdivisions & Planned Communities', 'Loteos y Condominios Planificados', 'تقسيمات ومجمعات مخططة'), casa: sub(...LOTEAM), legado: 'emp' },
    { id: 'c_hosp', grupo: 'emp', nome: L('Multipropriedade & Hospitalidade / Resorts', 'Timeshare & Hospitality / Resorts', 'Multipropiedad y Hospitalidad / Resorts', 'ملكية مشتركة وضيافة / منتجعات'), casa: sub(...HOSP), legado: 'emp' }
  ];

  const INVESTIR = [
    { id: 'todas', grupo: 'geral', nome: L('Todas as oportunidades', 'All opportunities', 'Todas las oportunidades', 'جميع الفرص'), casa: () => true, legado: '' },
    { id: 'i_renda', grupo: 'imoveis', nome: L('Imóveis com Renda de Locação (Yield)', 'Rental-Income Properties (Yield)', 'Inmuebles con Renta de Alquiler (Yield)', 'عقارات بدخل إيجاري (العائد)'), casa: est(E_YIELD), legado: '' },
    { id: 'i_str', grupo: 'imoveis', nome: L('Imóveis para Short-Term Rental (Temporada)', 'Short-Term Rental Properties (Vacation)', 'Inmuebles para Short-Term Rental (Temporada)', 'عقارات للإيجار قصير الأجل (موسمي)'), casa: est(E_STR), legado: '' },
    { id: 'i_slb', grupo: 'imoveis', nome: L('Ativos Corporativos / Sale & Leaseback', 'Corporate Assets / Sale & Leaseback', 'Activos Corporativos / Sale & Leaseback', 'أصول مؤسسية / البيع وإعادة الاستئجار'), casa: est(E_SLB), legado: '' },
    { id: 'i_galpao', grupo: 'imoveis', nome: L('Galpões Logísticos Locados', 'Leased Logistics Warehouses', 'Galpones Logísticos Alquilados', 'مستودعات لوجستية مؤجرة'), casa: est(E_GALPAO), legado: '' },
    { id: 'i_terra', grupo: 'imoveis', nome: L('Terras Produtivas & Agronegócio', 'Productive Land & Agribusiness', 'Tierras Productivas y Agronegocio', 'أراضٍ منتجة وأعمال زراعية'),
      casa: ou(est(E_TERRA), sub('fazenda_agricultura', 'fazenda_pecuaria', 'dupla_aptidao')), legado: 'agro' },
    { id: 'i_spe', grupo: 'emp', nome: L('Incorporações em Captação (SPE / SCP)', 'Developments Raising Capital (SPV / SCP)', 'Desarrollos en Captación (SPE / SCP)', 'مشاريع قيد جمع التمويل (SPE / SCP)'), casa: est(E_SPE), legado: 'emp' },
    { id: 'i_lote', grupo: 'emp', nome: L('Loteamentos & Desenvolvimento Urbano', 'Subdivisions & Urban Development', 'Loteos y Desarrollo Urbano', 'تقسيمات وتطوير حضري'), casa: ou(est(E_LOTE), sub(...LOTEAM)), legado: 'emp' },
    { id: 'i_jv', grupo: 'emp', nome: L('Parcerias em Terrenos (Permuta / Joint Venture)', 'Land Partnerships (Swap / Joint Venture)', 'Alianzas en Terrenos (Permuta / Joint Venture)', 'شراكات الأراضي (مقايضة / مشروع مشترك)'), casa: est(E_JV), legado: 'emp' },
    { id: 'i_cri', grupo: 'emp', nome: L('Operações Estruturadas (CRI / Built-to-Suit)', 'Structured Operations (CRI / Built-to-Suit)', 'Operaciones Estructuradas (CRI / Built-to-Suit)', 'عمليات منظمة (CRI / البناء حسب الطلب)'), casa: est(E_CRI), legado: 'emp' }
  ];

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
  const TITULOS = { geral: GERAL.nome, imoveis: GR_IMOVEIS, emp: GR_EMP };
  const ordem = ['geral', 'imoveis', 'emp'];
  const achar = (modo, eua, id) => itens(modo, eua).find(i => i.id === id) || null;
  const nome = (n, idioma) => (n && (n[idioma] || n.pt)) || '';

  // [{ grupo, titulo, itens:[{id, nome}] }] — o grupo "Geral" traz só "Todas…" (sem rótulo clicável adicional)
  function estrutura(modo, eua, idioma) {
    return ordem.map(g => ({ grupo: g, titulo: nome(TITULOS[g], idioma), itens: itens(modo, eua).filter(i => i.grupo === g).map(i => ({ id: i.id, nome: nome(i.nome, idioma) })) })).filter(g => g.itens.length);
  }
  // o imóvel passa pelo item? (id vazio = todas)
  function passa(modo, eua, id, im) { if (!id || id === 'todas') return true; const it = achar(modo, eua, id); return it ? !!it.casa(im) : true; }
  function legado(modo, eua, id) { const it = achar(modo, eua, id); return it ? it.legado : ''; }

  // placeholders e textos do cabeçalho do modal (copy sem redundância)
  const COPY = {
    comprar: {
      titulo: L('Encontre seu ativo imobiliário', 'Find your real estate asset', 'Encuentre su activo inmobiliario', 'اعثر على أصلك العقاري'),
      sub: L('Aquisição direta de imóveis e empreendimentos selecionados com análise preditiva (Match Score Patrimonial).', 'Direct acquisition of selected properties and developments with predictive analysis (Wealth Match Score).', 'Adquisición directa de inmuebles y emprendimientos seleccionados con análisis predictivo (Match Score Patrimonial).', 'الاستحواذ المباشر على عقارات ومشاريع مختارة مع تحليل تنبؤي (مؤشر المطابقة الثروية).'),
      ph: L('Ex.: apartamento frente mar, casa em condomínio ou loteamento...', 'E.g. beachfront apartment, house in a gated community or subdivision...', 'Ej.: apartamento frente al mar, casa en condominio o loteo...', 'مثال: شقة على البحر، منزل في مجمع مغلق أو تقسيم...')
    },
    investir: {
      titulo: L('Alocação estratégica e participação', 'Strategic allocation and participation', 'Asignación estratégica y participación', 'التخصيص الاستراتيجي والمشاركة'),
      sub: L('Operações estruturadas, desenvolvimento imobiliário e ativos geradores de renda com curadoria institucional.', 'Structured operations, real estate development and income-generating assets with institutional curation.', 'Operaciones estructuradas, desarrollo inmobiliario y activos generadores de renta con curaduría institucional.', 'عمليات منظمة وتطوير عقاري وأصول مدرّة للدخل مع إشراف مؤسسي.'),
      ph: L('Ex.: galpão locado, SPE residencial, renda em dólar ou CRI...', 'E.g. leased warehouse, residential SPV, dollar income or CRI...', 'Ej.: galpón alquilado, SPE residencial, renta en dólares o CRI...', 'مثال: مستودع مؤجر، SPE سكني، دخل بالدولار أو CRI...')
    }
  };
  const copy = (modo, campo, idioma) => nome(COPY[modo === 'investir' ? 'investir' : 'comprar'][campo], idioma);

  return { ESTRATEGIAS, estrutura, passa, legado, itens, copy, COPY };
});

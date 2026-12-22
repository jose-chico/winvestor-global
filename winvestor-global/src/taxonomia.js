// =====================================================
// WINVESTOR.GLOBAL — TAXONOMIA DE ATIVOS (fonte única: front-end e back-end usam este mesmo arquivo)
// "Lista de Tipos de Imóveis" da diretoria: 5 Categorias principais → grupos → Subtipos
// + Mobiliário (porteira fechada, mobiliado, semimobiliado, aberto/vazio) e Estágio de obra
// + Frente (Comprar / Investir), Selo / Validação, Localização e moedas (BRL, USD, EUR)
// =====================================================
(function (raiz) {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  const S = (id, pt, en, es, ar) => ({ id, nome: L(pt, en, es, ar) });
  const G = (id, nome, subcategorias) => ({ id, nome, subcategorias });

  // ---------- 5 categorias principais (iguais em Comprar e em Investir) ----------
  const CATEGORIAS = [
    {
      id: 'residencial', codigo: '1', icone: 'casa', nome: L('Residencial', 'Residential', 'Residencial', 'سكني'),
      grupos: [
        G('apartamentos', L('Apartamentos', 'Apartments', 'Apartamentos', 'شقق'), [
          S('apto_padrao', 'Apartamento padrão', 'Standard apartment', 'Apartamento estándar', 'شقة عادية'),
          S('apto_alto_padrao', 'Apartamento alto padrão', 'Luxury apartment', 'Apartamento de alto nivel', 'شقة فاخرة'),
          S('duplex', 'Duplex', 'Duplex', 'Dúplex', 'دوبلكس'),
          S('triplex', 'Triplex', 'Triplex', 'Tríplex', 'تريبلكس'),
          S('cobertura', 'Cobertura (penthouse)', 'Penthouse', 'Ático (penthouse)', 'بنتهاوس'),
          S('studio_loft', 'Studio / loft', 'Studio / loft', 'Estudio / loft', 'استوديو / لوفت'),
          S('garden', 'Garden / giardino', 'Garden apartment', 'Garden / giardino', 'شقة بحديقة'),
          S('flat', 'Flat / apart-hotel', 'Serviced flat / aparthotel', 'Flat / apartahotel', 'شقة فندقية')
        ]),
        G('casas', L('Casas', 'Houses', 'Casas', 'منازل'), [
          S('casa_rua', 'Casa de rua (térrea ou sobrado)', 'Street house (single or two-storey)', 'Casa de calle (una o dos plantas)', 'منزل على الشارع (طابق أو طابقان)'),
          S('sobrado', 'Sobrado', 'Two-storey house (sobrado)', 'Sobrado (casa de dos plantas)', 'منزل من طابقين'),
          S('casa_condominio', 'Casa em condomínio fechado', 'House in gated community', 'Casa en condominio cerrado', 'منزل في مجمع مغلق'),
          S('villa', 'Villa / mansão', 'Villa / mansion', 'Villa / mansión', 'فيلا / قصر'),
          S('casa_vila', 'Casa de vila', 'Mews house', 'Casa de villa', 'منزل في حارة سكنية'),
          S('geminada', 'Geminada', 'Semi-detached', 'Pareada', 'منزل متلاصق')
        ]),
        G('lazer', L('Lazer / Segunda moradia', 'Leisure / Second home', 'Ocio / Segunda residencia', 'ترفيه / منزل ثانٍ'), [
          S('casa_praia', 'Casa de praia', 'Beach house', 'Casa de playa', 'منزل شاطئي'),
          S('casa_campo', 'Casa de campo / condomínio rural', 'Country house / rural community', 'Casa de campo / condominio rural', 'منزل ريفي / مجمع ريفي'),
          S('chale', 'Chalé de montanha', 'Mountain chalet', 'Chalé de montaña', 'شاليه جبلي')
        ]),
        G('lotes', L('Lotes', 'Plots', 'Lotes', 'قطع أراضٍ'), [
          S('lote_residencial', 'Terreno / lote residencial (aberto ou condomínio)', 'Residential lot (open or gated)', 'Lote residencial (abierto o condominio)', 'قطعة سكنية (مفتوحة أو في مجمع)')
        ])
      ]
    },
    {
      id: 'comercial', codigo: '2', icone: 'predio', nome: L('Comercial & Corporativo', 'Commercial & Corporate', 'Comercial y Corporativo', 'تجاري ومؤسسي'),
      grupos: [
        G('escritorios', L('Escritórios', 'Offices', 'Oficinas', 'مكاتب'), [
          S('sala_comercial', 'Sala comercial', 'Office suite', 'Oficina', 'مكتب تجاري'),
          S('conjunto_comercial', 'Conjunto comercial', 'Office unit (multi-suite)', 'Conjunto de oficinas', 'مجموعة مكاتب'),
          S('andar_corporativo', 'Andar corporativo (laje)', 'Corporate floor', 'Planta corporativa', 'طابق للشركات'),
          S('predio_monousuario', 'Prédio monousuário / sede corporativa', 'Single-tenant building / headquarters', 'Edificio monousuario / sede corporativa', 'مبنى لمستأجر واحد / مقر رئيسي'),
          S('predio_multiusuario', 'Prédio comercial multiusuário (retrofit / built-to-suit)', 'Multi-tenant commercial building (retrofit / built-to-suit)', 'Edificio comercial multiusuario (retrofit / built-to-suit)', 'مبنى تجاري متعدد المستأجرين')
        ]),
        G('varejo', L('Varejo & Serviços', 'Retail & Services', 'Retail y Servicios', 'التجزئة والخدمات'), [
          S('loja_rua', 'Loja de rua', 'Street shop', 'Local a pie de calle', 'محل على الشارع'),
          S('loja_shopping', 'Loja em shopping / strip mall', 'Mall / strip-mall unit', 'Local en centro comercial / strip mall', 'محل في مركز تسوق'),
          S('ponto_comercial', 'Ponto comercial', 'Business premises', 'Punto comercial', 'نقطة تجارية'),
          S('clinica', 'Clínica / consultório', 'Clinic / medical office', 'Clínica / consultorio', 'عيادة'),
          S('posto_automotivo', 'Posto de combustível / centro automotivo', 'Fuel station / automotive centre', 'Gasolinera / centro automotriz', 'محطة وقود / مركز سيارات'),
          S('hospital', 'Hospital / centro médico', 'Hospital / medical centre', 'Hospital / centro médico', 'مستشفى / مركز طبي')
        ]),
        G('terrenos_com', L('Terrenos', 'Land', 'Terrenos', 'أراضٍ'), [
          S('terreno_comercial', 'Terreno comercial', 'Commercial land', 'Terreno comercial', 'أرض تجارية')
        ])
      ]
    },
    {
      id: 'industrial', codigo: '3', icone: 'galpao', nome: L('Industrial & Logístico', 'Industrial & Logistics', 'Industrial y Logístico', 'صناعي ولوجستي'),
      grupos: [
        G('galpoes', L('Galpões', 'Warehouses', 'Naves', 'مستودعات'), [
          S('galpao_logistico', 'Galpão logístico', 'Logistics warehouse', 'Nave logística', 'مستودع لوجستي'),
          S('galpao_industrial', 'Galpão industrial', 'Industrial building', 'Nave industrial', 'مبنى صناعي'),
          S('condominio_logistico', 'Condomínio logístico', 'Logistics park', 'Parque logístico', 'مجمع لوجستي')
        ]),
        G('infraestrutura', L('Infraestrutura', 'Infrastructure', 'Infraestructura', 'البنية التحتية'), [
          S('centro_distribuicao', 'Centro de distribuição (CD)', 'Distribution centre', 'Centro de distribución', 'مركز توزيع'),
          S('armazem', 'Armazém geral / frigorificado', 'General / cold storage', 'Almacén general / frigorífico', 'مخزن عام / مبرد'),
          S('data_center', 'Data center / parque tecnológico', 'Data centre / tech park', 'Centro de datos / parque tecnológico', 'مركز بيانات / حديقة تقنية'),
          S('usina_solar', 'Usina solar / energia renovável', 'Solar plant / renewable energy', 'Planta solar / energía renovable', 'محطة طاقة شمسية / طاقة متجددة'),
          S('terminal_intermodal', 'Terminal intermodal / retroárea portuária ou ferroviária', 'Intermodal terminal / port or rail back-up area', 'Terminal intermodal / retroárea portuaria o ferroviaria', 'محطة متعددة الوسائط / منطقة خلفية لميناء أو سكة حديد')
        ]),
        G('terrenos_ind', L('Terrenos', 'Land', 'Terrenos', 'أراضٍ'), [
          S('area_industrial', 'Área industrial / retroportuária', 'Industrial / port-side land', 'Área industrial / retroportuaria', 'أرض صناعية / خلف الميناء')
        ])
      ]
    },
    {
      id: 'agro', codigo: '4', icone: 'agro', nome: L('Rural', 'Rural', 'Rural', 'ريفي'),
      grupos: [
        G('fazendas', L('Fazendas', 'Farms', 'Haciendas', 'مزارع'), [
          S('fazenda_agricultura', 'Agricultura (grãos, fibras, cana, café, fruticultura)', 'Crops (grains, fibre, sugarcane, coffee, fruit)', 'Agricultura (granos, fibras, caña, café, frutales)', 'زراعة (حبوب، ألياف، قصب، قهوة، فواكه)'),
          S('fazenda_pecuaria', 'Pecuária (corte, leite, confinamento)', 'Livestock (beef, dairy, feedlot)', 'Ganadería (carne, leche, engorde)', 'ثروة حيوانية (لحوم، ألبان، تسمين)'),
          S('dupla_aptidao', 'Dupla aptidão', 'Mixed crop-livestock', 'Doble aptitud', 'مزدوجة الاستخدام')
        ]),
        G('areas_rurais', L('Áreas rurais', 'Rural land', 'Áreas rurales', 'أراضٍ ريفية'), [
          S('sitio', 'Sítio', 'Smallholding', 'Finca', 'مزرعة صغيرة'),
          S('chacara', 'Chácara', 'Country retreat', 'Quinta', 'بيت ريفي'),
          S('haras', 'Haras', 'Stud farm', 'Haras', 'إسطبل خيول'),
          S('area_florestal', 'Área florestal / reflorestamento', 'Forest / reforestation land', 'Área forestal / reforestación', 'أرض حرجية / تشجير'),
          S('gleba_rural', 'Área / gleba rural bruta (expansão agrícola ou ambiental)', 'Raw rural land / tract (agricultural or environmental expansion)', 'Área / gleba rural bruta (expansión agrícola o ambiental)', 'أرض ريفية خام (توسع زراعي أو بيئي)')
        ])
      ]
    },
    {
      id: 'terrenos', codigo: '5', icone: 'terreno', nome: L('Empreendimentos', 'Developments', 'Emprendimientos', 'مشاريع'),
      grupos: [
        G('loteamentos', L('Loteamentos', 'Subdivisions', 'Loteos', 'تقسيمات'), [
          S('loteamento_fechado', 'Loteamento fechado (residencial ou empresarial)', 'Gated subdivision (residential or business)', 'Loteo cerrado (residencial o empresarial)', 'تقسيم مغلق (سكني أو تجاري)'),
          S('loteamento_aberto', 'Loteamento aberto / bairro planejado', 'Open subdivision / planned neighbourhood', 'Loteo abierto / barrio planificado', 'تقسيم مفتوح / حي مخطط'),
          S('loteamento_aprovado', 'Loteamento aprovado', 'Approved subdivision', 'Loteo aprobado', 'تقسيم معتمد')
        ]),
        G('incorporacao', L('Incorporação', 'Development', 'Promoción', 'التطوير'), [
          S('condominio_desenvolvimento', 'Condomínio horizontal ou vertical em desenvolvimento (incorporação)', 'Horizontal or vertical condominium under development', 'Condominio horizontal o vertical en desarrollo (promoción)', 'مجمع أفقي أو رأسي قيد التطوير'),
          S('area_incorporacao', 'Área para incorporação', 'Land for development', 'Área para promoción', 'أرض للتطوير'),
          S('retrofit_urbano', 'Retrofit urbano (requalificação de edifício)', 'Urban retrofit (building requalification)', 'Retrofit urbano (recalificación de edificio)', 'تجديد حضري (إعادة تأهيل مبنى)'),
          S('gleba_urbana', 'Gleba urbana para incorporação / parcelamento', 'Urban tract for development / subdivision', 'Gleba urbana para promoción / parcelación', 'أرض حضرية للتطوير / التقسيم')
        ]),
        G('hospitalidade', L('Hospitalidade', 'Hospitality', 'Hospitalidad', 'الضيافة'), [
          S('hotel', 'Hotel', 'Hotel', 'Hotel', 'فندق'),
          S('resort', 'Resort', 'Resort', 'Resort', 'منتجع'),
          S('pousada', 'Pousada', 'Inn', 'Posada', 'نُزل'),
          S('condo_hotel', 'Condo-hotel', 'Condo-hotel', 'Condo-hotel', 'فندق بنظام الوحدات')
        ]),
        G('especiais', L('Comercial e especiais', 'Commercial & special', 'Comercial y especiales', 'تجارية وخاصة'), [
          S('shopping_center', 'Shopping center / strip mall (centro de conveniência)', 'Shopping centre / strip mall (convenience centre)', 'Centro comercial / strip mall (centro de conveniencia)', 'مركز تسوق / ستريب مول'),
          S('parque_tematico', 'Parque temático / empreendimento especial (ex.: cemitério parque, marina)', 'Theme park / special development (e.g. memorial park, marina)', 'Parque temático / emprendimiento especial (p. ej., cementerio parque, marina)', 'مدينة ملاهٍ / مشروع خاص (مثل مقبرة حديقة، مرسى)'),
          S('cemiterio', 'Cemitério / parque memorial', 'Cemetery / memorial park', 'Cementerio / parque memorial', 'مقبرة / حديقة تذكارية')
        ])
      ]
    }
  ];
  // lista plana de subtipos em cada categoria (compatível com o formato antigo)
  CATEGORIAS.forEach(c => { c.subcategorias = [].concat(...c.grupos.map(g => g.subcategorias)); });

  // Frente / finalidade: Comprar (compra e venda) ou Investir (empreendimentos) — as duas usam as mesmas 5 categorias
  const FRENTES = [
    {
      id: 'compra', codigo: 'C',
      nome: L('Compra e Venda de Imóveis', 'Real Estate Sales', 'Compraventa de Inmuebles', 'بيع وشراء العقارات'),
      descricao: L('Ativos prontos, avulsos ou de uso direto — foco em aquisição, venda ou repasse',
        'Ready, standalone or direct-use assets — acquisition, sale or transfer',
        'Activos listos, individuales o de uso directo — adquisición, venta o traspaso',
        'أصول جاهزة أو منفردة أو للاستخدام المباشر — للشراء أو البيع أو التنازل'),
      categorias: CATEGORIAS
    },
    {
      id: 'investimento', codigo: 'I',
      nome: L('Investimentos (Empreendimentos Imobiliários)', 'Investments (Real Estate Developments)', 'Inversiones (Emprendimientos Inmobiliarios)', 'الاستثمارات (مشاريع عقارية)'),
      descricao: L('Projetos estruturados, desenvolvimentos, expansões ou operações voltadas a aporte, participação, incorporação ou retorno de capital',
        'Structured projects, developments, expansions or operations for capital contribution, equity, development or returns',
        'Proyectos estructurados, desarrollos, expansiones u operaciones de aporte, participación, promoción o retorno de capital',
        'مشاريع منظمة وتطويرات وتوسعات أو عمليات للمساهمة أو المشاركة أو التطوير أو عائد رأس المال'),
      categorias: CATEGORIAS
    }
  ];

  // Estágio de obra
  const STATUS = [
    { id: 'na_planta', nome: L('Na planta / lançamento', 'Off-plan / launch', 'Sobre plano / lanzamiento', 'على المخطط / إطلاق') },
    { id: 'em_construcao', nome: L('Em construção', 'Under construction', 'En construcción', 'قيد الإنشاء') },
    { id: 'pronto', nome: L('Pronto para morar / novo', 'Ready / new', 'Listo para habitar / nuevo', 'جاهز / جديد') },
    { id: 'usado', nome: L('Usado / retrofitado', 'Resale / retrofitted', 'Usado / rehabilitado', 'مستعمل / مُجدَّد') }
  ];

  // Condição de mobiliário (principalmente Residencial; adaptável ao Comercial)
  const MOBILIARIO = [
    { id: 'porteira_fechada', nome: L('Porteira fechada (turnkey)', 'Turnkey', 'Llave en mano (turnkey)', 'جاهز بالكامل (تسليم مفتاح)'),
      descricao: L('Pronto para morar ou operar, com mobília completa, decoração, eletrodomésticos e itens de uso',
        'Ready to live in or operate, fully furnished and decorated, with appliances and household items',
        'Listo para habitar u operar, con mobiliario completo, decoración, electrodomésticos y enseres',
        'جاهز للسكن أو التشغيل، مفروش بالكامل مع الديكور والأجهزة والمستلزمات') },
    { id: 'mobiliado', nome: L('Mobiliado', 'Furnished', 'Amueblado', 'مفروش'),
      descricao: L('Com móveis planejados e mobiliário principal, sem itens pessoais ou decoração fina',
        'Built-in and main furniture, without personal items or fine decoration',
        'Con muebles a medida y mobiliario principal, sin enseres personales ni decoración fina',
        'أثاث مدمج وأثاث رئيسي، دون أغراض شخصية أو ديكور فاخر') },
    { id: 'semimobiliado', nome: L('Semimobiliado', 'Semi-furnished', 'Semiamueblado', 'شبه مفروش'),
      descricao: L('Apenas marcenaria fixa/planejados e instalações básicas, sem móveis soltos',
        'Fixed joinery/built-ins and basic fittings only, no loose furniture',
        'Solo carpintería fija/a medida e instalaciones básicas, sin muebles sueltos',
        'نجارة ثابتة/مدمجة وتجهيزات أساسية فقط، دون أثاث منفصل') },
    { id: 'vazio', nome: L('Aberto / vazio', 'Unfurnished', 'Sin amueblar', 'غير مفروش'),
      descricao: L('Sem mobília, entregue apenas com acabamentos estruturais (pisos, revestimentos, louças e metais)',
        'No furniture, delivered with structural finishes only (floors, tiling, sanitaryware and fittings)',
        'Sin muebles, entregado solo con acabados estructurales (suelos, revestimientos, sanitarios y grifería)',
        'بدون أثاث، يُسلَّم بالتشطيبات الإنشائية فقط (أرضيات، تكسيات، أدوات صحية وتجهيزات)') }
  ];
  // categorias em que o mobiliário é pedido
  const COM_MOBILIARIO = ['residencial', 'comercial'];
  const MOVIDOS = { hotel: { de: 'comercial', para: 'terrenos' }, resort: { de: 'comercial', para: 'terrenos' }, pousada: { de: 'comercial', para: 'terrenos' }, condo_hotel: { de: 'comercial', para: 'terrenos' },
    lote_residencial: { de: 'terrenos', para: 'residencial' }, terreno_comercial: { de: 'terrenos', para: 'comercial' }, area_industrial: { de: 'terrenos', para: 'industrial' } };
  const SEM_MOB = ['lote_residencial', 'terreno_comercial'];   // terrenos: sem mobiliário

  // ---------- conversão dos ids antigos (cadastros e rascunhos já existentes) ----------
  const MIGRA_SUB = {
    casas: 'casa_rua', condominio_fechado: 'casa_condominio', condominio_aberto: 'casa_rua', apartamentos: 'apto_padrao',
    lofts: 'studio_loft', terrenos_residenciais: 'lote_residencial', salas: 'sala_comercial', escritorios: 'andar_corporativo',
    galpoes: 'galpao_logistico', lojas: 'loja_rua', predios_comerciais: 'predio_monousuario', terrenos_comerciais: 'terreno_comercial',
    fazendas: 'fazenda_agricultura', chacaras: 'chacara', glebas: 'sitio', loteamento_aberto: 'loteamento_aprovado',
    loteamento_fechado: 'loteamento_aprovado', loteamento_industrial: 'area_industrial', condominio_lotes: 'loteamento_aprovado',
    shopping: 'loja_shopping', outlet: 'loja_shopping', centros_empresariais: 'predio_monousuario',
    condominios_logisticos: 'condominio_logistico', hoteis: 'hotel', resorts: 'resort', pousadas: 'pousada', parques: 'resort',
    incorporacao_residencial: 'area_incorporacao', incorporacao_mista: 'area_incorporacao', saude_educacao: 'clinica',
    infraestrutura: 'centro_distribuicao'
  };
  const MIGRA_STATUS = { em_desenvolvimento: 'em_construcao' };
  const MIGRA_MOB = { Sim: 'mobiliado', 'Não': 'vazio', sim: 'mobiliado', nao: 'vazio' };

  // Selo / validação da governança
  const SELOS = [
    { id: 'auditado', nome: L('Auditado', 'Audited', 'Auditado', 'مُدقَّق') },
    { id: 'ouro', nome: L('Selo Ouro', 'Gold Seal', 'Sello Oro', 'الختم الذهبي') },
    { id: 'destaque', nome: L('Destaque', 'Featured', 'Destacado', 'مميز') }
  ];

  // Diretriz de moedas e câmbio: a plataforma opera exclusivamente em BRL, USD e EUR
  const MOEDAS = ['BRL', 'USD', 'EUR'];
  const MOEDAS_ANUNCIO = ['BRL', 'USD', 'EUR', 'GBP', 'JPY', 'SAR', 'INR'];   // moedas aceitas no anúncio (diretoria 22/12)

  // ---------- consultas ----------
  const indice = {};
  CATEGORIAS.forEach(c => c.grupos.forEach(g => g.subcategorias.forEach(s => { indice[s.id] = { categoria: c, grupo: g, subcategoria: s }; })));

  const TAXONOMIA = {
    FRENTES, CATEGORIAS, STATUS, MOBILIARIO, COM_MOBILIARIO, SELOS, MOEDAS, MOEDAS_ANUNCIO,
    frente: id => FRENTES.find(f => f.id === id) || null,
    categoria: id => CATEGORIAS.find(c => c.id === id) || null,
    status: id => STATUS.find(s => s.id === (MIGRA_STATUS[id] || id)) || null,
    mobiliario: id => MOBILIARIO.find(m => m.id === id) || null,
    // pede mobiliário nesta categoria?
    pedeMobiliario: (cat, sub) => COM_MOBILIARIO.includes(cat) && !SEM_MOB.includes(sub),
    // { categoria, grupo, subcategoria } a partir do id do subtipo (aceita ids antigos)
    // subtipos que mudaram de categoria (PDF da diretoria): aceita a categoria anterior vinda de um navegador desatualizado
    corrigirCategoria(o) { const m = MOVIDOS[o && o.subcategoria]; if (m && o.categoria === m.de) o.categoria = m.para; return o; },
    caminho: subId => indice[subId] || indice[MIGRA_SUB[subId]] || null,
    // confere se a combinação frente → categoria → subtipo existe
    valida(frente, categoria, subcategoria) {
      const c = indice[subcategoria];
      return !!c && !!FRENTES.find(f => f.id === frente) && c.categoria.id === categoria;
    },
    // converte um cadastro antigo para os tipos novos (altera e devolve o próprio objeto)
    migrar(o) {
      if (!o || typeof o !== 'object') return o;
      if (o.subcategoria && !indice[o.subcategoria] && MIGRA_SUB[o.subcategoria]) o.subcategoria = MIGRA_SUB[o.subcategoria];
      if (o.subcategoria && indice[o.subcategoria]) o.categoria = indice[o.subcategoria].categoria.id;
      if (o.situacao && MIGRA_STATUS[o.situacao]) o.situacao = MIGRA_STATUS[o.situacao];
      const e = o.esp && typeof o.esp === 'object' ? o.esp : null, velho = o.mobiliado != null ? o.mobiliado : e && e.mobiliado;
      if (velho != null) { if (!o.mobiliario && MIGRA_MOB[velho]) o.mobiliario = MIGRA_MOB[velho]; delete o.mobiliado; if (e) delete e.mobiliado; }
      return o;
    },
    nome: (obj, idioma) => (obj && obj.nome && (obj.nome[idioma] || obj.nome.pt)) || ''
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = TAXONOMIA;
  else raiz.TAXONOMIA = TAXONOMIA;
})(typeof window !== 'undefined' ? window : globalThis);

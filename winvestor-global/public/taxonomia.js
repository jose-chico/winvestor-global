// =====================================================
// WINVESTOR.GLOBAL — TAXONOMIA DE ATIVOS (fonte única: front-end e back-end usam este mesmo arquivo)
// 3 níveis, conforme a diretoria: Frente / Operação → Categoria (Título) → Subcategoria (Subtítulo)
// + atributos de cada cadastro: Status, Selo / Validação e Localização (País / UF / Cidade)
// + moedas da plataforma: somente Real (BRL), Dólar (USD) e Euro (EUR)
// =====================================================
(function (raiz) {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });

  const FRENTES = [
    {
      id: 'compra',
      nome: L('Compra e Venda de Imóveis', 'Real Estate Sales', 'Compraventa de Inmuebles', 'بيع وشراء العقارات'),
      descricao: L('Ativos prontos, avulsos ou de uso direto — foco em aquisição, venda ou repasse',
        'Ready, standalone or direct-use assets — acquisition, sale or transfer',
        'Activos listos, individuales o de uso directo — adquisición, venta o traspaso',
        'أصول جاهزة أو منفردة أو للاستخدام المباشر — للشراء أو البيع أو التنازل'),
      categorias: [
        {
          id: 'residencial', codigo: '1.1', nome: L('Residencial', 'Residential', 'Residencial', 'سكني'),
          subcategorias: [
            { id: 'casas', nome: L('Casas', 'Houses', 'Casas', 'منازل'), detalhe: L('Térreas, sobrados, casas em condomínio, casas de vila', 'Single-storey, townhouses, gated and village houses', 'De una planta, dúplex, en condominio, de villa', 'طابق واحد، دوبلكس، داخل مجمعات وقرى') },
            { id: 'condominio_fechado', nome: L('Condomínio fechado', 'Gated community', 'Condominio cerrado', 'مجمع مغلق'), detalhe: L('Casas e lotes/terrenos em condomínios fechados', 'Houses and lots in gated communities', 'Casas y lotes en condominios cerrados', 'منازل وأراضٍ داخل مجمعات مغلقة') },
            { id: 'condominio_aberto', nome: L('Condomínio aberto', 'Open community', 'Condominio abierto', 'مجمع مفتوح'), detalhe: L('Casas e lotes/terrenos em condomínios abertos', 'Houses and lots in open communities', 'Casas y lotes en condominios abiertos', 'منازل وأراضٍ داخل مجمعات مفتوحة') },
            { id: 'apartamentos', nome: L('Apartamentos', 'Apartments', 'Apartamentos', 'شقق'), detalhe: L('Padrão, cobertura, penthouse, garden/térreo, studio, flat', 'Standard, penthouse, garden, studio, serviced flat', 'Estándar, ático, penthouse, garden, estudio, flat', 'عادية، بنتهاوس، حديقة، استوديو، شقة فندقية') },
            { id: 'lofts', nome: L('Lofts e estúdios residenciais', 'Lofts and residential studios', 'Lofts y estudios residenciales', 'لوفت واستوديوهات سكنية') },
            { id: 'terrenos_residenciais', nome: L('Terrenos e lotes residenciais', 'Residential land and lots', 'Terrenos y lotes residenciales', 'أراضٍ وقطع سكنية'), detalhe: L('Urbanos, de esquina, em área verde/reserva', 'Urban, corner, green-area/reserve', 'Urbanos, de esquina, en área verde/reserva', 'حضرية، زاوية، في مناطق خضراء') }
          ]
        },
        {
          id: 'comercial', codigo: '1.2', nome: L('Comercial', 'Commercial', 'Comercial', 'تجاري'),
          subcategorias: [
            { id: 'salas', nome: L('Salas comerciais e conjuntos', 'Office suites', 'Salas comerciales y conjuntos', 'مكاتب ومجموعات مكاتب') },
            { id: 'escritorios', nome: L('Escritórios e lajes corporativas', 'Offices and corporate floors', 'Oficinas y plantas corporativas', 'مكاتب وطوابق للشركات'), detalhe: L('Coworking, edifícios comerciais', 'Coworking, office buildings', 'Coworking, edificios comerciales', 'مساحات عمل مشتركة، مبانٍ تجارية') },
            { id: 'galpoes', nome: L('Galpões e armazéns', 'Warehouses', 'Galpones y almacenes', 'مستودعات ومخازن'), detalhe: L('Logísticos, industriais, distribuição', 'Logistics, industrial, distribution', 'Logísticos, industriales, distribución', 'لوجستية، صناعية، توزيع') },
            { id: 'lojas', nome: L('Lojas e pontos comerciais', 'Retail units', 'Locales y puntos comerciales', 'محلات ونقاط تجارية'), detalhe: L('De rua, galerias, térreos', 'Street, arcade, ground floor', 'De calle, galerías, planta baja', 'على الشارع، في الممرات، طابق أرضي') },
            { id: 'predios_comerciais', nome: L('Prédios comerciais inteiros', 'Whole commercial buildings', 'Edificios comerciales completos', 'مبانٍ تجارية كاملة') },
            { id: 'terrenos_comerciais', nome: L('Terrenos e lotes comerciais', 'Commercial land and lots', 'Terrenos y lotes comerciales', 'أراضٍ وقطع تجارية'), detalhe: L('Avenidas, eixos comerciais, zonas mistas', 'Avenues, commercial corridors, mixed zones', 'Avenidas, ejes comerciales, zonas mixtas', 'جادات، محاور تجارية، مناطق مختلطة') }
          ]
        },
        {
          id: 'rural', codigo: '1.3', nome: L('Rural e Agro', 'Rural and Agribusiness', 'Rural y Agro', 'ريفي وزراعي'),
          subcategorias: [
            { id: 'fazendas', nome: L('Fazendas', 'Farms', 'Haciendas', 'مزارع'), detalhe: L('Pecuária, agricultura, lavoura, integração lavoura-pecuária, reflorestamento', 'Cattle, crops, crop-livestock integration, reforestation', 'Ganadería, agricultura, integración agrícola-ganadera, reforestación', 'تربية مواشٍ، زراعة، تكامل زراعي حيواني، تشجير') },
            { id: 'chacaras', nome: L('Chácaras e sítios', 'Small farms and country homes', 'Quintas y fincas', 'بيوت ريفية ومزارع صغيرة'), detalhe: L('Lazer, moradia rural, produção familiar', 'Leisure, rural living, family production', 'Ocio, vivienda rural, producción familiar', 'ترفيه، سكن ريفي، إنتاج عائلي') },
            { id: 'glebas', nome: L('Áreas e glebas rurais brutas', 'Raw rural land', 'Áreas y glebas rurales en bruto', 'أراضٍ ريفية خام') },
            { id: 'haras', nome: L('Haras e propriedades equestres', 'Stud farms and equestrian estates', 'Haras y propiedades ecuestres', 'إسطبلات وعقارات للفروسية') }
          ]
        }
      ]
    },
    {
      id: 'investimento',
      nome: L('Investimentos (Empreendimentos Imobiliários)', 'Investments (Real Estate Developments)', 'Inversiones (Emprendimientos Inmobiliarios)', 'الاستثمارات (مشاريع عقارية)'),
      descricao: L('Projetos estruturados, desenvolvimentos, expansões ou operações voltadas a aporte, participação, incorporação ou retorno de capital',
        'Structured projects, developments, expansions or operations for capital contribution, equity, development or returns',
        'Proyectos estructurados, desarrollos, expansiones u operaciones de aporte, participación, promoción o retorno de capital',
        'مشاريع منظمة وتطويرات وتوسعات أو عمليات للمساهمة أو المشاركة أو التطوير أو عائد رأس المال'),
      categorias: [
        {
          id: 'loteamentos', codigo: '2.1', nome: L('Loteamentos e Urbanismo', 'Land Subdivision and Urban Development', 'Loteos y Urbanismo', 'تقسيم الأراضي والتطوير الحضري'),
          subcategorias: [
            { id: 'loteamento_aberto', nome: L('Loteamento aberto', 'Open subdivision', 'Loteo abierto', 'تقسيم مفتوح'), detalhe: L('Planejado, expansão urbana, bairros planejados', 'Planned, urban expansion, master-planned districts', 'Planificado, expansión urbana, barrios planificados', 'مخطط، توسع حضري، أحياء مخططة') },
            { id: 'loteamento_fechado', nome: L('Loteamento fechado', 'Gated subdivision', 'Loteo cerrado', 'تقسيم مغلق'), detalhe: L('Com controle de acesso, infraestrutura completa, alto padrão', 'Access control, full infrastructure, high-end', 'Con control de acceso, infraestructura completa, alto nivel', 'تحكم بالدخول، بنية تحتية كاملة، فاخر') },
            { id: 'loteamento_industrial', nome: L('Loteamentos industriais e empresariais', 'Industrial and business parks', 'Loteos industriales y empresariales', 'مناطق صناعية وتجارية'), detalhe: L('Polos logísticos planejados', 'Planned logistics hubs', 'Polos logísticos planificados', 'مراكز لوجستية مخططة') },
            { id: 'condominio_lotes', nome: L('Condomínios de lotes / land banking', 'Lot condominiums / land banking', 'Condominios de lotes / land banking', 'مجمعات قطع أراضٍ / ادخار الأراضي') }
          ]
        },
        {
          id: 'varejo_servicos', codigo: '2.2', nome: L('Varejo, Serviços e Complexos Comerciais', 'Retail, Services and Commercial Complexes', 'Retail, Servicios y Complejos Comerciales', 'التجزئة والخدمات والمجمعات التجارية'),
          subcategorias: [
            { id: 'shopping', nome: L('Shopping centers e strip malls', 'Shopping centres and strip malls', 'Centros comerciales y strip malls', 'مراكز تسوق ومراكز شريطية') },
            { id: 'outlet', nome: L('Outlet centers e galerias comerciais', 'Outlet centres and retail arcades', 'Outlets y galerías comerciales', 'منافذ بيع ومعارض تجارية') },
            { id: 'centros_empresariais', nome: L('Centros empresariais e business parks', 'Business centres and business parks', 'Centros empresariales y business parks', 'مراكز أعمال ومجمعات شركات'), detalhe: L('Complexos corporativos', 'Corporate complexes', 'Complejos corporativos', 'مجمعات للشركات') },
            { id: 'condominios_logisticos', nome: L('Condomínios logísticos e centros de distribuição', 'Logistics parks and distribution centres', 'Condominios logísticos y centros de distribución', 'مجمعات لوجستية ومراكز توزيع'), detalhe: L('Build-to-suit / multi-cliente', 'Build-to-suit / multi-tenant', 'Build-to-suit / multicliente', 'بناء حسب الطلب / متعدد العملاء') }
          ]
        },
        {
          id: 'hospitalidade', codigo: '2.3', nome: L('Hospitalidade, Turismo e Lazer', 'Hospitality, Tourism and Leisure', 'Hospitalidad, Turismo y Ocio', 'الضيافة والسياحة والترفيه'),
          subcategorias: [
            { id: 'hoteis', nome: L('Hotéis e redes hoteleiras / multipropriedade', 'Hotels and chains / timeshare', 'Hoteles y cadenas / multipropiedad', 'فنادق وسلاسل فندقية / ملكية مشتركة') },
            { id: 'resorts', nome: L('Resorts e complexos turísticos integrados', 'Resorts and integrated tourism complexes', 'Resorts y complejos turísticos integrados', 'منتجعات ومجمعات سياحية متكاملة') },
            { id: 'pousadas', nome: L('Pousadas e ecoturismo estruturado', 'Inns and structured eco-tourism', 'Posadas y ecoturismo estructurado', 'نُزل وسياحة بيئية منظمة') },
            { id: 'parques', nome: L('Parques temáticos, clubes e complexos de lazer', 'Theme parks, clubs and leisure complexes', 'Parques temáticos, clubes y complejos de ocio', 'مدن ملاهٍ ونوادٍ ومجمعات ترفيه') }
          ]
        },
        {
          id: 'incorporacao', codigo: '2.4', nome: L('Incorporação e Projetos Especiais', 'Development and Special Projects', 'Promoción y Proyectos Especiales', 'التطوير العقاري والمشاريع الخاصة'),
          subcategorias: [
            { id: 'incorporacao_residencial', nome: L('Incorporações residenciais', 'Residential developments', 'Promociones residenciales', 'مشاريع سكنية'), detalhe: L('Lançamentos na planta, obras em andamento, retrofit residencial', 'Off-plan launches, under construction, residential retrofit', 'Lanzamientos sobre plano, obras en curso, retrofit residencial', 'إطلاقات على المخطط، قيد الإنشاء، تجديد سكني') },
            { id: 'incorporacao_mista', nome: L('Incorporações comerciais e mistas', 'Commercial and mixed-use developments', 'Promociones comerciales y mixtas', 'مشاريع تجارية ومتعددة الاستخدام'), detalhe: L('Mixed-use, retrofit comercial', 'Mixed-use, commercial retrofit', 'Uso mixto, retrofit comercial', 'متعددة الاستخدام، تجديد تجاري') },
            { id: 'saude_educacao', nome: L('Saúde, educação e senior living', 'Healthcare, education and senior living', 'Salud, educación y senior living', 'الصحة والتعليم وسكن كبار السن'), detalhe: L('Clínicas/hospitais, campi, residenciais sênior', 'Clinics/hospitals, campuses, senior residences', 'Clínicas/hospitales, campus, residencias sénior', 'عيادات/مستشفيات، حرم جامعية، مساكن لكبار السن') },
            { id: 'infraestrutura', nome: L('Infraestrutura / projetos de base', 'Infrastructure / base projects', 'Infraestructura / proyectos de base', 'البنية التحتية / مشاريع أساسية'), detalhe: L('Portos/áreas retroportuárias, energia/utilidades, cemitérios-parque', 'Ports/back-port areas, energy/utilities, memorial parks', 'Puertos/áreas retroportuarias, energía/servicios, cementerios-parque', 'موانئ ومناطق خلفية، طاقة ومرافق، مقابر حدائق') }
          ]
        }
      ]
    }
  ];

  // Status do ativo (obra / prontidão)
  const STATUS = [
    { id: 'pronto', nome: L('Pronto', 'Ready', 'Listo', 'جاهز') },
    { id: 'na_planta', nome: L('Na planta', 'Off-plan', 'Sobre plano', 'على المخطط') },
    { id: 'em_desenvolvimento', nome: L('Em desenvolvimento', 'In development', 'En desarrollo', 'قيد التطوير') }
  ];

  // Selo / validação da governança
  const SELOS = [
    { id: 'auditado', nome: L('Auditado', 'Audited', 'Auditado', 'مُدقَّق') },
    { id: 'ouro', nome: L('Selo Ouro', 'Gold Seal', 'Sello Oro', 'الختم الذهبي') },
    { id: 'destaque', nome: L('Destaque', 'Featured', 'Destacado', 'مميز') }
  ];

  // Diretriz de moedas e câmbio: a plataforma opera exclusivamente em BRL, USD e EUR
  const MOEDAS = ['BRL', 'USD', 'EUR'];

  // ---------- consultas ----------
  const indice = {};
  FRENTES.forEach(f => f.categorias.forEach(c => c.subcategorias.forEach(s => { indice[s.id] = { frente: f, categoria: c, subcategoria: s }; })));

  const TAXONOMIA = {
    FRENTES, STATUS, SELOS, MOEDAS,
    frente: id => FRENTES.find(f => f.id === id) || null,
    categoria: id => { for (const f of FRENTES) { const c = f.categorias.find(x => x.id === id); if (c) return c; } return null; },
    // { frente, categoria, subcategoria } a partir do id da subcategoria
    caminho: subId => indice[subId] || null,
    // confere se a combinação frente → categoria → subcategoria existe
    valida(frente, categoria, subcategoria) {
      const c = indice[subcategoria];
      return !!c && c.frente.id === frente && c.categoria.id === categoria;
    },
    nome: (obj, idioma) => (obj && obj.nome && (obj.nome[idioma] || obj.nome.pt)) || ''
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = TAXONOMIA;
  else raiz.TAXONOMIA = TAXONOMIA;
})(typeof window !== 'undefined' ? window : globalThis);

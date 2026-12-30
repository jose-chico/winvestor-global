// =====================================================
// WINVESTOR.GLOBAL — DADOS DE EXEMPLO (MOCK)
// Depois, estes dados virão do back-end / banco de dados.
// Valores de imóveis, rentabilidade e Match Score são ilustrativos.
// =====================================================

// regiao: "brasil" | "eua" | "europa" | "golfo" (Arábia Saudita / Dubai) | "japao"  (usado pelos polos do globo)
const IMOVEIS = [
  { id: 1,  tipo: "Casa",        cidade: "Florianópolis", pais: "Brasil",   regiao: "brasil", lat: -27.59, lng: -48.55, precoBRL: 2850000,  rentabilidade: 7.2,  match: 95, selo: "auditado", condicoes: ["Aceita permuta", "Aceita parcelamento"], moedaForte: false, finalidade: "comprar",
    frente: "compra", categoria: "residencial", subcategoria: "casa_praia", situacao: "pronto", mobiliario: "mobiliado", uf: "SC",
    titulo: { pt: "Casa com piscina e vista para o mar", en: "Pool house with ocean view", es: "Casa con piscina y vista al mar", ar: "منزل بمسبح وإطلالة على البحر" } },
  { id: 2,  tipo: "Casa",        cidade: "Miami",         pais: "EUA",      regiao: "eua",    lat: 25.76,  lng: -80.19, precoBRL: 9800000,  rentabilidade: 8.6,  match: 90, selo: "ouro", dd: true,         moedaForte: true,  finalidade: "ambos", estrategia: "Short-Term Rental (Temporada)",
    frente: "compra", categoria: "residencial", subcategoria: "casa_condominio", situacao: "pronto", mobiliario: "porteira_fechada", uf: "FL",
    titulo: { pt: "Mansão em condomínio fechado", en: "Gated-community mansion", es: "Mansión en condominio cerrado", ar: "قصر في مجمع مسوّر" } },
  { id: 3,  tipo: "Comercial",   cidade: "São Paulo",     pais: "Brasil",   regiao: "brasil", lat: -23.55, lng: -46.63, precoBRL: 45000000, rentabilidade: 9.4,  match: 89, selo: "auditado", moedaForte: false, finalidade: "investir", estrategia: "Ativo corporativo / Sale & Leaseback",
    frente: "investimento", categoria: "comercial", subcategoria: "predio_monousuario", situacao: "pronto", mobiliario: "vazio", uf: "SP",
    titulo: { pt: "Edifício corporativo AAA", en: "Grade-AAA office building", es: "Edificio corporativo AAA", ar: "مبنى مكاتب من الفئة AAA" } },
  { id: 4,  tipo: "Casa",        cidade: "Lisboa",        pais: "Portugal", regiao: "europa", lat: 38.72,  lng: -9.14,  precoBRL: 6200000,  rentabilidade: 6.1,  match: 93, selo: "auditado", condicoes: ["Aceita parcelamento"], moedaForte: true,  finalidade: "comprar",
    frente: "compra", categoria: "residencial", subcategoria: "villa", situacao: "pronto", mobiliario: "mobiliado", uf: null,
    titulo: { pt: "Villa de alto padrão", en: "High-end villa", es: "Villa de alto nivel", ar: "فيلا فاخرة" } },
  { id: 5,  tipo: "Resort",      cidade: "Porto Seguro",  pais: "Brasil",   regiao: "brasil", lat: -16.45, lng: -39.06, precoBRL: 18500000, rentabilidade: 11.2, match: 85, selo: "ouro", dd: true,         moedaForte: false, finalidade: "investir", estrategia: "Incorporação em captação (SPE / SCP)",
    frente: "investimento", categoria: "comercial", subcategoria: "resort", situacao: "em_construcao", mobiliario: "porteira_fechada", uf: "BA",
    titulo: { pt: "Resort com 40 bangalôs", en: "Resort with 40 bungalows", es: "Resort con 40 bungalós", ar: "منتجع بـ40 كوخًا" } },
  { id: 6,  tipo: "Comercial",   cidade: "Dubai",         pais: "EAU",      regiao: "golfo",  lat: 25.20,  lng: 55.27,  precoBRL: 62000000, rentabilidade: 8.9,  match: 95, selo: "auditado", moedaForte: true,  finalidade: "investir", estrategia: "Renda de locação (Yield)",
    frente: "investimento", categoria: "comercial", subcategoria: "andar_corporativo", situacao: "na_planta", mobiliario: "vazio", uf: null,
    titulo: { pt: "Torre de escritórios premium", en: "Premium office tower", es: "Torre de oficinas premium", ar: "برج مكاتب فاخر" } },
  { id: 7,  tipo: "Apartamento", cidade: "Nova York",     pais: "EUA",      regiao: "eua",    lat: 40.78,  lng: -73.97, precoBRL: 7400000,  rentabilidade: 5.4,  match: 82, selo: "auditado", condicoes: ["Aceita parcelamento"], moedaForte: true,  finalidade: "comprar",
    frente: "compra", categoria: "residencial", subcategoria: "apto_alto_padrao", situacao: "pronto", mobiliario: "mobiliado", uf: "NY",
    titulo: { pt: "Apartamento frente ao parque", en: "Park-front apartment", es: "Apartamento frente al parque", ar: "شقة مطلة على الحديقة" } },
  { id: 8,  tipo: "Terreno",     cidade: "Palmas",        pais: "Brasil",   regiao: "brasil", lat: -10.18, lng: -48.33, precoBRL: 24000000, rentabilidade: 12.5, match: 88, selo: "ouro", dd: true,         moedaForte: false, finalidade: "investir", estrategia: "Terra produtiva / Agronegócio",
    frente: "compra", categoria: "agro", subcategoria: "fazenda_agricultura", situacao: "pronto", uf: "TO",
    titulo: { pt: "Fazenda produtiva 1.200 ha", en: "Productive farm, 1,200 ha", es: "Hacienda productiva 1.200 ha", ar: "مزرعة منتجة 1200 هكتار" } },
  { id: 9,  tipo: "Apartamento", cidade: "Madri",         pais: "Espanha",  regiao: "europa", lat: 40.42,  lng: -3.70,  precoBRL: 5100000,  rentabilidade: 6.8,  match: 91, selo: "auditado", moedaForte: true,  finalidade: "ambos", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "residencial", subcategoria: "cobertura", situacao: "pronto", mobiliario: "porteira_fechada", uf: null,
    titulo: { pt: "Cobertura duplex", en: "Duplex penthouse", es: "Ático dúplex", ar: "بنتهاوس دوبلكس" } },
  { id: 10, tipo: "Comercial",   cidade: "Curitiba",      pais: "Brasil",   regiao: "brasil", lat: -25.43, lng: -49.27, precoBRL: 13200000, rentabilidade: 10.1, match: 87, selo: "auditado", moedaForte: false, finalidade: "investir", estrategia: "Galpão logístico locado",
    frente: "compra", categoria: "industrial", subcategoria: "galpao_logistico", situacao: "pronto", uf: "PR",
    titulo: { pt: "Galpão logístico", en: "Logistics warehouse", es: "Galpón logístico", ar: "مستودع لوجستي" } },
  { id: 11, tipo: "Apartamento", cidade: "Orlando",       pais: "EUA",      regiao: "eua",    lat: 28.54,  lng: -81.38, precoBRL: 1650000,  rentabilidade: 9.0,  match: 94, selo: "ouro", dd: true,         moedaForte: true,  finalidade: "ambos", estrategia: "Short-Term Rental (Temporada)",
    frente: "compra", categoria: "residencial", subcategoria: "studio_loft", situacao: "pronto", mobiliario: "mobiliado", uf: "FL",
    titulo: { pt: "Studio para renda", en: "Income studio apartment", es: "Estudio para renta", ar: "استوديو للدخل" } },
  { id: 12, tipo: "Terreno",     cidade: "Goiânia",       pais: "Brasil",   regiao: "brasil", lat: -16.68, lng: -49.25, precoBRL: 980000,   rentabilidade: 7.9,  match: 80, selo: "auditado", condicoes: ["Aceita permuta"], moedaForte: false, finalidade: "comprar",
    frente: "compra", categoria: "terrenos", subcategoria: "lote_residencial", situacao: "pronto", uf: "GO",
    titulo: { pt: "Lote em área de expansão", en: "Lot in growth area", es: "Lote en zona de expansión", ar: "قطعة أرض في منطقة توسع" } },
  { id: 13, tipo: "Apartamento", cidade: "Abu Dhabi",     pais: "EAU",      regiao: "golfo",  lat: 24.45,  lng: 54.38,  precoBRL: 4300000,  rentabilidade: 7.6,  match: 86, selo: "auditado", condicoes: ["Aceita parcelamento"], moedaForte: true,  finalidade: "ambos", estrategia: "Incorporação em captação (SPE / SCP)",
    frente: "compra", categoria: "residencial", subcategoria: "apto_padrao", situacao: "na_planta", mobiliario: "vazio", uf: null,
    titulo: { pt: "Apartamento na orla", en: "Waterfront apartment", es: "Apartamento frente al mar", ar: "شقة على الواجهة البحرية" } },
  { id: 14, tipo: "Apartamento", cidade: "Porto",         pais: "Portugal", regiao: "europa", lat: 41.15,  lng: -8.61,  precoBRL: 2300000,  rentabilidade: 6.4,  match: 92, selo: "ouro", dd: true,         moedaForte: true,  finalidade: "comprar",
    frente: "compra", categoria: "residencial", subcategoria: "apto_padrao", situacao: "usado", mobiliario: "semimobiliado", uf: null,
    titulo: { pt: "Apartamento no centro histórico", en: "Historic-centre apartment", es: "Apartamento en el casco histórico", ar: "شقة في المركز التاريخي" } },
  { id: 15, tipo: "Comercial",   cidade: "Riad",          pais: "Arábia Saudita", regiao: "golfo", lat: 24.71, lng: 46.68, precoBRL: 38000000, rentabilidade: 8.4, match: 90, selo: "auditado", moedaForte: true, finalidade: "investir", estrategia: "Operação estruturada (CRI / Built-to-Suit)",
    frente: "investimento", categoria: "comercial", subcategoria: "loja_shopping", situacao: "em_construcao", mobiliario: "vazio", uf: null,
    titulo: { pt: "Centro comercial no distrito financeiro", en: "Retail centre in the financial district", es: "Centro comercial en el distrito financiero", ar: "مركز تجاري في الحي المالي" } },
  { id: 16, tipo: "Apartamento", cidade: "Tóquio",        pais: "Japão",    regiao: "japao",  lat: 35.68,  lng: 139.69, precoBRL: 5600000,  rentabilidade: 5.2,  match: 88, selo: "auditado", moedaForte: true,  finalidade: "ambos", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "residencial", subcategoria: "apto_alto_padrao", situacao: "pronto", mobiliario: "mobiliado", uf: null,
    titulo: { pt: "Apartamento em Minato", en: "Apartment in Minato", es: "Apartamento en Minato", ar: "شقة في ميناتو" } },
  { id: 17, tipo: "Comercial",   cidade: "Osaka",         pais: "Japão",    regiao: "japao",  lat: 34.69,  lng: 135.50, precoBRL: 21000000, rentabilidade: 6.3,  match: 84, selo: "auditado", moedaForte: true,  finalidade: "investir", estrategia: "Ativo corporativo / Sale & Leaseback",
    frente: "compra", categoria: "comercial", subcategoria: "predio_monousuario", situacao: "pronto", mobiliario: "vazio", uf: null,
    titulo: { pt: "Edifício comercial em Umeda", en: "Commercial building in Umeda", es: "Edificio comercial en Umeda", ar: "مبنى تجاري في أوميدا" } },
  { id: 900, tipo: "Apartamento", cidade: "Mumbai",       pais: "Índia",    regiao: "india",  lat: 19.08,  lng: 72.88,  precoBRL: 7400000,  rentabilidade: 7.1,  match: 87, selo: "auditado", moedaForte: false, finalidade: "ambos", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "residencial", subcategoria: "apto_alto_padrao", situacao: "pronto", mobiliario: "mobiliado", uf: null,
    titulo: { pt: "Apartamento em Bandra, Mumbai", en: "Apartment in Bandra, Mumbai", es: "Apartamento en Bandra, Bombay", ar: "شقة في باندرا، مومباي" } },
  { id: 901, tipo: "Apartamento", cidade: "Londres", pais: "Reino Unido", regiao: "europa", lat: 51.51, lng: -0.13, precoBRL: 8900000, rentabilidade: 5.4, match: 89, selo: "auditado", moedaForte: true, finalidade: "ambos", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "residencial", subcategoria: "apto_alto_padrao", situacao: "pronto", mobiliario: "mobiliado", uf: null,
    titulo: { pt: "Apartamento em Kensington, Londres", en: "Apartment in Kensington, London", es: "Apartamento en Kensington, Londres", ar: "شقة في كنسينغتون، لندن" } },
  { id: 902, tipo: "Apartamento", cidade: "Milão", pais: "Itália", regiao: "europa", lat: 45.46, lng: 9.19, precoBRL: 4700000, rentabilidade: 5.8, match: 86, selo: "auditado", moedaForte: true, finalidade: "ambos", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "residencial", subcategoria: "apto_padrao", situacao: "pronto", mobiliario: "semimobiliado", uf: null,
    titulo: { pt: "Apartamento no centro de Milão", en: "Apartment in central Milan", es: "Apartamento en el centro de Milán", ar: "شقة في وسط ميلانو" } },
  { id: 903, tipo: "Apartamento", cidade: "Paris", pais: "França", regiao: "europa", lat: 48.86, lng: 2.35, precoBRL: 7800000, rentabilidade: 4.6, match: 88, selo: "auditado", moedaForte: true, finalidade: "comprar",
    frente: "compra", categoria: "residencial", subcategoria: "apto_alto_padrao", situacao: "usado", mobiliario: "semimobiliado", uf: null,
    titulo: { pt: "Apartamento no Marais, Paris", en: "Apartment in Le Marais, Paris", es: "Apartamento en Le Marais, París", ar: "شقة في لو ماريه، باريس" } },
  { id: 904, tipo: "Comercial", cidade: "Berlim", pais: "Alemanha", regiao: "europa", lat: 52.52, lng: 13.4, precoBRL: 16500000, rentabilidade: 5.1, match: 85, selo: "auditado", moedaForte: true, finalidade: "investir", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "comercial", subcategoria: "predio_monousuario", situacao: "pronto", mobiliario: "vazio", uf: null,
    titulo: { pt: "Edifício comercial em Mitte, Berlim", en: "Commercial building in Mitte, Berlin", es: "Edificio comercial en Mitte, Berlín", ar: "مبنى تجاري في ميته، برلين" } },
  { id: 905, tipo: "Apartamento", cidade: "Dublin", pais: "Irlanda", regiao: "europa", lat: 53.35, lng: -6.26, precoBRL: 4100000, rentabilidade: 6.0, match: 84, selo: "auditado", moedaForte: true, finalidade: "ambos", estrategia: "Renda de locação (Yield)",
    frente: "compra", categoria: "residencial", subcategoria: "apto_padrao", situacao: "pronto", mobiliario: "mobiliado", uf: null,
    titulo: { pt: "Apartamento no centro de Dublin", en: "Apartment in central Dublin", es: "Apartamento en el centro de Dublín", ar: "شقة في وسط دبلن" } },
  { id: 906, tipo: "Comercial", cidade: "Interlaken", pais: "Suíça", regiao: "europa", lat: 46.69, lng: 7.86, precoBRL: 28000000, rentabilidade: 6.2, match: 85, selo: "auditado", moedaForte: true, finalidade: "investir", estrategia: "Operação estruturada (CRI / Built-to-Suit)",
    frente: "compra", categoria: "comercial", subcategoria: "resort", situacao: "pronto", mobiliario: "mobiliado", uf: null,
    titulo: { pt: "Resort com piscina em Interlaken", en: "Resort with pool in Interlaken", es: "Resort con piscina en Interlaken", ar: "منتجع مع مسبح في إنترلاكن" } }
];

// Cotações de reserva, usadas se a internet/API falhar.
const COTACOES_PADRAO = {
  USDBRL: { valor: 5.30, variacao: 0.00 },
  EURBRL: { valor: 6.15, variacao: 0.00 },
  EURUSD: { valor: 1.16, variacao: 0.00 },
  // moedas do anúncio (diretoria 22/12): só para converter o preço do anúncio; compras, propostas e filtros seguem em BRL, USD e EUR
  GBPBRL: { valor: 7.00, variacao: 0.00 },
  JPYBRL: { valor: 0.0353, variacao: 0.00 },
  SARBRL: { valor: 1.4133, variacao: 0.00 },
  INRBRL: { valor: 0.0631, variacao: 0.00 }
};   // o ticker e os filtros operam em BRL, USD e EUR; o anúncio aceita também GBP, JPY, SAR e INR

// Micro-legendas (briefing da diretoria). Fontes informadas pela diretoria.
const LEGENDAS = [
  { valor: "US$ 654,5 bi", vk: "v_cbe", texto: "legenda1", fonte: "fonte1" },
  { valor: "US$ 79,2 bi", vk: "v_ied", texto: "legenda2", fonte: "fonte2" },
  { valor: "5 milhões", vk: "v_5m", texto: "legenda3", fonte: "fonte3" },
  { valor: "",             texto: "legenda4", fonte: "" }
];

// Manchete da Home: o título fica trocando entre a chamada principal e os números (antes ficavam embaixo do globo)
const MANCHETES = [
  { titulo: "titulo1", sub: "titulo2" },
  { valor: "5 milhões", vk: "v_5m", sub: "legenda3" },
  { valor: "US$ 654,5 bi", vk: "v_cbe", sub: "legenda1" },
  { valor: "US$ 79,2 bi", vk: "v_ied", sub: "legenda2" },
  { titulo: "legenda4", pequeno: true }
];

// Textos da tela em cada idioma.
const TEXTOS = {
  pt: {
    painelSubI: "Escolha a localização e o tipo de ativo. O resultado vem ordenado pela leitura preditiva.",
    painelSubC: "Escolha a localização e o tipo de imóvel.",
    painelInvestir: "Investir",
    painelComprar: "Comprar imóvel",
    anunciarTitulo: "Para anunciantes",
    preditiva: "Leitura preditiva",
    oportunidades: "Oportunidades",
    sandbox: "Sandbox · Dados simulados",
    ativosN: "ativos",
    visaoGlobal: "Visão global · 6 polos conectados",
    captacao: "Captação",
    yieldMedio: "Yield médio",
    radarTitulo: "Radar regional",
    voltarGlobo: "Voltar ao globo", satelite: "Satélite", ruas: "Ruas", mapaRotulo: "Mapa do imóvel", camadasMapa: "Camadas do mapa", mapaFalha: "Não foi possível carregar o mapa agora.", naRegiao: "Na mesma região", finalidadeR: "Finalidade", moedaR: "Moeda", moedaForteS: "Moeda forte",
    home: "Home", governanca: "Governança", ecossistema: "Ecossistema", dolar: "Dólar",
    usuario: "Investidor Demo", som: "Som", somLigar: "Ativar trilha sonora", somDesligar: "Desativar trilha sonora",
    eyebrow: "Brasil · EUA · Europa · Arábia Saudita / Dubai · Japão",
    titulo1: "Invista no Brasil",
    titulo2: "Com Segurança Institucional e Inteligência de Mercado",
    comprar: "Comprar", investir: "Investir", investirTag: "IA preditiva",
    tipoAtivo: "Tipo de ativo", localizacao: "Localização", todos: "Todos",
    Casa: "Casa", Apartamento: "Apartamento", Comercial: "Comercial", Terreno: "Terreno", Resort: "Resort",
    exemplo: 'Ex.: "Ativos em moeda forte com rentabilidade > 8% e Match 90%"',
    buscar: "Buscar", voz: "Buscar por voz",
    sugestoes: "Busca rápida:",
    sug1: "Rentabilidade > 10% a.a.", sug2: "Moeda forte (US$ / €)", sug3: "Match Score > 92%",
    anunciar: "Anunciar", anunciarSub: "Imobiliárias, incorporadoras e proprietários",
    iaMatch: "Match Inteligente",
    mapear: "Mapear Demanda", mapearSub: "Leve o comprador ideal até o seu ativo",
    vitrineTitulo: "Oportunidades em Destaque", vitrineSub: "Selecionados pelo seu perfil e validados pelo Filtro de Confiança.",
    ilustrativo: "Dados ilustrativos do MVP",
    validado: "Validado", ouro: "Selo Ouro", matchScore: "Match", rentab: "Rentab.", aa: "a.a.",
    encontrados: "ativos encontrados", encontrado: "ativo encontrado",
    nenhum: "Nenhum ativo com esses filtros. Tente ampliar a busca.", limpar: "Limpar filtros",
    pular: "Pular abertura", filtroPolo: "Polo:", brasil: "Brasil", eua: "EUA", europa: "Europa", golfo: "Arábia Saudita / Dubai", japao: "Japão",
    globoDica: "Arraste para girar · clique em um polo ou imóvel",
    polos: "Polos estratégicos",
    pilaresTitulo: "Governança Institucional",
    pJur: "Jurídico", pJurTxt: "Verificação de títulos de propriedade, ônus reais e passivos do vendedor antes de qualquer liberação.",
    pFin: "Financeiro", pFinTxt: "Integração bancária direta, conta garantia por marcos e split automático de comissões.",
    pReg: "Regulatório", pRegTxt: "Alinhamento KYC/AML e cartorial, com trilha de auditoria em cada etapa.",
    ecoTitulo: "Ecossistema 360°", ecoSub: "Da vitrine ao pós-venda, numa única infraestrutura. Veja o que já opera no MVP e o que roda em ambiente de demonstração.",
    st_ativo: "Ativo no MVP", st_sandbox: "Sandbox", st_demo: "Demonstração", st_fase2: "Fase 2",
    c1: "Portal de Anúncios", c1a: "Vitrine de imóveis", c1b: "Busca em linguagem natural", c1c: "Painel do anunciante",
    c2: "Filtro de Confiança", c2a: "KYC / AML", c2b: "Cartório digital", c2c: "IA comportamental",
    c3: "Financeiro & Blockchain", c3a: "Smart contracts", c3b: "Gateway de liquidação", c3c: "Câmbio automático",
    c4: "Pós-Venda & Governança", c4a: "Wallet do investidor", c4b: "Rendimentos", c4c: "Mercado P2P",
    rodape: "Infraestrutura de transações imobiliárias internacionais.",
    rodapeAviso: "Ambiente de demonstração (MVP). Imóveis, rentabilidades e Match Score são ilustrativos e não constituem oferta de investimento.",
    cambio: "FX & Mercado", referencia: "valores de referência", atualizado: "atualizado às",
    simular: "Simular financiamento", salvar: "Salvar", fechar: "Fechar",
    selo: "Selo", tipo: "Tipo", origem: "Preço de origem",
    emBreve: "disponível na próxima etapa do MVP.", ouvindo: "Ouvindo…", semVoz: "Seu navegador não suporta busca por voz. Use o Chrome ou o Edge.", erroVoz: "Não consegui ouvir. Tente de novo.",
    menu: "Menu",
    legenda1: "em ativos de brasileiros no exterior (CBE)", fonte1: "Fonte: Banco Central do Brasil · ref. 2024",
    legenda2: "em investimentos estrangeiros no setor imobiliário no Brasil (IED)", fonte2: "Fonte: Banco Central do Brasil · ref. 2025",
    legenda3: "de brasileiros vivendo no exterior", fonte3: "Fonte: Ministério das Relações Exteriores (MRE)",
    legenda4: "Infraestrutura institucional conectando capital global, expatriados e ativos reais no Brasil"
  },
  en: {
    painelSubI: "Choose the location and asset type. Results are ranked by the predictive reading.",
    painelSubC: "Choose the location and property type.",
    painelInvestir: "Invest",
    painelComprar: "Buy a property",
    anunciarTitulo: "For advertisers",
    preditiva: "Predictive reading",
    oportunidades: "Opportunities",
    sandbox: "Sandbox · Simulated data",
    ativosN: "assets",
    visaoGlobal: "Global view · 6 connected hubs",
    captacao: "Volume",
    yieldMedio: "Average yield",
    radarTitulo: "Regional radar",
    voltarGlobo: "Back to globe", satelite: "Satellite", ruas: "Streets", mapaRotulo: "Property map", camadasMapa: "Map layers", mapaFalha: "The map could not be loaded right now.", naRegiao: "In the same region", finalidadeR: "Purpose", moedaR: "Currency", moedaForteS: "Hard currency",
    home: "Home", governanca: "Governance", ecossistema: "Ecosystem", dolar: "Dollar",
    usuario: "Demo Investor", som: "Sound", somLigar: "Turn soundtrack on", somDesligar: "Turn soundtrack off",
    eyebrow: "Brazil · USA · Europe · Saudi Arabia / Dubai · Japan",
    titulo1: "Invest in Brazil",
    titulo2: "With Institutional Security and Market Intelligence",
    comprar: "Buy", investir: "Invest", investirTag: "Predictive AI",
    tipoAtivo: "Asset type", localizacao: "Location", todos: "All",
    Casa: "House", Apartamento: "Apartment", Comercial: "Commercial", Terreno: "Land", Resort: "Resort",
    exemplo: 'E.g. "Hard-currency assets with yield > 8% and Match 90%"',
    buscar: "Search", voz: "Voice search",
    sugestoes: "Quick search:",
    sug1: "Yield > 10% p.a.", sug2: "Hard currency (US$ / €)", sug3: "Match Score > 92%",
    anunciar: "Advertise", anunciarSub: "Brokers, developers and owners",
    iaMatch: "Smart Match",
    mapear: "Map Demand", mapearSub: "Bring the right buyer to your asset",
    vitrineTitulo: "Featured opportunities", vitrineSub: "Selected for your profile and checked by the Trust Filter.",
    ilustrativo: "Illustrative MVP data",
    validado: "Validated", ouro: "Gold Seal", matchScore: "Match", rentab: "Yield", aa: "p.a.",
    encontrados: "assets found", encontrado: "asset found",
    nenhum: "No assets match these filters. Try a broader search.", limpar: "Clear filters",
    pular: "Skip intro", filtroPolo: "Hub:", brasil: "Brazil", eua: "USA", europa: "Europe", golfo: "Saudi Arabia / Dubai", japao: "Japan",
    globoDica: "Drag to rotate · click a hub or property",
    polos: "Strategic hubs",
    pilaresTitulo: "Institutional Governance",
    pJur: "Legal", pJurTxt: "Title, lien and seller-liability checks before any funds are released.",
    pFin: "Financial", pFinTxt: "Direct banking integration, milestone-based escrow and automatic commission split.",
    pReg: "Regulatory", pRegTxt: "KYC/AML and registry alignment, with an audit trail at every step.",
    ecoTitulo: "360° Ecosystem", ecoSub: "From listing to after-sale on one infrastructure. See what already runs in the MVP and what runs in demo mode.",
    st_ativo: "Live in MVP", st_sandbox: "Sandbox", st_demo: "Demo", st_fase2: "Phase 2",
    c1: "Listings Portal", c1a: "Property showcase", c1b: "Natural-language search", c1c: "Advertiser dashboard",
    c2: "Trust Filter", c2a: "KYC / AML", c2b: "Digital registry", c2c: "Behavioural AI",
    c3: "Finance & Blockchain", c3a: "Smart contracts", c3b: "Settlement gateway", c3c: "Automatic FX",
    c4: "After-sale & Governance", c4a: "Investor wallet", c4b: "Income", c4c: "P2P market",
    rodape: "Infrastructure for international real-estate transactions.",
    rodapeAviso: "Demo environment (MVP). Properties, yields and Match Scores are illustrative and are not an investment offer.",
    cambio: "FX & Markets", referencia: "reference values", atualizado: "updated at",
    simular: "Simulate financing", salvar: "Save", fechar: "Close",
    selo: "Seal", tipo: "Type", origem: "Original price",
    emBreve: "available in the next MVP stage.", ouvindo: "Listening…", semVoz: "Your browser doesn't support voice search. Use Chrome or Edge.", erroVoz: "I couldn't hear you. Please try again.",
    menu: "Menu",
    legenda1: "in assets held by Brazilians abroad (CBE)", fonte1: "Source: Central Bank of Brazil · ref. 2024",
    legenda2: "in foreign investment in Brazilian real estate (FDI)", fonte2: "Source: Central Bank of Brazil · ref. 2025",
    legenda3: "Brazilians living abroad", fonte3: "Source: Ministry of Foreign Affairs (MRE)",
    legenda4: "Institutional infrastructure connecting global capital, expatriates and real assets in Brazil"
  },
  es: {
    painelSubI: "Elija la ubicación y el tipo de activo. El resultado se ordena por la lectura predictiva.",
    painelSubC: "Elija la ubicación y el tipo de inmueble.",
    painelInvestir: "Invertir",
    painelComprar: "Comprar inmueble",
    anunciarTitulo: "Para anunciantes",
    preditiva: "Lectura predictiva",
    oportunidades: "Oportunidades",
    sandbox: "Sandbox · Datos simulados",
    ativosN: "activos",
    visaoGlobal: "Visión global · 6 polos conectados",
    captacao: "Captación",
    yieldMedio: "Yield medio",
    radarTitulo: "Radar regional",
    voltarGlobo: "Volver al globo", satelite: "Satélite", ruas: "Calles", mapaRotulo: "Mapa del inmueble", camadasMapa: "Capas del mapa", mapaFalha: "No fue posible cargar el mapa ahora.", naRegiao: "En la misma región", finalidadeR: "Finalidad", moedaR: "Moneda", moedaForteS: "Moneda fuerte",
    home: "Inicio", governanca: "Gobernanza", ecossistema: "Ecosistema", dolar: "Dólar",
    usuario: "Inversor Demo", som: "Sonido", somLigar: "Activar banda sonora", somDesligar: "Desactivar banda sonora",
    eyebrow: "Brasil · EE. UU. · Europa · Arabia Saudita / Dubái · Japón",
    titulo1: "Invierta en Brasil",
    titulo2: "Con Seguridad Institucional e Inteligencia de Mercado",
    comprar: "Comprar", investir: "Invertir", investirTag: "IA predictiva",
    tipoAtivo: "Tipo de activo", localizacao: "Ubicación", todos: "Todos",
    Casa: "Casa", Apartamento: "Apartamento", Comercial: "Comercial", Terreno: "Terreno", Resort: "Resort",
    exemplo: 'Ej.: "Activos en moneda fuerte con rentabilidad > 8% y Match 90%"',
    buscar: "Buscar", voz: "Buscar por voz",
    sugestoes: "Búsqueda rápida:",
    sug1: "Rentabilidad > 10% anual", sug2: "Moneda fuerte (US$ / €)", sug3: "Match Score > 92%",
    anunciar: "Anunciar", anunciarSub: "Inmobiliarias, promotoras y propietarios",
    iaMatch: "Match Inteligente",
    mapear: "Mapear Demanda", mapearSub: "Lleve al comprador ideal a su activo",
    vitrineTitulo: "Oportunidades destacadas", vitrineSub: "Seleccionados según su perfil y validados por el Filtro de Confianza.",
    ilustrativo: "Datos ilustrativos del MVP",
    validado: "Validado", ouro: "Sello Oro", matchScore: "Match", rentab: "Rentab.", aa: "anual",
    encontrados: "activos encontrados", encontrado: "activo encontrado",
    nenhum: "Ningún activo con estos filtros. Amplíe la búsqueda.", limpar: "Limpiar filtros",
    pular: "Saltar introducción", filtroPolo: "Polo:", brasil: "Brasil", eua: "EE. UU.", europa: "Europa", golfo: "Arabia Saudita / Dubái", japao: "Japón",
    globoDica: "Arrastre para girar · haga clic en un polo o inmueble",
    polos: "Polos estratégicos",
    pilaresTitulo: "Gobernanza Institucional",
    pJur: "Jurídico", pJurTxt: "Verificación de títulos, cargas y pasivos del vendedor antes de liberar fondos.",
    pFin: "Financiero", pFinTxt: "Integración bancaria directa, cuenta de garantía por hitos y reparto automático de comisiones.",
    pReg: "Regulatorio", pRegTxt: "Alineación KYC/AML y registral, con trazabilidad de auditoría en cada etapa.",
    ecoTitulo: "Ecosistema 360°", ecoSub: "De la vitrina a la posventa en una sola infraestructura. Vea qué ya opera en el MVP y qué funciona en modo demostración.",
    st_ativo: "Activo en el MVP", st_sandbox: "Sandbox", st_demo: "Demostración", st_fase2: "Fase 2",
    c1: "Portal de Anuncios", c1a: "Vitrina de inmuebles", c1b: "Búsqueda en lenguaje natural", c1c: "Panel del anunciante",
    c2: "Filtro de Confianza", c2a: "KYC / AML", c2b: "Registro digital", c2c: "IA conductual",
    c3: "Finanzas & Blockchain", c3a: "Contratos inteligentes", c3b: "Pasarela de liquidación", c3c: "Cambio automático",
    c4: "Posventa & Gobernanza", c4a: "Wallet del inversor", c4b: "Rendimientos", c4c: "Mercado P2P",
    rodape: "Infraestructura de transacciones inmobiliarias internacionales.",
    rodapeAviso: "Entorno de demostración (MVP). Inmuebles, rentabilidades y Match Score son ilustrativos y no constituyen oferta de inversión.",
    cambio: "FX & Mercado", referencia: "valores de referencia", atualizado: "actualizado a las",
    simular: "Simular financiación", salvar: "Guardar", fechar: "Cerrar",
    selo: "Sello", tipo: "Tipo", origem: "Precio de origen",
    emBreve: "disponible en la próxima etapa del MVP.", ouvindo: "Escuchando…", semVoz: "Su navegador no admite búsqueda por voz. Use Chrome o Edge.", erroVoz: "No pude oírle. Inténtelo de nuevo.",
    menu: "Menú",
    legenda1: "en activos de brasileños en el exterior (CBE)", fonte1: "Fuente: Banco Central de Brasil · ref. 2024",
    legenda2: "en inversión extranjera en el sector inmobiliario de Brasil (IED)", fonte2: "Fuente: Banco Central de Brasil · ref. 2025",
    legenda3: "de brasileños viviendo en el exterior", fonte3: "Fuente: Ministerio de Relaciones Exteriores (MRE)",
    legenda4: "Infraestructura institucional que conecta capital global, expatriados y activos reales en Brasil"
  },
  ar: {
    painelSubI: "اختر الموقع ونوع الأصل. تُرتَّب النتائج حسب القراءة التنبؤية.",
    painelSubC: "اختر الموقع ونوع العقار.",
    painelInvestir: "استثمار",
    painelComprar: "شراء عقار",
    anunciarTitulo: "للمعلنين",
    preditiva: "القراءة التنبؤية",
    oportunidades: "الفرص",
    sandbox: "بيئة تجريبية · بيانات محاكاة",
    ativosN: "أصول",
    visaoGlobal: "نظرة عالمية · 6 محاور متصلة",
    captacao: "حجم الاستثمار",
    yieldMedio: "متوسط العائد",
    radarTitulo: "الرادار الإقليمي",
    voltarGlobo: "العودة إلى الكرة الأرضية", satelite: "قمر صناعي", ruas: "شوارع", mapaRotulo: "خريطة العقار", camadasMapa: "طبقات الخريطة", mapaFalha: "تعذّر تحميل الخريطة الآن.", naRegiao: "في المنطقة نفسها", finalidadeR: "الغرض", moedaR: "العملة", moedaForteS: "عملة قوية",
    home: "الرئيسية", governanca: "الحوكمة", ecossistema: "المنظومة", dolar: "الدولار",
    usuario: "مستثمر تجريبي", som: "الصوت", somLigar: "تشغيل الموسيقى", somDesligar: "إيقاف الموسيقى",
    eyebrow: "البرازيل · الولايات المتحدة · أوروبا · السعودية / دبي · اليابان",
    titulo1: "استثمر في البرازيل",
    titulo2: "بأمان مؤسسي وذكاء السوق",
    comprar: "شراء", investir: "استثمار", investirTag: "ذكاء تنبؤي",
    tipoAtivo: "نوع الأصل", localizacao: "الموقع", todos: "الكل",
    Casa: "منزل", Apartamento: "شقة", Comercial: "تجاري", Terreno: "أرض", Resort: "منتجع",
    exemplo: "مثال: أصول بعملة قوية بعائد > 8% وتطابق 90%",
    buscar: "بحث", voz: "بحث صوتي",
    sugestoes: "بحث سريع:",
    sug1: "عائد > 10% سنويًا", sug2: "عملة قوية (US$ / €)", sug3: "تطابق > 92%",
    anunciar: "أعلن", anunciarSub: "الوسطاء والمطورون والملاك",
    iaMatch: "المطابقة الذكية",
    mapear: "تحليل الطلب", mapearSub: "أوصل المشتري المناسب إلى أصلك",
    vitrineTitulo: "فرص مميزة", vitrineSub: "مختارة حسب ملفك ومُتحقق منها عبر فلتر الثقة.",
    ilustrativo: "بيانات توضيحية للنسخة التجريبية",
    validado: "موثّق", ouro: "الختم الذهبي", matchScore: "تطابق", rentab: "العائد", aa: "سنويًا",
    encontrados: "أصول", encontrado: "أصل",
    nenhum: "لا توجد أصول بهذه المعايير. جرّب بحثًا أوسع.", limpar: "مسح الفلاتر",
    pular: "تخطي المقدمة", filtroPolo: "المحور:", brasil: "البرازيل", eua: "الولايات المتحدة", europa: "أوروبا", golfo: "السعودية / دبي", japao: "اليابان",
    globoDica: "اسحب للتدوير · انقر على محور أو عقار",
    polos: "المحاور الاستراتيجية",
    pilaresTitulo: "الحوكمة المؤسسية",
    pJur: "قانوني", pJurTxt: "التحقق من سندات الملكية والرهون والتزامات البائع قبل أي صرف.",
    pFin: "مالي", pFinTxt: "تكامل مصرفي مباشر وحساب ضمان حسب المراحل وتقسيم تلقائي للعمولات.",
    pReg: "تنظيمي", pRegTxt: "توافق مع اعرف عميلك ومكافحة غسل الأموال والسجل العقاري، مع سجل تدقيق لكل خطوة.",
    ecoTitulo: "منظومة 360°", ecoSub: "من العرض إلى ما بعد البيع في بنية واحدة. اطّلع على ما يعمل في النسخة التجريبية وما يعمل في وضع العرض.",
    st_ativo: "يعمل الآن", st_sandbox: "بيئة اختبار", st_demo: "عرض توضيحي", st_fase2: "المرحلة 2",
    c1: "بوابة الإعلانات", c1a: "معرض العقارات", c1b: "بحث باللغة الطبيعية", c1c: "لوحة المعلن",
    c2: "فلتر الثقة", c2a: "اعرف عميلك / مكافحة غسل الأموال", c2b: "السجل الرقمي", c2c: "ذكاء سلوكي",
    c3: "المالية والبلوك تشين", c3a: "العقود الذكية", c3b: "بوابة التسوية", c3c: "صرف تلقائي",
    c4: "ما بعد البيع والحوكمة", c4a: "محفظة المستثمر", c4b: "العوائد", c4c: "سوق بين الأفراد",
    rodape: "بنية تحتية للمعاملات العقارية الدولية.",
    rodapeAviso: "بيئة تجريبية. العقارات والعوائد ونسب التطابق توضيحية ولا تشكل عرضًا استثماريًا.",
    cambio: "الصرف والأسواق", referencia: "قيم مرجعية", atualizado: "آخر تحديث",
    simular: "محاكاة التمويل", salvar: "حفظ", fechar: "إغلاق",
    selo: "الختم", tipo: "النوع", origem: "السعر الأصلي",
    emBreve: "متاح في المرحلة القادمة.", ouvindo: "جارٍ الاستماع…", semVoz: "متصفحك لا يدعم البحث الصوتي. استخدم Chrome أو Edge.", erroVoz: "لم أتمكن من السماع. حاول مرة أخرى.",
    menu: "القائمة",
    legenda1: "أصول البرازيليين في الخارج (CBE)", fonte1: "المصدر: البنك المركزي البرازيلي · 2024",
    legenda2: "استثمار أجنبي في القطاع العقاري في البرازيل", fonte2: "المصدر: البنك المركزي البرازيلي · 2025",
    legenda3: "برازيلي يعيشون في الخارج", fonte3: "المصدر: وزارة الخارجية البرازيلية",
    legenda4: "بنية مؤسسية تربط رأس المال العالمي والمغتربين والأصول الحقيقية في البرازيل"
  }
};

// ---------- Jornada de negociação (Camadas 6 a 10) ----------
Object.assign(TEXTOS.pt, {
  jTitulo: "Jornada de negociação", jPasso: "Passo", jDe: "de", jVoltar: "Voltar", jContinuar: "Continuar", jConcluir: "Concluir",
  jP_kyc: "Identidade", jP_dd: "Due diligence", jP_deal: "Deal Room", jP_escrow: "Escrow", jP_cart: "Cartório",
  kycT: "Verificação de identidade", kycX: "Validação de documento, prova de vida e consulta a listas PEP e de sanções globais.",
  kycNome: "Nome completo", kycEmail: "E-mail", kycPais: "País de residência", kycBtn: "Verificar identidade", kycErro: "Preencha nome, e-mail válido e país.",
  kyc1: "Documento de identidade", kyc2: "Prova de vida (biometria facial)", kyc3: "Listas PEP e sanções globais (OFAC/ONU)", kyc4: "Monitoramento COAF", kycOk: "Identidade validada",
  ddT: "Due diligence do imóvel", ddX: "Varredura de ações, certidões e ônus reais do vendedor e da matrícula, antes de qualquer valor ser liberado.", ddBtn: "Iniciar varredura",
  dd1: "Ações trabalhistas (TRTs/TST)", dd2: "Certidão de débitos trabalhistas (CNDT)", dd3: "Débitos federais (PGFN)", dd4: "Protestos", dd5: "Matrícula e ônus reais", dd6: "Indisponibilidade de bens (CNIB)", ddNada: "Nada consta", ddOk: "Imóvel liberado para negociação",
  dealT: "Deal Room", dealX: "Sala de negociação segura: cada proposta fica registrada com data, hora e versão.", dealValorC: "Sua proposta (US$)", dealValorI: "Seu aporte (US$)", dealPedido: "Valor pedido",
  dealCond: "Condição", dealVista: "À vista", dealFin: "Financiado", dealBtn: "Enviar proposta", dealVoce: "Você", dealVend: "Vendedor", dealProp: "proposta", dealContra: "contraproposta",
  dealAceitar: "Aceitar contraproposta", dealNova: "Nova proposta", dealOk: "Acordo fechado · assinatura eletrônica ICP-Brasil", dealVersao: "versão",
  escT: "Conta garantia (escrow)", escX: "O valor fica protegido em conta garantia regulada e é liberado ao vendedor por marcos.", esc1: "Assinatura do compromisso", esc2: "Registro em cartório", esc3: "Entrega das chaves",
  escBtn: "Depositar em conta garantia", escProt: "Protegido", escLib: "Liberado", escSplit: "Comissões divididas automaticamente (split)", escOk: "Valor protegido · 1º marco liberado na assinatura",
  cartT: "Cartório digital", cartX: "Protocolo eletrônico da escritura e atualização da matrícula.", cartBtn: "Protocolar escritura",
  cart1: "Escritura lavrada (e-Notariado)", cart2: "Protocolo ONR / SREI", cart3: "Matrícula atualizada", cartOk: "Negócio concluído",
  cartTrilha: "Trilha de auditoria (SHA-256)", cartResumo: "Resumo", cartComprador: "Comprador", cartValor: "Valor do acordo", cartProt: "Protocolo"
});
Object.assign(TEXTOS.en, {
  jTitulo: "Deal journey", jPasso: "Step", jDe: "of", jVoltar: "Back", jContinuar: "Continue", jConcluir: "Finish",
  jP_kyc: "Identity", jP_dd: "Due diligence", jP_deal: "Deal Room", jP_escrow: "Escrow", jP_cart: "Registry",
  kycT: "Identity verification", kycX: "Document validation, liveness check and screening against PEP and global sanctions lists.",
  kycNome: "Full name", kycEmail: "E-mail", kycPais: "Country of residence", kycBtn: "Verify identity", kycErro: "Enter your name, a valid e-mail and country.",
  kyc1: "Identity document", kyc2: "Liveness check (facial biometrics)", kyc3: "PEP and global sanctions lists (OFAC/UN)", kyc4: "COAF monitoring", kycOk: "Identity validated",
  ddT: "Property due diligence", ddX: "Sweep of lawsuits, certificates and liens on the seller and the title, before any funds are released.", ddBtn: "Start sweep",
  dd1: "Labor lawsuits (TRTs/TST)", dd2: "Labor debt certificate (CNDT)", dd3: "Federal debts (PGFN)", dd4: "Protests", dd5: "Title and liens", dd6: "Asset freeze (CNIB)", ddNada: "Clear", ddOk: "Property cleared for negotiation",
  dealT: "Deal Room", dealX: "Secure negotiation room: every offer is recorded with date, time and version.", dealValorC: "Your offer (US$)", dealValorI: "Your investment (US$)", dealPedido: "Asking price",
  dealCond: "Terms", dealVista: "Cash", dealFin: "Financed", dealBtn: "Send offer", dealVoce: "You", dealVend: "Seller", dealProp: "offer", dealContra: "counteroffer",
  dealAceitar: "Accept counteroffer", dealNova: "New offer", dealOk: "Deal closed · ICP-Brasil e-signature", dealVersao: "version",
  escT: "Escrow account", escX: "Funds are protected in a regulated escrow account and released to the seller by milestones.", esc1: "Purchase agreement signed", esc2: "Registry recording", esc3: "Key handover",
  escBtn: "Deposit into escrow", escProt: "Protected", escLib: "Released", escSplit: "Commissions split automatically", escOk: "Funds protected · 1st milestone released at signing",
  cartT: "Digital registry", cartX: "Electronic filing of the deed and title update.", cartBtn: "File deed",
  cart1: "Deed executed (e-Notariado)", cart2: "ONR / SREI filing", cart3: "Title updated", cartOk: "Deal completed",
  cartTrilha: "Audit trail (SHA-256)", cartResumo: "Summary", cartComprador: "Buyer", cartValor: "Agreed amount", cartProt: "Filing no."
});
Object.assign(TEXTOS.es, {
  jTitulo: "Jornada de negociación", jPasso: "Paso", jDe: "de", jVoltar: "Volver", jContinuar: "Continuar", jConcluir: "Finalizar",
  jP_kyc: "Identidad", jP_dd: "Due diligence", jP_deal: "Deal Room", jP_escrow: "Escrow", jP_cart: "Registro",
  kycT: "Verificación de identidad", kycX: "Validación de documento, prueba de vida y consulta a listas PEP y de sanciones globales.",
  kycNome: "Nombre completo", kycEmail: "Correo electrónico", kycPais: "País de residencia", kycBtn: "Verificar identidad", kycErro: "Complete nombre, correo válido y país.",
  kyc1: "Documento de identidad", kyc2: "Prueba de vida (biometría facial)", kyc3: "Listas PEP y sanciones globales (OFAC/ONU)", kyc4: "Monitoreo COAF", kycOk: "Identidad validada",
  ddT: "Due diligence del inmueble", ddX: "Revisión de juicios, certificados y gravámenes del vendedor y de la matrícula, antes de liberar cualquier valor.", ddBtn: "Iniciar revisión",
  dd1: "Juicios laborales (TRTs/TST)", dd2: "Certificado de deudas laborales (CNDT)", dd3: "Deudas federales (PGFN)", dd4: "Protestos", dd5: "Matrícula y gravámenes", dd6: "Indisponibilidad de bienes (CNIB)", ddNada: "Sin registros", ddOk: "Inmueble liberado para negociar",
  dealT: "Deal Room", dealX: "Sala de negociación segura: cada propuesta queda registrada con fecha, hora y versión.", dealValorC: "Su propuesta (US$)", dealValorI: "Su aporte (US$)", dealPedido: "Precio pedido",
  dealCond: "Condición", dealVista: "Al contado", dealFin: "Financiado", dealBtn: "Enviar propuesta", dealVoce: "Usted", dealVend: "Vendedor", dealProp: "propuesta", dealContra: "contrapropuesta",
  dealAceitar: "Aceptar contrapropuesta", dealNova: "Nueva propuesta", dealOk: "Acuerdo cerrado · firma electrónica ICP-Brasil", dealVersao: "versión",
  escT: "Cuenta de garantía (escrow)", escX: "El valor queda protegido en una cuenta de garantía regulada y se libera al vendedor por hitos.", esc1: "Firma del compromiso", esc2: "Inscripción en el registro", esc3: "Entrega de llaves",
  escBtn: "Depositar en garantía", escProt: "Protegido", escLib: "Liberado", escSplit: "Comisiones divididas automáticamente (split)", escOk: "Valor protegido · 1.er hito liberado en la firma",
  cartT: "Registro digital", cartX: "Protocolo electrónico de la escritura y actualización de la matrícula.", cartBtn: "Protocolizar escritura",
  cart1: "Escritura otorgada (e-Notariado)", cart2: "Protocolo ONR / SREI", cart3: "Matrícula actualizada", cartOk: "Negocio concluido",
  cartTrilha: "Pista de auditoría (SHA-256)", cartResumo: "Resumen", cartComprador: "Comprador", cartValor: "Valor del acuerdo", cartProt: "Protocolo"
});
Object.assign(TEXTOS.ar, {
  jTitulo: "مسار التفاوض", jPasso: "الخطوة", jDe: "من", jVoltar: "رجوع", jContinuar: "متابعة", jConcluir: "إنهاء",
  jP_kyc: "الهوية", jP_dd: "العناية الواجبة", jP_deal: "غرفة الصفقات", jP_escrow: "الضمان", jP_cart: "التسجيل",
  kycT: "التحقق من الهوية", kycX: "التحقق من المستند وإثبات الحياة والفحص في قوائم الأشخاص المعرّضين سياسياً والعقوبات الدولية.",
  kycNome: "الاسم الكامل", kycEmail: "البريد الإلكتروني", kycPais: "بلد الإقامة", kycBtn: "تحقق من الهوية", kycErro: "أدخل الاسم وبريداً صالحاً والبلد.",
  kyc1: "وثيقة الهوية", kyc2: "إثبات الحياة (بصمة الوجه)", kyc3: "قوائم PEP والعقوبات الدولية (OFAC/الأمم المتحدة)", kyc4: "مراقبة COAF", kycOk: "تم التحقق من الهوية",
  ddT: "العناية الواجبة للعقار", ddX: "فحص الدعاوى والشهادات والأعباء على البائع وسند الملكية قبل الإفراج عن أي مبلغ.", ddBtn: "بدء الفحص",
  dd1: "دعاوى عمالية (TRTs/TST)", dd2: "شهادة الديون العمالية (CNDT)", dd3: "الديون الفيدرالية (PGFN)", dd4: "الاحتجاجات", dd5: "سند الملكية والأعباء", dd6: "تجميد الأصول (CNIB)", ddNada: "لا يوجد", ddOk: "العقار جاهز للتفاوض",
  dealT: "غرفة الصفقات", dealX: "غرفة تفاوض آمنة: يُسجَّل كل عرض بالتاريخ والوقت والإصدار.", dealValorC: "عرضك (دولار)", dealValorI: "استثمارك (دولار)", dealPedido: "السعر المطلوب",
  dealCond: "الشروط", dealVista: "نقداً", dealFin: "تمويل", dealBtn: "إرسال العرض", dealVoce: "أنت", dealVend: "البائع", dealProp: "عرض", dealContra: "عرض مضاد",
  dealAceitar: "قبول العرض المضاد", dealNova: "عرض جديد", dealOk: "تم الاتفاق · توقيع إلكتروني ICP-Brasil", dealVersao: "إصدار",
  escT: "حساب الضمان", escX: "يُحفظ المبلغ في حساب ضمان منظَّم ويُفرج عنه للبائع على مراحل.", esc1: "توقيع الاتفاقية", esc2: "التسجيل العقاري", esc3: "تسليم المفاتيح",
  escBtn: "الإيداع في حساب الضمان", escProt: "محمي", escLib: "مُفرج عنه", escSplit: "تقسيم العمولات تلقائياً", escOk: "المبلغ محمي · أُفرج عن المرحلة الأولى عند التوقيع",
  cartT: "التسجيل الرقمي", cartX: "إيداع إلكتروني لعقد البيع وتحديث سند الملكية.", cartBtn: "إيداع العقد",
  cart1: "تحرير العقد (e-Notariado)", cart2: "إيداع ONR / SREI", cart3: "تحديث سند الملكية", cartOk: "اكتملت الصفقة",
  cartTrilha: "سجل التدقيق (SHA-256)", cartResumo: "الملخص", cartComprador: "المشتري", cartValor: "قيمة الاتفاق", cartProt: "رقم الإيداع"
});

// ---------- Conta e API ----------
Object.assign(TEXTOS.pt, {
  kycSenha: "Senha (mín. 6 caracteres)", kycEntrar: "Entrar", kycCriarConta: "Criar uma conta", kycTenhoConta: "Já tenho conta",
  kycConectado: "Conectado como", kycSair: "Sair", kycReprovado: "Verificação não aprovada. Nossa equipe de compliance entrará em contato.",
  kycNegado: "Pendência", kycErroConta: "Preencha nome, e-mail válido, país e uma senha de pelo menos 6 caracteres.",
  salvo: "Salvo", entreParaSalvar: "Crie sua conta em Comprar ou Investir para salvar imóveis.", erroRede: "Não foi possível falar com o servidor."
});
Object.assign(TEXTOS.en, {
  kycSenha: "Password (min. 6 characters)", kycEntrar: "Sign in", kycCriarConta: "Create an account", kycTenhoConta: "I already have an account",
  kycConectado: "Signed in as", kycSair: "Sign out", kycReprovado: "Verification not approved. Our compliance team will contact you.",
  kycNegado: "Issue found", kycErroConta: "Enter name, a valid e-mail, country and a password of at least 6 characters.",
  salvo: "Saved", entreParaSalvar: "Create your account under Buy or Invest to save properties.", erroRede: "Could not reach the server."
});
Object.assign(TEXTOS.es, {
  kycSenha: "Contraseña (mín. 6 caracteres)", kycEntrar: "Entrar", kycCriarConta: "Crear una cuenta", kycTenhoConta: "Ya tengo cuenta",
  kycConectado: "Conectado como", kycSair: "Salir", kycReprovado: "Verificación no aprobada. Nuestro equipo de cumplimiento se pondrá en contacto.",
  kycNegado: "Pendiente", kycErroConta: "Complete nombre, correo válido, país y una contraseña de al menos 6 caracteres.",
  salvo: "Guardado", entreParaSalvar: "Cree su cuenta en Comprar o Invertir para guardar inmuebles.", erroRede: "No fue posible comunicarse con el servidor."
});
Object.assign(TEXTOS.ar, {
  kycSenha: "كلمة المرور (6 أحرف على الأقل)", kycEntrar: "تسجيل الدخول", kycCriarConta: "إنشاء حساب", kycTenhoConta: "لدي حساب بالفعل",
  kycConectado: "متصل باسم", kycSair: "تسجيل الخروج", kycReprovado: "لم تتم الموافقة على التحقق. سيتواصل معك فريق الامتثال.",
  kycNegado: "ملاحظة", kycErroConta: "أدخل الاسم وبريداً صالحاً والبلد وكلمة مرور من 6 أحرف على الأقل.",
  salvo: "محفوظ", entreParaSalvar: "أنشئ حسابك من شراء أو استثمار لحفظ العقارات.", erroRede: "تعذّر الاتصال بالخادم."
});

// Ecossistema: descrição de cada módulo (abre ao clicar no pilar)
Object.assign(TEXTOS.pt, {
  c1a_d: "Imóveis validados no Brasil e no exterior, com preço em real e em dólar, rentabilidade e Match Score.",
  c1b_d: "Escreva ou fale o que procura — “moeda forte com rentabilidade acima de 8%” — e a IA filtra os ativos.",
  c1c_d: "Imobiliárias e proprietários cadastram imóveis, que passam pelo Filtro de Confiança antes de serem publicados.",
  c2a_d: "Verificação de identidade, prova de vida e checagem em listas PEP, sanções globais (OFAC/ONU) e COAF.",
  c2b_d: "Protocolo eletrônico de registro, com trilha de auditoria imutável de cada etapa da negociação.",
  c2c_d: "Monitora padrões de uso e de transações para identificar riscos e fraudes em tempo real.",
  c3a_d: "Contratos que executam sozinhos as condições combinadas, como liberar pagamentos a cada marco.",
  c3b_d: "Conta garantia (escrow) que só libera o dinheiro ao vendedor quando cada etapa é cumprida.",
  c3c_d: "Cotações em tempo real e conversão entre real, dólar, euro, libra, dirham, rial e iene.",
  c4a_d: "Carteira com todos os imóveis, documentos e a valorização do patrimônio em um só lugar.",
  c4b_d: "Acompanhamento de aluguéis e dividendos, com repasse na moeda escolhida pelo investidor.",
  c4c_d: "Revenda de participações entre investidores, com a mesma segurança da compra original.",
  ecoAbrir: "Ver detalhes"
});
Object.assign(TEXTOS.en, {
  c1a_d: "Validated properties in Brazil and abroad, priced in reais and dollars, with yield and Match Score.",
  c1b_d: "Type or say what you want — “strong currency with yield above 8%” — and the AI filters the assets.",
  c1c_d: "Agencies and owners list properties, which go through the Trust Filter before being published.",
  c2a_d: "Identity verification, liveness check and screening against PEP lists, global sanctions (OFAC/UN) and COAF.",
  c2b_d: "Electronic registry filing, with an immutable audit trail of every step of the deal.",
  c2c_d: "Monitors usage and transaction patterns to detect risk and fraud in real time.",
  c3a_d: "Contracts that execute the agreed terms on their own, such as releasing payments at each milestone.",
  c3b_d: "Escrow account that only releases funds to the seller as each step is completed.",
  c3c_d: "Real-time quotes and conversion between real, dollar, euro, pound, dirham, riyal and yen.",
  c4a_d: "A wallet with every property, document and the growth of your portfolio in one place.",
  c4b_d: "Track rent and dividends, paid out in the currency the investor chooses.",
  c4c_d: "Resale of stakes between investors, with the same security as the original purchase.",
  ecoAbrir: "See details"
});
Object.assign(TEXTOS.es, {
  c1a_d: "Inmuebles validados en Brasil y en el exterior, con precio en reales y dólares, rentabilidad y Match Score.",
  c1b_d: "Escriba o diga lo que busca — “moneda fuerte con rentabilidad superior al 8%” — y la IA filtra los activos.",
  c1c_d: "Inmobiliarias y propietarios publican inmuebles, que pasan por el Filtro de Confianza antes de publicarse.",
  c2a_d: "Verificación de identidad, prueba de vida y control en listas PEP, sanciones globales (OFAC/ONU) y COAF.",
  c2b_d: "Protocolo electrónico de registro, con trazabilidad inmutable de cada etapa de la negociación.",
  c2c_d: "Monitorea patrones de uso y de transacciones para detectar riesgos y fraudes en tiempo real.",
  c3a_d: "Contratos que ejecutan solos las condiciones acordadas, como liberar pagos en cada hito.",
  c3b_d: "Cuenta de garantía (escrow) que solo libera el dinero al vendedor cuando se cumple cada etapa.",
  c3c_d: "Cotizaciones en tiempo real y conversión entre real, dólar, euro, libra, dírham, riyal y yen.",
  c4a_d: "Una cartera con todos los inmuebles, documentos y la valorización del patrimonio en un solo lugar.",
  c4b_d: "Seguimiento de alquileres y dividendos, con pago en la moneda elegida por el inversor.",
  c4c_d: "Reventa de participaciones entre inversores, con la misma seguridad de la compra original.",
  ecoAbrir: "Ver detalles"
});
Object.assign(TEXTOS.ar, {
  c1a_d: "عقارات موثّقة في البرازيل والخارج، بأسعار بالريال البرازيلي والدولار، مع العائد ومؤشر التوافق.",
  c1b_d: "اكتب أو قل ما تبحث عنه — «عملة قوية بعائد يزيد على 8%» — ويقوم الذكاء الاصطناعي بتصفية الأصول.",
  c1c_d: "تُدرج الوكالات والمُلّاك عقاراتهم، وتمرّ عبر فلتر الثقة قبل نشرها.",
  c2a_d: "التحقق من الهوية وإثبات الحياة والفحص في قوائم الأشخاص المعرّضين سياسياً والعقوبات الدولية وCOAF.",
  c2b_d: "تسجيل إلكتروني لدى السجل العقاري، مع سجل تدقيق غير قابل للتعديل لكل مرحلة.",
  c2c_d: "يراقب أنماط الاستخدام والمعاملات لاكتشاف المخاطر والاحتيال في الوقت الفعلي.",
  c3a_d: "عقود تنفّذ الشروط المتفق عليها تلقائياً، مثل صرف الدفعات عند كل مرحلة.",
  c3b_d: "حساب ضمان لا يحرّر الأموال للبائع إلا عند إتمام كل مرحلة.",
  c3c_d: "أسعار صرف فورية وتحويل بين الريال البرازيلي والدولار واليورو والجنيه والدرهم والريال والين.",
  c4a_d: "محفظة تضم كل العقارات والمستندات ونمو الثروة في مكان واحد.",
  c4b_d: "متابعة الإيجارات والأرباح، مع التحويل بالعملة التي يختارها المستثمر.",
  c4c_d: "إعادة بيع الحصص بين المستثمرين بنفس أمان عملية الشراء الأصلية.",
  ecoAbrir: "عرض التفاصيل"
});

// subtítulo curto (mobile, em uma linha só)
Object.assign(TEXTOS.pt, { titulo2c: "Com Segurança Institucional e Inteligência de Mercado" });
Object.assign(TEXTOS.en, { titulo2c: "With Institutional Security and Market Intelligence" });
Object.assign(TEXTOS.es, { titulo2c: "Con Seguridad Institucional e Inteligencia de Mercado" });
Object.assign(TEXTOS.ar, { titulo2c: "بأمان مؤسسي وذكاء السوق" });

// layout web da diretoria
Object.assign(TEXTOS.pt, { titulo2w: "com Segurança Institucional & Inteligência Preditiva", validadosT: "Validados", anunciantesP: "Anunciantes", auditado: "Auditado" });
Object.assign(TEXTOS.en, { titulo2w: "with Institutional Security & Predictive Intelligence", validadosT: "Validated", anunciantesP: "Advertisers", auditado: "Audited" });
Object.assign(TEXTOS.es, { titulo2w: "con Seguridad Institucional e Inteligencia Predictiva", validadosT: "Validados", anunciantesP: "Anunciantes", auditado: "Auditado" });
Object.assign(TEXTOS.ar, { titulo2w: "بأمان مؤسسي وذكاء تنبؤي", validadosT: "موثّقة", anunciantesP: "المعلنون", auditado: "مُدقَّق" });

// taxonomia (rótulos da ficha)
Object.assign(TEXTOS.pt, { txFrente: "Frente", txCategoria: "Categoria", txSub: "Subtipo", txSituacao: "Estágio de obra", txMob: "Mobiliário", vfCat: "Categoria", vfSub: "Subtipo", vfMob: "Mobiliário", vfEst: "Estágio", catTodas: "Todas as categorias" });
Object.assign(TEXTOS.en, { txFrente: "Track", txCategoria: "Category", txSub: "Property type", txSituacao: "Construction stage", txMob: "Furnishing", vfCat: "Category", vfSub: "Property type", vfMob: "Furnishing", vfEst: "Stage", catTodas: "All categories" });
Object.assign(TEXTOS.es, { txFrente: "Frente", txCategoria: "Categoría", txSub: "Subtipo", txSituacao: "Etapa de obra", txMob: "Mobiliario", vfCat: "Categoría", vfSub: "Subtipo", vfMob: "Mobiliario", vfEst: "Etapa", catTodas: "Todas las categorías" });
Object.assign(TEXTOS.ar, { txFrente: "المسار", txCategoria: "الفئة", txSub: "النوع الفرعي", txSituacao: "مرحلة البناء", txMob: "الأثاث", vfCat: "الفئة", vfSub: "النوع الفرعي", vfMob: "الأثاث", vfEst: "المرحلة", catTodas: "كل الفئات" });

// Painel de Governança e Data Room
Object.assign(TEXTOS.pt, { painelComite: 'Painel do comitê de auditoria' });
Object.assign(TEXTOS.en, { painelComite: 'Audit committee panel' });
Object.assign(TEXTOS.es, { painelComite: 'Panel del comité de auditoría' });
Object.assign(TEXTOS.ar, { painelComite: 'لوحة لجنة التدقيق' });

// Match Score (regra da diretoria) e filtros da vitrine
Object.assign(TEXTOS.pt, {
  vfFiltros: 'Filtros', vfFrente: 'Modalidade', vfTodas: 'Todas', vfTipo: 'Tipologia', vfLocal: 'Localização', vfFaixa: 'Faixa de valor',
  vfMatch: 'Match mínimo', vfOrdem: 'Ordenar', vfRelev: 'Relevância', vfOMatch: 'Maior Match', vfORent: 'Maior rentabilidade',
  vfOMenor: 'Menor preço', vfOMaior: 'Maior preço', vfQualquer: 'Qualquer', vfLimpar: 'Limpar', vfMoeda: 'Moeda',
  fx_ate1: 'Até 1 mi', fx_1a5: '1 a 5 mi', fx_5a20: '5 a 20 mi', fx_20mais: 'Acima de 20 mi',
  mtPerfil: 'Meu perfil de Match', mtPessoal: 'personalizado', mtTitulo: 'Seu perfil de investimento', mtArea: 'Match Score',
  mtIntro: 'O Match Score cruza o seu perfil com cada ativo. Preencha o que fizer sentido — cada critério deixa o percentual mais preciso para você.',
  mtMoeda: 'Moeda do seu capital', mtTicket: 'Ticket (valor que pretende investir)', mtTipos: 'Tipologias de interesse', mtRegioes: 'Regiões de interesse',
  mtObjetivo: 'Objetivo principal', ob_renda: 'Renda', ob_valorizacao: 'Valorização', ob_moradia: 'Moradia / uso próprio',
  mtSalvar: 'Salvar perfil', mtLimpar: 'Limpar perfil', mtSalvo: 'Perfil salvo — Match Score atualizado.', mtLimpo: 'Perfil limpo — Match geral.',
  mtComo: 'Como este Match foi calculado', mtA: 'Ticket e moeda', mtB: 'Tipologia e localização', mtC: 'Completude do anúncio', mtD: 'Risco-retorno na microrregião',
  mtCompl: 'completude', mtMedia: 'média da região', mtNeutro: 'Sem perfil declarado: ticket, moeda, tipologia e região contam como neutros (75%).',
  mtPersonalizar: 'Personalizar meu Match', mtGeral: 'Match geral', mtSeu: 'Seu Match'
});
Object.assign(TEXTOS.en, {
  vfFiltros: 'Filters', vfFrente: 'Mode', vfTodas: 'All', vfTipo: 'Type', vfLocal: 'Location', vfFaixa: 'Price range',
  vfMatch: 'Minimum Match', vfOrdem: 'Sort', vfRelev: 'Relevance', vfOMatch: 'Highest Match', vfORent: 'Highest yield',
  vfOMenor: 'Lowest price', vfOMaior: 'Highest price', vfQualquer: 'Any', vfLimpar: 'Clear', vfMoeda: 'Currency',
  fx_ate1: 'Up to 1M', fx_1a5: '1 to 5M', fx_5a20: '5 to 20M', fx_20mais: 'Over 20M',
  mtPerfil: 'My Match profile', mtPessoal: 'personalized', mtTitulo: 'Your investment profile', mtArea: 'Match Score',
  mtIntro: 'The Match Score crosses your profile with each asset. Fill in what applies — each criterion makes the percentage more precise for you.',
  mtMoeda: 'Currency of your capital', mtTicket: 'Ticket (amount you plan to invest)', mtTipos: 'Types of interest', mtRegioes: 'Regions of interest',
  mtObjetivo: 'Main goal', ob_renda: 'Income', ob_valorizacao: 'Appreciation', ob_moradia: 'Home / own use',
  mtSalvar: 'Save profile', mtLimpar: 'Clear profile', mtSalvo: 'Profile saved — Match Score updated.', mtLimpo: 'Profile cleared — general Match.',
  mtComo: 'How this Match was calculated', mtA: 'Ticket and currency', mtB: 'Type and location', mtC: 'Listing completeness', mtD: 'Risk-return in the micro-region',
  mtCompl: 'completeness', mtMedia: 'regional average', mtNeutro: 'No declared profile: ticket, currency, type and region count as neutral (75%).',
  mtPersonalizar: 'Personalize my Match', mtGeral: 'General Match', mtSeu: 'Your Match'
});
Object.assign(TEXTOS.es, {
  vfFiltros: 'Filtros', vfFrente: 'Modalidad', vfTodas: 'Todas', vfTipo: 'Tipología', vfLocal: 'Ubicación', vfFaixa: 'Rango de valor',
  vfMatch: 'Match mínimo', vfOrdem: 'Ordenar', vfRelev: 'Relevancia', vfOMatch: 'Mayor Match', vfORent: 'Mayor rentabilidad',
  vfOMenor: 'Menor precio', vfOMaior: 'Mayor precio', vfQualquer: 'Cualquiera', vfLimpar: 'Limpiar', vfMoeda: 'Moneda',
  fx_ate1: 'Hasta 1 M', fx_1a5: '1 a 5 M', fx_5a20: '5 a 20 M', fx_20mais: 'Más de 20 M',
  mtPerfil: 'Mi perfil de Match', mtPessoal: 'personalizado', mtTitulo: 'Su perfil de inversión', mtArea: 'Match Score',
  mtIntro: 'El Match Score cruza su perfil con cada activo. Complete lo que aplique: cada criterio hace el porcentaje más preciso para usted.',
  mtMoeda: 'Moneda de su capital', mtTicket: 'Ticket (monto que pretende invertir)', mtTipos: 'Tipologías de interés', mtRegioes: 'Regiones de interés',
  mtObjetivo: 'Objetivo principal', ob_renda: 'Renta', ob_valorizacao: 'Valorización', ob_moradia: 'Vivienda / uso propio',
  mtSalvar: 'Guardar perfil', mtLimpar: 'Limpiar perfil', mtSalvo: 'Perfil guardado: Match Score actualizado.', mtLimpo: 'Perfil limpio: Match general.',
  mtComo: 'Cómo se calculó este Match', mtA: 'Ticket y moneda', mtB: 'Tipología y ubicación', mtC: 'Completitud del anuncio', mtD: 'Riesgo-retorno en la microrregión',
  mtCompl: 'completitud', mtMedia: 'promedio regional', mtNeutro: 'Sin perfil declarado: ticket, moneda, tipología y región cuentan como neutros (75%).',
  mtPersonalizar: 'Personalizar mi Match', mtGeral: 'Match general', mtSeu: 'Su Match'
});
Object.assign(TEXTOS.ar, {
  vfFiltros: 'الفلاتر', vfFrente: 'النمط', vfTodas: 'الكل', vfTipo: 'النوع', vfLocal: 'الموقع', vfFaixa: 'نطاق السعر',
  vfMatch: 'الحد الأدنى للتطابق', vfOrdem: 'الترتيب', vfRelev: 'الأهمية', vfOMatch: 'أعلى تطابق', vfORent: 'أعلى عائد',
  vfOMenor: 'أقل سعر', vfOMaior: 'أعلى سعر', vfQualquer: 'أي', vfLimpar: 'مسح', vfMoeda: 'العملة',
  fx_ate1: 'حتى مليون', fx_1a5: '1 إلى 5 ملايين', fx_5a20: '5 إلى 20 مليونًا', fx_20mais: 'أكثر من 20 مليونًا',
  mtPerfil: 'ملف التطابق الخاص بي', mtPessoal: 'مخصص', mtTitulo: 'ملفك الاستثماري', mtArea: 'نسبة التطابق',
  mtIntro: 'تقارن نسبة التطابق ملفك بكل أصل. املأ ما ينطبق عليك — كل معيار يجعل النسبة أدق لك.',
  mtMoeda: 'عملة رأس مالك', mtTicket: 'قيمة الاستثمار المستهدفة', mtTipos: 'الأنواع المهتم بها', mtRegioes: 'المناطق المهتم بها',
  mtObjetivo: 'الهدف الرئيسي', ob_renda: 'دخل', ob_valorizacao: 'ارتفاع القيمة', ob_moradia: 'سكن / استخدام شخصي',
  mtSalvar: 'حفظ الملف', mtLimpar: 'مسح الملف', mtSalvo: 'تم حفظ الملف — تم تحديث نسبة التطابق.', mtLimpo: 'تم مسح الملف — تطابق عام.',
  mtComo: 'كيف حُسبت نسبة التطابق', mtA: 'القيمة والعملة', mtB: 'النوع والموقع', mtC: 'اكتمال الإعلان', mtD: 'العائد مقابل المخاطر في المنطقة',
  mtCompl: 'الاكتمال', mtMedia: 'متوسط المنطقة', mtNeutro: 'بدون ملف: تُحتسب القيمة والعملة والنوع والمنطقة كمحايدة (75%).',
  mtPersonalizar: 'خصّص التطابق', mtGeral: 'تطابق عام', mtSeu: 'تطابقك'
});

// Corredor em Expansão (Regra de Negócios, item 4) e selo Sandbox
Object.assign(TEXTOS.pt, {
  corrTag: 'Corredor em expansão', corrGrupo: 'Corredores em expansão', corrGrupoHab: 'Com ativos auditados',
  corrTxt: '{p} ainda não tem ativos auditados. Registre sua intenção (tipologia e ticket): avisaremos quando o corredor abrir. Enquanto isso, veja abaixo oportunidades auditadas equivalentes no Brasil.',
  corrContato: 'E-mail ou WhatsApp (com DDI)', corrBtn: 'Registrar intenção', corrAceite: 'Autorizo o contato sobre esta intenção (LGPD).',
  corrOk: 'Intenção registrada. Avisaremos quando o corredor {p} abrir.', corrSug: 'Oportunidades auditadas equivalentes no Brasil', corrFechar: 'Sair do corredor',
  sbIlustr: 'Ativo de demonstração: valores e documentos ilustrativos.'
});
Object.assign(TEXTOS.en, {
  corrTag: 'Expansion corridor', corrGrupo: 'Expansion corridors', corrGrupoHab: 'With audited assets',
  corrTxt: "{p} has no audited assets yet. Register your intent (type and ticket): we'll let you know when the corridor opens. Meanwhile, see equivalent audited opportunities in Brazil below.",
  corrContato: 'E-mail or WhatsApp (with country code)', corrBtn: 'Register intent', corrAceite: 'I authorize contact about this intent (LGPD).',
  corrOk: "Intent registered. We'll let you know when {p} opens.", corrSug: 'Equivalent audited opportunities in Brazil', corrFechar: 'Leave corridor',
  sbIlustr: 'Demonstration asset: illustrative values and documents.'
});
Object.assign(TEXTOS.es, {
  corrTag: 'Corredor en expansión', corrGrupo: 'Corredores en expansión', corrGrupoHab: 'Con activos auditados',
  corrTxt: '{p} aún no tiene activos auditados. Registre su intención (tipología y ticket): le avisaremos cuando se abra el corredor. Mientras tanto, vea abajo oportunidades auditadas equivalentes en Brasil.',
  corrContato: 'E-mail o WhatsApp (con prefijo)', corrBtn: 'Registrar intención', corrAceite: 'Autorizo el contacto sobre esta intención (LGPD).',
  corrOk: 'Intención registrada. Le avisaremos cuando se abra el corredor {p}.', corrSug: 'Oportunidades auditadas equivalentes en Brasil', corrFechar: 'Salir del corredor',
  sbIlustr: 'Activo de demostración: valores y documentos ilustrativos.'
});
Object.assign(TEXTOS.ar, {
  corrTag: 'ممر قيد التوسع', corrGrupo: 'ممرات قيد التوسع', corrGrupoHab: 'بأصول مدققة',
  corrTxt: 'لا توجد أصول مدققة في {p} بعد. سجّل رغبتك (النوع وقيمة الاستثمار) وسنبلغك عند افتتاح الممر. في الأثناء، اطلع أدناه على فرص مدققة مماثلة في البرازيل.',
  corrContato: 'البريد أو واتساب (مع رمز الدولة)', corrBtn: 'سجّل رغبتك', corrAceite: 'أوافق على التواصل بخصوص هذه الرغبة.',
  corrOk: 'تم تسجيل رغبتك. سنبلغك عند افتتاح {p}.', corrSug: 'فرص مدققة مماثلة في البرازيل', corrFechar: 'الخروج من الممر',
  sbIlustr: 'أصل تجريبي: القيم والمستندات توضيحية.'
});

// área jurídica (rodapé) e selos de verificação
Object.assign(TEXTOS.pt, { jurT: 'Área jurídica', jurAnunc: 'Contrato de Anunciantes', jurEmp: 'Contrato de Empreendedores', jurPriv: 'Política de Privacidade',
  heroSelo: 'Chancela documental obrigatória para publicação · Segurança para investidores locais e no exterior',
  sl_docs: 'Documentação obrigatória verificada', sl_docsC: 'Compliance da plataforma', sl_matricula: 'Matrícula conferida', sl_mandato: 'Autorização do proprietário confirmada', sl_creci: 'CRECI conferido', sl_projeto: 'Documentação do projeto conferida',
  slT: 'Verificação documental', slNota: 'Arquivos sigilosos ficam no cofre: a matrícula só é liberada no Data Room, sob NDA.' });
Object.assign(TEXTOS.en, { jurT: 'Legal', jurAnunc: 'Advertiser Agreement', jurEmp: 'Entrepreneur Agreement', jurPriv: 'Privacy Policy',
  heroSelo: 'Mandatory document seal before publication · Security for local and overseas investors',
  sl_docs: 'Required documents verified', sl_docsC: 'Platform compliance', sl_matricula: 'Title deed checked', sl_mandato: 'Owner authorization confirmed', sl_creci: 'CRECI checked', sl_projeto: 'Project documents checked',
  slT: 'Document verification', slNota: 'Confidential files stay in the vault: the deed is released only in the Data Room, under NDA.' });
Object.assign(TEXTOS.es, { jurT: 'Área jurídica', jurAnunc: 'Contrato de Anunciantes', jurEmp: 'Contrato de Emprendedores', jurPriv: 'Política de Privacidad',
  heroSelo: 'Sello documental obligatorio para publicar · Seguridad para inversores locales y del exterior',
  sl_docs: 'Documentación obligatoria verificada', sl_docsC: 'Compliance de la plataforma', sl_matricula: 'Matrícula verificada', sl_mandato: 'Autorización del propietario confirmada', sl_creci: 'CRECI verificado', sl_projeto: 'Documentación del proyecto verificada',
  slT: 'Verificación documental', slNota: 'Los archivos confidenciales quedan en la bóveda: la matrícula solo se libera en el Data Room, bajo NDA.' });
Object.assign(TEXTOS.ar, { jurT: 'الشؤون القانونية', jurAnunc: 'عقد المعلنين', jurEmp: 'عقد روّاد الأعمال', jurPriv: 'سياسة الخصوصية',
  heroSelo: 'ختم المستندات إلزامي قبل النشر · أمان للمستثمرين المحليين والدوليين',
  sl_docs: 'المستندات الإلزامية موثّقة', sl_docsC: 'امتثال المنصة', sl_matricula: 'سند الملكية مُراجَع', sl_mandato: 'تفويض المالك مؤكَّد', sl_creci: 'CRECI مُراجَع', sl_projeto: 'مستندات المشروع مُراجَعة',
  slT: 'التحقق من المستندات', slNota: 'الملفات السرية في الخزنة: يُتاح السند فقط في غرفة البيانات بموجب اتفاقية سرية.' });

// números no formato de cada idioma + cotação do topo conforme o país do idioma
Object.assign(TEXTOS.pt, { v_cbe: 'US$ 654,5 bi', v_ied: 'US$ 79,2 bi', v_5m: '5 milhões', cotDolar: 'Dólar', cotReal: 'Real' });
Object.assign(TEXTOS.en, { v_cbe: 'US$ 654.5 bn', v_ied: 'US$ 79.2 bn', v_5m: '5 million', cotDolar: 'Dollar', cotReal: 'Real' });
Object.assign(TEXTOS.es, { v_cbe: 'US$ 654.500 M', v_ied: 'US$ 79.200 M', v_5m: '5 millones', cotDolar: 'Dólar', cotReal: 'Real' });
Object.assign(TEXTOS.ar, { v_cbe: '654.5 مليار دولار', v_ied: '79.2 مليار دولار', v_5m: '5 ملايين', cotDolar: 'الدولار', cotReal: 'الريال البرازيلي' });

// nome no topo (diretoria): linha institucional embaixo de WINVESTOR.GLOBAL — "sem fronteiras" retirado (o globo já transmite)
Object.assign(TEXTOS.pt, { marcaSub: 'Negócios Imobiliários Internacionais' });
Object.assign(TEXTOS.en, { marcaSub: 'International Real Estate Business' });
Object.assign(TEXTOS.es, { marcaSub: 'Negocios Inmobiliarios Internacionales' });
Object.assign(TEXTOS.ar, { marcaSub: 'أعمال عقارية دولية' });

// rodapé completo + aviso de cookies (diretoria, dez/2026)
Object.assign(TEXTOS.pt, {"rcInst": "Institucional", "rcSol": "Soluções para", "rcProp": "Proprietários", "rcCorr": "Corretores", "rcImob": "Imobiliárias", "rcInc": "Construtoras e Incorporadoras", "rcEmp": "Empreendedores", "rcPolos": "Polos", "rcCookies": "Preferências de cookies", "rcDireitos": "Todos os direitos reservados.", "rcLgpd": "Dados tratados conforme a LGPD (Lei nº 13.709/2018).", "ckUsamos": "Utilizamos cookies", "ckTexto": "para garantir o funcionamento do site, lembrar suas preferências e melhorar sua experiência. Saiba mais na nossa", "ckAbrir": "Abrir preferências", "ckAceito": "Aceito", "ckTitulo": "Preferências de cookies", "ckIntro": "Escolha quais categorias de cookies a Winvestor.Global pode usar. Os estritamente necessários ficam sempre ativos.", "ckSoNec": "Só os necessários", "ckSalvar": "Salvar escolhas", "ckTodos": "Aceitar todos", "ckSempre": "Sempre ativos", "ckSalvo": "Preferências de cookies salvas.", "ckNec": "Estritamente necessários", "ckNecD": "Sessão, segurança e funcionamento essencial das páginas.", "ckFunc": "Funcionalidade", "ckFuncD": "Lembrar idioma, preferências de tela e respostas anteriores em formulários.", "ckDes": "Desempenho e métrica", "ckDesD": "Estatísticas agregadas de visitas e páginas para melhorar a plataforma.", "ckCom": "Comunicação e segmentação", "ckComD": "Oportunidades e conteúdos alinhados ao seu perfil de interesse."});
Object.assign(TEXTOS.en, {"rcInst": "Company", "rcSol": "Solutions for", "rcProp": "Owners", "rcCorr": "Brokers", "rcImob": "Agencies", "rcInc": "Builders and Developers", "rcEmp": "Entrepreneurs", "rcPolos": "Hubs", "rcCookies": "Cookie preferences", "rcDireitos": "All rights reserved.", "rcLgpd": "Data processed under Brazil’s LGPD (Law 13,709/2018).", "ckUsamos": "We use cookies", "ckTexto": "to keep the site working, remember your preferences and improve your experience. Learn more in our", "ckAbrir": "Open preferences", "ckAceito": "Accept", "ckTitulo": "Cookie preferences", "ckIntro": "Choose which cookie categories Winvestor.Global may use. Strictly necessary cookies are always on.", "ckSoNec": "Necessary only", "ckSalvar": "Save choices", "ckTodos": "Accept all", "ckSempre": "Always on", "ckSalvo": "Cookie preferences saved.", "ckNec": "Strictly necessary", "ckNecD": "Session, security and essential page functions.", "ckFunc": "Functionality", "ckFuncD": "Remember language, display preferences and previous form answers.", "ckDes": "Performance and metrics", "ckDesD": "Aggregated visit and page statistics to improve the platform.", "ckCom": "Communication and targeting", "ckComD": "Opportunities and content matched to your interests."});
Object.assign(TEXTOS.es, {"rcInst": "Institucional", "rcSol": "Soluciones para", "rcProp": "Propietarios", "rcCorr": "Corredores", "rcImob": "Inmobiliarias", "rcInc": "Constructoras y Promotoras", "rcEmp": "Emprendedores", "rcPolos": "Polos", "rcCookies": "Preferencias de cookies", "rcDireitos": "Todos los derechos reservados.", "rcLgpd": "Datos tratados conforme a la LGPD de Brasil (Ley 13.709/2018).", "ckUsamos": "Usamos cookies", "ckTexto": "para garantizar el funcionamiento del sitio, recordar sus preferencias y mejorar su experiencia. Más información en nuestra", "ckAbrir": "Abrir preferencias", "ckAceito": "Acepto", "ckTitulo": "Preferencias de cookies", "ckIntro": "Elija qué categorías de cookies puede usar Winvestor.Global. Las estrictamente necesarias están siempre activas.", "ckSoNec": "Solo las necesarias", "ckSalvar": "Guardar elección", "ckTodos": "Aceptar todas", "ckSempre": "Siempre activas", "ckSalvo": "Preferencias de cookies guardadas.", "ckNec": "Estrictamente necesarias", "ckNecD": "Sesión, seguridad y funcionamiento esencial de las páginas.", "ckFunc": "Funcionalidad", "ckFuncD": "Recordar idioma, preferencias de pantalla y respuestas anteriores en formularios.", "ckDes": "Rendimiento y métricas", "ckDesD": "Estadísticas agregadas de visitas y páginas para mejorar la plataforma.", "ckCom": "Comunicación y segmentación", "ckComD": "Oportunidades y contenidos alineados con su perfil de interés."});
Object.assign(TEXTOS.ar, {"rcInst": "المؤسسة", "rcSol": "حلول لـ", "rcProp": "الملاك", "rcCorr": "الوسطاء", "rcImob": "الوكالات العقارية", "rcInc": "شركات البناء والتطوير", "rcEmp": "روّاد الأعمال", "rcPolos": "المحاور", "rcCookies": "تفضيلات ملفات تعريف الارتباط", "rcDireitos": "جميع الحقوق محفوظة.", "rcLgpd": "تُعالج البيانات وفق قانون LGPD البرازيلي (رقم 13.709/2018).", "ckUsamos": "نستخدم ملفات تعريف الارتباط", "ckTexto": "لضمان عمل الموقع وتذكر تفضيلاتك وتحسين تجربتك. اعرف المزيد في", "ckAbrir": "فتح التفضيلات", "ckAceito": "موافق", "ckTitulo": "تفضيلات ملفات تعريف الارتباط", "ckIntro": "اختر فئات ملفات تعريف الارتباط التي يمكن لـ Winvestor.Global استخدامها. الضرورية تبقى مفعّلة دائمًا.", "ckSoNec": "الضرورية فقط", "ckSalvar": "حفظ الاختيارات", "ckTodos": "قبول الكل", "ckSempre": "مفعّلة دائمًا", "ckSalvo": "تم حفظ تفضيلات ملفات تعريف الارتباط.", "ckNec": "ضرورية تمامًا", "ckNecD": "الجلسة والأمان والوظائف الأساسية للصفحات.", "ckFunc": "الوظائف", "ckFuncD": "تذكر اللغة وتفضيلات العرض والإجابات السابقة في النماذج.", "ckDes": "الأداء والقياس", "ckDesD": "إحصاءات مجمعة للزيارات والصفحات لتحسين المنصة.", "ckCom": "التواصل والاستهداف", "ckComD": "فرص ومحتوى يناسب اهتماماتك."});
Object.assign(TEXTOS.pt, {"finTag": "Simulação", "finBanco": "Banco", "finEntrada": "Entrada (%)", "finPrazo": "Prazo", "finAnos": "anos", "finTaxa": "Taxa de juros (% a.a.)", "finSistema": "Sistema de amortização", "finSacD": "parcelas decrescentes", "finPriceD": "parcelas fixas", "finImovel": "Valor do imóvel", "finEntradaV": "Entrada", "finFinanciado": "Valor financiado", "finPrimeira": "1ª parcela", "finUltima": "Última parcela", "finParcela": "Parcela fixa", "finTotal": "Total pago ao banco", "finJuros": "Juros no período", "finRenda": "Renda mínima sugerida", "finAviso": "Simulação ilustrativa, não é proposta de crédito. Taxa, CET, seguros obrigatórios (MIP/DFI), tarifas e aprovação dependem de cada banco.", "finSoBrasil": "Financiamento bancário disponível, por enquanto, apenas para imóveis no Brasil.", "finEscolha": "Escolha o banco para simular o financiamento.", "finOutro": "Outro banco", "finCot": "Valores em reais pela cotação do dia: US$ 1 = R$ {v}"});
Object.assign(TEXTOS.en, {"finTag": "Simulation", "finBanco": "Bank", "finEntrada": "Down payment (%)", "finPrazo": "Term", "finAnos": "years", "finTaxa": "Interest rate (% p.a.)", "finSistema": "Amortization system", "finSacD": "decreasing installments", "finPriceD": "fixed installments", "finImovel": "Property value", "finEntradaV": "Down payment", "finFinanciado": "Amount financed", "finPrimeira": "1st installment", "finUltima": "Last installment", "finParcela": "Fixed installment", "finTotal": "Total paid to the bank", "finJuros": "Interest over the term", "finRenda": "Suggested minimum income", "finAviso": "Illustrative simulation, not a credit offer. Rate, total effective cost, mandatory insurance (MIP/DFI), fees and approval depend on each bank.", "finSoBrasil": "Bank financing is currently available only for properties in Brazil.", "finEscolha": "Choose the bank to simulate the financing.", "finOutro": "Other bank", "finCot": "Amounts in Brazilian reais at today’s rate: US$ 1 = R$ {v}"});
Object.assign(TEXTOS.es, {"finTag": "Simulación", "finBanco": "Banco", "finEntrada": "Pago inicial (%)", "finPrazo": "Plazo", "finAnos": "años", "finTaxa": "Tasa de interés (% anual)", "finSistema": "Sistema de amortización", "finSacD": "cuotas decrecientes", "finPriceD": "cuotas fijas", "finImovel": "Valor del inmueble", "finEntradaV": "Pago inicial", "finFinanciado": "Monto financiado", "finPrimeira": "1.ª cuota", "finUltima": "Última cuota", "finParcela": "Cuota fija", "finTotal": "Total pagado al banco", "finJuros": "Intereses en el período", "finRenda": "Ingreso mínimo sugerido", "finAviso": "Simulación ilustrativa, no es una oferta de crédito. Tasa, costo efectivo total, seguros obligatorios (MIP/DFI), comisiones y aprobación dependen de cada banco.", "finSoBrasil": "Por ahora, el financiamiento bancario está disponible solo para inmuebles en Brasil.", "finEscolha": "Elija el banco para simular el financiamiento.", "finOutro": "Otro banco", "finCot": "Valores en reales al tipo de cambio del día: US$ 1 = R$ {v}"});
Object.assign(TEXTOS.ar, {"finTag": "محاكاة", "finBanco": "البنك", "finEntrada": "الدفعة الأولى (%)", "finPrazo": "المدة", "finAnos": "سنة", "finTaxa": "سعر الفائدة (% سنويًا)", "finSistema": "نظام السداد", "finSacD": "أقساط متناقصة", "finPriceD": "أقساط ثابتة", "finImovel": "قيمة العقار", "finEntradaV": "الدفعة الأولى", "finFinanciado": "المبلغ الممول", "finPrimeira": "القسط الأول", "finUltima": "القسط الأخير", "finParcela": "قسط ثابت", "finTotal": "إجمالي المدفوع للبنك", "finJuros": "الفوائد خلال المدة", "finRenda": "الحد الأدنى المقترح للدخل", "finAviso": "محاكاة توضيحية وليست عرض ائتمان. السعر والتكلفة الفعلية الإجمالية والتأمينات الإلزامية (MIP/DFI) والرسوم والموافقة تعتمد على كل بنك.", "finSoBrasil": "التمويل المصرفي متاح حاليًا للعقارات في البرازيل فقط.", "finEscolha": "اختر البنك لمحاكاة التمويل.", "finOutro": "بنك آخر", "finCot": "القيم بالريال البرازيلي بسعر اليوم: 1 دولار = {v} ريال"});

Object.assign(TEXTOS.pt, {"rotaT": "Como chegar", "rotaEsc": "Escolha o aplicativo de mapas", "rotaNota": "Localização aproximada informada pelo anunciante."});
Object.assign(TEXTOS.en, {"rotaT": "Get directions", "rotaEsc": "Choose your maps app", "rotaNota": "Approximate location provided by the advertiser."});
Object.assign(TEXTOS.es, {"rotaT": "Cómo llegar", "rotaEsc": "Elija su aplicación de mapas", "rotaNota": "Ubicación aproximada informada por el anunciante."});
Object.assign(TEXTOS.ar, {"rotaT": "كيفية الوصول", "rotaEsc": "اختر تطبيق الخرائط", "rotaNota": "الموقع تقريبي وفق ما أدخله المعلن."});
Object.assign(TEXTOS.pt, {"simCta": "Comprar com financiamento", "simValor": "Valor do imóvel"});
Object.assign(TEXTOS.en, {"simCta": "Buy with financing", "simValor": "Property value"});
Object.assign(TEXTOS.es, {"simCta": "Comprar con financiamiento", "simValor": "Valor del inmueble"});
Object.assign(TEXTOS.ar, {"simCta": "الشراء بالتمويل", "simValor": "قيمة العقار"});
Object.assign(TEXTOS.pt, {"rcRedes": "Redes sociais", "rcContato": "Contato", "resFinT": "Resumo do financiamento", "resFinBanco": "Banco", "resFinValor": "Valor financiado", "resFinParc": "Parcela"});
Object.assign(TEXTOS.en, {"rcRedes": "Social media", "rcContato": "Contact", "resFinT": "Financing summary", "resFinBanco": "Bank", "resFinValor": "Financed amount", "resFinParc": "Installment"});
Object.assign(TEXTOS.es, {"rcRedes": "Redes sociales", "rcContato": "Contacto", "resFinT": "Resumen del financiamiento", "resFinBanco": "Banco", "resFinValor": "Valor financiado", "resFinParc": "Cuota"});
Object.assign(TEXTOS.ar, {"rcRedes": "وسائل التواصل الاجتماعي", "rcContato": "اتصل بنا", "resFinT": "ملخص التمويل", "resFinBanco": "البنك", "resFinValor": "المبلغ الممول", "resFinParc": "القسط"});
Object.assign(TEXTOS.pt, {"verTodos": "Ver todos"});
Object.assign(TEXTOS.en, {"verTodos": "View all"});
Object.assign(TEXTOS.es, {"verTodos": "Ver todos"});
Object.assign(TEXTOS.ar, {"verTodos": "عرض الكل"});

Object.assign(TEXTOS.pt, {"c1d": "Inteligência geográfica", "c1d_d": "Leitura territorial de cada ativo: localização estratégica, infraestrutura, vocação econômica e potencial de valorização.", "c3d": "Tokenização imobiliária", "c3d_d": "Fracionamento de imóveis em cotas digitais com lastro real, para vender em partes e dar acesso e liquidez a investidores de vários países. Opera com parceiros homologados pela CVM.", "c3e": "Inteligência fiscal", "c3e_d": "Eficiência tributária na entrada, na remessa e no ganho de capital, com segurança cambial entre o Brasil e o exterior."});
Object.assign(TEXTOS.en, {"c1d": "Geographic intelligence", "c1d_d": "Territorial reading of each asset: strategic location, infrastructure, economic vocation and appreciation potential.", "c3d": "Real estate tokenization", "c3d_d": "Splitting properties into digital shares backed by real assets, to sell in parts and give investors from many countries access and liquidity. Runs with partners approved by the CVM (Brazil's securities regulator).", "c3e": "Tax intelligence", "c3e_d": "Tax efficiency on entry, remittance and capital gains, with currency safety between Brazil and abroad."});
Object.assign(TEXTOS.es, {"c1d": "Inteligencia geográfica", "c1d_d": "Lectura territorial de cada activo: ubicación estratégica, infraestructura, vocación económica y potencial de valorización.", "c3d": "Tokenización inmobiliaria", "c3d_d": "Fraccionamiento de inmuebles en cuotas digitales con respaldo real, para vender por partes y dar acceso y liquidez a inversores de varios países. Opera con socios homologados por la CVM (regulador de valores de Brasil).", "c3e": "Inteligencia fiscal", "c3e_d": "Eficiencia tributaria en la entrada, la remesa y la ganancia de capital, con seguridad cambiaria entre Brasil y el exterior."});
Object.assign(TEXTOS.ar, {"c1d": "الذكاء الجغرافي", "c1d_d": "قراءة إقليمية لكل أصل: الموقع الاستراتيجي والبنية التحتية والتوجه الاقتصادي وإمكانات ارتفاع القيمة.", "c3d": "التوكنة العقارية", "c3d_d": "تقسيم العقارات إلى حصص رقمية مدعومة بأصول حقيقية، لبيعها بالأجزاء ومنح مستثمرين من دول عدة فرصة الوصول والسيولة. تعمل مع شركاء معتمدين من هيئة الأوراق المالية البرازيلية (CVM).", "c3e": "الذكاء الضريبي", "c3e_d": "كفاءة ضريبية عند الدخول والتحويل والأرباح الرأسمالية، مع أمان في سعر الصرف بين البرازيل والخارج."});
Object.assign(TEXTOS.pt, {"mqBtn": "Perfil rápido", "mqTitulo": "Perfil rápido", "mqIntro": "Responda 4 perguntas rápidas e o Match Score se ajusta ao seu perfil na hora. Todas são opcionais.", "mqQ1": "Qual é o seu objetivo?", "mqQ2": "Qual é o valor pretendido?", "mqQ3": "Em quanto tempo?", "mqQ4": "Investe como pessoa física ou empresa?", "mqObj_renda": "Renda", "mqObj_cambial": "Proteção cambial", "mqObj_proprio": "Uso próprio", "mqPrazo_p1": "Até 1 ano", "mqPrazo_p3": "1 a 3 anos", "mqPrazo_p5": "3 a 5 anos", "mqPrazo_p5m": "Mais de 5 anos", "mqVeic_pf": "Pessoa física", "mqVeic_pj": "Empresa / holding", "mqNota": "Suas respostas ficam neste navegador. Ambiente de demonstração · Sandbox · Dados simulados.", "mqOk": "Pronto"});
Object.assign(TEXTOS.en, {"mqBtn": "Quick profile", "mqTitulo": "Quick profile", "mqIntro": "Answer 4 quick questions and the Match Score adjusts to your profile right away. All are optional.", "mqQ1": "What is your goal?", "mqQ2": "What amount do you have in mind?", "mqQ3": "Over what period?", "mqQ4": "Do you invest as an individual or a company?", "mqObj_renda": "Income", "mqObj_cambial": "Currency protection", "mqObj_proprio": "Own use", "mqPrazo_p1": "Up to 1 year", "mqPrazo_p3": "1 to 3 years", "mqPrazo_p5": "3 to 5 years", "mqPrazo_p5m": "Over 5 years", "mqVeic_pf": "Individual", "mqVeic_pj": "Company / holding", "mqNota": "Your answers stay in this browser. Demo environment · Sandbox · Simulated data.", "mqOk": "Done"});
Object.assign(TEXTOS.es, {"mqBtn": "Perfil rápido", "mqTitulo": "Perfil rápido", "mqIntro": "Responda 4 preguntas rápidas y el Match Score se ajusta a su perfil al instante. Todas son opcionales.", "mqQ1": "¿Cuál es su objetivo?", "mqQ2": "¿Qué monto tiene en mente?", "mqQ3": "¿En cuánto tiempo?", "mqQ4": "¿Invierte como persona física o empresa?", "mqObj_renda": "Renta", "mqObj_cambial": "Protección cambiaria", "mqObj_proprio": "Uso propio", "mqPrazo_p1": "Hasta 1 año", "mqPrazo_p3": "1 a 3 años", "mqPrazo_p5": "3 a 5 años", "mqPrazo_p5m": "Más de 5 años", "mqVeic_pf": "Persona física", "mqVeic_pj": "Empresa / holding", "mqNota": "Sus respuestas quedan en este navegador. Entorno de demostración · Sandbox · Datos simulados.", "mqOk": "Listo"});
Object.assign(TEXTOS.ar, {"mqBtn": "ملف سريع", "mqTitulo": "ملف سريع", "mqIntro": "أجب عن 4 أسئلة سريعة وسيتكيّف Match Score مع ملفك فورًا. جميعها اختيارية.", "mqQ1": "ما هدفك؟", "mqQ2": "ما المبلغ الذي تفكر فيه؟", "mqQ3": "خلال كم من الوقت؟", "mqQ4": "هل تستثمر كفرد أم كشركة؟", "mqObj_renda": "دخل", "mqObj_cambial": "حماية العملة", "mqObj_proprio": "استخدام شخصي", "mqPrazo_p1": "حتى سنة", "mqPrazo_p3": "1 إلى 3 سنوات", "mqPrazo_p5": "3 إلى 5 سنوات", "mqPrazo_p5m": "أكثر من 5 سنوات", "mqVeic_pf": "فرد", "mqVeic_pj": "شركة / قابضة", "mqNota": "تبقى إجاباتك في هذا المتصفح. بيئة تجريبية · بيانات محاكاة.", "mqOk": "تم"});
Object.assign(TEXTOS.pt, {"verRua": "Ver no Street View"});
Object.assign(TEXTOS.en, {"verRua": "View on Street View"});
Object.assign(TEXTOS.es, {"verRua": "Ver en Street View"});
Object.assign(TEXTOS.ar, {"verRua": "عرض في ستريت فيو"});
Object.assign(TEXTOS.pt, {"rcParc": "Parceiros institucionais"});
Object.assign(TEXTOS.en, {"rcParc": "Institutional partners"});
Object.assign(TEXTOS.es, {"rcParc": "Socios institucionales"});
Object.assign(TEXTOS.ar, {"rcParc": "الشركاء المؤسسيون"});
Object.assign(TEXTOS.pt, {"rcGuia": "Guia Fiscal"});
Object.assign(TEXTOS.en, {"rcGuia": "Tax Guide"});
Object.assign(TEXTOS.es, {"rcGuia": "Guía Fiscal"});
Object.assign(TEXTOS.ar, {"rcGuia": "الدليل الضريبي"});

Object.assign(TEXTOS.pt, {mtCalibrar: 'Calibrar Perfil de Investimento', mtAtivo: 'Perfil de Match Ativo ✓', mtConvite: 'Calibre seu Match Score em 15 segundos', mtRapido: 'Perfil rápido (4 perguntas)'});
Object.assign(TEXTOS.en, {mtCalibrar: 'Calibrate Investment Profile', mtAtivo: 'Match Profile Active ✓', mtConvite: 'Calibrate your Match Score in 15 seconds', mtRapido: 'Quick profile (4 questions)'});
Object.assign(TEXTOS.es, {mtCalibrar: 'Calibrar Perfil de Inversión', mtAtivo: 'Perfil de Match Activo ✓', mtConvite: 'Calibre su Match Score en 15 segundos', mtRapido: 'Perfil rápido (4 preguntas)'});
Object.assign(TEXTOS.ar, {mtCalibrar: 'معايرة الملف الاستثماري', mtAtivo: 'ملف التطابق نشط ✓', mtConvite: 'اضبط Match Score خلال 15 ثانية', mtRapido: 'ملف سريع (4 أسئلة)'});

Object.assign(TEXTOS.pt, {apRotulo: 'PARCERIAS', apParc: 'Parcerias · cadastro para o mercado', apAdm: 'Admin · Originação IA (senha de administrador)'});
Object.assign(TEXTOS.en, {apRotulo: 'PARTNERSHIPS', apParc: 'Partnerships · market sign-up', apAdm: 'Admin · AI Origination (administrator password)'});
Object.assign(TEXTOS.es, {apRotulo: 'ALIANZAS', apParc: 'Alianzas · registro para el mercado', apAdm: 'Admin · Originación IA (contraseña de administrador)'});
Object.assign(TEXTOS.ar, {apRotulo: 'الشراكات', apParc: 'الشراكات · تسجيل للسوق', apAdm: 'الإدارة · الاستقطاب بالذكاء الاصطناعي (كلمة مرور المسؤول)'});

Object.assign(TEXTOS.pt, {apParcT: 'PARCERIAS', apParcS: 'cadastro para o mercado', apAdmT: 'ADMIN', apAdmS: 'Originação IA · senha de administrador'});
Object.assign(TEXTOS.en, {apParcT: 'PARTNERSHIPS', apParcS: 'market sign-up', apAdmT: 'ADMIN', apAdmS: 'AI Origination · administrator password'});
Object.assign(TEXTOS.es, {apParcT: 'ALIANZAS', apParcS: 'registro para el mercado', apAdmT: 'ADMIN', apAdmS: 'Originación IA · contraseña de administrador'});
Object.assign(TEXTOS.ar, {apParcT: 'الشراكات', apParcS: 'تسجيل للسوق', apAdmT: 'الإدارة', apAdmS: 'الاستقطاب بالذكاء الاصطناعي · كلمة مرور المسؤول'});
Object.assign(TEXTOS.pt, {iaStatus: '✦ Match Inteligente ativo: cruzando seu Perfil de Investimento com 100% dos ativos validados no polo selecionado.'});
Object.assign(TEXTOS.en, {iaStatus: '✦ Smart Match active: matching your Investment Profile against 100% of the validated assets in the selected hub.'});
Object.assign(TEXTOS.es, {iaStatus: '✦ Match Inteligente activo: cruzando su Perfil de Inversión con el 100% de los activos validados en el polo seleccionado.'});
Object.assign(TEXTOS.ar, {iaStatus: '✦ المطابقة الذكية نشطة: مطابقة ملفك الاستثماري مع 100% من الأصول الموثّقة في القطب المحدد.'});
Object.assign(TEXTOS.pt, {pnComprar: 'Comprar Ativo', pnInvestir: 'Investir em Empreendimentos'});
Object.assign(TEXTOS.en, {pnComprar: 'Buy Asset', pnInvestir: 'Invest in Developments'});
Object.assign(TEXTOS.es, {pnComprar: 'Comprar Activo', pnInvestir: 'Invertir en Emprendimientos'});
Object.assign(TEXTOS.ar, {pnComprar: 'شراء أصل', pnInvestir: 'الاستثمار في المشاريع'});
Object.assign(TEXTOS.pt, {sug5: 'Aceita permuta / parcelamento'});
Object.assign(TEXTOS.en, {sug5: 'Accepts swap / instalments'});
Object.assign(TEXTOS.es, {sug5: 'Acepta permuta / pago en cuotas'});
Object.assign(TEXTOS.ar, {sug5: 'يقبل المقايضة / التقسيط'});
// ---- PDF "Especificação Unificada de UX, Autenticação e Rotas": Perfil de Afinidade, perfil rápido (5 critérios), conta no topo ----
Object.assign(TEXTOS.pt, {mtAtivo: 'Perfil de Afinidade Ativo ✓', mtRapido: 'Perfil rápido (5 critérios)', mtSub: 'Afinidade Patrimonial (Match Score): cruza seus critérios com cada ativo para calcular o índice de aderência.', afinEditar: 'Perfil de Afinidade · Editar', mqIntro: 'Responda 5 critérios (moeda, ticket, tipologia, região e objetivo) e o Match Score se ajusta ao seu perfil na hora. Todos são opcionais.', ctEntrar: 'Entrar / Cadastrar'});
Object.assign(TEXTOS.en, {mtAtivo: 'Affinity Profile Active ✓', mtRapido: 'Quick profile (5 criteria)', mtSub: 'Asset Affinity (Match Score): cross-checks your criteria with each asset to calculate the fit index.', afinEditar: 'Affinity Profile · Edit', mqIntro: 'Answer 5 criteria (currency, ticket, type, region and goal) and the Match Score adjusts to your profile right away. All are optional.', ctEntrar: 'Sign In / Register'});
Object.assign(TEXTOS.es, {mtAtivo: 'Perfil de Afinidad Activo ✓', mtRapido: 'Perfil rápido (5 criterios)', mtSub: 'Afinidad Patrimonial (Match Score): cruza sus criterios con cada activo para calcular el índice de adherencia.', afinEditar: 'Perfil de Afinidad · Editar', mqIntro: 'Responda 5 criterios (moneda, ticket, tipología, región y objetivo) y el Match Score se ajusta a su perfil al instante. Todos son opcionales.', ctEntrar: 'Entrar / Registrarse'});
Object.assign(TEXTOS.ar, {mtAtivo: 'ملف التقارب نشط ✓', mtRapido: 'ملف سريع (5 معايير)', mtSub: 'التقارب الاستثماري (Match Score): يطابق معاييرك مع كل أصل لحساب مؤشر الملاءمة.', afinEditar: 'ملف التقارب · تعديل', mqIntro: 'أجب عن 5 معايير (العملة، قيمة الاستثمار، النوع، المنطقة والهدف) وسيتكيّف Match Score مع ملفك فورًا. جميعها اختيارية.', ctEntrar: 'دخول / تسجيل'});

// ---- PDF "Match Score, Contexto Geográfico e Análise Comportamental" (en/es/ar para revisão humana) ----
Object.assign(TEXTOS.pt, { ctxT: 'Seu contexto (opcional)', paisResid: 'País onde você reside agora', paisOrigem: 'País de origem / nacionalidade', paisSel: 'Selecione', sugMoeda: 'Sugestão para quem reside aí: moeda {m}.', sugUsar: 'Usar {m}', horizT: 'Horizonte do investimento', h_curto: 'Curto prazo', h_medio: 'Médio prazo', h_longo: 'Longo prazo', liqT: 'Preferência de liquidez', l_rapida: 'Liquidez mais rápida', l_estruturacao: 'Estruturação / maior retorno', ob_cambial: 'Diversificação cambial / proteção', ob_retorno: 'Retorno para o país de origem', precT: 'Precisão do seu perfil', precDe: '{n} de {t} critérios', precAuto: 'automático, vem do anúncio', mtA: 'Moeda e ticket', mtB: 'Tipologia, região e objetivo', mtC: 'Conformidade documental e completude', mtD: 'Risco, liquidez e microrregião', precNota: 'Nada é obrigatório: cada critério preenchido deixa o Match mais preciso.' });
Object.assign(TEXTOS.en, { ctxT: 'Your context (optional)', paisResid: 'Country where you live now', paisOrigem: 'Country of origin / nationality', paisSel: 'Select', sugMoeda: 'Suggestion for residents there: {m} currency.', sugUsar: 'Use {m}', horizT: 'Investment horizon', h_curto: 'Short term', h_medio: 'Medium term', h_longo: 'Long term', liqT: 'Liquidity preference', l_rapida: 'Faster liquidity', l_estruturacao: 'Structuring / higher return', ob_cambial: 'Currency diversification / protection', ob_retorno: 'Return to country of origin', precT: 'Profile accuracy', precDe: '{n} of {t} criteria', precAuto: 'automatic, comes from the listing', mtA: 'Currency and ticket', mtB: 'Property type, region and goal', mtC: 'Document compliance and completeness', mtD: 'Risk, liquidity and micro-region', precNota: 'Nothing is required: each criterion you fill in makes the Match more accurate.' });
Object.assign(TEXTOS.es, { ctxT: 'Su contexto (opcional)', paisResid: 'País donde reside ahora', paisOrigem: 'País de origen / nacionalidad', paisSel: 'Seleccione', sugMoeda: 'Sugerencia para residentes allí: moneda {m}.', sugUsar: 'Usar {m}', horizT: 'Horizonte de inversión', h_curto: 'Corto plazo', h_medio: 'Mediano plazo', h_longo: 'Largo plazo', liqT: 'Preferencia de liquidez', l_rapida: 'Liquidez más rápida', l_estruturacao: 'Estructuración / mayor retorno', ob_cambial: 'Diversificación cambiaria / protección', ob_retorno: 'Retorno al país de origen', precT: 'Precisión de su perfil', precDe: '{n} de {t} criterios', precAuto: 'automático, viene del anuncio', mtA: 'Moneda y ticket', mtB: 'Tipología, región y objetivo', mtC: 'Conformidad documental y completitud', mtD: 'Riesgo, liquidez y microrregión', precNota: 'Nada es obligatorio: cada criterio completado hace el Match más preciso.' });
Object.assign(TEXTOS.ar, { ctxT: 'سياقك (اختياري)', paisResid: 'بلد إقامتك الحالي', paisOrigem: 'بلد المنشأ / الجنسية', paisSel: 'اختر', sugMoeda: 'اقتراح للمقيمين هناك: عملة {m}.', sugUsar: 'استخدم {m}', horizT: 'أفق الاستثمار', h_curto: 'قصير الأجل', h_medio: 'متوسط الأجل', h_longo: 'طويل الأجل', liqT: 'تفضيل السيولة', l_rapida: 'سيولة أسرع', l_estruturacao: 'هيكلة / عائد أعلى', ob_cambial: 'تنويع العملات / الحماية', ob_retorno: 'العودة إلى بلد المنشأ', precT: 'دقة ملفك', precDe: '{n} من {t} معايير', precAuto: 'تلقائي، من الإعلان', mtA: 'العملة وقيمة الاستثمار', mtB: 'النوع والمنطقة والهدف', mtC: 'الامتثال للمستندات والاكتمال', mtD: 'المخاطر والسيولة والمنطقة الدقيقة', precNota: 'لا شيء إلزامي: كل معيار تملؤه يجعل التطابق أدق.' });

// ---- Match Score · ajuste do Sérgio: país de origem qualifica o corredor de capital e a coerência com a moeda (en/es/ar para revisão humana) ----
Object.assign(TEXTOS.pt, { corrT: 'Corredor de capital', corrAviso: 'Quem tem origem em {o} costuma usar {a}; você escolheu {b}. Tudo bem, é só um aviso.', sugMoedaOrig: 'Sugestão pelo seu país de origem: moeda {m}.' });
Object.assign(TEXTOS.en, { corrT: 'Capital corridor', corrAviso: 'People from {o} usually use {a}; you chose {b}. That is fine, this is only a notice.', sugMoedaOrig: 'Suggestion based on your country of origin: {m} currency.' });
Object.assign(TEXTOS.es, { corrT: 'Corredor de capital', corrAviso: 'Quien tiene origen en {o} suele usar {a}; usted eligió {b}. No hay problema, es solo un aviso.', sugMoedaOrig: 'Sugerencia según su país de origen: moneda {m}.' });
Object.assign(TEXTOS.ar, { corrT: 'ممر رأس المال', corrAviso: 'من أصلهم من {o} يستخدمون عادةً {a}؛ وقد اخترت {b}. لا بأس، هذا مجرد تنبيه.', sugMoedaOrig: 'اقتراح بحسب بلد المنشأ: عملة {m}.' });

Object.assign(TEXTOS.pt, {insRotulo: 'INSIGHTS'});
Object.assign(TEXTOS.en, {insRotulo: 'INSIGHTS'});
Object.assign(TEXTOS.es, {insRotulo: 'INSIGHTS'});
Object.assign(TEXTOS.ar, {insRotulo: 'INSIGHTS'});

Object.assign(TEXTOS.pt, {rfxT: 'Resumo financeiro da operação', rfxCom: 'Comissão de Intermediação Local (paga ao corretor/imobiliária habilitada)', rfxComV: 'conforme o mandato', rfxTaxa: 'Taxa de Plataforma & Due Diligence (Winvestor.Global)', rfxImp: 'Impostos locais (VAT/GST/ISS/ITBI)', rfxImpV: 'somados por fora; confirmados no fechamento', rfxNota: 'Simulação. A Taxa de Plataforma & Tecnologia é de 1% no Brasil e 0,5% nos demais países e não é comissão de corretagem.'});
Object.assign(TEXTOS.en, {rfxT: 'Transaction financial summary', rfxCom: 'Local Brokerage Commission (paid to the licensed broker/agency)', rfxComV: 'per the mandate', rfxTaxa: 'Platform & Due Diligence Fee (Winvestor.Global)', rfxImp: 'Local taxes (VAT/GST/ISS/transfer tax)', rfxImpV: 'added on top; confirmed at closing', rfxNota: 'Simulation. The Platform & Technology Fee is 1% in Brazil and 0.5% in other countries and is not a brokerage commission.'});
Object.assign(TEXTOS.es, {rfxT: 'Resumen financiero de la operación', rfxCom: 'Comisión de Intermediación Local (paga al corredor/inmobiliaria habilitada)', rfxComV: 'según el mandato', rfxTaxa: 'Tasa de Plataforma & Due Diligence (Winvestor.Global)', rfxImp: 'Impuestos locales (VAT/GST/ISS/ITBI)', rfxImpV: 'se suman aparte; confirmados en el cierre', rfxNota: 'Simulación. La Tasa de Plataforma & Tecnología es del 1% en Brasil y del 0,5% en los demás países y no es comisión de corretaje.'});
Object.assign(TEXTOS.ar, {rfxT: 'الملخص المالي للصفقة', rfxCom: 'عمولة الوساطة المحلية (تُدفع للوسيط/الوكالة المرخصة)', rfxComV: 'بحسب التفويض', rfxTaxa: 'رسوم المنصة والعناية الواجبة (Winvestor.Global)', rfxImp: 'الضرائب المحلية (VAT/GST/ISS)', rfxImpV: 'تُضاف خارجياً؛ تُؤكَّد عند الإغلاق', rfxNota: 'محاكاة. رسوم المنصة والتكنولوجيا 1% في البرازيل و0.5% في سائر الدول وليست عمولة وساطة.'});

/* ===== Mobile (diretoria 29/12): cartões, comando de voz por país, pílulas ===== */
Object.assign(TEXTOS.pt, { cmSubAzul: 'com Match Inteligente', cmSubOuro: 'com Demanda Global', ecossistema360: 'Ecossistema 360°', vozPaisPh: 'Fale um país (ex.: “Estados Unidos”)', vozPaisAria: 'Falar o nome de um país', vozOuvindo: 'Ouvindo…', vozNaoAchei: 'Não encontrei esse país. Tente: Brasil, Estados Unidos, Arábia Saudita, Índia, Europa ou Japão.', vozSemSuporte: 'Seu navegador não tem comando de voz. Digite o país no campo.', setaAnt: 'Anterior', setaProx: 'Próximo' });
Object.assign(TEXTOS.en, { cmSubAzul: 'with Smart Match', cmSubOuro: 'with Global Demand', ecossistema360: 'Ecosystem 360°', vozPaisPh: 'Say a country (e.g. “United States”)', vozPaisAria: 'Say the name of a country', vozOuvindo: 'Listening…', vozNaoAchei: 'Country not found. Try: Brazil, United States, Saudi Arabia, India, Europe or Japan.', vozSemSuporte: 'Your browser has no voice command. Type the country in the field.', setaAnt: 'Previous', setaProx: 'Next' });
Object.assign(TEXTOS.es, { cmSubAzul: 'con Match Inteligente', cmSubOuro: 'con Demanda Global', ecossistema360: 'Ecosistema 360°', vozPaisPh: 'Diga un país (ej.: “Estados Unidos”)', vozPaisAria: 'Decir el nombre de un país', vozOuvindo: 'Escuchando…', vozNaoAchei: 'No encontré ese país. Pruebe: Brasil, Estados Unidos, Arabia Saudita, India, Europa o Japón.', vozSemSuporte: 'Su navegador no tiene comando de voz. Escriba el país en el campo.', setaAnt: 'Anterior', setaProx: 'Siguiente' });
Object.assign(TEXTOS.ar, { cmSubAzul: 'مع المطابقة الذكية', cmSubOuro: 'مع الطلب العالمي', ecossistema360: 'المنظومة 360°', vozPaisPh: 'قل اسم دولة (مثال: «الولايات المتحدة»)', vozPaisAria: 'انطق اسم دولة', vozOuvindo: 'أستمع…', vozNaoAchei: 'لم أجد هذه الدولة. جرّب: البرازيل، الولايات المتحدة، السعودية، الهند، أوروبا أو اليابان.', vozSemSuporte: 'متصفحك لا يدعم الأوامر الصوتية. اكتب اسم الدولة في الحقل.', setaAnt: 'السابق', setaProx: 'التالي' });

/* ===== Split View (diretoria 29/12) ===== */
Object.assign(TEXTOS.pt, { expandirMapa: 'Expandir mapa', recolherMapa: 'Recolher mapa', verNoMapa: 'Ver no mapa', voltarLista: 'Voltar à lista de ativos', areaAprox: 'Área aproximada (pré-NDA)', verDossie: 'Ver dossiê completo' });
Object.assign(TEXTOS.en, { expandirMapa: 'Expand map', recolherMapa: 'Collapse map', verNoMapa: 'View on map', voltarLista: 'Back to asset list', areaAprox: 'Approximate area (pre-NDA)', verDossie: 'View full dossier' });
Object.assign(TEXTOS.es, { expandirMapa: 'Expandir mapa', recolherMapa: 'Contraer mapa', verNoMapa: 'Ver en el mapa', voltarLista: 'Volver a la lista de activos', areaAprox: 'Área aproximada (pre-NDA)', verDossie: 'Ver dossier completo' });
Object.assign(TEXTOS.ar, { expandirMapa: 'توسيع الخريطة', recolherMapa: 'طيّ الخريطة', verNoMapa: 'عرض على الخريطة', voltarLista: 'العودة إلى قائمة الأصول', areaAprox: 'منطقة تقريبية (قبل NDA)', verDossie: 'عرض الملف الكامل' });

Object.assign(TEXTOS.pt, { rotaNda: 'Como chegar e Street View ficam disponíveis após o NDA do imóvel (Data Room).' });
Object.assign(TEXTOS.en, { rotaNda: 'Directions and Street View become available after you accept the property NDA (Data Room).' });
Object.assign(TEXTOS.es, { rotaNda: 'Cómo llegar y Street View estarán disponibles tras aceptar el NDA del inmueble (Data Room).' });
Object.assign(TEXTOS.ar, { rotaNda: 'تتوفر الاتجاهات وStreet View بعد قبول اتفاقية السرية (NDA) الخاصة بالعقار (غرفة البيانات).' });

Object.assign(TEXTOS.pt, {vozPaisDica: "Toque no microfone e diga o país: o globo gira até ele."});
Object.assign(TEXTOS.en, {vozPaisDica: "Tap the microphone and say a country: the globe turns to it."});
Object.assign(TEXTOS.es, {vozPaisDica: "Toque el micrófono y diga un país: el globo gira hasta él."});
Object.assign(TEXTOS.ar, {vozPaisDica: "اضغط على الميكروفون وانطق اسم دولة: تدور الكرة الأرضية نحوها."});
Object.assign(TEXTOS.pt, {vozQualPais: "Em qual país? Toque em um dos polos."});
Object.assign(TEXTOS.en, {vozQualPais: "Which country? Tap one of the hubs."});
Object.assign(TEXTOS.es, {vozQualPais: "¿En qué país? Toque uno de los polos."});
Object.assign(TEXTOS.ar, {vozQualPais: "في أي دولة؟ اضغط على أحد الأقطاب."});

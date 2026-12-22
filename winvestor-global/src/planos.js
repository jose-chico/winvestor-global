// =====================================================
// WINVESTOR.GLOBAL — PACOTES, PRAZOS E ACELERAÇÃO DO ANUNCIAR (fonte única: front-end e back-end)
// Fonte: "Modelo Comercial, Planos e Comissionamento" e "Fluxo de Anúncio, Pacotes, KYC e Pagamento"
// (diretoria, 2026). Valores são as mensalidades sugeridas de referência, em BRL.
// Busca ativa e inteligência preditiva já vêm em todo plano: não existe taxa básica de impulsionamento.
// Aceleração é opcional (15 dias, 1 mês ou até 3 meses) e não duplica taxas de fechamento nem os 0,5% do VGV.
// Pagamento online (PIX, cartão, boleto, TED) entra na Fase 2, após o CNPJ: por ora nada é cobrado.
// =====================================================
(function (raiz) {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  const P = (id, faixa, base, mensal, porImovel, extra) => ({ id, faixa, base, mensal, porImovel, ...(extra || {}) });

  // grupos de perfil da Etapa 1 (Imobiliária e Incorporadora dividem a mesma tabela de pacotes)
  const GRUPOS = [
    { id: 'proprietario', perfis: ['proprietario'], nome: L('Proprietário', 'Owner', 'Propietario', 'مالك'),
      resumo: L('1 imóvel, anúncio avulso', 'Single property listing', '1 inmueble, anuncio individual', 'عقار واحد، إعلان منفرد') },
    { id: 'corretor', perfis: ['corretor'], nome: L('Corretor', 'Broker', 'Corredor', 'وسيط'),
      resumoUS: L('Tiers by number of properties (State Real Estate License)', 'Tiers by number of properties (State Real Estate License)', 'Rangos por cantidad de inmuebles (State Real Estate License)', 'شرائح حسب عدد العقارات (State Real Estate License)'),
      resumo: L('Faixas por quantidade de imóveis (CRECI)', 'Tiers by number of properties (CRECI)', 'Rangos por cantidad de inmuebles (CRECI)', 'شرائح حسب عدد العقارات (CRECI)') },
    { id: 'imobiliaria', perfis: ['imobiliaria', 'incorporador'], nome: L('Imobiliária / Incorporadora', 'Agency / Developer', 'Inmobiliaria / Promotora', 'وكالة / مطوّر'),
      resumoUS: L('Brokerage | Developer', 'Brokerage | Developer', 'Brokerage | Developer', 'Brokerage | Developer'),
      resumo: L('Pacotes por carteira ou empreendimento', 'Packages by portfolio or development', 'Paquetes por cartera o emprendimiento', 'باقات حسب المحفظة أو المشروع') },
    { id: 'empreendedor', perfis: ['empreendedor'], nome: L('Empreendedor', 'Entrepreneur', 'Emprendedor', 'رائد أعمال'),
      resumo: L('Captação de capital ou sociedade', 'Capital raising or partnership', 'Captación de capital o sociedad', 'جمع رأس المال أو الشراكة') }
  ];
  const grupoDoPerfil = perfil => (GRUPOS.find(g => g.perfis.includes(perfil)) || {}).id || null;

  const imoveis = L('imóveis', 'properties', 'inmuebles', 'عقارات');
  const PACOTES = {
    proprietario: [P('avulso', L('1 imóvel', '1 property', '1 inmueble', 'عقار واحد'), 1, 250, 250)],
    corretor: [
      P('c1', L('1 a 3 imóveis', '1 to 3 properties', '1 a 3 inmuebles', 'من 1 إلى 3 عقارات'), 2, 380, 190),
      P('c2', L('5 a 10 imóveis', '5 to 10 properties', '5 a 10 inmuebles', 'من 5 إلى 10 عقارات'), 8, 1280, 160),
      P('c3', L('11 a 15 imóveis', '11 to 15 properties', '11 a 15 inmuebles', 'من 11 إلى 15 عقاراً'), 12, 1560, 130),
      P('c4', L('16 a 25 imóveis', '16 to 25 properties', '16 a 25 inmuebles', 'من 16 إلى 25 عقاراً'), 20, 2200, 110)
    ],
    imobiliaria: [
      P('i1', L('10 a 50 imóveis', '10 to 50 properties', '10 a 50 inmuebles', 'من 10 إلى 50 عقاراً'), 30, 3450, 115, { nome: L('Inicial', 'Starter', 'Inicial', 'مبتدئة') }),
      P('i2', L('51 a 100 imóveis', '51 to 100 properties', '51 a 100 inmuebles', 'من 51 إلى 100 عقار'), 75, 7125, 95, { nome: L('Intermediário', 'Intermediate', 'Intermedio', 'متوسطة') }),
      P('i3', L('101 a 200 imóveis', '101 to 200 properties', '101 a 200 inmuebles', 'من 101 إلى 200 عقار'), 150, 12000, 80, { nome: L('Regional', 'Regional', 'Regional', 'إقليمية'), xml: true }),
      P('i4', L('201 a 500 imóveis', '201 to 500 properties', '201 a 500 inmuebles', 'من 201 إلى 500 عقار'), 350, 21000, 60, { nome: L('Corporativo', 'Corporate', 'Corporativo', 'مؤسسية'), xml: true }),
      P('i5', L('501 a 1.000+ imóveis', '501 to 1,000+ properties', '501 a 1.000+ inmuebles', 'من 501 إلى أكثر من 1000 عقار'), 750, 33750, 45, { nome: L('Grande carteira', 'Large portfolio', 'Gran cartera', 'محفظة كبيرة'), xml: true, aPartirDe: true })
    ],
    // empreendedor: a "faixa" é a modalidade; entrada a partir de R$ 3.000 + mensalidade conforme o porte (curadoria)
    empreendedor: [
      P('cri', L('CRI — ativo existente', 'CRI — existing asset', 'CRI — activo existente', 'CRI — أصل قائم'), 0, null, null,
        { regra: L('Anúncio + êxito sobre o capital captado. Sem os 0,5% do VGV.', 'Listing + success fee on capital raised. No 0.5% of GDV.', 'Anuncio + éxito sobre el capital captado. Sin el 0,5% del VGV.', 'إعلان + رسوم نجاح على رأس المال المجموع. دون 0.5% من إجمالي المبيعات.') }),
      P('projeto_unico', L('Projeto inicial', 'Initial project', 'Proyecto inicial', 'مشروع أولي'), 0, null, null,
        { regra: L('Anúncio + êxito de 1% a 5% sobre o capital captado + 0,5% do VGV.', 'Listing + success fee of 1% to 5% on capital raised + 0.5% of GDV.', 'Anuncio + éxito de 1% a 5% sobre el capital captado + 0,5% del VGV.', 'إعلان + رسوم نجاح من 1% إلى 5% على رأس المال + 0.5% من إجمالي المبيعات.') }),
      P('cotas', L('Sociedade / venda de cotas', 'Partnership / share sale', 'Sociedad / venta de cuotas', 'شراكة / بيع حصص'), 0, null, null,
        { regra: L('Anúncio + % sobre a cota vendida + 0,5% do VGV.', 'Listing + % of the share sold + 0.5% of GDV.', 'Anuncio + % sobre la cuota vendida + 0,5% del VGV.', 'إعلان + نسبة من الحصة المباعة + 0.5% من إجمالي المبيعات.') }),
      P('unidades', L('Comercialização de unidades', 'Unit sales', 'Comercialización de unidades', 'بيع الوحدات'), 0, null, null,
        { regra: L('Taxa de Plataforma & Tecnologia acordada na comercialização do projeto, sem cobrança em duplicidade.', 'Platform & Technology Fee agreed for the project’s sales, never charged twice.', 'Tasa de Plataforma & Tecnología acordada en la comercialización del proyecto, sin cobro duplicado.', 'رسوم المنصة والتكنولوجيا المتفق عليها لبيع المشروع، دون ازدواج.') })
    ]
  };
  const ENTRADA_EMPREENDEDOR = 3000;
  // Empreendedor: porte do projeto (VGV ou captação) define a mensalidade. Critério técnico fica em "Regras de negócio".
  const PORTES = [
    { id: 'f1', rotulo: L('Faixa 1 · Base', 'Tier 1 · Base', 'Nivel 1 · Base', 'الفئة 1 · الأساسية'), porte: L('Até R$ 15 milhões', 'Up to R$ 15 million', 'Hasta R$ 15 millones', 'حتى 15 مليون ريال'), mensal: 800,
      criterio: L('Loteamentos menores, incorporações locais, venda de cotas minoritárias e ativos regionais.', 'Smaller subdivisions, local developments, minority share sales and regional assets.', 'Loteos menores, desarrollos locales, venta de cuotas minoritarias y activos regionales.', 'مخططات صغيرة، مشاريع محلية، بيع حصص أقلية وأصول إقليمية.') },
    { id: 'f2', rotulo: L('Faixa 2 · Médio', 'Tier 2 · Mid', 'Nivel 2 · Medio', 'الفئة 2 · المتوسطة'), porte: L('R$ 15 mi a R$ 50 mi', 'R$ 15M to R$ 50M', 'R$ 15 M a R$ 50 M', 'من 15 إلى 50 مليون ريال'), mensal: 1500,
      criterio: L('Incorporações de médio porte, loteamentos abertos/fechados estruturados e CRIs de médio volume.', 'Mid-size developments, structured open/gated subdivisions and mid-volume CRIs.', 'Desarrollos medianos, loteos abiertos/cerrados estructurados y CRIs de volumen medio.', 'مشاريع متوسطة، مخططات مفتوحة/مغلقة منظمة وصكوك CRI متوسطة الحجم.') },
    { id: 'f3', rotulo: L('Faixa 3 · Grande', 'Tier 3 · Large', 'Nivel 3 · Grande', 'الفئة 3 · الكبيرة'), porte: L('R$ 50 mi a R$ 120 mi', 'R$ 50M to R$ 120M', 'R$ 50 M a R$ 120 M', 'من 50 إلى 120 مليون ريال'), mensal: 1800,
      criterio: L('Strip malls, hotéis, parques logísticos, loteamentos de grande escala ou emissões estruturadas.', 'Strip malls, hotels, logistics parks, large-scale subdivisions or structured issuances.', 'Strip malls, hoteles, parques logísticos, loteos de gran escala o emisiones estructuradas.', 'مراكز تجارية صغيرة، فنادق، مجمعات لوجستية، مخططات كبيرة أو إصدارات منظمة.') },
    { id: 'f4', rotulo: L('Faixa 4 · Institucional', 'Tier 4 · Institutional', 'Nivel 4 · Institucional', 'الفئة 4 · المؤسسية'), porte: L('Acima de R$ 120 milhões', 'Above R$ 120 million', 'Más de R$ 120 millones', 'أكثر من 120 مليون ريال'), mensal: 2000,
      criterio: L('Shopping centers, resorts, grandes CRIs, complexos multiuso ou teses internacionais em moeda forte.', 'Shopping centers, resorts, large CRIs, mixed-use complexes or international hard-currency theses.', 'Centros comerciales, resorts, grandes CRIs, complejos multiuso o tesis internacionales en moneda fuerte.', 'مراكز تسوق، منتجعات، صكوك CRI كبيرة، مجمعات متعددة الاستخدامات أو طروحات دولية بعملة صعبة.') }
  ];
  const porteDe = id => PORTES.find(x => x.id === id) || null;

  // prazos contratuais (meses). 36 meses só como opção de longo prazo / parceria, nunca exigência.
  const PRAZOS = { proprietario: [1, 3], corretor: [3, 6, 12, 36], imobiliaria: [3, 6, 12, 36], empreendedor: [3, 6, 12] };
  const LONGO_PRAZO = 36;

  // grade opcional de Aceleração por segmento
  const JANELAS = [
    { id: 'd15', dias: 15, nome: L('15 dias', '15 days', '15 días', '15 يوماً') },
    { id: 'm1', dias: 30, nome: L('1 mês', '1 month', '1 mes', 'شهر واحد') },
    { id: 'm3', dias: 90, nome: L('Até 3 meses', 'Up to 3 months', 'Hasta 3 meses', 'حتى 3 أشهر') }
  ];
  const ACELERACAO = {
    proprietario: { d15: 150, m1: 250, m3: 600 },
    corretor: { d15: 200, m1: 350, m3: 850 },
    imobiliaria: { d15: 800, m1: 1450, m3: 3600 },
    empreendedor: { d15: 2500, m1: 4500, m3: 11000 }
  };
  const ESCOPO_ACEL = {
    proprietario: L('Destaque visual e campanha direcionada para o seu imóvel.', 'Visual highlight and a targeted campaign for your property.', 'Destaque visual y campaña dirigida a su inmueble.', 'إبراز بصري وحملة موجهة لعقارك.'),
    corretor: L('Impulso direcionado para os imóveis que você escolher da carteira.', 'Targeted boost for the properties you choose from your portfolio.', 'Impulso dirigido a los inmuebles que elija de su cartera.', 'دفعة موجهة للعقارات التي تختارها من محفظتك.'),
    imobiliaria: L('Campanha de lote, região ou polo, sem sobrecarregar o plano base.', 'Campaign for a batch, region or hub, without loading the base plan.', 'Campaña por lote, región o polo, sin recargar el plan base.', 'حملة لدفعة أو منطقة أو مركز دون تحميل الخطة الأساسية.'),
    empreendedor: L('Exposição direcionada a investidores, sócios ou compradores de unidades. Não duplica êxito nem VGV.', 'Exposure aimed at investors, partners or unit buyers. Does not duplicate success fee or GDV.', 'Exposición dirigida a inversores, socios o compradores de unidades. No duplica éxito ni VGV.', 'عرض موجه للمستثمرين أو الشركاء أو مشتري الوحدات. لا يكرر رسوم النجاح أو إجمالي المبيعات.')
  };

  // formas de pagamento (Etapa 3). TED só para pacotes corporativos e empreendimentos.
  const PAGAMENTOS = [
    { id: 'pix', nome: L('PIX', 'PIX', 'PIX', 'PIX') },
    { id: 'cartao', nome: L('Cartão de crédito', 'Credit card', 'Tarjeta de crédito', 'بطاقة ائتمان') },
    { id: 'boleto', nome: L('Boleto bancário', 'Bank slip (boleto)', 'Boleto bancario', 'قسيمة بنكية (بوليتو)') },
    { id: 'ted', nome: L('Transferência / TED', 'Bank transfer (TED)', 'Transferencia / TED', 'تحويل بنكي (TED)'), so: ['imobiliaria', 'empreendedor'] }
  ];
  const pagamentosDe = grupo => PAGAMENTOS.filter(p => !p.so || p.so.includes(grupo));


  // ---------- US MARKET (USD) — diretoria 07/12 ----------
  // Imóvel nos EUA sempre carrega esta tabela (não é arbitragem cambial). USD por imóvel/mês; o total do pacote usa a mesma "base" da tabela em BRL.
  // Lacunas ainda sem valor em USD (faixa 501–1.000+, Empreendedor e Aceleração): conversão do BRL pelo câmbio gravado no plano, sinalizada como "a confirmar".
  const USD_POR_IMOVEL = { avulso: 129, c1: 99, c2: 85, c3: 69, c4: 59, i1: 59, i2: 49, i3: 39, i4: 29 };
  const CAMBIO_PADRAO = 5.3;
  const MERCADOS = [
    { id: 'br', pais: 'Brasil', nome: L('Brasil', 'Brazil', 'Brasil', 'البرازيل'), moeda: 'BRL' },
    { id: 'us', pais: 'Estados Unidos', nome: L('Estados Unidos', 'United States', 'Estados Unidos', 'الولايات المتحدة'), moeda: 'USD' }
  ];
  const TEXTO_US = L(
    'Tabela US Market (USD): aplicável a imóveis localizados nos Estados Unidos. Já contempla distribuição internacional para investidores brasileiros e globais, conversão automática de métricas (sq ft / m²) e moedas (USD / BRL), adaptação multilíngue e curadoria de conformidade.',
    'US Market table (USD): applicable to properties located in the United States. It already includes international distribution to Brazilian and global investors, automatic conversion of metrics (sq ft / m²) and currencies (USD / BRL), multilingual adaptation and compliance curation.',
    'Tabla US Market (USD): aplicable a inmuebles ubicados en los Estados Unidos. Ya incluye distribución internacional para inversores brasileños y globales, conversión automática de métricas (sq ft / m²) y monedas (USD / BRL), adaptación multilingüe y curaduría de cumplimiento.',
    'جدول US Market (USD): ينطبق على العقارات الواقعة في الولايات المتحدة. يشمل التوزيع الدولي للمستثمرين البرازيليين والعالميين، والتحويل التلقائي للمقاييس (قدم مربعة / م²) والعملات (USD / BRL)، والتكييف متعدد اللغات، وإشراف الامتثال.');
  const ehUS = pl => !!pl && pl.mercado === 'us';
  const cambioDe = pl => { const c = Number(pl && pl.cambio); return c > 2 && c < 20 ? c : CAMBIO_PADRAO; };
  // devolve o preço do pacote na moeda do mercado: { porImovel, mensal, convertido }
  function precoDe(grupo, pc, pl) {
    if (!pc) return null;
    if (!ehUS(pl)) return { porImovel: pc.porImovel, mensal: pc.mensal, convertido: false };
    const cb = cambioDe(pl);
    if (USD_POR_IMOVEL[pc.id] != null) return { porImovel: USD_POR_IMOVEL[pc.id], mensal: pc.mensal == null ? null : USD_POR_IMOVEL[pc.id] * pc.base, convertido: false };
    return { porImovel: pc.porImovel == null ? null : Math.round(pc.porImovel / cb), mensal: pc.mensal == null ? null : Math.round(pc.mensal / cb), convertido: true };
  }
  const paraMoeda = (v, pl) => (ehUS(pl) ? Math.round(v / cambioDe(pl)) : v);

  const pacote = (grupo, id) => (PACOTES[grupo] || []).find(p => p.id === id) || null;

  // valida e normaliza o plano escolhido. Devolve o plano limpo ou null.
  function limpar(pl) {
    if (!pl || typeof pl !== 'object') return null;
    const grupo = GRUPOS.some(g => g.id === pl.grupo) ? pl.grupo : null;
    if (!grupo) return null;
    const pc = pacote(grupo, pl.pacote);
    const prazo = Number(pl.prazo);
    const acel = JANELAS.some(j => j.id === pl.acel) ? pl.acel : '';
    const perfil = (GRUPOS.find(g => g.id === grupo).perfis.includes(pl.perfil) ? pl.perfil : GRUPOS.find(g => g.id === grupo).perfis[0]);
    return {
      mercado: pl.mercado === 'us' ? 'us' : 'br', ...(pl.mercado === 'us' ? { cambio: cambioDe(pl) } : {}),
      grupo, perfil, pacote: pc ? pc.id : '', prazo: PRAZOS[grupo].includes(prazo) ? prazo : 0, acel,
      ...(grupo === 'empreendedor' ? { porte: porteDe(pl.porte) ? pl.porte : '' } : {}),
      ok: pl.ok === true && !!pc && PRAZOS[grupo].includes(prazo) && (grupo !== 'empreendedor' || !!porteDe(pl.porte)), okEm: pl.ok === true && typeof pl.okEm === 'string' ? pl.okEm.slice(0, 40) : null
    };
  }
  const completo = pl => { const x = limpar(pl); return !!(x && x.ok); };

  // demonstrativo do valor (BRL)
  function calcular(pl) {
    const x = limpar(pl) || {};
    const pc = pacote(x.grupo, x.pacote);
    const pt = x.grupo === 'empreendedor' ? porteDe(x.porte) : null;
    const us = ehUS(x), pr = precoDe(x.grupo, pc, x);
    const mensalBr = pt ? pt.mensal : pc ? pc.mensal : null;
    const mensal = pt ? (mensalBr == null ? null : paraMoeda(mensalBr, x)) : pr ? pr.mensal : null;
    const entrada = x.grupo === 'empreendedor' ? paraMoeda(ENTRADA_EMPREENDEDOR, x) : 0;
    const acelBr = x.acel && ACELERACAO[x.grupo] ? ACELERACAO[x.grupo][x.acel] : 0;
    const acel = acelBr ? paraMoeda(acelBr, x) : 0;
    return {
      moeda: us ? 'USD' : 'BRL', mercado: x.mercado || 'br', cambio: us ? cambioDe(x) : null,
      convertido: us && (!!(pr && pr.convertido) || !!pt || !!acel || !!entrada),
      mensal, entrada, acel, prazo: x.prazo || 0, aPartirDe: !!(pc && pc.aPartirDe), xml: !!(pc && pc.xml),
      mensalAConfirmar: x.grupo === 'empreendedor' && !pt,
      agora: entrada + (mensal || 0) + acel,
      contrato: mensal && x.prazo ? mensal * x.prazo : null
    };
  }

  const PLANOS = { PORTES, porteDe, GRUPOS, PACOTES, PRAZOS, LONGO_PRAZO, JANELAS, ACELERACAO, ESCOPO_ACEL, PAGAMENTOS, ENTRADA_EMPREENDEDOR, imoveis,
    grupoDoPerfil, pacote, pagamentosDe, limpar, completo, calcular, MERCADOS, TEXTO_US, USD_POR_IMOVEL, ehUS, precoDe, paraMoeda, cambioDe, CAMBIO_PADRAO,
    nome: (o, idioma) => (o && (o[idioma] || o.pt)) || '' };
  if (typeof module !== 'undefined' && module.exports) module.exports = PLANOS;
  else raiz.PLANOS = PLANOS;
})(typeof window !== 'undefined' ? window : globalThis);

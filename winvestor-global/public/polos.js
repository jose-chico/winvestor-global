// =====================================================
// WINVESTOR.GLOBAL — DESTINOS DO GLOBO, TÍTULO DINÂMICO E TAGS POR PAÍS
// Documentos da diretoria (30/11): "Tags do Globo por País e Diretriz de Título/Pergunta" e
// "Diretrizes de Front-End — Abertura, Anel, Globo e Fluxo de Anúncio".
//  · abre com o polo Brasil; clicar num polo do anel ou num país do globo troca o título para "Invista em/na [Destino]"
//  · embaixo do globo: rótulo "Panorama do Polo — [Destino]" (sem pergunta, sem links) + números com fonte/ano;
//    o que não tem dado oficial consolidado aparece marcado como Premissa
//  · EUA, Japão, Arábia Saudita e Europa (moeda forte) têm o bloco extra: estrangeiros no polo e dinheiro enviado para fora
// =====================================================
(function () {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });

  // ---------- bandeiras (cores e proporções oficiais, desenhadas em 28×20) ----------
  const F = {
    br: '<rect width="28" height="20" fill="#009C3B"/><path d="M14 1.7 26.3 10 14 18.3 1.7 10z" fill="#FFDF00"/><circle cx="14" cy="10" r="5" fill="#002776"/><path d="M9.1 9.1c3.3-1.1 7-.7 9.9 1.1l-.2.9c-2.8-1.7-6.3-2-9.5-1z" fill="#fff"/>',
    us: '<rect width="28" height="20" fill="#B22234"/><g fill="#fff"><rect y="1.54" width="28" height="1.54"/><rect y="4.62" width="28" height="1.54"/><rect y="7.69" width="28" height="1.54"/><rect y="10.77" width="28" height="1.54"/><rect y="13.85" width="28" height="1.54"/><rect y="16.92" width="28" height="1.54"/></g><rect width="11.2" height="10.77" fill="#3C3B6E"/><g fill="#fff"><circle cx="1.4" cy="1.3" r=".33"/><circle cx="3.7" cy="1.3" r=".33"/><circle cx="6" cy="1.3" r=".33"/><circle cx="8.3" cy="1.3" r=".33"/><circle cx="10" cy="1.3" r=".33"/><circle cx="2.5" cy="3.4" r=".33"/><circle cx="4.8" cy="3.4" r=".33"/><circle cx="7.1" cy="3.4" r=".33"/><circle cx="9.3" cy="3.4" r=".33"/><circle cx="1.4" cy="5.4" r=".33"/><circle cx="3.7" cy="5.4" r=".33"/><circle cx="6" cy="5.4" r=".33"/><circle cx="8.3" cy="5.4" r=".33"/><circle cx="10" cy="5.4" r=".33"/><circle cx="2.5" cy="7.4" r=".33"/><circle cx="4.8" cy="7.4" r=".33"/><circle cx="7.1" cy="7.4" r=".33"/><circle cx="9.3" cy="7.4" r=".33"/><circle cx="1.4" cy="9.4" r=".33"/><circle cx="3.7" cy="9.4" r=".33"/><circle cx="6" cy="9.4" r=".33"/><circle cx="8.3" cy="9.4" r=".33"/><circle cx="10" cy="9.4" r=".33"/></g>',
    sa: '<rect width="28" height="20" fill="#006C35"/><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M7 7.2c1.2-.9 2.2.6 3.4-.2s2.2.6 3.4-.2 2.2.6 3.4-.2 2.2.6 3.4-.2" stroke-width=".9"/><path d="M8 9.6c1-.7 2 .5 3-.2s2 .5 3-.2 2 .5 3-.2 2 .5 3-.2" stroke-width=".8"/></g><path d="M7.5 13.1h12.2l1.3.6-1.3.6H7.5z" fill="#fff"/><path d="M8.6 12.3v2.6" stroke="#fff" stroke-width=".7"/>',
    in: '<rect width="28" height="20" fill="#fff"/><rect width="28" height="6.67" fill="#FF9933"/><rect y="13.33" width="28" height="6.67" fill="#138808"/><circle cx="14" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".55"/><circle cx="14" cy="10" r=".55" fill="#000080"/><g stroke="#000080" stroke-width=".22"><path d="M14 7.4v5.2M11.4 10h5.2M12.16 8.16l3.68 3.68M15.84 8.16l-3.68 3.68"/></g>',
    eu: '<rect width="28" height="20" fill="#003399"/><g fill="#FFCC00"><circle cx="14" cy="4.4" r=".75"/><circle cx="16.8" cy="5.15" r=".75"/><circle cx="18.85" cy="7.2" r=".75"/><circle cx="19.6" cy="10" r=".75"/><circle cx="18.85" cy="12.8" r=".75"/><circle cx="16.8" cy="14.85" r=".75"/><circle cx="14" cy="15.6" r=".75"/><circle cx="11.2" cy="14.85" r=".75"/><circle cx="9.15" cy="12.8" r=".75"/><circle cx="8.4" cy="10" r=".75"/><circle cx="9.15" cy="7.2" r=".75"/><circle cx="11.2" cy="5.15" r=".75"/></g>',
    jp: '<rect width="28" height="20" fill="#fff"/><circle cx="14" cy="10" r="6" fill="#BC002D"/>',
    pt: '<rect width="28" height="20" fill="#FF0000"/><rect width="11.2" height="20" fill="#006600"/><circle cx="11.2" cy="10" r="3.6" fill="#FFFF00"/><circle cx="11.2" cy="10" r="2.6" fill="#FF0000"/><rect x="10.1" y="8.6" width="2.2" height="2.8" rx=".4" fill="#fff"/>',
    gb: '<rect width="28" height="20" fill="#012169"/><path d="M0 0l28 20M28 0 0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l28 20M28 0 0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M14 0v20M0 10h28" stroke="#fff" stroke-width="6"/><path d="M14 0v20M0 10h28" stroke="#C8102E" stroke-width="3.4"/>',
    es: '<rect width="28" height="20" fill="#AA151B"/><rect y="5" width="28" height="10" fill="#F1BF00"/>',
    fr: '<rect width="28" height="20" fill="#fff"/><rect width="9.33" height="20" fill="#0055A4"/><rect x="18.67" width="9.33" height="20" fill="#EF4135"/>',
    it: '<rect width="28" height="20" fill="#fff"/><rect width="9.33" height="20" fill="#009246"/><rect x="18.67" width="9.33" height="20" fill="#CE2B37"/>',
    de: '<rect width="28" height="20" fill="#FFCE00"/><rect width="28" height="6.67" fill="#000"/><rect y="6.67" width="28" height="6.67" fill="#DD0000"/>',
    ch: '<rect width="28" height="20" fill="#DA291C"/><path d="M12.6 4.4h2.8v4.2h4.2v2.8h-4.2v4.2h-2.8v-4.2H8.4V8.6h4.2z" fill="#fff"/>',
    ie: '<rect width="28" height="20" fill="#fff"/><rect width="9.33" height="20" fill="#169B62"/><rect x="18.67" width="9.33" height="20" fill="#FF883E"/>',
    ae: '<rect width="28" height="20" fill="#fff"/><rect width="28" height="6.67" fill="#00732F"/><rect y="13.33" width="28" height="6.67" fill="#000"/><rect width="7" height="20" fill="#FF0000"/>'
  };

  // ---------- destinos: polos do anel + países clicáveis no globo ----------
  // tit: como o título fica em cada idioma ("Invista no Brasil" / "Invest in Brazil" ...)
  // tags: qual conjunto de números aparece embaixo do globo · c: centro [lat, lng] e raio aproximado (graus) para o clique no globo
  const D = (id, band, tit, regiao, tags, c) => ({ id, band, tit, regiao, tags, c });
  const DESTINOS = [
    D('Brasil', 'br', L('no Brasil', 'in Brazil', 'en Brasil', 'في البرازيل'), 'brasil', 'brasil', [-10, -53, 22]),
    D('EUA', 'us', L('nos EUA', 'in the USA', 'en EE. UU.', 'في الولايات المتحدة'), 'eua', 'eua', [39, -98, 22]),
    D('Arábia Saudita', 'sa', L('na Arábia Saudita', 'in Saudi Arabia', 'en Arabia Saudita', 'في السعودية'), 'arabia', 'arabia', [24, 45, 10]),
    D('Índia', 'in', L('na Índia', 'in India', 'en India', 'في الهند'), 'india', 'india', [22, 79, 12]),
    D('Europa', 'eu', L('na Europa', 'in Europe', 'en Europa', 'في أوروبا'), 'europa', 'europa', null),
    D('Japão', 'jp', L('no Japão', 'in Japan', 'en Japón', 'في اليابان'), 'japao', 'japao', [36.5, 138.5, 6]),
    D('Portugal', 'pt', L('em Portugal', 'in Portugal', 'en Portugal', 'في البرتغال'), 'europa', 'europa', [39.6, -8, 3]),
    D('Reino Unido', 'gb', L('no Reino Unido', 'in the United Kingdom', 'en el Reino Unido', 'في المملكة المتحدة'), 'europa', 'europa', [54, -2.5, 5]),
    D('Espanha', 'es', L('na Espanha', 'in Spain', 'en España', 'في إسبانيا'), 'europa', 'europa', [40.2, -3.6, 5]),
    D('França', 'fr', L('na França', 'in France', 'en Francia', 'في فرنسا'), 'europa', 'europa', [46.6, 2.4, 5]),
    D('Itália', 'it', L('na Itália', 'in Italy', 'en Italia', 'في إيطاليا'), 'europa', 'europa', [42.8, 12.5, 5]),
    D('Alemanha', 'de', L('na Alemanha', 'in Germany', 'en Alemania', 'في ألمانيا'), 'europa', 'europa', [51.1, 10.4, 4.5]),
    D('Suíça', 'ch', L('na Suíça', 'in Switzerland', 'en Suiza', 'في سويسرا'), 'europa', 'europa', [46.8, 8.2, 1.8]),
    D('Irlanda', 'ie', L('na Irlanda', 'in Ireland', 'en Irlanda', 'في أيرلندا'), 'europa', 'europa', [53.2, -8, 2.5]),
    D('EAU', 'ae', L('nos Emirados Árabes Unidos', 'in the UAE', 'en los Emiratos Árabes Unidos', 'في الإمارات'), 'golfo', null, [24, 54.3, 2.6])
  ];
  const POLO_DESTINO = { brasil: 'Brasil', eua: 'EUA', arabia: 'Arábia Saudita', india: 'Índia', europa: 'Europa', japao: 'Japão' };
  // sub-seletor da Europa: primeiro os destinos com maior concentração de brasileiros
  const EUROPA = ['Portugal', 'Reino Unido', 'Espanha', 'Itália', 'França', 'Alemanha', 'Irlanda', 'Suíça'];
  const destino = id => DESTINOS.find(d => d.id === id) || null;

  // país sob o cursor no globo: o centro mais próximo, proporcional ao tamanho do país
  function paisEm(lat, lng) {
    let melhor = null, nota = 1;
    DESTINOS.forEach(d => {
      if (!d.c) return;
      const [la, lo, r] = d.c;
      const dLat = lat - la, dLng = ((lng - lo + 540) % 360 - 180) * Math.cos(lat * Math.PI / 180);
      const k = Math.hypot(dLat, dLng) / r;
      if (k < nota) { nota = k; melhor = d.id; }
    });
    return melhor;
  }

  // ---------- números por polo (documento "Tags do Globo por País") ----------
  // v: valor · t: texto · f: fonte (oficial) · premissa: sem dado oficial consolidado · extra: bloco de moeda forte
  const T = (v, t, f, o) => Object.assign({ v, t, f: f || '' }, o || {});
  const PREMISSA = { premissa: true }, EXTRA = { extra: true };
  const TAGS = {
    brasil: [
      T({ pre: '~', n: 4.9, u: 'mi' }, L('de brasileiros vivendo fora do Brasil', 'Brazilians living outside Brazil', 'de brasileños viviendo fuera de Brasil', 'برازيلي يعيشون خارج البرازيل'), 'MRE · UN DESA: ~2,19 mi'),
      T({ pre: '~', n: 5, u: 'bi', m: 'USD' }, L('por ano enviados ao Brasil (recorte estimado)', 'sent to Brazil per year (estimated share)', 'enviados a Brasil por año (recorte estimado)', 'تُرسل إلى البرازيل سنويًا (تقدير)'), 'Banco Mundial / FMI', PREMISSA),
      T({ n: 654.5, u: 'bi', m: 'USD' }, L('em ativos de brasileiros no exterior', 'in assets held abroad by Brazilians', 'en activos de brasileños en el exterior', 'أصول برازيليين في الخارج'), 'CBE / BCB'),
      T({ pre: '~', n: 0.79, pct: true }, L('relação anual: envio ÷ ativos no exterior', 'annual ratio: remittances ÷ assets abroad', 'relación anual: envíos ÷ activos en el exterior', 'النسبة السنوية: التحويلات ÷ الأصول في الخارج'), '', PREMISSA)
    ],
    india: [
      T({ pre: '~', n: 18.5, u: 'mi' }, L('de indianos vivendo fora da Índia', 'Indians living outside India', 'de indios viviendo fuera de India', 'هندي يعيشون خارج الهند'), 'UN DESA · diáspora ~35,4 mi (MEA)'),
      T({ n: 150.7, u: 'bi', m: 'USD' }, L('por ano enviados à Índia', 'sent to India per year', 'enviados a India por año', 'تُرسل إلى الهند سنويًا'), 'Banco Mundial · RBI: US$ 151,8 bi'),
      T({ pre: '~', n: 1.2, u: 'tri', m: 'USD' }, L('em ativos de indianos no exterior', 'in assets held abroad by Indians', 'en activos de indios en el exterior', 'أصول هنود في الخارج'), '', PREMISSA),
      T({ pre: '~', n: 12.6, pct: true }, L('relação anual: envio ÷ ativos no exterior', 'annual ratio: remittances ÷ assets abroad', 'relación anual: envíos ÷ activos en el exterior', 'النسبة السنوية: التحويلات ÷ الأصول في الخارج'), '', PREMISSA)
    ],
    eua: [
      T({ pre: '~', n: 2.9, u: 'mi' }, L('de norte-americanos vivendo fora dos EUA', 'Americans living outside the U.S.', 'de estadounidenses viviendo fuera de EE. UU.', 'أمريكي يعيشون خارج الولايات المتحدة'), 'UN DESA'),
      T({ pre: '~', n: 52.4, u: 'mi' }, L('de estrangeiros vivendo nos EUA', 'foreigners living in the U.S.', 'de extranjeros viviendo en EE. UU.', 'أجنبي يعيشون في الولايات المتحدة'), 'UN DESA', EXTRA),
      T({ pre: '>', n: 100, u: 'bi', m: 'USD' }, L('por ano enviados para fora dos EUA', 'sent out of the U.S. per year', 'enviados fuera de EE. UU. por año', 'تُرسل من الولايات المتحدة إلى الخارج سنويًا'), 'IOM / Banco Mundial', EXTRA)
    ],
    japao: [
      T({ pre: '~', n: 1.3, u: 'mi' }, L('de japoneses vivendo fora do Japão', 'Japanese living outside Japan', 'de japoneses viviendo fuera de Japón', 'ياباني يعيشون خارج اليابان'), 'MOFA / UN DESA'),
      T({ pre: '~', n: 4, u: 'bi', m: 'USD' }, L('por ano enviados ao Japão', 'sent to Japan per year', 'enviados a Japón por año', 'تُرسل إلى اليابان سنويًا'), 'Banco Mundial / KNOMAD'),
      T({ pre: '~', n: 4.28, u: 'mi' }, L('de estrangeiros no Japão (~3,4% da população)', 'foreigners in Japan (~3.4% of the population)', 'de extranjeros en Japón (~3,4 % de la población)', 'أجنبي في اليابان (~3.4% من السكان)'), 'MOFA / UN DESA', EXTRA),
      T({ pre: '>', n: 6, u: 'bi', m: 'USD' }, L('por ano enviados para fora do Japão', 'sent out of Japan per year', 'enviados fuera de Japón por año', 'تُرسل من اليابان إلى الخارج سنويًا'), 'Banco Mundial / OECD', EXTRA)
    ],
    arabia: [
      T({ pre: '~', n: 236.7, u: 'mil' }, L('sauditas vivendo fora da Arábia Saudita', 'Saudis living outside Saudi Arabia', 'saudíes viviendo fuera de Arabia Saudita', 'سعودي يعيشون خارج المملكة'), 'UN DESA'),
      T({ n: [13.4, 16.4], u: 'mi' }, L('de estrangeiros vivendo na Arábia Saudita', 'foreigners living in Saudi Arabia', 'de extranjeros viviendo en Arabia Saudita', 'أجنبي يعيشون في السعودية'), 'UN DESA / dados locais', EXTRA),
      T({ n: 44.4, u: '%' }, L('da população total são estrangeiros (15,7 mi)', 'of the total population are foreigners (15.7 million)', 'de la población total son extranjeros (15,7 millones)', 'من إجمالي السكان أجانب (15.7 مليون)'), 'GASTAT (2024)', EXTRA),
      T({ n: 165.5, u: 'bi', m: 'SAR' }, L('por ano enviados para fora (mais de US$ 46 bi)', 'sent abroad per year (over US$ 46 bn)', 'enviados al exterior por año (más de US$ 46.000 M)', 'تُرسل إلى الخارج سنويًا (أكثر من 46 مليار دولار)'), 'SAMA · IOM / Banco Mundial', EXTRA)
    ],
    europa: [
      T({ pre: '~', n: 65.54, u: 'mi' }, L('de pessoas da Europa e América do Norte vivendo fora da região', 'people from Europe and North America living outside the region', 'de personas de Europa y América del Norte viviendo fuera de la región', 'شخص من أوروبا وأمريكا الشمالية يعيشون خارج المنطقة'), 'UN DESA'),
      T({ pre: '~', n: 29, u: 'mi' }, L('de estrangeiros de fora da UE vivendo na UE', 'non-EU foreigners living in the EU', 'de extranjeros no comunitarios viviendo en la UE', 'أجنبي من خارج الاتحاد الأوروبي يعيشون فيه'), 'Eurostat', EXTRA),
      T({ n: [123, 161], u: 'bi', m: 'USD' }, L('por ano enviados para fora da UE', 'sent out of the EU per year', 'enviados fuera de la UE por año', 'تُرسل من الاتحاد الأوروبي إلى الخارج سنويًا'), 'Banco Mundial / KNOMAD', EXTRA)
    ]
  };

  // ---------- formatação dos números em cada idioma ----------
  const LOC = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'en-US' };
  function fmt(v, lang) {
    const nf = x => x.toLocaleString(LOC[lang] || 'pt-BR', { maximumFractionDigits: 2 });
    let n = v.n, u = v.u;
    // espanhol: bilhões de dinheiro em "M" (millones), como a imprensa espanhola
    if (lang === 'es' && v.m && u === 'bi') { n = Array.isArray(n) ? n.map(x => x * 1000) : n * 1000; u = 'M'; }
    const num = Array.isArray(n) ? n.map(nf).join('–') : nf(n);
    const plural = Array.isArray(n) ? true : n >= 2;
    const pre = { '~': lang === 'ar' ? 'نحو ' : '', '>': { pt: 'mais de ', en: 'over ', es: 'más de ', ar: 'أكثر من ' }[lang] }[v.pre] || '';
    if (v.pct) return pre + num + { pt: '% a.a.', en: '%/yr', es: ' % anual', ar: '% سنويًا' }[lang];
    const UN = {
      pt: { mil: 'mil', mi: plural ? 'milhões' : 'milhão', bi: v.m ? 'bi' : 'bilhões', tri: v.m ? 'tri' : 'trilhões' },
      en: { mil: 'thousand', mi: 'million', bi: v.m ? 'bn' : 'billion', tri: v.m ? 'tn' : 'trillion' },
      es: { mil: 'mil', mi: n !== 1 ? 'millones' : 'millón', M: 'M', tri: n !== 1 ? 'billones' : 'billón' },
      ar: { mil: 'ألف', mi: 'مليون', bi: 'مليار', tri: 'تريليون' }
    }[lang] || {};
    if (u === '%') return pre + num + (lang === 'ar' ? '٪' : '%');
    const un = UN[u] || ''; 
    if (lang === 'ar') return (pre + num + ' ' + un + (v.m ? ' ' + { USD: 'دولار', SAR: 'ريال' }[v.m] : '')).trim();
    const moeda = v.m ? { USD: 'US$ ', SAR: 'SAR ' }[v.m] : '';
    return (pre + moeda + num + (un ? ' ' + un : '')).trim();
  }

  // ---------- textos da interface ----------
  const UI = {
    pt: { invista: 'Invista', panorama: 'Panorama do Polo', fonte: 'Fonte', premissa: 'Dado de mercado', extra: 'Polo de moeda forte', semDados: 'Indicadores deste destino em preparação pela curadoria.',
      tese: 'O que faltava para investir à distância era uma plataforma com segurança jurídica blindada.',
      dicaWeb: 'Anel: selecione o polo · Globo: clique num país para ver o panorama', dicaToque: 'Toque no anel para escolher o polo ou num país do globo',
      tipAnel: 'Selecionar polo', tipPais: 'Clique para ver o panorama', europaSub: 'Destinos na Europa', voltar: 'Voltar ao Brasil' },
    en: { invista: 'Invest', panorama: 'Hub Overview', fonte: 'Source', premissa: 'Market data', extra: 'Hard-currency hub', semDados: 'Indicators for this destination are being prepared by our curators.',
      tese: 'What was missing to invest from a distance was a platform with ironclad legal security.',
      dicaWeb: 'Ring: select the hub · Globe: click a country to see its overview', dicaToque: 'Tap the ring to choose a hub or a country on the globe',
      tipAnel: 'Select hub', tipPais: 'Click to see the overview', europaSub: 'Destinations in Europe', voltar: 'Back to Brazil' },
    es: { invista: 'Invierta', panorama: 'Panorama del Polo', fonte: 'Fuente', premissa: 'Dato de mercado', extra: 'Polo de moneda fuerte', semDados: 'Los indicadores de este destino están en preparación por la curaduría.',
      tese: 'Lo que faltaba para invertir a distancia era una plataforma con seguridad jurídica blindada.',
      dicaWeb: 'Anillo: seleccione el polo · Globo: haga clic en un país para ver el panorama', dicaToque: 'Toque el anillo para elegir el polo o un país del globo',
      tipAnel: 'Seleccionar polo', tipPais: 'Haga clic para ver el panorama', europaSub: 'Destinos en Europa', voltar: 'Volver a Brasil' },
    ar: { invista: 'استثمر', panorama: 'نظرة عامة على المحور', fonte: 'المصدر', premissa: 'بيانات السوق', extra: 'محور عملة قوية', semDados: 'مؤشرات هذه الوجهة قيد الإعداد من فريق التقييم.',
      tese: 'ما كان ينقص الاستثمار عن بُعد هو منصة بأمان قانوني محكم.',
      dicaWeb: 'الحلقة: اختر المحور · الكرة: انقر على دولة لعرض نظرتها العامة', dicaToque: 'المس الحلقة لاختيار المحور أو دولة على الكرة',
      tipAnel: 'اختيار المحور', tipPais: 'انقر لعرض النظرة العامة', europaSub: 'وجهات في أوروبا', voltar: 'العودة إلى البرازيل' }
  };

  // nomes das fontes no idioma da tela (siglas oficiais ficam como estão: MRE, UN DESA, BCB, RBI, MOFA, SAMA, IOM, OECD, Eurostat)
  const FONTES = [
    ['Banco Mundial', { en: 'World Bank', es: 'Banco Mundial', ar: 'البنك الدولي' }],
    ['FMI', { en: 'IMF', es: 'FMI', ar: 'صندوق النقد الدولي' }],
    ['dados locais', { en: 'local data', es: 'datos locales', ar: 'بيانات محلية' }],
    ['diáspora', { en: 'diaspora', es: 'diáspora', ar: 'المغتربون' }],
    ['CBE / BCB', { en: 'CBE / Central Bank of Brazil', es: 'CBE / Banco Central de Brasil', ar: 'CBE / البنك المركزي البرازيلي' }]
  ];
  function fonte(f, lang) {
    if (!f || lang === 'pt') return f;
    let s = f;
    FONTES.forEach(([pt, tr]) => { s = s.split(pt).join(tr[lang] || pt); });
    // números citados dentro da fonte seguem o formato do idioma (2,19 mi → 2.19 M)
    if (lang !== 'es') s = s.replace(/(\d),(\d)/g, '$1.$2');
    s = s.replace(/ mi\b/g, lang === 'ar' ? ' مليون' : ' M').replace(/ bi\b/g, lang === 'en' ? ' bn' : lang === 'ar' ? ' مليار' : ' mil M');
    return s;
  }

  window.POLOS_WG = { DESTINOS, POLO_DESTINO, EUROPA, TAGS, UI, BANDEIRAS: F, destino, paisEm, fmt, fonte };
})();

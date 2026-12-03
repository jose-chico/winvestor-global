// =====================================================
// WINVESTOR.GLOBAL — DUE DILIGENCE DOCUMENTAL POR PAÍS (Jornada de negociação · Passo 2)
// Checklist por jurisdição (documento da diretoria "Documentação e Verificação por País"). Mesma clareza visual
// (Nada consta / Verificado), mas com os itens registrais, fiscais e notariais de cada país.
// Países sem lista própria usam os 5 blocos universais de validação.
// =====================================================
(function (raiz, fabrica) { if (typeof module === 'object' && module.exports) module.exports = fabrica(); else raiz.DUE_DILIGENCE = fabrica(); })(typeof self !== 'undefined' ? self : this, function () {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  const P = {
    'Brasil': [
      L('Ações trabalhistas (TRTs/TST)', 'Labor lawsuits (TRTs/TST)', 'Juicios laborales (TRTs/TST)', 'دعاوى عمالية (TRTs/TST)'),
      L('Certidão de débitos trabalhistas (CNDT)', 'Labor debt certificate (CNDT)', 'Certificado de deudas laborales (CNDT)', 'شهادة الديون العمالية (CNDT)'),
      L('Débitos federais (PGFN / Receita Federal)', 'Federal debts (PGFN / Federal Revenue)', 'Deudas federales (PGFN / Receita Federal)', 'الديون الفيدرالية (PGFN / Receita Federal)'),
      L('Débitos estaduais e municipais (Fazenda Estadual, IPTU)', 'State and municipal debts (State Treasury, IPTU)', 'Deudas estatales y municipales (Hacienda estatal, IPTU)', 'الديون الولائية والبلدية (IPTU)'),
      L('Protestos em cartório', 'Protests at notary offices', 'Protestos en notaría', 'الاحتجاجات لدى كتّاب العدل'),
      L('Matrícula atualizada e ônus reais', 'Updated title registration and liens', 'Matrícula actualizada y gravámenes', 'سند الملكية المحدّث والأعباء العينية'),
      L('Indisponibilidade de bens (CNIB)', 'Asset freeze (CNIB)', 'Indisponibilidad de bienes (CNIB)', 'عدم جواز التصرف في الأموال (CNIB)'),
      L('Regularidade documental e poderes do vendedor', 'Document regularity and seller’s authority', 'Regularidad documental y poderes del vendedor', 'سلامة المستندات وصلاحيات البائع')
    ],
    'EUA': [
      L('Title Search, Title Commitment e Title Insurance (cadeia de propriedade e seguro de título)', 'Title Search, Title Commitment and Title Insurance (chain of ownership and title insurance)', 'Title Search, Title Commitment y Title Insurance (cadena de propiedad y seguro de título)', 'Title Search وTitle Commitment وTitle Insurance (سلسلة الملكية وتأمين السند)'),
      L('Registros públicos do condado (County Clerk / Tax Collector)', 'County public records (County Clerk / Tax Collector)', 'Registros públicos del condado (County Clerk / Tax Collector)', 'السجلات العامة للمقاطعة (County Clerk / Tax Collector)'),
      L('Impostos prediais, liens e code violations', 'Property taxes, liens and code violations', 'Impuestos prediales, liens y code violations', 'ضرائب العقار والرهون ومخالفات البناء (liens / code violations)'),
      L('Condo / HOA Estoppel Letter (situação financeira e regras de uso/locação)', 'Condo / HOA Estoppel Letter (financial status and use/rental rules)', 'Condo / HOA Estoppel Letter (situación financiera y reglas de uso/alquiler)', 'Condo / HOA Estoppel Letter (الوضع المالي وقواعد الاستخدام/التأجير)'),
      L('Validação fiscal (FIRPTA e estrutura LLC/Trust)', 'Tax validation (FIRPTA and LLC/Trust structure)', 'Validación fiscal (FIRPTA y estructura LLC/Trust)', 'التحقق الضريبي (FIRPTA وهيكل LLC/Trust)'),
      L('Liquidação via Escrow / Title Company', 'Closing through Escrow / Title Company', 'Liquidación vía Escrow / Title Company', 'التسوية عبر Escrow / Title Company')
    ],
    'EAU': [
      L('Title Deed / registro oficial (Dubai Land Department ou equivalente em Abu Dhabi) e elegibilidade Freehold', 'Title Deed / official registry (Dubai Land Department or Abu Dhabi equivalent) and Freehold eligibility', 'Title Deed / registro oficial (Dubai Land Department o equivalente en Abu Dabi) y elegibilidad Freehold', 'Title Deed / السجل الرسمي (دائرة الأراضي في دبي أو ما يعادلها في أبوظبي) وأهلية التملك الحر (Freehold)'),
      L('No Objection Certificate (NOC) da incorporadora/administradora (sem débitos de service charges)', 'No Objection Certificate (NOC) from the developer/manager (no service-charge debts)', 'No Objection Certificate (NOC) de la desarrolladora/administradora (sin deudas de service charges)', 'شهادة عدم ممانعة (NOC) من المطوّر/المدير (دون متأخرات رسوم الخدمة)'),
      L('Escrow Account e Oqood (quando aplicável)', 'Escrow Account and Oqood (when applicable)', 'Escrow Account y Oqood (cuando corresponda)', 'حساب الضمان (Escrow) وOqood (عند الاقتضاء)'),
      L('Validação de identidade e licença societária', 'Identity and company license validation', 'Validación de identidad y licencia societaria', 'التحقق من الهوية ورخصة الشركة'),
      L('Procuração legalizada', 'Legalized power of attorney', 'Poder notarial legalizado', 'وكالة موثّقة ومصدّقة')
    ],
    'Portugal': [
      L('Caderneta Predial (urbana ou rústica) na Autoridade Tributária', 'Caderneta Predial (urban or rustic) at the Tax Authority', 'Caderneta Predial (urbana o rústica) en la Autoridad Tributaria', 'Caderneta Predial (حضرية أو ريفية) لدى السلطة الضريبية'),
      L('Certidão do Registo Predial (teor, descrições, inscrições e ónus/hipotecas)', 'Certidão do Registo Predial (content, descriptions, entries and liens/mortgages)', 'Certidão del Registo Predial (contenido, descripciones, inscripciones y cargas/hipotecas)', 'شهادة السجل العقاري (المضمون والأوصاف والقيود والأعباء/الرهون)'),
      L('Licença de Utilização / habitabilidade e conformidade municipal', 'Occupancy license / habitability and municipal compliance', 'Licencia de utilización / habitabilidad y conformidad municipal', 'رخصة الاستخدام / صلاحية السكن والامتثال البلدي'),
      L('Declaração de encargos de condomínio e situação fiscal/contributiva', 'Condominium charges statement and tax/contribution status', 'Declaración de gastos de comunidad y situación fiscal/contributiva', 'إفادة رسوم الملكية المشتركة والوضع الضريبي'),
      L('Escritura pública ou CPCV e impostos de transmissão (IMT e Imposto do Selo)', 'Public deed or CPCV and transfer taxes (IMT and Stamp Duty)', 'Escritura pública o CPCV e impuestos de transmisión (IMT e Impuesto de Timbre)', 'العقد الرسمي أو CPCV وضرائب النقل (IMT وضريبة الدمغة)')
    ],
    'Reino Unido': [
      L('HM Land Registry — Official Copy of Register & Title Plan (Freehold ou Leasehold e prazo remanescente)', 'HM Land Registry — Official Copy of Register & Title Plan (Freehold or Leasehold and remaining term)', 'HM Land Registry — Official Copy of Register & Title Plan (Freehold o Leasehold y plazo restante)', 'HM Land Registry — Official Copy of Register & Title Plan (Freehold أو Leasehold والمدة المتبقية)'),
      L('Local Authority Searches (zoneamento, licenças e restrições)', 'Local Authority Searches (zoning, permits and restrictions)', 'Local Authority Searches (zonificación, licencias y restricciones)', 'Local Authority Searches (التقسيم والتراخيص والقيود)'),
      L('Water & Drainage e riscos ambientais', 'Water & Drainage and environmental risks', 'Water & Drainage y riesgos ambientales', 'Water & Drainage والمخاطر البيئية'),
      L('Leasehold Management Pack (service charge, fundo de reserva e avisos de obras)', 'Leasehold Management Pack (service charge, reserve fund and works notices)', 'Leasehold Management Pack (service charge, fondo de reserva y avisos de obras)', 'Leasehold Management Pack (رسوم الخدمة وصندوق الاحتياطي وإشعارات الأعمال)'),
      L('Parecer do solicitor e KYC / AML / Source of Funds', 'Solicitor’s opinion and KYC / AML / Source of Funds', 'Dictamen del solicitor y KYC / AML / Source of Funds', 'رأي المحامي (solicitor) وKYC / AML / مصدر الأموال')
    ],
    'Suíça': [
      L('Grundbuchauszug (extrato oficial do registro predial, servidões e hipotecas/ônus)', 'Grundbuchauszug (official land-register extract, easements and mortgages/liens)', 'Grundbuchauszug (extracto oficial del registro de la propiedad, servidumbres e hipotecas/cargas)', 'Grundbuchauszug (مستخرج السجل العقاري الرسمي والارتفاقات والرهون/الأعباء)'),
      L('Lex Koller e regras cantonais para aquisição por estrangeiros', 'Lex Koller and cantonal rules for acquisition by foreigners', 'Lex Koller y reglas cantonales para la adquisición por extranjeros', 'Lex Koller والقواعد الكانتونية لتملك الأجانب'),
      L('Avaliação, impostos fiscais cantonais e seguros obrigatórios', 'Valuation, cantonal taxes and mandatory insurance', 'Valoración, impuestos cantonales y seguros obligatorios', 'التقييم والضرائب الكانتونية والتأمينات الإلزامية'),
      L('Atas, contas e fundo do condomínio (STWE)', 'Condominium minutes, accounts and fund (STWE)', 'Actas, cuentas y fondo de la comunidad (STWE)', 'محاضر وحسابات وصندوق الملكية المشتركة (STWE)'),
      L('Escritura pública (Öffentliche Beurkundung) perante Notar', 'Public deed (Öffentliche Beurkundung) before a Notar', 'Escritura pública (Öffentliche Beurkundung) ante Notar', 'العقد الرسمي (Öffentliche Beurkundung) أمام الموثّق (Notar)')
    ],
    'Espanha': [
      L('Nota Simple / Certificación del Registro de la Propiedad (titularidade, cargas e hipotecas)', 'Nota Simple / Certificación del Registro de la Propiedad (ownership, charges and mortgages)', 'Nota Simple / Certificación del Registro de la Propiedad (titularidad, cargas e hipotecas)', 'Nota Simple / Certificación del Registro de la Propiedad (الملكية والأعباء والرهون)'),
      L('Referencia y Certificación Catastral (alinhamento cadastral)', 'Referencia y Certificación Catastral (cadastral alignment)', 'Referencia y Certificación Catastral (alineación catastral)', 'Referencia y Certificación Catastral (المطابقة المساحية)'),
      L('Cédula de habitabilidade / licença de primeira ocupação', 'Habitability certificate / first-occupation license', 'Cédula de habitabilidad / licencia de primera ocupación', 'شهادة الصلاحية للسكن / رخصة الإشغال الأول'),
      L('Quitação da Comunidad de Propietarios e recibos do IBI', 'Community of owners clearance and IBI receipts', 'Certificado de deuda de la Comunidad de Propietarios y recibos del IBI', 'براءة ذمة اتحاد الملاك وإيصالات IBI'),
      L('Escritura pública ante Notario e pagamento de ITP ou IVA', 'Public deed before a Notario and payment of ITP or VAT', 'Escritura pública ante Notario y pago de ITP o IVA', 'العقد الرسمي أمام الموثّق (Notario) ودفع ITP أو ضريبة القيمة المضافة')
    ],
    'Alemanha': [
      L('Grundbuchauszug (propriedade, ônus e dívidas fundiárias / Grundschuld)', 'Grundbuchauszug (ownership, liens and land charges / Grundschuld)', 'Grundbuchauszug (propiedad, cargas y deudas territoriales / Grundschuld)', 'Grundbuchauszug (الملكية والأعباء والديون العقارية / Grundschuld)'),
      L('Baulastenverzeichnis e licenças/conformidade de construção', 'Baulastenverzeichnis and building permits/compliance', 'Baulastenverzeichnis y licencias/conformidad de construcción', 'Baulastenverzeichnis وتراخيص البناء والامتثال'),
      L('Teilungserklärung, atas WEG e reserva de manutenção (condomínios)', 'Teilungserklärung, WEG minutes and maintenance reserve (condominiums)', 'Teilungserklärung, actas WEG y reserva de mantenimiento (comunidades)', 'Teilungserklärung ومحاضر WEG واحتياطي الصيانة (الملكية المشتركة)'),
      L('Contrato notarial (Notarieller Kaufvertrag) com Auflassungsvormerkung', 'Notarial contract (Notarieller Kaufvertrag) with Auflassungsvormerkung', 'Contrato notarial (Notarieller Kaufvertrag) con Auflassungsvormerkung', 'العقد الموثّق (Notarieller Kaufvertrag) مع Auflassungsvormerkung'),
      L('Direito de preferência municipal (Vorkaufsrecht) e Grunderwerbsteuer', 'Municipal pre-emption right (Vorkaufsrecht) and Grunderwerbsteuer', 'Derecho de tanteo municipal (Vorkaufsrecht) y Grunderwerbsteuer', 'حق الشفعة البلدي (Vorkaufsrecht) وضريبة Grunderwerbsteuer')
    ],
    'Itália': [
      L('Visura Catastale e conformidade cadastral/urbanística (plantas, licenças edilícias e agibilità)', 'Visura Catastale and cadastral/urban compliance (plans, building permits and agibilità)', 'Visura Catastale y conformidad catastral/urbanística (planos, licencias de obra y agibilità)', 'Visura Catastale والامتثال المساحي/العمراني (المخططات وتراخيص البناء وagibilità)'),
      L('Ispezione Ipotecaria e Catastale (hipotecas, penhoras e gravames)', 'Ispezione Ipotecaria e Catastale (mortgages, attachments and encumbrances)', 'Ispezione Ipotecaria e Catastale (hipotecas, embargos y gravámenes)', 'Ispezione Ipotecaria e Catastale (الرهون والحجوزات والأعباء)'),
      L('Regulamento do condomínio, quitação de despesas e deliberações extraordinárias', 'Condominium rules, expense clearance and extraordinary resolutions', 'Reglamento del condominio, liquidación de gastos y deliberaciones extraordinarias', 'لائحة الملكية المشتركة وبراءة المصاريف والقرارات الاستثنائية'),
      L('Atto Pubblico di Compravendita (Rogito) perante Notaio', 'Atto Pubblico di Compravendita (Rogito) before a Notaio', 'Atto Pubblico di Compravendita (Rogito) ante Notaio', 'العقد الرسمي للبيع (Rogito) أمام الموثّق (Notaio)')
    ],
    'Índia': [
      L('Cadeia de títulos (Chain of Title), 7/12 Extract ou Property Card conforme a jurisdição', 'Chain of Title, 7/12 Extract or Property Card depending on jurisdiction', 'Cadena de títulos (Chain of Title), 7/12 Extract o Property Card según la jurisdicción', 'سلسلة الملكية (Chain of Title) و7/12 Extract أو Property Card بحسب الولاية'),
      L('Encumbrance Certificate (EC)', 'Encumbrance Certificate (EC)', 'Encumbrance Certificate (EC)', 'شهادة الأعباء (EC)'),
      L('Occupation Certificate (OC), Completion Certificate (CC) e plantas aprovadas', 'Occupation Certificate (OC), Completion Certificate (CC) and approved plans', 'Occupation Certificate (OC), Completion Certificate (CC) y planos aprobados', 'شهادة الإشغال (OC) وشهادة الإنجاز (CC) والمخططات المعتمدة'),
      L('Share Certificate e Society NOC (quando aplicável)', 'Share Certificate and Society NOC (when applicable)', 'Share Certificate y Society NOC (cuando corresponda)', 'Share Certificate وSociety NOC (عند الاقتضاء)'),
      L('Conformidade FEMA (regras cambiais / estrangeiros / NRI)', 'FEMA compliance (exchange rules / foreigners / NRI)', 'Cumplimiento FEMA (reglas cambiarias / extranjeros / NRI)', 'الامتثال لقانون FEMA (قواعد الصرف / الأجانب / NRI)'),
      L('Stamp Duty e registro oficial', 'Stamp Duty and official registration', 'Stamp Duty y registro oficial', 'رسوم الدمغة (Stamp Duty) والتسجيل الرسمي')
    ],
    'Japão': [
      L('Tōkibō Tōhon (certidão oficial do registro de terreno e edificação, com eventuais hipotecas)', 'Tōkibō Tōhon (official land and building registry certificate, including any mortgages)', 'Tōkibō Tōhon (certificado oficial del registro de terreno y edificación, con hipotecas)', 'Tōkibō Tōhon (شهادة السجل الرسمي للأرض والمبنى، مع أي رهون)'),
      L('Kōzu / Chiseki-zu, zoneamento (yōto chīiki), setback e riscos de desastre', 'Kōzu / Chiseki-zu, zoning (yōto chīiki), setback restrictions and disaster risks', 'Kōzu / Chiseki-zu, zonificación (yōto chīiki), setback y riesgos de desastre', 'Kōzu / Chiseki-zu والتقسيم (yōto chīiki) وقيود الارتداد ومخاطر الكوارث'),
      L('Jūyō Jikō Setsumeisho (explicação legal obrigatória de itens importantes)', 'Jūyō Jikō Setsumeisho (mandatory legal explanation of important matters)', 'Jūyō Jikō Setsumeisho (explicación legal obligatoria de puntos importantes)', 'Jūyō Jikō Setsumeisho (الشرح القانوني الإلزامي للبنود المهمة)'),
      L('Taxas de administração e reparo (Kanri Kumiai)', 'Management and repair fees (Kanri Kumiai)', 'Cuotas de administración y reparación (Kanri Kumiai)', 'رسوم الإدارة والإصلاح (Kanri Kumiai)'),
      L('Registro de transferência no Legal Affairs Bureau', 'Transfer registration at the Legal Affairs Bureau', 'Registro de transferencia en el Legal Affairs Bureau', 'تسجيل النقل لدى مكتب الشؤون القانونية (Legal Affairs Bureau)')
    ]
  };
  // países sem lista própria: os 5 blocos universais de validação
  const GERAL = [
    L('Titularidade e registro', 'Ownership and registration', 'Titularidad y registro', 'الملكية والتسجيل'),
    L('Ônus, hipotecas e bloqueios', 'Liens, mortgages and blocks', 'Cargas, hipotecas y bloqueos', 'الأعباء والرهون والحجوزات'),
    L('Tributos e encargos do imóvel', 'Property taxes and charges', 'Tributos y cargas del inmueble', 'ضرائب ورسوم العقار'),
    L('Regularidade urbanística, uso e regras para estrangeiros', 'Zoning compliance, use and rules for foreigners', 'Regularidad urbanística, uso y reglas para extranjeros', 'سلامة التخطيط العمراني والاستخدام وقواعد الأجانب'),
    L('Identidade, poderes e conformidade financeira/cambial', 'Identity, authority and financial/exchange compliance', 'Identidad, poderes y cumplimiento financiero/cambiario', 'الهوية والصلاحيات والامتثال المالي/النقدي')
  ];
  const ALIAS = { 'Estados Unidos': 'EUA', 'United States': 'EUA', 'USA': 'EUA', 'Emirados Árabes Unidos': 'EAU', 'UAE': 'EAU', 'Brazil': 'Brasil', 'Spain': 'Espanha', 'Germany': 'Alemanha', 'Italy': 'Itália', 'India': 'Índia', 'Japan': 'Japão', 'Switzerland': 'Suíça', 'United Kingdom': 'Reino Unido' };
  const TX = {
    verificado: L('Verificado', 'Verified', 'Verificado', 'تم التحقق'),
    jur: L('Checklist da jurisdição', 'Jurisdiction checklist', 'Checklist de la jurisdicción', 'قائمة التحقق للولاية القضائية'),
    aviso: L('Este checklist orienta a triagem documental e deve ser sempre validado por advogado ou profissional habilitado na jurisdição local antes da assinatura definitiva.',
      'This checklist guides the document screening and must always be validated by a lawyer or licensed professional in the local jurisdiction before final signing.',
      'Este checklist orienta la revisión documental y siempre debe ser validado por un abogado o profesional habilitado en la jurisdicción local antes de la firma definitiva.',
      'تُرشد هذه القائمة الفرز المستندي ويجب دائمًا أن يراجعها محامٍ أو مختص مرخّص في الولاية القضائية المحلية قبل التوقيع النهائي.')
  };
  const pick = (o, idioma) => o[idioma] || o.pt;
  const chave = pais => (P[pais] ? pais : ALIAS[pais] || pais);
  // { pais, itens:[texto], resultado, jurisdicao, aviso, proprio }
  function para(pais, idioma) {
    const k = chave(pais), lista = P[k] || GERAL;
    return {
      pais: k, proprio: !!P[k], brasil: k === 'Brasil', itens: lista.map(i => pick(i, idioma)),
      resultado: pick(TX.verificado, idioma), jurisdicao: pick(TX.jur, idioma), aviso: pick(TX.aviso, idioma)
    };
  }
  return { para, paises: () => Object.keys(P), P, GERAL, TX };
});

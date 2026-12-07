// =====================================================
// WINVESTOR.GLOBAL — PARCEIROS INSTITUCIONAIS B2B2C (front-end e back-end usam este arquivo)
// Playbook Técnico de Captação B2B2C & Family Offices: advogados, contadores, wealth advisors e Family Offices
// se cadastram em "Seja um Parceiro Institucional"; o lead cai na aba privada "Leads B2B2C & Family Offices" do comitê,
// já classificado por REGRAS de palavras-chave (cargo, empresa e e-mail). Não usa inteligência artificial.
// =====================================================
(function (raiz) {
  const PERFIS = ['family_office', 'advogado', 'contador', 'consultor', 'outro'];
  const ORIGENS = ['site', 'linkedin_ads', 'apollo', 'camara', 'indicacao', 'guia_fiscal', 'outro'];
  // ordem importa: Family Office primeiro; depois jurídico; depois contábil/fiscal; depois consultoria/patrimônio
  const REGRAS = [
    ['family_office', /family\s*office|single\s*family|multi\s*family|\bmfo\b|\bsfo\b|escritorio\s+de\s+familia|oficina\s+familiar|gestora?\s+de\s+familia/],
    ['advogado', /advogad|advocacia|lawyer|attorney|\blaw\b|legal|solicitor|barrister|abogad|abogac|jurid|juridic|notar|\bllp\b.*law|direito/],
    ['contador', /contad|contabil|accountant|accounting|\bcpa\b|\btax\b|tribut|fiscal|auditor|audit|contador|impuesto|tesorer|bookkeep|big\s*four|deloitte|pwc|kpmg|ernst|\bey\b/],
    ['consultor', /wealth|patrimon|asset\s*manag|private\s*bank|gestor|advisor|adviser|consultor|consultant|asesor|investment|investiment|financial\s*plan|planejador|partner|diretor|director|managing/]
  ];
  const GRATIS = /@(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|aol|proton|protonmail|bol|uol|terra|ig|zoho)\./i;
  const sa = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // classifica por regras: devolve { perfil, motivo }
  function classificar(o) {
    o = o || {};
    const txt = sa([o.cargo, o.empresa].join(' | '));
    for (const [perfil, re] of REGRAS) if (re.test(txt)) return perfil;
    return 'outro';
  }
  const corporativo = email => !!email && !GRATIS.test(String(email));

  // ---------- TRILHAS DE PARCERIA (diretoria, 07/12): cadastro estruturado, exportável para planilha/CRM, sem scraping ----------
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  const MOEDAS = ['BRL', 'USD', 'EUR'];
  const O = (...p) => p.map(([v, pt, en, es, ar]) => [v, L(pt, en, es, ar)]);
  const TRILHAS = [
    { id: 'franqueador_master', nome: L('Franqueadores Master', 'Master Franchisees', 'Franquiciados Master', 'صاحبو الامتياز الرئيسي'),
      resumo: L('Operação exclusivamente por país (ex.: território nacional do Japão), com apoio local e qualificação de investidores regionais sob regulamento da plataforma.', 'Country-exclusive operation (e.g. Japan national territory), with local support and qualification of regional investors under the platform’s rules.', 'Operación exclusiva por país (p. ej., territorio nacional de Japón), con apoyo local y calificación de inversores regionales bajo el reglamento de la plataforma.', 'تشغيل حصري لكل دولة (مثل كامل أراضي اليابان) مع دعم محلي وتأهيل المستثمرين الإقليميين وفق لوائح المنصة.'),
      campos: [
        { id: 'paisPretendido', t: 'pais', req: 1, r: L('País pretendido (território exclusivo)', 'Target country (exclusive territory)', 'País pretendido (territorio exclusivo)', 'الدولة المستهدفة (إقليم حصري)') },
        { id: 'experiencia', t: 'area', req: 1, r: L('Experiência do proponente', 'Proponent’s experience', 'Experiencia del proponente', 'خبرة مقدم الطلب') },
        { id: 'taxaFranquia', t: 'num', moeda: 'moedaTaxa', r: L('Capacidade de capital / taxa de franquia master — valor ou faixa (mínimo)', 'Capital capacity / master franchise fee — value or range (minimum)', 'Capacidad de capital / tasa de franquicia master — valor o rango (mínimo)', 'القدرة المالية / رسوم الامتياز — قيمة أو نطاق (الحد الأدنى)') },
        { id: 'taxaFranquiaMax', t: 'num', r: L('Faixa — máximo (opcional)', 'Range — maximum (optional)', 'Rango — máximo (opcional)', 'النطاق — الحد الأقصى (اختياري)') },
        { id: 'royalties', t: 'texto', req: 1, r: L('Proposta de royalties / repasse (%)', 'Royalties / pass-through proposal (%)', 'Propuesta de regalías / traspaso (%)', 'مقترح الإتاوات / التحويل (%)') },
        { id: 'estruturaLocal', t: 'area', req: 1, r: L('Estrutura local e aprovação de investidores regionais', 'Local structure and regional investor approval', 'Estructura local y aprobación de inversores regionales', 'الهيكل المحلي واعتماد المستثمرين الإقليميين') },
        { id: 'conformidade', t: 'check', req: 1, r: L('Declaro conformidade legal, regulatória e idoneidade', 'I declare legal and regulatory compliance and good standing', 'Declaro cumplimiento legal, regulatorio e idoneidad', 'أُقرّ بالامتثال القانوني والتنظيمي وحسن السمعة') }
      ] },
    { id: 'instituicao_financeira', nome: L('Instituições Financeiras', 'Financial Institutions', 'Instituciones Financieras', 'المؤسسات المالية'),
      resumo: L('Banco, câmbio, custódia, securitizadora, gestora ou estruturação, com direcionamento de operações pela plataforma.', 'Bank, FX, custody, securitisation, asset manager or structuring, with deal routing via the platform.', 'Banco, cambio, custodia, titulizadora, gestora o estructuración, con direccionamiento de operaciones por la plataforma.', 'بنك أو صرف أو حفظ أو توريق أو إدارة أصول أو هيكلة، مع توجيه العمليات عبر المنصة.'),
      campos: [
        { id: 'tipo', t: 'sel', req: 1, r: L('Tipo de instituição', 'Institution type', 'Tipo de institución', 'نوع المؤسسة'), op: O(['banco', 'Banco', 'Bank', 'Banco', 'بنك'], ['cambio', 'Câmbio', 'FX / exchange', 'Cambio', 'صرف'], ['custodia', 'Custódia', 'Custody', 'Custodia', 'حفظ'], ['securitizadora', 'Securitizadora', 'Securitisation firm', 'Titulizadora', 'توريق'], ['gestora', 'Gestora', 'Asset manager', 'Gestora', 'إدارة أصول'], ['estruturacao', 'Estruturação', 'Structuring', 'Estructuración', 'هيكلة']) },
        { id: 'produtos', t: 'multi', req: 1, r: L('Produtos e serviços oferecidos', 'Products and services offered', 'Productos y servicios ofrecidos', 'المنتجات والخدمات المقدمة'), op: O(['financiamento', 'Financiamento imobiliário', 'Real estate financing', 'Financiación inmobiliaria', 'تمويل عقاري'], ['cambio_cb', 'Câmbio cross-border', 'Cross-border FX', 'Cambio cross-border', 'صرف عابر للحدود'], ['escrow', 'Conta escrow', 'Escrow account', 'Cuenta escrow', 'حساب ضمان'], ['custodia', 'Custódia', 'Custody', 'Custodia', 'حفظ'], ['credito', 'Crédito estruturado', 'Structured credit', 'Crédito estructurado', 'ائتمان مهيكل'], ['api', 'Integração / API', 'Integration / API', 'Integración / API', 'تكامل / واجهة برمجية']) },
        { id: 'instituicao', t: 'texto', req: 1, r: L('Nome da instituição', 'Institution name', 'Nombre de la institución', 'اسم المؤسسة') },
        { id: 'jurisdicao', t: 'pais', req: 1, r: L('País / jurisdição', 'Country / jurisdiction', 'País / jurisdicción', 'الدولة / الاختصاص') },
        { id: 'respArea', t: 'texto', req: 1, r: L('Área do responsável (nome, cargo, e-mail e telefone nos campos de contato acima)', 'Responsible’s department (name, title, email and phone in the contact fields above)', 'Área del responsable (nombre, cargo, correo y teléfono en los campos de contacto)', 'قسم المسؤول (الاسم والمنصب والبريد والهاتف في حقول الاتصال أعلاه)') },
        { id: 'direcionamento', t: 'texto', req: 1, r: L('Percentual ou modelo proposto para direcionamento', 'Proposed percentage or model for routing', 'Porcentaje o modelo propuesto para direccionamiento', 'النسبة أو النموذج المقترح للتوجيه') },
        { id: 'requisitos', t: 'area', r: L('Requisitos regulatórios / conformidade', 'Regulatory / compliance requirements', 'Requisitos regulatorios / cumplimiento', 'المتطلبات التنظيمية / الامتثال') }
      ] },
    { id: 'investidor_capital', nome: L('Investidores & Capital Qualificado', 'Investors & Qualified Capital', 'Inversores y Capital Calificado', 'المستثمرون ورأس المال المؤهل'),
      resumo: L('Investidor qualificado, family office, grupo empresarial ou parceiro de capital, dentro da governança de capital fechado.', 'Qualified investor, family office, business group or capital partner, under closed-capital governance.', 'Inversor calificado, family office, grupo empresarial o socio de capital, bajo la gobernanza de capital cerrado.', 'مستثمر مؤهل أو مكتب عائلي أو مجموعة أعمال أو شريك رأس مال، ضمن حوكمة رأس المال المغلق.'),
      campos: [
        { id: 'perfilInv', t: 'sel', req: 1, r: L('Perfil', 'Profile', 'Perfil', 'الملف'), op: O(['qualificado', 'Investidor qualificado', 'Qualified investor', 'Inversor calificado', 'مستثمر مؤهل'], ['family_office', 'Family office', 'Family office', 'Family office', 'مكتب عائلي'], ['grupo', 'Grupo empresarial', 'Business group', 'Grupo empresarial', 'مجموعة أعمال'], ['parceiro_capital', 'Parceiro de capital', 'Capital partner', 'Socio de capital', 'شريك رأس مال']) },
        { id: 'veiculo', t: 'texto', req: 1, r: L('Nome ou veículo', 'Name or vehicle', 'Nombre o vehículo', 'الاسم أو الكيان') },
        { id: 'domicilio', t: 'pais', req: 1, r: L('País de residência / domicílio fiscal', 'Country of residence / tax domicile', 'País de residencia / domicilio fiscal', 'بلد الإقامة / الموطن الضريبي') },
        { id: 'regioes', t: 'multi', req: 1, r: L('Regiões / mercados de interesse', 'Regions / markets of interest', 'Regiones / mercados de interés', 'المناطق / الأسواق محل الاهتمام'), op: O(['brasil', 'Brasil', 'Brazil', 'Brasil', 'البرازيل'], ['eua', 'EUA', 'USA', 'EE. UU.', 'الولايات المتحدة'], ['portugal', 'Portugal', 'Portugal', 'Portugal', 'البرتغال'], ['japao', 'Japão', 'Japan', 'Japón', 'اليابان'], ['arabia', 'Arábia Saudita', 'Saudi Arabia', 'Arabia Saudita', 'السعودية'], ['india', 'Índia', 'India', 'India', 'الهند'], ['europa', 'Europa', 'Europe', 'Europa', 'أوروبا'], ['outros', 'Outros mercados', 'Other markets', 'Otros mercados', 'أسواق أخرى']) },
        { id: 'alocMin', t: 'num', moeda: 'moedaAloc', req: 1, r: L('Faixa de alocação — mínimo', 'Allocation range — minimum', 'Rango de asignación — mínimo', 'نطاق التخصيص — الحد الأدنى') },
        { id: 'alocMax', t: 'num', r: L('Faixa de alocação — máximo', 'Allocation range — maximum', 'Rango de asignación — máximo', 'نطاق التخصيص — الحد الأقصى') },
        { id: 'horizonte', t: 'sel', r: L('Horizonte de prazo', 'Time horizon', 'Horizonte de plazo', 'الأفق الزمني'), op: O(['ate3', 'Até 3 anos', 'Up to 3 years', 'Hasta 3 años', 'حتى 3 سنوات'], ['3a5', '3 a 5 anos', '3 to 5 years', '3 a 5 años', 'من 3 إلى 5 سنوات'], ['5a10', '5 a 10 anos', '5 to 10 years', '5 a 10 años', 'من 5 إلى 10 سنوات'], ['10mais', 'Mais de 10 anos', 'Over 10 years', 'Más de 10 años', 'أكثر من 10 سنوات']) },
        { id: 'declaracao', t: 'check', req: 1, r: L('Declaro meu enquadramento na governança de capital fechado da plataforma', 'I declare my fit with the platform’s closed-capital governance', 'Declaro mi encuadre en la gobernanza de capital cerrado de la plataforma', 'أُقرّ بتوافقي مع حوكمة رأس المال المغلق للمنصة') }
      ] },
    { id: 'parceria_estrategica', nome: L('Parcerias Estratégicas', 'Strategic Partnerships', 'Alianzas Estratégicas', 'الشراكات الاستراتيجية'),
      resumo: L('Jurídico, contábil/tributário, câmara de comércio, plataforma/portal ou outro, em formato de originação, distribuição, tecnologia, co-opetição ou acordo comercial.', 'Legal, accounting/tax, chamber of commerce, platform/portal or other, as origination, distribution, technology, co-opetition or commercial agreement.', 'Jurídico, contable/tributario, cámara de comercio, plataforma/portal u otro, en formato de originación, distribución, tecnología, co-opetición o acuerdo comercial.', 'قانوني أو محاسبي/ضريبي أو غرفة تجارة أو منصة/بوابة أو غير ذلك، بصيغة استقطاب أو توزيع أو تقنية أو تعاون تنافسي أو اتفاق تجاري.'),
      campos: [
        { id: 'segmento', t: 'sel', req: 1, r: L('Segmento', 'Segment', 'Segmento', 'القطاع'), op: O(['juridico', 'Jurídico', 'Legal', 'Jurídico', 'قانوني'], ['contabil', 'Contábil / tributário', 'Accounting / tax', 'Contable / tributario', 'محاسبي / ضريبي'], ['camara', 'Câmara de comércio', 'Chamber of commerce', 'Cámara de comercio', 'غرفة تجارة'], ['plataforma', 'Plataforma / portal', 'Platform / portal', 'Plataforma / portal', 'منصة / بوابة'], ['outro', 'Outro', 'Other', 'Otro', 'آخر']) },
        { id: 'formato', t: 'multi', req: 1, r: L('Formato de parceria proposto', 'Partnership format', 'Formato de alianza', 'صيغة الشراكة'), op: O(['originacao', 'Originação', 'Origination', 'Originación', 'استقطاب'], ['distribuicao', 'Distribuição', 'Distribution', 'Distribución', 'توزيع'], ['tecnologia', 'Tecnologia / dados', 'Technology / data', 'Tecnología / datos', 'تقنية / بيانات'], ['coopeticao', 'Co-opetição', 'Co-opetition', 'Co-opetición', 'تعاون تنافسي'], ['acordo', 'Acordo comercial', 'Commercial agreement', 'Acuerdo comercial', 'اتفاق تجاري']) },
        { id: 'organizacao', t: 'texto', req: 1, r: L('Organização', 'Organisation', 'Organización', 'المنظمة') },
        { id: 'paisAtuacao', t: 'pais', req: 1, r: L('País de atuação', 'Country of operation', 'País de actuación', 'بلد النشاط') },
        { id: 'repasse', t: 'texto', req: 1, r: L('Modelo de repasse / geração de valor', 'Pass-through / value model', 'Modelo de traspaso / valor', 'نموذج التحويل / القيمة') },
        { id: 'resumo', t: 'area', req: 1, r: L('Resumo operacional', 'Operational summary', 'Resumen operativo', 'ملخص تشغيلي') }
      ] }
  ];
  const trilhaDe = id => TRILHAS.find(t => t.id === id) || null;
  // valida os campos da trilha (lista branca por trilha). Devolve { erro } ou { trilha, campos }
  function limparTrilha(id, bruto) {
    const T = trilhaDe(id); if (!T) return { erro: 'Escolha uma trilha de parceria válida.' };
    bruto = bruto || {};
    const campos = {};
    for (const c of T.campos) {
      let v = bruto[c.id];
      if (c.t === 'check') v = v === true;
      else if (c.t === 'num') { v = v === '' || v == null ? null : Number(String(v).replace(',', '.')); if (v != null && (!isFinite(v) || v < 0 || v > 1e13)) return { erro: 'Confira o valor informado em "' + c.r.pt + '".' }; }
      else if (c.t === 'multi') { const arr = (Array.isArray(v) ? v : []).map(String).filter(x => c.op.some(o => o[0] === x)); v = [...new Set(arr)]; if (!v.length) v = ''; }
      else if (c.t === 'sel') { v = String(v == null ? '' : v); if (v && !c.op.some(o => o[0] === v)) return { erro: 'Opção inválida em "' + c.r.pt + '".' }; }
      else v = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, c.t === 'area' ? 800 : 160);
      if (c.req && (v === '' || v == null || v === false)) return { erro: c.t === 'check' ? 'Confirme a declaração de enquadramento para continuar.' : 'Preencha "' + c.r.pt + '".' };
      if (v !== '' && v !== null && v !== false && !(Array.isArray(v) && !v.length)) campos[c.id] = v;
      if (c.moeda) { const m = String(bruto[c.moeda] || 'USD'); campos[c.moeda] = MOEDAS.includes(m) ? m : 'USD'; }
    }
    return { trilha: T.id, campos };
  }
  const perfilDaTrilha = (id, campos, base) => {
    campos = campos || {};
    if (id === 'investidor_capital' && campos.perfilInv === 'family_office') return 'family_office';
    if (id === 'parceria_estrategica') { if (campos.segmento === 'juridico') return 'advogado'; if (campos.segmento === 'contabil') return 'contador'; }
    return base;
  };
  // valida um cadastro vindo de formulário/API. Devolve { erro } ou { parceiro }
  function limpar(b, v) {
    b = b || {}; v = v || {};
    const t = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
    const nome = t(b.nome, 80), email = t(b.email, 120).toLowerCase(), empresa = t(b.empresa, 100), cargo = t(b.cargo, 80), pais = t(b.pais, 60), tel = t(b.telefone, 30);
    if (nome.length < 3) return { erro: 'Informe seu nome completo.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'Informe um e-mail válido (de preferência corporativo).' };
    if (!empresa) return { erro: 'Informe o escritório ou a empresa.' };
    if (!cargo) return { erro: 'Informe seu cargo.' };
    if (!pais) return { erro: 'Informe o país onde atua.' };
    if (tel && v.telefone && !v.telefone(tel)) return { erro: 'Telefone/WhatsApp com DDI (ex.: +351…) ou deixe em branco.' };
    if (b.aceite !== true) return { erro: 'Autorize o contato (LGPD) para concluir o cadastro.' };
    const origem = ORIGENS.includes(b.origem) ? b.origem : 'site';
    const base = { nome, email, telefone: tel, empresa, cargo, pais, perfil: classificar({ cargo, empresa }), corporativo: corporativo(email), origem };
    if (b.trilha) { const tr = limparTrilha(b.trilha, b.campos); if (tr.erro) return { erro: tr.erro }; return { parceiro: { ...base, perfil: perfilDaTrilha(tr.trilha, tr.campos, base.perfil), trilha: tr.trilha, campos: tr.campos } }; }
    return { parceiro: base };
  }
  // ---------- importação de leads (CSV do LinkedIn Ads / Apollo / webhook): consentimento já foi dado no formulário de origem ----------
  const COLS = {
    nome: /^(nome|name|full\s*name|nome\s*completo|nombre)$/, primeiro: /^(first\s*name|primeiro\s*nome|nombre\s*de\s*pila)$/, ultimo: /^(last\s*name|sobrenome|ultimo\s*nome|apellido)$/,
    email: /^(e-?mail|work\s*e-?mail|email\s*address|corporate\s*e-?mail|e-?mail\s*corporativo|correo)$/, telefone: /^(telefone|phone|phone\s*number|mobile|whatsapp|celular|telefono)$/,
    empresa: /^(empresa|company|company\s*name|organization|organisation|account\s*name|escritorio)$/, cargo: /^(cargo|job\s*title|title|position|funcao|puesto)$/, pais: /^(pais|country|country\s*region|location\s*country)$/
  };
  // lê CSV simples (aspas, vírgula ou ponto e vírgula) e devolve linhas com as chaves padrão
  function lerCsv(txt) {
    txt = String(txt || '').replace(/^﻿/, '');
    const sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = []; let f = '', r = [], q = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (q) { if (c === '"' && txt[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true; else if (c === sep) { r.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; r.push(f); f = ''; if (r.some(x => x.trim())) rows.push(r); r = []; }
      else f += c;
    }
    r.push(f); if (r.some(x => x.trim())) rows.push(r);
    if (rows.length < 2) return [];
    const cab = rows[0].map(h => sa(h).replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim());
    const idx = {}; Object.keys(COLS).forEach(k => { const i = cab.findIndex(h => COLS[k].test(h)); if (i >= 0) idx[k] = i; });
    return rows.slice(1).map(l => {
      const g = k => (idx[k] != null ? (l[idx[k]] || '').trim() : '');
      return { nome: g('nome') || [g('primeiro'), g('ultimo')].filter(Boolean).join(' '), email: g('email'), telefone: g('telefone'), empresa: g('empresa'), cargo: g('cargo'), pais: g('pais') };
    });
  }
  // valida um lead importado: exige nome e e-mail; empresa, cargo e país podem faltar (o comitê completa)
  function importar(b, origem) {
    b = b || {};
    const t = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
    const nome = t(b.nome, 80), email = t(b.email, 120).toLowerCase(), empresa = t(b.empresa, 100), cargo = t(b.cargo, 80), pais = t(b.pais, 60), tel = t(b.telefone, 30);
    if (nome.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'nome_ou_email' };
    return { parceiro: { nome, email, telefone: tel, empresa, cargo, pais, perfil: classificar({ cargo, empresa }), corporativo: corporativo(email), origem: ORIGENS.includes(origem) ? origem : 'outro', importado: true } };
  }
  // leads de exemplo (SANDBOX) para mostrar o painel antes de haver cadastros reais
  const AMOSTRA = [
    { id: 'P-0107', nome: 'Rafael Monteiro', email: 'rafael.monteiro@monteirotax.com', telefone: '+14155550142', empresa: 'Monteiro Tax Partners', cargo: 'Tax Partner', pais: 'EUA', origem: 'linkedin_ads' },
    { id: 'P-0106', nome: 'Helena Albuquerque', email: 'h.albuquerque@albuquerque-adv.pt', telefone: '+351912000111', empresa: 'Albuquerque & Associados Advogados', cargo: 'Managing Partner', pais: 'Portugal', origem: 'site' },
    { id: 'P-0105', nome: 'Markus Brandt', email: 'm.brandt@brandtfo.ch', telefone: '', empresa: 'Brandt Single Family Office', cargo: 'Head of Investments', pais: 'Suíça', origem: 'apollo' },
    { id: 'P-0104', nome: 'Aisha Al Mansoori', email: 'aisha@gulfwealth.ae', telefone: '+971500000123', empresa: 'Gulf Wealth Advisory', cargo: 'Wealth Advisor', pais: 'Emirados Árabes', origem: 'camara' },
    { id: 'P-0103', nome: 'Carlos Tavares', email: 'carlos.tavares@gmail.com', telefone: '', empresa: 'Tavares Contabilidade Internacional', cargo: 'Contador', pais: 'Reino Unido', origem: 'indicacao' },
    { id: 'P-0102', nome: 'Yuki Tanaka', email: 'y.tanaka@tanaka-legal.jp', telefone: '+81312340000', empresa: 'Tanaka & Partners Legal', cargo: 'Managing Partner', pais: 'Japão', origem: 'camara' },
    { id: 'P-0101', nome: 'Sophie Laurent', email: 's.laurent@laurent-family.fr', telefone: '', empresa: 'Laurent Multi-Family Office', cargo: 'Head of Investments', pais: 'França', origem: 'apollo' },
    { id: 'P-0100', nome: 'James Whitfield', email: 'j.whitfield@whitfieldwealth.co.uk', telefone: '+442070000000', empresa: 'Whitfield Wealth Advisory', cargo: 'Wealth Advisor', pais: 'Reino Unido', origem: 'linkedin_ads' },
    { id: 'P-0099', nome: 'Ahmed Al Rashid', email: 'a.alrashid@rashidlaw.sa', telefone: '', empresa: 'Al Rashid Law Firm', cargo: 'Partner', pais: 'Arábia Saudita', origem: 'site' },
    { id: 'P-0098', nome: 'Priya Nair', email: 'priya@nairtaxadvisors.in', telefone: '', empresa: 'Nair Tax Advisors', cargo: 'Contadora', pais: 'Índia', origem: 'indicacao' }
  ].map((p, i) => ({ ...p, perfil: classificar(p), corporativo: corporativo(p.email), criadoEm: '2026-11-28T12:00:00.000Z', sandbox: true, etapa: ['mapeado', 'dossie', 'contato', 'ativo'][i % 4], status: ['novo', 'novo', 'convidado', 'ativo'][i % 4] }));
  const PARCEIROS = { PERFIS, ORIGENS, classificar, corporativo, limpar, lerCsv, importar, AMOSTRA, TRILHAS, trilhaDe, limparTrilha, MOEDAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = PARCEIROS;
  else raiz.PARCEIROS = PARCEIROS;
})(typeof window !== 'undefined' ? window : globalThis);

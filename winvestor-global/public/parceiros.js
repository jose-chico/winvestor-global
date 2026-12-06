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
    return { parceiro: { nome, email, telefone: tel, empresa, cargo, pais, perfil: classificar({ cargo, empresa }), corporativo: corporativo(email), origem } };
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
  const PARCEIROS = { PERFIS, ORIGENS, classificar, corporativo, limpar, lerCsv, importar, AMOSTRA };
  if (typeof module !== 'undefined' && module.exports) module.exports = PARCEIROS;
  else raiz.PARCEIROS = PARCEIROS;
})(typeof window !== 'undefined' ? window : globalThis);

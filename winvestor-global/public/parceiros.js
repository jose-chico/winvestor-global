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
  // leads de exemplo (SANDBOX) para mostrar o painel antes de haver cadastros reais
  const AMOSTRA = [
    { id: 'P-0107', nome: 'Rafael Monteiro', email: 'rafael.monteiro@monteirotax.com', telefone: '+14155550142', empresa: 'Monteiro Tax Partners', cargo: 'Tax Partner', pais: 'EUA', origem: 'linkedin_ads' },
    { id: 'P-0106', nome: 'Helena Albuquerque', email: 'h.albuquerque@albuquerque-adv.pt', telefone: '+351912000111', empresa: 'Albuquerque & Associados Advogados', cargo: 'Managing Partner', pais: 'Portugal', origem: 'site' },
    { id: 'P-0105', nome: 'Markus Brandt', email: 'm.brandt@brandtfo.ch', telefone: '', empresa: 'Brandt Single Family Office', cargo: 'Head of Investments', pais: 'Suíça', origem: 'apollo' },
    { id: 'P-0104', nome: 'Aisha Al Mansoori', email: 'aisha@gulfwealth.ae', telefone: '+971500000123', empresa: 'Gulf Wealth Advisory', cargo: 'Wealth Advisor', pais: 'Emirados Árabes', origem: 'camara' },
    { id: 'P-0103', nome: 'Carlos Tavares', email: 'carlos.tavares@gmail.com', telefone: '', empresa: 'Tavares Contabilidade Internacional', cargo: 'Contador', pais: 'Reino Unido', origem: 'indicacao' }
  ].map(p => ({ ...p, perfil: classificar(p), corporativo: corporativo(p.email), criadoEm: '2026-11-28T12:00:00.000Z', sandbox: true }));
  const PARCEIROS = { PERFIS, ORIGENS, classificar, corporativo, limpar, AMOSTRA };
  if (typeof module !== 'undefined' && module.exports) module.exports = PARCEIROS;
  else raiz.PARCEIROS = PARCEIROS;
})(typeof window !== 'undefined' ? window : globalThis);

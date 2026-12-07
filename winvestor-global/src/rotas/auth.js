const r = require('express').Router();
const { gerarToken, hashSenha, conferirSenha, exigirLogin, PERFIS, ANUNCIANTES, perfisDe } = require('../auth');
const { erro, rota, agora } = require('../util');
const V = require('../validacao');
const MATCH = require('../match');
const EMAIL = require('../email');
const crypto = require('crypto');
const { sha256 } = require('../util');

// dados públicos do usuário (nunca devolve senha; documentos saem mascarados)
const mascara = d => (d ? String(d).replace(/\d(?=\d{2})/g, '•') : null);
const publico = u => ({
  id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, perfis: perfisDe(u), tipoPessoa: u.tipoPessoa || 'pf',
  telefone: u.telefone || '', pais: u.pais, nivel: u.nivel || 1, kyc: u.kyc || null, criadoEm: u.criadoEm,
  qualificacao: u.qualificacao ? { ...u.qualificacao, documento: mascara(u.qualificacao.documento) } : null,
  preferencias: u.preferencias || null
});

// POST /api/auth/cadastro — Nível 1
// { nome, email, senha, pais, telefone, tipoPessoa: pf|pj, perfis: [investidor|proprietario|incorporador|corretor] }
// (compatível com o formato antigo: perfil: investidor|anunciante)
r.post('/cadastro', rota(async (req, res) => {
  const b = req.body || {};
  const { nome, email, senha, pais = '', telefone = '' } = b;
  const tipoPessoa = b.tipoPessoa || 'pf';
  let perfis = Array.isArray(b.perfis) ? [...new Set(b.perfis)] : [b.perfil === 'anunciante' ? 'proprietario' : (b.perfil || 'investidor')];
  if (!nome || !String(nome).trim()) return erro(res, 400, 'nome_obrigatorio', 'Informe o nome.');
  if (!V.email(email)) return erro(res, 400, 'email_invalido', 'Informe um e-mail válido.');
  if (!senha || String(senha).length < 6) return erro(res, 400, 'senha_curta', 'A senha precisa ter pelo menos 6 caracteres.');
  if (b.perfil && !['investidor', 'anunciante'].includes(b.perfil)) return erro(res, 400, 'perfil_invalido', 'Perfil deve ser investidor ou anunciante.');
  if (!perfis.length || perfis.some(p => !PERFIS.includes(p))) return erro(res, 400, 'perfil_invalido', 'Perfis válidos: ' + PERFIS.join(', '));
  if (!['pf', 'pj'].includes(tipoPessoa)) return erro(res, 400, 'tipo_pessoa_invalido', 'Tipo de pessoa deve ser pf ou pj.');
  if (telefone && !V.telefone(telefone)) return erro(res, 400, 'telefone_invalido', 'Informe o telefone com DDI, ex.: +55 11 99999-9999.');
  const { db } = req.store;
  const em = String(email).trim().toLowerCase();
  if (db.usuarios.some(u => u.email === em)) return erro(res, 409, 'email_em_uso', 'Este e-mail já tem conta. Faça login.');
  const u = {
    id: req.store.proximoId('usuarios'), nome: String(nome).trim(), email: em, tipoPessoa, perfis,
    perfil: perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor',
    pais: String(pais).trim(), telefone: String(telefone).trim(), nivel: 1,
    senhaHash: await hashSenha(String(senha)), criadoEm: agora()
  };
  db.usuarios.push(u); await req.store.salvar();
  res.status(201).json({ token: gerarToken(u), usuario: publico(u) });
}));

// Comitê de auditoria (Painel de Governança): acesso por COMITE_EMAIL / COMITE_SENHA nas variáveis de ambiente.
// Localmente, sem variáveis, a senha é "comite123". Na Vercel, sem COMITE_SENHA, o login do comitê fica desligado.
const COMITE_EMAIL = (process.env.COMITE_EMAIL || 'comite@winvestor.global').toLowerCase();
const COMITE_SENHA = process.env.COMITE_SENHA || (process.env.VERCEL || process.env.NODE_ENV === 'production' ? '' : 'comite123');
const COMITE = { id: 'comite', nome: 'Comitê de Auditoria', email: COMITE_EMAIL, perfil: 'auditor', perfis: ['auditor'], tipoPessoa: 'pj', nivel: 2, pais: 'Brasil' };

// POST /api/auth/login  { email, senha }
r.post('/login', rota(async (req, res) => {
  const { email, senha } = req.body || {};
  if (COMITE_SENHA && String(email || '').trim().toLowerCase() === COMITE_EMAIL) {
    if (String(senha || '') !== COMITE_SENHA) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
    return res.json({ token: gerarToken(COMITE), usuario: publico(COMITE) });
  }
  const u = req.store.db.usuarios.find(x => x.email === String(email || '').trim().toLowerCase());
  if (!u || !(await conferirSenha(String(senha || ''), u.senhaHash))) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
  res.json({ token: gerarToken(u), usuario: publico(u) });
}));


// ---------- Esqueci minha senha ----------
// A senha é guardada embaralhada (bcrypt), então ela nunca é "lembrada": o usuário recebe um link de uso único, válido por 1 hora,
// para criar uma senha nova. A resposta é sempre a mesma, exista ou não o e-mail, para ninguém descobrir quem tem conta.
const VALIDADE_MS = 60 * 60 * 1000, INTERVALO_MS = 60 * 1000;

// POST /api/auth/esqueci  { email, idioma }
r.post('/esqueci', rota(async (req, res) => {
  const em = String((req.body || {}).email || '').trim().toLowerCase();
  if (!V.email(em)) return erro(res, 400, 'email_invalido', 'Informe um e-mail válido.');
  const idioma = ['pt', 'en', 'es', 'ar'].includes((req.body || {}).idioma) ? req.body.idioma : 'pt';
  const resposta = { ok: true, envio: EMAIL.ativo() };
  if (!EMAIL.ativo() || em === COMITE_EMAIL) return res.json(resposta);
  const { db } = req.store;
  const u = db.usuarios.find(x => x.email === em);
  if (!u) return res.json(resposta);
  db.redefinicoes = (db.redefinicoes || []).filter(x => new Date(x.expira).getTime() > Date.now());
  const recente = db.redefinicoes.find(x => x.usuarioId === u.id && Date.now() - new Date(x.criadoEm).getTime() < INTERVALO_MS);
  if (recente) { await req.store.salvar(); return res.json(resposta); }
  const token = crypto.randomBytes(32).toString('hex');
  const reg = { usuarioId: u.id, hash: sha256(token), criadoEm: agora(), expira: new Date(Date.now() + VALIDADE_MS).toISOString() };
  db.redefinicoes.push(reg);
  await req.store.salvar();
  try {
    const m = EMAIL.redefinicao(idioma, u.nome, EMAIL.urlSite() + '/?redefinir=' + token);
    await EMAIL.enviar({ para: u.email, ...m });
  } catch (e) {
    console.error('[esqueci] falha ao enviar e-mail:', e.message);
    db.redefinicoes = db.redefinicoes.filter(x => x !== reg); await req.store.salvar();
  }
  res.json(resposta);
}));

// POST /api/auth/redefinir  { token, senha }
r.post('/redefinir', rota(async (req, res) => {
  const { token, senha } = req.body || {};
  if (!senha || String(senha).length < 6) return erro(res, 400, 'senha_curta', 'A senha precisa ter pelo menos 6 caracteres.');
  const { db } = req.store;
  const lista = db.redefinicoes || [];
  const h = sha256(String(token || ''));
  const reg = lista.find(x => x.hash === h && new Date(x.expira).getTime() > Date.now());
  const u = reg && db.usuarios.find(x => x.id === reg.usuarioId);
  if (!reg || !u) return erro(res, 400, 'link_invalido', 'Este link venceu ou já foi usado. Peça um novo.');
  u.senhaHash = await hashSenha(String(senha));
  db.redefinicoes = lista.filter(x => x.usuarioId !== u.id && new Date(x.expira).getTime() > Date.now());
  await req.store.salvar();
  res.json({ ok: true });
}));

// GET /api/auth/eu
r.get('/eu', exigirLogin(), (req, res) => {
  if (req.usuario.perfil === 'auditor') return res.json({ usuario: publico(COMITE) });
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  res.json({ usuario: publico(u) });
});

const validarQualificacao = (q, u) => V.qualificacao(q, { tipoPessoa: u.tipoPessoa, perfis: perfisDe(u) });

// PUT /api/auth/qualificacao — Nível 2 (exigido para anunciar e para o Data Room)
r.put('/qualificacao', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  const q = req.body || {};
  const problema = validarQualificacao(q, u);
  if (problema) return erro(res, 400, 'qualificacao_invalida', problema);
  const campos = ['documento', 'razaoSocial', 'nomeFantasia', 'naturezaJuridica', 'representante', 'representanteCpf', 'beneficiarios',
    'nacionalidade', 'nascimento', 'estadoCivil', 'regimeBens', 'conjuge', 'profissao', 'cep', 'uf', 'cidade', 'bairro', 'endereco', 'numero', 'complemento',
    'creci', 'estrangeiro', 'docTipo', 'atuaEUA', 'licencaEUA', 'licencaUF', 'brokerageNome', 'brokerageEIN', 'perfilUS', 'declaraTitularidade', 'qualifyingNome', 'qualifyingLicenca', 'registroIncorporacao', 'regioesAtuacao', 'representanteCargo', 'pep', 'origemRecursos', 'documentos'];
  u.qualificacao = {};
  campos.forEach(k => { if (q[k] !== undefined && q[k] !== '') u.qualificacao[k] = q[k]; });
  u.qualificacao.documento = q.estrangeiro === 'Sim' ? String(q.documento || '').trim().slice(0, 40) : V.soDigitos(q.documento);
  if (q.representanteCpf) u.qualificacao.representanteCpf = q.estrangeiro === 'Sim' ? String(q.representanteCpf).trim().slice(0, 40) : V.soDigitos(q.representanteCpf);
  u.qualificacao.aceiteEm = agora();
  u.nivel = 2; await req.store.salvar();
  res.json({ usuario: publico(u) });
}));

// PUT /api/auth/perfis  { perfis: [...] } — acrescenta/troca perfis (ex.: investidor que passa a anunciar)
r.put('/perfis', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  const perfis = Array.isArray((req.body || {}).perfis) ? [...new Set(req.body.perfis)] : [];
  if (!perfis.length || perfis.some(p => !PERFIS.includes(p))) return erro(res, 400, 'perfil_invalido', 'Perfis válidos: ' + PERFIS.join(', '));
  u.perfis = perfis; u.perfil = perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor';
  await req.store.salvar();
  res.json({ token: gerarToken(u), usuario: publico(u) });
}));

// PUT /api/auth/preferencias — perfil de investimento que personaliza o Match Score
// { moeda: BRL|USD|EUR, faixa, tipos[], regioes[], objetivo: renda|valorizacao|moradia }
r.put('/preferencias', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  u.preferencias = MATCH.limparPerfil(req.body || {});
  await req.store.salvar();
  res.json({ usuario: publico(u) });
}));

module.exports = r;
module.exports.publico = publico;
module.exports.validarQualificacao = validarQualificacao;

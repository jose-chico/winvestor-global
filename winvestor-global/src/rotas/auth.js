const r = require('express').Router();
const { gerarToken, hashSenha, conferirSenha, exigirLogin } = require('../auth');
const { erro, rota, agora } = require('../util');

const publico = u => ({ id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, pais: u.pais, kyc: u.kyc || null, criadoEm: u.criadoEm });
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

// POST /api/auth/cadastro  { nome, email, senha, perfil: investidor|anunciante, pais }
r.post('/cadastro', rota(async (req, res) => {
  const { nome, email, senha, perfil = 'investidor', pais = '' } = req.body || {};
  if (!nome || !String(nome).trim()) return erro(res, 400, 'nome_obrigatorio', 'Informe o nome.');
  if (!emailOk(email)) return erro(res, 400, 'email_invalido', 'Informe um e-mail válido.');
  if (!senha || String(senha).length < 6) return erro(res, 400, 'senha_curta', 'A senha precisa ter pelo menos 6 caracteres.');
  if (!['investidor', 'anunciante'].includes(perfil)) return erro(res, 400, 'perfil_invalido', 'Perfil deve ser investidor ou anunciante.');
  const { db } = req.store;
  const em = String(email).trim().toLowerCase();
  if (db.usuarios.some(u => u.email === em)) return erro(res, 409, 'email_em_uso', 'Este e-mail já tem conta. Faça login.');
  const u = { id: req.store.proximoId('usuarios'), nome: String(nome).trim(), email: em, perfil, pais: String(pais).trim(), senhaHash: await hashSenha(String(senha)), criadoEm: agora() };
  db.usuarios.push(u); await req.store.salvar();
  res.status(201).json({ token: gerarToken(u), usuario: publico(u) });
}));

// POST /api/auth/login  { email, senha }
r.post('/login', rota(async (req, res) => {
  const { email, senha } = req.body || {};
  const u = req.store.db.usuarios.find(x => x.email === String(email || '').trim().toLowerCase());
  if (!u || !(await conferirSenha(String(senha || ''), u.senhaHash))) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
  res.json({ token: gerarToken(u), usuario: publico(u) });
}));

// GET /api/auth/eu
r.get('/eu', exigirLogin(), (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  res.json({ usuario: publico(u) });
});

module.exports = r;
module.exports.publico = publico;

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const SEGREDO = process.env.JWT_SEGREDO || 'troque-este-segredo-em-producao';
const VALIDADE = process.env.JWT_VALIDADE || '7d';

const gerarToken = u => jwt.sign({ sub: u.id, perfil: u.perfil }, SEGREDO, { expiresIn: VALIDADE });
const hashSenha = senha => bcrypt.hash(senha, 10);
const conferirSenha = (senha, hash) => bcrypt.compare(senha, hash);

// Lê o token se houver (não obriga)
function lerUsuario(req, _res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (token) {
    try { const p = jwt.verify(token, SEGREDO); req.usuario = { id: p.sub, perfil: p.perfil }; } catch (_) { /* token inválido: segue como visitante */ }
  }
  next();
}

// Obriga estar logado (e, opcionalmente, ter um perfil)
const exigirLogin = (...perfis) => (req, res, next) => {
  if (!req.usuario) return res.status(401).json({ erro: 'login_necessario', mensagem: 'Faça login para continuar.' });
  if (perfis.length && !perfis.includes(req.usuario.perfil)) return res.status(403).json({ erro: 'sem_permissao', mensagem: 'Seu perfil não tem acesso a esta ação.' });
  next();
};

module.exports = { gerarToken, hashSenha, conferirSenha, lerUsuario, exigirLogin };

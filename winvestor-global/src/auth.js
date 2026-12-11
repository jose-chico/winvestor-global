const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const SEGREDO = process.env.JWT_SEGREDO || 'troque-este-segredo-em-producao';
const VALIDADE = process.env.JWT_VALIDADE || '7d';

// perfis que podem anunciar (multi-perfil: um usuário pode ser investidor e proprietário ao mesmo tempo)
const PERFIS = ['investidor', 'proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'];
const ANUNCIANTES = ['anunciante', 'founder_admin', 'proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'];
const perfisDe = u => (Array.isArray(u.perfis) && u.perfis.length ? u.perfis : [u.perfil || 'investidor']);
const gerarToken = u => jwt.sign({ sub: u.id, perfil: u.perfil, perfis: perfisDe(u) }, SEGREDO, { expiresIn: VALIDADE });
const hashSenha = senha => bcrypt.hash(senha, 10);
const conferirSenha = (senha, hash) => bcrypt.compare(senha, hash);

// Lê o token se houver (não obriga)
function lerUsuario(req, _res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (token) {
    try { const p = jwt.verify(token, SEGREDO); req.usuario = { id: p.sub, perfil: p.perfil, perfis: p.perfis || [p.perfil] }; } catch (_) { /* token inválido: segue como visitante */ }
  }
  next();
}

// Obriga estar logado (e, opcionalmente, ter um perfil)
const exigirLogin = (...perfis) => (req, res, next) => {
  if (!req.usuario) return res.status(401).json({ erro: 'login_necessario', mensagem: 'Faça login para continuar.' });
  const meus = [req.usuario.perfil, ...(req.usuario.perfis || [])];
  const tem = p => meus.includes(p) || (p === 'anunciante' && meus.some(m => ANUNCIANTES.includes(m)));
  if (perfis.length && !perfis.some(tem)) return res.status(403).json({ erro: 'sem_permissao', mensagem: 'Seu perfil não tem acesso a esta ação.' });
  next();
};

const tokenDescadastro = id => require('crypto').createHmac('sha256', SEGREDO).update('descadastro:' + id).digest('hex').slice(0, 32);
// O Fundador não está na lista de usuários comuns: para usar a jornada de negociação e o Anunciar ele ganha um cadastro de apoio guardado no banco.
const usuarioDoReq = req => req.store.db.usuarios.find(x => x.id === req.usuario.id)
  || (req.usuario.perfil === 'founder_admin'
    ? Object.assign(req.store.db.fundadorPerfil = req.store.db.fundadorPerfil || { pais: '', kyc: null }, { id: 'fundador', nome: req.usuario.nome || 'Fundador', email: req.usuario.email || require('./fundador').email(), perfil: 'founder_admin', perfis: require('./fundador').FUNDADOR().perfis, tipoPessoa: 'pf', nivel: 2, emailVerificado: true })
    : null);

module.exports = { usuarioDoReq, tokenDescadastro, PERFIS, ANUNCIANTES, perfisDe, gerarToken, hashSenha, conferirSenha, lerUsuario, exigirLogin };

// Parceiros institucionais B2B2C (advogados, contadores, wealth advisors e Family Offices).
// Cadastro público -> o comitê aprova e manda o convite -> o parceiro ativa o acesso, registra demandas de clientes
// SEM identificar o cliente final e tem um link de indicação. Os contatos ficam restritos ao comitê (/api/governanca/parceiros).
const crypto = require('crypto');
const r = require('express').Router();
const { erro, agora, rota, sha256 } = require('../util');
const { gerarToken, hashSenha, conferirSenha, exigirLogin } = require('../auth');
const P = require('../parceiros');
const D = require('../demanda');
const V = require('../validacao');
const { habilitados } = require('./demandas');

const VERSAO_TEXTO = '2026-12-v2';   // versão do texto de consentimento mostrado no formulário (mude quando o jurídico aprovar outro)
const novoCodigo = () => crypto.randomBytes(5).toString('hex').toUpperCase();
const lista = req => req.store.db.parceiros || (req.store.db.parceiros = []);
const sessao = p => ({ id: 'pc' + p.id, perfil: 'parceiro', perfis: ['parceiro'] });
const publico = (p, req) => ({
  id: p.id, nome: p.nome, email: p.email, empresa: p.empresa, cargo: p.cargo, pais: p.pais, perfil: p.perfil, status: p.status || 'novo', refCode: p.refCode,
  indicados: lista(req).filter(x => x.indicadoPor === p.id).length
});
const eu = req => lista(req).find(p => 'pc' + p.id === (req.usuario && req.usuario.id) && p.status === 'ativo');

// GET /api/parceiros/descadastro?id=..&t=.. — link de "não quero mais receber" (vai em todo e-mail). Marca o lead como "não contatar".
r.get('/descadastro', rota(async (req, res) => {
  const id = Number(req.query.id), L = lista(req), p = L.find(x => x.id === id);
  const ok = p && String(req.query.t || '') === require('../auth').tokenDescadastro(id);
  if (ok) { p.naoContatar = true; p.descadastradoEm = agora(); await req.store.salvar(); }
  res.status(ok ? 200 : 400).type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Winvestor.Global</title><body style="font-family:Arial,sans-serif;max-width:480px;margin:15vh auto;padding:0 20px;color:#111"><h2>Winvestor.Global</h2><p>${ok ? 'Pronto. Você não receberá mais mensagens do programa de parceiros.<br><br>Done. You will no longer receive messages from the partner program.' : 'Link inválido ou expirado.<br><br>Invalid or expired link.'}</p></body>`);
}));

// POST /api/parceiros { nome, email, telefone?, empresa, cargo, pais, aceite, origem?, ref? }
r.post('/', rota(async (req, res) => {
  const v = P.limpar(req.body, { telefone: V.telefone });
  if (v.erro) return erro(res, 400, 'dados_invalidos', v.erro);
  const L = lista(req);
  const ja = L.find(p => p.email === v.parceiro.email);   // mesmo e-mail: atualiza em vez de duplicar
  const ref = String((req.body || {}).ref || '').trim().toUpperCase();
  const indicador = ref && L.find(p => p.refCode === ref && p.status === 'ativo');
  const consentimento = { base: 'consentimento', via: 'formulario', versao: VERSAO_TEXTO, em: agora() };
  if (ja) Object.assign(ja, v.parceiro, { consentimento, naoContatar: false, atualizadoEm: agora() });
  else L.push({ id: req.store.proximoId('parceiros'), ...v.parceiro, consentimento, status: 'novo', refCode: novoCodigo(), indicadoPor: indicador ? indicador.id : null, usuarioId: req.usuario ? req.usuario.id : null, criadoEm: agora() });
  await req.store.salvar();
  res.status(201).json({ parceiro: { perfil: v.parceiro.perfil } });
}));

// POST /api/parceiros/ativar { token, senha } — o parceiro convidado cria a senha
r.post('/ativar', rota(async (req, res) => {
  const { token, senha } = req.body || {};
  if (!senha || String(senha).length < 6) return erro(res, 400, 'senha_curta', 'A senha precisa ter pelo menos 6 caracteres.');
  const h = sha256(String(token || ''));
  const p = lista(req).find(x => x.convite && x.convite.hash === h && new Date(x.convite.expira).getTime() > Date.now());
  if (!p) return erro(res, 400, 'link_invalido', 'Este convite venceu ou já foi usado. Peça um novo ao comitê.');
  p.senhaHash = await hashSenha(String(senha)); p.status = 'ativo'; p.ativadoEm = agora(); delete p.convite; if (!p.refCode) p.refCode = novoCodigo();
  await req.store.salvar();
  res.json({ token: gerarToken(sessao(p)), parceiro: publico(p, req) });
}));

// POST /api/parceiros/login { email, senha }
r.post('/login', rota(async (req, res) => {
  const { email, senha } = req.body || {};
  const p = lista(req).find(x => x.email === String(email || '').trim().toLowerCase() && x.status === 'ativo' && x.senhaHash);
  if (!p || !(await conferirSenha(String(senha || ''), p.senhaHash))) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
  res.json({ token: gerarToken(sessao(p)), parceiro: publico(p, req) });
}));

// GET /api/parceiros/eu
r.get('/eu', exigirLogin('parceiro'), (req, res) => {
  const p = eu(req); if (!p) return erro(res, 401, 'login_necessario', 'Faça login novamente.');
  res.json({ parceiro: publico(p, req), demandas: (req.store.db.demandas || []).filter(d => d.parceiroId === p.id).length });
});

// GET /api/parceiros/demandas — só as demandas deste parceiro
r.get('/demandas', exigirLogin('parceiro'), (req, res) => {
  const p = eu(req); if (!p) return erro(res, 401, 'login_necessario', 'Faça login novamente.');
  const itens = (req.store.db.demandas || []).filter(d => d.parceiroId === p.id).map(d => ({ id: d.id, destino: d.destino, tipo: d.tipo, faixa: d.faixa, moeda: d.moeda, objetivo: d.objetivo, origem: d.origem, referencia: d.referencia || '', corredor: !!d.corredor, criadoEm: d.criadoEm }));
  res.json({ demandas: itens.reverse() });
});

// POST /api/parceiros/demandas { destino, tipo, faixa, moeda, objetivo?, origem?, referencia? }
// Sigilo profissional: o cliente final NÃO é identificado (só uma referência interna do parceiro, ex.: "Cliente A").
r.post('/demandas', exigirLogin('parceiro'), rota(async (req, res) => {
  const p = eu(req); if (!p) return erro(res, 401, 'login_necessario', 'Faça login novamente.');
  const b = req.body || {};
  const v = D.limpar({ ...b, nome: '', contato: p.email, aceite: true }, c => V.email(c));
  if (v.erro) return erro(res, 400, 'dados_invalidos', v.erro);
  const ref = String(b.referencia || '').trim().slice(0, 40);
  const d = {
    id: req.store.proximoId('demandas'), ...v.demanda,
    nome: 'Via parceiro · ' + p.empresa + (ref ? ' · ' + ref : ''),   // aparece assim na aba Demandas do comitê
    corredor: !D.habilitado(v.demanda.destino, habilitados(req.store)), parceiroId: p.id, referencia: ref, usuarioId: null, criadoEm: agora()
  };
  req.store.db.demandas.push(d);
  await req.store.salvar();
  res.status(201).json({ demanda: { id: d.id, destino: d.destino, corredor: d.corredor } });
}));

module.exports = r;

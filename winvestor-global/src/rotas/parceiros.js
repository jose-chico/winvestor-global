// Parceiros institucionais B2B2C (advogados, contadores, wealth advisors e Family Offices).
// Cadastro público; os contatos ficam restritos ao comitê (/api/governanca/parceiros).
const r = require('express').Router();
const { erro, agora, rota } = require('../util');
const P = require('../parceiros');
const V = require('../validacao');

// POST /api/parceiros { nome, email, telefone?, empresa, cargo, pais, aceite, origem? }
r.post('/', rota(async (req, res) => {
  const v = P.limpar(req.body, { telefone: V.telefone });
  if (v.erro) return erro(res, 400, 'dados_invalidos', v.erro);
  const lista = req.store.db.parceiros || (req.store.db.parceiros = []);
  const ja = lista.find(p => p.email === v.parceiro.email);   // mesmo e-mail: atualiza em vez de duplicar
  if (ja) Object.assign(ja, v.parceiro, { atualizadoEm: agora() });
  else lista.push({ id: req.store.proximoId('parceiros'), ...v.parceiro, usuarioId: req.usuario ? req.usuario.id : null, criadoEm: agora() });
  await req.store.salvar();
  res.status(201).json({ parceiro: { perfil: v.parceiro.perfil } });
}));

module.exports = r;

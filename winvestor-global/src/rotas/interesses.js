// Leads: "Mapear demanda", "Simular", contato sobre um imóvel. Funciona com ou sem login.
const r = require('express').Router();
const { erro, agora, rota } = require('../util');

// POST /api/interesses { tipo: comprar|investir|simular|mapear_demanda|anunciar, imovelId?, nome?, email?, mensagem? }
r.post('/', rota(async (req, res) => {
  const { tipo, imovelId, nome, email, mensagem } = req.body || {};
  if (!['comprar', 'investir', 'simular', 'mapear_demanda', 'anunciar'].includes(tipo)) return erro(res, 400, 'tipo_invalido', 'Tipo de interesse inválido.');
  if (!req.usuario && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) return erro(res, 400, 'email_invalido', 'Informe um e-mail para contato.');
  const i = { id: req.store.proximoId('interesses'), tipo, imovelId: imovelId ? Number(imovelId) : null, usuarioId: req.usuario ? req.usuario.id : null, nome: nome || null, email: email || null, mensagem: mensagem || null, criadoEm: agora() };
  req.store.db.interesses.push(i); await req.store.salvar();
  res.status(201).json({ interesse: i });
}));

module.exports = r;

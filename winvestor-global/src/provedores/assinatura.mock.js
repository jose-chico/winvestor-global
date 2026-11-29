// Camada 8 · Assinatura digital — simulado. Real: Clicksign, ZapSign, DocuSign, D4Sign (ICP-Brasil).
const { latencia, agora } = require('../util');
module.exports = {
  nome: 'mock', simulado: true,
  async assinar({ jornadaId, valor }) {
    await latencia();
    return { envelopeId: `ENV-${jornadaId}-${Date.now().toString(36).toUpperCase()}`, padrao: 'ICP-Brasil', valor, assinadoEm: agora() };
  }
};

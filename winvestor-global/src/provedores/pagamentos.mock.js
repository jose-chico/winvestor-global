// Camada 9 · Escrow e split — simulado. Real: Qi Tech, Celcoin, Stark Bank, Dock, Asaas.
const { latencia, agora } = require('../util');
const MARCOS = [
  { codigo: 'assinatura', percentual: 10 },
  { codigo: 'registro', percentual: 60 },
  { codigo: 'chaves', percentual: 30 }
];
module.exports = {
  nome: 'mock', simulado: true,
  async abrirEscrow({ valor }) {
    await latencia();
    return {
      contaGarantia: 'ESC-' + Date.now().toString(36).toUpperCase(),
      valor,
      marcos: MARCOS.map(m => ({ ...m, valor: Math.round(valor * m.percentual / 100), status: 'protegido', liberadoEm: null })),
      split: true
    };
  },
  async liberarMarco(escrow, codigo) {
    await latencia();
    const m = escrow.marcos.find(x => x.codigo === codigo);
    if (m && m.status !== 'liberado') { m.status = 'liberado'; m.liberadoEm = agora(); }
    return escrow;
  }
};

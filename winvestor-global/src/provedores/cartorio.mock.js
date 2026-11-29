// Camada 10 · Cartórios digitais — simulado. Real: ONR / SREI, e-Notariado, Docket.
const { latencia, agora } = require('../util');
module.exports = {
  nome: 'mock', simulado: true,
  async protocolar({ imovelId }) {
    await latencia();
    return {
      protocolo: `ONR-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`,
      etapas: ['escritura_lavrada', 'protocolo_onr', 'matricula_atualizada'].map(codigo => ({ codigo, status: 'concluido' })),
      imovelId, concluidoEm: agora()
    };
  }
};

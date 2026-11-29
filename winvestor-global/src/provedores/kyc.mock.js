// Camada 6 · KYC/AML — simulado. Real: Idwall, Caf, Unico, Sumsub.
// Para demonstrar uma reprovação na apresentação, use um e-mail terminado em "@reprova.teste".
const { latencia } = require('../util');
module.exports = {
  nome: 'mock', simulado: true,
  async verificar({ nome, email, pais }) {
    await latencia();
    const reprova = /@reprova\.teste$/i.test(email);
    const checks = [
      { codigo: 'documento', status: 'aprovado' },
      { codigo: 'prova_de_vida', status: 'aprovado' },
      { codigo: 'pep_sancoes', status: reprova ? 'reprovado' : 'aprovado', detalhe: reprova ? 'Nome encontrado em lista de sanções (simulação)' : null },
      { codigo: 'coaf', status: 'aprovado' }
    ];
    return { aprovado: !reprova, checks, referencia: 'KYC-' + Date.now().toString(36).toUpperCase(), nome, pais };
  }
};

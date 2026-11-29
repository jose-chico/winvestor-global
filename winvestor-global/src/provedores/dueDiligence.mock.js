// Camada 7 · Due diligence — simulado. Real: BigDataCorp, DataJud (CNJ), Infosimples (CNDT/PGFN), ONR/SREI, CNIB.
const { latencia } = require('../util');
module.exports = {
  nome: 'mock', simulado: true,
  async varrer(imovel) {
    await latencia();
    const itens = ['acoes_trabalhistas', 'cndt', 'pgfn', 'protestos', 'matricula_onus', 'cnib'];
    return { liberado: true, imovelId: imovel.id, certidoes: itens.map(codigo => ({ codigo, resultado: 'nada_consta' })) };
  }
};

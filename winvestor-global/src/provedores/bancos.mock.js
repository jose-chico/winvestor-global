// Camada 9b · Bancos & Financiamento imobiliário — simulado.
// Real (Fase 2, só com parceria formal): APIs de crédito imobiliário dos bancos (Itaú, Bradesco, Santander,
// Banco do Brasil, Caixa) ou correspondentes bancários / plataformas de crédito (Open Finance).
// Hoje só calcula SAC/Price com taxas de referência ilustrativas e devolve um protocolo de "pré-análise".
const F = require('../financiamento');
const { espera } = require('../util');
module.exports = {
  nome: 'mock', simulado: true,
  bancos: () => F.BANCOS.map(b => ({ ...b, parceiro: false })),   // parceiro: true libera o logo no front
  simular: o => F.simular(o),
  async preAnalise({ bancoId, simulacao }) {
    await espera(300);
    const b = F.banco(bancoId);
    return { banco: b ? b.nome : 'Outro banco', status: 'pre_analise_simulada', protocolo: 'FIN-' + Date.now().toString(36).toUpperCase(),
      aviso: 'Simulação: nenhuma proposta foi enviada ao banco. A aprovação depende de análise de crédito.', parcelaInicial: simulacao && simulacao.primeira };
  }
};

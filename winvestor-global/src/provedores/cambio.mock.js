// Camada 2 · Câmbio — simulado. Real: Banco Central (PTAX), Wise API, CurrencyLayer.
// diretriz da diretoria: a plataforma opera exclusivamente em Real (BRL), Dólar (USD) e Euro (EUR)
const BASE = { USDBRL: 5.30, EURBRL: 6.15, EURUSD: 1.16 };
module.exports = {
  nome: 'mock', simulado: true,
  async cotacoes() {
    const t = Date.now() / 60000; // oscila devagar ao longo dos minutos, para a barra "FX & Mercado" parecer viva
    const r = {};
    Object.entries(BASE).forEach(([par, v], i) => {
      const variacao = Math.sin(t / 7 + i) * 0.6;           // em %
      r[par] = { valor: +(v * (1 + variacao / 100)).toFixed(4), variacao: +variacao.toFixed(2) };
    });
    return { cotacoes: r, fonte: 'simulado', atualizadoEm: new Date().toISOString() };
  }
};

// Camada 2 · Câmbio — simulado. Real: Banco Central (PTAX), Wise API, CurrencyLayer.
// diretriz da diretoria: a plataforma opera exclusivamente em Real (BRL), Dólar (USD) e Euro (EUR)
const BASE = { USDBRL: 5.30, EURBRL: 6.15, EURUSD: 1.16 };
// moedas aceitas só no anúncio (diretoria 22/12): referência para converter o preço em BRL. Ficam fora de /api/cotacoes (ticker e filtros seguem em BRL, USD e EUR).
const REFERENCIA_ANUNCIO = { GBPBRL: 7.00, JPYBRL: 0.0353, INRBRL: 0.0631 };   // SARBRL = USDBRL / 3,75 (paridade fixa)
module.exports = {
  nome: 'mock', simulado: true, referenciaAnuncio: REFERENCIA_ANUNCIO,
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

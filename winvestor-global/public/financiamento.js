// =====================================================
// WINVESTOR.GLOBAL — SIMULADOR DE FINANCIAMENTO IMOBILIÁRIO (fonte única: front-end e back-end)
// Diretoria (áudios de 2026): na compra financiada o comprador escolhe o banco (Itaú, Bradesco,
// Santander, Banco do Brasil ou outro) e vê uma SIMULAÇÃO nos sistemas SAC e Price. Por ora só Brasil.
// As taxas abaixo são REFERÊNCIAS ILUSTRATIVAS (não são ofertas): a taxa real, o CET, os seguros
// (MIP/DFI), as tarifas e a aprovação de crédito dependem de cada banco. Logos dos bancos só entram
// quando houver parceria formal — até lá aparecem apenas os nomes.
// =====================================================
(function (raiz) {
  const BANCOS = [
    { id: 'itau', nome: 'Itaú', taxaRefAA: 11.6 },
    { id: 'bradesco', nome: 'Bradesco', taxaRefAA: 11.7 },
    { id: 'santander', nome: 'Santander', taxaRefAA: 11.8 },
    { id: 'bb', nome: 'Banco do Brasil', taxaRefAA: 11.5 },
    { id: 'outro', nome: 'Outro banco', taxaRefAA: 12.0 }
  ];
  const LIMITES = { entradaMinPct: 20, entradaMaxPct: 90, prazosAnos: [10, 15, 20, 25, 30, 35], taxaMinAA: 1, taxaMaxAA: 30 };
  const PAISES = ['Brasil'];                       // financiamento disponível por enquanto só para imóveis no Brasil
  const banco = id => BANCOS.find(b => b.id === id) || null;
  const disponivel = pais => PAISES.includes(pais);
  const r2 = v => Math.round(v * 100) / 100;

  // taxa efetiva anual (% a.a.) → taxa mensal equivalente
  const taxaMensal = aa => Math.pow(1 + aa / 100, 1 / 12) - 1;

  // simular({ valorImovel, entradaPct, prazoAnos, taxaAA, sistema: 'sac'|'price' }) → valores em BRL
  function simular(o) {
    const valorImovel = Number(o && o.valorImovel);
    const entradaPct = Math.min(LIMITES.entradaMaxPct, Math.max(LIMITES.entradaMinPct, Number(o && o.entradaPct) || LIMITES.entradaMinPct));
    const prazoAnos = LIMITES.prazosAnos.includes(Number(o && o.prazoAnos)) ? Number(o.prazoAnos) : 30;
    const taxaAA = Math.min(LIMITES.taxaMaxAA, Math.max(LIMITES.taxaMinAA, Number(o && o.taxaAA) || 12));
    const sistema = o && o.sistema === 'price' ? 'price' : 'sac';
    if (!(valorImovel > 0)) return null;
    const entrada = valorImovel * entradaPct / 100, P = valorImovel - entrada, n = prazoAnos * 12, i = taxaMensal(taxaAA);
    let primeira, ultima, total;
    if (sistema === 'price') {
      const pmt = i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
      primeira = ultima = pmt; total = pmt * n;
    } else {
      const amort = P / n;
      primeira = amort + P * i;
      ultima = amort + amort * i;
      total = P + i * amort * n * (n + 1) / 2;        // soma dos juros sobre o saldo decrescente
    }
    return { sistema, valorImovel: r2(valorImovel), entradaPct, entrada: r2(entrada), financiado: r2(P), prazoAnos, meses: n,
      taxaAA, taxaAM: r2(i * 100), primeira: r2(primeira), ultima: r2(ultima), total: r2(total), juros: r2(total - P),
      rendaMinima: r2(primeira / 0.3),                // regra usual: parcela de até 30% da renda
      simulacao: true };
  }

  const FIN = { BANCOS, LIMITES, PAISES, banco, disponivel, simular, taxaMensal };
  if (typeof module !== 'undefined' && module.exports) module.exports = FIN;
  else raiz.FINANCIAMENTO = FIN;
})(typeof window !== 'undefined' ? window : globalThis);

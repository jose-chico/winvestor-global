// Cada camada da Matriz de APIs tem um "provedor". Hoje todos são simulados (mock).
// Para ligar um fornecedor real, crie o arquivo (ex.: kyc.idwall.js) com as mesmas funções
// e defina a variável de ambiente (ex.: PROVEDOR_KYC=idwall). Nenhuma rota precisa mudar.
const CAMADAS = {
  cambio: 'Camada 2 · Câmbio & FX',
  ia: 'Camada 4 · Inteligência preditiva (Match Score)',
  kyc: 'Camada 6 · KYC, AML & Biometria',
  dueDiligence: 'Camada 7 · Due Diligence jurídica',
  assinatura: 'Camada 8 · Deal Room & Assinatura digital',
  pagamentos: 'Camada 9 · Pagamentos, Split & Escrow',
  bancos: 'Camada 9b · Bancos & Financiamento imobiliário',
  cartorio: 'Camada 10 · Cartórios digitais'
};

const provedores = {};
for (const camada of Object.keys(CAMADAS)) {
  const escolhido = process.env['PROVEDOR_' + camada.replace(/[A-Z]/g, l => '_' + l).toUpperCase()] || 'mock';
  try {
    provedores[camada] = require(`./${camada}.${escolhido}.js`);
  } catch (e) {
    throw new Error(`Provedor "${escolhido}" da ${CAMADAS[camada]} não encontrado (src/provedores/${camada}.${escolhido}.js).`);
  }
}

const situacao = () => Object.entries(CAMADAS).map(([camada, nome]) => ({ camada, nome, provedor: provedores[camada].nome, simulado: !!provedores[camada].simulado }));

module.exports = { ...provedores, situacao };

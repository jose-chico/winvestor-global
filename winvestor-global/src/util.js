const crypto = require('crypto');
const espera = ms => new Promise(r => setTimeout(r, ms));
// latência simulada dos provedores externos (desligue com LATENCIA_MS=0)
const LAT = process.env.LATENCIA_MS !== undefined ? Number(process.env.LATENCIA_MS) : 250;
const latencia = () => espera(LAT);
const sha256 = txt => crypto.createHash('sha256').update(txt).digest('hex');
const agora = () => new Date().toISOString();
const erro = (res, status, codigo, mensagem) => res.status(status).json({ erro: codigo, mensagem });
// envolve rotas async para os erros irem para o tratador central
const rota = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
module.exports = { espera, latencia, sha256, agora, erro, rota };

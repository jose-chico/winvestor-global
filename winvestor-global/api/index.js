// Ponto de entrada da Vercel: todas as rotas /api/* chegam aqui (veja vercel.json).
// A Vercel pode entregar o caminho original como ?__rota=...; aqui ele é restaurado
// para o Express enxergar /api/imoveis, /api/jornadas/3/kyc etc.
const app = require('../server');


module.exports = (req, res) => {
  const u = new URL(req.url, 'http://local');
  if (u.searchParams.has('__rota')) {
    const rota = u.searchParams.get('__rota').replace(/^\/+/, '');
    u.searchParams.delete('__rota');
    const resto = u.searchParams.toString();
    req.url = '/api/' + rota + (resto ? '?' + resto : '');
  }
  return app(req, res);
};

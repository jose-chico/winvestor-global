// Ponto de entrada da Vercel: todas as rotas /api/* chegam aqui (veja vercel.json).
// A Vercel pode entregar o caminho original como ?__rota=...; aqui ele é restaurado
// para o Express enxergar /api/imoveis, /api/jornadas/3/kyc etc.
// Se o servidor falhar ao iniciar, em vez do "FUNCTION_INVOCATION_FAILED" genérico da Vercel mostramos o motivo (só a mensagem do erro,
// sem variáveis de ambiente), para achar a causa sem precisar abrir os logs.
let app, falhaInicio = null;
try { app = require('../server'); } catch (e) { falhaInicio = e; console.error('Falha ao iniciar a API:', e); }

module.exports = (req, res) => {
  if (falhaInicio) {
    res.statusCode = 500; res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ erro: 'falha_ao_iniciar', motivo: String(falhaInicio && falhaInicio.message || falhaInicio).slice(0, 400), onde: String(falhaInicio && falhaInicio.stack || '').split('\n').slice(1, 4).map(l => l.trim().replace(/^at /, '')).join(' | ').slice(0, 500) }));
  }
  const u = new URL(req.url, 'http://local');
  if (u.searchParams.has('__rota')) {
    const rota = u.searchParams.get('__rota').replace(/^\/+/, '');
    u.searchParams.delete('__rota');
    const resto = u.searchParams.toString();
    req.url = '/api/' + rota + (resto ? '?' + resto : '');
  }
  return app(req, res);
};

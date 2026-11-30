// Testes de ponta a ponta da API (node --test). Usa uma pasta de dados temporária.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'winv-'));
fs.copyFileSync(path.join(__dirname, '..', 'data', 'imoveis.json'), path.join(tmp, 'imoveis.json'));
process.env.DADOS_DIR = tmp;
process.env.LATENCIA_MS = '0';
const app = require('../server');

let srv, base;
before(() => new Promise(r => { srv = app.listen(0, () => { base = `http://127.0.0.1:${srv.address().port}`; r(); }); }));
after(async () => { srv.close(); await require('../src/db').fechar(); fs.rmSync(tmp, { recursive: true, force: true }); });

const chamar = async (metodo, rota, corpo, token) => {
  const r = await fetch(base + rota, { method: metodo, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
  return { status: r.status, json: await r.json() };
};

test('saúde lista as camadas simuladas', async () => {
  const { status, json } = await chamar('GET', '/api/saude');
  assert.equal(status, 200); assert.ok(json.camadas.length >= 7); assert.ok(json.camadas.every(c => c.simulado));
});

test('imóveis e filtros', async () => {
  const todos = (await chamar('GET', '/api/imoveis')).json;
  assert.ok(todos.total > 0);
  const golfo = (await chamar('GET', '/api/imoveis?regiao=golfo')).json;
  assert.ok(golfo.imoveis.every(i => i.regiao === 'golfo'));
  const forte = (await chamar('GET', '/api/imoveis?moedaForte=true&rentMin=8')).json;
  assert.ok(forte.imoveis.every(i => i.moedaForte && i.rentabilidade >= 8));
  assert.equal((await chamar('GET', '/api/imoveis/9999')).status, 404);
});

test('cotações simuladas', async () => {
  const { json } = await chamar('GET', '/api/cotacoes');
  assert.ok(json.cotacoes.USDBRL.valor > 4);
});

let token;
test('cadastro, login e validações', async () => {
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'A', email: 'x', senha: '123456' })).status, 400);
  const c = await chamar('POST', '/api/auth/cadastro', { nome: 'Maria Souza', email: 'maria@exemplo.com', senha: 'segredo1', pais: 'Portugal' });
  assert.equal(c.status, 201); assert.ok(c.json.token); assert.equal(c.json.usuario.senhaHash, undefined);
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'M', email: 'maria@exemplo.com', senha: 'segredo1' })).status, 409);
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'maria@exemplo.com', senha: 'errada' })).status, 401);
  const l = await chamar('POST', '/api/auth/login', { email: 'MARIA@exemplo.com', senha: 'segredo1' });
  assert.equal(l.status, 200); token = l.json.token;
  assert.equal((await chamar('GET', '/api/auth/eu', null, token)).json.usuario.nome, 'Maria Souza');
  assert.equal((await chamar('GET', '/api/auth/eu')).status, 401);
});

test('favoritos', async () => {
  await chamar('PUT', '/api/favoritos/1', null, token);
  assert.deepEqual((await chamar('GET', '/api/favoritos', null, token)).json.favoritos, [1]);
  await chamar('DELETE', '/api/favoritos/1', null, token);
  assert.deepEqual((await chamar('GET', '/api/favoritos', null, token)).json.favoritos, []);
});

test('jornada completa: identidade → due diligence → deal room → escrow → cartório', async () => {
  const j0 = (await chamar('POST', '/api/jornadas', { imovelId: 1, modo: 'comprar' }, token)).json.jornada;
  assert.equal(j0.etapaAtual, 'kyc');
  // não pula etapas
  assert.equal((await chamar('POST', `/api/jornadas/${j0.id}/due-diligence`, null, token)).status, 409);
  const k = (await chamar('POST', `/api/jornadas/${j0.id}/kyc`, { nome: 'Maria Souza', email: 'maria@exemplo.com', pais: 'Portugal' }, token)).json.jornada;
  assert.ok(k.kyc.aprovado); assert.equal(k.etapaAtual, 'dd');
  const d = (await chamar('POST', `/api/jornadas/${j0.id}/due-diligence`, null, token)).json.jornada;
  assert.equal(d.dd.certidoes.length, 6); assert.equal(d.etapaAtual, 'deal');
  const baixo = Math.round(d.pedidoUSD * 0.9);
  const p = (await chamar('POST', `/api/jornadas/${j0.id}/propostas`, { valorUSD: baixo, condicao: 'financiado' }, token)).json.jornada;
  assert.equal(p.propostas.length, 2); assert.equal(p.propostas[1].autor, 'vendedor');
  assert.ok(p.propostas[1].valorUSD > baixo && p.propostas[1].valorUSD <= p.pedidoUSD);
  const a = (await chamar('POST', `/api/jornadas/${j0.id}/aceitar`, null, token)).json.jornada;
  assert.equal(a.acordo.valorUSD, p.propostas[1].valorUSD); assert.equal(a.assinatura.padrao, 'ICP-Brasil');
  const e = (await chamar('POST', `/api/jornadas/${j0.id}/escrow`, null, token)).json.jornada;
  assert.deepEqual(e.escrow.marcos.map(m => m.status), ['liberado', 'protegido', 'protegido']);
  const c = (await chamar('POST', `/api/jornadas/${j0.id}/cartorio`, null, token)).json.jornada;
  assert.match(c.cartorio.protocolo, /^ONR-\d{4}-\d{6}$/); assert.match(c.trilha, /^[0-9a-f]{64}$/);
  assert.ok(c.escrow.marcos.every(m => m.status === 'liberado')); assert.equal(c.etapaAtual, 'concluida');
  // a identidade validada vale para a próxima jornada
  const j2 = (await chamar('POST', '/api/jornadas', { imovelId: 2, modo: 'investir' }, token)).json.jornada;
  assert.equal(j2.etapaAtual, 'dd');
});

test('KYC reprovado na demonstração', async () => {
  const t2 = (await chamar('POST', '/api/auth/cadastro', { nome: 'Teste', email: 'x@reprova.teste', senha: 'segredo1' })).json.token;
  const j = (await chamar('POST', '/api/jornadas', { imovelId: 1 }, t2)).json.jornada;
  const k = (await chamar('POST', `/api/jornadas/${j.id}/kyc`, {}, t2)).json.jornada;
  assert.equal(k.kyc.aprovado, false); assert.equal(k.etapaAtual, 'kyc');
});

test('anunciante cadastra e aprova anúncio; investidor não pode anunciar', async () => {
  assert.equal((await chamar('POST', '/api/anuncios', { tipo: 'Casa' }, token)).status, 403);
  const ta = (await chamar('POST', '/api/auth/cadastro', { nome: 'Imob X', email: 'imob@exemplo.com', senha: 'segredo1', perfil: 'anunciante' })).json.token;
  const ruim = { frente: 'compra', categoria: 'rural', subcategoria: 'apartamentos', tipo: 'Apartamento', cidade: 'Lisboa', pais: 'Portugal', regiao: 'europa', lat: 38.72, lng: -9.14, precoBRL: 1, titulo: 'x' };
  assert.equal((await chamar('POST', '/api/anuncios', ruim, ta)).json.erro, 'taxonomia_invalida');
  const novo = { frente: 'compra', categoria: 'residencial', subcategoria: 'apartamentos', tipo: 'Apartamento', cidade: 'Lisboa', pais: 'Portugal', regiao: 'europa', lat: 38.72, lng: -9.14, precoBRL: 3200000, rentabilidade: 6.1, titulo: 'Apartamento no Chiado' };
  const a = (await chamar('POST', '/api/anuncios', novo, ta)).json.anuncio;
  assert.equal(a.status, 'em_analise');
  assert.equal((await chamar('GET', `/api/imoveis/${a.id}`)).status, 404);
  await chamar('POST', `/api/anuncios/${a.id}/aprovar`, null, ta);
  const pub = await chamar('GET', `/api/imoveis/${a.id}`);
  assert.equal(pub.status, 200); assert.equal(pub.json.imovel.selo, 'auditado'); assert.equal(pub.json.imovel.subcategoria, 'apartamentos');
});

test('taxonomia: 2 frentes, 7 categorias, filtros e moedas só BRL/USD/EUR', async () => {
  const tx = (await chamar('GET', '/api/taxonomia')).json;
  assert.deepEqual(tx.frentes.map(f => f.id), ['compra', 'investimento']);
  assert.equal(tx.frentes.reduce((n, f) => n + f.categorias.length, 0), 7);
  assert.deepEqual(tx.moedas, ['BRL', 'USD', 'EUR']);
  const inv = (await chamar('GET', '/api/imoveis?frente=investimento')).json.imoveis;
  assert.ok(inv.length > 0 && inv.every(i => i.frente === 'investimento'));
  const res = (await chamar('GET', '/api/imoveis?categoria=residencial&selo=ouro')).json.imoveis;
  assert.ok(res.every(i => i.categoria === 'residencial' && i.selo === 'ouro'));
  const c = (await chamar('GET', '/api/cotacoes')).json.cotacoes;
  assert.deepEqual(Object.keys(c).sort(), ['EURBRL', 'EURUSD', 'USDBRL']);
});

test('interesses (leads)', async () => {
  assert.equal((await chamar('POST', '/api/interesses', { tipo: 'mapear_demanda' })).status, 400);
  assert.equal((await chamar('POST', '/api/interesses', { tipo: 'mapear_demanda', email: 'lead@exemplo.com' })).status, 201);
});

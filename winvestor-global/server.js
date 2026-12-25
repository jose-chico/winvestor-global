// Winvestor.Global — API do MVP (provedores simulados)
// npm install && npm start  →  http://localhost:3000  (site + API no mesmo endereço)
const path = require('path');
// lê o arquivo .env, se existir (Node 20.12+ / 21.7+)
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch (_) { /* sem .env: usa os padrões */ }
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const prov = require('./src/provedores');

const app = express();
const PORTA = Number(process.env.PORTA || process.env.PORT || 3000);
const SITE_DIR = process.env.SITE_DIR || path.join(__dirname, 'public');
const armazenamento = require('./src/db');
const crypto = require('crypto');
// segredo do login: use JWT_SEGREDO nas variáveis da Vercel; sem ele, deriva um do endereço do banco
if (!process.env.JWT_SEGREDO && (process.env.DATABASE_URL || process.env.POSTGRES_URL)) process.env.JWT_SEGREDO = crypto.createHash('sha256').update(process.env.DATABASE_URL || process.env.POSTGRES_URL).digest('hex');

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGEM ? process.env.CORS_ORIGEM.split(',') : true }));
app.use(express.json({ limit: '4mb' }));
app.use(require('./src/auth').lerUsuario);

app.get('/api/saude', async (req, res) => { const r = { ok: true, versao: require('./package.json').version, modo: 'mvp', armazenamento: armazenamento.tipo, camadas: prov.situacao() }; if (req.query.db) { r.diagnostico = await armazenamento.diagnostico(); if (r.diagnostico.banco === 'falhou') r.ok = false; } res.json(r); });
app.get('/api/cotacoes', async (_req, res, next) => { try { res.json(await prov.cambio.cotacoes()); } catch (e) { next(e); } });
// Lista de Tipos de Imóveis: frentes, 5 categorias (grupos → subtipos), estágio de obra, mobiliário, selos e moedas
app.get('/api/taxonomia', (_req, res) => {
  const tx = require('./src/taxonomia');
  res.json({ frentes: tx.FRENTES.map(f => ({ id: f.id, nome: f.nome, descricao: f.descricao })), categorias: tx.CATEGORIAS, status: tx.STATUS, mobiliario: tx.MOBILIARIO, comMobiliario: tx.COM_MOBILIARIO, selos: tx.SELOS, moedas: tx.MOEDAS });
});
// cada requisição das rotas abaixo recebe req.store (banco)
for (const p of ['/api/auth', '/api/imoveis', '/api/favoritos', '/api/interesses', '/api/anuncios', '/api/jornadas', '/api/governanca', '/api/dataroom', '/api/demandas', '/api/parceiros', '/api/integracoes', '/api/originacao', '/api/irdesk', '/api/insights']) app.use(p, armazenamento.middleware);
app.use('/api/auth', require('./src/rotas/auth'));
app.use('/api/imoveis', require('./src/rotas/imoveis'));
app.use('/api/favoritos', require('./src/rotas/favoritos'));
app.use('/api/interesses', require('./src/rotas/interesses'));
app.use('/api/demandas', require('./src/rotas/demandas'));
app.use('/api/parceiros', require('./src/rotas/parceiros'));
app.use('/api/integracoes', require('./src/rotas/integracoes'));
app.use('/api/anuncios', require('./src/rotas/anuncios'));
app.use('/api/jornadas', require('./src/rotas/jornadas'));
app.use('/api/governanca', require('./src/rotas/governanca'));
app.use('/api/dataroom', require('./src/rotas/dataroom'));
app.use('/api/financiamento', require('./src/rotas/financiamento'));
app.use('/api/originacao', require('./src/rotas/originacao'));
app.use('/api/irdesk', require('./src/rotas/irdesk'));
app.use('/api/insights', require('./src/rotas/insights'));
app.use('/api', (_req, res) => res.status(404).json({ erro: 'rota_nao_encontrada', mensagem: 'Rota não encontrada.' }));

// serve o site localmente (na Vercel, a pasta public/ é servida direto pela CDN)
if (fs.existsSync(SITE_DIR)) app.use(express.static(SITE_DIR, { extensions: ['html'] }));

// tratador central de erros
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'json_invalido', mensagem: 'Corpo da requisição inválido.' });
  console.error(err);
  res.status(500).json({ erro: 'erro_interno', mensagem: 'Erro interno no servidor.' });
});

if (require.main === module) {
  // grava o que estiver pendente antes de desligar
  const desligar = () => { armazenamento.fechar().finally(() => process.exit(0)); };
  process.on('SIGINT', desligar); process.on('SIGTERM', desligar);
  app.listen(PORTA, () => {
    console.log(`Winvestor API (MVP) rodando em http://localhost:${PORTA}`);
    console.log(fs.existsSync(SITE_DIR) ? `Site servido de ${SITE_DIR}` : 'Site não encontrado — só a API está ativa.');
  });
}
module.exports = app;

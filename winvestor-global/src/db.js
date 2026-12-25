// Armazenamento da Winvestor.
//  • Com DATABASE_URL (ou POSTGRES_URL): PostgreSQL — usado na Vercel (Neon / Vercel Postgres).
//  • Sem banco, localmente: arquivo data/db.json.
//  • Sem banco, na Vercel: pasta temporária (os dados somem quando a função reinicia) — só para não quebrar.
//
// Cada requisição recebe req.store com { db, imoveis, salvar(), proximoId() }.
// No Postgres, toda requisição que grava (POST/PUT/DELETE) roda numa transação com trava,
// então duas pessoas usando ao mesmo tempo não sobrescrevem os dados uma da outra.
const fs = require('fs');
const path = require('path');
const os = require('os');

const SEMENTE_IMOVEIS = require('../data/imoveis.json');
const TX = require('./taxonomia');
const VAZIO = () => ({ usuarios: [], favoritos: [], interesses: [], jornadas: [], anuncios: [], ndas: [], lois: [], demandas: [], parceiros: [], solicitacoes: [], redefinicoes: [], insights: [], seq: {} });
const URL_BANCO = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const NA_VERCEL = !!process.env.VERCEL;
const copia = o => JSON.parse(JSON.stringify(o));

// Migração: imóveis gravados antes da taxonomia ganham Frente / Categoria / Subcategoria / Situação / Selo / UF
// a partir da semente (vale para o banco da Vercel, que só recebe a semente na primeira vez).
const CAMPOS_TAXONOMIA = ['frente', 'categoria', 'subcategoria', 'situacao', 'selo', 'uf'];
function migrarImoveis(lista) {
  // imóveis de demonstração novos da semente (ex.: Índia) entram também em bancos já existentes
  SEMENTE_IMOVEIS.forEach(sem => { if (lista && !sem.anuncianteId && !lista.some(x => x.id === sem.id)) lista.push(copia(sem)); });
  (lista || []).forEach(im => {
    if (im.frente) return;
    const sem = SEMENTE_IMOVEIS.find(x => x.id === im.id && !im.anuncianteId);
    if (sem) CAMPOS_TAXONOMIA.forEach(k => { if (im[k] === undefined) im[k] = sem[k]; });
  });
  // Lista de Tipos de Imóveis (5 categorias): os imóveis de exemplo recebem os tipos novos da semente…
  const atual = id => TX.CATEGORIAS.some(c => c.subcategorias.some(x => x.id === id));
  (lista || []).forEach(im => {
    if (im.anuncianteId || atual(im.subcategoria)) return;
    const sem = SEMENTE_IMOVEIS.find(x => x.id === im.id);
    if (sem) ['categoria', 'subcategoria', 'situacao', 'mobiliario'].forEach(k => { if (sem[k] !== undefined) im[k] = sem[k]; });
  });
  // …e os demais (anúncios e rascunhos) são convertidos pelo mapa de equivalência
  (lista || []).forEach(im => { TX.migrar(im); if (im.dados) TX.migrar(im.dados); });
  return lista;
}

function criarStore(estado, gravar) {
  migrarImoveis(estado.imoveis);
  ((estado.db && estado.db.anuncios) || []).forEach(a => { TX.migrar(a); if (a.dados) TX.migrar(a.dados); });
  const s = {
    db: { ...VAZIO(), ...estado.db },
    imoveis: estado.imoveis,
    async salvar() { await gravar(s); },
    proximoId(colecao) { s.db.seq[colecao] = (s.db.seq[colecao] || 0) + 1; return s.db.seq[colecao]; }
  };
  return s;
}

// ---------------- arquivo JSON (local) ----------------
function backendArquivo() {
  const pasta = process.env.DADOS_DIR || (NA_VERCEL ? path.join(os.tmpdir(), 'winvestor') : path.join(__dirname, '..', 'data'));
  fs.mkdirSync(pasta, { recursive: true });
  const arqDb = path.join(pasta, 'db.json'), arqIm = path.join(pasta, 'imoveis-atual.json');
  let cache = null;
  const ler = () => {
    if (!cache) cache = {
      db: fs.existsSync(arqDb) ? JSON.parse(fs.readFileSync(arqDb, 'utf8')) : VAZIO(),
      imoveis: fs.existsSync(arqIm) ? JSON.parse(fs.readFileSync(arqIm, 'utf8')) : copia(SEMENTE_IMOVEIS)
    };
    return cache;
  };
  const gravar = s => {
    cache = { db: s.db, imoveis: s.imoveis };
    fs.writeFileSync(arqDb, JSON.stringify(s.db, null, 2));
    fs.writeFileSync(arqIm, JSON.stringify(s.imoveis, null, 2));
  };
  return {
    tipo: NA_VERCEL ? 'temporario' : 'arquivo',
    middleware(req, _res, next) {
      // um único objeto em memória (processo único local); salvar grava no disco
      const c = ler();
      req.store = criarStore(c, gravar);
      req.store.db = c.db; req.store.imoveis = c.imoveis;
      next();
    },
    async fechar() {},
    async diagnostico() { return { banco: 'arquivo' }; }
  };
}

// ---------------- PostgreSQL ----------------
function backendPostgres() {
  const { Pool } = require('pg');
  const local = /localhost|127\.0\.0\.1/.test(URL_BANCO);
  const pool = new Pool({ connectionString: URL_BANCO, max: 5, ssl: local ? false : { rejectUnauthorized: false } });
  let pronto = null;
  const preparar = () => pronto || (pronto = (async () => {
    await pool.query(`CREATE TABLE IF NOT EXISTS winvestor_estado (chave text PRIMARY KEY, valor jsonb NOT NULL, atualizado_em timestamptz NOT NULL DEFAULT now())`);
    await pool.query(`INSERT INTO winvestor_estado (chave, valor) VALUES ('db', $1), ('imoveis', $2) ON CONFLICT (chave) DO NOTHING`,
      [JSON.stringify(VAZIO()), JSON.stringify(SEMENTE_IMOVEIS)]);
  })().catch(e => { pronto = null; throw e; }));

  // Economia de transferência (a Neon cobra/limita o tráfego de saída): visitantes anônimos que só LEEM
  // reaproveitam uma cópia do estado guardada em memória por poucos segundos, em vez de baixar o banco inteiro
  // (fotos incluídas) a cada clique. Qualquer gravação nesta instância descarta a cópia; quem está logado sempre lê o banco.
  const TTL_LEITURA = Number(process.env.CACHE_LEITURA_MS || 15000);
  let memo = null;
  return {
    tipo: 'postgres',
    async middleware(req, res, next) {
      let cliente;
      try {
        const grava = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
        const anonimo = !grava && !req.headers.authorization;
        if (anonimo && TTL_LEITURA > 0 && memo && Date.now() - memo.t < TTL_LEITURA) {
          const e = structuredClone(memo.estado);
          req.store = criarStore(e, async () => { throw new Error('Gravação em requisição de leitura'); });
          return next();
        }
        await preparar();
        cliente = await pool.connect();
        if (grava) memo = null;
        let emTransacao = false;
        if (grava) { await cliente.query('BEGIN'); emTransacao = true; }
        const r = await cliente.query(`SELECT chave, valor FROM winvestor_estado WHERE chave IN ('db', 'imoveis')${grava ? ' FOR UPDATE' : ''}`);
        const estado = Object.fromEntries(r.rows.map(x => [x.chave, x.valor]));
        if (anonimo && TTL_LEITURA > 0) memo = { t: Date.now(), estado: structuredClone(estado) };
        req.store = criarStore(estado, async s => {
          if (!emTransacao) throw new Error('Gravação fora de transação');
          memo = null;
          await cliente.query(`UPDATE winvestor_estado SET valor = $2, atualizado_em = now() WHERE chave = $1`, ['db', JSON.stringify(s.db)]);
          await cliente.query(`UPDATE winvestor_estado SET valor = $2, atualizado_em = now() WHERE chave = $1`, ['imoveis', JSON.stringify(s.imoveis)]);
          await cliente.query('COMMIT'); emTransacao = false;
          if (grava) { await cliente.query('BEGIN'); emTransacao = true; }   // permite um segundo salvar na mesma requisição
        });
        let liberado = false;
        const liberar = async () => {
          if (liberado) return; liberado = true;
          try { if (emTransacao) await cliente.query('ROLLBACK'); } catch (_) { /* ignora */ }
          cliente.release();
        };
        res.on('finish', liberar); res.on('close', liberar);
        next();
      } catch (e) {
        if (cliente) { try { await cliente.query('ROLLBACK'); } catch (_) { /* ok */ } cliente.release(); }
        next(e);
      }
    },
    async fechar() { await pool.end(); },
    // teste ativo do banco (usado em /api/saude?db=1): devolve só a mensagem, sem endereço nem senha
    async diagnostico() {
      try { await preparar(); const r = await pool.query('SELECT count(*)::int AS n FROM winvestor_estado'); return { banco: 'ok', linhas: r.rows[0].n }; }
      catch (e) { return { banco: 'falhou', codigo: e.code || null, motivo: String(e.message || e).replace(/[a-z]+:\/\/\S+/gi, '[url]').slice(0, 300) }; }
    }
  };
}

const backend = URL_BANCO ? backendPostgres() : backendArquivo();
module.exports = { middleware: (req, res, next) => backend.middleware(req, res, next), tipo: backend.tipo, fechar: () => backend.fechar(), diagnostico: () => backend.diagnostico() };

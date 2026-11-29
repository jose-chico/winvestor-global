# Winvestor.Global — site + API do MVP

Este repositório tem **o site e a API juntos**, prontos para a **Vercel** via Git:

```
public/        → o site (globo, mapa, jornada). A Vercel serve direto pela CDN.
server.js      → a API em Express
api/index.js   → porta de entrada da API na Vercel (todas as rotas /api/*)
vercel.json    → diz à Vercel: site em public/, API em api/
src/           → rotas, login, banco e provedores simulados de cada camada
data/          → imoveis.json (vitrine inicial)
test/          → testes automáticos (npm test)
```

## Subir na Vercel (passo a passo)

1. **Substitua o conteúdo do seu repositório** por estes arquivos. Os arquivos antigos do site
   que estavam na raiz (`index.html`, `style.css`, `script.js`…) agora moram em `public/`,
   então apague os da raiz.
2. **Crie o banco:** no painel da Vercel, abra o projeto → **Storage** → **Create Database** →
   **Neon (Postgres)** → plano gratuito → **Connect** ao projeto.
   A Vercel cria a variável `DATABASE_URL` sozinha.
3. **Crie o segredo do login:** **Settings → Environment Variables** → adicione
   `JWT_SEGREDO` com um texto longo e aleatório (por exemplo, 40 letras e números).
4. **Configuração da Vercel:** já vem no `vercel.json` (site em `public/`, API em `api/index.js`).
   Não precisa mexer em *Framework Preset*, *Build Command* nem *Output Directory*.
5. **Envie pelo Git:**
   ```bash
   git add -A
   git commit -m "Site + API do MVP com banco Postgres"
   git push
   ```
   A Vercel publica sozinha. Se o push foi antes do passo 2, clique em **Redeploy**.
6. **Teste:** abra `https://SEU-SITE.vercel.app/api/saude`. Deve aparecer
   `"armazenamento":"postgres"`. Se aparecer `"temporario"`, o banco não está conectado
   (o site funciona, mas contas e favoritos somem de tempos em tempos).

**Se `/api/saude` der 404:** o deploy ainda é o antigo ou falhou. Em **Deployments**, confira se o último
deploy tem o seu commit mais recente e status *Ready*; se tiver erro, abra o log de build.

A tabela do banco é criada sozinha no primeiro acesso, com os imóveis de `data/imoveis.json`.

## Rodar no seu computador

Requisito: **Node.js 22**.

```bash
npm install
npm start
```

Abra **http://localhost:3000**. Sem `DATABASE_URL`, os dados ficam em `data/db.json`.
Para usar o mesmo banco da Vercel localmente: `vercel env pull .env` (com a Vercel CLI).

- Abrindo `public/index.html` direto (sem o servidor), o site continua funcionando em modo
  demonstração, com os dados locais.
- Com o servidor rodando, o site detecta a API sozinho e passa a usar os dados dela.

Testes automáticos: `npm test` (jornada completa, login, filtros, favoritos, anúncios).

## O que está simulado e por quem será substituído

| Camada | Provedor hoje | Fornecedores reais (Matriz da diretoria) |
|---|---|---|
| 2 · Câmbio | `cambio.mock.js` | Banco Central (PTAX), Wise, CurrencyLayer |
| 4 · IA / Match Score | `ia.mock.js` | Vertex AI, OpenAI, Anthropic, Pinecone |
| 6 · KYC / AML | `kyc.mock.js` | Idwall, Caf, Unico, Sumsub |
| 7 · Due diligence | `dueDiligence.mock.js` | BigDataCorp, DataJud, Infosimples, ONR/CNIB |
| 8 · Assinatura digital | `assinatura.mock.js` | Clicksign, ZapSign, DocuSign, D4Sign |
| 9 · Escrow e split | `pagamentos.mock.js` | Qi Tech, Celcoin, Stark Bank, Dock, Asaas |
| 10 · Cartórios | `cartorio.mock.js` | ONR/SREI, e-Notariado, Docket |

**Para ligar um fornecedor real:**
1. Crie `src/provedores/<camada>.<fornecedor>.js` com as mesmas funções do arquivo `.mock.js`.
   Por exemplo, `kyc.idwall.js` com `verificar()`.
2. Defina a variável de ambiente correspondente. Por exemplo, `PROVEDOR_KYC=idwall`.

`GET /api/saude` mostra qual provedor cada camada está usando.

## Rotas

| Método | Rota | Login | O que faz |
|---|---|---|---|
| GET | `/api/saude` | – | Situação da API e das camadas |
| GET | `/api/cotacoes` | – | Cotações (USD, EUR, GBP, JPY em BRL) |
| GET | `/api/imoveis` | – | Lista com filtros `regiao`, `tipo`, `finalidade`, `moedaForte`, `matchMin`, `rentMin`, `q` |
| GET | `/api/imoveis/:id` | – | Detalhe do imóvel |
| POST | `/api/auth/cadastro` | – | `{ nome, email, senha, perfil: investidor\|anunciante, pais }` → token |
| POST | `/api/auth/login` | – | `{ email, senha }` → token |
| GET | `/api/auth/eu` | ✔ | Usuário logado |
| GET / PUT / DELETE | `/api/favoritos[/:imovelId]` | ✔ | Imóveis salvos |
| POST | `/api/interesses` | – | Leads: `comprar`, `investir`, `simular`, `mapear_demanda`, `anunciar` |
| GET / POST | `/api/anuncios` | anunciante | Anúncios do anunciante (entram "em análise") |
| POST | `/api/anuncios/:id/aprovar` | anunciante | Simula a aprovação do Filtro de Confiança |
| POST | `/api/jornadas` | ✔ | Abre a jornada `{ imovelId, modo }` |
| GET | `/api/jornadas[/:id]` | ✔ | Jornadas do usuário |
| POST | `/api/jornadas/:id/kyc` | ✔ | Passo 1 · Identidade |
| POST | `/api/jornadas/:id/due-diligence` | ✔ | Passo 2 · Certidões |
| POST | `/api/jornadas/:id/propostas` | ✔ | Passo 3 · Proposta `{ valorUSD, condicao }`; o vendedor responde |
| POST | `/api/jornadas/:id/aceitar` | ✔ | Aceita a contraproposta e assina (ICP-Brasil simulado) |
| POST | `/api/jornadas/:id/escrow` | ✔ | Passo 4 · Conta garantia, libera o 1º marco |
| POST | `/api/jornadas/:id/cartorio` | ✔ | Passo 5 · Protocolo, libera os marcos e gera a trilha SHA-256 |

Para chamar as rotas com login, envie o cabeçalho `Authorization: Bearer <token>`.
A jornada não deixa pular etapas: uma etapa fora de ordem recebe o erro `409`.

**Dica para a apresentação:** um e-mail terminado em `@reprova.teste` faz o KYC reprovar.
Serve para mostrar o compliance barrando alguém.

## Dados

- **Na Vercel (Postgres):** tudo fica na tabela `winvestor_estado`. Para zerar a demonstração,
  rode no console SQL do Neon: `DELETE FROM winvestor_estado;` (ela é recriada no próximo acesso).
- **Local:** `data/db.json` (usuários, favoritos, jornadas, leads) e `data/imoveis-atual.json`.
  Apague os dois para zerar.
- `data/imoveis.json` é a vitrine inicial. Pode editar à vontade.

Cada gravação roda numa transação com trava, então várias pessoas podem usar ao mesmo tempo
sem perder dados. As senhas são guardadas com hash (bcrypt) e o login usa token JWT.
Quando o sistema crescer, o próximo passo é separar em tabelas próprias (usuários, imóveis,
jornadas) com PostGIS para a Camada 1. As rotas não mudam.

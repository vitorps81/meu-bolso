# MeuBolso — Controle de Gastos Pessoais

Aplicação web Full Stack para registrar **receitas** e **despesas**, organizá-las por **categorias** e acompanhar o **saldo** em um dashboard com gráficos. Também consulta **cotações de moedas** (Dólar, Euro e Bitcoin) e converte valores usando a **AwesomeAPI**.

Projeto Final da disciplina de Programação Full Stack.

## Integrante

- Vítor Saraiva de Souza

## Telas

| Tela | Rota | Descrição |
| --- | --- | --- |
| Login | `/login` | Entrada com e-mail e senha |
| Cadastro | `/cadastro` | Criação de conta |
| Dashboard | `/dashboard` | Saldo, receitas, despesas, gráficos, últimos lançamentos, cotações e conversor |
| Lançamentos | `/lancamentos` | CRUD de lançamentos, filtros (mês, tipo, categoria, busca) e gerenciamento de categorias |
| Perfil | `/perfil` | Alterar nome e senha, sair |

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Front-end | React + Vite |
| Estilização | CSS + Bootstrap 5 |
| Navegação | React Router |
| Back-end | Node.js + Express (API REST) |
| Banco de dados | PostgreSQL (Supabase) |
| Autenticação | Supabase Auth (JWT) |
| Requisições | Fetch API |
| Gráficos | Recharts |
| API externa | [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas) |
| Deploy | Vercel (front) + Render (back) |
| Versionamento | Git + GitHub |

## Como atende aos requisitos da disciplina

| Requisito | Onde está |
| --- | --- |
| Frontend com framework moderno | React + Vite (`frontend/`) |
| Backend com API REST | Express (`backend/`) |
| CRUD | Lançamentos e categorias (`transactionController.js`, `categoryController.js`) |
| Banco de dados | PostgreSQL no Supabase (`database/schema.sql`) |
| Requisições assíncronas | `fetch` com `async/await` em `frontend/src/services/api.js` |
| Autenticação | Supabase Auth no front; o backend valida o token JWT em `authMiddleware.js` |
| API externa | AwesomeAPI em `backend/src/services/currencyService.js` |
| Deploy | Vercel + Render |

## Como funciona (fluxo)

1. O usuário faz login pelo **Supabase Auth** e recebe um token JWT.
2. O frontend chama a API do backend com `Authorization: Bearer <token>`.
3. O `authMiddleware` confirma o token no Supabase e identifica o usuário.
4. Os controllers gravam/consultam o PostgreSQL **sempre filtrando pelo `user_id`** do token.
5. Para cotações, o backend consulta a AwesomeAPI (com cache de 60 s) e repassa ao frontend.

## Estrutura

```
meubolso/
├── frontend/   # React + Vite
├── backend/    # Node + Express
├── database/   # schema.sql
└── README.md
```

## Endpoints da API

Todas as rotas `/api/*` exigem o header `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/` | Status da API (pública) |
| GET | `/api/transactions` | Lista lançamentos (filtros: `month=AAAA-MM`, `type`, `category_id`, `search`) |
| GET | `/api/transactions/summary` | Totais, despesas por categoria, resumo mensal e últimos lançamentos |
| POST | `/api/transactions` | Cria lançamento |
| PUT | `/api/transactions/:id` | Altera lançamento |
| DELETE | `/api/transactions/:id` | Exclui lançamento |
| GET | `/api/categories` | Lista categorias (cria as padrão no 1º acesso) |
| POST | `/api/categories` | Cria categoria |
| PUT | `/api/categories/:id` | Altera categoria |
| DELETE | `/api/categories/:id` | Exclui categoria |
| GET | `/api/currency/quotes` | Cotações USD, EUR e BTC em BRL |
| GET | `/api/currency/convert?from=BRL&to=USD&amount=100` | Converte valores entre moedas |

Exemplo de corpo para `POST /api/transactions`:

```json
{
  "description": "Mercado",
  "amount": 150.5,
  "type": "expense",
  "date": "2026-11-25",
  "category_id": "uuid-da-categoria"
}
```

## Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) 20 ou superior
- Git
- Conta gratuita no [Supabase](https://supabase.com)

### 1. Configurar o Supabase

1. Crie um projeto no Supabase.
2. Abra **SQL Editor**, cole o conteúdo de `database/schema.sql` e execute.
3. Em **Project Settings → API**, copie: a **Project URL**, a chave **anon public** e a chave **service_role**.
4. _(Recomendado para testes)_ Em **Authentication → Providers → Email**, desative **Confirm email** para poder entrar logo após o cadastro.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # no Windows: copy .env.example .env
# edite o .env com a URL do Supabase e a service_role key
npm run dev
```

A API sobe em `http://localhost:3333`.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # no Windows: copy .env.example .env
# edite o .env com a URL do Supabase e a anon key
npm run dev
```

Acesse `http://localhost:5173`.

## Variáveis de ambiente

**backend/.env**

| Variável | Descrição |
| --- | --- |
| `PORT` | Porta da API (padrão 3333) |
| `FRONTEND_URL` | Origem(ns) permitida(s) no CORS, separadas por vírgula |
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave secreta service_role (**nunca** no frontend/GitHub) |

**frontend/.env**

| Variável | Descrição |
| --- | --- |
| `VITE_API_URL` | URL do backend |
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave anon public |

## Deploy

- **Frontend (Vercel):** pasta raiz `frontend`, com as 3 variáveis `VITE_*`. O arquivo `vercel.json` já cuida das rotas do React Router.
- **Backend (Render):** pasta raiz `backend`, build `npm install`, start `npm start`, com as variáveis do backend. Em `FRONTEND_URL`, coloque a URL da Vercel.

> No plano gratuito do Render a API "dorme" após alguns minutos sem uso; a primeira requisição pode demorar cerca de 1 minuto.

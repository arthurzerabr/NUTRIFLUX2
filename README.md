# NutriFlux 🥗

SaaS de consultoria nutricional com IA — Landing Page + Dashboard + Backend + Pagamentos.

## Estrutura do projeto

```
nutriflux/
├── backend/                    ← API Node.js + Express + Prisma
│   ├── src/
│   │   ├── server.js           ← Entrada principal
│   │   ├── config/
│   │   │   └── prisma.js       ← Cliente do banco
│   │   ├── middleware/
│   │   │   ├── auth.js         ← JWT + controle de plano
│   │   │   └── errorHandler.js
│   │   └── routes/
│   │       ├── auth.js         ← Register / Login / Refresh / Logout
│   │       ├── ai.js           ← Chat com IA + histórico
│   │       ├── profile.js      ← Perfil nutricional + macros
│   │       ├── meals.js        ← Registro de refeições
│   │       ├── goals.js        ← Metas do usuário
│   │       └── stripe.js       ← Checkout + Webhook + Portal
│   ├── prisma/
│   │   ├── schema.prisma       ← Modelos do banco
│   │   └── seed.js             ← Dados de teste
│   ├── .env.example            ← Variáveis necessárias
│   ├── Dockerfile
│   └── railway.toml
│
├── frontend/                   ← React + Vite
│   ├── src/
│   │   ├── main.jsx            ← Entrada React
│   │   ├── App.jsx             ← Rotas
│   │   ├── index.css           ← Estilos globais
│   │   ├── hooks/
│   │   │   └── useAuth.jsx     ← Context de autenticação
│   │   ├── services/
│   │   │   └── api.js          ← Fetch wrapper com refresh token
│   │   └── pages/
│   │       ├── LandingPage.jsx ← Página inicial pública
│   │       ├── LoginPage.jsx
│   │       ├── RegisterPage.jsx
│   │       └── Dashboard.jsx   ← App completo (overview, chat, refeições, metas, perfil, plano)
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json
│   └── .env.example
│
├── .github/
│   └── workflows/
│       └── deploy.yml          ← CI/CD automático
├── docker-compose.yml          ← Ambiente local completo
└── README.md                   ← Este arquivo
```

---

## Como obter todas as chaves de API

### 1. ANTHROPIC_API_KEY (IA de nutrição)
1. Acesse https://console.anthropic.com
2. Faça login ou crie uma conta
3. Vá em **API Keys** no menu lateral
4. Clique em **Create Key**
5. Copie a chave (começa com `sk-ant-...`)
6. ⚠️ Ela aparece UMA VEZ — salve em local seguro

Custo estimado: ~$0.003 por consulta (claude-sonnet). Plano gratuito tem créditos iniciais.

---

### 2. STRIPE_SECRET_KEY + preços (pagamentos)
1. Acesse https://dashboard.stripe.com
2. Crie uma conta (gratuita)
3. **Modo teste** → menu lateral → **Developers → API keys**
4. Copie a **Secret key** (começa com `sk_test_...`)
5. Para criar os produtos:
   - Vá em **Product catalog → Add product**
   - Crie "NutriFlux Pro" → R$49/mês → tipo Recurring
   - Crie "NutriFlux Família" → R$89/mês → tipo Recurring
   - Copie o **Price ID** de cada um (começa com `price_...`)
6. Para o webhook:
   - Vá em **Developers → Webhooks → Add endpoint**
   - URL: `https://SEU-PROJETO.railway.app/api/stripe/webhook`
   - Eventos: `checkout.session.completed`, `invoice.payment_succeeded`, `invoice.payment_failed`, `customer.subscription.deleted`, `customer.subscription.updated`
   - Copie o **Signing secret** (começa com `whsec_...`)

Para ir a produção: troque `sk_test_` por `sk_live_` e repita os passos acima em modo Live.

---

### 3. DATABASE_URL (banco de dados — Railway)
1. Acesse https://railway.app
2. Faça login com GitHub
3. **New Project → Add a Service → Database → PostgreSQL**
4. Clique no banco → aba **Connect**
5. Copie a **Connection URL** completa
   Formato: `postgresql://usuario:senha@host:5432/railway`

Alternativa gratuita: https://supabase.com → New Project → Settings → Database → Connection string (URI)

---

### 4. JWT_SECRET e JWT_REFRESH_SECRET (tokens de segurança)
Não precisa de cadastro. Gere localmente:

```bash
# No terminal (Mac/Linux):
openssl rand -hex 32

# No Windows PowerShell:
[System.Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))

# Online (use apenas para teste):
# https://generate-secret.vercel.app/32
```

Gere dois valores diferentes — um para JWT_SECRET e outro para JWT_REFRESH_SECRET.

---

### 5. RAILWAY_TOKEN (deploy automático via GitHub Actions)
1. Acesse https://railway.app
2. Clique no seu avatar → **Account Settings**
3. Aba **API Tokens → New Token**
4. Dê um nome (ex: "github-actions") e copie o token

---

### 6. VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID (deploy frontend)
1. Acesse https://vercel.com → Settings → Tokens → Create
2. Para Org ID e Project ID, instale a CLI e rode:
```bash
npm install -g vercel
cd frontend
vercel login
vercel link   # vincula o projeto
cat .vercel/project.json   # mostra orgId e projectId
```

---

## Rodando localmente

### Backend
```bash
cd backend
npm install
cp .env.example .env
# preencha o .env com as chaves acima

npx prisma migrate dev --name init
npx prisma generate
npm run db:seed    # cria usuário demo
npm run dev        # http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL=http://localhost:3001

npm run dev        # http://localhost:3000
```

### Conta demo (após seed)
- Email: `demo@nutriflux.com.br`
- Senha: `nutriflux123`

---

## Deploy em produção (resumo)

| Serviço  | O que faz          | Link                        | Custo       |
|----------|--------------------|-----------------------------|-------------|
| Railway  | Backend + Postgres | https://railway.app         | ~$5/mês     |
| Vercel   | Frontend           | https://vercel.com          | Grátis      |
| Stripe   | Pagamentos         | https://dashboard.stripe.com| % da venda  |
| Anthropic| IA de nutrição     | https://console.anthropic.com| Por uso    |

1. Suba o código no GitHub
2. Conecte Railway ao repo → pasta `backend` → adicione PostgreSQL → cole as variáveis
3. Conecte Vercel ao repo → pasta `frontend` → `VITE_API_URL=https://sua-api.railway.app`
4. Configure webhook no Stripe apontando para Railway
5. Adicione secrets no GitHub para CI/CD automático

---

## Variáveis de ambiente — backend/.env

```env
DATABASE_URL="postgresql://..."
JWT_SECRET="gere_com_openssl_rand_hex_32"
JWT_REFRESH_SECRET="outro_valor_gerado"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
ANTHROPIC_API_KEY="sk-ant-..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_PRO_MONTHLY="price_..."
STRIPE_PRICE_FAMILY_MONTHLY="price_..."
PORT=3001
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
AI_RATE_LIMIT_FREE=5
AI_RATE_LIMIT_PRO=200
```

## Variáveis de ambiente — frontend/.env

```env
VITE_API_URL=http://localhost:3001
```

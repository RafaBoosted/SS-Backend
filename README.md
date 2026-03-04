# GestorPro PDV – Backend

API REST construída com **NestJS + TypeScript + Prisma + PostgreSQL**.

## Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

## Setup

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais

# 3. Criar o banco e rodar as migrations
npx prisma migrate dev --name init

# 4. Popular banco com dados de demo
npm run prisma:seed

# 5. Iniciar em desenvolvimento
npm run start:dev
```

## Endpoints principais

| Módulo | Base URL |
|--------|----------|
| Auth | `/api/auth` |
| Dashboard | `/api/dashboard` |
| Produtos | `/api/products` |
| Vendas | `/api/sales` |
| Funcionários | `/api/employees` |
| Finanças | `/api/finances` |
| Câmeras | `/api/cameras` |
| Relatórios | `/api/reports` |
| IA | `/api/ai` |

## Documentação Swagger

Disponível em: `http://localhost:3000/api/docs`

## Credenciais demo (após seed)

```
Email: admin@gestorpro.com.br
Senha: admin123
```

## Estrutura

```
src/
├── main.ts                 # Bootstrap + Swagger
├── app.module.ts           # Módulo raiz
├── prisma/                 # PrismaService (global)
├── common/                 # Guards, decorators, filtros
└── modules/
    ├── auth/               # JWT, login, register
    ├── users/              # Gerenciamento de usuários
    ├── tenants/            # Multi-tenancy
    ├── products/           # Catálogo + código de barras
    ├── sales/              # PDV + controle de estoque
    ├── employees/          # Funcionários
    ├── finances/           # Despesas + DRE
    ├── dashboard/          # KPIs e gráficos
    ├── reports/            # Relatórios analíticos
    ├── cameras/            # CFTV
    └── ai/                 # Assistente IA (OpenAI)
```

## Perfis RBAC

| Role | Acesso |
|------|--------|
| `ADMIN` | Total |
| `MANAGER` | Leitura + escrita (exceto config de tenant e usuários) |
| `CASHIER` | PDV + consulta de produtos |

## Branches

- `main` → produção
- `develop` → integração
- `feature/*` → novas funcionalidades

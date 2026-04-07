# Controle de atividades (Contratos, Atas, Nova licitação)

Sistema web em [Next.js](https://nextjs.org) com **PostgreSQL** ([Prisma](https://www.prisma.io/)), alinhado à planilha de controle gerencial: três módulos (Contratos, Atas, Nova licitação), modo **consulta** e modo **edição** protegido por senha.

## Requisitos

- Node.js 20+
- npm
- PostgreSQL (local com Docker — ver `docker-compose.yml` — ou na nuvem, ex.: Neon)

### Erro “Can’t reach database server” no `localhost` (mas produção funciona)

Rede da empresa / firewall / DNS costumam **bloquear** acesso ao host do **Neon** a partir do seu PC. Não é bug do código.

**Solução recomendada:** usar Postgres **local** no desenvolvimento:

1. `docker compose up -d` (na pasta do projeto; exige [Docker Desktop](https://www.docker.com/products/docker-desktop/) no Windows).
2. Crie um arquivo **`.env.local`** na raiz (o Next.js lê por cima do `.env`) com:

   ```env
   DATABASE_URL="postgresql://postgres:dev@localhost:5433/controle?schema=public"
   ```

3. Rode `npx prisma migrate deploy` e, se quiser dados, `npm run db:seed`.

Na **Vercel** continue usando `DATABASE_URL` do Neon — isso não muda.

## Configuração local

1. Copie o ambiente:

   ```bash
   copy .env.example .env
   ```

2. Em `.env`, configure:

   - **`DATABASE_URL`** — URI PostgreSQL (ex.: `postgresql://postgres:dev@localhost:5433/controle?schema=public` após `docker compose up -d`)
   - **`EDIT_SESSION_SECRET`** — string longa (mínimo 16 caracteres)
   - **`EDIT_PASSWORD_HASH_B64`** — hash bcrypt da senha de edição em Base64

3. Gere o hash da senha (escolha um comando):

   ```bash
   npm run hash-password
   ```

   ou:

   ```bash
   node scripts/b64-hash.js sua_senha
   ```

   Cole a linha `EDIT_PASSWORD_HASH_B64=...` no `.env`.

4. Dependências, migrações e dados iniciais:

   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed
   ```

   O seed lê **`.env.local`** (via `prisma/env-bootstrap.ts`) para usar o Postgres do Docker mesmo que o `.env` ainda tenha a URL do Neon.

   O arquivo `prisma/seed-data.json` vem da planilha oficial. Para regenerar a partir do Excel (Python + `openpyxl`):

   ```bash
   npm run data:from-planilha
   npm run db:seed
   ```

5. Desenvolvimento:

   ```bash
   npm run dev
   ```

6. Abra [http://localhost:3001](http://localhost:3001) (porta definida no `package.json`).

   Inspecionar dados: `npm run db:studio`.

## Deploy (Vercel)

Passo a passo em **`VERCEL-DEPLOY.txt`**. Na nuvem use `DATABASE_URL` do Neon (ou outro Postgres); não use `file:./dev.db`.

## Uso

- **Consulta:** menu lateral — Dashboard, Contratos, Atas, Nova licitação, Relatórios.
- **Edição:** **Modo edição** → informe a senha configurada no hash.
- **Relatórios:** impressão no navegador e exportação CSV.

## Scripts úteis

| Comando | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e produção local |
| `npm run db:migrate` | Criar/aplicar migrações (dev) |
| `npm run db:seed` | Popular banco a partir do JSON |
| `npm run hash-password` | Gera `EDIT_PASSWORD_HASH_B64` |

## Documentação Next.js

[Documentação Next.js](https://nextjs.org/docs) · [Deploy](https://nextjs.org/docs/app/building-your-application/deploying)

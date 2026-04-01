# Controle de atividades (Contratos, Atas, Nova licitação)

Sistema web em Next.js com SQLite (Prisma), espelhando a planilha de controle gerencial: três módulos separados, modo **consulta** (padrão) e modo **edição** protegido por senha.

## Requisitos

- Node.js 20+
- npm

## Configuração local

1. Copie o ambiente:

   ```bash
   copy .env.example .env
   ```

2. Em `.env`, defina:

   - `DATABASE_URL="file:./dev.db"`
   - `EDIT_SESSION_SECRET` — string longa (mínimo 16 caracteres)
   - `EDIT_PASSWORD_HASH_B64` — hash bcrypt da senha codificado em **Base64** (evita o `$` do bcrypt, que o Next.js/.env costuma corromper)

3. Gere a linha para o `.env`:

   ```bash
   node scripts/b64-hash.js sua_senha_aqui
   ```

   Copie a linha `EDIT_PASSWORD_HASH_B64=...` para o `.env`. (O projeto padrão usa a senha `123` até você rodar o script com outra.)

4. Instale dependências, migre o banco e carregue os dados da planilha:

   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed
   ```

   O arquivo `prisma/seed-data.json` contém os registros exportados da planilha oficial. Para **atualizar** a partir do Excel (após editar a planilha), com Python e `openpyxl` instalados (`pip install openpyxl`):

   ```bash
   npm run data:from-planilha
   npm run db:seed
   ```

   Opcional: `python scripts/export-xlsx-to-json.py "C:\\caminho\\para\\planilha.xlsx"` gera o JSON a partir de outro arquivo.

5. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

6. Acesse [http://localhost:3001](http://localhost:3001) (a porta 3001 evita conflito com outros apps na 3000).

Para inspecionar o banco: `npm run db:studio`.

## Uso

- **Consulta:** navegue pelo menu (Dashboard, Contratos, Atas, Nova licitação, Relatórios).
- **Edição:** menu **Modo edição**, informe a senha. Após liberar, é possível cadastrar, editar e arquivar registros.
- **Relatórios:** impressão pelo navegador e exportação CSV.

## Scripts úteis

| Comando | Descrição |
|--------|-----------|
| `npm run dev` | Desenvolvimento |
| `npm run build` / `npm start` | Produção |
| `npm run db:migrate` | Nova migração |
| `npm run db:seed` | Seed |
| `node scripts/b64-hash.js <senha>` | Gera `EDIT_PASSWORD_HASH_B64` para o `.env` |
"# controle" 

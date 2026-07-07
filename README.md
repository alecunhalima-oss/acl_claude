# ACL 360

Sistema de gestão da ACL Soluções Contra Incêndio. Primeira funcionalidade: vistorias
técnicas AVCB/CLCB em igrejas (Grupo F-2), com base na Instrução Técnica 42/2025.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS + Prisma/PostgreSQL + Auth.js (Credentials).

## Funcionalidades

- Cadastro de igrejas (clientes) com histórico de vistorias.
- Vistoria com cálculo automático de população (cadeiras, bancos ou misto) e alerta
  de lotação acima de 250 pessoas.
- Checklist completo: saídas de emergência, extintores, iluminação de emergência,
  sinalização, GLP, instalação elétrica, CMAR e documentos para renovação.
- Upload de fotos por seção (fachada, salão, extintores, iluminação, saídas, quadro
  elétrico, GLP, pendências), com captura direta pela câmera em celulares.
- Geração de laudo em `.docx`, no padrão visual da ACL (logo, cabeçalho, tabela de
  dados do imóvel, fotos com descrição e referência às Instruções Técnicas,
  Conclusão Técnica com pendências).

## Rodando localmente

1. Suba um PostgreSQL local e configure `DATABASE_URL` em `.env` (veja `.env.example`).
2. Instale as dependências e aplique as migrações:

   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed   # cria o usuário admin inicial (ver saída do comando para a senha)
   ```

3. Rode o servidor:

   ```bash
   npm run dev
   ```

4. Acesse `http://localhost:3000/login`.

### Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `DATABASE_URL` | String de conexão do PostgreSQL |
| `AUTH_SECRET` | Segredo do Auth.js (gere um valor aleatório forte em produção) |
| `AUTH_TRUST_HOST` | Deve ser `true` em ambientes self-hosted (fora da Vercel) |
| `NEXTAUTH_URL` | URL pública da aplicação |

As fotos das vistorias são gravadas em `storage/uploads/` (fora de `public/`, pois o
Next.js não serve de forma confiável arquivos escritos em `public/` após o build) e
servidas através da rota autenticada `/api/uploads/:path`.

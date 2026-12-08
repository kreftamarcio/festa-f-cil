# Festa Fácil

Plataforma por assinatura para empresas de decoração, Pegue e Monte e locação de artigos para festas: estoque por período, orçamento, contrato, romaneio e financeiro.

## Stack

- TanStack Start (React 19, Vite 8) com SSR pelo Nitro
- Tailwind CSS v4 e shadcn, com o design system descrito em `DESIGN.md`
- Supabase (banco e autenticação), contrato SQL em `docs/database/`
- Deploy na Vercel, a partir da branch `main`

## Desenvolvimento

O projeto usa [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

Outros comandos:

```sh
bun run lint    # ESLint e Prettier
bun run test    # Vitest
bun run build   # build de produção
```

Copie `.env.example` para `.env` e preencha as variáveis. Segredos de produção ficam nas variáveis de ambiente da Vercel.

## Como contribuir

- Nada vai direto para a `main`: abra um pull request e espere o Quality Gate ficar verde.
- Leia `AGENTS.md` e `DESIGN.md` antes de mexer em tela.
- Arquivos gerados (`src/routeTree.gen.ts`, `bun.lock`) não são editados à mão.

#!/usr/bin/env bash
# Script de uso unico: roda uma vez no job autofix do CI e se apaga.
# Faz edicoes de linha exata em arquivos grandes, para ninguem redigitar SQL e documentos a mao.
set -euo pipefail

rm -f docs/LOVABLE_PROMPTS.md src/lib/lovable-error-reporting.ts package-lock.json

sed -i \
  -e 's|import { reportLovableError } from "../lib/lovable-error-reporting";|import { reportClientError } from "../lib/error-reporting";|' \
  -e 's|reportLovableError(error,|reportClientError(error,|' \
  src/routes/__root.tsx

sed -i -e '/"@lovable\.dev\/vite-tanstack-config"/d' package.json

sed -i \
  -e '/<!-- LOVABLE:BEGIN -->/,/<!-- LOVABLE:END -->/d' \
  -e 's|one source of truth for Lovable and the Python hub|one source of truth for every agent and the Python hub|' \
  AGENTS.md
sed -i -e '1{/^$/d}' AGENTS.md
cat >> AGENTS.md <<'RULES'
- Never edit a file whose header says it is automatically generated (src/routeTree.gen.ts, bun.lock). Why: the generator overwrites it.
- Never push to main; every change goes through a pull request with a green quality gate. Why: main deploys to production on Vercel.
- Secrets live in Vercel environment variables (Sensitive) and Supabase secrets, never in the repo or in VITE_ variables. Why: VITE_ values ship to the browser.
- The build is explicit in vite.config.ts (TanStack Start, Nitro, Tailwind) and deploys on Vercel; do not add wrapper presets from third-party editors. Why: the build must depend only on packages we control.
- Schema changes are versioned in docs/database/ and applied with the Supabase CLI or SQL Editor. Why: the SQL contract is reviewed in pull requests.
RULES

sed -i \
  -e 's|regras curtas que a Lovable lê a cada edição|regras curtas que todo agente lê antes de editar|' \
  -e 's|(Lovable, Antigravity, Hub Python)|(Antigravity, Hub Python)|' \
  DESIGN.md

sed -i \
  -e 's|# Na Lovable\.dev, configure os segredos de servidor em Settings -> Secrets\.|# Na Vercel, configure os segredos em Settings -> Environment Variables (marque como Sensitive).|' \
  -e 's|nos Secrets da Lovable/Supabase|nas variaveis de ambiente da Vercel e nos Secrets do Supabase|' \
  .env.example

sed -i \
  -e 's|do repositório conectado à Lovable\.dev (`kreftamarcio/festa-f-cil`)|do repositório `kreftamarcio/festa-f-cil`|' \
  -e 's|^## 1\. Stack Real e Alinhamento com a Lovable\.dev$|## 1. Stack Real do Repositório|' \
  -e 's|Stack nativa do repositório Lovable; preserva sync bidirecional sem quebrar o editor\.|Stack já adotada no repositório, com deploy na Vercel.|' \
  -e 's|aplicar via Lovable)|aplicar via Supabase CLI ou SQL Editor)|' \
  docs/ARCHITECTURE_MASTER.md

sed -i \
  -e 's|Supabase (PostgreSQL 15+) conectado a Lovable\.|Supabase (PostgreSQL 15+).|' \
  -e 's|Conector nativo \*\*Asaas\*\* na Lovable (PIX|**Asaas** (PIX|' \
  -e 's|^## 2\. Regras de Ouro com a Lovable\.dev$|## 2. Regras de Ouro do Repositorio|' \
  -e 's| — sincroniza direto com o editor Lovable\.|.|' \
  -e 's|sao aplicadas pela Lovable para manter|sao aplicadas via Supabase CLI ou SQL Editor para manter|' \
  -e 's|`LOVABLE_API_KEY`, ||' \
  -e 's|nos Secrets da Lovable/Supabase|nas variaveis de ambiente da Vercel e nos Secrets do Supabase|' \
  docs/PLAYBOOK_SAAS_L9.md

sed -i \
  -e 's|projeto Supabase na Lovable|projeto Supabase|' \
  -e 's|(Sprint 4 Lovable)|(Sprint 4)|g' \
  -e '/docs\/LOVABLE_PROMPTS\.md/d' \
  -e 's|no Supabase conectado na Lovable\*\* (ação do proprietário no editor)|no Supabase** (ação do proprietário, via Supabase CLI ou SQL Editor)|' \
  -e 's|(Secrets da Lovable/Supabase)|(variáveis de ambiente da Vercel e Secrets do Supabase)|' \
  docs/ACCEPTANCE_CRITERIA.md

sed -i \
  -e 's|^# Banco de Dados Festa Fácil (Supabase + Lovable\.dev)$|# Banco de Dados Festa Fácil (Supabase)|' \
  -e 's|^O `AGENTS\.md` gerado pela Lovable.*$|Os arquivos daqui são o contrato SQL revisado em pull request. Aplique-os no Supabase com a Supabase CLI ou o SQL Editor, na ordem abaixo.|' \
  docs/database/README.md

sed -i \
  -e 's|^-- IMPORTANTE (Lovable\.dev):$|-- IMPORTANTE:|' \
  -e 's|^-- Este arquivo vive em docs/database/ para respeitar o AGENTS\.md da Lovable$|-- Este arquivo vive em docs/database/ como contrato SQL versionado.|' \
  -e '/^-- (nao criar arquivos manualmente em supabase\/migrations\/)\.$/d' \
  -e 's|Peca no chat da Lovable para aplicar|Aplique via Supabase CLI ou SQL Editor:|' \
  docs/database/*.sql

rm -f scripts/expurgo-temp.sh
rmdir scripts 2>/dev/null || true

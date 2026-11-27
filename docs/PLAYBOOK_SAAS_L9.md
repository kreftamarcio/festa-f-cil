# Playbook Arquitetural L9 — Festa Facil SaaS

Documento de referencia tecnica para evoluir o repositorio `festa-f-cil` em um SaaS multi-tenant de locacao e produtos para festas com assinatura Pro, cobranca PIX/cartao e governanca de seguranca.

## 1. Stack Real do Repositorio (Auditoria Base)

- **Web & SSR:** TanStack Start + React 19 + Vite 8 + Nitro SSR + Tailwind CSS v4 + Radix/shadcn + Zod v4.
- **TypeScript Estrito:** `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true` (ver `tsconfig.json`).
- **Banco e Auth:** Supabase (PostgreSQL 15+) conectado a Lovable. Contrato SQL versionado em `docs/database/001_initial_schema.sql`.
- **Pagamentos (Brasil-First):** Conector nativo **Asaas** na Lovable (PIX, boleto, cartao e assinaturas recorrentes), com suporte opcional a Stripe no mesmo schema.
- **Armazenamento de Midia:**
  - **Supabase Storage (privado + signed URLs):** fotos de checklist de saida/retorno e contratos assinados.
  - **Cloudflare R2 (zero egress):** catalogo de fotos publicas em WebP/AVIF para vitrines compartilhadas no WhatsApp.
- **Plano Analitico & IA (assincrono, fora do checkout):** servico Python 3.12+ (`asyncio.TaskGroup`, `orjson`, DuckDB + Parquet Zstd) para sazonalidade, ROI por peca e reativacao de clientes.

## 2. Regras de Ouro com a Lovable.dev

1. **Nunca reescreva historico Git** (`push --force`, rebase/amend em commits ja publicados) — sincroniza direto com o editor Lovable.
2. **Nunca crie migrations manualmente em `supabase/migrations/`**: alteracoes de schema entram em `docs/database/` e sao aplicadas pela Lovable para manter os tipos TypeScript sincronizados.
3. **Nunca edite `src/routeTree.gen.ts`** manualmente.
4. **Nao comprima respostas manualmente em rotas SSR (`src/server.ts`)**: a borda ja aplica compressao HTTP.
5. **Segredos zero no repositorio**: `LOVABLE_API_KEY`, `ASAAS_API_KEY`, `ASAAS_WEBHOOK_TOKEN` e `SUPABASE_SERVICE_ROLE_KEY` vivem apenas nos Secrets da Lovable/Supabase.

## 3. Modelo de Negocio e Paywall (Enforced no Banco)

| Plano | Mensal | Anual | Travas e Gatilhos de Upgrade |
| :--- | :--- | :--- | :--- |
| **Trial** | R$ 0 (14 dias) | — | Sem cartao; ate 30 pecas, 1 usuario, orcamento PDF/WhatsApp |
| **Start** | R$ 79/mes | R$ 780/ano | Estoque por data, kits compartilhados, agenda, CRM, contrato digital, 1 usuario |
| **Pro** | R$ 149/mes | R$ 1.428/ano | **Vitrine/Catalogo online com estoque ao vivo**, PIX/cartao (sinal + saldo), checklist de avaria, 3 usuarios |
| **Scale** | R$ 279/mes | R$ 2.748/ano | Usuarios ilimitados, automacao WhatsApp (lembretes D-2/D+1), multi-unidades, assistente IA |

- **Paywall no banco:** a tabela `subscriptions` aceita apenas `SELECT` de membros via RLS; somente webhooks autenticados (`service_role`) alteram plano/status com idempotencia via `billing_webhook_events(provider, event_id)`.
- **Grace period:** em `past_due`, manter leitura e operacao das festas ja agendadas por 5 dias antes de restringir novos cadastros.

## 4. Motor Anti-Conflito e Explosao de Kits (BOM)

- A mesma peca pode compor multiplos kits via `kit_items(kit_id, item_id, qty_required)`.
- Cada peca possui janela de preparo (`prep_hours`) e higienizacao (`cleanup_hours`).
- `get_available_qty(...)` calcula a disponibilidade liquida usando `tstzrange && tstzrange` somando pecas avulsas + pecas explodidas de kits em reservas `confirmed` e `out`.
- `confirm_booking_atomic(p_booking_id)` executa lock deterministico (`ORDER BY i.id FOR UPDATE`) em todas as pecas envolvidas antes de confirmar, eliminando race conditions e deadlocks.

## 5. Checklist de Seguranca Pre-Producao (STRIDE + LGPD)

- [ ] Teste automatizado cross-tenant: JWT da Org A retorna 0 linhas da Org B em todas as 15 tabelas.
- [ ] Webhook Asaas/Stripe validando token/assinatura em tempo constante + idempotencia em `billing_webhook_events`.
- [ ] Contrato publico acessado exclusivamente por RPC `get_contract_by_token(uuid)` e `sign_contract_by_token(...)`, nunca por `SELECT` aberto na tabela `contracts`.
- [ ] Triggers de limite de plano para `max_items` (Trial) e `max_users` (Start/Pro) no banco.
- [ ] Logs sem PII sensivel (nunca logar CPF, endereco completo ou payload bruto de webhook).
- [ ] CI verde no GitHub (`lint`, `tsc --noEmit`, `test`, `build`, `secret-scan`).

## 6. Plano de Execucao de 30 Dias

- **Semana 1:** Sprints 1 a 3 (Supabase + Auth + Acervo/Kits + Reserva Atomica + Orcamento WhatsApp).
- **Semana 2:** Sprints 4 e 5 (Asaas Sandbox -> Producao + Vitrine Pro + Contrato Digital + PIX de sinal + Checklist de Galpao).
- **Semana 3:** Piloto assistido com 10 locadoras/decoradoras reais (migracao de planilha + uso em festas reais).
- **Semana 4:** Ajustes de operacao mobile, ativacao da cobranca Pro e loop organico PLG ("Feito com Festa Facil" nas vitrines publicas).

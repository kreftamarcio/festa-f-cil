# Banco de Dados Festa Fácil (Supabase + Lovable.dev)

Este diretório guarda o contrato SQL versionado do SaaS **Festa Fácil** e sua suíte de regressão reversível.

## Por que `docs/database/` e não `supabase/migrations/`?

O `AGENTS.md` gerado pela Lovable determina que migrations em `supabase/migrations/` devem ser criadas pela própria Lovable (ou via Supabase CLI) para manter os tipos TypeScript e o banco sincronizados.

## Ordem oficial de aplicação (001 → 002 → 003)

1. `docs/database/001_initial_schema.sql` — Núcleo MVP (15 tabelas, multi-tenant RLS, assinaturas Pro travadas a `service_role`, webhooks idempotentes, motor anti-conflito com `FOR UPDATE` e paywall de vitrine).
2. `docs/database/002_saas_enterprise_schema.sql` — Evolução Enterprise (multi-empresa/filiais, RBAC de 9 perfis validado no banco via `has_module_permission()`, 4 eixos de status, QR por unidade, manutenção/avaria, `reservation_holds`, CRM Kanban 10 etapas, decorações personalizadas, financeiro completo e contratos imutáveis).
3. `docs/database/003_performance_and_outbox.sql` — Otimização e Escala:
   - Extensões `btree_gist`, `pg_trgm` e `unaccent`.
   - Colunas geradas `tstzrange` (`booking_window` e `hold_window`) + índices parciais **GiST** para busca de disponibilidade sub-15 ms.
   - Índices **GIN Trigram** para busca global instantânea em clientes, itens e kits.
   - **Outbox Transacional** (`domain_outbox_events`) com `FOR UPDATE SKIP LOCKED`, idempotência por `(organization_id, idempotency_key)` e execução restrita a `service_role`.
   - Upgrade de `confirm_booking_atomic` com `lock_timeout = 3s`, `statement_timeout = 8s`, `get_available_qty_v2`, liberação de holds próprios e evento `booking.confirmed` na mesma transação.
   - **Rollups Financeiros e ROI** (`org_monthly_financial_rollup` e `item_roi_rollup`) com RLS financeira bloqueando estoquista/montador/motorista e sem dupla dedução em estornos.

## Como validar com a suíte de regressão pgSQL (sem alterar dados)

A suíte `docs/database/tests/003_regression.sql` roda dentro de `BEGIN; ... ROLLBACK;` e valida 10 invariantes críticas (RLS, índices GiST/GIN, avaria/manutenção, janela Sex→Seg + limpeza 16h, double-booking entre kits compartilhados, consumíveis baixados após devolução, sinal/saldo sem duplicação de receita, estorno in-place, ROI e bloqueio de privilégios `PUBLIC`/`anon`):

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/database/tests/003_regression.sql
```

No CI (GitHub Actions), a suíte `src/test/sql-003-regression.test.ts` também valida automaticamente o contrato SQL a cada commit.

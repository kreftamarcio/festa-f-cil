# Banco de Dados Festa Fácil (Supabase + Lovable.dev)

Este diretório guarda o contrato SQL versionado do SaaS **Festa Fácil**.

## Por que `docs/database/` e não `supabase/migrations/`?

O `AGENTS.md` gerado pela Lovable determina que migrations em `supabase/migrations/` devem ser criadas pela própria Lovable para manter os tipos TypeScript e o banco sincronizados.

## Ordem de aplicação na Lovable

1. Conecte o projeto Supabase (ou Lovable Cloud) no editor da Lovable.
2. Envie este prompt no chat da Lovable:

```text
Leia e aplique como migrations oficiais do Supabase, nesta ordem exata:
1) docs/database/001_initial_schema.sql
2) docs/database/002_saas_enterprise_schema.sql

Regenere os tipos TypeScript do projeto. Não remova nenhuma política de RLS, mantenha subscriptions e billing_webhook_events restritas ao service_role, preserve a trava de imutabilidade de contratos assinados e mantenha o bloqueio RBAC de perfis operacionais nas tabelas financeiras.
```

## O que os dois schemas entregam blindados

- **`001_initial_schema.sql` (Núcleo MVP — 15 tabelas):** multi-tenant com RLS, planos e assinaturas à prova de fraude, webhooks idempotentes, motor anti-conflito com `FOR UPDATE` e explosão de kits (BOM), paywall no catálogo público.
- **`002_saas_enterprise_schema.sql` (Evolução Enterprise SaaS):**
  - Múltiplas empresas (`companies`) e filiais (`branches`) com compartilhamento controlado de estoque.
  - RBAC de 9 perfis (`owner`, `admin`, `manager`, `seller`, `attendant`, `stock_clerk`, `assembler`, `driver`, `financial`) validado no banco via `has_module_permission()`.
  - Separação dos 4 status da reserva (comercial, operacional, financeiro e contratual).
  - Rastreabilidade individual por QR (`inventory_units`), manutenção, avarias e bloqueios temporários com expiração (`reservation_holds` + `get_available_qty_v2`).
  - CRM Kanban de 10 etapas, decorações personalizadas (custo previsto vs real), contas financeiras, contas a pagar, trilha de auditoria e contratos imutáveis após assinatura (`prevent_signed_contract_mutation`).

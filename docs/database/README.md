# Banco de Dados Festa Facil (Supabase + Lovable.dev)

Este diretorio guarda o contrato SQL versionado do SaaS **Festa Facil**.

## Por que `docs/database/` e nao `supabase/migrations/`?

O `AGENTS.md` gerado pela Lovable determina que migrations em `supabase/migrations/` devem ser criadas pela propria Lovable para manter os tipos TypeScript e o banco sincronizados.

## Como aplicar na Lovable em 1 passo

1. Conecte o projeto Supabase (ou Lovable Cloud) no editor da Lovable.
2. Envie este prompt no chat da Lovable:

```text
Leia o arquivo docs/database/001_initial_schema.sql e aplique-o como a migration inicial oficial do Supabase, regenerando os tipos TypeScript do projeto. Nao remova nenhuma politica de RLS nem a trava de escrita da tabela subscriptions.
```

## O que este schema ja entrega blindado

- **Multi-tenant real com RLS em 15 tabelas**: isolamento por `organization_id` via `is_org_member()` e `has_org_role()`.
- **Assinaturas Pro à prova de fraude**: `subscriptions` e `billing_webhook_events` bloqueiam escrita do cliente; somente webhooks via `service_role` (Stripe/Asaas/Mercado Pago) atualizam planos, com idempotencia por `(provider, event_id)`.
- **Motor Anti-Conflito + Explosao de Kits**: `get_available_qty()` e `confirm_booking_atomic()` travam as pecas com `FOR UPDATE` em ordem deterministica, considerando janela de preparo (`prep_hours`) e higienizacao (`cleanup_hours`), tanto para itens avulsos quanto para pecas compartilhadas em kits.
- **Paywall no banco**: `get_public_catalog()` so expoe o catalogo publico com estoque ao vivo se a loja tiver `public_catalog_enabled = true` e plano `pro` ou `scale` ativo.

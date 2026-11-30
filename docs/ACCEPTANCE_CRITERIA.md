# Matriz de Critérios de Aceitação (18 Testes Obrigatórios) e Entregáveis

Baseado nas seções 33 e 34 do Prompt Master, usando a classificação de evidência L9:
- **`[comprovado]`**: validado por teste automatizado ou arquivo versionado no repositório.
- **`[homologação/retrabalho]`**: contrato SQL/arquitetura pronto, aguardando conexão do projeto Supabase na Lovable para execução E2E.

---

## 1. Os 18 Critérios de Aceitação (Seção 33)

| # | Critério Obrigatório | Verificação no Repositório | Status |
| :---: | :--- | :--- | :--- |
| 1 | Uma empresa não consegue acessar dados de outra | RLS em 100% das tabelas (`001` + `002`) + teste de guarda tenant em `src/test/domain-engine.test.ts` | `[homologação/retrabalho]` (E2E Supabase pendente) |
| 2 | Duas reservas simultâneas não comprometem o mesmo estoque | `confirm_booking_atomic` com `ORDER BY item_id FOR UPDATE` + teste de disputa em `domain-engine.test.ts` | `[homologação/retrabalho]` (E2E concorrência Postgres pendente) |
| 3 | Kits diferentes com componentes iguais respeitam estoque real | `explodeKitRequirements` + `get_available_qty` (5 painéis redondos x 20 capas -> 6ª reserva bloqueada) | `[comprovado]` (unitário) / `[homologação/retrabalho]` (SQL) |
| 4 | Reserva de sexta a segunda bloqueia todo o período (+ preparo/limpeza) | `intervalsOverlap` + `tstzrange && tstzrange` | `[comprovado]` (unitário) |
| 5 | Pagamento parcial atualiza corretamente o saldo | `calculateBookingFinancials` (R$ 157 total - R$ 50 sinal = R$ 107 saldo) | `[comprovado]` (unitário) |
| 6 | Pagamento final não duplica a receita | `calculateBookingFinancials` (sinal + saldo = contratado; saldo = 0; caução excluída da receita) | `[comprovado]` (unitário) |
| 7 | Webhooks repetidos não duplicam pagamentos | `processWebhookIdempotent` + PK `(provider, event_id)` em `billing_webhook_events` | `[comprovado]` (unitário) / `[homologação/retrabalho]` (webhook) |
| 8 | Reserva cancelada libera estoque quando não há outras restrições | `getAvailableQuantity` ignora reservas `cancelled`/`returned` | `[comprovado]` (unitário) |
| 9 | Item avariado ou em manutenção permanece indisponível | `getAvailableQuantity` e `get_available_qty_v2` subtraem `damaged_qty`, `maintenance_qty` e `lost_qty` | `[comprovado]` (unitário) |
| 10 | Funcionário sem permissão não acessa dados financeiros | `hasRolePermission` (9 perfis) + RLS `has_module_permission(..., 'financial', ...)` | `[comprovado]` (unitário) / `[homologação/retrabalho]` (SQL) |
| 11 | Assinatura vencida aplica limitações previstas | `org_has_feature` + tabela `plans` + paywall no banco | `[homologação/retrabalho]` (Sprint 4 Lovable) |
| 12 | Contratos assinados não podem ser alterados sem registro | `assertContractMutable` + trigger `prevent_signed_contract_mutation` + `contract_versions` | `[comprovado]` (unitário) / `[homologação/retrabalho]` (SQL) |
| 13 | Aplicativo e sistema web apresentam os mesmos dados | Mesma API e mesmo banco Supabase (Fase 2 — Expo) | `[homologação/retrabalho]` (Fase 2) |
| 14 | Catálogo público não confirma produtos indisponíveis | `get_public_catalog` + validação server-side obrigatória | `[homologação/retrabalho]` (Sprint 4 Lovable) |
| 15 | Backups podem ser restaurados | Procedimento de PITR/pg_dump no Supabase Pro | `[homologação/retrabalho]` (Infra produção) |
| 16 | Expiração de reserva temporária libera disponibilidade | `reservation_holds.expires_at` + teste de hold ativo vs expirado em `domain-engine.test.ts` | `[comprovado]` (unitário) |
| 17 | Sistema suporta operações simultâneas e falhas de integrações | Filas/retries + idempotência + preservação de dados sem simular sucesso | `[homologação/retrabalho]` (Sprints 4-8) |
| 18 | Fluxo completo do atendimento até devolução sem duplicidade | Schema relacional único (`leads -> customers -> bookings -> contracts -> payments -> inspections`) | `[homologação/retrabalho]` (Sprints 1-6) |

---

## 2. Rastreador de Entregáveis (Seção 34)

- [x] **Estrutura de pastas organizada** (`src/lib/domain/`, `src/components/`, `docs/database/`, `src/test/`)
- [x] **Arquitetura proposta documentada** (`docs/ARCHITECTURE_MASTER.md` e `docs/PLAYBOOK_SAAS_L9.md`)
- [x] **Modelagem relacional e migrações SQL** (`docs/database/001_initial_schema.sql` e `002_saas_enterprise_schema.sql`)
- [x] **Arquivo de exemplo das variáveis de ambiente** (`.env.example`)
- [x] **Testes automatizados do motor de domínio** (`src/test/domain-engine.test.ts`)
- [x] **Plano de sprints executáveis na Lovable** (`docs/LOVABLE_PROMPTS.md`)
- [ ] **Aplicação das migrations no Supabase conectado na Lovable** (ação do proprietário no editor)
- [ ] **Configuração de segredos Asaas / Meta WhatsApp / Maps** (Secrets da Lovable/Supabase)
- [ ] **Contas de demonstração com dados fictícios + testes E2E no banco real**
- [ ] **Manual de utilização, runbook de backup/restore e guia de publicação Expo (Google Play / App Store)**

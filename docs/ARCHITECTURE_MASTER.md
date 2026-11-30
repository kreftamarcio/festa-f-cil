# Arquitetura Master — Festa Fácil SaaS

Documento de engenharia que integra o Prompt Master (seções 1 a 35) à stack real do repositório conectado à Lovable.dev (`kreftamarcio/festa-f-cil`).

---

## 1. Stack Real e Alinhamento com a Lovable.dev

| Camada | Tecnologia Adotada no Repositório | Justificativa Técnica |
| :--- | :--- | :--- |
| **Web SSR + Painéis + Vitrine** | TanStack Start + React 19 + Vite 8 + Nitro SSR + TypeScript estrito | Stack nativa do repositório Lovable; preserva sync bidirecional sem quebrar o editor. |
| **UI & Design System** | Tailwind CSS v4 + Radix/shadcn + `DESIGN.md` (WCAG 2.2 AA) | Tokens semânticos (`papel`, `caneta`, `muro-inglês`, `balão`), Bricolage Grotesque + Atkinson Hyperlegible Next. |
| **Banco de Dados & Auth** | Supabase (PostgreSQL 15+ com RLS em 100% das tabelas + RPCs `SECURITY DEFINER`) | Multi-tenant nativo, transações ACID, `tstzrange` para disponibilidade e isolamento no servidor. |
| **Assinaturas & Cobranças** | Asaas (PIX, boleto, cartão, recorrência) + fallback Stripe no mesmo schema | Melhor aderência ao mercado brasileiro de locadoras/decoradoras; webhooks idempotentes. |
| **Armazenamento de Mídia** | Supabase Storage privado (contratos/avarias via signed URLs) + Cloudflare R2 (catálogo público) | Zero vazamento de documentos/fotos de avaria e zero egress na vitrine compartilhada no WhatsApp. |
| **Mensageria Oficial** | WhatsApp Nível 1 (links pré-preenchidos) e Nível 2 (WhatsApp Business Cloud API oficial) | Conformidade total com Meta; bibliotecas não oficiais de emulação Web são proibidas. |
| **App Mobile (Fase 2)** | React Native com Expo (código próprio consumindo a mesma API/Supabase + QR + FCM/APNs) | Nunca encapsular WebView; validação online obrigatória para reservas e pagamentos. |
| **Analytics Assíncrono (Fase 3)** | Serviço Python 3.12+ (`asyncio.TaskGroup`, `orjson`, DuckDB + Parquet Zstd) | Relatórios pesados, ROI do acervo e inteligência comercial fora do caminho crítico de checkout. |

> **Regras de ouro do `AGENTS.md`:** nunca reescrever histórico Git publicado, nunca criar migrations manualmente em `supabase/migrations/` (versionar em `docs/database/` e aplicar via Lovable), nunca editar `src/routeTree.gen.ts` manualmente e nunca versionar segredos.

---

## 2. Os 5 Ambientes da Plataforma

1. **Site comercial (`/` e `/planos`):** conversão de assinantes com foco nas dores reais (reservas duplicadas, perda de dados no WhatsApp, descontrole de estoque/sinal/saldo), comparativo de planos, FAQ, termos/privacidade e CTA de teste gratuito.
2. **Painel Super Admin (`/admin`):** MRR, ARR, churn, conversão de trial, ticket médio, gestão de contas/planos/cupons/chamados, avisos da plataforma e trilha de auditoria para qualquer acesso excepcional de suporte.
3. **Painel Administrativo do Assinante (`/app/$orgSlug`):** gestão multi-empresa/filial de Dashboard, Agenda, Reservas, Orçamentos (comparador 3 kits), Decorações Personalizadas, CRM Kanban, Produtos/Acervo, Kits, Estoque/Manutenção, Separação/Devolução, Logística, Contratos, Financeiro, WhatsApp, Loja Virtual, Relatórios e Equipe.
4. **Aplicativo Android e iOS (Fase 2 — Expo):** dashboard, alternância entre empresas, agenda, clientes, fotos de acervo/avaria, leitor de QR Code, separação/retirada/devolução, pagamentos e notificações push.
5. **Loja Virtual e Catálogo Público (`/loja/$slug` + domínio próprio):** dois modos configuráveis por assinante (solicitação de orçamento ou reserva com pagamento online), sempre validado pelo motor de disponibilidade no servidor.

---

## 3. Regras de Negócio Inegociáveis

### 3.1 Multi-Tenant, Múltiplas Empresas e RBAC (9 Perfis)
- Toda entidade de negócio pertence a um `tenant_id` / `organization_id` e, quando aplicável, a `company_id` e `branch_id`.
- Isolamento garantido via Row Level Security (RLS) no PostgreSQL.
- Um mesmo proprietário pode gerir múltiplas empresas/marcas/filiais e visualizar relatórios consolidados; compartilhamento de estoque entre marcas exige configuração explícita e trava transacional na unidade física.
- **9 perfis RBAC validados no backend:** `owner`, `admin`, `manager`, `seller`, `attendant`, `stock_clerk`, `assembler`, `driver`, `financial`. Perfis operacionais (`stock_clerk`, `assembler`, `driver`) são bloqueados no servidor para leitura ou exportação de dados financeiros.

### 3.2 Motor Inteligente de Disponibilidade e Explosão de Kits (BOM)
- Classificação de itens: `reusable` (retorna após conferência), `consumable` (baixa definitiva, ex.: balões), `service` e `outsourced`.
- Kits referenciam componentes do estoque real (`kit_items`) sem duplicar quantidades físicas.
- Disponibilidade calculada no servidor sobre o intervalo integral: `[pickup_at - prep_hours, return_at + cleanup_hours)`.
- Desconto automático de: reservas `confirmed`/`out`, holds temporários não expirados (`reservation_holds`), e unidades em `maintenance`, `damaged` ou `lost`.
- Confirmação via `confirm_booking_atomic` com lock determinístico (`ORDER BY item_id FOR UPDATE`), impedindo double-booking concorrente e deadlocks.

### 3.3 Separação de Estados da Reserva (4 Eixos Independentes)
- **Comercial:** `draft`, `quoted`, `awaiting_approval`, `approved`, `lost`, `cancelled`.
- **Operacional:** `pending_picking`, `picking`, `picked`, `dispatched`, `in_use`, `returned_pending_inspection`, `completed`, `overdue`.
- **Financeiro:** `unpaid`, `deposit_paid`, `partially_paid`, `paid`, `overdue`, `refunded`.
- **Contratual:** `not_generated`, `sent`, `signed`, `amended`, `voided`.

### 3.4 Financeiro em Centavos Inteiros e Idempotência
- Todos os valores monetários são armazenados como `integer` em centavos (zero ponto flutuante).
- Separação obrigatória entre valor contratado, valor efetivamente recebido e saldo pendente (ex.: R$ 157,00 contratado, R$ 50,00 sinal recebido, R$ 107,00 saldo; ao quitar os R$ 107,00, o saldo zera sem duplicar receita).
- Separação entre fluxo de caixa e competência.
- Cauções reembolsáveis (`security_deposit`) nunca são contabilizadas automaticamente como receita.
- Webhooks de pagamento e mensageria validam assinatura/token no servidor e aplicam idempotência por `(provider, event_id)` em `billing_webhook_events`.
- Alterações, cancelamentos e estornos financeiros gravam trilha em `audit_logs`.

### 3.5 Contratos Digitais Imutáveis
- Geração em PDF/link público por token único via RPC `SECURITY DEFINER` (sem `SELECT` público na tabela `contracts`).
- Registro de evidências de aceite (data/hora, nome, documento, IP, user-agent e snapshot imutável do texto).
- Trigger de banco bloqueia edição silenciosa após `signed_at IS NOT NULL`; qualquer alteração gera nova versão ou aditivo em `contract_versions`.

---

## 4. Mapa Completo de Telas

| Ambiente | Rotas Principais |
| :--- | :--- |
| **Comercial & Auth** | `/`, `/planos`, `/login`, `/cadastro`, `/onboarding`, `/privacidade`, `/termos`, `/suporte` |
| **Super Admin** | `/admin`, `/admin/empresas`, `/admin/planos`, `/admin/cupons`, `/admin/cobrancas`, `/admin/chamados`, `/admin/auditoria` |
| **Assinante (`/app/$orgSlug`)** | `/` (Dashboard), `/agenda`, `/reservas`, `/orcamentos`, `/decoracoes`, `/crm`, `/produtos`, `/kits`, `/estoque`, `/separacao`, `/logistica`, `/contratos`, `/financeiro`, `/whatsapp`, `/loja-config`, `/relatorios`, `/equipe`, `/filiais`, `/configuracoes`, `/assinatura` |
| **Público** | `/loja/$slug` (vitrine data-first + carrinho/orçamento), `/contrato/$token` (aceite eletrônico) |

---

## 5. Roadmap em 3 Fases

- **Fase 1 — MVP Operacional:** Auth, empresas/multi-tenant, dashboard básico, clientes, produtos, kits, motor de disponibilidade por período, agenda, orçamentos, reservas, sinal/saldo, contrato PDF/link, WhatsApp nível 1 e web responsiva.
- **Fase 2 — Comercialização:** site comercial, planos e assinaturas (Asaas), Super Admin, catálogo/loja online, RBAC 9 perfis, importação CSV/Excel, relatórios gerenciais e aplicativo Android/iOS (Expo).
- **Fase 3 — Automação e Escala:** WhatsApp Business Cloud API oficial, CRM integrado ao atendimento, automações de lembretes, assistente comercial de IA grounded nas RPCs reais, etiquetas QR por unidade, logística com rotas/mapas, CAC/ROAS e multi-marcas com estoque compartilhado.

---

## 6. Dependências, Riscos e Custos Recorrentes

### Custos de Infraestrutura (Estimativa Inicial de Referência)
| Componente | Custo Base Estimado | Modelo |
| :--- | :--- | :--- |
| **Supabase Pro** | ~US$ 25/mês | Fixo + excedente de banco/storage |
| **Hospedagem Web SSR / Edge** | ~US$ 20/mês | Fixo + tráfego |
| **Cloudflare R2 (mídia pública)** | US$ 0 até 10 GB/mês | Zero egress |
| **Domínio `.com.br`** | ~R$ 40/ano | Anual |
| **Publicação Mobile (Fase 2)** | Google Play US$ 25 (único) + Apple US$ 99/ano | Lojas oficiais |
| **Gateway Asaas** | Taxa por transação PIX/cartão/boleto | Variável |
| **WhatsApp Cloud API (Fase 3)** | Tarifa por janela de conversa Meta | Variável |
| **Mapas / Distâncias (Fase 3)** | Pay-as-you-go (Google Maps / Mapbox) | Variável |

### Riscos Técnicos e Mitigações
1. **Conflito concorrente de estoque em kits compartilhados:** mitigado por `confirm_booking_atomic` com `FOR UPDATE` ordenado no PostgreSQL.
2. **Banimento no WhatsApp por biblioteca não oficial:** mitigado proibindo emuladores Web e adotando exclusivamente Nível 1 (links) e Nível 2 (Cloud API oficial).
3. **Políticas de assinaturas in-app na App Store / Play Store:** desenhar contratação/gestão de plano web em conformidade com as regras vigentes das lojas na Fase 2.
4. **Vazamento cross-tenant ou acesso indevido a financeiro:** mitigado por RLS em 100% das tabelas, `has_permission()` no servidor e testes automatizados de isolamento.
5. **Revisão jurídica de modelos de contrato:** contratos padrão são templates técnicos e devem passar por revisão jurídica antes da comercialização.

# Prompts de Execução na Lovable.dev (10 Sprints — Fases 1, 2 e 3)

Cole **um sprint por vez** no chat da Lovable. Valide cada entrega e aguarde o CI do GitHub (`.github/workflows/ci.yml`) ficar verde antes de avançar.

> **Pré-requisito obrigatório antes do Sprint 1:** conecte o projeto **Supabase** em *Settings -> Integrations -> Supabase* no editor da Lovable.
> **Regra visual obrigatória em todos os sprints:** leia `DESIGN.md` e `AGENTS.md` antes de criar qualquer tela (tokens semânticos, WCAG 2.2 AA, Bricolage Grotesque + Atkinson Hyperlegible Next, raio 4px, sem eyebrow pills, sem gradientes, sem emojis como ícones).

---

## Fase 1 — MVP Operacional

### Sprint 1 — Banco Multi-Tenant (v1 + v2), Auth e Onboarding
```text
Leia e aplique nesta ordem como migrations oficiais do Supabase conectado, regenerando os tipos TypeScript do projeto:
1) docs/database/001_initial_schema.sql
2) docs/database/002_saas_enterprise_schema.sql

Não remova nenhuma política de RLS, mantenha subscriptions/billing_webhook_events restritas a service_role e preserve o bloqueio RBAC nas tabelas financeiras e a imutabilidade de contratos assinados.

Depois implemente (seguindo DESIGN.md e tsconfig.json estrito):
1. Autenticação (/login e /cadastro) com Supabase Auth (email/senha) e validação Zod v4.
2. Assistente de onboarding (/onboarding) chamando create_organization_with_trial com dados da empresa, regras de retirada/devolução e percentual padrão de sinal.
3. Shell autenticado multi-tenant em /app/$orgSlug com menu lateral responsivo no desktop e navegação inferior no mobile (Dashboard, Agenda, Reservas, Orçamentos, CRM, Produtos, Kits, Estoque, Separação, Logística, Contratos, Financeiro, WhatsApp, Loja Virtual, Relatórios, Equipe, Configurações).
```

### Sprint 2 — Acervo, Categorias, Kits Compartilhados e Motor de Disponibilidade
```text
Implemente o módulo de Acervo e Kits em /app/$orgSlug conectado ao Supabase e reaproveitando src/lib/domain/:

1. /app/$orgSlug/produtos: CRUD completo de items (nome, SKU, código interno, categoria, tema, cor, dimensões, tipo reusable/consumable/service/outsourced, quantidade total, manutenção, avaria, custo de aquisição, preço de locação e reposição em centavos, prep_hours, cleanup_hours, localização física, upload de fotos no Supabase Storage, importação/exportação CSV).
2. /app/$orgSlug/kits: CRUD de kits (básico, intermediário e premium) vinculando componentes reais em kit_items sem duplicar estoque físico, com instruções de montagem e vídeo.
3. Simulador de disponibilidade por período chamando get_available_qty_v2 (considerando janela completa retirada-devolução + preparo/limpeza + holds ativos + avarias).
```

### Sprint 3 — Clientes, CRM Kanban (10 Etapas) e Orçamentos Comparativos
```text
Implemente CRM e Orçamentos em /app/$orgSlug:

1. /app/$orgSlug/crm:
   - Cadastro de clientes (customers) com detecção de duplicados por telefone/CPF/e-mail e mesclagem controlada.
   - Funil Kanban com as 10 etapas padrão (Novo contato, Em atendimento, Orçamento enviado, Aguardando resposta, Em negociação, Aguardando pagamento, Reserva confirmada, Serviço realizado, Pós-venda, Venda perdida), registro de motivo de perda e tarefas de acompanhamento.
2. /app/$orgSlug/orcamentos:
   - Fluxo rápido de orçamento com validade configurável, duplicação de orçamento, comparador simultâneo de 3 opções de kit (básico/intermediário/premium) e geração de PDF + link público com aceite eletrônico.
   - Botão WhatsApp Nível 1 com mensagem pré-preenchida contendo itens, datas, total e sinal.
```

### Sprint 4 — Reservas Atômicas, Agenda Inteligente e Decoração Personalizada
```text
Implemente Reservas, Agenda e Projetos Personalizados em /app/$orgSlug:

1. /app/$orgSlug/reservas:
   - Exibição separada dos 4 status (comercial, operacional, financeiro e contratual).
   - Reserva temporária via reservation_holds com expiração automática e confirmação exclusivamente via RPC confirm_booking_atomic(booking_id). Se houver conflito de estoque, exibir a mensagem exata do banco sem alterar o status.
2. /app/$orgSlug/agenda:
   - Visualizações Diária, Semanal, Mensal e Lista, filtráveis por empresa/filial, funcionário e modalidade, exibindo status com texto + ícone (nunca só cor, conforme DESIGN.md).
3. /app/$orgSlug/decoracoes:
   - Projetos de decoração completa (briefing, paleta, medidas, quantidade de balões, custos previstos vs realizados, margem e checklist de montagem/desmontagem).
```

### Sprint 5 — Financeiro (Sinal, Saldo, Caixa vs Competência) e Contratos Imutáveis
```text
Implemente Financeiro e Contratos em /app/$orgSlug:

1. /app/$orgSlug/financeiro (protegido no backend por has_module_permission('financial', 'view')):
   - Separação clara entre contratado, efetivamente recebido e pendente usando src/lib/domain/finance.ts.
   - Contas financeiras (dinheiro, PIX, banco, cartões, carteira), contas a pagar, categorias de despesa, fluxo de caixa vs competência, cauções reembolsáveis separadas da receita e exportação CSV/PDF.
2. /app/$orgSlug/contratos e /contrato/$token:
   - Modelos de contrato com variáveis dinâmicas (cliente, CPF, datas, itens, sinal, saldo, reposição, cancelamento) e geração de PDF.
   - Página pública /contrato/$token consumindo exclusivamente get_contract_by_token e sign_contract_by_token. Qualquer alteração após assinatura cria aditivo em contract_versions.
```

### Sprint 6 — Separação, Retirada, Devolução e Modo Galpão Mobile
```text
Implemente a operação de galpão mobile-first em /app/$orgSlug/separacao:

1. Ordem de separação imprimível (A4 e 80mm) e operável no celular com botões touch-target de 64px (conforme DESIGN.md).
2. Checklists de retirada/entrega e devolução gravando em inspection_logs com fotos no bucket privado do Supabase Storage.
3. Ao registrar avaria ou falta, manter item indisponível até limpeza/manutenção, calcular reposição automática e oferecer lançamento de cobrança damage_fee em payments.
```

---

## Fase 2 — Comercialização

### Sprint 7 — Assinaturas Recorrentes (Asaas), Super Admin e RBAC 9 Perfis
```text
Implemente monetização SaaS e governança:

1. /app/$orgSlug/assinatura: planos Start (R$ 79), Pro (R$ 149) e Scale (R$ 279) mensais/anuais, cupons, upgrade/downgrade, checkout Asaas (PIX/cartão) em server/edge function e webhook idempotente em billing_webhook_events validando ASAAS_WEBHOOK_TOKEN em tempo constante.
2. /admin (Painel Super Admin): MRR, ARR, churn, conversão trial, ticket médio, gestão de empresas/planos/cupons/chamados e log de auditoria obrigatório para acessos de suporte.
3. /app/$orgSlug/equipe: gestão de funcionários nos 9 perfis RBAC validados no backend, garantindo bloqueio financeiro para estoquista, montador e motorista.
```

### Sprint 8 — Loja Virtual / Catálogo Público e Relatórios Gerenciais
```text
Implemente vitrine pública e relatórios:

1. /loja/$slug: catálogo SSR com seleção de data primeiro, consulta ao vivo via get_public_catalog (respeitando paywall Pro/Scale), modos orçamento e reserva online, carrinho e integração opcional com Meta Pixel/GA4 da loja.
2. /app/$orgSlug/relatorios: faturamento, fluxo de caixa, lucro estimado, conversão, ROI do acervo, taxa de utilização, produtos avariados e indicadores CAC/ROAS com explicitação das limitações de atribuição.
```

---

## Fase 3 — Automação, Mobile e Escala

### Sprint 9 — WhatsApp Cloud API Oficial, Assistente IA Grounded e QR/Logística
```text
Implemente automações e logística avançada:

1. /app/$orgSlug/whatsapp: conexão oficial WhatsApp Business Cloud API (sem libs não oficiais), caixa de entrada multiatendente, templates aprovados e lembretes automáticos (reserva, sinal, contrato, retirada, devolução, saldo e pós-evento).
2. Assistente comercial de IA consultando exclusivamente RPCs reais de catálogo, preço e disponibilidade (nunca inventar valores nem confirmar reserva/pagamento sem validação no backend).
3. Etiquetas QR por unidade (inventory_units) com leitura via câmera e /app/$orgSlug/logistica com busca por CEP, cálculo de taxa fixa/km/região e fila de entregas/motoristas.
```

### Sprint 10 — Multi-Empresas/Filiais, Estoque Compartilhado e App Expo
```text
Finalize escala e mobile:

1. /app/$orgSlug/filiais: alternância entre empresas/marcas do mesmo proprietário, relatórios consolidados e transferência/compartilhamento seguro de estoque entre filiais sem conflito concorrente.
2. Validação completa dos 18 critérios de docs/ACCEPTANCE_CRITERIA.md, verificação de backup/restore e preparação da API documentada em OpenAPI para o aplicativo React Native (Expo) Android/iOS.
```

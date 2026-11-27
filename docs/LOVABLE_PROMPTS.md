# Prompts de Execucao na Lovable.dev (6 Sprints Verticais)

Cole **um sprint por vez** no chat da Lovable. Valide cada entrega (e aguarde o CI do GitHub ficar verde) antes de avancar para o proximo.

> **Pre-requisito antes do Sprint 1:** Conecte seu proprio projeto **Supabase** (em Settings -> Integrations -> Supabase) no editor da Lovable.

---

## Sprint 1 — Banco Multi-Tenant, Auth e Onboarding

```text
Leia o arquivo docs/database/001_initial_schema.sql e aplique-o como a migration inicial oficial do Supabase conectado, regenerando os tipos TypeScript do projeto. Nao remova nenhuma politica de RLS, nao libere escrita na tabela subscriptions e preserve as funcoes get_available_qty, confirm_booking_atomic, create_organization_with_trial e get_public_catalog.

Depois, implemente:
1. Paginas de autenticacao (/login e /cadastro) usando Supabase Auth (email/senha) com validacao Zod v4.
2. Fluxo de onboarding (/onboarding) para usuarios sem organizacao: formulario com nome da loja, slug unico e WhatsApp chamando a RPC create_organization_with_trial.
3. Shell autenticado multi-tenant em /app/$orgSlug com menu lateral responsivo (Dashboard, Acervo, Kits, Agenda, Orcamentos, Clientes, Galpao, Assinatura) e banner exibindo o plano atual e dias restantes do trial.
4. Respeite estritamente o tsconfig.json (strict, noUncheckedIndexedAccess e exactOptionalPropertyTypes) para nao gerar erros de tipo no tsc --noEmit.
```

---

## Sprint 2 — Acervo de Pecas, Kits Compartilhados e Disponibilidade por Data

```text
Implemente o modulo de Acervo e Kits dentro de /app/$orgSlug conectado ao Supabase:

1. /app/$orgSlug/acervo:
   - CRUD completo de items (nome, SKU, categoria, quantidade total, preco de locacao em R$, valor de reposicao por avaria, horas de preparo, horas de limpeza, flag visivel na vitrine, foto via bucket privado/publico no Supabase Storage).
   - Conversao segura entre reais na UI e centavos (integer) no banco.
   - Simulador rapido "Checar disponibilidade": seleciona data/hora de retirada e devolucao e consulta a RPC get_available_qty exibindo saldo real.

2. /app/$orgSlug/kits:
   - CRUD de kits (nome, tema, slug, foto de capa, preco do kit) com seletor de composicao na tabela kit_items (item + qty_required).
   - Mostre claramente que a mesma peca pode participar de varios kits sem risco de reserva dupla.

3. Trava de limite de plano:
   - Crie uma migration complementar adicionando trigger BEFORE INSERT em items e organization_members para respeitar plans.max_items e plans.max_users de acordo com a assinatura ativa/trial da organizacao.
```

---

## Sprint 3 — Clientes, Orcamentos Visuais, Reserva Atomica e WhatsApp

```text
Implemente o fluxo comercial ponta a ponta em /app/$orgSlug:

1. /app/$orgSlug/clientes: CRUD de customers com busca por nome/WhatsApp, historico de festas e badge visual quando has_damage_alert = true.
2. /app/$orgSlug/orcamentos:
   - Criacao de booking (cliente, data do evento, pickup_at, return_at, endereco, desconto, frete, valor de sinal baseado em organizations.default_deposit_percent) adicionando pecas avulsas e/ou kits em booking_items.
   - Botao "Enviar no WhatsApp" que gera mensagem formatada com resumo das pecas, datas, valor total, sinal e link de visualizacao.
   - Botao "Confirmar Reserva" que chama exclusivamente a RPC confirm_booking_atomic(booking_id). Se o banco retornar erro de estoque insuficiente, exiba o erro exato em um toast/alerta sem alterar o status.
3. /app/$orgSlug/agenda: calendario semanal e mensal mostrando retiradas, eventos e devolucoes filtraveis por status.
```

---

## Sprint 4 — Assinatura Pro (Asaas Sandbox -> Producao) e Vitrine Publica

```text
Conecte o fluxo de assinaturas SaaS usando o conector oficial da Asaas (em modo Sandbox primeiro) e a vitrine publica protegida por paywall:

1. Pagina /app/$orgSlug/assinatura:
   - Exibe os planos da tabela plans (Start R$ 79/mes, Pro R$ 149/mes, Scale R$ 279/mes, toggle mensal/anual) e o status real de subscriptions.
   - Fluxo de checkout de assinatura na Asaas (PIX, boleto ou cartao) rodando em server function/edge function com segredos no servidor.
   - Endpoint de webhook da Asaas que:
     a) valida o token do webhook (ASAAS_WEBHOOK_TOKEN) com comparacao segura;
     b) grava o evento de forma idempotente em billing_webhook_events(provider, event_id);
     c) atualiza subscriptions via service_role apenas com status verificado.

2. Vitrine Publica Data-First em /loja/$slug:
   - Acessivel publicamente com SSR (SEO com nome da loja e cidade).
   - O cliente escolhe primeiro a data da festa (pickup_at / return_at); a pagina consulta a RPC get_public_catalog(slug, pickup_at, return_at).
   - Se a loja nao tiver plano Pro/Scale ativo ou public_catalog_enabled = false, exiba tela limpa informando catalogo indisponivel.
   - Permite montar carrinho de orcamento e finalizar enviando o pedido formatado para o WhatsApp da loja.
```

---

## Sprint 5 — Contrato Digital, PIX de Sinal e Modo Galpao (Checklist + Avaria)

```text
Implemente fechamento juridico, cobranca de sinal e operacao de galpao mobile-first:

1. Contrato Digital seguro por token:
   - Crie migration com duas RPCs SECURITY DEFINER: get_contract_by_token(p_token uuid) e sign_contract_by_token(p_token uuid, p_signer_name text, p_signer_document text, p_ip inet, p_user_agent text). Nao abra SELECT publico na tabela contracts.
   - Pagina publica /contrato/$token mostrando itens, datas, clausulas e assinatura no celular; grava body_snapshot imutavel, data/hora, nome, CPF e IP.

2. Cobranca de Sinal e Saldo (payments):
   - Na tela do orcamento/reserva, gerar cobranca PIX via Asaas (sinal de 30%-50% e saldo).
   - Quando o webhook confirmar pagamento do sinal, marcar payments.status = 'paid' e acionar confirm_booking_atomic automaticamente.

3. Modo Galpao (/app/$orgSlug/galpao/$bookingId):
   - Interface mobile com botoes grandes para checklist de saida (outbound) e devolucao (return) gravando em inspection_logs.
   - Upload de foto de avaria direto da camera do celular para bucket privado no Supabase Storage.
   - Ao registrar damaged_qty ou missing_qty > 0, calcular automaticamente o custo usando items.replacement_cost_cents e oferecer botao para gerar cobranca damage_fee em payments.
```

---

## Sprint 6 — Dashboard Financeiro, Testes Multi-Tenant e Go-Live

```text
Finalize o SaaS para producao com observabilidade e testes automatizados:

1. Dashboard (/app/$orgSlug):
   - KPIs reais do banco: receita confirmada no mes, sinais pendentes, festas dos proximos 7 dias, taxa de avaria e top 10 pecas com maior faturamento (ROI do acervo).
2. Automacao de lembretes (Scale):
   - Job agendado diario identificando reservas com retirada em D-2 e devolucao em D+1 para disparo de lembrete (respeitando org_has_feature(org_id, 'auto_whatsapp')).
3. Suite de testes Vitest:
   - Testes unitarios para calculo de valores/centavos, validacao Zod e componentes criticos.
   - Script de verificacao de seguranca garantindo que nenhum segredo de servidor e importado no codigo client-side.
4. Garanta que bun run lint, bunx tsc --noEmit, bun run test e bun run build passem com exit code 0.
```

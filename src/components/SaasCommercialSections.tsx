import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarRange,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MessageCircle,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { WeekendAvailabilityDemo } from "@/components/WeekendAvailabilityDemo";
import { calculateBookingFinancials, formatCentsBRL, reaisToCents } from "@/lib/domain";

type BillingCycle = "monthly" | "annual";

interface PlanOption {
  tier: string;
  name: string;
  description: string;
  monthlyPrice: string;
  annualPrice: string;
  highlighted?: boolean;
  features: ReadonlyArray<string>;
}

const PAIN_SOLUTIONS: ReadonlyArray<{ pain: string; rule: string }> = [
  {
    pain: "Reservas duplicadas no fim de semana",
    rule: "Bloqueio atômico por período cheio (retirada, festa, devolução e limpeza) com explosão automática dos componentes de cada kit.",
  },
  {
    pain: "Orçamentos e fotos perdidos no WhatsApp",
    rule: "CRM com histórico por cliente, funil Kanban de 10 etapas, orçamento em link/PDF e atalho direto para o atendimento.",
  },
  {
    pain: "Esquecimento de saldo pendente e sinal",
    rule: "Separação automática entre contratado, sinal recebido, saldo a receber e caução reembolsável sem duplicar receita.",
  },
  {
    pain: "Caos na separação do galpão e nas entregas",
    rule: "Ordem de separação com botões de 64px, checklist de saída/devolução, foto de avaria e bloqueio imediato de peça danificada.",
  },
  {
    pain: "Dependência de planilhas e cadernos físicos",
    rule: "Um único banco sincronizado no computador e no celular com controle de acesso por função (9 perfis validados no servidor).",
  },
];

const SECONDARY_MODULES = [
  {
    icon: FileCheck2,
    title: "Contratos imutáveis",
    detail:
      "Modelos dinâmicos em PDF e aceite eletrônico por token. Depois de assinado, só muda por aditivo versionado.",
  },
  {
    icon: ClipboardCheck,
    title: "Modo Galpão (64px)",
    detail:
      "Checklist de separação, retirada, devolução e registro fotográfico de avarias pensado para tela suada sob sol.",
  },
  {
    icon: Store,
    title: "Vitrine online por data",
    detail:
      "Catálogo próprio com sua marca e disponibilidade ao vivo da data da festa para orçamento ou reserva online.",
  },
  {
    icon: Building2,
    title: "Multi-empresa e 9 perfis",
    detail:
      "Gerencie várias marcas ou filiais com permissões reais no servidor: estoquista e motorista nunca veem o financeiro.",
  },
];

const TIMELINE_STEPS = [
  { day: "Sex 14h", label: "Retirada + 4h preparo", status: "Bloqueado" },
  { day: "Sáb 18h", label: "Dia da festa", status: "Em uso" },
  { day: "Dom", label: "Posse do cliente", status: "Em uso" },
  { day: "Seg 12h", label: "Devolução + 12h limpeza", status: "Higienização" },
];

const PLANS: ReadonlyArray<PlanOption> = [
  {
    tier: "trial",
    name: "Teste grátis",
    description: "14 dias para organizar suas primeiras reservas reais sem cartão.",
    monthlyPrice: "R$ 0",
    annualPrice: "R$ 0",
    features: [
      "Até 30 peças no acervo",
      "1 usuário",
      "Agenda e reservas anti-conflito",
      "Orçamentos e contratos digitais",
    ],
  },
  {
    tier: "start",
    name: "Start",
    description: "Para quem quer sair das planilhas e zerar o double-booking.",
    monthlyPrice: "R$ 79",
    annualPrice: "R$ 65",
    features: [
      "Acervo e kits ilimitados",
      "1 usuário incluso",
      "Financeiro de sinal, saldo e despesas",
      "Contratos em PDF + WhatsApp nível 1",
    ],
  },
  {
    tier: "pro",
    name: "Pro",
    description: "Para locadoras em crescimento com equipe e catálogo próprio.",
    monthlyPrice: "R$ 149",
    annualPrice: "R$ 119",
    highlighted: true,
    features: [
      "Tudo do plano Start",
      "Até 3 usuários com permissões RBAC",
      "Catálogo digital e loja virtual por data",
      "Separação no galpão, avarias e CRM Kanban",
    ],
  },
  {
    tier: "scale",
    name: "Scale",
    description: "Para múltiplas marcas, filiais e automação comercial.",
    monthlyPrice: "R$ 279",
    annualPrice: "R$ 229",
    features: [
      "Usuários e filiais ilimitados",
      "Múltiplas empresas e estoque compartilhado",
      "API oficial do WhatsApp + lembretes",
      "Relatórios de ROI, CAC/ROAS e prioridade",
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Como o sistema impede reservar a mesma estrutura em dois kits diferentes?",
    a: "Cada kit referencia os componentes reais do seu acervo. Ao verificar uma data, o servidor explode todos os kits, considera retirada, evento, devolução e limpeza, e trava o estoque dentro de uma transação atômica.",
  },
  {
    q: "Consigo controlar sinal pago, saldo pendente e caução sem bagunçar meu lucro?",
    a: "Sim. Todo valor é armazenado em centavos inteiros. O painel separa faturamento contratado, recebido e pendente, e mantém cauções reembolsáveis fora da receita.",
  },
  {
    q: "Funcionários do galpão ou motoristas conseguem ver meu faturamento?",
    a: "Não. O controle de acesso de 9 perfis é validado no banco de dados (RLS), não apenas escondendo botões na tela.",
  },
  {
    q: "A integração com WhatsApp usa robô não oficial?",
    a: "Não. No MVP você compartilha orçamentos e contratos com links oficiais pré-preenchidos, e nos planos avançados a conexão usa exclusivamente a WhatsApp Business Platform oficial da Meta.",
  },
];

const WHATSAPP_HREF =
  "https://wa.me/?text=Ol%C3%A1!%20Quero%20conhecer%20o%20Festa%20F%C3%A1cil%20para%20minha%20empresa%20de%20decora%C3%A7%C3%A3o.";

const FINANCE_EXAMPLE = calculateBookingFinancials(reaisToCents(157), [
  { id: "ex-1", kind: "deposit", status: "paid", amountCents: reaisToCents(50) },
  { id: "ex-2", kind: "security_deposit", status: "paid", amountCents: reaisToCents(100) },
]);

export function SaasCommercialSections() {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <>
      <section className="bg-field text-field-foreground section-y border-b border-border">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="type-display max-w-2xl text-field-foreground">
              Gerencie suas decorações, reservas, clientes, estoque e financeiro em um único lugar.
            </h1>
            <p className="type-lead mt-6 max-w-xl text-field-foreground">
              Tenha controle total da sua empresa de decoração, economize tempo e venda mais,
              diretamente pelo computador ou celular.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#planos"
                className="touch-target inline-flex items-center justify-center rounded-md bg-primary px-6 text-base font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Testar grátis
              </a>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noreferrer"
                className="touch-target inline-flex items-center justify-center gap-2 rounded-md border border-field-foreground/30 bg-background px-6 text-base font-bold text-foreground transition-colors hover:bg-secondary"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Falar no WhatsApp
              </a>
            </div>
            <p className="mt-5 text-sm font-medium text-field-foreground/85">
              Feito para Pegue e Monte, decoradores personalizados, balões, mobiliário e eventos
              corporativos.
            </p>
          </div>

          <div className="lg:col-span-5">
            <WeekendAvailabilityDemo />
          </div>
        </div>
      </section>

      <section id="dores" className="bg-background section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="type-title max-w-2xl text-foreground">
            O que hoje trava sua operação de festas
          </h2>
          <p className="type-lead mt-3 max-w-2xl text-muted-foreground">
            Troque planilhas, cadernos e conversas soltas por regras determinísticas que protegem
            seu estoque e seu caixa.
          </p>

          <div className="mt-10 divide-y divide-border border-y border-border">
            {PAIN_SOLUTIONS.map((item) => (
              <div key={item.pain} className="grid gap-3 py-5 md:grid-cols-12 md:items-baseline">
                <div className="flex items-start gap-2.5 md:col-span-5">
                  <AlertTriangle
                    className="mt-1 h-4 w-4 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lg font-bold text-foreground">{item.pain}</h3>
                </div>
                <p className="text-base leading-relaxed text-muted-foreground md:col-span-7">
                  {item.rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="modulos" className="border-y border-border bg-secondary section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="type-title max-w-2xl text-foreground">
            Engenharia pensada para a rotina real do galpão ao caixa
          </h2>
          <p className="type-lead mt-3 max-w-2xl text-muted-foreground">
            Cada módulo conversa com o mesmo estoque, o mesmo cliente e o mesmo financeiro em tempo
            real.
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <article className="rounded-md border border-border bg-card p-6 lg:col-span-8">
              <div className="flex items-center gap-2 text-primary">
                <CalendarRange className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Núcleo anti-conflito
                </span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-foreground">
                Disponibilidade pelo período inteiro da locação
              </h3>
              <p className="mt-2 max-w-2xl text-base text-muted-foreground">
                Uma festa no sábado ocupa sua estrutura desde a retirada na sexta até a limpeza na
                segunda. O servidor bloqueia conflitos com índice GiST e trava transacional.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-4">
                {TIMELINE_STEPS.map((step) => (
                  <div
                    key={step.day}
                    className="rounded-md border border-border bg-background p-3.5"
                  >
                    <p className="tabular font-display text-base font-bold text-foreground">
                      {step.day}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{step.label}</p>
                    <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {step.status}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-md border border-border bg-card p-6 lg:col-span-4">
              <div>
                <div className="flex items-center gap-2 text-primary">
                  <Wallet className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Financeiro em centavos
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-foreground">
                  Sinal, saldo e caução sem misturar
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Quitar o saldo final zera a pendência sem duplicar faturamento. Caução devolvida
                  nunca entra como lucro.
                </p>
              </div>

              <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Contratado</dt>
                  <dd className="tabular font-bold text-foreground">
                    {formatCentsBRL(FINANCE_EXAMPLE.contractedCents)}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Sinal recebido</dt>
                  <dd className="tabular font-bold text-primary">
                    {formatCentsBRL(FINANCE_EXAMPLE.receivedRevenueCents)}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Saldo pendente</dt>
                  <dd className="tabular font-bold text-foreground">
                    {formatCentsBRL(FINANCE_EXAMPLE.pendingBalanceCents)}
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Caução retida (isolada)</dt>
                  <dd className="tabular font-semibold text-muted-foreground">
                    {formatCentsBRL(FINANCE_EXAMPLE.securityDepositHeldCents)}
                  </dd>
                </div>
              </dl>
            </article>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SECONDARY_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article key={mod.title} className="rounded-md border border-border bg-card p-5">
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-bold text-foreground">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{mod.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="planos" className="bg-background section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="type-title text-foreground">Planos transparentes</h2>
              <p className="type-lead mt-3 max-w-xl text-muted-foreground">
                Comece grátis por 14 dias e faça upgrade ou downgrade quando a sua operação crescer.
              </p>
            </div>

            <div
              role="group"
              aria-label="Periodicidade da assinatura"
              className="inline-flex rounded-md border border-input bg-secondary p-1"
            >
              <button
                type="button"
                aria-pressed={cycle === "monthly"}
                onClick={() => setCycle("monthly")}
                className={`touch-target rounded-md px-4 text-sm font-bold transition-colors ${
                  cycle === "monthly"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-background"
                }`}
              >
                Mensal
              </button>
              <button
                type="button"
                aria-pressed={cycle === "annual"}
                onClick={() => setCycle("annual")}
                className={`touch-target rounded-md px-4 text-sm font-bold transition-colors ${
                  cycle === "annual"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-background"
                }`}
              >
                Anual (economize até 20%)
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => {
              const cardBorder = plan.highlighted
                ? "border-2 border-primary bg-accent/40"
                : "border border-border bg-card";
              const ctaStyle = plan.highlighted
                ? "bg-primary text-primary-foreground"
                : "border border-input bg-background text-foreground hover:bg-secondary";
              return (
                <div
                  key={plan.tier}
                  className={`flex flex-col justify-between rounded-md p-6 ${cardBorder}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-foreground">
                        {plan.name}
                      </h3>
                      {plan.highlighted && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Recomendado
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                    <p className="mt-6 flex items-baseline gap-1">
                      <span className="tabular font-display text-4xl font-bold text-foreground">
                        {cycle === "monthly" ? plan.monthlyPrice : plan.annualPrice}
                      </span>
                      <span className="text-sm text-muted-foreground">/mês</span>
                    </p>
                    <ul className="mt-6 space-y-2.5 text-sm text-foreground">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={WHATSAPP_HREF}
                    target="_blank"
                    rel="noreferrer"
                    className={`touch-target mt-8 inline-flex w-full items-center justify-center rounded-md px-4 text-sm font-bold transition-opacity hover:opacity-90 ${ctaStyle}`}
                  >
                    {plan.tier === "trial" ? "Começar teste grátis" : `Escolher ${plan.name}`}
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-border bg-secondary section-y">
        <div className="mx-auto max-w-4xl px-4 md:px-8">
          <h2 className="type-title text-foreground">Perguntas frequentes</h2>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="cursor-pointer list-none font-display text-lg font-semibold text-foreground marker:hidden">
                  {item.q}
                </summary>
                <p className="mt-3 max-w-prose text-base leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

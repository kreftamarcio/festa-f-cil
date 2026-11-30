import { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ClipboardCheck,
  FileText,
  Layers,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";

interface PlanItem {
  tier: string;
  name: string;
  monthlyLabel: string;
  annualLabel: string;
  summary: string;
  features: ReadonlyArray<string>;
  highlighted?: boolean;
}

const PAIN_POINTS: ReadonlyArray<{ title: string; detail: string }> = [
  {
    title: "Reservas duplicadas no mesmo fim de semana",
    detail: "O motor bloqueia cada peça da retirada até a higienização, inclusive dentro de kits.",
  },
  {
    title: "Orçamentos e dados perdidos no WhatsApp",
    detail: "CRM com histórico de locações, pagamentos, contratos e acompanhamento em um só lugar.",
  },
  {
    title: "Esquecimento de sinal, saldo e devolução",
    detail: "Separação exata entre valor contratado, sinal recebido, saldo pendente e caução.",
  },
  {
    title: "Dependência de planilhas e agenda de papel",
    detail: "Painel web e aplicativo sincronizados para escritório, equipe de vendas e galpão.",
  },
];

const CORE_MODULES: ReadonlyArray<{
  icon: typeof Layers;
  title: string;
  description: string;
}> = [
  {
    icon: Layers,
    title: "Acervo, kits e disponibilidade por período",
    description:
      "Mesmo painel redondo em vários kits sem duplicar estoque. Bloqueio automático de sexta a segunda com tempo de preparo e limpeza.",
  },
  {
    icon: CalendarClock,
    title: "Agenda inteligente e separação",
    description:
      "Visão diária, semanal e mensal com romaneio de saída, conferência de devolução e bloqueio imediato de itens avariados.",
  },
  {
    icon: Wallet,
    title: "Financeiro sem duplicar receita",
    description:
      "Controle de sinal, saldo, contas a pagar, fluxo de caixa por conta e DRE operacional em centavos exatos.",
  },
  {
    icon: FileText,
    title: "Contratos digitais imutáveis",
    description:
      "Modelos com variáveis automáticas, envio por link ou WhatsApp e registro de evidências de aceite eletrônico.",
  },
  {
    icon: Smartphone,
    title: "Vitrine online e operação mobile",
    description:
      "Catálogo próprio integrado ao estoque real por data da festa e conferência no celular com leitura de QR Code.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-empresa e permissões por função",
    description:
      "Perfis de proprietário, gerente, vendedor, estoquista, montador, motorista e financeiro validados no servidor.",
  },
];

const SAAS_PLANS: ReadonlyArray<PlanItem> = [
  {
    tier: "trial",
    name: "Teste grátis (14 dias)",
    monthlyLabel: "R$ 0",
    annualLabel: "R$ 0",
    summary: "Para validar seu acervo e agenda sem cadastrar cartão.",
    features: [
      "Até 30 itens no acervo",
      "1 usuário ativo",
      "Orçamento em PDF e envio pelo WhatsApp",
      "Controle básico de sinal e saldo",
    ],
  },
  {
    tier: "start",
    name: "Start",
    monthlyLabel: "R$ 79/mês",
    annualLabel: "R$ 65/mês (anual)",
    summary: "Operação completa para decoradoras e Pegue e Monte.",
    features: [
      "Acervo e kits ilimitados com bloqueio por período",
      "Agenda inteligente e CRM de clientes",
      "Contratos digitais com link de aceite",
      "1 usuário ativo",
    ],
  },
  {
    tier: "pro",
    name: "Pro",
    monthlyLabel: "R$ 149/mês",
    annualLabel: "R$ 119/mês (anual)",
    summary: "Para equipes que vendem online com vitrine e PIX integrados.",
    highlighted: true,
    features: [
      "Tudo do Start + até 3 usuários com permissões",
      "Catálogo e loja virtual com estoque ao vivo",
      "Cobrança de sinal e saldo por PIX e cartão",
      "Checklist de galpão com registro de avarias",
    ],
  },
  {
    tier: "scale",
    name: "Scale",
    monthlyLabel: "R$ 279/mês",
    annualLabel: "R$ 229/mês (anual)",
    summary: "Múltiplas lojas, automação oficial de WhatsApp e escala.",
    features: [
      "Usuários e filiais ilimitados com visão consolidada",
      "WhatsApp Business API oficial e lembretes automáticos",
      "Assistente comercial conectado ao estoque real",
      "Etiquetas QR por unidade e relatórios avançados",
    ],
  },
];

const FAQ_ITEMS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: "Como o sistema impede que duas festas reservem o mesmo painel?",
    answer:
      "Toda confirmação passa por uma validação transacional no servidor que explode os componentes de cada kit e bloqueia a peça da retirada até o fim da higienização.",
  },
  {
    question: "Posso usar a mesma estrutura em vários kits Pegue e Monte?",
    answer:
      "Sim. Os kits referenciam as peças reais do seu acervo sem duplicar quantidades. Se todas as estruturas estiverem reservadas na data, o sistema bloqueia novas reservas daquela peça.",
  },
  {
    question: "O funcionário da separação consegue ver meu lucro e despesas?",
    answer:
      "Não. O controle de acesso por função é aplicado no servidor: estoquistas, montadores e motoristas veem agenda e romaneio sem acesso aos módulos financeiros.",
  },
  {
    question: "Funciona no computador e no celular?",
    answer:
      "Sim. O painel web é responsivo para uso imediato no celular e a arquitetura compartilha a mesma API e banco de dados com o aplicativo mobile.",
  },
];

const WHATSAPP_HREF =
  "https://wa.me/?text=Ol%C3%A1%2C%20quero%20conhecer%20o%20Festa%20F%C3%A1cil%20para%20gerenciar%20minha%20empresa%20de%20decora%C3%A7%C3%A3o%20e%20loca%C3%A7%C3%A3o.";

export function SaasCommercialSections() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");

  return (
    <>
      <section className="bg-field text-field-foreground section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h1 className="type-display max-w-4xl">
            Gerencie suas decorações, reservas, clientes, estoque e financeiro em um único lugar.
          </h1>
          <p className="type-lead mt-6 max-w-2xl">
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
              rel="noopener noreferrer"
              className="touch-target inline-flex items-center justify-center gap-2 rounded-md bg-background px-6 text-base font-bold text-foreground transition-colors hover:bg-secondary"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Falar no WhatsApp
            </a>
          </div>
          <p className="mt-6 text-sm">
            Feito para Pegue e Monte, decoradores personalizados, balões, locadoras de mobiliário e
            equipes com múltiplas lojas.
          </p>
        </div>
      </section>

      <section id="dores" className="bg-background section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="type-title max-w-3xl text-foreground">
            Chega de perder venda e controle em planilha e WhatsApp.
          </h2>
          <p className="type-lead mt-4 max-w-2xl text-muted-foreground">
            Substitua agendas físicas e controles manuais por regras reais de estoque, contrato e
            financeiro.
          </p>

          <div className="mt-10 divide-y divide-border border-y border-border">
            {PAIN_POINTS.map((item) => (
              <div
                key={item.title}
                className="grid gap-2 py-5 md:grid-cols-12 md:items-baseline md:gap-6"
              >
                <div className="flex items-start gap-3 md:col-span-5">
                  <AlertTriangle
                    className="mt-1 h-5 w-5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                </div>
                <p className="text-base text-foreground md:col-span-7">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="modulos" className="bg-secondary section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="type-title max-w-3xl text-foreground">
            Tudo que a operação de festas precisa, do orçamento à devolução.
          </h2>
          <p className="type-lead mt-4 max-w-2xl text-muted-foreground">
            Cinco ambientes conectados ao mesmo banco multi-tenant: site comercial, Super Admin,
            painel do assinante, aplicativo mobile e loja virtual individual.
          </p>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {CORE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div key={mod.title} className="flex flex-col gap-3 rounded-md bg-card p-6">
                  <div className="flex items-center gap-3 text-primary">
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-xl font-semibold text-foreground">
                      {mod.title}
                    </h3>
                  </div>
                  <p className="text-base text-foreground">{mod.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="planos" className="bg-background section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="type-title text-foreground">Planos transparentes por fase</h2>
              <p className="type-lead mt-3 max-w-2xl text-muted-foreground">
                Comece grátis por 14 dias e faça upgrade quando sua operação precisar de vitrine
                online, cobrança PIX ou automação oficial.
              </p>
            </div>

            <div
              role="group"
              aria-label="Ciclo de cobrança"
              className="inline-flex rounded-md border border-input bg-secondary p-1"
            >
              <button
                type="button"
                aria-pressed={billingCycle === "monthly"}
                onClick={() => setBillingCycle("monthly")}
                className={`touch-target rounded-sm px-4 text-sm font-bold transition-colors ${
                  billingCycle === "monthly"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent"
                }`}
              >
                Mensal
              </button>
              <button
                type="button"
                aria-pressed={billingCycle === "annual"}
                onClick={() => setBillingCycle("annual")}
                className={`touch-target rounded-sm px-4 text-sm font-bold transition-colors ${
                  billingCycle === "annual"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent"
                }`}
              >
                Anual
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SAAS_PLANS.map((plan) => (
              <div
                key={plan.tier}
                className={`flex flex-col justify-between rounded-md border p-6 ${
                  plan.highlighted
                    ? "border-primary bg-accent/40"
                    : "border-border bg-card"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                        <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Recomendado
                      </span>
                    )}
                  </div>
                  <p className="tabular mt-4 font-display text-3xl font-bold text-foreground">
                    {billingCycle === "monthly" ? plan.monthlyLabel : plan.annualLabel}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.summary}</p>

                  <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm text-foreground">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`touch-target mt-8 inline-flex w-full items-center justify-center rounded-md px-4 text-sm font-bold transition-opacity hover:opacity-90 ${
                    plan.highlighted
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground hover:bg-accent"
                  }`}
                >
                  {plan.tier === "trial" ? "Começar teste grátis" : "Escolher plano"}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="bg-secondary section-y">
        <div className="mx-auto max-w-4xl px-4 md:px-8">
          <h2 className="type-title text-foreground">Perguntas frequentes</h2>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {FAQ_ITEMS.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="touch-target flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-foreground">
                  <span>{faq.question}</span>
                  <span className="text-primary group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-3xl text-base text-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

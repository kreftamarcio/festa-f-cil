import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Command,
  Sparkles,
  Users,
  Wallet,
  Wand2,
  X,
} from "lucide-react";
import { AnimatedPillTabs, FloatingBentoCard, MotionSection } from "./motion";

const DEMO_TABS = [
  { id: "cronograma", label: "Cronograma" },
  { id: "orcamento", label: "Orçamento" },
  { id: "checklist", label: "Checklist" },
];

const DEMO_PAYLOADS: Record<string, string> = {
  cronograma: `{
  "evento": "Aniversário 30 Anos — Rooftop",
  "convidados": 60,
  "etapas": [
    "18:00 — Recepção & Welcome Drinks",
    "19:30 — Buffet & Ilha Gastronômica",
    "21:00 — DJ Set + Pista Neon"
  ]
}`,
  orcamento: `{
  "total_estimado": "R$ 8.450,00",
  "por_pessoa": "R$ 140,83",
  "categorias": {
    "buffet": "R$ 4.200,00",
    "decoracao": "R$ 2.150,00",
    "som_iluminacao": "R$ 2.100,00"
  }
}`,
  checklist: `[
  { "item": "Confirmar buffet e restrições", "status": "ok" },
  { "item": "Enviar convite digital interativo", "status": "ok" },
  { "item": "Fechar playlist com DJ", "status": "pendente" }
]`,
};

const EVENT_TYPES = [
  "Casamentos",
  "15 Anos",
  "Eventos Corporativos",
  "Formaturas",
  "Pegue e Monte",
  "Rooftop & Pool Party",
  "Aniversários Infantis",
];

const PLANS = [
  {
    name: "Starter",
    monthly: 49,
    annual: 39,
    desc: "Para decoradores iniciantes e Pegue e Monte.",
    features: ["Até 25 eventos/mês", "Catálogo digital", "Checklist automático"],
    highlight: false,
  },
  {
    name: "Pro Studio",
    monthly: 119,
    annual: 95,
    desc: "Operação completa com estoque por período e contratos.",
    features: [
      "Eventos ilimitados",
      "Estoque por data sem conflito",
      "Orçamentos em 1 clique + IA",
      "Financeiro & fluxo de caixa",
    ],
    highlight: true,
  },
  {
    name: "Enterprise",
    monthly: 249,
    annual: 199,
    desc: "Multi-unidades, equipe e API dedicada.",
    features: ["Múltiplas lojas/galpões", "Permissões por colaborador", "Suporte prioritário SLA"],
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Como o estoque por período evita reservas duplicadas?",
    a: "Cada peça é bloqueada automaticamente na janela de retirada, evento e devolução, impedindo conflitos na mesma data.",
  },
  {
    q: "Funciona no celular para atendimento em campo?",
    a: "Sim. Toda a interface é responsiva com foco em velocidade para fechar orçamentos na hora pelo WhatsApp.",
  },
  {
    q: "Posso migrar meus dados de planilhas?",
    a: "Sim, você importa clientes e acervo em minutos sem perder o histórico.",
  },
];

function buildAiPartyPlan(prompt: string) {
  const guestsMatch = prompt.match(/(\d+)\s*(pessoas|convidados|pax)?/i);
  const guests = guestsMatch ? Math.max(10, Math.min(1000, Number(guestsMatch[1]))) : 60;
  const lower = prompt.toLowerCase();
  const tipo = lower.includes("casamento")
    ? "Casamento"
    : lower.includes("15")
      ? "15 Anos"
      : lower.includes("corporativo")
        ? "Evento Corporativo"
        : "Aniversário & Rooftop";

  const buffet = guests * 70;
  const decoracao = Math.round(guests * 35 + 450);
  const som = lower.includes("dj") || lower.includes("som") ? 2100 : 1400;
  const total = buffet + decoracao + som;
  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return {
    guests,
    totalFmt: fmt(total),
    perGuestFmt: fmt(total / guests),
    payloads: {
      cronograma: JSON.stringify(
        {
          evento: tipo,
          convidados: guests,
          etapas: [
            "18:00 — Recepção & Welcome Drinks",
            "19:30 — Buffet & Ilha Gastronômica",
            "21:00 — DJ Set + Pista Neon",
          ],
        },
        null,
        2,
      ),
      orcamento: JSON.stringify(
        {
          total_estimado: fmt(total),
          por_pessoa: fmt(total / guests),
          categorias: {
            buffet: fmt(buffet),
            decoracao: fmt(decoracao),
            som_iluminacao: fmt(som),
          },
        },
        null,
        2,
      ),
      checklist: JSON.stringify(
        [
          { item: `Confirmar buffet para ${guests} convidados`, status: "ok" },
          { item: "Enviar convite digital interativo", status: "ok" },
          { item: "Bloquear acervo de decoração na data", status: "ia_ready" },
        ],
        null,
        2,
      ),
    } as Record<string, string>,
  };
}

export function FirecrawlFestaLanding() {
  const [activeTab, setActiveTab] = useState("cronograma");
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [partyPrompt, setPartyPrompt] = useState(
    "Festa de 30 anos para 60 pessoas com buffet e DJ",
  );
  const [appliedPrompt, setAppliedPrompt] = useState(
    "Festa de 30 anos para 60 pessoas com buffet e DJ",
  );
  const aiPlan = useMemo(() => buildAiPartyPlan(appliedPrompt), [appliedPrompt]);

  return (
    <div className="bg-[#f9f9f9] text-[#111827] dark:bg-[#0b0f17] dark:text-white">
      {/* 1. Top Announcement Bar + Navbar Glassmorphic */}
      <div className="bg-gradient-to-r from-[#e11d48] to-[#7c3aed] px-4 py-2 text-center text-xs font-medium text-white">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          Festa Fácil 2.0 — Layout SaaS SOTA com Motion Frames & Estoque Vivo
        </span>
      </div>

      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#f9f9f9]/80 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b0f17]/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2 font-bold tracking-tight">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e11d48]" />
            Festa Fácil
          </div>
          <nav className="hidden items-center gap-6 text-xs font-medium text-neutral-600 dark:text-neutral-300 md:flex">
            <a href="#recursos" className="hover:text-[#e11d48]">
              Recursos
            </a>
            <a href="#comparativo" className="hover:text-[#e11d48]">
              Comparativo
            </a>
            <a href="#planos" className="hover:text-[#e11d48]">
              Planos
            </a>
            <a href="#catalogo" className="hover:text-[#e11d48]">
              Catálogo
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-md border border-black/10 px-2 py-1 font-mono text-[11px] text-neutral-500 dark:border-white/10 sm:inline-flex">
              <Command className="h-3 w-3" />K
            </span>
            <a
              href="#planos"
              className="rounded-lg bg-[#e11d48] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#be123c]"
            >
              Começar Agora
            </a>
          </div>
        </div>
      </header>

      {/* Container Mestre com 1px Hairline Grid */}
      <div className="mx-auto max-w-6xl border-x border-black/[0.06] dark:border-white/[0.08]">
        {/* 2. Hero Assimétrico + Playground Interativo */}
        <MotionSection className="border-b border-black/[0.06] px-6 pt-14 pb-16 dark:border-white/[0.08]">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e11d48]/30 bg-[#e11d48]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#e11d48]">
              INFRAESTRUTURA SOTA PARA EVENTOS
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-[-0.035em] leading-[1.05] sm:text-6xl">
              Transforme ideias em{" "}
              <span className="bg-gradient-to-r from-[#e11d48] to-[#7c3aed] bg-clip-text text-transparent">
                festas inesquecíveis
              </span>
            </h1>
            <p className="mt-4 text-base text-neutral-600 dark:text-neutral-300 sm:text-lg">
              Orçamentos instantâneos, cronograma inteligente, estoque por período e contratos
              organizados em um único painel.
            </p>
          </div>

          {/* Dashboard AI Live com Ultraleds + Motion Frames */}
          <div className="relative mx-auto mt-10 max-w-4xl rounded-2xl p-[1.5px] bg-gradient-to-r from-[#e11d48] via-[#7c3aed] to-[#06b6d4] shadow-[0_0_40px_-10px_rgba(225,29,72,0.45)]">
            <div className="rounded-[15px] bg-white/95 p-5 dark:bg-[#0f1420]/95">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-emerald-500">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  AI ENGINE LIVE • RESPOSTA AUTOMÁTICA
                </span>
                <div className="flex gap-3 font-mono text-[11px] text-neutral-500 tabular-nums">
                  <span>{aiPlan.guests} pax</span>
                  <span>•</span>
                  <span className="text-[#e11d48] font-semibold">{aiPlan.totalFmt}</span>
                  <span>•</span>
                  <span>{aiPlan.perGuestFmt}/pessoa</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={partyPrompt}
                  onChange={(e) => setPartyPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && setAppliedPrompt(partyPrompt)}
                  aria-label="Descreva sua festa"
                  className="flex-1 rounded-lg border border-black/10 bg-[#f9f9f9] px-4 py-2.5 text-sm outline-none focus:border-[#e11d48] dark:border-white/10 dark:bg-[#141923]"
                />
                <button
                  type="button"
                  onClick={() => setAppliedPrompt(partyPrompt)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#e11d48] to-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  <Wand2 className="h-4 w-4" />
                  Gerar Plano
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 border-b border-black/5 pb-3 dark:border-white/10">
                <AnimatedPillTabs
                  tabs={DEMO_TABS}
                  activeId={activeTab}
                  onChange={setActiveTab}
                  layoutId="hero-showcase-pill"
                />
                <span className="hidden font-mono text-xs text-neutral-500 sm:inline">
                  JSON / Tempo Real
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.pre
                  key={`${activeTab}-${appliedPrompt}`}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="mt-4 overflow-x-auto rounded-lg bg-[#111827] p-4 font-mono text-xs leading-relaxed text-emerald-300"
                >
                  {aiPlan.payloads[activeTab]}
                </motion.pre>
              </AnimatePresence>
            </div>
          </div>
        </MotionSection>

        {/* 3. Social Proof Marquee */}
        <div className="border-b border-black/[0.06] px-6 py-5 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {EVENT_TYPES.map((ev) => (
              <span
                key={ev}
                className="rounded-full border border-black/10 bg-white px-3.5 py-1 font-mono text-xs text-neutral-600 dark:border-white/10 dark:bg-[#141923] dark:text-neutral-300"
              >
                {ev}
              </span>
            ))}
          </div>
        </div>

        {/* 4. Bento Grid 3x2 */}
        <MotionSection
          className="border-b border-black/[0.06] px-6 py-16 dark:border-white/[0.08]"
          delay={0.05}
        >
          <div id="recursos" className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Tudo que sua operação precisa
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <FloatingBentoCard>
              <Wallet className="h-6 w-6 text-[#e11d48]" />
              <h3 className="mt-3 text-lg font-semibold">Orçamento Vivo</h3>
              <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
                Cálculo automático por convidado com margem e alertas de custo.
              </p>
            </FloatingBentoCard>
            <FloatingBentoCard>
              <Users className="h-6 w-6 text-[#7c3aed]" />
              <h3 className="mt-3 text-lg font-semibold">RSVP & Convidados</h3>
              <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
                Confirmação digital em tempo real com controle de mesas.
              </p>
            </FloatingBentoCard>
            <FloatingBentoCard>
              <Calendar className="h-6 w-6 text-[#e11d48]" />
              <h3 className="mt-3 text-lg font-semibold">Estoque por Período</h3>
              <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
                Zero conflitos de reserva na mesma data e controle de devolução.
              </p>
            </FloatingBentoCard>
          </div>
        </MotionSection>

        {/* 5. Comparativo Antes vs Festa Fácil */}
        <MotionSection
          className="border-b border-black/[0.06] px-6 py-16 dark:border-white/[0.08]"
          delay={0.05}
        >
          <div id="comparativo" className="grid gap-5 md:grid-cols-2">
            <FloatingBentoCard className="border-red-500/20">
              <span className="font-mono text-xs text-red-500">ANTES</span>
              <h3 className="mt-2 text-lg font-semibold">Planilhas & WhatsApp Caótico</h3>
              <ul className="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                <li className="flex items-center gap-2">
                  <X className="h-4 w-4 text-red-500" /> Peças alugadas duas vezes na mesma data
                </li>
                <li className="flex items-center gap-2">
                  <X className="h-4 w-4 text-red-500" /> Orçamentos demorados e sem padrão
                </li>
              </ul>
            </FloatingBentoCard>
            <FloatingBentoCard className="border-emerald-500/30">
              <span className="font-mono text-xs text-emerald-500">FESTA FÁCIL</span>
              <h3 className="mt-2 text-lg font-semibold">Painel Único Automatizado</h3>
              <ul className="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" /> Bloqueio automático de estoque por
                  período
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" /> Proposta e contrato prontos em
                  segundos
                </li>
              </ul>
            </FloatingBentoCard>
          </div>
        </MotionSection>

        {/* 6. Pricing Matrix */}
        <MotionSection
          className="border-b border-black/[0.06] px-6 py-16 dark:border-white/[0.08]"
          delay={0.05}
        >
          <div id="planos" className="text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">Planos transparentes</h2>
            <div className="mt-4 inline-flex justify-center">
              <AnimatedPillTabs
                tabs={[
                  { id: "monthly", label: "Mensal" },
                  { id: "annual", label: "Anual (-20%)" },
                ]}
                activeId={billing}
                onChange={(id) => setBilling(id as "monthly" | "annual")}
                layoutId="pricing-billing-pill"
              />
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PLANS.map((plan) => {
              const price = billing === "annual" ? plan.annual : plan.monthly;
              return (
                <FloatingBentoCard
                  key={plan.name}
                  className={plan.highlight ? "border-[#e11d48]/50 ring-1 ring-[#e11d48]/30" : ""}
                >
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="mt-1 text-xs text-neutral-500">{plan.desc}</p>
                  <div className="mt-4 font-mono text-3xl font-bold tabular-nums">
                    R$ {price}
                    <span className="text-xs font-normal text-neutral-500">/mês</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#e11d48]" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </FloatingBentoCard>
              );
            })}
          </div>
        </MotionSection>

        {/* 7. FAQ Interativo */}
        <MotionSection
          className="border-b border-black/[0.06] px-6 py-16 dark:border-white/[0.08]"
          delay={0.05}
        >
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
            Perguntas Frequentes
          </h2>
          <div className="mx-auto max-w-2xl space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#141923]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold"
                  >
                    {item.q}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-4 pb-3 text-sm text-neutral-600 dark:text-neutral-300">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </MotionSection>

        {/* 8. Footer Arquitetural */}
        <footer className="px-6 py-10 text-center text-xs text-neutral-500">
          Festa Fácil SaaS — Arquitetura SOTA com Motion Frames (`motion/react`)
        </footer>
      </div>
    </div>
  );
}

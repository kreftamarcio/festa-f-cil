import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Sparkles,
  Users,
  Wallet,
  Wand2,
  ArrowRight,
} from "lucide-react";
import {
  MotionSection,
  FloatingBentoCard,
  AnimatedPillTabs,
} from "./motion";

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

export function FirecrawlFestaLanding() {
  const [activeTab, setActiveTab] = useState("cronograma");
  const [partyPrompt, setPartyPrompt] = useState(
    "Festa de 30 anos para 60 pessoas com buffet e DJ"
  );

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#111827] dark:bg-[#111827] dark:text-white">
      {/* Top Announcement Bar (estilo Firecrawl com paleta Festas) */}
      <div className="bg-gradient-to-r from-[#e11d48] to-[#7c3aed] px-4 py-2 text-center text-xs font-medium text-white">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          Festa Fácil 2.0 — Planejamento inteligente com IA em tempo real
        </span>
      </div>

      {/* Hero Assimétrico + Interactive Showcase */}
      <MotionSection className="mx-auto max-w-6xl px-6 pt-14 pb-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e11d48]/30 bg-[#e11d48]/10 px-3 py-1 text-xs font-semibold text-[#e11d48]">
            Infraestrutura Moderna para Eventos
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl">
            Transforme ideias em{" "}
            <span className="bg-gradient-to-r from-[#e11d48] to-[#7c3aed] bg-clip-text text-transparent">
              festas inesquecíveis
            </span>
          </h1>
          <p className="mt-4 text-base text-neutral-600 dark:text-neutral-300 sm:text-lg">
            Orçamentos instantâneos, cronograma inteligente, lista de convidados
            e fornecedores organizados em um único painel.
          </p>
        </div>

        {/* Interactive Showcase Box (clone estrutural do playground Firecrawl) */}
        <FloatingBentoCard className="mx-auto mt-10 max-w-4xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={partyPrompt}
              onChange={(e) => setPartyPrompt(e.target.value)}
              aria-label="Descreva sua festa"
              className="flex-1 rounded-lg border border-black/10 bg-[#f9f9f9] px-4 py-2.5 text-sm outline-none focus:border-[#e11d48] dark:border-white/10 dark:bg-[#1a1a1a]"
            />
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#e11d48] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#be123c]"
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

          <pre className="mt-4 overflow-x-auto rounded-lg bg-[#111827] p-4 font-mono text-xs leading-relaxed text-emerald-300">
            {DEMO_PAYLOADS[activeTab]}
          </pre>
        </FloatingBentoCard>
      </MotionSection>

      {/* Bento Grid de Funcionalidades */}
      <MotionSection className="mx-auto max-w-6xl px-6 pb-20" delay={0.08}>
        <div className="grid gap-5 md:grid-cols-3">
          <FloatingBentoCard>
            <Wallet className="h-6 w-6 text-[#e11d48]" />
            <h3 className="mt-3 text-lg font-semibold">Orçamento Vivo</h3>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
              Cálculo automático por convidado com alertas de custo e metas.
            </p>
          </FloatingBentoCard>

          <FloatingBentoCard>
            <Users className="h-6 w-6 text-[#7c3aed]" />
            <h3 className="mt-3 text-lg font-semibold">RSVP & Convidados</h3>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
              Confirmação de presença digital com controle de mesas e restrições.
            </p>
          </FloatingBentoCard>

          <FloatingBentoCard>
            <Calendar className="h-6 w-6 text-[#e11d48]" />
            <h3 className="mt-3 text-lg font-semibold">Cronograma Zero-Erro</h3>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
              Linha do tempo minuto a minuto integrada aos fornecedores.
            </p>
          </FloatingBentoCard>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#e11d48]" />
            Motion Frames (`motion/react`)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#7c3aed]" />
            Dark & Light Mode Nativo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#e11d48]" />
            Pronto para Lovable
          </span>
        </div>
      </MotionSection>
    </div>
  );
}

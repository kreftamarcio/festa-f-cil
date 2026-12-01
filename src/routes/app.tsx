import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  DollarSign,
  FileText,
  Package,
  Plus,
  Store,
  Users,
} from "lucide-react";
import {
  AnimatedPillTabs,
  FloatingBentoCard,
  MotionSection,
} from "@/components/motion";

export const Route = createFileRoute("/app")({
  component: DecoratorAppPage,
});

const WORKSPACE_TABS = [
  { id: "geral", label: "Visão Geral" },
  { id: "agenda", label: "Agenda" },
  { id: "crm", label: "CRM Kanban" },
  { id: "estoque", label: "Estoque & Kits" },
  { id: "contratos", label: "Orçamentos & Contratos" },
  { id: "financeiro", label: "Financeiro" },
  { id: "loja", label: "Loja Pública" },
];

const CRM_STAGES = [
  "Novo contato",
  "Em atendimento",
  "Orçamento enviado",
  "Aguardando pagamento",
  "Reserva confirmada",
];

function DecoratorAppPage() {
  const [activeTab, setActiveTab] = useState("geral");

  return (
    <main className="min-h-screen bg-[#f9f9f9] px-6 py-10 text-[#111827] dark:bg-[#0b0f17] dark:text-white">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Workspace Multi-Abas — Festa Fácil
            </h1>
            <p className="text-xs text-neutral-500">
              Multi-tenant • Estoque por período • Financeiro em centavos
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#e11d48] px-4 py-2 text-xs font-semibold text-white hover:bg-[#be123c]"
          >
            <Plus className="h-4 w-4" />
            Nova reserva
          </button>
        </div>

        <AnimatedPillTabs
          tabs={WORKSPACE_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="workspace-main-tabs"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          >
            {activeTab === "geral" && (
              <MotionSection className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FloatingBentoCard>
                  <DollarSign className="h-5 w-5 text-[#e11d48]" />
                  <div className="mt-2 text-xs text-neutral-500">Faturamento Contratado</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums">R$ 18.450,00</div>
                </FloatingBentoCard>
                <FloatingBentoCard>
                  <Calendar className="h-5 w-5 text-[#7c3aed]" />
                  <div className="mt-2 text-xs text-neutral-500">Reservas Confirmadas</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums">24</div>
                </FloatingBentoCard>
                <FloatingBentoCard>
                  <Package className="h-5 w-5 text-[#e11d48]" />
                  <div className="mt-2 text-xs text-neutral-500">Retiradas Hoje</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums">6</div>
                </FloatingBentoCard>
                <FloatingBentoCard>
                  <Users className="h-5 w-5 text-[#7c3aed]" />
                  <div className="mt-2 text-xs text-neutral-500">Taxa de Conversão</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums">42%</div>
                </FloatingBentoCard>
              </MotionSection>
            )}

            {activeTab === "crm" && (
              <div className="grid gap-4 md:grid-cols-5">
                {CRM_STAGES.map((stage) => (
                  <FloatingBentoCard key={stage}>
                    <div className="font-mono text-xs font-semibold text-[#e11d48]">
                      {stage}
                    </div>
                    <p className="mt-2 text-xs text-neutral-500">
                      Integrado ao WhatsApp & Orçamentos
                    </p>
                  </FloatingBentoCard>
                ))}
              </div>
            )}

            {activeTab !== "geral" && activeTab !== "crm" && (
              <FloatingBentoCard>
                <div className="flex items-center gap-2 font-semibold">
                  {activeTab === "contratos" ? (
                    <FileText className="h-5 w-5 text-[#e11d48]" />
                  ) : activeTab === "loja" ? (
                    <Store className="h-5 w-5 text-[#7c3aed]" />
                  ) : (
                    <Package className="h-5 w-5 text-[#e11d48]" />
                  )}
                  <span className="capitalize">Módulo {activeTab}</span>
                </div>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
                  Operação multi-tenant sincronizada com o banco PostgreSQL e motor de disponibilidade por período.
                </p>
              </FloatingBentoCard>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

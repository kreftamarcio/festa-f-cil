import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Calendar,
  DollarSign,
  Package,
  Plus,
  Users,
} from "lucide-react";
import { MotionSection, FloatingBentoCard, AnimatedPillTabs } from "@/components/motion";

export const Route = createFileRoute("/app")({
  component: DecoratorAppPage,
});

const CRM_STAGES = [
  "Novo contato",
  "Orçamento enviado",
  "Aguardando pagamento",
  "Reserva confirmada",
];

function DecoratorAppPage() {
  const [period, setPeriod] = useState("mes");

  return (
    <main className="min-h-screen bg-[#f9f9f9] px-6 py-10 text-[#111827] dark:bg-[#0b0f17] dark:text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Painel do Decorador
            </h1>
            <p className="text-xs text-neutral-500">
              Multi-tenant • Estoque por período • Financeiro em centavos
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AnimatedPillTabs
              tabs={[
                { id: "hoje", label: "Hoje" },
                { id: "semana", label: "Semana" },
                { id: "mes", label: "Mês" },
              ]}
              activeId={period}
              onChange={setPeriod}
              layoutId="app-period-pill"
            />
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#e11d48] px-4 py-2 text-xs font-semibold text-white hover:bg-[#be123c]"
            >
              <Plus className="h-4 w-4" />
              Nova reserva
            </button>
          </div>
        </div>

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

        <MotionSection delay={0.05}>
          <h2 className="mb-4 text-lg font-semibold">Funil CRM (Kanban)</h2>
          <div className="grid gap-4 md:grid-cols-4">
            {CRM_STAGES.map((stage) => (
              <FloatingBentoCard key={stage}>
                <div className="font-mono text-xs font-semibold text-[#e11d48]">
                  {stage}
                </div>
                <p className="mt-2 text-xs text-neutral-500">
                  Sincronizado com WhatsApp & Orçamentos
                </p>
              </FloatingBentoCard>
            ))}
          </div>
        </MotionSection>
      </div>
    </main>
  );
}

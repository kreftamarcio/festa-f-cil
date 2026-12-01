import { createFileRoute } from "@tanstack/react-router";
import { Building2, ShieldCheck, TrendingUp } from "lucide-react";
import { MotionSection, FloatingBentoCard } from "@/components/motion";

export const Route = createFileRoute("/admin")({
  component: SuperAdminPage,
});

function SuperAdminPage() {
  return (
    <main className="min-h-screen bg-[#f9f9f9] px-6 py-10 text-[#111827] dark:bg-[#0b0f17] dark:text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <span className="font-mono text-xs text-[#e11d48]">SUPER ADMIN SAAS</span>
          <h1 className="text-2xl font-bold tracking-tight">
            Governança Global da Plataforma
          </h1>
        </div>

        <MotionSection className="grid gap-4 sm:grid-cols-3">
          <FloatingBentoCard>
            <TrendingUp className="h-5 w-5 text-[#e11d48]" />
            <div className="mt-2 text-xs text-neutral-500">MRR Recorrente</div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums">R$ 42.800,00</div>
          </FloatingBentoCard>
          <FloatingBentoCard>
            <Building2 className="h-5 w-5 text-[#7c3aed]" />
            <div className="mt-2 text-xs text-neutral-500">Empresas Ativas</div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums">318</div>
          </FloatingBentoCard>
          <FloatingBentoCard>
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <div className="mt-2 text-xs text-neutral-500">Isolamento Multi-Tenant</div>
            <div className="mt-1 font-mono text-2xl font-bold">RLS + Audit</div>
          </FloatingBentoCard>
        </MotionSection>
      </div>
    </main>
  );
}


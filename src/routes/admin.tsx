import { createFileRoute } from "@tanstack/react-router";
import { Building2, ShieldCheck, Wallet, CalendarCheck2 } from "lucide-react";
import { Cruzetas } from "@/components/home/Secao";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Governança da plataforma | Festa Fácil" },
      {
        name: "description",
        content: "Painel de arquitetura e governança multi-tenant do Festa Fácil.",
      },
    ],
  }),
  component: SuperAdminPage,
});

const PILARES = [
  {
    id: "rls",
    rotulo: "Isolamento multi-tenant",
    estado: "RLS + Audit",
    detalhe: "Políticas por organização definidas nos schemas SQL do repositório.",
    Icone: ShieldCheck,
  },
  {
    id: "centavos",
    rotulo: "Precisão financeira",
    estado: "Inteiros em centavos",
    detalhe: "Cálculo monetário sem ponto flutuante em src/lib/domain.",
    Icone: Wallet,
  },
  {
    id: "janela",
    rotulo: "Motor de estoque",
    estado: "Bloqueio por período",
    detalhe: "Retirada, evento, devolução e limpeza avaliados antes da confirmação.",
    Icone: CalendarCheck2,
  },
  {
    id: "assinaturas",
    rotulo: "Assinaturas e métricas",
    estado: "Aguardando ativação",
    detalhe: "MRR e contagem de empresas só aparecem após conexão com banco real.",
    Icone: Building2,
  },
] as const;

function SuperAdminPage() {
  return (
    <main className="px-3 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl border-x border-b border-border bg-card">
        <header className="relative px-4 py-10 md:px-8 md:py-12">
          <Cruzetas />
          <p className="rotulo">[ Super Admin ] Governança da plataforma</p>
          <h1 className="type-title mt-3 max-w-3xl text-balance text-foreground">
            Estado real da arquitetura SaaS.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Esta tela não exibe faturamento nem contagem de clientes enquanto o banco de produção
            não estiver conectado e autenticado.
          </p>
        </header>

        <ul className="grid border-t border-border sm:grid-cols-2">
          {PILARES.map(({ id, rotulo, estado, detalhe, Icone }) => (
            <li
              key={id}
              className="border-b border-border p-4 last:border-b-0 sm:odd:border-r sm:nth-last-2:border-b-0 md:p-8"
            >
              <p className="rotulo flex items-center gap-2">
                <Icone className="h-4 w-4 text-foreground" aria-hidden="true" />
                {rotulo}
              </p>
              <p className="mt-3 font-display text-3xl font-light text-foreground">{estado}</p>
              <p className="mt-2 text-base text-muted-foreground">{detalhe}</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

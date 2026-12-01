import { createFileRoute } from "@tanstack/react-router";
import { FloatingBentoCard, MotionSection } from "@/components/motion";

export const Route = createFileRoute("/sitemap")({
  component: SitemapPage,
});

const CLUSTERS = [
  {
    title: "Recursos Core",
    links: [
      "/recursos/estoque-por-periodo",
      "/recursos/composicao-de-kits",
      "/recursos/orcamentos-whatsapp",
      "/recursos/contratos-digitais-pdf",
      "/recursos/crm-kanban-decoracao",
      "/recursos/financeiro-sinal-saldo",
      "/recursos/loja-virtual-decorador",
      "/recursos/etiquetas-qr-code",
    ],
  },
  {
    title: "Segmentos",
    links: [
      "/segmentos/pegue-e-monte",
      "/segmentos/decoradores-personalizados",
      "/segmentos/decoracao-com-baloes",
      "/segmentos/locadora-de-mobiliario",
      "/segmentos/eventos-corporativos",
      "/segmentos/multi-lojas-e-filiais",
    ],
  },
  {
    title: "Ferramentas & Painéis",
    links: [
      "/",
      "/app",
      "/admin",
      "/ferramentas/calculadora-de-preco-pegue-e-monte",
      "/ferramentas/gerador-de-contrato-locacao-pdf",
      "/ferramentas/checklist-de-festa-ia",
    ],
  },
];

function SitemapPage() {
  return (
    <main className="min-h-screen bg-[#f9f9f9] px-6 py-12 text-[#111827] dark:bg-[#0b0f17] dark:text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <span className="font-mono text-xs text-[#e11d48]">SEO PROGRAMÁTICO</span>
          <h1 className="text-3xl font-bold tracking-tight">Sitemap Festa Fácil</h1>
        </div>
        <MotionSection className="grid gap-5 md:grid-cols-3">
          {CLUSTERS.map((c) => (
            <FloatingBentoCard key={c.title}>
              <h2 className="text-base font-semibold">{c.title}</h2>
              <ul className="mt-3 space-y-1.5 font-mono text-xs text-neutral-600 dark:text-neutral-300">
                {c.links.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </FloatingBentoCard>
          ))}
        </MotionSection>
      </div>
    </main>
  );
}


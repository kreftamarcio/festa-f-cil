import { createFileRoute, Link } from "@tanstack/react-router";
import { Cruzetas } from "@/components/home/Secao";

export const Route = createFileRoute("/sitemap")({
  head: () => ({
    meta: [
      { title: "Mapa de rotas | Festa Fácil" },
      { name: "description", content: "Rotas publicadas do Festa Fácil." },
    ],
  }),
  component: SitemapPage,
});

const ROTAS_ATIVAS = [
  {
    to: "/" as const,
    caminho: "/",
    titulo: "Página inicial",
    descricao: "Estoque ao vivo por sábado, módulos interativos, planos e dúvidas.",
  },
  {
    to: "/app" as const,
    caminho: "/app",
    titulo: "App operacional",
    descricao: "Prévia do painel multi-tenant com agenda, funil e módulos.",
  },
  {
    to: "/marketplace" as const,
    caminho: "/marketplace",
    titulo: "Vitrine de referência",
    descricao: "Catálogo com busca, categorias, limite de preço e seleção para orçamento.",
  },
  {
    to: "/admin" as const,
    caminho: "/admin",
    titulo: "Governança da plataforma",
    descricao: "Visão de arquitetura multi-tenant, centavos e regras de isolamento.",
  },
] as const;

function SitemapPage() {
  return (
    <main className="px-3 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl border-x border-b border-border bg-card">
        <header className="relative px-4 py-10 md:px-8 md:py-12">
          <Cruzetas />
          <p className="rotulo">[ Mapa do site ] Rotas publicadas</p>
          <h1 className="type-title mt-3 max-w-3xl text-balance text-foreground">
            Todas as páginas ativas do Festa Fácil.
          </h1>
        </header>

        <ul className="grid border-t border-border sm:grid-cols-2">
          {ROTAS_ATIVAS.map((rota) => (
            <li
              key={rota.caminho}
              className="border-b border-border p-4 last:border-b-0 sm:odd:border-r sm:nth-last-2:border-b-0 md:p-8"
            >
              <Link
                to={rota.to}
                className="extend-touch-target block underline-offset-4 hover:underline"
              >
                <span className="rotulo block">{rota.caminho}</span>
                <span className="mt-2 block font-display text-2xl font-light text-foreground">
                  {rota.titulo}
                </span>
              </Link>
              <p className="mt-2 text-base text-muted-foreground">{rota.descricao}</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

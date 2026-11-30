import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/shopify";
import { ProductCard } from "@/components/ProductCard";
import { SaasCommercialSections } from "@/components/SaasCommercialSections";

const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: () => fetchProducts(24),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Festa Fácil — Plataforma SaaS para Decoração e Locação de Festas" },
      {
        name: "description",
        content:
          "Gerencie decorações, reservas, clientes, estoque por período, contratos e financeiro em um único lugar.",
      },
      {
        property: "og:title",
        content: "Festa Fácil — Plataforma SaaS para Decoração e Locação de Festas",
      },
      {
        property: "og:description",
        content:
          "Controle total da sua empresa de decoração, Pegue e Monte e locação de festas no computador ou celular.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Index,
});

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);

  return (
    <main>
      <SaasCommercialSections />

      <section id="catalogo" className="bg-background section-y">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="type-title text-foreground">Catálogo conectado</h2>
          <p className="type-lead mt-3 max-w-2xl text-muted-foreground">
            Demonstração de vitrine integrada com itens reais cadastrados na loja conectada.
          </p>

          {products.length === 0 ? (
            <div className="mt-8 rounded-md border border-dashed border-input bg-secondary p-10 text-left">
              <p className="font-display text-xl font-semibold text-foreground">
                Nenhum item publicado na vitrine ainda
              </p>
              <p className="mt-2 max-w-xl text-base text-muted-foreground">
                Conecte o catálogo da loja ou aplique os sprints do Supabase para exibir seus kits e
                peças com disponibilidade ao vivo por data da festa.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.node.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="border-t border-border bg-secondary py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-end md:justify-between md:px-8">
          <div>
            <p className="font-display text-2xl font-bold text-foreground">Festa Fácil</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Plataforma de gestão para empresas de decoração, Pegue e Monte e locação de festas.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-foreground">
            <a href="#planos" className="hover:text-primary">
              Planos
            </a>
            <a href="#faq" className="hover:text-primary">
              Suporte e FAQ
            </a>
            <a href="#catalogo" className="hover:text-primary">
              Catálogo
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

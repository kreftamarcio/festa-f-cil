import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { fetchProducts } from "@/lib/shopify";
import { ProductCard } from "@/components/ProductCard";

const productsQuery = queryOptions({ queryKey: ["products"], queryFn: () => fetchProducts(24) });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Festa Fácil — Tudo para sua festa" },
      { name: "description", content: "Decoração, descartáveis e lembrancinhas para festas, com entrega em casa." },
      { property: "og:title", content: "Festa Fácil — Tudo para sua festa" },
      { property: "og:description", content: "Decoração, descartáveis e lembrancinhas para festas, com entrega em casa." },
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
      <section className="relative overflow-hidden bg-festive">
        <div className="confetti pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
          <span className="inline-flex items-center gap-2 rounded-full bg-background/80 px-3 py-1 text-sm font-medium text-primary">
            <Sparkles className="h-4 w-4" /> Loja de artigos para festas
          </span>
          <h1 className="mt-6 max-w-3xl font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Sua festa pronta, <em className="text-primary">sem complicação.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Decoração, descartáveis e lembrancinhas escolhidos a dedo — entregues na sua porta.
          </p>
          <a href="#produtos" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-soft hover:opacity-90">
            Ver produtos
          </a>
        </div>
      </section>

      <section id="produtos" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-3xl font-semibold md:text-4xl">Produtos</h2>
        {products.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border p-12 text-center">
            <p className="text-lg font-medium">Nenhum produto encontrado</p>
            <p className="mt-2 text-muted-foreground">Os produtos cadastrados na loja aparecerão aqui.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.node.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

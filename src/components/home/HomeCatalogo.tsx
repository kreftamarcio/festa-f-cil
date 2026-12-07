import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/ProductCard";
import { fetchProducts } from "@/lib/shopify";

/**
 * Vitrine com os itens da loja conectada. A busca roda no navegador, depois que a página
 * abre: a home não espera mais a loja responder para aparecer.
 */
export function HomeCatalogo() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(24),
  });

  if (isPending) {
    return (
      <div role="status" className="border-t border-border px-4 py-8 md:px-8">
        <p className="rotulo">Carregando a vitrine</p>
        <div aria-hidden="true" className="mt-4 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-square bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="border-t border-border px-4 py-8 md:px-8">
        <p className="text-lg text-foreground">Não deu para carregar a vitrine agora.</p>
        <p className="mt-1 max-w-xl text-base text-muted-foreground">
          A loja conectada não respondeu. O resto da página funciona normalmente.
        </p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="touch-target mt-4 rounded-md border border-foreground px-5 text-base text-foreground hover:bg-secondary"
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="border-t border-border px-4 py-8 md:px-8">
        <p className="text-lg text-foreground">Nenhum item publicado na vitrine ainda.</p>
        <p className="mt-1 max-w-xl text-base text-muted-foreground">
          Quando a loja publicar kits e peças, eles aparecem aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-border px-4 py-8 md:px-8">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((produto) => (
          <ProductCard key={produto.node.id} product={produto} />
        ))}
      </div>
    </div>
  );
}

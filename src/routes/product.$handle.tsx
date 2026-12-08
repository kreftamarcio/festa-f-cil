import { useState } from "react";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Package } from "lucide-react";
import { fetchProductByHandle, formatPrice } from "@/lib/shopify";
import { AddToCartButton } from "@/components/AddToCartButton";
import { Cruzetas } from "@/components/home/Secao";

const productQuery = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: async () => {
      const p = await fetchProductByHandle(handle);
      if (!p) throw notFound();
      return p;
    },
  });

export const Route = createFileRoute("/product/$handle")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.handle)),
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.node.title} | Festa Fácil` : "Produto | Festa Fácil";
    const description =
      loaderData?.node.description.slice(0, 155) || "Artigos para festas no Festa Fácil.";
    const img = loaderData?.node.images.edges[0]?.node.url;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(img
          ? [
              { property: "og:image", content: img },
              { name: "twitter:image", content: img },
            ]
          : []),
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: ProductPage,
  notFoundComponent: () => (
    <main className="px-3 py-12 md:px-6">
      <div className="mx-auto max-w-3xl border border-border bg-card p-6 md:p-12">
        <p className="rotulo">[ 404 ] Produto não encontrado</p>
        <h1 className="type-title mt-4 text-foreground">Este item não está na vitrine.</h1>
        <Link
          to="/"
          className="touch-target extend-touch-target mt-8 inline-flex items-center justify-center rounded-md bg-primary px-6 text-base text-primary-foreground"
        >
          Voltar à loja
        </Link>
      </div>
    </main>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="px-3 py-12 md:px-6">
      <div className="mx-auto max-w-3xl border border-border bg-card p-6 md:p-12">
        <p className="rotulo text-destructive">[ Erro ] Falha ao carregar</p>
        <h1 className="type-title mt-4 text-foreground">Não foi possível abrir o item.</h1>
        <p className="mt-3 text-base text-muted-foreground">
          {error instanceof Error ? error.message : "Tente novamente em instantes."}
        </p>
      </div>
    </main>
  ),
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(handle));
  const p = product.node;
  const variants = p.variants.edges.map((e) => e.node);
  const [variantId, setVariantId] = useState(variants[0]?.id);
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const [imgIdx, setImgIdx] = useState(0);
  const images = p.images.edges.map((e) => e.node);
  const mainImg = images[imgIdx] ?? images[0];

  return (
    <main className="px-3 pb-12 md:px-6">
      <div className="mx-auto max-w-6xl border-x border-b border-border bg-card">
        <div className="relative border-b border-border px-4 py-4 md:px-8">
          <Cruzetas />
          <Link
            to="/"
            className="touch-target extend-touch-target inline-flex items-center gap-2 text-base text-foreground underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar para a loja
          </Link>
        </div>

        <div className="grid md:grid-cols-2">
          <div className="border-b border-border p-4 md:border-b-0 md:border-r md:p-8">
            <div className="aspect-square overflow-hidden border border-border bg-secondary">
              {mainImg ? (
                <img
                  src={mainImg.url}
                  alt={mainImg.altText ?? p.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                  <Package className="h-10 w-10" aria-hidden="true" />
                  <span className="rotulo">Sem foto cadastrada</span>
                </div>
              )}
            </div>
            {images.length > 1 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {images.map((im, i) => (
                  <button
                    key={im.url}
                    type="button"
                    aria-label={`Ver imagem ${i + 1}`}
                    onClick={() => setImgIdx(i)}
                    className={`extend-touch-target h-16 w-16 overflow-hidden border-2 ${
                      i === imgIdx ? "border-foreground" : "border-border"
                    }`}
                  >
                    <img src={im.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="p-4 md:p-8">
            <p className="rotulo">Item da vitrine</p>
            <h1 className="type-title mt-3 text-balance text-foreground">{p.title}</h1>
            {variant ? (
              <p className="tabular mt-4 font-mono text-3xl text-foreground">
                {formatPrice(variant.price.amount, variant.price.currencyCode)}
              </p>
            ) : null}
            {variants.length > 1 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={v.id === variant?.id}
                    onClick={() => setVariantId(v.id)}
                    className={`touch-target extend-touch-target rounded-md border px-4 text-base transition-colors duration-150 ${
                      v.id === variant?.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input text-foreground hover:bg-secondary"
                    }`}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            ) : null}
            <AddToCartButton
              product={product}
              variant={variant}
              className="touch-target extend-touch-target mt-8 w-full rounded-md sm:w-auto"
            />
            {p.description ? (
              <p className="mt-8 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                {p.description}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}

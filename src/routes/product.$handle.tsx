import { useState } from "react";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Package } from "lucide-react";
import { fetchProductByHandle, formatPrice } from "@/lib/shopify";
import { AddToCartButton } from "@/components/AddToCartButton";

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
    const title = loaderData ? `${loaderData.node.title} — Festa Fácil` : "Produto — Festa Fácil";
    const description =
      loaderData?.node.description.slice(0, 155) || "Artigos para festas na Festa Fácil.";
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
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Produto não encontrado</h1>
      <Link to="/" className="mt-6 inline-block text-primary underline">
        Voltar à loja
      </Link>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Não foi possível carregar</h1>
      <p className="mt-2 text-muted-foreground">
        {error instanceof Error ? error.message : "Tente novamente."}
      </p>
    </div>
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
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden bg-muted">
            {mainImg ? (
              <img
                src={mainImg.url}
                alt={mainImg.altText ?? p.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <Package className="h-10 w-10" aria-hidden="true" />
                <span className="text-sm">Sem foto cadastrada</span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((im, i) => (
                <button
                  key={im.url}
                  onClick={() => setImgIdx(i)}
                  className={`h-16 w-16 overflow-hidden border-2 ${
                    i === imgIdx ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={im.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="font-display text-4xl font-semibold leading-tight">{p.title}</h1>
          {variant && (
            <p className="tabular mt-4 text-2xl font-bold text-primary">
              {formatPrice(variant.price.amount, variant.price.currencyCode)}
            </p>
          )}
          {variants.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {variants.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVariantId(v.id)}
                  className={`touch-target rounded-md border px-4 py-2 text-sm ${
                    v.id === variant?.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  }`}
                >
                  {v.title}
                </button>
              ))}
            </div>
          )}
          <AddToCartButton
            product={product}
            variant={variant}
            className="touch-target mt-8 w-full rounded-md sm:w-auto"
          />
          {p.description && (
            <p className="mt-8 whitespace-pre-line text-muted-foreground">{p.description}</p>
          )}
        </div>
      </div>
    </main>
  );
}

import { Link } from "@tanstack/react-router";
import { formatPrice, type ShopifyProduct } from "@/lib/shopify";
import { AddToCartButton } from "@/components/AddToCartButton";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const p = product.node;
  const img = p.images.edges[0]?.node;
  const variant = p.variants.edges[0]?.node;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-transform hover:-translate-y-1">
      <Link to="/product/$handle" params={{ handle: p.handle }} className="block aspect-square overflow-hidden bg-muted">
        {img ? (
          <img src={img.url} alt={img.altText ?? p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🎉</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Link to="/product/$handle" params={{ handle: p.handle }}>
          <h3 className="font-display text-lg font-semibold leading-tight">{p.title}</h3>
        </Link>
        {p.description && <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="text-lg font-bold text-primary">
            {formatPrice(p.priceRange.minVariantPrice.amount, p.priceRange.minVariantPrice.currencyCode)}
          </span>
          <AddToCartButton product={product} variant={variant} className="rounded-full" />
        </div>
      </div>
    </article>
  );
}

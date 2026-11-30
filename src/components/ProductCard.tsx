import { Link } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { formatPrice, type ShopifyProduct } from "@/lib/shopify";
import { AddToCartButton } from "@/components/AddToCartButton";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const p = product.node;
  const img = p.images.edges[0]?.node;
  const variant = p.variants.edges[0]?.node;

  return (
    <article className="flex flex-col bg-card">
      <Link
        to="/product/$handle"
        params={{ handle: p.handle }}
        className="block aspect-square overflow-hidden bg-muted"
      >
        {img ? (
          <img
            src={img.url}
            alt={img.altText ?? p.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Package className="h-8 w-8" aria-hidden="true" />
            <span className="text-sm">Sem foto cadastrada</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 py-4">
        <Link to="/product/$handle" params={{ handle: p.handle }}>
          <h3 className="font-display text-xl font-semibold leading-tight text-foreground hover:text-primary">
            {p.title}
          </h3>
        </Link>
        {p.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="tabular text-lg font-bold text-foreground">
            {formatPrice(
              p.priceRange.minVariantPrice.amount,
              p.priceRange.minVariantPrice.currencyCode,
            )}
          </span>
          <AddToCartButton
            product={product}
            variant={variant}
            className="touch-target rounded-md"
          />
        </div>
      </div>
    </article>
  );
}

import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import type { ShopifyProduct, ShopifyVariant } from "@/lib/shopify";

export function AddToCartButton({
  product,
  variant,
  className,
}: {
  product: ShopifyProduct;
  variant: ShopifyVariant | undefined;
  className?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const disabled = isLoading || !variant || !variant.availableForSale;

  return (
    <Button
      className={className}
      disabled={disabled}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!variant) return;
        await addItem({
          product,
          variantId: variant.id,
          variantTitle: variant.title,
          price: variant.price,
          quantity: 1,
          selectedOptions: variant.selectedOptions,
        });
        toast.success("Adicionado à sacola", {
          description: product.node.title,
          position: "top-center",
        });
      }}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : variant?.availableForSale === false ? (
        "Esgotado"
      ) : (
        "Adicionar à sacola"
      )}
    </Button>
  );
}

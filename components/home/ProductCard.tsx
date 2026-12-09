import { ProductType } from "@/types";
import { Plus, Store } from "lucide-react";
import Link from "next/link";
import productPlaceHolder from "../../public/images/placeholder-product.png";
import { SafeImage } from "../SafeImage";

type ProductCardProps = {
  product: ProductType;
};

export default function ProductCard({ product }: ProductCardProps) {
  const prices = product.variants?.map((v) => v.price) ?? [];
  const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const totalStock =
    product.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0;
  const isOutOfStock = totalStock <= 0;
  const variantCount = product.variants?.length ?? 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <article
        className={`flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_12px_28px_-14px_rgba(21,122,75,0.22)] ${
          isOutOfStock ? "opacity-75" : ""
        }`}
      >
        {/* Product Image */}
        <div className="relative aspect-square w-full overflow-hidden bg-surface-subtle">
          <SafeImage
            src={product.imageUrl || productPlaceHolder}
            alt={product.name}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? "grayscale" : ""
            }`}
          />

          {/* Variant count pill */}
          {!isOutOfStock && variantCount > 1 && (
            <span className="absolute left-2.5 top-2.5 rounded-full border border-border/60 bg-card/90 px-2 py-0.5 text-[10px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
              {variantCount} varian
            </span>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-foreground/45 backdrop-blur-[1px]">
              <span className="rounded-full bg-brand-coral px-3 py-1 text-xs font-bold text-brand-coral-foreground shadow-sm">
                Stok Habis
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-3.5">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h3>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Store className="h-3.5 w-3.5 shrink-0 text-primary/70" aria-hidden="true" />
            <span className="truncate">{product.sellerName}</span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 pt-3.5">
            <div className="min-w-0">
              <span className="block text-[11px] text-muted-foreground">
                Mulai dari
              </span>
              <span className="block truncate text-base font-extrabold tracking-tight text-primary tabular-nums">
                Rp {lowestPrice.toLocaleString("id-ID")}
              </span>
            </div>

            {!isOutOfStock && (
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              >
                <Plus className="h-4 w-4" />
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}

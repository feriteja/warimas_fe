import React from "react";
import { SafeImage } from "../SafeImage";
import { ProductType } from "@/types";
import { formatIDR } from "@/lib/utils";
import Link from "next/link";
import { Plus, Store } from "lucide-react";
import productPlaceHolder from "../../public/images/placeholder-product.png";

const getProductPriceDisplay = (variants: any[]) => {
  if (!variants || variants.length === 0) return "Rp 0";
  const prices = variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatIDR(min) : `${formatIDR(min)} – ${formatIDR(max)}`;
};

const ProductCard = ({ product }: { product: ProductType }) => {
  const totalStock =
    product.variants?.reduce((sum, v) => sum + (v.stock ?? 0), 0) ?? 0;
  const isOutOfStock = product.variants && product.variants.length > 0 && totalStock <= 0;
  const variantCount = product.variants?.length ?? 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <article
        className={`flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_12px_28px_-14px_rgba(21,122,75,0.22)] ${
          isOutOfStock ? "opacity-75" : ""
        }`}
      >
        {/* Image Area */}
        <div className="relative aspect-square w-full overflow-hidden bg-surface-subtle">
          <SafeImage
            src={product.imageUrl || productPlaceHolder}
            alt={product.name}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? "grayscale" : ""
            }`}
          />

          {!isOutOfStock && variantCount > 1 && (
            <span className="absolute left-2.5 top-2.5 rounded-full border border-border/60 bg-card/90 px-2.5 py-0.5 text-[10px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
              {variantCount} varian
            </span>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-foreground/45 backdrop-blur-[1px]">
              <span className="rounded-full bg-brand-coral px-3 py-1 text-xs font-bold text-brand-coral-foreground shadow-sm">
                Stok Habis
              </span>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          {product.categoryName && (
            <span className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-primary/80">
              {product.categoryName}
            </span>
          )}

          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h3>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Store
              className="h-3.5 w-3.5 shrink-0 text-primary/70"
              aria-hidden="true"
            />
            <span className="truncate">{product.sellerName}</span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 pt-3.5">
            <span className="truncate text-base font-extrabold tracking-tight text-primary tabular-nums">
              {getProductPriceDisplay(product.variants)}
            </span>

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
};

export default ProductCard;

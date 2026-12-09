import { SafeImage } from "@/components/SafeImage";
import { ProductType, VariantType } from "@/types";
import { BadgeCheck, Store } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import placeHolder from "../../../../public/images/placeholder-product.png";

interface ProductGalleryProps {
  product: ProductType;
  selectedVariant: VariantType | null;
  setSelectedVariant: (v: VariantType | null) => void;
  isOutOfStock: boolean;
}

export function ProductGallery({
  product,
  selectedVariant,
  setSelectedVariant,
  isOutOfStock,
}: ProductGalleryProps) {
  const variants = product.variants ?? [];
  const scrollRef = useRef<HTMLDivElement>(null);

  const mainImage = useMemo(
    () => selectedVariant?.imageUrl || product.imageUrl || placeHolder,
    [selectedVariant?.imageUrl, product.imageUrl],
  );

  useEffect(() => {
    if (selectedVariant && scrollRef.current) {
      const activeNode = scrollRef.current.querySelector(
        `[data-variant-id="${selectedVariant.id}"]`,
      );
      if (activeNode) {
        activeNode.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }
    }
  }, [selectedVariant]);

  return (
    <div className="space-y-4 lg:col-span-4">
      <div className="space-y-3">
        <div className="group relative aspect-square overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xs">
          <SafeImage
            key={typeof mainImage === "string" ? mainImage : placeHolder.src}
            src={mainImage}
            alt={product.name}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 33vw, 100vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? "grayscale" : ""
            }`}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-foreground/45 backdrop-blur-[2px]">
              <span className="rounded-full bg-brand-coral px-5 py-2 text-xs font-bold uppercase tracking-wider text-brand-coral-foreground shadow-lg">
                Stok Habis
              </span>
            </div>
          )}
        </div>

        {/* Thumbnails */}
        {variants.length > 1 && (
          <div
            ref={scrollRef}
            className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1"
          >
            {variants.map((v) => {
              const isSelected = selectedVariant?.id === v.id;
              return (
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Lihat gambar varian ${v.name}`}
                  key={v.id}
                  data-variant-id={v.id}
                  onClick={() => setSelectedVariant(v)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-card transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    isSelected
                      ? "border-primary opacity-100 shadow-xs"
                      : "border-border/80 opacity-75 hover:border-primary/40 hover:opacity-100"
                  }`}
                >
                  <SafeImage
                    src={v.imageUrl || product.imageUrl || placeHolder}
                    alt={v.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Seller Info Card */}
      <div className="hidden items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-[0_1px_2px_rgba(20,33,26,0.03)] lg:flex">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
          <Store size={22} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-bold text-foreground">
              {product.sellerName || "Warimas Official"}
            </p>
            <BadgeCheck
              className="h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Mitra Terverifikasi • Siap Kirim
          </p>
        </div>
      </div>
    </div>
  );
}

import { ProductType, VariantType } from "@/types";
import { BadgeCheck, Check, Minus, Plus, Store } from "lucide-react";

interface ProductInfoProps {
  product: ProductType;
  selectedVariant: VariantType | null;
  setSelectedVariant: (v: VariantType) => void;
  qty: number;
  setQty: (q: number | ((prev: number) => number)) => void;
  price: number;
  stock: number;
}

export function ProductInfo({
  product,
  selectedVariant,
  setSelectedVariant,
  qty,
  setQty,
  price,
  stock,
}: ProductInfoProps) {
  const variants = product.variants ?? [];
  const isOutOfStock = stock <= 0;

  return (
    <div className="mt-6 space-y-6 lg:col-span-5 lg:mt-0">
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-6">
        {/* Category / Subcategory Pills */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {product.categoryName && (
            <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              {product.categoryName}
            </span>
          )}
          {product.subcategoryName && (
            <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
              {product.subcategoryName}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">
          {product.name}
        </h1>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-3xl font-extrabold tracking-tight text-primary tabular-nums">
            Rp {price.toLocaleString("id-ID")}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isOutOfStock
                ? "bg-brand-coral-soft text-brand-coral"
                : "bg-accent text-accent-foreground"
            }`}
          >
            {isOutOfStock ? "Stok Habis" : `Stok tersedia: ${stock}`}
          </span>
        </div>

        <div className="my-5 h-px w-full bg-border/80" />

        {/* Variants */}
        {variants.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Pilih Varian
              </span>
              {selectedVariant && (
                <span className="text-xs font-semibold text-foreground">
                  {selectedVariant.name}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                const isDisabled = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isDisabled}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQty(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      isSelected
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:bg-surface-subtle"
                    } ${
                      isDisabled
                        ? "cursor-not-allowed opacity-40 line-through"
                        : ""
                    }`}
                  >
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span>{v.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile/Tablet Quantity Selector */}
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-border/80 bg-surface-subtle p-3.5 lg:hidden">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Jumlah
            </p>
            <p className="text-xs text-muted-foreground">
              Tersedia {stock} unit
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1 || isOutOfStock}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <Minus size={15} />
            </button>
            <span className="w-9 text-center text-sm font-bold text-foreground tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => setQty((q) => Math.min(stock, q + 1))}
              disabled={qty >= stock || isOutOfStock}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        {/* Mobile Seller Strip */}
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-surface-subtle/80 p-3.5 lg:hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <Store size={18} aria-hidden="true" />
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
            <p className="text-xs text-muted-foreground">
              Mitra Terverifikasi • Siap Kirim
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

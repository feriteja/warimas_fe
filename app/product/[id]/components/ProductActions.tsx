import { Minus, Plus, ShieldCheck, ShoppingCart, Truck } from "lucide-react";

interface ProductActionsProps {
  price: number;
  qty: number;
  setQty: (q: number | ((prev: number) => number)) => void;
  stock: number;
  isOutOfStock: boolean;
  loading: boolean;
  handleAddToCart: () => void;
  handleCheckout: () => void;
}

export function ProductActions({
  price,
  qty,
  setQty,
  stock,
  isOutOfStock,
  loading,
  handleAddToCart,
  handleCheckout,
}: ProductActionsProps) {
  return (
    <div className="relative hidden lg:col-span-3 lg:block">
      <div className="sticky top-24 rounded-3xl border border-border/80 bg-card p-6 shadow-[0_8px_30px_-14px_rgba(20,33,26,0.1)]">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Atur Pembelian
        </h2>

        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center rounded-xl border border-border bg-surface-subtle p-1">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1 || isOutOfStock}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-card text-foreground shadow-2xs transition-colors hover:bg-accent hover:text-primary disabled:opacity-40"
            >
              <Minus size={15} />
            </button>
            <span className="w-10 text-center text-sm font-bold text-foreground tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => setQty((q) => Math.min(stock, q + 1))}
              disabled={qty >= stock || isOutOfStock}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-card text-foreground shadow-2xs transition-colors hover:bg-accent hover:text-primary disabled:opacity-40"
            >
              <Plus size={15} />
            </button>
          </div>
          <span className="text-xs text-muted-foreground">
            Stok: <strong className="text-foreground tabular-nums">{stock}</strong>
          </span>
        </div>

        <div className="mb-5 flex items-baseline justify-between rounded-2xl bg-surface-subtle px-4 py-3">
          <span className="text-xs font-medium text-muted-foreground">
            Subtotal
          </span>
          <span className="text-lg font-extrabold text-primary tabular-nums">
            Rp {(price * qty).toLocaleString("id-ID")}
          </span>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={loading || isOutOfStock}
            onClick={handleAddToCart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart size={17} aria-hidden="true" />
            <span>{loading ? "Memproses..." : "+ Keranjang"}</span>
          </button>
          <button
            type="button"
            disabled={loading || isOutOfStock}
            onClick={handleCheckout}
            className="w-full rounded-xl border-2 border-primary/25 bg-card py-2.5 text-sm font-bold text-primary transition-all hover:border-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Beli Langsung
          </button>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-border/80 pt-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck
              size={15}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>Kualitas terjamin & siap pakai</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Truck
              size={15}
              className="shrink-0 text-brand-coral"
              aria-hidden="true"
            />
            <span>Pengiriman cepat sampai rumah</span>
          </div>
        </div>
      </div>
    </div>
  );
}

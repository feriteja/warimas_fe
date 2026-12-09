import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { formatIDR } from "@/lib/utils";

type Props = {
  totalPrice: number;
  totalItems: number;
  selectedCount: number;
  isLoading: boolean;
  onCheckout: () => void;
};

export function CartSummary({
  totalPrice,
  totalItems,
  selectedCount,
  isLoading,
  onCheckout,
}: Props) {
  return (
    <aside className="hidden lg:col-span-4 lg:block">
      <div className="sticky top-24 space-y-4">
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_8px_30px_-14px_rgba(20,33,26,0.1)]">
          <h2 className="mb-5 text-base font-bold text-foreground">
            Ringkasan Belanja
          </h2>

          <div className="space-y-3 border-b border-border/80 pb-5">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Total Barang ({totalItems})</span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatIDR(totalPrice)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Diskon Barang</span>
              <span className="font-semibold text-primary tabular-nums">
                -Rp 0
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-sm font-bold text-foreground">
              Total Harga
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-primary tabular-nums">
              {formatIDR(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={selectedCount === 0 || isLoading}
            onClick={onCheckout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <span>Lanjut Checkout ({selectedCount})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 rounded-2xl border border-primary/15 bg-accent/60 px-4 py-3 text-xs font-semibold text-accent-foreground">
          <ShieldCheck size={16} className="text-primary" aria-hidden="true" />
          <span>Transaksi aman & terjamin oleh Warimas</span>
        </div>
      </div>
    </aside>
  );
}

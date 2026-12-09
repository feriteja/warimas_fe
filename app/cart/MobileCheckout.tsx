import { formatIDR } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

type Props = {
  total: number;
  selectedItems: number;
  onCheckout: () => void;
};

export function MobileCheckout({ total, selectedItems, onCheckout }: Props) {
  return (
    <div className="fixed bottom-16 left-0 right-0 z-40 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md shadow-[0_-6px_24px_rgba(20,33,26,0.08)] md:bottom-0 lg:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Harga
          </span>
          <span className="text-lg font-extrabold text-primary tabular-nums">
            {formatIDR(total)}
          </span>
        </div>
        <button
          type="button"
          disabled={selectedItems === 0 || total === 0}
          onClick={onCheckout}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Checkout ({selectedItems})</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

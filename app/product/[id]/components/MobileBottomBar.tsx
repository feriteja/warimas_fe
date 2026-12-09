import { formatIDR } from "@/lib/utils";
import { ShoppingCart } from "lucide-react";

interface MobileBottomBarProps {
  handleAddToCart: () => void;
  loading: boolean;
  isOutOfStock: boolean;
  handleCheckout: () => void;
  subtotal?: number;
}

export function MobileBottomBar({
  handleAddToCart,
  loading,
  isOutOfStock,
  handleCheckout,
  subtotal,
}: MobileBottomBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md shadow-[0_-6px_24px_rgba(20,33,26,0.08)] lg:hidden">
      {typeof subtotal === "number" && (
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-extrabold text-primary tabular-nums">
            {formatIDR(subtotal)}
          </span>
        </div>
      )}
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loading || isOutOfStock}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-accent py-3 text-sm font-bold text-accent-foreground transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart size={16} aria-hidden="true" />
          <span>Keranjang</span>
        </button>
        <button
          type="button"
          disabled={loading || isOutOfStock}
          onClick={handleCheckout}
          className="flex-1 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isOutOfStock ? "Stok Habis" : "Beli Sekarang"}
        </button>
      </div>
    </div>
  );
}

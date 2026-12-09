"use client";

import { createCheckoutSession } from "@/services/order.service";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function PackageRow({ item, actionLabel, isSecondary }: any) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const itemCount = item.items?.length || 0;
  const totalPrice =
    item.items?.reduce(
      (sum: number, i: any) => sum + i.price * (i.quantity || 1),
      0,
    ) || 0;

  const handleBuy = async () => {
    setLoading(true);
    try {
      const checkoutItems = item.items.map((i: any) => ({
        variantId: i.variantId || i.id,
        quantity: i.quantity || 1,
      }));

      const res = await createCheckoutSession({
        items: checkoutItems,
      });

      if (res && res.externalId) {
        router.push(`/checkout/${res.externalId}`);
      } else {
        setLoading(false);
        toast.error("Gagal membuat sesi checkout");
      }
    } catch (error) {
      setLoading(false);
      console.error("Checkout Error:", error);
      toast.error("Terjadi kesalahan saat memproses pesanan");
    }
  };

  return (
    <div className="group flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-surface-subtle/70 p-3.5 transition-colors hover:border-primary/30 hover:bg-card">
      <div className="min-w-0">
        <h3 className="truncate text-sm font-bold text-foreground">
          {item.name}
        </h3>
        <div className="mt-1 flex items-center gap-2 text-xs">
          <span className="font-bold text-primary tabular-nums">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>
          {itemCount > 0 && (
            <span className="text-muted-foreground">• {itemCount} item</span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleBuy}
        disabled={loading}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 ${
          isSecondary
            ? "border border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
            : "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
        } ${loading ? "cursor-not-allowed opacity-70" : ""}`}
      >
        {loading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Proses...</span>
          </>
        ) : (
          <>
            <span>{actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        )}
      </button>
    </div>
  );
}

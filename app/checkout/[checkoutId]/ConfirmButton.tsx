"use client";

import { confirmCheckoutSession } from "@/services/order.service";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

export default function ConfirmButton({
  externalId,
  disabled,
}: {
  externalId: string;
  disabled?: boolean;
}) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const handleConfirm = async () => {
    setIsPending(true);
    try {
      const res = await confirmCheckoutSession({ externalId });
      router.replace(`/checkout/payment/${res.order_external_id}`);
    } catch (e) {
      console.error(e);
      toast.error("Gagal memproses pesanan. Silakan coba lagi.");
      setIsPending(false);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 p-4 backdrop-blur-md shadow-[0_-6px_24px_rgba(20,33,26,0.08)] lg:relative lg:border-none lg:bg-transparent lg:p-0 lg:shadow-none">
      <button
        type="button"
        onClick={handleConfirm}
        disabled={isPending || disabled}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isPending ? (
          <Loader2 size={17} className="animate-spin" aria-hidden="true" />
        ) : (
          <Lock size={16} aria-hidden="true" />
        )}
        <span>{isPending ? "Memproses Pesanan..." : "Bayar Sekarang"}</span>
      </button>
      <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-widest text-muted-foreground lg:hidden">
        Pembayaran Aman & Terenkripsi
      </p>
    </div>
  );
}

import { PaymentOrderInfoResponse } from "@/types";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import Link from "next/link";

export function OrderSummary({ data }: { data: PaymentOrderInfoResponse }) {
  return (
    <div className="space-y-5 lg:sticky lg:top-24">
      {/* Amount & Expiry Card */}
      <div className="rounded-3xl bg-gradient-to-br from-primary to-[oklch(0.37_0.11_156)] p-6 text-primary-foreground shadow-[0_18px_36px_-18px_rgba(21,122,75,0.45)] sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/80">
          Total yang harus dibayar
        </p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
          <span className="mr-1.5 text-lg font-semibold text-primary-foreground/80">
            {data.currency}
          </span>
          {data.totalAmount.toLocaleString("id-ID")}
        </p>

        <div className="mt-6 border-t border-white/15 pt-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-primary-foreground/80">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Batas waktu</span>
            </span>
            <span className="font-bold text-primary-foreground tabular-nums">
              {new Date(data.expiresAt).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Shipping Info Card */}
      {data.shippingAddress && (
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
          <div className="mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Dikirim ke
            </h3>
          </div>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p className="font-bold text-foreground">
              {data.shippingAddress.receiverName}
            </p>
            <p className="leading-relaxed">{data.shippingAddress.address1}</p>
            <p>
              {data.shippingAddress.city}, {data.shippingAddress.province}
            </p>
          </div>
        </div>
      )}

      {/* Quick Order Link */}
      <Link
        href="/orders"
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 text-sm font-bold text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
      >
        <span>Pantau di Pesanan Saya</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

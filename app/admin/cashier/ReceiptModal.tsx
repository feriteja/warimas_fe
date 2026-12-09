"use client";

import { formatIDR } from "@/lib/utils";
import { Order } from "@/types";
import { CheckCircle2, Printer, RotateCcw, X } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

interface ReceiptModalProps {
  order: Order;
  paymentMethod: string;
  paidAmount: number;
  customerName: string;
  onClose: () => void;
  onNewSale: () => void;
}

export default function ReceiptModal({
  order,
  paymentMethod,
  paidAmount,
  customerName,
  onClose,
  onNewSale,
}: ReceiptModalProps) {
  const changeAmount =
    paymentMethod === "CASH"
      ? Math.max(0, paidAmount - order.pricing.total)
      : 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const createdDate = new Date(
    order.timestamps?.createdAt || Date.now(),
  ).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pos-receipt-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-xs print:static print:block print:bg-white print:p-0"
    >
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl print:max-h-none print:max-w-[80mm] print:rounded-none print:border-0 print:shadow-none">
        {/* Modal Header (Hidden in Print) */}
        <div className="flex items-center justify-between border-b border-border/70 bg-accent/60 px-6 py-4 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="pos-receipt-title"
                className="text-base font-extrabold text-foreground"
              >
                Sale Completed
              </h2>
              <p className="font-mono text-xs text-muted-foreground">
                {order.invoiceNumber || order.externalId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div className="overflow-y-auto p-6 print:overflow-visible print:p-2">
          <div className="mx-auto max-w-[320px] font-mono text-xs text-foreground">
            {/* Store Header */}
            <div className="border-b border-dashed border-border pb-4 text-center">
              <div className="mx-auto mb-1.5 flex items-center justify-center gap-2">
                <div className="relative h-7 w-7 print:hidden">
                  <Image
                    src="/logo/logonobgnoword.png"
                    alt="Warimas"
                    fill
                    sizes="28px"
                    className="object-contain"
                  />
                </div>
                <span className="font-sans text-lg font-extrabold tracking-tight">
                  warimas
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Warungnya Orang Rumah
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {createdDate}
              </p>
            </div>

            {/* Meta */}
            <div className="space-y-1 border-b border-dashed border-border py-3 text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">No. Struk</span>
                <span className="font-bold">
                  {order.invoiceNumber || order.externalId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Pelanggan</span>
                <span className="truncate font-semibold">
                  {customerName || "Pelanggan Walk-in"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Pembayaran</span>
                <span className="font-bold">{paymentMethod}</span>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2.5 border-b border-dashed border-border py-3">
              {order.items.map((item) => (
                <div key={item.id} className="space-y-0.5">
                  <p className="font-sans text-xs font-bold text-foreground">
                    {item.variant.productName}
                    {item.variant.name ? ` (${item.variant.name})` : ""}
                  </p>
                  <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                    <span>
                      {item.quantity} × {formatIDR(item.pricing.price)}
                    </span>
                    <span className="font-bold text-foreground">
                      {formatIDR(item.pricing.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 border-b border-dashed border-border py-3 text-[11px] tabular-nums">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatIDR(order.pricing.subtotal)}</span>
              </div>
              {order.pricing.discount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Diskon</span>
                  <span>-{formatIDR(order.pricing.discount)}</span>
                </div>
              )}
              {order.pricing.tax > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>PPN (11%)</span>
                  <span>{formatIDR(order.pricing.tax)}</span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 text-sm font-extrabold text-foreground">
                <span>TOTAL</span>
                <span>{formatIDR(order.pricing.total)}</span>
              </div>

              {paymentMethod === "CASH" && (
                <>
                  <div className="flex justify-between pt-1 text-muted-foreground">
                    <span>Tunai</span>
                    <span>{formatIDR(paidAmount)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-primary">
                    <span>Kembalian</span>
                    <span>{formatIDR(changeAmount)}</span>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="pt-4 text-center text-[10px] text-muted-foreground">
              <p className="font-semibold text-foreground">
                Terima kasih telah berbelanja!
              </p>
              <p className="mt-0.5">Barang yang sudah dibeli tidak dapat ditukar</p>
            </div>
          </div>
        </div>

        {/* Actions (Hidden in Print) */}
        <div className="flex gap-2.5 border-t border-border/70 bg-surface-subtle/70 p-4 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
          >
            <Printer className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={onNewSale}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>New Transaction</span>
          </button>
        </div>
      </div>
    </div>
  );
}

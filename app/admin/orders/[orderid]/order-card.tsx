"use client";

import { Order, OrderStatus } from "@/types";
import { updateOrderStatus } from "@/services/order.service";
import { useState, useTransition } from "react";
import {
  Calendar,
  MapPin,
  Package,
  User,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { ADMIN_ORDER_STATUSES } from "./client";

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function OrderCard({ order }: { order: Order }) {
  const [isPending, startTransition] = useTransition();
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  const handleStatusChange = (newStatus: OrderStatus) => {
    if (newStatus === order.status) return;

    setIsStatusOpen(false);
    startTransition(async () => {
      await updateOrderStatus({ orderId: order.id, status: newStatus });
    });
  };

  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)] transition-all hover:border-primary/35 hover:shadow-md">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 bg-surface-subtle/70 px-6 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
            <Package size={19} aria-hidden="true" />
          </div>
          <div>
            <div className="mb-0.5 flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-foreground">
                #{order.invoiceNumber || order.externalId}
              </span>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Calendar size={13} aria-hidden="true" />
              <span>{formatDate(order.timestamps.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Total Payment
            </p>
            <p className="text-lg font-extrabold text-primary tabular-nums">
              {formatCurrency(order.pricing.total)}
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsStatusOpen((v) => !v)}
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 size={14} className="animate-spin text-primary" />
              ) : (
                "Update Status"
              )}
              <ChevronDown
                size={14}
                className={`transition-transform ${
                  isStatusOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isStatusOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsStatusOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-100">
                  {ADMIN_ORDER_STATUSES.filter((s) => s.key !== "ALL").map(
                    (status) => (
                      <button
                        type="button"
                        key={status.key}
                        onClick={() =>
                          handleStatusChange(status.key as OrderStatus)
                        }
                        className={`w-full rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition-colors ${
                          order.status === status.key
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground/85 hover:bg-surface-subtle"
                        }`}
                      >
                        {status.label}
                      </button>
                    ),
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <User size={17} className="mt-0.5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Customer Info
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-foreground">
                ID: {order.user.id}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin
              size={17}
              className="mt-0.5 text-primary"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Shipping Address
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {order.shipping.address.addressLine1}
                {order.shipping.address.city &&
                  `, ${order.shipping.address.city}`}
                {order.shipping.address.postalCode &&
                  ` ${order.shipping.address.postalCode}`}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-surface-subtle/60 p-4">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Order Items
          </p>
          <div className="space-y-2.5">
            {order.items.slice(0, 3).map((item, idx) => (
              <div key={idx} className="flex justify-between gap-3 text-sm">
                <span className="truncate text-foreground/85">
                  {item.variant.productName} – {item.variant.name}
                </span>
                <span className="shrink-0 font-bold text-foreground tabular-nums">
                  ×{item.quantity}
                </span>
              </div>
            ))}
            {order.items.length > 3 && (
              <p className="pt-1 text-xs font-semibold text-primary">
                +{order.items.length - 3} more items
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING_PAYMENT: "bg-amber-50 text-amber-800 border-amber-200",
    PAID: "bg-accent text-accent-foreground border-primary/25",
    ACCEPTED: "bg-accent text-accent-foreground border-primary/25",
    SHIPPED: "bg-sky-50 text-sky-800 border-sky-200",
    COMPLETED: "bg-primary/15 text-primary border-primary/25",
    CANCELLED: "bg-brand-coral-soft text-brand-coral border-brand-coral/25",
  };

  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
        styles[status] || "border-border bg-secondary text-secondary-foreground"
      }`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

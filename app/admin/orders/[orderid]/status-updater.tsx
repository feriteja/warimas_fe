"use client";

import { OrderStatus } from "@/types";
import { useEffect, useState, useTransition } from "react";
import { Loader2, Check, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/services/order.service";
import { showLoadingToast, showSuccessToast } from "@/lib/toast";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { key: OrderStatus.PENDING_PAYMENT, label: "Pending Payment" },
  { key: OrderStatus.PAID, label: "Paid" },
  { key: OrderStatus.ACCEPTED, label: "Processing" },
  { key: OrderStatus.SHIPPED, label: "Shipped" },
  { key: OrderStatus.COMPLETED, label: "Completed" },
  { key: OrderStatus.CANCELLED, label: "Cancelled" },
];

export function StatusUpdater({
  orderId,
  currentStatus,
}: {
  orderId: number;
  currentStatus: OrderStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleStatusChange = (newStatus: OrderStatus) => {
    if (newStatus === currentStatus) return;
    const showToast = showLoadingToast(
      "Updating status...",
      `Order #${orderId}`,
    );

    setIsOpen(false);
    startTransition(async () => {
      await updateOrderStatus({
        orderId,
        status: newStatus,
      });
      toast.dismiss(showToast);
      showSuccessToast(
        "Status updated",
        `Order #${orderId} updated to ${newStatus}`,
        <Check />,
      );
      router.refresh();
    });
  };

  const currentLabel =
    STATUS_OPTIONS.find((s) => s.key === currentStatus)?.label || currentStatus;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
        disabled={isPending}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-input bg-surface-subtle px-4 py-3 text-sm font-bold text-foreground transition-all hover:border-primary/40 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-65"
      >
        <div className="flex items-center gap-2.5">
          {isPending ? (
            <Loader2 size={16} className="animate-spin text-primary" />
          ) : (
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          )}
          <span>{isPending ? "Updating..." : currentLabel}</span>
        </div>
        <ChevronDown
          size={16}
          className={`text-muted-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 z-20 mt-2 w-full overflow-hidden rounded-2xl border border-border bg-popover p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-100">
            {STATUS_OPTIONS.map((option) => {
              const isSelected = currentStatus === option.key;
              return (
                <button
                  type="button"
                  key={option.key}
                  onClick={() => handleStatusChange(option.key)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                    isSelected
                      ? "bg-accent font-bold text-accent-foreground"
                      : "font-medium text-foreground/85 hover:bg-surface-subtle"
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && <Check size={14} className="text-primary" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

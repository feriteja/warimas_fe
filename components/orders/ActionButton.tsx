"use client";

import { showLoadingToast, showSuccessToast } from "@/lib/toast";
import { updateOrderStatus } from "@/services/order.service";
import { OrderStatus } from "@/types";
import { Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

export default function ActionButton({
  children,
  variant = "outline",
  icon,
  href,
  changeStatus,
  orderId,
}: {
  children: React.ReactNode;
  variant?: "primary" | "outline" | "danger";
  icon?: React.ReactNode;
  href?: string;
  changeStatus?: OrderStatus;
  orderId?: number;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleStatusChange = () => {
    if (!changeStatus || !orderId) return;
    const showToast = showLoadingToast(
      "Updating status...",
      `Order #${orderId}`,
    );

    startTransition(async () => {
      await updateOrderStatus({
        orderId,
        status: changeStatus,
      });
      toast.dismiss(showToast);
      showSuccessToast(
        "Status updated",
        `Order #${orderId} updated to ${changeStatus}`,
        <Check />,
      );
      router.refresh();
    });
  };

  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-150 active:scale-[0.98] disabled:opacity-50";
  const variants = {
    primary:
      "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
    outline:
      "border border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent hover:text-accent-foreground",
    danger:
      "border border-brand-coral/30 bg-brand-coral-soft text-brand-coral hover:bg-brand-coral hover:text-brand-coral-foreground",
  };

  if (href) {
    return (
      <Link href={href} className={`${baseStyles} ${variants[variant]}`}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleStatusChange}
      className={`${baseStyles} ${variants[variant]}`}
    >
      {isPending ? (
        <Loader2 size={15} className="animate-spin" />
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}

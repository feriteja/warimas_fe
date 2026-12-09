import React, { useMemo } from "react";
import {
  Check,
  CreditCard,
  Package,
  Truck,
  Home,
  LucideIcon,
} from "lucide-react";
import { Order } from "@/types";

const STEP_FLOW = [
  "PENDING_PAYMENT",
  "PAID",
  "ACCEPTED",
  "SHIPPED",
  "COMPLETED",
] as const;

interface StepConfig {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: StepConfig[] = [
  {
    id: "PENDING_PAYMENT",
    label: "Pembayaran",
    description: "Menunggu pembayaran",
    icon: CreditCard,
  },
  {
    id: "PAID",
    label: "Dibayar",
    description: "Pembayaran diterima",
    icon: Check,
  },
  {
    id: "ACCEPTED",
    label: "Diproses",
    description: "Pesanan sedang disiapkan",
    icon: Package,
  },
  {
    id: "SHIPPED",
    label: "Dikirim",
    description: "Dalam perjalanan ke alamatmu",
    icon: Truck,
  },
  {
    id: "COMPLETED",
    label: "Selesai",
    description: "Pesanan telah diterima",
    icon: Home,
  },
];

const VerticalStepNode = ({
  step,
  status,
  isLast,
}: {
  step: StepConfig;
  status: "completed" | "current" | "upcoming";
  isLast: boolean;
}) => {
  const Icon = step.icon;

  return (
    <div className="relative flex gap-4 pb-8 last:pb-0">
      {!isLast && (
        <div
          className="absolute bottom-0 left-5 top-10 -ml-px w-0.5 bg-border"
          aria-hidden="true"
        >
          {status === "completed" && (
            <div className="h-full w-full bg-primary" />
          )}
        </div>
      )}

      <div className="relative flex shrink-0 items-start">
        <div
          className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-xs transition-all ${
            status === "completed"
              ? "border-primary bg-primary text-primary-foreground"
              : status === "current"
                ? "border-primary bg-card text-primary ring-4 ring-primary/15"
                : "border-border bg-card text-muted-foreground/50"
          }`}
        >
          {status === "completed" ? (
            <Check className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Icon className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
      </div>

      <div className="flex flex-col pt-1">
        <span
          className={`text-xs font-bold uppercase tracking-wider ${
            status === "current"
              ? "text-primary"
              : status === "completed"
                ? "text-foreground"
                : "text-muted-foreground"
          }`}
        >
          {step.label}
        </span>
        <span className="mt-0.5 text-xs text-muted-foreground">
          {step.description}
        </span>
      </div>
    </div>
  );
};

function HeaderProgressTrackVertical({ order }: { order: Order }) {
  const activeIndex = useMemo(() => {
    if (order.status === "COMPLETED") return STEPS.length;
    const index = STEP_FLOW.indexOf(order.status as any);
    return index === -1 ? 0 : index;
  }, [order.status]);

  return (
    <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      <div className="border-b border-border/70 bg-surface-subtle/70 px-5 py-4">
        <h1 className="text-base font-extrabold text-foreground">
          Pelacakan Pesanan
        </h1>
        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
          #{order.externalId}
        </p>
      </div>

      <div className="p-6">
        {STEPS.map((step, index) => {
          const status =
            index < activeIndex
              ? "completed"
              : index === activeIndex
                ? "current"
                : "upcoming";

          return (
            <VerticalStepNode
              key={step.id}
              step={step}
              status={status}
              isLast={index === STEPS.length - 1}
            />
          );
        })}
      </div>
    </section>
  );
}

export default HeaderProgressTrackVertical;

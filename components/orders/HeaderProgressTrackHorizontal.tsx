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
  icon: LucideIcon;
}

const STEPS: StepConfig[] = [
  { id: "PENDING_PAYMENT", label: "Pembayaran", icon: CreditCard },
  { id: "PAID", label: "Dibayar", icon: Check },
  { id: "ACCEPTED", label: "Diproses", icon: Package },
  { id: "SHIPPED", label: "Dikirim", icon: Truck },
  { id: "COMPLETED", label: "Selesai", icon: Home },
];

const StepNode = ({
  step,
  status,
}: {
  step: StepConfig;
  status: "completed" | "current" | "upcoming";
}) => {
  const Icon = step.icon;

  return (
    <div className="relative z-10 flex flex-col items-center">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-xs transition-all duration-300 ${
          status === "completed"
            ? "border-primary bg-primary text-primary-foreground"
            : status === "current"
              ? "scale-110 border-primary bg-card text-primary ring-4 ring-primary/15"
              : "border-border bg-card text-muted-foreground/50"
        }`}
      >
        {status === "completed" ? (
          <Check className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Icon className="h-4 w-4" aria-hidden="true" />
        )}
      </div>

      <span
        className={`mt-2.5 whitespace-nowrap text-xs font-bold uppercase tracking-wider ${
          status === "current"
            ? "text-primary"
            : status === "completed"
              ? "text-foreground"
              : "text-muted-foreground"
        }`}
      >
        {step.label}
      </span>
    </div>
  );
};

function HeaderProgressTrackHorizontal({ order }: { order: Order }) {
  const progressState = useMemo(() => {
    if (order.status === "COMPLETED") {
      return {
        activeIndex: STEPS.length,
        progressPercentage: 100,
      };
    }

    const currentIndex = STEP_FLOW.indexOf(order.status as any);
    const activeIndex = currentIndex === -1 ? 0 : currentIndex;
    const progressPercentage = (activeIndex / (STEPS.length - 1)) * 100;

    return { activeIndex, progressPercentage };
  }, [order.status]);

  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(order?.timestamps?.createdAt || Date.now()));

  return (
    <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 bg-surface-subtle/70 px-7 py-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground">
            Pesanan{" "}
            <span className="font-mono text-primary">#{order.externalId}</span>
          </h1>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground sm:text-sm">
            Dipesan pada {formattedDate}
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-border bg-card px-3.5 py-1 font-mono text-xs font-semibold text-muted-foreground">
          ID: {order.externalId}
        </span>
      </div>

      {/* Progress Track */}
      <div className="px-8 py-8">
        <div className="relative">
          <div className="absolute left-5 right-5 top-5 h-1 rounded-full bg-secondary" />
          <div
            className="absolute left-5 top-5 h-1 rounded-full bg-primary transition-all duration-500"
            style={{
              width: `calc((100% - 2.5rem) * ${progressState.progressPercentage / 100})`,
            }}
          />

          <div className="flex w-full justify-between">
            {STEPS.map((step, index) => {
              const status =
                index < progressState.activeIndex
                  ? "completed"
                  : index === progressState.activeIndex
                    ? "current"
                    : "upcoming";

              return <StepNode key={step.id} step={step} status={status} />;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeaderProgressTrackHorizontal;

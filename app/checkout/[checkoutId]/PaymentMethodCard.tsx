"use client";

import { PaymentMethod } from "@/types";
import { useState, useTransition } from "react";
import { updatePaymentMethodeCheckoutSessionData } from "@/services/order.service";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, CreditCard, Wallet } from "lucide-react";

interface Props {
  selectedMethod?: PaymentMethod;
  externalId: string;
  status: string;
}

export default function PaymentMethodCard({
  selectedMethod,
  externalId,
  status,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | undefined>(
    selectedMethod,
  );

  const handleSelect = (method: PaymentMethod) => {
    startTransition(async () => {
      await updatePaymentMethodeCheckoutSessionData({
        externalId,
        paymentMethod: method,
      });
      setPaymentMethod(method);
      setIsOpen(false);
      router.refresh();
    });
  };

  const paymentGroups = [
    {
      title: "Virtual Account",
      methods: [
        { label: "BCA Virtual Account", value: PaymentMethod.MethodBCAVA },
        { label: "BNI Virtual Account", value: PaymentMethod.MethodBNIVA },
        {
          label: "Mandiri Virtual Account",
          value: PaymentMethod.MethodMandiriVA,
        },
      ],
    },
    {
      title: "E-Wallet & QRIS",
      methods: [
        { label: "QRIS", value: PaymentMethod.MethodQRIS },
        { label: "GoPay", value: PaymentMethod.MethodGOPAY },
        { label: "OVO", value: PaymentMethod.MethodOVO },
        { label: "Dana", value: PaymentMethod.MethodDANA },
        { label: "ShopeePay", value: PaymentMethod.MethodSHOPEE },
        { label: "LinkAja", value: PaymentMethod.MethodLINKAJA },
      ],
    },
    {
      title: "Retail Outlet",
      methods: [
        { label: "Indomaret", value: PaymentMethod.ChannelIndomaret },
        { label: "Alfamart", value: PaymentMethod.ChannelAlfamart },
      ],
    },
  ];

  const selectedLabel = paymentGroups
    .flatMap((g) => g.methods)
    .find((m) => m.value === paymentMethod)?.label;

  const isLocked = status === "EXPIRED" || status === "PAID";

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <CreditCard size={19} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Metode Pembayaran
            </h2>
            <p className="text-xs text-muted-foreground">
              Pilih kanal pembayaran yang paling nyaman
            </p>
          </div>
        </div>

        {!isLocked && (
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-subtle px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
          >
            <span>{isOpen ? "Tutup" : paymentMethod ? "Ubah" : "Pilih"}</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {!isOpen ? (
        <button
          type="button"
          disabled={isLocked}
          onClick={() => setIsOpen(true)}
          className="flex w-full items-center gap-4 rounded-2xl border border-border/80 bg-surface-subtle/70 p-4 text-left transition-colors hover:border-primary/35 hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card text-primary shadow-2xs">
            <Wallet size={20} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-foreground">
              {selectedLabel || "Pilih Metode Pembayaran"}
            </p>
            <p className="text-xs text-muted-foreground">
              {paymentMethod
                ? "Metode pembayaran terpilih"
                : "Klik untuk memilih VA, QRIS, E-Wallet, atau Retail"}
            </p>
          </div>
        </button>
      ) : (
        <div className="space-y-5 pt-2">
          {paymentGroups.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.methods.map((method) => {
                  const isSelected = paymentMethod === method.value;
                  return (
                    <button
                      type="button"
                      key={method.value}
                      aria-pressed={isSelected}
                      onClick={() => handleSelect(method.value)}
                      disabled={isPending}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all disabled:opacity-60 ${
                        isSelected
                          ? "border-primary bg-accent/60 text-accent-foreground"
                          : "border-border/80 bg-card text-foreground hover:border-primary/35 hover:bg-surface-subtle"
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        {method.label}
                      </span>
                      {isSelected && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check size={12} strokeWidth={3} aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

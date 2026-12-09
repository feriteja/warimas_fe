import { PaymentStatus } from "@/types";

const statusStyles: Record<PaymentStatus, string> = {
  REQUIRES_ACTION:
    "bg-amber-50 text-amber-800 ring-amber-600/20",
  PAID: "bg-accent text-accent-foreground ring-primary/25",
  FAILED: "bg-brand-coral-soft text-brand-coral ring-brand-coral/25",
  EXPIRED: "bg-secondary text-muted-foreground ring-border",
};

const statusLabels: Record<PaymentStatus, string> = {
  REQUIRES_ACTION: "Menunggu Pembayaran",
  PAID: "Sudah Dibayar",
  FAILED: "Gagal",
  EXPIRED: "Kedaluwarsa",
};

export const StatusBadge = ({ status }: { status: PaymentStatus }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${statusStyles[status]}`}
    >
      {statusLabels[status] || status}
    </span>
  );
};

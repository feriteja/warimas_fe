import { CreditCard } from "lucide-react";

export default function PaymentPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
          <CreditCard className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground">
            Metode Pembayaran Tersimpan
          </h2>
          <p className="text-xs text-muted-foreground">
            Virtual Account, QRIS, E-Wallet, dan Retail Outlet
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-border bg-surface-subtle/60 p-6 text-center text-sm text-muted-foreground">
        Pengaturan metode pembayaran tersimpan akan segera tersedia. Semua kanal
        pembayaran tetap bisa dipilih langsung pada halaman checkout.
      </div>
    </div>
  );
}

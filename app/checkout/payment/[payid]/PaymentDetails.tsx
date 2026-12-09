import { PaymentDetail, PaymentMethod, PaymentStatus } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { CopyButton } from "@/components/CopyButton";
import { PaymentQRCode } from "./QRCode";
import { ExternalLink } from "lucide-react";

interface PaymentDetailsProps {
  payment?: PaymentDetail;
  status: PaymentStatus;
  payid: string;
}

export function PaymentDetails({
  payment,
  status,
  payid,
}: PaymentDetailsProps) {
  const paymentMethod = payment?.method;
  const eWalletMethods = [
    PaymentMethod.MethodOVO,
    PaymentMethod.MethodDANA,
    PaymentMethod.MethodLINKAJA,
    PaymentMethod.MethodSHOPEE,
    PaymentMethod.MethodGOPAY,
  ];

  const isEwallet = paymentMethod && eWalletMethods.includes(paymentMethod);
  const isQris = paymentMethod === PaymentMethod.MethodQRIS;
  const isCard = paymentMethod === PaymentMethod.MethodCreditCard;
  const isCod = paymentMethod === PaymentMethod.MethodCOD;

  return (
    <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      <div className="border-b border-border/70 bg-surface-subtle/70 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Detail Pembayaran
            </h2>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              #{payid}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="p-6">
        {payment ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border/70 bg-surface-subtle/50 p-4">
              <DetailItem label="Metode Pembayaran" value={payment.method} />
              <DetailItem label="Bank / Kanal" value={payment.bank} />
            </div>

            {isEwallet && payment.invoiceURL && (
              <div className="rounded-2xl border border-primary/20 bg-accent/50 p-5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Tautan Pembayaran
                </p>
                <a
                  href={payment.invoiceURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                >
                  <span>Lanjutkan ke Aplikasi Pembayaran</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}

            {isQris && payment.paymentCode && (
              <div className="rounded-2xl border border-border/70 bg-surface-subtle p-6 text-center">
                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Pindai QRIS untuk Membayar
                </p>
                <div className="flex justify-center">
                  <PaymentQRCode value={payment.paymentCode} />
                </div>
              </div>
            )}

            {isCard && (
              <div className="rounded-2xl border border-primary/20 bg-accent/50 p-4 text-center">
                <p className="text-sm font-medium text-accent-foreground">
                  Pembayaran kartu Anda sedang diproses. Anda akan menerima
                  notifikasi setelah selesai.
                </p>
              </div>
            )}

            {isCod && (
              <div className="rounded-2xl border border-primary/20 bg-accent/60 p-4 text-center">
                <p className="text-sm font-medium text-accent-foreground">
                  Pesanan Anda akan dibayar saat pengiriman. Mohon siapkan uang
                  tunai sesuai total tagihan.
                </p>
              </div>
            )}

            {!isEwallet &&
              !isQris &&
              !isCard &&
              !isCod &&
              payment.paymentCode && (
                <div className="rounded-2xl border border-primary/20 bg-accent/40 p-5">
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Nomor Virtual Account / Kode Bayar
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xl font-extrabold tracking-wide text-primary sm:text-2xl">
                      {payment.paymentCode}
                    </span>
                    <CopyButton text={payment.paymentCode} />
                  </div>
                </div>
              )}
          </div>
        ) : (
          <p className="text-sm italic text-muted-foreground">
            Belum ada detail pembayaran yang tersedia.
          </p>
        )}
      </div>
    </section>
  );
}

function DetailItem({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold text-foreground">{value}</p>
    </div>
  );
}

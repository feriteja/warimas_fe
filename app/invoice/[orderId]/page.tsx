import { getOrderDetail } from "@/services/order.service";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatIDR } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import InvoiceActions from "./InvoiceActions";

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default async function InvoicePage({ params }: PageProps) {
  const cookieStore = await cookies();
  const { orderId } = await params;

  const order = await getOrderDetail({
    externalId: orderId,
    cookieHeader: cookieStore.toString(),
  });

  if (!order) {
    notFound();
  }

  const { shipping, pricing, items, timestamps } = order;
  const isPaid = order.status === "PAID" || order.status === "COMPLETED";

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 sm:py-10 lg:px-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl">
        {/* Back link (hidden in print) */}
        <div className="mb-4 print:hidden">
          <Link
            href={`/orders/${order.externalId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Detail Pesanan</span>
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-lg print:max-w-none print:rounded-none print:border-0 print:shadow-none">
          {/* Top Action Bar (hidden in print) */}
          <div className="flex flex-col items-center justify-between gap-3 bg-primary px-6 py-4 text-primary-foreground sm:flex-row print:hidden">
            <div className="text-xs font-semibold sm:text-sm">
              Faktur Pesanan{" "}
              <span className="font-mono font-bold">#{order.externalId}</span>
            </div>
            <InvoiceActions />
          </div>

          {/* Invoice Content */}
          <div className="p-6 sm:p-10 print:p-8">
            {/* Top Section: Brand Logo & Invoice Info */}
            <div className="mb-8 flex flex-col items-start justify-between gap-6 border-b border-border/80 pb-8 sm:flex-row">
              <div>
                <div className="mb-2 flex items-center gap-2.5">
                  <div className="relative h-10 w-10 shrink-0">
                    <Image
                      src="/logo/logonobgnoword.png"
                      alt="Warimas"
                      fill
                      sizes="40px"
                      className="object-contain"
                    />
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                    wari<span className="text-primary">mas</span>
                  </h1>
                </div>
                <p className="text-xs font-semibold text-muted-foreground">
                  Warungnya Orang Rumah
                </p>
              </div>

              <div className="w-full text-left sm:w-auto sm:text-right">
                <h2 className="mb-3 text-2xl font-extrabold uppercase tracking-widest text-muted-foreground/40">
                  Faktur
                </h2>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      No. Faktur
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {order.invoiceNumber || "-"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Tanggal
                    </span>
                    <span className="font-medium text-foreground">
                      {new Date(timestamps.createdAt).toLocaleDateString(
                        "id-ID",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Status
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isPaid
                          ? "bg-accent text-accent-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Addresses */}
            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-border/70 bg-surface-subtle/70 p-5">
                <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Tagihan Kepada
                </h3>
                <div className="mb-1 text-base font-bold text-foreground">
                  {shipping.address.receiverName}
                </div>
                <div className="space-y-0.5 text-sm leading-relaxed text-muted-foreground">
                  <p>{shipping.address.addressLine1}</p>
                  {shipping.address.addressLine2 && (
                    <p>{shipping.address.addressLine2}</p>
                  )}
                  <p>
                    {shipping.address.city}, {shipping.address.province}{" "}
                    {shipping.address.postalCode}
                  </p>
                  <p className="flex items-center gap-2 pt-2 font-mono text-xs text-foreground">
                    <span className="font-sans text-[11px] font-bold uppercase text-muted-foreground">
                      Telp:
                    </span>
                    {shipping.address.phone}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 bg-surface-subtle/70 p-5 md:text-right">
                <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Dari
                </h3>
                <div className="mb-1 text-base font-bold text-foreground">
                  Warimas Store
                </div>
                <div className="space-y-0.5 text-sm leading-relaxed text-muted-foreground">
                  <p>Jl. Raya Utama No. 123</p>
                  <p>Jakarta Selatan, DKI Jakarta 12345</p>
                  <p>Indonesia</p>
                  <p className="pt-2 font-semibold text-primary">
                    support@warimas.com
                  </p>
                </div>
              </div>
            </div>

            {/* Items Table — Desktop & Print */}
            <div className="mb-8 hidden overflow-hidden rounded-2xl border border-border/80 sm:block print:block">
              <table className="w-full text-left">
                <thead className="bg-surface-subtle">
                  <tr>
                    <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Deskripsi Barang
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Jml
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Harga
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70 bg-card">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4">
                        <div className="font-bold text-foreground">
                          {item.variant.productName}
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {item.variant.name}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-foreground tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-5 py-4 text-right text-sm text-muted-foreground tabular-nums">
                        {formatIDR(item.pricing.price)}
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-foreground tabular-nums">
                        {formatIDR(item.pricing.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Items List — Mobile Only (hidden in print) */}
            <div className="mb-8 space-y-3 sm:hidden print:hidden">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Rincian Barang
              </h3>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-foreground">
                        {item.variant.productName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.variant.name}
                      </div>
                    </div>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-foreground tabular-nums">
                      ×{item.quantity}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-border/70 pt-2 text-xs">
                    <span className="text-muted-foreground">Harga Satuan</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {formatIDR(item.pricing.price)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="font-semibold text-muted-foreground">
                      Total
                    </span>
                    <span className="font-bold text-primary tabular-nums">
                      {formatIDR(item.pricing.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="mb-10 flex flex-col justify-end sm:flex-row">
              <div className="w-full space-y-2.5 rounded-2xl border border-border/70 bg-surface-subtle/60 p-5 sm:w-1/2 lg:w-5/12">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatIDR(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Biaya Pengiriman</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatIDR(pricing.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>PPN (11%)</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatIDR(pricing.tax)}
                  </span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-sm font-semibold text-primary">
                    <span>Diskon</span>
                    <span className="tabular-nums">
                      -{formatIDR(pricing.discount)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-dashed border-border pt-3">
                  <span className="text-base font-bold text-foreground">
                    Total
                  </span>
                  <span className="text-2xl font-extrabold tracking-tight text-primary tabular-nums">
                    {formatIDR(pricing.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-border/80 pt-7 text-center">
              <h4 className="mb-1 text-sm font-bold text-foreground">
                Terima kasih telah berbelanja di Warimas!
              </h4>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground">
                Jika Anda memiliki pertanyaan tentang faktur ini, hubungi kami
                di{" "}
                <span className="font-semibold text-primary">
                  support@warimas.com
                </span>
              </p>
              <p className="mt-6 text-[11px] text-muted-foreground">
                © {new Date().getFullYear()} Warimas. Hak cipta dilindungi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

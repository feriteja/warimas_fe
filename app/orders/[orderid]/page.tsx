import { notFound } from "next/navigation";
import { formatIDR } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Printer,
  User,
} from "lucide-react";
import Link from "next/link";
import HeaderProgressTrackVertical from "@/components/orders/HeaderProgressTrackVertical";
import HeaderProgressTrackHorizontal from "@/components/orders/HeaderProgressTrackHorizontal";
import { SafeImage } from "@/components/SafeImage";
import { cookies } from "next/headers";
import { getOrderDetail } from "@/services/order.service";
import OrderActionButtons from "./OrderActionButtons";

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const cookieStore = await cookies();
  const { orderId } = await params;

  const order = await getOrderDetail({
    externalId: orderId,
    cookieHeader: cookieStore.toString(),
  });
  if (!order) notFound();

  const { shipping, pricing, items } = order;

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* 1. TOP NAVIGATION & ACTIONS */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Pesanan</span>
          </Link>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/invoice/${order.externalId}`}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground sm:text-sm"
            >
              <Printer className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Lihat Faktur</span>
            </Link>
          </div>
        </div>

        {/* 2. HEADER & PROGRESS TRACKER */}
        <div className="hidden md:block">
          <HeaderProgressTrackHorizontal order={order} />
        </div>
        <div className="md:hidden">
          <HeaderProgressTrackVertical order={order} />
        </div>

        {/* 3. MAIN CONTENT GRID */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: ITEMS & SHIPPING */}
          <div className="space-y-6 lg:col-span-8">
            {/* Items Section */}
            <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
              <div className="flex items-center justify-between border-b border-border/70 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="text-base font-bold text-foreground">
                    Barang Dipesan
                  </h2>
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-muted-foreground tabular-nums">
                  {items.length} barang
                </span>
              </div>

              <div className="divide-y divide-border/70">
                {items.map((item) => (
                  <div key={item.id} className="flex items-start gap-4 p-5 sm:p-6">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-surface-subtle">
                      <SafeImage
                        src={item.variant.imageUrl}
                        alt={item.variant.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-foreground sm:text-base">
                        {item.variant.productName}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                        {item.variant.name}
                      </p>
                      <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-border/70 bg-surface-subtle px-2.5 py-1 text-xs font-medium text-muted-foreground tabular-nums">
                        <span>Jml: {item.quantity}</span>
                        <span aria-hidden="true">•</span>
                        <span>{formatIDR(item.pricing.price)} / unit</span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-extrabold text-foreground tabular-nums sm:text-base">
                        {formatIDR(item.pricing.subtotal)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Shipping Info */}
            <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
              <div className="border-b border-border/70 px-6 py-4">
                <h2 className="text-base font-bold text-foreground">
                  Detail Pengiriman
                </h2>
              </div>
              <div className="grid gap-6 p-6 md:grid-cols-2">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Alamat Pengiriman
                    </p>
                    <div className="space-y-0.5 text-sm leading-relaxed text-muted-foreground">
                      <p className="font-semibold text-foreground">
                        {shipping.address.addressLine1}
                      </p>
                      {shipping.address.addressLine2 && (
                        <p>{shipping.address.addressLine2}</p>
                      )}
                      <p>
                        {shipping.address.city}, {shipping.address.province}{" "}
                        {shipping.address.postalCode}
                      </p>
                      <p>{shipping.address.country}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Penerima & Kontak
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      {shipping.address.receiverName}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>{shipping.address.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: SIDEBAR */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_8px_30px_-14px_rgba(20,33,26,0.1)] lg:sticky lg:top-24">
              <div className="border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
                <h2 className="text-base font-bold text-foreground">
                  Ringkasan Pesanan
                </h2>
              </div>

              <div className="space-y-3 p-6">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal Barang</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatIDR(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Pengiriman</span>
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

                <div className="my-3 border-t border-dashed border-border" />

                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-foreground">
                    Total Belanja
                  </span>
                  <span className="text-xl font-extrabold text-primary tabular-nums">
                    {formatIDR(pricing.total)}
                  </span>
                </div>
              </div>

              {/* Status Action */}
              <div className="border-t border-border/70 bg-surface-subtle/60 p-5">
                {order.status === "PENDING_PAYMENT" ? (
                  <Link
                    href={`/checkout/payment/${order.externalId}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>Bayar Sekarang</span>
                  </Link>
                ) : order.status === "COMPLETED" ? (
                  <OrderActionButtons order={order} />
                ) : (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-bold text-accent-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>Pembayaran Terverifikasi</span>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

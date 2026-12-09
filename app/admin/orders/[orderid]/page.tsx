import { getOrderDetail } from "@/services/order.service";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  Truck,
  User,
} from "lucide-react";
import { StatusUpdater } from "./status-updater";
import { SafeImage } from "@/components/SafeImage";
import { OrderStatus } from "@/types";

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderid: string }>;
}) {
  const { orderid } = await params;
  const cookieStore = await cookies();

  let order;
  try {
    order = await getOrderDetail({
      cookieHeader: cookieStore.toString(),
      externalId: orderid,
    });
  } catch (error) {
    console.error("Failed to fetch order:", error);
    notFound();
  }

  if (!order) notFound();

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Orders</span>
          </Link>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground">
            Order{" "}
            <span className="font-mono text-primary">
              #{order.invoiceNumber || order.externalId}
            </span>
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Placed on {formatDate(order.timestamps.createdAt)}
          </p>
        </div>

        <Link
          href={`/invoice/${order.externalId}`}
          target="_blank"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
        >
          <Printer size={15} className="text-primary" aria-hidden="true" />
          <span>View Invoice</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Items & Payment Summary */}
        <div className="space-y-6 lg:col-span-8">
          {/* Items Card */}
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <div className="flex items-center justify-between border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
              <div className="flex items-center gap-2">
                <Package size={17} className="text-primary" aria-hidden="true" />
                <h2 className="text-base font-bold text-foreground">
                  Order Items
                </h2>
              </div>
              <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-muted-foreground tabular-nums">
                {order.items.length} items
              </span>
            </div>

            <div className="divide-y divide-border/70">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 p-5 sm:gap-5 sm:p-6">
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
                      Variant: {item.variant.name}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg border border-border/70 bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-muted-foreground tabular-nums">
                        {item.quantity} × {formatCurrency(item.pricing.price)}
                      </span>
                      <p className="text-sm font-extrabold text-foreground tabular-nums sm:text-base">
                        {formatCurrency(item.pricing.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Payment Summary */}
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <div className="flex items-center gap-2 border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
              <CreditCard size={17} className="text-primary" aria-hidden="true" />
              <h2 className="text-base font-bold text-foreground">
                Payment Breakdown
              </h2>
            </div>

            <div className="space-y-3 p-6">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(order.pricing.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Shipping Fee</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(order.pricing.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Tax (PPN 11%)</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(order.pricing.tax)}
                </span>
              </div>
              {order.pricing.discount > 0 && (
                <div className="flex justify-between text-sm font-semibold text-primary">
                  <span>Discount</span>
                  <span className="tabular-nums">
                    -{formatCurrency(order.pricing.discount)}
                  </span>
                </div>
              )}

              <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-border pt-4">
                <span className="text-sm font-bold text-foreground">
                  Total Paid
                </span>
                <span className="text-xl font-extrabold text-primary tabular-nums">
                  {formatCurrency(order.pricing.total)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Status Action Card */}
          <section className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Order Status
            </h2>
            <StatusUpdater
              orderId={order.id}
              currentStatus={order.status as OrderStatus}
            />
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Last updated: {formatDate(order.timestamps.updatedAt)}
            </p>
          </section>

          {/* Customer Info */}
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <div className="flex items-center gap-2 border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
              <User size={16} className="text-primary" aria-hidden="true" />
              <h2 className="text-sm font-bold text-foreground">Customer</h2>
            </div>
            <div className="space-y-4 p-6 text-sm">
              <div>
                <p className="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <User size={13} aria-hidden="true" /> Receiver Name
                </p>
                <p className="font-bold text-foreground">
                  {order.shipping.address.receiverName || "Customer"}
                </p>
              </div>
              <div>
                <p className="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Mail size={13} aria-hidden="true" /> Account ID
                </p>
                <p className="break-all font-mono text-xs font-semibold text-foreground">
                  {order.user.id || "N/A"}
                </p>
              </div>
              <div>
                <p className="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Phone size={13} aria-hidden="true" /> Phone
                </p>
                <p className="font-mono text-xs font-semibold text-foreground">
                  {order.shipping.address.phone || "N/A"}
                </p>
              </div>
            </div>
          </section>

          {/* Shipping Info */}
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <div className="flex items-center gap-2 border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
              <Truck size={16} className="text-primary" aria-hidden="true" />
              <h2 className="text-sm font-bold text-foreground">
                Shipping Destination
              </h2>
            </div>
            <div className="p-6">
              <div className="flex items-start gap-3">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="space-y-0.5 text-sm leading-relaxed text-muted-foreground">
                  <p className="font-bold text-foreground">
                    {order.shipping.address.receiverName}
                  </p>
                  <p>{order.shipping.address.addressLine1}</p>
                  {order.shipping.address.city && (
                    <p>
                      {[order.shipping.address.city, order.shipping.address.postalCode]
                        .filter((v) => v && v !== "-")
                        .join(", ")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

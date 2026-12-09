import {
  OrderFilters,
  OrderPagination,
} from "@/components/orders/components/client";
import { SafeImage } from "@/components/SafeImage";
import { getOrderList } from "@/services/order.service";
import { Order, OrderFilterInput, OrderStatus } from "@/types";
import { ArrowRight, Package, ShoppingBag } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: currency || "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  PENDING_PAYMENT: {
    label: "Menunggu Bayar",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  PAID: {
    label: "Dibayar",
    className: "bg-accent text-accent-foreground border-primary/20",
  },
  ACCEPTED: {
    label: "Diproses",
    className: "bg-accent text-accent-foreground border-primary/20",
  },
  SHIPPED: {
    label: "Dikirim",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  COMPLETED: {
    label: "Selesai",
    className: "bg-primary/10 text-primary border-primary/25",
  },
  CANCELLED: {
    label: "Dibatalkan",
    className: "bg-brand-coral-soft text-brand-coral border-brand-coral/25",
  },
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}) {
  const cookieStore = await cookies();
  const params = await searchParams;

  const status = params.status || "ALL";
  const search = params.search || "";
  const suspenseKey = JSON.stringify(params);

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">Pesanan Saya</span>
        </nav>

        {/* Header */}
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Riwayat Pesanan
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Pantau status pengiriman, faktur, dan pesan ulang kebutuhanmu
            </p>
          </div>
        </div>

        {/* Filters */}
        <OrderFilters initialSearch={search} initialStatus={status} />

        {/* Order List */}
        <Suspense key={suspenseKey} fallback={<OrderListSkeleton />}>
          <OrderListContent
            params={params}
            cookieHeader={cookieStore.toString()}
          />
        </Suspense>
      </div>
    </main>
  );
}

async function OrderListContent({
  params,
  cookieHeader,
}: {
  params: { page?: string; status?: string; search?: string };
  cookieHeader: string;
}) {
  const currentPage = Number(params.page) || 1;
  const status = params.status || "ALL";

  const filter: OrderFilterInput = {};
  if (status !== "ALL") {
    filter.status = status as OrderStatus;
  }

  const orderList = await getOrderList({
    cookieHeader,
    pagination: { page: currentPage },
    filter,
  });
  const { items, pageInfo } = orderList;

  return (
    <>
      <div className="mb-4 flex justify-end">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground tabular-nums">
          Total Pesanan: {pageInfo.totalItems}
        </span>
      </div>

      <div className="space-y-4">
        {items.map((order) => (
          <Link
            key={order.externalId}
            href={`/orders/${order.externalId}`}
            className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <OrderCard order={order} />
          </Link>
        ))}

        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card px-6 py-16 text-center shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-foreground">
              Belum ada pesanan
            </h2>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Pesanan yang kamu buat akan muncul di sini beserta status dan
              fakturnya.
            </p>
            <Link
              href="/category"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
            >
              <span>Mulai Belanja</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      <OrderPagination page={pageInfo.page} totalPages={pageInfo.totalPages} />
    </>
  );
}

function OrderListSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="flex justify-end">
        <div className="h-6 w-32 rounded-full bg-muted" />
      </div>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="overflow-hidden rounded-3xl border border-border/80 bg-card"
        >
          <div className="h-16 border-b border-border/70 bg-surface-subtle/70 px-6 py-4" />
          <div className="space-y-3 p-6">
            <div className="h-4 w-3/4 rounded bg-muted" />
            <div className="h-4 w-1/2 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const statusInfo = STATUS_META[order.status] ?? {
    label: order.status,
    className: "bg-secondary text-secondary-foreground border-border",
  };

  return (
    <article className="group overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 bg-surface-subtle/70 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Tanggal
            </div>
            <div className="text-xs font-semibold text-foreground sm:text-sm">
              {formatDate(order.timestamps.createdAt)}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Total
            </div>
            <div className="text-xs font-extrabold text-primary tabular-nums sm:text-sm">
              {formatCurrency(order.pricing.total, order.pricing.currency)}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Kirim ke
            </div>
            <div className="max-w-[160px] truncate text-xs font-semibold text-foreground sm:text-sm">
              {order.shipping.address.name}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusInfo.className}`}
          >
            {statusInfo.label}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            #{order.externalId}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6">
        <ul className="divide-y divide-border/70">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-surface-subtle">
                <SafeImage
                  src={item.variant.imageUrl}
                  alt={item.variant.productName}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                  {item.variant.productName}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {item.variant.name}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground tabular-nums">
                  {item.quantity} {item.quantityType.toLowerCase()}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-foreground tabular-nums">
                  {formatCurrency(item.pricing.price, order.pricing.currency)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

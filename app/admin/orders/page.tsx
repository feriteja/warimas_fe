import { getOrderList } from "@/services/order.service";
import {
  Order,
  OrderFilterInput,
  OrderList,
  OrderPaginationInput,
  OrderSortInput,
  OrderStatus,
} from "@/types";
import { cookies } from "next/headers";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import {
  OrderFilters,
  OrderPagination,
} from "@/components/orders/components/client";
import ActionButton from "@/components/orders/ActionButton";
import { Suspense } from "react";

const LIMIT = 10;

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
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

const fetchOrders = async ({
  cookieHeader,
  filter,
  pagination,
  sort,
}: {
  cookieHeader?: string;
  filter?: OrderFilterInput;
  sort?: OrderSortInput;
  pagination?: OrderPaginationInput;
}): Promise<OrderList> => {
  const data = await getOrderList({
    cookieHeader,
    filter,
    pagination,
    sort,
  });
  if (!data) {
    throw new Error("No order data returned from server.");
  }
  return data;
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    status?: string;
    search?: string;
    sortDirection?: "ASC" | "DESC";
    sortField?: "CREATED_AT" | "TOTAL";
  }>;
}) {
  const cookieStore = await cookies();
  const params = await searchParams;

  const status = params.status || "ALL";
  const search = params.search || "";
  const suspenseKey = JSON.stringify(params);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Orders Management
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Monitor incoming customer orders, verify payments, and update
            fulfillment status.
          </p>
        </div>
      </div>

      {/* Filters & List */}
      <div className="space-y-5">
        <OrderFilters initialSearch={search} initialStatus={status} />

        <Suspense key={suspenseKey} fallback={<AdminOrderListSkeleton />}>
          <AdminOrderListContent
            params={params}
            cookieHeader={cookieStore.toString()}
          />
        </Suspense>
      </div>
    </div>
  );
}

async function AdminOrderListContent({
  params,
  cookieHeader,
}: {
  params: {
    page?: string;
    status?: string;
    search?: string;
    sortDirection?: "ASC" | "DESC";
    sortField?: "CREATED_AT" | "TOTAL";
  };
  cookieHeader: string;
}) {
  const page = Number(params.page) || 1;
  const status = params.status || "ALL";
  const search = params.search || "";
  const sortDirection = params.sortDirection || "DESC";
  const sortField = params.sortField || "CREATED_AT";

  const filter: OrderFilterInput = {};
  if (status !== "ALL") {
    filter.status = status as OrderStatus;
  }
  if (search) {
    filter.search = search;
  }

  let orders: Order[] = [];
  let totalPages = 1;
  let error = null;

  try {
    const data = await fetchOrders({
      cookieHeader,
      filter,
      pagination: { page, limit: LIMIT },
      sort: { direction: sortDirection, field: sortField },
    });
    orders = data.items;
    totalPages = data.pageInfo.totalPages;
  } catch (err) {
    error = err;
  }

  return (
    <>
      <div className="space-y-4">
        {error ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-brand-coral/25 bg-brand-coral-soft/60 p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-coral/15 text-brand-coral">
              <AlertCircle size={22} />
            </div>
            <h3 className="text-base font-bold text-foreground">
              Failed to load orders
            </h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Something went wrong while fetching orders. Please refresh the
              page.
            </p>
          </div>
        ) : orders.length === 0 ? (
          <EmptyState />
        ) : (
          orders.map((order) => <OrderItem key={order.id} order={order} />)
        )}
      </div>

      {!error && orders.length > 0 && (
        <OrderPagination page={page} totalPages={totalPages} />
      )}
    </>
  );
}

function AdminOrderListSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-56 overflow-hidden rounded-3xl border border-border/80 bg-card"
        >
          <div className="h-16 border-b border-border/70 bg-surface-subtle/70" />
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
            <div className="space-y-3 md:col-span-4">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-16 rounded-xl bg-surface-subtle" />
            </div>
            <div className="space-y-3 md:col-span-5">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-16 rounded-xl bg-surface-subtle" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function OrderItem({ order }: { order: Order }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)] transition-all duration-200 hover:border-primary/35 hover:shadow-md">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 bg-surface-subtle/70 px-6 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <Package size={19} aria-hidden="true" />
          </div>
          <div>
            <div className="mb-0.5 flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-foreground">
                #{order.invoiceNumber || order.externalId}
              </span>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Calendar size={13} aria-hidden="true" />
              <span>{formatDate(order.timestamps.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Total Payment
          </p>
          <p className="text-lg font-extrabold text-primary tabular-nums">
            {formatCurrency(order.pricing.total)}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
        {/* Customer & Shipping */}
        <div className="space-y-3 md:col-span-4">
          <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <User size={13} aria-hidden="true" />
            <span>Customer & Shipping</span>
          </h3>

          <div className="rounded-2xl border border-border/70 bg-surface-subtle/60 p-4 text-sm">
            <p className="font-bold text-foreground">
              {order.shipping.address.receiverName}
            </p>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              User ID: {order.user.id}
            </p>
            <div className="mt-2.5 flex items-start gap-2 border-t border-border/60 pt-2.5 text-xs leading-relaxed text-muted-foreground">
              <MapPin
                size={14}
                className="mt-0.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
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
        </div>

        {/* Items */}
        <div className="space-y-3 md:col-span-5 md:border-l md:border-border/70 md:pl-6">
          <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <Package size={13} aria-hidden="true" />
            <span>Order Items ({order.items.length})</span>
          </h3>

          <div className="space-y-2.5">
            {order.items.slice(0, 3).map((item, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 rounded-xl bg-surface-subtle/50 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.variant.productName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.variant.name}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-xs font-bold text-foreground tabular-nums shadow-2xs">
                  ×{item.quantity}
                </span>
              </div>
            ))}
            {order.items.length > 3 && (
              <p className="text-xs font-semibold text-primary">
                +{order.items.length - 3} more items
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-2 md:col-span-3 md:border-l md:border-border/70 md:pl-6">
          <ActionButton
            variant="primary"
            icon={<ArrowUpRight size={15} />}
            href={`/admin/orders/${order.externalId}`}
          >
            View Details
          </ActionButton>

          {order.status === OrderStatus.PENDING_PAYMENT && (
            <ActionButton
              orderId={order.id}
              changeStatus={OrderStatus.PAID}
              variant="outline"
            >
              Verify Payment
            </ActionButton>
          )}
          {order.status === OrderStatus.PAID && (
            <ActionButton
              orderId={order.id}
              changeStatus={OrderStatus.ACCEPTED}
              variant="outline"
            >
              Process Order
            </ActionButton>
          )}
          {order.status === OrderStatus.ACCEPTED && (
            <ActionButton
              orderId={order.id}
              changeStatus={OrderStatus.SHIPPED}
              variant="outline"
            >
              Mark as Shipped
            </ActionButton>
          )}
        </div>
      </div>
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-800 border-amber-200",
    PENDING_PAYMENT: "bg-amber-50 text-amber-800 border-amber-200",
    PAID: "bg-accent text-accent-foreground border-primary/25",
    ACCEPTED: "bg-accent text-accent-foreground border-primary/25",
    PROCESSED: "bg-accent text-accent-foreground border-primary/25",
    SHIPPED: "bg-sky-50 text-sky-800 border-sky-200",
    COMPLETED: "bg-primary/15 text-primary border-primary/25",
    CANCELLED: "bg-brand-coral-soft text-brand-coral border-brand-coral/25",
    RETURNED: "bg-brand-coral-soft text-brand-coral border-brand-coral/25",
    ALL: "bg-secondary text-secondary-foreground border-border",
  };

  const icons: Record<string, React.ReactNode> = {
    PENDING: <Clock size={12} />,
    PENDING_PAYMENT: <Clock size={12} />,
    PAID: <CreditCard size={12} />,
    ACCEPTED: <Package size={12} />,
    PROCESSED: <Package size={12} />,
    SHIPPED: <Truck size={12} />,
    COMPLETED: <CheckCircle2 size={12} />,
    CANCELLED: <XCircle size={12} />,
    RETURNED: <AlertCircle size={12} />,
  };

  const style = styles[status] || styles.ALL;
  const icon = icons[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style}`}
    >
      {icon}
      <span>{status.replace(/_/g, " ")}</span>
    </span>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-16 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
        <Package size={26} aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-foreground">No orders found</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        No customer orders match your current search or status filter.
      </p>
    </div>
  );
}

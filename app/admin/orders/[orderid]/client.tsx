"use client";

import { OrderStatus } from "@/types";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

export const ADMIN_ORDER_STATUSES = [
  { key: "ALL", label: "All" },
  { key: OrderStatus.PENDING_PAYMENT, label: "Pending Payment" },
  { key: OrderStatus.PAID, label: "Paid" },
  { key: OrderStatus.ACCEPTED, label: "Processing" },
  { key: OrderStatus.SHIPPED, label: "Shipped" },
  { key: OrderStatus.COMPLETED, label: "Completed" },
  { key: OrderStatus.CANCELLED, label: "Cancelled" },
];

export function OrderFilters({
  initialSearch,
  initialStatus,
}: {
  initialSearch: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== initialSearch) {
        updateParam("search", search);
      }
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, initialSearch]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "ALL") {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    if (key === "search" || key === "status") {
      params.set("page", "1");
    }

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className="space-y-4 rounded-3xl border border-border/80 bg-card p-4 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          size={17}
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search order ID, invoice number, or customer..."
          className="input pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {ADMIN_ORDER_STATUSES.map((status) => {
          const isActive = (initialStatus || "ALL") === status.key;
          return (
            <button
              type="button"
              key={status.key}
              aria-pressed={isActive}
              onClick={() => updateParam("status", status.key)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-bold transition-all ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-surface-subtle text-muted-foreground hover:border-primary/35 hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {status.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function OrderPagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setPage = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };

  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => setPage(page - 1)}
        disabled={page <= 1}
        className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Prev</span>
      </button>
      <span className="px-3 text-xs font-semibold text-muted-foreground tabular-nums">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => setPage(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>Next</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

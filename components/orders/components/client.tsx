"use client";

import { OrderStatus } from "@/types";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export const CUSTOMER_ORDER_STATUSES = [
  { key: "ALL", label: "Semua" },
  { key: OrderStatus.PENDING_PAYMENT, label: "Menunggu Bayar" },
  { key: OrderStatus.PAID, label: "Dibayar" },
  { key: OrderStatus.ACCEPTED, label: "Diproses" },
  { key: OrderStatus.SHIPPED, label: "Dikirim" },
  { key: OrderStatus.COMPLETED, label: "Selesai" },
  { key: OrderStatus.CANCELLED, label: "Dibatalkan" },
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
  const [status, setStatus] = useState(initialStatus);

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

    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="mb-6 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          size={17}
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Cari pesanan"
          placeholder="Cari nomor pesanan atau produk..."
          className="h-11 w-full rounded-2xl border border-input bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs transition-all focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Status Filter Pills */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {CUSTOMER_ORDER_STATUSES.map((stat) => {
          const isActive = (status || "ALL") === stat.key;
          return (
            <button
              type="button"
              key={stat.key}
              aria-pressed={isActive}
              onClick={() => {
                setStatus(stat.key);
                updateParam("status", stat.key);
              }}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {stat.label}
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
    <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
      <div className="text-xs font-medium text-muted-foreground sm:text-sm tabular-nums">
        Halaman <span className="font-bold text-foreground">{page}</span> dari{" "}
        <span className="font-bold text-foreground">{totalPages}</span>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>

        <button
          type="button"
          onClick={() => setPage(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <span>Berikutnya</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

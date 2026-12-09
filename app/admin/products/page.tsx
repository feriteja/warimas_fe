"use client";

import useDebouncedValue from "@/hooks/useDebouncedValue";
import { PAGE_SIZE_PRODUCT_LIST, useProductList } from "@/hooks/useProduct";
import { updateQuery } from "@/lib/utils";
import { FilterState } from "@/types";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Package,
  Pencil,
  PlusCircle,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function AdminProductsContent() {
  const params = useSearchParams();
  const pageParam = params.get("page");
  const router = useRouter();

  const [filters, setFilters] = useState<FilterState>({
    categoryId: "",
    search: "",
    status: "",
    sellerName: "",
  });

  const [sortBy, setSortBy] = useState<"name" | "createdAt">("createdAt");
  const [page, setPage] = useState(Math.max(1, Number(pageParam) || 1));

  const debouncedFilters = useDebouncedValue(filters, 500);

  const { data, isLoading, isFetching } = useProductList({
    filters: debouncedFilters,
    sortBy,
    page,
  });

  const products = data?.items ?? [];
  const totalItem = data?.totalCount ?? 0;
  const totalPage = Math.max(1, Math.ceil(totalItem / PAGE_SIZE_PRODUCT_LIST));
  const hasNext = data?.hasNext;

  const movePage = (nextPage: number) => {
    setPage(nextPage);
    updateQuery(router, params, { page: nextPage });
  };

  useEffect(() => {
    if (page !== 1) {
      setPage(1);
      updateQuery(router, params, { page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilters, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Products
            </h1>
            {!isLoading && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground tabular-nums">
                {totalItem} total
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Manage catalog items, stock availability, and product variants
          </p>
        </div>

        <Link
          href="/admin/add-product"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:text-sm"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Filters Card */}
      <div className="grid grid-cols-1 gap-3 rounded-3xl border border-border/80 bg-card p-4 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            placeholder="Search product..."
            className="input pl-9"
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
          />
        </div>

        <input
          placeholder="Category ID"
          className="input"
          value={filters.categoryId}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, categoryId: e.target.value }))
          }
        />

        <input
          placeholder="Seller name"
          className="input"
          value={filters.sellerName}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, sellerName: e.target.value }))
          }
        />

        <select
          aria-label="Filter by status"
          className="input"
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, status: e.target.value }))
          }
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>

        <select
          aria-label="Filter by stock"
          className="input"
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              inStock:
                e.target.value === "" ? undefined : e.target.value === "true",
            }))
          }
        >
          <option value="">All Stock</option>
          <option value="true">In Stock</option>
          <option value="false">Out of Stock</option>
        </select>

        <select
          aria-label="Sort products"
          className="input"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
        >
          <option value="createdAt">Sort: Newest</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border/70 bg-surface-subtle/80 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Seller</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Created</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-primary" />
                    <span className="text-xs font-medium">
                      Loading products...
                    </span>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                      <Package className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-bold text-foreground">
                      No products found
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Try adjusting your search or filter criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {isFetching && (
                    <tr>
                      <td
                        colSpan={6}
                        className="bg-accent/40 py-2 text-center text-xs font-semibold text-primary"
                      >
                        Updating results…
                      </td>
                    </tr>
                  )}
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-surface-subtle/60"
                    >
                      <td className="px-5 py-3.5 font-semibold text-foreground">
                        {product.name}
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">
                        {product.categoryName || "-"}
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">
                        {product.sellerName || "-"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                            product.status === "active"
                              ? "bg-accent text-accent-foreground"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground tabular-nums">
                        {new Date(product.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/edit-product/${product.id}`}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </Link>
                          <Link
                            href={`/product/${product.id}`}
                            target="_blank"
                            aria-label={`View ${product.name} in store`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground tabular-nums">
          Page <strong className="text-foreground">{page}</strong> of{" "}
          <strong className="text-foreground">{totalPage}</strong>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || isFetching}
            onClick={() => movePage(page - 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            disabled={!hasNext || isFetching}
            onClick={() => movePage(page + 1)}
            className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          Loading products...
        </div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}

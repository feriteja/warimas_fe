"use client";

import FilterSidebar from "@/components/product/FilterSidebar";
import ProductCard from "@/components/product/ProductCard";
import { getProductList } from "@/services/product.service";
import { ProductFilterInput, ProductSortInput } from "@/types";
import {
  ArrowUpDown,
  Loader2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { formatIDR, slugToName } from "@/lib/utils";
import Link from "next/link";

interface SearchClientProps {
  initialProducts: any[];
  initialFilters: ProductFilterInput;
  initialSort: ProductSortInput;
  initialHasNext: boolean;
}

const SORT_OPTIONS = [
  { value: "CREATED_AT:DESC", label: "Terbaru", field: "CREATED_AT", dir: "DESC" },
  { value: "PRICE:ASC", label: "Harga: Termurah", field: "PRICE", dir: "ASC" },
  { value: "PRICE:DESC", label: "Harga: Termahal", field: "PRICE", dir: "DESC" },
  { value: "NAME:ASC", label: "Nama: A–Z", field: "NAME", dir: "ASC" },
] as const;

export default function SearchClient({
  initialProducts,
  initialFilters,
  initialSort,
  initialHasNext,
}: SearchClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<any[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialHasNext);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<ProductFilterInput>(initialFilters);
  const [sort, setSort] = useState<ProductSortInput>(initialSort);

  const isInitialMount = useRef(true);
  const isSyncingFromProps = useRef(false);

  const fetchProducts = useCallback(
    async (
      currentPage: number = page,
      currentFilters: ProductFilterInput = filters,
      currentSort: ProductSortInput = sort,
    ) => {
      if (loading) return;
      setLoading(true);

      try {
        const productList = await getProductList({
          filter: currentFilters,
          sort: currentSort,
          page: currentPage,
          limit: 15,
        });

        if (currentPage === 1) {
          setProducts(productList.items);
        } else {
          setProducts((prev) => [...prev, ...productList.items]);
        }

        if (!productList.hasNext) setHasMore(false);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [loading, page, filters, sort],
  );

  const updateUrl = useCallback(
    (newFilters: ProductFilterInput, newSort: ProductSortInput) => {
      const params = new URLSearchParams(searchParams.toString());

      params.delete("q");
      params.delete("minPrice");
      params.delete("maxPrice");
      params.delete("cs");
      params.delete("stock");
      params.delete("sortField");
      params.delete("sortDir");

      if (newFilters.search) params.set("q", newFilters.search);
      if (newFilters.minPrice)
        params.set("minPrice", newFilters.minPrice.toString());
      if (newFilters.maxPrice)
        params.set("maxPrice", newFilters.maxPrice.toString());
      if (newFilters.categorySlug) params.set("cs", newFilters.categorySlug);
      if (newFilters.inStock) params.set("stock", "true");

      if (newSort.field) params.set("sortField", newSort.field);
      if (newSort.direction) params.set("sortDir", newSort.direction);

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    if (isInitialMount.current) return;
    isSyncingFromProps.current = true;
    setFilters(initialFilters);
    setSort(initialSort);
    setProducts(initialProducts);
    setHasMore(initialHasNext);
    setPage(1);
  }, [initialFilters, initialSort, initialProducts, initialHasNext]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (isSyncingFromProps.current) {
      isSyncingFromProps.current = false;
      return;
    }
    setPage(1);
    setHasMore(true);
    fetchProducts(1, filters, sort);
    updateUrl(filters, sort);
  }, [filters, sort]);

  useEffect(() => {
    if (page > 1) fetchProducts(page, filters, sort);
  }, [page]);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  const currentSortValue = `${sort.field}:${sort.direction}`;

  const hasActiveChips = Boolean(
    filters.categorySlug || filters.search || filters.minPrice || filters.maxPrice,
  );

  return (
    <main className="min-h-screen bg-background pb-10">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">
            {filters.categorySlug
              ? slugToName(filters.categorySlug)
              : "Pencarian Produk"}
          </span>
        </nav>

        {/* Top Control Bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card p-4 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:flex-row sm:items-center sm:px-6 sm:py-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              aria-label="Buka filter"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:hidden"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Filter</span>
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                  {filters.categorySlug
                    ? slugToName(filters.categorySlug)
                    : filters.search
                      ? `Hasil untuk "${filters.search}"`
                      : "Semua Produk"}
                </h1>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground tabular-nums">
                  {products.length} produk
                </span>
              </div>
            </div>
          </div>

          {/* Accessible Native Sort Select */}
          <div className="flex items-center gap-2">
            <ArrowUpDown
              className="h-4 w-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="sort-products" className="sr-only">
              Urutkan produk
            </label>
            <select
              id="sort-products"
              value={currentSortValue}
              onChange={(e) => {
                const [field, direction] = e.target.value.split(":");
                setSort({
                  field: field as any,
                  direction: direction as any,
                });
              }}
              className="h-10 rounded-xl border border-input bg-surface-subtle px-3.5 text-sm font-semibold text-foreground transition-colors focus:border-primary focus:bg-card focus:outline-none focus:ring-3 focus:ring-primary/15"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveChips && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {filters.categorySlug && (
              <FilterChip
                label={`Kategori: ${slugToName(filters.categorySlug)}`}
                onRemove={() =>
                  setFilters({ ...filters, categorySlug: undefined })
                }
              />
            )}
            {filters.search && (
              <FilterChip
                label={`Kata kunci: "${filters.search}"`}
                onRemove={() => setFilters({ ...filters, search: undefined })}
              />
            )}
            {(filters.minPrice || filters.maxPrice) && (
              <FilterChip
                label={`Harga: ${formatIDR(filters.minPrice || 0)} – ${formatIDR(
                  filters.maxPrice || 100000,
                )}`}
                onRemove={() =>
                  setFilters({
                    ...filters,
                    minPrice: undefined,
                    maxPrice: undefined,
                  })
                }
              />
            )}
            <button
              type="button"
              onClick={() => setFilters({})}
              className="text-xs font-semibold text-brand-coral hover:underline"
            >
              Hapus semua
            </button>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
          />

          <div className="min-w-0 flex-1">
            {!loading && products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card px-6 py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                  <Search size={28} aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-foreground">
                  Produk tidak ditemukan
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                  Coba sesuaikan rentang harga atau cari kata kunci lain untuk
                  menemukan kebutuhan dapurmu.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters({})}
                  className="mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:gap-4">
                {products.map((product, index) => {
                  if (products.length === index + 1) {
                    return (
                      <div ref={lastElementRef} key={product.id}>
                        <ProductCard product={product} />
                      </div>
                    );
                  }
                  return <ProductCard key={product.id} product={product} />;
                })}
              </div>
            )}

            {loading && (
              <div className="flex w-full justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={28} />
              </div>
            )}

            {!hasMore && products.length > 0 && (
              <div className="py-8 text-center text-xs font-medium text-muted-foreground">
                Anda telah melihat seluruh produk pada pencarian ini.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus filter ${label}`}
        className="rounded-full p-0.5 transition-colors hover:bg-primary/15"
      >
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
    </span>
  );
}

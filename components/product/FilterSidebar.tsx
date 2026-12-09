"use client";

import useDebouncedValue from "@/hooks/useDebouncedValue";
import { formatIDR } from "@/lib/utils";
import { ProductFilterInput } from "@/types";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";

const MAX_PRICE = 100000;

const FilterSidebar = ({
  filters,
  setFilters,
  isOpen,
  onClose,
}: {
  filters: ProductFilterInput;
  setFilters: (f: ProductFilterInput) => void;
  isOpen: boolean;
  onClose: () => void;
}) => {
  const mobileClasses = isOpen ? "fixed inset-0 z-50 flex" : "hidden lg:block";

  const [localFilters, setLocalFilters] = useState<ProductFilterInput>(filters);
  const debouncedFilters = useDebouncedValue(localFilters, 450);

  useEffect(() => {
    if (JSON.stringify(filters) !== JSON.stringify(debouncedFilters)) {
      setLocalFilters(filters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    setFilters(debouncedFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilters]);

  const hasActiveFilter = Boolean(
    localFilters.search ||
      localFilters.minPrice ||
      (localFilters.maxPrice && localFilters.maxPrice < MAX_PRICE) ||
      localFilters.categorySlug ||
      localFilters.inStock,
  );

  const handleReset = () => {
    const cleared: ProductFilterInput = {};
    setLocalFilters(cleared);
    setFilters(cleared);
  };

  return (
    <aside
      aria-label="Filter produk"
      className={`${mobileClasses} lg:relative lg:z-0 lg:w-68 lg:shrink-0`}
    >
      {/* Mobile Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/40 backdrop-blur-[2px] lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Card */}
      <div className="relative flex h-full w-full max-w-xs flex-col overflow-y-auto bg-card p-6 shadow-2xl lg:sticky lg:top-24 lg:h-fit lg:max-w-none lg:rounded-3xl lg:border lg:border-border/80 lg:p-5 lg:shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between border-b border-border/70 pb-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              className="h-4 w-4 text-primary"
              aria-hidden="true"
            />
            <span className="text-base font-bold text-foreground">Filter</span>
          </div>

          <div className="flex items-center gap-1">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-coral transition-colors hover:bg-brand-coral-soft"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup filter"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Filter: Search */}
        <div className="mb-6">
          <label
            htmlFor="sidebar-search"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Kata Kunci
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={15}
              aria-hidden="true"
            />
            <input
              id="sidebar-search"
              type="search"
              placeholder="Cari produk..."
              className="w-full rounded-xl border border-input bg-surface-subtle py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-primary focus:bg-card focus:outline-none focus:ring-3 focus:ring-primary/15"
              value={localFilters.search || ""}
              onChange={(e) =>
                setLocalFilters({ ...localFilters, search: e.target.value })
              }
            />
          </div>
        </div>

        {/* Filter: Price Range */}
        <div className="mb-4">
          <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Rentang Harga
          </span>
          <div className="mb-4 flex items-center justify-between gap-2 text-xs font-bold text-foreground tabular-nums">
            <span className="rounded-lg bg-surface-subtle px-2.5 py-1">
              {formatIDR(localFilters.minPrice || 0)}
            </span>
            <span className="text-muted-foreground">—</span>
            <span className="rounded-lg bg-surface-subtle px-2.5 py-1">
              {formatIDR(localFilters.maxPrice || MAX_PRICE)}
            </span>
          </div>

          <div className="relative h-2 w-full rounded-full bg-secondary">
            <div
              className="absolute h-full rounded-full bg-primary"
              style={{
                left: `${((localFilters.minPrice || 0) / MAX_PRICE) * 100}%`,
                right: `${
                  100 - ((localFilters.maxPrice || MAX_PRICE) / MAX_PRICE) * 100
                }%`,
              }}
            />
            <input
              type="range"
              aria-label="Harga minimum"
              min={0}
              max={MAX_PRICE}
              step={1000}
              value={localFilters.minPrice || 0}
              onChange={(e) => {
                const value = Math.min(
                  Number(e.target.value),
                  (localFilters.maxPrice || MAX_PRICE) - 10000,
                );
                setLocalFilters({
                  ...localFilters,
                  minPrice: value,
                });
              }}
              className="pointer-events-none absolute h-full w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-card [&::-moz-range-thumb]:shadow-sm [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow-sm"
            />
            <input
              type="range"
              aria-label="Harga maksimum"
              min={0}
              max={MAX_PRICE}
              step={1000}
              value={localFilters.maxPrice || MAX_PRICE}
              onChange={(e) => {
                const value = Math.max(
                  Number(e.target.value),
                  (localFilters.minPrice || 0) + 10000,
                );
                setLocalFilters({
                  ...localFilters,
                  maxPrice: value,
                });
              }}
              className="pointer-events-none absolute h-full w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-card [&::-moz-range-thumb]:shadow-sm [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow-sm"
            />
          </div>
        </div>

        {/* Mobile Apply Button */}
        <button
          type="button"
          onClick={onClose}
          className="mt-auto w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 lg:hidden"
        >
          Terapkan Filter
        </button>
      </div>
    </aside>
  );
};

export default FilterSidebar;

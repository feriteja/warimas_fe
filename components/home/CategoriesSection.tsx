import React from "react";
import { ArrowRight, LayoutGrid, Sparkles } from "lucide-react";
import Link from "next/link";
import { getCategory } from "@/services/category.service";
import { CategoryItem } from "@/types";

export default async function CategoriesSection() {
  let categories: CategoryItem[] = [];
  let totalCount = 0;

  try {
    const data = await getCategory({ page: 1, limit: 12 });
    if (data) {
      categories = data.items;
      totalCount = data.pageInfo.totalItems;
    }
  } catch (error) {
    console.error("Failed to fetch categories for homepage:", error);
    return null;
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="home-categories-heading"
      className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-6"
    >
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
            <LayoutGrid size={19} aria-hidden="true" />
          </div>
          <div>
            <h2
              id="home-categories-heading"
              className="text-base font-bold tracking-tight text-foreground sm:text-lg"
            >
              Belanja per Kategori
            </h2>
            <p className="text-xs text-muted-foreground">
              Temukan bahan harian lebih cepat
            </p>
          </div>
        </div>

        <Link
          href="/category"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground sm:text-sm"
        >
          <span>Lihat Semua ({totalCount})</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Category Pills Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((cat) => (
          <Link
            href={`/search?cs=${encodeURIComponent(cat.slug)}`}
            key={cat.id}
            className="group flex items-center justify-between gap-2 rounded-2xl border border-border/80 bg-surface-subtle/80 px-3.5 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-accent/70 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            <span className="line-clamp-2 text-xs font-semibold leading-snug text-foreground/90 group-hover:text-accent-foreground sm:text-sm">
              {cat.name}
            </span>
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-primary/40 transition-colors group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

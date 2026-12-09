"use client";

import CategoryCard from "@/components/category/CategoryCard";
import ErrorState from "@/components/category/Error";
import SkeletonCard from "@/components/category/Skeleton";
import { getCategory } from "@/services/category.service";
import { CategoryData, CategoryItem } from "@/types";
import { CheckCircle2, LayoutGrid } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect, useRef, useCallback } from "react";

const fetchCategory = async (page: number): Promise<CategoryData> => {
  try {
    const data = await getCategory({ page });
    if (!data) {
      throw new Error("Tidak ada data yang diterima dari server.");
    }
    return data;
  } catch (error) {
    console.error("Gagal mengambil kategori:", error);
    throw error;
  }
};

export default function CategoryPage() {
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const observer = useRef<IntersectionObserver | null>(null);

  const lastElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !error) {
          setPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore, error],
  );

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const { items: newItems, pageInfo } = await fetchCategory(page);
        setItems((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const uniqueNew = newItems.filter((n) => !existingIds.has(n.id));
          return [...prev, ...uniqueNew];
        });
        setHasMore(pageInfo.hasNextPage);
      } catch (error) {
        console.error("Gagal memuat kategori", error);
        setError("Gagal memuat kategori. Silakan coba lagi.");
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, [page]);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">Kategori</span>
        </nav>

        {/* Header Banner */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-gradient-to-br from-accent/70 via-card to-card p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <LayoutGrid className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Semua Kategori
              </h1>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground sm:text-base">
                Jelajahi katalog bahan dapur, sembako, dan kebutuhan harian
                rumah tangga di Warimas.
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-primary/20 bg-card px-4 py-1.5 text-xs font-bold text-primary tabular-nums">
              {items.length} kategori dimuat
            </span>
          )}
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {error && items.length === 0 && <ErrorState message={error} />}

          {items.map((item, index) => {
            if (items.length === index + 1) {
              return (
                <div ref={lastElementRef} key={item.id}>
                  <CategoryCard item={item} />
                </div>
              );
            }
            return <CategoryCard key={item.id} item={item} />;
          })}

          {loading && !error && (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          )}
        </div>

        {error && items.length > 0 && (
          <div className="mt-8">
            <ErrorState message={error} />
          </div>
        )}

        {!hasMore && !loading && !error && items.length > 0 && (
          <div className="mt-12 flex flex-col items-center justify-center text-center">
            <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              Semua kategori telah ditampilkan.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

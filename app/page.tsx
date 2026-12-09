import React, { Suspense } from "react";
import HeroBanner from "@/components/home/HeroBanner";
import ProductFeed from "@/components/home/ProductFeed";
import RecommendationSection, {
  RecommendationSkeleton,
} from "@/components/home/RecommendationSection";
import CategoriesSection from "@/components/home/CategoriesSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background pb-10">
      {/* 1. Promo Carousel + Trust Value Strip */}
      <HeroBanner />

      <div className="mx-auto mt-8 max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* 2. Categories Showcase */}
        <Suspense fallback={<CategoriesSkeleton />}>
          <CategoriesSection />
        </Suspense>

        {/* 3. Buy Again & Curated Promo Packages */}
        <Suspense fallback={<RecommendationSkeleton />}>
          <RecommendationSection />
        </Suspense>

        {/* 4. Categorized Product Feed */}
        <Suspense fallback={<ProductFeedSkeleton />}>
          <ProductFeed />
        </Suspense>
      </div>
    </main>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-border/80 bg-card p-6">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-muted" />
          <div className="space-y-2">
            <div className="h-4 w-36 rounded bg-muted" />
            <div className="h-3 w-48 rounded bg-muted" />
          </div>
        </div>
        <div className="h-8 w-28 rounded-full bg-muted" />
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 rounded-2xl bg-surface-subtle" />
        ))}
      </div>
    </div>
  );
}

function ProductFeedSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-7 w-1.5 rounded-full bg-muted" />
          <div className="space-y-1.5">
            <div className="h-5 w-40 rounded bg-muted" />
            <div className="h-3 w-52 rounded bg-muted" />
          </div>
        </div>
        <div className="h-8 w-24 rounded-full bg-muted" />
      </div>
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-border/80 bg-card"
          >
            <div className="aspect-square w-full bg-surface-subtle" />
            <div className="space-y-2.5 p-3.5">
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-3 w-2/3 rounded bg-muted" />
              <div className="h-5 w-1/2 rounded bg-muted pt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

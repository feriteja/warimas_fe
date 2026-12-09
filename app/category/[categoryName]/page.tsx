import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const dummyProducts = (category: string) => {
  return Array.from({ length: 4 }).map((_, i) => ({
    id: `${category}-${i}`,
    name: `${category} Produk ${i + 1}`,
    price: (i + 1) * 12000,
    img: "/images/placeholder-product.png",
  }));
};

type Props = {
  params: Promise<{ categoryName: string }>;
};

async function CategoryDetailPage({ params }: Props) {
  const { categoryName } = await params;
  const decoded = decodeURIComponent(categoryName);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-8 w-1.5 rounded-full bg-primary"
            />
            <div>
              <h1 className="text-2xl font-extrabold capitalize tracking-tight text-foreground sm:text-3xl">
                {decoded}
              </h1>
              <p className="text-sm text-muted-foreground">
                Jelajahi produk pilihan dalam kategori ini
              </p>
            </div>
          </div>

          <Link
            href={`/search?cs=${encodeURIComponent(categoryName)}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <span>Buka di Pencarian</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {dummyProducts(decoded).map((p) => (
            <article
              key={p.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-surface-subtle">
                <img
                  src={p.img}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3.5">
                <h2 className="line-clamp-2 text-sm font-semibold text-foreground">
                  {p.name}
                </h2>
                <p className="text-base font-extrabold text-primary tabular-nums">
                  Rp {p.price.toLocaleString("id-ID")}
                </p>
                <Link
                  href={`/search?cs=${encodeURIComponent(categoryName)}`}
                  className="mt-auto rounded-xl bg-primary py-2 text-center text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Lihat Produk
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export default CategoryDetailPage;

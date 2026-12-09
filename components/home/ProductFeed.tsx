import { getProductHomeList } from "@/services/product.service";
import { ArrowRight, PackageOpen } from "lucide-react";
import Link from "next/link";
import RetrySection from "../RetrySection";
import ProductCard from "./ProductCard";

export default async function ProductFeed() {
  try {
    const data = await getProductHomeList();

    if (!data || !data.productsHome || data.productsHome.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card px-6 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <PackageOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-foreground">
            Belum ada produk tersedia
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Produk segar sedang disiapkan. Coba cek kembali sebentar lagi.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-12">
        {data.productsHome.map((category) => (
          <section
            key={category.categoryName}
            aria-labelledby={`feed-${category.categorySlug}`}
            className="space-y-5"
          >
            <div className="flex items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-7 w-1.5 rounded-full bg-primary"
                />
                <div>
                  <h2
                    id={`feed-${category.categorySlug}`}
                    className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl"
                  >
                    {category.categoryName}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Pilihan terpopuler kategori {category.categoryName.toLowerCase()}
                  </p>
                </div>
              </div>

              <Link
                href={`/search?cs=${encodeURIComponent(category.categorySlug)}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground sm:text-sm"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4">
              {category.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  } catch (error) {
    console.error("Home Feed Error:", error);
    return (
      <div className="rounded-3xl border border-brand-coral/25 bg-brand-coral-soft/60 p-8 text-center">
        <h3 className="text-base font-bold text-foreground">
          Gagal memuat daftar produk
        </h3>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">
          Terjadi kesalahan saat mengambil data dari server. Silakan coba lagi.
        </p>
        <RetrySection />
      </div>
    );
  }
}

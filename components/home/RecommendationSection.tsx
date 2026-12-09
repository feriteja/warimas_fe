import React from "react";
import { ArrowRight, Flame, RotateCcw, ShoppingBag } from "lucide-react";
import { getPackages } from "@/services/package.service";
import { cookies } from "next/headers";
import Link from "next/link";
import PackageRow from "./PackageRow";

export default async function RecommendationSection() {
  const cookieStore = await cookies();
  let personalPackages: any[] = [];
  let promotionPackages: any[] = [];

  try {
    const [personalData, promotionData] = await Promise.all([
      getPackages(
        { filter: { type: "personal" }, limit: 3 },
        cookieStore.toString(),
      ),
      getPackages({ filter: { type: "promotion" }, limit: 5 }),
    ]);

    personalPackages = personalData?.items || [];
    promotionPackages = promotionData?.items || [];
  } catch (error) {
    console.error("Failed to fetch recommendations:", error);
  }

  return (
    <section
      aria-label="Beli lagi dan paket rekomendasi"
      className="grid gap-5 md:grid-cols-2"
    >
      {/* Card 1: Buy Again or Welcoming Starter CTA */}
      {personalPackages.length > 0 ? (
        <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
                <RotateCcw size={18} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground sm:text-lg">
                  Beli Lagi
                </h2>
                <p className="text-xs text-muted-foreground">
                  Paket belanjaan rutinmu, sekali klik checkout
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {personalPackages.map((item: any) => (
              <PackageRow key={item.id} item={item} actionLabel="Beli Lagi" />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-border/80 bg-gradient-to-br from-accent/70 via-card to-card p-6 text-center shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
          <div className="mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShoppingBag size={26} aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            Mulai Belanja Harian
          </h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Belum ada riwayat paket belanja. Yuk penuhi kebutuhan dapurmu dari
            pilihan terbaik hari ini!
          </p>
          <Link
            href="/category"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
          >
            <span>Lihat Kategori</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Card 2: Curated Promo Packages */}
      {promotionPackages.length > 0 ? (
        <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
                <Flame size={19} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground sm:text-lg">
                  Paket Rekomendasi
                </h2>
                <p className="text-xs text-muted-foreground">
                  Bundling hemat pilihan untuk stok rumah
                </p>
              </div>
            </div>
            <span className="rounded-full bg-brand-coral-soft px-2.5 py-1 text-[11px] font-bold text-brand-coral">
              Hemat
            </span>
          </div>

          <div className="space-y-2.5">
            {promotionPackages.map((item: any) => (
              <PackageRow
                key={item.id}
                item={item}
                actionLabel="Pesan"
                isSecondary
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-border/80 bg-gradient-to-br from-brand-coral-soft/60 via-card to-card p-6 text-center shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
          <div className="mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
            <Flame size={26} aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            Jelajahi Produk Pilihan
          </h2>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Temukan sembako, sayuran, dan bumbu dapur favorit keluarga dengan
            harga bersahabat.
          </p>
          <Link
            href="/search"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
          >
            <span>Cari Produk</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function RecommendationSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="flex h-[260px] animate-pulse flex-col rounded-3xl border border-border/80 bg-card p-6"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-muted" />
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-muted" />
              <div className="h-3 w-44 rounded bg-muted" />
            </div>
          </div>
          <div className="flex-1 space-y-3">
            {[1, 2, 3].map((j) => (
              <div
                key={j}
                className="flex items-center justify-between rounded-2xl bg-surface-subtle p-3.5"
              >
                <div className="space-y-2">
                  <div className="h-3.5 w-36 rounded bg-muted" />
                  <div className="h-3 w-24 rounded bg-muted" />
                </div>
                <div className="h-8 w-20 rounded-xl bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

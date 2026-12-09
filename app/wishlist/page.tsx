"use client";

import { SafeImage } from "@/components/SafeImage";
import { ArrowRight, Heart, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import productPlaceHolder from "../../public/images/placeholder-product.png";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([
    {
      id: 1,
      name: "Beras Premium Pandan Wangi 5kg",
      price: 89000,
      img: productPlaceHolder,
    },
    {
      id: 2,
      name: "Minyak Goreng Kelapa Sawit 2L",
      price: 38500,
      img: productPlaceHolder,
    },
    {
      id: 3,
      name: "Gula Pasir Kristal Putih 1kg",
      price: 18000,
      img: productPlaceHolder,
    },
  ]);

  const removeItem = (id: number) => {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
    toast.success("Produk dihapus dari wishlist");
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">Wishlist</span>
        </nav>

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
              <Heart className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Wishlist Saya
              </h1>
              <p className="text-xs text-muted-foreground">
                Simpan bahan favorit untuk dibeli kapan saja
              </p>
            </div>
          </div>

          {wishlist.length > 0 && (
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground tabular-nums">
              {wishlist.length} produk tersimpan
            </span>
          )}
        </div>

        {/* Empty State */}
        {wishlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card px-6 py-16 text-center shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
              <Heart size={28} aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-foreground">
              Belum ada produk di wishlist
            </h2>
            <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
              Produk yang kamu sukai akan tersimpan rapi di sini.
            </p>
            <Link
              href="/category"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
            >
              <span>Jelajahi Produk</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
            {wishlist.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_rgba(20,33,26,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-surface-subtle">
                  <SafeImage
                    src={item.img}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <button
                    type="button"
                    aria-label={`Hapus ${item.name} dari wishlist`}
                    onClick={() => removeItem(item.id)}
                    className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-brand-coral shadow-sm backdrop-blur-xs transition-colors hover:bg-brand-coral hover:text-brand-coral-foreground"
                  >
                    <Heart size={16} fill="currentColor" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <h2 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-foreground">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-base font-extrabold text-primary tabular-nums">
                    Rp {item.price.toLocaleString("id-ID")}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      toast.info("Pilih varian produk di halaman katalog")
                    }
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tambah ke Keranjang</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

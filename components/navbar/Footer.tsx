"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, ShieldCheck, Truck } from "lucide-react";

const HIDDEN_FOOTER_ROUTES = [
  "/admin",
  "/checkout",
  "/login",
  "/register",
  "/invoice",
];

export default function Footer() {
  const pathname = usePathname();

  if (HIDDEN_FOOTER_ROUTES.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <footer className="mt-16 border-t border-border bg-card pb-20 md:pb-0 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="space-y-4 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative h-9 w-9">
                <Image
                  src="/logo/logonobgnoword.png"
                  alt="Warimas"
                  fill
                  sizes="36px"
                  loading="lazy"
                  className="object-contain"
                />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-foreground">
                wari<span className="text-primary">mas</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Warungnya Orang Rumah. Penuhi kebutuhan dapur harian — beras,
              sayur segar, minyak, dan sembako pilihan — dengan harga jujur dan
              pengiriman cepat sampai rumah.
            </p>
          </div>

          {/* Store Navigation */}
          <div className="space-y-3 md:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Belanja
            </h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-primary"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/category"
                  className="transition-colors hover:text-primary"
                >
                  Semua Kategori
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="transition-colors hover:text-primary"
                >
                  Cari Produk
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="transition-colors hover:text-primary"
                >
                  Keranjang Belanja
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Trust */}
          <div className="space-y-3 md:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Jaminan Warimas
            </h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <Truck
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>Pengiriman cepat langsung dari warung terdekat</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>Pembayaran aman dengan konfirmasi otomatis</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-coral"
                  aria-hidden="true"
                />
                <span>Pesan kapan saja, siap kirim setiap hari</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Warimas. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link href="/orders" className="hover:text-foreground">
              Pesanan Saya
            </Link>
            <Link href="/profile" className="hover:text-foreground">
              Profil
            </Link>
            <Link href="/settings" className="hover:text-foreground">
              Pengaturan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

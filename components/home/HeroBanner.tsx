"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Leaf,
  ShieldCheck,
  Tag,
} from "lucide-react";

const BANNERS = [
  {
    src: "/banner/banner_1.png",
    alt: "Menemani Setiap Kebutuhan Harian Anda — Beras, minyak, gula, dan bahan dapur harian Warimas",
    href: "/category",
    ctaLabel: "Belanja Sembako",
    badge: "Kebutuhan Harian",
  },
  {
    src: "/banner/banner_2.png",
    alt: "Pesan di mana saja. Belanja kapan saja bersama Warimas",
    href: "/search",
    ctaLabel: "Jelajahi Produk",
    badge: "Praktis & Cepat",
  },
  {
    src: "/banner/banner_3.png",
    alt: "Beras istimewa, untuk anda yang istimewa di Warimas",
    href: "/search?q=beras",
    ctaLabel: "Cari Beras Pilihan",
    badge: "Pilihan Keluarga",
  },
] as const;

const TRUST_ITEMS = [
  {
    icon: Leaf,
    title: "Segar & Terkurasi",
    desc: "Bahan pilihan untuk dapur rumah",
    accent: "text-primary bg-accent",
  },
  {
    icon: Tag,
    title: "Harga Jujur",
    desc: "Transparan seperti warung sendiri",
    accent: "text-brand-coral bg-brand-coral-soft",
  },
  {
    icon: Clock,
    title: "Kirim Cepat",
    desc: "Pesanan langsung diproses hari ini",
    accent: "text-primary bg-accent",
  },
  {
    icon: ShieldCheck,
    title: "Bayar Aman",
    desc: "Konfirmasi instan & faktur jelas",
    accent: "text-primary bg-accent",
  },
] as const;

export default function HeroBanner() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  const pendingTargetRef = useRef<number | null>(null);
  const settledIndexRef = useRef<number>(0);
  const userInitiatedRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getNearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return 0;
    const raw = Math.round(track.scrollLeft / track.clientWidth);
    return Math.max(0, Math.min(BANNERS.length - 1, raw));
  }, []);

  const scrollToSlide = useCallback(
    (index: number, { announce = true }: { announce?: boolean } = {}) => {
      const track = trackRef.current;
      if (!track) return;
      const wrapped = (index + BANNERS.length) % BANNERS.length;
      pendingTargetRef.current = wrapped;
      userInitiatedRef.current = announce;
      setActiveIndex(wrapped);

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      track.scrollTo({
        left: wrapped * track.clientWidth,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    },
    [],
  );

  const handlePrev = () => {
    const base = pendingTargetRef.current ?? activeIndex;
    scrollToSlide(base - 1, { announce: true });
  };

  const handleNext = () => {
    const base = pendingTargetRef.current ?? activeIndex;
    scrollToSlide(base + 1, { announce: true });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleSettle = () => {
      const nearest = getNearestIndex();
      pendingTargetRef.current = null;
      setActiveIndex(nearest);

      if (nearest !== settledIndexRef.current) {
        settledIndexRef.current = nearest;
        if (userInitiatedRef.current) {
          setAnnouncement(`Slide ${nearest + 1} dari ${BANNERS.length}`);
        }
      }
      userInitiatedRef.current = false;
    };

    const supportsScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      if (pendingTargetRef.current === null) {
        userInitiatedRef.current = true;
        if (rafRef.current === null) {
          rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            const nearest = getNearestIndex();
            setActiveIndex((prev) => (prev === nearest ? prev : nearest));
          });
        }
      }

      if (!supportsScrollEnd) {
        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = setTimeout(handleSettle, 140);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleSettle);
    }

    return () => {
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", handleSettle);
      }
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, [getNearestIndex]);

  // Gentle auto-advance that respects pause & prefers-reduced-motion
  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      const next = ((pendingTargetRef.current ?? activeIndex) + 1) % BANNERS.length;
      scrollToSlide(next, { announce: false });
    }, 6000);

    return () => clearInterval(interval);
  }, [activeIndex, isPaused, scrollToSlide]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8">
      {/* Promo Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Sorotan dan promo Warimas"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm"
      >
        {/* Prev / Next Controls before track in DOM order (desktop/tablet; mobile swipes natively) */}
        <div className="pointer-events-none absolute inset-x-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-between sm:flex sm:inset-x-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide sebelumnya"
            style={{ touchAction: "manipulation" }}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-card/90 text-foreground shadow-md backdrop-blur-xs transition-all hover:bg-card hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Slide berikutnya"
            style={{ touchAction: "manipulation" }}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-card/90 text-foreground shadow-md backdrop-blur-xs transition-all hover:bg-card hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Native Scroll-Snap Track */}
        <div
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="Daftar banner promo"
          className="market-carousel-track focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
        >
          {BANNERS.map((banner, idx) => (
            <div
              key={banner.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} dari ${BANNERS.length}`}
              className="relative aspect-[16/9] w-full bg-surface-subtle sm:aspect-[21/9] lg:aspect-[24/9]"
            >
              <Image
                src={banner.src}
                alt={banner.alt}
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                priority={idx === 0}
                fetchPriority={idx === 0 ? "high" : "low"}
                loading={idx === 0 ? undefined : "lazy"}
                className="object-cover object-center"
              />

              {/* Subtle floating CTA pill (right-aligned on mobile so banner headline stays clear) */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end bg-gradient-to-t from-black/15 via-transparent to-transparent p-3 sm:justify-between sm:p-6">
                <Link
                  href={banner.href}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <span>{banner.ctaLabel}</span>
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </Link>

                <span className="hidden rounded-full border border-white/40 bg-card/85 px-3 py-1 text-xs font-semibold text-foreground shadow-xs backdrop-blur-sm sm:inline-flex">
                  {banner.badge}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Polite status region for assistive technologies */}
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>

        {/* Marker Controls (WCAG 24x24px target size + non-color active width) */}
        <nav
          aria-label="Pilih slide banner"
          className="flex items-center justify-center gap-1 border-t border-border/60 bg-card/95 py-2"
        >
          {BANNERS.map((banner, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={banner.src}
                type="button"
                onClick={() => scrollToSlide(idx, { announce: true })}
                aria-current={isCurrent ? "true" : undefined}
                aria-label={`Buka slide ${idx + 1}: ${banner.badge}`}
                style={{ touchAction: "manipulation" }}
                className="group inline-flex min-h-6 min-w-6 items-center justify-center rounded-full p-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2 rounded-full transition-all duration-300 ${isCurrent
                      ? "w-7 bg-primary"
                      : "w-2 bg-border group-hover:bg-muted-foreground/60"
                    }`}
                />
              </button>
            );
          })}
        </nav>
      </section>

      {/* Trust / Value Proposition Strip */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-3.5 py-3 shadow-[0_1px_2px_rgba(20,33,26,0.03)]"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

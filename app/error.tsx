"use client";

import { useEffect } from "react";
import { AlertTriangle, Home, RefreshCcw } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center bg-background p-6">
      <div className="w-full max-w-lg rounded-3xl border border-border/80 bg-card p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
          <AlertTriangle className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Ups, Terjadi Kesalahan
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Maaf, kami mengalami kendala saat memproses permintaan Anda. Silakan
          coba muat ulang halaman.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95"
          >
            <RefreshCcw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition-all hover:bg-secondary active:scale-95"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Ke Beranda</span>
          </Link>
        </div>

        {error.digest && (
          <div className="mt-7 border-t border-border/70 pt-5">
            <p className="font-mono text-xs text-muted-foreground">
              Error ID: {error.digest}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

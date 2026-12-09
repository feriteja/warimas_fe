"use client";

import { AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Error({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-md rounded-3xl border border-border/80 bg-card p-8 shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Terjadi kesalahan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Gagal memuat detail produk. Silakan muat ulang atau kembali ke
          beranda.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Coba Lagi
          </button>
          <button
            type="button"
            onClick={() => router.replace("/")}
            className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}

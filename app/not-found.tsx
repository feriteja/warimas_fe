import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center bg-background p-6">
      <div className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
          <FileQuestion className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
          404 • Tidak Ditemukan
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Kami tidak dapat menemukan halaman yang Anda cari. Mungkin tautan
          sudah berubah atau halaman telah dipindahkan.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </main>
  );
}

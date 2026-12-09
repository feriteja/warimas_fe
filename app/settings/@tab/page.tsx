import Link from "next/link";
import { Pencil, User } from "lucide-react";

export default function BioPage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Biodata Diri
            </h2>
            <p className="text-xs text-muted-foreground">
              Atur nama lengkap, foto profil, nomor telepon, dan tanggal lahir
            </p>
          </div>
        </div>

        <Link
          href="/profile/edit"
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ubah Profil</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-border/70 bg-surface-subtle/70 p-5 text-sm text-muted-foreground">
        Kelola detail biodata akun Anda melalui halaman{" "}
        <Link href="/profile" className="font-semibold text-primary hover:underline">
          Profil Saya
        </Link>
        .
      </div>
    </div>
  );
}

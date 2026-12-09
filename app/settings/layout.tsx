import { Settings, User } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";
import SettingsTabs from "./SettingsTabs";

export default function SettingsLayout({
  children,
  tab,
}: {
  children: ReactNode;
  tab: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">Pengaturan</span>
        </nav>

        {/* Header */}
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <Settings className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Pengaturan Akun
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Kelola biodata, alamat pengiriman, preferensi notifikasi, dan
              keamanan akun
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="rounded-3xl border border-border/80 bg-card p-6 text-center shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
              <div className="mx-auto mb-3 flex h-18 w-18 items-center justify-center rounded-full bg-accent text-primary">
                <User className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-foreground">
                Akun Warimas
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Kelola profil lengkap di halaman Profil Saya
              </p>
              <Link
                href="/profile"
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-border bg-surface-subtle py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
              >
                Buka Profil Saya
              </Link>
            </div>
          </aside>

          {/* Tabs & Active Tab Content */}
          <div className="space-y-5 lg:col-span-8 xl:col-span-9">
            <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-7">
              <SettingsTabs />
              <div className="pt-6">{tab}</div>
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

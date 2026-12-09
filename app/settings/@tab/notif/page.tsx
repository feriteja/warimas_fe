import { Bell } from "lucide-react";

export default function NotifPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
          <Bell className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground">
            Preferensi Notifikasi
          </h2>
          <p className="text-xs text-muted-foreground">
            Atur pemberitahuan status pesanan dan penawaran terbaru
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-border bg-surface-subtle/60 p-6 text-center text-sm text-muted-foreground">
        Pengaturan notifikasi sedang disiapkan. Status pesanan penting akan
        selalu tampil di halaman Pesanan Saya.
      </div>
    </div>
  );
}

import { MapPin } from "lucide-react";

export default function AlamatPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-primary">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground">
            Daftar Alamat Pengiriman
          </h2>
          <p className="text-xs text-muted-foreground">
            Kelola alamat rumah atau kantor untuk pengiriman lebih cepat
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-border bg-surface-subtle/60 p-6 text-center text-sm text-muted-foreground">
        Manajemen daftar alamat sedang disiapkan. Anda tetap dapat menambah dan
        mengganti alamat langsung saat checkout.
      </div>
    </div>
  );
}

"use client";

import { Printer } from "lucide-react";

export default function InvoiceActions() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-primary-foreground backdrop-blur-xs transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Cetak / Simpan PDF</span>
    </button>
  );
}

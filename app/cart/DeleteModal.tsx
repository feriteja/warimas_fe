"use client";

import React, { useEffect } from "react";
import { Trash2 } from "lucide-react";

type Props = {
  isOpen: boolean;
  type: "single" | "bulk";
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteModal({ isOpen, type, onClose, onConfirm }: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const title = type === "single" ? "Hapus Barang?" : "Hapus Semua Barang?";
  const message =
    type === "single"
      ? "Apakah Anda yakin ingin menghapus barang ini dari keranjang belanja?"
      : "Apakah Anda yakin ingin mengosongkan seluruh barang dari keranjang belanja?";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-cart-title"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs animate-in fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
          <Trash2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 id="delete-cart-title" className="text-lg font-bold text-foreground">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {message}
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-brand-coral px-5 py-2.5 text-sm font-semibold text-brand-coral-foreground shadow-xs transition-colors hover:bg-brand-coral/90"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { reorder, saveOrderAsPackage } from "./actions";
import { Order } from "@/types";
import SavePackageModal from "./SavePackageModal";
import { BookmarkPlus, Loader2, RotateCcw } from "lucide-react";

export default function OrderActionButtons({ order }: { order: Order }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  const handleSavePackage = async (name: string) => {
    return await saveOrderAsPackage(name, order.items);
  };

  const handleBuyAgain = async () => {
    try {
      setIsReordering(true);
      await reorder(order.items);
      setIsReordering(false);
    } catch {
      setIsReordering(false);
    }
  };

  return (
    <>
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleBuyAgain}
          disabled={isReordering}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60"
        >
          {isReordering ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Beli Lagi</span>
        </button>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
        >
          <BookmarkPlus className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Simpan sebagai Paket</span>
        </button>
      </div>

      <SavePackageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePackage}
        defaultName={`Paket dari Pesanan #${order.externalId}`}
      />
    </>
  );
}

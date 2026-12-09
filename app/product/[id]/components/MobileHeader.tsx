"use client";

import { ChevronLeft, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface MobileHeaderProps {
  productName: string;
}

export function MobileHeader({ productName }: MobileHeaderProps) {
  const router = useRouter();

  const handleShare = async () => {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: productName, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Tautan produk disalin");
      }
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <div className="mb-4 flex items-center justify-between gap-2 md:hidden">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Kembali"
        className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali</span>
      </button>

      <button
        type="button"
        onClick={handleShare}
        aria-label="Bagikan produk"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-accent hover:text-primary"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

import Image from "next/image";
import { ProductType } from "@/types";
import { useState } from "react";
import { ImageOff } from "lucide-react";

export default function ProductRow({ product }: { product: ProductType }) {
  const [imgError, setImgError] = useState(false);

  const imageSrc =
    product.imageUrl && product.imageUrl.trim() !== "" && !imgError
      ? product.imageUrl
      : "/images/placeholder-product.png";

  return (
    <div className="flex items-center gap-4 border-b border-border/70 p-4 transition-colors hover:bg-surface-subtle/60">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-surface-subtle">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={product.name}
            width={56}
            height={56}
            className="h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <ImageOff className="text-muted-foreground" size={20} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-foreground">
          {product.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {product.sellerName}
        </p>
      </div>

      <span
        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
          product.status === "active"
            ? "border-primary/25 bg-accent text-accent-foreground"
            : product.status === "hidden"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-brand-coral/25 bg-brand-coral-soft text-brand-coral"
        }`}
      >
        {product.status}
      </span>
    </div>
  );
}

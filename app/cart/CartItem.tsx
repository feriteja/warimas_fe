import React, { useEffect } from "react";
import { Minus, Plus, Store, Trash2 } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { formatIDR } from "@/lib/utils";
import { CartListResponse } from "@/types/cart";
import Link from "next/link";

type CartItemType = CartListResponse["items"][0];

interface CartItemProps {
  item: CartItemType;
  isSelected: boolean;
  onToggle: (id: string) => void;
  onQuantityChange: (id: string, delta: number) => void;
  onDelete: (id: string) => void;
}

export function CartItem({
  item,
  isSelected,
  onToggle,
  onQuantityChange,
  onDelete,
}: CartItemProps) {
  const stock = item.product?.variant.stock ?? 0;
  const isOutOfStock = stock === 0;

  useEffect(() => {
    if (!isOutOfStock && item.quantity > stock) {
      const delta = stock - item.quantity;
      onQuantityChange(item.id, delta);
    }
  }, [item.quantity, stock, isOutOfStock, item.id, onQuantityChange]);

  const unitPrice = item.product?.variant.price ?? 0;

  return (
    <article
      className={`group relative flex flex-col gap-4 rounded-2xl border p-4 shadow-[0_1px_2px_rgba(20,33,26,0.03)] transition-all sm:p-5 md:flex-row md:items-start ${
        isOutOfStock
          ? "border-border/60 bg-surface-subtle/60 opacity-65"
          : isSelected
            ? "border-primary/35 bg-card shadow-xs"
            : "border-border/80 bg-card hover:border-primary/25"
      }`}
    >
      {/* Checkbox */}
      <div className="absolute left-4 top-4 md:static md:mt-1">
        <input
          type="checkbox"
          aria-label={`Pilih ${item.product?.name ?? "barang"}`}
          checked={isSelected}
          onChange={() => onToggle(item.id)}
          disabled={isOutOfStock}
          className="h-5 w-5 cursor-pointer rounded border-input accent-primary focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Product Image */}
      <div className="relative ml-8 h-22 w-22 shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-surface-subtle md:ml-0 md:h-24 md:w-24">
        <SafeImage
          src={item.product?.variant.imageUrl || item.product?.imageUrl}
          alt={item.product?.name || "Gambar produk"}
          fill
          sizes="96px"
          className={`object-cover ${isOutOfStock ? "grayscale" : ""}`}
        />
      </div>

      {/* Product Details */}
      <div className="ml-8 flex flex-1 flex-col justify-between md:ml-0">
        <div>
          {item.product?.sellerName && (
            <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Store
                size={13}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="truncate">{item.product.sellerName}</span>
            </div>
          )}

          {item.product?.id ? (
            <Link
              href={`/product/${item.product.id}`}
              className="line-clamp-2 text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary sm:text-base"
            >
              {item.product.name}
            </Link>
          ) : (
            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground sm:text-base">
              {item.product?.name}
            </h3>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {item.product?.variant.name && (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                {item.product.variant.name}
              </span>
            )}
            <span
              className={`text-xs font-medium ${
                isOutOfStock ? "text-brand-coral" : "text-muted-foreground"
              }`}
            >
              {isOutOfStock ? "Stok Habis" : `Sisa stok: ${stock}`}
            </span>
          </div>
        </div>

        {/* Mobile Price */}
        <div className="mt-2.5 block text-base font-extrabold text-primary tabular-nums md:hidden">
          {formatIDR(unitPrice)}
        </div>
      </div>

      {/* Right Column: Price & Controls */}
      <div className="flex flex-row items-center justify-between gap-4 pl-8 md:flex-col md:items-end md:justify-between md:pl-0">
        {/* Desktop Price */}
        <div className="hidden text-right md:block">
          <div className="text-base font-extrabold text-foreground tabular-nums">
            {formatIDR(unitPrice)}
          </div>
          {item.quantity > 1 && (
            <div className="text-xs font-medium text-muted-foreground tabular-nums">
              Total: {formatIDR(unitPrice * item.quantity)}
            </div>
          )}
        </div>

        {/* Quantity Controls & Delete */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Hapus ${item.product?.name ?? "barang"}`}
            title="Hapus Barang"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-brand-coral-soft hover:text-brand-coral"
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>

          <div className="flex h-9 items-center rounded-xl border border-border bg-surface-subtle p-0.5">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => onQuantityChange(item.id, -1)}
              disabled={item.quantity <= 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-card text-foreground shadow-2xs transition-colors hover:bg-accent hover:text-primary disabled:opacity-35"
            >
              <Minus size={14} strokeWidth={2.5} />
            </button>
            <span className="min-w-[2.25rem] text-center text-sm font-bold text-foreground tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => onQuantityChange(item.id, 1)}
              disabled={!item.product || item.quantity >= stock || isOutOfStock}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-card text-foreground shadow-2xs transition-colors hover:bg-accent hover:text-primary disabled:opacity-35"
            >
              <Plus size={14} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

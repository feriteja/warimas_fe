"use client";

import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShoppingBag,
  Trash2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { MobileCheckout } from "./MobileCheckout";
import { CartListResponse } from "@/types/cart";
import {
  getCartList,
  updateCartList,
  deleteCartList,
} from "@/services/cart.service";
import { createCheckoutSession } from "@/services/order.service";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CartItem } from "./CartItem";
import { CartSummary } from "./CartSummary";
import { DeleteModal } from "./DeleteModal";

export default function CartPage() {
  const [cartData, setCartData] = useState<CartListResponse>();
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: "single" | "bulk";
    itemId?: string;
  }>({ isOpen: false, type: "single" });
  const router = useRouter();

  const cartDataRef = useRef<CartListResponse | undefined>(cartData);
  cartDataRef.current = cartData;

  const handleQuantityChange = useCallback(
    async (itemId: string, delta: number) => {
      const currentItem = cartDataRef.current?.items.find(
        (i) => i.id === itemId,
      );
      if (!currentItem || !currentItem.product) return;

      const newQty = currentItem.quantity + delta;
      if (newQty < 1 || newQty > currentItem.product.variant.stock) return;

      const variantId = currentItem.product.variant.id;

      setCartData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.id === itemId ? { ...i, quantity: newQty } : i,
          ),
        };
      });

      setSelectedItems((prev) => {
        if (prev.has(itemId)) return prev;
        const next = new Set(prev);
        next.add(itemId);
        return next;
      });

      try {
        await updateCartList({
          variantId,
          quantity: newQty,
        });
      } catch (error) {
        console.error("Failed to update quantity:", error);
        toast.error("Gagal memperbarui jumlah barang. Silakan coba lagi.");
        const res = await getCartList({ page: 1 });
        setCartData(res);
      }
    },
    [],
  );

  const performBulkDelete = async () => {
    if (!cartData?.items || cartData.items.length === 0) return;

    const variantIds = cartData.items
      .map((item) => item.product?.variant?.id)
      .filter((id): id is string => Boolean(id));

    if (variantIds.length === 0) return;

    const previousCartData = { ...cartData };
    const previousSelectedItems = new Set(selectedItems);
    setCartData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: [],
      };
    });
    setSelectedItems(new Set());

    try {
      await deleteCartList({ variantIds });
    } catch (error) {
      console.error("Failed to delete items:", error);
      toast.error("Gagal menghapus barang. Silakan coba lagi.");
      setCartData(previousCartData);
      setSelectedItems(previousSelectedItems);
    }
  };

  const performSingleDelete = async (itemId: string) => {
    const item = cartData?.items.find((i) => i.id === itemId);
    if (!item || !item.product) return;

    setCartData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.filter((i) => i.id !== itemId),
      };
    });
    setSelectedItems((prev) => {
      const newSelected = new Set(prev);
      newSelected.delete(itemId);
      return newSelected;
    });

    try {
      await deleteCartList({ variantIds: [item.product.variant.id] });
    } catch (error) {
      console.error("Failed to delete item:", error);
      toast.error("Gagal menghapus barang. Silakan coba lagi.");
      const res = await getCartList({ page: 1 });
      setCartData(res);
    }
  };

  const confirmDelete = () => {
    setDeleteModal((prev) => ({ ...prev, isOpen: false }));
    if (deleteModal.type === "single" && deleteModal.itemId) {
      performSingleDelete(deleteModal.itemId);
    } else if (deleteModal.type === "bulk") {
      performBulkDelete();
    }
  };

  const openDeleteModal = (itemId: string) => {
    setDeleteModal({ isOpen: true, type: "single", itemId });
  };

  const openBulkDeleteModal = () => {
    if (!cartData?.items || cartData.items.length === 0) return;
    setDeleteModal({ isOpen: true, type: "bulk" });
  };

  const toggleSelection = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  const selectableItemIds = useMemo(() => {
    if (!cartData) return [];
    return cartData.items
      .filter((item) => (item.product?.variant.stock ?? 0) > 0)
      .map((item) => item.id);
  }, [cartData]);

  const toggleSelectAll = () => {
    if (!cartData) return;
    if (
      selectableItemIds.length > 0 &&
      selectedItems.size === selectableItemIds.length
    ) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(selectableItemIds));
    }
  };

  const handleCheckout = async () => {
    try {
      if (!cartData || cartData.items.length === 0) return;
      setIsCheckoutLoading(true);

      const validItems = cartData.items.filter(
        (item) => item.product && selectedItems.has(item.id),
      );

      const checkOutIds = validItems.map((item) => ({
        variantId: item.product!.variant.id,
        quantity: item.quantity,
      }));

      if (checkOutIds.length === 0) {
        throw new Error("No valid products found in cart");
      }

      const res = await createCheckoutSession({ items: checkOutIds });
      router.push(`/checkout/${res.externalId}`);
    } catch (error) {
      console.error("Checkout failed:", error);
      toast.error("Gagal memproses checkout. Silakan coba lagi.");
      setIsCheckoutLoading(false);
    }
  };

  const summary = useMemo(() => {
    let totalPrice = 0;
    let totalItems = 0;

    cartData?.items.forEach((item) => {
      if (selectedItems.has(item.id) && item.product) {
        totalPrice += item.product.variant.price * item.quantity;
        totalItems += item.quantity;
      }
    });

    return { totalPrice, totalItems };
  }, [cartData, selectedItems]);

  const getCartData = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getCartList({ page: 1 });
      setCartData(res);
      const inStockIds = res.items
        .filter((item) => (item.product?.variant.stock ?? 0) > 0)
        .map((item) => item.id);
      setSelectedItems(new Set(inStockIds));
    } catch (error) {
      console.error("Failed to fetch cart data:", error);
      toast.error("Gagal memuat data keranjang.");
      setCartData(undefined);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getCartData();
  }, [getCartData]);

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">
            Memuat keranjang Anda...
          </p>
        </div>
      </div>
    );
  }

  if (!cartData) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-background p-4">
        <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-border/80 bg-card p-8 text-center shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
            <XCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Gagal Memuat Keranjang
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Terjadi masalah saat mengambil data keranjang Anda. Silakan coba
            muat ulang halaman.
          </p>
          <button
            type="button"
            onClick={getCartData}
            className="mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DeleteModal
        isOpen={deleteModal.isOpen}
        type={deleteModal.type}
        onClose={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDelete}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 pb-40 sm:px-6 md:py-8 lg:px-8 lg:pb-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-foreground">
            Keranjang Belanja
          </span>
        </nav>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Keranjang Belanja
              </h1>
              <p className="text-xs text-muted-foreground">
                Periksa kembali item pilihanmu sebelum checkout
              </p>
            </div>
          </div>

          {cartData.items.length > 0 && (
            <span className="rounded-full bg-accent px-3.5 py-1 text-xs font-bold text-accent-foreground tabular-nums">
              {cartData.items.length} item di keranjang
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            {cartData.items.length > 0 ? (
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-border/80 bg-card px-5 py-3.5 shadow-[0_1px_2px_rgba(20,33,26,0.03)]">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={
                      selectableItemIds.length > 0 &&
                      selectedItems.size === selectableItemIds.length
                    }
                    onChange={toggleSelectAll}
                    className="h-5 w-5 cursor-pointer rounded border-input accent-primary focus:ring-2 focus:ring-primary/30"
                    id="selectAll"
                  />
                  <label
                    htmlFor="selectAll"
                    className="cursor-pointer text-sm font-bold text-foreground"
                  >
                    Pilih Semua ({cartData.items.length})
                  </label>
                </div>
                <button
                  type="button"
                  onClick={openBulkDeleteModal}
                  disabled={selectedItems.size === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-coral transition-colors hover:bg-brand-coral-soft disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus Semua</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-card px-6 py-16 text-center shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-primary">
                  <ShoppingBag size={30} aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-foreground">
                  Keranjang belanja masih kosong
                </h2>
                <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
                  Yuk, isi keranjangmu dengan kebutuhan dapur segar dan sembako
                  pilihan hari ini!
                </p>
                <Link
                  href="/category"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  <span>Mulai Belanja</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}

            <div className="space-y-3.5">
              {cartData.items.length > 0 &&
                cartData.items.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    isSelected={selectedItems.has(item.id)}
                    onToggle={toggleSelection}
                    onQuantityChange={handleQuantityChange}
                    onDelete={openDeleteModal}
                  />
                ))}
            </div>

            {cartData.items.length > 0 &&
              (cartData.pageInfo.hasPreviousPage ||
                cartData.pageInfo.hasNextPage) && (
                <div className="mt-8 flex justify-center">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-border/80 bg-card p-1.5 shadow-xs">
                    <button
                      type="button"
                      aria-label="Halaman sebelumnya"
                      disabled={!cartData.pageInfo.hasPreviousPage}
                      className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary disabled:opacity-30"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span className="px-4 text-xs font-bold text-foreground tabular-nums">
                      Halaman {cartData.pageInfo.page}
                    </span>
                    <button
                      type="button"
                      aria-label="Halaman berikutnya"
                      disabled={!cartData.pageInfo.hasNextPage}
                      className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary disabled:opacity-30"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
          </div>

          <CartSummary
            totalPrice={summary.totalPrice}
            totalItems={summary.totalItems}
            selectedCount={selectedItems.size}
            isLoading={isCheckoutLoading}
            onCheckout={handleCheckout}
          />
        </div>
      </main>

      {cartData.items.length > 0 && (
        <MobileCheckout
          total={summary.totalPrice}
          onCheckout={handleCheckout}
          selectedItems={selectedItems.size}
        />
      )}
    </div>
  );
}

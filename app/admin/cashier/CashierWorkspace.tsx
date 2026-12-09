"use client";

import { SafeImage } from "@/components/SafeImage";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import { formatIDR } from "@/lib/utils";
import { createPosOrder } from "@/services/order.service";
import {
  getAdminProductList,
  updateProductVariants,
} from "@/services/product.service";
import {
  CategoryItem,
  Order,
  ProductSortField,
  ProductType,
  VariantType,
} from "@/types";
import {
  ArrowRight,
  Banknote,
  Calculator,
  Check,
  CreditCard,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Package,
  Pencil,
  Plus,
  QrCode,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import ReceiptModal from "./ReceiptModal";

interface PosCartItem {
  variantId: string;
  productId: string;
  productName: string;
  variantName: string;
  price: number;
  stock: number;
  quantity: number;
  imageUrl: string | null;
}

type PosPaymentMethod = "CASH" | "QRIS" | "TRANSFER";

const QUICK_CASH_AMOUNTS = [20000, 50000, 100000];

export default function CashierWorkspace({
  initialCategories,
}: {
  initialCategories: CategoryItem[];
}) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Catalog State
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("");
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Variant Picker, Quick Price Edit & Checkout Modals
  const [pickerProduct, setPickerProduct] = useState<ProductType | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [priceEditTarget, setPriceEditTarget] = useState<{
    productId: string;
    productName: string;
    focusVariantId?: string;
    variants: Array<{
      id: string;
      name: string;
      price: number;
      stock: number;
    }>;
  } | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [isSavingPrice, setIsSavingPrice] = useState(false);

  // POS Register State
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [discount, setDiscount] = useState<number>(0);
  const [applyTax, setApplyTax] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>("CASH");
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Receipt Modal State
  const [completedReceipt, setCompletedReceipt] = useState<{
    order: Order;
    paymentMethod: PosPaymentMethod;
    paidAmount: number;
    customerName: string;
  } | null>(null);

  // Fetch products
  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await getAdminProductList({
        filter: {
          search: debouncedSearch || undefined,
          categorySlug: selectedCategorySlug || undefined,
          status: "active",
          inStock: true,
        },
        sort: {
          field: ProductSortField.NAME,
          direction: "ASC",
        },
        page: 1,
        limit: 40,
      });
      setProducts(res.items ?? []);
    } catch (error) {
      console.error("POS product fetch error:", error);
      toast.error("Failed to load catalog products");
    } finally {
      setLoadingProducts(false);
    }
  }, [debouncedSearch, selectedCategorySlug]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // F2 keyboard shortcut to focus search / barcode input, Esc to close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2" && !isCheckoutOpen && !pickerProduct && !priceEditTarget) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === "Escape") {
        if (priceEditTarget && !isSavingPrice) {
          setPriceEditTarget(null);
        } else if (pickerProduct) {
          setPickerProduct(null);
        } else if (isCheckoutOpen && !isSubmitting) {
          setIsCheckoutOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerProduct, isCheckoutOpen, isSubmitting, priceEditTarget, isSavingPrice]);

  const cartQtyByVariant = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.variantId, item.quantity);
    }
    return map;
  }, [cart]);

  // Add variant to POS cart
  const addVariantToCart = useCallback(
    (product: ProductType, variant: VariantType) => {
      if (variant.stock <= 0) {
        toast.error("Out of stock");
        return;
      }

      setCart((prev) => {
        const existing = prev.find((i) => i.variantId === variant.id);
        if (existing) {
          if (existing.quantity >= variant.stock) {
            toast.warning(`Max stock reached (${variant.stock})`);
            return prev;
          }
          return prev.map((i) =>
            i.variantId === variant.id ? { ...i, quantity: i.quantity + 1 } : i,
          );
        }
        return [
          ...prev,
          {
            variantId: variant.id,
            productId: product.id,
            productName: product.name,
            variantName: variant.name,
            price: variant.price,
            stock: variant.stock,
            quantity: 1,
            imageUrl: variant.imageUrl || product.imageUrl,
          },
        ];
      });
    },
    [],
  );

  const handleProductClick = (product: ProductType) => {
    const inStockVariants = (product.variants ?? []).filter((v) => v.stock > 0);
    if (inStockVariants.length === 0) {
      toast.error("No variants in stock");
      return;
    }
    if (inStockVariants.length === 1) {
      addVariantToCart(product, inStockVariants[0]);
      return;
    }
    setPickerProduct(product);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.variantId !== variantId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty > item.stock) {
            toast.warning(`Max stock is ${item.stock}`);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const openQuickPriceEditForProduct = (product: ProductType) => {
    const variants = (product.variants ?? []).map((v) => ({
      id: v.id,
      name: v.name,
      price: v.price,
      stock: v.stock,
    }));
    if (variants.length === 0) {
      toast.error("This product has no variants to update");
      return;
    }
    const drafts: Record<string, string> = {};
    for (const v of variants) {
      drafts[v.id] = String(v.price);
    }
    setPriceDrafts(drafts);
    setPriceEditTarget({
      productId: product.id,
      productName: product.name,
      focusVariantId: variants[0].id,
      variants,
    });
  };

  const openQuickPriceEditForCartItem = (item: PosCartItem) => {
    const matchedProduct = products.find((p) => p.id === item.productId);
    const variants =
      matchedProduct && matchedProduct.variants.length > 0
        ? matchedProduct.variants.map((v) => ({
          id: v.id,
          name: v.name,
          price: v.price,
          stock: v.stock,
        }))
        : [
          {
            id: item.variantId,
            name: item.variantName,
            price: item.price,
            stock: item.stock,
          },
        ];

    const drafts: Record<string, string> = {};
    for (const v of variants) {
      drafts[v.id] = String(v.price);
    }
    setPriceDrafts(drafts);
    setPriceEditTarget({
      productId: item.productId,
      productName: item.productName,
      focusVariantId: item.variantId,
      variants,
    });
  };

  const handleSaveQuickPrices = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceEditTarget || isSavingPrice) return;

    const updates: Array<{ id: string; productId: string; price: number }> = [];
    for (const v of priceEditTarget.variants) {
      const parsed = Number(priceDrafts[v.id]);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        toast.error(`Price for "${v.name}" must be greater than 0`);
        return;
      }
      if (parsed !== v.price) {
        updates.push({
          id: v.id,
          productId: priceEditTarget.productId,
          price: parsed,
        });
      }
    }

    if (updates.length === 0) {
      setPriceEditTarget(null);
      return;
    }

    setIsSavingPrice(true);
    try {
      const updated = await updateProductVariants(updates);
      const priceMap = new Map<string, number>();
      for (const u of updated) {
        priceMap.set(u.id, u.price);
      }
      // Fallback to requested price if response omitted any field
      for (const u of updates) {
        if (!priceMap.has(u.id)) {
          priceMap.set(u.id, u.price);
        }
      }

      // Sync catalog state immediately
      setProducts((prev) =>
        prev.map((p) =>
          p.id !== priceEditTarget.productId
            ? p
            : {
              ...p,
              variants: (p.variants ?? []).map((v) =>
                priceMap.has(v.id) ? { ...v, price: priceMap.get(v.id)! } : v,
              ),
            },
        ),
      );

      // Sync active cart state immediately so totals recalculate live
      setCart((prev) =>
        prev.map((item) =>
          priceMap.has(item.variantId)
            ? { ...item, price: priceMap.get(item.variantId)! }
            : item,
        ),
      );

      // Sync variant picker modal if open
      setPickerProduct((prev) =>
        prev && prev.id === priceEditTarget.productId
          ? {
            ...prev,
            variants: (prev.variants ?? []).map((v) =>
              priceMap.has(v.id) ? { ...v, price: priceMap.get(v.id)! } : v,
            ),
          }
          : prev,
      );

      toast.success(
        updates.length === 1
          ? `Price updated to ${formatIDR(updates[0].price)}`
          : `Updated ${updates.length} variant prices`,
      );
      setPriceEditTarget(null);
    } catch (error: any) {
      console.error("Quick price update failed:", error);
      toast.error(error?.message || "Failed to update price");
    } finally {
      setIsSavingPrice(false);
    }
  };

  const resetRegister = () => {
    setCart([]);
    setCustomerName("");
    setDiscount(0);
    setPaidAmount(0);
    setPaymentMethod("CASH");
    setIsCheckoutOpen(false);
    setCompletedReceipt(null);
    searchInputRef.current?.focus();
  };

  // Auto-close checkout modal if cashier removes the last item while reviewing
  useEffect(() => {
    if (isCheckoutOpen && cart.length === 0) {
      setIsCheckoutOpen(false);
    }
  }, [isCheckoutOpen, cart.length]);

  // Calculations
  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );
  const clampedDiscount = Math.min(Math.max(0, discount || 0), subtotal);
  const tax = applyTax ? Math.round((subtotal - clampedDiscount) * 0.11) : 0;
  const total = Math.max(0, subtotal - clampedDiscount + tax);
  const totalUnits = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );
  const changeAmount =
    paymentMethod === "CASH" ? paidAmount - total : 0;

  const canCompleteSale =
    cart.length > 0 &&
    !isSubmitting &&
    (paymentMethod !== "CASH" || paidAmount >= total);

  const handleCompleteSale = async () => {
    if (!canCompleteSale) return;
    setIsSubmitting(true);

    try {
      const res = await createPosOrder({
        items: cart.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        paymentMethod,
        discount: clampedDiscount > 0 ? clampedDiscount : undefined,
        customerName: customerName.trim() || undefined,
        applyTax,
      });

      if (!res.success || !res.order) {
        toast.error(res.message || "Failed to complete sale");
        return;
      }

      toast.success("Sale completed!");
      setIsCheckoutOpen(false);
      setCompletedReceipt({
        order: res.order,
        paymentMethod,
        paidAmount: paymentMethod === "CASH" ? paidAmount : total,
        customerName: customerName.trim() || "Pelanggan Walk-in",
      });

      // Refresh product stock in catalog
      loadProducts();
    } catch (error: any) {
      console.error("POS checkout failed:", error);
      toast.error(error?.message || "Failed to process POS transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerClasses = isFullscreen
    ? "fixed inset-0 z-50 overflow-y-auto bg-background p-4 sm:p-6 print:static print:p-0"
    : "space-y-5 print:space-y-0";

  return (
    <div className={containerClasses}>
      {/* Top POS Header (Hidden in Print) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Cashier (POS)
            </h1>
            <p className="text-xs text-muted-foreground">
              Press{" "}
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-bold">
                F2
              </kbd>{" "}
              to search or scan items
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={resetRegister}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-brand-coral transition-colors hover:bg-brand-coral-soft"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Cart</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit Focus</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Focus Mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split Workspace (Hidden in Print when receipt modal is open) */}
      <div
        className={`grid grid-cols-1 gap-6 lg:grid-cols-12 ${completedReceipt ? "print:hidden" : ""
          }`}
      >
        {/* LEFT PANE: CATALOG (7 cols) */}
        <section
          aria-label="Product catalog"
          className="space-y-4 lg:col-span-7"
        >
          {/* Search & Category Pills */}
          <div className="space-y-3 rounded-3xl border border-border/80 bg-card p-4 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (products.length === 1) {
                  handleProductClick(products[0]);
                  setSearch("");
                }
              }}
              className="relative"
            >
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product name or scan barcode... (Enter to quick-add)"
                className="h-11 w-full rounded-2xl border border-input bg-surface-subtle pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-primary focus:bg-card focus:outline-none focus:ring-3 focus:ring-primary/15"
              />
            </form>

            {initialCategories.length > 0 && (
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  aria-pressed={selectedCategorySlug === ""}
                  onClick={() => setSelectedCategorySlug("")}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${selectedCategorySlug === ""
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface-subtle text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                >
                  All Items
                </button>
                {initialCategories.map((cat) => {
                  const active = selectedCategorySlug === cat.slug;
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      aria-pressed={active}
                      onClick={() => setSelectedCategorySlug(cat.slug)}
                      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface-subtle text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Grid */}
          {loadingProducts ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-2xl border border-border/70 bg-card p-3"
                >
                  <div className="aspect-[4/3] rounded-xl bg-surface-subtle" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-muted" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-16 text-center">
              <Package className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm font-bold text-foreground">
                No matching products
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try another search term or switch category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map((product) => {
                const variants = product.variants ?? [];
                const prices = variants.map((v) => v.price);
                const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
                const totalStock = variants.reduce((s, v) => s + v.stock, 0);
                const inCartCount = variants.reduce(
                  (s, v) => s + (cartQtyByVariant.get(v.id) ?? 0),
                  0,
                );

                return (
                  <div
                    key={product.id}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-all ${inCartCount > 0
                        ? "border-primary ring-2 ring-primary/15"
                        : "border-border/80 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                      } ${totalStock <= 0 ? "opacity-50" : ""}`}
                  >
                    <button
                      type="button"
                      disabled={totalStock <= 0}
                      onClick={() => handleProductClick(product)}
                      className="flex flex-1 flex-col text-left active:scale-[0.98] disabled:cursor-not-allowed"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
                        <SafeImage
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 50vw, 25vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {variants.length > 1 && (
                          <span className="absolute left-2 top-2 rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-bold text-foreground shadow-2xs backdrop-blur-xs">
                            {variants.length} variants
                          </span>
                        )}
                        {inCartCount > 0 && (
                          <span className="absolute right-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-extrabold text-primary-foreground shadow-sm tabular-nums">
                            {inCartCount}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-3">
                        <p className="line-clamp-2 min-h-[2.25rem] text-xs font-bold leading-snug text-foreground group-hover:text-primary sm:text-sm">
                          {product.name}
                        </p>
                        <div className="mt-auto flex items-end justify-between gap-1 pt-2.5">
                          <span className="text-sm font-extrabold text-primary tabular-nums">
                            {formatIDR(minPrice)}
                          </span>
                          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                            Stock {totalStock}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Quick Edit Price Button */}
                    <button
                      type="button"
                      title={`Quick edit price for ${product.name}`}
                      aria-label={`Quick edit price for ${product.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        openQuickPriceEditForProduct(product);
                      }}
                      className="absolute right-2 top-[calc(75%*0.5)] z-10 flex h-7 w-7 items-center justify-center rounded-full border border-border/80 bg-card/95 text-muted-foreground opacity-90 shadow-xs backdrop-blur-xs transition-all hover:border-primary hover:bg-accent hover:text-primary sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                      style={{ top: "0.5rem", left: variants.length > 1 ? "auto" : "0.5rem", right: variants.length > 1 ? (inCartCount > 0 ? "2.5rem" : "0.5rem") : "auto" }}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT PANE: POS REGISTER — DEDICATED ITEM LIST (5 cols) */}
        <aside className="lg:col-span-5">
          <div
            className={`flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_8px_30px_-14px_rgba(20,33,26,0.1)] lg:sticky ${isFullscreen
                ? "lg:top-4 lg:h-[calc(100dvh-6.5rem)]"
                : "lg:top-20 lg:h-[calc(100dvh-10.5rem)]"
              }`}
          >
            {/* Register Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-surface-subtle/70 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2 className="text-sm font-extrabold text-foreground">
                  Current Sale
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {cart.length > 0 && (
                  <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                    {cart.length} {cart.length === 1 ? "line" : "lines"}
                  </span>
                )}
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground tabular-nums">
                  {totalUnits} item{totalUnits === 1 ? "" : "s"}
                </span>
              </div>
            </div>

            {/* Full-Height Cart Items List (Maximizes visibility while scanning) */}
            <div className="market-scrollbar max-h-[380px] min-h-[220px] flex-1 divide-y divide-border/70 overflow-y-auto px-5 lg:max-h-none">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-14 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-muted-foreground/50">
                    <ShoppingCart className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-bold text-foreground">
                    Cart is empty
                  </p>
                  <p className="mt-1 max-w-[220px] text-xs text-muted-foreground">
                    Tap any product on the left or press{" "}
                    <kbd className="rounded border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px] font-bold">
                      F2
                    </kbd>{" "}
                    to start ringing up a sale.
                  </p>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div
                    key={item.variantId}
                    className="flex items-center gap-3 py-3"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-[11px] font-bold text-muted-foreground tabular-nums">
                      {idx + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                        {item.productName}
                      </p>
                      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <span className="truncate">{item.variantName}</span>
                        <span>•</span>
                        <button
                          type="button"
                          title="Quick update price"
                          aria-label={`Edit price for ${item.productName} ${item.variantName}`}
                          onClick={() => openQuickPriceEditForCartItem(item)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md px-1 py-0.5 font-semibold tabular-nums text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                        >
                          <span>{formatIDR(item.price)}</span>
                          <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      </p>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center rounded-xl border border-border bg-surface-subtle p-0.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.productName}`}
                        onClick={() => updateCartQty(item.variantId, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-card text-foreground hover:bg-accent hover:text-primary"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-7 text-center text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.productName}`}
                        onClick={() => updateCartQty(item.variantId, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-card text-foreground hover:bg-accent hover:text-primary"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="w-20 text-right text-xs font-extrabold text-foreground tabular-nums">
                      {formatIDR(item.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${item.productName}`}
                      onClick={() => removeFromCart(item.variantId)}
                      className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-brand-coral-soft hover:text-brand-coral"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Pinned Summary & Step 2 Trigger */}
            <div className="shrink-0 space-y-3 border-t border-border/70 bg-surface-subtle/50 px-5 py-4">
              <div className="flex items-baseline justify-between tabular-nums">
                <div>
                  <span className="text-sm font-extrabold text-foreground">
                    Total
                  </span>
                  {(clampedDiscount > 0 || applyTax) && (
                    <p className="text-[11px] text-muted-foreground">
                      {clampedDiscount > 0 && `Disc -${formatIDR(clampedDiscount)}`}
                      {clampedDiscount > 0 && applyTax && " • "}
                      {applyTax && "Incl. PPN 11%"}
                    </p>
                  )}
                </div>
                <span className="text-2xl font-extrabold tracking-tight text-primary">
                  {formatIDR(total)}
                </span>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setIsCheckoutOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-extrabold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Review &amp; Pay • {formatIDR(total)}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* STEP 2: PAYMENT & FINAL REVIEW MODAL */}
      {isCheckoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pos-checkout-title"
          onClick={() => {
            if (!isSubmitting) setIsCheckoutOpen(false);
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/50 p-3 backdrop-blur-xs sm:p-5 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
              <div>
                <h3
                  id="pos-checkout-title"
                  className="text-base font-extrabold text-foreground sm:text-lg"
                >
                  Review &amp; Complete Sale
                </h3>
                <p className="text-xs text-muted-foreground">
                  Verify all {cart.length}{" "}
                  {cart.length === 1 ? "product" : "products"} ({totalUnits}{" "}
                  {totalUnits === 1 ? "unit" : "units"}) before confirming payment
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsCheckoutOpen(false)}
                aria-label="Close payment review"
                className="rounded-xl p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Two-Column Body: Left = Full Item Review, Right = Payment Controls */}
            <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-border/70 overflow-y-auto md:grid-cols-12 md:divide-x md:divide-y-0 md:overflow-hidden">
              {/* LEFT: Final Itemized Verification */}
              <div className="flex flex-col md:col-span-6 md:min-h-0">
                <div className="flex shrink-0 items-center justify-between border-b border-border/60 bg-surface-subtle/30 px-6 py-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Order Items
                  </span>
                  <span className="text-xs font-bold text-foreground tabular-nums">
                    {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                  </span>
                </div>

                <div className="market-scrollbar flex-1 divide-y divide-border/60 overflow-y-auto px-6">
                  {cart.map((item, idx) => (
                    <div
                      key={item.variantId}
                      className="flex items-center gap-3 py-3"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-[11px] font-bold text-muted-foreground tabular-nums">
                        {idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                          {item.productName}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <span className="truncate">{item.variantName}</span>
                          <span>•</span>
                          <button
                            type="button"
                            title="Quick update price"
                            aria-label={`Edit price for ${item.productName} ${item.variantName}`}
                            onClick={() => openQuickPriceEditForCartItem(item)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1 py-0.5 font-semibold tabular-nums text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                          >
                            <span>{formatIDR(item.price)}</span>
                            <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                        </p>
                      </div>

                      <div className="flex items-center rounded-xl border border-border bg-surface-subtle p-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.productName}`}
                          onClick={() => updateCartQty(item.variantId, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-card text-foreground hover:bg-accent hover:text-primary"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.productName}`}
                          onClick={() => updateCartQty(item.variantId, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-card text-foreground hover:bg-accent hover:text-primary"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div className="w-20 text-right text-xs font-extrabold text-foreground tabular-nums">
                        {formatIDR(item.price * item.quantity)}
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.productName}`}
                        onClick={() => removeFromCart(item.variantId)}
                        className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-brand-coral-soft hover:text-brand-coral"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT: Customer, Adjustments, Payment & Complete Sale */}
              <div className="flex flex-col bg-surface-subtle/30 md:col-span-6 md:min-h-0">
                <div className="market-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {/* Walk-in Customer Input */}
                  <div>
                    <label
                      htmlFor="pos-customer-name"
                      className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      Customer Name (Optional)
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        id="pos-customer-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Default: Pelanggan Walk-in"
                        className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Discount & Tax Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="pos-discount"
                        className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                      >
                        Discount (Rp)
                      </label>
                      <input
                        id="pos-discount"
                        type="number"
                        min={0}
                        max={subtotal}
                        step={500}
                        value={discount || ""}
                        onChange={(e) =>
                          setDiscount(Math.max(0, Number(e.target.value) || 0))
                        }
                        placeholder="0"
                        className="h-10 w-full rounded-xl border border-input bg-card px-3 text-xs font-semibold tabular-nums focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col justify-end">
                      <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-input bg-card px-3 text-xs font-semibold text-foreground">
                        <span>PPN 11%</span>
                        <input
                          type="checkbox"
                          checked={applyTax}
                          onChange={(e) => setApplyTax(e.target.checked)}
                          className="h-4 w-4 accent-primary"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Payment Method
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "CASH", label: "Cash", icon: Banknote },
                          { id: "QRIS", label: "QRIS", icon: QrCode },
                          { id: "TRANSFER", label: "Transfer", icon: CreditCard },
                        ] as const
                      ).map((m) => {
                        const Icon = m.icon;
                        const active = paymentMethod === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setPaymentMethod(m.id);
                              if (
                                m.id === "CASH" &&
                                paidAmount === 0 &&
                                total > 0
                              ) {
                                setPaidAmount(total);
                              }
                            }}
                            className={`flex items-center justify-center gap-1.5 rounded-xl border-2 py-2.5 text-xs font-bold transition-all ${active
                                ? "border-primary bg-accent text-accent-foreground"
                                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                              }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cash Tendered & Change Calculator */}
                  {paymentMethod === "CASH" && (
                    <div className="space-y-2.5 rounded-2xl border border-border/80 bg-card p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="pos-cash-paid"
                          className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                        >
                          Cash Received
                        </label>
                        <input
                          id="pos-cash-paid"
                          type="number"
                          min={0}
                          step={1000}
                          value={paidAmount || ""}
                          onChange={(e) =>
                            setPaidAmount(
                              Math.max(0, Number(e.target.value) || 0),
                            )
                          }
                          placeholder="0"
                          className="h-9 w-36 rounded-lg border border-input bg-surface-subtle px-2.5 text-right text-sm font-extrabold text-foreground tabular-nums focus:border-primary focus:bg-card focus:outline-none"
                        />
                      </div>

                      {/* Quick Cash Denominations */}
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={total === 0}
                          onClick={() => setPaidAmount(total)}
                          className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
                        >
                          Exact
                        </button>
                        {QUICK_CASH_AMOUNTS.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setPaidAmount(amt)}
                            className="rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-accent tabular-nums"
                          >
                            {amt / 1000}k
                          </button>
                        ))}
                      </div>

                      {/* Change Indicator */}
                      {total > 0 && (
                        <div className="flex items-center justify-between border-t border-dashed border-border pt-2 text-xs">
                          <span className="font-semibold text-muted-foreground">
                            Change (Kembalian)
                          </span>
                          <span
                            className={`text-sm font-extrabold tabular-nums ${changeAmount >= 0
                                ? "text-primary"
                                : "text-brand-coral"
                              }`}
                          >
                            {changeAmount >= 0
                              ? formatIDR(changeAmount)
                              : `Short ${formatIDR(Math.abs(changeAmount))}`}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Totals Summary */}
                  <div className="space-y-1.5 rounded-2xl border border-border/70 bg-card p-3.5 text-xs tabular-nums">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="font-semibold text-foreground">
                        {formatIDR(subtotal)}
                      </span>
                    </div>
                    {clampedDiscount > 0 && (
                      <div className="flex justify-between text-primary">
                        <span>Discount</span>
                        <span className="font-semibold">
                          -{formatIDR(clampedDiscount)}
                        </span>
                      </div>
                    )}
                    {tax > 0 && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>PPN (11%)</span>
                        <span className="font-semibold text-foreground">
                          {formatIDR(tax)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between border-t border-border pt-2">
                      <span className="text-sm font-extrabold text-foreground">
                        Total Due
                      </span>
                      <span className="text-2xl font-extrabold tracking-tight text-primary">
                        {formatIDR(total)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Modal Action Footer */}
                <div className="flex shrink-0 items-center gap-2.5 border-t border-border/70 bg-card px-6 py-4">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setIsCheckoutOpen(false)}
                    className="rounded-2xl border border-border bg-surface-subtle px-4 py-3 text-xs font-bold text-foreground transition-colors hover:bg-accent disabled:opacity-40"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!canCompleteSale}
                    onClick={handleCompleteSale}
                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-extrabold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Processing Sale...</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Complete Sale • {formatIDR(total)}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Variant Picker Modal */}
      {pickerProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pos-variant-picker-title"
          onClick={() => setPickerProduct(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border/70 px-6 py-4">
              <div>
                <h3
                  id="pos-variant-picker-title"
                  className="text-base font-bold text-foreground"
                >
                  {pickerProduct.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Choose a variant to add to the register
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerProduct(null)}
                aria-label="Close variant picker"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-2 overflow-y-auto p-5">
              {pickerProduct.variants.map((v) => {
                const isOut = v.stock <= 0;
                const inCart = cartQtyByVariant.get(v.id) ?? 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={isOut}
                    onClick={() => {
                      addVariantToCart(pickerProduct, v);
                      setPickerProduct(null);
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-border/80 bg-surface-subtle/70 p-3.5 text-left transition-colors hover:border-primary hover:bg-accent/60 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {v.name}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {isOut ? "Out of stock" : `Stock: ${v.stock}`}
                        {inCart > 0 ? ` • ${inCart} in cart` : ""}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-primary tabular-nums">
                      {formatIDR(v.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Quick Price Update Modal (stacks cleanly above catalog and review modal) */}
      {priceEditTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pos-quick-price-title"
          onClick={() => {
            if (!isSavingPrice) setPriceEditTarget(null);
          }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-xs print:hidden"
        >
          <form
            onSubmit={handleSaveQuickPrices}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border/70 bg-surface-subtle/70 px-6 py-4">
              <div className="min-w-0 pr-3">
                <h3
                  id="pos-quick-price-title"
                  className="text-base font-extrabold text-foreground"
                >
                  Quick Price Update
                </h3>
                <p className="truncate text-xs text-muted-foreground">
                  {priceEditTarget.productName}
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingPrice}
                onClick={() => setPriceEditTarget(null)}
                aria-label="Close quick price update"
                className="rounded-xl p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="market-scrollbar max-h-[55dvh] space-y-3 overflow-y-auto p-5">
              {priceEditTarget.variants.map((v) => {
                const draftVal = priceDrafts[v.id] ?? String(v.price);
                const parsed = Number(draftVal);
                const isChanged = Number.isFinite(parsed) && parsed !== v.price;
                const isFocused = v.id === priceEditTarget.focusVariantId;

                return (
                  <div
                    key={v.id}
                    className={`rounded-2xl border p-3.5 transition-colors ${isFocused
                        ? "border-primary/50 bg-accent/30"
                        : "border-border bg-surface-subtle/50"
                      }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">
                        {v.name}
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        Current: {formatIDR(v.price)}
                      </span>
                    </div>

                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                        Rp
                      </span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        autoFocus={isFocused}
                        value={draftVal}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [v.id]: e.target.value,
                          }))
                        }
                        aria-label={`New price for ${v.name}`}
                        className="h-10 w-full rounded-xl border border-input bg-card pl-9 pr-3 text-sm font-extrabold text-foreground tabular-nums focus:border-primary focus:outline-none"
                      />
                    </div>
                    {isChanged && parsed > 0 && (
                      <p className="mt-1.5 text-[11px] font-semibold text-primary tabular-nums">
                        New price: {formatIDR(parsed)}
                      </p>
                    )}
                  </div>
                );
              })}

              <p className="text-[11px] text-muted-foreground">
                Saving updates the product price in the database and refreshes
                both the catalog and your current cart immediately.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border/70 bg-card px-6 py-4">
              <button
                type="button"
                disabled={isSavingPrice}
                onClick={() => setPriceEditTarget(null)}
                className="rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-accent disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingPrice}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-extrabold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:opacity-45"
              >
                {isSavingPrice ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Price</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {completedReceipt && (
        <ReceiptModal
          order={completedReceipt.order}
          paymentMethod={completedReceipt.paymentMethod}
          paidAmount={completedReceipt.paidAmount}
          customerName={completedReceipt.customerName}
          onClose={() => setCompletedReceipt(null)}
          onNewSale={resetRegister}
        />
      )}
    </div>
  );
}

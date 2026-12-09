import { SafeImage } from "@/components/SafeImage";
import { formatIDR } from "@/lib/utils";
import { getAddressList } from "@/services/address.service";
import { getSessionData } from "@/services/order.service";
import { Check, Lock, ShoppingBag } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddressCard from "./AddressCard";
import ConfirmButton from "./ConfirmButton";
import PaymentMethodCard from "./PaymentMethodCard";

interface Props {
  params: Promise<{ checkoutId: string }>;
}

export default async function CheckoutPage({ params }: Props) {
  const { checkoutId } = await params;
  const cookieStore = await cookies();

  const [sessionData, addressListRaw] = await Promise.all([
    getSessionData({
      externalId: checkoutId,
      cookieHeader: cookieStore.toString(),
    }),
    getAddressList({ cookieHeader: cookieStore.toString() }),
  ]).catch((error) => {
    console.error("Error fetching checkout data:", error);
    if (
      error instanceof Error &&
      error.message.includes("checkout session not found")
    ) {
      notFound();
    }
    throw error;
  });

  if (!sessionData) {
    notFound();
  }

  const addressList = addressListRaw || [];

  const subtotal = sessionData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = Math.round(subtotal * 0.11);
  const totalAmount = subtotal + tax + sessionData.shippingFee;

  const isConfirmDisabled =
    !sessionData.addressId || !sessionData.paymentMethod;

  return (
    <main className="min-h-screen bg-background pb-32 pt-6 sm:pt-8 lg:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Checkout Stepper */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/cart"
              className="text-xs font-semibold text-primary hover:underline"
            >
              ← Kembali ke Keranjang
            </Link>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Konfirmasi Pesanan
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Periksa alamat pengiriman, metode pembayaran, dan daftar belanja
              Anda.
            </p>
          </div>

          <ol
            aria-label="Langkah checkout"
            className="flex items-center gap-2 text-xs font-semibold"
          >
            <li className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-accent-foreground">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keranjang</span>
            </li>
            <span className="text-muted-foreground" aria-hidden="true">
              /
            </span>
            <li
              aria-current="step"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-primary-foreground"
            >
              <span>2. Konfirmasi</span>
            </li>
            <span className="text-muted-foreground" aria-hidden="true">
              /
            </span>
            <li className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-muted-foreground">
              <span>3. Bayar</span>
            </li>
          </ol>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Main Column */}
          <div className="space-y-5 lg:col-span-8">
            <AddressCard
              status={sessionData.status}
              addressList={addressList}
              selectedAddress={addressList.find(
                (a) => a.id === sessionData.addressId,
              )}
              totalAddress={addressList.length}
            />

            <PaymentMethodCard
              selectedMethod={sessionData.paymentMethod}
              externalId={checkoutId}
              status={sessionData.status}
            />

            <section className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                  <ShoppingBag size={18} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Daftar Belanja
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {sessionData.items.length} produk dalam pesanan ini
                  </p>
                </div>
              </div>

              <div className="divide-y divide-border/70">
                {sessionData.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border/70 bg-surface-subtle sm:h-18 sm:w-18">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.variantName}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-foreground sm:text-base">
                        {item.variantName}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                        {item.quantity} {item.quantityType} ×{" "}
                        {formatIDR(item.price)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-extrabold text-foreground tabular-nums sm:text-base">
                      {formatIDR(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_8px_30px_-14px_rgba(20,33,26,0.1)]">
                <div className="border-b border-border/70 px-6 py-4">
                  <h2 className="text-base font-bold text-foreground">
                    Ringkasan Pembayaran
                  </h2>
                </div>

                <div className="space-y-3.5 p-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatIDR(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">PPN (11%)</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatIDR(tax)}
                    </span>
                  </div>

                  <div className="flex justify-between pb-1 text-sm">
                    <span className="text-muted-foreground">Ongkos Kirim</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatIDR(sessionData.shippingFee)}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-border" />

                  <div className="flex items-baseline justify-between pt-1">
                    <div>
                      <span className="block text-sm font-bold text-foreground">
                        Total Tagihan
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Sudah termasuk PPN
                      </span>
                    </div>
                    <span className="text-xl font-extrabold tracking-tight text-primary tabular-nums">
                      {formatIDR(totalAmount)}
                    </span>
                  </div>

                  <div className="pt-2">
                    {sessionData.status !== "EXPIRED" ? (
                      <>
                        <ConfirmButton
                          externalId={checkoutId}
                          disabled={isConfirmDisabled}
                        />
                        {isConfirmDisabled && (
                          <p className="mt-3 rounded-xl bg-brand-coral-soft px-3 py-2 text-center text-xs font-semibold text-brand-coral">
                            Pilih alamat pengiriman dan metode pembayaran untuk
                            melanjutkan.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="w-full rounded-xl border border-brand-coral/25 bg-brand-coral-soft px-4 py-3 text-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-brand-coral">
                          Sesi Checkout Berakhir
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Lock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Pembayaran Aman & Terenkripsi</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

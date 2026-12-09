import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getPaymentOrderInfo } from "@/services/order.service";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PaymentDetails } from "./PaymentDetails";
import { PaymentInstructions } from "./PaymentInstructions";
import { OrderSummary } from "./OrderSummary";

export const metadata: Metadata = { title: "Pembayaran Aman | Warimas" };

export default async function CheckoutPaymentPage({
  params,
}: {
  params: Promise<{ payid: string }>;
}) {
  const { payid } = await params;
  if (!payid) redirect("/");

  const cookieStore = await cookies();
  const data = await getPaymentOrderInfo({
    externalId: payid,
    cookieHeader: cookieStore.toString(),
  }).catch((error) => {
    console.error("Error fetching payment info:", error);
    if (
      error instanceof Error &&
      (error.message.includes("element is null") ||
        error.message.includes("not found"))
    ) {
      notFound();
    }
    throw error;
  });

  return (
    <main className="min-h-screen bg-background pb-20 pt-6 sm:pt-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar / Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-primary">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/orders"
              className="transition-colors hover:text-primary"
            >
              Pesanan
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-foreground">Pembayaran</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-accent px-3 py-1 text-[11px] font-bold text-accent-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>PEMBAYARAN TERENKRIPSI</span>
          </div>
        </nav>

        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Selesaikan Pembayaran
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ikuti detail dan panduan di bawah sebelum batas waktu berakhir.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Main Content Area (Left) */}
          <div className="space-y-6 lg:col-span-7">
            <PaymentDetails
              payment={data.payment}
              status={data.status}
              payid={payid}
            />
            <PaymentInstructions instructions={data.payment?.instructions} />
          </div>

          {/* Sidebar Area (Right) */}
          <div className="space-y-6 lg:col-span-5">
            <OrderSummary data={data} />
          </div>
        </div>
      </div>
    </main>
  );
}

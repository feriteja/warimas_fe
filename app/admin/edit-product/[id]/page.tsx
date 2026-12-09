import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import EditProductForm from "./EditProductForm";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id: id },
    include: { variants: true },
  });

  if (!product) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-border/80 bg-card p-8 text-center shadow-xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-coral-soft text-brand-coral">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold text-foreground">Product Not Found</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The requested product could not be found in the catalog.
        </p>
        <Link
          href="/admin/products"
          className="mt-5 inline-flex rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return <EditProductForm product={product} />;
}

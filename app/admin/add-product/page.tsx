import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewProductForm } from "./NewProductForm";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Add New Product
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a new catalog product and configure its variants, pricing, and
          stock.
        </p>
      </div>

      <NewProductForm />
    </div>
  );
}

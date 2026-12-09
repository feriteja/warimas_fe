"use client";

import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

type VariantInputType = {
  id?: string;
  name: string;
  quantityType: string;
  price: number;
  stock: number;
};

type ProductType = {
  id: string;
  name: string;
  description: string | null;
  variants: VariantInputType[];
};

type ProductFormData = {
  productId: string;
  name: string;
  description: string | null;
  variants: Partial<VariantInputType>[];
};

export default function EditProductForm({ product }: { product: ProductType }) {
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const { register, control, handleSubmit } = useForm<ProductFormData>({
    defaultValues: {
      productId: product.id,
      name: product.name,
      description: product.description,
      variants: product.variants,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const onSubmit = () => {
    formRef.current?.requestSubmit();
    toast.success("Product changes saved");
    router.push("/admin/products");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Edit Product
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update product details, pricing, and variant inventory.
        </p>
      </div>

      <form
        ref={formRef}
        action={() => {}}
        className="space-y-6 rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-8"
      >
        <input type="hidden" {...register("productId")} />

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Product Name
          </label>
          <input {...register("name")} className="input" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Description
          </label>
          <textarea
            {...register("description")}
            rows={3}
            className="input resize-none"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <h2 className="text-base font-bold text-foreground">
              Product Variants
            </h2>
            <button
              type="button"
              onClick={() =>
                append({ name: "", quantityType: "unit", price: 0, stock: 0 })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Variant</span>
            </button>
          </div>

          {fields.map((field, index) => (
            <div
              key={field.id}
              className="space-y-4 rounded-2xl border border-border/80 bg-surface-subtle/70 p-4"
            >
              <input
                type="hidden"
                {...register(`variants.${index}.id` as const)}
              />

              <div className="flex items-center justify-between">
                <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-foreground shadow-2xs">
                  Variant #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-coral transition-colors hover:bg-brand-coral-soft"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Variant Name
                  </label>
                  <input
                    {...register(`variants.${index}.name` as const)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Quantity Type
                  </label>
                  <select
                    {...register(`variants.${index}.quantityType` as const)}
                    className="input"
                  >
                    <option value="unit">Unit</option>
                    <option value="kg">Kilogram</option>
                    <option value="liter">Liter</option>
                    <option value="sack">Sack</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register(`variants.${index}.price` as const)}
                    className="input tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Stock
                  </label>
                  <input
                    type="number"
                    {...register(`variants.${index}.stock` as const)}
                    className="input tabular-nums"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-border/70 pt-5">
          <button
            type="button"
            onClick={handleSubmit(onSubmit)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
}

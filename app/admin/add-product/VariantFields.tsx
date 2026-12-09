import { useEffect, useState } from "react";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { ProductForm, quantityTypes } from "./schema";
import { showErrorToast } from "@/lib/toast";

interface Props {
  fields: { id: string }[];
  register: UseFormRegister<ProductForm>;
  errors: FieldErrors<ProductForm>;
  remove: (index: number) => void;
}

export function VariantFields({ fields, register, errors, remove }: Props) {
  const [previews, setPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    return () => {
      Object.values(previews).forEach(URL.revokeObjectURL);
    };
  }, [previews]);

  const handleImageChange =
    (fieldId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        showErrorToast("Error", "Max image size is 5MB");
        return;
      }

      const objectUrl = URL.createObjectURL(file);

      setPreviews((prev) => {
        if (prev[fieldId]) URL.revokeObjectURL(prev[fieldId]);
        return { ...prev, [fieldId]: objectUrl };
      });
    };

  return (
    <div className="space-y-4">
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="space-y-4 rounded-2xl border border-border/80 bg-surface-subtle/70 p-5"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-foreground shadow-2xs">
              Variant #{index + 1}
            </span>
            <button
              type="button"
              onClick={() => remove(index)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-brand-coral transition-colors hover:bg-brand-coral-soft"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Variant Name
              </label>
              <input
                {...register(`variants.${index}.name`)}
                className="input"
                placeholder="e.g. 5kg Sack"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Price (IDR)
              </label>
              <input
                type="number"
                step="0.01"
                {...register(`variants.${index}.price`, {
                  valueAsNumber: true,
                })}
                className="input tabular-nums"
                placeholder="0"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Unit Type
              </label>
              <select
                {...register(`variants.${index}.quantityType`)}
                className="input"
              >
                {quantityTypes.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Stock
              </label>
              <input
                type="number"
                {...register(`variants.${index}.stock`, {
                  valueAsNumber: true,
                })}
                className="input tabular-nums"
                placeholder="Stock quantity"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Variant Image
              </label>
              <input
                type="file"
                accept="image/*"
                {...register(`variants.${index}.image`, {
                  onChange: handleImageChange(field.id),
                })}
                className="input file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-accent file:px-3.5 file:py-1 file:text-xs file:font-bold file:text-accent-foreground hover:file:bg-primary hover:file:text-primary-foreground"
              />

              {errors.variants?.[index]?.image && (
                <p className="mt-1 text-xs font-medium text-brand-coral">
                  {errors.variants[index]?.image?.message as string}
                </p>
              )}

              {previews[field.id] && (
                <img
                  src={previews[field.id]}
                  alt="Variant preview"
                  className="mt-3 h-32 w-32 rounded-2xl border border-border object-cover shadow-2xs"
                />
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

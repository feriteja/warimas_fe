"use client";

import { Combobox } from "@/components/Combobox";
import {
  showErrorToast,
  showLoadingToast,
  showSuccessToast,
} from "@/lib/toast";
import { capitalizeFirstLetter } from "@/lib/utils";
import {
  addCategory,
  addSubCategory,
  getCategory,
  getSubCategory,
} from "@/services/category.service";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useNewProductForm } from "./useNewProductForm";
import { VariantFields } from "./VariantFields";
import { CategoryItem, Subcategory } from "@/types";

export function NewProductForm() {
  const {
    form: {
      setValue,
      register,
      handleSubmit,
      formState: { errors },
    },
    variants,
    onSubmit,
  } = useNewProductForm();

  const [preview, setPreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(
    null,
  );
  const [subCategories, setSubCategories] = useState<Subcategory[]>([]);

  const fetchCategories = useCallback(async (name?: string) => {
    try {
      const res = await getCategory({ name });
      setCategories(res.items);
    } catch {
      showErrorToast("Failed", "Could not fetch categories");
    }
  }, []);

  const fetchSubCategories = useCallback(
    async (categoryId: string, search?: string) => {
      try {
        const res = await getSubCategory({
          categoryId,
          name: search || "",
          limit: 100,
          page: 1,
        });
        setSubCategories(res.items);
      } catch {
        showErrorToast("Failed", "Could not fetch subcategories");
      }
    },
    [],
  );

  const onAddCategory = useCallback(
    async (name: string) => {
      const toastLoading = showLoadingToast(
        `Category: ${capitalizeFirstLetter(name)}`,
        "Creating category...",
      );

      try {
        await addCategory(name);
        await fetchCategories();

        toast.dismiss(toastLoading);
        showSuccessToast("Success", "Category created");
      } catch {
        toast.dismiss(toastLoading);
        showErrorToast("Error", "Could not create category");
      }
    },
    [fetchCategories],
  );

  const onAddSubCategory = useCallback(
    async (categoryId: string, name: string) => {
      const toastLoading = showLoadingToast(
        `Subcategory: ${capitalizeFirstLetter(name)}`,
        "Creating subcategory...",
      );

      try {
        await addSubCategory(categoryId, name);
        await fetchSubCategories(categoryId);

        toast.dismiss(toastLoading);
        showSuccessToast("Success", "Subcategory created");
      } catch {
        toast.dismiss(toastLoading);
        showErrorToast("Error", "Could not create subcategory");
      }
    },
    [fetchSubCategories],
  );

  const handleCategoryChange = (val: CategoryItem | null) => {
    setSelectedCategory(val);
    setSubCategories([]);
    setValue("categoryId", val?.id ?? "");
    setValue("subCategory", "");

    if (val) {
      fetchSubCategories(val.id);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-8"
    >
      {/* Section 1: Basic Info */}
      <div className="space-y-5">
        <div className="border-b border-border/70 pb-3">
          <h2 className="text-base font-bold text-foreground">
            Product Information
          </h2>
          <p className="text-xs text-muted-foreground">
            Core details shown on the Warimas storefront
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Product Name
          </label>
          <input
            {...register("name")}
            className="input"
            placeholder="e.g. Beras Pandan Wangi, Minyak Goreng"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-brand-coral">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Product Image
          </label>
          <input
            type="file"
            accept="image/*"
            {...register("image", {
              onChange: (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                if (file.size > 5 * 1024 * 1024) {
                  showErrorToast("Error", "Max image size is 5MB");
                  return;
                }

                const objectUrl = URL.createObjectURL(file);
                setPreview((prev) => {
                  if (prev) URL.revokeObjectURL(prev);
                  return objectUrl;
                });
              },
            })}
            className="input file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-accent file:px-3.5 file:py-1 file:text-xs file:font-bold file:text-accent-foreground hover:file:bg-primary hover:file:text-primary-foreground"
          />
          {errors.image && (
            <p className="mt-1 text-xs font-medium text-brand-coral">
              {errors.image.message as string}
            </p>
          )}

          {preview && (
            <div className="mt-3">
              <img
                src={preview}
                alt="Product preview"
                className="h-36 w-36 rounded-2xl border border-border object-cover shadow-2xs"
              />
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Description
          </label>
          <textarea
            {...register("description")}
            className="input resize-none"
            placeholder="Describe product quality, weight, or origin..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Category
            </label>
            <Combobox<CategoryItem>
              options={categories}
              getLabel={(c) => c.name}
              getValue={(c) => c.id}
              label="Select Category"
              onActionEmpty={(val) => onAddCategory(val)}
              onChange={handleCategoryChange}
            />
            {errors.categoryId && (
              <p className="mt-1 text-xs font-medium text-brand-coral">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          {selectedCategory && (
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Subcategory
              </label>
              <Combobox<Subcategory>
                options={subCategories}
                getLabel={(c) => c.name}
                getValue={(c) => c.id}
                label="Select Subcategory"
                onActionEmpty={(val) =>
                  onAddSubCategory(selectedCategory?.id, val)
                }
                onChange={(val) => {
                  setValue("subCategory", val?.id || "");
                }}
              />
              {errors.subCategory && (
                <p className="mt-1 text-xs font-medium text-brand-coral">
                  {errors.subCategory.message}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Variants */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <h2 className="text-base font-bold text-foreground">Variants</h2>
            <p className="text-xs text-muted-foreground">
              Define sizes, packaging units, prices, and inventory
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              variants.append({
                name: "",
                price: 0,
                quantityType: "unit",
                stock: 0,
                image: null,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-accent px-3.5 py-2 text-xs font-bold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Variant</span>
          </button>
        </div>

        <VariantFields
          fields={variants.fields}
          register={register}
          remove={variants.remove}
          errors={errors}
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end border-t border-border/70 pt-6">
        <button
          type="submit"
          className="rounded-xl bg-primary px-7 py-3 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
        >
          Save Product
        </button>
      </div>
    </form>
  );
}

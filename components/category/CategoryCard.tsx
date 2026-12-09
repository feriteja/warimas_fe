import { CategoryItem } from "@/types";
import { ArrowRight, FolderKanban } from "lucide-react";
import Link from "next/link";

const CategoryCard = ({ item }: { item: CategoryItem }) => {
  return (
    <Link
      href={`/search?cs=${encodeURIComponent(item.slug)}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <article className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-[0_1px_2px_rgba(20,33,26,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_28px_-14px_rgba(21,122,75,0.22)]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </div>
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-accent group-hover:text-primary"
            >
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>

          <h2 className="mb-3 text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
            {item.name}
          </h2>

          {item.subcategories && item.subcategories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {item.subcategories.slice(0, 4).map((sub) => (
                <span
                  key={sub.id}
                  className="inline-flex items-center rounded-full border border-border/70 bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {sub.name}
                </span>
              ))}
              {item.subcategories.length > 4 && (
                <span className="inline-flex items-center rounded-full bg-brand-coral-soft px-2 py-0.5 text-xs font-semibold text-brand-coral">
                  +{item.subcategories.length - 4} lainnya
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Lihat semua produk di kategori ini
            </p>
          )}
        </div>
      </article>
    </Link>
  );
};

export default CategoryCard;

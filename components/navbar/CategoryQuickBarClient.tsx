"use client";

import { CategoryItem } from "@/types";
import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const HIDDEN_ROUTES = ["/admin", "/login", "/register", "/checkout", "/invoice"];

export default function CategoryQuickBarClient({
  categories,
}: {
  categories: CategoryItem[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeSlug = searchParams.get("cs");

  if (HIDDEN_ROUTES.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <div className="border-b border-border/80 bg-card/95 print:hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Kategori cepat"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-2"
        >
          <Link
            href="/category"
            aria-current={pathname === "/category" ? "page" : undefined}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-[current=page]:border-primary/25 aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Semua Kategori</span>
          </Link>

          <span
            className="mx-1 h-4 w-px shrink-0 bg-border"
            aria-hidden="true"
          />

          {categories.map((cat) => {
            const isActive =
              pathname.startsWith("/search") && activeSlug === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/search?cs=${encodeURIComponent(cat.slug)}`}
                aria-current={isActive ? "page" : undefined}
                className="inline-flex shrink-0 items-center rounded-full border border-transparent px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-[current=page]:border-primary/30 aria-[current=page]:bg-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary-foreground"
              >
                {cat.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

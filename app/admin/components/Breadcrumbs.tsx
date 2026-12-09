"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

export default function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center text-xs font-medium text-muted-foreground sm:text-sm"
    >
      {segments.map((segment, index) => {
        const href = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;
        const label = decodeURIComponent(segment)
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

        return (
          <div key={href} className="flex min-w-0 items-center">
            {index > 0 && (
              <ChevronRight
                className="mx-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              />
            )}
            {isLast ? (
              <span className="truncate font-bold text-foreground">
                {label}
              </span>
            ) : (
              <Link
                href={href}
                className="truncate transition-colors hover:text-primary"
              >
                {label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}

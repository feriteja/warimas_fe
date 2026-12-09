"use client";

import { useCart } from "@/lib/store/cart";
import { Home, LayoutGrid, Package, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN_BOTTOM_NAV_ROUTES = [
  "/admin",
  "/product",
  "/checkout",
  "/login",
  "/register",
  "/invoice",
];

export default function BottomNavbar() {
  const pathname = usePathname();
  const { items } = useCart();
  const cartCount = items.length;

  const shouldHide = HIDDEN_BOTTOM_NAV_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  if (shouldHide) return null;

  const tabs = [
    {
      label: "Beranda",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Kategori",
      href: "/category",
      icon: LayoutGrid,
      isActive:
        pathname.startsWith("/category") || pathname.startsWith("/search"),
    },
    {
      label: "Keranjang",
      href: "/cart",
      icon: ShoppingCart,
      isActive: pathname.startsWith("/cart"),
      badge: cartCount,
    },
    {
      label: "Pesanan",
      href: "/orders",
      icon: Package,
      isActive: pathname.startsWith("/orders"),
    },
    {
      label: "Akun",
      href: "/profile",
      icon: User,
      isActive:
        pathname.startsWith("/profile") || pathname.startsWith("/settings"),
    },
  ];

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md md:hidden print:hidden"
    >
      <ul className="grid h-16 grid-cols-5 items-stretch px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <li key={tab.href} className="flex">
              <Link
                href={tab.href}
                aria-current={tab.isActive ? "page" : undefined}
                className="relative flex flex-1 flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring aria-[current=page]:font-bold aria-[current=page]:text-primary"
              >
                {/* Non-color active pill indicator */}
                {tab.isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-8 rounded-b-full bg-primary"
                  />
                )}
                <span className="relative">
                  <Icon
                    size={20}
                    strokeWidth={tab.isActive ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                  {typeof tab.badge === "number" && tab.badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-coral px-1 text-[9px] font-bold leading-none text-brand-coral-foreground ring-2 ring-card tabular-nums">
                      {tab.badge > 99 ? "99+" : tab.badge}
                    </span>
                  )}
                </span>
                <span className="text-[10px] leading-none tracking-tight">
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

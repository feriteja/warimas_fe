"use client";

import { ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calculator,
  ExternalLink,
  LayoutDashboard,
  LucideIcon,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShoppingCart,
  Store,
  Users,
  X,
} from "lucide-react";
import Breadcrumbs from "./Breadcrumbs";
import AdminProfile from "./AdminProfile";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

const primaryNavItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Cashier (POS)", href: "/admin/cashier", icon: Calculator },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Add Product", href: "/admin/add-product", icon: PlusCircle },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
];

const upcomingNavItems: { label: string; icon: LucideIcon }[] = [
  { label: "Sellers", icon: Store },
  { label: "Users", icon: Users },
  { label: "Settings", icon: Settings },
];

export default function AdminNavbar({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:flex lg:flex-col print:hidden">
        <div className="sticky top-0 flex h-screen flex-col">
          <Sidebar pathname={pathname} />
        </div>
      </aside>

      {/* Mobile Sidebar + Backdrop */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-[2px] lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-68 border-r border-sidebar-border bg-sidebar shadow-2xl lg:hidden"
            >
              <Sidebar pathname={pathname} onClose={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/90 px-4 backdrop-blur-md lg:px-8 print:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground transition-colors hover:bg-accent hover:text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Breadcrumbs />
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/add-product"
              className="hidden items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:inline-flex"
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Product</span>
            </Link>
            <AdminProfile />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  pathname,
  onClose,
}: {
  pathname: string;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Link
          href="/admin"
          onClick={onClose}
          className="flex items-center gap-2.5"
        >
          <div className="relative h-8 w-8 shrink-0">
            <Image
              src="/logo/logonobgnoword.png"
              alt="Warimas"
              fill
              sizes="32px"
              className="object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-sidebar-foreground">
              wari<span className="text-primary">mas</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Admin Workspace
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <nav aria-label="Admin primary" className="space-y-1">
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Operations
          </p>
          {primaryNavItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Planned Modules (marked cleanly, no dead 404 links) */}
        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Coming Soon
          </p>
          {upcomingNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                aria-disabled="true"
                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground/55"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                  Soon
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Link back to Storefront */}
      <div className="border-t border-sidebar-border p-3">
        <Link
          href="/"
          onClick={onClose}
          className="flex items-center justify-between rounded-xl border border-border/80 bg-surface-subtle px-3.5 py-2.5 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

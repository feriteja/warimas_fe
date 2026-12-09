"use client";

import {
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  User,
  User as UserIcon,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import BottomNavbar from "./BottomNav";
import { getCartList } from "@/services/cart.service";
import { logout } from "@/services/auth.service";
import NavIcon from "./NavIcon";
import { useCart } from "@/lib/store/cart";
import { getProfile } from "@/services/user.service";
import { User as UserType } from "@/types";
import { SafeImage } from "../SafeImage";

const HIDDEN_NAVBAR_ROUTES = ["/admin"];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchProduct, setSearchProduct] = useState<string>("");
  const [user, setUser] = useState<UserType | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const { items, setItems } = useCart();
  const cartCount = items.length;

  const shouldHideNavbar = HIDDEN_NAVBAR_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // Sync search input with URL query param
  useEffect(() => {
    const q = searchParams.get("q");
    setSearchProduct(q ?? "");
  }, [searchParams]);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Subtle shadow when scrolled
  useEffect(() => {
    if (shouldHideNavbar) return;
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [shouldHideNavbar]);

  // Click outside + Escape to dismiss account dropdown
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [userMenuOpen]);

  // Auth Check
  useEffect(() => {
    if (shouldHideNavbar) return;
    let cancelled = false;
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!cancelled) setIsLoggedIn(res.ok);
      } catch {
        if (!cancelled) setIsLoggedIn(false);
      } finally {
        if (!cancelled) setAuthChecked(true);
      }
    }
    checkAuth();
    return () => {
      cancelled = true;
    };
  }, [pathname, shouldHideNavbar]);

  useEffect(() => {
    if (shouldHideNavbar || !isLoggedIn) return;
    router.refresh();
  }, [isLoggedIn, router, shouldHideNavbar]);

  useEffect(() => {
    if (shouldHideNavbar) return;
    if (isLoggedIn) {
      getProfile()
        .then((res) => setUser(res))
        .catch((err) => console.error(err));
      getCartList({ limit: 100 })
        .then((res) => {
          const mappedItems = res.items.map((item: any) => ({
            variantId: item.product.variant?.id || item.id,
            productId: item.product.id,
            productName: item.product.name,
            variantName: "",
            price: item.product.variant?.price || 0,
            quantity: item.quantity,
            quantityType: "",
          }));
          setItems(mappedItems);
        })
        .catch((err) => console.error(err));
    } else {
      setItems([]);
      setUser(null);
    }
  }, [isLoggedIn, pathname, setItems, shouldHideNavbar]);

  if (shouldHideNavbar) return null;

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchProduct.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsLoggedIn(false);
      setUser(null);
      setItems([]);
      setUserMenuOpen(false);
      setMobileMenuOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const firstName = user?.fullName?.split(" ")[0] ?? "Pembeli";

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full border-b bg-card/90 backdrop-blur-md transition-shadow duration-200 print:hidden ${
          scrolled
            ? "border-border shadow-[0_6px_24px_-12px_rgba(20,33,26,0.12)]"
            : "border-border/70"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3 md:gap-6">
            {/* 1. BRAND LOGO & PRIMARY NAV */}
            <div className="flex shrink-0 items-center gap-6">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <div className="relative h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <Image
                    src="/logo/logonobgnoword.png"
                    alt="Warimas"
                    fill
                    sizes="36px"
                    priority
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-xl font-extrabold tracking-tight text-foreground sm:text-[22px]">
                    wari<span className="text-primary">mas</span>
                  </span>
                  <span className="hidden text-[10px] font-medium tracking-wide text-muted-foreground sm:block">
                    Warungnya Orang Rumah
                  </span>
                </div>
              </Link>

              <nav
                aria-label="Navigasi utama"
                className="hidden items-center gap-1 lg:flex"
              >
                <Link
                  href="/category"
                  aria-current={
                    pathname.startsWith("/category") ? "page" : undefined
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  <span>Kategori</span>
                </Link>
              </nav>
            </div>

            {/* 2. SEARCH BAR (Desktop & Tablet) */}
            <div className="hidden max-w-xl flex-1 md:block">
              <form onSubmit={handleSearch} role="search" className="relative">
                <Search
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors"
                />
                <input
                  id="navbar-search-desktop"
                  name="q"
                  type="search"
                  placeholder="Cari beras, sayur segar, minyak, atau bumbu dapur..."
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  aria-label="Cari produk di Warimas"
                  className="h-10 w-full rounded-full border border-input bg-surface-subtle pl-10 pr-24 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-primary focus:bg-card focus:outline-none focus:ring-4 focus:ring-primary/10"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Cari
                </button>
              </form>
            </div>

            {/* 3. ACTIONS (Cart, Orders, Auth, Mobile Menu) */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {isLoggedIn && (
                <Link
                  href="/orders"
                  aria-current={
                    pathname.startsWith("/orders") ? "page" : undefined
                  }
                  className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground xl:inline-flex"
                >
                  <Package className="h-4 w-4" aria-hidden="true" />
                  <span>Pesanan</span>
                </Link>
              )}

              <Link
                href={isLoggedIn ? "/cart" : "/login"}
                aria-current={pathname === "/cart" ? "page" : undefined}
                className="rounded-xl aria-[current=page]:bg-accent"
              >
                <NavIcon
                  asDiv
                  icon={<ShoppingCart size={20} />}
                  count={cartCount}
                  label="Keranjang Belanja"
                />
              </Link>

              <span
                className="mx-1 hidden h-6 w-px bg-border md:block"
                aria-hidden="true"
              />

              {/* Desktop Auth Area */}
              <div className="hidden items-center md:flex">
                {!authChecked ? (
                  <div className="h-10 w-24 animate-pulse rounded-xl bg-muted" />
                ) : isLoggedIn ? (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      aria-expanded={userMenuOpen}
                      aria-controls="user-account-menu"
                      onClick={() => setUserMenuOpen((prev) => !prev)}
                      className={`flex items-center gap-2 rounded-full border p-1 pr-3 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        userMenuOpen
                          ? "border-primary bg-accent ring-4 ring-primary/10"
                          : "border-border bg-card hover:border-primary/40 hover:bg-surface-subtle"
                      }`}
                    >
                      <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground">
                        {user?.avatarUrl ? (
                          <SafeImage
                            src={user.avatarUrl}
                            alt={firstName}
                            fill
                            sizes="32px"
                            className="object-cover"
                          />
                        ) : (
                          <User size={16} aria-hidden="true" />
                        )}
                      </div>
                      <span className="hidden max-w-[96px] truncate text-sm font-semibold text-foreground lg:block">
                        {firstName}
                      </span>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={`text-muted-foreground transition-transform duration-200 ${
                          userMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {userMenuOpen && (
                      <div
                        id="user-account-menu"
                        className="absolute right-0 z-[60] mt-2 w-60 origin-top-right rounded-2xl border border-border bg-popover p-2 shadow-xl animate-in fade-in zoom-in-95 duration-150"
                      >
                        <div className="mb-1.5 rounded-xl bg-surface-subtle px-3 py-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Akun Terdaftar
                          </p>
                          <p className="mt-0.5 truncate text-sm font-bold text-foreground">
                            {user?.fullName || firstName}
                          </p>
                          {user?.phone && (
                            <p className="truncate font-mono text-xs text-muted-foreground">
                              {user.phone}
                            </p>
                          )}
                        </div>

                        <div className="space-y-0.5">
                          <DropdownItem
                            icon={<UserIcon size={16} />}
                            label="Profil Saya"
                            href="/profile"
                          />
                          <DropdownItem
                            icon={<Package size={16} />}
                            label="Pesanan Saya"
                            href="/orders"
                          />
                          <DropdownItem
                            icon={<Settings size={16} />}
                            label="Pengaturan"
                            href="/settings"
                          />
                        </div>

                        <div className="mt-1.5 border-t border-border pt-1.5">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
                          >
                            <LogOut size={16} aria-hidden="true" />
                            <span>Keluar</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      href="/register"
                      className="rounded-full px-4 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      Daftar
                    </Link>
                    <Link
                      href="/login"
                      className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
                    >
                      Masuk
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-foreground/80 transition-colors hover:bg-secondary md:hidden"
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Compact Mobile Search Bar */}
          <div className="pb-3 md:hidden">
            <form onSubmit={handleSearch} role="search" className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="navbar-search-mobile"
                name="q"
                type="search"
                placeholder="Cari kebutuhan dapur hari ini..."
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
                aria-label="Cari produk di Warimas"
                className="h-10 w-full rounded-full border border-input bg-surface-subtle pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-primary focus:bg-card focus:outline-none focus:ring-3 focus:ring-primary/10"
              />
            </form>
          </div>
        </div>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-border bg-card px-4 py-5 shadow-xl md:hidden animate-in fade-in slide-in-from-top-2 duration-150"
          >
            <div className="space-y-4">
              {isLoggedIn && (
                <Link
                  href="/profile"
                  className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-accent/60 p-3"
                >
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground">
                    {user?.avatarUrl ? (
                      <SafeImage
                        src={user.avatarUrl}
                        alt={firstName}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      Selamat Datang
                    </p>
                    <p className="truncate text-base font-bold text-foreground">
                      {user?.fullName || firstName}
                    </p>
                  </div>
                </Link>
              )}

              <nav aria-label="Menu seluler" className="space-y-1">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Menu Utama
                </p>
                <MobileLink
                  href="/category"
                  label="Semua Kategori"
                  icon={<LayoutGrid size={18} />}
                  active={pathname.startsWith("/category")}
                />
                {isLoggedIn && (
                  <>
                    <MobileLink
                      href="/orders"
                      label="Pesanan Saya"
                      icon={<Package size={18} />}
                      active={pathname.startsWith("/orders")}
                    />
                    <MobileLink
                      href="/settings"
                      label="Pengaturan Akun"
                      icon={<Settings size={18} />}
                      active={pathname.startsWith("/settings")}
                    />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
                    >
                      <LogOut size={18} aria-hidden="true" />
                      <span>Keluar</span>
                    </button>
                  </>
                )}
              </nav>

              {!isLoggedIn && (
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    href="/register"
                    className="rounded-xl border border-border bg-card py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                  >
                    Daftar
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-xl bg-primary py-2.5 text-center text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                  >
                    Masuk
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <BottomNavbar />
    </>
  );
}

function DropdownItem({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <span className="text-muted-foreground" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}

function MobileLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground/80 transition-colors hover:bg-secondary aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
    >
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}

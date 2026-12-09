"use client";

import { Bell, CreditCard, MapPin, Shield, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { name: "Bio", href: "/settings", icon: User },
  { name: "Alamat", href: "/settings/alamat", icon: MapPin },
  { name: "Pembayaran", href: "/settings/payment", icon: CreditCard },
  { name: "Notifikasi", href: "/settings/notif", icon: Bell },
  { name: "Keamanan", href: "/settings/keamanan", icon: Shield },
];

export default function SettingsTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Tab pengaturan"
      className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border/80 pb-3"
    >
      {tabs.map((t) => {
        const Icon = t.icon;
        const isActive = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={isActive ? "page" : undefined}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-transparent px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground aria-[current=page]:border-primary/25 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground sm:text-sm"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{t.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

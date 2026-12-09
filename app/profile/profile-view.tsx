"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Package,
  MapPin,
  Settings,
  LogOut,
  ChevronRight,
  Mail,
  Phone,
  Shield,
  Camera,
  Pencil,
  Heart,
} from "lucide-react";
import { logout } from "@/services/auth.service";
import { User as UserType } from "@/types";
import { SafeImage } from "@/components/SafeImage";

interface ProfileViewProps {
  user: UserType;
}

export default function ProfileView({ user }: ProfileViewProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Profile Banner Header */}
        <div className="mb-8 rounded-3xl border border-border/80 bg-gradient-to-br from-accent/70 via-card to-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-8">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
            <div className="relative">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-card bg-accent shadow-md sm:h-28 sm:w-28">
                {user.avatarUrl ? (
                  <SafeImage
                    src={user.avatarUrl}
                    alt={user.fullName || "Avatar"}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-primary">
                    <User size={42} aria-hidden="true" />
                  </div>
                )}
              </div>
              <Link
                href="/profile/edit"
                scroll={false}
                aria-label="Ubah foto profil"
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 hover:bg-primary/90"
              >
                <Camera size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <span className="inline-flex items-center rounded-full border border-primary/20 bg-card px-3 py-0.5 text-[11px] font-bold text-primary">
                Member Warimas
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {user?.fullName || "Pengguna Warimas"}
              </h1>
              {user?.phone && (
                <p className="mt-0.5 font-mono text-sm text-muted-foreground">
                  {user.phone}
                </p>
              )}
            </div>

            <Link
              href="/profile/edit"
              scroll={false}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:text-sm"
            >
              <Pencil size={15} aria-hidden="true" />
              <span>Ubah Profil</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-4 xl:col-span-3">
            <nav
              aria-label="Menu akun"
              className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_1px_3px_rgba(20,33,26,0.04)]"
            >
              <div className="space-y-1 p-2.5">
                <MenuItem
                  href="/profile"
                  icon={<User size={17} />}
                  label="Profil Saya"
                  active
                />
                <MenuItem
                  href="/orders"
                  icon={<Package size={17} />}
                  label="Pesanan Saya"
                />
                <MenuItem
                  href="/settings/alamat"
                  icon={<MapPin size={17} />}
                  label="Alamat Tersimpan"
                />
                <MenuItem
                  href="/wishlist"
                  icon={<Heart size={17} />}
                  label="Wishlist"
                />
                <MenuItem
                  href="/settings"
                  icon={<Settings size={17} />}
                  label="Pengaturan"
                />
              </div>

              <div className="border-t border-border/70 p-2.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut size={17} aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-8 xl:col-span-9">
            <section className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-border/70 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Informasi Pribadi
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Data akun yang digunakan untuk pengiriman dan faktur
                  </p>
                </div>
                <Link
                  href="/profile/edit"
                  scroll={false}
                  className="rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  Edit
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <InfoField
                  label="Nama Lengkap"
                  value={user?.fullName || "-"}
                  icon={<User size={15} />}
                />
                <InfoField
                  label="Nomor Telepon"
                  value={user?.phone || "-"}
                  icon={<Phone size={15} />}
                  mono
                />
                <InfoField
                  label="Email"
                  value={(user as any)?.email || "Belum diatur"}
                  icon={<Mail size={15} />}
                />
                <InfoField
                  label="Status Keanggotaan"
                  value="Aktif • Member Warimas"
                  icon={<Shield size={15} />}
                />
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function MenuItem({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={active ? "text-primary" : "text-muted-foreground"}
        >
          {icon}
        </span>
        <span>{label}</span>
      </div>
      <ChevronRight
        size={15}
        aria-hidden="true"
        className={`transition-opacity ${
          active
            ? "text-primary opacity-100"
            : "text-muted-foreground opacity-0 group-hover:opacity-100"
        }`}
      />
    </Link>
  );
}

function InfoField({
  label,
  value,
  icon,
  mono = false,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        <span className="text-primary" aria-hidden="true">
          {icon}
        </span>
        <span>{label}</span>
      </div>
      <div
        className={`rounded-2xl border border-border/70 bg-surface-subtle/70 px-4 py-3 text-sm font-semibold text-foreground ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

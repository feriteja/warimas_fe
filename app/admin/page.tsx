"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  PlusCircle,
  ShoppingCart,
  Store,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const dashboardData = {
  kpis: [
    {
      key: "revenue",
      label: "Total Revenue",
      value: 125_000_000,
      prefix: "Rp ",
      trend: "+14.2%",
      icon: DollarSign,
      accent: "bg-accent text-primary",
    },
    {
      key: "orders",
      label: "Total Orders",
      value: 1240,
      trend: "+8.6%",
      icon: ShoppingCart,
      accent: "bg-accent text-primary",
    },
    {
      key: "sellers",
      label: "Active Sellers",
      value: 87,
      trend: "+4.1%",
      icon: Store,
      accent: "bg-brand-coral-soft text-brand-coral",
    },
    {
      key: "products",
      label: "Catalog Products",
      value: 1560,
      trend: "+21 new",
      icon: Package,
      accent: "bg-accent text-primary",
    },
  ],
  orderStats: [
    {
      key: "pending",
      label: "Pending",
      value: 42,
      icon: Clock,
      badge: "bg-amber-50 text-amber-800 border-amber-200",
      bar: "bg-amber-500",
    },
    {
      key: "completed",
      label: "Completed",
      value: 1103,
      icon: CheckCircle2,
      badge: "bg-accent text-accent-foreground border-primary/20",
      bar: "bg-primary",
    },
    {
      key: "cancelled",
      label: "Cancelled",
      value: 95,
      icon: XCircle,
      badge: "bg-brand-coral-soft text-brand-coral border-brand-coral/25",
      bar: "bg-brand-coral",
    },
  ],
  revenueChart: [
    { month: "Jan", revenue: 12000000 },
    { month: "Feb", revenue: 15000000 },
    { month: "Mar", revenue: 18000000 },
    { month: "Apr", revenue: 22000000 },
    { month: "May", revenue: 25000000 },
  ],
};

export default function AdminPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Platform analytics, catalog activity, and order fulfillment overview
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
          >
            <span>Manage Orders</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/admin/add-product"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Product</span>
          </Link>
        </div>
      </header>

      {/* KPI Cards */}
      <Suspense fallback={<SkeletonGrid />}>
        <KpiGrid />
      </Suspense>

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense fallback={<SkeletonChart />}>
            <RevenueSection />
          </Suspense>
        </div>
        <div className="lg:col-span-4">
          <Suspense fallback={<SkeletonGrid />}>
            <OrderSection />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

function KpiGrid() {
  return (
    <section aria-label="Key metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dashboardData.kpis.map((item, i) => {
          const Icon = item.icon;
          return (
            <AnimatedCard key={item.key} delay={i * 0.04}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                {item.prefix}
                {item.value.toLocaleString("id-ID")}
              </p>
              <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.trend} vs last month</span>
              </div>
            </AnimatedCard>
          );
        })}
      </div>
    </section>
  );
}

function RevenueSection() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <AnimatedCard className="h-full">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-foreground">Revenue Trend</h2>
          <p className="text-xs text-muted-foreground">
            Monthly gross platform sales (IDR)
          </p>
        </div>
        <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-accent-foreground">
          Sample Overview
        </span>
      </div>

      <div className="h-[290px] w-full min-w-0">
        {mounted ? (
          <ResponsiveContainer width="100%" height={290} minWidth={0}>
            <AreaChart
              data={dashboardData.revenueChart}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="warimasRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--primary)"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--primary)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                tickFormatter={(val: number) => `${(val / 1_000_000).toFixed(0)}M`}
              />
              <Tooltip
                formatter={(value: any) => [
                  `Rp ${Number(value).toLocaleString("id-ID")}`,
                  "Revenue",
                ]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--primary)"
                strokeWidth={2.5}
                fill="url(#warimasRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full animate-pulse rounded-2xl bg-surface-subtle" />
        )}
      </div>
    </AnimatedCard>
  );
}

function OrderSection() {
  const total = dashboardData.orderStats.reduce((s, o) => s + o.value, 0);

  return (
    <AnimatedCard className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Order Breakdown
            </h2>
            <p className="text-xs text-muted-foreground">
              Fulfillment status distribution
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="space-y-4">
          {dashboardData.orderStats.map((item) => {
            const Icon = item.icon;
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <div
                key={item.key}
                className="rounded-2xl border border-border/70 bg-surface-subtle/70 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${item.badge}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.label}
                  </span>
                  <span className="text-sm font-extrabold text-foreground tabular-nums">
                    {item.value.toLocaleString("id-ID")}{" "}
                    <span className="text-xs font-medium text-muted-foreground">
                      ({pct}%)
                    </span>
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${item.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AnimatedCard>
  );
}

function AnimatedCard({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`rounded-3xl border border-border/80 bg-card p-5 shadow-[0_1px_3px_rgba(20,33,26,0.04)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-3xl bg-muted" />
      ))}
    </div>
  );
}

function SkeletonChart() {
  return <div className="h-80 animate-pulse rounded-3xl bg-muted" />;
}

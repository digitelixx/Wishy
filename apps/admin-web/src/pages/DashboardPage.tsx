import { useEffect, useState } from 'react';
import {
  CreditCard,
  DollarSign,
  Download,
  LayoutTemplate,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

interface DashboardSummary {
  stats: {
    totalCustomers: number;
    totalTemplates: number;
    freeTemplates: number;
    premiumTemplates: number;
    totalDownloads: number;
    successfulPayments: number;
    totalRevenueCents: number;
  };
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    amountCents: number;
    currency: string;
    status: string;
    createdAt: string;
    customerName: string;
    templateTitle: string;
  }>;
  popularTemplates: Array<{
    id: number;
    title: string;
    tier: string;
    priceCents: number;
    downloadsCount: number;
    viewsCount: number;
  }>;
  recentCustomers: Array<{
    id: number;
    name: string;
    email: string;
    status: string;
    createdAt: string;
  }>;
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<DashboardSummary>('/api/admin/dashboard/summary')
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load dashboard')
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
            </div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 rounded-xl border border-slate-200 bg-white" />
          <div className="h-64 rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error ?? 'Unable to load dashboard data.'}
      </div>
    );
  }

  const { stats } = data;
  const kpis = [
    {
      label: 'Total Customers',
      value: stats.totalCustomers.toLocaleString(),
      sub: 'Registered accounts',
      icon: Users,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Templates',
      value: stats.totalTemplates.toLocaleString(),
      sub: `${stats.freeTemplates} Free · ${stats.premiumTemplates} Premium`,
      icon: LayoutTemplate,
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Total Downloads',
      value: stats.totalDownloads.toLocaleString(),
      sub: 'Completed exports',
      icon: Download,
      iconBg: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Successful Payments',
      value: stats.successfulPayments.toLocaleString(),
      sub: 'Verified transactions',
      icon: CreditCard,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Revenue',
      value: `$${(stats.totalRevenueCents / 100).toFixed(2)}`,
      sub: 'Gross platform sales',
      icon: DollarSign,
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ];

  const maxDownloads = Math.max(
    1,
    ...data.popularTemplates.map((t) => t.downloadsCount)
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${kpi.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                {kpi.value}
              </div>
              <div className="mt-1 text-xs text-slate-500">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Orders
            </h2>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <div className="divide-y divide-slate-100">
            {data.recentOrders.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No orders yet.
              </div>
            ) : (
              data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between px-5 py-3.5 text-sm transition hover:bg-slate-50/70"
                >
                  <div className="min-w-0 pr-3">
                    <div className="truncate font-medium text-slate-900">
                      {order.orderNumber} — {order.templateTitle}
                    </div>
                    <div className="text-xs text-slate-500">
                      {order.customerName}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-semibold text-slate-900">
                      ${(order.amountCents / 100).toFixed(2)}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Popular Templates */}
        <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Popular Templates
            </h2>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div className="divide-y divide-slate-100">
            {data.popularTemplates.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No templates yet.
              </div>
            ) : (
              data.popularTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="px-5 py-3.5 text-sm transition hover:bg-slate-50/70"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900">
                        {tpl.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {tpl.viewsCount} views · {tpl.downloadsCount} downloads
                      </div>
                    </div>
                    <StatusBadge status={tpl.tier} />
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-1.5 rounded-full bg-indigo-500 transition-all"
                      style={{
                        width: `${(tpl.downloadsCount / maxDownloads) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Customers */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Customer Activity
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {data.recentCustomers.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No customers yet.
            </div>
          ) : (
            data.recentCustomers.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between px-5 py-3.5 text-sm transition hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                    {c.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.email}</div>
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

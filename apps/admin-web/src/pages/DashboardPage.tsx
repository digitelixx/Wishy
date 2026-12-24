import { useEffect, useState } from 'react';
import {
  CreditCard,
  DollarSign,
  Download,
  LayoutTemplate,
  Sparkles,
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
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-slate-500">Loading dashboard metrics...</div>;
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
      icon: Users,
    },
    {
      label: 'Total Templates',
      value: `${stats.totalTemplates} (${stats.freeTemplates} Free / ${stats.premiumTemplates} Premium)`,
      icon: LayoutTemplate,
    },
    {
      label: 'Total Downloads',
      value: stats.totalDownloads.toLocaleString(),
      icon: Download,
    },
    {
      label: 'Successful Payments',
      value: stats.successfulPayments.toLocaleString(),
      icon: CreditCard,
    },
    {
      label: 'Total Revenue',
      value: `$${(stats.totalRevenueCents / 100).toFixed(2)}`,
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="mt-2 text-lg font-bold text-slate-900">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Recent Orders</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {data.recentOrders.length === 0 ? (
              <div className="p-5 text-sm text-slate-500">No orders yet.</div>
            ) : (
              data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between px-5 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900">
                      {order.orderNumber} — {order.templateTitle}
                    </div>
                    <div className="text-xs text-slate-500">
                      {order.customerName}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-slate-900">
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
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Popular Templates
            </h2>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div className="divide-y divide-slate-100">
            {data.popularTemplates.length === 0 ? (
              <div className="p-5 text-sm text-slate-500">No templates yet.</div>
            ) : (
              data.popularTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex items-center justify-between px-5 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900">{tpl.title}</div>
                    <div className="text-xs text-slate-500">
                      {tpl.viewsCount} views · {tpl.downloadsCount} downloads
                    </div>
                  </div>
                  <StatusBadge status={tpl.tier} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Customers */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Customer Activity
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {data.recentCustomers.length === 0 ? (
            <div className="p-5 text-sm text-slate-500">No customers yet.</div>
          ) : (
            data.recentCustomers.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between px-5 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-500">{c.email}</div>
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

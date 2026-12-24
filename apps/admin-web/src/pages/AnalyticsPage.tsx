import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

interface AnalyticsData {
  totalCustomers: number;
  templateViews: number;
  templateCustomizations: number;
  downloads: {
    free: number;
    premium: number;
    total: number;
  };
  payments: {
    succeededCount: number;
    failedCount: number;
    totalRevenueCents: number;
  };
  popularTemplates: Array<{
    id: number;
    title: string;
    tier: string;
    viewsCount: number;
    customizationsCount: number;
    downloadsCount: number;
  }>;
  popularCategories: Array<{
    id: number;
    name: string;
    templateCount: number;
    totalDownloads: number;
  }>;
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AnalyticsData>('/api/admin/analytics/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="text-sm text-slate-500">Loading analytics...</div>;
  }

  const maxDownloads = Math.max(
    1,
    ...data.popularTemplates.map((t) => t.downloadsCount)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Total Customers</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {data.totalCustomers}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Template Views</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {data.templateViews.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Customizations</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {data.templateCustomizations.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">Total Revenue</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            ${(data.payments.totalRevenueCents / 100).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Free vs Premium Downloads
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Free Downloads</span>
                <span>{data.downloads.free}</span>
              </div>
              <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                <div
                  className="h-2.5 rounded-full bg-sky-500"
                  style={{
                    width: `${
                      data.downloads.total
                        ? (data.downloads.free / data.downloads.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Premium Downloads</span>
                <span>{data.downloads.premium}</span>
              </div>
              <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                <div
                  className="h-2.5 rounded-full bg-amber-500"
                  style={{
                    width: `${
                      data.downloads.total
                        ? (data.downloads.premium / data.downloads.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Popular Templates (Downloads)
          </h2>
          <div className="mt-4 space-y-3">
            {data.popularTemplates.map((t) => (
              <div key={t.id}>
                <div className="flex justify-between text-xs text-slate-700">
                  <span>{t.title}</span>
                  <span>{t.downloadsCount}</span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-indigo-600"
                    style={{
                      width: `${(t.downloadsCount / maxDownloads) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

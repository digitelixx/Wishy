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

interface AuditLogRow {
  id: number;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  createdAt: string;
  adminName: string | null;
}

export function AnalyticsPage() {
  const [tab, setTab] = useState<'overview' | 'audit'>('overview');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<AnalyticsData>('/api/admin/analytics/overview'),
      apiRequest<AuditLogRow[]>('/api/admin/audit-logs'),
    ])
      .then(([anRes, logRes]) => {
        setData(anRes.data);
        setLogs(logRes.data);
      })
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
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('overview')}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
            tab === 'overview'
              ? 'bg-indigo-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          Analytics Overview
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
            tab === 'audit'
              ? 'bg-indigo-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          Audit Logs ({logs.length})
        </button>
      </div>

      {tab === 'audit' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">IP</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-xs text-slate-800">
                    {l.action}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {l.entityType} {l.entityId ? `#${l.entityId}` : ''}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {l.adminName ?? 'System'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {l.ipAddress ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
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
                            ? (data.downloads.premium / data.downloads.total) *
                              100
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
        </>
      )}
    </div>
  );
}

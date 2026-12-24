import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

interface DownloadRow {
  id: number;
  status: string;
  downloadedAt: string;
  orderNumber: string;
  transactionId: string | null;
  customerName: string;
  templateTitle: string;
  templateTier: string;
}

export function DownloadsPage({ globalSearch }: { globalSearch: string }) {
  const [items, setItems] = useState<DownloadRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (globalSearch) params.set('search', globalSearch);
      const res = await apiRequest<DownloadRow[]>(`/api/admin/downloads?${params}`);
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }, [globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
          <tr>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Template</th>
            <th className="px-4 py-3">Order / Payment</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Downloaded At</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                Loading downloads...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                No downloads found.
              </td>
            </tr>
          ) : (
            items.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {d.customerName}
                </td>
                <td className="px-4 py-3">
                  <div className="text-slate-900">{d.templateTitle}</div>
                  <StatusBadge status={d.templateTier} />
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <div>{d.orderNumber}</div>
                  {d.transactionId && (
                    <div className="font-mono text-slate-400">{d.transactionId}</div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={d.status} />
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(d.downloadedAt).toLocaleString()}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

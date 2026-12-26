import { useCallback, useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { apiRequest } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

interface OrderRow {
  id: number;
  orderNumber: string;
  amountCents: number;
  priceSnapshotCents: number;
  currency: string;
  status: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  templateTitle: string;
  templateTier: string;
}

interface OrderDetail {
  order: {
    id: number;
    orderNumber: string;
    amountCents: number;
    priceSnapshotCents: number;
    currency: string;
    status: string;
    createdAt: string;
  };
  payments: Array<{
    id: number;
    transactionId: string;
    amountCents: number;
    method: string;
    status: string;
  }>;
  downloads: Array<{
    id: number;
    status: string;
    downloadedAt: string;
  }>;
}

export function OrdersPage({ globalSearch }: { globalSearch: string }) {
  const [items, setItems] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<OrderDetail | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (globalSearch) params.set('search', globalSearch);
      const res = await apiRequest<OrderRow[]>(`/api/admin/orders?${params}`);
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openDetail(id: number) {
    const res = await apiRequest<OrderDetail>(`/api/admin/orders/${id}`);
    setDetail(res.data);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['all', 'completed', 'pending', 'failed', 'cancelled'] as const).map(
          (s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                statusFilter === s
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {s}
            </button>
          )
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading orders...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No orders found.
                </td>
              </tr>
            ) : (
              items.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {o.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-slate-900">{o.customerName}</div>
                    <div className="text-xs text-slate-500">{o.customerEmail}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-slate-900">{o.templateTitle}</div>
                    <StatusBadge status={o.templateTier} />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    ${(o.amountCents / 100).toFixed(2)} {o.currency}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void openDetail(o.id)}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      title="View Order Details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Order {detail.order.orderNumber}
              </h2>
              <StatusBadge status={detail.order.status} />
            </div>
            <div className="text-xs text-slate-600">
              Price Snapshot: ${(detail.order.priceSnapshotCents / 100).toFixed(2)}{' '}
              {detail.order.currency}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700">Payments</h3>
              {detail.payments.length === 0 ? (
                <p className="mt-1 text-xs text-slate-400">No payments recorded.</p>
              ) : (
                <div className="mt-1 space-y-1.5">
                  {detail.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-mono">{p.transactionId}</span>
                      <StatusBadge status={p.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700">Downloads</h3>
              {detail.downloads.length === 0 ? (
                <p className="mt-1 text-xs text-slate-400">No downloads recorded.</p>
              ) : (
                <div className="mt-1 space-y-1.5">
                  {detail.downloads.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span>{new Date(d.downloadedAt).toLocaleString()}</span>
                      <StatusBadge status={d.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

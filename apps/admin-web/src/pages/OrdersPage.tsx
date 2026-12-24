import { useCallback, useEffect, useState } from 'react';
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

export function OrdersPage({ globalSearch }: { globalSearch: string }) {
  const [items, setItems] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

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
              <th className="px-4 py-3">Date</th>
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
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(o.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

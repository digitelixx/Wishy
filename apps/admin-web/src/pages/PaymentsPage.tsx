import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

interface PaymentRow {
  id: number;
  transactionId: string;
  amountCents: number;
  currency: string;
  method: string;
  status: string;
  failureReason: string | null;
  refundReason: string | null;
  paidAt: string | null;
  createdAt: string;
  orderNumber: string;
  customerName: string;
}

export function PaymentsPage({ globalSearch }: { globalSearch: string }) {
  const [items, setItems] = useState<PaymentRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (globalSearch) params.set('search', globalSearch);
      const res = await apiRequest<PaymentRow[]>(`/api/admin/payments?${params}`);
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
        {(['all', 'succeeded', 'failed', 'pending', 'refunded'] as const).map(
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
              <th className="px-4 py-3">Transaction ID</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading payments...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No payments found.
                </td>
              </tr>
            ) : (
              items.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-xs text-slate-800">
                    {p.transactionId}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.orderNumber}</td>
                  <td className="px-4 py-3 text-slate-700">{p.customerName}</td>
                  <td className="px-4 py-3 capitalize text-slate-600">{p.method}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    ${(p.amountCents / 100).toFixed(2)} {p.currency}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                    {p.failureReason && (
                      <div className="mt-1 text-xs text-red-600">
                        {p.failureReason}
                      </div>
                    )}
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

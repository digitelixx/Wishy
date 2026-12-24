import { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Eye } from 'lucide-react';
import { apiRequest } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

interface Customer {
  id: number;
  email: string;
  name: string;
  status: 'active' | 'blocked';
  createdAt: string;
}

interface CustomerProfile {
  customer: Customer;
  designs: Array<{ id: number; title: string; createdAt: string }>;
  orders: Array<{ id: number; orderNumber: string; amountCents: number; status: string }>;
  payments: Array<{ id: number; transactionId: string; amountCents: number; status: string }>;
  downloads: Array<{ id: number; status: string; downloadedAt: string }>;
}

export function CustomersPage({ globalSearch }: { globalSearch: string }) {
  const [items, setItems] = useState<Customer[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (globalSearch) params.set('search', globalSearch);
      const res = await apiRequest<Customer[]>(`/api/admin/customers?${params}`);
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleBlock(c: Customer) {
    const next = c.status === 'active' ? 'blocked' : 'active';
    await apiRequest(`/api/admin/customers/${c.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await load();
  }

  async function openProfile(id: number) {
    const res = await apiRequest<CustomerProfile>(`/api/admin/customers/${id}`);
    setProfile(res.data);
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['all', 'active', 'blocked'] as const).map((s) => (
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
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Loading customers...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500">{c.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => void openProfile(c.id)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                        title="View Profile"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleBlock(c)}
                        className={`rounded p-1.5 ${
                          c.status === 'active'
                            ? 'text-red-500 hover:bg-red-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={c.status === 'active' ? 'Block' : 'Unblock'}
                      >
                        {c.status === 'active' ? (
                          <Ban className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {profile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {profile.customer.name}
                </h2>
                <p className="text-xs text-slate-500">{profile.customer.email}</p>
              </div>
              <StatusBadge status={profile.customer.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Saved Designs</div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  {profile.designs.length}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Orders</div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  {profile.orders.length}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Payments</div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  {profile.payments.length}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Downloads</div>
                <div className="mt-1 text-base font-bold text-slate-900">
                  {profile.downloads.length}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setProfile(null)}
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

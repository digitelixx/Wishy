import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Archive, CheckCircle2, Edit2, Plus, Upload } from 'lucide-react';
import { apiRequest, uploadFile } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';

interface SuperCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  status: 'draft' | 'published' | 'archived';
}

interface Category {
  id: number;
  superCategoryId: number | null;
  superCategoryName: string | null;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  status: 'draft' | 'published' | 'archived';
  seoTitle: string | null;
  seoDescription: string | null;
}

export function CategoriesPage({ globalSearch }: { globalSearch: string }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'categories' | 'super'>('categories');
  const [superItems, setSuperItems] = useState<SuperCategory[]>([]);
  const [items, setItems] = useState<Category[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editingSuper, setEditingSuper] = useState<SuperCategory | null>(null);

  const [superCategoryId, setSuperCategoryId] = useState<string>('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (globalSearch) params.set('search', globalSearch);

      const [catRes, superRes] = await Promise.all([
        apiRequest<Category[]>(`/api/admin/categories?${params}`),
        apiRequest<SuperCategory[]>(`/api/admin/super-categories?${params}`),
      ]);
      setItems(catRes.data);
      setSuperItems(superRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditingCat(null);
    setEditingSuper(null);
    setSuperCategoryId(superItems[0]?.id ? String(superItems[0].id) : '');
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder(0);
    setStatus('draft');
    setSeoTitle('');
    setSeoDescription('');
    setModalOpen(true);
  }

  function openEditCategory(cat: Category) {
    setEditingCat(cat);
    setEditingSuper(null);
    setSuperCategoryId(cat.superCategoryId ? String(cat.superCategoryId) : '');
    setName(cat.name);
    setDescription(cat.description ?? '');
    setImageUrl(cat.imageUrl ?? '');
    setSortOrder(cat.sortOrder);
    setStatus(cat.status);
    setSeoTitle(cat.seoTitle ?? '');
    setSeoDescription(cat.seoDescription ?? '');
    setModalOpen(true);
  }

  function openEditSuper(sc: SuperCategory) {
    setEditingSuper(sc);
    setEditingCat(null);
    setName(sc.name);
    setDescription(sc.description ?? '');
    setImageUrl(sc.imageUrl ?? '');
    setSortOrder(sc.sortOrder);
    setStatus(sc.status);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (tab === 'super') {
        const payload = {
          name,
          description,
          imageUrl: imageUrl || null,
          sortOrder,
          status,
        };
        if (editingSuper) {
          await apiRequest(`/api/admin/super-categories/${editingSuper.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          });
        } else {
          await apiRequest('/api/admin/super-categories', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
        }
      } else {
        const payload = {
          superCategoryId: superCategoryId ? Number(superCategoryId) : null,
          name,
          description,
          imageUrl: imageUrl || null,
          sortOrder,
          status,
          seoTitle: seoTitle || null,
          seoDescription: seoDescription || null,
        };
        if (editingCat) {
          await apiRequest(`/api/admin/categories/${editingCat.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          });
        } else {
          await apiRequest('/api/admin/categories', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
        }
      }
      setModalOpen(false);
      showToast(
        tab === 'super'
          ? editingSuper
            ? 'Super category updated'
            : 'Super category created'
          : editingCat
            ? 'Category updated'
            : 'Category created'
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(
    kind: 'categories' | 'super-categories',
    id: number,
    nextStatus: 'published' | 'draft' | 'archived'
  ) {
    await apiRequest(`/api/admin/${kind}/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    showToast(`Status updated to ${nextStatus}`);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              tab === 'categories'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Categories ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('super')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              tab === 'super'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Super Categories ({superItems.length})
          </button>

          <span className="mx-1 h-4 w-px bg-slate-200" />

          {(['all', 'published', 'draft', 'archived'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                statusFilter === s
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New {tab === 'super' ? 'Super Category' : 'Category'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Name</th>
              {tab === 'categories' && (
                <th className="px-4 py-3">Super Category</th>
              )}
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : tab === 'super' ? (
              superItems.map((sc) => (
                <tr key={sc.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 text-slate-600">{sc.sortOrder}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {sc.imageUrl ? (
                        <img
                          src={sc.imageUrl}
                          alt={sc.name}
                          className="h-8 w-8 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-[10px] text-slate-400">
                          —
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-slate-900">{sc.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">
                          {sc.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{sc.slug}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sc.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditSuper(sc)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      {sc.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() =>
                            void updateStatus('super-categories', sc.id, 'published')
                          }
                          className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {sc.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() =>
                            void updateStatus('super-categories', sc.id, 'archived')
                          }
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              items.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 text-slate-600">{cat.sortOrder}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {cat.imageUrl ? (
                        <img
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="h-8 w-8 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-[10px] text-slate-400">
                          —
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-slate-900">{cat.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">
                          {cat.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {cat.superCategoryName ? (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                        {cat.superCategoryName}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{cat.slug}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={cat.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      {cat.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() =>
                            void updateStatus('categories', cat.id, 'published')
                          }
                          className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {cat.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() =>
                            void updateStatus('categories', cat.id, 'archived')
                          }
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">
              {tab === 'super'
                ? editingSuper
                  ? 'Edit Super Category'
                  : 'Create Super Category'
                : editingCat
                  ? 'Edit Category'
                  : 'Create Category'}
            </h2>

            {tab === 'categories' && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Super Category
                </label>
                <select
                  value={superCategoryId}
                  onChange={(e) => setSuperCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {superItems.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Sort Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Image
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/api/storage/public/..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const res = await uploadFile(f, 'categories');
                        setImageUrl(res.url);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {tab === 'categories' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    SEO Title
                  </label>
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as 'draft' | 'published' | 'archived')
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

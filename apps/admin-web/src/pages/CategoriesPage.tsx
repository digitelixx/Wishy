import {
  CATALOG_SECTIONS,
  type CatalogSectionId,
} from '@greeting-platform/shared';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  Eye,
  EyeOff,
  LayoutGrid,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { apiRequest, uploadFile } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';

interface SuperCategory {
  id: number;
  name: string;
  slug: string;
  section: CatalogSectionId;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  status: 'draft' | 'published' | 'archived';
}

interface Category {
  id: number;
  superCategoryId: number | null;
  superCategoryName: string | null;
  superCategorySlug?: string | null;
  section: CatalogSectionId | null;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isSolemn: boolean;
  status: 'draft' | 'published' | 'archived';
  seoTitle: string | null;
  seoDescription: string | null;
  templatesCount?: number;
}

interface TemplateLite {
  id: number;
  title: string;
  categoryId: number | null;
  previewUrl: string | null;
  status: string;
}

const SECTION_OPTIONS: Array<{ id: 'all' | CatalogSectionId; label: string }> = [
  { id: 'all', label: 'All Sections' },
  ...CATALOG_SECTIONS.map((s) => ({ id: s.id, label: s.label })),
];

const SECTION_LABELS: Record<string, string> = {
  invitations: 'Invitations',
  greetings: 'Greetings',
  wishes: 'Wishes',
  business: 'Business',
};

export function CategoriesPage({ globalSearch }: { globalSearch: string }) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'categories' | 'super'>('categories');
  const [sectionFilter, setSectionFilter] = useState<'all' | CatalogSectionId>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [localSearch, setLocalSearch] = useState('');

  const [superItems, setSuperItems] = useState<SuperCategory[]>([]);
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editingSuper, setEditingSuper] = useState<SuperCategory | null>(null);
  const [sectionField, setSectionField] = useState<CatalogSectionId>('invitations');
  const [superCategoryId, setSuperCategoryId] = useState<string>('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isSolemn, setIsSolemn] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [saving, setSaving] = useState(false);

  // Assign Templates Modal
  const [assignModalCat, setAssignModalCat] = useState<Category | null>(null);
  const [allTemplates, setAllTemplates] = useState<TemplateLite[]>([]);
  const [checkedTemplateIds, setCheckedTemplateIds] = useState<Set<number>>(new Set());
  const [assignSearch, setAssignSearch] = useState('');
  const [assignSaving, setAssignSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const effectiveSearch = (localSearch || globalSearch).trim();
      const params = new URLSearchParams({ limit: '500' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (sectionFilter !== 'all') params.set('section', sectionFilter);
      if (effectiveSearch) params.set('search', effectiveSearch);

      const catParams = new URLSearchParams(params);
      if (groupFilter !== 'all') catParams.set('superCategoryId', groupFilter);

      const [catRes, superRes] = await Promise.all([
        apiRequest<Category[]>(`/api/admin/categories?${catParams}`),
        apiRequest<SuperCategory[]>(`/api/admin/super-categories?${params}`),
      ]);
      setItems(catRes.data);
      setSuperItems(superRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sectionFilter, groupFilter, localSearch, globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  const groupsForDropdown = useMemo(() => {
    if (sectionFilter === 'all') return superItems;
    return superItems.filter((s) => s.section === sectionFilter);
  }, [superItems, sectionFilter]);

  function openCreate() {
    setEditingCat(null);
    setEditingSuper(null);
    const defaultSec: CatalogSectionId =
      sectionFilter === 'all' ? 'invitations' : sectionFilter;
    setSectionField(defaultSec);
    const firstGrp = superItems.find((s) => s.section === defaultSec) ?? superItems[0];
    setSuperCategoryId(firstGrp ? String(firstGrp.id) : '');
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder(0);
    setIsSolemn(false);
    setStatus('published');
    setSeoTitle('');
    setSeoDescription('');
    setModalOpen(true);
  }

  function openEditCategory(cat: Category) {
    setEditingCat(cat);
    setEditingSuper(null);
    setSectionField((cat.section ?? 'invitations') as CatalogSectionId);
    setSuperCategoryId(cat.superCategoryId ? String(cat.superCategoryId) : '');
    setName(cat.name);
    setDescription(cat.description ?? '');
    setImageUrl(cat.imageUrl ?? '');
    setSortOrder(cat.sortOrder);
    setIsSolemn(Boolean(cat.isSolemn));
    setStatus(cat.status);
    setSeoTitle(cat.seoTitle ?? '');
    setSeoDescription(cat.seoDescription ?? '');
    setModalOpen(true);
  }

  function openEditSuper(sc: SuperCategory) {
    setEditingSuper(sc);
    setEditingCat(null);
    setSectionField(sc.section ?? 'invitations');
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
          section: sectionField,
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
          isSolemn,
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
            ? 'Group updated'
            : 'Group created'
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

  async function toggleHide(
    kind: 'categories' | 'super-categories',
    id: number,
    currentStatus: string
  ) {
    const nextStatus = currentStatus === 'published' ? 'draft' : 'published';
    await apiRequest(`/api/admin/${kind}/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    showToast(nextStatus === 'published' ? 'Visible on storefront' : 'Hidden from storefront');
    await load();
  }

  async function moveRow(
    kind: 'categories' | 'super-categories',
    index: number,
    direction: -1 | 1
  ) {
    const list = kind === 'categories' ? [...items] : [...superItems];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const temp = list[index]!;
    list[index] = list[target]!;
    list[target] = temp;

    const payload = list.map((row, idx) => ({ id: row.id, sortOrder: idx + 1 }));
    await apiRequest(`/api/admin/${kind}/reorder`, {
      method: 'POST',
      body: JSON.stringify({ items: payload }),
    });
    showToast('Order updated');
    await load();
  }

  async function openAssignTemplates(cat: Category) {
    setAssignModalCat(cat);
    setAssignSearch('');
    try {
      const res = await apiRequest<TemplateLite[]>('/api/admin/templates?limit=200');
      setAllTemplates(res.data);
      setCheckedTemplateIds(
        new Set(res.data.filter((t) => t.categoryId === cat.id).map((t) => t.id))
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load templates', 'error');
    }
  }

  async function saveAssignedTemplates() {
    if (!assignModalCat) return;
    setAssignSaving(true);
    try {
      await apiRequest(`/api/admin/categories/${assignModalCat.id}/templates`, {
        method: 'PATCH',
        body: JSON.stringify({ templateIds: Array.from(checkedTemplateIds) }),
      });
      showToast(`Updated templates for "${assignModalCat.name}"`);
      setAssignModalCat(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to assign templates', 'error');
    } finally {
      setAssignSaving(false);
    }
  }

  const filteredAssignTemplates = useMemo(() => {
    const q = assignSearch.trim().toLowerCase();
    if (!q) return allTemplates;
    return allTemplates.filter((t) => t.title.toLowerCase().includes(q));
  }, [allTemplates, assignSearch]);

  return (
    <div className="space-y-4">
      {/* Top Section Tabs + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {SECTION_OPTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setSectionFilter(sec.id);
                setGroupFilter('all');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                sectionFilter === sec.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New {tab === 'super' ? 'Group' : 'Category'}
        </button>
      </div>

      {/* View Switcher + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              tab === 'categories'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Categories ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('super')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              tab === 'super'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Groups ({superItems.length})
          </button>

          {tab === 'categories' && (
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="all">All Groups</option>
              {groupsForDropdown.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {SECTION_LABELS[g.section] ?? g.section} › {g.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="all">All Status</option>
            <option value="published">Visible (Published)</option>
            <option value="draft">Hidden (Draft)</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter categories..."
            className="w-52 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="w-24 px-4 py-3">Order</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Section</th>
              {tab === 'categories' && <th className="px-4 py-3">Group</th>}
              {tab === 'categories' && <th className="px-4 py-3">Templates</th>}
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : tab === 'super' ? (
              superItems.map((sc, idx) => (
                <tr key={sc.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5">
                    <div className="inline-flex items-center gap-1">
                      <span className="w-5 text-xs font-medium text-slate-500">
                        {sc.sortOrder}
                      </span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void moveRow('super-categories', idx, -1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === superItems.length - 1}
                        onClick={() => void moveRow('super-categories', idx, 1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-900">{sc.name}</div>
                    <div className="text-[11px] text-slate-400">{sc.slug}</div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {SECTION_LABELS[sc.section] ?? sc.section}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={sc.status} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditSuper(sc)}
                        title="Edit group"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleHide('super-categories', sc.id, sc.status)}
                        title={sc.status === 'published' ? 'Hide group' : 'Show group'}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        {sc.status === 'published' ? (
                          <EyeOff className="h-4 w-4 text-amber-600" />
                        ) : (
                          <Eye className="h-4 w-4 text-emerald-600" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-400">
                  No categories match your filters.
                </td>
              </tr>
            ) : (
              items.map((cat, idx) => (
                <tr key={cat.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5">
                    <div className="inline-flex items-center gap-1">
                      <span className="w-5 text-xs font-medium text-slate-500">
                        {cat.sortOrder}
                      </span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void moveRow('categories', idx, -1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => void moveRow('categories', idx, 1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{cat.name}</span>
                      {cat.isSolemn && (
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                          Solemn
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">{cat.slug}</div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {cat.section ? SECTION_LABELS[cat.section] ?? cat.section : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    {cat.superCategoryName ?? '—'}
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => void openAssignTemplates(cat)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <LayoutGrid className="h-3 w-3" />
                      {cat.templatesCount ?? 0} assigned
                    </button>
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={cat.status} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        title="Edit category"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleHide('categories', cat.id, cat.status)}
                        title={cat.status === 'published' ? 'Hide category' : 'Show category'}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        {cat.status === 'published' ? (
                          <EyeOff className="h-4 w-4 text-amber-600" />
                        ) : (
                          <Eye className="h-4 w-4 text-emerald-600" />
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

      {/* Add/Edit Group or Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                {tab === 'super'
                  ? editingSuper
                    ? 'Edit Group'
                    : 'Create Group'
                  : editingCat
                    ? 'Edit Category'
                    : 'Create Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {tab === 'super' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700">Section</label>
                <select
                  value={sectionField}
                  onChange={(e) => setSectionField(e.target.value as CatalogSectionId)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {CATALOG_SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-700">Parent Group</label>
                <select
                  value={superCategoryId}
                  onChange={(e) => setSuperCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {superItems.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {SECTION_LABELS[sc.section] ?? sc.section} › {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Sort Order</label>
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
              <label className="block text-xs font-medium text-slate-700">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {tab === 'categories' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">SEO Title</label>
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    SEO Meta Description
                  </label>
                  <input
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700">Image (optional)</label>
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

            <div className="flex flex-wrap items-center justify-between gap-3">
              {tab === 'categories' ? (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={isSolemn}
                    onChange={(e) => setIsSolemn(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-700"
                  />
                  Solemn category (calm design, no &ldquo;Happy&rdquo; wording)
                </label>
              ) : (
                <span />
              )}

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'archived')}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium"
              >
                <option value="published">Visible (Published)</option>
                <option value="draft">Hidden (Draft)</option>
                <option value="archived">Archived</option>
              </select>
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
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign Templates Modal */}
      {assignModalCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Assign Templates — {assignModalCat.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Check templates that should appear under this category.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalCat(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-100 px-5 py-3">
              <input
                value={assignSearch}
                onChange={(e) => setAssignSearch(e.target.value)}
                placeholder="Search templates..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-3 space-y-1.5">
              {filteredAssignTemplates.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  No templates found.
                </p>
              ) : (
                filteredAssignTemplates.map((tpl) => {
                  const checked = checkedTemplateIds.has(tpl.id);
                  return (
                    <label
                      key={tpl.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs transition ${
                        checked
                          ? 'border-indigo-300 bg-indigo-50/70'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setCheckedTemplateIds((prev) => {
                              const next = new Set(prev);
                              if (e.target.checked) next.add(tpl.id);
                              else next.delete(tpl.id);
                              return next;
                            });
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                        />
                        <span className="truncate font-medium text-slate-900">
                          {tpl.title}
                        </span>
                      </div>
                      <StatusBadge status={tpl.status} />
                    </label>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
              <span className="text-xs text-slate-500">
                {checkedTemplateIds.size} selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAssignModalCat(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={assignSaving}
                  onClick={() => void saveAssignedTemplates()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {assignSaving ? 'Saving...' : 'Save Assignments'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

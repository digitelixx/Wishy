import {
  CATALOG_SECTIONS,
  type CatalogSectionId,
} from '@greeting-platform/shared';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { apiRequest, uploadFile } from '../services/api';
import { setWizardOpenFlag } from '../utils/wizardDraftStore';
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
  tier?: 'free' | 'premium';
  priceCents?: number;
}

const SECTION_OPTIONS: Array<{ id: 'all' | CatalogSectionId; label: string }> = [
  { id: 'all', label: 'All Super Categories' },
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
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');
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
  const [assignTierFilter, setAssignTierFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignVisibleCount, setAssignVisibleCount] = useState(60);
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

      const [catRes, superRes, tplRes] = await Promise.all([
        apiRequest<Category[]>(`/api/admin/categories?${catParams}`),
        apiRequest<SuperCategory[]>(`/api/admin/super-categories?${params}`),
        apiRequest<TemplateLite[]>('/api/admin/templates?limit=500').catch(() => ({
          data: [] as TemplateLite[],
        })),
      ]);
      setItems(catRes.data);
      setSuperItems(superRes.data);
      setAllTemplates(tplRes.data);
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

  const subCategoriesForDropdown = useMemo(() => {
    return items.filter((c) => {
      if (groupFilter !== 'all' && String(c.superCategoryId ?? '') !== groupFilter) {
        return false;
      }
      if (sectionFilter !== 'all' && c.section !== sectionFilter) {
        return false;
      }
      return true;
    });
  }, [items, groupFilter, sectionFilter]);

  const visibleItems = useMemo(() => {
    if (subCategoryFilter === 'all') return items;
    return items.filter((c) => String(c.id) === subCategoryFilter);
  }, [items, subCategoryFilter]);

  const templateTitlesByCatId = useMemo(() => {
    const map = new Map<number, string[]>();
    for (const tpl of allTemplates) {
      if (!tpl.categoryId) continue;
      const list = map.get(tpl.categoryId) ?? [];
      list.push(tpl.title);
      map.set(tpl.categoryId, list);
    }
    return map;
  }, [allTemplates]);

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
    setAssignTierFilter('all');
    setAssignVisibleCount(60);
    setAssignLoading(true);
    try {
      const res = await apiRequest<TemplateLite[]>(
        `/api/admin/templates?categoryId=${cat.id}&limit=200`
      );
      setAllTemplates(res.data);
      setCheckedTemplateIds(new Set(res.data.map((t) => t.id)));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load templates', 'error');
    } finally {
      setAssignLoading(false);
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

  const activeFilterCount =
    (sectionFilter !== 'all' ? 1 : 0) +
    (groupFilter !== 'all' ? 1 : 0) +
    (subCategoryFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (localSearch.trim() ? 1 : 0);

  const filterSelectCls = (active: boolean) =>
    active
      ? 'border-indigo-500 bg-indigo-50 text-indigo-800 font-semibold ring-1 ring-indigo-200 hover:border-indigo-600'
      : 'border-slate-200 bg-white text-slate-800 font-medium hover:border-slate-300';

  const clearAllFilters = () => {
    setSectionFilter('all');
    setGroupFilter('all');
    setSubCategoryFilter('all');
    setStatusFilter('all');
    setLocalSearch('');
  };

  return (
    <div className="space-y-4">
      {/* Unified Filter Bar (matching 3-level hierarchy dropdown layout) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative shrink-0">
            <select
              value={sectionFilter}
              onChange={(e) => {
                setSectionFilter(e.target.value as 'all' | CatalogSectionId);
                setGroupFilter('all');
                setSubCategoryFilter('all');
              }}
              aria-label="Filter by Super Category"
              className={`w-[175px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                sectionFilter !== 'all'
              )}`}
            >
              {SECTION_OPTIONS.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.label}
                </option>
              ))}
            </select>
            {sectionFilter !== 'all' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600"
              />
            )}
          </div>

          <div className="relative shrink-0">
            <select
              value={groupFilter}
              onChange={(e) => {
                const nextGroup = e.target.value;
                setGroupFilter(nextGroup);
                setSubCategoryFilter('all');
                if (nextGroup !== 'all') {
                  const matched = superItems.find((s) => String(s.id) === nextGroup);
                  if (matched && sectionFilter !== 'all' && matched.section !== sectionFilter) {
                    setSectionFilter(matched.section);
                  }
                }
              }}
              aria-label="Filter by Category"
              className={`w-[175px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                groupFilter !== 'all'
              )}`}
            >
              <option value="all">All Categories</option>
              {groupsForDropdown.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {g.name}
                </option>
              ))}
            </select>
            {groupFilter !== 'all' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600"
              />
            )}
          </div>

          <div className="relative shrink-0">
            <select
              value={subCategoryFilter}
              onChange={(e) => {
                const nextSub = e.target.value;
                setSubCategoryFilter(nextSub);
                if (nextSub !== 'all' && tab !== 'categories') {
                  setTab('categories');
                }
              }}
              aria-label="Filter by Sub-Category"
              className={`w-[185px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                subCategoryFilter !== 'all'
              )}`}
            >
              <option value="all">All Sub-Categories</option>
              {subCategoriesForDropdown.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
            {subCategoryFilter !== 'all' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600"
              />
            )}
          </div>

          <div className="relative shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by Status"
              className={`w-[140px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                statusFilter !== 'all'
              )}`}
            >
              <option value="all">All Status</option>
              <option value="published">Visible (Published)</option>
              <option value="draft">Hidden (Draft)</option>
              <option value="archived">Archived</option>
            </select>
            {statusFilter !== 'all' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600"
              />
            )}
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-xs font-semibold text-indigo-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              title="Clear all active filters"
            >
              <X className="h-3.5 w-3.5" />
              Clear ({activeFilterCount})
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className={`pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                localSearch.trim() ? 'text-indigo-600' : 'text-slate-400'
              }`}
            />
            <input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter categories..."
              className={`w-44 rounded-lg border py-1.5 pl-8 pr-7 text-xs transition focus:border-indigo-500 focus:outline-none ${
                localSearch.trim()
                  ? 'border-indigo-500 bg-indigo-50 font-medium text-indigo-900 ring-1 ring-indigo-200'
                  : 'border-slate-200 bg-white'
              }`}
            />
            {localSearch.trim() && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-500 hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New {tab === 'super' ? 'Category' : 'Sub-Category'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Grouped Excel-Style Category Sections (Categories tab) or Super Table */}
      {tab === 'categories' ? (
        loading ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-500 shadow-xs">
            Loading categories...
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center text-xs text-slate-400 shadow-xs">
            No categories match your filters.
          </div>
        ) : (() => {
          const SECTION_ORDER = ['invitations', 'greetings', 'wishes', 'business'];
          const SECTION_THEME: Record<
            string,
            {
              headerBg: string;
              border: string;
              headerBorder: string;
              text: string;
              rowDivide: string;
              rowHover: string;
              dot: string;
              pillBg: string;
              pillBorder: string;
              pillText: string;
            }
          > = {
            invitations: {
              headerBg: '#f7e4ea',
              border: '#e5c3ce',
              headerBorder: '#ddbcc7',
              text: '#7c2440',
              rowDivide: '#f2e4e8',
              rowHover: '#fdf6f8',
              dot: '#b83856',
              pillBg: '#fdf0f4',
              pillBorder: '#e5c3ce',
              pillText: '#7c2440',
            },
            greetings: {
              headerBg: '#f2e6cb',
              border: '#e2d2ae',
              headerBorder: '#d9c69c',
              text: '#735111',
              rowDivide: '#eee6d5',
              rowHover: '#fcf8ef',
              dot: '#c59a42',
              pillBg: '#fbf5e7',
              pillBorder: '#e2d2ae',
              pillText: '#735111',
            },
            wishes: {
              headerBg: '#e1f1e8',
              border: '#bddac9',
              headerBorder: '#b2d2bf',
              text: '#1c5c40',
              rowDivide: '#e2eee7',
              rowHover: '#f3faf6',
              dot: '#268a5c',
              pillBg: '#eef8f2',
              pillBorder: '#bddac9',
              pillText: '#1c5c40',
            },
            business: {
              headerBg: '#e3ebfa',
              border: '#bfd0ee',
              headerBorder: '#b3c6e8',
              text: '#1d3f7a',
              rowDivide: '#e2e9f6',
              rowHover: '#f4f7fd',
              dot: '#2f5fb5',
              pillBg: '#eff4fc',
              pillBorder: '#bfd0ee',
              pillText: '#1d3f7a',
            },
          };
          const DEFAULT_THEME = {
            headerBg: '#f2e6cb',
            border: '#e2d2ae',
            headerBorder: '#d9c69c',
            text: '#735111',
            rowDivide: '#eee6d5',
            rowHover: '#fcf8ef',
            dot: '#c59a42',
            pillBg: '#fbf5e7',
            pillBorder: '#e2d2ae',
            pillText: '#735111',
          };

          const bySection = new Map<
            string,
            {
              sectionKey: string;
              sectionLabel: string;
              groups: Map<string, { key: string; superName: string; items: Category[] }>;
              subCount: number;
            }
          >();

          for (const cat of visibleItems) {
            const sectionKey = (cat.section ?? 'other').toLowerCase();
            const sectionLabel = cat.section
              ? SECTION_LABELS[cat.section] ?? cat.section
              : 'Other';
            const superName = cat.superCategoryName ?? 'Uncategorized';
            let sec = bySection.get(sectionKey);
            if (!sec) {
              sec = { sectionKey, sectionLabel, groups: new Map(), subCount: 0 };
              bySection.set(sectionKey, sec);
            }
            sec.subCount += 1;
            const grpKey = `${sectionKey}::${superName}`;
            const existing = sec.groups.get(grpKey);
            if (existing) {
              existing.items.push(cat);
            } else {
              sec.groups.set(grpKey, { key: grpKey, superName, items: [cat] });
            }
          }

          const sections = Array.from(bySection.values()).sort((a, b) => {
            const ia = SECTION_ORDER.indexOf(a.sectionKey);
            const ib = SECTION_ORDER.indexOf(b.sectionKey);
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          });
          const totalGroups = sections.reduce((sum, s) => sum + s.groups.size, 0);

          return (
            <div className="space-y-4">
              {/* Summary + clickable Super Category color legend */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>
                  Showing <strong className="text-slate-800">{totalGroups}</strong>{' '}
                  {totalGroups === 1 ? 'category' : 'categories'} ·{' '}
                  <strong className="text-slate-800">{visibleItems.length}</strong>{' '}
                  {visibleItems.length === 1 ? 'sub-category' : 'sub-categories'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {sections.map((sec) => {
                    const th = SECTION_THEME[sec.sectionKey] ?? DEFAULT_THEME;
                    const isFocused = sectionFilter.toLowerCase() === sec.sectionKey;
                    return (
                      <button
                        key={`leg-${sec.sectionKey}`}
                        type="button"
                        onClick={() =>
                          setSectionFilter(
                            isFocused ? 'all' : (sec.sectionKey as CatalogSectionId)
                          )
                        }
                        title={`Filter to ${sec.sectionLabel}`}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold transition ${
                          isFocused ? 'ring-2 ring-offset-1' : 'hover:opacity-90'
                        }`}
                        style={{
                          backgroundColor: th.pillBg,
                          borderColor: th.pillBorder,
                          color: th.pillText,
                        }}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: th.dot }}
                        />
                        {sec.sectionLabel}
                        <span className="opacity-70">({sec.groups.size})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Distinct Super Category Sections */}
              <div className="space-y-5">
                {sections.map((sec) => {
                  const th = SECTION_THEME[sec.sectionKey] ?? DEFAULT_THEME;
                  const groups = Array.from(sec.groups.values());
                  const singleGroup = groups.length === 1;

                  return (
                    <div key={`sec-${sec.sectionKey}`} className="space-y-2">
                      {/* Distinct Super Category Banner Divider */}
                      <div
                        className="flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5"
                        style={{
                          backgroundColor: th.pillBg,
                          borderColor: th.pillBorder,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: th.dot }}
                          />
                          <h2
                            className="text-[12.5px] font-extrabold uppercase tracking-[0.06em]"
                            style={{ color: th.text }}
                          >
                            {sec.sectionLabel}
                          </h2>
                          <span
                            className="rounded-full bg-white/80 px-2 py-px text-[10px] font-semibold"
                            style={{ color: th.text }}
                          >
                            {groups.length} {groups.length === 1 ? 'category' : 'categories'} ·{' '}
                            {sec.subCount} sub-categories
                          </span>
                        </div>
                      </div>

                      {/* Balanced shortest-column masonry — zero wasted empty space */}
                      {(() => {
                        const targetCols =
                          singleGroup
                            ? 1
                            : groups.length <= 4
                              ? groups.length
                              : 5;
                        const buckets: Array<{ items: typeof groups; weight: number }> =
                          Array.from({ length: targetCols }, () => ({
                            items: [],
                            weight: 0,
                          }));
                        // Longest-first shortest-column packing keeps all columns level
                        const sorted = [...groups].sort(
                          (a, b) => b.items.length - a.items.length
                        );
                        for (const grp of sorted) {
                          let best = 0;
                          for (let i = 1; i < buckets.length; i++) {
                            if (buckets[i]!.weight < buckets[best]!.weight) best = i;
                          }
                          buckets[best]!.items.push(grp);
                          buckets[best]!.weight += grp.items.length + 1.8;
                        }
                        const gridColsCls =
                          targetCols === 1
                            ? 'grid-cols-1'
                            : targetCols === 2
                              ? 'grid-cols-1 sm:grid-cols-2'
                              : targetCols === 3
                                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                : targetCols === 4
                                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5';

                        return (
                          <div className={`grid items-start gap-2.5 ${gridColsCls}`}>
                            {buckets.map((bucket, colIdx) => (
                              <div key={`col-${sec.sectionKey}-${colIdx}`} className="space-y-2.5 min-w-0">
                                {bucket.items.map((grp) => (
                          <section
                            key={grp.key}
                            className="overflow-hidden rounded-lg border bg-white shadow-2xs"
                            style={{ borderColor: th.border }}
                          >
                            {/* Super-Category-Tinted Category Header Bar */}
                            <div
                              className="grid grid-cols-[minmax(0,1fr)_26px_30px_20px_22px] items-center gap-1 border-b px-2.5 py-1.5 text-[10px] font-bold"
                              style={{
                                backgroundColor: th.headerBg,
                                borderBottomColor: th.headerBorder,
                                color: th.text,
                              }}
                            >
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span
                                  className="truncate text-[11.5px] font-bold"
                                  title={`${grp.superName} (${sec.sectionLabel})`}
                                >
                                  {grp.superName}
                                </span>
                              </div>
                              <span className="text-center" title="Category image">
                                Img
                              </span>
                              <span className="text-center" title="Assigned templates">
                                Tpl
                              </span>
                              <span className="text-center" title="Published status">
                                St
                              </span>
                              <span className="text-right" title="Edit">
                                Edit
                              </span>
                            </div>

                            {/* Tight Spreadsheet-Style Sub-Category Rows */}
                            <div>
                              {grp.items.map((cat, rowIdx) => {
                                const count =
                                  cat.templatesCount ??
                                  templateTitlesByCatId.get(cat.id)?.length ??
                                  0;
                                const hasImg = Boolean(cat.imageUrl && cat.imageUrl.trim());
                                return (
                                  <div
                                    key={cat.id}
                                    className="grid grid-cols-[minmax(0,1fr)_26px_30px_20px_22px] items-center gap-1 px-2.5 py-[3.5px] transition-colors"
                                    style={{
                                      borderTop:
                                        rowIdx > 0 ? `1px solid ${th.rowDivide}` : undefined,
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = th.rowHover;
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = '';
                                    }}
                                  >
                                    <div className="flex min-w-0 items-center gap-1">
                                      <span
                                        className="truncate text-[11.5px] font-medium leading-[1.35] text-[#1b365d]"
                                        title={cat.name}
                                      >
                                        {cat.name}
                                      </span>
                                      {cat.isSolemn && (
                                        <span
                                          className="shrink-0 rounded bg-slate-200 px-1 py-px text-[8px] font-bold uppercase text-slate-600"
                                          title="Solemn occasion"
                                        >
                                          S
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex justify-center">
                                      <button
                                        type="button"
                                        onClick={() => openEditCategory(cat)}
                                        title={
                                          hasImg
                                            ? 'Category image set — click to edit'
                                            : 'No category image — click to upload'
                                        }
                                        className="flex h-[18px] w-[18px] items-center justify-center overflow-hidden rounded transition hover:ring-1 hover:ring-indigo-400"
                                      >
                                        {hasImg ? (
                                          <img
                                            src={cat.imageUrl!}
                                            alt=""
                                            className="h-full w-full rounded object-cover ring-1 ring-emerald-400"
                                          />
                                        ) : (
                                          <ImageIcon className="h-3.5 w-3.5 text-slate-300" />
                                        )}
                                      </button>
                                    </div>

                                    <div className="flex justify-center">
                                      <button
                                        type="button"
                                        onClick={() => void openAssignTemplates(cat)}
                                        title={`${count} templates assigned — click to manage`}
                                        className="inline-flex h-[18px] min-w-[24px] items-center justify-center rounded border border-slate-200 bg-slate-50 px-1 text-[10px] font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                                      >
                                        {count}
                                      </button>
                                    </div>

                                    <div className="flex justify-center">
                                      <span
                                        title={
                                          cat.status === 'published'
                                            ? 'Published'
                                            : cat.status === 'draft'
                                              ? 'Draft (Hidden)'
                                              : 'Archived'
                                        }
                                        className={`inline-block h-2 w-2 rounded-full ${
                                          cat.status === 'published'
                                            ? 'bg-emerald-500'
                                            : cat.status === 'draft'
                                              ? 'bg-amber-400'
                                              : 'bg-slate-400'
                                        }`}
                                      />
                                    </div>

                                    <div className="flex items-center justify-end">
                                      <button
                                        type="button"
                                        onClick={() => openEditCategory(cat)}
                                        title="Edit category"
                                        className="rounded p-0.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                      >
                                        <Edit2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </section>
                                ))}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()
      ) : (
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[700px] table-fixed text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="w-[52px] px-4 py-3">#</th>
              <th className="w-[150px] px-4 py-3">Super Categories</th>
              <th className="px-4 py-3">Categories</th>
              <th className="w-[115px] px-4 py-3">Status</th>
              <th className="w-[90px] px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : (
              superItems.map((sc, idx) => (
                <tr key={sc.id} className="h-[60px] hover:bg-slate-50/60">
                  <td className="px-4 py-2.5 text-xs font-medium text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {SECTION_LABELS[sc.section] ?? sc.section}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="truncate font-medium text-slate-900">{sc.name}</div>
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={sc.status} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditSuper(sc)}
                        title="Edit category"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleHide('super-categories', sc.id, sc.status)}
                        title={sc.status === 'published' ? 'Hide category' : 'Show category'}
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
            )}
          </tbody>
        </table>
      </div>
      )}

      {/* Add/Edit Group or Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">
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
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body: Left Category Image Preview + Right Ordered Fields */}
            <div className="grid max-h-[72vh] gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-[190px_minmax(0,1fr)]">
              {/* LEFT SIDE: Category Image Preview */}
              <div className="flex flex-col items-center">
                <label className="mb-2 self-start text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Image Preview
                </label>
                <label
                  title="Click to upload category image"
                  className="group relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 transition hover:border-indigo-400 hover:bg-indigo-50/40"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={name || 'Category preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center px-3 text-center">
                      <ImageIcon className="mb-2 h-8 w-8 text-slate-300 group-hover:text-indigo-400" />
                      <span className="text-[11px] font-semibold text-slate-500">
                        No image yet
                      </span>
                      <span className="mt-0.5 text-[10px] text-slate-400">
                        Click to upload
                      </span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) {
                        const res = await uploadFile(f, 'categories');
                        setImageUrl(res.url);
                      }
                    }}
                  />
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="mt-2 text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    Remove image
                  </button>
                )}
              </div>

              {/* RIGHT SIDE: 1. Name  2. Order  3. Image Upload  4. SEO  5. Options */}
              <div className="space-y-4">
                {/* 1. Category Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Category Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter category name"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* 2. Image Uploading Bar */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Image Upload
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="/api/storage/public/..."
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    />
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) {
                            const res = await uploadFile(f, 'categories');
                            setImageUrl(res.url);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* 4. SEO Things */}
                <div className="space-y-3 pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    SEO Details
                  </p>
                  {tab === 'categories' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-700">
                          SEO Title
                        </label>
                        <input
                          value={seoTitle}
                          onChange={(e) => setSeoTitle(e.target.value)}
                          placeholder="Page SEO title"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700">
                          SEO Meta Description
                        </label>
                        <input
                          value={seoDescription}
                          onChange={(e) => setSeoDescription(e.target.value)}
                          placeholder="Meta description"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                {/* Parent Group / Section & Solemn flag */}
                <div className="space-y-2.5 border-t border-slate-100 pt-3">
                  {tab === 'super' ? (
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Section
                      </label>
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
                    <>
                      {(() => {
                        const selectedSuperObj = superItems.find(
                          (sc) => String(sc.id) === String(superCategoryId)
                        );
                        const activeSecId: CatalogSectionId =
                          (selectedSuperObj?.section as CatalogSectionId) ??
                          (editingCat?.section as CatalogSectionId) ??
                          sectionField;
                        const catsInSection = superItems.filter(
                          (sc) => sc.section === activeSecId
                        );
                        const subsInCat = items.filter(
                          (c) => String(c.superCategoryId ?? '') === String(superCategoryId)
                        );
                        return (
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700">
                                Super Category
                              </label>
                              <select
                                value={activeSecId}
                                onChange={(e) => {
                                  const nextSec = e.target.value as CatalogSectionId;
                                  setSectionField(nextSec);
                                  const firstInSec = superItems.find(
                                    (sc) => sc.section === nextSec
                                  );
                                  if (firstInSec) setSuperCategoryId(String(firstInSec.id));
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                              >
                                {CATALOG_SECTIONS.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700">
                                Category
                              </label>
                              <select
                                value={superCategoryId}
                                onChange={(e) => setSuperCategoryId(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                              >
                                <option value="">None</option>
                                {catsInSection.map((sc) => (
                                  <option key={sc.id} value={sc.id}>
                                    {sc.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700">
                                Sub-Category
                              </label>
                              <select
                                value={editingCat ? String(editingCat.id) : ''}
                                onChange={(e) => {
                                  const picked = subsInCat.find(
                                    (c) => String(c.id) === e.target.value
                                  );
                                  if (picked) openEditCategory(picked);
                                }}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                              >
                                {!editingCat && (
                                  <option value="">{name || 'New sub-category'}</option>
                                )}
                                {subsInCat.map((c) => (
                                  <option key={c.id} value={String(c.id)}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Action Bar: Status Dropdown (Publish/Draft) + Separate Cancel & Save */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">Status:</label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as 'draft' | 'published' | 'archived')
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="published">Publish (Visible)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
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
            </div>
          </form>
        </div>
      )}

      {/* Category Templates Gallery Modal — Clean, Creative, Edit & Filter Only */}
      {assignModalCat && (() => {
        const isPaidTpl = (t: TemplateLite) =>
          t.tier === 'premium' || (typeof t.priceCents === 'number' && t.priceCents > 0);

        const secKey = (assignModalCat.section ?? 'greetings').toLowerCase();
        const headerStyleMap: Record<
          string,
          { grad: string; border: string; eyebrow: string; badgeBg: string; badgeText: string }
        > = {
          invitations: {
            grad: 'linear-gradient(135deg, #fdf1f5 0%, #ffffff 58%, #f8e6ec 100%)',
            border: '#ecd2db',
            eyebrow: '#9f2c4e',
            badgeBg: '#f6dde5',
            badgeText: '#7c2440',
          },
          greetings: {
            grad: 'linear-gradient(135deg, #fcf6e8 0%, #ffffff 58%, #f4e8cd 100%)',
            border: '#e7d7b3',
            eyebrow: '#966914',
            badgeBg: '#f3e5c5',
            badgeText: '#735111',
          },
          wishes: {
            grad: 'linear-gradient(135deg, #eef9f2 0%, #ffffff 58%, #dff1e7 100%)',
            border: '#c7e1d1',
            eyebrow: '#1e6e4a',
            badgeBg: '#daf0e3',
            badgeText: '#1c5c40',
          },
          business: {
            grad: 'linear-gradient(135deg, #eff4fc 0%, #ffffff 58%, #e2ebfa 100%)',
            border: '#c9d7ef',
            eyebrow: '#254f98',
            badgeBg: '#dde8f9',
            badgeText: '#1d3f7a',
          },
        };
        const hs = headerStyleMap[secKey] ?? headerStyleMap.greetings!;

        const catTemplates = allTemplates.filter(
          (t) =>
            t.categoryId === assignModalCat.id ||
            (assignModalCat.templatesCount === undefined && true)
        );
        const searchedList = catTemplates.filter((t) => {
          const q = assignSearch.trim().toLowerCase();
          if (q && !t.title.toLowerCase().includes(q)) return false;
          if (assignTierFilter === 'paid') return isPaidTpl(t);
          if (assignTierFilter === 'free') return !isPaidTpl(t);
          return true;
        });
        const paidCount = catTemplates.filter(isPaidTpl).length;
        const freeCount = catTemplates.length - paidCount;
        const visibleList = searchedList.slice(0, assignVisibleCount);
        const remainingCount = Math.max(0, searchedList.length - visibleList.length);

        const openCreateWizard = () => {
          try {
            window.sessionStorage.setItem('wishy_open_create_wizard', '1');
          } catch {
            // ignore
          }
          setWizardOpenFlag(true);
          setAssignModalCat(null);
          window.location.hash = '#/templates';
        };

        const openEditTemplate = (tplId: number) => {
          try {
            window.sessionStorage.setItem('wishy_open_edit_template_id', String(tplId));
            window.sessionStorage.setItem(
              'wishy_open_edit_category_id',
              String(assignModalCat.id)
            );
          } catch {
            // ignore
          }
          setAssignModalCat(null);
          window.location.hash = '#/templates';
        };

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5 backdrop-blur-[2px]"
            onClick={() => setAssignModalCat(null)}
          >
            <div
              className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Creative Editorial Header */}
              <div
                className="relative flex flex-col items-center justify-center border-b px-6 pb-5 pt-6 text-center"
                style={{ background: hs.grad, borderBottomColor: hs.border }}
              >
                <span
                  className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] shadow-2xs ring-1 ring-black/5"
                  style={{ color: hs.eyebrow }}
                >
                  {SECTION_LABELS[secKey] ?? secKey}
                  {assignModalCat.superCategoryName
                    ? ` · ${assignModalCat.superCategoryName}`
                    : ''}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <h2 className="text-xl font-extrabold tracking-[-0.02em] text-slate-900 sm:text-2xl">
                    {assignModalCat.name}
                  </h2>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{ backgroundColor: hs.badgeBg, color: hs.badgeText }}
                  >
                    {catTemplates.length} {catTemplates.length === 1 ? 'Design' : 'Designs'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Browse, edit, or create new templates for this category.
                </p>

                <button
                  type="button"
                  onClick={() => setAssignModalCat(null)}
                  aria-label="Close"
                  className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm ring-1 ring-black/5 transition hover:bg-slate-900 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Search Bar + Top-Right Paid / Free Filter */}
              <div className="flex flex-col items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-3.5 sm:flex-row">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={assignSearch}
                    onChange={(e) => {
                      setAssignSearch(e.target.value);
                      setAssignVisibleCount(60);
                    }}
                    placeholder="Search templates..."
                    className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                  {assignSearch && (
                    <button
                      type="button"
                      onClick={() => setAssignSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Paid / Unpaid (Free) Filter on Top-Right */}
                <div className="inline-flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
                  {(
                    [
                      { id: 'all', label: `All (${catTemplates.length})` },
                      { id: 'free', label: `Free (${freeCount})` },
                      { id: 'paid', label: `Paid (${paidCount})` },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAssignTierFilter(opt.id);
                        setAssignVisibleCount(60);
                      }}
                      className={`rounded-full px-3.5 py-1.5 transition ${
                        assignTierFilter === opt.id
                          ? opt.id === 'paid'
                            ? 'bg-amber-500 text-white shadow-2xs'
                            : opt.id === 'free'
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'bg-slate-900 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean Frameless Visual Template Grid (No Names, No Selection) */}
              <div className="flex-1 overflow-y-auto bg-slate-50/40 px-6 py-5">
                {assignLoading ? (
                  <div className="py-16 text-center text-xs font-medium text-slate-500">
                    Loading templates...
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                      {/* 1st Slot: + Create blank — opens Reference & Editing Wizard */}
                      <button
                        type="button"
                        onClick={openCreateWizard}
                        className="group flex aspect-[3/4] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-4 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50/50 hover:shadow-md"
                      >
                        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white">
                          <Plus className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-700">
                          Create blank
                        </span>
                      </button>

                      {visibleList.map((tpl) => {
                        const paid = isPaidTpl(tpl);
                        return (
                          <div
                            key={tpl.id}
                            title={tpl.title}
                            className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl"
                          >
                            {tpl.previewUrl ? (
                              <img
                                src={tpl.previewUrl}
                                alt={tpl.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-2 text-center text-slate-400">
                                <ImageIcon className="mb-1 h-7 w-7 opacity-60" />
                                <span className="text-[10px]">No preview</span>
                              </div>
                            )}

                            {/* Small Pencil Edit Icon at Top-Right Corner */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditTemplate(tpl.id);
                              }}
                              title="Edit template"
                              aria-label={`Edit ${tpl.title}`}
                              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md ring-1 ring-black/10 backdrop-blur-xs transition hover:scale-110 hover:bg-indigo-600 hover:text-white"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>

                            {/* Subtle Paid / Free Badge (Bottom-Left) */}
                            <span
                              className={`absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide shadow-sm ${
                                paid
                                  ? 'bg-amber-500/95 text-white'
                                  : 'bg-emerald-600/90 text-white'
                              }`}
                            >
                              {paid ? 'Paid' : 'Free'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {visibleList.length === 0 && (
                      <p className="mt-8 text-center text-xs font-medium text-slate-400">
                        No {assignTierFilter !== 'all' ? `${assignTierFilter} ` : ''}templates found.
                      </p>
                    )}

                    {remainingCount > 0 && (
                      <div className="mt-5 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setAssignVisibleCount((c) => c + 60)}
                          className="rounded-full border border-slate-300 bg-white px-5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          Show more templates ({remainingCount} remaining)
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

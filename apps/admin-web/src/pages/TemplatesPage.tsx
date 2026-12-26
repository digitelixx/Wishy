import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Archive, CheckCircle2, Copy, Edit2, History, Plus, Sparkles, Upload } from 'lucide-react';
import { apiRequest, ApiError, uploadFile } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';

interface TemplateItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  categoryId: number | null;
  categoryName: string | null;
  previewUrl: string | null;
  originalAssetUrl: string | null;
  designJson: string;
  htmlContent?: string | null;
  cssContent?: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
  status: 'draft' | 'published' | 'archived';
  downloadsCount: number;
  currentVersion: number;
}

interface CategoryOption {
  id: number;
  name: string;
}

interface TemplateVersion {
  id: number;
  versionNumber: number;
  changelog: string;
  createdAt: string;
}

const DEFAULT_DESIGN_JSON = JSON.stringify(
  {
    version: '1.0.0',
    dimensions: { width: 1080, height: 1080 },
    background: { type: 'color', value: '#ffffff' },
    objects: [
      {
        id: 'title-1',
        type: 'textbox',
        text: 'Your Custom Text',
        left: 140,
        top: 480,
        width: 800,
        height: 120,
        angle: 0,
        visible: true,
        fontFamily: 'Playfair Display',
        fontSize: 64,
        fontWeight: '700',
        fill: '#111827',
        permissions: {
          editText: true,
          changeFont: true,
          changeFontSize: true,
          changeColor: true,
          move: true,
          resize: true,
          rotate: false,
          replaceImage: false,
          delete: false,
        },
      },
    ],
  },
  null,
  2
);

export function TemplatesPage({ globalSearch }: { globalSearch: string }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<TemplateItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TemplateItem | null>(null);
  const [versionsModal, setVersionsModal] = useState<{
    title: string;
    versions: TemplateVersion[];
  } | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [originalAssetUrl, setOriginalAssetUrl] = useState('');
  const [designJson, setDesignJson] = useState(DEFAULT_DESIGN_JSON);
  const [htmlContent, setHtmlContent] = useState('');
  const [cssContent, setCssContent] = useState('');
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [tier, setTier] = useState<'free' | 'premium'>('free');
  const [priceDollars, setPriceDollars] = useState('0.00');
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (tierFilter !== 'all') params.set('tier', tierFilter);
      if (categoryFilter !== 'all') params.set('categoryId', categoryFilter);
      if (globalSearch) params.set('search', globalSearch);

      const [tplRes, catRes] = await Promise.all([
        apiRequest<TemplateItem[]>(`/api/admin/templates?${params}`),
        apiRequest<CategoryOption[]>('/api/admin/categories?limit=100'),
      ]);
      setItems(tplRes.data);
      setCategories(catRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, tierFilter, categoryFilter, globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategoryId(categories[0]?.id ? String(categories[0].id) : '');
    setPreviewUrl('');
    setOriginalAssetUrl('');
    setDesignJson(DEFAULT_DESIGN_JSON);
    setHtmlContent('');
    setCssContent('');
    setWidth(1080);
    setHeight(1080);
    setTier('free');
    setPriceDollars('0.00');
    setStatus('draft');
    setModalOpen(true);
  }

  function openEdit(tpl: TemplateItem) {
    setEditing(tpl);
    setTitle(tpl.title);
    setDescription(tpl.description ?? '');
    setCategoryId(tpl.categoryId ? String(tpl.categoryId) : '');
    setPreviewUrl(tpl.previewUrl ?? '');
    setOriginalAssetUrl(tpl.originalAssetUrl ?? '');
    setDesignJson(tpl.designJson);
    setHtmlContent(tpl.htmlContent ?? '');
    setCssContent(tpl.cssContent ?? '');
    setWidth(tpl.width);
    setHeight(tpl.height);
    setTier(tpl.tier);
    setPriceDollars((tpl.priceCents / 100).toFixed(2));
    setStatus(tpl.status);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const priceCents =
        tier === 'free' ? 0 : Math.round(Number(priceDollars || '0') * 100);
      const payload = {
        title,
        description,
        categoryId: categoryId ? Number(categoryId) : null,
        previewUrl: previewUrl || null,
        originalAssetUrl: originalAssetUrl || null,
        designJson,
        htmlContent: htmlContent || null,
        cssContent: cssContent || null,
        width,
        height,
        tier,
        priceCents,
        status,
      };
      if (editing) {
        await apiRequest(`/api/admin/templates/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/templates', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      showToast(editing ? 'Template updated' : 'Template uploaded');
      await load();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to save template'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate(id: number) {
    await apiRequest(`/api/admin/templates/${id}/duplicate`, { method: 'POST' });
    showToast('Template duplicated');
    await load();
  }

  async function handleStatus(id: number, nextStatus: 'published' | 'archived') {
    if (
      nextStatus === 'archived' &&
      !window.confirm('Archive this template? It will be hidden from customers.')
    ) {
      return;
    }
    await apiRequest(`/api/admin/templates/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    showToast(`Template ${nextStatus}`);
    await load();
  }

  async function openVersions(tpl: TemplateItem) {
    const res = await apiRequest<TemplateVersion[]>(
      `/api/admin/templates/${tpl.id}/versions`
    );
    setVersionsModal({ title: tpl.title, versions: res.data });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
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
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="all">All Tiers</option>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Upload Template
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
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Dimensions</th>
              <th className="px-4 py-3">Tier / Price</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading templates...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No templates found.
                </td>
              </tr>
            ) : (
              items.map((tpl) => (
                <tr key={tpl.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {tpl.previewUrl ? (
                        <img
                          src={tpl.previewUrl}
                          alt={tpl.title}
                          className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-[10px] text-slate-400">
                          No img
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-slate-900">{tpl.title}</div>
                        <div className="text-xs text-slate-500">
                          {tpl.downloadsCount} downloads
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {tpl.categoryName ?? 'Uncategorized'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {tpl.width} × {tpl.height}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={tpl.tier} />
                      {tpl.tier === 'premium' && (
                        <span className="text-xs font-medium text-slate-700">
                          ${(tpl.priceCents / 100).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    v{tpl.currentVersion}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={tpl.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(tpl)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void openVersions(tpl)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        title="Version History"
                      >
                        <History className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(tpl.id)}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      {tpl.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => void handleStatus(tpl.id, 'published')}
                          className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                          title="Publish"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {tpl.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => void handleStatus(tpl.id, 'archived')}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Archive"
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
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">
              {editing ? 'Edit Template' : 'Upload Ready-Made Template'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Width (px)
                </label>
                <input
                  type="number"
                  min={1}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Height (px)
                </label>
                <input
                  type="number"
                  min={1}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Tier
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as 'free' | 'premium')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Price (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={tier === 'free'}
                  value={tier === 'free' ? '0.00' : priceDollars}
                  onChange={(e) => setPriceDollars(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Preview Image
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    value={previewUrl}
                    onChange={(e) => setPreviewUrl(e.target.value)}
                    placeholder="Upload or paste URL"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const res = await uploadFile(f, 'templates/previews');
                          setPreviewUrl(res.url);
                        }
                      }}
                    />
                  </label>
                </div>
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Template preview"
                    className="mt-2 h-24 w-24 rounded-lg border border-slate-200 object-cover"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Original Asset File
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    value={originalAssetUrl}
                    onChange={(e) => setOriginalAssetUrl(e.target.value)}
                    placeholder="Upload or paste URL"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const res = await uploadFile(f, 'templates/originals');
                          setOriginalAssetUrl(res.url);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700">
                    HTML Template (Optional)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700">
                    <Upload className="h-3 w-3" />
                    <span>Load .html</span>
                    <input
                      type="file"
                      accept=".html,.htm,text/html"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setHtmlContent(await f.text());
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  placeholder="<div class='card'>...</div>"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700">
                    CSS Styles (Optional)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700">
                    <Upload className="h-3 w-3" />
                    <span>Load .css</span>
                    <input
                      type="file"
                      accept=".css,text/css"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setCssContent(await f.text());
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={cssContent}
                  onChange={(e) => setCssContent(e.target.value)}
                  placeholder=".card { background: #fff; }"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700">
                  Structured Design JSON (Validated against DesignDocumentSchema)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700">
                  <Upload className="h-3 w-3" />
                  <span>Load .json file</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const text = await f.text();
                        setDesignJson(text);
                      }
                    }}
                  />
                </label>
              </div>
              <textarea
                required
                rows={6}
                value={designJson}
                onChange={(e) => setDesignJson(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'draft' | 'published' | 'archived')
                }
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <div className="flex gap-2">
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
                  {saving ? 'Saving...' : 'Save Template'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
      {versionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Version History — {versionsModal.title}
            </h2>
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {versionsModal.versions.length === 0 ? (
                <p className="text-xs text-slate-500">No version history yet.</p>
              ) : (
                versionsModal.versions.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-lg border border-slate-200 p-3 text-xs"
                  >
                    <div className="flex justify-between font-medium text-slate-900">
                      <span>v{v.versionNumber}</span>
                      <span className="text-slate-400">
                        {new Date(v.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{v.changelog}</p>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setVersionsModal(null)}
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

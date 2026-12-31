import { useCallback, useEffect, useState, type DragEvent, type FormEvent } from 'react';
import { Archive, CheckCircle2, Copy, Edit2, FileText, History, Image as ImageIcon, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { apiRequest, ApiError, uploadFile } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import {
  TemplateUploadWizard,
  type EditableTemplateInput,
} from '../components/TemplateUploadWizard';
import { isWizardOpenFlagSet, setWizardOpenFlag } from '../utils/wizardDraftStore';
import { autoAnalyzeTemplateImage } from '../utils/autoAnalyzeTemplate';

interface TemplateItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  categoryId: number | null;
  categoryName: string | null;
  superCategoryId?: number | null;
  superCategoryName?: string | null;
  section?: string | null;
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

interface SuperCategoryOption {
  id: number;
  name: string;
  section: 'greetings' | 'invitations' | 'wishes' | 'business';
}

interface CategoryOption {
  id: number;
  name: string;
  superCategoryId: number | null;
  section: string | null;
}

const SUPER_CATEGORY_SECTIONS: Array<{
  value: 'greetings' | 'invitations' | 'wishes' | 'business';
  label: string;
}> = [
    { value: 'greetings', label: 'Greetings' },
    { value: 'invitations', label: 'Invitations' },
    { value: 'wishes', label: 'Wishes' },
    { value: 'business', label: 'Business' },
  ];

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

function getTemplateDesignCode(tpl: TemplateItem): string {
  try {
    const parsed = JSON.parse(tpl.designJson) as { designCode?: unknown; designName?: unknown };
    if (typeof parsed.designCode === 'string' && parsed.designCode.trim()) {
      return parsed.designCode.trim();
    }
    return '';
  } catch {
    return '';
  }
}

function generateUniqueDesignCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < bytes.length; i++) {
    code += alphabet[bytes[i]! % alphabet.length];
  }
  return `WD-${code}`;
}

export function TemplatesPage({ globalSearch }: { globalSearch: string }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<TemplateItem[]>([]);
  const [superCategories, setSuperCategories] = useState<SuperCategoryOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [superCategoryFilter, setSuperCategoryFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState<boolean>(() => isWizardOpenFlagSet());
  const [editingWizardGroup, setEditingWizardGroup] = useState<{
    templates: EditableTemplateInput[];
    activeId: number;
  } | null>(null);
  const [editing, setEditing] = useState<TemplateItem | null>(null);
  const [versionsModal, setVersionsModal] = useState<{
    title: string;
    versions: TemplateVersion[];
  } | null>(null);

  const [designCode, setDesignCode] = useState('');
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
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedFileSize, setUploadedFileSize] = useState<number>(0);
  const [uploadedFileType, setUploadedFileType] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeStatus, setAnalyzeStatus] = useState('');
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [autoPrimarySuper, setAutoPrimarySuper] = useState('');
  const [autoPrimarySub, setAutoPrimarySub] = useState('');
  const [autoExtraCategories, setAutoExtraCategories] = useState<string[]>([]);
  const [autoLineCount, setAutoLineCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (tierFilter !== 'all') params.set('tier', tierFilter);
      if (sectionFilter !== 'all') params.set('section', sectionFilter);
      if (superCategoryFilter !== 'all') params.set('superCategoryId', superCategoryFilter);
      if (categoryFilter !== 'all') params.set('categoryId', categoryFilter);
      if (globalSearch) params.set('search', globalSearch);

      const [tplRes, superRes, catRes] = await Promise.all([
        apiRequest<TemplateItem[]>(`/api/admin/templates?${params}`),
        apiRequest<SuperCategoryOption[]>('/api/admin/super-categories?limit=500'),
        apiRequest<CategoryOption[]>('/api/admin/categories?limit=500'),
      ]);
      setItems(tplRes.data);
      setSuperCategories(superRes.data);
      setCategories(catRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, tierFilter, sectionFilter, superCategoryFilter, categoryFilter, globalSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  // Honor deep-link handoff from Categories page ("+ Create blank" or card pencil Edit)
  useEffect(() => {
    try {
      const openCreateFlag = window.sessionStorage.getItem('wishy_open_create_wizard');
      if (openCreateFlag === '1') {
        window.sessionStorage.removeItem('wishy_open_create_wizard');
        setWizardOpenFlag(true);
        setWizardOpen(true);
        return;
      }
      const pendingIdRaw = window.sessionStorage.getItem('wishy_open_edit_template_id');
      const pendingCatRaw = window.sessionStorage.getItem('wishy_open_edit_category_id');
      if (!pendingIdRaw) return;
      const pendingId = Number(pendingIdRaw);
      window.sessionStorage.removeItem('wishy_open_edit_template_id');
      window.sessionStorage.removeItem('wishy_open_edit_category_id');
      if (!Number.isFinite(pendingId) || pendingId <= 0) return;

      void (async () => {
        try {
          let target: TemplateItem | null = null;
          // Fast path: fetch joined list for that category (~10 rows, includes all category/bg fields)
          if (pendingCatRaw && Number(pendingCatRaw) > 0) {
            const listRes = await apiRequest<TemplateItem[]>(
              `/api/admin/templates?categoryId=${Number(pendingCatRaw)}&limit=200`
            );
            target = listRes.data.find((t) => t.id === pendingId) ?? null;
          }
          // Fallback: unpack { template, versions } from GET /api/admin/templates/:id
          if (!target) {
            const res = await apiRequest<{ template?: TemplateItem } & Partial<TemplateItem>>(
              `/api/admin/templates/${pendingId}`
            );
            const raw = res?.data?.template ?? (res?.data as TemplateItem | undefined);
            if (raw && typeof raw.id === 'number') target = raw;
          }
          if (target) {
            window.history.pushState({ wishyEditOpen: true }, '');
            setEditingWizardGroup({ templates: [target], activeId: target.id });
          }
        } catch {
          // ignore if template missing
        }
      })();
    } catch {
      // ignore storage errors
    }
  }, []);

  function openCreate() {
    setError(null);
    setWizardOpenFlag(true);
    setWizardOpen(true);
  }

  function openEdit(tpl: TemplateItem) {
    const code = getTemplateDesignCode(tpl);
    const group = code
      ? items.filter((item) => getTemplateDesignCode(item) === code)
      : [tpl];
    setError(null);
    window.history.pushState({ wishyEditOpen: true }, '');
    setEditingWizardGroup({
      templates: group.length > 0 ? group : [tpl],
      activeId: tpl.id,
    });
  }

  useEffect(() => {
    const onPopState = () => {
      setEditingWizardGroup(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  async function processTemplateFile(file: File) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['jpg', 'jpeg', 'png', 'pdf', 'webp', 'svg'].includes(ext)) {
      setError('Please upload a JPEG, PNG, PDF, WEBP, or SVG file.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const res = await uploadFile(file, 'templates/originals');
      setOriginalAssetUrl(res.url);
      setPreviewUrl(res.url);
      setUploadedFileName(file.name);
      setUploadedFileSize(file.size);
      setUploadedFileType(file.type || (ext === 'pdf' ? 'application/pdf' : `image/${ext}`));

      // Auto-fill title from filename if user hasn't typed one yet
      if (!title.trim()) {
        const cleanTitle = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (cleanTitle) setTitle(cleanTitle);
      }

      // Auto-detect image natural dimensions & sync designJson behind the scenes
      if (ext !== 'pdf') {
        const img = new Image();
        img.onload = () => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            setWidth(img.naturalWidth);
            setHeight(img.naturalHeight);
            try {
              const parsed = JSON.parse(designJson) as {
                dimensions?: { width: number; height: number };
                [key: string]: unknown;
              };
              parsed.dimensions = {
                width: img.naturalWidth,
                height: img.naturalHeight,
              };
              setDesignJson(JSON.stringify(parsed, null, 2));
            } catch {
              // keep existing designJson
            }
          }
        };
        img.src = res.url;
      }

      showToast(
        ext === 'pdf'
          ? 'PDF uploaded and ready to preview'
          : 'Image uploaded — analyzing text & matching categories…'
      );

      // Automatic smart analysis for PNG/JPG/WEBP images:
      // 1) OCR detects all text (including cursive script) & builds editable layers
      // 2) Auto-picks primary Super Category + Category + related extra categories
      // 3) Auto-fills Title if blank
      if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'webp') {
        setUploading(false);
        setAnalyzing(true);
        setAnalyzeStatus('Analyzing image & detecting text…');
        setAnalyzeProgress(10);
        try {
          const result = await autoAnalyzeTemplateImage(
            res.url,
            file.name,
            (label, pct) => {
              setAnalyzeStatus(label);
              setAnalyzeProgress(pct);
            }
          );
          setWidth(result.width);
          setHeight(result.height);
          setDesignJson(result.designJson);
          setAutoPrimarySuper(result.primarySuperCategory);
          setAutoPrimarySub(result.primarySubCategory);
          setAutoExtraCategories(result.extraCategories);
          setAutoLineCount(result.lineCount);
          if (!title.trim() && result.suggestedTitle) {
            setTitle(result.suggestedTitle);
          }
          // Auto-select matching Admin category if it exists in the dropdown
          const matchedCat = categories.find((c) => {
            const name = c.name.toLowerCase();
            return (
              name === result.primarySubCategory.toLowerCase() ||
              name === result.primarySuperCategory.toLowerCase() ||
              result.extraCategories.some((ec) => ec.toLowerCase() === name)
            );
          });
          if (matchedCat) {
            setCategoryId(String(matchedCat.id));
          }
          showToast(
            `Auto-matched ${result.primarySuperCategory} › ${result.primarySubCategory} (${result.lineCount} editable text lines)`
          );
        } catch {
          setAnalyzeStatus('');
        } finally {
          setAnalyzing(false);
        }
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleDropFile(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void processTemplateFile(f);
  }

  async function saveWithStatus(targetStatus: 'draft' | 'published') {
    if (!title.trim()) {
      setError('Please enter a template title.');
      return;
    }
    if (!previewUrl && !originalAssetUrl) {
      setError('Please upload a JPEG, PNG, or PDF file first.');
      return;
    }
    setSaving(true);
    setStatus(targetStatus);
    setError(null);
    try {
      // Keep user's edited extraCategories / primarySuperCategory synced into designJson
      let finalDesignJson = designJson;
      try {
        const parsed = JSON.parse(designJson) as Record<string, unknown>;
        parsed.designCode = designCode.trim() || generateUniqueDesignCode();
        if (autoPrimarySuper) parsed.primarySuperCategory = autoPrimarySuper;
        if (autoPrimarySub) parsed.primarySubCategory = autoPrimarySub;
        parsed.extraCategories = autoExtraCategories;
        finalDesignJson = JSON.stringify(parsed, null, 2);
      } catch {
        // keep designJson as-is
      }
      const priceCents =
        tier === 'free' ? 0 : Math.round(Number(priceDollars || '0') * 100);
      const payload = {
        title: title.trim(),
        description,
        categoryId: categoryId ? Number(categoryId) : null,
        previewUrl: previewUrl || originalAssetUrl || null,
        originalAssetUrl: originalAssetUrl || previewUrl || null,
        designJson: finalDesignJson,
        htmlContent: htmlContent || null,
        cssContent: cssContent || null,
        width,
        height,
        tier,
        priceCents,
        status: targetStatus,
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
      showToast(
        targetStatus === 'published'
          ? editing
            ? 'Template updated & published'
            : 'Template published!'
          : editing
            ? 'Template saved as draft'
            : 'Template saved as draft'
      );
      await load();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to save template'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    await saveWithStatus(status === 'published' ? 'published' : 'draft');
  }

  async function handleDuplicate(id: number) {
    await apiRequest(`/api/admin/templates/${id}/duplicate`, { method: 'POST' });
    showToast('Template duplicated');
    await load();
  }

  async function handleStatus(id: number, nextStatus: 'published' | 'draft' | 'archived') {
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

  const activeFilterCount =
    (sectionFilter !== 'all' ? 1 : 0) +
    (superCategoryFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (tierFilter !== 'all' ? 1 : 0);

  const filterSelectCls = (active: boolean) =>
    active
      ? 'border-indigo-500 bg-indigo-50 text-indigo-800 font-semibold ring-1 ring-indigo-200 hover:border-indigo-600'
      : 'border-slate-200 bg-white text-slate-800 font-medium hover:border-slate-300';

  const clearAllFilters = () => {
    setSectionFilter('all');
    setSuperCategoryFilter('all');
    setCategoryFilter('all');
    setStatusFilter('all');
    setTierFilter('all');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative shrink-0">
            <select
              value={sectionFilter}
              onChange={(e) => {
                setSectionFilter(e.target.value);
                setSuperCategoryFilter('all');
                setCategoryFilter('all');
              }}
              aria-label="Filter by super category"
              className={`w-[175px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                sectionFilter !== 'all'
              )}`}
            >
              <option value="all">All Super Categories</option>
              {SUPER_CATEGORY_SECTIONS.map((sec) => (
                <option key={sec.value} value={sec.value}>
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
              value={superCategoryFilter}
              onChange={(e) => {
                setSuperCategoryFilter(e.target.value);
                setCategoryFilter('all');
              }}
              aria-label="Filter by category"
              className={`w-[175px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                superCategoryFilter !== 'all'
              )}`}
            >
              <option value="all">All Categories</option>
              {superCategories
                .filter((sc) => sectionFilter === 'all' || sc.section === sectionFilter)
                .map((sc) => (
                  <option key={sc.id} value={String(sc.id)}>
                    {sc.name}
                  </option>
                ))}
            </select>
            {superCategoryFilter !== 'all' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600"
              />
            )}
          </div>

          <div className="relative shrink-0">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by sub-category"
              className={`w-[185px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                categoryFilter !== 'all'
              )}`}
            >
              <option value="all">All Sub-Categories</option>
              {categories
                .filter((c) => {
                  if (superCategoryFilter !== 'all') {
                    return String(c.superCategoryId ?? '') === superCategoryFilter;
                  }
                  if (sectionFilter !== 'all') {
                    return c.section === sectionFilter;
                  }
                  return true;
                })
                .map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
            </select>
            {categoryFilter !== 'all' && (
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
              aria-label="Filter by status"
              className={`w-[140px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                statusFilter !== 'all'
              )}`}
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            {statusFilter !== 'all' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600"
              />
            )}
          </div>

          <div className="relative shrink-0">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              aria-label="Filter by tier"
              className={`w-[125px] truncate rounded-lg border px-3 py-2 text-xs shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 ${filterSelectCls(
                tierFilter !== 'all'
              )}`}
            >
              <option value="all">All Tiers</option>
              <option value="free">Free</option>
              <option value="premium">Premium</option>
            </select>
            {tierFilter !== 'all' && (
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

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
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
              <th className="px-4 py-3">Template Name</th>
              <th className="px-4 py-3">Design Code</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Dimensions</th>
              <th className="px-4 py-3">Tier / Price</th>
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
              items.map((tpl) => {
                const tplDesignCode = getTemplateDesignCode(tpl);
                return (
                  <tr key={tpl.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {tpl.previewUrl ? (
                          <img
                            src={tpl.previewUrl}
                            alt={tpl.title}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-[10px] text-slate-400">
                            No img
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-900">
                            {tpl.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {tpl.downloadsCount} downloads
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {tplDesignCode ? (
                        <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-indigo-800">
                          {tplDesignCode}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {tpl.categoryName ? (
                        <div className="space-y-0.5">
                          <div className="text-sm font-medium text-slate-800">
                            {tpl.categoryName}
                          </div>
                          {(tpl.section || tpl.superCategoryName) && (
                            <div className="text-[11px] text-slate-400">
                              {[
                                tpl.section
                                  ? tpl.section.charAt(0).toUpperCase() + tpl.section.slice(1)
                                  : null,
                                tpl.superCategoryName,
                              ]
                                .filter(Boolean)
                                .join(' › ')}
                            </div>
                          )}
                        </div>
                      ) : (
                        'Uncategorized'
                      )}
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
                    <td className="px-4 py-3">
                      <select
                        value={tpl.status}
                        onChange={(e) =>
                          void handleStatus(
                            tpl.id,
                            e.target.value as 'published' | 'draft' | 'archived'
                          )
                        }
                        aria-label={`Change status for ${tpl.title}`}
                        className={`w-[116px] cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-100 ${tpl.status === 'published'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : tpl.status === 'draft'
                            ? 'border-amber-200 bg-amber-50 text-amber-700'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                      >
                        <option value="published" className="bg-white text-slate-800">
                          Published
                        </option>
                        <option value="draft" className="bg-white text-slate-800">
                          Draft
                        </option>
                        <option value="archived" className="bg-white text-slate-800">
                          Archived
                        </option>
                      </select>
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
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {wizardOpen && (
        <TemplateUploadWizard
          superCategories={superCategories}
          categories={categories}
          onClose={() => {
            setWizardOpenFlag(false);
            setWizardOpen(false);
          }}
          onSaved={async (msg) => {
            showToast(msg);
            await load();
          }}
        />
      )}

      {editingWizardGroup && (
        <TemplateUploadWizard
          superCategories={superCategories}
          categories={categories}
          initialTemplates={editingWizardGroup.templates}
          initialActiveTemplateId={editingWizardGroup.activeId}
          onClose={() => {
            setEditingWizardGroup(null);
            if ((window.history.state as { wishyEditOpen?: boolean } | null)?.wishyEditOpen) {
              window.history.back();
            }
          }}
          onSaved={async (msg) => {
            showToast(msg);
            await load();
          }}
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {editing ? 'Edit Template' : 'Upload Template'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Drop a JPEG, PNG, or PDF file to preview and publish.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body: Left Upload Form + Right Big Live Preview */}
            <div className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
              {/* Left Column: Drag & Drop + Minimal Metadata */}
              <div className="flex flex-col gap-4 lg:col-span-5">
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Design Code <span className="font-normal text-slate-400">(Auto-generated unique ID)</span>
                  </label>
                  <input
                    readOnly
                    value={designCode || 'Will auto-generate on save'}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-bold tracking-wider text-indigo-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Template Name <span className="font-normal text-slate-400">(What it says)</span>
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Welcome to our New Home"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Category
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Tier
                    </label>
                    <select
                      value={tier}
                      onChange={(e) =>
                        setTier(e.target.value as 'free' | 'premium')
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="free">Free</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>
                </div>

                {tier === 'premium' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Price (USD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={priceDollars}
                      onChange={(e) => setPriceDollars(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                )}

                {/* Drag & Drop File Box */}
                <div className="flex flex-1 flex-col">
                  <label className="block text-xs font-medium text-slate-700">
                    Upload File
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDropFile}
                    className={`mt-1.5 flex flex-1 min-h-[220px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${isDragging
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30'
                      }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200">
                      <Upload className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-800">
                      {uploading
                        ? 'Uploading file…'
                        : 'Drag & drop your file here'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      or click below to choose from your computer
                    </p>

                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {['JPEG', 'PNG', 'PDF', 'SVG'].map((fmt) => (
                        <span
                          key={fmt}
                          className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-semibold text-slate-600"
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>

                    <label className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {previewUrl || originalAssetUrl
                          ? 'Replace File'
                          : 'Choose File'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf,.jpg,.jpeg,.png,.pdf,.svg"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void processTemplateFile(f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Max file size: 15 MB
                    </p>
                  </div>

                  {/* Live Automation Status & Auto-Detected Categories */}
                  {analyzing && (
                    <div className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2.5">
                      <div className="flex items-center justify-between text-[11.5px] font-semibold text-indigo-800">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                          {analyzeStatus || 'Analyzing image…'}
                        </span>
                        <span>{analyzeProgress}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-indigo-200/70">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                          style={{ width: `${analyzeProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {!analyzing && autoPrimarySuper && (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-emerald-800">
                          <Sparkles className="h-3.5 w-3.5" />
                          Auto-assigned categories
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          {autoLineCount} editable text lines
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[10.5px] font-semibold text-white">
                          {autoPrimarySuper} › {autoPrimarySub}
                        </span>
                        {autoExtraCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setAutoExtraCategories((prev) =>
                                prev.filter((item) => item !== cat)
                              )
                            }
                            title="Click to remove related category"
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[10.5px] font-medium text-emerald-800 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <span>+{cat}</span>
                            <X className="h-2.5 w-2.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Selected file summary strip */}
                  {(previewUrl || originalAssetUrl) && (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {uploadedFileType === 'application/pdf' ||
                          (originalAssetUrl || previewUrl)
                            .toLowerCase()
                            .endsWith('.pdf') ? (
                          <FileText className="h-4 w-4 shrink-0 text-red-500" />
                        ) : (
                          <ImageIcon className="h-4 w-4 shrink-0 text-indigo-600" />
                        )}
                        <span className="truncate text-xs font-medium text-slate-700">
                          {uploadedFileName || 'Uploaded template file'}
                        </span>
                        {uploadedFileSize > 0 && (
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {(uploadedFileSize / 1024 / 1024).toFixed(2)} MB
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewUrl('');
                          setOriginalAssetUrl('');
                          setUploadedFileName('');
                          setUploadedFileSize(0);
                          setUploadedFileType('');
                        }}
                        title="Remove file"
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Big Live File Preview */}
              <div className="flex flex-col lg:col-span-7">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700">
                    File Preview
                  </span>
                  {(previewUrl || originalAssetUrl) && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {width} × {height} px
                    </span>
                  )}
                </div>

                <div className="flex min-h-[380px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100/80 p-4 sm:min-h-[450px]">
                  {!(previewUrl || originalAssetUrl) ? (
                    <div className="flex flex-col items-center text-center text-slate-400">
                      <ImageIcon className="h-12 w-12 stroke-[1.4]" />
                      <p className="mt-2 text-sm font-medium text-slate-500">
                        Your file preview will appear here
                      </p>
                      <p className="mt-0.5 text-xs">
                        Supports JPEG, PNG, PDF &amp; SVG
                      </p>
                    </div>
                  ) : uploadedFileType === 'application/pdf' ||
                    (originalAssetUrl || previewUrl)
                      .toLowerCase()
                      .endsWith('.pdf') ? (
                    <iframe
                      src={originalAssetUrl || previewUrl}
                      title="PDF template preview"
                      className="h-[460px] w-full rounded-lg border border-slate-200 bg-white shadow-sm"
                    />
                  ) : (
                    <img
                      src={previewUrl || originalAssetUrl}
                      alt={title || 'Template preview'}
                      className="max-h-[460px] w-auto max-w-full rounded-lg object-contain shadow-md"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Footer: Draft, Publish & Cancel */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void saveWithStatus('draft')}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
              >
                {saving && status === 'draft' ? 'Saving…' : 'Draft'}
              </button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void saveWithStatus('published')}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving && status === 'published' ? 'Publishing…' : 'Publish'}
              </button>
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

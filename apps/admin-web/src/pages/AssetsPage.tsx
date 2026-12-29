import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Archive, CheckCircle2, Layers, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest, uploadFile } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { FontUploadModal } from '../components/FontUploadModal';
import { getFontExtension, loadRemoteFontPreview } from '../utils/parseFontFile';
import {
  classifyFontStyle,
  FONT_FILTER_TABS,
  FONT_STYLE_LABELS,
  isBestFont,
  isPaidFont,
  type FontFilterTab,
  type FontStyleCategory,
} from '../utils/fontCatalogMeta';

interface FontItem {
  id: number;
  name: string;
  family: string;
  style: string;
  weight: string;
  fileUrl: string;
  license: string;
  status: string;
}

interface MediaAssetItem {
  id: number;
  name: string;
  type: 'sticker' | 'illustration' | 'background' | 'decorative';
  fileUrl: string;
  mimeType: string;
  license: string;
  usageRestrictions: string;
  status: string;
}

const STYLE_BADGE_CLASSES: Record<FontStyleCategory, string> = {
  calligraphy: 'bg-violet-50 text-violet-700 ring-violet-200',
  cursive: 'bg-pink-50 text-pink-700 ring-pink-200',
  serif: 'bg-amber-50 text-amber-800 ring-amber-200',
  sans: 'bg-sky-50 text-sky-700 ring-sky-200',
  display: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
};

function resolveFontPreviewUrl(fileUrl: string): string {
  if (!fileUrl) return '';
  if (/^https?:\/\//i.test(fileUrl) || fileUrl.startsWith('data:')) return fileUrl;
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  if (fileUrl.startsWith('/fonts/')) {
    return `${base.replace(/\/$/, '')}${fileUrl}`;
  }
  return fileUrl;
}

/** Lazy-loads FontFace only when a row enters the viewport (keeps 500+ fonts fast). */
function LazyFontPreview({ font }: { font: FontItem }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      void loadRemoteFontPreview(font.family, resolveFontPreviewUrl(font.fileUrl));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void loadRemoteFontPreview(font.family, resolveFontPreviewUrl(font.fileUrl));
          io.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [font.family, font.fileUrl]);

  return (
    <span
      ref={ref}
      className="text-lg text-slate-800"
      style={{
        fontFamily: `"${font.family}", sans-serif`,
        fontWeight: Number(font.weight) || 400,
        fontStyle: font.style === 'italic' ? 'italic' : 'normal',
      }}
    >
      Aa Bb Wishy
    </span>
  );
}

export function AssetsPage({ globalSearch }: { globalSearch: string }) {
  const [tab, setTab] = useState<'assets' | 'fonts'>('assets');
  const [fontFilter, setFontFilter] = useState<FontFilterTab>('all');
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [fonts, setFonts] = useState<FontItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [fontModalMode, setFontModalMode] = useState<'single' | 'bulk' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Asset form
  const [name, setName] = useState('');
  const [assetType, setAssetType] = useState<
    'sticker' | 'illustration' | 'background' | 'decorative'
  >('sticker');
  const [fileUrl, setFileUrl] = useState('');
  const [mimeType, setMimeType] = useState('image/png');
  const [license, setLicense] = useState('Commercial Standard');
  const [usageRestrictions, setUsageRestrictions] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = globalSearch ? `?search=${encodeURIComponent(globalSearch)}` : '';
      const [aRes, fRes] = await Promise.all([
        apiRequest<MediaAssetItem[]>(`/api/admin/assets${q}`),
        apiRequest<FontItem[]>(`/api/admin/fonts${q}`),
      ]);
      setAssets(aRes.data);
      setFonts(fRes.data);
    } finally {
      setLoading(false);
    }
  }, [globalSearch]);

  // Compute style counts across all loaded fonts
  const fontCategoryCounts = useMemo(() => {
    const counts: Record<FontFilterTab, number> = {
      best: 0,
      all: fonts.length,
      calligraphy: 0,
      cursive: 0,
      serif: 0,
      sans: 0,
      display: 0,
    };
    for (const f of fonts) {
      const style = classifyFontStyle(f.family);
      counts[style]++;
      if (isBestFont(f.family)) counts.best++;
    }
    return counts;
  }, [fonts]);

  // Filtered fonts split cleanly into Organic (free/open) & Paid (commercial) rows
  const { organicFonts, paidFonts } = useMemo(() => {
    const filtered = fonts.filter((f) => {
      if (fontFilter === 'all') return true;
      if (fontFilter === 'best') return isBestFont(f.family);
      return classifyFontStyle(f.family) === fontFilter;
    });
    const organic: FontItem[] = [];
    const paid: FontItem[] = [];
    for (const f of filtered) {
      if (isPaidFont(f.license)) paid.push(f);
      else organic.push(f);
    }
    return { organicFonts: organic, paidFonts: paid };
  }, [fonts, fontFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  async function handleSaveAsset(e: FormEvent) {
    e.preventDefault();
    await apiRequest('/api/admin/assets', {
      method: 'POST',
      body: JSON.stringify({
        name,
        type: assetType,
        fileUrl,
        mimeType,
        license,
        usageRestrictions,
        status: 'published',
      }),
    });
    setAssetModalOpen(false);
    setToast(`Media asset "${name}" uploaded.`);
    await load();
  }

  async function toggleStatus(
    kind: 'assets' | 'fonts',
    id: number,
    status: 'published' | 'archived'
  ) {
    await apiRequest(`/api/admin/${kind}/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  }

  async function handleDeleteFont(font: FontItem) {
    if (!window.confirm(`Delete font "${font.name}"?`)) return;
    await apiRequest(`/api/admin/fonts/${font.id}`, { method: 'DELETE' });
    setToast(`Deleted font "${font.name}".`);
    await load();
  }

  const renderFontRow = (f: FontItem) => {
    const ext = getFontExtension(f.fileUrl).toUpperCase();
    const styleCat = classifyFontStyle(f.family);
    const paid = isPaidFont(f.license);
    return (
      <tr key={f.id} className="hover:bg-slate-50/60">
        <td className="px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-slate-900">{f.name}</span>
            {ext && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                {ext}
              </span>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${STYLE_BADGE_CLASSES[styleCat]}`}
            >
              {FONT_STYLE_LABELS[styleCat]}
            </span>
            {paid && (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-300">
                Paid
              </span>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <LazyFontPreview font={f} />
        </td>
        <td className="px-4 py-3 text-xs text-slate-600">
          {f.family} · {f.weight} · <span className="capitalize">{f.style}</span>
        </td>
        <td className="px-4 py-3 text-xs text-slate-500">{f.license || '—'}</td>
        <td className="px-4 py-3">
          <StatusBadge status={f.status} />
        </td>
        <td className="px-4 py-3 text-right">
          <div className="inline-flex gap-1">
            {f.status !== 'published' && (
              <button
                type="button"
                onClick={() => void toggleStatus('fonts', f.id, 'published')}
                title="Publish"
                className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
            )}
            {f.status !== 'archived' && (
              <button
                type="button"
                onClick={() => void toggleStatus('fonts', f.id, 'archived')}
                title="Archive"
                className="rounded p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <Archive className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleDeleteFont(f)}
              title="Delete font"
              className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('assets')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              tab === 'assets'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Media Assets ({assets.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('fonts')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              tab === 'fonts'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Fonts ({fonts.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === 'assets' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setTab('fonts');
                  setFontModalMode('bulk');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Layers className="h-4 w-4 text-indigo-600" />
                Bulk Upload Fonts
              </button>
              <button
                type="button"
                onClick={() => {
                  setName('');
                  setFileUrl('');
                  setAssetModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Upload Asset
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setFontModalMode('single')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
                Single Upload
              </button>
              <button
                type="button"
                onClick={() => setFontModalMode('bulk')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Layers className="h-4 w-4" />
                Bulk Upload
              </button>
            </>
          )}
        </div>
      </div>

      {/* Font Style Category Pills (Best, All, Calligraphy, Cursive, Serif, Sans, Display) */}
      {tab === 'fonts' && (
        <div
          className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs"
          role="tablist"
          aria-label="Font style categories"
        >
          {FONT_FILTER_TABS.map((item) => {
            const active = fontFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFontFilter(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-violet-400 bg-violet-50 text-violet-700 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    active ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {fontCategoryCounts[item.id]}
                </span>
              </button>
            );
          })}
          <div className="ml-auto flex items-center gap-3 text-[11px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Organic ({organicFonts.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Paid ({paidFonts.length})
            </span>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              {tab === 'fonts' && <th className="px-4 py-3">Preview</th>}
              <th className="px-4 py-3">
                {tab === 'assets' ? 'Type' : 'Family / Weight / Style'}
              </th>
              <th className="px-4 py-3">License</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan={tab === 'fonts' ? 6 : 5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Loading...
                </td>
              </tr>
            ) : tab === 'assets' ? (
              assets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-400">
                    No media assets uploaded yet.
                  </td>
                </tr>
              ) : (
                assets.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-medium text-slate-900">{a.name}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">{a.type}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{a.license}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        {a.status !== 'published' && (
                          <button
                            type="button"
                            onClick={() => void toggleStatus('assets', a.id, 'published')}
                            className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {a.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => void toggleStatus('assets', a.id, 'archived')}
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-100"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )
            ) : organicFonts.length === 0 && paidFonts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-400">
                  No fonts match this category yet. Use <strong>Single Upload</strong> or{' '}
                  <strong>Bulk Upload</strong> to add fonts.
                </td>
              </tr>
            ) : (
              <>
                {/* Section 1: Organic / Free Fonts */}
                <tr className="bg-emerald-50/60">
                  <td colSpan={6} className="px-4 py-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                          Organic Fonts
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {organicFonts.length}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-emerald-700/80">
                        Free &amp; open-source (SIL OFL / Apache / Google Fonts)
                      </span>
                    </div>
                  </td>
                </tr>
                {organicFonts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-5 text-center text-xs text-slate-400">
                      No organic fonts in this category.
                    </td>
                  </tr>
                ) : (
                  organicFonts.map(renderFontRow)
                )}

                {/* Section 2: Paid / Commercial Fonts */}
                <tr className="border-t-2 border-amber-200 bg-amber-50/70">
                  <td colSpan={6} className="px-4 py-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                          Paid Fonts
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          {paidFonts.length}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-amber-800/80">
                        Commercial / proprietary licensed fonts
                      </span>
                    </div>
                  </td>
                </tr>
                {paidFonts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-5 text-center text-xs text-slate-400">
                      No paid fonts uploaded yet. Upload commercial fonts via{' '}
                      <strong>Single Upload</strong> or <strong>Bulk Upload</strong> with a paid
                      license label (e.g. &ldquo;Commercial License&rdquo; or &ldquo;Paid&rdquo;).
                    </td>
                  </tr>
                ) : (
                  paidFonts.map(renderFontRow)
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      {fontModalMode && (
        <FontUploadModal
          initialMode={fontModalMode}
          existingFonts={fonts}
          onClose={() => setFontModalMode(null)}
          onSuccess={async (message) => {
            setToast(message);
            setTab('fonts');
            await load();
          }}
        />
      )}

      {assetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSaveAsset}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-base font-semibold text-slate-900">Upload Media Asset</h2>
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
              <label className="block text-xs font-medium text-slate-700">Type</label>
              <select
                value={assetType}
                onChange={(e) =>
                  setAssetType(
                    e.target.value as 'sticker' | 'illustration' | 'background' | 'decorative'
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="sticker">Sticker</option>
                <option value="illustration">Illustration</option>
                <option value="background">Background</option>
                <option value="decorative">Decorative</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">File</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  required
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="Upload file..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const res = await uploadFile(f, 'assets');
                        setFileUrl(res.url);
                        setMimeType(res.mimeType);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">License</label>
              <input
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Usage Restrictions
              </label>
              <input
                value={usageRestrictions}
                onChange={(e) => setUsageRestrictions(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssetModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

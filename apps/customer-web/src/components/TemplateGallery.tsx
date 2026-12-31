import { useEffect, useState } from 'react';

interface PublicSuperCategory {
  id: number;
  name: string;
  slug: string;
}

interface PublicCategory {
  id: number;
  superCategoryId: number | null;
  name: string;
  slug: string;
}

interface PublicTemplate {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryId: number | null;
  categoryName: string | null;
  superCategoryId: number | null;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : (
      (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
        ?.PUBLIC_API_URL ?? 'http://localhost:8787'
    ).replace(/\/+$/, '');

export function TemplateGallery() {
  const [superCategories, setSuperCategories] = useState<PublicSuperCategory[]>([]);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [selectedSuperId, setSelectedSuperId] = useState<number | 'all'>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/api/public/super-categories`).then((r) => r.json()),
      fetch(`${API_BASE}/api/public/categories`).then((r) => r.json()),
      fetch(`${API_BASE}/api/public/templates`).then((r) => r.json()),
    ])
      .then(
        ([superJson, catJson, tplJson]: [
          { success: boolean; data?: PublicSuperCategory[] },
          { success: boolean; data?: PublicCategory[] },
          { success: boolean; data?: PublicTemplate[] },
        ]) => {
          if (superJson.success && superJson.data) setSuperCategories(superJson.data);
          if (catJson.success && catJson.data) setCategories(catJson.data);
          if (tplJson.success && tplJson.data) setTemplates(tplJson.data);
        }
      )
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mt-8 text-sm text-slate-500">Loading templates...</div>
    );
  }

  const visibleCategories =
    selectedSuperId === 'all'
      ? categories
      : categories.filter((c) => c.superCategoryId === selectedSuperId);

  const filteredTemplates = templates.filter((t) => {
    if (selectedSuperId !== 'all' && t.superCategoryId !== selectedSuperId) {
      return false;
    }
    if (selectedCategoryId !== 'all' && t.categoryId !== selectedCategoryId) {
      return false;
    }
    return true;
  });

  return (
    <section className="mt-10 space-y-6">
      {superCategories.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Super Categories
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedSuperId('all');
                setSelectedCategoryId('all');
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedSuperId === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All
            </button>
            {superCategories.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedSuperId(sc.id);
                  setSelectedCategoryId('all');
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selectedSuperId === sc.id
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {sc.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {visibleCategories.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Categories
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedCategoryId === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All
            </button>
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selectedCategoryId === cat.id
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Published Templates
        </h2>

        {filteredTemplates.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No published templates found in this selection.
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full bg-slate-100">
                  {tpl.previewUrl ? (
                    <img
                      src={tpl.previewUrl}
                      alt={tpl.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                      No preview image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {tpl.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        tpl.tier === 'free'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {tpl.tier === 'free'
                        ? 'Free'
                        : `$${(tpl.priceCents / 100).toFixed(2)}`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {tpl.categoryName ?? 'Uncategorized'} · {tpl.width}×{tpl.height}
                  </p>
                  <a
                    href={
                      tpl.slug === 'digitelixx-brand-banner'
                        ? '/digitelixx-editable.html'
                        : `/editor?templateId=${tpl.id}`
                    }
                    className="mt-3 block w-full rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Customize Template
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

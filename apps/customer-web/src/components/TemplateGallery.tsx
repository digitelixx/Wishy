import { useEffect, useState } from 'react';

interface PublicTemplate {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryName: string | null;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE =
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787';

export function TemplateGallery() {
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/public/templates`)
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PublicTemplate[] }) => {
        if (json.success && json.data) {
          setTemplates(json.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mt-8 text-sm text-slate-500">Loading templates...</div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No published templates yet. Upload and publish a template in the Admin Panel to see it here.
      </div>
    );
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-slate-900">
        Published Templates
      </h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((tpl) => (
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
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

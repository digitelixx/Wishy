import React, { useEffect, useState } from 'react';
import { API_BASE, getCustomerToken } from '../lib/auth';
import { findWeddingVectorTemplate } from '../data/weddingVectorTemplates';
import { WeddingVectorThumbnail } from './WeddingVectorThumbnail';

interface SavedDesign {
  id: number;
  templateId: number;
  title: string;
  designJson?: string;
  previewUrl: string | null;
  templateTitle: string | null;
  templateThumbnail: string | null;
  updatedAt: string;
}

function getVectorId(designJson?: string): string | null {
  if (!designJson) return null;
  try {
    const parsed = JSON.parse(designJson) as { vectorId?: string | null };
    return parsed.vectorId ?? null;
  } catch {
    return null;
  }
}

export const MyWorkApp: React.FC = () => {
  const [designs, setDesigns] = useState<SavedDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDesigns = async () => {
    const token = getCustomerToken();
    if (!token) {
      window.location.replace('/login?redirect=/my-work');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/designs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        window.location.replace('/login?redirect=/my-work');
        return;
      }
      const json = (await res.json()) as {
        success?: boolean;
        data?: { designs?: SavedDesign[] };
        error?: { message?: string };
      };
      if (!res.ok || !json.success) {
        setError(json.error?.message || 'Could not load your saved work.');
        return;
      }
      setDesigns(json.data?.designs ?? []);
    } catch {
      setError('Network error while loading your saved work.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDesigns();
  }, []);

  const handleDelete = async (id: number) => {
    const token = getCustomerToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/designs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setDesigns((prev) => prev.filter((d) => d.id !== id));
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 min-h-[70vh]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Work</h1>
          <p className="text-sm text-slate-500 mt-1">
            All your saved & customized templates
          </p>
        </div>
        <a
          href="/templates"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition"
        >
          Browse Templates
        </a>
      </div>

      {loading && (
        <div className="text-center py-16 text-slate-500 text-sm">
          Loading your saved designs...
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && designs.length === 0 && (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-slate-600 font-medium">No saved designs yet.</p>
          <p className="text-slate-400 text-sm mt-1">
            Customize any template and click Save to see it here.
          </p>
          <a
            href="/templates"
            className="inline-block mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Explore Templates
          </a>
        </div>
      )}

      {!loading && designs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.map((d) => {
            const thumb = d.previewUrl || d.templateThumbnail;
            const vectorId = getVectorId(d.designJson);
            const vectorTpl = vectorId ? findWeddingVectorTemplate(vectorId) : undefined;
            const editHref = vectorId
              ? `/editor?vectorId=${encodeURIComponent(vectorId)}&designId=${d.id}`
              : `/editor?templateId=${d.templateId}&designId=${d.id}`;
            return (
              <div
                key={d.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={d.title}
                      className="w-full h-full object-cover"
                    />
                  ) : vectorTpl ? (
                    <div className="w-full h-full flex items-center justify-center p-2">
                      <WeddingVectorThumbnail template={vectorTpl} />
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">No Preview</span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 truncate">
                      {d.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Updated {new Date(d.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <a
                      href={editHref}
                      className="flex-1 text-center rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
                    >
                      Continue Editing
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(d.id)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

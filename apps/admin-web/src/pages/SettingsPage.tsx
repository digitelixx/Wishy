import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest } from '../services/api';

interface WebsiteSettings {
  siteName: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialLinksJson: string;
  seoTitle: string;
  seoDescription: string;
}

export function SettingsPage() {
  const [form, setForm] = useState<WebsiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<WebsiteSettings>('/api/admin/settings').then((res) =>
      setForm(res.data)
    );
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await apiRequest<WebsiteSettings>('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setForm(res.data);
      setSavedMsg('Settings saved successfully.');
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return <div className="text-sm text-slate-500">Loading settings...</div>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
    >
      <h2 className="text-base font-semibold text-slate-900">
        Website Settings
      </h2>

      {savedMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {savedMsg}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700">
          Website Name
        </label>
        <input
          required
          value={form.siteName}
          onChange={(e) => setForm({ ...form, siteName: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Contact Email
          </label>
          <input
            type="email"
            value={form.contactEmail ?? ''}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Contact Phone
          </label>
          <input
            value={form.contactPhone ?? ''}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">
          SEO Default Title
        </label>
        <input
          value={form.seoTitle ?? ''}
          onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">
          SEO Default Description
        </label>
        <textarea
          rows={2}
          value={form.seoDescription ?? ''}
          onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}

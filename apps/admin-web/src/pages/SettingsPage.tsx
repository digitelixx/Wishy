import { useEffect, useState, type FormEvent } from 'react';
import { Upload } from 'lucide-react';
import { apiRequest, uploadFile } from '../services/api';
import { useToast } from '../components/Toast';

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
  const { showToast } = useToast();
  const [form, setForm] = useState<WebsiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<WebsiteSettings>('/api/admin/settings').then((res) =>
      setForm(res.data)
    );
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await apiRequest<WebsiteSettings>('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setForm(res.data);
      showToast('Website settings saved');
    } catch {
      showToast('Failed to save settings', 'error');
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
            Logo
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              value={form.logoUrl ?? ''}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="Upload or paste URL"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const res = await uploadFile(f, 'settings');
                    setForm({ ...form, logoUrl: res.url });
                  }
                }}
              />
            </label>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Favicon
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              value={form.faviconUrl ?? ''}
              onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
              placeholder="Upload or paste URL"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const res = await uploadFile(f, 'settings');
                    setForm({ ...form, faviconUrl: res.url });
                  }
                }}
              />
            </label>
          </div>
        </div>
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
          Social Links (JSON)
        </label>
        <input
          value={form.socialLinksJson ?? '{}'}
          onChange={(e) =>
            setForm({ ...form, socialLinksJson: e.target.value })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
        />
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

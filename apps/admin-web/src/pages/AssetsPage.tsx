import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Archive, CheckCircle2, Plus, Upload } from 'lucide-react';
import { apiRequest, uploadFile } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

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

export function AssetsPage({ globalSearch }: { globalSearch: string }) {
  const [tab, setTab] = useState<'assets' | 'fonts'>('assets');
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [fonts, setFonts] = useState<FontItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Asset form
  const [name, setName] = useState('');
  const [assetType, setAssetType] = useState<
    'sticker' | 'illustration' | 'background' | 'decorative'
  >('sticker');
  const [fileUrl, setFileUrl] = useState('');
  const [mimeType, setMimeType] = useState('image/png');
  const [license, setLicense] = useState('Commercial Standard');
  const [usageRestrictions, setUsageRestrictions] = useState('');

  // Font form
  const [fontFamily, setFontFamily] = useState('');
  const [fontWeight, setFontWeight] = useState('400');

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

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (tab === 'assets') {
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
    } else {
      await apiRequest('/api/admin/fonts', {
        method: 'POST',
        body: JSON.stringify({
          name,
          family: fontFamily || name,
          weight: fontWeight,
          style: 'normal',
          fileUrl,
          license,
          status: 'published',
        }),
      });
    }
    setModalOpen(false);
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('assets')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium ${
              tab === 'assets'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600'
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
                : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            Fonts ({fonts.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setName('');
            setFileUrl('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Upload {tab === 'assets' ? 'Asset' : 'Font'}
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">{tab === 'assets' ? 'Type' : 'Family / Weight'}</th>
              <th className="px-4 py-3">License</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : tab === 'assets' ? (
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
            ) : (
              fonts.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-medium text-slate-900">{f.name}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {f.family} ({f.weight})
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{f.license}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={f.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      {f.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => void toggleStatus('fonts', f.id, 'published')}
                          className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {f.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => void toggleStatus('fonts', f.id, 'archived')}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100"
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
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">
              Upload {tab === 'assets' ? 'Media Asset' : 'Font'}
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-700">Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {tab === 'assets' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700">Type</label>
                <select
                  value={assetType}
                  onChange={(e) =>
                    setAssetType(
                      e.target.value as
                        | 'sticker'
                        | 'illustration'
                        | 'background'
                        | 'decorative'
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
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Font Family
                  </label>
                  <input
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Weight
                  </label>
                  <input
                    value={fontWeight}
                    onChange={(e) => setFontWeight(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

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
                        const res = await uploadFile(f, tab);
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

            {tab === 'assets' && (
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
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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

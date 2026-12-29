import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  Layers,
  Loader2,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { apiRequest, uploadFile } from '../services/api';
import {
  FONT_WEIGHT_OPTIONS,
  formatBytes,
  getFontExtension,
  loadFontPreviewFromFile,
  parseFontFilename,
  validateFontFile,
} from '../utils/parseFontFile';

export interface ExistingFontRef {
  id: number;
  name: string;
  family: string;
  weight: string;
  style: string;
}

interface BulkFontItem {
  id: string;
  file: File;
  fileKey: string;
  ext: string;
  name: string;
  family: string;
  weight: string;
  style: 'normal' | 'italic';
  license: string;
  selected: boolean;
  previewFamily: string | null;
  status: 'ready' | 'invalid' | 'uploading' | 'saved' | 'error';
  error: string | null;
  isDuplicate: boolean;
}

interface FontUploadModalProps {
  initialMode: 'single' | 'bulk';
  existingFonts: ExistingFontRef[];
  onClose: () => void;
  onSuccess: (message: string) => Promise<void> | void;
}

const DEFAULT_SAMPLE_TEXT = 'Welcome to our New Home';

function makeFileKey(file: File): string {
  return `${file.name}::${file.size}::${file.lastModified}`;
}

export function FontUploadModal({
  initialMode,
  existingFonts,
  onClose,
  onSuccess,
}: FontUploadModalProps) {
  const [mode, setMode] = useState<'single' | 'bulk'>(initialMode);
  const [dragActive, setDragActive] = useState(false);

  // Shared default license & status for bulk
  const [defaultLicense, setDefaultLicense] = useState('SIL OFL / Commercial Standard');
  const [bulkStatus, setBulkStatus] = useState<'published' | 'draft'>('published');

  // Single upload state
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [singlePreviewFamily, setSinglePreviewFamily] = useState<string | null>(null);
  const [singleName, setSingleName] = useState('');
  const [singleFamily, setSingleFamily] = useState('');
  const [singleWeight, setSingleWeight] = useState('400');
  const [singleStyle, setSingleStyle] = useState<'normal' | 'italic'>('normal');
  const [singleLicense, setSingleLicense] = useState('SIL OFL / Commercial Standard');
  const [singleSampleText, setSingleSampleText] = useState(DEFAULT_SAMPLE_TEXT);
  const [singleError, setSingleError] = useState<string | null>(null);
  const [singleSubmitting, setSingleSubmitting] = useState<'draft' | 'published' | null>(null);

  // Bulk upload state
  const [items, setItems] = useState<BulkFontItem[]>([]);
  const [skippedNote, setSkippedNote] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    done: number;
    total: number;
    saved: number;
  } | null>(null);
  const [bulkBanner, setBulkBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  const singleInputRef = useRef<HTMLInputElement>(null);
  const bulkFilesInputRef = useRef<HTMLInputElement>(null);
  const bulkFolderInputRef = useRef<HTMLInputElement>(null);
  const itemCounterRef = useRef(0);

  const existingSignatureSet = useMemo(() => {
    const set = new Set<string>();
    for (const f of existingFonts) {
      set.add(`${f.family.trim().toLowerCase()}|${f.weight.trim()}|${f.style.trim().toLowerCase()}`);
    }
    return set;
  }, [existingFonts]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !bulkBusy && !singleSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [bulkBusy, singleSubmitting, onClose]);

  const handleSelectSingleFile = useCallback(async (file: File) => {
    const validationError = validateFontFile(file);
    if (validationError) {
      setSingleError(validationError);
      return;
    }
    setSingleError(null);
    setSingleFile(file);
    const meta = parseFontFilename(file.name);
    setSingleName(meta.name);
    setSingleFamily(meta.family);
    setSingleWeight(meta.weight);
    setSingleStyle(meta.style);
    setSinglePreviewFamily(null);

    const loadedFamily = await loadFontPreviewFromFile(file);
    setSinglePreviewFamily(loadedFamily);
  }, []);

  const addBulkFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      setBulkBanner(null);
      let skippedCount = 0;
      const newItems: BulkFontItem[] = [];

      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.fileKey));
        for (const file of incoming) {
          const ext = getFontExtension(file.name);
          const isFontExt = ['ttf', 'otf', 'woff', 'woff2'].includes(ext);
          if (!isFontExt) {
            skippedCount += 1;
            continue;
          }
          const key = makeFileKey(file);
          if (seen.has(key)) {
            continue;
          }
          seen.add(key);

          const validationError = validateFontFile(file);
          const meta = parseFontFilename(file.name);
          const sig = `${meta.family.trim().toLowerCase()}|${meta.weight}|${meta.style}`;
          const isDuplicate = existingSignatureSet.has(sig);

          newItems.push({
            id: `font-${Date.now()}-${++itemCounterRef.current}`,
            file,
            fileKey: key,
            ext: meta.ext.toUpperCase(),
            name: meta.name,
            family: meta.family,
            weight: meta.weight,
            style: meta.style,
            license: defaultLicense,
            selected: !validationError && !isDuplicate,
            previewFamily: null,
            status: validationError ? 'invalid' : 'ready',
            error: validationError,
            isDuplicate,
          });
        }
        return [...prev, ...newItems];
      });

      if (skippedCount > 0) {
        setSkippedNote(
          `Skipped ${skippedCount} non-font file${skippedCount === 1 ? '' : 's'} (only TTF, OTF, WOFF, WOFF2 supported).`
        );
      } else {
        setSkippedNote(null);
      }

      // Load live FontFace previews for newly staged valid files in small batches
      const validNew = newItems.filter((item) => item.status === 'ready');
      const batchSize = 6;
      for (let i = 0; i < validNew.length; i += batchSize) {
        const slice = validNew.slice(i, i + batchSize);
        const results = await Promise.all(
          slice.map(async (item) => ({
            id: item.id,
            previewFamily: await loadFontPreviewFromFile(item.file),
          }))
        );
        setItems((prev) =>
          prev.map((row) => {
            const match = results.find((r) => r.id === row.id);
            return match?.previewFamily ? { ...row, previewFamily: match.previewFamily } : row;
          })
        );
      }
    },
    [defaultLicense, existingSignatureSet]
  );

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (bulkBusy || singleSubmitting) return;
    if (e.dataTransfer.files.length === 0) return;
    if (mode === 'single') {
      const first = e.dataTransfer.files[0];
      if (first) void handleSelectSingleFile(first);
    } else {
      void addBulkFiles(e.dataTransfer.files);
    }
  };

  const handleSingleSubmit = async (targetStatus: 'draft' | 'published') => {
    if (!singleFile) {
      setSingleError('Please choose a font file first.');
      return;
    }
    const cleanName = singleName.trim();
    const cleanFamily = singleFamily.trim() || cleanName;
    if (!cleanName) {
      setSingleError('Font name is required.');
      return;
    }

    setSingleError(null);
    setSingleSubmitting(targetStatus);
    try {
      const uploaded = await uploadFile(singleFile, 'fonts');
      await apiRequest('/api/admin/fonts', {
        method: 'POST',
        body: JSON.stringify({
          name: cleanName,
          family: cleanFamily,
          weight: singleWeight,
          style: singleStyle,
          fileUrl: uploaded.url,
          license: singleLicense.trim(),
          status: targetStatus,
        }),
      });
      await onSuccess(
        `Font "${cleanName}" ${targetStatus === 'published' ? 'published' : 'saved as draft'}.`
      );
      onClose();
    } catch (err) {
      setSingleError(err instanceof Error ? err.message : 'Failed to upload font.');
    } finally {
      setSingleSubmitting(null);
    }
  };

  const updateItem = (id: string, patch: Partial<BulkFontItem>) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const next = { ...row, ...patch };
        const sig = `${next.family.trim().toLowerCase()}|${next.weight}|${next.style}`;
        next.isDuplicate = existingSignatureSet.has(sig);
        return next;
      })
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((row) => row.id !== id));
  };

  const applyLicenseToAll = () => {
    setItems((prev) =>
      prev.map((row) => (row.status === 'saved' ? row : { ...row, license: defaultLicense }))
    );
  };

  const readySelectedItems = items.filter(
    (item) =>
      item.selected &&
      item.status !== 'invalid' &&
      item.status !== 'saved' &&
      item.name.trim().length > 0
  );

  const duplicateCount = items.filter((i) => i.isDuplicate && i.status !== 'saved').length;
  const savedCount = items.filter((i) => i.status === 'saved').length;
  const selectableCount = items.filter(
    (i) => i.status !== 'invalid' && i.status !== 'saved'
  ).length;
  const allSelected =
    selectableCount > 0 &&
    items
      .filter((i) => i.status !== 'invalid' && i.status !== 'saved')
      .every((i) => i.selected);

  const handleToggleAll = () => {
    const nextValue = !allSelected;
    setItems((prev) =>
      prev.map((row) =>
        row.status === 'invalid' || row.status === 'saved'
          ? row
          : { ...row, selected: nextValue }
      )
    );
  };

  const handleBulkSubmit = async () => {
    if (readySelectedItems.length === 0) return;

    setBulkBusy(true);
    setBulkBanner(null);
    const totalAttempted = readySelectedItems.length;
    let completed = 0;
    let totalSaved = 0;
    let totalFailed = 0;
    const uploadConcurrency = 5;
    const saveBatchSize = 50;

    setBulkProgress({ done: 0, total: totalAttempted, saved: 0 });

    try {
      for (let batchStart = 0; batchStart < totalAttempted; batchStart += saveBatchSize) {
        const saveSlice = readySelectedItems.slice(batchStart, batchStart + saveBatchSize);
        const uploadedPayloads: Array<{
          itemId: string;
          payload: {
            name: string;
            family: string;
            weight: string;
            style: 'normal' | 'italic';
            fileUrl: string;
            license: string;
            status: 'draft' | 'published';
          };
        }> = [];

        // Upload files in this batch with bounded concurrency
        for (let i = 0; i < saveSlice.length; i += uploadConcurrency) {
          const uploadChunk = saveSlice.slice(i, i + uploadConcurrency);
          await Promise.all(
            uploadChunk.map(async (item) => {
              updateItem(item.id, { status: 'uploading', error: null });
              try {
                const res = await uploadFile(item.file, 'fonts');
                uploadedPayloads.push({
                  itemId: item.id,
                  payload: {
                    name: item.name.trim(),
                    family: item.family.trim() || item.name.trim(),
                    weight: item.weight,
                    style: item.style,
                    fileUrl: res.url,
                    license: (item.license || defaultLicense).trim(),
                    status: bulkStatus,
                  },
                });
              } catch (err) {
                totalFailed += 1;
                updateItem(item.id, {
                  status: 'error',
                  error: err instanceof Error ? err.message : 'File upload failed',
                });
              } finally {
                completed += 1;
                setBulkProgress({ done: completed, total: totalAttempted, saved: totalSaved });
              }
            })
          );
        }

        if (uploadedPayloads.length === 0) continue;

        // Save this batch immediately so progress is kept even for large folders (500+ fonts)
        try {
          const bulkRes = await apiRequest<{
            count: number;
            rejected: Array<{ index: number; error: unknown }>;
          }>('/api/admin/fonts/bulk', {
            method: 'POST',
            body: JSON.stringify({
              fonts: uploadedPayloads.map((u) => u.payload),
            }),
          });

          const rejectedIndices = new Set(bulkRes.data.rejected.map((r) => r.index));
          const savedIds = new Set<string>();
          const failedIds = new Set<string>();

          uploadedPayloads.forEach((u, idx) => {
            if (rejectedIndices.has(idx)) {
              failedIds.add(u.itemId);
            } else {
              savedIds.add(u.itemId);
            }
          });

          totalSaved += bulkRes.data.count;
          totalFailed += failedIds.size;

          setItems((prev) =>
            prev.map((row) => {
              if (savedIds.has(row.id)) {
                return { ...row, status: 'saved', selected: false, error: null };
              }
              if (failedIds.has(row.id)) {
                return { ...row, status: 'error', error: 'Rejected by validation' };
              }
              return row;
            })
          );
          setBulkProgress({ done: completed, total: totalAttempted, saved: totalSaved });
        } catch (batchErr) {
          const msg = batchErr instanceof Error ? batchErr.message : 'Batch save failed';
          const batchIds = new Set(uploadedPayloads.map((u) => u.itemId));
          totalFailed += batchIds.size;
          setItems((prev) =>
            prev.map((row) =>
              batchIds.has(row.id) ? { ...row, status: 'error', error: msg } : row
            )
          );
        }
      }

      if (totalSaved === 0) {
        setBulkBanner({
          kind: 'error',
          text: 'All selected font uploads failed. Check each row error and try again.',
        });
        return;
      }

      const message =
        totalFailed === 0
          ? `Uploaded ${totalSaved} font${totalSaved === 1 ? '' : 's'} successfully.`
          : `Uploaded ${totalSaved} of ${totalAttempted} fonts. ${totalFailed} failed—review rows below.`;

      await onSuccess(message);

      if (totalFailed === 0) {
        onClose();
      } else {
        setBulkBanner({ kind: 'error', text: message });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Bulk font save failed.';
      // Never leave any row stuck on "Uploading..."
      setItems((prev) =>
        prev.map((row) =>
          row.status === 'uploading' ? { ...row, status: 'error', error: msg } : row
        )
      );
      setBulkBanner({ kind: 'error', text: msg });
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl transition-all ${
          mode === 'bulk' ? 'max-w-5xl' : 'max-w-3xl'
        }`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Upload Fonts</h2>
            <p className="text-xs text-slate-500">
              Supports TTF, OTF, WOFF, and WOFF2 files (up to 15 MB each).
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Mode switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                disabled={bulkBusy || Boolean(singleSubmitting)}
                onClick={() => setMode('single')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  mode === 'single'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                Single Upload
              </button>
              <button
                type="button"
                disabled={bulkBusy || Boolean(singleSubmitting)}
                onClick={() => setMode('bulk')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  mode === 'bulk'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Bulk Upload
                {items.length > 0 && (
                  <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {items.length}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              disabled={bulkBusy || Boolean(singleSubmitting)}
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {mode === 'single' ? (
            <div className="grid gap-5 md:grid-cols-2">
              {/* Left: File drop + Metadata */}
              <div className="space-y-4">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  onClick={() => singleInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                    dragActive
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : singleFile
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-indigo-200 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                    <Upload className="h-5 w-5" />
                  </div>
                  {singleFile ? (
                    <>
                      <p className="text-sm font-medium text-slate-900 break-all">
                        {singleFile.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {getFontExtension(singleFile.name).toUpperCase()} ·{' '}
                        {formatBytes(singleFile.size)} · Click to replace
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-slate-800">
                        Drop your font file here
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        or click to browse · TTF, OTF, WOFF, WOFF2
                      </p>
                    </>
                  )}
                  <input
                    ref={singleInputRef}
                    type="file"
                    accept=".ttf,.otf,.woff,.woff2"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleSelectSingleFile(f);
                      e.target.value = '';
                    }}
                  />
                </div>

                {singleError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{singleError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700">Display Name</label>
                  <input
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    placeholder="e.g. Pinyon Script"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Font Family</label>
                  <input
                    value={singleFamily}
                    onChange={(e) => setSingleFamily(e.target.value)}
                    placeholder="e.g. Pinyon Script"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Weight</label>
                    <select
                      value={singleWeight}
                      onChange={(e) => setSingleWeight(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {FONT_WEIGHT_OPTIONS.map((w) => (
                        <option key={w.value} value={w.value}>
                          {w.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Style</label>
                    <select
                      value={singleStyle}
                      onChange={(e) => setSingleStyle(e.target.value as 'normal' | 'italic')}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="normal">Normal</option>
                      <option value="italic">Italic</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">License</label>
                  <input
                    value={singleLicense}
                    onChange={(e) => setSingleLicense(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Right: Live Preview */}
              <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Live Font Preview</span>
                  {singleFile && (
                    <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm">
                      {singleWeight} · {singleStyle}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-8 text-center">
                  {singlePreviewFamily ? (
                    <>
                      <p
                        className="break-words text-4xl leading-snug text-slate-900"
                        style={{
                          fontFamily: `"${singlePreviewFamily}", sans-serif`,
                          fontWeight: Number(singleWeight) || 400,
                          fontStyle: singleStyle,
                        }}
                      >
                        {singleSampleText || DEFAULT_SAMPLE_TEXT}
                      </p>
                      <p
                        className="mt-4 text-sm tracking-wide text-slate-500"
                        style={{
                          fontFamily: `"${singlePreviewFamily}", sans-serif`,
                          fontWeight: Number(singleWeight) || 400,
                          fontStyle: singleStyle,
                        }}
                      >
                        ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · 0123456789
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Select a font file to preview how it renders on invitation cards.
                    </p>
                  )}
                </div>

                <div className="mt-3">
                  <label className="block text-[11px] font-medium text-slate-500">
                    Test custom text
                  </label>
                  <input
                    value={singleSampleText}
                    onChange={(e) => setSingleSampleText(e.target.value)}
                    placeholder="Type text to preview..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Bulk Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-6 text-center transition ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-50/70'
                    : 'border-indigo-200 bg-slate-50/70'
                }`}
              >
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                  <Layers className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  Drag &amp; drop multiple font files here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Names, weights, and italic styles are detected automatically from filenames.
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => bulkFilesInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Choose Font Files
                  </button>
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => bulkFolderInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Choose Folder
                  </button>
                </div>

                <div className="mt-2.5 flex items-center gap-1.5">
                  {['TTF', 'OTF', 'WOFF', 'WOFF2'].map((fmt) => (
                    <span
                      key={fmt}
                      className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500"
                    >
                      {fmt}
                    </span>
                  ))}
                </div>

                <input
                  ref={bulkFilesInputRef}
                  type="file"
                  multiple
                  accept=".ttf,.otf,.woff,.woff2"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) void addBulkFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
                <input
                  ref={bulkFolderInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  {...({ webkitdirectory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
                  onChange={(e) => {
                    if (e.target.files) void addBulkFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </div>

              {skippedNote && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{skippedNote}</span>
                </div>
              )}

              {bulkBanner && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    bulkBanner.kind === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {bulkBanner.kind === 'success' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{bulkBanner.text}</span>
                </div>
              )}

              {/* Staged controls */}
              {items.length > 0 && (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex flex-wrap items-end gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600">
                          Default License
                        </label>
                        <div className="mt-1 flex items-center gap-1.5">
                          <input
                            value={defaultLicense}
                            onChange={(e) => setDefaultLicense(e.target.value)}
                            className="w-52 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={bulkBusy}
                            onClick={applyLicenseToAll}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                          >
                            Apply to all
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600">
                          Save as
                        </label>
                        <select
                          value={bulkStatus}
                          disabled={bulkBusy}
                          onChange={(e) =>
                            setBulkStatus(e.target.value as 'published' | 'draft')
                          }
                          className="mt-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-600">
                        <strong className="text-slate-900">{readySelectedItems.length}</strong>{' '}
                        selected
                        {duplicateCount > 0 && (
                          <span className="ml-2 text-amber-700">
                            · {duplicateCount} already in library
                          </span>
                        )}
                        {savedCount > 0 && (
                          <span className="ml-2 text-emerald-700">· {savedCount} uploaded</span>
                        )}
                      </span>
                      <button
                        type="button"
                        disabled={bulkBusy}
                        onClick={() => {
                          setItems([]);
                          setSkippedNote(null);
                          setBulkBanner(null);
                          setBulkProgress(null);
                        }}
                        className="text-xs font-medium text-slate-500 hover:text-red-600 disabled:opacity-50"
                      >
                        Clear all
                      </button>
                    </div>
                  </div>

                  {/* Upload progress bar */}
                  {bulkProgress && bulkBusy && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-600">
                        <span>
                          Uploading &amp; saving fonts in batches... ({bulkProgress.saved} saved)
                        </span>
                        <span>
                          {bulkProgress.done} / {bulkProgress.total}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                          style={{
                            width: `${Math.round((bulkProgress.done / bulkProgress.total) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Queue Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[840px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                        <tr>
                          <th className="w-9 px-3 py-2.5">
                            <input
                              type="checkbox"
                              checked={allSelected}
                              disabled={bulkBusy || selectableCount === 0}
                              onChange={handleToggleAll}
                              className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                              aria-label="Select all fonts"
                            />
                          </th>
                          <th className="px-3 py-2.5">Preview</th>
                          <th className="px-3 py-2.5">Name</th>
                          <th className="px-3 py-2.5">Family</th>
                          <th className="w-40 px-3 py-2.5">Weight</th>
                          <th className="w-28 px-3 py-2.5">Style</th>
                          <th className="w-36 px-3 py-2.5">File / Status</th>
                          <th className="w-10 px-3 py-2.5" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {items.map((item) => {
                          const rowDisabled =
                            bulkBusy || item.status === 'invalid' || item.status === 'saved';
                          return (
                            <tr
                              key={item.id}
                              className={
                                item.status === 'saved'
                                  ? 'bg-emerald-50/40'
                                  : item.status === 'invalid' || item.status === 'error'
                                  ? 'bg-red-50/40'
                                  : 'hover:bg-slate-50/60'
                              }
                            >
                              <td className="px-3 py-2.5">
                                <input
                                  type="checkbox"
                                  checked={item.selected}
                                  disabled={rowDisabled}
                                  onChange={(e) =>
                                    updateItem(item.id, { selected: e.target.checked })
                                  }
                                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                                />
                              </td>
                              <td className="px-3 py-2.5">
                                <div
                                  className="max-w-[140px] truncate text-base text-slate-900"
                                  style={
                                    item.previewFamily
                                      ? {
                                          fontFamily: `"${item.previewFamily}", sans-serif`,
                                          fontWeight: Number(item.weight) || 400,
                                          fontStyle: item.style,
                                        }
                                      : undefined
                                  }
                                  title={item.file.name}
                                >
                                  Aa Bb Wishy
                                </div>
                              </td>
                              <td className="px-3 py-2.5">
                                <input
                                  value={item.name}
                                  disabled={rowDisabled}
                                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                                  className="w-full rounded border border-slate-200 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
                                />
                              </td>
                              <td className="px-3 py-2.5">
                                <input
                                  value={item.family}
                                  disabled={rowDisabled}
                                  onChange={(e) => updateItem(item.id, { family: e.target.value })}
                                  className="w-full rounded border border-slate-200 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
                                />
                              </td>
                              <td className="px-3 py-2.5">
                                <select
                                  value={item.weight}
                                  disabled={rowDisabled}
                                  onChange={(e) => updateItem(item.id, { weight: e.target.value })}
                                  className="w-full rounded border border-slate-200 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
                                >
                                  {FONT_WEIGHT_OPTIONS.map((w) => (
                                    <option key={w.value} value={w.value}>
                                      {w.label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-3 py-2.5">
                                <select
                                  value={item.style}
                                  disabled={rowDisabled}
                                  onChange={(e) =>
                                    updateItem(item.id, {
                                      style: e.target.value as 'normal' | 'italic',
                                    })
                                  }
                                  className="w-full rounded border border-slate-200 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
                                >
                                  <option value="normal">Normal</option>
                                  <option value="italic">Italic</option>
                                </select>
                              </td>
                              <td className="px-3 py-2.5">
                                <div className="flex flex-col gap-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                      {item.ext}
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                      {formatBytes(item.file.size)}
                                    </span>
                                  </div>
                                  {item.status === 'uploading' && (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600">
                                      <Loader2 className="h-3 w-3 animate-spin" /> Uploading...
                                    </span>
                                  )}
                                  {item.status === 'saved' && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                                      <CheckCircle2 className="h-3 w-3" /> Uploaded
                                    </span>
                                  )}
                                  {(item.status === 'invalid' || item.status === 'error') && (
                                    <span
                                      className="truncate text-[11px] text-red-600"
                                      title={item.error ?? 'Error'}
                                    >
                                      {item.error}
                                    </span>
                                  )}
                                  {item.status === 'ready' && item.isDuplicate && (
                                    <span className="text-[11px] font-medium text-amber-700">
                                      Already exists
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-right">
                                <button
                                  type="button"
                                  disabled={bulkBusy}
                                  onClick={() => removeItem(item.id)}
                                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                                  title="Remove from queue"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-6 py-3.5">
          <div className="text-xs text-slate-500">
            {mode === 'single'
              ? singleFile
                ? `Ready: ${singleFile.name}`
                : 'Choose a single font file to upload.'
              : items.length > 0
              ? `${readySelectedItems.length} of ${items.length} font${
                  items.length === 1 ? '' : 's'
                } will be uploaded`
              : 'Drop multiple font files or select a folder to upload in bulk.'}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={bulkBusy || Boolean(singleSubmitting)}
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            {mode === 'single' ? (
              <>
                <button
                  type="button"
                  disabled={!singleFile || Boolean(singleSubmitting)}
                  onClick={() => void handleSingleSubmit('draft')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  {singleSubmitting === 'draft' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={!singleFile || Boolean(singleSubmitting)}
                  onClick={() => void handleSingleSubmit('published')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {singleSubmitting === 'published' && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Publish Font
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={bulkBusy || readySelectedItems.length === 0}
                onClick={() => void handleBulkSubmit()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {bulkBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {bulkStatus === 'published' ? 'Publish' : 'Save Draft'} ({readySelectedItems.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

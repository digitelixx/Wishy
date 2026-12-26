import { useEffect, useRef, useState } from 'react';
import { Canvas, FabricImage, loadSVGFromURL, Rect, Textbox } from 'fabric';
import { ArrowLeft, Bold, Download, ImagePlus, Italic, RotateCcw, Trash2, Type, Upload } from 'lucide-react';

interface ElementPermissions {
  editText?: boolean;
  changeFont?: boolean;
  changeFontSize?: boolean;
  changeColor?: boolean;
  move?: boolean;
  resize?: boolean;
  rotate?: boolean;
  replaceImage?: boolean;
  delete?: boolean;
}

interface DesignElement {
  id: string;
  type: 'text' | 'textbox' | 'image' | 'decorative' | 'shape';
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  angle?: number;
  visible?: boolean;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string | number;
  fill?: string;
  src?: string;
  permissions?: ElementPermissions;
}

interface DesignDocument {
  version: string;
  dimensions: { width: number; height: number };
  background?: { type: 'color' | 'image'; value: string };
  objects: DesignElement[];
}

interface PublicTemplateDetail {
  id: number;
  title: string;
  categoryName: string | null;
  designJson: string;
  originalAssetUrl?: string | null;
  htmlContent?: string | null;
  cssContent?: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE =
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787';

export function CardEditor() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const htmlRootRef = useRef<HTMLDivElement | null>(null);
  const selectedHtmlElRef = useRef<HTMLElement | null>(null);

  const [template, setTemplate] = useState<PublicTemplateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProps, setSelectedProps] = useState<{
    type: string;
    text?: string;
    fontSize?: number;
    fontFamily?: string;
    fill?: string;
    permissions: ElementPermissions;
  } | null>(null);

  const templateId =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('templateId')
      : null;

  useEffect(() => {
    if (!templateId) {
      setError('No templateId provided.');
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/api/public/templates/${templateId}`)
      .then((r) => r.json())
      .then((json: { success: boolean; data?: PublicTemplateDetail; error?: { message: string } }) => {
        if (!json.success || !json.data) {
          setError(json.error?.message ?? 'Template not found');
        } else {
          setTemplate(json.data);
        }
      })
      .catch(() => setError('Failed to load template'))
      .finally(() => setLoading(false));
  }, [templateId]);

  const loadDesignIntoCanvas = async (
    tpl: PublicTemplateDetail,
    isCancelled?: () => boolean
  ) => {
    if (!containerRef.current) return;
    if (fabricRef.current) {
      await fabricRef.current.dispose();
      fabricRef.current = null;
    }
    if (isCancelled?.()) return;

    containerRef.current.innerHTML = '';
    const canvasEl = document.createElement('canvas');
    containerRef.current.appendChild(canvasEl);

    const doc = JSON.parse(tpl.designJson) as DesignDocument;
    const maxDisplayWidth = 560;
    const scale = Math.min(1, maxDisplayWidth / tpl.width);

    const canvas = new Canvas(canvasEl, {
      width: Math.round(tpl.width * scale),
      height: Math.round(tpl.height * scale),
      backgroundColor:
        doc.background?.type === 'color' ? doc.background.value : '#ffffff',
    });
    canvas.setZoom(scale);
    fabricRef.current = canvas;

    if (tpl.originalAssetUrl && tpl.originalAssetUrl.toLowerCase().endsWith('.svg')) {
      const svgUrl = tpl.originalAssetUrl.startsWith('http')
        ? tpl.originalAssetUrl
        : tpl.originalAssetUrl.startsWith('/api/')
          ? `${API_BASE}${tpl.originalAssetUrl}`
          : tpl.originalAssetUrl;
      try {
        const { objects } = await loadSVGFromURL(svgUrl);
        for (const obj of objects) {
          if (obj) {
            canvas.add(obj);
          }
        }
        const syncSelection = () => {
          const active = canvas.getActiveObject();
          if (!active) {
            setSelectedProps(null);
            return;
          }
          if (active instanceof Textbox || active.type === 'text' || active.type === 'i-text') {
            const tObj = active as Textbox;
            setSelectedProps({
              type: 'textbox',
              text: tObj.text,
              fontSize: tObj.fontSize,
              fontFamily: tObj.fontFamily,
              fill: String(tObj.fill ?? '#111827'),
              permissions: {
                editText: true,
                changeFont: true,
                changeFontSize: true,
                changeColor: true,
                move: true,
                resize: true,
                rotate: true,
              },
            });
          } else {
            setSelectedProps({
              type: active.type,
              permissions: { move: true, resize: true, rotate: true },
            });
          }
        };
        canvas.on('selection:created', syncSelection);
        canvas.on('selection:updated', syncSelection);
        canvas.on('selection:cleared', () => setSelectedProps(null));
        canvas.requestRenderAll();
        return;
      } catch {
        // Fallback to designJson if SVG load fails
      }
    }

    if (doc.background?.type === 'image' && doc.background.value) {
      const bgUrl = doc.background.value.startsWith('http')
        ? doc.background.value
        : `${API_BASE}${doc.background.value}`;
      try {
        const bgImg = await FabricImage.fromURL(bgUrl, { crossOrigin: 'anonymous' });
        bgImg.scaleToWidth(tpl.width);
        canvas.backgroundImage = bgImg;
      } catch {
        // Fallback to white background if image fails
      }
    }

    for (const el of doc.objects ?? []) {
      const perms = el.permissions ?? {};
      const common = {
        left: el.left ?? 0,
        top: el.top ?? 0,
        angle: el.angle ?? 0,
        visible: el.visible ?? true,
        lockMovementX: perms.move === false,
        lockMovementY: perms.move === false,
        lockScalingX: perms.resize === false,
        lockScalingY: perms.resize === false,
        lockRotation: perms.rotate === false,
      };

      if (el.type === 'textbox' || el.type === 'text') {
        const tb = new Textbox(el.text ?? '', {
          ...common,
          width: el.width ?? 400,
          fontFamily: el.fontFamily ?? 'Inter',
          fontSize: el.fontSize ?? 32,
          fontWeight: el.fontWeight ?? '400',
          fill: el.fill ?? '#111827',
          editable: perms.editText !== false,
        });
        (tb as unknown as { customPermissions: ElementPermissions }).customPermissions = perms;
        canvas.add(tb);
      } else if ((el.type === 'image' || el.type === 'decorative') && el.src) {
        const imgUrl = el.src.startsWith('http') ? el.src : `${API_BASE}${el.src}`;
        try {
          const img = await FabricImage.fromURL(imgUrl, { crossOrigin: 'anonymous' });
          if (el.width) img.scaleToWidth(el.width);
          img.set(common);
          (img as unknown as { customPermissions: ElementPermissions }).customPermissions = perms;
          canvas.add(img);
        } catch {
          const placeholder = new Rect({
            ...common,
            width: el.width ?? 200,
            height: el.height ?? 200,
            fill: '#f1f5f9',
            stroke: '#94a3b8',
            strokeWidth: 2,
            strokeDashArray: [8, 4],
          });
          (placeholder as unknown as { customPermissions: ElementPermissions }).customPermissions = perms;
          canvas.add(placeholder);
        }
      } else if (el.type === 'shape') {
        const rect = new Rect({
          ...common,
          width: el.width ?? 200,
          height: el.height ?? 200,
          fill: el.fill ?? '#e2e8f0',
        });
        (rect as unknown as { customPermissions: ElementPermissions }).customPermissions = perms;
        canvas.add(rect);
      }
    }

    const syncSelection = () => {
      const active = canvas.getActiveObject();
      if (!active) {
        setSelectedProps(null);
        return;
      }
      const perms =
        (active as unknown as { customPermissions?: ElementPermissions })
          .customPermissions ?? {};
      if (active instanceof Textbox) {
        setSelectedProps({
          type: 'textbox',
          text: active.text,
          fontSize: active.fontSize,
          fontFamily: active.fontFamily,
          fill: String(active.fill ?? '#111827'),
          permissions: perms,
        });
      } else {
        setSelectedProps({
          type: active.type,
          permissions: perms,
        });
      }
    };

    canvas.on('selection:created', syncSelection);
    canvas.on('selection:updated', syncSelection);
    canvas.on('selection:cleared', () => setSelectedProps(null));
    canvas.requestRenderAll();
  };

  useEffect(() => {
    let cancelled = false;
    if (template && !template.htmlContent) {
      void loadDesignIntoCanvas(template, () => cancelled);
    }
    return () => {
      cancelled = true;
      if (fabricRef.current) {
        void fabricRef.current.dispose();
        fabricRef.current = null;
      }
    };
  }, [template]);

  function updateActiveText(patch: {
    text?: string;
    fontSize?: number;
    fontFamily?: string;
    fill?: string;
  }) {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !(active instanceof Textbox)) return;
    active.set(patch);
    canvas.renderAll();
    setSelectedProps((prev) => (prev ? { ...prev, ...patch } : null));
  }

  async function handleReplaceImage(file: File) {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    });

    const newImg = await FabricImage.fromURL(dataUrl);
    const targetWidth = Math.max(100, active.getScaledWidth());
    newImg.scaleToWidth(targetWidth);
    newImg.set({
      left: active.left ?? 100,
      top: active.top ?? 100,
      angle: active.angle ?? 0,
    });
    (newImg as unknown as { customPermissions?: ElementPermissions }).customPermissions =
      (active as unknown as { customPermissions?: ElementPermissions }).customPermissions;
    canvas.remove(active);
    canvas.add(newImg);
    canvas.setActiveObject(newImg);
    canvas.requestRenderAll();
  }

  function handleExportPreview() {
    const canvas = fabricRef.current;
    if (!canvas || !template) return;
    const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 1 });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${template.title.toLowerCase().replace(/\s+/g, '-')}-preview.png`;
    a.click();
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        Loading editor...
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-lg p-12 text-center">
        <p className="text-sm text-red-600">{error ?? 'Template not found'}</p>
        <a
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Templates
        </a>
      </div>
    );
  }

  if (template.htmlContent) {
    return (
      <div className="min-h-screen bg-slate-100">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-3">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </a>
            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                {template.title}
              </h1>
              <p className="text-[11px] text-slate-500">HTML + CSS Editable Mode</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              onChange={(e) => {
                if (selectedHtmlElRef.current) {
                  selectedHtmlElRef.current.style.fontFamily = e.target.value;
                }
              }}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            >
              <option value="Inter, sans-serif">Inter</option>
              <option value="Playfair Display, serif">Playfair Display</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="Arial, sans-serif">Arial</option>
            </select>
            <input
              type="number"
              min={10}
              max={120}
              defaultValue={24}
              title="Font Size (px)"
              onChange={(e) => {
                if (selectedHtmlElRef.current) {
                  selectedHtmlElRef.current.style.fontSize = `${e.target.value}px`;
                }
              }}
              className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            />
            <input
              type="color"
              title="Text Color"
              onChange={(e) => {
                if (selectedHtmlElRef.current) {
                  selectedHtmlElRef.current.style.color = e.target.value;
                }
              }}
              className="h-8 w-8 rounded border border-slate-200 p-0.5"
            />
            <input
              type="color"
              title="Card Background"
              defaultValue="#9a5b25"
              onChange={(e) => {
                const card = htmlRootRef.current?.firstElementChild as HTMLElement | null;
                if (card) card.style.background = e.target.value;
              }}
              className="h-8 w-8 rounded border border-slate-200 p-0.5"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              Replace Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const img =
                      (selectedHtmlElRef.current?.tagName === 'IMG'
                        ? (selectedHtmlElRef.current as HTMLImageElement)
                        : (htmlRootRef.current?.querySelector('img') as HTMLImageElement | null));
                    if (img) {
                      img.src = String(reader.result);
                      img.style.display = 'block';
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-5xl p-6">
          {template.cssContent && (
            <style dangerouslySetInnerHTML={{ __html: template.cssContent }} />
          )}
          <div
            ref={htmlRootRef}
            contentEditable
            suppressContentEditableWarning
            onClick={(e) => {
              selectedHtmlElRef.current = e.target as HTMLElement;
            }}
            onFocus={(e) => {
              selectedHtmlElRef.current = e.target as HTMLElement;
            }}
            className="rounded-2xl bg-white p-6 shadow-lg outline-none"
            dangerouslySetInnerHTML={{ __html: template.htmlContent }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </a>
          <div>
            <h1 className="text-sm font-semibold text-slate-900">
              {template.title}
            </h1>
            <p className="text-[11px] text-slate-500">
              {template.width} × {template.height} px
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const canvas = fabricRef.current;
              if (!canvas) return;
              const tb = new Textbox('New Text', {
                left: 100,
                top: 100,
                width: 300,
                fontSize: 32,
                fontFamily: 'Inter',
                fill: '#111827',
              });
              canvas.add(tb);
              canvas.setActiveObject(tb);
              canvas.requestRenderAll();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Type className="h-3.5 w-3.5" />
            Add Text
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <ImagePlus className="h-3.5 w-3.5" />
            Add Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                const canvas = fabricRef.current;
                if (!file || !canvas) return;
                const dataUrl = await new Promise<string>((resolve) => {
                  const r = new FileReader();
                  r.onload = () => resolve(String(r.result));
                  r.readAsDataURL(file);
                });
                const img = await FabricImage.fromURL(dataUrl);
                img.scaleToWidth(300);
                img.set({ left: 100, top: 100 });
                canvas.add(img);
                canvas.setActiveObject(img);
                canvas.requestRenderAll();
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => void loadDesignIntoCanvas(template)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleExportPreview}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            Download Preview PNG
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 p-6 lg:grid-cols-[1fr_320px]">
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-200/60 p-6">
          <div
            ref={containerRef}
            className="overflow-hidden rounded-lg shadow-lg"
          />
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Customize Element
          </h2>

          {!selectedProps ? (
            <p className="text-xs text-slate-500">
              Click any text or image on the card to customize it.
            </p>
          ) : selectedProps.type === 'textbox' ? (
            <div className="space-y-3">
              {selectedProps.permissions.editText !== false && (
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Text
                  </label>
                  <textarea
                    rows={3}
                    value={selectedProps.text ?? ''}
                    onChange={(e) => updateActiveText({ text: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}

              {selectedProps.permissions.changeFont !== false && (
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Font Family
                  </label>
                  <select
                    value={selectedProps.fontFamily ?? 'Inter'}
                    onChange={(e) =>
                      updateActiveText({ fontFamily: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Inter">Inter</option>
                    <option value="Playfair Display">Playfair Display</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Arial">Arial</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {selectedProps.permissions.changeFontSize !== false && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Font Size
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={200}
                      value={selectedProps.fontSize ?? 32}
                      onChange={(e) =>
                        updateActiveText({ fontSize: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {selectedProps.permissions.changeColor !== false && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Color
                    </label>
                    <input
                      type="color"
                      value={selectedProps.fill ?? '#111827'}
                      onChange={(e) => updateActiveText({ fill: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 p-1"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const active = fabricRef.current?.getActiveObject();
                    if (active instanceof Textbox) {
                      active.set('fontWeight', active.fontWeight === '700' ? '400' : '700');
                      fabricRef.current?.requestRenderAll();
                    }
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                  title="Bold"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const active = fabricRef.current?.getActiveObject();
                    if (active instanceof Textbox) {
                      active.set('fontStyle', active.fontStyle === 'italic' ? 'normal' : 'italic');
                      fabricRef.current?.requestRenderAll();
                    }
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                  title="Italic"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const canvas = fabricRef.current;
                    const active = canvas?.getActiveObject();
                    if (canvas && active) {
                      canvas.remove(active);
                      canvas.requestRenderAll();
                      setSelectedProps(null);
                    }
                  }}
                  className="ml-auto rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  title="Delete Element"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : selectedProps.permissions.replaceImage ? (
            <div>
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4" />
                Replace Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleReplaceImage(f);
                  }}
                />
              </label>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              This element is locked by the template designer.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

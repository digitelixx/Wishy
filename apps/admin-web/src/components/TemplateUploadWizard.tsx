import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  ArrowRight,
  Bold,
  Check,
  Copy,
  Eye,
  GripHorizontal,
  Image as ImageIcon,
  Italic,
  Layers,
  Loader2,
  MoveHorizontal,
  Redo2,
  Ruler,
  ScanSearch,
  Search,
  Trash2,
  Type,
  Underline,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { apiRequest, ApiError, uploadFile } from '../services/api';
import {
  analyzeTemplateForWizard,
  buildCleanBackgroundCanvas,
  canvasToPngBlob,
  renderComposedPreviewBlob,
  type WizardTextLayer,
} from '../utils/autoAnalyzeTemplate';
import {
  preloadAdminFonts,
  resolveAdminFontUrl,
  type AdminFontRecord,
  type DetectedFontStyleKind,
} from '../utils/fontStyleMatcher';
import { classifyFontStyle } from '../utils/fontCatalogMeta';
import { findBestMatchingFontsByText } from '../utils/pureCodeFontFinder';
import { loadRemoteFontPreview } from '../utils/parseFontFile';

interface CategoryOption {
  id: number;
  name: string;
}

interface TemplateUploadWizardProps {
  categories: CategoryOption[];
  onClose: () => void;
  onSaved: (message: string) => Promise<void> | void;
}

const STYLE_LABELS: Record<DetectedFontStyleKind, string> = {
  calligraphy: 'Calligraphy',
  cursive: 'Cursive',
  serif: 'Serif',
  sans: 'Sans',
  display: 'Display',
};

function classifyFontPill(family: string): DetectedFontStyleKind {
  return classifyFontStyle(family);
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load uploaded image'));
    img.src = src;
  });
}

export function TemplateUploadWizard({
  categories,
  onClose,
  onSaved,
}: TemplateUploadWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draggingSlot, setDraggingSlot] = useState<'ref' | 'bg' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Admin fonts loaded directly from /api/admin/fonts
  const [adminFonts, setAdminFonts] = useState<AdminFontRecord[]>([]);

  // Step 1 uploaded source images
  const [fileName, setFileName] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [referenceUrl, setReferenceUrl] = useState('');
  const [sourceImgEl, setSourceImgEl] = useState<HTMLImageElement | null>(null);
  const [customBgFile, setCustomBgFile] = useState<File | null>(null);
  const [customBgName, setCustomBgName] = useState('');
  const [customBgUrl, setCustomBgUrl] = useState('');
  const [customBgImgEl, setCustomBgImgEl] = useState<HTMLImageElement | null>(null);
  const [natW, setNatW] = useState(1080);
  const [natH, setNatH] = useState(1080);

  // Analysis progress
  const [processing, setProcessing] = useState(false);
  const [processLabel, setProcessLabel] = useState('');
  const [processPct, setProcessPct] = useState(0);

  // Step 2 studio state
  const [cleanBgCanvas, setCleanBgCanvas] = useState<HTMLCanvasElement | null>(null);
  const [cleanBgUrl, setCleanBgUrl] = useState('');
  const [layers, setLayers] = useState<WizardTextLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [preview2Mode, setPreview2Mode] = useState<'composed' | 'bg-only'>('composed');
  const [showRefBoxes, setShowRefBoxes] = useState(true);
  const [showRuler, setShowRuler] = useState(true);
  const [refZoom, setRefZoom] = useState(1);
  const [editZoom, setEditZoom] = useState(1);
  const [snapGuides, setSnapGuides] = useState<{ cx: boolean; cy: boolean }>({
    cx: false,
    cy: false,
  });

  // Left sidebar state (Canva-style)
  const [sideTab, setSideTab] = useState<'font' | 'layers'>('font');
  const [fontSearch, setFontSearch] = useState('');
  const [fontCategory, setFontCategory] = useState<'all' | DetectedFontStyleKind>('all');
  const [showSpacingPop, setShowSpacingPop] = useState(false);
  const [showOpacityPop, setShowOpacityPop] = useState(false);

  // Floating font-style suggestion dropdown (opens ONLY when clicking a text box in Editable Template)
  const [fontMenuAnchor, setFontMenuAnchor] = useState<{
    layerId: string;
    left: number;
    top: number;
  } | null>(null);
  const [menuFontCategory, setMenuFontCategory] = useState<
    'suggested' | 'all' | DetectedFontStyleKind
  >('suggested');
  const [finderQuery, setFinderQuery] = useState('');
  const [finderExhaustive, setFinderExhaustive] = useState(false);
  const [finderRunning, setFinderRunning] = useState(false);
  const [finderProgress, setFinderProgress] = useState('');
  const menuDragRef = useRef<{
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
  } | null>(null);

  // Recently used fonts (max 4, persisted in localStorage)
  const [recentFonts, setRecentFonts] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_recent_admin_fonts');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === 'string').slice(0, 4)
        : [];
    } catch {
      return [];
    }
  });

  const recordRecentFont = useCallback((family: string) => {
    const clean = family.trim();
    if (!clean) return;
    setRecentFonts((prev) => {
      const next = [clean, ...prev.filter((f) => f !== clean)].slice(0, 4);
      try {
        window.localStorage.setItem('wishy_recent_admin_fonts', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  // Undo / Redo snapshot history for layers (Ctrl+Z / Ctrl+Y)
  const historyRef = useRef<{
    past: WizardTextLayer[][];
    future: WizardTextLayer[][];
  }>({ past: [], future: [] });
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });
  const layersRef = useRef<WizardTextLayer[]>(layers);
  layersRef.current = layers;

  const cloneLayers = (list: WizardTextLayer[]): WizardTextLayer[] =>
    list.map((l) => ({
      ...l,
      origBox: l.origBox ? { ...l.origBox } : null,
      matchedFonts: [...l.matchedFonts],
    }));

  const syncHistoryMeta = () => {
    setHistoryMeta({
      canUndo: historyRef.current.past.length > 0,
      canRedo: historyRef.current.future.length > 0,
    });
  };

  const pushHistory = (snapshot: WizardTextLayer[]) => {
    const past = historyRef.current.past;
    past.push(cloneLayers(snapshot));
    if (past.length > 60) past.shift();
    historyRef.current.future = [];
    syncHistoryMeta();
  };

  const handleUndo = useCallback(() => {
    const past = historyRef.current.past;
    if (past.length === 0) return;
    const prev = past.pop()!;
    historyRef.current.future.push(cloneLayers(layersRef.current));
    setLayers(prev);
    syncHistoryMeta();
  }, []);

  const handleRedo = useCallback(() => {
    const future = historyRef.current.future;
    if (future.length === 0) return;
    const next = future.pop()!;
    historyRef.current.past.push(cloneLayers(layersRef.current));
    setLayers(next);
    syncHistoryMeta();
  }, []);

  // Step 3 metadata
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>(
    categories[0]?.id ? String(categories[0].id) : ''
  );
  const [tier, setTier] = useState<'free' | 'premium'>('free');
  const [priceDollars, setPriceDollars] = useState('0.00');
  const [autoPrimarySuper, setAutoPrimarySuper] = useState('');
  const [autoPrimarySub, setAutoPrimarySub] = useState('');
  const [autoExtraCategories, setAutoExtraCategories] = useState<string[]>([]);
  const [detectedText, setDetectedText] = useState('');
  const [saving, setSaving] = useState<'draft' | 'published' | null>(null);

  // Refs & viewport sizing (100% zoom always fits full template!)
  const refViewportRef = useRef<HTMLDivElement>(null);
  const editViewportRef = useRef<HTMLDivElement>(null);
  const preview2BoxRef = useRef<HTMLDivElement>(null);
  const preview3BoxRef = useRef<HTMLDivElement>(null);
  const refFileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);

  const [refViewSize, setRefViewSize] = useState({ w: 460, h: 560 });
  const [editViewSize, setEditViewSize] = useState({ w: 540, h: 560 });
  const [preview2Height, setPreview2Height] = useState(560);
  const [preview3Height, setPreview3Height] = useState(520);

  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
    preDragSnapshot: WizardTextLayer[];
  } | null>(null);
  const resizeStateRef = useRef<{
    id: string;
    handle: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w';
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    origWidth: number;
    origHeight: number;
    origFontSize: number;
    moved: boolean;
    preSnapshot: WizardTextLayer[];
  } | null>(null);
  const fontSearchInputRef = useRef<HTMLInputElement>(null);

  // Load published Admin fonts on mount
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await apiRequest<AdminFontRecord[]>('/api/admin/fonts');
        if (!active) return;
        const published = res.data.filter((f) => f.status === 'published');
        setAdminFonts(published);
        await preloadAdminFonts(published);
      } catch {
        // Gracefully ignore
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observers: ResizeObserver[] = [];
    const bind = (el: HTMLDivElement | null, cb: (w: number, h: number) => void) => {
      if (!el) return;
      const ro = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (rect && rect.width > 40 && rect.height > 40) {
          cb(rect.width, rect.height);
        }
      });
      ro.observe(el);
      observers.push(ro);
    };
    bind(refViewportRef.current, (w, h) => setRefViewSize({ w, h }));
    bind(editViewportRef.current, (w, h) => setEditViewSize({ w, h }));
    bind(preview2BoxRef.current, (_w, h) => setPreview2Height(h));
    bind(preview3BoxRef.current, (_w, h) => setPreview3Height(h));
    return () => observers.forEach((ro) => ro.disconnect());
  }, [step, cleanBgUrl]);

  // Re-generate clean background PNG when using auto-erase mode
  const eraseSignature = useMemo(
    () =>
      layers
        .map((l) =>
          l.origBox && l.eraseBg
            ? `${l.origBox.x0},${l.origBox.y0},${l.origBox.x1},${l.origBox.y1}`
            : ''
        )
        .filter(Boolean)
        .join('|'),
    [layers]
  );

  useEffect(() => {
    if (customBgImgEl && natW > 0 && natH > 0) {
      const c = document.createElement('canvas');
      c.width = natW;
      c.height = natH;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(customBgImgEl, 0, 0, natW, natH);
        setCleanBgCanvas(c);
        setCleanBgUrl(customBgUrl || c.toDataURL('image/png'));
      }
      return;
    }
    if (!sourceImgEl || natW <= 0 || natH <= 0) return;
    const regions = layers
      .filter((l) => l.origBox !== null)
      .map((l) => ({
        x0: l.origBox!.x0,
        y0: l.origBox!.y0,
        x1: l.origBox!.x1,
        y1: l.origBox!.y1,
        eraseBg: l.eraseBg,
      }));
    const bgCanvas = buildCleanBackgroundCanvas(sourceImgEl, natW, natH, regions);
    setCleanBgCanvas(bgCanvas);
    setCleanBgUrl(bgCanvas.toDataURL('image/png'));
  }, [customBgImgEl, customBgUrl, sourceImgEl, natW, natH, eraseSignature]);

  useEffect(() => {
    if (editingLayerId) {
      window.setTimeout(() => {
        inlineInputRef.current?.focus();
        inlineInputRef.current?.select();
      }, 15);
    }
  }, [editingLayerId]);

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  const uniqueAdminFonts = useMemo(() => {
    const seen = new Set<string>();
    const list: AdminFontRecord[] = [];
    for (const f of adminFonts) {
      if (!seen.has(f.family)) {
        seen.add(f.family);
        list.push(f);
      }
    }
    return list.sort((a, b) => a.family.localeCompare(b.family));
  }, [adminFonts]);

  const filteredFonts = useMemo(() => {
    const q = fontSearch.trim().toLowerCase();
    return uniqueAdminFonts.filter((f) => {
      if (fontCategory !== 'all' && classifyFontPill(f.family) !== fontCategory) {
        return false;
      }
      if (q && !f.family.toLowerCase().includes(q) && !f.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [uniqueAdminFonts, fontCategory, fontSearch]);

  const handleSelectReferenceFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
      setError('Reference image must be PNG, JPEG, or WEBP.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Reference image exceeds 15 MB limit.');
      return;
    }
    setError(null);
    const localUrl = URL.createObjectURL(file);
    try {
      const imgEl = await loadHtmlImage(localUrl);
      setUploadedFile(file);
      setFileName(file.name);
      setReferenceUrl(localUrl);
      setSourceImgEl(imgEl);
      setNatW(imgEl.naturalWidth || 1080);
      setNatH(imgEl.naturalHeight || 1080);
      setLayers([]);
      setSelectedLayerId(null);
    } catch {
      setError('Could not load the selected Reference image.');
    }
  }, []);

  const handleSelectBackgroundFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
      setError('Background image must be PNG, JPEG, or WEBP.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Background image exceeds 15 MB limit.');
      return;
    }
    setError(null);
    const localUrl = URL.createObjectURL(file);
    try {
      const imgEl = await loadHtmlImage(localUrl);
      setCustomBgFile(file);
      setCustomBgName(file.name);
      setCustomBgUrl(localUrl);
      setCustomBgImgEl(imgEl);
    } catch {
      setError('Could not load the selected Background image.');
    }
  }, []);

  const handleStartAnalysis = useCallback(async () => {
    if (!uploadedFile || !referenceUrl) {
      setError('Please upload a Reference Image first.');
      return;
    }
    setError(null);
    setProcessing(true);
    setProcessLabel('Analyzing Reference Image…');
    setProcessPct(6);

    try {
      let fontsToUse = adminFonts;
      if (fontsToUse.length === 0) {
        try {
          const fRes = await apiRequest<AdminFontRecord[]>('/api/admin/fonts');
          fontsToUse = fRes.data.filter((f) => f.status === 'published');
          setAdminFonts(fontsToUse);
        } catch {
          fontsToUse = [];
        }
      }

      const analysis = await analyzeTemplateForWizard(
        referenceUrl,
        fileName,
        fontsToUse,
        (label, pct) => {
          setProcessLabel(label);
          setProcessPct(pct);
        },
        customBgUrl || null
      );

      setNatW(analysis.width);
      setNatH(analysis.height);
      const preparedLayers = customBgFile
        ? analysis.layers.map((l) => ({ ...l, eraseBg: false }))
        : analysis.layers;
      setLayers(preparedLayers);
      setSelectedLayerId(preparedLayers[0]?.id ?? null);
      setTitle(analysis.suggestedTitle);
      setAutoPrimarySuper(analysis.primarySuperCategory);
      setAutoPrimarySub(analysis.primarySubCategory);
      setAutoExtraCategories(analysis.extraCategories);
      setDetectedText(analysis.detectedText);

      const matchedCat = categories.find((c) => {
        const n = c.name.toLowerCase();
        return (
          n === analysis.primarySubCategory.toLowerCase() ||
          n === analysis.primarySuperCategory.toLowerCase() ||
          analysis.extraCategories.some((ec) => ec.toLowerCase() === n)
        );
      });
      if (matchedCat) {
        setCategoryId(String(matchedCat.id));
      }
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze Reference image.');
    } finally {
      setProcessing(false);
    }
  }, [uploadedFile, referenceUrl, fileName, adminFonts, customBgUrl, customBgFile, categories]);

  const handleDropSlot = (slot: 'ref' | 'bg', e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingSlot(null);
    if (processing) return;
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    if (slot === 'ref') void handleSelectReferenceFile(f);
    else void handleSelectBackgroundFile(f);
  };

  const updateLayer = (
    id: string,
    patch: Partial<WizardTextLayer>,
    recordHistory = true
  ) => {
    if (recordHistory) {
      pushHistory(layersRef.current);
    }
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const deleteLayer = (id: string) => {
    pushHistory(layersRef.current);
    setLayers((prev) => {
      const next = prev.filter((l) => l.id !== id);
      if (selectedLayerId === id) setSelectedLayerId(next[0]?.id ?? null);
      return next;
    });
    if (editingLayerId === id) setEditingLayerId(null);
  };

  const duplicateLayer = (layer: WizardTextLayer) => {
    pushHistory(layersRef.current);
    const newId = `text-layer-${Date.now()}`;
    const copy: WizardTextLayer = {
      ...layer,
      id: newId,
      left: Math.min(natW - 60, layer.left + 24),
      top: Math.min(natH - 30, layer.top + 28),
      origBox: null,
      eraseBg: false,
    };
    setLayers((prev) => [...prev, copy]);
    setSelectedLayerId(newId);
    setPreview2Mode('composed');
  };

  const addStyledTextLayer = (preset: 'box' | 'heading' | 'subheading' | 'body') => {
    const pickFont = (preferred: string[], fallback: string) =>
      preferred.find((p) => uniqueAdminFonts.some((f) => f.family === p)) ??
      uniqueAdminFonts[0]?.family ??
      fallback;

    const config =
      preset === 'heading'
        ? {
            text: 'Add a heading',
            fontFamily: pickFont(['Playfair Display', 'Pinyon Script', 'Cinzel'], 'Playfair Display'),
            fontSize: Math.max(40, Math.round(natH * 0.06)),
            fontWeight: '700',
          }
        : preset === 'subheading'
        ? {
            text: 'Add a subheading',
            fontFamily: pickFont(['Cormorant Garamond', 'Lora', 'Manrope'], 'Cormorant Garamond'),
            fontSize: Math.max(28, Math.round(natH * 0.036)),
            fontWeight: '600',
          }
        : preset === 'body'
        ? {
            text: 'Add a little bit of body text',
            fontFamily: pickFont(['Manrope', 'Poppins', 'Montserrat'], 'Manrope'),
            fontSize: Math.max(20, Math.round(natH * 0.025)),
            fontWeight: '400',
          }
        : {
            text: 'Your text here',
            fontFamily: pickFont(['Manrope', 'Poppins'], 'Manrope'),
            fontSize: Math.max(24, Math.round(natH * 0.032)),
            fontWeight: '400',
          };

    const newId = `text-layer-${Date.now()}`;
    const newLayer: WizardTextLayer = {
      id: newId,
      text: config.text,
      left: Math.round(natW * 0.18),
      top: Math.round(natH * 0.44),
      width: Math.round(natW * 0.64),
      height: Math.round(config.fontSize * 1.2),
      origBox: null,
      eraseBg: false,
      fontFamily: config.fontFamily,
      fontSize: config.fontSize,
      fontWeight: config.fontWeight,
      fontStyle: 'normal',
      textAlign: 'center',
      fill: '#2c221e',
      opacity: 1,
      letterSpacing: 0,
      uppercase: false,
      underline: false,
      confidence: 100,
      styleKind: classifyFontPill(config.fontFamily),
      matchedFonts: [],
    };
    pushHistory(layersRef.current);
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(newId);
    setEditingLayerId(newId);
    setPreview2Mode('composed');
  };

  const applyFontToSelected = (family: string, weight?: string, style?: string) => {
    if (!selectedLayer) return;
    const match = adminFonts.find((f) => f.family === family);
    if (match?.fileUrl) {
      void loadRemoteFontPreview(match.family, resolveAdminFontUrl(match.fileUrl));
    }
    recordRecentFont(family);
    updateLayer(selectedLayer.id, {
      fontFamily: family,
      fontWeight: weight ?? match?.weight ?? selectedLayer.fontWeight,
      fontStyle: (style ?? match?.style) === 'italic' ? 'italic' : 'normal',
    });
  };

  // Close floating font suggestion menu on Escape or step change
  useEffect(() => {
    setFontMenuAnchor(null);
  }, [step]);

  // Keyboard shortcuts: Escape closes popup; Ctrl+Z undoes; Ctrl+Y / Ctrl+Shift+Z redoes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFontMenuAnchor(null);
        return;
      }
      if (step !== 2) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTyping) return;

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, handleUndo, handleRedo]);

  // Build cropped mini Reference preview data URL for the clicked layer (so user sees Reference font right inside dropdown!)
  const menuLayer = useMemo(
    () => (fontMenuAnchor ? layers.find((l) => l.id === fontMenuAnchor.layerId) ?? null : null),
    [fontMenuAnchor, layers]
  );

  const menuRefCropUrl = useMemo(() => {
    if (!menuLayer?.origBox || !sourceImgEl) return null;
    const { x0, y0, x1, y1 } = menuLayer.origBox;
    const padX = Math.max(8, Math.round((x1 - x0) * 0.04));
    const padY = Math.max(6, Math.round((y1 - y0) * 0.12));
    const sx = Math.max(0, x0 - padX);
    const sy = Math.max(0, y0 - padY);
    const sw = Math.min(natW - sx, Math.max(10, x1 - x0 + padX * 2));
    const sh = Math.min(natH - sy, Math.max(10, y1 - y0 + padY * 2));
    const c = document.createElement('canvas');
    c.width = Math.min(360, Math.round(sw));
    c.height = Math.max(24, Math.round((sh / sw) * c.width));
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(sourceImgEl, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }, [menuLayer, sourceImgEl, natW, natH]);

  const handleBoxPointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    layer: WizardTextLayer
  ) => {
    if (editingLayerId === layer.id) return;
    e.stopPropagation();
    setSelectedLayerId(layer.id);
    setShowSpacingPop(false);
    setShowOpacityPop(false);
    const container = preview2BoxRef.current;
    if (!container) return;
    dragStateRef.current = {
      id: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: layer.left,
      origTop: layer.top,
      moved: false,
      preDragSnapshot: cloneLayers(layersRef.current),
    };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handleBoxPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    const container = preview2BoxRef.current;
    if (!st || !container) return;
    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 4) {
      st.moved = true;
      setFontMenuAnchor(null);
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dxNat = ((e.clientX - st.startX) / rect.width) * natW;
    const dyNat = ((e.clientY - st.startY) / rect.height) * natH;
    const activeLayer = layersRef.current.find((l) => l.id === st.id);
    const boxW = activeLayer?.width ?? 120;
    const boxH = activeLayer?.height ?? 40;
    let nextLeft = Math.max(0, Math.min(natW - 40, Math.round(st.origLeft + dxNat)));
    let nextTop = Math.max(0, Math.min(natH - 20, Math.round(st.origTop + dyNat)));

    // Smart center snap guides
    const snapTolX = Math.max(8, natW * 0.012);
    const snapTolY = Math.max(8, natH * 0.012);
    const snappedCx = Math.abs(nextLeft + boxW / 2 - natW / 2) <= snapTolX;
    const snappedCy = Math.abs(nextTop + boxH / 2 - natH / 2) <= snapTolY;
    if (snappedCx) nextLeft = Math.round(natW / 2 - boxW / 2);
    if (snappedCy) nextTop = Math.round(natH / 2 - boxH / 2);
    setSnapGuides({ cx: snappedCx, cy: snappedCy });

    updateLayer(st.id, { left: nextLeft, top: nextTop }, false);
  };

  const handleBoxPointerUp = (e: ReactPointerEvent<HTMLDivElement>, layer: WizardTextLayer) => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    setSnapGuides({ cx: false, cy: false });
    if (st?.moved) {
      pushHistory(st.preDragSnapshot);
    } else if (st && !st.moved && editingLayerId !== layer.id) {
      // Open draggable Reference-matched font style suggestion dropdown right beside clicked text box!
      const rect = e.currentTarget.getBoundingClientRect();
      const menuW = 284;
      const menuH = 360;
      const left = Math.max(12, Math.min(window.innerWidth - menuW - 12, rect.left));
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow >= menuH + 12
          ? rect.bottom + 8
          : Math.max(12, rect.top - menuH - 8);
      setMenuFontCategory('suggested');
      setFinderQuery(
        /^(Heading|Title|Text line)\s+\d+$/i.test(layer.text.trim()) ? '' : layer.text
      );
      setFinderProgress('');
      setFontMenuAnchor({ layerId: layer.id, left, top });
    }
  };

  const handleResizePointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    layer: WizardTextLayer,
    handle: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedLayerId(layer.id);
    setEditingLayerId(null);
    setFontMenuAnchor(null);
    resizeStateRef.current = {
      id: layer.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: layer.left,
      origTop: layer.top,
      origWidth: layer.width,
      origHeight: layer.height,
      origFontSize: layer.fontSize,
      moved: false,
      preSnapshot: cloneLayers(layersRef.current),
    };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = resizeStateRef.current;
    const container = preview2BoxRef.current;
    if (!st || !container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = ((e.clientX - st.startX) / rect.width) * natW;
    const dy = ((e.clientY - st.startY) / rect.height) * natH;
    if (Math.hypot(dx, dy) > 1) st.moved = true;

    let nextLeft = st.origLeft;
    let nextTop = st.origTop;
    let nextWidth = st.origWidth;
    let nextHeight = st.origHeight;
    let nextFontSize = st.origFontSize;

    if (st.handle === 'e') {
      nextWidth = Math.max(48, Math.round(st.origWidth + dx));
    } else if (st.handle === 'w') {
      const clampedW = Math.max(48, Math.round(st.origWidth - dx));
      nextLeft = Math.max(0, Math.round(st.origLeft + (st.origWidth - clampedW)));
      nextWidth = clampedW;
    } else {
      // Corner drag: proportional scaling of width, height & fontSize!
      const signedDx = st.handle === 'ne' || st.handle === 'se' ? dx : -dx;
      const signedDy = st.handle === 'sw' || st.handle === 'se' ? dy : -dy;
      const scaleX = (st.origWidth + signedDx) / Math.max(20, st.origWidth);
      const scaleY = (st.origHeight + signedDy) / Math.max(16, st.origHeight);
      const scale = Math.max(0.25, Math.min(4, Math.abs(signedDx) >= Math.abs(signedDy) ? scaleX : scaleY));
      nextWidth = Math.max(48, Math.round(st.origWidth * scale));
      nextHeight = Math.max(16, Math.round(st.origHeight * scale));
      nextFontSize = Math.max(10, Math.min(280, Math.round(st.origFontSize * scale)));
      if (st.handle === 'nw' || st.handle === 'sw') {
        nextLeft = Math.max(0, Math.round(st.origLeft + (st.origWidth - nextWidth)));
      }
      if (st.handle === 'nw' || st.handle === 'ne') {
        nextTop = Math.max(0, Math.round(st.origTop + (st.origHeight - nextHeight)));
      }
    }

    updateLayer(
      st.id,
      {
        left: nextLeft,
        top: nextTop,
        width: nextWidth,
        height: nextHeight,
        fontSize: nextFontSize,
      },
      false
    );
  };

  const handleResizePointerUp = () => {
    const st = resizeStateRef.current;
    resizeStateRef.current = null;
    if (st?.moved) {
      pushHistory(st.preSnapshot);
    }
  };

  const handleRunFontFinder = async (layer: WizardTextLayer) => {
    if (!sourceImgEl || !layer.origBox) return;
    const query = (finderQuery.trim() || layer.text).trim();
    if (!query || /^(Heading|Title|Text line)\s+\d+$/i.test(query)) {
      setFinderProgress('Type the exact words from the image above first.');
      return;
    }
    setFinderRunning(true);
    setFinderProgress('Preparing Reference crop…');
    try {
      const res = await findBestMatchingFontsByText({
        sourceImg: sourceImgEl,
        cleanBgImg: customBgImgEl,
        bbox: layer.origBox,
        natW,
        natH,
        text: query,
        fonts: adminFonts,
        exhaustive: finderExhaustive,
        onProgress: (done, total) => setFinderProgress(`Scanning ${done}/${total} fonts…`),
      });
      if (res.matches.length > 0) {
        const top = res.matches[0]!;
        const topCat = classifyFontStyle(top.font.family);
        recordRecentFont(top.font.family);
        updateLayer(layer.id, {
          text: query,
          fontFamily: top.font.family,
          fontWeight: top.font.weight || '400',
          fontStyle: top.font.style === 'italic' ? 'italic' : 'normal',
          styleKind: topCat,
          matchedFonts: res.matches,
        });
        setMenuFontCategory('suggested');
        setFinderProgress(`Top match: ${top.font.family} (${top.score}%) · ${res.scannedCount} scanned`);
      } else {
        setFinderProgress('No match found. Try checking the typed text.');
      }
    } catch {
      setFinderProgress('Font Finder failed. Please try again.');
    } finally {
      setFinderRunning(false);
    }
  };

  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (!title.trim()) {
      setError('Please enter a template title.');
      return;
    }
    if (!cleanBgCanvas || !uploadedFile) {
      setError('Please upload a PNG image first.');
      return;
    }

    setError(null);
    setSaving(targetStatus);
    try {
      const baseSlug = fileName.replace(/\.[^.]+$/, '') || 'template';
      let bgFile: File;
      if (customBgFile) {
        bgFile = customBgFile;
      } else {
        const bgBlob = await canvasToPngBlob(cleanBgCanvas);
        if (!bgBlob) throw new Error('Could not export clean background image');
        bgFile = new File([bgBlob], `${baseSlug}-bg.png`, { type: 'image/png' });
      }
      const uploadedBg = await uploadFile(bgFile, 'templates/originals');

      const previewBlob = await renderComposedPreviewBlob(cleanBgCanvas, layers);
      let finalPreviewUrl = uploadedBg.url;
      if (previewBlob) {
        const prevFile = new File([previewBlob], `${baseSlug}-preview.png`, { type: 'image/png' });
        const uploadedPrev = await uploadFile(prevFile, 'templates/previews');
        finalPreviewUrl = uploadedPrev.url;
      }

      const objects = layers.map((l) => ({
        id: l.id,
        type: 'textbox',
        text: l.uppercase ? l.text.toUpperCase() : l.text,
        left: l.left,
        top: l.top,
        width: l.width,
        height: l.height,
        angle: 0,
        visible: true,
        fontFamily: l.fontFamily,
        fontSize: l.fontSize,
        fontWeight: l.fontWeight,
        fontStyle: l.fontStyle,
        textAlign: l.textAlign,
        fill: l.fill,
        underline: Boolean(l.underline),
        charSpacing: l.letterSpacing ? Math.round((l.letterSpacing / Math.max(12, l.fontSize)) * 1000) : 0,
        opacity: l.opacity ?? 1,
        permissions: {
          editText: true,
          changeFont: true,
          changeFontSize: true,
          changeColor: true,
          move: true,
          resize: true,
          rotate: true,
          delete: true,
        },
      }));

      const designJson = JSON.stringify(
        {
          version: '1.0.0',
          autoAnalyzed: true,
          cleanBackground: true,
          dimensions: { width: natW, height: natH },
          background: { type: 'image', value: uploadedBg.url },
          primarySuperCategory: autoPrimarySuper,
          primarySubCategory: autoPrimarySub,
          extraCategories: autoExtraCategories,
          detectedText: detectedText.slice(0, 600),
          objects,
        },
        null,
        2
      );

      const priceCents = tier === 'free' ? 0 : Math.round(Number(priceDollars || '0') * 100);

      await apiRequest('/api/admin/templates', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: '',
          categoryId: categoryId ? Number(categoryId) : null,
          previewUrl: finalPreviewUrl,
          originalAssetUrl: uploadedBg.url,
          designJson,
          width: natW,
          height: natH,
          tier,
          priceCents,
          status: targetStatus,
        }),
      });

      await onSaved(
        targetStatus === 'published'
          ? `Template "${title.trim()}" published with ${layers.length} editable text boxes!`
          : `Template "${title.trim()}" saved as draft.`
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Save failed'
      );
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[radial-gradient(circle_at_top,#eef2ff_0%,#f8fafc_45%,#f1f5f9_100%)]">
      {/* Studio Top Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-sm shadow-indigo-500/25">
              W
            </div>
            <div className="leading-tight">
              <h2 className="text-sm font-bold tracking-tight text-slate-900">Upload Template</h2>
              <p className="text-[11px] font-medium text-slate-500">
                {step === 1
                  ? 'Upload Reference & Background PNGs'
                  : step === 2
                  ? 'Studio Editor · Match Admin fonts (No AI)'
                  : 'Title, Category, Tier & Publish'}
              </p>
            </div>
          </div>

          <div className="hidden h-6 w-px bg-slate-200 md:block" />

          <div className="hidden items-center gap-2 md:flex">
            {[
              { num: 1 as const, label: 'Upload PNG' },
              { num: 2 as const, label: 'Design Studio' },
              { num: 3 as const, label: 'Publish' },
            ].map((s, idx) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <div key={s.num} className="flex items-center gap-2">
                  <div
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                        : done
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                        active ? 'bg-white/25 text-white' : done ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-500'
                      }`}
                    >
                      {done ? <Check className="h-2.5 w-2.5" /> : s.num}
                    </span>
                    <span>{s.label}</span>
                  </div>
                  {idx < 2 && <div className={`h-px w-4 ${done ? 'bg-emerald-300' : 'bg-slate-200'}`} />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {step > 1 && (
            <button
              type="button"
              disabled={Boolean(saving)}
              onClick={() => {
                setEditingLayerId(null);
                setStep(step === 3 ? 2 : 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}

          <button
            type="button"
            disabled={processing || Boolean(saving)}
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          {step === 1 && (
            <button
              type="button"
              disabled={!uploadedFile || processing}
              onClick={() => void handleStartAnalysis()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {processing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  Next: Open Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}

          {step === 2 && (
            <button
              type="button"
              onClick={() => {
                setEditingLayerId(null);
                setStep(3);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                disabled={Boolean(saving)}
                onClick={() => void handleSave('draft')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60"
              >
                {saving === 'draft' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Draft
              </button>
              <button
                type="button"
                disabled={Boolean(saving)}
                onClick={() => void handleSave('published')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
              >
                {saving === 'published' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Publish
              </button>
            </>
          )}
        </div>
      </header>

      {error && (
        <div className="mx-auto mt-4 flex w-full max-w-5xl items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 shadow-xs">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* STEP 1: Studio Upload Screen (Reference + Optional Background) */}
      {step === 1 && (
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-5 py-8 sm:px-8">
          <div className="w-full max-w-5xl space-y-6">
            {/* Hero Intro */}
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-indigo-700 shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {uniqueAdminFonts.length} Admin fonts loaded · Pure-code text matching
              </div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Upload your template artwork
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Add your finished card on the left and an optional clean background on the right.
                We&apos;ll extract every text layer and match it to your Admin fonts.
              </p>
            </div>

            {/* Dual Upload Cards */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Slot 1: Reference Image */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingSlot('ref');
                }}
                onDragLeave={() => setDraggingSlot(null)}
                onDrop={(e) => handleDropSlot('ref', e)}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_12px_36px_-22px_rgba(15,23,42,0.22)] transition-all duration-200 ${
                  draggingSlot === 'ref'
                    ? 'border-indigo-500 ring-4 ring-indigo-500/15'
                    : referenceUrl
                    ? 'border-emerald-300'
                    : 'border-slate-200/90 hover:border-indigo-300 hover:shadow-[0_18px_44px_-22px_rgba(79,70,229,0.26)]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/75 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-white shadow-xs">
                      1
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">Reference Image</span>
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-100">
                          Required
                        </span>
                      </div>
                    </div>
                  </div>
                  {referenceUrl && (
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <Check className="h-3 w-3" />
                        Ready
                      </span>
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => {
                          setUploadedFile(null);
                          setFileName('');
                          setReferenceUrl('');
                          setSourceImgEl(null);
                        }}
                        aria-label="Remove reference image"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 p-4">
                  <div
                    onClick={() => !processing && refFileInputRef.current?.click()}
                    className={`relative flex min-h-[300px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
                      draggingSlot === 'ref'
                        ? 'border-indigo-400 bg-indigo-50/60'
                        : referenceUrl
                        ? 'border-emerald-200 bg-slate-50/60 hover:bg-slate-100/70'
                        : 'border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                    }`}
                  >
                    {referenceUrl ? (
                      <>
                        <div className="relative">
                          <img
                            src={referenceUrl}
                            alt="Reference preview"
                            className="max-h-[240px] w-auto rounded-lg bg-white object-contain shadow-md ring-1 ring-slate-200"
                          />
                        </div>
                        <p className="mt-3.5 max-w-full truncate text-xs font-semibold text-slate-800">
                          {fileName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {natW} × {natH} px · Click or drop to replace
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 ring-1 ring-indigo-100 transition group-hover:scale-105">
                          <Upload className="h-6 w-6" />
                        </div>
                        <p className="mt-4 text-base font-semibold text-slate-900">
                          Drop your finished card here
                        </p>
                        <p className="mt-1.5 max-w-[290px] text-xs leading-relaxed text-slate-500">
                          Complete design <strong className="text-slate-700">with text &amp; artwork</strong>.
                          Used to detect every line and match fonts.
                        </p>
                        <span className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition group-hover:from-indigo-700 group-hover:to-violet-700">
                          <Upload className="h-3.5 w-3.5" />
                          Choose Reference Image
                        </span>
                        <div className="mt-4 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                          {['PNG', 'JPG', 'WEBP'].map((fmt) => (
                            <span
                              key={fmt}
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5"
                            >
                              {fmt}
                            </span>
                          ))}
                          <span>· Up to 15 MB</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <input
                  ref={refFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleSelectReferenceFile(f);
                    e.target.value = '';
                  }}
                />
              </div>

              {/* Slot 2: Clean Background Image */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingSlot('bg');
                }}
                onDragLeave={() => setDraggingSlot(null)}
                onDrop={(e) => handleDropSlot('bg', e)}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_12px_36px_-22px_rgba(15,23,42,0.22)] transition-all duration-200 ${
                  draggingSlot === 'bg'
                    ? 'border-indigo-500 ring-4 ring-indigo-500/15'
                    : customBgUrl
                    ? 'border-emerald-300'
                    : 'border-slate-200/90 hover:border-indigo-300 hover:shadow-[0_18px_44px_-22px_rgba(79,70,229,0.26)]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/75 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-[11px] font-bold text-white shadow-xs">
                      2
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">Background Image</span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                        Optional · Best Quality
                      </span>
                    </div>
                  </div>
                  {customBgUrl && (
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <Check className="h-3 w-3" />
                        Ready
                      </span>
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => {
                          setCustomBgFile(null);
                          setCustomBgName('');
                          setCustomBgUrl('');
                          setCustomBgImgEl(null);
                        }}
                        aria-label="Remove background image"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 p-4">
                  <div
                    onClick={() => !processing && bgFileInputRef.current?.click()}
                    className={`relative flex min-h-[300px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
                      draggingSlot === 'bg'
                        ? 'border-indigo-400 bg-indigo-50/60'
                        : customBgUrl
                        ? 'border-emerald-200 bg-slate-50/60 hover:bg-slate-100/70'
                        : 'border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                    }`}
                  >
                    {customBgUrl ? (
                      <>
                        <img
                          src={customBgUrl}
                          alt="Background preview"
                          className="max-h-[240px] w-auto rounded-lg bg-white object-contain shadow-md ring-1 ring-slate-200"
                        />
                        <p className="mt-3.5 max-w-full truncate text-xs font-semibold text-slate-800">
                          {customBgName}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                          Clean background attached · Click or drop to replace
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 ring-1 ring-slate-200 transition group-hover:scale-105 group-hover:bg-emerald-50 group-hover:text-emerald-600 group-hover:ring-emerald-100">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                        <p className="mt-4 text-base font-semibold text-slate-900">
                          Drop clean background here
                        </p>
                        <p className="mt-1.5 max-w-[300px] text-xs leading-relaxed text-slate-500">
                          Same design <strong className="text-slate-700">without text</strong> (flowers
                          &amp; frame only). Leave empty to auto-erase text.
                        </p>
                        <span className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition group-hover:border-slate-400 group-hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          Choose Background Image
                        </span>
                        <div className="mt-4 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                          <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-700">
                            Zero-patch diff
                          </span>
                          <span>· Recommended for best results</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <input
                  ref={bgFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleSelectBackgroundFile(f);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>

            {/* Bottom Progress or Workflow Summary Bar */}
            {processing ? (
              <div className="rounded-2xl border border-indigo-200 bg-white px-6 py-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-indigo-800">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {processLabel}
                  </span>
                  <span>{processPct}%</span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-indigo-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
                    style={{ width: `${processPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-3 rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-xs sm:grid-cols-3">
                {[
                  {
                    step: '01',
                    title: 'Upload artwork',
                    desc: 'Add Reference PNG + optional clean Background',
                    active: true,
                  },
                  {
                    step: '02',
                    title: 'Detect & match fonts',
                    desc: 'Pure-code OCR places editable text boxes',
                    active: Boolean(uploadedFile),
                  },
                  {
                    step: '03',
                    title: 'Review & publish',
                    desc: 'Assign Super Category, Category & Tier',
                    active: false,
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                        item.active
                          ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      <p className="text-[11px] leading-snug text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Full-Screen Canva-Style Studio */}
      {step === 2 && (
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* LEFT SIDEBAR — Search, + Add a text box, Default text styles, Font / Layers tabs */}
          <aside className="flex w-[280px] shrink-0 flex-col border-r border-slate-200 bg-white">
            {/* Search & Add Text CTA */}
            <div className="space-y-3 border-b border-slate-100 p-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  ref={fontSearchInputRef}
                  value={fontSearch}
                  onChange={(e) => {
                    setFontSearch(e.target.value);
                    setSideTab('font');
                  }}
                  placeholder="Search fonts and combinations"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => addStyledTextLayer('box')}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-violet-700"
              >
                <Type className="h-3.5 w-3.5" />
                Add a text box
              </button>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500">Default text styles</p>
                <button
                  type="button"
                  onClick={() => addStyledTextLayer('heading')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-base font-bold text-slate-900 hover:border-violet-300 hover:bg-violet-50/40"
                >
                  Add a heading
                </button>
                <button
                  type="button"
                  onClick={() => addStyledTextLayer('subheading')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-semibold text-slate-800 hover:border-violet-300 hover:bg-violet-50/40"
                >
                  Add a subheading
                </button>
                <button
                  type="button"
                  onClick={() => addStyledTextLayer('body')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-[11px] text-slate-600 hover:border-violet-300 hover:bg-violet-50/40"
                >
                  Add a little bit of body text
                </button>
              </div>
            </div>

            {/* Tabs: Font | Layers */}
            <div className="grid grid-cols-2 border-b border-slate-200 px-2 pt-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSideTab('font')}
                className={`border-b-2 py-2.5 transition ${
                  sideTab === 'font'
                    ? 'border-violet-600 text-violet-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Font
              </button>
              <button
                type="button"
                onClick={() => setSideTab('layers')}
                className={`border-b-2 py-2.5 transition ${
                  sideTab === 'layers'
                    ? 'border-violet-600 text-violet-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Layers ({layers.length})
              </button>
            </div>

            {/* Sidebar Tab Content */}
            <div className="flex-1 overflow-y-auto p-3">
              {sideTab === 'font' ? (
                <div className="space-y-3">
                  {/* Style Filter Pills */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'calligraphy', label: 'Calligraphy' },
                        { id: 'cursive', label: 'Cursive' },
                        { id: 'serif', label: 'Serif' },
                        { id: 'sans', label: 'Sans' },
                        { id: 'display', label: 'Display' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFontCategory(cat.id)}
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition ${
                          fontCategory === cat.id
                            ? 'border-violet-600 bg-violet-50 text-violet-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Code-Matched Similar Admin Fonts (for currently selected layer) */}
                  {selectedLayer && selectedLayer.matchedFonts.length > 0 && !fontSearch && (
                    <div className="space-y-1">
                      <p className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>Similar Admin fonts</span>
                        <span className="text-[10px] font-normal text-violet-600">
                          {STYLE_LABELS[selectedLayer.styleKind]}
                        </span>
                      </p>
                      <div className="space-y-0.5">
                        {selectedLayer.matchedFonts.map((cand) => {
                          const active = selectedLayer.fontFamily === cand.font.family;
                          return (
                            <button
                              key={`match-${cand.font.id}`}
                              type="button"
                              onClick={() =>
                                applyFontToSelected(
                                  cand.font.family,
                                  cand.font.weight,
                                  cand.font.style
                                )
                              }
                              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
                                active
                                  ? 'bg-violet-50 text-violet-900'
                                  : 'hover:bg-slate-50 text-slate-800'
                              }`}
                            >
                              <span
                                style={{ fontFamily: `"${cand.font.family}", sans-serif` }}
                                className="truncate text-[16px] leading-tight"
                              >
                                {cand.font.family}
                              </span>
                              <span className="ml-2 flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-slate-400">
                                {cand.score}%
                                {active && <Check className="h-3.5 w-3.5 text-violet-600" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Full Admin Fonts List */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Admin fonts ({filteredFonts.length})
                    </p>
                    <div className="space-y-0.5">
                      {filteredFonts.map((font) => {
                        const active = selectedLayer?.fontFamily === font.family;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            disabled={!selectedLayer}
                            onClick={() =>
                              applyFontToSelected(font.family, font.weight, font.style)
                            }
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition disabled:opacity-50 ${
                              active
                                ? 'bg-violet-50 text-violet-900'
                                : 'text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              style={{ fontFamily: `"${font.family}", sans-serif` }}
                              className="truncate text-[16px] leading-tight"
                            >
                              {font.family}
                            </span>
                            {active && (
                              <Check className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {layers.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No text boxes yet. Click <strong>Add a text box</strong> above.
                    </p>
                  ) : (
                    layers.map((layer, idx) => {
                      const active = layer.id === selectedLayerId;
                      return (
                        <div
                          key={layer.id}
                          onClick={() => setSelectedLayerId(layer.id)}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
                            active
                              ? 'border-violet-300 bg-violet-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                active
                                  ? 'bg-violet-600 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {layer.text || '(empty)'}
                              </p>
                              <p className="truncate text-[10px] text-slate-500">
                                {layer.fontFamily} · {STYLE_LABELS[layer.styleKind]}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteLayer(layer.id);
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete layer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}

                  {selectedLayer?.origBox && !customBgFile && (
                    <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={selectedLayer.eraseBg}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { eraseBg: e.target.checked })
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-violet-600"
                      />
                      Erase original text behind selected box
                    </label>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* MAIN WORKSPACE — Floating Formatting Toolbar + Two Side-by-Side Full-Height Cards */}
          <main className="flex min-w-0 flex-1 flex-col bg-slate-100">
            {/* Floating Canva-Style Formatting Toolbar */}
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 px-4 pt-3 pb-2">
              <div className="relative flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 shadow-sm">
                {/* Font family pill */}
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() => setSideTab('font')}
                  className="max-w-[140px] truncate rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                  title="Choose Admin font"
                >
                  {selectedLayer?.fontFamily ?? 'Select text'}
                </button>

                <div className="mx-1 h-5 w-px bg-slate-200" />

                {/* Font size stepper */}
                <div className="flex items-center rounded-md border border-slate-200">
                  <button
                    type="button"
                    disabled={!selectedLayer}
                    onClick={() =>
                      selectedLayer &&
                      updateLayer(selectedLayer.id, {
                        fontSize: Math.max(8, selectedLayer.fontSize - 2),
                      })
                    }
                    className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={8}
                    max={280}
                    disabled={!selectedLayer}
                    value={selectedLayer?.fontSize ?? 32}
                    onChange={(e) =>
                      selectedLayer &&
                      updateLayer(selectedLayer.id, {
                        fontSize: Math.max(8, Math.min(280, Number(e.target.value) || 24)),
                      })
                    }
                    className="w-12 border-x border-slate-200 py-1 text-center text-xs font-semibold text-slate-900 focus:outline-none disabled:opacity-40"
                  />
                  <button
                    type="button"
                    disabled={!selectedLayer}
                    onClick={() =>
                      selectedLayer &&
                      updateLayer(selectedLayer.id, {
                        fontSize: Math.min(280, selectedLayer.fontSize + 2),
                      })
                    }
                    className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                {/* Text Color */}
                <label
                  className={`flex h-7 w-7 cursor-pointer flex-col items-center justify-center rounded-md hover:bg-slate-100 ${
                    !selectedLayer ? 'pointer-events-none opacity-40' : ''
                  }`}
                  title="Text color"
                >
                  <span className="text-xs font-bold leading-none text-slate-800">A</span>
                  <span
                    className="mt-0.5 h-1 w-4 rounded-full"
                    style={{ backgroundColor: selectedLayer?.fill ?? '#111827' }}
                  />
                  <input
                    type="color"
                    className="sr-only"
                    value={selectedLayer?.fill ?? '#111827'}
                    onChange={(e) =>
                      selectedLayer && updateLayer(selectedLayer.id, { fill: e.target.value })
                    }
                  />
                </label>

                <div className="mx-0.5 h-5 w-px bg-slate-200" />

                {/* Bold */}
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() =>
                    selectedLayer &&
                    updateLayer(selectedLayer.id, {
                      fontWeight: Number(selectedLayer.fontWeight) >= 700 ? '400' : '700',
                    })
                  }
                  className={`rounded-md p-1.5 disabled:opacity-40 ${
                    selectedLayer && Number(selectedLayer.fontWeight) >= 700
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Bold"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>

                {/* Italic */}
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() =>
                    selectedLayer &&
                    updateLayer(selectedLayer.id, {
                      fontStyle: selectedLayer.fontStyle === 'italic' ? 'normal' : 'italic',
                    })
                  }
                  className={`rounded-md p-1.5 disabled:opacity-40 ${
                    selectedLayer?.fontStyle === 'italic'
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Italic"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>

                {/* Underline */}
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() =>
                    selectedLayer &&
                    updateLayer(selectedLayer.id, { underline: !selectedLayer.underline })
                  }
                  className={`rounded-md p-1.5 disabled:opacity-40 ${
                    selectedLayer?.underline
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Underline"
                >
                  <Underline className="h-3.5 w-3.5" />
                </button>

                {/* Uppercase */}
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() =>
                    selectedLayer &&
                    updateLayer(selectedLayer.id, { uppercase: !selectedLayer.uppercase })
                  }
                  className={`rounded-md px-1.5 py-1 text-[11px] font-bold disabled:opacity-40 ${
                    selectedLayer?.uppercase
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Uppercase"
                >
                  aA
                </button>

                {/* Alignment */}
                <div className="mx-0.5 h-5 w-px bg-slate-200" />
                {(
                  [
                    { val: 'left', icon: AlignLeft },
                    { val: 'center', icon: AlignCenter },
                    { val: 'right', icon: AlignRight },
                  ] as const
                ).map(({ val, icon: Icon }) => (
                  <button
                    key={val}
                    type="button"
                    disabled={!selectedLayer}
                    onClick={() =>
                      selectedLayer && updateLayer(selectedLayer.id, { textAlign: val })
                    }
                    className={`rounded-md p-1.5 disabled:opacity-40 ${
                      selectedLayer?.textAlign === val
                        ? 'bg-violet-100 text-violet-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title={`Align ${val}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}

                {/* Letter Spacing Popover */}
                <div className="relative">
                  <button
                    type="button"
                    disabled={!selectedLayer}
                    onClick={() => {
                      setShowSpacingPop((v) => !v);
                      setShowOpacityPop(false);
                    }}
                    className={`rounded-md p-1.5 disabled:opacity-40 ${
                      showSpacingPop
                        ? 'bg-violet-100 text-violet-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Letter spacing"
                  >
                    <MoveHorizontal className="h-3.5 w-3.5" />
                  </button>
                  {showSpacingPop && selectedLayer && (
                    <div className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                      <div className="flex justify-between text-[11px] font-medium text-slate-600">
                        <span>Letter spacing</span>
                        <span>{selectedLayer.letterSpacing ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min={-2}
                        max={20}
                        step={0.5}
                        value={selectedLayer.letterSpacing ?? 0}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            letterSpacing: Number(e.target.value),
                          })
                        }
                        className="mt-1.5 w-full accent-violet-600"
                      />
                    </div>
                  )}
                </div>

                {/* Opacity Popover */}
                <div className="relative">
                  <button
                    type="button"
                    disabled={!selectedLayer}
                    onClick={() => {
                      setShowOpacityPop((v) => !v);
                      setShowSpacingPop(false);
                    }}
                    className={`rounded-md px-1.5 py-1 text-[10.5px] font-semibold disabled:opacity-40 ${
                      showOpacityPop
                        ? 'bg-violet-100 text-violet-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Opacity"
                  >
                    {Math.round((selectedLayer?.opacity ?? 1) * 100)}%
                  </button>
                  {showOpacityPop && selectedLayer && (
                    <div className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                      <div className="flex justify-between text-[11px] font-medium text-slate-600">
                        <span>Opacity</span>
                        <span>{Math.round((selectedLayer.opacity ?? 1) * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={selectedLayer.opacity ?? 1}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                        }
                        className="mt-1.5 w-full accent-violet-600"
                      />
                    </div>
                  )}
                </div>

                <div className="mx-0.5 h-5 w-px bg-slate-200" />

                {/* Undo / Redo */}
                <button
                  type="button"
                  disabled={!historyMeta.canUndo}
                  onClick={handleUndo}
                  className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35"
                  title="Undo (Ctrl+Z)"
                  aria-label="Undo"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!historyMeta.canRedo}
                  onClick={handleRedo}
                  className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35"
                  title="Redo (Ctrl+Y)"
                  aria-label="Redo"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>

                <div className="mx-0.5 h-5 w-px bg-slate-200" />

                {/* Duplicate & Delete */}
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() => selectedLayer && duplicateLayer(selectedLayer)}
                  className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  title="Duplicate text box"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() => selectedLayer && deleteLayer(selectedLayer.id)}
                  className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                  title="Delete text box"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Dual Side-by-Side Full-Height Cards (Reference + Editable) */}
            <div className="grid min-h-0 flex-1 gap-4 px-4 pb-3 lg:grid-cols-2">
              {/* Card 1: Reference Image */}
              <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white/60">
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      1
                    </span>
                    <span className="text-xs font-semibold text-slate-800">Reference Image</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 text-[10.5px] font-semibold text-slate-700">
                      <button
                        type="button"
                        onClick={() => setRefZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                        className="rounded-l-md px-2 py-0.5 hover:bg-slate-200/70"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => setRefZoom(1)}
                        className="min-w-[40px] border-x border-slate-200 px-1 py-0.5 text-center hover:bg-slate-200/70"
                        title="Fit full template (100%)"
                      >
                        {Math.round(refZoom * 100)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => setRefZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                        className="rounded-r-md px-2 py-0.5 hover:bg-slate-200/70"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRefBoxes((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-medium ${
                        showRefBoxes
                          ? 'bg-violet-50 text-violet-700'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      {showRefBoxes ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div ref={refViewportRef} className="min-h-0 flex-1 overflow-auto p-2">
                  <div className="flex min-h-full min-w-full items-center justify-center">
                    {(() => {
                      const fit = Math.min(
                        Math.max(0.05, (refViewSize.w - 16) / Math.max(1, natW)),
                        Math.max(0.05, (refViewSize.h - 16) / Math.max(1, natH))
                      );
                      const dispW = Math.max(80, Math.round(natW * fit * refZoom));
                      const dispH = Math.max(80, Math.round(natH * fit * refZoom));
                      return (
                        <div
                          className="relative shrink-0 overflow-hidden bg-white shadow-md"
                          style={{ width: `${dispW}px`, height: `${dispH}px` }}
                        >
                          {referenceUrl && (
                            <img
                              src={referenceUrl}
                              alt="Reference preview"
                              className="block h-full w-full object-contain select-none"
                              draggable={false}
                            />
                          )}
                          {showRefBoxes &&
                            layers.map((layer, idx) => {
                              if (!layer.origBox) return null;
                              const isSelected = layer.id === selectedLayerId;
                              return (
                                <button
                                  key={layer.id}
                                  type="button"
                                  onClick={() => setSelectedLayerId(layer.id)}
                                  className={`absolute border transition ${
                                    isSelected
                                      ? 'border-violet-600 bg-violet-500/15 ring-1 ring-violet-500'
                                      : 'border-amber-500/80 bg-amber-400/10 hover:border-violet-500'
                                  }`}
                                  style={{
                                    left: `${(layer.origBox.x0 / natW) * 100}%`,
                                    top: `${(layer.origBox.y0 / natH) * 100}%`,
                                    width: `${((layer.origBox.x1 - layer.origBox.x0) / natW) * 100}%`,
                                    height: `${((layer.origBox.y1 - layer.origBox.y0) / natH) * 100}%`,
                                  }}
                                >
                                  <span className="absolute -left-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-[9px] font-bold text-white shadow">
                                    {idx + 1}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Card 2: Editable Preview (Clean Background + Inline Editable Text Boxes) */}
              <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-violet-200 bg-white/60">
                <div className="flex shrink-0 items-center justify-between border-b border-violet-100 bg-white px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-violet-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      2
                    </span>
                    <span className="text-xs font-semibold text-slate-800">
                      {preview2Mode === 'bg-only' ? 'Background Only' : 'Editable Template'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 text-[10.5px] font-semibold text-slate-700">
                      <button
                        type="button"
                        onClick={() => setEditZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                        className="rounded-l-md px-2 py-0.5 hover:bg-slate-200/70"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditZoom(1)}
                        className="min-w-[40px] border-x border-slate-200 px-1 py-0.5 text-center hover:bg-slate-200/70"
                        title="Fit full template (100%)"
                      >
                        {Math.round(editZoom * 100)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                        className="rounded-r-md px-2 py-0.5 hover:bg-slate-200/70"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRuler((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold transition ${
                        showRuler
                          ? 'border-violet-300 bg-violet-50 text-violet-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                      title="Toggle horizontal & vertical rulers"
                    >
                      <Ruler className="h-3 w-3" />
                      Ruler
                    </button>
                    <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 text-[10.5px] font-medium">
                      <button
                        type="button"
                        onClick={() => setPreview2Mode('composed')}
                        className={`rounded px-2 py-0.5 ${
                          preview2Mode === 'composed'
                            ? 'bg-white text-violet-700 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        With Text
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreview2Mode('bg-only')}
                        className={`rounded px-2 py-0.5 ${
                          preview2Mode === 'bg-only'
                            ? 'bg-white text-violet-700 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        BG Only
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  ref={editViewportRef}
                  className="min-h-0 flex-1 overflow-auto p-2"
                  onClick={() => {
                    setEditingLayerId(null);
                    setFontMenuAnchor(null);
                    setShowSpacingPop(false);
                    setShowOpacityPop(false);
                  }}
                >
                  <div className="flex min-h-full min-w-full items-center justify-center">
                    {(() => {
                      const rulerPad = showRuler ? 24 : 0;
                      const fit = Math.min(
                        Math.max(0.05, (editViewSize.w - 20 - rulerPad) / Math.max(1, natW)),
                        Math.max(0.05, (editViewSize.h - 20 - rulerPad) / Math.max(1, natH))
                      );
                      const dispW = Math.max(80, Math.round(natW * fit * editZoom));
                      const dispH = Math.max(80, Math.round(natH * fit * editZoom));
                      const scaleFactor = (dispH || preview2Height) / Math.max(1, natH);

                      // Pick clean ruler tick step (px in natural canvas coordinates)
                      const pxPerUnit = scaleFactor;
                      const majorStep =
                        pxPerUnit * 100 >= 44
                          ? 100
                          : pxPerUnit * 200 >= 44
                            ? 200
                            : pxPerUnit * 250 >= 44
                              ? 250
                              : 500;
                      const minorStep = majorStep / 2;
                      const hTicks: number[] = [];
                      for (let v = 0; v <= natW; v += minorStep) hTicks.push(v);
                      const vTicks: number[] = [];
                      for (let v = 0; v <= natH; v += minorStep) vTicks.push(v);

                      return (
                        <div className="relative shrink-0">
                          {showRuler && (
                            <>
                              {/* Top-left ruler corner junction */}
                              <div
                                className="absolute -left-[22px] -top-[22px] flex h-[22px] w-[22px] items-center justify-center border border-slate-200 bg-slate-100 text-[8px] font-bold text-slate-400 select-none"
                                title="Canvas pixel rulers"
                              >
                                px
                              </div>

                              {/* Horizontal Top Ruler */}
                              <div
                                className="absolute -top-[22px] left-0 h-[22px] overflow-hidden border border-b-0 border-slate-200 bg-white select-none"
                                style={{ width: `${dispW}px` }}
                                aria-hidden="true"
                              >
                                {selectedLayer && (
                                  <div
                                    className="absolute bottom-0 top-0 bg-violet-200/55"
                                    style={{
                                      left: `${(selectedLayer.left / natW) * 100}%`,
                                      width: `${Math.max(0.5, (selectedLayer.width / natW) * 100)}%`,
                                    }}
                                  />
                                )}
                                {hTicks.map((val) => {
                                  const isMajor = val % majorStep === 0;
                                  return (
                                    <div
                                      key={`hr-${val}`}
                                      className="absolute bottom-0 border-l border-slate-300"
                                      style={{
                                        left: `${(val / natW) * 100}%`,
                                        height: isMajor ? '100%' : '38%',
                                      }}
                                    >
                                      {isMajor && val < natW && (
                                        <span className="ml-0.5 block pt-0.5 text-[8.5px] font-medium leading-none text-slate-500">
                                          {val}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Vertical Left Ruler */}
                              <div
                                className="absolute -left-[22px] top-0 w-[22px] overflow-hidden border border-r-0 border-slate-200 bg-white select-none"
                                style={{ height: `${dispH}px` }}
                                aria-hidden="true"
                              >
                                {selectedLayer && (
                                  <div
                                    className="absolute left-0 right-0 bg-violet-200/55"
                                    style={{
                                      top: `${(selectedLayer.top / natH) * 100}%`,
                                      height: `${Math.max(0.5, (selectedLayer.height / natH) * 100)}%`,
                                    }}
                                  />
                                )}
                                {vTicks.map((val) => {
                                  const isMajor = val % majorStep === 0;
                                  return (
                                    <div
                                      key={`vr-${val}`}
                                      className="absolute right-0 border-t border-slate-300"
                                      style={{
                                        top: `${(val / natH) * 100}%`,
                                        width: isMajor ? '100%' : '38%',
                                      }}
                                    >
                                      {isMajor && val < natH && (
                                        <span
                                          className="block origin-top-left pl-0.5 pt-0.5 text-[8px] font-medium leading-none text-slate-500"
                                          style={{ writingMode: 'vertical-rl' }}
                                        >
                                          {val}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}

                          <div
                            ref={preview2BoxRef}
                            className="relative shrink-0 bg-white shadow-md"
                            style={{ width: `${dispW}px`, height: `${dispH}px` }}
                          >
                            <div className="h-full w-full overflow-hidden">
                              {cleanBgUrl ? (
                                <img
                                  src={cleanBgUrl}
                                  alt="Editable template background"
                                  className="block h-full w-full object-contain select-none"
                                  draggable={false}
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                                  Preparing background…
                                </div>
                              )}
                            </div>

                            {/* Live smart center snap guidelines */}
                            {snapGuides.cx && (
                              <div
                                className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px -translate-x-1/2 border-l border-dashed border-fuchsia-500"
                                aria-hidden="true"
                              />
                            )}
                            {snapGuides.cy && (
                              <div
                                className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-px -translate-y-1/2 border-t border-dashed border-fuchsia-500"
                                aria-hidden="true"
                              />
                            )}

                            {preview2Mode === 'composed' &&
                              layers.map((layer) => {
                                const isSelected = layer.id === selectedLayerId;
                                const isEditing = layer.id === editingLayerId;
                                const scaledFontPx = Math.max(6, layer.fontSize * scaleFactor);
                                const scaledSpacing = (layer.letterSpacing ?? 0) * scaleFactor;
                                const displayText = layer.uppercase
                                  ? layer.text.toUpperCase()
                                  : layer.text;

                                return (
                                  <div
                                    key={layer.id}
                                    onClick={(e) => e.stopPropagation()}
                                    onPointerDown={(e) => handleBoxPointerDown(e, layer)}
                                    onPointerMove={handleBoxPointerMove}
                                    onPointerUp={(e) => handleBoxPointerUp(e, layer)}
                                    onDoubleClick={(e) => {
                                      e.stopPropagation();
                                      setFontMenuAnchor(null);
                                      setSelectedLayerId(layer.id);
                                      setEditingLayerId(layer.id);
                                    }}
                                    className={`absolute leading-[1.15] ${
                                      isEditing ? 'cursor-text' : 'cursor-move select-none'
                                    } ${
                                      layer.text.includes('\n')
                                        ? 'whitespace-pre-wrap'
                                        : 'whitespace-nowrap'
                                    } ${
                                      isSelected
                                        ? 'z-30 rounded-sm border border-violet-600 ring-1 ring-violet-400/50'
                                        : 'z-10 border border-transparent hover:border-dashed hover:border-violet-400'
                                    }`}
                                    style={{
                                      left: `${(layer.left / natW) * 100}%`,
                                      top: `${(layer.top / natH) * 100}%`,
                                      width: `${(layer.width / natW) * 100}%`,
                                      color: layer.fill,
                                      opacity: layer.opacity ?? 1,
                                      fontFamily: `"${layer.fontFamily}", sans-serif`,
                                      fontWeight: Number(layer.fontWeight) || 400,
                                      fontStyle: layer.fontStyle,
                                      textAlign: layer.textAlign,
                                      textDecoration: layer.underline ? 'underline' : 'none',
                                      letterSpacing: `${scaledSpacing}px`,
                                      fontSize: `${scaledFontPx}px`,
                                    }}
                                    title="Drag to move · Drag handles to resize · Double-click to edit"
                                  >
                                    {isSelected && !isEditing && (
                                      <>
                                        {/* 4 corner resize handles (scale box + font size) */}
                                        {(
                                          [
                                            { h: 'nw', cls: '-left-1.5 -top-1.5 cursor-nwse-resize' },
                                            { h: 'ne', cls: '-right-1.5 -top-1.5 cursor-nesw-resize' },
                                            { h: 'sw', cls: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
                                            { h: 'se', cls: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
                                          ] as const
                                        ).map(({ h, cls }) => (
                                          <div
                                            key={h}
                                            onPointerDown={(e) => handleResizePointerDown(e, layer, h)}
                                            onPointerMove={handleResizePointerMove}
                                            onPointerUp={handleResizePointerUp}
                                            title="Drag corner to resize text & box"
                                            className={`absolute z-40 h-3 w-3 rounded-full border-2 border-violet-600 bg-white shadow-sm transition-transform hover:scale-125 ${cls}`}
                                          />
                                        ))}
                                        {/* Left & right side edge handles (widen/narrow box) */}
                                        <div
                                          onPointerDown={(e) => handleResizePointerDown(e, layer, 'w')}
                                          onPointerMove={handleResizePointerMove}
                                          onPointerUp={handleResizePointerUp}
                                          title="Drag to resize box width"
                                          className="absolute -left-1 top-1/2 z-40 h-4 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full border border-violet-600 bg-white shadow-xs transition-transform hover:scale-110"
                                        />
                                        <div
                                          onPointerDown={(e) => handleResizePointerDown(e, layer, 'e')}
                                          onPointerMove={handleResizePointerMove}
                                          onPointerUp={handleResizePointerUp}
                                          title="Drag to resize box width"
                                          className="absolute -right-1 top-1/2 z-40 h-4 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full border border-violet-600 bg-white shadow-xs transition-transform hover:scale-110"
                                        />
                                      </>
                                    )}
                                    {isEditing ? (
                                    <input
                                      ref={inlineInputRef}
                                      value={layer.text}
                                      onChange={(e) =>
                                        updateLayer(layer.id, { text: e.target.value })
                                      }
                                      onBlur={() => setEditingLayerId(null)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === 'Escape') {
                                          setEditingLayerId(null);
                                        }
                                      }}
                                      style={{
                                        color: layer.fill,
                                        fontFamily: `"${layer.fontFamily}", sans-serif`,
                                        fontWeight: Number(layer.fontWeight) || 400,
                                        fontStyle: layer.fontStyle,
                                        textAlign: layer.textAlign,
                                        letterSpacing: `${scaledSpacing}px`,
                                        fontSize: `${scaledFontPx}px`,
                                        width: '100%',
                                        minWidth: '120px',
                                      }}
                                      className="bg-white/70 outline-none"
                                    />
                                  ) : (
                                    displayText
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* STEP 3: Left = Title, Category, Tier | Right = Final Preview */}
      {step === 3 && (
        <div className="flex flex-1 items-center justify-center overflow-y-auto p-6">
          <div className="grid w-full max-w-5xl gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12">
            {/* Left: Title, Category, Tier */}
            <div className="space-y-4 lg:col-span-5">
              <h3 className="text-sm font-semibold text-slate-900">Template Details</h3>

              <div>
                <label className="block text-xs font-medium text-slate-700">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Floral Dinner Party Invitation"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Tier</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as 'free' | 'premium')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
                  >
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                {tier === 'premium' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Price (USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={priceDollars}
                      onChange={(e) => setPriceDollars(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {autoPrimarySuper && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <Layers className="h-3.5 w-3.5" />
                    Auto-matched categories
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {autoPrimarySuper} › {autoPrimarySub}
                    </span>
                    {autoExtraCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setAutoExtraCategories((prev) => prev.filter((item) => item !== cat))
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <span>+{cat}</span>
                        <X className="h-2.5 w-2.5" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-800">
                  {layers.length} editable text layer{layers.length === 1 ? '' : 's'} · {natW} ×{' '}
                  {natH} px
                </p>
                <p className="text-[11px] text-slate-500">
                  Clean background PNG saved separately from editable Admin-font text layers (zero
                  patch rectangles).
                </p>
              </div>
            </div>

            {/* Right: Final Preview 2 */}
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-100 p-4 lg:col-span-7">
              <div
                ref={preview3BoxRef}
                className="relative overflow-hidden rounded-lg bg-white shadow-lg"
                style={{ maxHeight: '520px', aspectRatio: `${natW} / ${natH}` }}
              >
                {cleanBgUrl && (
                  <img
                    src={cleanBgUrl}
                    alt="Final template background"
                    className="block h-full max-h-[520px] w-auto object-contain select-none"
                    draggable={false}
                  />
                )}
                {layers.map((layer) => {
                  const scaleFactor = preview3Height / Math.max(1, natH);
                  return (
                    <div
                      key={layer.id}
                      className={`pointer-events-none absolute leading-[1.15] ${
                        layer.text.includes('\n') ? 'whitespace-pre-wrap' : 'whitespace-nowrap'
                      }`}
                      style={{
                        left: `${(layer.left / natW) * 100}%`,
                        top: `${(layer.top / natH) * 100}%`,
                        minWidth: `${(layer.width / natW) * 100}%`,
                        color: layer.fill,
                        opacity: layer.opacity ?? 1,
                        fontFamily: `"${layer.fontFamily}", sans-serif`,
                        fontWeight: Number(layer.fontWeight) || 400,
                        fontStyle: layer.fontStyle,
                        textAlign: layer.textAlign,
                        textDecoration: layer.underline ? 'underline' : 'none',
                        letterSpacing: `${(layer.letterSpacing ?? 0) * scaleFactor}px`,
                        fontSize: `${Math.max(6, layer.fontSize * scaleFactor)}px`,
                      }}
                    >
                      {layer.uppercase ? layer.text.toUpperCase() : layer.text}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Draggable Floating Font Style Suggestion Dropdown (opens ONLY on click in Editable Template) */}
      {step === 2 && fontMenuAnchor && menuLayer && (() => {
        const menuItems: Array<{
          font: AdminFontRecord;
          score: number;
          reason: string;
        }> =
          menuFontCategory === 'suggested'
            ? menuLayer.matchedFonts.length > 0
              ? menuLayer.matchedFonts
              : uniqueAdminFonts.slice(0, 6).map((font) => ({
                  font,
                  score: 0,
                  reason: 'Admin library font',
                }))
            : uniqueAdminFonts
                .filter((font) =>
                  menuFontCategory === 'all'
                    ? true
                    : classifyFontPill(font.family) === menuFontCategory
                )
                .map((font) => {
                  const matched = menuLayer.matchedFonts.find(
                    (m) => m.font.family === font.family
                  );
                  return (
                    matched ?? {
                      font,
                      score: 0,
                      reason: STYLE_LABELS[classifyFontPill(font.family)],
                    }
                  );
                });

        return (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ left: `${fontMenuAnchor.left}px`, top: `${fontMenuAnchor.top}px` }}
            className="fixed z-[60] w-[288px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Draggable Header Bar */}
            <div
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                e.preventDefault();
                menuDragRef.current = {
                  startX: e.clientX,
                  startY: e.clientY,
                  origLeft: fontMenuAnchor.left,
                  origTop: fontMenuAnchor.top,
                };
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const st = menuDragRef.current;
                if (!st) return;
                const nextLeft = Math.max(
                  8,
                  Math.min(window.innerWidth - 296, st.origLeft + (e.clientX - st.startX))
                );
                const nextTop = Math.max(
                  8,
                  Math.min(window.innerHeight - 64, st.origTop + (e.clientY - st.startY))
                );
                setFontMenuAnchor((prev) =>
                  prev ? { ...prev, left: nextLeft, top: nextTop } : prev
                );
              }}
              onPointerUp={() => {
                menuDragRef.current = null;
              }}
              title="Drag to move"
              className="flex cursor-grab select-none items-center justify-between border-b border-slate-100 bg-slate-50/90 px-3 py-2 active:cursor-grabbing"
            >
              <div className="flex items-center gap-1.5">
                <GripHorizontal className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-[11px] font-semibold text-slate-800">
                  Font style suggestions
                </span>
                <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-violet-700">
                  {STYLE_LABELS[menuLayer.styleKind]}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFontMenuAnchor(null)}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                aria-label="Close suggestions"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {menuRefCropUrl && (
              <div className="border-b border-slate-100 bg-amber-50/40 px-3 py-2">
                <p className="mb-1 text-[10px] font-medium text-slate-500">
                  From Reference Image:
                </p>
                <img
                  src={menuRefCropUrl}
                  alt="Reference text crop"
                  className="max-h-[42px] w-auto max-w-full rounded border border-slate-200/80 bg-white object-contain"
                />
                {/* Pure-Code Pixel-Overlay Font Finder (Zero AI) */}
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={finderQuery}
                      onChange={(e) => setFinderQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleRunFontFinder(menuLayer);
                        }
                      }}
                      placeholder="Type exact text shown above…"
                      className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={finderRunning}
                      onClick={() => void handleRunFontFinder(menuLayer)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-violet-600 px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                      title="Compare pixels against Admin fonts (pure code, no AI)"
                    >
                      {finderRunning ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <ScanSearch className="h-3 w-3" />
                      )}
                      Find
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <label className="inline-flex cursor-pointer items-center gap-1 select-none">
                      <input
                        type="checkbox"
                        checked={finderExhaustive}
                        onChange={(e) => setFinderExhaustive(e.target.checked)}
                        className="h-3 w-3 accent-violet-600"
                      />
                      <span>Scan all {uniqueAdminFonts.length} fonts</span>
                    </label>
                    <span className="truncate font-medium text-violet-700">
                      {finderProgress || 'No AI · pixel match'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Category Filter Pills (All | Calligraphy | Cursive | Serif | Sans | Display) */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 bg-white px-2.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(
                [
                  { id: 'suggested', label: 'Best' },
                  { id: 'all', label: 'All' },
                  { id: 'calligraphy', label: 'Calligraphy' },
                  { id: 'cursive', label: 'Cursive' },
                  { id: 'serif', label: 'Serif' },
                  { id: 'sans', label: 'Sans' },
                  { id: 'display', label: 'Display' },
                ] as const
              ).map((pill) => {
                const active = menuFontCategory === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setMenuFontCategory(pill.id)}
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold transition ${
                      active
                        ? 'border-violet-400 bg-violet-50 text-violet-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-800'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {/* Recently Used Fonts (max 4) */}
            {recentFonts.length > 0 && (
              <div className="border-b border-slate-100 bg-slate-50/60 px-2.5 py-2">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Recently used
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {recentFonts.slice(0, 4).map((family) => {
                    const matchedFont = adminFonts.find((f) => f.family === family);
                    const active = menuLayer.fontFamily === family;
                    return (
                      <button
                        key={family}
                        type="button"
                        onClick={() => {
                          if (matchedFont?.fileUrl) {
                            void loadRemoteFontPreview(
                              matchedFont.family,
                              resolveAdminFontUrl(matchedFont.fileUrl)
                            );
                          }
                          recordRecentFont(family);
                          updateLayer(menuLayer.id, {
                            fontFamily: family,
                            fontWeight: matchedFont?.weight || '400',
                            fontStyle: matchedFont?.style === 'italic' ? 'italic' : 'normal',
                          });
                        }}
                        className={`truncate rounded-md border px-2 py-1 text-left text-[12.5px] leading-tight transition ${
                          active
                            ? 'border-violet-300 bg-violet-50 text-violet-800'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300 hover:bg-violet-50/40'
                        }`}
                        style={{ fontFamily: `"${family}", sans-serif` }}
                        title={family}
                      >
                        {family}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="max-h-[210px] overflow-y-auto p-1.5">
              {menuItems.length === 0 ? (
                <p className="px-2 py-4 text-center text-[11px] text-slate-400">
                  No Admin fonts in this category.
                </p>
              ) : (
                menuItems.map((cand) => {
                  const active = menuLayer.fontFamily === cand.font.family;
                  return (
                    <button
                      key={cand.font.id}
                      type="button"
                      onClick={() => {
                        if (cand.font.fileUrl) {
                          void loadRemoteFontPreview(
                            cand.font.family,
                            resolveAdminFontUrl(cand.font.fileUrl)
                          );
                        }
                        recordRecentFont(cand.font.family);
                        updateLayer(menuLayer.id, {
                          fontFamily: cand.font.family,
                          fontWeight: cand.font.weight || '400',
                          fontStyle: cand.font.style === 'italic' ? 'italic' : 'normal',
                        });
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                        active
                          ? 'bg-violet-50 text-violet-900 ring-1 ring-violet-200'
                          : 'text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          style={{ fontFamily: `"${cand.font.family}", sans-serif` }}
                          className="truncate text-[17px] leading-tight"
                        >
                          {cand.font.family}
                        </p>
                        <p className="truncate text-[10px] text-slate-400">{cand.reason}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {cand.score > 0 && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {cand.score}%
                          </span>
                        )}
                        {active && <Check className="h-3.5 w-3.5 text-violet-600" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-1.5">
              <button
                type="button"
                onClick={() => {
                  setSideTab('font');
                  setFontMenuAnchor(null);
                  window.setTimeout(() => fontSearchInputRef.current?.focus(), 20);
                }}
                className="w-full text-center text-[11px] font-semibold text-violet-700 hover:text-violet-900"
              >
                Browse all {uniqueAdminFonts.length} Admin fonts →
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

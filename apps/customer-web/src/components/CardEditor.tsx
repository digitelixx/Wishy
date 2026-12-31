import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Canvas,
  Circle,
  Ellipse,
  FabricImage,
  FabricObject,
  Group,
  loadSVGFromString,
  Path,
  Rect,
  Textbox,
} from 'fabric';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpToLine,
  Bold,
  CalendarCheck,
  CaseUpper,
  Check,
  ChevronRight,
  Copy,
  Download,
  Frame,
  ImagePlus,
  Italic,
  Minus,
  MoveVertical,
  Palette,
  Plus,
  Printer,
  Redo2,
  Save,
  Search,
  Sparkles,
  Trash2,
  Type,
  Underline,
  Undo2,
  Ungroup,
  Upload,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  findWeddingVectorTemplate,
  type WeddingVectorTemplate,
} from '../data/weddingVectorTemplates';
import {
  extractEditableTextLayersFromImage,
  readOcrCache,
  writeOcrCache,
  type DetectedEditableLine,
} from '../utils/ocrTemplateText';
import { WishyLogo } from './Header';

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
  type: 'text' | 'textbox' | 'image' | 'decorative' | 'shape' | 'ellipse';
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
  fontStyle?: string;
  textAlign?: string;
  charSpacing?: number;
  lineHeight?: number;
  underline?: boolean;
  opacity?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  rx?: number;
  ry?: number;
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
  previewUrl?: string | null;
  htmlContent?: string | null;
  cssContent?: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

type FrameShapeType =
  | 'arch'
  | 'rounded'
  | 'circle'
  | 'oval'
  | 'heart'
  | 'diamond'
  | 'square';

interface FrameMeta {
  isFrame: true;
  isPlaceholder: boolean;
  frameType: FrameShapeType;
  slotW: number;
  slotH: number;
}

interface FramePreset {
  id: FrameShapeType;
  label: string;
  slotW: number;
  slotH: number;
  previewSvg: string;
}

const FRAME_PRESETS: FramePreset[] = [
  {
    id: 'arch',
    label: 'Arch',
    slotW: 230,
    slotH: 290,
    previewSvg: `<svg viewBox="0 0 80 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 90V42C12 24.3 24.5 10 40 10C55.5 10 68 24.3 68 42V90H12Z" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'rounded',
    label: 'Rounded',
    slotW: 240,
    slotH: 300,
    previewSvg: `<svg viewBox="0 0 80 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="12" width="56" height="76" rx="12" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'circle',
    label: 'Circle',
    slotW: 230,
    slotH: 230,
    previewSvg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="36" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'oval',
    label: 'Oval',
    slotW: 210,
    slotH: 270,
    previewSvg: `<svg viewBox="0 0 80 100" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="50" rx="28" ry="38" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'heart',
    label: 'Heart',
    slotW: 230,
    slotH: 220,
    previewSvg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M50 84C50 84 14 60 14 34C14 21 24 12 36 12C43 12 48 16 50 22C52 16 57 12 64 12C76 12 86 21 86 34C86 60 50 84 50 84Z" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'diamond',
    label: 'Diamond',
    slotW: 230,
    slotH: 250,
    previewSvg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="50,10 88,50 50,90 12,50" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'square',
    label: 'Square',
    slotW: 230,
    slotH: 230,
    previewSvg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="16" width="68" height="68" rx="6" fill="#e8eef7" stroke="#9fb3ce" stroke-width="2.5"/></svg>`,
  },
];

const TEXT_COMBOS = [
  {
    id: 'save-the-date',
    label: 'Save the Date',
    text: 'SAVE THE DATE',
    fontFamily: 'Manrope',
    fontSize: 18,
    fontWeight: '700',
    fontStyle: 'normal' as const,
    charSpacing: 260,
    fill: '#b98e3b',
  },
  {
    id: 'wedding-names',
    label: 'Aarav & Meera',
    text: 'Aarav & Meera',
    fontFamily: 'Cormorant Garamond',
    fontSize: 52,
    fontWeight: '600',
    fontStyle: 'italic' as const,
    charSpacing: 0,
    fill: '#0e1726',
  },
  {
    id: 'festive-title',
    label: 'Warm Wishes',
    text: 'Warm Wishes',
    fontFamily: 'Urbanist',
    fontSize: 44,
    fontWeight: '600',
    fontStyle: 'normal' as const,
    charSpacing: 20,
    fill: '#6e1f2f',
  },
  {
    id: 'party-invite',
    label: 'Let’s Celebrate!',
    text: "Let's Celebrate!",
    fontFamily: 'Cormorant Garamond',
    fontSize: 48,
    fontWeight: '700',
    fontStyle: 'normal' as const,
    charSpacing: 0,
    fill: '#15392a',
  },
  {
    id: 'event-meta',
    label: 'Date · Time · Venue',
    text: 'Saturday, Dec 25 · 7:00 PM\nGrand Ballroom, City Palace',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 16,
    fontWeight: '500',
    fontStyle: 'normal' as const,
    charSpacing: 40,
    fill: '#334155',
  },
];

function createShapeGeometry(
  frameType: FrameShapeType,
  width: number,
  height: number,
  opts?: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeDashArray?: number[];
  }
): FabricObject {
  const fill = opts?.fill ?? '#eef2f7';
  const stroke = opts?.stroke;
  const strokeWidth = opts?.strokeWidth ?? 0;
  const strokeDashArray = opts?.strokeDashArray;
  const common = {
    originX: 'center' as const,
    originY: 'center' as const,
    left: 0,
    top: 0,
    fill,
    stroke,
    strokeWidth,
    strokeDashArray,
  };

  if (frameType === 'circle') {
    return new Circle({
      ...common,
      radius: Math.min(width, height) / 2,
    });
  }
  if (frameType === 'oval') {
    return new Ellipse({
      ...common,
      rx: width / 2,
      ry: height / 2,
    });
  }
  if (frameType === 'rounded') {
    return new Rect({
      ...common,
      width,
      height,
      rx: Math.min(width, height) * 0.14,
      ry: Math.min(width, height) * 0.14,
    });
  }
  if (frameType === 'square') {
    const s = Math.min(width, height);
    return new Rect({
      ...common,
      width: s,
      height: s,
      rx: s * 0.06,
      ry: s * 0.06,
    });
  }
  if (frameType === 'arch') {
    const r = width / 2;
    const hw = width / 2;
    const hh = height / 2;
    const d = `M ${-hw} ${hh} L ${-hw} ${-hh + r} A ${r} ${r} 0 0 1 ${hw} ${-hh + r} L ${hw} ${hh} Z`;
    return new Path(d, { ...common });
  }
  if (frameType === 'heart') {
    const d = `M 0 38 C 0 38 -48 8 -48 -18 C -48 -35 -35 -46 -20 -46 C -10 -46 -3 -40 0 -33 C 3 -40 10 -46 20 -46 C 35 -46 48 -35 48 -18 C 48 8 0 38 0 38 Z`;
    const p = new Path(d, { ...common });
    const sx = width / 96;
    const sy = height / 84;
    p.set({ scaleX: sx, scaleY: sy });
    return p;
  }
  // diamond
  const hw = width / 2;
  const hh = height / 2;
  const d = `M 0 ${-hh} L ${hw} 0 L 0 ${hh} L ${-hw} 0 Z`;
  return new Path(d, { ...common });
}

interface StickerItem {
  id: string;
  label: string;
  category: 'Celebration' | 'Floral & Stars' | 'Festivals' | 'Wedding';
  svg: string;
}

const STICKERS: StickerItem[] = [
  {
    id: 'sparkle-gold',
    label: 'Gold Sparkle',
    category: 'Floral & Stars',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M40 4L47 33L76 40L47 47L40 76L33 47L4 40L33 33Z" fill="#d4a644"/></svg>`,
  },
  {
    id: 'star-eight',
    label: 'Eight-Point Star',
    category: 'Floral & Stars',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M40 4L46 28L66 14L52 34L76 40L52 46L66 66L46 52L40 76L34 52L14 66L28 46L4 40L28 34L14 14L34 28Z" fill="#c59a42"/></svg>`,
  },
  {
    id: 'heart-rose',
    label: 'Rose Heart',
    category: 'Wedding',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M40 68C40 68 12 49 12 28C12 18 20 12 28 12C33 12 37 15 40 20C43 15 47 12 52 12C60 12 68 18 68 28C68 49 40 68 40 68Z" fill="#d65b70"/></svg>`,
  },
  {
    id: 'rings-gold',
    label: 'Wedding Rings',
    category: 'Wedding',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 64" fill="none"><circle cx="36" cy="34" r="19" stroke="#d4a644" stroke-width="5"/><circle cx="60" cy="34" r="19" stroke="#c59a42" stroke-width="5"/><path d="M48 6L52 14L48 22L44 14Z" fill="#f5dba0"/></svg>`,
  },
  {
    id: 'lotus-blossom',
    label: 'Golden Lotus',
    category: 'Floral & Stars',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72" fill="none"><ellipse cx="48" cy="30" rx="11" ry="22" fill="#e5c171"/><ellipse cx="29" cy="36" rx="10" ry="20" transform="rotate(-32 29 36)" fill="#d4a644"/><ellipse cx="67" cy="36" rx="10" ry="20" transform="rotate(32 67 36)" fill="#d4a644"/><path d="M12 56C28 50 68 50 84 56" stroke="#b98e3b" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'diya-lamp',
    label: 'Festival Diya',
    category: 'Festivals',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none"><path d="M48 10C57 25 60 34 60 44C60 51 54.6 56 48 56C41.4 56 36 51 36 44C36 34 39 25 48 10Z" fill="#f5b841"/><path d="M48 24C52 32 54 38 54 44C54 48 51.3 51 48 51C44.7 51 42 48 42 44C42 38 44 32 48 24Z" fill="#fff3b8"/><path d="M14 58C14 78 30 88 48 88C66 88 82 78 82 58Z" fill="#c58c32"/></svg>`,
  },
  {
    id: 'crescent-moon',
    label: 'Crescent & Star',
    category: 'Festivals',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" fill="none"><path d="M54 14C38 14 25 27 25 43C25 59 38 72 54 72C60 72 65.5 70.2 70 67C64.5 74.5 55.8 79 46 79C29.5 79 16 65.5 16 49C16 32.5 29.5 19 46 19C48.8 19 51.5 19.4 54 20V14Z" fill="#dfb663"/><path d="M62 24L65 32L73 35L65 38L62 46L59 38L51 35L59 32Z" fill="#f5dba0"/></svg>`,
  },
  {
    id: 'champagne-toast',
    label: 'Champagne Toast',
    category: 'Celebration',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none"><g transform="rotate(-14 36 52)"><path d="M26 22H46L42 52C41.4 56 39 58 36 58C33 58 30.6 56 30 52Z" stroke="#d4a644" stroke-width="3.5" fill="#f7e5b8"/><line x1="36" y1="58" x2="36" y2="80" stroke="#d4a644" stroke-width="3.5"/><line x1="25" y1="80" x2="47" y2="80" stroke="#d4a644" stroke-width="4" stroke-linecap="round"/></g><g transform="rotate(14 60 52)"><path d="M50 22H70L66 52C65.4 56 63 58 60 58C57 58 54.6 56 54 52Z" stroke="#d4a644" stroke-width="3.5" fill="#f7e5b8"/><line x1="60" y1="58" x2="60" y2="80" stroke="#d4a644" stroke-width="3.5"/><line x1="49" y1="80" x2="71" y2="80" stroke="#d4a644" stroke-width="4" stroke-linecap="round"/></g></svg>`,
  },
  {
    id: 'balloon-party',
    label: 'Party Balloon',
    category: 'Celebration',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 96" fill="none"><ellipse cx="36" cy="36" rx="22" ry="26" fill="#e35c36"/><path d="M36 62L32 69H40L36 62Z" fill="#c94b28"/><path d="M36 69C32 76 42 82 35 90" stroke="#94a3b8" stroke-width="2" fill="none"/></svg>`,
  },
  {
    id: 'crown-royal',
    label: 'Royal Crown',
    category: 'Celebration',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 64" fill="none"><path d="M10 52L18 18L36 36L48 10L60 36L78 18L86 52Z" fill="#d4a644" stroke="#b98e3b" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="52" width="76" height="8" rx="3" fill="#b98e3b"/></svg>`,
  },
  {
    id: 'wreath-green',
    label: 'Festive Wreath',
    category: 'Festivals',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none"><circle cx="48" cy="48" r="30" stroke="#2c7a52" stroke-width="10" stroke-dasharray="10 5"/><circle cx="48" cy="18" r="5" fill="#d93832"/><circle cx="78" cy="48" r="5" fill="#d93832"/><circle cx="48" cy="78" r="5" fill="#d93832"/><circle cx="18" cy="48" r="5" fill="#d93832"/></svg>`,
  },
  {
    id: 'ribbon-divider',
    label: 'Gold Divider',
    category: 'Wedding',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 28" fill="none"><line x1="6" y1="14" x2="76" y2="14" stroke="#c59a42" stroke-width="2"/><path d="M90 4L100 14L90 24L80 14Z" fill="#c59a42"/><line x1="104" y1="14" x2="174" y2="14" stroke="#c59a42" stroke-width="2"/></svg>`,
  },
];

const THEME_SWATCHES = [
  { name: 'Royal Navy', bg: '#0e192b', border: '#d8b66c', text: '#f2d59b' },
  { name: 'Ivory Gold', bg: '#faf4e8', border: '#c59a42', text: '#0e1726' },
  { name: 'Emerald', bg: '#15392a', border: '#dfb663', text: '#f2d59b' },
  { name: 'Burgundy', bg: '#6e1f2f', border: '#f2d59b', text: '#fdf1dc' },
  { name: 'Blush Rose', bg: '#f9f1ef', border: '#c59a42', text: '#7d3a34' },
  { name: 'Pure White', bg: '#ffffff', border: '#d8b66c', text: '#0e1726' },
  { name: 'Cobalt', bg: '#173054', border: '#dfb663', text: '#ffffff' },
  { name: 'Sandstone', bg: '#efe4d4', border: '#c45b2b', text: '#3e2112' },
];

const FONT_OPTIONS = [
  'Pinyon Script',
  'Great Vibes',
  'Alex Brush',
  'Allura',
  'Parisienne',
  'Italianno',
  'Herr Von Muellerhoff',
  'Dancing Script',
  'Sacramento',
  'Tangerine',
  'Satisfy',
  'Yellowtail',
  'Caveat',
  'Playfair Display',
  'Cormorant Garamond',
  'Cinzel',
  'Libre Baskerville',
  'EB Garamond',
  'Lora',
  'Manrope',
  'Montserrat',
  'Plus Jakarta Sans',
  'Urbanist',
  'Poppins',
  'Quicksand',
  'Fredoka',
  'Pacifico',
  'Lobster',
  'Abril Fatface',
  'Bebas Neue',
  'Noto Serif Devanagari',
  'Georgia',
  'Arial',
];

const loadedAdminFontSet = new Set<string>();
let adminFontsCatalogPromise: Promise<Array<{ family: string; fileUrl: string; weight: string; style: string }>> | null = null;

async function fetchPublishedAdminFonts() {
  if (!adminFontsCatalogPromise) {
    adminFontsCatalogPromise = fetch(`${API_BASE}/api/public/fonts`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: Array<{ family: string; fileUrl: string; weight: string; style: string }> } | null) =>
        Array.isArray(json?.data) ? json.data : []
      )
      .catch(() => []);
  }
  return adminFontsCatalogPromise;
}

async function ensureFontFamiliesLoaded(families: string[]): Promise<void> {
  if (typeof FontFace === 'undefined' || !document.fonts) return;
  const catalog = await fetchPublishedAdminFonts();
  const wanted = new Set(families.filter(Boolean).map((f) => f.trim().toLowerCase()));

  const toLoad = catalog.filter(
    (item) =>
      wanted.has(item.family.trim().toLowerCase()) &&
      !loadedAdminFontSet.has(`${item.family}|${item.fileUrl}`)
  );

  await Promise.all(
    toLoad.map(async (item) => {
      const key = `${item.family}|${item.fileUrl}`;
      loadedAdminFontSet.add(key);
      try {
        const srcUrl =
          /^https?:\/\//i.test(item.fileUrl) || item.fileUrl.startsWith('data:')
            ? item.fileUrl
            : item.fileUrl.startsWith('/api/')
              ? `${API_BASE}${item.fileUrl}`
              : item.fileUrl;
        const face = new FontFace(item.family, `url("${srcUrl}")`, {
          weight: item.weight || '400',
          style: item.style || 'normal',
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
      } catch {
        // Silently fall back if font URL unreachable
      }
    })
  );

  // Also trigger browser font load so Fabric measures exact glyph widths immediately
  await Promise.all(
    Array.from(wanted).map((fam) =>
      document.fonts.load(`400 32px "${fam}"`).catch(() => [])
    )
  );
  if (document.fonts.ready) {
    await document.fonts.ready.catch(() => undefined);
  }
}

function measureSingleLineCanvasWidth(
  text: string,
  fontFamily: string,
  fontSize: number,
  fontWeight: string | number,
  fontStyle: string,
  charSpacing: number
): number {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (!ctx) return 0;
  ctx.font = `${fontStyle || 'normal'} ${fontWeight || '400'} ${fontSize}px "${fontFamily}", sans-serif`;
  const base = ctx.measureText(text).width;
  const extra = charSpacing ? ((charSpacing / 1000) * fontSize * Math.max(0, text.length - 1)) : 0;
  return base + extra;
}

const QUICK_COLOR_SWATCHES = [
  '#0e1726',
  '#5e0a12',
  '#c59a42',
  '#849679',
  '#15392a',
  '#e88a42',
  '#ec6f98',
  '#ffffff',
];

const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : (
      (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
        ?.PUBLIC_API_URL ?? 'http://localhost:8787'
    ).replace(/\/+$/, '');

function buildBlankOwnTemplateFromUrl(sp: URLSearchParams): PublicTemplateDetail {
  const title = sp.get('title') ?? 'My Custom Design';
  const category = sp.get('category') ?? 'Custom';
  const bg = sp.get('bg') ?? '#ffffff';
  const rawW = Number(sp.get('width') ?? 560);
  const rawH = Number(sp.get('height') ?? 780);
  const ratio =
    Number.isFinite(rawW) && Number.isFinite(rawH) && rawW > 0 && rawH > 0
      ? rawH / rawW
      : 780 / 560;
  const width = 560;
  const height = Math.max(420, Math.min(820, Math.round(width * ratio)));

  const doc: DesignDocument = {
    version: '1.0',
    dimensions: { width, height },
    background: { type: 'color', value: bg === '#0e192b' ? '#ffffff' : bg },
    objects: [
      {
        id: 'own-border',
        type: 'shape',
        left: 24,
        top: 24,
        width: width - 48,
        height: height - 48,
        fill: 'transparent',
        stroke: '#d8b66c',
        strokeWidth: 1.5,
        rx: 16,
        ry: 16,
        permissions: { move: true, resize: true, rotate: false },
      },
    ],
  };

  return {
    id: 0,
    title,
    categoryName: category,
    designJson: JSON.stringify(doc),
    width,
    height,
    tier: 'free',
    priceCents: 0,
  };
}

function buildSynthesizedTemplateFromUrl(sp: URLSearchParams): PublicTemplateDetail {
  const title = sp.get('title') ?? 'Special Invitation';
  const eyebrow = sp.get('eyebrow') ?? 'You Are Invited';
  const subtitle = sp.get('subtitle') ?? 'Dec 25 · 8:00 PM · Grand Venue';
  const bg = sp.get('bg') ?? '#0e192b';
  const border = sp.get('border') ?? '#d8b66c';
  const textColor = sp.get('textColor') ?? '#f2d59b';
  const accentColor = sp.get('accentColor') ?? '#dfb663';
  const symbol = sp.get('symbol') ?? '✦';
  const fontStyle = sp.get('fontStyle');
  const titleFont =
    fontStyle === 'sans' ? 'Urbanist' : 'Cormorant Garamond';

  const width = 560;
  const height = 780;

  const doc: DesignDocument = {
    version: '1.0',
    dimensions: { width, height },
    background: { type: 'color', value: bg },
    objects: [
      {
        id: 'outer-border',
        type: 'shape',
        left: 28,
        top: 28,
        width: width - 56,
        height: height - 56,
        fill: 'transparent',
        stroke: border,
        strokeWidth: 2,
        rx: 18,
        ry: 18,
        permissions: { move: false, resize: false, rotate: false },
      },
      {
        id: 'eyebrow',
        type: 'textbox',
        left: 60,
        top: 118,
        width: width - 120,
        text: eyebrow.toUpperCase(),
        fontFamily: 'Manrope',
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
        charSpacing: 220,
        fill: accentColor,
      },
      {
        id: 'symbol',
        type: 'textbox',
        left: 60,
        top: 235,
        width: width - 120,
        text: symbol,
        fontFamily: 'Georgia',
        fontSize: 48,
        fontWeight: '400',
        textAlign: 'center',
        fill: accentColor,
      },
      {
        id: 'title',
        type: 'textbox',
        left: 50,
        top: 325,
        width: width - 100,
        text: title,
        fontFamily: titleFont,
        fontSize: 58,
        fontWeight: '600',
        fontStyle: fontStyle === 'italic' ? 'italic' : 'normal',
        textAlign: 'center',
        fill: textColor,
      },
      {
        id: 'subtitle',
        type: 'textbox',
        left: 60,
        top: 560,
        width: width - 120,
        text: subtitle,
        fontFamily: 'Manrope',
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        charSpacing: 120,
        fill: textColor,
      },
    ],
  };

  return {
    id: 0,
    title,
    categoryName: eyebrow,
    designJson: JSON.stringify(doc),
    width,
    height,
    tier: 'free',
    priceCents: 0,
  };
}

export function CardEditor() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const htmlRootRef = useRef<HTMLDivElement | null>(null);
  const selectedHtmlElRef = useRef<HTMLElement | null>(null);
  const historyRef = useRef<string[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const restoringHistoryRef = useRef(false);

  const [template, setTemplate] = useState<PublicTemplateDetail | null>(null);
  const [vectorTemplate, setVectorTemplate] =
    useState<WeddingVectorTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<'text' | 'frames' | 'sticker' | 'theme' | null>(null);
  const [textSearch, setTextSearch] = useState('');
  const [stickerSearch, setStickerSearch] = useState('');
  const [stickerCat, setStickerCat] = useState<string>('All');
  const [pendingFrameType, setPendingFrameType] = useState<FrameShapeType>('arch');
  const frameUploadInputRef = useRef<HTMLInputElement | null>(null);
  const pendingReplaceTargetRef = useRef<FabricObject | null>(null);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [canvasBgColor, setCanvasBgColor] = useState('#ffffff');
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [spacingOpen, setSpacingOpen] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<{
    running: boolean;
    label: string;
    progress: number;
    count?: number;
  } | null>(null);
  const [hasBgForOcr, setHasBgForOcr] = useState(false);
  const bgSourceUrlRef = useRef<string | null>(null);
  const canvasLogicalSizeRef = useRef<{ width: number; height: number }>({
    width: 560,
    height: 780,
  });

  const [rsvpForm, setRsvpForm] = useState({
    date: 'Saturday, Dec 25, 2026',
    time: '7:00 PM Onwards',
    venue: 'Grand Ballroom, City Palace',
    host: 'Hosted by The Sharma Family',
    contact: 'RSVP: +91 98765 43210',
  });

  const [selectedProps, setSelectedProps] = useState<{
    type: string;
    isGroup?: boolean;
    text?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string | number;
    fontStyle?: string;
    underline?: boolean;
    textAlign?: string;
    charSpacing?: number;
    lineHeight?: number;
    opacity?: number;
    fill?: string;
    frameMeta?: FrameMeta;
    permissions: ElementPermissions;
  } | null>(null);

  // Load DB template (?templateId=...), layered vector template (?vectorId=...), blank own mode (?mode=own), or synthesized curated template (?title=...)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const tplId = sp.get('templateId');
    const vectorId = sp.get('vectorId');
    const mode = sp.get('mode');
    const panel = sp.get('panel');

    if (
      panel === 'text' ||
      panel === 'frames' ||
      panel === 'sticker' ||
      panel === 'theme'
    ) {
      setDrawer(panel);
    }

    if (vectorId) {
      const vt = findWeddingVectorTemplate(vectorId);
      if (vt) {
        setVectorTemplate(vt);
        setTemplate({
          id: 0,
          title: vt.title,
          categoryName: vt.subCategory,
          designJson: JSON.stringify({
            version: '1.0',
            dimensions: { width: vt.width, height: vt.height },
            background: { type: 'color', value: vt.backgroundColor },
            objects: [],
          }),
          width: vt.width,
          height: vt.height,
          tier: 'free',
          priceCents: 0,
        });
        setLoading(false);
        return;
      }
    }

    if (mode === 'own' || mode === 'blank') {
      setTemplate(buildBlankOwnTemplateFromUrl(sp));
      setDrawer('frames');
      setLoading(false);
      return;
    }

    if (!tplId) {
      setTemplate(buildSynthesizedTemplateFromUrl(sp));
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/api/public/templates/${tplId}`)
      .then((r) => r.json())
      .then(
        (json: {
          success: boolean;
          data?: PublicTemplateDetail;
          error?: { message: string };
        }) => {
          if (!json.success || !json.data) {
            setError(json.error?.message ?? 'Template not found');
          } else {
            let linkedVector: WeddingVectorTemplate | null = null;
            try {
              const parsed = JSON.parse(json.data.designJson) as {
                vectorId?: string;
              };
              linkedVector = findWeddingVectorTemplate(
                parsed.vectorId ?? null
              );
            } catch {
              // ignore invalid json
            }
            if (linkedVector) {
              setVectorTemplate(linkedVector);
            }
            setTemplate(json.data);
          }
        }
      )
      .catch(() => setError('Failed to load template'))
      .finally(() => setLoading(false));
  }, []);

  const syncSelection = useCallback(() => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!active) {
      setSelectedProps(null);
      setSpacingOpen(false);
      return;
    }
    const perms =
      (active as unknown as { customPermissions?: ElementPermissions })
        .customPermissions ?? {};
    const frameMeta = (
      active as unknown as { customFrameMeta?: FrameMeta }
    ).customFrameMeta;
    const firstFill = (() => {
      if (typeof active.fill === 'string' && active.fill !== 'transparent') {
        return active.fill;
      }
      if (active instanceof Group) {
        const child = active
          .getObjects()
          .find(
            (o) =>
              typeof o.fill === 'string' &&
              o.fill !== 'none' &&
              o.fill !== 'transparent'
          );
        if (child && typeof child.fill === 'string') return child.fill;
        const stroked = active
          .getObjects()
          .find(
            (o) =>
              typeof o.stroke === 'string' &&
              o.stroke !== 'none' &&
              o.stroke !== 'transparent'
          );
        if (stroked && typeof stroked.stroke === 'string') return stroked.stroke;
      }
      if (
        typeof active.stroke === 'string' &&
        active.stroke !== 'none' &&
        active.stroke !== 'transparent'
      ) {
        return active.stroke;
      }
      return '#0e1726';
    })();

    if (
      active instanceof Textbox ||
      active.type === 'text' ||
      active.type === 'i-text'
    ) {
      const tObj = active as Textbox;
      setSelectedProps({
        type: 'textbox',
        isGroup: false,
        text: tObj.text,
        fontSize: Math.round(tObj.fontSize ?? 32),
        fontFamily: tObj.fontFamily ?? 'Cormorant Garamond',
        fontWeight: tObj.fontWeight ?? '400',
        fontStyle: tObj.fontStyle ?? 'normal',
        underline: Boolean(tObj.underline),
        textAlign: tObj.textAlign ?? 'center',
        charSpacing: Math.round(tObj.charSpacing ?? 0),
        lineHeight: Number((tObj.lineHeight ?? 1.2).toFixed(2)),
        opacity: Math.round((tObj.opacity ?? 1) * 100),
        fill: String(tObj.fill ?? '#111827'),
        permissions: perms,
      });
    } else {
      setSelectedProps({
        type: frameMeta?.isFrame ? 'frame' : active.type,
        isGroup: active instanceof Group && !frameMeta?.isFrame,
        opacity: Math.round((active.opacity ?? 1) * 100),
        fill: firstFill,
        frameMeta,
        permissions: perms,
      });
    }
  }, []);

  const pushHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || restoringHistoryRef.current) return;
    const snapshot = JSON.stringify(canvas.toJSON());
    const sliced = historyRef.current.slice(0, historyIdxRef.current + 1);
    sliced.push(snapshot);
    historyRef.current = sliced.slice(-40);
    historyIdxRef.current = historyRef.current.length - 1;
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(false);
  }, []);

  const restoreHistory = async (targetIdx: number) => {
    const canvas = fabricRef.current;
    const snapshot = historyRef.current[targetIdx];
    if (!canvas || !snapshot) return;
    restoringHistoryRef.current = true;
    await canvas.loadFromJSON(JSON.parse(snapshot));
    canvas.requestRenderAll();
    historyIdxRef.current = targetIdx;
    setCanUndo(targetIdx > 0);
    setCanRedo(targetIdx < historyRef.current.length - 1);
    syncSelection();
    restoringHistoryRef.current = false;
  };

  const applyOcrLinesToCanvas = useCallback(
    (canvas: Canvas, lines: DetectedEditableLine[]) => {
      // Remove any previous OCR layers before applying fresh ones
      const existingOcr = canvas
        .getObjects()
        .filter((o) => (o as unknown as { isOcrLayer?: boolean }).isOcrLayer);
      existingOcr.forEach((o) => canvas.remove(o));

      for (const line of lines) {
        const mask = new Rect({
          left: line.maskLeft,
          top: line.maskTop,
          width: line.maskWidth,
          height: line.maskHeight,
          fill: line.backgroundColor,
          rx: 2,
          ry: 2,
          selectable: false,
          evented: false,
        });
        (mask as unknown as { isOcrLayer: boolean }).isOcrLayer = true;
        canvas.add(mask);

        const tb = new Textbox(line.text, {
          left: line.maskLeft,
          top: line.top,
          width: Math.max(60, line.maskWidth),
          fontFamily: line.fontFamily,
          fontSize: line.fontSize,
          fontWeight: line.fontWeight,
          textAlign: line.textAlign,
          fill: line.textColor,
          editable: true,
          selectable: true,
        });
        (tb as unknown as { isOcrLayer: boolean }).isOcrLayer = true;
        canvas.add(tb);
      }

      canvas.requestRenderAll();
      syncSelection();
      pushHistory();
    },
    [pushHistory, syncSelection]
  );

  const runOcrConversion = useCallback(
    async (
      sourceUrl: string,
      cacheKey: string,
      forceRefresh = false
    ) => {
      const canvas = fabricRef.current;
      if (!canvas || !sourceUrl) return;

      if (!forceRefresh) {
        const cached = readOcrCache(cacheKey);
        if (cached && cached.length > 0) {
          applyOcrLinesToCanvas(canvas, cached);
          setOcrStatus({
            running: false,
            label: `${cached.length} editable text layers ready`,
            progress: 100,
            count: cached.length,
          });
          window.setTimeout(() => setOcrStatus(null), 3200);
          return;
        }
      }

      setOcrStatus({
        running: true,
        label: 'Detecting text in image…',
        progress: 5,
      });

      try {
        const { width: targetW, height: targetH } =
          canvasLogicalSizeRef.current;
        const lines = await extractEditableTextLayersFromImage(
          sourceUrl,
          targetW,
          targetH,
          (label, progress) => setOcrStatus({ running: true, label, progress })
        );
        if (fabricRef.current !== canvas) return;

        if (lines.length > 0) {
          writeOcrCache(cacheKey, lines);
          applyOcrLinesToCanvas(canvas, lines);
          setOcrStatus({
            running: false,
            label: `Converted ${lines.length} text lines — double-click any text to edit!`,
            progress: 100,
            count: lines.length,
          });
          window.setTimeout(() => setOcrStatus(null), 4500);
        } else {
          setOcrStatus({
            running: false,
            label: 'No readable text detected — use Text or Cover & replace text.',
            progress: 100,
          });
          window.setTimeout(() => setOcrStatus(null), 4000);
        }
      } catch {
        setOcrStatus({
          running: false,
          label: 'Could not auto-detect text — use Text or Cover & replace text.',
          progress: 100,
        });
        window.setTimeout(() => setOcrStatus(null), 4000);
      }
    },
    [applyOcrLinesToCanvas]
  );

  const loadDesignIntoCanvas = useCallback(
    async (tpl: PublicTemplateDetail, isCancelled?: () => boolean) => {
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
      const realCustomObjects = (doc.objects ?? []).filter(
        (el) => !(el.id === 'title-1' && el.text === 'Your Custom Text')
      );
      const onlyDummyPlaceholder = realCustomObjects.length === 0;
      const maxDisplayWidth = 480;
      let targetW = tpl.width;
      let targetH = tpl.height;

      const svgCandidate =
        tpl.originalAssetUrl?.toLowerCase().endsWith('.svg')
          ? tpl.originalAssetUrl
          : tpl.previewUrl?.toLowerCase().endsWith('.svg')
            ? tpl.previewUrl
            : null;

      let fetchedSvgText: string | null = null;
      let autoOcrUrl: string | null = null;

      if (svgCandidate) {
        const svgUrl = svgCandidate.startsWith('http')
          ? svgCandidate
          : svgCandidate.startsWith('/api/')
            ? `${API_BASE}${svgCandidate}`
            : svgCandidate;
        try {
          const resp = await fetch(svgUrl);
          if (resp.ok) {
            fetchedSvgText = await resp.text();
            const vb = fetchedSvgText.match(
              /viewBox=["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i
            );
            const wMatch = fetchedSvgText.match(/<svg[^>]*\swidth=["']([\d.]+)(?:px)?["']/i);
            const hMatch = fetchedSvgText.match(/<svg[^>]*\sheight=["']([\d.]+)(?:px)?["']/i);
            const natW = vb ? Number(vb[1]) : wMatch ? Number(wMatch[1]) : 0;
            const natH = vb ? Number(vb[2]) : hMatch ? Number(hMatch[1]) : 0;
            if (natW > 0 && natH > 0) {
              targetW = natW;
              targetH = natH;
            }
          }
        } catch {
          fetchedSvgText = null;
        }
      }

      const rasterCandidate =
        !svgCandidate && (tpl.originalAssetUrl ?? tpl.previewUrl)
          ? (tpl.originalAssetUrl ?? tpl.previewUrl)!
          : null;
      let preloadedRasterImg: FabricImage | null = null;
      let preloadedRasterUrl: string | null = null;

      if (
        rasterCandidate &&
        /\.(png|jpe?g|webp|gif)(\?|$)/i.test(rasterCandidate) &&
        onlyDummyPlaceholder
      ) {
        const rUrl = rasterCandidate.startsWith('http')
          ? rasterCandidate
          : rasterCandidate.startsWith('/api/')
            ? `${API_BASE}${rasterCandidate}`
            : rasterCandidate;
        try {
          const loaded = await FabricImage.fromURL(rUrl, {
            crossOrigin: 'anonymous',
          });
          preloadedRasterImg = loaded;
          preloadedRasterUrl = rUrl;
          if (loaded.width && loaded.height) {
            targetW = loaded.width;
            targetH = loaded.height;
          }
        } catch {
          preloadedRasterImg = null;
        }
      }

      const baseScale = Math.min(1, maxDisplayWidth / targetW);
      const bgColor =
        doc.background?.type === 'color' ? doc.background.value : '#ffffff';

      const canvas = new Canvas(canvasEl, {
        width: Math.round(targetW * baseScale),
        height: Math.round(targetH * baseScale),
        backgroundColor: bgColor,
        preserveObjectStacking: true,
      });
      setCanvasBgColor(bgColor);
      canvasLogicalSizeRef.current = { width: targetW, height: targetH };
      canvas.setZoom(baseScale);
      fabricRef.current = canvas;
      bgSourceUrlRef.current = null;
      setHasBgForOcr(false);

      // Smart SVG Loader: compact SVGs become separate movable vector objects;
      // huge traced/VTracer SVGs (>180 shapes) render cleanly as a crisp background layer so the editor never freezes or crops
      if (fetchedSvgText) {
        const shapeMatches = fetchedSvgText.match(
          /<(path|circle|ellipse|rect|polygon|polyline|line)\b/gi
        );
        const shapeCount = shapeMatches?.length ?? 0;
        const isHugeSvg = shapeCount > 180 || fetchedSvgText.length > 200_000;

        try {
          if (isHugeSvg) {
            const safeSvgText = fetchedSvgText.includes('viewBox=')
              ? fetchedSvgText
              : fetchedSvgText.replace(
                /<svg\b([^>]*)>/i,
                `<svg$1 viewBox="0 0 ${targetW} ${targetH}">`
              );
            const blobUrl = URL.createObjectURL(
              new Blob([safeSvgText], { type: 'image/svg+xml' })
            );
            const img = await FabricImage.fromURL(blobUrl);
            const coverScale = Math.max(
              targetW / (img.width ?? targetW),
              targetH / (img.height ?? targetH)
            );
            img.set({
              originX: 'center',
              originY: 'center',
              left: targetW / 2,
              top: targetH / 2,
              scaleX: coverScale,
              scaleY: coverScale,
              selectable: false,
              evented: false,
            });
            canvas.backgroundImage = img;
            bgSourceUrlRef.current = blobUrl;
            setHasBgForOcr(true);
            if (onlyDummyPlaceholder) {
              autoOcrUrl = blobUrl;
            }
          } else {
            const { objects } = await loadSVGFromString(fetchedSvgText);
            for (const obj of objects) {
              if (!obj) continue;
              // Convert SVG text nodes into double-click editable Textbox objects
              if (obj.type === 'text' || obj.type === 'i-text') {
                const raw = obj as unknown as {
                  text?: string;
                  left?: number;
                  top?: number;
                  width?: number;
                  fontFamily?: string;
                  fontSize?: number;
                  fontWeight?: string | number;
                  fontStyle?: '' | 'normal' | 'italic';
                  fill?: string;
                  angle?: number;
                };
                const tb = new Textbox(raw.text ?? '', {
                  left: raw.left ?? 0,
                  top: raw.top ?? 0,
                  width: Math.max(120, (raw.width ?? 200) * 1.15),
                  fontFamily: raw.fontFamily ?? 'Cormorant Garamond',
                  fontSize: raw.fontSize ?? 28,
                  fontWeight: raw.fontWeight ?? '400',
                  fontStyle: raw.fontStyle ?? 'normal',
                  fill: typeof raw.fill === 'string' ? raw.fill : '#111827',
                  angle: raw.angle ?? 0,
                  editable: true,
                  selectable: true,
                });
                canvas.add(tb);
              } else {
                obj.set({ selectable: true });
                canvas.add(obj);
              }
            }
            canvas.on('selection:created', syncSelection);
            canvas.on('selection:updated', syncSelection);
            canvas.on('selection:cleared', () => setSelectedProps(null));
            canvas.on('object:modified', pushHistory);
            canvas.on('text:changed', syncSelection);
            canvas.requestRenderAll();
            historyRef.current = [JSON.stringify(canvas.toJSON())];
            historyIdxRef.current = 0;
            setCanUndo(false);
            setCanRedo(false);
            return;
          }

          // For huge traced SVGs, fall through so doc.objects (masks + editable text layers) render right on top!
        } catch {
          // Fall back to designJson below
        }
      }

      if (preloadedRasterImg && preloadedRasterUrl) {
        const coverScale = Math.max(
          targetW / (preloadedRasterImg.width ?? targetW),
          targetH / (preloadedRasterImg.height ?? targetH)
        );
        preloadedRasterImg.set({
          originX: 'center',
          originY: 'center',
          left: targetW / 2,
          top: targetH / 2,
          scaleX: coverScale,
          scaleY: coverScale,
          selectable: false,
          evented: false,
        });
        canvas.backgroundImage = preloadedRasterImg;
        bgSourceUrlRef.current = preloadedRasterUrl;
        setHasBgForOcr(true);
        autoOcrUrl = preloadedRasterUrl;
      } else if (doc.background?.type === 'image' && doc.background.value) {
        const bgUrl = doc.background.value.startsWith('http')
          ? doc.background.value
          : `${API_BASE}${doc.background.value}`;
        try {
          const bgImg = await FabricImage.fromURL(bgUrl, {
            crossOrigin: 'anonymous',
          });
          const coverScale = Math.max(
            targetW / (bgImg.width ?? targetW),
            targetH / (bgImg.height ?? targetH)
          );
          bgImg.set({
            originX: 'center',
            originY: 'center',
            left: targetW / 2,
            top: targetH / 2,
            scaleX: coverScale,
            scaleY: coverScale,
            selectable: false,
            evented: false,
          });
          canvas.backgroundImage = bgImg;
          bgSourceUrlRef.current = bgUrl;
          setHasBgForOcr(true);
          if (onlyDummyPlaceholder) {
            autoOcrUrl = bgUrl;
          }
        } catch {
          // Keep solid fallback background
        }
      }

      const hasCustomBackground = Boolean(canvas.backgroundImage);

      // Load ALL published Admin fonts used in this template BEFORE creating Fabric Textboxes
      // so widths, line breaks, and script styles match Admin Preview 1:1!
      const usedFamilies = (doc.objects ?? [])
        .map((el) => el.fontFamily ?? '')
        .filter(Boolean);
      if (usedFamilies.length > 0) {
        await ensureFontFamiliesLoaded(usedFamilies);
      }

      for (const el of doc.objects ?? []) {
        // Skip Admin's untouched default dummy placeholder when a real raster/SVG background is shown
        if (
          hasCustomBackground &&
          el.id === 'title-1' &&
          el.text === 'Your Custom Text'
        ) {
          continue;
        }
        const perms = el.permissions ?? {};
        const isOcrMask = el.id.startsWith('ocr-mask-');
        const common = {
          left: el.left ?? 0,
          top: el.top ?? 0,
          angle: el.angle ?? 0,
          visible: el.visible ?? true,
          lockMovementX: isOcrMask || perms.move === false,
          lockMovementY: isOcrMask || perms.move === false,
          lockScalingX: isOcrMask || perms.resize === false,
          lockScalingY: isOcrMask || perms.resize === false,
          lockRotation: isOcrMask || perms.rotate === false,
          selectable: isOcrMask
            ? false
            : perms.move !== false || perms.editText !== false,
          evented: isOcrMask ? false : perms.move !== false || perms.editText !== false,
        };

        if (el.type === 'textbox' || el.type === 'text') {
          const textVal = el.text ?? '';
          const family = el.fontFamily ?? 'Cormorant Garamond';
          const size = el.fontSize ?? 32;
          const weight = el.fontWeight ?? '400';
          const style = (el.fontStyle as '' | 'normal' | 'italic') ?? 'normal';
          const align =
            (el.textAlign as 'left' | 'center' | 'right') ?? 'center';
          const spacing = el.charSpacing ?? 0;

          let boxWidth = el.width ?? 400;
          let boxLeft = el.left ?? 0;

          // Guarantee single-line headings (e.g. "Dinner Party") NEVER wrap onto 2 lines
          // due to minor kerning differences between CSS and Fabric.js!
          if (!textVal.includes('\n') && textVal.trim().length > 0) {
            const neededW = Math.ceil(
              measureSingleLineCanvasWidth(textVal, family, size, weight, style, spacing) * 1.12 + 12
            );
            if (neededW > boxWidth) {
              const extra = neededW - boxWidth;
              if (align === 'center') boxLeft = Math.max(0, boxLeft - extra / 2);
              else if (align === 'right') boxLeft = Math.max(0, boxLeft - extra);
              boxWidth = neededW;
            }
          }

          const tb = new Textbox(textVal, {
            ...common,
            left: boxLeft,
            width: boxWidth,
            fontFamily: family,
            fontSize: size,
            fontWeight: weight,
            fontStyle: style,
            textAlign: align,
            charSpacing: spacing,
            lineHeight: el.lineHeight ?? 1.2,
            underline: Boolean(el.underline),
            opacity: el.opacity ?? 1,
            fill: el.fill ?? '#111827',
            editable: perms.editText !== false,
          });
          tb.initDimensions();
          (
            tb as unknown as { customPermissions: ElementPermissions }
          ).customPermissions = perms;
          canvas.add(tb);
        } else if (el.type === 'ellipse') {
          const ell = new Ellipse({
            ...common,
            rx: el.rx ?? (el.width ?? 200) / 2,
            ry: el.ry ?? (el.height ?? 200) / 2,
            fill: el.fill ?? '#ffffff',
            stroke: el.stroke,
            strokeWidth: el.strokeWidth ?? 0,
            evented: perms.move !== false,
          });
          (
            ell as unknown as { customPermissions: ElementPermissions }
          ).customPermissions = perms;
          canvas.add(ell);
        } else if ((el.type === 'image' || el.type === 'decorative') && el.src) {
          const imgUrl = el.src.startsWith('http')
            ? el.src
            : `${API_BASE}${el.src}`;
          try {
            const img = await FabricImage.fromURL(imgUrl, {
              crossOrigin: 'anonymous',
            });
            if (el.width) img.scaleToWidth(el.width);
            img.set(common);
            (
              img as unknown as { customPermissions: ElementPermissions }
            ).customPermissions = perms;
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
            (
              placeholder as unknown as {
                customPermissions: ElementPermissions;
              }
            ).customPermissions = perms;
            canvas.add(placeholder);
          }
        } else if (el.type === 'shape') {
          const rect = new Rect({
            ...common,
            width: el.width ?? 200,
            height: el.height ?? 200,
            fill: el.fill ?? '#e2e8f0',
            stroke: el.stroke,
            strokeWidth: el.strokeWidth ?? 0,
            rx: el.rx ?? 0,
            ry: el.ry ?? 0,
            evented: perms.move !== false,
          });
          (
            rect as unknown as { customPermissions: ElementPermissions }
          ).customPermissions = perms;
          canvas.add(rect);
        }
      }

      canvas.on('selection:created', syncSelection);
      canvas.on('selection:updated', syncSelection);
      canvas.on('selection:cleared', () => setSelectedProps(null));
      canvas.on('object:modified', pushHistory);
      canvas.on('text:changed', () => {
        syncSelection();
      });

      canvas.requestRenderAll();
      historyRef.current = [JSON.stringify(canvas.toJSON())];
      historyIdxRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);

      // Automatically detect & convert baked-in text to editable Fabric Textbox layers!
      if (autoOcrUrl && !isCancelled?.()) {
        const cacheKey = `${tpl.id}_${tpl.originalAssetUrl ?? tpl.previewUrl ?? tpl.title}`;
        void runOcrConversion(autoOcrUrl, cacheKey, false);
      }
    },
    [pushHistory, runOcrConversion, syncSelection]
  );

  const loadVectorTemplateIntoCanvas = useCallback(
    async (vt: WeddingVectorTemplate, isCancelled?: () => boolean) => {
      if (!containerRef.current) return;
      if (fabricRef.current) {
        await fabricRef.current.dispose();
        fabricRef.current = null;
      }
      if (isCancelled?.()) return;

      containerRef.current.innerHTML = '';
      const canvasEl = document.createElement('canvas');
      containerRef.current.appendChild(canvasEl);

      const maxDisplayWidth = 480;
      const baseScale = Math.min(1, maxDisplayWidth / vt.width);

      const canvas = new Canvas(canvasEl, {
        width: Math.round(vt.width * baseScale),
        height: Math.round(vt.height * baseScale),
        backgroundColor: vt.backgroundColor,
        preserveObjectStacking: true,
      });
      setCanvasBgColor(vt.backgroundColor);
      canvas.setZoom(baseScale);
      fabricRef.current = canvas;

      for (const layer of vt.layers) {
        if (isCancelled?.()) return;

        if (layer.type === 'rect') {
          const r = new Rect({
            left: layer.left,
            top: layer.top,
            width: layer.width,
            height: layer.height,
            fill: layer.fill,
            stroke: layer.stroke,
            strokeWidth: layer.strokeWidth ?? 0,
            rx: layer.rx ?? 0,
            ry: layer.ry ?? 0,
            angle: layer.angle ?? 0,
            opacity: layer.opacity ?? 1,
            selectable: true,
          });
          canvas.add(r);
        } else if (layer.type === 'circle') {
          const c = new Circle({
            left: layer.left,
            top: layer.top,
            radius: layer.radius,
            fill: layer.fill,
            stroke: layer.stroke,
            strokeWidth: layer.strokeWidth ?? 0,
            angle: layer.angle ?? 0,
            opacity: layer.opacity ?? 1,
            selectable: true,
          });
          canvas.add(c);
        } else if (layer.type === 'frame') {
          const shape = createShapeGeometry(
            layer.frameType,
            layer.width,
            layer.height,
            {
              fill: '#e3e8eb',
              stroke: layer.borderColor ?? '#9fb3ce',
              strokeWidth: 2.5,
              strokeDashArray: [10, 6],
            }
          );
          const label = new Textbox(
            layer.placeholderText ?? 'Click to add\nphoto from gallery',
            {
              originX: 'center',
              originY: 'center',
              left: 0,
              top: 0,
              width: Math.max(120, layer.width - 40),
              fontFamily: 'Manrope',
              fontSize: 18,
              fontWeight: '600',
              textAlign: 'center',
              fill: '#5c6a74',
              selectable: false,
              evented: false,
            }
          );
          const grp = new Group([shape, label], {
            originX: 'center',
            originY: 'center',
            left: layer.left + layer.width / 2,
            top: layer.top + layer.height / 2,
            angle: layer.angle ?? 0,
          });
          (grp as unknown as { customFrameMeta: FrameMeta }).customFrameMeta = {
            isFrame: true,
            isPlaceholder: true,
            frameType: layer.frameType,
            slotW: layer.width,
            slotH: layer.height,
          };
          canvas.add(grp);
        } else if (layer.type === 'image') {
          try {
            const img = await FabricImage.fromURL(layer.src, {
              crossOrigin: 'anonymous',
            });
            const iw = img.width ?? layer.width;
            const ih = img.height ?? layer.height;
            img.set({
              originX: 'left',
              originY: 'top',
              left: layer.left,
              top: layer.top,
              scaleX: layer.width / iw,
              scaleY: layer.height / ih,
              angle: layer.angle ?? 0,
              opacity: layer.opacity ?? 1,
              selectable: true,
            });
            img.setCoords();
            canvas.add(img);
          } catch {
            // Skip unreadable image layer
          }
        } else if (layer.type === 'svg') {
          try {
            const { objects } = await loadSVGFromString(layer.svg);
            const valid = objects.filter(
              (o): o is NonNullable<typeof o> => Boolean(o)
            );
            if (valid.length > 0) {
              const vbMatch = layer.svg.match(
                /viewBox=["']\s*([\d.-]+)[\s,]+([\d.-]+)[\s,]+([\d.-]+)[\s,]+([\d.-]+)\s*["']/i
              );
              const grp = new Group(valid, {
                originX: 'left',
                originY: 'top',
                angle: layer.angle ?? 0,
                opacity: layer.opacity ?? 1,
                selectable: true,
              });
              if (vbMatch) {
                const vbW = Number(vbMatch[3]);
                const vbH = Number(vbMatch[4]);
                if (vbW > 0 && vbH > 0) {
                  grp.set({
                    scaleX: layer.width / vbW,
                    scaleY: layer.height / vbH,
                  });
                }
              } else {
                grp.scaleToWidth(layer.width);
              }
              grp.set({ left: layer.left, top: layer.top });
              grp.setCoords();
              canvas.add(grp);
            }
          } catch {
            // Skip invalid SVG layer
          }
        } else if (layer.type === 'textbox') {
          const tb = new Textbox(layer.text, {
            left: layer.left,
            top: layer.top,
            width: layer.width,
            fontFamily: layer.fontFamily,
            fontSize: layer.fontSize,
            fontWeight: layer.fontWeight ?? '400',
            fontStyle: layer.fontStyle ?? 'normal',
            textAlign: layer.textAlign ?? 'center',
            charSpacing: layer.charSpacing ?? 0,
            lineHeight: layer.lineHeight ?? 1.2,
            fill: layer.fill,
            angle: layer.angle ?? 0,
            opacity: layer.opacity ?? 1,
            editable: true,
            selectable: true,
          });
          canvas.add(tb);
        }
      }

      canvas.on('selection:created', syncSelection);
      canvas.on('selection:updated', syncSelection);
      canvas.on('selection:cleared', () => setSelectedProps(null));
      canvas.on('object:modified', pushHistory);
      canvas.on('text:changed', syncSelection);

      canvas.requestRenderAll();
      historyRef.current = [JSON.stringify(canvas.toJSON())];
      historyIdxRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
    },
    [pushHistory, syncSelection]
  );

  useEffect(() => {
    let cancelled = false;
    if (vectorTemplate) {
      void loadVectorTemplateIntoCanvas(vectorTemplate, () => cancelled);
    } else if (template && !template.htmlContent) {
      void loadDesignIntoCanvas(template, () => cancelled);
    }
    return () => {
      cancelled = true;
      if (fabricRef.current) {
        void fabricRef.current.dispose();
        fabricRef.current = null;
      }
    };
  }, [template, vectorTemplate, loadDesignIntoCanvas, loadVectorTemplateIntoCanvas]);

  const updateActiveText = (patch: {
    text?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    fontStyle?: '' | 'normal' | 'italic';
    underline?: boolean;
    textAlign?: 'left' | 'center' | 'right';
    charSpacing?: number;
    lineHeight?: number;
    opacity?: number;
    fill?: string;
  }) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !(active instanceof Textbox)) return;
    active.set(patch);
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleRecolorSelected = (color: string) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;

    const applyColorRecursive = (obj: FabricObject) => {
      if (obj instanceof Group) {
        obj.getObjects().forEach(applyColorRecursive);
        return;
      }
      if (
        typeof obj.fill === 'string' &&
        obj.fill !== 'none' &&
        obj.fill !== 'transparent'
      ) {
        obj.set('fill', color);
      }
      if (
        typeof obj.stroke === 'string' &&
        obj.stroke !== 'none' &&
        obj.stroke !== 'transparent'
      ) {
        obj.set('stroke', color);
      }
    };

    applyColorRecursive(active);
    active.set('dirty', true);
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleOpacityChange = (percent: number) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    active.set('opacity', Math.max(0.05, Math.min(1, percent / 100)));
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleLayerOrder = (dir: 'front' | 'back') => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    if (dir === 'front') {
      canvas.bringObjectForward(active);
    } else {
      canvas.sendObjectBackwards(active);
    }
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleUngroupSelected = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !(active instanceof Group)) return;
    const children = active.removeAll();
    canvas.remove(active);
    children.forEach((child) => {
      child.set({ selectable: true, evented: true });
      canvas.add(child);
    });
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleAddTextPreset = (opts: {
    text: string;
    fontFamily: string;
    fontSize: number;
    fontWeight: string;
    fontStyle?: 'normal' | 'italic';
    charSpacing?: number;
    fill?: string;
  }) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const tb = new Textbox(opts.text, {
      left: 80,
      top: 230,
      width: 400,
      fontSize: opts.fontSize,
      fontFamily: opts.fontFamily,
      fontWeight: opts.fontWeight,
      fontStyle: opts.fontStyle ?? 'normal',
      charSpacing: opts.charSpacing ?? 0,
      textAlign: 'center',
      fill: opts.fill ?? '#0e1726',
    });
    canvas.add(tb);
    canvas.setActiveObject(tb);
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleAddEmptyFrame = (frameType: FrameShapeType) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const preset =
      FRAME_PRESETS.find((f) => f.id === frameType) ?? FRAME_PRESETS[0];
    const shape = createShapeGeometry(frameType, preset.slotW, preset.slotH, {
      fill: '#edf2f9',
      stroke: '#c59a42',
      strokeWidth: 2,
      strokeDashArray: [8, 5],
    });
    const label = new Textbox('Click to add\nphoto in frame', {
      originX: 'center',
      originY: 'center',
      left: 0,
      top: 0,
      width: Math.max(120, preset.slotW - 40),
      fontFamily: 'Manrope',
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'center',
      fill: '#64748b',
      selectable: false,
      evented: false,
    });
    const docW = template?.width ?? 560;
    const docH = template?.height ?? 780;
    const grp = new Group([shape, label], {
      originX: 'center',
      originY: 'center',
      left: docW / 2,
      top: docH / 2 - 20,
    });
    (grp as unknown as { customFrameMeta: FrameMeta }).customFrameMeta = {
      isFrame: true,
      isPlaceholder: true,
      frameType,
      slotW: preset.slotW,
      slotH: preset.slotH,
    };
    canvas.add(grp);
    canvas.setActiveObject(grp);
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const placeImageInsideFrame = async (
    file: File,
    frameType: FrameShapeType,
    targetObj?: FabricObject | null
  ) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const preset =
      FRAME_PRESETS.find((f) => f.id === frameType) ?? FRAME_PRESETS[0];
    const targetMeta = (
      targetObj as unknown as { customFrameMeta?: FrameMeta } | undefined
    )?.customFrameMeta;
    const slotW = targetMeta?.slotW ?? preset.slotW;
    const slotH = targetMeta?.slotH ?? preset.slotH;
    const docW = template?.width ?? 560;
    const docH = template?.height ?? 780;
    const center = targetObj
      ? targetObj.getCenterPoint()
      : { x: docW / 2, y: docH / 2 - 20 };
    const angle = targetObj?.angle ?? 0;

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error('Failed to read image'));
      r.readAsDataURL(file);
    });
    const img = await FabricImage.fromURL(dataUrl);
    const iw = img.width ?? slotW;
    const ih = img.height ?? slotH;
    const coverScale = Math.max(slotW / iw, slotH / ih);

    // Build clipPath in image-local unscaled coordinates so the photo covers the frame perfectly
    const clip = createShapeGeometry(
      frameType,
      slotW / coverScale,
      slotH / coverScale,
      { fill: '#000000' }
    );
    clip.absolutePositioned = false;

    img.set({
      originX: 'center',
      originY: 'center',
      left: center.x,
      top: center.y,
      angle,
      scaleX: coverScale,
      scaleY: coverScale,
      clipPath: clip,
    });
    (img as unknown as { customFrameMeta: FrameMeta }).customFrameMeta = {
      isFrame: true,
      isPlaceholder: false,
      frameType,
      slotW,
      slotH,
    };

    if (targetObj) {
      canvas.remove(targetObj);
    }
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleChangeFrameShape = (nextShape: FrameShapeType) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    const meta = (active as unknown as { customFrameMeta?: FrameMeta })
      .customFrameMeta;
    if (!meta?.isFrame) return;

    if (meta.isPlaceholder) {
      const center = active.getCenterPoint();
      const angle = active.angle ?? 0;
      const preset =
        FRAME_PRESETS.find((f) => f.id === nextShape) ?? FRAME_PRESETS[0];
      const shape = createShapeGeometry(nextShape, preset.slotW, preset.slotH, {
        fill: '#edf2f9',
        stroke: '#c59a42',
        strokeWidth: 2,
        strokeDashArray: [8, 5],
      });
      const label = new Textbox('Click to add\nphoto in frame', {
        originX: 'center',
        originY: 'center',
        left: 0,
        top: 0,
        width: Math.max(120, preset.slotW - 40),
        fontFamily: 'Manrope',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        fill: '#64748b',
        selectable: false,
        evented: false,
      });
      const grp = new Group([shape, label], {
        originX: 'center',
        originY: 'center',
        left: center.x,
        top: center.y,
        angle,
      });
      (grp as unknown as { customFrameMeta: FrameMeta }).customFrameMeta = {
        isFrame: true,
        isPlaceholder: true,
        frameType: nextShape,
        slotW: preset.slotW,
        slotH: preset.slotH,
      };
      canvas.remove(active);
      canvas.add(grp);
      canvas.setActiveObject(grp);
    } else if (active instanceof FabricImage) {
      const sx = active.scaleX ?? 1;
      const sy = active.scaleY ?? 1;
      const clip = createShapeGeometry(
        nextShape,
        meta.slotW / sx,
        meta.slotH / sy,
        { fill: '#000000' }
      );
      clip.absolutePositioned = false;
      active.set({ clipPath: clip });
      (active as unknown as { customFrameMeta: FrameMeta }).customFrameMeta = {
        ...meta,
        frameType: nextShape,
      };
    }

    canvas.requestRenderAll();
    syncSelection();
    pushHistory();
  };

  const handleTriggerFrameUpload = (
    frameType: FrameShapeType,
    targetObj?: FabricObject | null
  ) => {
    setPendingFrameType(frameType);
    pendingReplaceTargetRef.current = targetObj ?? null;
    frameUploadInputRef.current?.click();
  };

  const handleAddSticker = async (sticker: StickerItem) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    try {
      const { objects } = await loadSVGFromString(sticker.svg);
      const valid = objects.filter((o): o is NonNullable<typeof o> => Boolean(o));
      if (valid.length === 0) return;
      const grp = new Group(valid, {
        left: 220,
        top: 180,
      });
      grp.scaleToWidth(110);
      canvas.add(grp);
      canvas.setActiveObject(grp);
      canvas.requestRenderAll();
      pushHistory();
    } catch {
      // ignore invalid sticker svg
    }
  };

  const handleAddOrReplaceImage = async (file: File, replace: boolean) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error('Failed to read image'));
      r.readAsDataURL(file);
    });
    const img = await FabricImage.fromURL(dataUrl);
    const active = canvas.getActiveObject();
    if (replace && active) {
      img.scaleToWidth(Math.max(100, active.getScaledWidth()));
      img.set({ left: active.left ?? 120, top: active.top ?? 120 });
      canvas.remove(active);
    } else {
      img.scaleToWidth(220);
      img.set({ left: 160, top: 200 });
    }
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleApplyBackgroundColor = (color: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.backgroundColor = color;
    setCanvasBgColor(color);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleApplyTheme = (theme: (typeof THEME_SWATCHES)[number]) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.backgroundColor = theme.bg;
    setCanvasBgColor(theme.bg);
    canvas.getObjects().forEach((obj) => {
      if (obj instanceof Rect && obj.stroke) {
        obj.set('stroke', theme.border);
      } else if (obj instanceof Textbox) {
        obj.set('fill', theme.text);
      }
    });
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleInsertRsvp = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const lines = [
      rsvpForm.date,
      rsvpForm.time,
      rsvpForm.venue,
      rsvpForm.host,
      rsvpForm.contact,
    ]
      .filter((l) => l.trim().length > 0)
      .join('\n');

    const tb = new Textbox(lines, {
      left: 70,
      top: 490,
      width: 420,
      fontSize: 17,
      fontFamily: 'Manrope',
      lineHeight: 1.45,
      textAlign: 'center',
      fill: selectedProps?.fill ?? '#f2d59b',
    });
    canvas.add(tb);
    canvas.setActiveObject(tb);
    canvas.requestRenderAll();
    pushHistory();
    setRsvpOpen(false);
  };

  const handleDuplicate = async () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    const cloned = await active.clone();
    cloned.set({ left: (active.left ?? 0) + 20, top: (active.top ?? 0) + 20 });
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleDelete = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    canvas.remove(active);
    canvas.requestRenderAll();
    setSelectedProps(null);
    pushHistory();
  };

  const handleSaveDraft = async () => {
    const canvas = fabricRef.current;
    if (!canvas || !template) return;
    try {
      const jsonStr = JSON.stringify(canvas.toJSON());
      const key = `wishy_draft_${template.id || template.title}`;
      localStorage.setItem(key, jsonStr);

      const token = localStorage.getItem('wishy_customer_token');
      const apiBase =
        (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
          ?.PUBLIC_API_URL ?? 'http://localhost:8787';
      if (token && template.id) {
        const previewUrl = canvas.toDataURL({
          format: 'jpeg',
          quality: 0.7,
          multiplier: 0.5,
        });
        await fetch(`${apiBase}/api/designs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            templateId: Number(template.id),
            title: template.title || 'My Custom Design',
            designJson: jsonStr,
            previewUrl,
          }),
        });
      }

      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
    } catch {
      // ignore storage errors
    }
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const triggerPngDownload = () => {
    const canvas = fabricRef.current;
    if (!canvas || !template) return;
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 2 });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${template.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-wishy.png`;
    a.click();
  };

  const runWithPaymentGate = async (onPaid: () => void) => {
    if (!template) return;

    const tplId = Number(template.id);
    const token = localStorage.getItem('wishy_customer_token');
    if (!Number.isFinite(tplId) || tplId <= 0 || !token) {
      onPaid();
      return;
    }

    try {
      const apiBase =
        (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
          ?.PUBLIC_API_URL ?? 'http://localhost:8787';
      const checkRes = await fetch(`${apiBase}/api/checkout/check?templateId=${tplId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const checkJson = (await checkRes.json()) as {
        success?: boolean;
        data?: { paid?: boolean; isPremium?: boolean };
      };
      if (checkJson.data?.paid !== false) {
        onPaid();
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        alert('Could not load payment gateway. Please try again.');
        return;
      }

      const orderRes = await fetch(`${apiBase}/api/checkout/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ templateId: tplId }),
      });
      const orderJson = (await orderRes.json()) as {
        success?: boolean;
        data?: {
          orderId: number;
          razorpayOrderId: string;
          amount: number;
          currency: string;
          keyId: string;
          templateTitle: string;
          customer: { name: string; email: string };
        };
        error?: { message?: string };
      };

      if (!orderRes.ok || !orderJson.success || !orderJson.data) {
        alert(orderJson.error?.message || 'Unable to start payment.');
        return;
      }

      const d = orderJson.data;
      const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayCtor({
        key: d.keyId,
        amount: d.amount,
        currency: d.currency,
        name: 'Wishy Greetings',
        description: d.templateTitle || 'Premium Template',
        order_id: d.razorpayOrderId,
        prefill: d.customer,
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch(`${apiBase}/api/checkout/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              templateId: tplId,
              amount: d.amount,
              currency: d.currency,
              ...resp,
            }),
          });
          if (verifyRes.ok) {
            onPaid();
          } else {
            alert('Payment verification failed. Please contact support.');
          }
        },
      });
      rzp.open();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Network error while checking payment status.');
    }
  };

  const handleDownloadPng = () => {
    if (!fabricRef.current || !template) return;
    runWithPaymentGate(triggerPngDownload);
  };

  const handlePrintPdf = () => {
    runWithPaymentGate(() => window.print());
  };

  const handleCopyShareLink = () => {
    runWithPaymentGate(() => {
      navigator.clipboard
        ?.writeText(window.location.href)
        .then(() => {
          setLinkCopied(true);
          window.setTimeout(() => setLinkCopied(false), 1800);
        })
        .catch(() => {});
    });
  };

  const filteredStickers = useMemo(() => {
    const q = stickerSearch.trim().toLowerCase();
    return STICKERS.filter((s) => {
      if (stickerCat !== 'All' && s.category !== stickerCat) return false;
      if (q && !`${s.label} ${s.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stickerSearch, stickerCat]);

  const filteredTextCombos = useMemo(() => {
    const q = textSearch.trim().toLowerCase();
    if (!q) return TEXT_COMBOS;
    return TEXT_COMBOS.filter((c) =>
      `${c.label} ${c.fontFamily} ${c.text}`.toLowerCase().includes(q)
    );
  }, [textSearch]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f5f7] text-sm font-medium text-slate-500">
        Loading editor...
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-lg p-12 text-center">
        <p className="text-sm font-medium text-red-600">
          {error ?? 'Template not found'}
        </p>
        <a
          href="/templates"
          className="mt-4 inline-flex items-center gap-1.5 rounded-[6px] bg-[#0e1726] px-4 py-2 text-xs font-bold text-white"
        >
          Back to Templates
        </a>
      </div>
    );
  }

  // Keep HTML/CSS template editable mode intact for admin HTML templates
  if (template.htmlContent) {
    return (
      <div className="min-h-screen bg-[#f3f4f6]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-6 py-3">
          <div className="flex items-center gap-4">
            <WishyLogo />
            <div className="hidden h-6 w-px bg-slate-200 sm:block" />
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-[#0e1726]">
                {template.title}
              </h1>
              <p className="text-[11px] text-slate-500">
                Click any text on the card to edit
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              onChange={(e) => {
                if (selectedHtmlElRef.current) {
                  selectedHtmlElRef.current.style.fontFamily = e.target.value;
                }
              }}
              className="rounded-[6px] border border-slate-200 px-2.5 py-1.5 text-xs"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={`"${f}", serif`}>
                  {f}
                </option>
              ))}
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
              className="w-16 rounded-[6px] border border-slate-200 px-2 py-1.5 text-xs"
            />
            <input
              type="color"
              title="Text Color"
              onChange={(e) => {
                if (selectedHtmlElRef.current) {
                  selectedHtmlElRef.current.style.color = e.target.value;
                }
              }}
              className="h-8 w-8 rounded-[6px] border border-slate-200 p-0.5"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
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
                      selectedHtmlElRef.current?.tagName === 'IMG'
                        ? (selectedHtmlElRef.current as HTMLImageElement)
                        : (htmlRootRef.current?.querySelector(
                          'img'
                        ) as HTMLImageElement | null);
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
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#0e1726] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1a2740]"
            >
              <Download className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-5xl p-8">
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
            className="rounded-[20px] bg-white p-6 shadow-lg outline-none"
            dangerouslySetInnerHTML={{ __html: template.htmlContent }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-screen flex-col overflow-hidden bg-[#f1f2f5]"
      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
    >
      {/* Top Studio Header Bar (Screenshot 3 style) */}
      <header className="z-30 flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-[#e8e5dd] bg-white px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <WishyLogo />
        </div>

        {/* Center Primary Studio Tools */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Editor tools"
        >
          <button
            type="button"
            onClick={() =>
              setDrawer((prev) => (prev === 'text' ? null : 'text'))
            }
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-semibold transition ${drawer === 'text'
              ? 'bg-[#faf4e8] text-[#8c641c]'
              : 'text-[#0e1726] hover:bg-[#f3f5f8]'
              }`}
          >
            <Type className="h-4 w-4" />
            <span>Text</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setDrawer((prev) => (prev === 'frames' ? null : 'frames'))
            }
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-semibold transition ${drawer === 'frames'
              ? 'bg-[#faf4e8] text-[#8c641c]'
              : 'text-[#0e1726] hover:bg-[#f3f5f8]'
              }`}
          >
            <Frame className="h-4 w-4" />
            <span>Frames</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setDrawer((prev) => (prev === 'sticker' ? null : 'sticker'))
            }
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-semibold transition ${drawer === 'sticker'
              ? 'bg-[#faf4e8] text-[#8c641c]'
              : 'text-[#0e1726] hover:bg-[#f3f5f8]'
              }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Sticker</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-semibold text-[#0e1726] transition hover:bg-[#f3f5f8]">
            <ImagePlus className="h-4 w-4" />
            <span>Add Image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleAddOrReplaceImage(file, false);
                e.target.value = '';
              }}
            />
          </label>

          <button
            type="button"
            onClick={() =>
              setDrawer((prev) => (prev === 'theme' ? null : 'theme'))
            }
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-semibold transition ${drawer === 'theme'
              ? 'bg-[#faf4e8] text-[#8c641c]'
              : 'text-[#0e1726] hover:bg-[#f3f5f8]'
              }`}
          >
            <Palette className="h-4 w-4" />
            <span>Theme</span>
          </button>

          <label
            title="Change background color"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#e3e0d7] bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#0e1726] transition hover:border-[#0e1726]"
          >
            <span
              className="h-4 w-4 rounded-[4px] border border-black/15"
              style={{ backgroundColor: canvasBgColor }}
            />
            <span>BG</span>
            <input
              type="color"
              value={canvasBgColor}
              onChange={(e) => handleApplyBackgroundColor(e.target.value)}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() => setRsvpOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-semibold text-[#0e1726] transition hover:bg-[#f3f5f8]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Create RSVP</span>
          </button>

          {hasBgForOcr && (
            <button
              type="button"
              disabled={ocrStatus?.running}
              onClick={() => {
                if (bgSourceUrlRef.current && template) {
                  const cacheKey = `${template.id}_${template.originalAssetUrl ?? template.previewUrl ?? template.title}`;
                  void runOcrConversion(bgSourceUrlRef.current, cacheKey, true);
                }
              }}
              title="Automatically detect text inside this image and make every line editable"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#d6bd85] bg-[#faf5e8] px-3 py-1.5 text-[12px] font-bold text-[#8c641c] transition hover:border-[#0e1726] hover:bg-white hover:text-[#0e1726] disabled:opacity-50"
            >
              <Wand2 className="h-3.5 w-3.5 text-[#b98e3b]" />
              <span>{ocrStatus?.running ? 'Scanning…' : 'Auto-Edit Text'}</span>
            </button>
          )}
        </nav>

        {/* Hidden reusable file input for frame image uploads */}
        <input
          ref={frameUploadInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void placeImageInsideFrame(
                file,
                pendingFrameType,
                pendingReplaceTargetRef.current
              );
            }
            pendingReplaceTargetRef.current = null;
            e.target.value = '';
          }}
        />

        {/* Right Controls: Undo / Redo, Save Draft, Next */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => void restoreHistory(historyIdxRef.current - 1)}
            title="Undo"
            aria-label="Undo"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#e3e0d7] text-[#0e1726] transition hover:bg-[#f3f5f8] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={() => void restoreHistory(historyIdxRef.current + 1)}
            title="Redo"
            aria-label="Redo"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#e3e0d7] text-[#0e1726] transition hover:bg-[#f3f5f8] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="hidden items-center gap-1.5 rounded-[6px] border border-[#e3e0d7] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#0e1726] transition hover:border-[#0e1726] sm:inline-flex"
          >
            {savedNotice ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{savedNotice ? 'Saved' : 'Save draft'}</span>
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1 rounded-[6px] bg-[#0e1726] px-4 py-2 text-[12.5px] font-bold text-white transition hover:bg-[#1a2740]"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Contextual Formatting Toolbar (Screenshot 4 style) */}
      {selectedProps && (
        <div className="z-20 flex shrink-0 flex-wrap items-center justify-center gap-2 border-b border-[#e8e5dd] bg-white px-4 py-2 shadow-xs">
          {selectedProps.type === 'textbox' ? (
            <>
              <select
                value={selectedProps.fontFamily ?? 'Cormorant Garamond'}
                onChange={(e) =>
                  updateActiveText({ fontFamily: e.target.value })
                }
                aria-label="Font family"
                className="h-8 rounded-[6px] border border-[#dcd8ce] bg-white px-2.5 text-[12.5px] font-semibold text-[#0e1726]"
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>

              <div className="inline-flex h-8 items-center rounded-[6px] border border-[#dcd8ce] bg-white">
                <button
                  type="button"
                  onClick={() =>
                    updateActiveText({
                      fontSize: Math.max(10, (selectedProps.fontSize ?? 32) - 2),
                    })
                  }
                  aria-label="Decrease font size"
                  className="px-2 text-[#0e1726] hover:bg-[#f3f5f8]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  min={8}
                  max={220}
                  value={selectedProps.fontSize ?? 32}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v >= 8 && v <= 220) {
                      updateActiveText({ fontSize: v });
                    }
                  }}
                  aria-label="Font size"
                  className="w-11 bg-transparent text-center text-[12.5px] font-bold text-[#0e1726] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateActiveText({
                      fontSize: Math.min(180, (selectedProps.fontSize ?? 32) + 2),
                    })
                  }
                  aria-label="Increase font size"
                  className="px-2 text-[#0e1726] hover:bg-[#f3f5f8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <label
                title="Text color"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[#dcd8ce] bg-white p-1"
              >
                <span
                  className="h-full w-full rounded-[4px] border border-black/10"
                  style={{ backgroundColor: selectedProps.fill ?? '#111827' }}
                />
                <input
                  type="color"
                  value={selectedProps.fill ?? '#111827'}
                  onChange={(e) => updateActiveText({ fill: e.target.value })}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  updateActiveText({
                    fontWeight:
                      String(selectedProps.fontWeight) === '700' ? '400' : '700',
                  })
                }
                title="Bold"
                className={`flex h-8 w-8 items-center justify-center rounded-[6px] border transition ${String(selectedProps.fontWeight) === '700'
                  ? 'border-[#0e1726] bg-[#0e1726] text-white'
                  : 'border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]'
                  }`}
              >
                <Bold className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  updateActiveText({
                    fontStyle:
                      selectedProps.fontStyle === 'italic' ? 'normal' : 'italic',
                  })
                }
                title="Italic"
                className={`flex h-8 w-8 items-center justify-center rounded-[6px] border transition ${selectedProps.fontStyle === 'italic'
                  ? 'border-[#0e1726] bg-[#0e1726] text-white'
                  : 'border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]'
                  }`}
              >
                <Italic className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  updateActiveText({
                    underline: !selectedProps.underline,
                  })
                }
                title="Underline"
                className={`flex h-8 w-8 items-center justify-center rounded-[6px] border transition ${selectedProps.underline
                  ? 'border-[#0e1726] bg-[#0e1726] text-white'
                  : 'border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]'
                  }`}
              >
                <Underline className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const cur = selectedProps.textAlign ?? 'center';
                  const next =
                    cur === 'left'
                      ? 'center'
                      : cur === 'center'
                        ? 'right'
                        : 'left';
                  updateActiveText({ textAlign: next });
                }}
                title="Alignment"
                className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]"
              >
                {selectedProps.textAlign === 'left' ? (
                  <AlignLeft className="h-3.5 w-3.5" />
                ) : selectedProps.textAlign === 'right' ? (
                  <AlignRight className="h-3.5 w-3.5" />
                ) : (
                  <AlignCenter className="h-3.5 w-3.5" />
                )}
              </button>

              {/* Line Height Selector (Screenshot 4) */}
              <div
                className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#dcd8ce] bg-white px-2"
                title="Line height"
              >
                <MoveVertical className="h-3.5 w-3.5 text-slate-500" />
                <select
                  value={String(selectedProps.lineHeight ?? 1.2)}
                  onChange={(e) =>
                    updateActiveText({ lineHeight: Number(e.target.value) })
                  }
                  aria-label="Line height"
                  className="bg-transparent text-[12px] font-bold text-[#0e1726] focus:outline-none"
                >
                  {[1, 1.15, 1.2, 1.35, 1.5, 1.75, 2].map((lh) => (
                    <option key={lh} value={String(lh)}>
                      {lh}
                    </option>
                  ))}
                </select>
              </div>

              {/* Letter Spacing Popover (Screenshot 4) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSpacingOpen((o) => !o)}
                  title="Letter spacing"
                  className={`flex h-8 items-center gap-1 rounded-[6px] border px-2 text-[12px] font-bold transition ${spacingOpen
                    ? 'border-[#0e1726] bg-[#0e1726] text-white'
                    : 'border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]'
                    }`}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>{selectedProps.charSpacing ?? 0}</span>
                </button>
                {spacingOpen && (
                  <div className="absolute left-0 top-10 z-40 w-52 rounded-[10px] border border-[#e3e0d7] bg-white p-3 shadow-lg">
                    <div className="flex items-center justify-between text-[11.5px] font-bold text-[#0e1726]">
                      <span>Letter spacing</span>
                      <span>{selectedProps.charSpacing ?? 0}</span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={400}
                      step={10}
                      value={selectedProps.charSpacing ?? 0}
                      onChange={(e) =>
                        updateActiveText({
                          charSpacing: Number(e.target.value),
                        })
                      }
                      className="mt-2 h-1.5 w-full accent-[#0e1726]"
                    />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const t = selectedProps.text ?? '';
                  const isUpper = t === t.toUpperCase();
                  updateActiveText({
                    text: isUpper ? t.toLowerCase() : t.toUpperCase(),
                  });
                }}
                title="Toggle Uppercase"
                className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]"
              >
                <CaseUpper className="h-4 w-4" />
              </button>

              <div className="mx-1 h-5 w-px bg-[#e5e2da]" />
            </>
          ) : selectedProps.type === 'frame' && selectedProps.frameMeta ? (
            <>
              <button
                type="button"
                onClick={() =>
                  handleTriggerFrameUpload(
                    selectedProps.frameMeta!.frameType,
                    fabricRef.current?.getActiveObject()
                  )
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#0e1726] px-3 text-[12px] font-bold text-white transition hover:bg-[#1a2740]"
              >
                <Upload className="h-3.5 w-3.5 text-[#f2d59b]" />
                <span>
                  {selectedProps.frameMeta.isPlaceholder
                    ? 'Add image in frame'
                    : 'Replace image in frame'}
                </span>
              </button>

              <select
                value={selectedProps.frameMeta.frameType}
                onChange={(e) =>
                  handleChangeFrameShape(e.target.value as FrameShapeType)
                }
                aria-label="Frame shape"
                className="h-8 rounded-[6px] border border-[#dcd8ce] bg-white px-2.5 text-[12px] font-semibold text-[#0e1726]"
              >
                {FRAME_PRESETS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label} Frame
                  </option>
                ))}
              </select>

              <div className="mx-1 h-5 w-px bg-[#e5e2da]" />
            </>
          ) : selectedProps.type === 'image' ? (
            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#dcd8ce] bg-white px-3 text-[12px] font-semibold text-[#0e1726] hover:bg-[#f3f5f8]">
              <Upload className="h-3.5 w-3.5" />
              Replace Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleAddOrReplaceImage(f, true);
                  e.target.value = '';
                }}
              />
            </label>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <label
                title="Element Color"
                className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#dcd8ce] bg-white px-2 text-[11.5px] font-bold text-[#0e1726]"
              >
                <span
                  className="h-4 w-4 rounded-[3px] border border-black/15"
                  style={{ backgroundColor: selectedProps.fill ?? '#0e1726' }}
                />
                <span>Color</span>
                <input
                  type="color"
                  value={selectedProps.fill ?? '#0e1726'}
                  onChange={(e) => handleRecolorSelected(e.target.value)}
                  className="sr-only"
                />
              </label>

              <div className="hidden items-center gap-1 sm:flex">
                {QUICK_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw}
                    type="button"
                    title={`Change color to ${sw}`}
                    onClick={() => handleRecolorSelected(sw)}
                    className="h-5 w-5 rounded-full border border-black/15 transition hover:scale-110"
                    style={{ backgroundColor: sw }}
                  />
                ))}
              </div>

              {selectedProps.isGroup && (
                <button
                  type="button"
                  onClick={handleUngroupSelected}
                  title="Separate all inner shapes to move & color individually"
                  className="inline-flex h-8 items-center gap-1 rounded-[6px] border border-[#d6bd85] bg-[#faf4e8] px-2.5 text-[11.5px] font-bold text-[#8c641c] transition hover:border-[#0e1726] hover:bg-white hover:text-[#0e1726]"
                >
                  <Ungroup className="h-3.5 w-3.5" />
                  <span>Ungroup</span>
                </button>
              )}

              <div className="mx-0.5 h-5 w-px bg-[#e5e2da]" />
            </div>
          )}

          {/* Universal Opacity & Layer Order Controls */}
          <div className="hidden items-center gap-1.5 rounded-[6px] border border-[#dcd8ce] bg-white px-2 py-1 lg:flex">
            <span className="text-[10.5px] font-bold text-slate-500">
              {selectedProps.opacity ?? 100}%
            </span>
            <input
              type="range"
              min={10}
              max={100}
              value={selectedProps.opacity ?? 100}
              onChange={(e) => handleOpacityChange(Number(e.target.value))}
              aria-label="Opacity"
              className="h-1 w-14 accent-[#0e1726]"
            />
          </div>

          <button
            type="button"
            onClick={() => handleLayerOrder('front')}
            title="Bring Forward"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]"
          >
            <ArrowUpToLine className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleLayerOrder('back')}
            title="Send Backward"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => void handleDuplicate()}
            title="Duplicate"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#dcd8ce] text-[#0e1726] hover:bg-[#f3f5f8]"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleDelete}
            title="Delete"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Workspace Body: Optional Left Drawer + Centered Zoomable Canvas */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Drawer Panel: Text (Screenshots 2/3), Frames, Stickers (Screenshot 5), OR Themes */}
        {drawer && (
          <aside className="z-20 flex w-[290px] shrink-0 flex-col border-r border-[#e5e2da] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#efede7] px-4 py-3">
              <h2 className="text-[14px] font-bold text-[#0e1726]">
                {drawer === 'text'
                  ? 'Text'
                  : drawer === 'frames'
                    ? 'Photo Frames'
                    : drawer === 'sticker'
                      ? 'Stickers'
                      : 'Card Theme'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                aria-label="Close panel"
                className="rounded-[6px] p-1 text-slate-400 hover:bg-[#f3f5f8] hover:text-[#0e1726]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {drawer === 'text' ? (
              <div className="flex flex-1 flex-col overflow-y-auto p-4">
                <div className="flex items-center gap-2 rounded-[6px] border border-[#e3e0d7] bg-[#f8f7f4] px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={textSearch}
                    onChange={(e) => setTextSearch(e.target.value)}
                    placeholder="Search fonts and combinations"
                    className="w-full bg-transparent text-[12.5px] text-[#0e1726] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleAddTextPreset({
                      text: 'Your text here',
                      fontFamily: 'Manrope',
                      fontSize: 24,
                      fontWeight: '600',
                      fill: '#0e1726',
                    })
                  }
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#0e1726] px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#1a2740]"
                >
                  <Type className="h-4 w-4 text-[#f2d59b]" />
                  <span>Add a text box</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const canvas = fabricRef.current;
                    if (!canvas) return;
                    const patch = new Rect({
                      left: 140,
                      top: 260,
                      width: 280,
                      height: 64,
                      fill: '#ffffff',
                      rx: 6,
                      ry: 6,
                    });
                    const tb = new Textbox('Edit this text', {
                      left: 150,
                      top: 274,
                      width: 260,
                      fontFamily: 'Cormorant Garamond',
                      fontSize: 28,
                      fontWeight: '600',
                      textAlign: 'center',
                      fill: '#0e1726',
                    });
                    canvas.add(patch);
                    canvas.add(tb);
                    canvas.setActiveObject(tb);
                    canvas.requestRenderAll();
                    syncSelection();
                    pushHistory();
                  }}
                  title="Adds a clean cover box behind new editable text (great for flattened PNG/JPG/SVG templates)"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#d6bd85] bg-[#faf5e8] px-4 py-2 text-[12px] font-bold text-[#8c641c] transition hover:border-[#0e1726] hover:bg-white hover:text-[#0e1726]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#b98e3b]" />
                  <span>Cover &amp; replace text</span>
                </button>

                <p className="mt-5 text-[12px] font-bold text-[#0e1726]">
                  Default text styles
                </p>

                <div className="mt-2.5 space-y-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleAddTextPreset({
                        text: 'Add a heading',
                        fontFamily: 'Urbanist',
                        fontSize: 42,
                        fontWeight: '700',
                        fill: '#0e1726',
                      })
                    }
                    className="flex w-full items-center rounded-[10px] border border-[#e3e0d7] bg-white px-4 py-3 text-left transition hover:border-[#0e1726] hover:bg-[#faf9f6]"
                  >
                    <span
                      className="text-[24px] font-bold leading-tight text-[#0e1726]"
                      style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                    >
                      Add a heading
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleAddTextPreset({
                        text: 'Add a subheading',
                        fontFamily: 'Manrope',
                        fontSize: 26,
                        fontWeight: '700',
                        fill: '#0e1726',
                      })
                    }
                    className="flex w-full items-center rounded-[10px] border border-[#e3e0d7] bg-white px-4 py-2.5 text-left transition hover:border-[#0e1726] hover:bg-[#faf9f6]"
                  >
                    <span
                      className="text-[16px] font-bold text-[#0e1726]"
                      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                    >
                      Add a subheading
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleAddTextPreset({
                        text: 'Add a little bit of body text',
                        fontFamily: 'Manrope',
                        fontSize: 16,
                        fontWeight: '400',
                        fill: '#334155',
                      })
                    }
                    className="flex w-full items-center rounded-[10px] border border-[#e3e0d7] bg-white px-4 py-2.5 text-left transition hover:border-[#0e1726] hover:bg-[#faf9f6]"
                  >
                    <span
                      className="text-[12.5px] font-normal text-slate-600"
                      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                    >
                      Add a little bit of body text
                    </span>
                  </button>
                </div>

                <p className="mt-5 text-[12px] font-bold text-[#0e1726]">
                  Font combinations
                </p>
                <div className="mt-2.5 space-y-2">
                  {filteredTextCombos.map((combo) => (
                    <button
                      key={combo.id}
                      type="button"
                      onClick={() =>
                        handleAddTextPreset({
                          text: combo.text,
                          fontFamily: combo.fontFamily,
                          fontSize: combo.fontSize,
                          fontWeight: combo.fontWeight,
                          fontStyle: combo.fontStyle,
                          charSpacing: combo.charSpacing,
                          fill: combo.fill,
                        })
                      }
                      className="flex w-full flex-col items-start rounded-[10px] border border-[#ece9e2] bg-[#faf9f6] px-3.5 py-2.5 text-left transition hover:border-[#c59a42] hover:bg-white"
                    >
                      <span
                        className="text-[15px] leading-snug"
                        style={{
                          fontFamily: `"${combo.fontFamily}", serif`,
                          fontWeight: combo.fontWeight,
                          fontStyle: combo.fontStyle,
                          color: combo.fill,
                        }}
                      >
                        {combo.label}
                      </span>
                      <span className="mt-0.5 text-[10.5px] font-medium text-slate-400">
                        {combo.fontFamily}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : drawer === 'frames' ? (
              <div className="flex flex-1 flex-col overflow-y-auto p-4">
                <p className="text-[12px] leading-relaxed text-slate-500">
                  Add a shaped photo frame to your card, then click{' '}
                  <strong className="font-bold text-[#0e1726]">
                    Add image in frame
                  </strong>{' '}
                  or upload directly below.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    handleTriggerFrameUpload(pendingFrameType, null)
                  }
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#0e1726] px-4 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-[#1a2740]"
                >
                  <Upload className="h-4 w-4 text-[#f2d59b]" />
                  <span>Upload photo into frame</span>
                </button>

                <p className="mt-5 text-[12px] font-bold text-[#0e1726]">
                  Choose frame shape
                </p>

                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {FRAME_PRESETS.map((preset) => {
                    const isPicked = pendingFrameType === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPendingFrameType(preset.id);
                          handleAddEmptyFrame(preset.id);
                        }}
                        className={`flex flex-col items-center rounded-[10px] border p-2.5 transition ${isPicked
                          ? 'border-[#0e1726] bg-[#faf4e8]'
                          : 'border-[#ece9e2] bg-[#faf9f6] hover:border-[#c59a42] hover:bg-white'
                          }`}
                      >
                        <div
                          className="h-16 w-16"
                          dangerouslySetInnerHTML={{ __html: preset.previewSvg }}
                        />
                        <span className="mt-1.5 text-[11.5px] font-bold text-[#0e1726]">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : drawer === 'sticker' ? (
              <div className="flex flex-1 flex-col overflow-hidden p-4">
                <div className="flex items-center gap-2 rounded-[6px] border border-[#e3e0d7] bg-[#f8f7f4] px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={stickerSearch}
                    onChange={(e) => setStickerSearch(e.target.value)}
                    placeholder="Search stickers"
                    className="w-full bg-transparent text-[12.5px] text-[#0e1726] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <select
                  value={stickerCat}
                  onChange={(e) => setStickerCat(e.target.value)}
                  aria-label="Sticker category"
                  className="mt-2.5 w-full rounded-[6px] border border-[#e3e0d7] bg-white px-3 py-2 text-[12.5px] font-medium text-[#0e1726]"
                >
                  <option value="All">All stickers</option>
                  <option value="Celebration">Celebration</option>
                  <option value="Floral & Stars">Floral &amp; Stars</option>
                  <option value="Festivals">Festivals</option>
                  <option value="Wedding">Wedding</option>
                </select>

                <div className="mt-4 grid flex-1 grid-cols-3 content-start gap-2.5 overflow-y-auto pr-1">
                  {filteredStickers.map((sticker) => (
                    <button
                      key={sticker.id}
                      type="button"
                      title={sticker.label}
                      onClick={() => void handleAddSticker(sticker)}
                      className="flex aspect-square items-center justify-center rounded-[10px] border border-[#ece9e2] bg-[#faf9f6] p-2.5 transition hover:border-[#c59a42] hover:bg-white hover:shadow-xs"
                    >
                      <div
                        className="h-full w-full"
                        dangerouslySetInnerHTML={{ __html: sticker.svg }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4">
                <div className="mb-4 rounded-[10px] border border-[#e6e2d8] bg-[#faf9f6] p-3">
                  <p className="text-[11.5px] font-bold text-[#0e1726]">
                    Background color
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <label className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#dcd8ce] bg-white p-0.5">
                      <span
                        className="h-full w-full rounded-[4px] border border-black/10"
                        style={{ backgroundColor: canvasBgColor }}
                      />
                      <input
                        type="color"
                        value={canvasBgColor}
                        onChange={(e) =>
                          handleApplyBackgroundColor(e.target.value)
                        }
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={canvasBgColor}
                      onChange={(e) => {
                        const v = e.target.value;
                        setCanvasBgColor(v);
                        if (/^#[0-9a-f]{6}$/i.test(v)) {
                          handleApplyBackgroundColor(v);
                        }
                      }}
                      className="h-8 flex-1 rounded-[6px] border border-[#dcd8ce] bg-white px-2.5 text-[12px] font-semibold text-[#0e1726] focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-[12px] font-medium text-slate-500">
                  Pick a coordinated palette to restyle background, border &amp;
                  typography.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {THEME_SWATCHES.map((theme) => (
                    <button
                      key={theme.name}
                      type="button"
                      onClick={() => handleApplyTheme(theme)}
                      className="group overflow-hidden rounded-[10px] border border-[#e6e2d8] text-left transition hover:-translate-y-0.5 hover:border-[#0e1726]"
                    >
                      <div
                        className="flex h-16 items-center justify-center"
                        style={{ backgroundColor: theme.bg }}
                      >
                        <span
                          className="text-lg font-semibold"
                          style={{
                            color: theme.text,
                            fontFamily: '"Cormorant Garamond", serif',
                          }}
                        >
                          Aa
                        </span>
                      </div>
                      <p className="bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0e1726]">
                        {theme.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Main Canvas Viewport */}
        <div className="relative flex flex-1 items-center justify-center overflow-auto p-8">
          {/* Live OCR Progress / Result Toast */}
          {ocrStatus && (
            <div className="pointer-events-none fixed left-1/2 top-[84px] z-40 flex -translate-x-1/2 items-center gap-3 rounded-[10px] border border-[#e3d4b0] bg-[#0e1726]/95 px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-lg backdrop-blur-xs">
              <Wand2
                className={`h-4 w-4 text-[#f2d59b] ${ocrStatus.running ? 'animate-pulse' : ''}`}
              />
              <span>{ocrStatus.label}</span>
              {ocrStatus.running && (
                <span className="rounded-[5px] bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#f2d59b]">
                  {ocrStatus.progress}%
                </span>
              )}
            </div>
          )}

          <div
            className="origin-center transition-transform duration-150"
            style={{ transform: `scale(${zoomPercent / 100})` }}
          >
            <div
              ref={containerRef}
              className="overflow-hidden rounded-[8px] shadow-[0_28px_60px_-20px_rgba(14,23,38,0.28)]"
            />
          </div>

          {/* Bottom-Right Zoom Slider Pill (Screenshots 3/4/5) */}
          <div className="fixed bottom-5 right-5 z-20 flex items-center gap-2.5 rounded-[6px] border border-[#e3e0d7] bg-white px-3 py-1.5 shadow-[0_8px_22px_-8px_rgba(14,23,38,0.18)]">
            <button
              type="button"
              onClick={() => setZoomPercent((z) => Math.max(50, z - 10))}
              aria-label="Zoom out"
              className="text-slate-600 hover:text-[#0e1726]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <input
              type="range"
              min={50}
              max={150}
              value={zoomPercent}
              onChange={(e) => setZoomPercent(Number(e.target.value))}
              aria-label="Canvas zoom"
              className="h-1 w-24 accent-[#0e1726]"
            />
            <button
              type="button"
              onClick={() => setZoomPercent((z) => Math.min(150, z + 10))}
              aria-label="Zoom in"
              className="text-slate-600 hover:text-[#0e1726]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <span className="w-9 text-right text-[11px] font-bold text-[#0e1726]">
              {zoomPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* Create RSVP Modal */}
      {rsvpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1726]/45 p-4 backdrop-blur-xs"
          onClick={() => setRsvpOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[20px] border border-[#ebe7dc] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-[24px] font-medium text-[#0e1726]"
                style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
              >
                Add Event &amp; RSVP Details
              </h2>
              <button
                type="button"
                onClick={() => setRsvpOpen(false)}
                className="rounded-[6px] p-1 text-slate-400 hover:bg-[#f3f5f8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { key: 'date', label: 'Date' },
                { key: 'time', label: 'Time' },
                { key: 'venue', label: 'Venue / Address' },
                { key: 'host', label: 'Host Name' },
                { key: 'contact', label: 'RSVP Contact / Link' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[11.5px] font-bold text-slate-700">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={rsvpForm[field.key as keyof typeof rsvpForm]}
                    onChange={(e) =>
                      setRsvpForm((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-[6px] border border-[#dcd8ce] px-3 py-2 text-[13px] text-[#0e1726] focus:border-[#c59a42] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRsvpOpen(false)}
                className="rounded-[6px] border border-[#dcd8ce] px-4 py-2 text-[12.5px] font-semibold text-[#0e1726]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsertRsvp}
                className="rounded-[6px] bg-[#0e1726] px-5 py-2 text-[12.5px] font-bold text-white hover:bg-[#1a2740]"
              >
                Add to Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Next / Export & Share Modal */}
      {exportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1726]/45 p-4 backdrop-blur-xs"
          onClick={() => setExportOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[20px] border border-[#ebe7dc] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-[24px] font-medium text-[#0e1726]"
                style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
              >
                Export &amp; Share
              </h2>
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                className="rounded-[6px] p-1 text-slate-400 hover:bg-[#f3f5f8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex w-full items-center justify-between rounded-[6px] bg-[#0e1726] px-4 py-3 text-[13px] font-bold text-white transition hover:bg-[#1a2740]"
              >
                <span>Download Image (PNG)</span>
                <Download className="h-4 w-4 text-[#f2d59b]" />
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="flex w-full items-center justify-between rounded-[6px] border border-[#dcd8ce] px-4 py-3 text-[13px] font-bold text-[#0e1726] transition hover:border-[#0e1726]"
              >
                <span>Print / Save as PDF</span>
                <Printer className="h-4 w-4 text-[#b98e3b]" />
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex w-full items-center justify-between rounded-[6px] border border-[#dcd8ce] px-4 py-3 text-[13px] font-bold text-[#0e1726] transition hover:border-[#0e1726]"
              >
                <span>{linkCopied ? 'Share Link Copied!' : 'Copy Share Link'}</span>
                {linkCopied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4 text-[#b98e3b]" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

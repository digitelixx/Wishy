import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { runWithPaymentGate } from '../lib/checkout';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Feather,
  Film,
  FlipHorizontal2,
  FlipVertical2,
  Folder,
  FolderPlus,
  Frame,
  Heading,
  ImagePlus,
  Italic,
  Layers,
  Loader2,
  MoreHorizontal,
  MoveHorizontal,
  Music,
  PaintRoller,
  Palette,
  PenTool,
  Play,
  Plus,
  Redo2,
  Ruler,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Underline,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  buildShapeSvgMarkup,
  drawShapesOnCanvas,
  findShapeDef,
  getShapeAnimName,
  getShapeEffectCss,
  getShapeNaturalDimensions,
  SHAPE_ANIM_KEYFRAMES_CSS,
  SHAPE_ANIMATION_PRESETS,
  SHAPE_SECTIONS,
  STUDIO_SHAPES,
  type ShapeAnimMode,
  type ShapeCategory,
  type ShapeDefinition,
  type ShapeEffect,
  type ShapeStrokeStyle,
  type StudioShapeLayer,
} from '../utils/studioShapes';
import {
  buildFrameSvgMarkup,
  drawFramesOnCanvas,
  findFrameDef,
  FRAME_SECTIONS,
  STUDIO_FRAMES,
  TRENDING_FRAME_IDS,
  type FrameCategory,
  type FrameDefinition,
  type StudioFrameLayer,
} from '../utils/studioFrames';
import { WishyLogo } from './Header';
import {
  classifyFontStyle,
  FONT_STYLE_LABELS,
  type FontStyleCategory,
} from '../utils/fontCatalogMeta';
import {
  applyStyleToRange,
  loadStudioFont,
  renderComposedExportBlob,
  resolveStyledTextLines,
  shiftStyleRunsOnEdit,
  type StudioFontRecord,
  type StudioTextLayer,
  type TextStylePatch,
} from '../utils/studioTextUtils';

const IS_DEV = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
const RAW_API_BASE = (
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787'
).replace(/\/+$/, '');
const API_BASE = IS_DEV ? '/admin/__api' : RAW_API_BASE;

function FrameShelfRow({
  title,
  items,
  onSelect,
  onSeeAll,
}: {
  title: string;
  items: FrameDefinition[];
  onSelect: (frameId: string) => void;
  onSeeAll: () => void;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [sync, items.length]);

  const scrollByDir = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 200, behavior: 'smooth' });
  };

  if (items.length === 0) return null;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between px-0.5">
        <h3 className="text-[12.5px] font-bold text-[#1d1826]">{title}</h3>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-[11px] font-medium text-slate-500 transition hover:text-[#1d1826]"
        >
          See all
        </button>
      </div>
      <div className="relative">
        {canLeft && (
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label={`Scroll ${title} left`}
            className="absolute left-0 top-0 z-10 flex h-full w-8 items-center justify-start bg-gradient-to-r from-white via-white/90 to-transparent pl-0.5 text-[#1d1826]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
        <div
          ref={scrollerRef}
          onScroll={sync}
          className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((fr) => (
            <button
              key={fr.id}
              type="button"
              onClick={() => onSelect(fr.id)}
              title={fr.label}
              aria-label={`Add ${fr.label} frame`}
              className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-xl transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              <div
                className="h-[64px] w-[64px]"
                dangerouslySetInnerHTML={{
                  __html: buildFrameSvgMarkup(fr.id, {
                    clipId: `sh-${fr.id}`,
                    previewMode: true,
                  }),
                }}
              />
            </button>
          ))}
        </div>
        {canRight && (
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label={`Scroll ${title} right`}
            className="absolute right-0 top-0 z-10 flex h-full w-10 items-center justify-end bg-gradient-to-l from-white via-white/85 to-transparent pr-0.5 text-[#1d1826]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function ShapeShelfRow({
  title,
  items,
  onSelect,
  onSeeAll,
}: {
  title: string;
  items: ShapeDefinition[];
  onSelect: (shapeId: string) => void;
  onSeeAll: () => void;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [sync, items.length]);

  const scrollByDir = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  if (items.length === 0) return null;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between px-0.5">
        <h3 className="text-[12.5px] font-bold text-[#1d1826]">{title}</h3>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-[11px] font-medium text-slate-500 transition hover:text-[#1d1826]"
        >
          See all
        </button>
      </div>
      <div className="group/shelf relative">
        {canLeft && (
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label={`Scroll ${title} left`}
            className="absolute left-0 top-0 z-10 flex h-full w-8 items-center justify-start bg-gradient-to-r from-white via-white/90 to-transparent pl-0.5 text-[#1d1826]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
        <div
          ref={scrollerRef}
          onScroll={sync}
          className="flex items-center gap-2.5 overflow-x-auto pb-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((shape) => (
            <button
              key={shape.id}
              type="button"
              onClick={() => onSelect(shape.id)}
              title={shape.label}
              aria-label={`Add ${shape.label}`}
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg transition-transform duration-150 hover:scale-110 active:scale-95"
            >
              <div
                className="h-[46px] w-[46px]"
                dangerouslySetInnerHTML={{
                  __html: buildShapeSvgMarkup(shape.id, '#0d0d0d', '#0d0d0d', 0, 'xMidYMid meet'),
                }}
              />
            </button>
          ))}
        </div>
        {canRight && (
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label={`Scroll ${title} right`}
            className="absolute right-0 top-0 z-10 flex h-full w-10 items-center justify-end bg-gradient-to-l from-white via-white/85 to-transparent pr-0.5 text-[#1d1826]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

const FONT_COMBINATIONS: Array<{
  id: string;
  label: string;
  headingText: string;
  subText: string;
  headingFont: string;
  subFont: string;
  headingWeight?: string;
  subWeight?: string;
  headingStyle?: 'normal' | 'italic';
  subUpper?: boolean;
}> = [
  { id: 'royal-script', label: 'Royal Wedding', headingText: 'Save the Date', subText: 'AARAV & MEERA', headingFont: 'Great Vibes', subFont: 'Cinzel', subUpper: true },
  { id: 'editorial', label: 'Classic Editorial', headingText: 'Celebration', subText: 'Join us for a special evening', headingFont: 'Playfair Display', subFont: 'Lora', headingWeight: '700' },
  { id: 'ivory-grace', label: 'Ivory Grace', headingText: 'You’re Invited', subText: 'Together with our families', headingFont: 'Pinyon Script', subFont: 'Cormorant Garamond' },
  { id: 'modern-bold', label: 'Modern Poster', headingText: 'BIG DAY', subText: 'FESTIVE CELEBRATION 2027', headingFont: 'Bebas Neue', subFont: 'Plus Jakarta Sans', headingWeight: '700', subUpper: true },
  { id: 'festive-gold', label: 'Festive Heritage', headingText: 'Shubh Labh', subText: 'BLESSINGS & JOY ALWAYS', headingFont: 'Rozha One', subFont: 'Marcellus', subUpper: true },
  { id: 'sweet-pastel', label: 'Sweet & Playful', headingText: 'Happy Day!', subText: 'Come celebrate with us', headingFont: 'Pacifico', subFont: 'Nunito', subWeight: '600' },
  { id: 'luxury-noir', label: 'Luxury Deco', headingText: 'Evening Gala', subText: 'BLACK TIE AFFAIR', headingFont: 'Cinzel Decorative', subFont: 'Montserrat', subUpper: true },
  { id: 'warm-boho', label: 'Warm Botanical', headingText: 'Forever Love', subText: 'Sunday · 6:00 PM Onwards', headingFont: 'Fraunces', subFont: 'Quicksand', headingWeight: '700' },
  { id: 'islamic-classic', label: 'Emerald Blessing', headingText: 'Eid Mubarak', subText: 'PEACE & PROSPERITY', headingFont: 'Amiri', subFont: 'Cinzel', subUpper: true },
  { id: 'minimal-chic', label: 'Minimal Chic', headingText: 'Welcome Home', subText: 'Kindly RSVP by Sunday', headingFont: 'Bodoni Moda', subFont: 'Jost', headingWeight: '600' },
  { id: 'fun-party', label: 'Party Pop', headingText: 'Let’s Party', subText: 'MUSIC · FOOD · FUN', headingFont: 'Kaushan Script', subFont: 'Poppins', subUpper: true },
  { id: 'romantic', label: 'Romantic Note', headingText: 'Always Yours', subText: 'With love & gratitude', headingFont: 'Allura', subFont: 'Libre Baskerville' },
];

const QUICK_SWATCHES = [
  '#111827',
  '#2f4538',
  '#6e1f2f',
  '#b98e3b',
  '#1e3a5f',
  '#4c1d95',
  '#be123c',
  '#3f3f46',
  '#ffffff',
];

function toFetchableAssetUrl(raw: string | null | undefined): string {
  if (!raw) return '';
  if (IS_DEV && raw.startsWith('https://') && raw.includes('/api/storage/')) {
    const idx = raw.indexOf('/api/storage/');
    return `/admin/__api${raw.slice(idx)}`;
  }
  if (raw.startsWith('/api/')) {
    return `${API_BASE}${raw}`;
  }
  return raw;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load template background image'));
    img.src = src;
  });
}

interface RulerGuide {
  id: string;
  axis: 'h' | 'v';
  pos: number;
}

interface PublicTemplateResponse {
  id: number;
  title: string;
  categoryName?: string | null;
  previewUrl: string | null;
  originalAssetUrl?: string | null;
  designJson: string;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

function HoverArrowPillStrip({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const checkOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 2);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    checkOverflow();
    const el = scrollRef.current;
    if (!el) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(checkOverflow) : null;
    ro?.observe(el);
    window.addEventListener('resize', checkOverflow);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, [checkOverflow]);

  return (
    <div className={`group/pillstrip relative flex min-w-0 items-center ${className}`}>
      <div
        ref={scrollRef}
        onScroll={checkOverflow}
        onMouseEnter={checkOverflow}
        className="flex w-full min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {canLeft && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center bg-gradient-to-r from-white via-white/95 to-transparent pr-3 pl-0.5 opacity-0 transition-opacity duration-150 group-hover/pillstrip:opacity-100">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              scrollRef.current?.scrollBy({ left: -140, behavior: 'smooth' });
            }}
            aria-label="Scroll left"
            className="pointer-events-none flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 group-hover/pillstrip:pointer-events-auto"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
        </div>
      )}

      {canRight && (
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center bg-gradient-to-l from-white via-white/95 to-transparent pl-3 pr-0.5 opacity-0 transition-opacity duration-150 group-hover/pillstrip:opacity-100">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              scrollRef.current?.scrollBy({ left: 140, behavior: 'smooth' });
            }}
            aria-label="Scroll right"
            className="pointer-events-none flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 group-hover/pillstrip:pointer-events-auto"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

function LazyFontLabel({
  font,
  className,
}: {
  font: StudioFontRecord;
  className: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !font.fileUrl) return;
    if (typeof IntersectionObserver === 'undefined') {
      void loadStudioFont(font.family, font.fileUrl);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void loadStudioFont(font.family, font.fileUrl);
          io.disconnect();
        }
      },
      { rootMargin: '280px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [font.family, font.fileUrl]);

  return (
    <span
      ref={ref}
      style={{
        fontFamily: `"${font.family}", sans-serif`,
        fontWeight: Number(font.weight) || 400,
        fontStyle: font.style === 'italic' ? 'italic' : 'normal',
      }}
      className={className}
    >
      {font.family}
    </span>
  );
}

function renderStyledLayerContent(
  layer: StudioTextLayer,
  opts?: {
    overrideFont?: {
      family: string;
      weight: string;
      style: 'normal' | 'italic';
      start?: number;
      end?: number;
    } | null;
  }
) {
  const override = opts?.overrideFont ?? null;
  const hasRangeOverride =
    override !== null &&
    typeof override.start === 'number' &&
    typeof override.end === 'number' &&
    override.end > override.start;

  const baseFamily = override && !hasRangeOverride ? override.family : layer.fontFamily;
  const baseWeight = override && !hasRangeOverride ? override.weight : layer.fontWeight || '400';
  const baseStyle: 'normal' | 'italic' =
    override && !hasRangeOverride ? override.style : layer.fontStyle || 'normal';

  const effectiveRuns = hasRangeOverride
    ? applyStyleToRange(layer.styleRuns, override.start!, override.end!, {
        fontFamily: override.family,
        fontWeight: override.weight,
        fontStyle: override.style,
      })
    : override && !hasRangeOverride
      ? layer.styleRuns?.map((r) => ({
          ...r,
          fontFamily: override.family,
          fontWeight: override.weight,
          fontStyle: override.style,
        }))
      : layer.styleRuns;

  const styledLines = resolveStyledTextLines(
    layer.text,
    {
      fontFamily: baseFamily,
      fontWeight: baseWeight,
      fontStyle: baseStyle,
      fill: layer.fill,
      underline: layer.underline,
      uppercase: layer.uppercase,
      superscriptOrdinals: layer.superscriptOrdinals,
    },
    effectiveRuns
  );

  return styledLines.map((segs, lineIdx) => (
    <span key={lineIdx}>
      {lineIdx > 0 && '\n'}
      {segs.map((seg, segIdx) => {
        const styleObj: CSSProperties = {
          fontFamily: `"${seg.fontFamily}", sans-serif`,
          fontWeight: Number(seg.fontWeight) || 400,
          fontStyle: seg.fontStyle,
          color: seg.fill,
          textDecoration: seg.underline ? 'underline' : 'none',
        };
        if (seg.sup) {
          return (
            <sup
              key={segIdx}
              style={{
                ...styleObj,
                fontSize: '0.5em',
                lineHeight: 0,
                position: 'relative',
                top: '-0.78em',
                verticalAlign: 'baseline',
                marginLeft: '0.04em',
              }}
            >
              {seg.text}
            </sup>
          );
        }
        return (
          <span key={segIdx} style={styleObj}>
            {seg.text}
          </span>
        );
      })}
    </span>
  ));
}

interface UploadedAsset {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
  folderId?: string | null;
  createdAt: number;
}

interface UploadFolder {
  id: string;
  name: string;
}

interface StudioImageLayer {
  id: string;
  assetId: string;
  name: string;
  dataUrl: string;
  left: number;
  top: number;
  width: number;
  height: number;
  opacity: number;
  rotation: number;
  cornerRadius: number;
  borderColor: string;
  borderWidth: number;
  flipX: boolean;
  flipY: boolean;
  zFront: boolean;
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

async function drawImagesOnCanvas(
  ctx: CanvasRenderingContext2D,
  images: StudioImageLayer[],
  frontOnly: boolean
) {
  const list = images.filter((im) => Boolean(im.zFront) === frontOnly);
  for (const im of list) {
    const el = await new Promise<HTMLImageElement | null>((resolve) => {
      const node = new Image();
      node.crossOrigin = 'anonymous';
      node.onload = () => resolve(node);
      node.onerror = () => resolve(null);
      node.src = im.dataUrl;
    });
    if (!el) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, im.opacity));
    const cx = im.left + im.width / 2;
    const cy = im.top + im.height / 2;
    ctx.translate(cx, cy);
    if (im.rotation) ctx.rotate((im.rotation * Math.PI) / 180);
    if (im.flipX || im.flipY) ctx.scale(im.flipX ? -1 : 1, im.flipY ? -1 : 1);
    const x = -im.width / 2;
    const y = -im.height / 2;
    ctx.save();
    if (im.cornerRadius > 0) {
      traceRoundedRect(ctx, x, y, im.width, im.height, im.cornerRadius);
      ctx.clip();
    }
    ctx.drawImage(el, x, y, im.width, im.height);
    ctx.restore();
    if (im.borderWidth > 0) {
      ctx.strokeStyle = im.borderColor || '#ffffff';
      ctx.lineWidth = im.borderWidth;
      if (im.cornerRadius > 0) {
        traceRoundedRect(ctx, x, y, im.width, im.height, im.cornerRadius);
        ctx.stroke();
      } else {
        ctx.strokeRect(x, y, im.width, im.height);
      }
    }
    ctx.restore();
  }
}

function cloneLayers(list: StudioTextLayer[]): StudioTextLayer[] {
  return list.map((l) => ({
    ...l,
    styleRuns: l.styleRuns ? l.styleRuns.map((r) => ({ ...r })) : undefined,
  }));
}

export function CustomerTemplateStudio({ templateId }: { templateId: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [templateTitle, setTemplateTitle] = useState('Customize Card');
  const [categoryLabel, setCategoryLabel] = useState('');
  const [bgUrl, setBgUrl] = useState('');
  const [bgImgEl, setBgImgEl] = useState<HTMLImageElement | null>(null);
  const [natW, setNatW] = useState(1080);
  const [natH, setNatH] = useState(1080);

  const [fonts, setFonts] = useState<StudioFontRecord[]>([]);
  const [layers, setLayers] = useState<StudioTextLayer[]>([]);
  const layersRef = useRef<StudioTextLayer[]>(layers);
  layersRef.current = layers;

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [selectedLayerIds, setSelectedLayerIds] = useState<string[]>([]);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const selectedLayerIdRef = useRef<string | null>(selectedLayerId);
  selectedLayerIdRef.current = selectedLayerId;
  const selectedLayerIdsRef = useRef<string[]>(selectedLayerIds);
  selectedLayerIdsRef.current = selectedLayerIds;

  // Sidebar & fonts UI
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [sideTab, setSideTab] = useState<'font' | 'layers' | 'shapes' | 'frames' | 'uploads'>('font');
  // Uploads tab & customer image layers state
  const [uploadsSubTab, setUploadsSubTab] = useState<'images' | 'videos' | 'audio' | 'folders'>('images');
  const [uploadSearch, setUploadSearch] = useState('');
  const [uploadsMoreOpen, setUploadsMoreOpen] = useState(false);
  const [uploadsDragOver, setUploadsDragOver] = useState(false);
  const uploadsFileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadedImages, setUploadedImages] = useState<UploadedAsset[]>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_uploaded_images');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as UploadedAsset[]) : [];
    } catch {
      return [];
    }
  });
  const [uploadFolders, setUploadFolders] = useState<UploadFolder[]>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_upload_folders');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as UploadFolder[]) : [];
    } catch {
      return [];
    }
  });
  const [activeUploadFolderId, setActiveUploadFolderId] = useState<'all' | string>('all');
  const [newFolderName, setNewFolderName] = useState('');
  const [canvasImages, setCanvasImages] = useState<StudioImageLayer[]>([]);
  const canvasImagesRef = useRef<StudioImageLayer[]>(canvasImages);
  canvasImagesRef.current = canvasImages;
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const selectedImageIdRef = useRef<string | null>(selectedImageId);
  selectedImageIdRef.current = selectedImageId;
  const imageDragRef = useRef<{
    id: string;
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    origW: number;
    origH: number;
  } | null>(null);
  // Camera capture modal state ("Record yourself")
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  // Photo Frames state
  const [frames, setFrames] = useState<StudioFrameLayer[]>([]);
  const framesRef = useRef<StudioFrameLayer[]>(frames);
  framesRef.current = frames;
  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
  const selectedFrameIdRef = useRef<string | null>(selectedFrameId);
  selectedFrameIdRef.current = selectedFrameId;
  const [frameSearch, setFrameSearch] = useState('');
  const [frameCategory, setFrameCategory] = useState<'all' | FrameCategory>('all');
  const frameFileInputRef = useRef<HTMLInputElement | null>(null);
  const frameUploadTargetRef = useRef<string | null>(null);
  const frameDragRef = useRef<{
    id: string;
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    origW: number;
    origH: number;
  } | null>(null);
  // Shapes state
  const [shapes, setShapes] = useState<StudioShapeLayer[]>([]);
  const shapesRef = useRef<StudioShapeLayer[]>(shapes);
  shapesRef.current = shapes;
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const selectedShapeIdRef = useRef<string | null>(selectedShapeId);
  selectedShapeIdRef.current = selectedShapeId;
  const [shapeSearch, setShapeSearch] = useState('');
  const [shapeCategory, setShapeCategory] = useState<'all' | 'recent' | ShapeCategory>('all');
  const [shapePanelView, setShapePanelView] = useState<'browse' | 'animate'>('browse');
  const [shapeAnimTick, setShapeAnimTick] = useState(0);
  const [copiedShapeStyle, setCopiedShapeStyle] = useState<Pick<
    StudioShapeLayer,
    'fill' | 'stroke' | 'strokeWidth' | 'strokeStyle' | 'opacity' | 'cornerRadius' | 'effect' | 'animation'
  > | null>(null);
  const [recentShapes, setRecentShapes] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_recent_shapes');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === 'string').slice(0, 20)
        : ['round-square', 'cut-corner', 'arch-solid', 'quarter-arc', 'triangle-down'];
    } catch {
      return ['round-square', 'cut-corner', 'arch-solid', 'quarter-arc', 'triangle-down'];
    }
  });
  const shapeDragRef = useRef<{
    id: string;
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    origW: number;
    origH: number;
  } | null>(null);
  const [fontSearch, setFontSearch] = useState('');
  const [fontCategory, setFontCategory] = useState<'recent' | 'all' | FontStyleCategory>('all');
  const [fontSubTab, setFontSubTab] = useState<'fonts' | 'combos'>('fonts');
  const [hoveredFont, setHoveredFont] = useState<{
    layerId: string;
    family: string;
    weight: string;
    style: 'normal' | 'italic';
  } | null>(null);
  const [textSelectionRange, setTextSelectionRange] = useState<{
    layerId: string;
    start: number;
    end: number;
  } | null>(null);
  const textSelectionRangeRef = useRef(textSelectionRange);
  textSelectionRangeRef.current = textSelectionRange;

  const [recentFonts, setRecentFonts] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_user_recent_fonts');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === 'string').slice(0, 40)
        : [];
    } catch {
      return [];
    }
  });

  // Toolbar popovers
  const [showSpacingPop, setShowSpacingPop] = useState(false);
  const [showOpacityPop, setShowOpacityPop] = useState(false);
  const [showColorPop, setShowColorPop] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [downloading, setDownloading] = useState<'png' | 'jpeg' | null>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  // Canvas viewport, zoom, ruler & guides
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const inlineInputRef = useRef<HTMLTextAreaElement>(null);
  const fontSearchInputRef = useRef<HTMLInputElement>(null);
  const [viewSize, setViewSize] = useState({ w: 720, h: 640 });
  const [zoom, setZoom] = useState(1);
  const [showRuler, setShowRuler] = useState(false);
  const [guides, setGuides] = useState<RulerGuide[]>([]);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [activeGuideOutOfBounds, setActiveGuideOutOfBounds] = useState(false);
  const activeGuideIdRef = useRef<string | null>(activeGuideId);
  activeGuideIdRef.current = activeGuideId;

  const [snapGuides, setSnapGuides] = useState<{
    v: Array<{
      pos: number;
      from: number;
      to: number;
      kind: 'page' | 'center' | 'edge';
      label: string;
    }>;
    h: Array<{
      pos: number;
      from: number;
      to: number;
      kind: 'page' | 'center' | 'edge';
      label: string;
    }>;
    targetIds: string[];
  }>({ v: [], h: [], targetIds: [] });

  // History (Undo / Redo)
  const historyRef = useRef<{ past: StudioTextLayer[][]; future: StudioTextLayer[][] }>({
    past: [],
    future: [],
  });
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  const syncHistoryMeta = () => {
    setHistoryMeta({
      canUndo: historyRef.current.past.length > 0,
      canRedo: historyRef.current.future.length > 0,
    });
  };

  const pushHistory = (snapshot: StudioTextLayer[]) => {
    historyRef.current.past.push(cloneLayers(snapshot));
    if (historyRef.current.past.length > 60) historyRef.current.past.shift();
    historyRef.current.future = [];
    syncHistoryMeta();
  };

  const handleUndo = useCallback(() => {
    const prev = historyRef.current.past.pop();
    if (!prev) return;
    historyRef.current.future.push(cloneLayers(layersRef.current));
    setLayers(prev);
    syncHistoryMeta();
  }, []);

  const handleRedo = useCallback(() => {
    const next = historyRef.current.future.pop();
    if (!next) return;
    historyRef.current.past.push(cloneLayers(layersRef.current));
    setLayers(next);
    syncHistoryMeta();
  }, []);

  // Drag / Resize / Guide refs
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
    shiftAtDown: boolean;
    wasAlreadySelected: boolean;
    origPositions: Record<string, { left: number; top: number }>;
    preDragSnapshot: StudioTextLayer[];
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
    preSnapshot: StudioTextLayer[];
  } | null>(null);

  const guideDragRef = useRef<{
    id: string;
    axis: 'h' | 'v';
  } | null>(null);

  const copiedLayerRef = useRef<StudioTextLayer | null>(null);

  const recordRecentFont = useCallback((family: string) => {
    const clean = family.trim();
    if (!clean) return;
    setRecentFonts((prev) => {
      const next = [clean, ...prev.filter((f) => f !== clean)].slice(0, 40);
      try {
        window.localStorage.setItem('wishy_user_recent_fonts', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const removeRecentFont = useCallback((family: string) => {
    setRecentFonts((prev) => {
      const next = prev.filter((f) => f !== family);
      try {
        window.localStorage.setItem('wishy_user_recent_fonts', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const clearAllRecentFonts = useCallback(() => {
    setRecentFonts([]);
    try {
      window.localStorage.removeItem('wishy_user_recent_fonts');
    } catch {
      // ignore storage errors
    }
  }, []);

  // Load template + public font catalog
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const [tplRes, fontRes] = await Promise.all([
          fetch(`${API_BASE}/api/public/templates/${templateId}`),
          fetch(`${API_BASE}/api/public/fonts`).catch(() => null),
        ]);
        if (!tplRes.ok) {
          throw new Error('Could not load this template. It may have been removed or unpublished.');
        }
        const tplJson = (await tplRes.json()) as {
          success?: boolean;
          data?: PublicTemplateResponse;
        };
        const tpl = tplJson.data;
        if (!tpl) throw new Error('Template not found.');

        let fontList: StudioFontRecord[] = [];
        if (fontRes && fontRes.ok) {
          const fJson = (await fontRes.json()) as { data?: StudioFontRecord[] };
          if (Array.isArray(fJson.data)) fontList = fJson.data;
        }

        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(tpl.designJson) as Record<string, unknown>;
        } catch {
          parsed = {};
        }

        const bgObj = parsed.background as { type?: string; value?: string } | undefined;
        const rawBg =
          (bgObj?.type === 'image' && bgObj.value) ||
          tpl.originalAssetUrl ||
          tpl.previewUrl ||
          '';
        const fetchableBg = toFetchableAssetUrl(rawBg);

        const rawObjs = Array.isArray(parsed.objects)
          ? (parsed.objects as Array<Record<string, unknown>>)
          : [];
        const restoredLayers: StudioTextLayer[] = rawObjs
          .filter(
            (o) => o && (o.type === 'textbox' || o.type === 'text' || typeof o.text === 'string')
          )
          .map((o, idx) => {
            const fSize = Number(o.fontSize) || 32;
            const charSpacing = Number(o.charSpacing) || 0;
            const fFamily = typeof o.fontFamily === 'string' ? o.fontFamily : 'Manrope';
            const lStyle = o.fontStyle === 'italic' ? 'italic' : 'normal';
            const textVal = typeof o.text === 'string' ? o.text : '';
            const hVal = Math.max(16, Number(o.height) || Math.round(fSize * 1.2));
            const explicitLineCount = textVal.split('\n').length;
            const inferredWrapped =
              o.manualWidth === true ||
              (o.manualWidth === undefined && hVal > fSize * (explicitLineCount + 0.45));
            return {
              id: typeof o.id === 'string' ? o.id : `layer-${tpl.id}-${idx}`,
              text: textVal,
              left: Number(o.left) || 0,
              top: Number(o.top) || 0,
              width: Math.max(40, Number(o.width) || 240),
              height: hVal,
              fontFamily: fFamily,
              fontSize: fSize,
              fontWeight: o.fontWeight !== undefined ? String(o.fontWeight) : '400',
              fontStyle: lStyle,
              textAlign:
                o.textAlign === 'left' || o.textAlign === 'right' ? o.textAlign : 'center',
              fill: typeof o.fill === 'string' ? o.fill : '#111827',
              underline: Boolean(o.underline),
              letterSpacing: charSpacing ? (charSpacing / 1000) * Math.max(12, fSize) : 0,
              uppercase: false,
              superscriptOrdinals: o.superscriptOrdinals !== false,
              styleRuns: Array.isArray(o.styleRuns)
                ? (o.styleRuns as StudioTextLayer['styleRuns'])
                : undefined,
              opacity: typeof o.opacity === 'number' ? o.opacity : 1,
              manualWidth: inferredWrapped,
            };
          });

        if (!active) return;
        setFonts(fontList);
        setTemplateTitle(tpl.title || 'Custom Card');
        setCategoryLabel(tpl.categoryName || '');
        setNatW(tpl.width || 1080);
        setNatH(tpl.height || 1080);
        setBgUrl(fetchableBg);
        setLayers(restoredLayers);
        setSelectedLayerId(null);
        setSelectedLayerIds([]);

        if (fetchableBg) {
          try {
            const img = await loadHtmlImage(fetchableBg);
            if (active) setBgImgEl(img);
          } catch {
            // Display via <img> tag even if preload fails
          }
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load template.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [templateId]);

  // Preload every font used by the template layers + styleRuns immediately
  useEffect(() => {
    if (fonts.length === 0 || layers.length === 0) return;
    const families = new Set<string>();
    for (const l of layers) {
      if (l.fontFamily) families.add(l.fontFamily);
      for (const r of l.styleRuns ?? []) {
        if (r.fontFamily) families.add(r.fontFamily);
      }
    }
    for (const fam of families) {
      const match = fonts.find((f) => f.family === fam);
      if (match?.fileUrl) {
        void loadStudioFont(match.family, match.fileUrl);
      }
    }
  }, [fonts, layers]);

  // Track canvas viewport size for crisp auto-fit at 100% zoom
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      setViewSize({
        w: Math.max(200, el.clientWidth),
        h: Math.max(200, el.clientHeight),
      });
    };
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [loading]);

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

  const uniqueFonts = useMemo(() => {
    const seen = new Set<string>();
    const list: StudioFontRecord[] = [];
    for (const f of fonts) {
      if (!seen.has(f.family)) {
        seen.add(f.family);
        list.push(f);
      }
    }
    return list.sort((a, b) => a.family.localeCompare(b.family));
  }, [fonts]);

  const filteredFonts = useMemo(() => {
    const q = fontSearch.trim().toLowerCase();
    const source =
      fontCategory === 'recent'
        ? recentFonts
            .map((fam) => uniqueFonts.find((f) => f.family === fam))
            .filter((f): f is StudioFontRecord => Boolean(f))
        : uniqueFonts.filter((f) =>
            fontCategory === 'all' ? true : classifyFontStyle(f.family) === fontCategory
          );
    if (!q) return source;
    return source.filter(
      (f) => f.family.toLowerCase().includes(q) || f.name.toLowerCase().includes(q)
    );
  }, [uniqueFonts, recentFonts, fontCategory, fontSearch]);

  const measureTextBoxSize = useCallback(
    (layer: StudioTextLayer): { width: number; height: number } => {
      const fontSize = Math.max(8, layer.fontSize);
      const lineHeight = fontSize * 1.15;
      const spacing = layer.letterSpacing ?? 0;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const styledLines = resolveStyledTextLines(
        layer.text || ' ',
        {
          fontFamily: layer.fontFamily,
          fontWeight: layer.fontWeight || '400',
          fontStyle: layer.fontStyle || 'normal',
          fill: layer.fill,
          underline: layer.underline,
          uppercase: layer.uppercase,
          superscriptOrdinals: layer.superscriptOrdinals,
        },
        layer.styleRuns
      );

      if (!ctx) {
        const longest = Math.max(
          1,
          ...styledLines.map((segs) => segs.reduce((acc, s) => acc + s.text.length, 0))
        );
        return {
          width: Math.max(60, Math.round(longest * fontSize * 0.6 + 16)),
          height: Math.max(Math.round(lineHeight), Math.round(styledLines.length * lineHeight)),
        };
      }

      const supSize = Math.max(6, fontSize * 0.5);
      const measureLine = (segs: (typeof styledLines)[number]) => {
        let w = 0;
        for (const seg of segs) {
          const px = seg.sup ? supSize : fontSize;
          ctx.font = `${seg.fontStyle} ${seg.fontWeight} ${px}px "${seg.fontFamily}", sans-serif`;
          w +=
            ctx.measureText(seg.text).width +
            Math.max(0, seg.text.length - 1) * spacing +
            (seg.sup ? fontSize * 0.03 : 0);
        }
        return w;
      };

      let maxLineW = 0;
      for (const segs of styledLines) {
        const w = measureLine(segs);
        if (w > maxLineW) maxLineW = w;
      }
      const paddedW = Math.max(60, Math.ceil(maxLineW + Math.max(18, fontSize * 0.25)));

      let totalLines = styledLines.length;
      if (layer.manualWidth && layer.width > 40) {
        totalLines = 0;
        for (const segs of styledLines) {
          const w = measureLine(segs);
          totalLines += Math.max(1, Math.ceil(w / Math.max(40, layer.width - 8)));
        }
      }

      return {
        width: layer.manualWidth ? layer.width : paddedW,
        height: Math.max(Math.round(lineHeight), Math.ceil(totalLines * lineHeight)),
      };
    },
    []
  );

  const updateLayer = useCallback(
    (id: string, patch: Partial<StudioTextLayer>, recordHistory = true) => {
      if (recordHistory) pushHistory(layersRef.current);
      const affectsSize =
        'text' in patch ||
        'fontFamily' in patch ||
        'fontSize' in patch ||
        'fontWeight' in patch ||
        'fontStyle' in patch ||
        'letterSpacing' in patch ||
        'uppercase' in patch ||
        'superscriptOrdinals' in patch ||
        'styleRuns' in patch;
      setLayers((prev) =>
        prev.map((l) => {
          if (l.id !== id) return l;
          const merged: StudioTextLayer = { ...l, ...patch };
          if (affectsSize && !('width' in patch) && !('height' in patch)) {
            const fitted = measureTextBoxSize(merged);
            if (!merged.manualWidth) {
              const widthDelta = fitted.width - l.width;
              if (!('left' in patch) && widthDelta !== 0) {
                if (merged.textAlign === 'center') {
                  merged.left = Math.round(l.left - widthDelta / 2);
                } else if (merged.textAlign === 'right') {
                  merged.left = Math.round(l.left - widthDelta);
                }
              }
              merged.width = fitted.width;
            }
            merged.height = fitted.height;
          }
          return merged;
        })
      );
    },
    [measureTextBoxSize]
  );

  const getActiveTextRangeForLayer = useCallback((layer: StudioTextLayer | null) => {
    const r = textSelectionRangeRef.current;
    if (!layer || !r || r.layerId !== layer.id) return null;
    const start = Math.max(0, Math.min(layer.text.length, r.start));
    const end = Math.max(0, Math.min(layer.text.length, r.end));
    return end > start ? { start, end } : null;
  }, []);

  const applyStyleToTarget = useCallback(
    (layer: StudioTextLayer, patch: TextStylePatch) => {
      const range = getActiveTextRangeForLayer(layer);
      if (range) {
        const nextRuns = applyStyleToRange(layer.styleRuns, range.start, range.end, patch);
        updateLayer(layer.id, { styleRuns: nextRuns });
        setEditingLayerId(null);
      } else {
        const clearedRuns = layer.styleRuns
          ?.map((r) => {
            const next = { ...r };
            if ('fontFamily' in patch) delete next.fontFamily;
            if ('fontWeight' in patch) delete next.fontWeight;
            if ('fontStyle' in patch) delete next.fontStyle;
            if ('fill' in patch) delete next.fill;
            if ('underline' in patch) delete next.underline;
            return next;
          })
          .filter(
            (r) =>
              r.fontFamily !== undefined ||
              r.fontWeight !== undefined ||
              r.fontStyle !== undefined ||
              r.fill !== undefined ||
              r.underline !== undefined
          );
        updateLayer(layer.id, {
          ...patch,
          styleRuns: clearedRuns && clearedRuns.length > 0 ? clearedRuns : undefined,
        });
      }
    },
    [getActiveTextRangeForLayer, updateLayer]
  );

  const applyFontToSelected = (family: string, weight?: string, style?: string) => {
    if (!selectedLayer) return;
    const match = fonts.find((f) => f.family === family);
    if (match?.fileUrl) {
      void loadStudioFont(match.family, match.fileUrl);
    }
    recordRecentFont(family);
    applyStyleToTarget(selectedLayer, {
      fontFamily: family,
      fontWeight: weight ?? match?.weight ?? selectedLayer.fontWeight,
      fontStyle: (style ?? match?.style) === 'italic' ? 'italic' : 'normal',
    });
  };

  const deleteSelectedLayers = useCallback(() => {
    const ids =
      selectedLayerIdsRef.current.length > 0
        ? selectedLayerIdsRef.current
        : selectedLayerIdRef.current
          ? [selectedLayerIdRef.current]
          : [];
    if (ids.length === 0) return;
    const toDelete = new Set(ids);
    pushHistory(layersRef.current);
    setLayers((prev) => prev.filter((l) => !toDelete.has(l.id)));
    setSelectedLayerId(null);
    setSelectedLayerIds([]);
    setTextSelectionRange(null);
    setEditingLayerId(null);
  }, []);

  const duplicateLayer = (layer: StudioTextLayer) => {
    pushHistory(layersRef.current);
    const newId = `text-${Date.now()}`;
    const copy: StudioTextLayer = {
      ...layer,
      id: newId,
      left: Math.min(natW - 40, layer.left + 24),
      top: Math.min(natH - 20, layer.top + 28),
      styleRuns: layer.styleRuns ? layer.styleRuns.map((r) => ({ ...r })) : undefined,
    };
    setLayers((prev) => [...prev, copy]);
    setSelectedLayerId(newId);
    setSelectedLayerIds([newId]);
  };

  const addFontCombination = (combo: (typeof FONT_COMBINATIONS)[number]) => {
    const pick = (preferred: string) =>
      uniqueFonts.find((f) => f.family === preferred) ?? uniqueFonts[0];
    const hRec = pick(combo.headingFont);
    const sRec = pick(combo.subFont);
    if (hRec?.fileUrl) void loadStudioFont(hRec.family, hRec.fileUrl);
    if (sRec?.fileUrl) void loadStudioFont(sRec.family, sRec.fileUrl);

    const hSize = Math.max(44, Math.round(natH * 0.062));
    const sSize = Math.max(20, Math.round(natH * 0.024));
    const ts = Date.now();
    const hLayer: StudioTextLayer = {
      id: `combo-h-${ts}`,
      text: combo.headingText,
      left: Math.round(natW * 0.14),
      top: Math.round(natH * 0.4),
      width: Math.round(natW * 0.72),
      height: Math.round(hSize * 1.25),
      fontFamily: hRec?.family ?? combo.headingFont,
      fontSize: hSize,
      fontWeight: combo.headingWeight ?? '400',
      fontStyle: combo.headingStyle ?? 'normal',
      textAlign: 'center',
      fill: '#2c221e',
      opacity: 1,
      letterSpacing: 0,
      uppercase: false,
      underline: false,
      superscriptOrdinals: true,
      manualWidth: false,
    };
    const sLayer: StudioTextLayer = {
      id: `combo-s-${ts}`,
      text: combo.subText,
      left: Math.round(natW * 0.18),
      top: Math.round(natH * 0.4 + hSize * 1.45),
      width: Math.round(natW * 0.64),
      height: Math.round(sSize * 1.3),
      fontFamily: sRec?.family ?? combo.subFont,
      fontSize: sSize,
      fontWeight: combo.subWeight ?? '500',
      fontStyle: 'normal',
      textAlign: 'center',
      fill: '#5c4d42',
      opacity: 1,
      letterSpacing: combo.subUpper ? 2.5 : 0,
      uppercase: Boolean(combo.subUpper),
      underline: false,
      superscriptOrdinals: true,
      manualWidth: false,
    };
    pushHistory(layersRef.current);
    setLayers((prev) => [...prev, hLayer, sLayer]);
    setSelectedLayerId(hLayer.id);
    setSelectedLayerIds([hLayer.id]);
    setEditingLayerId(null);
  };

  const addStyledTextLayer = (preset: 'box' | 'heading' | 'subheading' | 'body') => {
    const pickFont = (preferred: string[], fallback: string) =>
      preferred.find((p) => uniqueFonts.some((f) => f.family === p)) ??
      uniqueFonts[0]?.family ??
      fallback;

    const config =
      preset === 'heading'
        ? {
            text: 'Add a heading',
            fontFamily: pickFont(['Playfair Display', 'Cinzel'], 'Playfair Display'),
            fontSize: Math.max(40, Math.round(natH * 0.055)),
            fontWeight: '700',
          }
        : preset === 'subheading'
          ? {
              text: 'Add a subheading',
              fontFamily: pickFont(['Cormorant Garamond', 'Lora', 'Manrope'], 'Lora'),
              fontSize: Math.max(28, Math.round(natH * 0.034)),
              fontWeight: '600',
            }
          : preset === 'body'
            ? {
                text: 'Add your message here',
                fontFamily: pickFont(['Manrope', 'Poppins', 'Montserrat'], 'Manrope'),
                fontSize: Math.max(20, Math.round(natH * 0.025)),
                fontWeight: '400',
              }
            : {
                text: 'Your text here',
                fontFamily: pickFont(['Manrope', 'Poppins'], 'Manrope'),
                fontSize: Math.max(24, Math.round(natH * 0.03)),
                fontWeight: '400',
              };

    const newId = `text-${Date.now()}`;
    const newLayer: StudioTextLayer = {
      id: newId,
      text: config.text,
      left: Math.round(natW * 0.18),
      top: Math.round(natH * 0.44),
      width: Math.round(natW * 0.64),
      height: Math.round(config.fontSize * 1.2),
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
      superscriptOrdinals: true,
    };
    pushHistory(layersRef.current);
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(newId);
    setSelectedLayerIds([newId]);
    setEditingLayerId(newId);
  };

  const addShapeLayer = (shapeId: string) => {
    const def = findShapeDef(shapeId);
    const nat = getShapeNaturalDimensions(
      shapeId,
      def.category === 'frames' ? 380 : def.category === 'lines' ? 360 : 250
    );
    const id = `shape-${Date.now()}-${Math.round(Math.random() * 999)}`;
    const newShape: StudioShapeLayer = {
      id,
      shapeId,
      left: Math.round((natW - nat.width) / 2),
      top: Math.round((natH - nat.height) / 2),
      width: nat.width,
      height: nat.height,
      fill: '#c4cdd6',
      stroke: '#1d1826',
      strokeWidth: 0,
      opacity: 1,
      rotation: 0,
      zFront: def.category === 'lines' || def.category === 'frames',
    };
    setShapes((prev) => [...prev, newShape]);
    setRecentShapes((prev) => {
      const next = [shapeId, ...prev.filter((id) => id !== shapeId)].slice(0, 20);
      try {
        window.localStorage.setItem('wishy_recent_shapes', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setSelectedShapeId(id);
    setSelectedFrameId(null);
    setSelectedImageId(null);
    setSelectedLayerId(null);
    setSelectedLayerIds([]);
    setEditingLayerId(null);
  };

  const updateShape = (id: string, patch: Partial<StudioShapeLayer>) => {
    setShapes((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const deleteSelectedShape = useCallback(() => {
    const id = selectedShapeIdRef.current;
    if (!id) return;
    setShapes((prev) => prev.filter((s) => s.id !== id));
    setSelectedShapeId(null);
  }, []);

  const duplicateSelectedShape = () => {
    const cur = shapesRef.current.find((s) => s.id === selectedShapeIdRef.current);
    if (!cur) return;
    const id = `shape-${Date.now()}`;
    setShapes((prev) => [...prev, { ...cur, id, left: cur.left + 28, top: cur.top + 28 }]);
    setSelectedShapeId(id);
  };

  // Persist Uploads library & folders safely in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem('wishy_uploaded_images', JSON.stringify(uploadedImages));
    } catch {
      // Browser storage quota reached — keep images available for this session
    }
  }, [uploadedImages]);

  useEffect(() => {
    try {
      window.localStorage.setItem('wishy_upload_folders', JSON.stringify(uploadFolders));
    } catch {
      // ignore
    }
  }, [uploadFolders]);

  const stopCameraStream = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const closeCameraModal = useCallback(() => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError(null);
  }, [stopCameraStream]);

  useEffect(() => () => stopCameraStream(), [stopCameraStream]);

  const openCameraModal = useCallback(async () => {
    setCameraOpen(true);
    setCameraError(null);
    setCameraReady(false);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in this browser. Use "Upload files" instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
        await cameraVideoRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    } catch {
      setCameraError('Camera permission was blocked or no camera was found.');
    }
  }, []);

  const ingestUploadedFiles = useCallback(
    (files: FileList | File[]) => {
      const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (arr.length === 0) {
        setDownloadToast('Please select image files (PNG, JPG, WebP, GIF).');
        window.setTimeout(() => setDownloadToast(null), 2600);
        return;
      }
      const folderId = activeUploadFolderId !== 'all' ? activeUploadFolderId : null;
      arr.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) return;
          const img = new Image();
          img.onload = () => {
            const asset: UploadedAsset = {
              id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: file.name.replace(/\.[^.]+$/, '') || 'Uploaded photo',
              dataUrl,
              width: img.naturalWidth || 600,
              height: img.naturalHeight || 600,
              folderId,
              createdAt: Date.now(),
            };
            setUploadedImages((prev) => [asset, ...prev]);
          };
          img.onerror = () => {
            const asset: UploadedAsset = {
              id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: file.name.replace(/\.[^.]+$/, '') || 'Uploaded photo',
              dataUrl,
              width: 600,
              height: 600,
              folderId,
              createdAt: Date.now(),
            };
            setUploadedImages((prev) => [asset, ...prev]);
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
      setUploadsSubTab('images');
    },
    [activeUploadFolderId]
  );

  const captureCameraPhoto = useCallback(() => {
    const video = cameraVideoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const c = document.createElement('canvas');
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/png');
    const folderId = activeUploadFolderId !== 'all' ? activeUploadFolderId : null;
    const asset: UploadedAsset = {
      id: `cam-${Date.now()}`,
      name: `Camera ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      dataUrl,
      width: c.width,
      height: c.height,
      folderId,
      createdAt: Date.now(),
    };
    setUploadedImages((prev) => [asset, ...prev]);
    setUploadsSubTab('images');
    closeCameraModal();
  }, [activeUploadFolderId, closeCameraModal]);

  const addImageToCanvas = useCallback(
    (asset: UploadedAsset) => {
      const maxW = Math.round(natW * 0.44);
      const maxH = Math.round(natH * 0.44);
      const ratio = asset.height > 0 ? asset.width / asset.height : 1;
      let w = maxW;
      let h = Math.round(w / Math.max(0.1, ratio));
      if (h > maxH) {
        h = maxH;
        w = Math.round(h * ratio);
      }
      w = Math.max(64, w);
      h = Math.max(64, h);
      const id = `img-${Date.now()}-${Math.round(Math.random() * 999)}`;
      const layer: StudioImageLayer = {
        id,
        assetId: asset.id,
        name: asset.name,
        dataUrl: asset.dataUrl,
        left: Math.round((natW - w) / 2),
        top: Math.round((natH - h) / 2),
        width: w,
        height: h,
        opacity: 1,
        rotation: 0,
        cornerRadius: 0,
        borderColor: '#ffffff',
        borderWidth: 0,
        flipX: false,
        flipY: false,
        zFront: true,
      };
      setCanvasImages((prev) => [...prev, layer]);
      setSelectedImageId(id);
      setSelectedFrameId(null);
      setSelectedShapeId(null);
      setSelectedLayerId(null);
      setSelectedLayerIds([]);
      setEditingLayerId(null);
    },
    [natW, natH]
  );

  const putAssetInSelectedFrame = useCallback((asset: UploadedAsset) => {
    const targetId = selectedFrameIdRef.current;
    if (!targetId) return;
    setFrames((prev) =>
      prev.map((f) =>
        f.id === targetId
          ? { ...f, imageUrl: asset.dataUrl, imgZoom: 1, imgPanX: 0, imgPanY: 0 }
          : f
      )
    );
    setSelectedImageId(null);
    setSelectedShapeId(null);
    setDownloadToast(`Placed "${asset.name}" inside frame!`);
    window.setTimeout(() => setDownloadToast(null), 2200);
  }, []);

  // Global shape drag & corner resize listener
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const box = canvasBoxRef.current;
      if (!box) return;
      const imDrag = imageDragRef.current;
      if (imDrag) {
        const rect = box.getBoundingClientRect();
        const sf = rect.width / Math.max(1, natW);
        const dx = (e.clientX - imDrag.startX) / Math.max(0.05, sf);
        const dy = (e.clientY - imDrag.startY) / Math.max(0.05, sf);
        if (imDrag.mode === 'move') {
          setCanvasImages((prev) =>
            prev.map((im) =>
              im.id === imDrag.id
                ? { ...im, left: Math.round(imDrag.origLeft + dx), top: Math.round(imDrag.origTop + dy) }
                : im
            )
          );
        } else {
          const minW = 36;
          const minH = 36;
          let nextL = imDrag.origLeft;
          let nextT = imDrag.origTop;
          let nextW = imDrag.origW;
          let nextH = imDrag.origH;
          if (imDrag.mode.includes('e')) nextW = Math.max(minW, imDrag.origW + dx);
          if (imDrag.mode.includes('s')) nextH = Math.max(minH, imDrag.origH + dy);
          if (imDrag.mode.includes('w')) {
            const w = Math.max(minW, imDrag.origW - dx);
            nextL = imDrag.origLeft + (imDrag.origW - w);
            nextW = w;
          }
          if (imDrag.mode.includes('n')) {
            const h = Math.max(minH, imDrag.origH - dy);
            nextT = imDrag.origTop + (imDrag.origH - h);
            nextH = h;
          }
          if (imDrag.mode.length === 2 && e.shiftKey && imDrag.origH > 0) {
            const ratio = imDrag.origW / imDrag.origH;
            const scaledH = Math.max(minH, nextW / ratio);
            if (imDrag.mode.includes('n')) nextT = imDrag.origTop + (imDrag.origH - scaledH);
            nextH = scaledH;
          }
          setCanvasImages((prev) =>
            prev.map((im) =>
              im.id === imDrag.id
                ? { ...im, left: Math.round(nextL), top: Math.round(nextT), width: Math.round(nextW), height: Math.round(nextH) }
                : im
            )
          );
        }
        return;
      }
      const fDrag = frameDragRef.current;
      if (fDrag) {
        const rect = box.getBoundingClientRect();
        const sf = rect.width / Math.max(1, natW);
        const dx = (e.clientX - fDrag.startX) / Math.max(0.05, sf);
        const dy = (e.clientY - fDrag.startY) / Math.max(0.05, sf);
        if (fDrag.mode === 'move') {
          setFrames((prev) =>
            prev.map((f) =>
              f.id === fDrag.id
                ? { ...f, left: Math.round(fDrag.origLeft + dx), top: Math.round(fDrag.origTop + dy) }
                : f
            )
          );
        } else {
          const minW = 48;
          const minH = 48;
          let nextL = fDrag.origLeft;
          let nextT = fDrag.origTop;
          let nextW = fDrag.origW;
          let nextH = fDrag.origH;
          if (fDrag.mode.includes('e')) nextW = Math.max(minW, fDrag.origW + dx);
          if (fDrag.mode.includes('s')) nextH = Math.max(minH, fDrag.origH + dy);
          if (fDrag.mode.includes('w')) {
            const w = Math.max(minW, fDrag.origW - dx);
            nextL = fDrag.origLeft + (fDrag.origW - w);
            nextW = w;
          }
          if (fDrag.mode.includes('n')) {
            const h = Math.max(minH, fDrag.origH - dy);
            nextT = fDrag.origTop + (fDrag.origH - h);
            nextH = h;
          }
          if (fDrag.mode.length === 2 && e.shiftKey && fDrag.origH > 0) {
            const ratio = fDrag.origW / fDrag.origH;
            const scaledH = Math.max(minH, nextW / ratio);
            if (fDrag.mode.includes('n')) nextT = fDrag.origTop + (fDrag.origH - scaledH);
            nextH = scaledH;
          }
          setFrames((prev) =>
            prev.map((f) =>
              f.id === fDrag.id
                ? { ...f, left: Math.round(nextL), top: Math.round(nextT), width: Math.round(nextW), height: Math.round(nextH) }
                : f
            )
          );
        }
        return;
      }
      const drag = shapeDragRef.current;
      if (!drag) return;
      const rect = box.getBoundingClientRect();
      const sf = rect.width / Math.max(1, natW);
      const dx = (e.clientX - drag.startX) / Math.max(0.05, sf);
      const dy = (e.clientY - drag.startY) / Math.max(0.05, sf);
      if (drag.mode === 'move') {
        setShapes((prev) =>
          prev.map((s) =>
            s.id === drag.id
              ? { ...s, left: Math.round(drag.origLeft + dx), top: Math.round(drag.origTop + dy) }
              : s
          )
        );
      } else {
        const minW = 24;
        const minH = 18;
        let nextL = drag.origLeft;
        let nextT = drag.origTop;
        let nextW = drag.origW;
        let nextH = drag.origH;
        const isCorner = drag.mode.length === 2;

        if (drag.mode.includes('e')) nextW = Math.max(minW, drag.origW + dx);
        if (drag.mode.includes('s')) nextH = Math.max(minH, drag.origH + dy);
        if (drag.mode.includes('w')) {
          const w = Math.max(minW, drag.origW - dx);
          nextL = drag.origLeft + (drag.origW - w);
          nextW = w;
        }
        if (drag.mode.includes('n')) {
          const h = Math.max(minH, drag.origH - dy);
          nextT = drag.origTop + (drag.origH - h);
          nextH = h;
        }

        // Hold Shift on corners to lock aspect ratio
        if (isCorner && e.shiftKey && drag.origH > 0) {
          const ratio = drag.origW / drag.origH;
          const scaledH = Math.max(minH, nextW / ratio);
          if (drag.mode.includes('n')) nextT = drag.origTop + (drag.origH - scaledH);
          nextH = scaledH;
        }

        setShapes((prev) =>
          prev.map((s) =>
            s.id === drag.id
              ? {
                  ...s,
                  left: Math.round(nextL),
                  top: Math.round(nextT),
                  width: Math.round(nextW),
                  height: Math.round(nextH),
                }
              : s
          )
        );
      }
    };
    const onUp = () => {
      shapeDragRef.current = null;
      frameDragRef.current = null;
      imageDragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [natW]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        const ids =
          selectedLayerIdsRef.current.length > 0
            ? selectedLayerIdsRef.current
            : selectedLayerIdRef.current
              ? [selectedLayerIdRef.current]
              : [];
        if (ids.length > 0) {
          e.preventDefault();
          deleteSelectedLayers();
          return;
        }
        if (selectedShapeIdRef.current) {
          e.preventDefault();
          deleteSelectedShape();
          return;
        }
        if (selectedFrameIdRef.current) {
          e.preventDefault();
          const fid = selectedFrameIdRef.current;
          setFrames((prev) => prev.filter((f) => f.id !== fid));
          setSelectedFrameId(null);
          return;
        }
        if (selectedImageIdRef.current) {
          e.preventDefault();
          const iid = selectedImageIdRef.current;
          setCanvasImages((prev) => prev.filter((im) => im.id !== iid));
          setSelectedImageId(null);
          return;
        }
        if (activeGuideIdRef.current) {
          e.preventDefault();
          const gid = activeGuideIdRef.current;
          setGuides((prev) => prev.filter((g) => g.id !== gid));
          setActiveGuideId(null);
          return;
        }
      }

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      } else if (key === 'c') {
        const cur = layersRef.current.find((l) => l.id === selectedLayerIdRef.current);
        if (!cur) return;
        e.preventDefault();
        copiedLayerRef.current = {
          ...cur,
          styleRuns: cur.styleRuns ? cur.styleRuns.map((r) => ({ ...r })) : undefined,
        };
      } else if (key === 'v') {
        const clip = copiedLayerRef.current;
        if (!clip) return;
        e.preventDefault();
        pushHistory(layersRef.current);
        const newId = `text-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const pasted: StudioTextLayer = {
          ...clip,
          id: newId,
          left: Math.max(-clip.width + 24, Math.min(natW - 24, clip.left + 18)),
          top: Math.max(-clip.height + 24, Math.min(natH - 24, clip.top + 18)),
          styleRuns: clip.styleRuns ? clip.styleRuns.map((r) => ({ ...r })) : undefined,
        };
        setLayers((prev) => [...prev, pasted]);
        setSelectedLayerId(newId);
        setSelectedLayerIds([newId]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo, deleteSelectedLayers, natW, natH]);

  // Global ruler guide dragging
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const st = guideDragRef.current;
      const canvasEl = canvasBoxRef.current;
      if (!st || !canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const rawPos =
        st.axis === 'h'
          ? ((e.clientY - rect.top) / rect.height) * natH
          : ((e.clientX - rect.left) / rect.width) * natW;
      const maxPos = st.axis === 'h' ? natH : natW;
      const out = rawPos < -12 || rawPos > maxPos + 12;
      setActiveGuideOutOfBounds(out);
      const clamped = Math.max(0, Math.min(maxPos, Math.round(rawPos)));
      setGuides((prev) => prev.map((g) => (g.id === st.id ? { ...g, pos: clamped } : g)));
    };
    const onUp = () => {
      const st = guideDragRef.current;
      if (!st) return;
      guideDragRef.current = null;
      if (activeGuideOutOfBounds) {
        setGuides((prev) => prev.filter((g) => g.id !== st.id));
      }
      setActiveGuideId(null);
      setActiveGuideOutOfBounds(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [natW, natH, activeGuideOutOfBounds]);

  const startNewGuideFromRuler = (e: ReactPointerEvent<HTMLDivElement>, axis: 'h' | 'v') => {
    const canvasEl = canvasBoxRef.current;
    if (!canvasEl) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = canvasEl.getBoundingClientRect();
    const pos =
      axis === 'h'
        ? Math.max(0, Math.min(natH, Math.round(((e.clientY - rect.top) / rect.height) * natH)))
        : Math.max(0, Math.min(natW, Math.round(((e.clientX - rect.left) / rect.width) * natW)));
    const id = `guide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setGuides((prev) => [...prev, { id, axis, pos }]);
    setActiveGuideId(id);
    setActiveGuideOutOfBounds(false);
    guideDragRef.current = { id, axis };
  };

  // Dragging & Smart Alignment Snap Guides
  const handleBoxPointerDown = (e: ReactPointerEvent<HTMLDivElement>, layer: StudioTextLayer) => {
    if (editingLayerId === layer.id) return;
    e.stopPropagation();
    const curIds =
      selectedLayerIdsRef.current.length > 0
        ? selectedLayerIdsRef.current
        : selectedLayerIdRef.current
          ? [selectedLayerIdRef.current]
          : [];
    const wasAlreadySelected = curIds.includes(layer.id);
    let nextIds: string[];
    if (e.shiftKey) {
      nextIds = wasAlreadySelected ? curIds : [...curIds, layer.id];
      setSelectedLayerId(layer.id);
      setSelectedLayerIds(nextIds);
    } else if (wasAlreadySelected && curIds.length > 1) {
      nextIds = curIds;
      setSelectedLayerId(layer.id);
    } else {
      nextIds = [layer.id];
      setSelectedLayerId(layer.id);
      setSelectedLayerIds(nextIds);
    }
    setTextSelectionRange(null);
    setShowSpacingPop(false);
    setShowOpacityPop(false);
    setShowColorPop(false);
    const origPositions: Record<string, { left: number; top: number }> = {};
    for (const l of layersRef.current) {
      if (nextIds.includes(l.id)) origPositions[l.id] = { left: l.left, top: l.top };
    }
    dragStateRef.current = {
      id: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: layer.left,
      origTop: layer.top,
      moved: false,
      shiftAtDown: e.shiftKey,
      wasAlreadySelected,
      origPositions,
      preDragSnapshot: cloneLayers(layersRef.current),
    };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handleBoxPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    const container = canvasBoxRef.current;
    if (!st || !container) return;
    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 4) {
      st.moved = true;
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    let dxNat = ((e.clientX - st.startX) / rect.width) * natW;
    let dyNat = ((e.clientY - st.startY) / rect.height) * natH;
    if (e.shiftKey) {
      if (Math.abs(dxNat) >= Math.abs(dyNat)) dyNat = 0;
      else dxNat = 0;
    }
    const activeLayer = layersRef.current.find((l) => l.id === st.id);
    const boxW = activeLayer?.width ?? 120;
    const boxH = activeLayer?.height ?? 40;
    let nextLeft = Math.max(-boxW + 24, Math.min(natW - 24, Math.round(st.origLeft + dxNat)));
    let nextTop = Math.max(-boxH + 24, Math.min(natH - 24, Math.round(st.origTop + dyNat)));

    const snapEnabled = !e.altKey;
    const snapTolX = Math.max(4, natW * 0.0055);
    const snapTolY = Math.max(4, natH * 0.0055);
    type SnapEntry = {
      pos: number;
      from: number;
      to: number;
      kind: 'page' | 'center' | 'edge';
      label: string;
    };
    const vGuides: SnapEntry[] = [];
    const hGuides: SnapEntry[] = [];
    const matchedTargetIds = new Set<string>();

    const shortLabel = (l: StudioTextLayer) => {
      const clean = l.text.replace(/\s+/g, ' ').trim() || 'Text';
      return clean.length > 16 ? `${clean.slice(0, 15)}…` : clean;
    };
    const movingSet = new Set(Object.keys(st.origPositions));
    const otherLayers = layersRef.current.filter((l) => !movingSet.has(l.id));

    let bestX: (SnapEntry & { abs: number; targetPos: number; targetId?: string }) | null = null;
    const considerX = (
      delta: number,
      pos: number,
      from: number,
      to: number,
      kind: 'page' | 'center' | 'edge',
      label: string,
      targetId?: string
    ) => {
      const abs = Math.abs(delta);
      if (!snapEnabled || abs > snapTolX) return;
      if (!bestX || abs < bestX.abs) {
        bestX = { abs, targetPos: Math.round(nextLeft + delta), pos, from, to, kind, label, targetId };
      }
    };

    considerX(natW / 2 - (nextLeft + boxW / 2), natW / 2, 0, natH, 'page', 'Center of Page');
    for (const g of guides) {
      if (g.axis !== 'v') continue;
      considerX(g.pos - nextLeft, g.pos, 0, natH, 'edge', 'Left on Guide');
      considerX(g.pos - (nextLeft + boxW / 2), g.pos, 0, natH, 'center', 'Center on Guide');
      considerX(g.pos - (nextLeft + boxW), g.pos, 0, natH, 'edge', 'Right on Guide');
    }
    for (const o of otherLayers) {
      const oCenter = o.left + o.width / 2;
      const oName = shortLabel(o);
      const from = Math.min(nextTop, o.top);
      const to = Math.max(nextTop + boxH, o.top + o.height);
      considerX(oCenter - (nextLeft + boxW / 2), oCenter, from, to, 'center', `Center of "${oName}"`, o.id);
      considerX(o.left - nextLeft, o.left, from, to, 'edge', `Left of "${oName}"`, o.id);
      considerX(o.left + o.width - (nextLeft + boxW), o.left + o.width, from, to, 'edge', `Right of "${oName}"`, o.id);
    }
    if (bestX) {
      const sx = bestX as SnapEntry & { targetPos: number; targetId?: string };
      nextLeft = Math.max(-boxW + 24, Math.min(natW - 24, sx.targetPos));
      if (sx.targetId) matchedTargetIds.add(sx.targetId);
      vGuides.push({ pos: sx.pos, from: sx.from, to: sx.to, kind: sx.kind, label: sx.label });
    }

    let bestY: (SnapEntry & { abs: number; targetPos: number; targetId?: string }) | null = null;
    const considerY = (
      delta: number,
      pos: number,
      from: number,
      to: number,
      kind: 'page' | 'center' | 'edge',
      label: string,
      targetId?: string
    ) => {
      const abs = Math.abs(delta);
      if (!snapEnabled || abs > snapTolY) return;
      if (!bestY || abs < bestY.abs) {
        bestY = { abs, targetPos: Math.round(nextTop + delta), pos, from, to, kind, label, targetId };
      }
    };

    considerY(natH / 2 - (nextTop + boxH / 2), natH / 2, 0, natW, 'page', 'Middle of Page');
    for (const g of guides) {
      if (g.axis !== 'h') continue;
      considerY(g.pos - nextTop, g.pos, 0, natW, 'edge', 'Top on Guide');
      considerY(g.pos - (nextTop + boxH / 2), g.pos, 0, natW, 'center', 'Middle on Guide');
      considerY(g.pos - (nextTop + boxH), g.pos, 0, natW, 'edge', 'Bottom on Guide');
    }
    for (const o of otherLayers) {
      const oMiddle = o.top + o.height / 2;
      const oName = shortLabel(o);
      const from = Math.min(nextLeft, o.left);
      const to = Math.max(nextLeft + boxW, o.left + o.width);
      considerY(oMiddle - (nextTop + boxH / 2), oMiddle, from, to, 'center', `Middle of "${oName}"`, o.id);
      considerY(o.top - nextTop, o.top, from, to, 'edge', `Top of "${oName}"`, o.id);
      considerY(o.top + o.height - (nextTop + boxH), o.top + o.height, from, to, 'edge', `Bottom of "${oName}"`, o.id);
    }
    if (bestY) {
      const sy = bestY as SnapEntry & { targetPos: number; targetId?: string };
      nextTop = Math.max(-boxH + 24, Math.min(natH - 24, sy.targetPos));
      if (sy.targetId) matchedTargetIds.add(sy.targetId);
      hGuides.push({ pos: sy.pos, from: sy.from, to: sy.to, kind: sy.kind, label: sy.label });
    }

    setSnapGuides({ v: vGuides, h: hGuides, targetIds: Array.from(matchedTargetIds) });

    const deltaX = nextLeft - st.origLeft;
    const deltaY = nextTop - st.origTop;
    if (Object.keys(st.origPositions).length > 1) {
      setLayers((prev) =>
        prev.map((l) => {
          const orig = st.origPositions[l.id];
          if (!orig) return l;
          return {
            ...l,
            left: Math.max(-l.width + 24, Math.min(natW - 24, orig.left + deltaX)),
            top: Math.max(-l.height + 24, Math.min(natH - 24, orig.top + deltaY)),
          };
        })
      );
    } else {
      updateLayer(st.id, { left: nextLeft, top: nextTop }, false);
    }
  };

  const handleBoxPointerUp = (_e: ReactPointerEvent<HTMLDivElement>, layer: StudioTextLayer) => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    setSnapGuides({ v: [], h: [], targetIds: [] });
    if (st?.moved) {
      pushHistory(st.preDragSnapshot);
    } else if (st && !st.moved && editingLayerId !== layer.id) {
      if (st.shiftAtDown && st.wasAlreadySelected) {
        const remaining = selectedLayerIdsRef.current.filter((id) => id !== layer.id);
        setSelectedLayerIds(remaining);
        setSelectedLayerId(remaining[remaining.length - 1] ?? null);
      } else if (!st.shiftAtDown && selectedLayerIdsRef.current.length > 1) {
        setSelectedLayerId(layer.id);
        setSelectedLayerIds([layer.id]);
      }
    }
  };

  const tightFitLayerToText = useCallback(
    (layerId: string) => {
      const container = canvasBoxRef.current;
      if (!container) return;
      const textEl = container.querySelector<HTMLElement>(`[data-layer-text-id="${layerId}"]`);
      if (!textEl) return;
      const cRect = container.getBoundingClientRect();
      if (cRect.width <= 0 || cRect.height <= 0) return;

      let minLeft = Infinity;
      let maxRight = -Infinity;
      const walker = document.createTreeWalker(textEl, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (!node.textContent || node.textContent.trim().length === 0) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = range.getClientRects();
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i]!;
          if (r.width <= 0 || r.height <= 0) continue;
          if (r.left < minLeft) minLeft = r.left;
          if (r.right > maxRight) maxRight = r.right;
        }
      }
      if (!Number.isFinite(minLeft) || !Number.isFinite(maxRight) || maxRight <= minLeft) return;

      const nextLeft = Math.max(0, Math.floor(((minLeft - cRect.left) / cRect.width) * natW));
      const nextRight = Math.min(natW, Math.ceil(((maxRight - cRect.left) / cRect.width) * natW));
      const nextWidth = Math.max(16, nextRight - nextLeft);

      const current = layersRef.current.find((l) => l.id === layerId);
      if (!current) return;
      if (
        Math.abs(current.left - nextLeft) <= 1 &&
        Math.abs(current.width - nextWidth) <= 1 &&
        !current.manualWidth
      ) {
        return;
      }
      pushHistory(layersRef.current);
      setLayers((prev) =>
        prev.map((l) =>
          l.id === layerId ? { ...l, left: nextLeft, width: nextWidth, manualWidth: false } : l
        )
      );
    },
    [natW]
  );

  const handleResizePointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    layer: StudioTextLayer,
    handle: 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedLayerId(layer.id);
    setSelectedLayerIds([layer.id]);
    setEditingLayerId(null);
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
    const container = canvasBoxRef.current;
    if (!st || !container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 3) st.moved = true;
    if (!st.moved) return;
    const dx = ((e.clientX - st.startX) / rect.width) * natW;
    const dy = ((e.clientY - st.startY) / rect.height) * natH;

    let nextLeft = st.origLeft;
    let nextTop = st.origTop;
    let nextWidth = st.origWidth;
    let nextHeight = st.origHeight;
    let nextFontSize = st.origFontSize;

    if (st.handle === 'e') {
      nextWidth = Math.max(48, Math.round(st.origWidth + dx));
    } else if (st.handle === 'w') {
      const clampedW = Math.max(48, Math.round(st.origWidth - dx));
      nextLeft = Math.round(st.origLeft + (st.origWidth - clampedW));
      nextWidth = clampedW;
    } else {
      const signedDx = st.handle === 'ne' || st.handle === 'se' ? dx : -dx;
      const signedDy = st.handle === 'sw' || st.handle === 'se' ? dy : -dy;
      const scaleX = (st.origWidth + signedDx) / Math.max(20, st.origWidth);
      const scaleY = (st.origHeight + signedDy) / Math.max(16, st.origHeight);
      const scale = Math.max(
        0.15,
        Math.min(12, Math.abs(signedDx) >= Math.abs(signedDy) ? scaleX : scaleY)
      );
      nextWidth = Math.max(48, Math.round(st.origWidth * scale));
      nextHeight = Math.max(16, Math.round(st.origHeight * scale));
      nextFontSize = Math.max(8, Math.round(st.origFontSize * scale));
      if (st.handle === 'nw' || st.handle === 'sw') {
        nextLeft = Math.round(st.origLeft + (st.origWidth - nextWidth));
      }
      if (st.handle === 'nw' || st.handle === 'ne') {
        nextTop = Math.round(st.origTop + (st.origHeight - nextHeight));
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
        manualWidth: true,
      },
      false
    );
  };

  const handleResizePointerUp = () => {
    const st = resizeStateRef.current;
    resizeStateRef.current = null;
    if (!st) return;
    if (st.moved) pushHistory(st.preSnapshot);
    else if (st.handle === 'e' || st.handle === 'w') tightFitLayerToText(st.id);
  };

  // High-res PNG / JPEG download
  const handleDownload = async (format: 'png' | 'jpeg') => {
    setShowDownloadMenu(false);
    await runWithPaymentGate(templateId, async () => {
      setDownloading(format);
      setDownloadToast(null);
      try {
      // Ensure every font used by the card is fully loaded before rendering to canvas
      const usedFamilies = new Set<string>();
      for (const l of layersRef.current) {
        if (l.fontFamily) usedFamilies.add(l.fontFamily);
        for (const r of l.styleRuns ?? []) {
          if (r.fontFamily) usedFamilies.add(r.fontFamily);
        }
      }
      await Promise.all(
        Array.from(usedFamilies).map((fam) => {
          const match = fonts.find((f) => f.family === fam);
          return match?.fileUrl ? loadStudioFont(match.family, match.fileUrl) : Promise.resolve(false);
        })
      );
      if (typeof document !== 'undefined' && document.fonts) {
        await document.fonts.ready;
      }

      const img = bgImgEl ?? (bgUrl ? await loadHtmlImage(bgUrl) : null);
      if (!img) throw new Error('Template background image could not be prepared for download.');

      // Composite background shapes, frames & images behind text
      let exportBg: HTMLImageElement | HTMLCanvasElement = img;
      const backShapes = shapesRef.current.filter((s) => !s.zFront);
      const backFrames = framesRef.current.filter((f) => !f.zFront);
      const backImages = canvasImagesRef.current.filter((im) => !im.zFront);
      if (backShapes.length > 0 || backFrames.length > 0 || backImages.length > 0) {
        const bgCanvas = document.createElement('canvas');
        bgCanvas.width = natW;
        bgCanvas.height = natH;
        const bCtx = bgCanvas.getContext('2d');
        if (bCtx) {
          bCtx.drawImage(img, 0, 0, natW, natH);
          await drawShapesOnCanvas(bCtx, shapesRef.current, false);
          await drawFramesOnCanvas(bCtx, framesRef.current, false);
          await drawImagesOnCanvas(bCtx, canvasImagesRef.current, false);
          exportBg = bgCanvas;
        }
      }

      let blob = await renderComposedExportBlob(
        exportBg as HTMLImageElement,
        natW,
        natH,
        layersRef.current,
        format
      );
      // Composite front shapes, frames & images above text
      const frontShapes = shapesRef.current.filter((s) => s.zFront);
      const frontFrames = framesRef.current.filter((f) => f.zFront);
      const frontImages = canvasImagesRef.current.filter((im) => im.zFront);
      if (blob && (frontShapes.length > 0 || frontFrames.length > 0 || frontImages.length > 0)) {
        const baseUrl = URL.createObjectURL(blob);
        try {
          const baseImg = await loadHtmlImage(baseUrl);
          if (baseImg) {
            const fc = document.createElement('canvas');
            fc.width = natW;
            fc.height = natH;
            const fCtx = fc.getContext('2d');
            if (fCtx) {
              fCtx.drawImage(baseImg, 0, 0, natW, natH);
              await drawShapesOnCanvas(fCtx, shapesRef.current, true);
              await drawFramesOnCanvas(fCtx, framesRef.current, true);
              await drawImagesOnCanvas(fCtx, canvasImagesRef.current, true);
              blob = await new Promise<Blob | null>((res) =>
                fc.toBlob(res, format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.94)
              );
            }
          }
        } finally {
          URL.revokeObjectURL(baseUrl);
        }
      }
      if (!blob) throw new Error('Could not generate download file.');

      const slug =
        templateTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'wishy-card';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}.${format === 'jpeg' ? 'jpg' : 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadToast(`Downloaded ${slug}.${format === 'jpeg' ? 'jpg' : 'png'}!`);
      window.setTimeout(() => setDownloadToast(null), 2600);
    } catch (err) {
      setDownloadToast(err instanceof Error ? err.message : 'Download failed. Please try again.');
      window.setTimeout(() => setDownloadToast(null), 3500);
    } finally {
      setDownloading(null);
    }
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-[#f7f5f0] text-slate-700">
        <Loader2 className="h-7 w-7 animate-spin text-[#b98e3b]" />
        <p className="text-sm font-medium">Loading your template editor…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-[#f7f5f0] px-6 text-center">
        <p className="text-lg font-bold text-[#0e1726]">Unable to open template</p>
        <p className="max-w-md text-sm text-slate-600">{error}</p>
        <a
          href="/templates"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0e1726] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e2c45]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Templates
        </a>
      </div>
    );
  }

  const rulerPad = showRuler ? 24 : 0;
  const fit = Math.min(
    Math.max(0.05, (viewSize.w - 40 - rulerPad) / Math.max(1, natW)),
    Math.max(0.05, (viewSize.h - 40 - rulerPad) / Math.max(1, natH))
  );
  const dispW = Math.max(80, Math.round(natW * fit * zoom));
  const dispH = Math.max(80, Math.round(natH * fit * zoom));
  const scaleFactor = dispH / Math.max(1, natH);
  const activeRange = getActiveTextRangeForLayer(selectedLayer);
  const majorStep = natW > 1400 ? 250 : 200;
  const hTicks: number[] = [];
  for (let v = 0; v <= natW; v += majorStep / 4) hTicks.push(Math.round(v));
  const vTicks: number[] = [];
  for (let v = 0; v <= natH; v += majorStep / 4) vTicks.push(Math.round(v));

  return (
    <div className="fixed inset-0 flex flex-col bg-[#f4f2ec]">
      <style>{SHAPE_ANIM_KEYFRAMES_CSS}</style>
      {/* Hidden multi-file upload input for the Uploads tab */}
      <input
        ref={uploadsFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          const files = e.target.files;
          if (files && files.length > 0) ingestUploadedFiles(files);
          e.target.value = '';
        }}
      />
      {/* Hidden photo upload input shared by all photo frames */}
      <input
        ref={frameFileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          const targetId = frameUploadTargetRef.current ?? selectedFrameIdRef.current;
          e.target.value = '';
          if (!file || !targetId) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              setFrames((prev) =>
                prev.map((f) =>
                  f.id === targetId
                    ? { ...f, imageUrl: reader.result as string, imgZoom: 1, imgPanX: 0, imgPanY: 0 }
                    : f
                )
              );
            }
          };
          reader.readAsDataURL(file);
        }}
      />
      {/* Studio Top Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <a
            href="/templates"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Templates</span>
          </a>
          <div className="hidden h-6 w-px bg-slate-200 sm:block" />
          <div className="hidden shrink-0 sm:block">
            <WishyLogo size="header" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-[#0e1726]">{templateTitle}</h1>
            {categoryLabel && (
              <p className="truncate text-[11px] font-medium text-slate-500">{categoryLabel}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {downloadToast && (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 md:inline-flex">
              <Check className="h-3.5 w-3.5" />
              {downloadToast}
            </span>
          )}

          {/* Animate button (matching Canva top bar when a shape is selected) */}
          {selectedShapeId && (
            <button
              type="button"
              onClick={() => {
                setSideTab('shapes');
                setLeftSidebarOpen(true);
                setShapePanelView((v) => (v === 'animate' ? 'browse' : 'animate'));
                setShapeAnimTick((t) => t + 1);
              }}
              className={`hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition sm:inline-flex ${
                shapePanelView === 'animate' && sideTab === 'shapes'
                  ? 'border-[#7c3aed] bg-[#efeafd] text-[#5b21b6]'
                  : 'border-slate-200 bg-white text-[#1d1826] hover:border-[#7c3aed]/60 hover:bg-[#faf7ff]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" />
              Animate
            </button>
          )}

          {/* Undo / Redo */}
          <div className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 sm:inline-flex">
            <button
              type="button"
              disabled={!historyMeta.canUndo}
              onClick={handleUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!historyMeta.canRedo}
              onClick={handleRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Download Button with PNG / JPG options */}
          <div className="relative">
            <div className="inline-flex overflow-hidden rounded-lg bg-[#0e1726] shadow-sm">
              <button
                type="button"
                disabled={Boolean(downloading)}
                onClick={() => void handleDownload('png')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#f2d59b] transition hover:bg-[#1a2740] disabled:opacity-60"
              >
                {downloading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {downloading ? 'Preparing…' : 'Download'}
              </button>
              <button
                type="button"
                disabled={Boolean(downloading)}
                onClick={() => setShowDownloadMenu((v) => !v)}
                aria-label="Choose download format"
                className="border-l border-white/15 px-2 py-2 text-[#f2d59b] transition hover:bg-[#1a2740]"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>

            {showDownloadMenu && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
              >
                <button
                  type="button"
                  onClick={() => void handleDownload('png')}
                  className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition hover:bg-slate-50"
                >
                  <span className="text-xs font-bold text-slate-900">Download PNG</span>
                  <span className="text-[10.5px] text-slate-500">
                    Best quality · {natW} × {natH} px
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownload('jpeg')}
                  className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition hover:bg-slate-50"
                >
                  <span className="text-xs font-bold text-slate-900">Download JPG</span>
                  <span className="text-[10.5px] text-slate-500">
                    Smaller file · Ideal for WhatsApp
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden bg-[#f4f3f1]">
        {/* Reference-1 Floating Dark Pill Rail + Soft White Rounded Panel */}
        <div className="relative flex shrink-0 items-stretch gap-3 py-3 pl-3 pr-0">
          {/* Dark Curved-Notch Vertical Capsule Rail */}
          <nav
            aria-label="Studio tools"
            className="relative z-20 flex w-[60px] shrink-0 flex-col items-center justify-between rounded-[32px] bg-[#1d1826] py-5 text-white shadow-[0_18px_40px_-18px_rgba(29,24,38,0.65)]"
          >
            {/* Primary Tool Rail Icons with Smooth Curved Notch */}
            {(() => {
              const railItems = [
                { id: 'font' as const, label: 'Fonts', icon: Type },
                { id: 'layers' as const, label: 'Layers', icon: Layers },
                { id: 'shapes' as const, label: 'Shapes', icon: Shapes },
                { id: 'frames' as const, label: 'Frames', icon: Frame },
                { id: 'uploads' as const, label: 'Uploads', icon: Upload },
              ];
              const activeIdx = Math.max(
                0,
                railItems.findIndex((item) => item.id === sideTab)
              );
              const stepPx = 56;
              const activeCenterY = activeIdx * stepPx + 24;
              return (
                <div className="relative flex w-full flex-col items-center" style={{ height: railItems.length * stepPx }}>
                  {/* Signature smooth concave white cutout wave behind active blush circle */}
                  {leftSidebarOpen && (
                    <div
                      className="pointer-events-none absolute -right-[14px] z-10 h-[84px] w-[26px] transition-[top] duration-300 ease-out"
                      style={{ top: activeCenterY - 42 }}
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 26 84"
                        className="h-full w-full fill-[#f4f3f1]"
                        preserveAspectRatio="none"
                      >
                        <path d="M26,0 C26,18 2,16 2,42 C2,68 26,66 26,84 L26,0 Z" />
                      </svg>
                    </div>
                  )}

                  {railItems.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = leftSidebarOpen && sideTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (sideTab === item.id && leftSidebarOpen) {
                            setLeftSidebarOpen(false);
                          } else {
                            setSideTab(item.id);
                            setLeftSidebarOpen(true);
                          }
                        }}
                        title={item.label}
                        aria-label={item.label}
                        style={{ top: idx * stepPx + 4 }}
                        className={`absolute z-20 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
                          isActive
                            ? 'left-[22px] bg-[#fbc2cd] text-[#1d1826] shadow-[0_8px_18px_-6px_rgba(251,194,205,0.85)] ring-4 ring-[#f4f3f1]'
                            : 'left-[10px] text-white/75 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.2 : 1.8} />
                        {item.id === 'layers' && layers.length > 0 && !isActive && (
                          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#fbc2cd] px-1 text-[9px] font-bold text-[#1d1826]">
                            {layers.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })()}

            {/* Bottom Utility Rail Icons */}
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowRuler((v) => !v)}
                title={showRuler ? 'Hide rulers' : 'Show rulers'}
                aria-label="Toggle rulers"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  showRuler
                    ? 'bg-[#fbc2cd] text-[#1d1826]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Ruler className="h-[17px] w-[17px]" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                disabled={Boolean(downloading)}
                onClick={() => void handleDownload('png')}
                title="Download PNG"
                aria-label="Download PNG"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <Download className="h-[17px] w-[17px]" strokeWidth={1.8} />
              </button>
              <a
                href="/templates"
                title="Exit to Templates"
                aria-label="Exit to Templates"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-[17px] w-[17px]" strokeWidth={1.8} />
              </a>
            </div>
          </nav>

          {/* Collapsible Soft-White Floating Panel (Image 1 Card Grid Style) */}
          <aside
            className={`relative flex h-full shrink-0 flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_18px_46px_-28px_rgba(29,24,38,0.3)] transition-[width,opacity] duration-200 ease-out ${
              leftSidebarOpen
                ? 'w-[288px] border border-[#ebe7e2] opacity-100'
                : 'w-0 border-0 opacity-0'
            }`}
          >
            <div className="flex h-full w-[288px] flex-col">
              {/* FONTS TAB — Exact layout matching user reference */}
              {sideTab === 'font' && (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="shrink-0 space-y-2.5 px-4 pb-2 pt-4">
                    {/* Search bar */}
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                      <input
                        ref={fontSearchInputRef}
                        value={fontSearch}
                        onChange={(e) => setFontSearch(e.target.value)}
                        placeholder="Search fonts and combinations"
                        className="w-full rounded-xl border border-[#e3dff5] bg-white py-2.5 pl-10 pr-3 text-[12px] text-[#1d1826] placeholder:text-slate-400 focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/15"
                      />
                    </div>

                    {/* Primary Purple Add a text box button */}
                    <button
                      type="button"
                      onClick={() => addStyledTextLayer('box')}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] px-4 py-2.5 text-[13px] font-bold text-white shadow-[0_8px_20px_-8px_rgba(124,58,237,0.65)] transition hover:bg-[#6d28d9] active:scale-[0.99]"
                    >
                      <Type className="h-4 w-4" strokeWidth={2.2} />
                      <span>Add a text box</span>
                    </button>

                    {/* 3 Quick Text Style Buttons */}
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => addStyledTextLayer('heading')}
                        className="flex w-full items-center justify-between rounded-xl border border-[#e9e6ee] bg-white px-3.5 py-2.5 text-left text-[15px] font-bold text-[#1d1826] transition hover:border-[#7c3aed]/50 hover:bg-[#faf8ff]"
                      >
                        <span>Add a heading</span>
                        <Plus className="h-4 w-4 text-slate-400" />
                      </button>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => addStyledTextLayer('subheading')}
                          className="rounded-xl border border-[#e9e6ee] bg-white px-3 py-2 text-left text-[12px] font-bold text-[#1d1826] transition hover:border-[#7c3aed]/50 hover:bg-[#faf8ff]"
                        >
                          Subheading
                        </button>
                        <button
                          type="button"
                          onClick={() => addStyledTextLayer('body')}
                          className="rounded-xl border border-[#e9e6ee] bg-white px-3 py-2 text-left text-[12px] text-slate-500 transition hover:border-[#7c3aed]/50 hover:bg-[#faf8ff]"
                        >
                          Body text
                        </button>
                      </div>
                    </div>

                    {/* Single-line style pill bar (Recent removed!) */}
                    <HoverArrowPillStrip className="pt-0.5">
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
                          onClick={() => {
                            setFontCategory(cat.id);
                            setFontSubTab('fonts');
                          }}
                          className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                            fontSubTab === 'fonts' && fontCategory === cat.id
                              ? 'border-[#f0b4c1] bg-[#fff0f3] text-[#1d1826]'
                              : 'border-[#ebe7e2] bg-white text-slate-600 hover:border-[#d9ced0] hover:text-[#1d1826]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </HoverArrowPillStrip>

                    {/* Recent Used Fonts Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setFontSubTab('fonts');
                        setFontCategory((prev) => (prev === 'recent' ? 'all' : 'recent'));
                      }}
                      className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-[12px] font-semibold transition ${
                        fontSubTab === 'fonts' && fontCategory === 'recent'
                          ? 'bg-[#3b3360] text-white shadow-sm ring-2 ring-[#7c3aed]/30'
                          : 'bg-[#524c7a] text-white hover:bg-[#46406b]'
                      }`}
                    >
                      <span>Recent Used Fonts</span>
                      {recentFonts.length > 0 && (
                        <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
                          {recentFonts.length}
                        </span>
                      )}
                    </button>

                    {/* Tabs: Fonts | Font Combinations */}
                    <div className="flex items-center gap-5 border-b border-[#efecf4] pt-1">
                      <button
                        type="button"
                        onClick={() => setFontSubTab('fonts')}
                        className={`border-b-2 pb-1.5 text-[12px] font-semibold transition ${
                          fontSubTab === 'fonts'
                            ? 'border-[#7c3aed] text-[#1d1826]'
                            : 'border-transparent text-slate-500 hover:text-[#1d1826]'
                        }`}
                      >
                        Fonts
                      </button>
                      <button
                        type="button"
                        onClick={() => setFontSubTab('combos')}
                        className={`border-b-2 pb-1.5 text-[12px] font-semibold transition ${
                          fontSubTab === 'combos'
                            ? 'border-[#7c3aed] text-[#1d1826]'
                            : 'border-transparent text-slate-500 hover:text-[#1d1826]'
                        }`}
                      >
                        Font Combinations
                      </button>
                    </div>

                    {/* Show chip ONLY when specific characters are highlighted */}
                    {selectedLayer && activeRange && (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setTextSelectionRange(null)}
                          title="Clear character highlight"
                          className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#fce7eb] px-2.5 py-0.5 text-[10px] font-bold text-[#1d1826] hover:bg-[#fbc2cd]"
                        >
                          <span className="truncate">
                            Only &ldquo;
                            {selectedLayer.text
                              .slice(activeRange.start, activeRange.end)
                              .replace(/\s+/g, ' ')}
                            &rdquo;
                          </span>
                          <X className="h-2.5 w-2.5 shrink-0" />
                        </button>
                      </div>
                    )}

                    {fontSubTab === 'fonts' && fontCategory === 'recent' && filteredFonts.length > 0 && (
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-semibold text-slate-400">
                          {filteredFonts.length} recent fonts
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setHoveredFont(null);
                            clearAllRecentFonts();
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {fontSubTab === 'combos' ? (
                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-4 pt-1 [scrollbar-width:thin]">
                      {FONT_COMBINATIONS.filter((combo) => {
                        const q = fontSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          combo.label.toLowerCase().includes(q) ||
                          combo.headingFont.toLowerCase().includes(q) ||
                          combo.subFont.toLowerCase().includes(q)
                        );
                      }).map((combo) => {
                        const hFont = uniqueFonts.find((f) => f.family === combo.headingFont);
                        const sFont = uniqueFonts.find((f) => f.family === combo.subFont);
                        return (
                          <button
                            key={combo.id}
                            type="button"
                            onMouseEnter={() => {
                              if (hFont?.fileUrl) void loadStudioFont(hFont.family, hFont.fileUrl);
                              if (sFont?.fileUrl) void loadStudioFont(sFont.family, sFont.fileUrl);
                            }}
                            onClick={() => addFontCombination(combo)}
                            className="flex w-full flex-col items-center rounded-xl border border-[#ece9f2] bg-[#faf9fc] px-3 py-3.5 text-center transition hover:border-[#7c3aed]/60 hover:bg-white hover:shadow-sm"
                          >
                            <span
                              className="block truncate text-[22px] leading-tight text-[#1d1826]"
                              style={{
                                fontFamily: `"${combo.headingFont}", Georgia, serif`,
                                fontWeight: combo.headingWeight ?? '400',
                                fontStyle: combo.headingStyle ?? 'normal',
                              }}
                            >
                              {combo.headingText}
                            </span>
                            <span
                              className={`mt-1 block truncate text-[10px] text-slate-500 ${
                                combo.subUpper ? 'tracking-[0.16em]' : ''
                              }`}
                              style={{
                                fontFamily: `"${combo.subFont}", sans-serif`,
                                fontWeight: combo.subWeight ?? '500',
                              }}
                            >
                              {combo.subText}
                            </span>
                            <span className="mt-2 rounded-full bg-[#efeafd] px-2 py-0.5 text-[9.5px] font-semibold text-[#5b21b6]">
                              {combo.headingFont} + {combo.subFont}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                  /* Clean Scrollable Real-Font List */
                  <div
                    className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3 pt-1 [scrollbar-width:thin]"
                    onMouseLeave={() => setHoveredFont(null)}
                  >
                    {filteredFonts.length === 0 ? (
                      <p className="px-2 py-8 text-center text-xs text-slate-400">
                        {fontCategory === 'recent'
                          ? 'Fonts you apply appear here.'
                          : 'No fonts match your search.'}
                      </p>
                    ) : (
                      filteredFonts.map((font) => {
                        const active = selectedLayer?.fontFamily === font.family;
                        return (
                          <div
                            key={font.id}
                            onMouseEnter={() => {
                              if (font.fileUrl) void loadStudioFont(font.family, font.fileUrl);
                              if (!selectedLayer) return;
                              setHoveredFont({
                                layerId: selectedLayer.id,
                                family: font.family,
                                weight: font.weight || '400',
                                style: font.style === 'italic' ? 'italic' : 'normal',
                              });
                            }}
                            className={`flex items-center justify-between gap-2 rounded-[14px] border px-3 py-2 transition ${
                              active
                                ? 'border-[#f0b4c1] bg-[#fff7f9] text-[#1d1826]'
                                : 'border-transparent text-[#1d1826] hover:border-[#f0ece7] hover:bg-[#faf9f8]'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={!selectedLayer}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setHoveredFont(null);
                                applyFontToSelected(font.family, font.weight, font.style);
                              }}
                              className="min-w-0 flex-1 text-left focus:outline-none disabled:opacity-45"
                            >
                              <LazyFontLabel
                                font={font}
                                className="block truncate text-[17px] leading-tight text-[#1d1826]"
                              />
                              <p className="truncate text-[9.5px] font-medium text-slate-400">
                                {FONT_STYLE_LABELS[classifyFontStyle(font.family)]}
                              </p>
                            </button>
                            <div className="flex shrink-0 items-center gap-1">
                              {active && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1d1826] text-[#fbc2cd]">
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                              {fontCategory === 'recent' && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setHoveredFont(null);
                                    removeRecentFont(font.family);
                                  }}
                                  className="rounded-full p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                  aria-label={`Remove ${font.family} from Recent`}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                  )}
                </div>
              )}

              {/* LAYERS TAB */}
              {sideTab === 'layers' && (
                <div className="flex min-h-0 flex-1 flex-col p-5">
                  <h2
                    className="text-[20px] font-bold tracking-[-0.02em] text-[#1d1826]"
                    style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                  >
                    Your layers ({layers.length})
                  </h2>
                  <p className="mt-0.5 text-[12px] text-slate-400">
                    Click a box to edit · Shift-click for multi
                  </p>

                  <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto [scrollbar-width:thin]">
                    {layers.length === 0 ? (
                      <div className="rounded-[18px] border border-dashed border-[#e5dfd8] bg-[#faf8f6] p-6 text-center text-xs text-slate-400">
                        No text boxes yet. Open <strong>Fonts</strong> and click <strong>Add a text box</strong>.
                      </div>
                    ) : (
                      layers.map((layer, idx) => {
                        const active =
                          layer.id === selectedLayerId || selectedLayerIds.includes(layer.id);
                        return (
                          <div
                            key={layer.id}
                            onClick={(e) => {
                              if (e.shiftKey) {
                                setSelectedLayerIds((prev) => {
                                  const cur =
                                    prev.length > 0
                                      ? prev
                                      : selectedLayerId
                                        ? [selectedLayerId]
                                        : [];
                                  const next = cur.includes(layer.id)
                                    ? cur.filter((id) => id !== layer.id)
                                    : [...cur, layer.id];
                                  setSelectedLayerId(
                                    next.includes(layer.id)
                                      ? layer.id
                                      : (next[next.length - 1] ?? null)
                                  );
                                  return next;
                                });
                              } else {
                                setSelectedLayerId(layer.id);
                                setSelectedLayerIds([layer.id]);
                              }
                            }}
                            className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-[16px] border px-3 py-2.5 text-xs transition ${
                              active
                                ? 'border-[#f0b4c1] bg-[#fff7f9] shadow-[0_6px_16px_-12px_rgba(29,24,38,0.25)]'
                                : 'border-[#f2efeb] bg-[#fcfbfb] hover:border-[#e5deda] hover:bg-white'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition ${
                                  active
                                    ? 'bg-[#1d1826] text-white'
                                    : 'bg-[#f0ede9] text-[#1d1826]'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-bold text-[#1d1826]">
                                  {layer.text.replace(/\s+/g, ' ') || '(empty)'}
                                </p>
                                <p className="truncate text-[10px] text-slate-400">
                                  {layer.fontFamily}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                pushHistory(layersRef.current);
                                setLayers((prev) => prev.filter((l) => l.id !== layer.id));
                                if (selectedLayerId === layer.id) {
                                  setSelectedLayerId(null);
                                  setSelectedLayerIds([]);
                                }
                              }}
                              className="rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Delete text box"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* SHAPES TAB — Presentable Canva-style horizontal shelves + Animate panel */}
              {sideTab === 'shapes' && (() => {
                const selectedShape = shapes.find((s) => s.id === selectedShapeId) ?? null;

                // Canva-style Shape Animate panel (mirrors reference video!)
                if (shapePanelView === 'animate' && selectedShape) {
                  const anim = selectedShape.animation ?? null;
                  const activeMode: ShapeAnimMode = anim?.mode ?? 'both';
                  const activeIntensity = anim?.intensity ?? 0.7;
                  const triggerPreview = () => setShapeAnimTick((t) => t + 1);

                  return (
                    <div className="flex min-h-0 flex-1 flex-col">
                      {/* Header */}
                      <div className="shrink-0 border-b border-[#f0ecf4] px-4 pt-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShapePanelView('browse')}
                            aria-label="Back to shapes"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-[#1d1826] transition hover:bg-slate-100"
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </button>
                          <h2
                            className="text-[16px] font-bold tracking-[-0.01em] text-[#1d1826]"
                            style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                          >
                            Animate
                          </h2>
                        </div>
                        <div className="mt-3 flex items-center gap-4 text-[12px] font-semibold">
                          <span className="border-b-2 border-[#7c3aed] pb-2 text-[#1d1826]">
                            Shape · {findShapeDef(selectedShape.shapeId).label}
                          </span>
                        </div>
                      </div>

                      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-5 pt-4 [scrollbar-width:thin]">
                        {/* Play Preview Card */}
                        <button
                          type="button"
                          onClick={triggerPreview}
                          disabled={!anim}
                          className="flex w-full items-center gap-3 rounded-xl border border-[#e6dcf9] bg-[#faf7ff] px-3 py-2.5 text-left transition hover:border-[#7c3aed] hover:bg-white disabled:opacity-50"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#7c3aed] text-white shadow-sm">
                            <Play className="h-4 w-4 fill-current" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-[#1d1826]">
                              {anim ? 'Replay animation' : 'Pick an animation below'}
                            </p>
                            <p className="truncate text-[10.5px] text-slate-500">
                              {anim
                                ? `${SHAPE_ANIMATION_PRESETS.find((p) => p.id === anim.preset)?.label} · ${anim.mode === 'both' ? 'Enter & Exit' : anim.mode === 'enter' ? 'On enter' : 'On exit'}`
                                : 'Previews live directly on the card'}
                            </p>
                          </div>
                        </button>

                        {/* Suggested Grid */}
                        <div>
                          <p className="mb-2.5 text-[12px] font-bold text-[#1d1826]">
                            Suggested
                          </p>
                          <div className="grid grid-cols-2 gap-2.5">
                            {SHAPE_ANIMATION_PRESETS.map((preset) => {
                              const isActive = anim?.preset === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => {
                                    updateShape(selectedShape.id, {
                                      animation: {
                                        preset: preset.id,
                                        mode: activeMode,
                                        intensity: activeIntensity,
                                      },
                                    });
                                    triggerPreview();
                                  }}
                                  className={`group flex flex-col items-center rounded-xl border px-2 py-3 text-center transition ${
                                    isActive
                                      ? 'border-[#3b3360] bg-[#3b3360] text-white shadow-md'
                                      : 'border-[#ece8f2] bg-[#faf9fc] text-[#1d1826] hover:border-[#7c3aed]/60 hover:bg-white'
                                  }`}
                                >
                                  <span
                                    className={`mb-2 h-8 w-8 rounded-lg ${
                                      isActive ? 'bg-white/25' : 'bg-[#1d1826]/10'
                                    }`}
                                    style={{
                                      backgroundColor: isActive ? '#f8b8c4' : '#c4cdd6',
                                      animation:
                                        isActive && anim
                                          ? `${getShapeAnimName(anim)} 1.35s ease-in-out infinite`
                                          : undefined,
                                      ['--amp' as string]: activeIntensity,
                                    }}
                                  />
                                  <span className="text-[11.5px] font-bold leading-tight">
                                    {preset.label}
                                  </span>
                                  <span
                                    className={`mt-0.5 text-[9.5px] ${
                                      isActive ? 'text-white/75' : 'text-slate-400'
                                    }`}
                                  >
                                    {preset.desc}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Animate: Both | On enter | On exit */}
                        <div>
                          <p className="mb-2 text-[12px] font-bold text-[#1d1826]">
                            Animate
                          </p>
                          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#ece8f2] bg-[#f7f5fa] p-1">
                            {(
                              [
                                { id: 'both', label: 'Both' },
                                { id: 'enter', label: 'On enter' },
                                { id: 'exit', label: 'On exit' },
                              ] as const
                            ).map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                disabled={!anim}
                                onClick={() => {
                                  if (!anim) return;
                                  updateShape(selectedShape.id, {
                                    animation: { ...anim, mode: m.id },
                                  });
                                  triggerPreview();
                                }}
                                className={`rounded-lg py-1.5 text-[11px] font-semibold transition disabled:opacity-45 ${
                                  activeMode === m.id && anim
                                    ? 'bg-white text-[#5b21b6] shadow-xs ring-1 ring-[#dfd5f7]'
                                    : 'text-slate-600 hover:text-[#1d1826]'
                                }`}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Intensity Slider */}
                        <div>
                          <div className="mb-1.5 flex items-center justify-between text-[12px]">
                            <span className="font-bold text-[#1d1826]">Intensity</span>
                            <span className="font-mono text-[11px] font-semibold text-[#7c3aed]">
                              {Math.round(activeIntensity * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.2}
                            max={1}
                            step={0.05}
                            disabled={!anim}
                            value={activeIntensity}
                            onChange={(e) => {
                              if (!anim) return;
                              updateShape(selectedShape.id, {
                                animation: { ...anim, intensity: Number(e.target.value) },
                              });
                              triggerPreview();
                            }}
                            className="w-full accent-[#7c3aed] disabled:opacity-40"
                          />
                        </div>
                      </div>

                      {/* Remove animation button (pinned bottom like Canva!) */}
                      <div className="shrink-0 border-t border-[#f0ecf4] p-4">
                        <button
                          type="button"
                          disabled={!anim}
                          onClick={() => updateShape(selectedShape.id, { animation: null })}
                          className="w-full rounded-xl bg-[#7c3aed] py-2.5 text-[12.5px] font-bold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:bg-slate-200 disabled:text-slate-400"
                        >
                          Remove animation
                        </button>
                      </div>
                    </div>
                  );
                }

                const q = shapeSearch.trim().toLowerCase();
                const isGridView = q.length > 0 || shapeCategory !== 'all';
                const activeTitle =
                  shapeCategory === 'recent'
                    ? 'Recently used'
                    : shapeCategory !== 'all'
                      ? (SHAPE_SECTIONS.find((sec) => sec.id === shapeCategory)?.label ?? 'Shapes')
                      : 'Shapes';
                const recentDefs = recentShapes
                  .map((id) => STUDIO_SHAPES.find((s) => s.id === id))
                  .filter((s): s is ShapeDefinition => Boolean(s));
                const gridItems =
                  shapeCategory === 'recent' && !q
                    ? recentDefs
                    : STUDIO_SHAPES.filter((s) => {
                        const catOk =
                          shapeCategory === 'all' ||
                          shapeCategory === 'recent' ||
                          s.category === shapeCategory;
                        return catOk && (!q || s.label.toLowerCase().includes(q) || s.category.includes(q));
                      });

                return (
                  <div className="flex min-h-0 flex-1 flex-col">
                    {/* Minimal Header + Search */}
                    <div className="shrink-0 space-y-3 px-4 pb-3 pt-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (shapeCategory !== 'all' || shapeSearch) {
                              setShapeCategory('all');
                              setShapeSearch('');
                            } else {
                              setSideTab('font');
                            }
                          }}
                          aria-label="Back"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1d1826] transition hover:bg-slate-100"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <h2
                          className="text-[16px] font-bold tracking-[-0.01em] text-[#1d1826]"
                          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                        >
                          {activeTitle}
                        </h2>
                      </div>

                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                        <input
                          value={shapeSearch}
                          onChange={(e) => setShapeSearch(e.target.value)}
                          placeholder="Search elements"
                          className="w-full rounded-xl border border-[#e3dff5] bg-white py-2.5 pl-10 pr-8 text-[12.5px] text-[#1d1826] placeholder:text-slate-400 focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/15"
                        />
                        {shapeSearch && (
                          <button
                            type="button"
                            onClick={() => setShapeSearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Clear search"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Shelf Browser OR See All / Search Grid */}
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 [scrollbar-width:thin]">
                      {isGridView ? (
                        gridItems.length === 0 ? (
                          <p className="py-10 text-center text-xs text-slate-400">
                            No shapes match &ldquo;{shapeSearch}&rdquo;.
                          </p>
                        ) : (
                          <div className="grid grid-cols-4 gap-2.5">
                            {gridItems.map((shape) => (
                              <button
                                key={shape.id}
                                type="button"
                                onClick={() => addShapeLayer(shape.id)}
                                title={shape.label}
                                aria-label={`Add ${shape.label}`}
                                className="flex aspect-square items-center justify-center rounded-xl p-1.5 transition hover:scale-110 hover:bg-slate-50 active:scale-95"
                              >
                                <div
                                  className="h-full w-full"
                                  dangerouslySetInnerHTML={{
                                    __html: buildShapeSvgMarkup(shape.id, '#0d0d0d', '#0d0d0d', 0, 'xMidYMid meet'),
                                  }}
                                />
                              </button>
                            ))}
                          </div>
                        )
                      ) : (
                        <div className="space-y-5">
                          <ShapeShelfRow
                            title="Recently used"
                            items={recentDefs}
                            onSelect={addShapeLayer}
                            onSeeAll={() => setShapeCategory('recent')}
                          />
                          {SHAPE_SECTIONS.map((sec) => (
                            <ShapeShelfRow
                              key={sec.id}
                              title={sec.label}
                              items={STUDIO_SHAPES.filter((s) => s.category === sec.id)}
                              onSelect={addShapeLayer}
                              onSeeAll={() => setShapeCategory(sec.id)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* FRAMES TAB — 28 Canva-style photo mask frames */}
              {sideTab === 'frames' && (() => {
                const q = frameSearch.trim().toLowerCase();
                const isGrid = q.length > 0 || frameCategory !== 'all';
                const activeTitle =
                  frameCategory !== 'all'
                    ? (FRAME_SECTIONS.find((s) => s.id === frameCategory)?.label ?? 'Frames')
                    : 'Photo Frames';
                const addFrame = (frameId: string) => {
                  const def = findFrameDef(frameId);
                  const id = `frame-${Date.now()}-${Math.round(Math.random() * 999)}`;
                  const nf: StudioFrameLayer = {
                    id,
                    frameId,
                    left: Math.round((natW - def.defaultW) / 2),
                    top: Math.round((natH - def.defaultH) / 2),
                    width: def.defaultW,
                    height: def.defaultH,
                    imageUrl: null,
                    imgZoom: 1,
                    imgPanX: 0,
                    imgPanY: 0,
                    borderColor: def.doubleRing ? '#d4af37' : '#ffffff',
                    borderWidth: def.doubleRing ? 4 : 0,
                    opacity: 1,
                    rotation: 0,
                    zFront: true,
                  };
                  setFrames((prev) => [...prev, nf]);
                  setSelectedFrameId(id);
                  setSelectedShapeId(null);
                  setSelectedImageId(null);
                  setSelectedLayerId(null);
                  setSelectedLayerIds([]);
                  setEditingLayerId(null);
                };
                const gridItems = STUDIO_FRAMES.filter((f) => {
                  const catOk = frameCategory === 'all' || f.category === frameCategory;
                  return catOk && (!q || f.label.toLowerCase().includes(q) || f.category.includes(q));
                });

                return (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="shrink-0 space-y-3 px-4 pb-3 pt-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (frameCategory !== 'all' || frameSearch) {
                              setFrameCategory('all');
                              setFrameSearch('');
                            } else {
                              setSideTab('font');
                            }
                          }}
                          aria-label="Back"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#1d1826] transition hover:bg-slate-100"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div>
                          <h2
                            className="text-[16px] font-bold leading-tight tracking-[-0.01em] text-[#1d1826]"
                            style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                          >
                            {activeTitle}
                          </h2>
                          <p className="text-[10px] text-slate-400">
                            Click to add · double-click or drop photo
                          </p>
                        </div>
                      </div>

                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                        <input
                          value={frameSearch}
                          onChange={(e) => setFrameSearch(e.target.value)}
                          placeholder="Search photo frames"
                          className="w-full rounded-xl border border-[#e3dff5] bg-white py-2.5 pl-10 pr-8 text-[12.5px] text-[#1d1826] placeholder:text-slate-400 focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/15"
                        />
                        {frameSearch && (
                          <button
                            type="button"
                            onClick={() => setFrameSearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 [scrollbar-width:thin]">
                      {isGrid ? (
                        <div className="grid grid-cols-3 gap-2.5">
                          {gridItems.map((fr) => (
                            <button
                              key={fr.id}
                              type="button"
                              onClick={() => addFrame(fr.id)}
                              title={`Add ${fr.label} frame`}
                              className="group flex flex-col items-center rounded-xl border border-transparent p-1.5 transition hover:border-[#e3dff5] hover:bg-[#faf8ff]"
                            >
                              <div
                                className="h-14 w-14 transition-transform group-hover:scale-105"
                                dangerouslySetInnerHTML={{
                                  __html: buildFrameSvgMarkup(fr.id, {
                                    clipId: `fp-${fr.id}`,
                                    previewMode: true,
                                  }),
                                }}
                              />
                              <span className="mt-1 truncate text-[9.5px] font-semibold text-slate-500 group-hover:text-[#1d1826]">
                                {fr.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-5">
                          {FRAME_SECTIONS.map((sec) => (
                            <FrameShelfRow
                              key={sec.id}
                              title={sec.label}
                              items={STUDIO_FRAMES.filter((f) => f.category === sec.id)}
                              onSelect={addFrame}
                              onSeeAll={() => setFrameCategory(sec.id)}
                            />
                          ))}

                          {/* Trending 3-column grid matching screenshot 3 */}
                          <div className="pt-1">
                            <h3 className="mb-2.5 px-0.5 text-[12.5px] font-bold text-[#1d1826]">
                              Trending
                            </h3>
                            <div className="grid grid-cols-3 gap-2">
                              {TRENDING_FRAME_IDS.map((id) => {
                                const fr = findFrameDef(id);
                                return (
                                  <button
                                    key={`tr-${fr.id}`}
                                    type="button"
                                    onClick={() => addFrame(fr.id)}
                                    title={fr.label}
                                    aria-label={`Add ${fr.label} frame`}
                                    className="flex aspect-square items-center justify-center rounded-xl p-1 transition hover:scale-105 hover:bg-slate-50 active:scale-95"
                                  >
                                    <div
                                      className="h-full w-full"
                                      dangerouslySetInnerHTML={{
                                        __html: buildFrameSvgMarkup(fr.id, {
                                          clipId: `tr-${fr.id}`,
                                          previewMode: true,
                                        }),
                                      }}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* UPLOADS TAB — Exact Canva-style Uploads Panel */}
              {sideTab === 'uploads' && (() => {
                const q = uploadSearch.trim().toLowerCase();
                const filteredImages = uploadedImages.filter((asset) => {
                  const inFolder =
                    activeUploadFolderId === 'all' || asset.folderId === activeUploadFolderId;
                  const matchQuery = !q || asset.name.toLowerCase().includes(q);
                  return inFolder && matchQuery;
                });
                const activeFolderName =
                  activeUploadFolderId === 'all'
                    ? null
                    : uploadFolders.find((f) => f.id === activeUploadFolderId)?.name ?? null;

                return (
                  <div
                    className={`flex min-h-0 flex-1 flex-col transition ${
                      uploadsDragOver ? 'bg-[#f6f1ff] ring-2 ring-inset ring-[#7c3aed]/50' : ''
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!uploadsDragOver) setUploadsDragOver(true);
                    }}
                    onDragLeave={(e) => {
                      if (e.currentTarget === e.target) setUploadsDragOver(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setUploadsDragOver(false);
                      if (e.dataTransfer.files?.length) {
                        ingestUploadedFiles(e.dataTransfer.files);
                      }
                    }}
                  >
                    {/* Header controls matching reference screenshot */}
                    <div className="shrink-0 space-y-2.5 px-4 pt-4">
                      {/* Rounded Search Input */}
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-700" />
                        <input
                          type="text"
                          value={uploadSearch}
                          onChange={(e) => setUploadSearch(e.target.value)}
                          placeholder="Search keywords, tags, colour"
                          className="w-full rounded-full border border-[#dfd5f7] bg-white py-2.5 pl-10 pr-8 text-[12.5px] font-medium text-[#1d1826] placeholder:text-slate-400 focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/15"
                        />
                        {uploadSearch && (
                          <button
                            type="button"
                            onClick={() => setUploadSearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Clear search"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Primary purple "Upload files" + "..." button */}
                      <div className="relative flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => uploadsFileInputRef.current?.click()}
                          className="flex h-10 flex-1 items-center justify-center rounded-xl bg-[#7c3aed] text-[13px] font-bold text-white shadow-sm transition hover:bg-[#6d28d9] active:scale-[0.99]"
                        >
                          Upload files
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadsMoreOpen((v) => !v)}
                          title="Upload options"
                          aria-label="Upload options"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7c3aed] text-white shadow-sm transition hover:bg-[#6d28d9]"
                        >
                          <MoreHorizontal className="h-4.5 w-4.5" />
                        </button>
                        {uploadsMoreOpen && (
                          <div className="absolute right-0 top-11 z-40 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                            <button
                              type="button"
                              onClick={() => {
                                setUploadsMoreOpen(false);
                                uploadsFileInputRef.current?.click();
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Upload className="h-3.5 w-3.5 text-[#7c3aed]" />
                              Upload images
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUploadsMoreOpen(false);
                                setUploadsSubTab('folders');
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <FolderPlus className="h-3.5 w-3.5 text-[#7c3aed]" />
                              Manage folders
                            </button>
                            <div className="my-1 border-t border-slate-100" />
                            <button
                              type="button"
                              disabled={uploadedImages.length === 0}
                              onClick={() => {
                                setUploadsMoreOpen(false);
                                setUploadedImages([]);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Clear all uploads
                            </button>
                            <p className="px-3 pb-1.5 pt-1 text-[10px] leading-tight text-slate-400">
                              Saved locally in your browser.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Secondary outline "Record yourself" button */}
                      <button
                        type="button"
                        onClick={() => void openCameraModal()}
                        className="flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white text-[13px] font-bold text-[#1d1826] transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99]"
                      >
                        Record yourself
                      </button>

                      {/* Sub-tabs: Images | Videos | Audio | Folders */}
                      <div className="flex items-center gap-4 border-b border-slate-200 pt-1">
                        {(
                          [
                            { id: 'images', label: 'Images' },
                            { id: 'videos', label: 'Videos' },
                            { id: 'audio', label: 'Audio' },
                            { id: 'folders', label: 'Folders' },
                          ] as const
                        ).map((tab) => {
                          const active = uploadsSubTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setUploadsSubTab(tab.id)}
                              className={`relative pb-2 text-[12.5px] font-semibold transition ${
                                active ? 'text-[#1d1826]' : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {tab.label}
                              {active && (
                                <span className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] rounded-full bg-[#7c3aed]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active Folder Filter Breadcrumb */}
                    {uploadsSubTab === 'images' && activeFolderName && (
                      <div className="flex items-center justify-between border-b border-slate-100 bg-[#faf7ff] px-4 py-1.5 text-[11px] font-semibold text-[#5b21b6]">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Folder className="h-3.5 w-3.5 shrink-0" />
                          {activeFolderName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveUploadFolderId('all')}
                          className="shrink-0 text-[10.5px] font-bold hover:underline"
                        >
                          Show all
                        </button>
                      </div>
                    )}

                    {/* Tab Content Area */}
                    <div
                      className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-3 [scrollbar-width:thin]"
                      onClick={() => {
                        if (uploadsMoreOpen) setUploadsMoreOpen(false);
                      }}
                    >
                      {uploadsSubTab === 'images' && (
                        <>
                          {selectedFrameId && filteredImages.length > 0 && (
                            <div className="mb-2.5 flex items-center gap-1.5 rounded-xl border border-[#e3d9fb] bg-[#f7f3ff] px-2.5 py-2 text-[10.5px] font-medium text-[#5b21b6]">
                              <ImagePlus className="h-3.5 w-3.5 shrink-0" />
                              <span>Tip: hover any photo and click <b>Fill frame</b> to insert it inside your selected frame.</span>
                            </div>
                          )}

                          {filteredImages.length === 0 ? (
                            <button
                              type="button"
                              onClick={() => uploadsFileInputRef.current?.click()}
                              className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8cef2] bg-[#faf8ff] px-4 py-8 text-center transition hover:border-[#7c3aed] hover:bg-[#f4efff]"
                            >
                              <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7c3aed] shadow-sm">
                                <Upload className="h-5 w-5" />
                              </div>
                              <p className="text-[12.5px] font-bold text-[#1d1826]">
                                {q ? 'No matching uploads' : 'Drop images here or click to upload'}
                              </p>
                              <p className="mt-1 text-[11px] text-slate-500">
                                {q ? 'Try a different keyword.' : 'PNG, JPG, WebP or GIF'}
                              </p>
                            </button>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              {filteredImages.map((asset) => (
                                <div
                                  key={asset.id}
                                  className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 transition hover:border-[#7c3aed] hover:shadow-sm"
                                >
                                  <button
                                    type="button"
                                    onClick={() => addImageToCanvas(asset)}
                                    title={`Add "${asset.name}" to card`}
                                    className="block aspect-square w-full overflow-hidden"
                                  >
                                    <img
                                      src={asset.dataUrl}
                                      alt={asset.name}
                                      className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setUploadedImages((prev) => prev.filter((x) => x.id !== asset.id));
                                    }}
                                    title="Remove from uploads"
                                    aria-label={`Remove ${asset.name}`}
                                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#1d1826]/75 text-white opacity-0 backdrop-blur-sm transition hover:bg-red-600 group-hover:opacity-100"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                  {selectedFrameId && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        putAssetInSelectedFrame(asset);
                                      }}
                                      className="absolute bottom-1.5 left-1.5 right-1.5 rounded-lg bg-[#7c3aed]/95 py-1 text-[10px] font-bold text-white opacity-0 shadow-md transition hover:bg-[#6d28d9] group-hover:opacity-100"
                                    >
                                      Fill frame
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {uploadsSubTab === 'videos' && (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
                          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                            <Film className="h-5 w-5" />
                          </div>
                          <p className="text-[12.5px] font-bold text-[#1d1826]">No video clips yet</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                            Cards export as high-resolution PNG/JPG images, so video layers aren&apos;t included in downloads.
                          </p>
                          <button
                            type="button"
                            onClick={() => setUploadsSubTab('images')}
                            className="mt-3 rounded-lg bg-[#7c3aed] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#6d28d9]"
                          >
                            Upload images instead
                          </button>
                        </div>
                      )}

                      {uploadsSubTab === 'audio' && (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
                          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                            <Music className="h-5 w-5" />
                          </div>
                          <p className="text-[12.5px] font-bold text-[#1d1826]">No audio tracks yet</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                            Static PNG/JPG cards can&apos;t embed audio tracks. Switch to Images to add photos and logos.
                          </p>
                          <button
                            type="button"
                            onClick={() => setUploadsSubTab('images')}
                            className="mt-3 rounded-lg bg-[#7c3aed] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#6d28d9]"
                          >
                            Go to Images
                          </button>
                        </div>
                      )}

                      {uploadsSubTab === 'folders' && (
                        <div className="space-y-3">
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const name = newFolderName.trim();
                              if (!name) return;
                              const f: UploadFolder = { id: `fld-${Date.now()}`, name };
                              setUploadFolders((prev) => [...prev, f]);
                              setNewFolderName('');
                            }}
                            className="flex gap-1.5"
                          >
                            <input
                              type="text"
                              value={newFolderName}
                              onChange={(e) => setNewFolderName(e.target.value)}
                              placeholder="New folder name…"
                              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-[#1d1826] placeholder:text-slate-400 focus:border-[#7c3aed] focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#7c3aed] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#6d28d9]"
                            >
                              <FolderPlus className="h-3.5 w-3.5" />
                              Add
                            </button>
                          </form>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveUploadFolderId('all');
                              setUploadsSubTab('images');
                            }}
                            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-[#7c3aed]"
                          >
                            <span className="inline-flex items-center gap-2 text-[12px] font-bold text-[#1d1826]">
                              <Folder className="h-4 w-4 text-[#7c3aed]" />
                              All uploads
                            </span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600">
                              {uploadedImages.length}
                            </span>
                          </button>

                          {uploadFolders.length === 0 ? (
                            <p className="py-4 text-center text-[11.5px] text-slate-400">
                              Create a folder to organize your photos & logos.
                            </p>
                          ) : (
                            <div className="space-y-1.5">
                              {uploadFolders.map((fld) => {
                                const count = uploadedImages.filter((x) => x.folderId === fld.id).length;
                                return (
                                  <div
                                    key={fld.id}
                                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 transition hover:border-[#7c3aed]"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveUploadFolderId(fld.id);
                                        setUploadsSubTab('images');
                                      }}
                                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                    >
                                      <Folder className="h-4 w-4 shrink-0 text-[#7c3aed]" />
                                      <span className="truncate text-[12px] font-semibold text-[#1d1826]">
                                        {fld.name}
                                      </span>
                                      <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                        {count}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setUploadFolders((prev) => prev.filter((x) => x.id !== fld.id));
                                        setUploadedImages((prev) =>
                                          prev.map((img) =>
                                            img.folderId === fld.id ? { ...img, folderId: null } : img
                                          )
                                        );
                                        if (activeUploadFolderId === fld.id) setActiveUploadFolderId('all');
                                      }}
                                      className="ml-1.5 rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                      title="Delete folder"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </aside>

          {/* Subtle Expand/Collapse Pill Handle */}
          <button
            type="button"
            onClick={() => setLeftSidebarOpen((v) => !v)}
            title={leftSidebarOpen ? 'Hide panel' : 'Show panel'}
            aria-label={leftSidebarOpen ? 'Hide panel' : 'Show panel'}
            className="absolute -right-3.5 top-1/2 z-30 flex h-11 w-4 -translate-y-1/2 items-center justify-center rounded-full border border-[#e5dfd8] bg-white text-[#1d1826] shadow-md transition hover:border-[#f0b4c1] hover:bg-[#fff7f9]"
          >
            {leftSidebarOpen ? (
              <ChevronLeft className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
        </div>

        {/* Canvas Workspace */}
        <main className="relative flex min-w-0 flex-1 flex-col">
          {/* Floating Formatting Toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 px-4 pt-3 pb-2">
            <div className="relative flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2.5 py-1.5 shadow-sm">
              {/* Font badge */}
              <button
                type="button"
                disabled={!selectedLayer}
                onClick={() => {
                  setSideTab('font');
                  if (!leftSidebarOpen) setLeftSidebarOpen(true);
                  window.setTimeout(() => fontSearchInputRef.current?.focus(), 40);
                }}
                className="max-w-[140px] truncate rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                title="Click to browse fonts"
              >
                {selectedLayer ? selectedLayer.fontFamily : 'Select text'}
              </button>

              {/* Font size (no 280 cap!) */}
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
                  disabled={!selectedLayer}
                  value={selectedLayer?.fontSize ?? 32}
                  onChange={(e) =>
                    selectedLayer &&
                    updateLayer(selectedLayer.id, {
                      fontSize: Math.max(8, Number(e.target.value) || 24),
                    })
                  }
                  className="w-14 border-x border-slate-200 py-1 text-center text-xs font-semibold text-slate-900 focus:outline-none disabled:opacity-40"
                />
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() =>
                    selectedLayer &&
                    updateLayer(selectedLayer.id, { fontSize: selectedLayer.fontSize + 2 })
                  }
                  className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {/* Text Color Picker + Curated Swatches */}
              <div className="relative">
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowColorPop((v) => !v);
                    setShowSpacingPop(false);
                    setShowOpacityPop(false);
                  }}
                  title={
                    selectedLayer && activeRange
                      ? 'Change color of highlighted text'
                      : 'Change text color'
                  }
                  className="flex h-7 w-7 flex-col items-center justify-center rounded-md hover:bg-slate-100 disabled:opacity-40"
                >
                  <span className="text-xs font-bold leading-none text-slate-800">A</span>
                  <span
                    className="mt-0.5 h-1 w-4 rounded-full border border-slate-300"
                    style={{ backgroundColor: selectedLayer?.fill ?? '#111827' }}
                  />
                </button>
                {showColorPop && selectedLayer && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-1/2 top-full z-50 mt-2 w-48 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
                  >
                    <p className="mb-2 text-[10.5px] font-semibold text-slate-500">
                      {activeRange ? 'Highlight color' : 'Text color'}
                    </p>
                    <div className="grid grid-cols-5 gap-1.5">
                      {QUICK_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => applyStyleToTarget(selectedLayer, { fill: hex })}
                          className={`h-6 w-6 rounded-full border transition hover:scale-110 ${
                            selectedLayer.fill.toLowerCase() === hex.toLowerCase()
                              ? 'border-[#0e1726] ring-2 ring-[#b98e3b]/50'
                              : 'border-slate-300'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Color ${hex}`}
                        />
                      ))}
                      <label
                        title="Custom color"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-dashed border-slate-400 text-[11px] font-bold text-slate-600 hover:border-[#b98e3b]"
                      >
                        +
                        <input
                          type="color"
                          className="sr-only"
                          value={selectedLayer.fill}
                          onChange={(e) =>
                            applyStyleToTarget(selectedLayer, { fill: e.target.value })
                          }
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="mx-0.5 h-5 w-px bg-slate-200" />

              {/* Bold / Italic / Underline / Uppercase / 1st */}
              <button
                type="button"
                disabled={!selectedLayer}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  selectedLayer &&
                  applyStyleToTarget(selectedLayer, {
                    fontWeight: Number(selectedLayer.fontWeight) >= 700 ? '400' : '700',
                  })
                }
                className={`rounded-md p-1.5 disabled:opacity-40 ${
                  selectedLayer && Number(selectedLayer.fontWeight) >= 700
                    ? 'bg-amber-100 text-amber-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Bold"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!selectedLayer}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  selectedLayer &&
                  applyStyleToTarget(selectedLayer, {
                    fontStyle: selectedLayer.fontStyle === 'italic' ? 'normal' : 'italic',
                  })
                }
                className={`rounded-md p-1.5 disabled:opacity-40 ${
                  selectedLayer?.fontStyle === 'italic'
                    ? 'bg-amber-100 text-amber-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Italic"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!selectedLayer}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  selectedLayer &&
                  applyStyleToTarget(selectedLayer, { underline: !selectedLayer.underline })
                }
                className={`rounded-md p-1.5 disabled:opacity-40 ${
                  selectedLayer?.underline
                    ? 'bg-amber-100 text-amber-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Underline"
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!selectedLayer}
                onClick={() =>
                  selectedLayer &&
                  updateLayer(selectedLayer.id, { uppercase: !selectedLayer.uppercase })
                }
                className={`rounded-md px-1.5 py-1 text-[11px] font-bold disabled:opacity-40 ${
                  selectedLayer?.uppercase
                    ? 'bg-amber-100 text-amber-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Uppercase"
              >
                aA
              </button>
              <button
                type="button"
                disabled={!selectedLayer}
                onClick={() =>
                  selectedLayer &&
                  updateLayer(selectedLayer.id, {
                    superscriptOrdinals: selectedLayer.superscriptOrdinals === false,
                  })
                }
                className={`rounded-md px-1.5 py-1 text-[11px] font-bold leading-none disabled:opacity-40 ${
                  selectedLayer && selectedLayer.superscriptOrdinals !== false
                    ? 'bg-amber-100 text-amber-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Superscript ordinals (1st, 2nd, 3rd, 4th)"
              >
                1<sup className="ml-[1px] text-[7.5px]">st</sup>
              </button>

              <div className="mx-0.5 h-5 w-px bg-slate-200" />

              {/* Alignment */}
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
                      ? 'bg-amber-100 text-amber-900'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title={`Align ${val}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}

              {/* Letter Spacing */}
              <div className="relative">
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() => {
                    setShowSpacingPop((v) => !v);
                    setShowOpacityPop(false);
                    setShowColorPop(false);
                  }}
                  className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  title="Letter spacing"
                >
                  <MoveHorizontal className="h-3.5 w-3.5" />
                </button>
                {showSpacingPop && selectedLayer && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-1/2 top-full z-50 mt-2 w-48 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
                  >
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700">
                      <span>Letter spacing</span>
                      <span>{selectedLayer.letterSpacing ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min={-4}
                      max={20}
                      step={0.5}
                      value={selectedLayer.letterSpacing ?? 0}
                      onChange={(e) =>
                        updateLayer(
                          selectedLayer.id,
                          { letterSpacing: Number(e.target.value) },
                          false
                        )
                      }
                      className="w-full accent-[#b98e3b]"
                    />
                  </div>
                )}
              </div>

              {/* Opacity */}
              <div className="relative">
                <button
                  type="button"
                  disabled={!selectedLayer}
                  onClick={() => {
                    setShowOpacityPop((v) => !v);
                    setShowSpacingPop(false);
                    setShowColorPop(false);
                  }}
                  className="rounded-md px-1.5 py-1 text-[10.5px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  title="Opacity"
                >
                  {Math.round((selectedLayer?.opacity ?? 1) * 100)}%
                </button>
                {showOpacityPop && selectedLayer && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-1/2 top-full z-50 mt-2 w-44 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
                  >
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-700">
                      <span>Opacity</span>
                      <span>{Math.round((selectedLayer.opacity ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={Math.round((selectedLayer.opacity ?? 1) * 100)}
                      onChange={(e) =>
                        updateLayer(
                          selectedLayer.id,
                          { opacity: Number(e.target.value) / 100 },
                          false
                        )
                      }
                      className="w-full accent-[#b98e3b]"
                    />
                  </div>
                )}
              </div>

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
                disabled={!selectedLayer && selectedLayerIds.length === 0}
                onClick={deleteSelectedLayers}
                className="inline-flex items-center gap-1 rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                title="Delete text box (Delete)"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {selectedLayerIds.length > 1 && (
                  <span className="rounded bg-red-100 px-1 text-[9.5px] font-bold text-red-700">
                    {selectedLayerIds.length}
                  </span>
                )}
              </button>

              <div className="mx-0.5 h-5 w-px bg-slate-200" />

              {/* Zoom & Ruler */}
              <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 text-[10.5px] font-semibold text-slate-700">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="rounded-l-md px-2 py-1 hover:bg-slate-200/70"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="min-w-[40px] border-x border-slate-200 px-1 py-1 text-center hover:bg-slate-200/70"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  className="rounded-r-md px-2 py-1 hover:bg-slate-200/70"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowRuler((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-semibold transition ${
                  showRuler
                    ? 'border-cyan-300 bg-cyan-50 text-cyan-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
                title="Toggle rulers & guide lines"
              >
                <Ruler className="h-3 w-3" />
                Ruler
              </button>
            </div>
          </div>

          {/* Interactive Card Canvas */}
          <div
            ref={viewportRef}
            className="min-h-0 flex-1 overflow-auto p-4"
            onClick={() => {
              setSelectedLayerId(null);
              setSelectedLayerIds([]);
              setSelectedImageId(null);
              setTextSelectionRange(null);
              setEditingLayerId(null);
              setShowSpacingPop(false);
              setShowOpacityPop(false);
              setShowColorPop(false);
              setShowDownloadMenu(false);
            }}
          >
            <div className="flex min-h-full min-w-full items-center justify-center">
              <div className="relative shrink-0">
                {/* Rulers */}
                {showRuler && (
                  <>
                    <div className="pointer-events-none absolute -left-[22px] -top-[22px] flex h-[22px] w-[22px] items-center justify-center border border-slate-200 bg-slate-50 text-[8px] font-semibold text-slate-400">
                      px
                    </div>
                    <div
                      onPointerDown={(e) => startNewGuideFromRuler(e, 'h')}
                      className="absolute -top-[22px] left-0 h-[22px] cursor-row-resize overflow-hidden border border-b-0 border-slate-200 bg-white select-none hover:bg-cyan-50/70"
                      style={{ width: `${dispW}px` }}
                      title="Drag down to add a horizontal guide line"
                    >
                      {hTicks.map((val) => {
                        const isMajor = val % majorStep === 0;
                        return (
                          <div
                            key={`hr-${val}`}
                            className="pointer-events-none absolute bottom-0 border-l border-slate-300"
                            style={{ left: `${(val / natW) * 100}%`, height: isMajor ? '100%' : '38%' }}
                          >
                            {isMajor && val < natW && (
                              <span className="block pl-0.5 pt-0.5 text-[8px] font-medium leading-none text-slate-500">
                                {val}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div
                      onPointerDown={(e) => startNewGuideFromRuler(e, 'v')}
                      className="absolute -left-[22px] top-0 w-[22px] cursor-col-resize overflow-hidden border border-r-0 border-slate-200 bg-white select-none hover:bg-cyan-50/70"
                      style={{ height: `${dispH}px` }}
                      title="Drag right to add a vertical guide line"
                    >
                      {vTicks.map((val) => {
                        const isMajor = val % majorStep === 0;
                        return (
                          <div
                            key={`vr-${val}`}
                            className="pointer-events-none absolute right-0 border-t border-slate-300"
                            style={{ top: `${(val / natH) * 100}%`, width: isMajor ? '100%' : '38%' }}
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
                  ref={canvasBoxRef}
                  className="relative shrink-0 bg-white shadow-xl"
                  style={{ width: `${dispW}px`, height: `${dispH}px` }}
                >
                  {/* Background Image */}
                  <div className="h-full w-full overflow-hidden">
                    {bgUrl && (
                      <img
                        src={bgUrl}
                        alt={templateTitle}
                        className="block h-full w-full object-contain select-none"
                        draggable={false}
                      />
                    )}
                  </div>

                  {/* Interactive Vector Shape Layers (Back & Front) */}
                  {shapes.map((shape) => {
                    const isSel = shape.id === selectedShapeId;
                    return (
                      <div
                        key={shape.id}
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          if (copiedShapeStyle && shape.id !== selectedShapeId) {
                            updateShape(shape.id, { ...copiedShapeStyle });
                            setCopiedShapeStyle(null);
                          }
                          setSelectedShapeId(shape.id);
                          setSelectedFrameId(null);
                          setSelectedImageId(null);
                          setSelectedLayerId(null);
                          setSelectedLayerIds([]);
                          setEditingLayerId(null);
                          setSideTab('shapes');
                          shapeDragRef.current = {
                            id: shape.id,
                            mode: 'move',
                            startX: e.clientX,
                            startY: e.clientY,
                            origLeft: shape.left,
                            origTop: shape.top,
                            origW: shape.width,
                            origH: shape.height,
                          };
                        }}
                        className={`absolute leading-none cursor-move select-none ${
                          shape.zFront ? 'z-[35]' : 'z-[5]'
                        } ${
                          isSel
                            ? 'outline outline-2 outline-[#8b3dff]'
                            : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#8b3dff]/70'
                        }`}
                        style={{
                          left: `${(shape.left / natW) * 100}%`,
                          top: `${(shape.top / natH) * 100}%`,
                          width: `${(shape.width / natW) * 100}%`,
                          height: `${(shape.height / natH) * 100}%`,
                          opacity: shape.opacity,
                          transform: shape.rotation ? `rotate(${shape.rotation}deg)` : undefined,
                        }}
                      >
                        <div
                          key={`${shape.id}-anim-${shape.animation ? (isSel ? shapeAnimTick : 's') : 'none'}`}
                          className="pointer-events-none block h-full w-full overflow-hidden [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
                          style={
                            ({
                              borderRadius: shape.cornerRadius ? `${shape.cornerRadius}px` : undefined,
                              filter: getShapeEffectCss(shape.effect, shape.fill),
                              ...(shape.animation
                                ? {
                                    '--amp': shape.animation.intensity,
                                    animation:
                                      shape.animation.preset === 'pulse' || shape.animation.preset === 'float'
                                        ? `${getShapeAnimName(shape.animation)} ${1.8 - shape.animation.intensity * 0.6}s ease-in-out infinite`
                                        : shape.animation.mode === 'both'
                                          ? `${getShapeAnimName(shape.animation)} 2.1s cubic-bezier(0.22, 1, 0.36, 1)`
                                          : `${getShapeAnimName(shape.animation)} 0.95s cubic-bezier(0.22, 1, 0.36, 1)`,
                                  }
                                : {}),
                            }) as CSSProperties
                          }
                          dangerouslySetInnerHTML={{
                            __html: buildShapeSvgMarkup(
                              shape.shapeId,
                              shape.fill,
                              shape.stroke,
                              shape.strokeWidth,
                              'none',
                              shape.strokeStyle ?? 'solid'
                            ),
                          }}
                        />
                        {isSel && (
                          <>
                            {(
                              [
                                { h: 'nw', cls: '-left-[7px] -top-[7px] h-3.5 w-3.5 cursor-nwse-resize rounded-full' },
                                { h: 'ne', cls: '-right-[7px] -top-[7px] h-3.5 w-3.5 cursor-nesw-resize rounded-full' },
                                { h: 'sw', cls: '-bottom-[7px] -left-[7px] h-3.5 w-3.5 cursor-nesw-resize rounded-full' },
                                { h: 'se', cls: '-bottom-[7px] -right-[7px] h-3.5 w-3.5 cursor-nwse-resize rounded-full' },
                                { h: 'n', cls: '-top-[4px] left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize rounded-full' },
                                { h: 's', cls: '-bottom-[4px] left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize rounded-full' },
                                { h: 'w', cls: '-left-[4px] top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full' },
                                { h: 'e', cls: '-right-[4px] top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full' },
                              ] as const
                            ).map(({ h, cls }) => (
                              <div
                                key={h}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  shapeDragRef.current = {
                                    id: shape.id,
                                    mode: h,
                                    startX: e.clientX,
                                    startY: e.clientY,
                                    origLeft: shape.left,
                                    origTop: shape.top,
                                    origW: shape.width,
                                    origH: shape.height,
                                  };
                                }}
                                title="Drag to resize (hold Shift on corners to lock ratio)"
                                className={`absolute z-10 border border-slate-300 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-colors hover:border-[#8b3dff] ${cls}`}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}

                  {/* Interactive Photo Frame Layers (drop or double-click to insert photo) */}
                  {frames.map((frame) => {
                    const isSel = frame.id === selectedFrameId;
                    return (
                      <div
                        key={frame.id}
                        onClick={(e) => e.stopPropagation()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const file = e.dataTransfer.files?.[0];
                          if (!file || !file.type.startsWith('image/')) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setFrames((prev) =>
                                prev.map((f) =>
                                  f.id === frame.id
                                    ? { ...f, imageUrl: reader.result as string, imgZoom: 1, imgPanX: 0, imgPanY: 0 }
                                    : f
                                )
                              );
                            }
                          };
                          reader.readAsDataURL(file);
                          setSelectedFrameId(frame.id);
                          setSelectedShapeId(null);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          frameUploadTargetRef.current = frame.id;
                          frameFileInputRef.current?.click();
                        }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelectedFrameId(frame.id);
                          setSelectedShapeId(null);
                          setSelectedImageId(null);
                          setSelectedLayerId(null);
                          setSelectedLayerIds([]);
                          setEditingLayerId(null);
                          frameDragRef.current = {
                            id: frame.id,
                            mode: 'move',
                            startX: e.clientX,
                            startY: e.clientY,
                            origLeft: frame.left,
                            origTop: frame.top,
                            origW: frame.width,
                            origH: frame.height,
                          };
                        }}
                        className={`absolute leading-none cursor-move select-none ${
                          frame.zFront ? 'z-[34]' : 'z-[6]'
                        } ${
                          isSel
                            ? 'outline outline-2 outline-[#8b3dff]'
                            : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#8b3dff]/70'
                        }`}
                        style={{
                          left: `${(frame.left / natW) * 100}%`,
                          top: `${(frame.top / natH) * 100}%`,
                          width: `${(frame.width / natW) * 100}%`,
                          height: `${(frame.height / natH) * 100}%`,
                          opacity: frame.opacity,
                          transform: frame.rotation ? `rotate(${frame.rotation}deg)` : undefined,
                        }}
                      >
                        <div
                          className="pointer-events-none block h-full w-full overflow-hidden [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{
                            __html: buildFrameSvgMarkup(frame.frameId, {
                              clipId: `cv-${frame.id}`,
                              imageUrl: frame.imageUrl,
                              imgZoom: frame.imgZoom,
                              imgPanX: frame.imgPanX,
                              imgPanY: frame.imgPanY,
                              borderColor: frame.borderColor,
                              borderWidth: frame.borderWidth,
                            }),
                          }}
                        />
                        {isSel && !frame.imageUrl && (
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              frameUploadTargetRef.current = frame.id;
                              frameFileInputRef.current?.click();
                            }}
                            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1d1826]/90 px-3 py-1.5 text-[10.5px] font-bold text-white shadow-lg backdrop-blur-sm transition hover:bg-[#7c3aed]"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                            Add photo
                          </button>
                        )}
                        {isSel && (
                          <>
                            {(
                              [
                                { h: 'nw', cls: '-left-[7px] -top-[7px] h-3.5 w-3.5 cursor-nwse-resize rounded-full' },
                                { h: 'ne', cls: '-right-[7px] -top-[7px] h-3.5 w-3.5 cursor-nesw-resize rounded-full' },
                                { h: 'sw', cls: '-bottom-[7px] -left-[7px] h-3.5 w-3.5 cursor-nesw-resize rounded-full' },
                                { h: 'se', cls: '-bottom-[7px] -right-[7px] h-3.5 w-3.5 cursor-nwse-resize rounded-full' },
                                { h: 'n', cls: '-top-[4px] left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize rounded-full' },
                                { h: 's', cls: '-bottom-[4px] left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize rounded-full' },
                                { h: 'w', cls: '-left-[4px] top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full' },
                                { h: 'e', cls: '-right-[4px] top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full' },
                              ] as const
                            ).map(({ h, cls }) => (
                              <div
                                key={`fh-${h}`}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  frameDragRef.current = {
                                    id: frame.id,
                                    mode: h,
                                    startX: e.clientX,
                                    startY: e.clientY,
                                    origLeft: frame.left,
                                    origTop: frame.top,
                                    origW: frame.width,
                                    origH: frame.height,
                                  };
                                }}
                                title="Drag to resize frame"
                                className={`absolute z-10 border border-slate-300 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-colors hover:border-[#8b3dff] ${cls}`}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}

                  {/* Interactive Uploaded Image Layers */}
                  {canvasImages.map((imgLayer) => {
                    const isSel = imgLayer.id === selectedImageId;
                    return (
                      <div
                        key={imgLayer.id}
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelectedImageId(imgLayer.id);
                          setSelectedFrameId(null);
                          setSelectedShapeId(null);
                          setSelectedLayerId(null);
                          setSelectedLayerIds([]);
                          setEditingLayerId(null);
                          imageDragRef.current = {
                            id: imgLayer.id,
                            mode: 'move',
                            startX: e.clientX,
                            startY: e.clientY,
                            origLeft: imgLayer.left,
                            origTop: imgLayer.top,
                            origW: imgLayer.width,
                            origH: imgLayer.height,
                          };
                        }}
                        className={`absolute leading-none cursor-move select-none ${
                          imgLayer.zFront ? 'z-[33]' : 'z-[7]'
                        } ${
                          isSel
                            ? 'outline outline-2 outline-[#8b3dff]'
                            : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#8b3dff]/70'
                        }`}
                        style={{
                          left: `${(imgLayer.left / natW) * 100}%`,
                          top: `${(imgLayer.top / natH) * 100}%`,
                          width: `${(imgLayer.width / natW) * 100}%`,
                          height: `${(imgLayer.height / natH) * 100}%`,
                          opacity: imgLayer.opacity,
                          transform: imgLayer.rotation ? `rotate(${imgLayer.rotation}deg)` : undefined,
                        }}
                      >
                        <div
                          className="pointer-events-none h-full w-full overflow-hidden"
                          style={{
                            borderRadius: imgLayer.cornerRadius
                              ? `${imgLayer.cornerRadius * scaleFactor}px`
                              : undefined,
                            border:
                              imgLayer.borderWidth > 0
                                ? `${imgLayer.borderWidth * scaleFactor}px solid ${imgLayer.borderColor}`
                                : undefined,
                          }}
                        >
                          <img
                            src={imgLayer.dataUrl}
                            alt={imgLayer.name}
                            draggable={false}
                            className="block h-full w-full object-fill select-none"
                            style={{
                              transform:
                                imgLayer.flipX || imgLayer.flipY
                                  ? `scale(${imgLayer.flipX ? -1 : 1}, ${imgLayer.flipY ? -1 : 1})`
                                  : undefined,
                            }}
                          />
                        </div>
                        {isSel && (
                          <>
                            {(
                              [
                                { h: 'nw', cls: '-left-[7px] -top-[7px] h-3.5 w-3.5 cursor-nwse-resize rounded-full' },
                                { h: 'ne', cls: '-right-[7px] -top-[7px] h-3.5 w-3.5 cursor-nesw-resize rounded-full' },
                                { h: 'sw', cls: '-bottom-[7px] -left-[7px] h-3.5 w-3.5 cursor-nesw-resize rounded-full' },
                                { h: 'se', cls: '-bottom-[7px] -right-[7px] h-3.5 w-3.5 cursor-nwse-resize rounded-full' },
                                { h: 'n', cls: '-top-[4px] left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize rounded-full' },
                                { h: 's', cls: '-bottom-[4px] left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize rounded-full' },
                                { h: 'w', cls: '-left-[4px] top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full' },
                                { h: 'e', cls: '-right-[4px] top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded-full' },
                              ] as const
                            ).map(({ h, cls }) => (
                              <div
                                key={`ih-${h}`}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  imageDragRef.current = {
                                    id: imgLayer.id,
                                    mode: h,
                                    startX: e.clientX,
                                    startY: e.clientY,
                                    origLeft: imgLayer.left,
                                    origTop: imgLayer.top,
                                    origW: imgLayer.width,
                                    origH: imgLayer.height,
                                  };
                                }}
                                title="Drag to resize (hold Shift on corners to lock ratio)"
                                className={`absolute z-10 border border-slate-300 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-colors hover:border-[#8b3dff] ${cls}`}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}

                  {/* Guide Lines */}
                  {showRuler &&
                    guides.map((g) =>
                      g.axis === 'h' ? (
                        <div
                          key={g.id}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setActiveGuideId(g.id);
                            guideDragRef.current = { id: g.id, axis: 'h' };
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setGuides((prev) => prev.filter((x) => x.id !== g.id));
                          }}
                          className="absolute left-0 right-0 z-50 h-3 -translate-y-1/2 cursor-row-resize"
                          style={{ top: `${(g.pos / natH) * 100}%` }}
                        >
                          <div className="absolute left-0 right-0 top-1/2 h-[1px] -translate-y-1/2 bg-cyan-500" />
                        </div>
                      ) : (
                        <div
                          key={g.id}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setActiveGuideId(g.id);
                            guideDragRef.current = { id: g.id, axis: 'v' };
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setGuides((prev) => prev.filter((x) => x.id !== g.id));
                          }}
                          className="absolute bottom-0 top-0 z-50 w-3 -translate-x-1/2 cursor-col-resize"
                          style={{ left: `${(g.pos / natW) * 100}%` }}
                        >
                          <div className="absolute bottom-0 top-0 left-1/2 w-[1px] -translate-x-1/2 bg-cyan-500" />
                        </div>
                      )
                    )}

                  {/* Figma-style smart alignment snap hairlines */}
                  {snapGuides.v.map((g, i) => (
                    <div
                      key={`sv-${i}`}
                      style={{
                        left: `${(g.pos / natW) * 100}%`,
                        top: `${(g.from / natH) * 100}%`,
                        height: `${Math.max(1, ((g.to - g.from) / natH) * 100)}%`,
                      }}
                      className={`pointer-events-none absolute z-40 w-px -translate-x-1/2 ${
                        g.kind === 'center' || g.kind === 'page'
                          ? 'bg-rose-500'
                          : 'border-l border-dashed border-rose-400'
                      }`}
                    >
                      <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-rose-500" />
                      <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-rose-500" />
                    </div>
                  ))}
                  {snapGuides.h.map((g, i) => (
                    <div
                      key={`sh-${i}`}
                      style={{
                        top: `${(g.pos / natH) * 100}%`,
                        left: `${(g.from / natW) * 100}%`,
                        width: `${Math.max(1, ((g.to - g.from) / natW) * 100)}%`,
                      }}
                      className={`pointer-events-none absolute z-40 h-px -translate-y-1/2 ${
                        g.kind === 'center' || g.kind === 'page'
                          ? 'bg-rose-500'
                          : 'border-t border-dashed border-rose-400'
                      }`}
                    >
                      <span className="absolute -left-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-rose-500" />
                      <span className="absolute -right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-rose-500" />
                    </div>
                  ))}

                  {/* Clipped rendered text layer */}
                  <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                    {layers.map((layer) => {
                      if (layer.id === editingLayerId) return null;
                      const layerRange = getActiveTextRangeForLayer(layer);
                      const hoverSpec =
                        hoveredFont && hoveredFont.layerId === layer.id ? hoveredFont : null;
                      const scaledFontPx = Math.max(6, layer.fontSize * scaleFactor);
                      const scaledSpacing = (layer.letterSpacing ?? 0) * scaleFactor;
                      return (
                        <div
                          key={`txt-${layer.id}`}
                          className={`absolute leading-[1.15] ${
                            layer.manualWidth ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                          }`}
                          style={{
                            left: `${(layer.left / natW) * 100}%`,
                            top: `${(layer.top / natH) * 100}%`,
                            width: `${(layer.width / natW) * 100}%`,
                            color: layer.fill,
                            opacity: layer.opacity ?? 1,
                            fontFamily: `"${hoverSpec?.family ?? layer.fontFamily}", sans-serif`,
                            fontWeight: Number(hoverSpec?.weight ?? layer.fontWeight) || 400,
                            fontStyle: hoverSpec?.style ?? layer.fontStyle,
                            textAlign: layer.textAlign,
                            textDecoration: layer.underline ? 'underline' : 'none',
                            letterSpacing: `${scaledSpacing}px`,
                            fontSize: `${scaledFontPx}px`,
                          }}
                        >
                          <span data-layer-text-id={layer.id}>
                            {renderStyledLayerContent(layer, {
                              overrideFont: hoverSpec
                                ? {
                                    family: hoverSpec.family,
                                    weight: hoverSpec.weight,
                                    style: hoverSpec.style,
                                    ...(layerRange ?? {}),
                                  }
                                : null,
                            })}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Interactive hit boxes, borders, handles & inline editor */}
                  {layers.map((layer) => {
                    const isPrimarySelected = layer.id === selectedLayerId;
                    const isSelected = isPrimarySelected || selectedLayerIds.includes(layer.id);
                    const isMultiSelected = selectedLayerIds.length > 1;
                    const isEditing = layer.id === editingLayerId;
                    const layerRange = getActiveTextRangeForLayer(layer);
                    const hoverSpec =
                      hoveredFont &&
                      hoveredFont.layerId === layer.id &&
                      (!isEditing || Boolean(layerRange))
                        ? hoveredFont
                        : null;
                    const scaledFontPx = Math.max(6, layer.fontSize * scaleFactor);
                    const scaledSpacing = (layer.letterSpacing ?? 0) * scaleFactor;

                    return (
                      <div
                        key={layer.id}
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => handleBoxPointerDown(e, layer)}
                        onPointerMove={handleBoxPointerMove}
                        onPointerUp={(e) => handleBoxPointerUp(e, layer)}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setSelectedLayerId(layer.id);
                          setSelectedLayerIds([layer.id]);
                          setEditingLayerId(layer.id);
                        }}
                        className={`absolute leading-[1.15] ${
                          isEditing ? 'cursor-text' : 'cursor-move select-none'
                        } ${
                          layer.manualWidth ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                        } ${
                          isSelected
                            ? isPrimarySelected
                              ? 'z-30 rounded-sm border border-[#b98e3b] ring-1 ring-[#b98e3b]/40'
                              : 'z-20 rounded-sm border border-[#b98e3b] bg-amber-500/5 ring-1 ring-amber-300/60'
                            : snapGuides.targetIds.includes(layer.id)
                              ? 'z-20 rounded-sm border border-rose-500/75 ring-1 ring-rose-400/25'
                              : 'z-10 border border-transparent hover:border-dashed hover:border-[#b98e3b]/70'
                        }`}
                        style={{
                          left: `${(layer.left / natW) * 100}%`,
                          top: `${(layer.top / natH) * 100}%`,
                          width: `${(layer.width / natW) * 100}%`,
                          height: `${(Math.max(16, layer.height) / natH) * 100}%`,
                          textAlign: layer.textAlign,
                          letterSpacing: `${scaledSpacing}px`,
                          fontSize: `${scaledFontPx}px`,
                        }}
                        title="Double-click to edit text · Drag to move · Shift+Click to multi-select"
                      >
                        {isSelected && isPrimarySelected && !isMultiSelected && !isEditing && (
                          <>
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
                                title="Drag corner to resize text"
                                className={`absolute z-40 h-3 w-3 rounded-full border-2 border-[#b98e3b] bg-white shadow-sm transition-transform hover:scale-125 ${cls}`}
                              />
                            ))}
                            <div
                              onPointerDown={(e) => handleResizePointerDown(e, layer, 'w')}
                              onPointerMove={handleResizePointerMove}
                              onPointerUp={handleResizePointerUp}
                              onClick={(e) => e.stopPropagation()}
                              title="Click to fit box tightly · Drag to resize width"
                              className="group/edgew absolute -left-1.5 inset-y-0 z-35 flex w-3 cursor-ew-resize items-center justify-center"
                            >
                              <span className="h-4 w-1.5 rounded-full border border-[#b98e3b] bg-white shadow-xs transition-transform group-hover/edgew:scale-110" />
                            </div>
                            <div
                              onPointerDown={(e) => handleResizePointerDown(e, layer, 'e')}
                              onPointerMove={handleResizePointerMove}
                              onPointerUp={handleResizePointerUp}
                              onClick={(e) => e.stopPropagation()}
                              title="Click to fit box tightly · Drag to resize width"
                              className="group/edgee absolute -right-1.5 inset-y-0 z-35 flex w-3 cursor-ew-resize items-center justify-center"
                            >
                              <span className="h-4 w-1.5 rounded-full border border-[#b98e3b] bg-white shadow-xs transition-transform group-hover/edgee:scale-110" />
                            </div>
                          </>
                        )}

                        {isEditing ? (
                          <div className="relative">
                            <textarea
                              ref={inlineInputRef}
                              value={layer.text}
                              rows={Math.max(1, layer.text.split('\n').length)}
                              onChange={(e) => {
                                const nextText = e.target.value;
                                const shiftedRuns = shiftStyleRunsOnEdit(
                                  layer.styleRuns,
                                  layer.text,
                                  nextText
                                );
                                updateLayer(layer.id, {
                                  text: nextText,
                                  styleRuns: shiftedRuns.length > 0 ? shiftedRuns : undefined,
                                });
                              }}
                              onSelect={(e) => {
                                const el = e.currentTarget;
                                const s = el.selectionStart ?? 0;
                                const en = el.selectionEnd ?? 0;
                                if (en > s) {
                                  setTextSelectionRange({ layerId: layer.id, start: s, end: en });
                                }
                              }}
                              onMouseUp={(e) => {
                                const el = e.currentTarget;
                                const s = el.selectionStart ?? 0;
                                const en = el.selectionEnd ?? 0;
                                if (en > s) {
                                  setTextSelectionRange({ layerId: layer.id, start: s, end: en });
                                } else if (textSelectionRange?.layerId === layer.id) {
                                  setTextSelectionRange(null);
                                }
                              }}
                              onKeyUp={(e) => {
                                const el = e.currentTarget;
                                const s = el.selectionStart ?? 0;
                                const en = el.selectionEnd ?? 0;
                                if (en > s) {
                                  setTextSelectionRange({ layerId: layer.id, start: s, end: en });
                                }
                              }}
                              onBlur={() => setEditingLayerId(null)}
                              onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === 'Escape') {
                                  e.preventDefault();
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
                                lineHeight: 1.15,
                                width: '100%',
                                height: `${Math.max(scaledFontPx * 1.2, layer.height * scaleFactor)}px`,
                                minWidth: '80px',
                              }}
                              className="block resize-none overflow-hidden bg-white/85 p-0 outline-none"
                            />
                            {hoverSpec && layerRange && (
                              <div
                                className="pointer-events-none absolute inset-0 bg-white/95"
                                style={{
                                  textAlign: layer.textAlign,
                                  letterSpacing: `${scaledSpacing}px`,
                                  fontSize: `${scaledFontPx}px`,
                                  lineHeight: 1.15,
                                }}
                              >
                                {renderStyledLayerContent(layer, {
                                  overrideFont: {
                                    family: hoverSpec.family,
                                    weight: hoverSpec.weight,
                                    style: hoverSpec.style,
                                    start: layerRange.start,
                                    end: layerRange.end,
                                  },
                                })}
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sleek frosted dark alignment HUD pill */}
          {(snapGuides.v.length > 0 || snapGuides.h.length > 0) && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1.5 text-[10.5px] font-medium text-white shadow-xl backdrop-blur-md">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
              {[...snapGuides.v, ...snapGuides.h].map((g, idx) => (
                <span key={idx} className="flex items-center gap-2 whitespace-nowrap">
                  {idx > 0 && <span className="h-3 w-px bg-white/20" />}
                  <span className="tracking-[0.01em]">{g.label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Subtle bottom helper hint */}
          <div className="flex shrink-0 items-center justify-center border-t border-slate-200/70 bg-white/80 px-4 py-1.5 text-[11px] text-slate-500">
            Double-click any text to edit · Highlight words to style only them · Click{' '}
            <strong className="mx-1 text-slate-700">Download</strong> to save PNG or JPG
          </div>
        </main>

        {/* Right Floating Image Inspector (when an uploaded image layer is selected) */}
        {(() => {
          const im = canvasImages.find((x) => x.id === selectedImageId) ?? null;
          if (!im || selectedShapeId || selectedFrameId) return null;
          const upImg = (patch: Partial<StudioImageLayer>) =>
            setCanvasImages((prev) => prev.map((x) => (x.id === im.id ? { ...x, ...patch } : x)));
          return (
            <aside
              aria-label="Image toolbar"
              className="z-20 m-3 ml-0 flex w-[236px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#ebe7e2] bg-white shadow-[0_18px_46px_-28px_rgba(29,24,38,0.3)]"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#f2eef6] px-4 py-3">
                <span className="truncate pr-2 text-[13px] font-bold text-[#1d1826]">
                  {im.name || 'Image'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedImageId(null)}
                  className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3.5 py-3.5 [scrollbar-width:thin]">
                {/* Flip buttons */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => upImg({ flipX: !im.flipX })}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold transition ${
                      im.flipX
                        ? 'border-[#7c3aed] bg-[#f4f1fb] text-[#5b21b6]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    Flip H
                  </button>
                  <button
                    type="button"
                    onClick={() => upImg({ flipY: !im.flipY })}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold transition ${
                      im.flipY
                        ? 'border-[#7c3aed] bg-[#f4f1fb] text-[#5b21b6]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <FlipVertical2 className="h-3.5 w-3.5" />
                    Flip V
                  </button>
                </div>

                {/* Border */}
                <div className="space-y-2 border-t border-[#f3f0ec] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Border</span>
                    <label
                      className="h-5 w-5 cursor-pointer rounded-full border border-slate-300"
                      style={{ backgroundColor: im.borderColor }}
                    >
                      <input
                        type="color"
                        value={im.borderColor}
                        onChange={(e) =>
                          upImg({ borderColor: e.target.value, borderWidth: Math.max(3, im.borderWidth) })
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {['#ffffff', '#d4af37', '#1d1826', '#7c3aed', '#e11d48', '#059669'].map((hex) => (
                      <button
                        key={`ib-${hex}`}
                        type="button"
                        onClick={() => upImg({ borderColor: hex, borderWidth: Math.max(3, im.borderWidth) })}
                        className={`h-6 w-6 rounded-full border ${
                          im.borderColor.toLowerCase() === hex.toLowerCase() && im.borderWidth > 0
                            ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/25'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10px] font-semibold text-slate-500">
                      <span>Thickness</span>
                      <span className="font-mono">{im.borderWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={18}
                      step={1}
                      value={im.borderWidth}
                      onChange={(e) => upImg({ borderWidth: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                </div>

                {/* Corner rounding, Transparency, Rotate */}
                <div className="space-y-2.5 border-t border-[#f3f0ec] pt-3">
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold text-slate-600">
                      <span>Corner rounding</span>
                      <span className="font-mono">{im.cornerRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={120}
                      step={2}
                      value={im.cornerRadius}
                      onChange={(e) => upImg({ cornerRadius: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold text-slate-600">
                      <span>Transparency</span>
                      <span className="font-mono">{Math.round(im.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={im.opacity}
                      onChange={(e) => upImg({ opacity: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold text-slate-600">
                      <span>Rotate</span>
                      <span className="font-mono">{im.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={im.rotation}
                      onChange={(e) => upImg({ rotation: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                </div>

                {/* Position */}
                <div className="border-t border-[#f3f0ec] pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Position</span>
                    <button
                      type="button"
                      onClick={() => upImg({ zFront: !im.zFront })}
                      className="rounded-md bg-[#f4f1fb] px-2 py-0.5 text-[10px] font-bold text-[#5b21b6] hover:bg-[#e7defa]"
                    >
                      {im.zFront ? 'In Front' : 'Behind Text'}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { label: 'Left', patch: { left: 24 } },
                        { label: 'Center', patch: { left: Math.round((natW - im.width) / 2) } },
                        { label: 'Right', patch: { left: Math.round(natW - im.width - 24) } },
                        { label: 'Top', patch: { top: 24 } },
                        { label: 'Middle', patch: { top: Math.round((natH - im.height) / 2) } },
                        { label: 'Bottom', patch: { top: Math.round(natH - im.height - 24) } },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={`impos-${btn.label}`}
                        type="button"
                        onClick={() => upImg(btn.patch)}
                        className="rounded-lg border border-[#ece8f2] bg-[#faf9fc] py-1.5 text-[10px] font-semibold text-slate-600 hover:border-[#7c3aed]/50 hover:bg-white"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#f2eef6] p-3">
                <button
                  type="button"
                  onClick={() => {
                    const id = `img-${Date.now()}`;
                    setCanvasImages((prev) => [...prev, { ...im, id, left: im.left + 24, top: im.top + 24 }]);
                    setSelectedImageId(id);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e7e2ef] bg-white py-2 text-[11px] font-bold text-[#1d1826] hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCanvasImages((prev) => prev.filter((x) => x.id !== im.id));
                    setSelectedImageId(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-[11px] font-bold text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </aside>
          );
        })()}

        {/* Right Floating Photo Frame Inspector (when a photo frame is selected) */}
        {(() => {
          const fr = frames.find((f) => f.id === selectedFrameId) ?? null;
          if (!fr || selectedShapeId) return null;
          const upFrame = (patch: Partial<StudioFrameLayer>) =>
            setFrames((prev) => prev.map((x) => (x.id === fr.id ? { ...x, ...patch } : x)));
          return (
            <aside
              aria-label="Photo frame toolbar"
              className="z-20 m-3 ml-0 flex w-[236px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#ebe7e2] bg-white shadow-[0_18px_46px_-28px_rgba(29,24,38,0.3)]"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#f2eef6] px-4 py-3">
                <span className="text-[13px] font-bold text-[#1d1826]">
                  {findFrameDef(fr.frameId).label} Frame
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFrameId(null)}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3.5 py-3.5 [scrollbar-width:thin]">
                {/* Upload / Replace / Remove Photo */}
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      frameUploadTargetRef.current = fr.id;
                      frameFileInputRef.current?.click();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] py-2.5 text-[12px] font-bold text-white shadow-sm transition hover:bg-[#6d28d9]"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {fr.imageUrl ? 'Replace Photo' : 'Upload Photo'}
                  </button>
                  {fr.imageUrl && (
                    <button
                      type="button"
                      onClick={() => upFrame({ imageUrl: null, imgZoom: 1, imgPanX: 0, imgPanY: 0 })}
                      className="w-full rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                {/* Photo Zoom & Pan */}
                {fr.imageUrl && (
                  <div className="space-y-2.5 border-t border-[#f3f0ec] pt-3">
                    <p className="text-[11px] font-bold text-[#1d1826]">Adjust photo inside</p>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-semibold text-slate-500">
                        <span>Zoom</span>
                        <span className="font-mono">{fr.imgZoom.toFixed(1)}×</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.05}
                        value={fr.imgZoom}
                        onChange={(e) => upFrame({ imgZoom: Number(e.target.value) })}
                        className="w-full accent-[#7c3aed]"
                      />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-semibold text-slate-500">
                        <span>Move left / right</span>
                        <span className="font-mono">{fr.imgPanX}%</span>
                      </div>
                      <input
                        type="range"
                        min={-50}
                        max={50}
                        step={1}
                        value={fr.imgPanX}
                        onChange={(e) => upFrame({ imgPanX: Number(e.target.value) })}
                        className="w-full accent-[#7c3aed]"
                      />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] font-semibold text-slate-500">
                        <span>Move up / down</span>
                        <span className="font-mono">{fr.imgPanY}%</span>
                      </div>
                      <input
                        type="range"
                        min={-50}
                        max={50}
                        step={1}
                        value={fr.imgPanY}
                        onChange={(e) => upFrame({ imgPanY: Number(e.target.value) })}
                        className="w-full accent-[#7c3aed]"
                      />
                    </div>
                  </div>
                )}

                {/* Frame Border */}
                <div className="space-y-2 border-t border-[#f3f0ec] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Frame border</span>
                    <label
                      className="h-5 w-5 cursor-pointer rounded-full border border-slate-300"
                      style={{ backgroundColor: fr.borderColor }}
                    >
                      <input
                        type="color"
                        value={fr.borderColor}
                        onChange={(e) =>
                          upFrame({ borderColor: e.target.value, borderWidth: Math.max(3, fr.borderWidth) })
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {['#ffffff', '#d4af37', '#1d1826', '#7c3aed', '#e11d48', '#059669'].map((hex) => (
                      <button
                        key={`fb-${hex}`}
                        type="button"
                        onClick={() => upFrame({ borderColor: hex, borderWidth: Math.max(3, fr.borderWidth) })}
                        className={`h-6 w-6 rounded-full border ${
                          fr.borderColor.toLowerCase() === hex.toLowerCase() && fr.borderWidth > 0
                            ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/25'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10px] font-semibold text-slate-500">
                      <span>Thickness</span>
                      <span className="font-mono">{fr.borderWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={18}
                      step={1}
                      value={fr.borderWidth}
                      onChange={(e) => upFrame({ borderWidth: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                </div>

                {/* Transparency & Rotate */}
                <div className="space-y-2 border-t border-[#f3f0ec] pt-3">
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold text-slate-600">
                      <span>Transparency</span>
                      <span className="font-mono">{Math.round(fr.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={fr.opacity}
                      onChange={(e) => upFrame({ opacity: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold text-slate-600">
                      <span>Rotate</span>
                      <span className="font-mono">{fr.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={fr.rotation}
                      onChange={(e) => upFrame({ rotation: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>
                </div>

                {/* Position */}
                <div className="border-t border-[#f3f0ec] pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Position</span>
                    <button
                      type="button"
                      onClick={() => upFrame({ zFront: !fr.zFront })}
                      className="rounded-md bg-[#f4f1fb] px-2 py-0.5 text-[10px] font-bold text-[#5b21b6] hover:bg-[#e7defa]"
                    >
                      {fr.zFront ? 'In Front' : 'Behind Text'}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { label: 'Left', patch: { left: 24 } },
                        { label: 'Center', patch: { left: Math.round((natW - fr.width) / 2) } },
                        { label: 'Right', patch: { left: Math.round(natW - fr.width - 24) } },
                        { label: 'Top', patch: { top: 24 } },
                        { label: 'Middle', patch: { top: Math.round((natH - fr.height) / 2) } },
                        { label: 'Bottom', patch: { top: Math.round(natH - fr.height - 24) } },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => upFrame(btn.patch)}
                        className="rounded-lg border border-[#ece8f2] bg-[#faf9fc] py-1.5 text-[10px] font-semibold text-slate-600 hover:border-[#7c3aed]/50 hover:bg-white"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#f2eef6] p-3">
                <button
                  type="button"
                  onClick={() => {
                    const id = `frame-${Date.now()}`;
                    setFrames((prev) => [...prev, { ...fr, id, left: fr.left + 28, top: fr.top + 28 }]);
                    setSelectedFrameId(id);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e7e2ef] bg-white py-2 text-[11px] font-bold text-[#1d1826] hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFrames((prev) => prev.filter((x) => x.id !== fr.id));
                    setSelectedFrameId(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-[11px] font-bold text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </aside>
          );
        })()}

        {/* Right Floating Shape Toolbar Panel (placed in the empty right margin) */}
        {(() => {
          const sel = shapes.find((s) => s.id === selectedShapeId) ?? null;
          if (!sel) return null;
          const isStrokeOnly = Boolean(findShapeDef(sel.shapeId).strokeOnly);
          return (
            <aside
              aria-label="Shape toolbar"
              className="z-20 m-3 ml-0 flex w-[236px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#ebe7e2] bg-white shadow-[0_18px_46px_-28px_rgba(29,24,38,0.3)]"
            >
              {/* Top Pill Row mirroring Reference 2: Edit | Fill | Animate | Copy Style */}
              <div className="flex shrink-0 items-center justify-between gap-1.5 border-b border-[#f2eef6] px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSideTab('shapes');
                    setLeftSidebarOpen(true);
                    setShapePanelView('browse');
                  }}
                  className="rounded-lg px-2 py-1 text-[12px] font-bold text-[#1d1826] transition hover:bg-slate-100"
                >
                  Edit
                </button>

                {/* Fill Color Circle */}
                <label
                  title="Fill color"
                  className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-slate-300 shadow-inner transition hover:scale-105"
                  style={{ backgroundColor: sel.fill }}
                >
                  <input
                    type="color"
                    value={sel.fill}
                    onChange={(e) => updateShape(sel.id, { fill: e.target.value })}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setSideTab('shapes');
                    setLeftSidebarOpen(true);
                    setShapePanelView((v) => (v === 'animate' ? 'browse' : 'animate'));
                    setShapeAnimTick((t) => t + 1);
                  }}
                  className={`rounded-lg px-2 py-1 text-[12px] font-bold transition ${
                    shapePanelView === 'animate' && sideTab === 'shapes'
                      ? 'bg-[#efeafd] text-[#5b21b6]'
                      : 'text-[#1d1826] hover:bg-slate-100'
                  }`}
                >
                  Animate
                </button>

                <div className="h-4 w-px bg-slate-200" />

                {/* Paint Roller — Copy Style */}
                <button
                  type="button"
                  onClick={() =>
                    setCopiedShapeStyle(
                      copiedShapeStyle
                        ? null
                        : {
                            fill: sel.fill,
                            stroke: sel.stroke,
                            strokeWidth: sel.strokeWidth,
                            strokeStyle: sel.strokeStyle,
                            opacity: sel.opacity,
                            cornerRadius: sel.cornerRadius,
                            effect: sel.effect,
                            animation: sel.animation,
                          }
                    )
                  }
                  title={
                    copiedShapeStyle
                      ? 'Style copied! Click another shape to paste (click again to cancel)'
                      : 'Copy style'
                  }
                  aria-label="Copy style"
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                    copiedShapeStyle
                      ? 'bg-[#7c3aed] text-white shadow-sm'
                      : 'text-[#1d1826] hover:bg-slate-100'
                  }`}
                >
                  <PaintRoller className="h-4 w-4" />
                </button>
              </div>

              {copiedShapeStyle && (
                <div className="bg-[#faf5ff] px-3 py-1.5 text-center text-[10px] font-semibold text-[#6d28d9]">
                  Click another shape to paste style
                </div>
              )}

              {/* Scrollable Controls — All 7 Requested Shape Settings */}
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3.5 py-3.5 [scrollbar-width:thin]">
                {/* 1. Shape Fill Color */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Fill color</span>
                    <div className="flex items-center gap-1.5">
                      {!isStrokeOnly && (
                        <button
                          type="button"
                          onClick={() =>
                            updateShape(sel.id, {
                              fill: sel.fill === 'transparent' ? '#c4cdd6' : 'transparent',
                            })
                          }
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold ring-1 transition ${
                            sel.fill === 'transparent'
                              ? 'bg-[#efeafd] text-[#5b21b6] ring-[#7c3aed]/50'
                              : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          No fill
                        </button>
                      )}
                      <label
                        title="Custom fill color"
                        className="h-5 w-5 cursor-pointer rounded-full border border-slate-300 shadow-inner"
                        style={{
                          backgroundColor:
                            sel.fill === 'transparent' ? '#ffffff' : sel.fill,
                        }}
                      >
                        <input
                          type="color"
                          value={sel.fill === 'transparent' ? '#c4cdd6' : sel.fill}
                          onChange={(e) =>
                            updateShape(
                              sel.id,
                              isStrokeOnly
                                ? { fill: e.target.value, stroke: e.target.value }
                                : { fill: e.target.value }
                            )
                          }
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {['#c4cdd6', '#1d1826', '#7c3aed', '#e11d48', '#d97706', '#059669', '#0284c7', '#f59e0b', '#fbc2cd', '#ffffff'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          updateShape(
                            sel.id,
                            isStrokeOnly ? { fill: hex, stroke: hex } : { fill: hex }
                          )
                        }
                        aria-label={`Fill color ${hex}`}
                        className={`h-7 w-7 rounded-full border transition hover:scale-110 ${
                          sel.fill.toLowerCase() === hex.toLowerCase()
                            ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/25'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* 2. Stroke Color, Size & Stroke Type */}
                <div className="space-y-2.5 border-t border-[#f3f0ec] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Stroke color</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[9.5px] uppercase text-slate-400">
                        {sel.stroke}
                      </span>
                      <label
                        className="h-5 w-5 cursor-pointer rounded-full border border-slate-300 shadow-inner"
                        style={{ backgroundColor: sel.stroke }}
                        title="Custom stroke color"
                      >
                        <input
                          type="color"
                          value={sel.stroke}
                          onChange={(e) =>
                            updateShape(sel.id, {
                              stroke: e.target.value,
                              strokeWidth: Math.max(2, sel.strokeWidth),
                            })
                          }
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {['#1d1826', '#7c3aed', '#e11d48', '#d97706', '#059669', '#ffffff'].map((hex) => (
                      <button
                        key={`st-${hex}`}
                        type="button"
                        onClick={() =>
                          updateShape(sel.id, {
                            stroke: hex,
                            strokeWidth: Math.max(2, sel.strokeWidth),
                          })
                        }
                        aria-label={`Stroke color ${hex}`}
                        className={`h-6 w-6 rounded-full border transition hover:scale-110 ${
                          sel.stroke.toLowerCase() === hex.toLowerCase() && sel.strokeWidth > 0
                            ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/25'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>

                  {/* Stroke Size */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold text-slate-600">Stroke size</span>
                      <span className="font-mono text-[10px] text-slate-500">{sel.strokeWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={1}
                      value={sel.strokeWidth}
                      onChange={(e) => updateShape(sel.id, { strokeWidth: Number(e.target.value) })}
                      className="w-full accent-[#7c3aed]"
                    />
                  </div>

                  {/* Stroke Type: None | Solid | Dashed | Dotted */}
                  <div>
                    <span className="mb-1.5 block text-[10.5px] font-semibold text-slate-600">
                      Stroke type
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { id: 'none', label: 'Off', dash: '' },
                          { id: 'solid', label: 'Solid', dash: '' },
                          { id: 'dashed', label: 'Dash', dash: '6 3' },
                          { id: 'dotted', label: 'Dot', dash: '1.5 3.5' },
                        ] as const
                      ).map((st) => {
                        const active =
                          st.id === 'none'
                            ? sel.strokeWidth === 0
                            : sel.strokeWidth > 0 && (sel.strokeStyle ?? 'solid') === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              if (st.id === 'none') {
                                updateShape(sel.id, { strokeWidth: 0 });
                              } else {
                                updateShape(sel.id, {
                                  strokeStyle: st.id as ShapeStrokeStyle,
                                  strokeWidth: Math.max(2, sel.strokeWidth),
                                });
                              }
                            }}
                            title={st.label}
                            className={`flex flex-col items-center justify-center rounded-lg border py-1.5 transition ${
                              active
                                ? 'border-[#7c3aed] bg-[#efeafd] text-[#5b21b6]'
                                : 'border-[#ece8f2] bg-[#faf9fc] text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {st.id === 'none' ? (
                              <X className="h-3.5 w-3.5" />
                            ) : (
                              <svg viewBox="0 0 28 8" className="h-2.5 w-6">
                                <line
                                  x1="1"
                                  y1="4"
                                  x2="27"
                                  y2="4"
                                  stroke="currentColor"
                                  strokeWidth="2.4"
                                  strokeLinecap={st.id === 'dotted' ? 'round' : 'butt'}
                                  strokeDasharray={st.dash || undefined}
                                />
                              </svg>
                            )}
                            <span className="mt-0.5 text-[9px] font-semibold">{st.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. Corner Rounding */}
                <div className="border-t border-[#f3f0ec] pt-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Corner rounding</span>
                    <span className="font-mono text-[10px] text-slate-500">{sel.cornerRadius ?? 0}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={2}
                    value={sel.cornerRadius ?? 0}
                    onChange={(e) => updateShape(sel.id, { cornerRadius: Number(e.target.value) })}
                    className="w-full accent-[#7c3aed]"
                  />
                </div>

                {/* 4. Transparency / Opacity */}
                <div className="border-t border-[#f3f0ec] pt-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Transparency</span>
                    <span className="font-mono text-[10px] text-slate-500">{Math.round(sel.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={sel.opacity}
                    onChange={(e) => updateShape(sel.id, { opacity: Number(e.target.value) })}
                    className="w-full accent-[#7c3aed]"
                  />
                </div>

                {/* 5. Effects */}
                <div className="border-t border-[#f3f0ec] pt-3">
                  <p className="mb-2 text-[11px] font-bold text-[#1d1826]">Effects</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'none', label: 'None' },
                        { id: 'shadow', label: 'Shadow' },
                        { id: 'hard-shadow', label: 'Pop 3D' },
                        { id: 'glow', label: 'Glow' },
                        { id: 'blur', label: 'Soft Blur' },
                      ] as Array<{ id: ShapeEffect; label: string }>
                    ).map((ef) => (
                      <button
                        key={ef.id}
                        type="button"
                        onClick={() => updateShape(sel.id, { effect: ef.id })}
                        className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                          ef.id === 'blur' ? 'col-span-2' : ''
                        } ${
                          (sel.effect ?? 'none') === ef.id
                            ? 'border-[#7c3aed] bg-[#efeafd] text-[#5b21b6]'
                            : 'border-[#ece8f2] bg-[#faf9fc] text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {ef.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Position, Layer Order, Align & Rotate */}
                <div className="border-t border-[#f3f0ec] pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#1d1826]">Position</span>
                    <button
                      type="button"
                      onClick={() => updateShape(sel.id, { zFront: !sel.zFront })}
                      className="rounded-md bg-[#f4f1fb] px-2 py-0.5 text-[10px] font-bold text-[#5b21b6] hover:bg-[#e7defa]"
                    >
                      {sel.zFront ? 'In Front' : 'Behind Text'}
                    </button>
                  </div>

                  {/* Layer Order across shapes */}
                  <div className="mb-2 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setShapes((prev) => {
                          const cur = prev.find((x) => x.id === sel.id);
                          if (!cur) return prev;
                          return [cur, ...prev.filter((x) => x.id !== sel.id)];
                        })
                      }
                      className="rounded-lg border border-[#ece8f2] bg-[#faf9fc] py-1 text-[10px] font-semibold text-slate-600 hover:border-[#7c3aed]/50 hover:bg-white"
                    >
                      Send Back
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setShapes((prev) => {
                          const cur = prev.find((x) => x.id === sel.id);
                          if (!cur) return prev;
                          return [...prev.filter((x) => x.id !== sel.id), cur];
                        })
                      }
                      className="rounded-lg border border-[#ece8f2] bg-[#faf9fc] py-1 text-[10px] font-semibold text-slate-600 hover:border-[#7c3aed]/50 hover:bg-white"
                    >
                      Bring Front
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { label: 'Left', patch: { left: 24 } },
                        { label: 'Center', patch: { left: Math.round((natW - sel.width) / 2) } },
                        { label: 'Right', patch: { left: Math.round(natW - sel.width - 24) } },
                        { label: 'Top', patch: { top: 24 } },
                        { label: 'Middle', patch: { top: Math.round((natH - sel.height) / 2) } },
                        { label: 'Bottom', patch: { top: Math.round(natH - sel.height - 24) } },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={() => updateShape(sel.id, btn.patch)}
                        className="rounded-lg border border-[#ece8f2] bg-[#faf9fc] py-1.5 text-[10px] font-semibold text-slate-600 transition hover:border-[#7c3aed]/50 hover:bg-white hover:text-[#1d1826]"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  {/* Exact X / Y / W / H inputs */}
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { key: 'left', label: 'X', val: sel.left },
                        { key: 'top', label: 'Y', val: sel.top },
                        { key: 'width', label: 'W', val: sel.width },
                        { key: 'height', label: 'H', val: sel.height },
                      ] as const
                    ).map((f) => (
                      <label
                        key={f.key}
                        className="flex items-center gap-1.5 rounded-lg border border-[#ece8f2] bg-[#faf9fc] px-2 py-1"
                      >
                        <span className="text-[9.5px] font-bold text-slate-400">{f.label}</span>
                        <input
                          type="number"
                          value={Math.round(f.val)}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            if (Number.isNaN(n)) return;
                            updateShape(sel.id, {
                              [f.key]: f.key === 'width' || f.key === 'height' ? Math.max(18, n) : n,
                            });
                          }}
                          className="w-full min-w-0 bg-transparent font-mono text-[10.5px] font-semibold text-[#1d1826] focus:outline-none"
                        />
                      </label>
                    ))}
                  </div>

                  {/* Rotate */}
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold text-slate-500">Rotate</span>
                    <span className="font-mono text-[10px] text-slate-500">{sel.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={sel.rotation}
                    onChange={(e) => updateShape(sel.id, { rotation: Number(e.target.value) })}
                    className="w-full accent-[#7c3aed]"
                  />
                </div>
              </div>

              {/* Footer: Duplicate & Delete */}
              <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#f2eef6] p-3">
                <button
                  type="button"
                  onClick={duplicateSelectedShape}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e7e2ef] bg-white py-2 text-[11px] font-bold text-[#1d1826] transition hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={deleteSelectedShape}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-[11px] font-bold text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </aside>
          );
        })()}
      </div>

      {/* Camera Snapshot Modal ("Record yourself") */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeCameraModal}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Camera className="h-4.5 w-4.5 text-[#7c3aed]" />
                <h2 className="text-sm font-bold text-[#1d1826]">Take a photo for your card</h2>
              </div>
              <button
                type="button"
                onClick={closeCameraModal}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close camera"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4">
              {cameraError ? (
                <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                  <Camera className="mb-2 h-8 w-8 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-700">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCameraModal();
                      uploadsFileInputRef.current?.click();
                    }}
                    className="mt-3 rounded-xl bg-[#7c3aed] px-4 py-2 text-xs font-bold text-white hover:bg-[#6d28d9]"
                  >
                    Upload files instead
                  </button>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl bg-[#1d1826]">
                  <video
                    ref={cameraVideoRef}
                    playsInline
                    muted
                    autoPlay
                    className="aspect-video w-full object-cover"
                  />
                  {!cameraReady && (
                    <div className="absolute inset-0 flex items-center justify-center text-white/80">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  )}
                </div>
              )}
              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeCameraModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                {!cameraError && (
                  <button
                    type="button"
                    disabled={!cameraReady}
                    onClick={captureCameraPhoto}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7c3aed] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#6d28d9] disabled:opacity-50"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Save photo to Uploads
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

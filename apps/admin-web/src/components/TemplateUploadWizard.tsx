import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Bold,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  GripHorizontal,
  Image as ImageIcon,
  Italic,
  Layers,
  Loader2,
  MoveHorizontal,
  Plus,
  Redo2,
  Ruler,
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
  applyStyleToRange,
  buildCleanBackgroundCanvas,
  canvasToPngBlob,
  renderComposedPreviewBlob,
  resolveStyledTextLines,
  shiftStyleRunsOnEdit,
  type TextStylePatch,
  type WizardTextLayer,
} from '../utils/autoAnalyzeTemplate';
import {
  preloadAdminFonts,
  resolveAdminFontUrl,
  type AdminFontRecord,
  type DetectedFontStyleKind,
} from '../utils/fontStyleMatcher';
import { classifyFontStyle } from '../utils/fontCatalogMeta';
import { loadRemoteFontPreview } from '../utils/parseFontFile';
import {
  clearWizardDraft,
  loadWizardDraft,
  saveWizardDraft,
  setWizardOpenFlag,
} from '../utils/wizardDraftStore';

interface SuperCategoryOption {
  id: number;
  name: string;
  section: 'greetings' | 'invitations' | 'wishes' | 'business';
}

interface CategoryOption {
  id: number;
  name: string;
  superCategoryId: number | null;
  section: string | null;
}

interface CategoryPlacement {
  id: string;
  title: string;
  section: string;
  superCategoryId: string;
  categoryId: string;
  layers: WizardTextLayer[];
  refUrl?: string;
  refFile?: File | null;
  refName?: string;
  existingTemplateId?: number;
  existingPreviewUrl?: string | null;
}

const SUPER_CATEGORY_SECTIONS: Array<{
  value: 'greetings' | 'invitations' | 'wishes' | 'business';
  label: string;
}> = [
  { value: 'greetings', label: 'Greetings' },
  { value: 'invitations', label: 'Invitations' },
  { value: 'wishes', label: 'Wishes' },
  { value: 'business', label: 'Business' },
];

function createEmptyPlacement(
  layersSnapshot: WizardTextLayer[] = [],
  initialTitle = ''
): CategoryPlacement {
  return {
    id: `placement-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: initialTitle,
    section: '',
    superCategoryId: '',
    categoryId: '',
    layers: layersSnapshot.map((l) => ({
      ...l,
      origBox: l.origBox ? { ...l.origBox } : null,
      matchedFonts: [...l.matchedFonts],
    })),
    refUrl: '',
    refFile: null,
    refName: '',
  };
}

function generateUniqueDesignCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < bytes.length; i++) {
    code += alphabet[bytes[i]! % alphabet.length];
  }
  return `WD-${code}`;
}

interface RulerGuide {
  id: string;
  axis: 'h' | 'v'; // 'h' = horizontal guide (y in 0..natH), 'v' = vertical guide (x in 0..natW)
  pos: number;     // natural canvas pixels
}

function renderStyledLayerContent(
  layer: WizardTextLayer,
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
  const baseWeight =
    override && !hasRangeOverride ? override.weight : layer.fontWeight || '400';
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
        const styleObj: React.CSSProperties = {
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

function HoverArrowPillStrip({
  children,
  className = '',
}: {
  children: React.ReactNode;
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

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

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
              scrollByAmount(-140);
            }}
            aria-label="Scroll left"
            className="pointer-events-none flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 group-hover/pillstrip:pointer-events-auto"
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
              scrollByAmount(140);
            }}
            aria-label="Scroll right"
            className="pointer-events-none flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 group-hover/pillstrip:pointer-events-auto"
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
  font: AdminFontRecord;
  className: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !font.fileUrl) return;
    const url = resolveAdminFontUrl(font.fileUrl);
    if (!url) return;
    if (typeof IntersectionObserver === 'undefined') {
      void loadRemoteFontPreview(font.family, url);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void loadRemoteFontPreview(font.family, url);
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

interface SearchableOption {
  value: string;
  label: string;
  hint?: string;
}

interface SearchableCategorySelectProps {
  value: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  compact?: boolean;
}

function SearchableCategorySelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = 'Search...',
  compact = false,
}: SearchableCategorySelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isFiltering, setIsFiltering] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    openUp: boolean;
  } | null>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    if (!isFiltering) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.hint ? opt.hint.toLowerCase().includes(q) : false)
    );
  }, [options, isFiltering, query]);

  const updateMenuPosition = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 4;
    const preferredMax = 216;
    const spaceBelow = window.innerHeight - rect.bottom - gap - 8;
    const spaceAbove = rect.top - gap - 8;
    const openUp = spaceBelow < 140 && spaceAbove > spaceBelow;
    const available = Math.max(96, Math.min(preferredMax, openUp ? spaceAbove : spaceBelow));
    const width = Math.max(rect.width, 196);
    const maxLeft = Math.max(8, window.innerWidth - width - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    setMenuPos({
      top: openUp ? rect.top - gap : rect.bottom + gap,
      left,
      width,
      maxHeight: available,
      openUp,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateMenuPosition();
    const handleScrollOrResize = () => updateMenuPosition();
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        (containerRef.current && containerRef.current.contains(target)) ||
        (menuRef.current && menuRef.current.contains(target))
      ) {
        return;
      }
      setOpen(false);
      setIsFiltering(false);
      setQuery('');
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const menuEl = menuRef.current;
    if (!menuEl) return;
    const activeEl = menuEl.querySelector<HTMLElement>(
      `[data-option-index="${highlightIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [highlightIndex, open]);

  const commitSelection = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      setOpen(false);
      setIsFiltering(false);
      setQuery('');
      inputRef.current?.blur();
    },
    [onChange]
  );

  const openMenu = useCallback(() => {
    setQuery(selectedOption?.label ?? '');
    setIsFiltering(false);
    const currentIdx = options.findIndex((opt) => opt.value === value);
    setHighlightIndex(currentIdx >= 0 ? currentIdx : 0);
    setOpen(true);
  }, [options, selectedOption, value]);

  const displayValue = open ? query : (selectedOption?.label ?? '');

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-autocomplete="list"
        autoComplete="off"
        value={displayValue}
        placeholder={placeholder}
        onFocus={(e) => {
          openMenu();
          e.currentTarget.select();
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!open) {
            openMenu();
            e.currentTarget.select();
          }
        }}
        onChange={(e) => {
          const next = e.target.value;
          setQuery(next);
          setIsFiltering(true);
          setHighlightIndex(0);
          if (!open) setOpen(true);
          if (next === '' && value) {
            onChange('');
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            if (!open) {
              openMenu();
              return;
            }
            setHighlightIndex((prev) =>
              filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
            );
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            if (!open) {
              openMenu();
              return;
            }
            setHighlightIndex((prev) =>
              filteredOptions.length === 0
                ? 0
                : (prev - 1 + filteredOptions.length) % filteredOptions.length
            );
          } else if (e.key === 'Enter') {
            if (!open) return;
            e.preventDefault();
            e.stopPropagation();
            const chosen = filteredOptions[highlightIndex];
            if (chosen) commitSelection(chosen.value);
          } else if (e.key === 'Escape') {
            if (!open) return;
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
            setIsFiltering(false);
            setQuery('');
            inputRef.current?.blur();
          }
        }}
        onBlur={() => {
          // Closing is deferred briefly so option mousedown/click runs cleanly
          window.setTimeout(() => {
            if (
              document.activeElement !== inputRef.current &&
              !menuRef.current?.contains(document.activeElement)
            ) {
              setOpen(false);
              setIsFiltering(false);
              setQuery('');
            }
          }, 120);
        }}
        className={`w-full min-w-0 rounded-lg border bg-white pl-2.5 pr-7 font-medium text-slate-800 placeholder:font-normal placeholder:text-slate-400 transition focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-200 ${
          compact ? 'border-slate-200 py-1.5 text-[11px]' : 'border-slate-300 py-1.5 text-xs'
        } ${open ? 'border-violet-500 ring-1 ring-violet-200' : 'hover:border-slate-300'}`}
      />
      <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center">
        {value ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Clear ${ariaLabel}`}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
              setQuery('');
              setIsFiltering(false);
              setHighlightIndex(0);
              inputRef.current?.focus();
            }}
            className="pointer-events-auto rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3 w-3" />
          </button>
        ) : (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Toggle ${ariaLabel}`}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (open) {
                setOpen(false);
                setIsFiltering(false);
                setQuery('');
              } else {
                inputRef.current?.focus();
                openMenu();
              }
            }}
            className="pointer-events-auto rounded p-0.5 text-slate-400 transition hover:text-slate-700"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180 text-violet-600' : ''}`}
            />
          </button>
        )}
      </div>

      {open &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: menuPos.left,
              width: menuPos.width,
              maxHeight: menuPos.maxHeight,
              ...(menuPos.openUp
                ? { bottom: window.innerHeight - menuPos.top }
                : { top: menuPos.top }),
              zIndex: 9999,
            }}
            className="overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-xl ring-1 ring-slate-900/5"
          >
            {filteredOptions.length === 0 ? (
              <div className="px-2.5 py-2 text-center text-[11px] text-slate-400">
                No matches
              </div>
            ) : (
              filteredOptions.map((opt, i) => {
                const isSelected = opt.value === value;
                const isHighlighted = i === highlightIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-option-index={i}
                    onMouseEnter={() => setHighlightIndex(i)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      commitSelection(opt.value);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left transition ${
                      isSelected
                        ? 'bg-violet-50 text-violet-700'
                        : isHighlighted
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-medium">{opt.label}</div>
                      {opt.hint && (
                        <div className="truncate text-[9.5px] text-slate-400">{opt.hint}</div>
                      )}
                    </div>
                    {isSelected && <Check className="h-3 w-3 shrink-0 text-violet-600" />}
                  </button>
                );
              })
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

export interface EditableTemplateInput {
  id: number;
  title: string;
  categoryId: number | null;
  superCategoryId?: number | null;
  section?: string | null;
  previewUrl: string | null;
  originalAssetUrl: string | null;
  designJson: string;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
  status: 'draft' | 'published' | 'archived';
}

interface TemplateUploadWizardProps {
  superCategories: SuperCategoryOption[];
  categories: CategoryOption[];
  initialTemplates?: EditableTemplateInput[];
  initialActiveTemplateId?: number;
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
  superCategories,
  categories,
  initialTemplates,
  initialActiveTemplateId,
  onClose,
  onSaved,
}: TemplateUploadWizardProps) {
  const isEditMode = Boolean(initialTemplates && initialTemplates.length > 0);
  const [existingBgUrl, setExistingBgUrl] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(isEditMode ? 2 : 1);
  const [draggingSlot, setDraggingSlot] = useState<'ref' | 'bg' | 'both' | null>(null);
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
  const [selectedLayerIds, setSelectedLayerIds] = useState<string[]>([]);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [preview2Mode, setPreview2Mode] = useState<'composed' | 'bg-only'>('composed');
  const [showRuler, setShowRuler] = useState(true);
  const [guides, setGuides] = useState<RulerGuide[]>([]);
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const [activeGuideOutOfBounds, setActiveGuideOutOfBounds] = useState(false);
  const [refZoom, setRefZoom] = useState(1);
  const [editZoom, setEditZoom] = useState(1);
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

  // Left sidebar state (Canva-style)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [sideTab, setSideTab] = useState<'font' | 'layers'>('font');
  const [fontSearch, setFontSearch] = useState('');
  const [fontCategory, setFontCategory] = useState<'all' | DetectedFontStyleKind>('all');
  const [showSpacingPop, setShowSpacingPop] = useState(false);
  const [showOpacityPop, setShowOpacityPop] = useState(false);

  // Floating Admin font picker dropdown (opens ONLY when clicking a text box in Editable Template)
  const [fontMenuAnchor, setFontMenuAnchor] = useState<{
    layerId: string;
    left: number;
    top: number;
  } | null>(null);
  const [menuFontCategory, setMenuFontCategory] = useState<
    'all' | 'recent' | DetectedFontStyleKind
  >('all');
  const [menuSize, setMenuSize] = useState<{ width: number; height: number }>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_font_menu_size');
      if (raw) {
        const parsed = JSON.parse(raw) as { width?: number; height?: number };
        if (typeof parsed.width === 'number' && typeof parsed.height === 'number') {
          return {
            width: Math.max(228, Math.min(560, parsed.width)),
            height: Math.max(240, Math.min(760, parsed.height)),
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return { width: 296, height: 420 };
  });
  const menuPinnedPosRef = useRef<{ left: number; top: number } | null>(null);
  const [isMenuPinned, setIsMenuPinned] = useState(false);
  const menuDragRef = useRef<{
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
  } | null>(null);
  const menuResizeRef = useRef<{
    edge: 'e' | 'w' | 's' | 'se' | 'sw';
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    origW: number;
    origH: number;
  } | null>(null);

  const closeFontMenuIfUnpinned = useCallback(() => {
    if (!menuPinnedPosRef.current) {
      setFontMenuAnchor(null);
    }
  }, []);

  // Recently used fonts (all stored in localStorage & displayed inside the Recent tab)
  const [recentFonts, setRecentFonts] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('wishy_recent_admin_fonts');
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === 'string').slice(0, 50)
        : [];
    } catch {
      return [];
    }
  });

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

  const recordRecentFont = useCallback((family: string) => {
    const clean = family.trim();
    if (!clean) return;
    setRecentFonts((prev) => {
      const next = [clean, ...prev.filter((f) => f !== clean)].slice(0, 50);
      try {
        window.localStorage.setItem('wishy_recent_admin_fonts', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const removeRecentFont = useCallback((family: string) => {
    setRecentFonts((prev) => {
      const next = prev.filter((f) => f !== family);
      try {
        window.localStorage.setItem('wishy_recent_admin_fonts', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const clearAllRecentFonts = useCallback(() => {
    setRecentFonts([]);
    try {
      window.localStorage.removeItem('wishy_recent_admin_fonts');
    } catch {
      // ignore storage quota errors
    }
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
      styleRuns: l.styleRuns ? l.styleRuns.map((r) => ({ ...r })) : undefined,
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

  // Step 2/3 Multi-Category Variants (each variant shares the artwork & unique Design Code!)
  const [designCode, setDesignCode] = useState<string>('');
  const [codeCopied, setCodeCopied] = useState(false);
  const [title, setTitle] = useState('');

  const handleCopyDesignCode = useCallback(async () => {
    if (!designCode) return;
    try {
      await navigator.clipboard.writeText(designCode);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  }, [designCode]);
  const [placements, setPlacements] = useState<CategoryPlacement[]>(() => [
    createEmptyPlacement(),
  ]);
  const [collapsedPlacementIds, setCollapsedPlacementIds] = useState<Record<string, boolean>>({});
  const [fontDockHighlight, setFontDockHighlight] = useState(false);
  const dockedFontPanelRef = useRef<HTMLDivElement>(null);
  const [activePlacementId, setActivePlacementId] = useState<string>('');
  const [tier, setTier] = useState<'free' | 'premium'>('free');
  const [priceDollars, setPriceDollars] = useState('0.00');
  const [autoPrimarySuper, setAutoPrimarySuper] = useState('');
  const [autoPrimarySub, setAutoPrimarySub] = useState('');
  const [autoExtraCategories, setAutoExtraCategories] = useState<string[]>([]);
  const [detectedText, setDetectedText] = useState('');
  const [saving, setSaving] = useState<'draft' | 'published' | null>(null);
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [draftStatusText, setDraftStatusText] = useState('');
  const [canceling, setCanceling] = useState(false);

  const effectiveActiveId = activePlacementId || placements[0]?.id || '';
  const activePlacementIndex = Math.max(
    0,
    placements.findIndex((p) => p.id === effectiveActiveId)
  );
  const activePlacement = placements[activePlacementIndex] ?? placements[0];
  const isFirstPlacement = activePlacementIndex === 0;
  const activeRefUrl =
    activePlacement?.refUrl || (isFirstPlacement ? referenceUrl : '');
  const activeRefName =
    activePlacement?.refName || (isFirstPlacement ? fileName : '');
  const hasCustomPlacementRef = Boolean(activePlacement?.refUrl);
  const activePlacementLabel =
    activePlacement?.title.trim() || `Template ${activePlacementIndex + 1}`;
  const [draggingPlacementRef, setDraggingPlacementRef] = useState(false);

  const flushActiveIntoPlacements = useCallback(
    (list: CategoryPlacement[]): CategoryPlacement[] =>
      list.map((row) =>
        row.id === effectiveActiveId
          ? { ...row, layers: cloneLayers(layersRef.current) }
          : row
      ),
    [effectiveActiveId]
  );

  const updatePlacement = (
    id: string,
    patch: Partial<
      Pick<CategoryPlacement, 'title' | 'section' | 'superCategoryId' | 'categoryId'>
    >
  ) => {
    setPlacements((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
    if (id === effectiveActiveId && typeof patch.title === 'string') {
      setTitle(patch.title);
    }
  };

  const selectPlacement = (id: string) => {
    if (id === effectiveActiveId) return;
    const currentSnapshot = cloneLayers(layersRef.current);
    const target = placements.find((p) => p.id === id);
    if (!target) return;
    setPlacements((prev) =>
      prev.map((row) =>
        row.id === effectiveActiveId ? { ...row, layers: currentSnapshot } : row
      )
    );
    setActivePlacementId(id);
    setLayers(cloneLayers(target.layers));
    setSelectedLayerId(target.layers[0]?.id ?? null);
    setSelectedLayerIds(target.layers[0]?.id ? [target.layers[0].id] : []);
    setEditingLayerId(null);
    // Never auto-open Admin fonts when switching category cards
    setFontMenuAnchor(null);
    setTitle(target.title);
    historyRef.current = { past: [], future: [] };
    syncHistoryMeta();
  };

  const addPlacement = () => {
    const currentSnapshot = cloneLayers(layersRef.current);
    const newRow = createEmptyPlacement(currentSnapshot, '');
    setPlacements((prev) => [
      ...prev.map((row) =>
        row.id === effectiveActiveId ? { ...row, layers: currentSnapshot } : row
      ),
      newRow,
    ]);
    setActivePlacementId(newRow.id);
    setLayers(cloneLayers(currentSnapshot));
    setSelectedLayerId(currentSnapshot[0]?.id ?? null);
    setSelectedLayerIds(currentSnapshot[0]?.id ? [currentSnapshot[0].id] : []);
    setEditingLayerId(null);
    // Never auto-open Admin fonts when adding category cards
    setFontMenuAnchor(null);
    setTitle('');
    historyRef.current = { past: [], future: [] };
    syncHistoryMeta();
  };

  const removePlacement = (id: string) => {
    if (placements.length <= 1) {
      setPlacements((prev) =>
        prev.map((row) =>
          row.id === id
            ? { ...row, section: '', superCategoryId: '', categoryId: '', title: '' }
            : row
        )
      );
      setTitle('');
      return;
    }
    const nextList = placements.filter((row) => row.id !== id);
    setPlacements(nextList);
    if (effectiveActiveId === id) {
      const fallback = nextList[0]!;
      setActivePlacementId(fallback.id);
      setLayers(cloneLayers(fallback.layers));
      setSelectedLayerId(fallback.layers[0]?.id ?? null);
      setSelectedLayerIds(fallback.layers[0]?.id ? [fallback.layers[0].id] : []);
      setEditingLayerId(null);
      setFontMenuAnchor(null);
      setTitle(fallback.title);
      historyRef.current = { past: [], future: [] };
      syncHistoryMeta();
    }
  };

  // Refs & viewport sizing (100% zoom always fits full template!)
  const refViewportRef = useRef<HTMLDivElement>(null);
  const editViewportRef = useRef<HTMLDivElement>(null);
  const refCanvasBoxRef = useRef<HTMLDivElement>(null);
  const preview2BoxRef = useRef<HTMLDivElement>(null);
  const guideDragRef = useRef<{
    id: string;
    axis: 'h' | 'v';
    canvasEl: HTMLDivElement;
  } | null>(null);
  const preview3BoxRef = useRef<HTMLDivElement>(null);
  const refFileInputRef = useRef<HTMLInputElement>(null);
  const placementRefInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const bothFileInputRef = useRef<HTMLInputElement>(null);
  const inlineInputRef = useRef<HTMLTextAreaElement>(null);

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
    shiftAtDown: boolean;
    wasAlreadySelected: boolean;
    origPositions: Record<string, { left: number; top: number }>;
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
      setDesignCode(generateUniqueDesignCode());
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

  // Upload or replace the Reference Image ONLY for the active category card (Preview 2 stays unchanged!)
  const handleSelectPlacementReferenceFile = useCallback(
    async (file: File, targetPlacementId?: string) => {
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
        await loadHtmlImage(localUrl);
        const targetId = targetPlacementId || effectiveActiveId;
        setPlacements((prev) =>
          prev.map((row) =>
            row.id === targetId
              ? { ...row, refUrl: localUrl, refFile: file, refName: file.name }
              : row
          )
        );
      } catch {
        URL.revokeObjectURL(localUrl);
        setError('Could not load the selected Reference image.');
      }
    },
    [effectiveActiveId]
  );

  const handleClearPlacementReference = useCallback(
    (targetPlacementId?: string) => {
      const targetId = targetPlacementId || effectiveActiveId;
      setPlacements((prev) =>
        prev.map((row) =>
          row.id === targetId
            ? { ...row, refUrl: '', refFile: null, refName: '' }
            : row
        )
      );
    },
    [effectiveActiveId]
  );

  const handleCopyFirstReferenceToActive = useCallback(() => {
    const first = placements[0];
    const srcUrl = first?.refUrl || referenceUrl;
    const srcFile = first?.refFile ?? uploadedFile;
    const srcName = first?.refName || fileName;
    if (!srcUrl || !activePlacement || isFirstPlacement) return;
    setPlacements((prev) =>
      prev.map((row) =>
        row.id === activePlacement.id
          ? { ...row, refUrl: srcUrl, refFile: srcFile, refName: srcName }
          : row
      )
    );
  }, [placements, referenceUrl, uploadedFile, fileName, activePlacement, isFirstPlacement]);

  const scoreTextEdges = (img: HTMLImageElement): number => {
    const w = 256;
    const h = Math.max(64, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 0;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let sharpEdges = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        const lum = 0.299 * data[idx]! + 0.587 * data[idx + 1]! + 0.114 * data[idx + 2]!;
        const idxR = idx + 4;
        const lumR = 0.299 * data[idxR]! + 0.587 * data[idxR + 1]! + 0.114 * data[idxR + 2]!;
        const idxD = idx + w * 4;
        const lumD = 0.299 * data[idxD]! + 0.587 * data[idxD + 1]! + 0.114 * data[idxD + 2]!;
        if (Math.abs(lum - lumR) > 36 || Math.abs(lum - lumD) > 36) {
          sharpEdges++;
        }
      }
    }
    return sharpEdges;
  };

  const handleSelectMultipleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      const valid = incoming.filter((f) => {
        const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
        return ['png', 'jpg', 'jpeg', 'webp'].includes(ext) && f.size <= 15 * 1024 * 1024;
      });
      if (valid.length === 0) {
        setError('Please choose PNG, JPEG, or WEBP images under 15 MB each.');
        return;
      }

      if (valid.length === 1) {
        if (!uploadedFile) {
          await handleSelectReferenceFile(valid[0]!);
        } else {
          await handleSelectBackgroundFile(valid[0]!);
        }
        return;
      }

      setError(null);
      const fileA = valid[0]!;
      const fileB = valid[1]!;

      const bgRe = /(^|[\s_-])(bg|background|back|blank|clean|empty|no[\s_-]*text|without[\s_-]*text|base)([\s_.-]|$)/i;
      const refRe = /(^|[\s_-])(ref|reference|sample|preview|final|with[\s_-]*text|mockup|card|full)([\s_.-]|$)/i;

      const aIsBg = bgRe.test(fileA.name);
      const bIsBg = bgRe.test(fileB.name);
      const aIsRef = refRe.test(fileA.name);
      const bIsRef = refRe.test(fileB.name);

      try {
        const urlA = URL.createObjectURL(fileA);
        const urlB = URL.createObjectURL(fileB);
        const [imgA, imgB] = await Promise.all([loadHtmlImage(urlA), loadHtmlImage(urlB)]);

        let refFile = fileA;
        let refUrl = urlA;
        let refImg = imgA;
        let bgFile = fileB;
        let bgUrl = urlB;
        let bgImg = imgB;

        if ((aIsBg && !bIsBg) || (bIsRef && !aIsRef)) {
          refFile = fileB;
          refUrl = urlB;
          refImg = imgB;
          bgFile = fileA;
          bgUrl = urlA;
          bgImg = imgA;
        } else if (!((bIsBg && !aIsBg) || (aIsRef && !bIsRef))) {
          // No filename hint: the card WITH text has more sharp edges than the clean background
          const scoreA = scoreTextEdges(imgA);
          const scoreB = scoreTextEdges(imgB);
          if (scoreB > scoreA) {
            refFile = fileB;
            refUrl = urlB;
            refImg = imgB;
            bgFile = fileA;
            bgUrl = urlA;
            bgImg = imgA;
          }
        }

        setUploadedFile(refFile);
        setFileName(refFile.name);
        setReferenceUrl(refUrl);
        setSourceImgEl(refImg);
        setNatW(refImg.naturalWidth || 1080);
        setNatH(refImg.naturalHeight || 1080);
        setLayers([]);
        setSelectedLayerId(null);

        setCustomBgFile(bgFile);
        setCustomBgName(bgFile.name);
        setCustomBgUrl(bgUrl);
        setCustomBgImgEl(bgImg);
        setDesignCode(generateUniqueDesignCode());
      } catch {
        setError('Could not load one of the selected images.');
      }
    },
    [uploadedFile, handleSelectReferenceFile, handleSelectBackgroundFile]
  );

  const handleSwapImages = useCallback(() => {
    if (!uploadedFile || !customBgFile || !sourceImgEl || !customBgImgEl) return;
    const prevRefFile = uploadedFile;
    const prevRefName = fileName;
    const prevRefUrl = referenceUrl;
    const prevRefImg = sourceImgEl;

    setUploadedFile(customBgFile);
    setFileName(customBgName);
    setReferenceUrl(customBgUrl);
    setSourceImgEl(customBgImgEl);
    setNatW(customBgImgEl.naturalWidth || 1080);
    setNatH(customBgImgEl.naturalHeight || 1080);
    setLayers([]);
    setSelectedLayerId(null);

    setCustomBgFile(prevRefFile);
    setCustomBgName(prevRefName);
    setCustomBgUrl(prevRefUrl);
    setCustomBgImgEl(prevRefImg);
  }, [
    uploadedFile,
    fileName,
    referenceUrl,
    sourceImgEl,
    customBgFile,
    customBgName,
    customBgUrl,
    customBgImgEl,
  ]);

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
      setDesignCode((prev) => prev || generateUniqueDesignCode());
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
      const parentSuper = matchedCat?.superCategoryId
        ? superCategories.find((sc) => sc.id === matchedCat.superCategoryId)
        : undefined;
      const firstVariant: CategoryPlacement = {
        id: `placement-${Date.now()}-1`,
        title: '',
        section: '',
        superCategoryId: '',
        categoryId: '',
        layers: cloneLayers(preparedLayers),
        refUrl: referenceUrl,
        refFile: uploadedFile,
        refName: fileName,
      };
      setPlacements([firstVariant]);
      setActivePlacementId(firstVariant.id);
      historyRef.current = { past: [], future: [] };
      syncHistoryMeta();
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze Reference image.');
    } finally {
      setProcessing(false);
    }
  }, [uploadedFile, referenceUrl, fileName, adminFonts, customBgUrl, customBgFile, categories, superCategories]);

  const handleDropSlot = (slot: 'ref' | 'bg' | 'both', e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingSlot(null);
    if (processing) return;
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    if (slot === 'both' || files.length >= 2) {
      void handleSelectMultipleFiles(files);
      return;
    }
    if (slot === 'ref') void handleSelectReferenceFile(files[0]!);
    else void handleSelectBackgroundFile(files[0]!);
  };

  const measureTextBoxSize = useCallback(
    (layer: WizardTextLayer): { width: number; height: number } => {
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
      // Allow oversized text boxes to extend freely past the template edge (outside glyphs are clipped cleanly!)
      const clampedW = paddedW;

      // Estimate wrapped line count when user has set a manual width
      let totalLines = styledLines.length;
      if (layer.manualWidth && layer.width > 40) {
        totalLines = 0;
        for (const segs of styledLines) {
          const w = measureLine(segs);
          totalLines += Math.max(1, Math.ceil(w / Math.max(40, layer.width - 8)));
        }
      }

      return {
        width: layer.manualWidth ? layer.width : clampedW,
        height: Math.max(Math.round(lineHeight), Math.ceil(totalLines * lineHeight)),
      };
    },
    [natW]
  );

  const updateLayer = (
    id: string,
    patch: Partial<WizardTextLayer>,
    recordHistory = true
  ) => {
    if (recordHistory) {
      pushHistory(layersRef.current);
    }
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
        const merged: WizardTextLayer = { ...l, ...patch };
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
  };

  const deleteLayer = (id: string) => {
    pushHistory(layersRef.current);
    setLayers((prev) => {
      const next = prev.filter((l) => l.id !== id);
      if (selectedLayerId === id) {
        const nextId = next[0]?.id ?? null;
        setSelectedLayerId(nextId);
        setSelectedLayerIds(nextId ? [nextId] : []);
      } else {
        setSelectedLayerIds((ids) => ids.filter((x) => x !== id));
      }
      return next;
    });
    if (editingLayerId === id) setEditingLayerId(null);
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
    setEditingLayerId(null);
  }, []);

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
    setSelectedLayerIds([newId]);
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
    setSelectedLayerIds([newId]);
    setEditingLayerId(newId);
    setPreview2Mode('composed');
  };

  const getActiveTextRangeForLayer = useCallback((layer: WizardTextLayer | null) => {
    const r = textSelectionRangeRef.current;
    if (!layer || !r || r.layerId !== layer.id) return null;
    const start = Math.max(0, Math.min(layer.text.length, r.start));
    const end = Math.max(0, Math.min(layer.text.length, r.end));
    return end > start ? { start, end } : null;
  }, []);

  const applyStyleToTarget = useCallback(
    (layer: WizardTextLayer, patch: TextStylePatch) => {
      const range = getActiveTextRangeForLayer(layer);
      if (range) {
        const nextRuns = applyStyleToRange(layer.styleRuns, range.start, range.end, patch);
        updateLayer(layer.id, { styleRuns: nextRuns });
        // Exit plain textarea so the mixed-font styling (e.g. Anton '1' + Allison 'st') renders instantly!
        setEditingLayerId(null);
      } else {
        const clearedRuns = layer.styleRuns?.map((r) => {
          const next = { ...r };
          if ('fontFamily' in patch) delete next.fontFamily;
          if ('fontWeight' in patch) delete next.fontWeight;
          if ('fontStyle' in patch) delete next.fontStyle;
          if ('fill' in patch) delete next.fill;
          if ('underline' in patch) delete next.underline;
          return next;
        }).filter(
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
    [getActiveTextRangeForLayer]
  );

  const applyFontToSelected = (family: string, weight?: string, style?: string) => {
    if (!selectedLayer) return;
    const match = adminFonts.find((f) => f.family === family);
    if (match?.fileUrl) {
      void loadRemoteFontPreview(match.family, resolveAdminFontUrl(match.fileUrl));
    }
    recordRecentFont(family);
    applyStyleToTarget(selectedLayer, {
      fontFamily: family,
      fontWeight: weight ?? match?.weight ?? selectedLayer.fontWeight,
      fontStyle: (style ?? match?.style) === 'italic' ? 'italic' : 'normal',
    });
  };

  // Close floating font suggestion menu on Escape or step change
  useEffect(() => {
    setFontMenuAnchor(null);
  }, [step]);

  // Clipboard ref for Ctrl+C / Ctrl+V exact text box copy & paste
  const copiedLayerRef = useRef<{
    layer: WizardTextLayer;
    sourcePlacementId: string;
  } | null>(null);
  const selectedLayerIdRef = useRef<string | null>(selectedLayerId);
  selectedLayerIdRef.current = selectedLayerId;
  const selectedLayerIdsRef = useRef<string[]>(selectedLayerIds);
  selectedLayerIdsRef.current = selectedLayerIds;
  const activeGuideIdRef = useRef<string | null>(activeGuideId);
  activeGuideIdRef.current = activeGuideId;
  const activePlacementIdRef = useRef<string>(effectiveActiveId);
  activePlacementIdRef.current = effectiveActiveId;

  // Keyboard shortcuts: Escape closes popup; Delete/Backspace deletes selected box(es)/guide; Ctrl+Z/Y undo/redo; Ctrl+C/V copy & paste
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
          layer: {
            ...cur,
            origBox: cur.origBox ? { ...cur.origBox } : null,
            matchedFonts: [...cur.matchedFonts],
          },
          sourcePlacementId: activePlacementIdRef.current,
        };
      } else if (key === 'v') {
        const clip = copiedLayerRef.current;
        if (!clip) return;
        e.preventDefault();
        pushHistory(layersRef.current);
        const sameVersion = clip.sourcePlacementId === activePlacementIdRef.current;
        const offset = sameVersion ? 18 : 0;
        const newId = `text-layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const pasted: WizardTextLayer = {
          ...clip.layer,
          id: newId,
          left: Math.max(0, Math.min(natW - 40, clip.layer.left + offset)),
          top: Math.max(0, Math.min(natH - 20, clip.layer.top + offset)),
          origBox: null,
          eraseBg: false,
          matchedFonts: [...clip.layer.matchedFonts],
        };
        setLayers((prev) => [...prev, pasted]);
        setSelectedLayerId(newId);
        setSelectedLayerIds([newId]);
        setPreview2Mode('composed');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, handleUndo, handleRedo, deleteSelectedLayers, natW, natH]);

  // Build cropped mini Reference preview data URL for the clicked layer (so user sees Reference font right inside dropdown!)
  const menuLayer = useMemo(
    () => (fontMenuAnchor ? layers.find((l) => l.id === fontMenuAnchor.layerId) ?? null : null),
    [fontMenuAnchor, layers]
  );

  const handleBoxPointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    layer: WizardTextLayer
  ) => {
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
      // Keep multi-selection intact so user can drag the whole group together
      nextIds = curIds;
      setSelectedLayerId(layer.id);
    } else {
      nextIds = [layer.id];
      setSelectedLayerId(layer.id);
      setSelectedLayerIds(nextIds);
    }
    setShowSpacingPop(false);
    setShowOpacityPop(false);
    const container = preview2BoxRef.current;
    if (!container) return;
    const origPositions: Record<string, { left: number; top: number }> = {};
    for (const l of layersRef.current) {
      if (nextIds.includes(l.id)) {
        origPositions[l.id] = { left: l.left, top: l.top };
      }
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
    const container = preview2BoxRef.current;
    if (!st || !container) return;
    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 4) {
      st.moved = true;
      closeFontMenuIfUnpinned();
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    let dxNat = ((e.clientX - st.startX) / rect.width) * natW;
    let dyNat = ((e.clientY - st.startY) / rect.height) * natH;
    // Hold Shift while dragging to lock movement cleanly to horizontal or vertical axis
    if (e.shiftKey) {
      if (Math.abs(dxNat) >= Math.abs(dyNat)) {
        dyNat = 0;
      } else {
        dxNat = 0;
      }
    }
    const activeLayer = layersRef.current.find((l) => l.id === st.id);
    const boxW = activeLayer?.width ?? 120;
    const boxH = activeLayer?.height ?? 40;
    let nextLeft = Math.max(-boxW + 24, Math.min(natW - 24, Math.round(st.origLeft + dxNat)));
    let nextTop = Math.max(-boxH + 24, Math.min(natH - 24, Math.round(st.origTop + dyNat)));

    // Smart alignment snap guides (tight Figma-like threshold; hold Alt to place freely without snapping!)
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

    const shortLayerLabel = (l: WizardTextLayer) => {
      const clean = l.text.replace(/\s+/g, ' ').trim() || 'Text';
      return clean.length > 16 ? `${clean.slice(0, 15)}…` : clean;
    };

    const movingSet = new Set(Object.keys(st.origPositions));
    const otherLayers = layersRef.current.filter((l) => !movingSet.has(l.id));

    // --- X axis (vertical alignment lines) ---
    let bestSnapX: {
      delta: number;
      abs: number;
      targetPos: number;
      pos: number;
      from: number;
      to: number;
      kind: 'page' | 'center' | 'edge';
      label: string;
      targetId?: string;
    } | null = null;
    const considerSnapX = (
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
      if (!bestSnapX || abs < bestSnapX.abs) {
        bestSnapX = {
          delta,
          abs,
          targetPos: Math.round(nextLeft + delta),
          pos,
          from,
          to,
          kind,
          label,
          targetId,
        };
      }
    };

    // Page center X
    considerSnapX(natW / 2 - (nextLeft + boxW / 2), natW / 2, 0, natH, 'page', 'Center of Page');

    // User vertical ruler guides
    for (const g of guides) {
      if (g.axis !== 'v') continue;
      considerSnapX(g.pos - nextLeft, g.pos, 0, natH, 'edge', 'Left on Guide');
      considerSnapX(g.pos - (nextLeft + boxW / 2), g.pos, 0, natH, 'center', 'Center on Guide');
      considerSnapX(g.pos - (nextLeft + boxW), g.pos, 0, natH, 'edge', 'Right on Guide');
    }

    // Other text boxes (center-to-center + left/right edges!)
    for (const o of otherLayers) {
      const oCenter = o.left + o.width / 2;
      const oRight = o.left + o.width;
      const oName = shortLayerLabel(o);
      const spanFrom = Math.min(nextTop, o.top);
      const spanTo = Math.max(nextTop + boxH, o.top + o.height);
      considerSnapX(
        oCenter - (nextLeft + boxW / 2),
        oCenter,
        spanFrom,
        spanTo,
        'center',
        `Center of "${oName}"`,
        o.id
      );
      considerSnapX(o.left - nextLeft, o.left, spanFrom, spanTo, 'edge', `Left of "${oName}"`, o.id);
      considerSnapX(
        oRight - (nextLeft + boxW),
        oRight,
        spanFrom,
        spanTo,
        'edge',
        `Right of "${oName}"`,
        o.id
      );
    }

    if (bestSnapX) {
      const s = bestSnapX as {
        targetPos: number;
        pos: number;
        from: number;
        to: number;
        kind: 'page' | 'center' | 'edge';
        label: string;
        targetId?: string;
      };
      nextLeft = Math.max(-boxW + 24, Math.min(natW - 24, s.targetPos));
      if (s.targetId) matchedTargetIds.add(s.targetId);
      vGuides.push({
        pos: s.pos,
        from: s.kind === 'page' ? 0 : s.from,
        to: s.kind === 'page' ? natH : s.to,
        kind: s.kind,
        label: s.label,
      });
      if (s.kind === 'center') {
        for (const o of otherLayers) {
          if (Math.abs(o.left + o.width / 2 - s.pos) <= 2) {
            matchedTargetIds.add(o.id);
            vGuides[0]!.from = Math.min(vGuides[0]!.from, o.top);
            vGuides[0]!.to = Math.max(vGuides[0]!.to, o.top + o.height);
          }
        }
      }
    }

    // --- Y axis (horizontal alignment lines) ---
    let bestSnapY: {
      delta: number;
      abs: number;
      targetPos: number;
      pos: number;
      from: number;
      to: number;
      kind: 'page' | 'center' | 'edge';
      label: string;
      targetId?: string;
    } | null = null;
    const considerSnapY = (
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
      if (!bestSnapY || abs < bestSnapY.abs) {
        bestSnapY = {
          delta,
          abs,
          targetPos: Math.round(nextTop + delta),
          pos,
          from,
          to,
          kind,
          label,
          targetId,
        };
      }
    };

    // Page center Y
    considerSnapY(natH / 2 - (nextTop + boxH / 2), natH / 2, 0, natW, 'page', 'Middle of Page');

    // User horizontal ruler guides
    for (const g of guides) {
      if (g.axis !== 'h') continue;
      considerSnapY(g.pos - nextTop, g.pos, 0, natW, 'edge', 'Top on Guide');
      considerSnapY(g.pos - (nextTop + boxH / 2), g.pos, 0, natW, 'center', 'Middle on Guide');
      considerSnapY(g.pos - (nextTop + boxH), g.pos, 0, natW, 'edge', 'Bottom on Guide');
    }

    // Other text boxes (middle-to-middle + top/bottom edges!)
    for (const o of otherLayers) {
      const oMiddle = o.top + o.height / 2;
      const oBottom = o.top + o.height;
      const oName = shortLayerLabel(o);
      const spanFrom = Math.min(nextLeft, o.left);
      const spanTo = Math.max(nextLeft + boxW, o.left + o.width);
      considerSnapY(
        oMiddle - (nextTop + boxH / 2),
        oMiddle,
        spanFrom,
        spanTo,
        'center',
        `Middle of "${oName}"`,
        o.id
      );
      considerSnapY(o.top - nextTop, o.top, spanFrom, spanTo, 'edge', `Top of "${oName}"`, o.id);
      considerSnapY(
        oBottom - (nextTop + boxH),
        oBottom,
        spanFrom,
        spanTo,
        'edge',
        `Bottom of "${oName}"`,
        o.id
      );
    }

    if (bestSnapY) {
      const s = bestSnapY as {
        targetPos: number;
        pos: number;
        from: number;
        to: number;
        kind: 'page' | 'center' | 'edge';
        label: string;
        targetId?: string;
      };
      nextTop = Math.max(-boxH + 24, Math.min(natH - 24, s.targetPos));
      if (s.targetId) matchedTargetIds.add(s.targetId);
      hGuides.push({
        pos: s.pos,
        from: s.kind === 'page' ? 0 : s.from,
        to: s.kind === 'page' ? natW : s.to,
        kind: s.kind,
        label: s.label,
      });
    }

    setSnapGuides({ v: vGuides, h: hGuides, targetIds: Array.from(matchedTargetIds) });

    const deltaX = nextLeft - st.origLeft;
    const deltaY = nextTop - st.origTop;
    const movedKeys = Object.keys(st.origPositions);
    if (movedKeys.length > 1) {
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

  const handleBoxPointerUp = (_e: ReactPointerEvent<HTMLDivElement>, layer: WizardTextLayer) => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    setSnapGuides({ v: [], h: [], targetIds: [] });
    if (st?.moved) {
      pushHistory(st.preDragSnapshot);
    } else if (st && !st.moved && editingLayerId !== layer.id) {
      if (st.shiftAtDown && st.wasAlreadySelected) {
        // Shift+click an already-selected box toggles it off
        const remaining = selectedLayerIdsRef.current.filter((id) => id !== layer.id);
        setSelectedLayerIds(remaining);
        setSelectedLayerId(remaining[remaining.length - 1] ?? null);
      } else if (!st.shiftAtDown && selectedLayerIdsRef.current.length > 1) {
        // Plain click on one box in a multi-selection narrows to just that box
        setSelectedLayerId(layer.id);
        setSelectedLayerIds([layer.id]);
      }
      // Only retarget an already-open popup; opening/closing is triggered from the pill below the box
      if (fontMenuAnchor) {
        if (menuPinnedPosRef.current) {
          const pos = menuPinnedPosRef.current;
          setFontMenuAnchor({ layerId: layer.id, left: pos.left, top: pos.top });
        } else {
          setFontMenuAnchor({ ...fontMenuAnchor, layerId: layer.id });
        }
      }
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
    closeFontMenuIfUnpinned();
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
    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 3) {
      st.moved = true;
    }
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
      // Corner drag: proportional scaling of width, height & fontSize!
      const signedDx = st.handle === 'ne' || st.handle === 'se' ? dx : -dx;
      const signedDy = st.handle === 'sw' || st.handle === 'se' ? dy : -dy;
      const scaleX = (st.origWidth + signedDx) / Math.max(20, st.origWidth);
      const scaleY = (st.origHeight + signedDy) / Math.max(16, st.origHeight);
      const scale = Math.max(0.15, Math.min(12, Math.abs(signedDx) >= Math.abs(signedDy) ? scaleX : scaleY));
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

  const tightFitLayerToText = useCallback(
    (layerId: string) => {
      const container = preview2BoxRef.current;
      if (!container) return;
      const textEl = container.querySelector<HTMLElement>(
        `[data-layer-text-id="${layerId}"]`
      );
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

      if (!Number.isFinite(minLeft) || !Number.isFinite(maxRight) || maxRight <= minLeft) {
        return;
      }

      const nextLeft = Math.max(
        0,
        Math.floor(((minLeft - cRect.left) / cRect.width) * natW)
      );
      const nextRight = Math.min(
        natW,
        Math.ceil(((maxRight - cRect.left) / cRect.width) * natW)
      );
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
          l.id === layerId
            ? {
                ...l,
                left: nextLeft,
                width: nextWidth,
                manualWidth: false,
              }
            : l
        )
      );
    },
    [natW]
  );

  const handleResizePointerUp = () => {
    const st = resizeStateRef.current;
    resizeStateRef.current = null;
    if (!st) return;
    if (st.moved) {
      pushHistory(st.preSnapshot);
    } else if (st.handle === 'e' || st.handle === 'w') {
      // Click on the left or right edge line/handle tight-fits the box cleanly to both sides of the text!
      tightFitLayerToText(st.id);
    }
  };

  // Global pointer tracking for synced ruler guides across Preview 1 & Preview 2
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const st = guideDragRef.current;
      if (!st) return;
      const rect = st.canvasEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (st.axis === 'h') {
        const raw = ((e.clientY - rect.top) / rect.height) * natH;
        const oob = raw < 0 || raw > natH;
        setActiveGuideOutOfBounds(oob);
        const clamped = Math.max(0, Math.min(natH, Math.round(raw)));
        setGuides((prev) => prev.map((g) => (g.id === st.id ? { ...g, pos: clamped } : g)));
      } else {
        const raw = ((e.clientX - rect.left) / rect.width) * natW;
        const oob = raw < 0 || raw > natW;
        setActiveGuideOutOfBounds(oob);
        const clamped = Math.max(0, Math.min(natW, Math.round(raw)));
        setGuides((prev) => prev.map((g) => (g.id === st.id ? { ...g, pos: clamped } : g)));
      }
    };

    const onUp = (e: PointerEvent) => {
      const st = guideDragRef.current;
      if (!st) return;
      const rect = st.canvasEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const raw =
          st.axis === 'h'
            ? ((e.clientY - rect.top) / rect.height) * natH
            : ((e.clientX - rect.left) / rect.width) * natW;
        const max = st.axis === 'h' ? natH : natW;
        if (raw < 0 || raw > max) {
          setGuides((prev) => prev.filter((g) => g.id !== st.id));
        }
      }
      guideDragRef.current = null;
      setActiveGuideId(null);
      setActiveGuideOutOfBounds(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [natW, natH]);

  const startNewGuideFromRuler = (
    e: ReactPointerEvent<HTMLDivElement>,
    axis: 'h' | 'v',
    canvasEl: HTMLDivElement | null
  ) => {
    if (!canvasEl) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const raw =
      axis === 'h'
        ? ((e.clientY - rect.top) / rect.height) * natH
        : ((e.clientX - rect.left) / rect.width) * natW;
    const max = axis === 'h' ? natH : natW;
    const pos = Math.max(0, Math.min(max, Math.round(raw)));
    const id = `guide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setGuides((prev) => [...prev, { id, axis, pos }]);
    setActiveGuideId(id);
    setActiveGuideOutOfBounds(false);
    guideDragRef.current = { id, axis, canvasEl };
  };

  const startMoveGuide = (
    e: ReactPointerEvent<HTMLDivElement>,
    guide: RulerGuide,
    canvasEl: HTMLDivElement | null
  ) => {
    if (!canvasEl) return;
    e.preventDefault();
    e.stopPropagation();
    setActiveGuideId(guide.id);
    setActiveGuideOutOfBounds(false);
    guideDragRef.current = { id: guide.id, axis: guide.axis, canvasEl };
  };

  const removeGuide = (id: string) => {
    setGuides((prev) => prev.filter((g) => g.id !== id));
    if (activeGuideId === id) {
      setActiveGuideId(null);
      setActiveGuideOutOfBounds(false);
    }
  };

  const renderRulersAndCorner = (
    dispW: number,
    dispH: number,
    scaleFactor: number,
    canvasElRef: { current: HTMLDivElement | null }
  ) => {
    if (!showRuler) return null;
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
      <>
        {/* Top-left ruler corner junction */}
        <div
          className="absolute -left-[22px] -top-[22px] flex h-[22px] w-[22px] items-center justify-center border border-slate-200 bg-slate-100 text-[8px] font-bold text-slate-400 select-none"
          title="Drag from either ruler to pull a synced guide line"
        >
          px
        </div>

        {/* Horizontal Top Ruler — drag down to create synced horizontal guide */}
        <div
          onPointerDown={(e) => startNewGuideFromRuler(e, 'h', canvasElRef.current)}
          className="absolute -top-[22px] left-0 h-[22px] cursor-row-resize overflow-hidden border border-b-0 border-slate-200 bg-white select-none transition-colors hover:bg-cyan-50/70"
          style={{ width: `${dispW}px` }}
          title="Drag down to add a synced horizontal guide line on both previews"
        >
          {selectedLayer && (
            <div
              className="pointer-events-none absolute bottom-0 top-0 bg-violet-200/55"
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
                className="pointer-events-none absolute bottom-0 border-l border-slate-300"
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
          {guides
            .filter((g) => g.axis === 'v')
            .map((g) => (
              <div
                key={`htick-${g.id}`}
                className={`pointer-events-none absolute bottom-0 top-0 w-[2px] -translate-x-1/2 ${
                  activeGuideId === g.id ? 'bg-fuchsia-500' : 'bg-cyan-500'
                }`}
                style={{ left: `${(g.pos / natW) * 100}%` }}
              />
            ))}
        </div>

        {/* Vertical Left Ruler — drag right to create synced vertical guide */}
        <div
          onPointerDown={(e) => startNewGuideFromRuler(e, 'v', canvasElRef.current)}
          className="absolute -left-[22px] top-0 w-[22px] cursor-col-resize overflow-hidden border border-r-0 border-slate-200 bg-white select-none transition-colors hover:bg-cyan-50/70"
          style={{ height: `${dispH}px` }}
          title="Drag right to add a synced vertical guide line on both previews"
        >
          {selectedLayer && (
            <div
              className="pointer-events-none absolute left-0 right-0 bg-violet-200/55"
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
                className="pointer-events-none absolute right-0 border-t border-slate-300"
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
          {guides
            .filter((g) => g.axis === 'h')
            .map((g) => (
              <div
                key={`vtick-${g.id}`}
                className={`pointer-events-none absolute left-0 right-0 h-[2px] -translate-y-1/2 ${
                  activeGuideId === g.id ? 'bg-fuchsia-500' : 'bg-cyan-500'
                }`}
                style={{ top: `${(g.pos / natH) * 100}%` }}
              />
            ))}
        </div>
      </>
    );
  };

  const renderSyncedGuides = (canvasElRef: { current: HTMLDivElement | null }) =>
    showRuler
      ? guides.map((g) => {
          const isActive = activeGuideId === g.id;
          const colorClass = isActive
            ? activeGuideOutOfBounds
              ? 'bg-red-500'
              : 'bg-fuchsia-500'
            : 'bg-cyan-500';
          const badgeClass = isActive
            ? activeGuideOutOfBounds
              ? 'bg-red-600 text-white'
              : 'bg-fuchsia-600 text-white'
            : 'bg-cyan-600 text-white opacity-0 group-hover/guide:opacity-100';

          if (g.axis === 'h') {
            return (
              <div
                key={g.id}
                onPointerDown={(e) => startMoveGuide(e, g, canvasElRef.current)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  removeGuide(g.id);
                }}
                title={`Horizontal guide at y = ${g.pos}px (drag to move both previews, double-click to remove)`}
                className="group/guide absolute left-0 right-0 z-50 h-3 -translate-y-1/2 cursor-row-resize"
                style={{ top: `${(g.pos / natH) * 100}%` }}
              >
                <div
                  className={`pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 transition-colors ${colorClass} ${
                    isActive ? 'h-[1.5px] shadow-[0_0_6px_rgba(217,70,239,0.55)]' : 'h-[1px]'
                  }`}
                />
                <span
                  className={`pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[9.5px] font-semibold leading-none shadow-sm transition-opacity ${badgeClass}`}
                >
                  {isActive && activeGuideOutOfBounds ? 'Release to delete' : `y: ${g.pos}px`}
                </span>
              </div>
            );
          }

          return (
            <div
              key={g.id}
              onPointerDown={(e) => startMoveGuide(e, g, canvasElRef.current)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                removeGuide(g.id);
              }}
              title={`Vertical guide at x = ${g.pos}px (drag to move both previews, double-click to remove)`}
              className="group/guide absolute bottom-0 top-0 z-50 w-3 -translate-x-1/2 cursor-col-resize"
              style={{ left: `${(g.pos / natW) * 100}%` }}
            >
              <div
                className={`pointer-events-none absolute bottom-0 top-0 left-1/2 -translate-x-1/2 transition-colors ${colorClass} ${
                  isActive ? 'w-[1.5px] shadow-[0_0_6px_rgba(217,70,239,0.55)]' : 'w-[1px]'
                }`}
              />
              <span
                className={`pointer-events-none absolute left-1/2 top-1.5 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[9.5px] font-semibold leading-none shadow-sm transition-opacity ${badgeClass}`}
              >
                {isActive && activeGuideOutOfBounds ? 'Delete' : `x: ${g.pos}px`}
              </span>
            </div>
          );
        })
      : null;

  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (!isEditMode && (!cleanBgCanvas || !uploadedFile)) {
      setError('Please upload a PNG image first.');
      return;
    }
    if (isEditMode && !cleanBgCanvas && !existingBgUrl) {
      setError('Template background image is missing.');
      return;
    }

    const syncedVariants = flushActiveIntoPlacements(placements).map((v, idx) => {
      const fallbackHeading =
        v.layers.find((l) => l.text.trim().length > 0)?.text.split('\n')[0]?.trim() ||
        title.trim() ||
        `Template ${idx + 1}`;
      return {
        ...v,
        resolvedTitle: v.title.trim() || fallbackHeading,
      };
    });

    if (syncedVariants.length === 0) {
      setError('Please add at least one category variant.');
      return;
    }

    if (targetStatus === 'published') {
      const missingCat = syncedVariants.find(
        (v) => !v.superCategoryId && !v.categoryId
      );
      if (missingCat) {
        setError(
          `Please select a Category / Sub-Category for "${missingCat.resolvedTitle}" before publishing (or remove that card).`
        );
        return;
      }
    }

    setError(null);
    setSaving(targetStatus);
    try {
      const baseSlug = fileName.replace(/\.[^.]+$/, '') || 'template';
      let uploadedBgUrl = existingBgUrl;
      if (customBgFile) {
        const uploadedBg = await uploadFile(customBgFile, 'templates/originals');
        uploadedBgUrl = uploadedBg.url;
      } else if (!uploadedBgUrl && cleanBgCanvas) {
        const bgBlob = await canvasToPngBlob(cleanBgCanvas);
        if (!bgBlob) throw new Error('Could not export clean background image');
        const bgFile = new File([bgBlob], `${baseSlug}-bg.png`, { type: 'image/png' });
        const uploadedBg = await uploadFile(bgFile, 'templates/originals');
        uploadedBgUrl = uploadedBg.url;
      }
      if (!uploadedBgUrl) throw new Error('Could not resolve background image URL');
      const priceCents = tier === 'free' ? 0 : Math.round(Number(priceDollars || '0') * 100);

      for (let i = 0; i < syncedVariants.length; i++) {
        const variant = syncedVariants[i]!;
        const vLayers = variant.layers;
        let finalPreviewUrl = variant.existingPreviewUrl || uploadedBgUrl;
        if (cleanBgCanvas) {
          try {
            const previewBlob = await renderComposedPreviewBlob(cleanBgCanvas, vLayers);
            if (previewBlob) {
              const prevFile = new File(
                [previewBlob],
                `${baseSlug}-v${i + 1}-preview.png`,
                { type: 'image/png' }
              );
              const uploadedPrev = await uploadFile(prevFile, 'templates/previews');
              finalPreviewUrl = uploadedPrev.url;
            }
          } catch {
            // Keep existing preview URL if remote canvas export is blocked by CORS
          }
        }

        const objects = vLayers.map((l) => ({
          id: l.id,
          type: 'textbox',
          text: l.uppercase ? l.text.toUpperCase() : l.text,
          left: l.left,
          top: l.top,
          width: l.width,
          height: l.height,
          manualWidth: Boolean(l.manualWidth),
          angle: 0,
          visible: true,
          fontFamily: l.fontFamily,
          fontSize: l.fontSize,
          fontWeight: l.fontWeight,
          fontStyle: l.fontStyle,
          textAlign: l.textAlign,
          fill: l.fill,
          underline: Boolean(l.underline),
          superscriptOrdinals: l.superscriptOrdinals !== false,
          styleRuns: l.styleRuns && l.styleRuns.length > 0 ? l.styleRuns : undefined,
          charSpacing: l.letterSpacing
            ? Math.round((l.letterSpacing / Math.max(12, l.fontSize)) * 1000)
            : 0,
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

        const sup = variant.superCategoryId
          ? superCategories.find((sc) => String(sc.id) === variant.superCategoryId)
          : undefined;
        const sub = variant.categoryId
          ? categories.find((c) => String(c.id) === variant.categoryId)
          : undefined;
        const effectiveCategoryId = sub ? sub.id : null;
        const hasManual = Boolean(sup || sub);

        const finalPrimarySuper = sup?.name ?? '';
        const finalPrimarySub = sub?.name ?? '';
        const finalExtraCategories: string[] = [];

        const designJson = JSON.stringify(
          {
            version: '1.0.0',
            autoAnalyzed: true,
            cleanBackground: true,
            designCode: designCode || generateUniqueDesignCode(),
            dimensions: { width: natW, height: natH },
            background: { type: 'image', value: uploadedBgUrl },
            primarySuperCategory: finalPrimarySuper,
            primarySubCategory: finalPrimarySub,
            extraCategories: finalExtraCategories,
            placements: hasManual
              ? [
                  {
                    section: variant.section || sup?.section || sub?.section || null,
                    superCategoryId: sup ? sup.id : null,
                    superCategoryName: sup ? sup.name : null,
                    categoryId: sub ? sub.id : null,
                    categoryName: sub ? sub.name : null,
                  },
                ]
              : [],
            detectedText: vLayers.map((l) => l.text).join(' ').slice(0, 600),
            objects,
          },
          null,
          2
        );

        const payload = {
          title: variant.resolvedTitle,
          description: '',
          categoryId: effectiveCategoryId,
          previewUrl: finalPreviewUrl,
          originalAssetUrl: uploadedBgUrl,
          designJson,
          width: natW,
          height: natH,
          tier,
          priceCents,
          status: targetStatus,
        };

        if (variant.existingTemplateId) {
          await apiRequest(`/api/admin/templates/${variant.existingTemplateId}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          });
        } else {
          await apiRequest('/api/admin/templates', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
        }
      }

      if (!isEditMode) {
        await clearWizardDraft();
        setWizardOpenFlag(false);
      }
      await onSaved(
        syncedVariants.length === 1
          ? isEditMode
            ? `Template "${syncedVariants[0]!.resolvedTitle}" updated!`
            : targetStatus === 'published'
              ? `Template "${syncedVariants[0]!.resolvedTitle}" published!`
              : `Template "${syncedVariants[0]!.resolvedTitle}" saved as draft.`
          : isEditMode
            ? `Updated ${syncedVariants.length} templates!`
            : targetStatus === 'published'
              ? `Published ${syncedVariants.length} templates to their categories!`
              : `Saved ${syncedVariants.length} template drafts.`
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

  // Hydrate Studio directly from existing template(s) when Edit is clicked in Templates table
  useEffect(() => {
    if (!isEditMode || !initialTemplates || initialTemplates.length === 0) return;
    let active = true;
    void (async () => {
      try {
        const primary =
          initialTemplates.find((t) => t.id === initialActiveTemplateId) ??
          initialTemplates[0]!;
        let sharedCode = '';
        let bgUrl = primary.originalAssetUrl || primary.previewUrl || '';
        const w = primary.width || 1080;
        const h = primary.height || 1080;

        const restoredPlacements: CategoryPlacement[] = initialTemplates.map((tpl, idx) => {
          let parsed: Record<string, unknown> = {};
          try {
            parsed = JSON.parse(tpl.designJson) as Record<string, unknown>;
          } catch {
            parsed = {};
          }
          if (!sharedCode && typeof parsed.designCode === 'string' && parsed.designCode.trim()) {
            sharedCode = parsed.designCode.trim();
          }
          const bgObj = parsed.background as { type?: string; value?: string } | undefined;
          if (!bgUrl && bgObj?.type === 'image' && bgObj.value) {
            bgUrl = bgObj.value;
          }
          const rawObjs = Array.isArray(parsed.objects)
            ? (parsed.objects as Array<Record<string, unknown>>)
            : [];
          const restoredLayers: WizardTextLayer[] = rawObjs
            .filter((o) => o && (o.type === 'textbox' || o.type === 'text' || typeof o.text === 'string'))
            .map((o, li) => {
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
                id: typeof o.id === 'string' ? o.id : `text-layer-${tpl.id}-${li}`,
                text: textVal,
                left: Number(o.left) || 0,
                top: Number(o.top) || 0,
                width: Math.max(40, Number(o.width) || 240),
                height: hVal,
                origBox: null,
                eraseBg: false,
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
                  ? (o.styleRuns as WizardTextLayer['styleRuns'])
                  : undefined,
                opacity: typeof o.opacity === 'number' ? o.opacity : 1,
                manualWidth: inferredWrapped,
                confidence: 100,
                styleKind: classifyFontPill(fFamily),
                matchedFonts: [],
              };
            });

          const parsedPlacements = Array.isArray(parsed.placements)
            ? (parsed.placements as Array<Record<string, unknown>>)
            : [];
          const pMeta = parsedPlacements[0];
          const subId = tpl.categoryId ?? (typeof pMeta?.categoryId === 'number' ? pMeta.categoryId : null);
          const matchedSub = subId ? categories.find((c) => c.id === subId) : undefined;
          const supId =
            tpl.superCategoryId ??
            (typeof pMeta?.superCategoryId === 'number' ? pMeta.superCategoryId : null) ??
            matchedSub?.superCategoryId ??
            null;
          const matchedSup = supId ? superCategories.find((s) => s.id === supId) : undefined;
          const sec =
            tpl.section ??
            (typeof pMeta?.section === 'string' ? pMeta.section : null) ??
            matchedSup?.section ??
            matchedSub?.section ??
            '';

          return {
            id: `edit-placement-${tpl.id}`,
            title: tpl.title || `Template ${idx + 1}`,
            section: sec || '',
            superCategoryId: supId ? String(supId) : '',
            categoryId: subId ? String(subId) : '',
            layers: restoredLayers,
            refUrl: tpl.previewUrl || bgUrl,
            refFile: null,
            refName: tpl.title,
            existingTemplateId: tpl.id,
            existingPreviewUrl: tpl.previewUrl,
          };
        });

        if (!active) return;
        setNatW(w);
        setNatH(h);
        setDesignCode(sharedCode);
        setTier(primary.tier);
        setPriceDollars((primary.priceCents / 100).toFixed(2));
        setFileName(primary.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'template');
        setExistingBgUrl(bgUrl);
        setCleanBgUrl(bgUrl);
        setReferenceUrl(primary.previewUrl || bgUrl);
        setPlacements(restoredPlacements);
        const initialCollapsed: Record<string, boolean> = {};
        for (const p of restoredPlacements) {
          if (p.section || p.superCategoryId || p.categoryId) {
            initialCollapsed[p.id] = true;
          }
        }
        setCollapsedPlacementIds(initialCollapsed);

        const activePlacementObj =
          restoredPlacements.find((p) => p.existingTemplateId === primary.id) ??
          restoredPlacements[0]!;
        setActivePlacementId(activePlacementObj.id);
        setTitle(activePlacementObj.title);
        setLayers(cloneLayers(activePlacementObj.layers));
        setSelectedLayerId(activePlacementObj.layers[0]?.id ?? null);
        setSelectedLayerIds(
          activePlacementObj.layers[0]?.id ? [activePlacementObj.layers[0].id] : []
        );
        setStep(2);

        if (bgUrl) {
          try {
            const bgImg = await loadHtmlImage(bgUrl);
            if (!active) return;
            setCustomBgImgEl(bgImg);
            setSourceImgEl(bgImg);
          } catch {
            // Preview still displays via existing URL; save gracefully preserves preview if CORS blocks canvas
          }
        }
      } finally {
        if (active) setDraftHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [isEditMode, initialTemplates, initialActiveTemplateId]);

  // Preload every font used by the active template's layers (and styleRuns) so Edit Mode matches pixel-for-pixel
  useEffect(() => {
    if (adminFonts.length === 0 || layers.length === 0) return;
    const families = new Set<string>();
    for (const l of layers) {
      if (l.fontFamily) families.add(l.fontFamily);
      for (const r of l.styleRuns ?? []) {
        if (r.fontFamily) families.add(r.fontFamily);
      }
    }
    for (const fam of families) {
      const match = adminFonts.find((f) => f.family === fam);
      if (match?.fileUrl) {
        void loadRemoteFontPreview(match.family, resolveAdminFontUrl(match.fileUrl));
      }
    }
  }, [adminFonts, layers]);

  // Restore saved editing session on mount (keeps studio & all edits open after page refresh!)
  useEffect(() => {
    if (isEditMode) return;
    let active = true;
    setWizardOpenFlag(true);
    void (async () => {
      try {
        const saved = await loadWizardDraft();
        if (!active || !saved) return;
        let restoredRefFile: File | null = null;
        let restoredRefUrl = '';
        if (saved.refBlob) {
          restoredRefFile = new File(
            [saved.refBlob],
            saved.fileName || 'reference.png',
            { type: saved.refMime || saved.refBlob.type || 'image/png' }
          );
          restoredRefUrl = URL.createObjectURL(saved.refBlob);
          const refImg = await loadHtmlImage(restoredRefUrl);
          if (!active) return;
          setUploadedFile(restoredRefFile);
          setFileName(saved.fileName || restoredRefFile.name);
          setReferenceUrl(restoredRefUrl);
          setSourceImgEl(refImg);
        }
        if (saved.bgBlob) {
          const bgFile = new File(
            [saved.bgBlob],
            saved.customBgName || 'background.png',
            { type: saved.bgMime || saved.bgBlob.type || 'image/png' }
          );
          const localBgUrl = URL.createObjectURL(saved.bgBlob);
          const bgImg = await loadHtmlImage(localBgUrl);
          if (!active) return;
          setCustomBgFile(bgFile);
          setCustomBgName(saved.customBgName || bgFile.name);
          setCustomBgUrl(localBgUrl);
          setCustomBgImgEl(bgImg);
        }
        if (!active) return;
        if (saved.designCode) setDesignCode(saved.designCode);
        if (typeof saved.title === 'string') setTitle(saved.title);
        if (saved.natW > 0) setNatW(saved.natW);
        if (saved.natH > 0) setNatH(saved.natH);
        if (Array.isArray(saved.placements) && saved.placements.length > 0) {
          const restoredPlacements: CategoryPlacement[] = saved.placements.map((p, idx) => {
            if (p.refBlob) {
              const pFile = new File(
                [p.refBlob],
                p.refName || `reference-${idx + 1}.png`,
                { type: p.refMime || p.refBlob.type || 'image/png' }
              );
              const pUrl = URL.createObjectURL(p.refBlob);
              return {
                id: p.id,
                title: p.title,
                section: p.section,
                superCategoryId: p.superCategoryId,
                categoryId: p.categoryId,
                layers: p.layers,
                refUrl: pUrl,
                refFile: pFile,
                refName: p.refName || pFile.name,
              };
            }
            if (idx === 0 && restoredRefUrl) {
              return {
                id: p.id,
                title: p.title,
                section: p.section,
                superCategoryId: p.superCategoryId,
                categoryId: p.categoryId,
                layers: p.layers,
                refUrl: restoredRefUrl,
                refFile: restoredRefFile,
                refName: saved.fileName || restoredRefFile?.name || '',
              };
            }
            return {
              id: p.id,
              title: p.title,
              section: p.section,
              superCategoryId: p.superCategoryId,
              categoryId: p.categoryId,
              layers: p.layers,
              refUrl: '',
              refFile: null,
              refName: '',
            };
          });
          setPlacements(restoredPlacements);
        }
        if (saved.activePlacementId) setActivePlacementId(saved.activePlacementId);
        if (Array.isArray(saved.layers)) setLayers(saved.layers);
        if (Array.isArray(saved.guides)) setGuides(saved.guides);
        if (saved.tier === 'free' || saved.tier === 'premium') setTier(saved.tier);
        if (typeof saved.priceDollars === 'string') setPriceDollars(saved.priceDollars);
        if (typeof saved.showRuler === 'boolean') setShowRuler(saved.showRuler);
        if (saved.collapsedPlacementIds && typeof saved.collapsedPlacementIds === 'object') {
          setCollapsedPlacementIds(saved.collapsedPlacementIds);
        }
        if (saved.refBlob && (saved.step === 2 || saved.step === 3)) {
          setStep(saved.step);
        } else {
          setStep(1);
        }
        setDraftStatusText('Draft restored');
      } catch {
        // ignore restore errors gracefully
      } finally {
        if (active) setDraftHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save every change across Step 1, Step 2, and Step 3 to IndexedDB
  useEffect(() => {
    if (isEditMode) return;
    if (!draftHydrated) return;
    if (!uploadedFile && !customBgFile) return;
    const timer = window.setTimeout(() => {
      const syncedPlacements = placements.map((row, idx) => {
        const nextLayers = row.id === effectiveActiveId ? cloneLayers(layers) : row.layers;
        const hasOwnRef = Boolean(row.refFile && (idx > 0 || row.refFile !== uploadedFile));
        return {
          id: row.id,
          title: row.title,
          section: row.section,
          superCategoryId: row.superCategoryId,
          categoryId: row.categoryId,
          layers: nextLayers,
          refBlob: hasOwnRef ? row.refFile : null,
          refMime: hasOwnRef ? row.refFile?.type || 'image/png' : undefined,
          refName: hasOwnRef ? row.refName || '' : undefined,
        };
      });
      void saveWizardDraft({
        step,
        designCode,
        title,
        fileName,
        refBlob: uploadedFile,
        refMime: uploadedFile?.type || 'image/png',
        customBgName,
        bgBlob: customBgFile,
        bgMime: customBgFile?.type || 'image/png',
        natW,
        natH,
        layers: cloneLayers(layers),
        placements: syncedPlacements,
        activePlacementId: effectiveActiveId,
        guides,
        tier,
        priceDollars,
        showRuler,
        collapsedPlacementIds,
        savedAt: Date.now(),
      }).then(() => {
        setDraftStatusText('Auto-saved');
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [
    draftHydrated,
    step,
    designCode,
    title,
    fileName,
    uploadedFile,
    customBgName,
    customBgFile,
    natW,
    natH,
    layers,
    placements,
    effectiveActiveId,
    guides,
    tier,
    priceDollars,
    showRuler,
    collapsedPlacementIds,
  ]);

  // Cancel automatically saves progress as Draft (never loses your design!)
  const handleCancelWithDraftSave = async () => {
    if (isEditMode) {
      onClose();
      return;
    }
    if (!uploadedFile && !customBgFile) {
      await clearWizardDraft();
      setWizardOpenFlag(false);
      onClose();
      return;
    }

    setCanceling(true);
    setError(null);
    try {
      // Save real Draft template(s) into DB if on Step 2 or Step 3 with a ready background
      if (step >= 2 && cleanBgCanvas && uploadedFile) {
        await handleSave('draft');
        return;
      }

      // On Step 1 (images uploaded, not yet in Studio): keep saved in IndexedDB draft
      await saveWizardDraft({
        step,
        designCode,
        title,
        fileName,
        refBlob: uploadedFile,
        refMime: uploadedFile?.type || 'image/png',
        customBgName,
        bgBlob: customBgFile,
        bgMime: customBgFile?.type || 'image/png',
        natW,
        natH,
        layers: cloneLayers(layers),
        placements: flushActiveIntoPlacements(placements).map((row, idx) => {
          const hasOwnRef = Boolean(row.refFile && (idx > 0 || row.refFile !== uploadedFile));
          return {
            id: row.id,
            title: row.title,
            section: row.section,
            superCategoryId: row.superCategoryId,
            categoryId: row.categoryId,
            layers: row.layers,
            refBlob: hasOwnRef ? row.refFile : null,
            refMime: hasOwnRef ? row.refFile?.type || 'image/png' : undefined,
            refName: hasOwnRef ? row.refName || '' : undefined,
          };
        }),
        activePlacementId: effectiveActiveId,
        guides,
        tier,
        priceDollars,
        showRuler,
        collapsedPlacementIds,
        savedAt: Date.now(),
      });
      setWizardOpenFlag(false);
      await onSaved('Saved to Draft — click Upload Template anytime to continue.');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save draft before closing.'
      );
    } finally {
      setCanceling(false);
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
              <h2 className="text-sm font-bold tracking-tight text-slate-900">
                {isEditMode ? 'Edit Template' : 'Upload Template'}
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                {step === 1
                  ? 'Upload Reference & Background PNGs'
                  : step === 2
                  ? 'Studio Editor · Choose Admin fonts'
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

          {draftStatusText && (uploadedFile || customBgFile) && (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700 lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {draftStatusText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {step > 1 && (
            <button
              type="button"
              disabled={Boolean(saving)}
              onClick={() => {
                setEditingLayerId(null);
                if (step === 3) {
                  setStep(2);
                } else if (isEditMode) {
                  onClose();
                } else {
                  setStep(1);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}

          <button
            type="button"
            disabled={processing || Boolean(saving) || canceling}
            onClick={() => void handleCancelWithDraftSave()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {canceling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {canceling ? 'Saving Draft…' : 'Cancel'}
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
                setPlacements((prev) => flushActiveIntoPlacements(prev));
                setEditingLayerId(null);
                setFontMenuAnchor(null);
                setStep(3);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
            >
              Next{placements.length > 1 ? ` (${placements.length})` : ''}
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
                Draft{placements.length > 1 ? ` (${placements.length})` : ''}
              </button>
              <button
                type="button"
                disabled={Boolean(saving)}
                onClick={() => void handleSave('published')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
              >
                {saving === 'published' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Publish{placements.length > 1 ? ` (${placements.length})` : ''}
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

      {/* STEP 1: Full-Screen Studio Upload Screen (Reference + Optional Background) */}
      {step === 1 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!draggingSlot) setDraggingSlot('both');
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setDraggingSlot(null);
          }}
          onDrop={(e) => handleDropSlot('both', e)}
          className="flex flex-1 flex-col overflow-y-auto px-5 py-5 sm:px-6"
        >
          <div className="flex w-full flex-1 flex-col gap-4">
            {/* Hero Intro */}
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Upload your template artwork
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Select or drop <strong className="text-slate-800">both images together</strong> — we&apos;ll
                auto-place the Reference Image and clean Background Image for you.
              </p>
            </div>

            {/* Combined Upload Bar (2 files at once) */}
            <div
              onClick={() => !processing && bothFileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDraggingSlot('both');
              }}
              onDragLeave={(e) => {
                e.stopPropagation();
                setDraggingSlot(null);
              }}
              onDrop={(e) => handleDropSlot('both', e)}
              className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed px-5 py-3.5 transition ${
                draggingSlot === 'both'
                  ? 'border-indigo-500 bg-indigo-50 ring-4 ring-indigo-500/15'
                  : 'border-indigo-200 bg-white/90 hover:border-indigo-400 hover:bg-indigo-50/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20">
                  <Upload className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">
                    Upload Both Images Together
                  </p>
                  <p className="text-xs text-slate-500">
                    Drop 2 PNG/JPG/WEBP files here or select both at once — auto-sorted into Reference &amp; Background
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {referenceUrl && customBgUrl && (
                  <button
                    type="button"
                    disabled={processing}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSwapImages();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    title="Swap Reference Image and Background Image"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Swap
                  </button>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700">
                  <Upload className="h-3.5 w-3.5" />
                  Select 2 Images
                </span>
              </div>
              <input
                ref={bothFileInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files;
                  if (files && files.length > 0) void handleSelectMultipleFiles(files);
                  e.target.value = '';
                }}
              />
            </div>

            {/* Dual Upload Cards */}
            <div className="grid flex-1 gap-5 md:grid-cols-2">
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
                    className={`relative flex min-h-[360px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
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
                            className="max-h-[min(56vh,520px)] w-auto rounded-lg bg-white object-contain shadow-md ring-1 ring-slate-200"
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
                    className={`relative flex min-h-[360px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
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
                          className="max-h-[min(56vh,520px)] w-auto rounded-lg bg-white object-contain shadow-md ring-1 ring-slate-200"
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
                    title: 'Place & edit text',
                    desc: 'Edit text boxes and choose your Admin fonts',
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
          {/* LEFT SIDEBAR — Search, + Add a text box, Default text styles, Font / Layers tabs (collapsible slide!) */}
          <div className="relative flex shrink-0">
            <aside
              className={`flex h-full shrink-0 flex-col overflow-hidden bg-white transition-[width] duration-200 ease-out ${
                leftSidebarOpen ? 'w-[280px] border-r border-slate-200' : 'w-0 border-r-0'
              }`}
            >
              <div className="flex h-full w-[280px] flex-col">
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
                  {/* Style Filter Pills (hover arrows only, no permanent scrollbar!) */}
                  <HoverArrowPillStrip className="gap-1.5">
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
                  </HoverArrowPillStrip>

                  {/* Full Admin Fonts List */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Admin fonts ({filteredFonts.length})
                    </p>
                    <div
                      className="space-y-0.5"
                      onMouseLeave={() => setHoveredFont(null)}
                    >
                      {filteredFonts.map((font) => {
                        const active = selectedLayer?.fontFamily === font.family;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            disabled={!selectedLayer}
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => {
                              if (!selectedLayer) return;
                              if (font.fileUrl) {
                                void loadRemoteFontPreview(
                                  font.family,
                                  resolveAdminFontUrl(font.fileUrl)
                                );
                              }
                              setHoveredFont({
                                layerId: selectedLayer.id,
                                family: font.family,
                                weight: font.weight || '400',
                                style: font.style === 'italic' ? 'italic' : 'normal',
                              });
                            }}
                            onClick={() => {
                              setHoveredFont(null);
                              applyFontToSelected(font.family, font.weight, font.style);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition disabled:opacity-50 ${
                              active
                                ? 'bg-violet-50 text-violet-900'
                                : 'text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            <LazyFontLabel
                              font={font}
                              className="block truncate text-[16px] leading-tight"
                            />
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
              </div>
            </aside>
            <button
              type="button"
              onClick={() => setLeftSidebarOpen((v) => !v)}
              title={leftSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              aria-label={leftSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              className="absolute -right-4 top-1/2 z-40 flex h-12 w-4 -translate-y-1/2 items-center justify-center rounded-r-lg border border-l-0 border-slate-200 bg-white text-slate-500 shadow-md transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
            >
              {leftSidebarOpen ? (
                <ChevronLeft className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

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
                      updateLayer(selectedLayer.id, {
                        fontSize: selectedLayer.fontSize + 2,
                      })
                    }
                    className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                {/* Text Color */}
                <label
                  onMouseDown={(e) => e.stopPropagation()}
                  className={`flex h-7 w-7 cursor-pointer flex-col items-center justify-center rounded-md hover:bg-slate-100 ${
                    !selectedLayer ? 'pointer-events-none opacity-40' : ''
                  }`}
                  title={
                    selectedLayer && getActiveTextRangeForLayer(selectedLayer)
                      ? 'Text color for highlighted characters'
                      : 'Text color'
                  }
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
                      selectedLayer && applyStyleToTarget(selectedLayer, { fill: e.target.value })
                    }
                  />
                </label>

                <div className="mx-0.5 h-5 w-px bg-slate-200" />

                {/* Bold */}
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
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    selectedLayer &&
                    applyStyleToTarget(selectedLayer, {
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
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    selectedLayer &&
                    applyStyleToTarget(selectedLayer, { underline: !selectedLayer.underline })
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

                {/* Auto Superscript Ordinals (1st, 2nd, 3rd, 4th...) */}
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
                      ? 'bg-violet-100 text-violet-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Superscript ordinals (raises st, nd, rd, th in 1st, 2nd, 3rd, 4th)"
                  aria-label="Superscript ordinals"
                >
                  1<sup className="ml-[1px] text-[7.5px]">st</sup>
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
                  disabled={!selectedLayer && selectedLayerIds.length === 0}
                  onClick={() => deleteSelectedLayers()}
                  className="inline-flex items-center gap-1 rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                  title={
                    selectedLayerIds.length > 1
                      ? `Delete ${selectedLayerIds.length} selected text boxes (Delete)`
                      : 'Delete text box (Delete)'
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {selectedLayerIds.length > 1 && (
                    <span className="rounded bg-red-100 px-1 text-[9.5px] font-bold text-red-700">
                      {selectedLayerIds.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* 3-Column Full-Height Studio: Reference | Category Variants | Editable */}
            <div className="grid min-h-0 flex-1 gap-3 px-4 pb-3 lg:grid-cols-[minmax(0,1fr)_328px_minmax(0,1fr)]">
              {/* Card 1: Reference Image (per-category; Editing Template stays the same!) */}
              <div
                className={`flex min-h-0 flex-col overflow-hidden rounded-xl border bg-white/60 transition ${
                  draggingPlacementRef ? 'border-violet-500 ring-2 ring-violet-300' : 'border-slate-200'
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!draggingPlacementRef) setDraggingPlacementRef(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDraggingPlacementRef(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDraggingPlacementRef(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleSelectPlacementReferenceFile(file);
                }}
              >
                <input
                  ref={placementRefInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleSelectPlacementReferenceFile(file);
                    e.target.value = '';
                  }}
                />
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-2.5 py-1.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="shrink-0 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      1
                    </span>
                    <span className="truncate text-xs font-semibold text-slate-800">
                      Reference
                    </span>
                    {placements.length > 1 && (
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        #{activePlacementIndex + 1}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {activeRefUrl && (
                      <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 text-[10.5px] font-semibold text-slate-700">
                        <button
                          type="button"
                          onClick={() => setRefZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                          className="rounded-l-md px-1.5 py-0.5 hover:bg-slate-200/70"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => setRefZoom(1)}
                          className="min-w-[36px] border-x border-slate-200 px-1 py-0.5 text-center hover:bg-slate-200/70"
                          title="Fit full template (100%)"
                        >
                          {Math.round(refZoom * 100)}%
                        </button>
                        <button
                          type="button"
                          onClick={() => setRefZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                          className="rounded-r-md px-1.5 py-0.5 hover:bg-slate-200/70"
                        >
                          +
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => placementRefInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
                      title={
                        activeRefUrl
                          ? `Replace reference image for ${activePlacementLabel}`
                          : `Upload reference image for ${activePlacementLabel}`
                      }
                    >
                      <Upload className="h-3 w-3" />
                      {activeRefUrl ? 'Replace' : 'Upload'}
                    </button>
                    {!isFirstPlacement && hasCustomPlacementRef && (
                      <button
                        type="button"
                        onClick={() => handleClearPlacementReference()}
                        className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        title={`Remove reference image from ${activePlacementLabel}`}
                        aria-label="Remove reference image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowRuler((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold transition ${
                        showRuler
                          ? 'border-cyan-300 bg-cyan-50 text-cyan-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                      title="Toggle synced rulers on both previews (drag from ruler to add guide lines)"
                    >
                      <Ruler className="h-3 w-3" />
                      Ruler
                    </button>
                    {guides.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setGuides([])}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        title="Clear all synced guide lines"
                      >
                        <X className="h-3 w-3" />
                        {guides.length}
                      </button>
                    )}
                  </div>
                </div>

                <div
                  ref={refViewportRef}
                  className="min-h-0 flex-1 overflow-auto p-2"
                  onClick={() => {
                    setSelectedLayerId(null);
                    setSelectedLayerIds([]);
                    setTextSelectionRange(null);
                    setEditingLayerId(null);
                    closeFontMenuIfUnpinned();
                    setShowSpacingPop(false);
                    setShowOpacityPop(false);
                  }}
                >
                  <div className="flex min-h-full min-w-full items-center justify-center">
                    {activeRefUrl ? (
                      (() => {
                        const rulerPad = showRuler ? 24 : 0;
                        const fit = Math.min(
                          Math.max(0.05, (refViewSize.w - 20 - rulerPad) / Math.max(1, natW)),
                          Math.max(0.05, (refViewSize.h - 20 - rulerPad) / Math.max(1, natH))
                        );
                        const dispW = Math.max(80, Math.round(natW * fit * refZoom));
                        const dispH = Math.max(80, Math.round(natH * fit * refZoom));
                        const refScaleFactor = dispH / Math.max(1, natH);
                        return (
                          <div className="relative shrink-0">
                            {renderRulersAndCorner(dispW, dispH, refScaleFactor, refCanvasBoxRef)}
                            <div
                              ref={refCanvasBoxRef}
                              className="relative shrink-0 bg-white shadow-md"
                              style={{ width: `${dispW}px`, height: `${dispH}px` }}
                            >
                              <div className="h-full w-full overflow-hidden">
                                <img
                                  src={activeRefUrl}
                                  alt={activeRefName || `Reference for ${activePlacementLabel}`}
                                  className="block h-full w-full object-contain select-none"
                                  draggable={false}
                                />
                              </div>
                              {renderSyncedGuides(refCanvasBoxRef)}
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          placementRefInputRef.current?.click();
                        }}
                        className={`flex h-full min-h-[320px] w-full max-w-[380px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                          draggingPlacementRef
                            ? 'border-violet-500 bg-violet-50'
                            : 'border-slate-300 bg-white/80 hover:border-violet-400 hover:bg-violet-50/40'
                        }`}
                      >
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-semibold text-slate-800">
                          Upload Reference Image
                        </p>
                        <p className="mt-1 text-xs font-medium text-violet-700">
                          for {activePlacementLabel}
                        </p>
                        <p className="mt-1.5 max-w-[240px] text-[11px] leading-relaxed text-slate-500">
                          Drag &amp; drop or click to choose a PNG, JPG, or WEBP reference.
                          Template 1&apos;s reference and the editable template stay the same.
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            placementRefInputRef.current?.click();
                          }}
                          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Choose Image
                        </button>
                        {(placements[0]?.refUrl || referenceUrl) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyFirstReferenceToActive();
                            }}
                            className="mt-2.5 text-[11px] font-medium text-slate-500 underline-offset-2 transition hover:text-violet-700 hover:underline"
                          >
                            Use #1 Reference instead
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Middle Column: Multi-Category Variants (same artwork, independent text & category!) */}
              <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-indigo-200/90 bg-white">
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-violet-600" />
                    <span className="text-xs font-semibold text-slate-800">
                      Categories ({placements.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addPlacement}
                    title="Duplicate current text & add another category"
                    className="inline-flex items-center gap-1 rounded-md bg-violet-600 px-2 py-0.5 text-[10.5px] font-semibold text-white shadow-xs transition hover:bg-violet-700"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>

                {/* Shared Auto-Generated Unique Design Code */}
                <div className="shrink-0 border-b border-slate-100 bg-white px-2.5 py-2">
                  <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2">
                    <span className="truncate rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-800">
                      Design Code
                    </span>
                    <div className="flex min-w-0 items-center justify-between gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                      <span className="truncate font-mono text-[11.5px] font-bold tracking-wider text-slate-900">
                        {designCode || 'Auto'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyDesignCode()}
                        title="Copy Design Code"
                        aria-label="Copy Design Code"
                        className="shrink-0 rounded p-0.5 text-slate-400 transition hover:bg-white hover:text-indigo-600"
                      >
                        {codeCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="max-h-[48%] shrink-0 space-y-2 overflow-y-auto p-2">
                  {placements.map((row, idx) => {
                    const isActive = row.id === effectiveActiveId;
                    const availableCategories = row.section
                      ? superCategories.filter((sc) => sc.section === row.section)
                      : superCategories;
                    const availableSubCategories = categories.filter((c) => {
                      if (row.superCategoryId) {
                        return String(c.superCategoryId ?? '') === row.superCategoryId;
                      }
                      if (row.section) {
                        return c.section === row.section;
                      }
                      return true;
                    });
                    const hasSelection = Boolean(
                      row.section || row.superCategoryId || row.categoryId
                    );
                    const isCollapsed = hasSelection && Boolean(collapsedPlacementIds[row.id]);

                    return (
                      <div
                        key={row.id}
                        onClick={() => selectPlacement(row.id)}
                        className={`cursor-pointer rounded-xl border transition ${
                          isCollapsed ? 'px-2.5 py-1.5' : 'p-2.5'
                        } ${
                          isActive
                            ? 'border-violet-500 bg-violet-50/60 ring-2 ring-violet-500/15'
                            : 'border-slate-200 bg-slate-50/50 hover:border-violet-300 hover:bg-white'
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between gap-1.5 ${
                            isCollapsed ? '' : 'mb-2'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-1.5">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                isActive
                                  ? 'bg-violet-600 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span className="relative inline-grid max-w-full min-w-0 items-center">
                              <span
                                aria-hidden="true"
                                className="invisible col-start-1 row-start-1 whitespace-pre border border-transparent pl-1.5 pr-2.5 py-0.5 text-[11px] font-semibold"
                              >
                                {row.title || `Template ${idx + 1}`}
                              </span>
                              <input
                                type="text"
                                size={1}
                                value={row.title}
                                onClick={(e) => {
                                  if (!isActive) selectPlacement(row.id);
                                  e.stopPropagation();
                                }}
                                onChange={(e) =>
                                  updatePlacement(row.id, { title: e.target.value })
                                }
                                placeholder={`Template ${idx + 1}`}
                                aria-label="Template Name"
                                title="Click to edit Template Name"
                                className="col-start-1 row-start-1 w-full min-w-0 rounded-md border border-transparent bg-transparent pl-1.5 pr-2 py-0.5 text-[11px] font-semibold text-slate-800 placeholder:text-slate-400 transition hover:border-slate-300 hover:bg-white focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-violet-200"
                              />
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-0.5">
                            {hasSelection && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCollapsedPlacementIds((prev) => ({
                                    ...prev,
                                    [row.id]: !prev[row.id],
                                  }));
                                }}
                                title={isCollapsed ? 'Open category details' : 'Close category details'}
                                aria-label={isCollapsed ? 'Expand category' : 'Collapse category'}
                                className="rounded p-0.5 text-slate-500 transition hover:bg-violet-100 hover:text-violet-700"
                              >
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform ${
                                    isCollapsed ? '-rotate-90' : ''
                                  }`}
                                />
                              </button>
                            )}
                            {idx === 0 && hasSelection && placements.length === 1 && !isCollapsed && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCollapsedPlacementIds((prev) => ({
                                    ...prev,
                                    [row.id]: false,
                                  }));
                                  updatePlacement(row.id, {
                                    section: '',
                                    superCategoryId: '',
                                    categoryId: '',
                                  });
                                }}
                                className="rounded px-1 py-0.5 text-[10px] font-medium text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                              >
                                Clear
                              </button>
                            )}
                            {placements.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removePlacement(row.id);
                                }}
                                title="Remove this category version"
                                aria-label="Remove this category version"
                                className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {!isCollapsed && (
                        <div
                          className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-2"
                          onClick={(e) => {
                            if (!isActive) selectPlacement(row.id);
                            e.stopPropagation();
                          }}
                        >
                          <label className="truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                            Super Categories
                          </label>
                          <SearchableCategorySelect
                            value={row.section}
                            options={SUPER_CATEGORY_SECTIONS.map((s) => ({
                              value: s.value,
                              label: s.label,
                            }))}
                            onChange={(nextSection) =>
                              updatePlacement(row.id, {
                                section: nextSection,
                                superCategoryId: '',
                                categoryId: '',
                              })
                            }
                            ariaLabel="Super Categories"
                            placeholder="Search..."
                            compact
                          />

                          <label className="truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                            Categories
                          </label>
                          <SearchableCategorySelect
                            value={row.superCategoryId}
                            options={availableCategories.map((sc) => ({
                              value: String(sc.id),
                              label: sc.name,
                              hint: !row.section
                                ? SUPER_CATEGORY_SECTIONS.find((s) => s.value === sc.section)
                                    ?.label
                                : undefined,
                            }))}
                            onChange={(nextSuperId) => {
                              const matchedSuper = superCategories.find(
                                (sc) => String(sc.id) === nextSuperId
                              );
                              updatePlacement(row.id, {
                                section: nextSuperId
                                  ? (matchedSuper?.section ?? row.section)
                                  : row.section,
                                superCategoryId: nextSuperId,
                                categoryId: '',
                              });
                            }}
                            ariaLabel="Categories"
                            placeholder="Search..."
                            compact
                          />

                          <label className="truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                            Sub-Categories
                          </label>
                          <SearchableCategorySelect
                            value={row.categoryId}
                            options={availableSubCategories.map((c) => {
                              const parentSuper = c.superCategoryId
                                ? superCategories.find((sc) => sc.id === c.superCategoryId)
                                : undefined;
                              return {
                                value: String(c.id),
                                label: c.name,
                                hint: !row.superCategoryId ? parentSuper?.name : undefined,
                              };
                            })}
                            onChange={(nextCatId) => {
                              const matchedCat = categories.find(
                                (c) => String(c.id) === nextCatId
                              );
                              const parentSuper = matchedCat?.superCategoryId
                                ? superCategories.find(
                                    (sc) => sc.id === matchedCat.superCategoryId
                                  )
                                : undefined;
                              updatePlacement(row.id, {
                                section: nextCatId
                                  ? (parentSuper?.section ??
                                    matchedCat?.section ??
                                    row.section)
                                  : row.section,
                                superCategoryId: nextCatId
                                  ? matchedCat?.superCategoryId
                                    ? String(matchedCat.superCategoryId)
                                    : row.superCategoryId
                                  : row.superCategoryId,
                                categoryId: nextCatId,
                              });
                            }}
                            ariaLabel="Sub-Categories"
                            placeholder="Search..."
                            compact
                          />
                        </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Docked Admin Fonts Panel (fixed right inside the middle column!) */}
                {(() => {
                  const dockedFonts =
                    menuFontCategory === 'recent'
                      ? recentFonts
                          .map((family) => uniqueAdminFonts.find((f) => f.family === family))
                          .filter((f): f is AdminFontRecord => Boolean(f))
                      : uniqueAdminFonts.filter((font) =>
                          menuFontCategory === 'all'
                            ? true
                            : classifyFontPill(font.family) === menuFontCategory
                        );

                  return (
                    <div
                      ref={dockedFontPanelRef}
                      onClick={(e) => e.stopPropagation()}
                      className={`flex min-h-0 flex-1 flex-col border-t bg-white transition ${
                        fontDockHighlight
                          ? 'border-violet-400 ring-2 ring-inset ring-violet-400/50'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex shrink-0 items-center justify-between gap-1.5 border-b border-slate-100 bg-slate-50/90 px-2.5 py-1.5">
                        <div className="flex items-center gap-1.5">
                          <Type className="h-3.5 w-3.5 text-violet-600" />
                          <span className="text-[11px] font-semibold text-slate-800">
                            Admin fonts
                          </span>
                        </div>
                        {(() => {
                          const activeRange = getActiveTextRangeForLayer(selectedLayer);
                          if (selectedLayer && activeRange) {
                            const snippet = selectedLayer.text
                              .slice(activeRange.start, activeRange.end)
                              .replace(/\s+/g, ' ');
                            return (
                              <button
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => setTextSelectionRange(null)}
                                title="Clear character selection (apply font to whole box instead)"
                                className="inline-flex max-w-[165px] items-center gap-1 rounded bg-indigo-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-indigo-700 transition hover:bg-indigo-200"
                              >
                                <span className="truncate">Only &ldquo;{snippet}&rdquo;</span>
                                <X className="h-2.5 w-2.5 shrink-0" />
                              </button>
                            );
                          }
                          if (selectedLayer) {
                            return (
                              <span className="max-w-[140px] truncate rounded bg-violet-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-violet-700">
                                {selectedLayer.fontFamily}
                              </span>
                            );
                          }
                          return (
                            <span className="text-[9.5px] font-medium text-slate-400">
                              Select a text box
                            </span>
                          );
                        })()}
                      </div>

                      {/* Category Filter Pills (hover arrows only, hidden until mouse hover!) */}
                      <HoverArrowPillStrip className="shrink-0 border-b border-slate-100 bg-white px-2 py-1.5">
                        {(
                          [
                            { id: 'recent', label: 'Recent' },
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
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition focus:outline-none ${
                                active
                                  ? 'border-violet-400 bg-violet-50 text-violet-700'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-800'
                              }`}
                            >
                              {pill.label}
                            </button>
                          );
                        })}
                      </HoverArrowPillStrip>

                      {menuFontCategory === 'recent' && dockedFonts.length > 0 && (
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50/70 px-2.5 py-1">
                          <span className="text-[10px] font-semibold text-slate-500">
                            {dockedFonts.length} recent font{dockedFonts.length === 1 ? '' : 's'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setHoveredFont(null);
                              clearAllRecentFonts();
                            }}
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                            title="Clear all recently used fonts"
                          >
                            <X className="h-3 w-3" />
                            Clear all
                          </button>
                        </div>
                      )}

                      <div
                        className="min-h-0 flex-1 overflow-y-auto p-1.5"
                        onMouseLeave={() => setHoveredFont(null)}
                      >
                        {dockedFonts.length === 0 ? (
                          <p className="px-2 py-4 text-center text-[11px] text-slate-400">
                            {menuFontCategory === 'recent'
                              ? 'No recently used fonts yet.'
                              : 'No Admin fonts in this category.'}
                          </p>
                        ) : (
                          dockedFonts.map((font) => {
                            const active = selectedLayer?.fontFamily === font.family;
                            return (
                              <div
                                key={font.id}
                                className={`group/fontrow flex w-full items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition ${
                                  active
                                    ? 'bg-violet-50 text-violet-900 ring-1 ring-violet-200'
                                    : 'text-slate-800 hover:bg-slate-50'
                                }`}
                                onMouseEnter={() => {
                                  if (font.fileUrl) {
                                    void loadRemoteFontPreview(
                                      font.family,
                                      resolveAdminFontUrl(font.fileUrl)
                                    );
                                  }
                                  if (!selectedLayer) return;
                                  setHoveredFont({
                                    layerId: selectedLayer.id,
                                    family: font.family,
                                    weight: font.weight || '400',
                                    style: font.style === 'italic' ? 'italic' : 'normal',
                                  });
                                }}
                              >
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    if (!selectedLayer) return;
                                    if (font.fileUrl) {
                                      void loadRemoteFontPreview(
                                        font.family,
                                        resolveAdminFontUrl(font.fileUrl)
                                      );
                                    }
                                    setHoveredFont(null);
                                    recordRecentFont(font.family);
                                    applyStyleToTarget(selectedLayer, {
                                      fontFamily: font.family,
                                      fontWeight: font.weight || '400',
                                      fontStyle: font.style === 'italic' ? 'italic' : 'normal',
                                    });
                                  }}
                                  className="min-w-0 flex-1 text-left focus:outline-none"
                                >
                                  <LazyFontLabel
                                    font={font}
                                    className="block truncate text-[16px] leading-tight"
                                  />
                                  <p className="truncate text-[9.5px] text-slate-400">
                                    {STYLE_LABELS[classifyFontPill(font.family)]}
                                  </p>
                                </button>
                                <div className="flex shrink-0 items-center gap-1">
                                  {active && <Check className="h-3.5 w-3.5 text-violet-600" />}
                                  {menuFontCategory === 'recent' && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setHoveredFont(null);
                                        removeRecentFont(font.family);
                                      }}
                                      title={`Remove ${font.family} from Recent`}
                                      aria-label={`Remove ${font.family} from Recent`}
                                      className="rounded p-0.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 px-2.5 py-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSideTab('font');
                            window.setTimeout(() => fontSearchInputRef.current?.focus(), 20);
                          }}
                          className="w-full text-center text-[10.5px] font-semibold text-violet-700 hover:text-violet-900"
                        >
                          Browse all {uniqueAdminFonts.length} Admin fonts →
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Card 2: Editable Preview (Clean Background + Inline Editable Text Boxes) */}
              <div className="relative flex min-h-0 flex-col overflow-hidden rounded-xl border border-violet-200 bg-white/60">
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
                      title="Toggle synced rulers on both previews (drag from ruler to add guide lines)"
                    >
                      <Ruler className="h-3 w-3" />
                      Ruler
                    </button>
                    {guides.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setGuides([])}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        title="Clear all synced guide lines"
                      >
                        <X className="h-3 w-3" />
                        Clear ({guides.length})
                      </button>
                    )}
                    <label
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10.5px] font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
                      title="Replace background image without changing any text layers"
                    >
                      <Upload className="h-3 w-3" />
                      Replace BG
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleSelectBackgroundFile(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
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
                    setSelectedLayerId(null);
                    setSelectedLayerIds([]);
                    setTextSelectionRange(null);
                    setEditingLayerId(null);
                    closeFontMenuIfUnpinned();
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

                      return (
                        <div className="relative shrink-0">
                          {renderRulersAndCorner(dispW, dispH, scaleFactor, preview2BoxRef)}

                          <div
                            ref={preview2BoxRef}
                            className="relative shrink-0 bg-white shadow-md"
                            style={{ width: `${dispW}px`, height: `${dispH}px` }}
                          >
                            {renderSyncedGuides(preview2BoxRef)}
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

                            {/* Figma-style razor-sharp alignment snap hairlines (zero clutter over artwork!) */}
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
                                aria-hidden="true"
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
                                aria-hidden="true"
                              >
                                <span className="absolute -left-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-rose-500" />
                                <span className="absolute -right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-rose-500" />
                              </div>
                            ))}

                            {/* Clipped text layer: hides any glyphs overflowing outside the template page boundary! */}
                            {preview2Mode === 'composed' && (
                              <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                                {layers.map((layer) => {
                                  const isEditing = layer.id === editingLayerId;
                                  if (isEditing) return null;
                                  const activeRange = getActiveTextRangeForLayer(layer);
                                  const hoverSpec =
                                    hoveredFont && hoveredFont.layerId === layer.id
                                      ? hoveredFont
                                      : null;
                                  const previewFontFamily = hoverSpec?.family ?? layer.fontFamily;
                                  const previewFontWeight = hoverSpec?.weight ?? layer.fontWeight;
                                  const previewFontStyle = hoverSpec?.style ?? layer.fontStyle;
                                  const scaledFontPx = Math.max(6, layer.fontSize * scaleFactor);
                                  const scaledSpacing = (layer.letterSpacing ?? 0) * scaleFactor;
                                  return (
                                    <div
                                      key={`txt-${layer.id}`}
                                      className={`absolute leading-[1.15] ${
                                        layer.manualWidth
                                          ? 'whitespace-pre-wrap break-words'
                                          : 'whitespace-pre'
                                      }`}
                                      style={{
                                        left: `${(layer.left / natW) * 100}%`,
                                        top: `${(layer.top / natH) * 100}%`,
                                        width: `${(layer.width / natW) * 100}%`,
                                        color: layer.fill,
                                        opacity: layer.opacity ?? 1,
                                        fontFamily: `"${previewFontFamily}", sans-serif`,
                                        fontWeight: Number(previewFontWeight) || 400,
                                        fontStyle: previewFontStyle,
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
                                                ...(activeRange ?? {}),
                                              }
                                            : null,
                                        })}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Interactive hit boxes, borders, handles & inline editor (stay accessible even outside page border!) */}
                            {preview2Mode === 'composed' &&
                              layers.map((layer) => {
                                const isPrimarySelected = layer.id === selectedLayerId;
                                const isSelected =
                                  isPrimarySelected || selectedLayerIds.includes(layer.id);
                                const isMultiSelected = selectedLayerIds.length > 1;
                                const isEditing = layer.id === editingLayerId;
                                const activeRange = getActiveTextRangeForLayer(layer);
                                const hoverSpec =
                                  hoveredFont &&
                                  hoveredFont.layerId === layer.id &&
                                  (!isEditing || Boolean(activeRange))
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
                                      closeFontMenuIfUnpinned();
                                      setSelectedLayerId(layer.id);
                                      setSelectedLayerIds([layer.id]);
                                      setEditingLayerId(layer.id);
                                    }}
                                    className={`absolute leading-[1.15] ${
                                      isEditing ? 'cursor-text' : 'cursor-move select-none'
                                    } ${
                                      layer.manualWidth
                                        ? 'whitespace-pre-wrap break-words'
                                        : 'whitespace-pre'
                                    } ${
                                      isSelected
                                        ? isPrimarySelected
                                          ? 'z-30 rounded-sm border border-violet-600 ring-1 ring-violet-400/50'
                                          : 'z-20 rounded-sm border border-violet-500 bg-violet-500/5 ring-1 ring-violet-300/60'
                                        : snapGuides.targetIds.includes(layer.id)
                                          ? 'z-20 rounded-sm border border-rose-500/75 ring-1 ring-rose-400/25'
                                          : 'z-10 border border-transparent hover:border-dashed hover:border-violet-400'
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
                                    title="Drag to move · Shift+Click to multi-select · Delete key removes selected · Double-click to edit"
                                  >
                                    {isSelected && isPrimarySelected && !isMultiSelected && !isEditing && (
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
                                        {/* Full-height clickable Left & Right border lines + pill handles (click = tight-fit both sides, drag = resize width) */}
                                        <div
                                          onPointerDown={(e) => handleResizePointerDown(e, layer, 'w')}
                                          onPointerMove={handleResizePointerMove}
                                          onPointerUp={handleResizePointerUp}
                                          onClick={(e) => e.stopPropagation()}
                                          title="Click to fit box tightly to text · Drag to resize width"
                                          className="group/edgew absolute -left-1.5 inset-y-0 z-35 flex w-3 cursor-ew-resize items-center justify-center"
                                        >
                                          <span className="h-4 w-1.5 rounded-full border border-violet-600 bg-white shadow-xs transition-transform group-hover/edgew:scale-110 group-hover/edgew:bg-violet-50" />
                                        </div>
                                        <div
                                          onPointerDown={(e) => handleResizePointerDown(e, layer, 'e')}
                                          onPointerMove={handleResizePointerMove}
                                          onPointerUp={handleResizePointerUp}
                                          onClick={(e) => e.stopPropagation()}
                                          title="Click to fit box tightly to text · Drag to resize width"
                                          className="group/edgee absolute -right-1.5 inset-y-0 z-35 flex w-3 cursor-ew-resize items-center justify-center"
                                        >
                                          <span className="h-4 w-1.5 rounded-full border border-violet-600 bg-white shadow-xs transition-transform group-hover/edgee:scale-110 group-hover/edgee:bg-violet-50" />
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
                                            styleRuns:
                                              shiftedRuns.length > 0 ? shiftedRuns : undefined,
                                          });
                                        }}
                                        onSelect={(e) => {
                                          const el = e.currentTarget;
                                          const s = el.selectionStart ?? 0;
                                          const en = el.selectionEnd ?? 0;
                                          if (en > s) {
                                            setTextSelectionRange({
                                              layerId: layer.id,
                                              start: s,
                                              end: en,
                                            });
                                          }
                                        }}
                                        onMouseUp={(e) => {
                                          const el = e.currentTarget;
                                          const s = el.selectionStart ?? 0;
                                          const en = el.selectionEnd ?? 0;
                                          if (en > s) {
                                            setTextSelectionRange({
                                              layerId: layer.id,
                                              start: s,
                                              end: en,
                                            });
                                          } else if (textSelectionRange?.layerId === layer.id) {
                                            setTextSelectionRange(null);
                                          }
                                        }}
                                        onKeyUp={(e) => {
                                          const el = e.currentTarget;
                                          const s = el.selectionStart ?? 0;
                                          const en = el.selectionEnd ?? 0;
                                          if (en > s) {
                                            setTextSelectionRange({
                                              layerId: layer.id,
                                              start: s,
                                              end: en,
                                            });
                                          }
                                        }}
                                        onBlur={() => setEditingLayerId(null)}
                                        onKeyDown={(e) => {
                                          e.stopPropagation();
                                          if (e.key === 'Escape') {
                                            e.preventDefault();
                                            setEditingLayerId(null);
                                          }
                                          // Enter inserts a real newline and moves cursor down!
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
                                        className="block resize-none overflow-hidden bg-white/75 p-0 outline-none"
                                      />
                                      {hoverSpec && activeRange && (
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
                                              start: activeRange.start,
                                              end: activeRange.end,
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
                      );
                    })()}
                  </div>
                </div>

                {/* Sleek frosted dark-glass alignment HUD pill (only visible while snapping — never covers artwork!) */}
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
              </div>
            </div>
          </main>
        </div>
      )}

      {/* STEP 3: Left = Multi-Category Variants + Tier | Right = Active Variant Preview */}
      {step === 3 && (
        <div className="flex flex-1 items-start justify-center overflow-y-auto p-6">
          <div className="my-auto grid w-full max-w-6xl gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-12">
            {/* Left: All Category Variants + Tier */}
            <div className="space-y-4 lg:col-span-6">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">
                <div>
                  <span className="block text-xs font-semibold text-indigo-900">
                    Design Code
                  </span>
                  <p className="text-[11px] text-indigo-700/80">
                    Auto-generated unique ID shared across all versions of this artwork.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 shadow-2xs">
                  <span className="font-mono text-sm font-bold tracking-wider text-slate-900">
                    {designCode || 'Auto'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyDesignCode()}
                    title="Copy Design Code"
                    aria-label="Copy Design Code"
                    className="rounded p-0.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {codeCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Publish Categories ({placements.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Click any card to preview its design on the right. Each card publishes as its own template sharing the clean background.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addPlacement}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
                  title="Add another category variant"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Category
                </button>
              </div>

              <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-0.5">
                {placements.map((row, idx) => {
                  const isActive = row.id === effectiveActiveId;
                  const availableCategories = row.section
                    ? superCategories.filter((sc) => sc.section === row.section)
                    : superCategories;
                  const availableSubCategories = categories.filter((c) => {
                    if (row.superCategoryId) {
                      return String(c.superCategoryId ?? '') === row.superCategoryId;
                    }
                    if (row.section) {
                      return c.section === row.section;
                    }
                    return true;
                  });
                  const hasSelection = Boolean(
                    row.section || row.superCategoryId || row.categoryId
                  );

                  return (
                    <div
                      key={row.id}
                      onClick={() => selectPlacement(row.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition ${
                        isActive
                          ? 'border-violet-500 bg-violet-50/50 ring-2 ring-violet-500/15'
                          : 'border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-white'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              isActive
                                ? 'bg-violet-600 text-white'
                                : 'bg-slate-200/90 text-slate-700'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="relative inline-grid max-w-full min-w-0 items-center">
                            <span
                              aria-hidden="true"
                              className="invisible col-start-1 row-start-1 whitespace-pre border border-transparent pl-1.5 pr-2.5 py-0.5 text-xs font-semibold"
                            >
                              {row.title || `Template ${idx + 1}`}
                            </span>
                            <input
                              type="text"
                              size={1}
                              value={row.title}
                              onClick={(e) => {
                                if (!isActive) selectPlacement(row.id);
                                e.stopPropagation();
                              }}
                              onChange={(e) =>
                                updatePlacement(row.id, { title: e.target.value })
                              }
                              placeholder={`Template ${idx + 1}`}
                              aria-label="Template Name"
                              title="Click to edit Template Name"
                              className="col-start-1 row-start-1 w-full min-w-0 rounded-md border border-transparent bg-transparent pl-1.5 pr-2 py-0.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 transition hover:border-slate-300 hover:bg-white focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-violet-200"
                            />
                          </span>
                          {isActive && (
                            <span className="shrink-0 rounded bg-violet-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-violet-700">
                              Previewing
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {placements.length === 1 && hasSelection && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                updatePlacement(row.id, {
                                  section: '',
                                  superCategoryId: '',
                                  categoryId: '',
                                });
                              }}
                              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-700"
                            >
                              Clear
                            </button>
                          )}
                          {placements.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removePlacement(row.id);
                              }}
                              aria-label="Remove category variant"
                              title="Remove category variant"
                              className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div
                        className="space-y-2"
                        onClick={(e) => {
                          if (!isActive) selectPlacement(row.id);
                          e.stopPropagation();
                        }}
                      >
                        <div className="grid gap-2 sm:grid-cols-3">
                          <SearchableCategorySelect
                            value={row.section}
                            options={SUPER_CATEGORY_SECTIONS.map((s) => ({
                              value: s.value,
                              label: s.label,
                            }))}
                            onChange={(nextSection) =>
                              updatePlacement(row.id, {
                                section: nextSection,
                                superCategoryId: '',
                                categoryId: '',
                              })
                            }
                            ariaLabel="Super Category"
                            placeholder="Super Category..."
                          />

                          <SearchableCategorySelect
                            value={row.superCategoryId}
                            options={availableCategories.map((sc) => ({
                              value: String(sc.id),
                              label: sc.name,
                              hint: !row.section
                                ? SUPER_CATEGORY_SECTIONS.find((s) => s.value === sc.section)
                                    ?.label
                                : undefined,
                            }))}
                            onChange={(nextSuperId) => {
                              const matchedSuper = superCategories.find(
                                (sc) => String(sc.id) === nextSuperId
                              );
                              updatePlacement(row.id, {
                                section: nextSuperId
                                  ? (matchedSuper?.section ?? row.section)
                                  : row.section,
                                superCategoryId: nextSuperId,
                                categoryId: '',
                              });
                            }}
                            ariaLabel="Category"
                            placeholder="Category..."
                          />

                          <SearchableCategorySelect
                            value={row.categoryId}
                            options={availableSubCategories.map((c) => {
                              const parentSuper = c.superCategoryId
                                ? superCategories.find((sc) => sc.id === c.superCategoryId)
                                : undefined;
                              return {
                                value: String(c.id),
                                label: c.name,
                                hint: !row.superCategoryId ? parentSuper?.name : undefined,
                              };
                            })}
                            onChange={(nextCatId) => {
                              const matchedCat = categories.find(
                                (c) => String(c.id) === nextCatId
                              );
                              const parentSuper = matchedCat?.superCategoryId
                                ? superCategories.find(
                                    (sc) => sc.id === matchedCat.superCategoryId
                                  )
                                : undefined;
                              updatePlacement(row.id, {
                                section: nextCatId
                                  ? (parentSuper?.section ??
                                    matchedCat?.section ??
                                    row.section)
                                  : row.section,
                                superCategoryId: nextCatId
                                  ? matchedCat?.superCategoryId
                                    ? String(matchedCat.superCategoryId)
                                    : row.superCategoryId
                                  : row.superCategoryId,
                                categoryId: nextCatId,
                              });
                            }}
                            ariaLabel="Sub-Category"
                            placeholder="Sub-Category..."
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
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
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-100 p-4 lg:col-span-6">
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
                        layer.manualWidth
                          ? 'whitespace-pre-wrap break-words'
                          : 'whitespace-pre'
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
                        letterSpacing: `${(layer.letterSpacing ?? 0) * scaleFactor}px`,
                        fontSize: `${Math.max(6, layer.fontSize * scaleFactor)}px`,
                      }}
                    >
                      {renderStyledLayerContent(layer)}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

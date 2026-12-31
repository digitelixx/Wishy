import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  Download,
  FileDown,
  Maximize2,
  Palette,
  Printer,
  Share2,
  Sparkles,
  Type,
  Wand2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  findWeddingVectorTemplate,
  type WeddingVectorTemplate,
} from '../data/weddingVectorTemplates';
import {
  TrendingFrameCard,
  type TrendingFrameSpec,
} from './ExploreTrendingSection';
import { Header, WishyLogo, type Currency } from './Header';
import { WeddingVectorThumbnail } from './WeddingVectorThumbnail';

interface PublicTemplateDetail {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryId?: number | null;
  categoryName: string | null;
  superCategoryName?: string | null;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : (
      (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
        ?.PUBLIC_API_URL ?? 'http://localhost:8787'
    ).replace(/\/+$/, '');

const COLOR_THEMES = [
  { name: 'Royal Navy', bg: '#0e192b', border: '#d8b66c', text: '#f2d59b', accent: '#dfb663' },
  { name: 'Ivory Gold', bg: '#faf4e8', border: '#dfcaa0', text: '#0e1726', accent: '#c59a42' },
  { name: 'Burgundy', bg: '#6e1f2f', border: '#e2bc78', text: '#fdf1dc', accent: '#f2d59b' },
  { name: 'Emerald', bg: '#163d2d', border: '#d8b66c', text: '#f2d59b', accent: '#dfb663' },
  { name: 'Blush Rose', bg: '#f9f1ef', border: '#e6cfc9', text: '#7d3a34', accent: '#c59a42' },
];

function formatPrice(
  tier: 'free' | 'premium',
  priceCents: number,
  currency: Currency
): string {
  if (tier === 'free' || priceCents <= 0) return 'Free';
  if (currency === 'INR') {
    const inr = Math.max(49, Math.round((priceCents / 100) * 84));
    return `₹${inr}`;
  }
  return `$${(priceCents / 100).toFixed(2)}`;
}

export function TemplatePreviewApp() {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveTemplate, setLiveTemplate] = useState<PublicTemplateDetail | null>(
    null
  );
  const [relatedTemplates, setRelatedTemplates] = useState<PublicTemplateDetail[]>([]);
  const [vectorTemplate, setVectorTemplate] =
    useState<WeddingVectorTemplate | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedThemeIdx, setSelectedThemeIdx] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [params, setParams] = useState<{
    templateId: string | null;
    title: string;
    eyebrow: string;
    subtitle: string;
    category: string;
    bg: string;
    border: string;
    textColor: string;
    accentColor: string;
    symbol: string;
    fontStyle: 'serif' | 'italic' | 'sans';
  }>({
    templateId: null,
    title: 'Royal Invitation',
    eyebrow: 'Signature',
    subtitle: 'Customizable Design',
    category: 'Wedding',
    bg: '#0e192b',
    border: '#d8b66c',
    textColor: '#f2d59b',
    accentColor: '#dfb663',
    symbol: '✦',
    fontStyle: 'serif',
  });

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const tplId = sp.get('templateId');
    const vectorId = sp.get('vectorId');
    const title = sp.get('title') ?? 'Royal Invitation';
    const eyebrow = sp.get('eyebrow') ?? 'Signature';
    const subtitle = sp.get('subtitle') ?? 'Customizable Design';
    const category = sp.get('category') ?? eyebrow;
    const rawStyle = sp.get('fontStyle');
    const fontStyle: 'serif' | 'italic' | 'sans' =
      rawStyle === 'italic' || rawStyle === 'sans' ? rawStyle : 'serif';

    const matchedVector = findWeddingVectorTemplate(vectorId);
    if (matchedVector) {
      setVectorTemplate(matchedVector);
    }

    setParams({
      templateId: tplId,
      title: matchedVector?.title ?? title,
      eyebrow: matchedVector?.subCategory ?? eyebrow,
      subtitle: matchedVector?.subtitle ?? subtitle,
      category: matchedVector
        ? matchedVector.id === 'childrens-day-party' ||
          matchedVector.id === 'childrens-day-play'
          ? 'Birthday'
          : 'Wedding'
        : category,
      bg: matchedVector?.backgroundColor ?? sp.get('bg') ?? '#0e192b',
      border: sp.get('border') ?? '#d8b66c',
      textColor: sp.get('textColor') ?? '#f2d59b',
      accentColor: sp.get('accentColor') ?? '#dfb663',
      symbol: sp.get('symbol') ?? '✦',
      fontStyle,
    });

    try {
      const savedList = JSON.parse(
        localStorage.getItem('wishy_saved_templates') ?? '[]'
      ) as string[];
      setSaved(
        savedList.includes(
          matchedVector
            ? `vec-${matchedVector.id}`
            : tplId
              ? `tpl-${tplId}`
              : title
        )
      );
    } catch {
      // ignore storage errors
    }

    if (tplId && !matchedVector) {
      setLoading(true);
      fetch(`${API_BASE}/api/public/templates/${tplId}`)
        .then((r) => r.json())
        .then((json: { success: boolean; data?: PublicTemplateDetail }) => {
          if (json.success && json.data) {
            const cur = json.data;
            setLiveTemplate(cur);
            const linked = findWeddingVectorTemplate(cur.slug);
            if (linked) {
              setVectorTemplate(linked);
            }
            // Fetch sibling designs from the same sub-category
            if (cur.categoryName) {
              fetch(`${API_BASE}/api/public/templates`)
                .then((rr) => (rr.ok ? rr.json() : null))
                .then((listJson: { data?: PublicTemplateDetail[] } | null) => {
                  const all = Array.isArray(listJson?.data) ? listJson.data : [];
                  const targetCat = cur.categoryName?.trim().toLowerCase();
                  const siblings = all
                    .filter(
                      (item) =>
                        item.id !== cur.id &&
                        item.categoryName?.trim().toLowerCase() === targetCat &&
                        Boolean(item.previewUrl)
                    )
                    .slice(0, 4);
                  setRelatedTemplates(siblings);
                })
                .catch(() => {});
            }
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const activeSpec = useMemo<TrendingFrameSpec>(() => {
    const theme =
      selectedThemeIdx !== null ? COLOR_THEMES[selectedThemeIdx] : null;
    return {
      eyebrow: liveTemplate?.categoryName ?? params.eyebrow,
      title: liveTemplate?.title ?? params.title,
      subtitle: liveTemplate?.description || params.subtitle,
      bg: theme?.bg ?? params.bg,
      border: theme?.border ?? params.border,
      textColor: theme?.text ?? params.textColor,
      accentColor: theme?.accent ?? params.accentColor,
      symbol: params.symbol,
      fontStyle: params.fontStyle,
    };
  }, [liveTemplate, params, selectedThemeIdx]);

  const activeTitle = vectorTemplate?.title ?? liveTemplate?.title ?? params.title;
  const activeCategory = vectorTemplate
    ? vectorTemplate.id === 'childrens-day-party' ||
      vectorTemplate.id === 'childrens-day-play'
      ? 'Birthday'
      : 'Wedding'
    : (liveTemplate?.categoryName ??
      liveTemplate?.superCategoryName ??
      params.category);

  const dimsW = vectorTemplate?.width ?? liveTemplate?.width ?? 1080;
  const dimsH = vectorTemplate?.height ?? liveTemplate?.height ?? 1440;
  const priceLabel = liveTemplate
    ? formatPrice(liveTemplate.tier, liveTemplate.priceCents, currency)
    : 'Free';
  const showColorSwatches = Boolean(vectorTemplate) || !liveTemplate?.previewUrl || imgFailed;

  const editorHref = useMemo(() => {
    if (vectorTemplate) return `/editor?vectorId=${vectorTemplate.id}`;
    if (liveTemplate) return `/editor?templateId=${liveTemplate.id}`;
    const qs = new URLSearchParams({
      title: activeSpec.title,
      eyebrow: activeSpec.eyebrow,
      subtitle: activeSpec.subtitle,
      bg: activeSpec.bg,
      border: activeSpec.border,
      textColor: activeSpec.textColor,
      accentColor: activeSpec.accentColor,
      symbol: activeSpec.symbol,
      fontStyle: activeSpec.fontStyle,
    });
    return `/editor?${qs.toString()}`;
  }, [vectorTemplate, liveTemplate, activeSpec]);

  const ownDesignHref = useMemo(() => {
    if (vectorTemplate || liveTemplate) {
      const sep = editorHref.includes('?') ? '&' : '?';
      return `${editorHref}${sep}panel=frames`;
    }
    const qs = new URLSearchParams({
      mode: 'own',
      title: `${activeTitle} (My Design)`,
      category: activeCategory,
      bg: activeSpec.bg,
      border: activeSpec.border,
      textColor: activeSpec.textColor,
      accentColor: activeSpec.accentColor,
      width: '560',
      height: '780',
    });
    return `/editor?${qs.toString()}`;
  }, [vectorTemplate, liveTemplate, editorHref, activeTitle, activeCategory, activeSpec]);

  const handleToggleSave = async () => {
    const key = params.templateId ? `tpl-${params.templateId}` : activeTitle;
    try {
      const savedList = JSON.parse(
        localStorage.getItem('wishy_saved_templates') ?? '[]'
      ) as string[];
      const isNowSaved = !savedList.includes(key);
      const next = isNowSaved
        ? [...savedList, key]
        : savedList.filter((item) => item !== key);
      localStorage.setItem('wishy_saved_templates', JSON.stringify(next));
      setSaved(isNowSaved);

      const token = localStorage.getItem('wishy_customer_token');
      if (isNowSaved && token) {
        const apiBase =
          (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
            ?.PUBLIC_API_URL ?? 'http://localhost:8787';
        await fetch(`${apiBase}/api/designs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            templateId: Number(params.templateId) || 1,
            title: activeTitle || 'Saved Template',
            designJson: JSON.stringify({
              vectorId: params.vectorId ?? null,
              templateId: params.templateId ?? null,
              title: activeTitle,
            }),
            previewUrl: liveTemplate?.previewImageUrl ?? null,
          }),
        });
      }
    } catch {
      setSaved((prev) => !prev);
    }
  };

  const handleShare = () => {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/templates';
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col bg-[#faf9f6] text-[#0e1726]"
      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
    >
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchClick={() =>
          document.getElementById('header-template-search')?.focus()
        }
        onCategoryJump={() => {
          window.location.href = '/templates';
        }}
        onSelectOccasion={(label) => {
          window.location.href = `/templates?q=${encodeURIComponent(label)}`;
        }}
        activePage="templates"
      />

      <main className="flex-1 pb-16 pt-5 lg:pb-20 lg:pt-7">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
          {/* Top navigation strip: Back button + Breadcrumbs */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e5dfd3] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0e1726] shadow-xs transition hover:border-[#0e1726]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <nav
                className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-slate-500"
                aria-label="Breadcrumb"
              >
                <a href="/" className="transition hover:text-[#0e1726]">
                  Home
                </a>
                <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                <a href="/templates" className="transition hover:text-[#0e1726]">
                  Templates
                </a>
                <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                <a
                  href={`/templates?q=${encodeURIComponent(activeCategory)}`}
                  className="transition hover:text-[#0e1726]"
                >
                  {activeCategory}
                </a>
                <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                <span className="max-w-[220px] truncate font-semibold text-[#0e1726] sm:max-w-[340px]">
                  {activeTitle}
                </span>
              </nav>
            </div>
          </div>

          {/* Editorial Studio Showcase Split */}
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            {/* LEFT: Clean Modern Gallery Stage */}
            <section className="lg:col-span-7">
              <div
                className="relative flex flex-col items-center justify-center overflow-hidden rounded-[28px] border border-[#eae3d6] px-6 pb-8 pt-14 sm:px-12 sm:pb-10 sm:pt-16"
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, #ffffff 0%, #f7f3eb 58%, #ede5d8 100%)',
                }}
              >
                {/* Delicate architectural dot grid */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.28]"
                  style={{
                    backgroundImage:
                      'radial-gradient(#b5a78e 0.85px, transparent 0.85px)',
                    backgroundSize: '22px 22px',
                  }}
                  aria-hidden="true"
                />

                {/* Top-right floating glass icon actions */}
                <div className="absolute right-4 top-4 z-20 flex items-center gap-2 sm:right-5 sm:top-5">
                  <button
                    type="button"
                    onClick={handleShare}
                    title="Copy link"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-3.5 text-[12px] font-semibold text-[#0e1726] shadow-sm backdrop-blur-md transition hover:border-[#d7c6a5] hover:bg-white"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSave}
                    title={saved ? 'Remove from saved' : 'Save template'}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold shadow-sm backdrop-blur-md transition ${
                      saved
                        ? 'border-[#0e1726] bg-[#0e1726] text-white'
                        : 'border-white/80 bg-white/85 text-[#0e1726] hover:border-[#d7c6a5] hover:bg-white'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                    <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
                  </button>

                  {liveTemplate?.previewUrl && !imgFailed && (
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      title="Expand preview"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/85 text-[#0e1726] shadow-sm backdrop-blur-md transition hover:border-[#d7c6a5] hover:bg-white"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Crisp Hero Card (exact aspect ratio, zero fake tilted back-card!) */}
                {loading ? (
                  <div className="relative z-10 aspect-[3/4] w-full max-w-[390px] animate-pulse rounded-[14px] bg-white/75 shadow-lg" />
                ) : (
                  <div
                    className="group relative z-10 w-full max-w-[400px] overflow-hidden rounded-[12px] bg-white ring-1 ring-[#0e1726]/[0.08] transition-transform duration-300 hover:-translate-y-1"
                    style={{
                      aspectRatio: `${dimsW} / ${dimsH}`,
                      boxShadow:
                        '0 34px 70px -24px rgba(14, 23, 38, 0.28), 0 12px 24px -12px rgba(14, 23, 38, 0.14)',
                    }}
                  >
                    {vectorTemplate ? (
                      <WeddingVectorThumbnail
                        template={vectorTemplate}
                        overrideBg={
                          selectedThemeIdx !== null
                            ? COLOR_THEMES[selectedThemeIdx].bg
                            : undefined
                        }
                        showBadge={false}
                        onClick={() => {
                          window.location.href = editorHref;
                        }}
                        className="h-full w-full rounded-none border-0 shadow-none hover:translate-y-0"
                      />
                    ) : liveTemplate?.previewUrl && !imgFailed ? (
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        className="block h-full w-full cursor-zoom-in"
                        aria-label={`Zoom preview of ${activeTitle}`}
                      >
                        <img
                          src={liveTemplate.previewUrl}
                          alt={activeTitle}
                          onError={() => setImgFailed(true)}
                          className="h-full w-full object-contain"
                        />
                      </button>
                    ) : (
                      <TrendingFrameCard
                        spec={activeSpec}
                        onClick={() => {
                          window.location.href = editorHref;
                        }}
                      />
                    )}
                  </div>
                )}

                {/* Subtle bottom studio metadata strip */}
                <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11.5px] font-medium text-[#5c5548]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#b98e3b]" />
                    {dimsW} × {dimsH} px
                  </span>
                  <span className="text-[#c9beab]">•</span>
                  <span>Print &amp; WhatsApp Ready</span>
                  <span className="text-[#c9beab]">•</span>
                  <span>100% Editable Text &amp; Colors</span>
                </div>
              </div>
            </section>

            {/* RIGHT: Streamlined Luxury Details & Action Panel */}
            <aside className="lg:sticky lg:top-24 lg:col-span-5">
              <div className="rounded-[24px] border border-[#eae4d9] bg-white p-6 shadow-[0_18px_48px_-32px_rgba(14,23,38,0.22)] sm:p-8">
                {/* Category pill + price badge */}
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`/templates?q=${encodeURIComponent(activeCategory)}`}
                    className="inline-flex items-center rounded-full border border-[#e7decb] bg-[#faf6ee] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#8c641c] transition hover:border-[#b98e3b]"
                  >
                    {activeCategory}
                  </a>
                  <span
                    className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${
                      priceLabel === 'Free'
                        ? 'bg-[#eaf6ef] text-[#18603a]'
                        : 'bg-[#fdf4df] text-[#8c641c]'
                    }`}
                  >
                    {priceLabel}
                  </span>
                </div>

                {/* Title & lead */}
                <h1
                  className="mt-4 text-balance text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0e1726] sm:text-[34px]"
                  style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                >
                  {activeTitle}
                </h1>
                <p className="mt-2.5 text-[14px] leading-relaxed text-slate-500">
                  {liveTemplate?.description ||
                    `Personalize every line, font, and color in seconds. Download crisp print-ready PNG, JPG, or PDF files instantly.`}
                </p>

                {/* Primary & secondary CTAs */}
                <div className="mt-6 space-y-2.5">
                  <a
                    href={editorHref}
                    className="group flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#0e1726] px-6 py-4 text-[14.5px] font-bold tracking-[0.01em] text-white shadow-[0_14px_30px_-14px_rgba(14,23,38,0.55)] transition hover:-translate-y-0.5 hover:bg-[#192842]"
                  >
                    <Sparkles className="h-4 w-4 text-[#f2d59b]" />
                    <span>Customize this template</span>
                    <ArrowRight className="h-4 w-4 opacity-75 transition-transform group-hover:translate-x-0.5" />
                  </a>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={ownDesignHref}
                      className="flex items-center justify-center gap-1.5 rounded-[11px] border border-[#e3d7bc] bg-[#fbf8f1] px-4 py-2.5 text-[12.5px] font-bold text-[#7d5a1a] transition hover:border-[#b98e3b] hover:bg-[#f6efe0]"
                    >
                      <Wand2 className="h-3.5 w-3.5 text-[#b98e3b]" />
                      <span>Customize by own</span>
                    </a>
                    <a
                      href={`/editor?mode=own&category=${encodeURIComponent(activeCategory)}&width=${dimsW}&height=${dimsH}`}
                      className="flex items-center justify-center gap-1.5 rounded-[11px] border border-[#e6e3dc] bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#0e1726] transition hover:border-[#0e1726]"
                    >
                      <span>Start blank</span>
                    </a>
                  </div>
                </div>

                {/* Color swatches ONLY for dynamic vector/fallback cards */}
                {showColorSwatches ? (
                  <div className="mt-6 border-t border-[#f0ece4] pt-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold uppercase tracking-[0.05em] text-slate-400">
                        Color Theme
                      </span>
                      <span className="text-[12px] font-semibold text-[#0e1726]">
                        {selectedThemeIdx !== null
                          ? COLOR_THEMES[selectedThemeIdx].name
                          : 'Original'}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedThemeIdx(null)}
                        title="Original Theme"
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-[11px] font-bold transition ${
                          selectedThemeIdx === null
                            ? 'border-[#0e1726] ring-2 ring-[#0e1726]/15'
                            : 'border-[#dcd8ce]'
                        }`}
                        style={{ backgroundColor: params.bg, color: params.textColor }}
                      >
                        ✦
                      </button>
                      {COLOR_THEMES.map((theme, idx) => (
                        <button
                          key={theme.name}
                          type="button"
                          onClick={() => setSelectedThemeIdx(idx)}
                          title={theme.name}
                          className={`h-9 w-9 rounded-full border-2 transition ${
                            selectedThemeIdx === idx
                              ? 'scale-105 border-[#0e1726] ring-2 ring-[#0e1726]/15'
                              : 'border-[#dcd8ce] hover:scale-105'
                          }`}
                          style={{ backgroundColor: theme.bg }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  /* What's editable strip for uploaded/bulk templates */
                  <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#f0ece4] pt-5">
                    <div className="rounded-[12px] bg-[#faf8f4] p-3 text-center">
                      <Type className="mx-auto h-4 w-4 text-[#b98e3b]" />
                      <p className="mt-1.5 text-[11.5px] font-bold text-[#0e1726]">
                        Editable Text
                      </p>
                      <p className="text-[10.5px] text-slate-500">Every line</p>
                    </div>
                    <div className="rounded-[12px] bg-[#faf8f4] p-3 text-center">
                      <Palette className="mx-auto h-4 w-4 text-[#b98e3b]" />
                      <p className="mt-1.5 text-[11.5px] font-bold text-[#0e1726]">
                        Any Color
                      </p>
                      <p className="text-[10.5px] text-slate-500">Text &amp; accents</p>
                    </div>
                    <div className="rounded-[12px] bg-[#faf8f4] p-3 text-center">
                      <Sparkles className="mx-auto h-4 w-4 text-[#b98e3b]" />
                      <p className="mt-1.5 text-[11.5px] font-bold text-[#0e1726]">
                        50+ Fonts
                      </p>
                      <p className="text-[10.5px] text-slate-500">Live preview</p>
                    </div>
                  </div>
                )}

                {/* Compact Export & Share 2x2 grid */}
                <div className="mt-6 border-t border-[#f0ece4] pt-5">
                  <p className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-slate-400">
                    Export &amp; Share
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      href={editorHref}
                      className="flex items-center gap-2.5 rounded-[11px] border border-[#eeebe4] bg-[#fcfbf8] px-3 py-2.5 text-[12.5px] font-semibold text-[#0e1726] transition hover:border-[#d6c298] hover:bg-white"
                    >
                      <Download className="h-4 w-4 shrink-0 text-[#b98e3b]" />
                      <span className="truncate">Download PNG</span>
                    </a>
                    <a
                      href={editorHref}
                      className="flex items-center gap-2.5 rounded-[11px] border border-[#eeebe4] bg-[#fcfbf8] px-3 py-2.5 text-[12.5px] font-semibold text-[#0e1726] transition hover:border-[#d6c298] hover:bg-white"
                    >
                      <FileDown className="h-4 w-4 shrink-0 text-[#b98e3b]" />
                      <span className="truncate">Save as PDF</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex items-center gap-2.5 rounded-[11px] border border-[#eeebe4] bg-[#fcfbf8] px-3 py-2.5 text-left text-[12.5px] font-semibold text-[#0e1726] transition hover:border-[#d6c298] hover:bg-white"
                    >
                      <Printer className="h-4 w-4 shrink-0 text-[#b98e3b]" />
                      <span className="truncate">Print at home</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center gap-2.5 rounded-[11px] border border-[#eeebe4] bg-[#fcfbf8] px-3 py-2.5 text-left text-[12.5px] font-semibold text-[#0e1726] transition hover:border-[#d6c298] hover:bg-white"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Share2 className="h-4 w-4 shrink-0 text-[#b98e3b]" />
                      )}
                      <span className="truncate">{copied ? 'Link copied!' : 'Share link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Templates Strip */}
          {relatedTemplates.length > 0 && (
            <section className="mt-14 border-t border-[#ebe5d9] pt-10">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#b98e3b]">
                    Explore more
                  </p>
                  <h2
                    className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-[#0e1726] sm:text-[26px]"
                    style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                  >
                    More in {activeCategory}
                  </h2>
                </div>
                <a
                  href={`/templates?q=${encodeURIComponent(activeCategory)}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#e3dcd0] bg-white px-4 py-1.5 text-[12px] font-semibold text-[#0e1726] transition hover:border-[#0e1726]"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
                {relatedTemplates.map((item) => (
                  <a
                    key={item.id}
                    href={`/preview?templateId=${item.id}`}
                    className="group overflow-hidden rounded-[16px] border border-[#ebe6dc] bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#d6c298] hover:shadow-md"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#f5f2eb]">
                      {item.previewUrl && (
                        <img
                          src={item.previewUrl}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                      )}
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0e1726] shadow-xs">
                        {formatPrice(item.tier, item.priceCents, currency)}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="truncate text-[13px] font-semibold text-[#0e1726]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.width} × {item.height} px
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && liveTemplate?.previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1726]/85 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={activeTitle}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={liveTemplate.previewUrl}
            alt={activeTitle}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-[12px] bg-white shadow-2xl"
          />
        </div>
      )}

      <footer className="border-t border-[#eae5da] bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 px-6 py-7 text-center sm:flex-row sm:px-8 sm:text-left lg:px-12">
          <WishyLogo size="footer" />
          <p className="text-[12px] text-slate-500">
            Crafted for weddings, milestones, Christmas 2026 &amp; New Year 2027.
          </p>
        </div>
      </footer>
    </div>
  );
}

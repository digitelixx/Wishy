import {
  Bookmark,
  CalendarCheck,
  Check,
  ChevronRight,
  Download,
  FileDown,
  MapPin,
  Printer,
  Share2,
  Sparkles,
  Users,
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
  categoryName: string | null;
  superCategoryName?: string | null;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE =
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787';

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
  const [vectorTemplate, setVectorTemplate] =
    useState<WeddingVectorTemplate | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedThemeIdx, setSelectedThemeIdx] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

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
            setLiveTemplate(json.data);
            const linked = findWeddingVectorTemplate(json.data.slug);
            if (linked) {
              setVectorTemplate(linked);
            }
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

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
    : (liveTemplate?.superCategoryName ??
      liveTemplate?.categoryName ??
      params.category);
  const sizeLabel = vectorTemplate
    ? `${vectorTemplate.width} × ${vectorTemplate.height} px (Editable Vector)`
    : liveTemplate
      ? `${liveTemplate.width} × ${liveTemplate.height} px`
      : '5" × 7" (Portrait)';
  const priceLabel = liveTemplate
    ? formatPrice(liveTemplate.tier, liveTemplate.priceCents, currency)
    : 'Free';

  const editorHref = useMemo(() => {
    if (vectorTemplate) {
      return `/editor?vectorId=${vectorTemplate.id}`;
    }
    if (liveTemplate) {
      return `/editor?templateId=${liveTemplate.id}`;
    }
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

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0e1726]">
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

      <main className="flex-1 bg-white py-8 lg:py-12">
        <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10 lg:px-14">
          {/* Breadcrumbs */}
          <nav
            className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-slate-500"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            aria-label="Breadcrumb"
          >
            <a href="/" className="transition hover:text-[#0e1726]">
              Home
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <a href="/templates" className="transition hover:text-[#0e1726]">
              Templates
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <a
              href={`/templates?q=${encodeURIComponent(activeCategory)}`}
              className="transition hover:text-[#0e1726]"
            >
              {activeCategory}
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-[#0e1726]">{activeTitle}</span>
          </nav>

          {/* Main Preview Split (Screenshot 2 style) */}
          <div className="mt-6 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Large Preview Stage */}
            <div className="relative flex min-h-[480px] flex-col items-center justify-center rounded-[26px] border border-[#f0e5d2] bg-gradient-to-br from-[#fdf1e6] via-[#faf4ec] to-[#f2ece1] p-8 sm:min-h-[580px] sm:p-12 lg:col-span-7">
              {/* Top floating Share / Save pills */}
              <div className="absolute right-5 top-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#e3ddd0] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0e1726] shadow-xs transition hover:border-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? 'Copied!' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3.5 py-1.5 text-[12px] font-semibold shadow-xs transition ${
                    saved
                      ? 'border-[#0e1726] bg-[#0e1726] text-white'
                      : 'border-[#e3ddd0] bg-white text-[#0e1726] hover:border-[#0e1726]'
                  }`}
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`}
                  />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              {loading ? (
                <div className="h-[420px] w-[300px] animate-pulse rounded-[20px] bg-white/70" />
              ) : (
                <div className="relative w-full max-w-[330px] shadow-[0_32px_68px_-22px_rgba(14,23,38,0.34)]">
                  {/* Subtle envelope peek behind card */}
                  <div
                    className="pointer-events-none absolute -left-5 bottom-4 top-4 w-10 rounded-l-[12px] border border-[#e2dcd0] bg-white/90 shadow-md"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 aspect-[3/4.2] w-full overflow-hidden rounded-[18px]">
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
                        className="rounded-[18px] border-0 shadow-none hover:translate-y-0"
                      />
                    ) : liveTemplate?.previewUrl && !imgFailed ? (
                      <img
                        src={liveTemplate.previewUrl}
                        alt={activeTitle}
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <TrendingFrameCard
                        spec={activeSpec}
                        onClick={() => {
                          window.location.href = editorHref;
                        }}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Action Panel */}
            <aside className="space-y-6 lg:col-span-5">
              <div>
                <h1
                  className="text-[32px] font-medium leading-tight tracking-[-0.02em] text-[#0e1726] sm:text-[38px]"
                  style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                >
                  {activeTitle}
                </h1>
                <p
                  className="mt-1 text-[14px] font-medium text-slate-500"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {activeCategory} invitation &amp; greeting
                </p>

                <div className="mt-4 flex items-center justify-between border-y border-[#efede7] py-3">
                  <span
                    className="text-[13px] font-medium text-slate-600"
                    style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                  >
                    <strong className="font-bold text-[#0e1726]">Size</strong>{' '}
                    {sizeLabel}
                  </span>
                  <span
                    className={`rounded-[6px] border px-2.5 py-0.5 text-[11.5px] font-bold ${
                      priceLabel === 'Free'
                        ? 'border-[#d6e7dd] bg-[#f2f9f5] text-[#1d5e3b]'
                        : 'border-[#e6d7b4] bg-[#fdf8ec] text-[#8c641c]'
                    }`}
                    style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                  >
                    {priceLabel}
                  </span>
                </div>
              </div>

              {/* Color Swatches */}
              <div className="rounded-[12px] border border-[#ece9e2] bg-white p-4">
                <p
                  className="text-[12.5px] font-bold text-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  Color{' '}
                  <span className="font-medium text-slate-500">
                    {selectedThemeIdx !== null
                      ? COLOR_THEMES[selectedThemeIdx].name
                      : 'Original'}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedThemeIdx(null)}
                    title="Original Theme"
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-[10px] font-bold transition ${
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
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        selectedThemeIdx === idx
                          ? 'scale-105 border-[#0e1726] ring-2 ring-[#0e1726]/15'
                          : 'border-[#dcd8ce] hover:scale-105'
                      }`}
                      style={{ backgroundColor: theme.bg }}
                    />
                  ))}
                </div>
              </div>

              {/* Primary Customize + Customize by Own CTAs -> Opens /editor */}
              <div className="space-y-2.5">
                <a
                  href={editorHref}
                  className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#0e1726] px-6 py-3.5 text-[14px] font-bold tracking-[0.02em] text-white shadow-[0_14px_28px_-12px_rgba(14,23,38,0.45)] transition hover:-translate-y-0.5 hover:bg-[#1a2740]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <Sparkles className="h-4 w-4 text-[#f2d59b]" />
                  <span>Customize</span>
                </a>

                <a
                  href={ownDesignHref}
                  className="flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#d6bd85] bg-[#faf5e8] px-6 py-3 text-[13.5px] font-bold tracking-[0.01em] text-[#8c641c] transition hover:-translate-y-0.5 hover:border-[#0e1726] hover:bg-white hover:text-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <Sparkles className="h-4 w-4 text-[#b98e3b]" />
                  <span>Customize by own</span>
                </a>

                <div className="pt-1 text-center">
                  <a
                    href={`/editor?mode=own&category=${encodeURIComponent(activeCategory)}&width=${liveTemplate?.width ?? 560}&height=${liveTemplate?.height ?? 780}`}
                    className="text-[12px] font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-[#0e1726]"
                    style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                  >
                    Or start from a blank canvas
                  </a>
                </div>
              </div>

              {/* Spread the Joy options */}
              <div className="rounded-[12px] border border-[#ece9e2] bg-white p-5">
                <h2
                  className="text-[14px] font-bold text-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  Spread the joy
                </h2>
                <ul
                  className="mt-3 space-y-2.5 text-[13px] font-medium text-slate-600"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <li>
                    <a
                      href={editorHref}
                      className="flex items-center gap-2.5 transition hover:text-[#0e1726]"
                    >
                      <Download className="h-4 w-4 text-[#b98e3b]" />
                      Download image (PNG)
                    </a>
                  </li>
                  <li>
                    <a
                      href={editorHref}
                      className="flex items-center gap-2.5 transition hover:text-[#0e1726]"
                    >
                      <FileDown className="h-4 w-4 text-[#b98e3b]" />
                      Download PDF
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex items-center gap-2.5 transition hover:text-[#0e1726]"
                    >
                      <Printer className="h-4 w-4 text-[#b98e3b]" />
                      Print at home
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center gap-2.5 transition hover:text-[#0e1726]"
                    >
                      <Share2 className="h-4 w-4 text-[#b98e3b]" />
                      {copied ? 'Link copied!' : 'Share online'}
                    </button>
                  </li>
                </ul>
              </div>

              {/* RSVP Highlights */}
              <div className="rounded-[12px] border border-[#ece9e2] bg-[#faf9f6] p-5">
                <h2
                  className="text-[14px] font-bold text-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  Add RSVP &amp; manage your guests
                </h2>
                <ul
                  className="mt-3 space-y-2.5 text-[13px] text-slate-600"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <li className="flex items-center gap-2.5">
                    <Users className="h-4 w-4 shrink-0 text-[#0e1726]/70" />
                    Unlimited guests, share in one tap
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CalendarCheck className="h-4 w-4 shrink-0 text-[#0e1726]/70" />
                    Add event date, time &amp; RSVP details inside the editor
                  </li>
                  <li className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0e1726]/70" />
                    Include venue address &amp; dress code notes
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#efede7] bg-[#fcfbf8]">
        <div className="mx-auto flex max-w-[1560px] flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:px-10 sm:text-left lg:px-14">
          <WishyLogo size="footer" />
          <p className="text-[12px] text-slate-500">
            Crafted for weddings, milestones, Christmas 2026 &amp; New Year 2027.
          </p>
        </div>
      </footer>
    </div>
  );
}

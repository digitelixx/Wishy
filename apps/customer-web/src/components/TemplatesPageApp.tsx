import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_SUPER_CATEGORIES,
  findSuperCategoryByInput,
  type SuperCategoryMeta,
} from '../data/superCategoryCatalog';
import { SuperCategoryArtwork } from '../data/superCategoryIcons';
import {
  TrendingFrameCard,
  type TrendingFrameSpec,
} from './ExploreTrendingSection';
import { Header, WishyLogo, type Currency } from './Header';

interface PublicTemplate {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryId: number | null;
  categoryName: string | null;
  superCategoryId: number | null;
  superCategoryName?: string | null;
  primarySuperCategory?: string | null;
  primarySubCategory?: string | null;
  extraCategories?: string[];
  detectedText?: string;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

interface PublicSuperCategory {
  id: number;
  name: string;
  slug: string;
}

interface PublicCategory {
  id: number;
  superCategoryId: number | null;
  superCategoryName: string | null;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
}

const API_BASE =
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787';

function formatPrice(
  tier: 'free' | 'premium',
  priceCents: number,
  currency: Currency
): string {
  if (tier === 'free' || priceCents <= 0) {
    return 'Free';
  }
  if (currency === 'INR') {
    const inr = Math.max(49, Math.round((priceCents / 100) * 84));
    return `₹${inr}`;
  }
  return `$${(priceCents / 100).toFixed(2)}`;
}

const FALLBACK_CARD_STYLE: TrendingFrameSpec = {
  eyebrow: 'Template',
  title: 'Invitation',
  subtitle: 'Ready to customize',
  bg: '#0e192b',
  border: '#d8b66c',
  textColor: '#f2d59b',
  accentColor: '#dfb663',
  symbol: '✦',
  fontStyle: 'serif',
};

function SuperCategoryTile({
  meta,
  active,
  onClick,
}: {
  meta: SuperCategoryMeta;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative flex h-[72px] w-full items-center justify-between overflow-hidden rounded-[12px] px-3 py-2 text-left transition-all duration-200 focus:outline-none sm:h-[76px] sm:px-3.5 ${
        active
          ? 'ring-2 ring-[#0e1726] ring-offset-2 shadow-[0_14px_28px_-14px_rgba(14,23,38,0.28)]'
          : 'border border-black/[0.04] hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-14px_rgba(14,23,38,0.18)]'
      }`}
      style={{ background: meta.tileGradient }}
    >
      <div className="relative z-10 min-w-0 pr-1.5">
        <span
          className="block text-[12px] font-bold leading-[1.2] tracking-[-0.01em] text-[#0e1726] sm:text-[13px]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          {meta.name}
        </span>
      </div>

      {/* Layered Miniature Invitation Preview Card peeking on right (Image 4 style) */}
      <div
        className="pointer-events-none relative h-[54px] w-[40px] shrink-0 translate-y-1.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.06] sm:h-[58px] sm:w-[44px]"
        aria-hidden="true"
      >
        {/* Subtle backing card */}
        <div
          className="absolute inset-0 -rotate-6 rounded-[8px] opacity-45 shadow-sm"
          style={{ backgroundColor: meta.miniBorder }}
        />
        {/* Front mini illustrated card */}
        <div
          className={`absolute inset-0 overflow-hidden rounded-[7px] border border-white/80 shadow-[0_6px_14px_-5px_rgba(14,23,38,0.28)] ${meta.miniRotate}`}
        >
          <SuperCategoryArtwork id={meta.id} />
        </div>
      </div>
    </button>
  );
}

export function TemplatesPageApp() {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [apiSuperCategories, setApiSuperCategories] = useState<
    PublicSuperCategory[]
  >([]);
  const [apiCategories, setApiCategories] = useState<PublicCategory[]>([]);
  const [activeGroup, setActiveGroup] = useState<'all' | 'event' | 'festival'>('all');
  const [activeSuperId, setActiveSuperId] = useState<string>('all');
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Hydrate URL params (?group=event|festival&category=birthday&q=Haldi)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') ?? '';
    const cat = params.get('category') ?? '';
    const grp = params.get('group') ?? '';
    setSearchQuery(q);

    const matched = findSuperCategoryByInput(q, cat);
    if (matched) {
      setActiveGroup(grp === 'event' || grp === 'festival' ? grp : matched.group);
      setActiveSuperId(matched.id);
      const exactSub = matched.subCategories.find(
        (sub) => sub.toLowerCase() === q.trim().toLowerCase()
      );
      setActiveSub(exactSub ?? null);
    } else {
      setActiveGroup(grp === 'event' || grp === 'festival' ? grp : 'all');
      setActiveSuperId('all');
      setActiveSub(null);
    }
  }, []);

  // Fetch live published templates, super categories, and categories
  useEffect(() => {
    fetch(`${API_BASE}/api/public/templates`)
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PublicTemplate[] }) => {
        if (json.success && json.data) setTemplates(json.data);
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/public/super-categories`)
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PublicSuperCategory[] }) => {
        if (json.success && json.data) setApiSuperCategories(json.data);
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/public/categories`)
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PublicCategory[] }) => {
        if (json.success && json.data) setApiCategories(json.data);
      })
      .catch(() => {});
  }, []);

  // Merge all 18 canonical super categories with any extra custom published ones created in Admin
  const superCategories = useMemo<SuperCategoryMeta[]>(() => {
    const merged = [...ALL_SUPER_CATEGORIES];
    const known = new Set(
      merged.map((sc) => sc.name.toLowerCase().trim())
    );
    const fallbackStyles = ALL_SUPER_CATEGORIES;

    apiSuperCategories.forEach((sc, idx) => {
      const key = sc.name.toLowerCase().trim();
      if (
        !known.has(key) &&
        key !== 'events & celebrations' &&
        key !== 'seasonal & holidays'
      ) {
        known.add(key);
        const base = fallbackStyles[idx % fallbackStyles.length];
        merged.push({
          ...base,
          id: sc.slug || key.replace(/[^a-z0-9]+/g, '-'),
          name: sc.name,
          subCategories: apiCategories
            .filter((c) => c.superCategoryId === sc.id)
            .map((c) => c.name),
        });
      }
    });

    return merged;
  }, [apiSuperCategories, apiCategories]);

  // Super categories filtered by Main Category tab (All / Event Invitations / Festival Greetings)
  const visibleSuperCategories = useMemo(() => {
    if (activeGroup === 'all') return superCategories;
    return superCategories.filter((sc) => sc.group === activeGroup);
  }, [superCategories, activeGroup]);

  const updateScrollButtons = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [visibleSuperCategories.length]);

  const scrollStrip = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(480, el.clientWidth * 0.72);
    el.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const syncUrl = (
    nextCategoryId: string,
    nextQuery: string,
    nextGroup: 'all' | 'event' | 'festival' = activeGroup
  ) => {
    const url = new URL(window.location.href);
    if (nextGroup && nextGroup !== 'all') {
      url.searchParams.set('group', nextGroup);
    } else {
      url.searchParams.delete('group');
    }
    if (nextCategoryId && nextCategoryId !== 'all') {
      url.searchParams.set('category', nextCategoryId);
    } else {
      url.searchParams.delete('category');
    }
    if (nextQuery.trim()) {
      url.searchParams.set('q', nextQuery.trim());
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url.toString());
  };

  const activeSuper =
    superCategories.find((sc) => sc.id === activeSuperId) ?? null;

  // Sub-categories shown when a Super Category is selected = curated menu sub-categories + any live Admin categories under that Super Category
  const activeSubCategories = useMemo(() => {
    if (!activeSuper) return [];
    const items = [...activeSuper.subCategories];
    const seen = new Set(items.map((s) => s.toLowerCase()));
    for (const c of apiCategories) {
      if (
        c.superCategoryName &&
        c.superCategoryName.toLowerCase() === activeSuper.name.toLowerCase() &&
        !seen.has(c.name.toLowerCase())
      ) {
        seen.add(c.name.toLowerCase());
        items.push(c.name);
      }
    }
    return items;
  }, [activeSuper, apiCategories]);

  const handleSelectGroup = (nextGroup: 'all' | 'event' | 'festival') => {
    setActiveGroup(nextGroup);
    setActiveSuperId('all');
    setActiveSub(null);
    setSearchQuery('');
    syncUrl('all', '', nextGroup);
    scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const handleSelectSuper = (meta: SuperCategoryMeta) => {
    if (activeSuperId === meta.id && !activeSub) {
      setActiveSuperId('all');
      setActiveSub(null);
      setSearchQuery('');
      syncUrl('all', '', activeGroup);
      return;
    }
    setActiveSuperId(meta.id);
    setActiveSub(null);
    setSearchQuery('');
    syncUrl(meta.id, '', activeGroup);
  };

  const handleSelectSub = (sub: string | null) => {
    setActiveSub(sub);
    setSearchQuery('');
    syncUrl(activeSuperId, sub ?? '', activeGroup);
  };

  const handleClearAll = () => {
    setActiveGroup('all');
    setActiveSuperId('all');
    setActiveSub(null);
    setSearchQuery('');
    syncUrl('all', '', 'all');
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      syncUrl(activeSuperId, '');
      return;
    }
    const matched = findSuperCategoryByInput(val, '');
    if (matched) {
      setActiveSuperId(matched.id);
      setActiveSub(null);
      syncUrl(matched.id, val);
    } else {
      syncUrl(activeSuperId, val);
    }
  };

  const handleSelectOccasion = (
    label: string,
    section: 'Event Invitations' | 'Festival Greetings'
  ) => {
    const targetGroup = section === 'Event Invitations' ? 'event' : 'festival';
    setActiveGroup(targetGroup);
    const matched = findSuperCategoryByInput(label, '');
    if (matched) {
      setActiveSuperId(matched.id);
      const exactSub = matched.subCategories.find(
        (sub) => sub.toLowerCase() === label.toLowerCase()
      );
      setActiveSub(exactSub ?? null);
      setSearchQuery(exactSub ? '' : label);
      syncUrl(matched.id, label, targetGroup);
    } else {
      setSearchQuery(label);
      syncUrl('all', label, targetGroup);
    }
    document
      .getElementById('templates-designs-grid')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Set of super category names belonging to the active main category group
  const groupSuperNames = useMemo(() => {
    const names = new Set(
      visibleSuperCategories.map((sc) => sc.name.toLowerCase())
    );
    if (activeGroup === 'event') names.add('events & celebrations');
    if (activeGroup === 'festival') names.add('seasonal & holidays');
    return names;
  }, [visibleSuperCategories, activeGroup]);

  // Live published Admin templates matching active main/super category / sub-category / extra auto-categories / search
  const matchedLiveTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      const catTags = [
        tpl.categoryName ?? '',
        tpl.superCategoryName ?? '',
        tpl.primarySuperCategory ?? '',
        tpl.primarySubCategory ?? '',
        ...(tpl.extraCategories ?? []),
      ].map((s) => s.toLowerCase().trim()).filter(Boolean);

      const text = `${tpl.title} ${tpl.description ?? ''} ${tpl.detectedText ?? ''} ${catTags.join(' ')}`.toLowerCase();
      if (q && !text.includes(q)) return false;

      if (activeSub) {
        const subLow = activeSub.toLowerCase();
        return catTags.some((t) => t === subLow || t.includes(subLow)) || text.includes(subLow);
      }

      if (activeSuper) {
        const supLow = activeSuper.name.toLowerCase();
        const subList = activeSuper.subCategories.map((s) => s.toLowerCase());
        return (
          catTags.some((t) => t === supLow || t.includes(supLow) || subList.includes(t)) ||
          text.includes(supLow)
        );
      }

      if (activeGroup !== 'all') {
        const hasGroupTag = catTags.some((t) => groupSuperNames.has(t));
        if (hasGroupTag) return true;
        return Array.from(groupSuperNames).some((name) => text.includes(name));
      }

      return true;
    });
  }, [templates, activeSuper, activeSub, activeGroup, groupSuperNames, searchQuery]);

  const sectionHeading = activeSub
    ? activeSub
    : activeSuper
      ? activeSuper.name
      : searchQuery.trim()
        ? `Results for “${searchQuery.trim()}”`
        : activeGroup === 'event'
          ? 'Event Invitations'
          : activeGroup === 'festival'
            ? 'Festival Greetings'
            : 'All invitation & greeting designs';

  const totalCount = matchedLiveTemplates.length;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0e1726]">
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchQueryChange={handleSearchChange}
        onSearchClick={() =>
          document.getElementById('header-template-search')?.focus()
        }
        onCategoryJump={(filter) => {
          if (filter === 'All') handleClearAll();
        }}
        onSelectOccasion={handleSelectOccasion}
        activePage="templates"
      />

      <main className="flex-1 bg-white py-10 lg:py-12">
        <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
          {/* 1. Main Categories ("Event Invitations" & "Festival Greetings") + Pastel Super-Category Strip */}
          <section aria-label="Explore templates by category">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                <h1
                  className="text-[28px] font-medium leading-tight tracking-[-0.025em] text-[#0e1726] sm:text-[32px]"
                  style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                >
                  Explore templates
                </h1>

                {/* Main Category Switcher */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="tablist"
                  aria-label="Main template categories"
                >
                  {[
                    { id: 'all' as const, label: 'All' },
                    { id: 'event' as const, label: 'Event Invitations' },
                    { id: 'festival' as const, label: 'Festival Greetings' },
                  ].map((tab) => {
                    const isActive = activeGroup === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectGroup(tab.id)}
                        className={`rounded-[6px] border px-3.5 py-1.5 text-[12.5px] font-bold transition ${
                          isActive
                            ? 'border-[#0e1726] bg-[#0e1726] text-white shadow-xs'
                            : 'border-[#e4e1d8] bg-white text-[#0e1726] hover:border-[#c9a14e] hover:bg-[#fcfaf5]'
                        }`}
                        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(activeGroup !== 'all' || activeSuper || searchQuery.trim()) && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#e4e1d8] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0e1726] transition hover:border-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset filter</span>
                </button>
              )}
            </div>

            <div className="relative mt-5">
              {/* Left floating scroll arrow */}
              {canScrollLeft && (
                <button
                  type="button"
                  onClick={() => scrollStrip('left')}
                  aria-label="Scroll categories left"
                  className="absolute -left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#e6e2d8] bg-white text-[#0e1726] shadow-[0_8px_22px_-6px_rgba(14,23,38,0.22)] transition hover:scale-105 hover:border-[#0e1726] sm:flex"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
              )}

              {/* 2-Row Horizontal Super-Category Strip */}
              <div
                ref={scrollerRef}
                onScroll={updateScrollButtons}
                className="grid auto-cols-[164px] grid-flow-col grid-rows-2 gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth [scrollbar-width:none] sm:auto-cols-[182px] sm:gap-3.5 [&::-webkit-scrollbar]:hidden"
              >
                {visibleSuperCategories.map((meta) => (
                  <SuperCategoryTile
                    key={meta.id}
                    meta={meta}
                    active={activeSuperId === meta.id}
                    onClick={() => handleSelectSuper(meta)}
                  />
                ))}
              </div>

              {/* Right floating scroll arrow */}
              {canScrollRight && (
                <button
                  type="button"
                  onClick={() => scrollStrip('right')}
                  aria-label="Scroll categories right"
                  className="absolute -right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#e6e2d8] bg-white text-[#0e1726] shadow-[0_8px_22px_-6px_rgba(14,23,38,0.22)] transition hover:scale-105 hover:border-[#0e1726] sm:flex"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              )}
            </div>
          </section>

          {/* 2. Sub-Category Filter Chips (appears when a Super Category is clicked) */}
          {activeSuper && activeSubCategories.length > 0 && (
            <div
              className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#efede7] pt-6"
              role="tablist"
              aria-label={`${activeSuper.name} sub-categories`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSub === null}
                onClick={() => handleSelectSub(null)}
                className={`rounded-[6px] border px-3.5 py-1.5 text-[12px] font-semibold transition ${
                  activeSub === null
                    ? 'border-[#0e1726] bg-[#0e1726] text-white'
                    : 'border-[#e4e1d8] bg-white text-[#0e1726] hover:border-[#c9a14e] hover:bg-[#fcfaf5]'
                }`}
                style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
              >
                All {activeSuper.name}
              </button>

              {activeSubCategories.map((sub) => {
                const isSelected = activeSub === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectSub(sub)}
                    className={`rounded-[6px] border px-3.5 py-1.5 text-[12px] font-medium transition ${
                      isSelected
                        ? 'border-[#0e1726] bg-[#0e1726] text-white'
                        : 'border-[#e4e1d8] bg-white text-[#0e1726] hover:border-[#c9a14e] hover:bg-[#fcfaf5]'
                    }`}
                    style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          )}

          {/* 3. Designs Grid Directly Down Below */}
          <section id="templates-designs-grid" className="mt-10 scroll-mt-[96px]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                className="text-[24px] font-medium tracking-[-0.02em] text-[#0e1726] sm:text-[28px]"
                style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
              >
                {sectionHeading}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/editor?mode=own"
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#d6bd85] bg-[#faf5e8] px-3.5 py-1.5 text-[12px] font-bold text-[#8c641c] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Customize by own</span>
                </a>
                <span
                  className="text-[12.5px] font-medium text-slate-500"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {totalCount} {totalCount === 1 ? 'design' : 'designs'}
                </span>
              </div>
            </div>

            {totalCount > 0 ? (
              <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7 lg:gap-4">
                {/* Live Admin-Published Templates */}
                {matchedLiveTemplates.map((tpl) => {
                  const priceLabel = formatPrice(
                    tpl.tier,
                    tpl.priceCents,
                    currency
                  );
                  const imgKey = `tpl-${tpl.id}`;
                  return (
                    <div key={imgKey} className="relative">
                      <TrendingFrameCard
                        spec={{
                          ...FALLBACK_CARD_STYLE,
                          eyebrow:
                            tpl.primarySuperCategory ??
                            tpl.superCategoryName ??
                            tpl.categoryName ??
                            'Published',
                          title: tpl.title,
                          subtitle:
                            tpl.primarySubCategory ??
                            tpl.categoryName ??
                            priceLabel,
                        }}
                        previewUrl={brokenImages[imgKey] ? null : tpl.previewUrl}
                        title={tpl.title}
                        onClick={() => {
                          window.location.href = `/preview?templateId=${tpl.id}`;
                        }}
                      />
                      <span
                        className={`pointer-events-none absolute right-2.5 top-2.5 z-10 rounded-[6px] px-2 py-0.5 text-[9.5px] font-bold shadow-sm ${
                          tpl.tier === 'free'
                            ? 'bg-white/95 text-[#1d4433]'
                            : 'bg-[#0e1726]/95 text-[#f2d59b]'
                        }`}
                        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                      >
                        {priceLabel}
                      </span>
                      {tpl.previewUrl && !brokenImages[imgKey] && (
                        <img
                          src={tpl.previewUrl}
                          alt=""
                          className="hidden"
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [imgKey]: true,
                            }))
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mx-auto mt-10 max-w-md rounded-[22px] border border-dashed border-[#dcd8ce] bg-[#fcfbf8] px-6 py-12 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-[#b98e3b]" />
                <p
                  className="mt-3 text-lg font-bold text-[#0e1726]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {searchQuery.trim()
                    ? `No designs match “${searchQuery.trim()}”`
                    : 'No templates published yet'}
                </p>
                <p
                  className="mt-1 text-xs text-slate-500"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {searchQuery.trim()
                    ? 'Pick any super category above or browse all templates.'
                    : 'Templates you upload and publish from Admin will appear here automatically.'}
                </p>
                {(searchQuery.trim() || activeSuper || activeGroup !== 'all') && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="mt-5 rounded-[6px] bg-[#0e1726] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1a2740]"
                    style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                  >
                    Show all categories
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Minimal Footer */}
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

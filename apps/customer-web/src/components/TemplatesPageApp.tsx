import {
  Baby,
  Bell,
  BookOpen,
  Briefcase,
  Cake,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Feather,
  Flag,
  Flame,
  Flower2,
  Gem,
  GraduationCap,
  Heart,
  HeartHandshake,
  Lamp,
  MailOpen,
  Megaphone,
  MoonStar,
  Music,
  PartyPopper,
  ScrollText,
  Sparkles,
  Sun,
  Sunrise,
  Users,
  Wheat,
  Wine,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ALL_SUPER_CATEGORIES,
  findSuperCategoryByInput,
  type SuperCategoryGroup,
  type SuperCategoryMeta,
} from '../data/superCategoryCatalog';

type TemplateGroupFilter = 'all' | SuperCategoryGroup;

function normalizeGroupParam(raw: string): TemplateGroupFilter | null {
  const v = raw.trim().toLowerCase();
  if (v === 'greetings' || v === 'festival') return 'greetings';
  if (v === 'invitations' || v === 'event') return 'invitations';
  if (v === 'wishes') return 'wishes';
  if (v === 'business') return 'business';
  if (v === 'all') return 'all';
  return null;
}

const PILL_PAGE_SIZE = 10;

const GROUP_LABEL_MAP: Record<TemplateGroupFilter, string> = {
  all: 'All invitation & greeting designs',
  greetings: 'Greetings',
  invitations: 'Invitations',
  wishes: 'Wishes',
  business: 'Business',
};

const MAIN_TAB_CARDS: Array<{
  id: TemplateGroupFilter;
  label: string;
}> = [
  { id: 'all', label: 'All' },
  { id: 'greetings', label: 'Greetings' },
  { id: 'invitations', label: 'Invitations' },
  { id: 'wishes', label: 'Wishes' },
  { id: 'business', label: 'Business' },
];
import {
  TrendingFrameCard,
  type TrendingFrameSpec,
} from './ExploreTrendingSection';
import {
  MainTabIllustration,
  TAB_CARD_STYLES,
} from './MainTabIllustrations';
import { InteractiveBurstPhrase } from './TrendingSection';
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

const API_BASE = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  ? '/admin/__api'
  : (
      (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
        ?.PUBLIC_API_URL ?? 'http://localhost:8787'
    ).replace(/\/+$/, '');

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

const PASTEL_CIRCLES = [
  { bg: '#fbf2eb', icon: '#6d4b3a' }, // soft peach / warm umber
  { bg: '#edf1ea', icon: '#445746' }, // soft sage / forest slate
  { bg: '#faeff1', icon: '#6e434d' }, // soft blush / dusty rosewood
  { bg: '#f5eff6', icon: '#5c465e' }, // soft lavender / plum slate
  { bg: '#f8f2e8', icon: '#6b5336' }, // warm cream / bronze umber
] as const;

const SUPER_CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  national: Flag,
  'hindu (jan-may)': Sun,
  'hindu (jun-sep)': Flame,
  'hindu (oct-dec)': Sparkles,
  muslim: MoonStar,
  christian: Bell,
  'sikh & punjabi': Wheat,
  'jain & buddhist': Flower2,
  'parsi & sindhi': Lamp,
  'new year': PartyPopper,
  jayanti: BookOpen,
  'special days': CalendarHeart,
  'awareness days': HeartHandshake,
  'pre-wedding': Gem,
  wedding: Heart,
  birthday: Cake,
  anniversary: Wine,
  'baby & kids': Baby,
  'puja & ceremonies': Lamp,
  parties: Music,
  'school & career': GraduationCap,
  'business events': Briefcase,
  memorial: Feather,
  'daily wishes': Sunrise,
  'personal wishes': MailOpen,
  'love & relationships': HeartHandshake,
  marketing: Megaphone,
  'cards & stationery': CreditCard,
  announcements: ScrollText,
  'community & social': Users,
};

function SuperCategoryTile({
  meta,
  index,
  active,
  onClick,
}: {
  meta: SuperCategoryMeta;
  index: number;
  active: boolean;
  onClick: () => void;
}) {
  const key = meta.name.toLowerCase().trim();
  const Icon = SUPER_CATEGORY_ICON_MAP[key] ?? Sparkles;
  const palette = PASTEL_CIRCLES[index % PASTEL_CIRCLES.length];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={meta.name}
      className="group flex w-[88px] shrink-0 cursor-pointer flex-col items-center justify-start bg-transparent text-center transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none sm:w-[96px]"
      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
    >
      <span
        className={`flex h-[60px] w-[60px] items-center justify-center rounded-full transition-all duration-200 sm:h-[64px] sm:w-[64px] ${
          active
            ? 'ring-2 ring-[#c59a42] ring-offset-2 shadow-[0_8px_20px_-8px_rgba(197,154,66,0.45)]'
            : 'group-hover:scale-105 group-hover:shadow-[0_8px_18px_-10px_rgba(14,23,38,0.2)]'
        }`}
        style={{ backgroundColor: palette.bg }}
      >
        <Icon
          className="h-[26px] w-[26px] transition-transform duration-200 group-hover:scale-105"
          strokeWidth={1.35}
          style={{ color: palette.icon }}
        />
      </span>
      <span
        className={`mt-2.5 line-clamp-2 max-w-[92px] text-[11.5px] leading-[1.25] transition-colors ${
          active
            ? 'font-extrabold text-[#0e1726]'
            : 'font-bold text-[#1e293b]/85 group-hover:text-[#0e1726]'
        }`}
      >
        {meta.name}
      </span>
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
  const [activeGroup, setActiveGroup] = useState<TemplateGroupFilter>('all');
  const [activeSuperId, setActiveSuperId] = useState<string>('all');
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pillPage, setPillPage] = useState<number>(0);
  const [visibleCategoryRows, setVisibleCategoryRows] = useState<number>(10);
  const [headingVisible, setHeadingVisible] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setHeadingVisible(true);
  }, []);

  // Hydrate URL params (?group=greetings|invitations|wishes|business&category=birthday&q=Haldi)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') ?? '';
    const cat = params.get('category') ?? '';
    const grp = normalizeGroupParam(params.get('group') ?? '');
    setSearchQuery(q);

    const matched = findSuperCategoryByInput(q, cat);
    if (matched) {
      setActiveGroup(grp && grp !== 'all' ? grp : matched.group);
      setActiveSuperId(matched.id);
      const exactSub = matched.subCategories.find(
        (sub) => sub.toLowerCase() === q.trim().toLowerCase()
      );
      setActiveSub(exactSub ?? null);
    } else {
      setActiveGroup(grp ?? 'all');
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

  // Super categories filtered by Main Category tab (All / Greetings / Invitations / Wishes / Business)
  const visibleSuperCategories = useMemo(() => {
    if (activeGroup === 'all') return superCategories;
    return superCategories.filter((sc) => sc.group === activeGroup);
  }, [superCategories, activeGroup]);

  const totalPillPages = Math.max(
    1,
    Math.ceil(visibleSuperCategories.length / PILL_PAGE_SIZE)
  );
  const safePillPage = Math.min(pillPage, totalPillPages - 1);
  const pagedSuperCategories = useMemo(() => {
    if (visibleSuperCategories.length <= PILL_PAGE_SIZE) {
      return visibleSuperCategories;
    }
    const start = safePillPage * PILL_PAGE_SIZE;
    return visibleSuperCategories.slice(start, start + PILL_PAGE_SIZE);
  }, [visibleSuperCategories, safePillPage]);

  // Keep the currently active category pill in view across pages
  useEffect(() => {
    if (activeSuperId === 'all') return;
    const idx = visibleSuperCategories.findIndex(
      (sc) => sc.id === activeSuperId
    );
    if (idx >= 0) {
      const targetPage = Math.floor(idx / PILL_PAGE_SIZE);
      if (targetPage !== pillPage) {
        setPillPage(targetPage);
      }
    }
  }, [activeSuperId, visibleSuperCategories]);

  const syncUrl = (
    nextCategoryId: string,
    nextQuery: string,
    nextGroup: TemplateGroupFilter = activeGroup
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

  const handleSelectGroup = (nextGroup: TemplateGroupFilter) => {
    setActiveGroup(nextGroup);
    setActiveSuperId('all');
    setActiveSub(null);
    setSearchQuery('');
    setPillPage(0);
    setVisibleCategoryRows(10);
    syncUrl('all', '', nextGroup);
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

  const handleSelectOccasion = (label: string, section: string) => {
    const lower = section.toLowerCase();
    const targetGroup: TemplateGroupFilter =
      lower.includes('wish')
        ? 'wishes'
        : lower.includes('business')
          ? 'business'
          : lower.includes('event') || lower.includes('invitation')
            ? 'invitations'
            : 'greetings';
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
    if (activeGroup === 'invitations') names.add('events & celebrations');
    if (activeGroup === 'greetings') names.add('seasonal & holidays');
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
        : GROUP_LABEL_MAP[activeGroup];

  // Pick up to 9 diverse real Admin template previews for the animated "All" fan + hover burst
  const allTabPreviewUrls = useMemo(() => {
    const withImg = templates.filter((t) => Boolean(t.previewUrl));
    if (withImg.length === 0) return [];
    const seenCats = new Set<string>();
    const picked: string[] = [];
    const usedIds = new Set<number>();
    // First pass: 1 distinct template per category for visual variety
    for (const tpl of withImg) {
      const cat = (tpl.categoryName ?? tpl.primarySubCategory ?? '').toLowerCase();
      if (cat && seenCats.has(cat)) continue;
      if (cat) seenCats.add(cat);
      picked.push(tpl.previewUrl as string);
      usedIds.add(tpl.id);
      if (picked.length >= 9) return picked;
    }
    // Second pass: top up to 9 if fewer than 9 categories loaded
    for (const tpl of withImg) {
      if (usedIds.has(tpl.id)) continue;
      picked.push(tpl.previewUrl as string);
      if (picked.length >= 9) break;
    }
    return picked;
  }, [templates]);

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
          {/* 1. Centered Heading + Tabs + Warm Sand 2-Row Category Tiles */}
          <section aria-label="Explore templates by category">
            <div className="flex flex-col items-center text-center">
              <h1
                className="text-[34px] font-medium leading-tight tracking-[-0.025em] text-[#0e1726] sm:text-[40px] lg:text-[46px]"
                style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
              >
                <span className="whitespace-nowrap">
                  <InteractiveBurstPhrase
                    text="Explore "
                    startOffset={0}
                    active={headingVisible}
                  />
                  <span className="text-[#c59a42]">
                    <InteractiveBurstPhrase
                      text="templates"
                      startOffset={8}
                      active={headingVisible}
                    />
                  </span>
                </span>
              </h1>

              {/* Main Category Frameless Showcase Templates */}
              <div
                className="mt-8 flex flex-wrap items-end justify-center gap-4 sm:gap-7 lg:gap-9"
                role="tablist"
                aria-label="Main template categories"
              >
                {MAIN_TAB_CARDS.map((tab, idx) => {
                  const isActive = activeGroup === tab.id;
                  const cardStyle = TAB_CARD_STYLES[tab.id];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectGroup(tab.id)}
                      style={{
                        animationDelay: `${idx * 65}ms`,
                      }}
                      className={`animate-tab-card-enter group relative flex w-[152px] shrink-0 cursor-pointer flex-col items-center justify-end bg-transparent px-1 pb-1 pt-2 text-center transition-all duration-300 hover:z-30 focus:outline-none sm:w-[186px] lg:w-[216px] ${
                        isActive ? '-translate-y-1.5 scale-[1.04]' : 'opacity-95 hover:-translate-y-1.5 hover:opacity-100'
                      }`}
                    >
                      {/* Frameless floating showcase template artwork */}
                      <div className="relative h-[120px] w-full overflow-visible transition-transform duration-300 group-hover:scale-[1.04] sm:h-[146px] lg:h-[170px]">
                        <MainTabIllustration
                          id={tab.id}
                          previewUrls={tab.id === 'all' ? allTabPreviewUrls : undefined}
                        />
                      </div>

                      {/* Clean Label + Active Gold Underline */}
                      <span
                        className={`relative z-10 mt-3 text-[15px] font-bold leading-none tracking-[-0.015em] transition-colors sm:text-[17px] ${
                          isActive
                            ? 'text-[#0e1726]'
                            : 'text-[#0e1726]/75 group-hover:text-[#0e1726]'
                        }`}
                        style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                      >
                        {tab.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-[3px] rounded-full transition-all duration-300"
                        style={{
                          width: isActive ? '34px' : '0px',
                          backgroundColor: isActive ? cardStyle.accent : '#d8be82',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mx-auto mt-6 flex w-fit max-w-full items-center justify-center gap-3 sm:gap-4">
              {totalPillPages > 1 && (
                <button
                  type="button"
                  onClick={() => setPillPage((p) => Math.max(0, p - 1))}
                  disabled={safePillPage === 0}
                  aria-label="Previous categories"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e6e2d8] bg-white text-[#0e1726] shadow-sm transition hover:border-[#c59a42] hover:text-[#c59a42] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}

              <div className="flex min-w-0 max-w-[1220px] flex-wrap items-start justify-center gap-x-3 gap-y-5 sm:gap-x-5 lg:gap-x-6">
                {pagedSuperCategories.map((meta, idx) => (
                  <SuperCategoryTile
                    key={meta.id}
                    meta={meta}
                    index={idx}
                    active={activeSuperId === meta.id}
                    onClick={() => handleSelectSuper(meta)}
                  />
                ))}
              </div>

              {totalPillPages > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setPillPage((p) => Math.min(totalPillPages - 1, p + 1))
                  }
                  disabled={safePillPage >= totalPillPages - 1}
                  aria-label="Next categories"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e6e2d8] bg-white text-[#0e1726] shadow-sm transition hover:border-[#c59a42] hover:text-[#c59a42] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </section>

          {/* 2. Sub-Category Filter Chips (appears when a Super Category is clicked) */}
          {activeSuper && activeSubCategories.length > 0 && (
            <div
              className="mt-3.5 flex flex-wrap items-center justify-center gap-2 border-t border-[#efede7] pt-3.5"
              role="tablist"
              aria-label={`${activeSuper.name} sub-categories`}
            >
              {activeSubCategories.map((sub) => {
                const isSelected = activeSub === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectSub(isSelected ? null : sub)}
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
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {(activeGroup !== 'all' || activeSuper || searchQuery.trim()) && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex items-center gap-1 rounded-[6px] border border-[#e4e1d8] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0e1726] transition hover:border-[#0e1726]"
                    style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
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

            {totalCount > 0 ? (() => {
              const renderCard = (tpl: PublicTemplate) => {
                const imgKey = `tpl-${tpl.id}`;
                const isPaid = tpl.tier === 'premium' || tpl.priceCents > 0;
                return (
                  <button
                    key={imgKey}
                    type="button"
                    onClick={() => {
                      window.location.href = `/preview?templateId=${tpl.id}`;
                    }}
                    title={tpl.title}
                    aria-label={`Preview ${tpl.title}`}
                    className="group relative aspect-[3/4] w-full overflow-hidden rounded-[12px] border border-black/[0.08] bg-slate-50 shadow-[0_2px_8px_-2px_rgba(14,23,38,0.08)] transition-all duration-200 hover:-translate-y-1 hover:border-black/[0.14] hover:shadow-[0_14px_28px_-10px_rgba(14,23,38,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c59a42]"
                  >
                    {tpl.previewUrl && !brokenImages[imgKey] ? (
                      <img
                        src={tpl.previewUrl}
                        alt={tpl.title}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [imgKey]: true,
                          }))
                        }
                        className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#faf7f0] p-3 text-center">
                        <Sparkles className="mb-1.5 h-5 w-5 text-[#c59a42]" />
                        <span
                          className="line-clamp-3 text-[12px] font-semibold text-[#0e1726]"
                          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                        >
                          {tpl.title}
                        </span>
                      </div>
                    )}

                    {isPaid && (
                      <span
                        aria-label="Premium template"
                        className="pointer-events-none absolute bottom-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-[#f6c453] shadow-sm backdrop-blur-xs"
                      >
                        <Crown className="h-3.5 w-3.5 fill-current" />
                      </span>
                    )}
                  </button>
                );
              };

              const GROUP_DOT_COLOR: Record<string, { dot: string; pillBg: string; pillText: string; label: string }> = {
                greetings: { dot: '#c59a42', pillBg: '#fbf5e7', pillText: '#735111', label: 'Greetings' },
                invitations: { dot: '#b83856', pillBg: '#fdf0f4', pillText: '#7c2440', label: 'Invitations' },
                wishes: { dot: '#268a5c', pillBg: '#eef8f2', pillText: '#1c5c40', label: 'Wishes' },
                business: { dot: '#2f5fb5', pillBg: '#eff4fc', pillText: '#1d3f7a', label: 'Business' },
              };

              // If user typed a search query OR selected a single Sub-Category chip → show clean flat grid
              if (searchQuery.trim() || activeSub) {
                return (
                  <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5 lg:gap-4">
                    {matchedLiveTemplates.map(renderCard)}
                  </div>
                );
              }

              // LEVEL 1: Clicking "All" (no group, no category) → show 4 Super Category rows: Greetings, Invitations, Wishes, Business
              if (activeGroup === 'all' && !activeSuper) {
                const MAIN_GROUPS: SuperCategoryGroup[] = [
                  'greetings',
                  'invitations',
                  'wishes',
                  'business',
                ];
                return (
                  <div className="mt-6 space-y-9">
                    {MAIN_GROUPS.map((grpId) => {
                      const info = GROUP_DOT_COLOR[grpId]!;
                      const grpSuperNames = new Set(
                        superCategories
                          .filter((sc) => sc.group === grpId)
                          .map((sc) => sc.name.toLowerCase())
                      );
                      if (grpId === 'invitations') grpSuperNames.add('events & celebrations');
                      if (grpId === 'greetings') grpSuperNames.add('seasonal & holidays');

                      const grpTemplates = matchedLiveTemplates.filter((tpl) => {
                        const tags = [
                          tpl.primarySuperCategory ?? '',
                          tpl.superCategoryName ?? '',
                          tpl.categoryName ?? '',
                        ].map((s) => s.toLowerCase().trim());
                        return tags.some((t) => grpSuperNames.has(t));
                      });
                      if (grpTemplates.length === 0) return null;

                      return (
                        <div
                          key={`main-row-${grpId}`}
                          className="border-t border-[#efede7] pt-6 first:border-t-0 first:pt-1"
                        >
                          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: info.dot }}
                              />
                              <h3
                                className="text-[20px] font-semibold tracking-[-0.015em] text-[#0e1726] sm:text-[22px]"
                                style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                              >
                                {info.label}
                              </h3>
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                                style={{ backgroundColor: info.pillBg, color: info.pillText }}
                              >
                                {grpTemplates.length} designs
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                handleSelectGroup(grpId);
                                document
                                  .getElementById('templates-designs-grid')
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#e4e1d8] bg-white px-3.5 py-1 text-[11.5px] font-bold text-[#0e1726] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white"
                              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                            >
                              <span>See all</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 lg:gap-3.5">
                            {grpTemplates.slice(0, 7).map(renderCard)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              }

              // LEVEL 3: Clicking a Category (e.g., "Hindu (Jan-May)") → show one row per Sub-Category (Makar Sankranti, Pongal, ...) matching mockup!
              if (activeSuper) {
                const subMap = new Map<string, PublicTemplate[]>();
                for (const tpl of matchedLiveTemplates) {
                  const subName = (
                    tpl.primarySubCategory ??
                    tpl.categoryName ??
                    activeSuper.name
                  ).trim();
                  const existing = subMap.get(subName);
                  if (existing) existing.push(tpl);
                  else subMap.set(subName, [tpl]);
                }

                // Keep natural sub-category order from catalog first
                const orderedSubs: Array<[string, PublicTemplate[]]> = [];
                const seenSub = new Set<string>();
                for (const subLabel of activeSubCategories) {
                  const foundKey = Array.from(subMap.keys()).find(
                    (k) => k.toLowerCase() === subLabel.toLowerCase()
                  );
                  if (foundKey && !seenSub.has(foundKey)) {
                    seenSub.add(foundKey);
                    orderedSubs.push([foundKey, subMap.get(foundKey)!]);
                  }
                }
                for (const [k, list] of subMap.entries()) {
                  if (!seenSub.has(k)) orderedSubs.push([k, list]);
                }

                const info = GROUP_DOT_COLOR[activeSuper.group] ?? GROUP_DOT_COLOR.greetings!;

                return (
                  <div className="mt-6 space-y-8">
                    {orderedSubs.map(([subName, list]) => (
                      <div
                        key={`sub-row-${subName}`}
                        className="border-t border-[#efede7] pt-6 first:border-t-0 first:pt-1"
                      >
                        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: info.dot }}
                            />
                            <h3
                              className="text-[19px] font-semibold tracking-[-0.015em] text-[#0e1726] sm:text-[21px]"
                              style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                            >
                              {subName}
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href="/editor?mode=own"
                              className="inline-flex items-center gap-1 rounded-[6px] border border-[#d6bd85] bg-[#faf5e8] px-3 py-1 text-[11px] font-bold text-[#8c641c] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white"
                              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>Customize by own</span>
                            </a>
                            <span
                              className="text-[12px] font-medium text-slate-500"
                              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                            >
                              {list.length} {list.length === 1 ? 'design' : 'designs'}
                            </span>
                          </div>
                        </div>

                        {/* Exact 5-card clean row matching user mockup */}
                        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5 lg:gap-4">
                          {list.slice(0, 5).map(renderCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }

              // LEVEL 2: Clicking Greetings / Invitations / Wishes / Business → show Category rows (National, Hindu (Jan-May), Hindu (Jun-Sep), Hindu (Oct-Dec), Muslim, ...)
              const sectionsMap = new Map<
                string,
                {
                  name: string;
                  group: SuperCategoryGroup | 'other';
                  meta: SuperCategoryMeta | null;
                  templates: PublicTemplate[];
                }
              >();

              for (const tpl of matchedLiveTemplates) {
                const rawName = (
                  tpl.primarySuperCategory ??
                  tpl.superCategoryName ??
                  tpl.categoryName ??
                  'Other Designs'
                ).trim();
                const key = rawName.toLowerCase();
                let entry = sectionsMap.get(key);
                if (!entry) {
                  const foundMeta =
                    superCategories.find(
                      (sc) => sc.name.toLowerCase() === key
                    ) ?? null;
                  entry = {
                    name: foundMeta?.name ?? rawName,
                    group: foundMeta?.group ?? 'other',
                    meta: foundMeta,
                    templates: [],
                  };
                  sectionsMap.set(key, entry);
                }
                entry.templates.push(tpl);
              }

              const orderedSections = Array.from(sectionsMap.values()).sort(
                (a, b) => {
                  const ia = a.meta ? superCategories.indexOf(a.meta) : 999;
                  const ib = b.meta ? superCategories.indexOf(b.meta) : 999;
                  return ia - ib;
                }
              );

              const shownSections = orderedSections.slice(0, visibleCategoryRows);
              const hiddenSectionsCount = Math.max(
                0,
                orderedSections.length - shownSections.length
              );

              return (
                <div className="mt-6 space-y-8">
                  {shownSections.map((sec) => {
                    const accent = GROUP_DOT_COLOR[sec.group] ?? GROUP_DOT_COLOR.greetings!;
                    return (
                      <div
                        key={`cat-row-${sec.name}`}
                        className="border-t border-[#efede7] pt-6 first:border-t-0 first:pt-1"
                      >
                        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: accent.dot }}
                            />
                            <h3
                              className="text-[19px] font-semibold tracking-[-0.015em] text-[#0e1726] sm:text-[21px]"
                              style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
                            >
                              {sec.name}
                            </h3>
                            <span
                              className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold"
                              style={{
                                backgroundColor: accent.pillBg,
                                color: accent.pillText,
                              }}
                            >
                              {sec.templates.length}{' '}
                              {sec.templates.length === 1 ? 'design' : 'designs'}
                            </span>
                          </div>

                          {sec.meta && (
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectSuper(sec.meta!);
                                document
                                  .getElementById('templates-designs-grid')
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#e4e1d8] bg-white px-3.5 py-1 text-[11.5px] font-bold text-[#0e1726] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white"
                              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                            >
                              <span>See all</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 lg:gap-3.5">
                          {sec.templates.slice(0, 7).map(renderCard)}
                        </div>
                      </div>
                    );
                  })}

                  {hiddenSectionsCount > 0 && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCategoryRows((n) => n + 10)}
                        className="rounded-full border border-[#dcd8ce] bg-white px-6 py-2.5 text-[12.5px] font-bold text-[#0e1726] shadow-2xs transition hover:border-[#c59a42] hover:bg-[#faf5e8]"
                        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                      >
                        Show more categories ({hiddenSectionsCount} more)
                      </button>
                    </div>
                  )}
                </div>
              );
            })() : (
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

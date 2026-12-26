import { ChevronDown, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EventInvitationsSection } from './EventInvitationsSection';
import { ExploreTrendingSection } from './ExploreTrendingSection';
import { ExploreWhatsTrendingSection } from './ExploreWhatsTrendingSection';
import { FestivalGreetingsSection } from './FestivalGreetingsSection';
import { Header, WishyLogo, type Currency } from './Header';
import { HeroSection } from './HeroSection';
import { TrendingSection } from './TrendingSection';
import { UpcomingSpecialEventsSection } from './UpcomingSpecialEventsSection';

interface PublicTemplate {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  categoryName: string | null;
  previewUrl: string | null;
  width: number;
  height: number;
  tier: 'free' | 'premium';
  priceCents: number;
}

const API_BASE =
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787';

const TYPE_OPTIONS = [
  'Templates',
  'All Templates',
  'Event Invitations',
  'Festival Greetings',
  'Wedding',
  'Birthday',
];

const STYLE_OPTIONS = [
  'Style',
  'Minimal',
  'Royal',
  'Editorial',
  'Floral',
  'Festive',
];

const LANGUAGE_OPTIONS = ['Language', 'English', 'Hindi', 'Gujarati', 'Marathi'];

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

interface FilterDropdownProps {
  label: string;
  options: string[];
  value: string;
  isHighlighted?: boolean;
  onChange: (value: string) => void;
}

function FilterDropdown({
  label,
  options,
  value,
  isHighlighted = false,
  onChange,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 rounded-[6px] border px-4 py-1.5 text-[12px] font-semibold transition ${isHighlighted
          ? 'border-[#d8b873] bg-[#fdfaf2] text-[#0e1726] shadow-[0_1px_4px_rgba(185,142,59,0.12)]'
          : 'border-[#e3e0d7] bg-white text-slate-700 hover:border-[#cfc9ba]'
          }`}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span>{value || label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''
            }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-1/2 z-30 mt-2 w-44 -translate-x-1/2 overflow-hidden rounded-2xl border border-[#ebe7dc] bg-white p-1.5 shadow-[0_12px_30px_-8px_rgba(14,23,38,0.16)]"
        >
          {options.map((option) => {
            const active = value === option;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] font-medium transition ${active
                  ? 'bg-[#f7f3eb] font-semibold text-[#0e1726]'
                  : 'text-slate-600 hover:bg-[#f7f5f0] hover:text-[#0e1726]'
                  }`}
              >
                <span>{option}</span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b98e3b]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HomeApp() {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('Templates');
  const [selectedStyle, setSelectedStyle] = useState('Style');
  const [selectedLanguage, setSelectedLanguage] = useState('Language');
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/public/templates`)
      .then((res) => res.json())
      .then((json: { success: boolean; data?: PublicTemplate[] }) => {
        if (json.success && json.data) {
          setTemplates(json.data);
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const focusSearch = () => {
    const el = document.getElementById('templates-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 300);
  };

  const handleExploreSeason = (query: string) => {
    setSearchQuery(query);
    setSelectedType('Templates');
    const el = document.getElementById('templates-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategoryJump = (filter: string) => {
    if (filter === 'All') {
      setSelectedType('Templates');
    } else {
      setSelectedType(filter);
    }
  };

  const handleSelectOccasion = (
    label: string,
    section: 'Event Invitations' | 'Festival Greetings'
  ) => {
    setSelectedType(section);
    setSearchQuery(label);
    const el = document.getElementById('templates-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('Templates');
    setSelectedStyle('Style');
    setSelectedLanguage('Language');
  };

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    selectedType !== 'Templates' ||
    selectedStyle !== 'Style' ||
    selectedLanguage !== 'Language';

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((tpl) => {
      const haystack = `${tpl.title} ${tpl.description ?? ''} ${tpl.categoryName ?? ''
        }`.toLowerCase();
      if (q && !haystack.includes(q)) return false;

      if (
        selectedType !== 'Templates' &&
        selectedType !== 'All Templates' &&
        selectedType !== 'Event Invitations' &&
        selectedType !== 'Festival Greetings'
      ) {
        if (!haystack.includes(selectedType.toLowerCase())) return false;
      }

      if (selectedStyle !== 'Style') {
        if (!haystack.includes(selectedStyle.toLowerCase())) return false;
      }

      if (selectedLanguage !== 'Language' && selectedLanguage !== 'English') {
        if (!haystack.includes(selectedLanguage.toLowerCase())) return false;
      }

      return true;
    });
  }, [templates, searchQuery, selectedType, selectedStyle, selectedLanguage]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0e1726]">
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchClick={focusSearch}
        onCategoryJump={handleCategoryJump}
        onSelectOccasion={handleSelectOccasion}
      />

      <main className="flex-1">
        <HeroSection />

        <TrendingSection
          onExploreSeason={handleExploreSeason}
          templates={templates}
        />

        <FestivalGreetingsSection onSelectCategory={handleExploreSeason} />

        <ExploreWhatsTrendingSection
          onExplore={handleExploreSeason}
          currency={currency}
        />

        <UpcomingSpecialEventsSection onExplore={handleExploreSeason} />

        <EventInvitationsSection onSelectCategory={handleExploreSeason} />

        {/* Search, Filter Pills & Live Template Grid */}
        <section
          id="templates-section"
          className="scroll-mt-[76px] bg-white py-14 lg:py-16"
        >
          <div className="mx-auto max-w-[1560px] px-6 sm:px-10 lg:px-14">
            {/* Centered Search Input */}
            <div className="mx-auto max-w-[460px]">
              <label htmlFor="template-search" className="sr-only">
                Search templates
              </label>
              <div className="flex items-center gap-2.5 rounded-[6px] border border-[#e3e1da] bg-white px-4 py-2.5 shadow-[0_2px_10px_-2px_rgba(14,23,38,0.06)] transition focus-within:border-[#e6d7b4] focus-within:ring-2 focus-within:ring-[#b98e3b]/15">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  id="template-search"
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates — wedding, royal, birthday, editorial..."
                  className="w-full bg-transparent text-[12.5px] text-[#0e1726] placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-[#0e1726]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={clearFilters}
                aria-label="Reset filters"
                title="Reset filters"
                className={`flex h-8 w-8 items-center justify-center rounded-[6px] border transition ${hasActiveFilter
                  ? 'border-[#e6d7b4] bg-[#f7f3eb] text-[#0e1726] hover:bg-[#f0e5cc]'
                  : 'border-[#e3e0d7] bg-white text-slate-500 hover:border-[#cfc9ba] hover:text-[#0e1726]'
                  }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>

              <FilterDropdown
                label="Templates"
                options={TYPE_OPTIONS}
                value={selectedType}
                isHighlighted={true}
                onChange={setSelectedType}
              />

              <FilterDropdown
                label="Style"
                options={STYLE_OPTIONS}
                value={selectedStyle}
                isHighlighted={selectedStyle !== 'Style'}
                onChange={setSelectedStyle}
              />

              <FilterDropdown
                label="Language"
                options={LANGUAGE_OPTIONS}
                value={selectedLanguage}
                isHighlighted={selectedLanguage !== 'Language'}
                onChange={setSelectedLanguage}
              />
            </div>

            {/* Live Published Templates Grid */}
            <div className="mt-10">
              {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-[20px] border border-[#eeece6] bg-[#f8f9fb]"
                    >
                      <div className="aspect-[4/5] w-full animate-pulse bg-[#eef0f3]" />
                      <div className="space-y-2 p-4">
                        <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#e5e7ec]" />
                        <div className="h-3 w-1/3 animate-pulse rounded bg-[#eceef2]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="mx-auto max-w-md rounded-[24px] border border-dashed border-[#dcd8ce] bg-[#fcfbf8] px-6 py-10 text-center">
                  <Sparkles className="mx-auto h-5 w-5 text-[#b98e3b]" />
                  <p className="mt-3 text-lg font-bold text-[#0e1726]">
                    {templates.length === 0
                      ? 'No published templates yet'
                      : 'No templates match your search'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {templates.length === 0
                      ? 'Publish a template from the Admin Panel to display it here.'
                      : 'Try another keyword or clear the active filters.'}
                  </p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 rounded-[6px] bg-[#0e1726] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1a2740]"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredTemplates.map((tpl) => (
                    <article
                      key={tpl.id}
                      className="group overflow-hidden rounded-[20px] border border-[#ece9e2] bg-white shadow-[0_10px_30px_-14px_rgba(14,23,38,0.08)] transition duration-300 hover:-translate-y-0.5 hover:border-[#e6d7b4] hover:shadow-md"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f6fa]">
                        {tpl.previewUrl && !brokenImages[tpl.id] ? (
                          <img
                            src={tpl.previewUrl}
                            alt={tpl.title}
                            onError={() =>
                              setBrokenImages((prev) => ({
                                ...prev,
                                [tpl.id]: true,
                              }))
                            }
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#f6f7fa] to-[#eef1f6] px-4 text-center">
                            <Sparkles className="h-5 w-5 text-[#b98e3b]/70" />
                            <span className="text-base font-bold text-[#0e1726]/80">
                              {tpl.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {tpl.width} × {tpl.height}
                            </span>
                          </div>
                        )}
                        <span
                          className={`absolute right-3 top-3 rounded-[6px] px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide shadow-sm ${tpl.tier === 'free'
                            ? 'bg-white/95 text-[#1d4433]'
                            : 'bg-[#0e1726]/95 text-[#f2d59b]'
                            }`}
                        >
                          {formatPrice(tpl.tier, tpl.priceCents, currency)}
                        </span>
                      </div>

                      <div className="p-4">
                        <h3 className="truncate text-[14px] font-semibold text-[#0e1726]">
                          {tpl.title}
                        </h3>
                        <p className="mt-1 truncate text-[11.5px] text-slate-500">
                          {tpl.categoryName ?? 'Invitation Template'} ·{' '}
                          {tpl.width}×{tpl.height}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="border-t border-[#efede7] bg-white py-14 lg:py-16">
          <ExploreTrendingSection
            onExploreCategory={handleExploreSeason}
            templates={templates}
          />
        </div>
      </main>

      {/* Clean Minimal Footer */}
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

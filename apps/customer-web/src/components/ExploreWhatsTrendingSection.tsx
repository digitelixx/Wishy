import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Currency } from './Header';
import { renderCreativeDesign, type DesignId } from './TrendingSection';

interface ExploreWhatsTrendingSectionProps {
  onExplore: (query: string) => void;
  currency?: Currency;
}

interface TrendingCardItem {
  id: string;
  designId: DesignId;
  title: string;
  priceInr: string;
  priceUsd: string;
  badgePill?: string;
  searchQuery: string;
}

const TRENDING_CARDS: TrendingCardItem[] = [
  {
    id: 'christmas',
    designId: 'christmas',
    title: 'Christmas Party',
    priceInr: '₹199',
    priceUsd: '$2.39',
    badgePill: 'Live Today',
    searchQuery: 'Christmas',
  },
  {
    id: 'newyear',
    designId: 'newyear',
    title: '2027 Midnight Toast',
    priceInr: '₹249',
    priceUsd: '$2.99',
    badgePill: 'Popular',
    searchQuery: 'New Year',
  },
  {
    id: 'sankranti',
    designId: 'sankranti',
    title: 'Makar Sankranti',
    priceInr: '₹149',
    priceUsd: '$1.79',
    searchQuery: 'Makar Sankranti',
  },
  {
    id: 'republic',
    designId: 'republic',
    title: '26 January Republic Day',
    priceInr: '₹99',
    priceUsd: '$1.19',
    searchQuery: 'Republic Day',
  },
  {
    id: 'eid',
    designId: 'eid',
    title: 'Eid Mubarak',
    priceInr: '₹199',
    priceUsd: '$2.39',
    badgePill: 'Featured',
    searchQuery: 'Eid-ul-Fitr',
  },
];

function triggerCharBurst(element: HTMLElement) {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  element.animate(
    [
      { transform: 'scale(1) translate3d(0, 0, 0)' },
      { transform: 'scale(0.82) translate3d(0, 4px, 0)', offset: 0.2 },
      { transform: 'scale(1.22) translate3d(0, -6px, 0)', offset: 0.55 },
      { transform: 'scale(1) translate3d(0, 0, 0)' },
    ],
    {
      duration: 520,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    }
  );
}

function InteractiveBurstPhrase({
  text,
  startOffset,
  active,
}: {
  text: string;
  startOffset: number;
  active: boolean;
}) {
  return (
    <>
      {Array.from(text).map((char, idx) => (
        <span
          key={idx}
          className={active ? 'animate-burst-char' : 'inline-block'}
          style={
            active
              ? { animationDelay: `${120 + (startOffset + idx) * 60}ms` }
              : undefined
          }
          onMouseEnter={(event) => {
            if (char !== ' ') {
              triggerCharBurst(event.currentTarget);
            }
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </>
  );
}

function TrendingFrameProductCard({
  item,
  onClick,
}: {
  item: TrendingCardItem;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Explore ${item.title}`}
      className="group relative flex aspect-[3/4.2] w-full overflow-hidden rounded-[22px] border border-[#e9e5dc] bg-white shadow-[0_18px_38px_-20px_rgba(14,23,38,0.24)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_54px_-20px_rgba(14,23,38,0.34)] focus:outline-none lg:aspect-auto lg:h-[clamp(285px,calc(100svh-235px),440px)]"
    >
      <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        {renderCreativeDesign(item.designId)}
      </div>

      {item.badgePill && (
        <span
          className="absolute right-3.5 top-3.5 z-20 rounded-[6px] border border-white/45 bg-black/30 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          {item.badgePill}
        </span>
      )}
    </button>
  );
}

export function ExploreWhatsTrendingSection({
  onExplore,
}: ExploreWhatsTrendingSectionProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [headingVisible, setHeadingVisible] = useState(false);
  const [headingRef, setHeadingRef] = useState<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!headingRef || headingVisible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setHeadingVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHeadingVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(headingRef);
    return () => observer.disconnect();
  }, [headingRef, headingVisible]);

  const visibleCount = 4;
  const maxStart = Math.max(0, TRENDING_CARDS.length - visibleCount);
  const visibleCards = TRENDING_CARDS.slice(
    startIndex,
    startIndex + visibleCount
  );

  return (
    <section
      id="explore-whats-trending-section"
      className="flex scroll-mt-[74px] flex-col justify-center border-y border-[#efede7] bg-[#f8f6f2] py-12 lg:h-[calc(100svh-74px)] lg:min-h-[480px] lg:max-h-[820px] lg:overflow-hidden lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        <div className="grid items-stretch gap-8 lg:grid-cols-5 lg:gap-4">
          {/* Left Column: Aligned to column 1 of the 5-column grid above */}
          <div className="flex flex-col justify-between py-1 pr-2 lg:col-span-1">
            <div>
              <div className="flex items-center gap-3">
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8c6821]"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  Trending Now
                </span>
                <span className="h-px w-8 bg-[#c59a42]/65" aria-hidden="true" />
              </div>

              <h2
                ref={setHeadingRef}
                className="mt-4 text-[34px] font-medium leading-[1.05] tracking-[-0.025em] text-[#0e1726] sm:text-[40px] lg:text-[46px]"
                style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
              >
                <span className="block">
                  <InteractiveBurstPhrase
                    text="Explore"
                    startOffset={0}
                    active={headingVisible}
                  />
                </span>
                <span className="block">
                  <InteractiveBurstPhrase
                    text="what's"
                    startOffset={8}
                    active={headingVisible}
                  />
                </span>
                <span className="block text-[#c59a42]">
                  <InteractiveBurstPhrase
                    text="trending"
                    startOffset={15}
                    active={headingVisible}
                  />
                </span>
              </h2>

              <p
                className="mt-4 text-[13px] leading-[1.6] text-slate-600"
                style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
              >
                Discover our most loved invitations, crafted with care.
              </p>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onExplore('')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-[6px] bg-[#0e1726] px-4 py-2.5 text-[12px] font-bold tracking-[0.01em] text-white transition hover:bg-[#1a2740]"
                style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
              >
                <span>View Full Collection</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStartIndex((prev) => Math.max(0, prev - 1))}
                  disabled={startIndex === 0}
                  aria-label="Previous trending frames"
                  className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#dcd8ce] bg-white text-[#0e1726] transition hover:border-[#0e1726] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStartIndex((prev) => Math.min(maxStart, prev + 1))
                  }
                  disabled={startIndex >= maxStart}
                  aria-label="Next trending frames"
                  className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#0e1726] text-white transition hover:bg-[#1a2740] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span
                  className="ml-1 text-[11.5px] font-semibold text-slate-500"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {startIndex + 1}–{Math.min(startIndex + visibleCount, TRENDING_CARDS.length)} of {TRENDING_CARDS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Cards aligned pixel-for-pixel under columns 2–5 above */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-4 lg:gap-4">
            {visibleCards.map((card) => (
              <TrendingFrameProductCard
                key={card.id}
                item={card}
                onClick={() => onExplore(card.searchQuery)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';

interface UpcomingSpecialEventsSectionProps {
  onExplore: (query: string) => void;
}

type SpecialEventDesignId =
  | 'wedding'
  | 'birthday'
  | 'baby'
  | 'family'
  | 'business'
  | 'anniversary';

interface SpecialEventCardItem {
  id: SpecialEventDesignId;
  label: string;
  searchQuery: string;
  badgePill?: string;
}

const SPECIAL_EVENT_CARDS: SpecialEventCardItem[] = [
  {
    id: 'wedding',
    label: 'Wedding',
    searchQuery: 'Wedding',
    badgePill: 'Popular',
  },
  {
    id: 'birthday',
    label: 'Birthday',
    searchQuery: 'Birthday',
    badgePill: 'Trending',
  },
  {
    id: 'baby',
    label: 'New Baby',
    searchQuery: 'Baby',
  },
  {
    id: 'family',
    label: 'Religious & Family',
    searchQuery: 'Griha Pravesh',
  },
  {
    id: 'business',
    label: 'Business & Career',
    searchQuery: 'Corporate',
    badgePill: 'Featured',
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    searchQuery: 'Anniversary',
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

function WeddingEventDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#13223b] via-[#0e192c] to-[#080f1b] px-3.5 py-7 text-center">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path
          d="M22 398V148C22 76 79 26 150 26C221 26 278 76 278 148V398H22Z"
          stroke="#dfb663"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        <path
          d="M32 388V152C32 88 84 40 150 40C216 40 268 88 268 152V388H32Z"
          stroke="#f2d59b"
          strokeWidth="0.7"
          strokeDasharray="3 5"
          strokeOpacity="0.35"
        />
        <circle cx="150" cy="26" r="3" fill="#dfb663" />
      </svg>

      <div className="relative z-10 mt-8">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#f2d59b]/85"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Wedding
        </p>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-3 h-10 w-12" viewBox="0 0 48 40" fill="none" aria-hidden="true">
          <path d="M24 4L30 16L24 28L18 16L24 4Z" stroke="#f2d59b" strokeWidth="1.2" />
          <path d="M24 28C17 24 11 19 8 11C15 13 21 18 24 28Z" stroke="#dfb663" strokeWidth="1.1" fill="rgba(223,182,99,0.12)" />
          <path d="M24 28C31 24 37 19 40 11C33 13 27 18 24 28Z" stroke="#dfb663" strokeWidth="1.1" fill="rgba(223,182,99,0.12)" />
        </svg>

        <h3
          className="text-[31px] font-semibold italic leading-[1.0] text-[#f7e1ad] xl:text-[35px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Ananya
          <span className="my-0.5 block text-[17px] not-italic text-[#dfb663]">&amp;</span>
          Kabir
        </h3>
        <div className="my-2.5 h-px w-14 bg-[#dfb663]/50" />
        <p
          className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#f2d59b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Dec 14 · Udaipur
        </p>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-semibold uppercase tracking-[0.16em] text-[#aebad0]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Save The Date · RSVP
      </p>
    </div>
  );
}

function BirthdayEventDesign() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f8f1e4] p-4 text-left">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#e35c36]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-22 w-[62%] bg-[#1a3c6b]" style={{ height: '84px' }} />
      <div className="pointer-events-none absolute bottom-0 right-0 h-22 w-[38%] bg-[#e8ae32]" style={{ height: '84px' }} />
      <div className="pointer-events-none absolute inset-x-0 top-[44%] h-[2.5px] bg-[#0e1726]" />

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="rounded-[4px] bg-[#0e1726] px-2 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.18em] text-[#f8f1e4]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Birthday
        </span>
      </div>

      <div className="relative z-10">
        <p
          className="text-[82px] font-extrabold leading-[0.78] tracking-[-0.06em] text-[#0e1726] xl:text-[90px]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          30
        </p>
        <p
          className="mt-2 inline-block bg-[#f8f1e4] pr-2 text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#0e1726]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Thirty &amp; Bold
        </p>
      </div>

      <div className="relative z-10 flex items-end justify-between pb-1">
        <p
          className="text-[7.5px] font-extrabold uppercase tracking-[0.14em] text-white"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          8 PM · Rooftop
        </p>
        <p
          className="text-[7px] font-extrabold uppercase tracking-[0.12em] text-[#0e1726]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          DJ &amp; Cake
        </p>
      </div>
    </div>
  );
}

function BabyEventDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fff8f5] via-[#faeae3] to-[#f2d6cc] px-3.5 py-7 text-center">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M0 330C64 296 144 356 218 318C262 296 286 312 300 308V420H0V330Z" fill="#e8b8a8" fillOpacity="0.45" />
        <path d="M84 94L86 100L92 102L86 104L84 110L82 104L76 102L82 100L84 94Z" fill="#c59a42" fillOpacity="0.7" />
        <path d="M220 112L221.5 117L226 118.5L221.5 120L220 125L218.5 120L214 118.5L218.5 117L220 112Z" fill="#c59a42" fillOpacity="0.65" />
      </svg>

      <span
        className="relative z-10 mt-3 rounded-[6px] bg-white/80 px-2.5 py-1 text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#9c4c40]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        New Baby
      </span>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-2 h-11 w-11" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M29 10C21.5 10 15.5 16 15.5 23.5C15.5 31 21.5 37 29 37C31.7 37 34.2 36.2 36.3 34.8C33.8 38 29.8 40 25.5 40C17.5 40 11 33.5 11 25.5C11 17.5 17.5 11 25.5 11C26.7 11 27.9 11.1 29 11.4V10Z" fill="#c59a42" fillOpacity="0.88" />
        </svg>
        <h3
          className="text-[36px] font-semibold italic leading-[0.95] text-[#7a332d] xl:text-[40px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Oh
          <span className="block not-italic">Baby!</span>
        </h3>
        <div className="mx-auto my-2.5 flex w-14 items-center gap-1.5">
          <span className="h-px flex-1 bg-[#9c4b42]/35" />
          <span className="h-1 w-1 rotate-45 bg-[#c59a42]" />
          <span className="h-px flex-1 bg-[#9c4b42]/35" />
        </div>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-bold uppercase tracking-[0.16em] text-[#7a332d]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Shower · Naming · Brunch
      </p>
    </div>
  );
}

function FamilyEventDesign() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#efe4d4] px-3.5 py-6 text-center">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M0 420V165C0 96 68 54 150 54C232 54 300 96 300 165V420H0Z" fill="#d97c4a" />
        <path d="M36 420V198C36 144 88 108 150 108C212 108 264 144 264 198V420H36Z" fill="#214636" />
        <path d="M74 420V238C74 198 108 170 150 170C192 170 226 198 226 238V420H74Z" fill="#efe4d4" />
        <path d="M150 198C144 206 141 211 141 216C141 221 145 225 150 225C155 225 159 221 159 216C159 211 156 206 150 198Z" fill="#d9822b" />
      </svg>

      <p
        className="relative z-10 text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#5c321b]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Religious &amp; Family
      </p>

      <div className="relative z-10 mt-auto pb-4">
        <h3
          className="text-[28px] font-bold leading-[0.95] text-[#1f3b2e] xl:text-[32px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Griha
          <span className="block italic text-[#c45b2b]">Pravesh</span>
        </h3>
        <p
          className="mt-2 text-[6.5px] font-bold uppercase tracking-[0.16em] text-[#5c321b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Puja · Lunch · Blessings
        </p>
      </div>
    </div>
  );
}

function BusinessEventDesign() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#173054] via-[#10233f] to-[#0a1628] p-4 text-left">
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-20" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M60 0V420M120 0V420M180 0V420M240 0V420M0 70H300M0 140H300M0 210H300M0 280H300M0 350H300" stroke="#9fc0ed" strokeWidth="0.6" />
        <circle cx="240" cy="70" r="38" stroke="#dfb663" strokeWidth="1" strokeOpacity="0.8" />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="rounded-[4px] bg-[#dfb663] px-2 py-0.5 text-[6px] font-bold uppercase tracking-[0.18em] text-[#0a1628]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Business &amp; Career
        </span>
      </div>

      <div className="relative z-10">
        <h3
          className="text-[27px] font-bold leading-[1.0] tracking-[-0.02em] text-white xl:text-[31px]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          Summit
          <span className="mt-1 block font-medium text-[#dfb663]">Gala 2027</span>
        </h3>
        <div className="my-2.5 h-px w-12 bg-[#dfb663]/70" />
        <p
          className="text-[7px] font-semibold uppercase tracking-[0.16em] text-[#cbd8eb]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Keynote · Awards · Launch
        </p>
      </div>

      <p
        className="relative z-10 border-t border-white/15 pt-2.5 text-[6.5px] font-bold uppercase tracking-[0.16em] text-[#dfb663]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Corporate · VIP RSVP
      </p>
    </div>
  );
}

function AnniversaryEventDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#174333] via-[#103025] to-[#081b14] px-3.5 py-7 text-center">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#dfb663]/45" />
      <div className="pointer-events-none absolute inset-[17px] rounded-[10px] border border-[#dfb663]/20" />

      <p
        className="relative z-10 mt-3 text-[7px] font-bold uppercase tracking-[0.26em] text-[#f2d59b]/85"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Anniversary
      </p>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-3 h-10 w-14" viewBox="0 0 64 44" fill="none" aria-hidden="true">
          <circle cx="25" cy="22" r="13" stroke="#f2d59b" strokeWidth="1.5" />
          <circle cx="39" cy="22" r="13" stroke="#dfb663" strokeWidth="1.5" />
        </svg>
        <h3
          className="text-[32px] font-bold leading-none text-[#f7e1ad] xl:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          25 Years
        </h3>
        <p
          className="mt-1.5 text-[17px] italic text-[#dfb663]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Silver Jubilee
        </p>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-semibold uppercase tracking-[0.16em] text-[#cde0d5]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Dinner · Toast · Forever
      </p>
    </div>
  );
}

function renderSpecialEventDesign(id: SpecialEventDesignId) {
  switch (id) {
    case 'wedding':
      return <WeddingEventDesign />;
    case 'birthday':
      return <BirthdayEventDesign />;
    case 'baby':
      return <BabyEventDesign />;
    case 'family':
      return <FamilyEventDesign />;
    case 'business':
      return <BusinessEventDesign />;
    case 'anniversary':
      return <AnniversaryEventDesign />;
  }
}

export function UpcomingSpecialEventsSection({
  onExplore,
}: UpcomingSpecialEventsSectionProps) {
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

  const visibleCount = 5;
  const maxStart = Math.max(0, SPECIAL_EVENT_CARDS.length - visibleCount);
  const visibleCards = SPECIAL_EVENT_CARDS.slice(
    startIndex,
    startIndex + visibleCount
  );

  return (
    <section
      id="upcoming-special-events-section"
      className="flex scroll-mt-[74px] flex-col justify-center border-t border-[#efede7] bg-white py-12 lg:h-[calc(100svh-74px)] lg:min-h-[520px] lg:max-h-[860px] lg:overflow-hidden lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        {/* Top Row: Left label + Centered Headline + Right Explore more CTA */}
        <div className="relative flex flex-col items-center justify-center gap-2 md:flex-row">
          <div
            className="text-[13px] font-semibold tracking-[-0.01em] text-[#0e1726] md:absolute md:left-0"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
          >
            <span style={{ fontFamily: '"Manrope", Arial, sans-serif' }}>
              Special Events · Live
            </span>
          </div>

          <h2
            ref={setHeadingRef}
            className="text-center text-[34px] font-medium leading-tight tracking-[-0.025em] text-[#0e1726] sm:text-[40px] lg:text-[46px]"
            style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
          >
            <InteractiveBurstPhrase
              text="Upcoming special "
              startOffset={0}
              active={headingVisible}
            />
            <span className="text-[#c59a42]">
              <InteractiveBurstPhrase
                text="events"
                startOffset={17}
                active={headingVisible}
              />
            </span>
          </h2>

          <button
            type="button"
            onClick={() => onExplore('')}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dcd8ce] bg-white px-4 py-2 text-[12.5px] font-bold tracking-[-0.01em] text-[#0e1726] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white md:absolute md:right-0"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
          >
            <span style={{ fontFamily: '"Manrope", Arial, sans-serif' }}>
              Explore more
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 5 Tall Pure Vector/CSS Handcrafted Category Designs */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:mt-7 lg:grid-cols-5 lg:gap-4">
          {visibleCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onExplore(card.searchQuery)}
              aria-label={`Explore ${card.label}`}
              className="group relative flex aspect-[3/4.2] w-full flex-col overflow-hidden rounded-[22px] border border-[#e9e5dc] shadow-[0_18px_38px_-20px_rgba(14,23,38,0.24)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_54px_-20px_rgba(14,23,38,0.36)] focus:outline-none lg:aspect-auto lg:h-[clamp(280px,calc(100svh-275px),430px)]"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {renderSpecialEventDesign(card.id)}
              </div>

              {card.badgePill && (
                <span
                  className="absolute right-3.5 top-3.5 z-20 rounded-[6px] border border-white/45 bg-black/30 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md"
                  style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                >
                  {card.badgePill}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Bottom Row: Subtle Left Description + Right Carousel Arrow Controls */}
        <div className="mt-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p
            className="max-w-[380px] text-[13px] leading-[1.6] text-slate-500"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
          >
            Handcrafted invitations for weddings, birthdays, new babies,
            family pujas, and business milestones.
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setStartIndex((prev) => Math.max(0, prev - 1))}
              disabled={startIndex === 0}
              aria-label="Previous special events"
              className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#dcd8ce] bg-white text-[#0e1726] transition hover:border-[#0e1726] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setStartIndex((prev) => Math.min(maxStart, prev + 1))
              }
              disabled={startIndex >= maxStart}
              aria-label="Next special events"
              className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#0e1726] text-white transition hover:bg-[#1a2740] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

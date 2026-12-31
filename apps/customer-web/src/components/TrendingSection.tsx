import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  getEventCountdown,
  getUpcomingFestivals,
} from '../data/upcomingFestivals';
import {
  CHILDRENS_DAY_PLAY_TEMPLATE,
  CHILDRENS_DAY_VECTOR_TEMPLATE,
} from '../data/weddingVectorTemplates';
import { WeddingVectorArtwork } from './WeddingVectorThumbnail';

interface TemplateSummary {
  id?: number;
  title: string;
  description: string | null;
  categoryName: string | null;
  previewUrl?: string | null;
}

interface TrendingSectionProps {
  onExploreSeason: (query: string) => void;
  templates?: TemplateSummary[];
  footerControls?: ReactNode;
}

export type DesignId =
  | 'childrens-day'
  | 'childrens-day-play'
  | 'christmas'
  | 'newyear'
  | 'sankranti'
  | 'republic'
  | 'eid'
  | 'holi';

interface CreativeCardItem {
  id: DesignId;
  label: string;
  searchQuery: string;
  vectorId?: string;
  badgePill?: string;
}

const CREATIVE_CARDS: CreativeCardItem[] = [
  {
    id: 'childrens-day',
    label: "Children's Day Party Invite",
    searchQuery: "Children's Day",
    vectorId: 'childrens-day-party',
    badgePill: 'Live Today',
  },
  {
    id: 'childrens-day-play',
    label: "Children's Day Playtime Invite",
    searchQuery: "Children's Day",
    vectorId: 'childrens-day-play',
    badgePill: 'Popular',
  },
  { id: 'sankranti', label: 'Makar Sankranti Kite Invite', searchQuery: 'Makar Sankranti' },
  { id: 'republic', label: 'Republic Day Greeting Card', searchQuery: 'Republic Day' },
  { id: 'eid', label: 'Eid Mubarak Crescent Card', searchQuery: 'Eid-ul-Fitr', badgePill: 'Featured' },
  { id: 'holi', label: 'Holi Color Splash Invite', searchQuery: 'Holi' },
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

export function InteractiveBurstPhrase({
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

function ChristmasCreativeDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#6e1c1a] via-[#561413] to-[#2e0909] px-3.5 py-6 text-center">
      {/* Top pine branch & hanging gold baubles */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full" viewBox="0 0 300 110" fill="none" aria-hidden="true">
        <path d="M-10 0C40 34 90 22 150 40C210 22 260 34 310 0V-10H-10V0Z" fill="#173f2c" />
        <path d="M0 16C45 38 95 28 150 46C205 28 255 38 300 16" stroke="#286144" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.7" />
        {/* Bauble strings */}
        <line x1="62" y1="22" x2="62" y2="58" stroke="#e5c171" strokeWidth="1" />
        <line x1="150" y1="36" x2="150" y2="62" stroke="#e5c171" strokeWidth="1" />
        <line x1="238" y1="22" x2="238" y2="64" stroke="#e5c171" strokeWidth="1" />
        {/* Baubles */}
        <circle cx="62" cy="68" r="11" fill="url(#goldBall)" />
        <circle cx="150" cy="70" r="9" fill="#c9362e" stroke="#f2d59b" strokeWidth="1.2" />
        <circle cx="238" cy="75" r="12" fill="url(#goldBall)" />
        {/* Twinkling stars */}
        <circle cx="34" cy="78" r="1.8" fill="#f5dba0" />
        <circle cx="110" cy="86" r="1.5" fill="#f5dba0" />
        <circle cx="195" cy="92" r="2" fill="#f5dba0" />
        <circle cx="268" cy="52" r="1.5" fill="#f5dba0" />
        <defs>
          <radialGradient id="goldBall" cx="35%" cy="30%" r="70%">
            <stop stopColor="#fff0c2" />
            <stop offset="0.55" stopColor="#d9a643" />
            <stop offset="1" stopColor="#8a6017" />
          </radialGradient>
        </defs>
      </svg>

      {/* Delicate inner frame */}
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#f2d59b]/35" />

      <div className="relative z-10 mt-14">
        <p className="text-[7.5px] font-bold uppercase tracking-[0.22em] text-[#f2d59b]/85">
          You Are Invited To
        </p>
        <h3
          className="mt-2 text-[34px] font-semibold italic leading-[0.95] text-[#f7e1ad] drop-shadow-[0_2px_12px_rgba(242,213,155,0.45)] xl:text-[38px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Christmas
          <span className="mt-1 block text-[28px] not-italic tracking-[0.04em] xl:text-[32px]">
            PARTY
          </span>
        </h3>
      </div>

      {/* Date pill & details */}
      <div className="relative z-10 mb-14 w-full space-y-2.5">
        <div className="mx-auto inline-flex items-center gap-2 rounded-[6px] border border-[#f2d59b]/45 bg-[#8a231e]/80 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#fdf2da]">
          <span>Dec</span>
          <span className="h-3 w-px bg-[#f2d59b]/45" />
          <span className="text-[14px] leading-none text-[#f5d896]">25</span>
          <span className="h-3 w-px bg-[#f2d59b]/45" />
          <span>8 PM</span>
        </div>
        <p className="text-[7px] font-semibold uppercase tracking-[0.14em] text-[#f2d59b]/75">
          Music · Dinner · Warm Cheers
        </p>
      </div>

      {/* Minimal gift box & corner trees silhouette at bottom */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 300 80" fill="none" aria-hidden="true">
        <path d="M-8 80L30 22L68 80H-8Z" fill="#173f2c" />
        <path d="M232 80L270 20L308 80H232Z" fill="#173f2c" />
        <rect x="128" y="44" width="44" height="36" rx="3" fill="#21533b" stroke="#f2d59b" strokeWidth="1" strokeOpacity="0.6" />
        <rect x="147" y="44" width="6" height="36" fill="#dfb663" />
        <rect x="128" y="58" width="44" height="5" fill="#dfb663" />
        <path d="M150 44C144 33 135 34 136 40C137 44 145 44 150 44Z" stroke="#f2d59b" strokeWidth="1.5" />
        <path d="M150 44C156 33 165 34 164 40C163 44 155 44 150 44Z" stroke="#f2d59b" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function NewYearCreativeDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0d182b] via-[#101f36] to-[#080e19] px-3.5 py-7 text-center">
      {/* Art-Deco sunburst rays radiating behind 2027 */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-35" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <g stroke="#dfb663" strokeWidth="0.9">
          <line x1="150" y1="210" x2="150" y2="10" />
          <line x1="150" y1="210" x2="260" y2="28" />
          <line x1="150" y1="210" x2="40" y2="28" />
          <line x1="150" y1="210" x2="300" y2="120" />
          <line x1="150" y1="210" x2="0" y2="120" />
          <line x1="150" y1="210" x2="300" y2="300" />
          <line x1="150" y1="210" x2="0" y2="300" />
        </g>
        <circle cx="150" cy="180" r="112" stroke="#dfb663" strokeWidth="0.8" strokeDasharray="4 6" />
        <circle cx="150" cy="180" r="88" stroke="#f2d59b" strokeWidth="0.8" strokeOpacity="0.5" />
      </svg>

      {/* Ornate double corner hairline frame */}
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#dfb663]/50" />
      <div className="pointer-events-none absolute inset-[18px] rounded-[10px] border border-[#dfb663]/22" />

      <div className="relative z-10 mt-2">
        <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#f2d59b]/85">
          New Year&apos;s Eve Gala
        </p>
      </div>

      {/* Main focal centerpiece */}
      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-2 h-16 w-20" viewBox="0 0 80 64" fill="none" aria-hidden="true">
          <path d="M40 4L41.5 9L46.5 10.5L41.5 12L40 17L38.5 12L33.5 10.5L38.5 9L40 4Z" fill="#f2d59b" />
          <g transform="rotate(-14 31 36)">
            <path d="M26 18H36L34 38C33.6 40.5 32 42 31 42C30 42 28.4 40.5 28 38L26 18Z" stroke="#f2d59b" strokeWidth="1.5" fill="rgba(242,213,155,0.16)" />
            <line x1="31" y1="42" x2="31" y2="56" stroke="#f2d59b" strokeWidth="1.5" />
            <line x1="25" y1="56" x2="37" y2="56" stroke="#f2d59b" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <g transform="rotate(14 49 36)">
            <path d="M44 18H54L52 38C51.6 40.5 50 42 49 42C48 42 46.4 40.5 46 38L44 18Z" stroke="#f2d59b" strokeWidth="1.5" fill="rgba(242,213,155,0.16)" />
            <line x1="49" y1="42" x2="49" y2="56" stroke="#f2d59b" strokeWidth="1.5" />
            <line x1="43" y1="56" x2="55" y2="56" stroke="#f2d59b" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>

        <h3
          className="text-[52px] font-bold leading-none tracking-[0.04em] text-[#f5dba0] xl:text-[58px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          2027
        </h3>
        <p
          className="mt-1 text-[19px] italic text-[#dfb663] xl:text-[21px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Midnight Toast
        </p>
      </div>

      <div className="relative z-10 space-y-2 pb-1">
        <div className="mx-auto h-px w-20 bg-gradient-to-r from-transparent via-[#dfb663] to-transparent" />
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f2d59b]">
          Dec 31 · 9:00 PM
        </p>
        <p className="text-[7px] font-semibold uppercase tracking-[0.14em] text-[#aebad0]">
          Skyline Rooftop · Dress in Gold
        </p>
      </div>
    </div>
  );
}

function SankrantiCreativeDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fff5df] via-[#ffe6bc] to-[#f8c47a] px-3.5 py-7 text-center">
      {/* Golden sun halo */}
      <div className="pointer-events-none absolute -top-12 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#fffaf0]/75 blur-xl" />

      {/* Soaring colorful diamond kites SVG */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        {/* Kite 1 (terracotta) */}
        <path d="M56 78C68 118 44 150 58 205" stroke="#9e471a" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.45" />
        <g transform="rotate(-14 68 62)">
          <path d="M68 30L94 62L68 94L42 62L68 30Z" fill="#c94f2a" />
          <path d="M68 30L68 94L42 62L68 30Z" fill="#e06e3a" />
          <line x1="68" y1="30" x2="68" y2="94" stroke="#fff5df" strokeWidth="1" strokeOpacity="0.7" />
          <line x1="42" y1="62" x2="94" y2="62" stroke="#fff5df" strokeWidth="1" strokeOpacity="0.7" />
        </g>

        {/* Kite 2 (teal) */}
        <path d="M236 108C226 146 250 185 232 232" stroke="#16453a" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.4" />
        <g transform="rotate(16 226 88)">
          <path d="M226 62L248 88L226 114L204 88L226 62Z" fill="#1b6b5a" />
          <path d="M226 62L226 114L204 88L226 62Z" fill="#2c8c75" />
          <line x1="226" y1="62" x2="226" y2="114" stroke="#fff5df" strokeWidth="1" strokeOpacity="0.7" />
        </g>

        {/* Distant mini sun rays */}
        <circle cx="150" cy="36" r="24" fill="#f7b445" fillOpacity="0.3" />
        <circle cx="150" cy="36" r="14" fill="#e6911e" fillOpacity="0.55" />

        {/* Subtle bottom rolling skyline hills */}
        <path d="M0 375C70 345 140 385 215 352C255 335 280 355 300 348V420H0V375Z" fill="#a8491e" fillOpacity="0.22" />
        <path d="M0 392C90 368 185 405 300 378V420H0V392Z" fill="#823412" fillOpacity="0.28" />
      </svg>

      {/* Thin frame */}
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#9e471a]/28" />

      <div className="relative z-10 mt-16">
        <span className="inline-block rounded-[6px] bg-[#9e471a]/12 px-2.5 py-1 text-[7px] font-bold uppercase tracking-[0.18em] text-[#8c3d14]">
          Harvest Celebration
        </span>
      </div>

      <div className="relative z-10">
        <h3
          className="text-[32px] font-bold leading-[1.02] text-[#5e2409] xl:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Makar
          <span className="block italic text-[#a84316]">Sankranti</span>
        </h3>
        <div className="mx-auto my-2.5 flex w-20 items-center gap-1.5">
          <span className="h-px flex-1 bg-[#8c3d14]/40" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#a84316]" />
          <span className="h-px flex-1 bg-[#8c3d14]/40" />
        </div>
        <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#7c3512]">
          January 14 · 2027
        </p>
      </div>

      <p className="relative z-10 pb-2 text-[7px] font-semibold uppercase tracking-[0.13em] text-[#6b2b0d]/80">
        Kites · Til-Gul · Warm Sunshine
      </p>
    </div>
  );
}

function RepublicCreativeDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fffbf5] via-[#ffffff] to-[#f4f9f6] px-3.5 py-7 text-center">
      {/* Artistic flowing tricolor ribbon waves */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full" viewBox="0 0 300 110" fill="none" aria-hidden="true">
        <path d="M-10 24C60 66 150 -8 310 38V0H-10V24Z" fill="#e08232" fillOpacity="0.9" />
        <path d="M-10 38C70 76 165 6 310 52" stroke="#f0b072" strokeWidth="6" strokeOpacity="0.45" />
      </svg>

      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full" viewBox="0 0 300 96" fill="none" aria-hidden="true">
        <path d="M-10 56C95 20 190 88 310 36V96H-10V56Z" fill="#17613f" fillOpacity="0.92" />
        <path d="M-10 42C95 8 190 76 310 24" stroke="#6ba88a" strokeWidth="5" strokeOpacity="0.45" />
      </svg>

      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#1a3366]/18" />

      <div className="relative z-10 mt-12">
        <p className="text-[8px] font-bold uppercase tracking-[0.26em] text-[#1a3366]/75">
          Proudly Celebrating
        </p>
      </div>

      {/* Minimalist 24-spoke Chakra-inspired emblem */}
      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-3 h-16 w-16 text-[#1a3366]" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="4" fill="currentColor" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="32"
              y1="10"
              x2="32"
              y2="54"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.65"
              transform={`rotate(${i * 15} 32 32)`}
            />
          ))}
        </svg>

        <h3
          className="whitespace-nowrap text-[30px] font-bold leading-none text-[#0e1726] xl:text-[34px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          26 January
        </h3>
        <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#c76a1e]">
          Republic Day
        </p>
      </div>

      <p className="relative z-10 pb-8 text-[7px] font-semibold uppercase tracking-[0.14em] text-[#1a3366]/75">
        Unity · Pride · Celebration
      </p>
    </div>
  );
}

function EidCreativeDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#134232] via-[#0e3226] to-[#081f17] px-3.5 py-7 text-center">
      {/* Islamic pointed arch gold frame */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path
          d="M24 396V128C24 72 86 44 150 20C214 44 276 72 276 128V396H24Z"
          stroke="#dfb663"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        <path
          d="M34 386V132C34 82 90 56 150 34C210 56 266 82 266 132V386H34Z"
          stroke="#f2d59b"
          strokeWidth="0.8"
          strokeDasharray="3 5"
          strokeOpacity="0.35"
        />
        {/* Hanging lantern left & right */}
        <line x1="78" y1="68" x2="78" y2="112" stroke="#dfb663" strokeWidth="1" />
        <path d="M70 112H86L83 130H73L70 112Z" fill="#dfb663" fillOpacity="0.35" stroke="#f2d59b" strokeWidth="1" />
        <line x1="222" y1="68" x2="222" y2="124" stroke="#dfb663" strokeWidth="1" />
        <path d="M214 124H230L227 142H217L214 124Z" fill="#dfb663" fillOpacity="0.35" stroke="#f2d59b" strokeWidth="1" />
      </svg>

      <div className="relative z-10 mt-10">
        <p className="text-[8px] font-bold uppercase tracking-[0.28em] text-[#f2d59b]/85">
          Blessed Wishes
        </p>
      </div>

      {/* Golden Crescent Moon */}
      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-3 h-16 w-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M39 11C28 11 19 20 19 31C19 42 28 51 39 51C43.2 51 47.1 49.7 50.3 47.4C46.7 52.6 40.7 56 34 56C22.4 56 13 46.6 13 35C13 23.4 22.4 14 34 14C35.8 14 37.5 14.2 39.2 14.7C39.1 13.5 39 12.2 39 11Z"
            fill="#f2d59b"
          />
          <path d="M44 20L45.4 24.1L49.6 25.5L45.4 26.9L44 31L42.6 26.9L38.4 25.5L42.6 24.1L44 20Z" fill="#dfb663" />
        </svg>

        <h3
          className="text-[34px] font-semibold italic leading-[1.0] text-[#f5dba0] xl:text-[38px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Eid
          <span className="block not-italic tracking-[0.04em]">Mubarak</span>
        </h3>
      </div>

      <p className="relative z-10 pb-3 text-[7px] font-semibold uppercase tracking-[0.16em] text-[#cde0d5]">
        Peace · Joy · Family Dawat
      </p>
    </div>
  );
}

function HoliCreativeDesign() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#fdf9f4] px-3.5 py-7 text-center">
      {/* Artistic abstract color powder splashes */}
      <div className="pointer-events-none absolute -left-8 -top-8 h-36 w-36 rounded-full bg-[#e84a9a]/30 blur-2xl" />
      <div className="pointer-events-none absolute -right-8 top-6 h-36 w-36 rounded-full bg-[#f5b42e]/35 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 left-4 h-40 w-40 rounded-full bg-[#24b3a8]/28 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-8 -right-6 h-36 w-36 rounded-full bg-[#7c4ce0]/25 blur-2xl" />

      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#0e1726]/12" />

      <div className="relative z-10 mt-3">
        <span className="inline-block rounded-[6px] bg-white/80 px-3 py-1 text-[7.5px] font-bold uppercase tracking-[0.22em] text-[#7a2b7c]">
          Festival of Colors
        </span>
      </div>

      {/* Playful floral mandala emblem */}
      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-2 h-14 w-14" viewBox="0 0 60 60" fill="none" aria-hidden="true">
          <circle cx="30" cy="30" r="8" fill="#f5b42e" fillOpacity="0.85" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
            <ellipse
              key={deg}
              cx="30"
              cy="14"
              rx="5"
              ry="9"
              fill={
                ['#e84a9a', '#24b3a8', '#7c4ce0', '#f0713a'][idx % 4]
              }
              fillOpacity="0.72"
              transform={`rotate(${deg} 30 30)`}
            />
          ))}
        </svg>

        <h3
          className="text-[36px] font-bold italic leading-[0.98] text-[#0e1726] xl:text-[42px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Happy
          <span className="block not-italic text-[#9c287b]">Holi</span>
        </h3>
        <p className="mt-2 text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#0e1726]/70">
          March 22 · 2027
        </p>
      </div>

      <p className="relative z-10 pb-2 text-[7px] font-semibold uppercase tracking-[0.15em] text-[#5e2a64]">
        Colors · Music · Gujiya
      </p>
    </div>
  );
}

export function renderCreativeDesign(id: DesignId) {
  switch (id) {
    case 'childrens-day':
      return <WeddingVectorArtwork template={CHILDRENS_DAY_VECTOR_TEMPLATE} />;
    case 'childrens-day-play':
      return <WeddingVectorArtwork template={CHILDRENS_DAY_PLAY_TEMPLATE} />;
    case 'christmas':
      return <ChristmasCreativeDesign />;
    case 'newyear':
      return <NewYearCreativeDesign />;
    case 'sankranti':
      return <SankrantiCreativeDesign />;
    case 'republic':
      return <RepublicCreativeDesign />;
    case 'eid':
      return <EidCreativeDesign />;
    case 'holi':
      return <HoliCreativeDesign />;
  }
}

export function TrendingSection({
  onExploreSeason,
  footerControls,
}: TrendingSectionProps) {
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

  const nextFestival = useMemo(() => {
    const first = getUpcomingFestivals(1)[0];
    if (!first) return 'Festivals';
    const cd = getEventCountdown(first.date);
    return cd.label === 'Today' ? `${first.shortLabel} · Today` : first.shortLabel;
  }, []);

  const visibleCount = 5;
  const maxStart = Math.max(0, CREATIVE_CARDS.length - visibleCount);
  const visibleCards = CREATIVE_CARDS.slice(
    startIndex,
    startIndex + visibleCount
  );

  return (
    <section
      id="trending-section"
      className="flex scroll-mt-[74px] flex-col justify-center bg-white py-12 lg:h-[calc(100svh-74px)] lg:min-h-[520px] lg:max-h-[860px] lg:overflow-hidden lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        {/* Top Row: Left label + Centered Headline + Right Explore more CTA */}
        <div className="relative flex flex-col items-center justify-center gap-2 md:flex-row">
          <div
            className="text-[13px] font-semibold tracking-[-0.01em] text-[#0e1726] md:absolute md:left-0"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
          >
            <span style={{ fontFamily: '"Manrope", Arial, sans-serif' }}>
              {nextFestival}
            </span>
          </div>

          <h2
            ref={setHeadingRef}
            className="text-center text-[34px] font-medium leading-tight tracking-[-0.025em] text-[#0e1726] sm:text-[40px] lg:text-[46px]"
            style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
          >
            <InteractiveBurstPhrase
              text="Upcoming festive "
              startOffset={0}
              active={headingVisible}
            />
            <span className="text-[#c59a42]">
              <InteractiveBurstPhrase
                text="days"
                startOffset={17}
                active={headingVisible}
              />
            </span>
          </h2>

          <button
            type="button"
            onClick={() => onExploreSeason('')}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#dcd8ce] bg-white px-4 py-2 text-[12.5px] font-bold tracking-[-0.01em] text-[#0e1726] transition hover:border-[#0e1726] hover:bg-[#0e1726] hover:text-white md:absolute md:right-0"
            style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
          >
            <span style={{ fontFamily: '"Manrope", Arial, sans-serif' }}>
              Explore more
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 5 Tall Pure Vector/CSS Handcrafted Template Designs */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:mt-7 lg:grid-cols-5 lg:gap-4">
          {visibleCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (card.vectorId) {
                  window.location.href = `/preview?vectorId=${card.vectorId}`;
                } else {
                  onExploreSeason(card.searchQuery);
                }
              }}
              aria-label={`Explore ${card.label}`}
              className="group relative flex aspect-[3/4.2] w-full flex-col overflow-hidden rounded-[22px] border border-[#e9e5dc] shadow-[0_18px_38px_-20px_rgba(14,23,38,0.24)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_54px_-20px_rgba(14,23,38,0.36)] focus:outline-none lg:aspect-auto lg:h-[clamp(280px,calc(100svh-275px),430px)]"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {renderCreativeDesign(card.id)}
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
            Discover handcrafted invitations and greeting cards curated for
            every upcoming festival, celebration, and holiday.
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setStartIndex((prev) => Math.max(0, prev - 1))}
              disabled={startIndex === 0}
              aria-label="Previous templates"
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
              aria-label="Next templates"
              className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#0e1726] text-white transition hover:bg-[#1a2740] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {footerControls && <div className="mt-8">{footerControls}</div>}
      </div>
    </section>
  );
}

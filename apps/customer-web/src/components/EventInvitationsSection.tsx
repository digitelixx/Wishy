import { useEffect, useState, type ReactNode } from 'react';
import {
  BaisakhiSunCard,
  ChristmasForestCard,
  DiwaliRangoliCard,
  EasterMeadowCard,
  EidPeacockCard,
  GurpurabCobaltCard,
  HoliSplashCard,
  NewYearFireworksCard,
  RepublicTricolorCard,
} from './FestivalGreetingsSection';

interface EventInvitationsSectionProps {
  onSelectCategory: (query: string) => void;
}

interface InvitationCategoryItem {
  id: string;
  label: string;
  searchQuery: string;
  tone: 'gold' | 'navy';
  glowColor: string;
  primaryTitle: string;
  secondaryTitle: string;
  renderPrimary: () => ReactNode;
  renderSecondary: () => ReactNode;
}

/* ==================== 1. WEDDING: Royal Ivory Crest + Burgundy Velvet Sangeet ==================== */

function WeddingIvoryCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fffdf9] via-[#faf4e8] to-[#f1e6d0] p-5 text-center sm:p-6">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M22 398V148C22 76 79 26 150 26C221 26 278 76 278 148V398H22Z" stroke="#c59a42" strokeWidth="1.2" strokeOpacity="0.65" />
        <path d="M32 388V152C32 88 84 40 150 40C216 40 268 88 268 152V388H32Z" stroke="#c59a42" strokeWidth="0.7" strokeDasharray="3 5" strokeOpacity="0.45" />
        <circle cx="150" cy="26" r="3" fill="#c59a42" />
      </svg>

      <div className="relative z-10 mt-8">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#8f6c27]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          The Royal Wedding
        </p>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-3 h-10 w-12" viewBox="0 0 48 40" fill="none" aria-hidden="true">
          <path d="M24 4L30 16L24 28L18 16L24 4Z" stroke="#c59a42" strokeWidth="1.3" fill="rgba(197,154,66,0.12)" />
          <path d="M24 28C17 24 11 19 8 11C15 13 21 18 24 28Z" stroke="#0e1726" strokeWidth="1" strokeOpacity="0.5" />
          <path d="M24 28C31 24 37 19 40 11C33 13 27 18 24 28Z" stroke="#0e1726" strokeWidth="1" strokeOpacity="0.5" />
        </svg>

        <h3
          className="text-[32px] font-semibold italic leading-[0.98] text-[#0e1726] sm:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Aarav
          <span className="my-0.5 block text-[18px] not-italic text-[#c59a42]">&amp;</span>
          Shanaya
        </h3>
        <div className="my-3 h-px w-16 bg-[#c59a42]/55" />
        <p
          className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#7c5c1d]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Feb 14 · 7:00 PM
        </p>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-semibold uppercase tracking-[0.18em] text-[#5e4d30]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        City Palace · Udaipur
      </p>
    </div>
  );
}

function WeddingSangeetCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#6e1c2e] via-[#4f1321] to-[#2c0912] p-5 text-center sm:p-6">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <rect x="18" y="18" width="264" height="384" rx="10" stroke="#f2d59b" strokeWidth="0.9" strokeOpacity="0.4" />
        <path d="M18 46H46V18M282 46H254V18M18 374H46V402M282 374H254V402" stroke="#dfb663" strokeWidth="1.4" strokeOpacity="0.8" />
        {/* Radiating fan arcs behind title */}
        <path d="M40 310C80 250 220 250 260 310" stroke="#f2d59b" strokeWidth="0.8" strokeOpacity="0.28" />
        <path d="M62 324C98 272 202 272 238 324" stroke="#f2d59b" strokeWidth="0.7" strokeOpacity="0.2" />
      </svg>

      <p
        className="relative z-10 mt-3 text-[7px] font-bold uppercase tracking-[0.26em] text-[#f5d896]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Dance &amp; Celebrations
      </p>

      <div className="relative z-10">
        <svg className="mx-auto mb-2.5 h-10 w-10" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M20 3L22.8 14.2L34 17L22.8 19.8L20 31L17.2 19.8L6 17L17.2 14.2L20 3Z" fill="#f2d59b" />
          <circle cx="30" cy="9" r="2" fill="#f7e8c1" />
        </svg>
        <h3
          className="text-[32px] font-semibold italic leading-[0.98] text-[#fdf1dc] sm:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Sangeet
          <span className="mt-1 block text-[26px] not-italic tracking-[0.08em] text-[#f2d59b]">
            NIGHT
          </span>
        </h3>
        <div className="mx-auto my-3 h-px w-16 bg-[#f2d59b]/45" />
        <p
          className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#f2d59b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          8 PM Onwards
        </p>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-semibold uppercase tracking-[0.18em] text-[#eed7c6]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Live DJ · Cocktails
      </p>
    </div>
  );
}

/* ==================== 2. BIRTHDAY: Bold Bauhaus 30 + Midnight Coupe Ticket ==================== */

function BirthdayBauhausCard() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f8f1e4] p-5 text-left sm:p-6">
      {/* Bold geometric blocks */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#e35c36]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-24 w-[62%] bg-[#1a3c6b]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-24 w-[38%] bg-[#e8ae32]" />
      <div className="pointer-events-none absolute inset-x-0 top-[44%] h-[2.5px] bg-[#0e1726]" />

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="rounded-[4px] bg-[#0e1726] px-2 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#f8f1e4]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Milestone
        </span>
        <span
          className="text-[7px] font-bold uppercase tracking-[0.16em] text-white"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Mar 22
        </span>
      </div>

      <div className="relative z-10">
        <p
          className="text-[96px] font-extrabold leading-[0.78] tracking-[-0.06em] text-[#0e1726]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          30
        </p>
        <p
          className="mt-2 inline-block bg-[#f8f1e4] pr-2 text-[14px] font-extrabold uppercase tracking-[0.06em] text-[#0e1726]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Thirty &amp; Bold
        </p>
      </div>

      <div className="relative z-10 flex items-end justify-between pb-1 pt-4">
        <p
          className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-white"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          8 PM · Rooftop
        </p>
        <p
          className="text-[7.5px] font-extrabold uppercase tracking-[0.14em] text-[#0e1726]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          RSVP
        </p>
      </div>
    </div>
  );
}

function BirthdayCocktailCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#1e1b22] via-[#131116] to-[#0a090c] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-3.5" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #dfb663 0, #dfb663 10px, #131116 10px, #131116 20px)' }} />
      <div className="pointer-events-none absolute -left-3 top-[66%] h-6 w-6 rounded-full bg-white/95" />
      <div className="pointer-events-none absolute -right-3 top-[66%] h-6 w-6 rounded-full bg-white/95" />
      <div className="pointer-events-none absolute inset-x-5 top-[69%] border-t border-dashed border-[#dfb663]/50" />

      <p
        className="relative z-10 mt-4 text-[7px] font-bold uppercase tracking-[0.26em] text-[#f2c4b8]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Admit One · VIP
      </p>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-2 h-12 w-12" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M12 12H36L24 26L12 12Z" stroke="#dfb663" strokeWidth="1.4" fill="rgba(223,182,99,0.14)" />
          <line x1="24" y1="26" x2="24" y2="40" stroke="#dfb663" strokeWidth="1.4" />
          <line x1="17" y1="40" x2="31" y2="40" stroke="#dfb663" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <h3
          className="text-[30px] font-semibold italic leading-[0.96] text-[#f7e1ad]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Sip &amp;
          <span className="mt-0.5 block not-italic tracking-[0.06em] text-white">
            TOAST
          </span>
        </h3>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-bold uppercase tracking-[0.2em] text-[#e6c496]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Cake · Music · Night
      </p>
    </div>
  );
}

/* ==================== 3. NEW BABY: Blush Cloud Arch + Sage Botanical Welcome ==================== */

function BabyBlushCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fff8f5] via-[#faeae3] to-[#f2d6cc] p-5 text-center sm:p-6">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M0 330C64 296 144 356 218 318C262 296 286 312 300 308V420H0V330Z" fill="#e8b8a8" fillOpacity="0.45" />
        <path d="M84 94L86 100L92 102L86 104L84 110L82 104L76 102L82 100L84 94Z" fill="#c59a42" fillOpacity="0.7" />
        <path d="M220 112L221.5 117L226 118.5L221.5 120L220 125L218.5 120L214 118.5L218.5 117L220 112Z" fill="#c59a42" fillOpacity="0.65" />
      </svg>

      <span
        className="relative z-10 mt-3 rounded-[6px] bg-white/80 px-2.5 py-1 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#9c4c40]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Godh Bharai
      </span>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-2 h-11 w-11" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M29 10C21.5 10 15.5 16 15.5 23.5C15.5 31 21.5 37 29 37C31.7 37 34.2 36.2 36.3 34.8C33.8 38 29.8 40 25.5 40C17.5 40 11 33.5 11 25.5C11 17.5 17.5 11 25.5 11C26.7 11 27.9 11.1 29 11.4V10Z" fill="#c59a42" fillOpacity="0.88" />
        </svg>
        <h3
          className="text-[38px] font-semibold italic leading-[0.95] text-[#7a332d]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Oh
          <span className="block not-italic">Baby!</span>
        </h3>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-bold uppercase tracking-[0.18em] text-[#7a332d]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Sun · 11 AM · Brunch
      </p>
    </div>
  );
}

function BabySageCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#f3f8f4] via-[#e4efe6] to-[#cfe2d3] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#2f5e45]/25" />

      <p
        className="relative z-10 mt-3 text-[7px] font-bold uppercase tracking-[0.24em] text-[#2f5e45]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Naming Ceremony
      </p>

      <div className="relative z-10 flex flex-col items-center">
        {/* Minimal botanical olive sprig */}
        <svg className="mb-3 h-12 w-12" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M12 38C18 28 26 18 36 10" stroke="#2f5e45" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="18" cy="24" rx="4" ry="7" transform="rotate(-38 18 24)" fill="#5c9475" fillOpacity="0.65" />
          <ellipse cx="29" cy="26" rx="4" ry="7" transform="rotate(42 29 26)" fill="#5c9475" fillOpacity="0.65" />
          <ellipse cx="26" cy="15" rx="3.5" ry="6" transform="rotate(-24 26 15)" fill="#c59a42" fillOpacity="0.6" />
        </svg>
        <h3
          className="text-[28px] font-bold leading-[1.0] text-[#1a3d2b]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Sweet
          <span className="mt-1 block italic text-[#2f5e45]">Arrival</span>
        </h3>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-bold uppercase tracking-[0.18em] text-[#2f5e45]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Family Blessings
      </p>
    </div>
  );
}

/* ==================== 4. RELIGIOUS & FAMILY: Terracotta Griha Pravesh + Emerald Puja ==================== */

function FamilyGrihaCard() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#efe4d4] p-5 text-center sm:p-6">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M0 420V165C0 96 68 54 150 54C232 54 300 96 300 165V420H0Z" fill="#d97c4a" />
        <path d="M36 420V198C36 144 88 108 150 108C212 108 264 144 264 198V420H36Z" fill="#214636" />
        <path d="M74 420V238C74 198 108 170 150 170C192 170 226 198 226 238V420H74Z" fill="#efe4d4" />
        {/* Brass flame icon */}
        <path d="M150 198C144 206 141 211 141 216C141 221 145 225 150 225C155 225 159 221 159 216C159 211 156 206 150 198Z" fill="#d9822b" />
      </svg>

      <p
        className="relative z-10 text-[7px] font-bold uppercase tracking-[0.22em] text-[#5c321b]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        New Home Blessing
      </p>

      <div className="relative z-10 mt-auto pb-5">
        <h3
          className="text-[30px] font-bold leading-[0.95] text-[#1f3b2e]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Griha
          <span className="block italic text-[#c45b2b]">Pravesh</span>
        </h3>
        <p
          className="mt-2 text-[7px] font-bold uppercase tracking-[0.2em] text-[#5c321b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Puja · Lunch · Warmth
        </p>
      </div>
    </div>
  );
}

function FamilyPujaCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#174333] via-[#0e3024] to-[#081c15] p-5 text-center sm:p-6">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M26 394V132C26 78 86 48 150 24C214 48 274 78 274 132V394H26Z" stroke="#dfb663" strokeWidth="1.2" strokeOpacity="0.65" />
      </svg>

      <p
        className="relative z-10 mt-10 text-[7px] font-bold uppercase tracking-[0.26em] text-[#f2d59b]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Sacred Gathering
      </p>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-3 h-12 w-12" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 8C20 15 17 20 17 26C17 30 20 33 24 33C28 33 31 30 31 26C31 20 28 15 24 8Z" fill="#f5dba0" />
          <path d="M12 34H36C34 39 29 41 24 41C19 41 14 39 12 34Z" fill="#d9a643" />
        </svg>
        <h3
          className="text-[28px] font-semibold italic leading-[1.0] text-[#f7e1ad]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Family
          <span className="mt-1 block not-italic text-white">Puja</span>
        </h3>
      </div>

      <p
        className="relative z-10 pb-1 text-[7px] font-bold uppercase tracking-[0.18em] text-[#cde0d5]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Aarti · Prasad · Dinner
      </p>
    </div>
  );
}

/* ==================== 5. BUSINESS & CAREER: Cobalt Summit Grid + Obsidian Keynote ==================== */

function BusinessSummitCard() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#173054] via-[#10233f] to-[#0a1628] p-5 text-left sm:p-6">
      {/* Subtle architectural coordinate grid */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-20" viewBox="0 0 300 420" fill="none" aria-hidden="true">
        <path d="M60 0V420M120 0V420M180 0V420M240 0V420M0 70H300M0 140H300M0 210H300M0 280H300M0 350H300" stroke="#9fc0ed" strokeWidth="0.6" />
        <circle cx="240" cy="70" r="38" stroke="#dfb663" strokeWidth="1" strokeOpacity="0.8" />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="rounded-[4px] bg-[#dfb663] px-2 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#0a1628]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Summit 2027
        </span>
        <span
          className="text-[7px] font-bold uppercase tracking-[0.18em] text-[#b9d0ef]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Jun 18
        </span>
      </div>

      <div className="relative z-10">
        <h3
          className="text-[30px] font-bold leading-[1.0] tracking-[-0.02em] text-white sm:text-[34px]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          Evening
          <span className="mt-1 block font-medium text-[#dfb663]">of Impact</span>
        </h3>
        <div className="my-3 h-px w-14 bg-[#dfb663]/70" />
        <p
          className="text-[7.5px] font-semibold uppercase tracking-[0.2em] text-[#cbd8eb]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Keynote · Awards · Gala
        </p>
      </div>

      <p
        className="relative z-10 border-t border-white/15 pt-3 text-[7px] font-bold uppercase tracking-[0.18em] text-[#dfb663]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Grand Ballroom · Bengaluru
      </p>
    </div>
  );
}

function BusinessLaunchCard() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f4f5f7] p-5 text-left sm:p-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-[#0e1726]" />
      <div className="pointer-events-none absolute inset-y-0 left-2.5 w-1 bg-[#c59a42]" />

      <p
        className="relative z-10 pl-3 text-[7px] font-bold uppercase tracking-[0.26em] text-[#0e1726]/70"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Exclusive Pass
      </p>

      <div className="relative z-10 pl-3">
        <svg className="mb-3 h-9 w-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 3L21 15L33 18L21 21L18 33L15 21L3 18L15 15L18 3Z" fill="#0e1726" />
          <circle cx="18" cy="18" r="3" fill="#c59a42" />
        </svg>
        <h3
          className="text-[28px] font-extrabold leading-[0.98] tracking-[-0.02em] text-[#0e1726]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          Launch
          <span className="mt-1 block text-[#b98e3b]">Night</span>
        </h3>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#0e1726]/15 pl-3 pt-3">
        <span
          className="text-[7px] font-bold uppercase tracking-[0.18em] text-[#0e1726]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          8:00 PM
        </span>
        <span
          className="rounded-[4px] bg-[#0e1726] px-2 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.16em] text-[#f2d59b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          VIP RSVP
        </span>
      </div>
    </div>
  );
}

export const INVITATION_CATEGORIES: InvitationCategoryItem[] = [
  {
    id: 'wedding',
    label: 'Wedding',
    searchQuery: 'Wedding',
    tone: 'gold',
    glowColor: 'rgba(204, 162, 76, 0.24)',
    primaryTitle: 'Aarav & Shanaya Royal Wedding Card',
    secondaryTitle: 'Sangeet Night Velvet Card',
    renderPrimary: () => <WeddingIvoryCard />,
    renderSecondary: () => <WeddingSangeetCard />,
  },
  {
    id: 'birthday',
    label: 'Birthday',
    searchQuery: 'Birthday',
    tone: 'navy',
    glowColor: 'rgba(227, 92, 54, 0.2)',
    primaryTitle: 'Thirty & Bold Bauhaus Birthday Card',
    secondaryTitle: 'Sip & Toast VIP Cocktail Card',
    renderPrimary: () => <BirthdayBauhausCard />,
    renderSecondary: () => <BirthdayCocktailCard />,
  },
  {
    id: 'baby',
    label: 'New Baby',
    searchQuery: 'Baby',
    tone: 'gold',
    glowColor: 'rgba(222, 162, 146, 0.24)',
    primaryTitle: 'Oh Baby Blush Shower Card',
    secondaryTitle: 'Sweet Arrival Sage Naming Card',
    renderPrimary: () => <BabyBlushCard />,
    renderSecondary: () => <BabySageCard />,
  },
  {
    id: 'family',
    label: 'Religious & Family',
    searchQuery: 'Griha Pravesh',
    tone: 'navy',
    glowColor: 'rgba(214, 126, 78, 0.24)',
    primaryTitle: 'Griha Pravesh Terracotta Card',
    secondaryTitle: 'Family Puja Emerald Card',
    renderPrimary: () => <FamilyGrihaCard />,
    renderSecondary: () => <FamilyPujaCard />,
  },
  {
    id: 'business',
    label: 'Business & Career',
    searchQuery: 'Corporate',
    tone: 'gold',
    glowColor: 'rgba(54, 102, 168, 0.22)',
    primaryTitle: 'Evening of Impact Summit Card',
    secondaryTitle: 'Launch Night VIP Pass Card',
    renderPrimary: () => <BusinessSummitCard />,
    renderSecondary: () => <BusinessLaunchCard />,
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

function EventSparkleStar({
  className,
  fill = '#c9a04b',
  variant = 'four',
}: {
  className?: string;
  fill?: string;
  variant?: 'four' | 'eight';
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {variant === 'eight' ? (
        <path
          d="M12 1L13.6 8.4L19.8 4.2L15.6 10.4L23 12L15.6 13.6L19.8 19.8L13.6 15.6L12 23L10.4 15.6L4.2 19.8L8.4 13.6L1 12L8.4 10.4L4.2 4.2L10.4 8.4L12 1Z"
          fill={fill}
        />
      ) : (
        <path
          d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
          fill={fill}
        />
      )}
    </svg>
  );
}

const GREETINGS_SHOWCASE: InvitationCategoryItem[] = [
  {
    id: 'religious-festivals',
    label: 'Religious Festivals',
    searchQuery: '/greetings/hindu-oct-dec',
    tone: 'gold',
    glowColor: 'rgba(218, 128, 86, 0.24)',
    primaryTitle: 'Happy Diwali Rangoli Card',
    secondaryTitle: 'Eid Mubarak Peacock Card',
    renderPrimary: () => <DiwaliRangoliCard />,
    renderSecondary: () => <EidPeacockCard />,
  },
  {
    id: 'national-days',
    label: 'National Days',
    searchQuery: '/greetings/national',
    tone: 'navy',
    glowColor: 'rgba(26, 51, 102, 0.2)',
    primaryTitle: '26 January Republic Day Card',
    secondaryTitle: 'Happy Baisakhi Harvest Card',
    renderPrimary: () => <RepublicTricolorCard />,
    renderSecondary: () => <BaisakhiSunCard />,
  },
  {
    id: 'new-year',
    label: 'New Year',
    searchQuery: '/greetings/new-year',
    tone: 'gold',
    glowColor: 'rgba(214, 148, 126, 0.24)',
    primaryTitle: 'Happy New Year 2027 Fireworks Card',
    secondaryTitle: 'Happy Holi Splash Card',
    renderPrimary: () => <NewYearFireworksCard />,
    renderSecondary: () => <HoliSplashCard />,
  },
  {
    id: 'jayanti',
    label: 'Jayanti',
    searchQuery: '/greetings/jayanti',
    tone: 'navy',
    glowColor: 'rgba(232, 168, 52, 0.24)',
    primaryTitle: 'Gurpurab Cobalt Sanctuary Card',
    secondaryTitle: 'Happy Baisakhi Harvest Card',
    renderPrimary: () => <GurpurabCobaltCard />,
    renderSecondary: () => <BaisakhiSunCard />,
  },
  {
    id: 'special-days',
    label: 'Special Days',
    searchQuery: '/greetings/special-days',
    tone: 'gold',
    glowColor: 'rgba(54, 128, 88, 0.22)',
    primaryTitle: 'Merry Christmas Forest Card',
    secondaryTitle: 'Happy Easter Meadow Card',
    renderPrimary: () => <ChristmasForestCard />,
    renderSecondary: () => <EasterMeadowCard />,
  },
];

export function EventInvitationsSection({
  onSelectCategory,
}: EventInvitationsSectionProps) {
  const [activeId, setActiveId] = useState(GREETINGS_SHOWCASE[2].id);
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

  const activeCategory =
    GREETINGS_SHOWCASE.find((item) => item.id === activeId) ??
    GREETINGS_SHOWCASE[0];

  return (
    <section
      id="event-invitations-section"
      className="flex scroll-mt-[74px] flex-col justify-center overflow-x-clip border-t border-[#efede7] bg-white py-12 lg:h-[calc(100svh-74px)] lg:min-h-[520px] lg:max-h-[860px] lg:overflow-hidden lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Visual Stage: Contained Celestial Sunburst & Layered Artisan Folio Backdrop */}
          <div className="relative mx-auto flex min-h-[460px] w-full max-w-[680px] origin-center items-center justify-center sm:min-h-[520px] lg:col-span-7 lg:max-w-[720px] lg:scale-[0.82] [@media(min-height:760px)]:lg:scale-[0.9] [@media(min-height:860px)]:lg:scale-100 [@media(max-height:660px)]:lg:scale-[0.72]">
            {/* 1. Dynamic Mood Halo */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[78px] transition-colors duration-700 sm:h-[510px] sm:w-[510px]"
              style={{ backgroundColor: activeCategory.glowColor }}
              aria-hidden="true"
            />

            {/* 2. Slow-Rotating Celestial Foil Sunburst (sized cleanly so diamond never touches right buttons) */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <svg
                className="h-[440px] w-[440px] max-w-full sm:h-[510px] sm:w-[510px]"
                viewBox="0 0 600 600"
                fill="none"
              >
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 300 300"
                    to="360 300 300"
                    dur="90s"
                    repeatCount="indefinite"
                  />
                  <circle
                    cx="300"
                    cy="300"
                    r="272"
                    stroke="#c59a42"
                    strokeWidth="1.1"
                    strokeDasharray="3 10"
                    strokeOpacity="0.55"
                  />
                  <circle
                    cx="300"
                    cy="300"
                    r="242"
                    stroke="#0e1726"
                    strokeWidth="0.7"
                    strokeOpacity="0.1"
                  />
                  {Array.from({ length: 24 }).map((_, i) => (
                    <line
                      key={i}
                      x1="300"
                      y1={i % 2 === 0 ? 22 : 38}
                      x2="300"
                      y2="82"
                      stroke={i % 2 === 0 ? '#c59a42' : '#0e1726'}
                      strokeWidth={i % 2 === 0 ? '1.3' : '0.8'}
                      strokeOpacity={i % 2 === 0 ? '0.6' : '0.18'}
                      strokeLinecap="round"
                      transform={`rotate(${i * 15} 300 300)`}
                    />
                  ))}
                  {[0, 90, 180, 270].map((deg) => (
                    <rect
                      key={deg}
                      x="295"
                      y="23"
                      width="10"
                      height="10"
                      transform={`rotate(45 300 28) rotate(${deg} 300 300)`}
                      fill="#fcf8ee"
                      stroke="#c59a42"
                      strokeWidth="1.1"
                    />
                  ))}
                </g>
              </svg>
            </div>

            {/* 3. Tilted Artisan Stationery Folio Sheets */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="h-[430px] w-[78%] max-w-[515px] -rotate-3 rounded-[24px] border border-[#e6dfd0] bg-[#faf6ee]/85 shadow-[0_24px_48px_-28px_rgba(14,23,38,0.14)] sm:h-[480px]" />
            </div>
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="h-[420px] w-[76%] max-w-[500px] rotate-2 rounded-[24px] border border-[#dbe2ec] bg-[#f2f5f9]/78 shadow-[0_18px_38px_-24px_rgba(14,23,38,0.12)] sm:h-[468px]" />
            </div>

            {/* 4. Accent Sparkles & Confetti Ticks */}
            <EventSparkleStar
              variant="eight"
              className="animate-sparkle-twinkle pointer-events-none absolute left-6 top-[11%] z-30 h-7 w-7 lg:h-8 lg:w-8"
              fill="#d4a644"
            />
            <EventSparkleStar
              className="animate-sparkle-twinkle-delay pointer-events-none absolute right-6 top-[12%] z-30 h-5 w-5 lg:h-6 lg:w-6"
              fill="#0e1726"
            />
            <EventSparkleStar
              className="animate-sparkle-twinkle pointer-events-none absolute bottom-[12%] left-8 z-30 h-5 w-5"
              fill="#c99f49"
            />
            <EventSparkleStar
              variant="eight"
              className="animate-sparkle-twinkle-delay pointer-events-none absolute bottom-[10%] right-6 z-30 h-7 w-7 lg:h-8 lg:w-8"
              fill="#c59a42"
            />
            <span
              className="pointer-events-none absolute left-3 top-[46%] z-30 h-0.5 w-6 -rotate-12 bg-[#c59a42]/70"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute right-3 top-[52%] z-30 h-0.5 w-6 rotate-12 bg-[#0e1726]/35"
              aria-hidden="true"
            />
            <span
              className="animate-sparkle-twinkle pointer-events-none absolute left-24 top-[6%] z-30 h-2 w-2 rounded-full bg-[#c59a42]"
              aria-hidden="true"
            />
            <span
              className="animate-sparkle-twinkle-delay pointer-events-none absolute bottom-[6%] right-24 z-30 h-2 w-2 rounded-full bg-[#0e1726]/65"
              aria-hidden="true"
            />

            {/* Primary Card (Left / Front): Unique Artwork Per Category */}
            <button
              key={`primary-${activeCategory.id}`}
              type="button"
              onClick={() => {
                if (activeCategory.searchQuery.startsWith('/')) {
                  window.location.href = activeCategory.searchQuery;
                } else {
                  onSelectCategory(activeCategory.searchQuery);
                }
              }}
              aria-label={`Explore ${activeCategory.primaryTitle}`}
              className="group relative z-30 -mt-8 aspect-[3/4.2] w-[54%] shrink-0 overflow-hidden rounded-[22px] shadow-[0_32px_62px_-16px_rgba(14,23,38,0.34)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_38px_72px_-16px_rgba(14,23,38,0.44)] focus:outline-none sm:h-[clamp(330px,calc(100vh-300px),420px)] sm:w-auto"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {activeCategory.renderPrimary()}
              </div>
            </button>

            {/* Secondary Card (Right / Back): Unique Contrasting Artwork Per Category */}
            <button
              key={`secondary-${activeCategory.id}`}
              type="button"
              onClick={() => {
                if (activeCategory.searchQuery.startsWith('/')) {
                  window.location.href = activeCategory.searchQuery;
                } else {
                  onSelectCategory(activeCategory.searchQuery);
                }
              }}
              aria-label={`Browse ${activeCategory.secondaryTitle}`}
              className="group relative z-20 -ml-10 mt-14 aspect-[3/4.2] w-[54%] shrink-0 overflow-hidden rounded-[22px] border border-[#e6dfd0]/80 shadow-[0_24px_48px_-18px_rgba(14,23,38,0.24)] transition-all duration-500 hover:z-40 hover:-translate-y-1.5 hover:shadow-[0_30px_58px_-18px_rgba(14,23,38,0.34)] focus:outline-none sm:-ml-12 sm:mt-16 sm:h-[clamp(330px,calc(100vh-300px),420px)] sm:w-auto"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {activeCategory.renderSecondary()}
              </div>
            </button>
          </div>

          {/* Right Content Column */}
          <div className="relative z-10 lg:col-span-5">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#b98e3b]"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              Greetings
            </p>

            <h2
              ref={setHeadingRef}
              className="mt-3 text-[34px] font-medium leading-[1.12] tracking-[-0.025em] text-[#0e1726] sm:text-[38px] lg:text-[44px]"
              style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
            >
              <span className="block whitespace-nowrap">
                <InteractiveBurstPhrase
                  text="Share "
                  startOffset={0}
                  active={headingVisible}
                />
                <span className="text-[#c59a42]">
                  <InteractiveBurstPhrase
                    text="“Warm wishes”"
                    startOffset={6}
                    active={headingVisible}
                  />
                </span>
              </span>
              <span className="block whitespace-nowrap">
                <InteractiveBurstPhrase
                  text="on every occasion"
                  startOffset={20}
                  active={headingVisible}
                />
              </span>
            </h2>

            <p
              className="mt-4 max-w-[490px] text-[14.5px] leading-[1.65] text-slate-500"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              Send digital greeting cards for festivals, national days, jayantis
              and special days in one tap.
            </p>

            <div className="mt-7 max-w-[430px] space-y-3">
              {GREETINGS_SHOWCASE.map((category) => {
                const isActive = category.id === activeId;
                const isGold = category.tone === 'gold';

                return (
                  <button
                    key={category.id}
                    type="button"
                    onMouseEnter={() => setActiveId(category.id)}
                    onFocus={() => setActiveId(category.id)}
                    onClick={() => {
                      if (category.searchQuery.startsWith('/')) {
                        window.location.href = category.searchQuery;
                      } else {
                        onSelectCategory(category.searchQuery);
                      }
                    }}
                    className={`group flex w-full items-center justify-between rounded-[6px] border px-5 py-3 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[#e3d7be] bg-[#faf7f0] shadow-[0_10px_24px_-16px_rgba(14,23,38,0.2)]'
                        : 'border-transparent bg-[#f4f5f7] hover:border-[#e3d7be] hover:bg-[#faf7f0]'
                    }`}
                  >
                    <span
                      className="text-[14.5px] font-bold tracking-[-0.01em] text-[#0e1726]"
                      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                    >
                      {category.label}
                    </span>

                    <span
                      className={`text-[12.5px] font-bold tracking-[0.01em] transition-opacity duration-200 group-hover:underline group-hover:opacity-80 ${
                        isGold ? 'text-[#b98e3b]' : 'text-[#0e1726]'
                      }`}
                      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                    >
                      View more
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

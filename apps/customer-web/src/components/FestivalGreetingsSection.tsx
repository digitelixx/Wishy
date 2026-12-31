import { useEffect, useState, type ReactNode } from 'react';
import { INVITATION_CATEGORIES } from './EventInvitationsSection';

interface FestivalGreetingsSectionProps {
  onSelectCategory: (query: string) => void;
}

interface FestivalCategoryItem {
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

/* ==================== HINDU: Magenta Rangoli Diwali + Pastel Holi Splash ==================== */

export function DiwaliRangoliCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#6e153e] via-[#8c1f43] to-[#420c26] p-5 text-center sm:p-6">
      {/* Decorative marigold toran & brass bells */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full" viewBox="0 0 300 80" fill="none" aria-hidden="true">
        <path d="M0 10C50 42 100 42 150 10C200 42 250 42 300 10" stroke="#f5c65b" strokeWidth="1.5" strokeOpacity="0.8" />
        {[35, 75, 115, 185, 225, 265].map((x, idx) => (
          <circle
            key={x}
            cx={x}
            cy={idx % 2 === 0 ? 29 : 33}
            r="6"
            fill={idx % 2 === 0 ? '#f4a226' : '#f7cf60'}
          />
        ))}
        <line x1="150" y1="10" x2="150" y2="32" stroke="#f7cf60" strokeWidth="1.4" />
        <path d="M142 32H158L161 46H139L142 32Z" fill="#f5c65b" />
        <circle cx="150" cy="48" r="2.5" fill="#fff0b8" />
      </svg>

      <div className="relative z-10 mt-11">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#ffdca2]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Shubh Deepavali
        </p>
        <h3
          className="mt-1.5 text-[30px] font-bold leading-[0.95] text-[#fff6e5] sm:text-[34px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          HAPPY
          <span className="block text-[34px] italic text-[#f7c85c] sm:text-[38px]">
            Diwali
          </span>
        </h3>
      </div>

      {/* Radiating Lotus Rangoli Mandala + Glowing Diya */}
      <div className="relative z-10 flex items-center justify-center">
        <svg className="h-36 w-36" viewBox="0 0 140 140" fill="none" aria-hidden="true">
          <circle cx="70" cy="70" r="56" stroke="#f7c85c" strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.55" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
            <ellipse
              key={deg}
              cx="70"
              cy="32"
              rx="8"
              ry="18"
              fill={idx % 2 === 0 ? '#f4a226' : '#f7cf60'}
              fillOpacity={idx % 2 === 0 ? '0.28' : '0.18'}
              stroke="#ffdca2"
              strokeWidth="0.7"
              strokeOpacity="0.5"
              transform={`rotate(${deg} 70 70)`}
            />
          ))}
          <circle cx="70" cy="70" r="24" fill="#6e153e" stroke="#f7c85c" strokeWidth="1" />
          {/* Diya inside mandala */}
          <path d="M70 50C74 58 76 62 76 67C76 70.5 73.3 73 70 73C66.7 73 64 70.5 64 67C64 62 66 58 70 50Z" fill="#ffdf7a" />
          <path d="M70 58C72 62 73 65 73 67.5C73 69.2 71.7 70.5 70 70.5C68.3 70.5 67 69.2 67 67.5C67 65 68 62 70 58Z" fill="#fffaf0" />
          <path d="M51 74C51 85 59.5 91 70 91C80.5 91 89 85 89 74C81 71.5 59 71.5 51 74Z" fill="#e6a938" />
        </svg>
      </div>

      <p
        className="relative z-10 text-[7px] font-semibold uppercase tracking-[0.2em] text-[#ffdca2]/90"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Light · Prosperity · Joy
      </p>
    </div>
  );
}

export function HoliSplashCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#fffdf8] p-5 text-center">
      {/* Translucent watercolor gulal powder bursts */}
      <div className="pointer-events-none absolute -left-8 -top-6 h-32 w-32 rounded-full bg-[#ed4899]/40 blur-xl" />
      <div className="pointer-events-none absolute -right-8 top-4 h-32 w-32 rounded-full bg-[#ffb81c]/45 blur-xl" />
      <div className="pointer-events-none absolute -bottom-8 left-2 h-32 w-32 rounded-full bg-[#1fb8a6]/38 blur-xl" />
      <div className="pointer-events-none absolute -bottom-6 -right-6 h-28 w-28 rounded-full bg-[#7f49e8]/34 blur-xl" />

      {/* Confetti dots */}
      <span className="pointer-events-none absolute left-5 top-14 h-2 w-2 rounded-full bg-[#ed4899]" />
      <span className="pointer-events-none absolute right-6 top-20 h-2.5 w-2.5 rounded-full bg-[#1fb8a6]" />
      <span className="pointer-events-none absolute bottom-16 left-7 h-2 w-2 rounded-full bg-[#f59e0b]" />

      <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#0e1726]/10" />

      <span
        className="relative z-10 mt-2 rounded-[6px] bg-white/80 px-2.5 py-1 text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#9d1d63]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Festival of Colors
      </span>

      <div className="relative z-10">
        <svg className="mx-auto mb-1.5 h-12 w-12" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="6" fill="#ffb81c" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
            <ellipse
              key={deg}
              cx="24"
              cy="11"
              rx="4"
              ry="7"
              fill={['#ed4899', '#1fb8a6', '#7f49e8', '#f97316'][idx % 4]}
              fillOpacity="0.82"
              transform={`rotate(${deg} 24 24)`}
            />
          ))}
        </svg>
        <h4
          className="text-[28px] font-bold italic leading-[0.95] text-[#2a153a]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Happy
          <span className="block not-italic text-[#c21f6f]">Holi</span>
        </h4>
      </div>

      <p
        className="relative z-10 text-[6.5px] font-bold uppercase tracking-[0.18em] text-[#175e56]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Colors · Music · Gujiya
      </p>
    </div>
  );
}

/* ==================== MUSLIM: Peacock Teal Eid Arch + Twilight Indigo Ramzan ==================== */

export function EidPeacockCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0d5452] via-[#093b3c] to-[#042124] p-5 text-center sm:p-6">
      {/* Moroccan pointed arch + hanging lanterns */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 430" fill="none" aria-hidden="true">
        <path d="M22 408V128C22 72 86 42 150 18C214 42 278 72 278 128V408H22Z" stroke="#6ce0d0" strokeWidth="1.2" strokeOpacity="0.5" />
        <path d="M34 396V134C34 86 92 56 150 36C208 56 266 86 266 134V396H34Z" stroke="#f2d68a" strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.5" />
        {/* Hanging fanoos lanterns */}
        <line x1="78" y1="70" x2="78" y2="122" stroke="#f2d68a" strokeWidth="1.2" />
        <path d="M68 122H88L84 148H72L68 122Z" fill="#f2d68a" fillOpacity="0.35" stroke="#fff0b8" strokeWidth="1" />
        <line x1="222" y1="70" x2="222" y2="136" stroke="#f2d68a" strokeWidth="1.2" />
        <path d="M212 136H232L228 162H216L212 136Z" fill="#f2d68a" fillOpacity="0.35" stroke="#fff0b8" strokeWidth="1" />
      </svg>

      <div className="relative z-10 mt-10">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#9ff0e3]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Blessed Celebrations
        </p>
        <h3
          className="mt-2 text-[34px] font-semibold italic leading-[0.95] text-[#f9e7b2] sm:text-[38px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Eid
          <span className="mt-0.5 block not-italic tracking-[0.04em] text-white">
            Mubarak
          </span>
        </h3>
      </div>

      <svg className="relative z-10 h-24 w-24" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <path
          d="M56 14C39 14 26 27 26 44C26 61 39 74 56 74C62.5 74 68.5 72.1 73.4 68.8C67.8 76.4 58.9 81.2 48.8 81.2C32 81.2 18.4 67.6 18.4 50.8C18.4 34 32 20.4 48.8 20.4C51.3 20.4 53.7 20.7 56 21.3V14Z"
          fill="#f7dc8d"
        />
        <path d="M64 28L66.5 34.5L73 37L66.5 39.5L64 46L61.5 39.5L55 37L61.5 34.5L64 28Z" fill="#9ff0e3" />
      </svg>

      <p
        className="relative z-10 text-[7px] font-semibold uppercase tracking-[0.2em] text-[#b4efe6]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Peace · Mercy · Dawat
      </p>
    </div>
  );
}

function RamzanTwilightCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#2f2e6e] via-[#212152] to-[#121130] p-5 text-center">
      {/* Starry constellation & soft horizon clouds */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 220 310" fill="none" aria-hidden="true">
        <path d="M36 52L76 34L118 58L164 38L192 66" stroke="#c8bfff" strokeWidth="0.7" strokeOpacity="0.4" />
        <circle cx="36" cy="52" r="2.2" fill="#fff0c2" />
        <circle cx="76" cy="34" r="1.8" fill="#c8bfff" />
        <circle cx="118" cy="58" r="2.5" fill="#fff0c2" />
        <circle cx="164" cy="38" r="2" fill="#c8bfff" />
        <circle cx="192" cy="66" r="1.8" fill="#fff0c2" />
        <path d="M0 264C45 244 88 278 138 254C175 238 202 252 220 248V310H0V264Z" fill="#4f489c" fillOpacity="0.42" />
      </svg>

      <span
        className="relative z-10 mt-2 rounded-[6px] border border-[#c8bfff]/35 px-2.5 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#e2ddff]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Sacred Month
      </span>

      <div className="relative z-10">
        <h4
          className="text-[24px] font-bold leading-[1.02] text-[#fff6dc]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          RAMZAN
          <span className="mt-1 block text-[26px] italic text-[#cbbfff]">
            Kareem
          </span>
        </h4>
      </div>

      <p
        className="relative z-10 text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#d6d0ff]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Prayers · Barakah
      </p>
    </div>
  );
}

/* ==================== CHRISTIAN: Forest Pine Christmas + Sage Meadow Easter ==================== */

export function ChristmasForestCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#174d36] via-[#0f3827] to-[#082116] p-5 text-center sm:p-6">
      {/* Drifting snow dots */}
      {[
        [24, 38], [58, 72], [112, 26], [190, 48], [236, 82],
        [44, 176], [218, 194], [82, 224], [176, 262],
      ].map(([x, y], i) => (
        <span
          key={i}
          className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-white/55"
          style={{ left: `${x / 2.8}%`, top: `${y / 4.2}%` }}
        />
      ))}

      {/* Bottom snowy pine silhouettes */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full" viewBox="0 0 300 96" fill="none" aria-hidden="true">
        <path d="M-10 96L36 22L82 96H-10Z" fill="#0b291c" />
        <path d="M218 96L264 18L310 96H218Z" fill="#0b291c" />
        <path d="M0 96C65 70 235 70 300 96H0Z" fill="#f7f4ed" fillOpacity="0.92" />
      </svg>

      <div className="relative z-10 mt-3">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#ffd7cf]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Season of Joy
        </p>
        <h3
          className="mt-2 text-[30px] font-bold leading-[0.95] text-white sm:text-[34px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          MERRY
          <span className="block text-[34px] italic text-[#f6d58c] sm:text-[38px]">
            Christmas
          </span>
        </h3>
      </div>

      {/* Crimson holly wreath */}
      <svg className="relative z-10 h-28 w-28" viewBox="0 0 112 112" fill="none" aria-hidden="true">
        <circle cx="56" cy="56" r="34" stroke="#2c7a52" strokeWidth="10" strokeDasharray="10 6" />
        <circle cx="56" cy="56" r="34" stroke="#1e5c3c" strokeWidth="6" />
        {/* Red berries */}
        {[20, 110, 200, 290].map((deg) => (
          <circle
            key={deg}
            cx="56"
            cy="22"
            r="4.2"
            fill="#d93832"
            transform={`rotate(${deg} 56 56)`}
          />
        ))}
        {/* Gold ribbon bow at top */}
        <path d="M56 26C48 14 38 16 40 23C42 28 50 26 56 26Z" fill="#d93832" stroke="#f6d58c" strokeWidth="1" />
        <path d="M56 26C64 14 74 16 72 23C70 28 62 26 56 26Z" fill="#d93832" stroke="#f6d58c" strokeWidth="1" />
        <circle cx="56" cy="26" r="3" fill="#f6d58c" />
      </svg>

      <p
        className="relative z-10 mb-5 text-[7px] font-bold uppercase tracking-[0.2em] text-[#fcefe9]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Warmth · Wonder · Peace
      </p>
    </div>
  );
}

export function EasterMeadowCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#f4fae8] via-[#e8f2d8] to-[#d6e7c2] p-5 text-center">
      <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#5b7d47]/22" />

      <span
        className="relative z-10 mt-2 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#4c6e3b]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Spring Renewal
      </span>

      <div className="relative z-10">
        {/* Painted Easter eggs trio */}
        <svg className="mx-auto mb-2 h-16 w-28" viewBox="0 0 112 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="36" rx="14" ry="18" fill="#f7c8c4" stroke="#d48983" strokeWidth="1" transform="rotate(-12 32 36)" />
          <ellipse cx="80" cy="36" rx="14" ry="18" fill="#c9e2ec" stroke="#7da8b8" strokeWidth="1" transform="rotate(12 80 36)" />
          <ellipse cx="56" cy="30" rx="16" ry="22" fill="#f8e3a3" stroke="#d4ad4e" strokeWidth="1.2" />
          <path d="M41 30H71" stroke="#5b7d47" strokeWidth="1.6" strokeDasharray="3 3" />
          <circle cx="56" cy="20" r="2.2" fill="#d9756d" />
          <circle cx="56" cy="40" r="2.2" fill="#5b7d47" />
        </svg>

        <h4
          className="text-[24px] font-bold leading-[1.0] text-[#2c4420]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          HAPPY
          <span className="block italic text-[#c46a63]">Easter</span>
        </h4>
      </div>

      <p
        className="relative z-10 text-[6.5px] font-bold uppercase tracking-[0.18em] text-[#4c6e3b]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Grace · Hope · Bloom
      </p>
    </div>
  );
}

/* ==================== SIKH: Golden Harvest Baisakhi + Cobalt Sanctuary Gurpurab ==================== */

export function BaisakhiSunCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fae07a] via-[#edaa3a] to-[#c4661a] p-5 text-center sm:p-6">
      {/* Radiant sunburst arcs */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 430" fill="none" aria-hidden="true">
        <circle cx="150" cy="206" r="118" fill="#fff4c4" fillOpacity="0.22" />
        <circle cx="150" cy="206" r="82" stroke="#5c280a" strokeWidth="0.9" strokeDasharray="3 6" strokeOpacity="0.32" />
        {/* Stylized harvest wheat stalks left & right */}
        <path d="M58 410C48 310 66 238 82 178" stroke="#5c280a" strokeWidth="1.8" strokeOpacity="0.55" />
        <path d="M242 410C252 310 234 238 218 178" stroke="#5c280a" strokeWidth="1.8" strokeOpacity="0.55" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <ellipse cx={64 + i * 3} cy={290 - i * 24} rx="5" ry="10" transform={`rotate(-32 ${64 + i * 3} ${290 - i * 24})`} fill="#5c280a" fillOpacity="0.38" />
            <ellipse cx={236 - i * 3} cy={290 - i * 24} rx="5" ry="10" transform={`rotate(32 ${236 - i * 3} ${290 - i * 24})`} fill="#5c280a" fillOpacity="0.38" />
          </g>
        ))}
      </svg>

      <div className="relative z-10 mt-3">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#5c280a]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Harvest Festival
        </p>
      </div>

      <div className="relative z-10">
        <h3
          className="text-[32px] font-bold leading-[0.95] text-[#451d06] sm:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          HAPPY
          <span className="mt-1 block text-[36px] italic text-white drop-shadow-[0_2px_10px_rgba(92,40,10,0.3)] sm:text-[40px]">
            Baisakhi
          </span>
        </h3>
        <div className="mx-auto my-3 h-px w-20 bg-[#5c280a]/45" />
        <p
          className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#fff6e0]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          April 14 · 2027
        </p>
      </div>

      <p
        className="relative z-10 text-[7px] font-bold uppercase tracking-[0.18em] text-[#fff6e0]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Abundance · Dance · Joy
      </p>
    </div>
  );
}

export function GurpurabCobaltCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#1e4a8c] via-[#153466] to-[#0d2042] p-5 text-center">
      {/* Sanctuary arch & water reflection lines */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 220 80" fill="none" aria-hidden="true">
        <path d="M56 54C56 32 82 22 110 8C138 22 164 32 164 54H56Z" fill="#e8bf60" fillOpacity="0.28" stroke="#f5dba0" strokeWidth="1" />
        <line x1="20" y1="60" x2="200" y2="60" stroke="#9fc3f5" strokeWidth="1" strokeOpacity="0.45" />
        <line x1="44" y1="67" x2="176" y2="67" stroke="#f5dba0" strokeWidth="0.9" strokeOpacity="0.4" />
      </svg>

      <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#f5dba0]/32" />

      <span
        className="relative z-10 mt-2 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#b9d4ff]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Divine Light
      </span>

      <div className="relative z-10">
        <svg className="mx-auto mb-2 h-11 w-11" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="12" stroke="#f5dba0" strokeWidth="1.8" />
          <line x1="24" y1="6" x2="24" y2="42" stroke="#f5dba0" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 33C16 26 16 18 12 13" stroke="#9fc3f5" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M36 33C32 26 32 18 36 13" stroke="#9fc3f5" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <h4
          className="text-[22px] font-bold tracking-[0.04em] text-[#fff6df]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          GURPURAB
        </h4>
      </div>

      <p
        className="relative z-10 mb-6 text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Peace · Seva · Grace
      </p>
    </div>
  );
}

/* ==================== NATIONAL & NEW YEAR: Rose-Gold Fireworks 2027 + Tricolor Ribbon ==================== */

export function NewYearFireworksCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#2f2329] via-[#1c161a] to-[#0f0b0e] p-5 text-center sm:p-6">
      {/* Exploding rose-gold geometric firework bursts */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 430" fill="none" aria-hidden="true">
        <g transform="translate(82 110)" stroke="#e6a89a" strokeWidth="1.1" strokeOpacity="0.65">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="0" y1="0" x2="0" y2={i % 2 === 0 ? -42 : -26} transform={`rotate(${i * 30})`} strokeLinecap="round" />
          ))}
        </g>
        <g transform="translate(226 178)" stroke="#f2cf84" strokeWidth="1.1" strokeOpacity="0.7">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="0" y1="0" x2="0" y2={i % 2 === 0 ? -34 : -20} transform={`rotate(${i * 30})`} strokeLinecap="round" />
          ))}
        </g>
        <circle cx="150" cy="240" r="88" stroke="#e6a89a" strokeWidth="0.7" strokeDasharray="3 7" strokeOpacity="0.35" />
      </svg>

      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#e6a89a]/35" />

      <div className="relative z-10 mt-3">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.28em] text-[#f2c4b8]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Countdown To Magic
        </p>
      </div>

      <div className="relative z-10">
        <p
          className="text-[64px] font-bold leading-none tracking-[0.04em] text-[#f7dca2] sm:text-[70px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          2027
        </p>
        <h3
          className="mt-1 text-[28px] font-semibold italic leading-none text-[#f2c4b8] sm:text-[30px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Happy New Year
        </h3>
      </div>

      <p
        className="relative z-10 text-[7px] font-bold uppercase tracking-[0.2em] text-[#f2cf84]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Cheers · Sparkle · Shine
      </p>
    </div>
  );
}

export function RepublicTricolorCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-white p-5 text-center">
      {/* Bold flowing saffron & forest-green tricolor ribbons */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full" viewBox="0 0 220 80" fill="none" aria-hidden="true">
        <path d="M-8 22C50 56 120 -6 228 32V0H-8V22Z" fill="#e57f2d" />
        <path d="M-8 34C56 64 130 6 228 44" stroke="#f2b279" strokeWidth="4" strokeOpacity="0.55" />
      </svg>
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 220 80" fill="none" aria-hidden="true">
        <path d="M-8 48C68 18 148 72 228 32V80H-8V48Z" fill="#14633e" />
        <path d="M-8 36C68 8 148 60 228 22" stroke="#6aa889" strokeWidth="4" strokeOpacity="0.5" />
      </svg>

      <span
        className="relative z-10 mt-9 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#1a3366]/80"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Proudly Celebrating
      </span>

      <div className="relative z-10 flex flex-col items-center">
        <svg className="mb-2 h-12 w-12 text-[#1a3366]" viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="20" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="28" cy="28" r="3.5" fill="currentColor" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="28"
              y1="9"
              x2="28"
              y2="47"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.7"
              transform={`rotate(${i * 15} 28 28)`}
            />
          ))}
        </svg>
        <h4
          className="text-[22px] font-bold leading-none text-[#0e1726]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          26 January
        </h4>
        <p
          className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.2em] text-[#d16e1e]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Republic Day
        </p>
      </div>

      <p
        className="relative z-10 mb-5 text-[6.5px] font-bold uppercase tracking-[0.16em] text-[#1a3366]/75"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Unity · Pride
      </p>
    </div>
  );
}

function getInvitationShowcaseCategories(): FestivalCategoryItem[] {
  return [
    {
      id: 'wedding',
      label: 'Wedding',
      searchQuery: '/invitations/wedding',
      tone: 'gold',
      glowColor: INVITATION_CATEGORIES[0].glowColor,
      primaryTitle: INVITATION_CATEGORIES[0].primaryTitle,
      secondaryTitle: INVITATION_CATEGORIES[0].secondaryTitle,
      renderPrimary: () => INVITATION_CATEGORIES[0].renderPrimary(),
      renderSecondary: () => INVITATION_CATEGORIES[0].renderSecondary(),
    },
    {
      id: 'birthday-anniversary',
      label: 'Birthday & Anniversary',
      searchQuery: '/invitations/birthday',
      tone: 'navy',
      glowColor: INVITATION_CATEGORIES[1].glowColor,
      primaryTitle: INVITATION_CATEGORIES[1].primaryTitle,
      secondaryTitle: INVITATION_CATEGORIES[1].secondaryTitle,
      renderPrimary: () => INVITATION_CATEGORIES[1].renderPrimary(),
      renderSecondary: () => INVITATION_CATEGORIES[1].renderSecondary(),
    },
    {
      id: 'baby-kids',
      label: 'Baby & Kids',
      searchQuery: '/invitations/baby-kids',
      tone: 'gold',
      glowColor: INVITATION_CATEGORIES[2].glowColor,
      primaryTitle: INVITATION_CATEGORIES[2].primaryTitle,
      secondaryTitle: INVITATION_CATEGORIES[2].secondaryTitle,
      renderPrimary: () => INVITATION_CATEGORIES[2].renderPrimary(),
      renderSecondary: () => INVITATION_CATEGORIES[2].renderSecondary(),
    },
    {
      id: 'puja-ceremonies',
      label: 'Puja & Ceremonies',
      searchQuery: '/invitations/puja-ceremonies',
      tone: 'navy',
      glowColor: INVITATION_CATEGORIES[3].glowColor,
      primaryTitle: INVITATION_CATEGORIES[3].primaryTitle,
      secondaryTitle: INVITATION_CATEGORIES[3].secondaryTitle,
      renderPrimary: () => INVITATION_CATEGORIES[3].renderPrimary(),
      renderSecondary: () => INVITATION_CATEGORIES[3].renderSecondary(),
    },
    {
      id: 'parties-business',
      label: 'Parties & Business',
      searchQuery: '/invitations/parties',
      tone: 'gold',
      glowColor: INVITATION_CATEGORIES[4].glowColor,
      primaryTitle: INVITATION_CATEGORIES[4].primaryTitle,
      secondaryTitle: INVITATION_CATEGORIES[4].secondaryTitle,
      renderPrimary: () => INVITATION_CATEGORIES[4].renderPrimary(),
      renderSecondary: () => INVITATION_CATEGORIES[4].renderSecondary(),
    },
  ];
}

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

function FestSparkleStar({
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

export function FestivalGreetingsSection({
  onSelectCategory,
}: FestivalGreetingsSectionProps) {
  const festivalCategories = getInvitationShowcaseCategories();
  const [activeId, setActiveId] = useState(festivalCategories[0].id);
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
    festivalCategories.find((item) => item.id === activeId) ??
    festivalCategories[0];

  return (
    <section
      id="festival-greetings-section"
      className="flex scroll-mt-[74px] flex-col justify-center overflow-x-clip border-t border-[#efede7] bg-white py-12 lg:h-[calc(100svh-74px)] lg:min-h-[520px] lg:max-h-[860px] lg:overflow-hidden lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Content Column */}
          <div className="lg:col-span-5">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#b98e3b]"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              Event invitations
            </p>

            <h2
              ref={setHeadingRef}
              className="mt-3 text-[34px] font-medium leading-[1.12] tracking-[-0.025em] text-[#0e1726] sm:text-[38px] lg:text-[44px]"
              style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
            >
              <span className="block whitespace-nowrap">
                <InteractiveBurstPhrase
                  text="Invite with "
                  startOffset={0}
                  active={headingVisible}
                />
                <span className="text-[#c59a42]">
                  <InteractiveBurstPhrase
                    text="“Love & style”"
                    startOffset={12}
                    active={headingVisible}
                  />
                </span>
              </span>
              <span className="block whitespace-nowrap">
                <InteractiveBurstPhrase
                  text="for every occasion"
                  startOffset={26}
                  active={headingVisible}
                />
              </span>
            </h2>

            <p
              className="mt-4 max-w-[460px] text-[14.5px] leading-[1.65] text-slate-500"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              Create a digital invitation, add your details and share it in one
              tap.
            </p>

            <div className="mt-7 max-w-[430px] space-y-3">
              {festivalCategories.map((category) => {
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
                    className={`group flex w-full items-center justify-between rounded-[6px] border px-5 py-3 text-left transition-all duration-200 ${isActive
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
                      className={`text-[12.5px] font-bold tracking-[0.01em] transition-opacity duration-200 group-hover:underline group-hover:opacity-80 ${isGold ? 'text-[#b98e3b]' : 'text-[#0e1726]'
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

          {/* Right Visual Stage: Celestial Sunburst Medallion & Layered Artisan Folio Backdrop */}
          <div className="relative mx-auto flex min-h-[460px] w-full max-w-[680px] origin-center items-center justify-center sm:min-h-[520px] lg:col-span-7 lg:max-w-[740px] lg:scale-[0.82] [@media(min-height:760px)]:lg:scale-[0.9] [@media(min-height:860px)]:lg:scale-100 [@media(max-height:660px)]:lg:scale-[0.72]">
            {/* 1. Dynamic Mood Halo — softly shifts color to match hovered festival */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[78px] transition-colors duration-700 sm:h-[540px] sm:w-[540px]"
              style={{ backgroundColor: activeCategory.glowColor }}
              aria-hidden="true"
            />

            {/* 2. Slow-Rotating Celestial Foil Sunburst & Dotted Compass Ring */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <svg
                className="h-[520px] w-[520px] overflow-visible sm:h-[600px] sm:w-[600px]"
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
                  {/* Outer dotted compass circle */}
                  <circle
                    cx="300"
                    cy="300"
                    r="278"
                    stroke="#c59a42"
                    strokeWidth="1.1"
                    strokeDasharray="3 10"
                    strokeOpacity="0.55"
                  />
                  <circle
                    cx="300"
                    cy="300"
                    r="248"
                    stroke="#0e1726"
                    strokeWidth="0.7"
                    strokeOpacity="0.1"
                  />
                  {/* 24 Alternating fine foil sunburst rays */}
                  {Array.from({ length: 24 }).map((_, i) => (
                    <line
                      key={i}
                      x1="300"
                      y1={i % 2 === 0 ? 18 : 34}
                      x2="300"
                      y2="78"
                      stroke={i % 2 === 0 ? '#c59a42' : '#0e1726'}
                      strokeWidth={i % 2 === 0 ? '1.3' : '0.8'}
                      strokeOpacity={i % 2 === 0 ? '0.6' : '0.18'}
                      strokeLinecap="round"
                      transform={`rotate(${i * 15} 300 300)`}
                    />
                  ))}
                  {/* Cardinal diamond markers */}
                  {[0, 90, 180, 270].map((deg) => (
                    <rect
                      key={deg}
                      x="295"
                      y="17"
                      width="10"
                      height="10"
                      transform={`rotate(45 300 22) rotate(${deg} 300 300)`}
                      fill="#fcf8ee"
                      stroke="#c59a42"
                      strokeWidth="1.1"
                    />
                  ))}
                </g>
              </svg>
            </div>

            {/* 3. Tilted Artisan Stationery Folio Sheets Behind the Cards */}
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

            {/* 4. Subtle Accent Sparkles & Artisan Confetti Ticks */}
            <FestSparkleStar
              variant="eight"
              className="animate-sparkle-twinkle pointer-events-none absolute left-6 top-[11%] z-30 h-7 w-7 lg:h-8 lg:w-8"
              fill="#d4a644"
            />
            <FestSparkleStar
              className="animate-sparkle-twinkle-delay pointer-events-none absolute right-5 top-[12%] z-30 h-5 w-5 lg:h-6 lg:w-6"
              fill="#0e1726"
            />
            <FestSparkleStar
              className="animate-sparkle-twinkle pointer-events-none absolute bottom-[12%] left-8 z-30 h-5 w-5"
              fill="#c99f49"
            />
            <FestSparkleStar
              variant="eight"
              className="animate-sparkle-twinkle-delay pointer-events-none absolute bottom-[10%] right-5 z-30 h-7 w-7 lg:h-8 lg:w-8"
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

            {/* Primary Card (Left / Front): Exact height & width proportion as Trending/Special frames */}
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
              className="group relative z-30 -mt-8 aspect-[3/4.2] w-[54%] shrink-0 overflow-hidden rounded-[22px] shadow-[0_32px_62px_-16px_rgba(14,23,38,0.44)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_38px_72px_-16px_rgba(14,23,38,0.52)] focus:outline-none sm:h-[clamp(330px,calc(100vh-300px),420px)] sm:w-auto"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {activeCategory.renderPrimary()}
              </div>
            </button>

            {/* Secondary Card (Right / Back): Exact same height & width, staggered slightly down behind front card */}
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
              className="group relative z-20 -ml-10 mt-14 aspect-[3/4.2] w-[54%] shrink-0 overflow-hidden rounded-[22px] border border-[#e6dfd0]/80 shadow-[0_24px_48px_-18px_rgba(14,23,38,0.24)] transition-all duration-500 hover:z-40 hover:-translate-y-1.5 hover:shadow-[0_30px_58px_-18px_rgba(14,23,38,0.32)] focus:outline-none sm:-ml-12 sm:mt-16 sm:h-[clamp(330px,calc(100vh-300px),420px)] sm:w-auto"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {activeCategory.renderSecondary()}
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

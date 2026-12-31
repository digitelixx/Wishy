import type { SuperCategoryGroup } from '../data/superCategoryCatalog';

type TabCardId = 'all' | SuperCategoryGroup;

/**
 * Frameless, floating animated mini-template designs for each main category tab.
 * Each SVG casts its own soft paper shadow directly onto the white page — no outer box.
 */

export const TAB_CARD_STYLES: Record<
  TabCardId,
  { ringBg: string; glow: string; accent: string; stageBg: string }
> = {
  all: {
    ringBg: 'linear-gradient(135deg, #0e1726 0%, #243656 100%)',
    glow: 'rgba(197, 154, 66, 0.32)',
    accent: '#c59a42',
    stageBg: 'transparent',
  },
  greetings: {
    ringBg: 'linear-gradient(135deg, #fff1d6 0%, #f9c88c 100%)',
    glow: 'rgba(229, 132, 36, 0.3)',
    accent: '#d9771d',
    stageBg: 'transparent',
  },
  invitations: {
    ringBg: 'linear-gradient(135deg, #fde8ec 0%, #f5cbd5 100%)',
    glow: 'rgba(184, 56, 86, 0.25)',
    accent: '#b83856',
    stageBg: 'transparent',
  },
  wishes: {
    ringBg: 'linear-gradient(135deg, #e7f6ee 0%, #c8ead8 100%)',
    glow: 'rgba(38, 138, 92, 0.24)',
    accent: '#268a5c',
    stageBg: 'transparent',
  },
  business: {
    ringBg: 'linear-gradient(135deg, #e8eef9 0%, #ccd9f0 100%)',
    glow: 'rgba(38, 76, 148, 0.25)',
    accent: '#264c94',
    stageBg: 'transparent',
  },
};

function AllTemplateCard({ previewUrls = [] }: { previewUrls?: string[] }) {
  const valid = previewUrls.filter(Boolean);
  const hasReal = valid.length >= 3;
  const pick = (i: number) => valid[i % valid.length];

  if (!hasReal) {
    return (
      <svg viewBox="0 0 132 104" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <filter id="tpl-shadow-all" x="-25%" y="-20%" width="150%" height="155%">
            <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#0e1726" floodOpacity="0.18" />
          </filter>
          <clipPath id="tpl-clip-all">
            <rect x="40" y="10" width="52" height="76" rx="7" />
          </clipPath>
          <linearGradient id="tpl-shimmer-all" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f6e3b2" stopOpacity="0" />
            <stop offset="50%" stopColor="#f6e3b2" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#f6e3b2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g filter="url(#tpl-shadow-all)">
          <rect x="18" y="18" width="44" height="64" rx="6" fill="#fff4f6" stroke="#e4a9b6" strokeWidth="1.2" />
        </g>
        <g filter="url(#tpl-shadow-all)">
          <rect x="70" y="18" width="44" height="64" rx="6" fill="#fff8ea" stroke="#e8c37c" strokeWidth="1.2" />
        </g>
        <g filter="url(#tpl-shadow-all)">
          <rect x="40" y="10" width="52" height="76" rx="7" fill="#0e1726" stroke="#d5b066" strokeWidth="1.5" />
          <path d="M66 28.5L69 36L76.5 39L69 42L66 49.5L63 42L55.5 39L63 36Z" fill="#f2d182" />
        </g>
      </svg>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-visible">
      {/* Left real fanned template card */}
      <div className="pointer-events-none absolute z-10 h-[74%] w-[41%] -translate-x-[58%] translate-y-[4%] -rotate-[14deg] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-x-[72%] group-hover:-translate-y-[1%] group-hover:-rotate-[20deg]">
        <div className="h-full w-full overflow-hidden rounded-[7px] border border-white/90 bg-white shadow-[0_10px_20px_-8px_rgba(14,23,38,0.3)]">
          <img
            src={pick(0)}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
      </div>

      {/* Right real fanned template card */}
      <div className="pointer-events-none absolute z-10 h-[74%] w-[41%] translate-x-[58%] translate-y-[4%] rotate-[14deg] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-[72%] group-hover:-translate-y-[1%] group-hover:rotate-[20deg]">
        <div className="h-full w-full overflow-hidden rounded-[7px] border border-white/90 bg-white shadow-[0_10px_20px_-8px_rgba(14,23,38,0.3)]">
          <img
            src={pick(2)}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
      </div>

      {/* Center hero real template card */}
      <div className="pointer-events-none relative z-20 h-[86%] w-[47%] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.06]">
        <div className="relative h-full w-full overflow-hidden rounded-[8px] border-[1.5px] border-[#d5b066] bg-white shadow-[0_14px_28px_-10px_rgba(14,23,38,0.38)]">
          <img
            src={pick(1)}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}

function GreetingsTemplateCard() {
  return (
    <svg viewBox="9 4 114 89" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
      <defs>
        <filter id="tpl-shadow-gr" x="-25%" y="-20%" width="150%" height="155%">
          <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#8e281d" floodOpacity="0.18" />
        </filter>
        <clipPath id="tpl-clip-gr">
          <rect x="39" y="10" width="54" height="77" rx="6" />
        </clipPath>
        <radialGradient id="gr-wash-top" cx="52%" cy="6%" r="72%">
          <stop offset="0%" stopColor="#f5cfb0" stopOpacity="0.88" />
          <stop offset="52%" stopColor="#fae5d4" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#fffdfb" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gr-wash-right" cx="95%" cy="18%" r="55%">
          <stop offset="0%" stopColor="#f7c8a6" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fffdfb" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gr-diya-bowl" x1="36" y1="68" x2="62" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c45c32" />
          <stop offset="55%" stopColor="#9c3f20" />
          <stop offset="100%" stopColor="#692310" />
        </linearGradient>
        <radialGradient id="gr-diya-oil" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#fff4be" />
          <stop offset="48%" stopColor="#f5be3e" />
          <stop offset="100%" stopColor="#b86c10" />
        </radialGradient>
        <linearGradient id="gr-flame-outer" x1="48" y1="45" x2="48" y2="69" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e87917" />
          <stop offset="45%" stopColor="#ffc83b" />
          <stop offset="100%" stopColor="#f58a18" />
        </linearGradient>
        <radialGradient id="gr-flame-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd970" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#ffaf3b" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffaf3b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gr-petal" cx="30%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffd4b0" />
          <stop offset="65%" stopColor="#ed9462" />
          <stop offset="100%" stopColor="#c96038" />
        </radialGradient>
      </defs>

      {/* Main Coded Watercolor Festive Greeting Card */}
      <g filter="url(#tpl-shadow-gr)">
        {/* Crisp Ivory Card Base */}
        <rect x="39" y="10" width="54" height="77" rx="6" fill="#fffdfb" stroke="#edd2b6" strokeWidth="0.9" />

        {/* Everything artwork-related clipped neatly inside the card */}
        <g clipPath="url(#tpl-clip-gr)">
          {/* Soft Peach Watercolor Wash */}
          <rect x="39" y="10" width="54" height="77" fill="url(#gr-wash-top)" />
          <rect x="39" y="10" width="54" height="77" fill="url(#gr-wash-right)" />

          {/* Top-right painted peach cosmos flowers (coded vector petals) */}
          <g transform="translate(88 16)" opacity="0.88">
            {[0, 52, 108, 160, 215, 268, 315].map((deg) => (
              <ellipse
                key={`f1-${deg}`}
                cx="0"
                cy="-7.5"
                rx="3.4"
                ry="7.5"
                fill="url(#gr-petal)"
                opacity="0.82"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.6" fill="#8f2d14" />
            <circle cx="0" cy="0" r="1.2" fill="#d97236" />
          </g>
          <g transform="translate(76 11.5) scale(0.72)" opacity="0.78">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={`f2-${deg}`}
                cx="0"
                cy="-7"
                rx="3.2"
                ry="6.8"
                fill="url(#gr-petal)"
                opacity="0.8"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.4" fill="#8f2d14" />
          </g>
          <g transform="translate(92 31) scale(0.68)" opacity="0.75">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={`f3-${deg}`}
                cx="0"
                cy="-6.8"
                rx="3"
                ry="6.4"
                fill="url(#gr-petal)"
                opacity="0.78"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.2" fill="#8f2d14" />
          </g>

          {/* Hanging Terracotta Diya Garland Strings (Left side — 3 strands) */}
          <g stroke="#b84836" strokeWidth="0.55" fill="none" opacity="0.9">
            {/* Strand L1 */}
            <line x1="42.2" y1="10" x2="42.2" y2="39" />
            <circle cx="42.2" cy="14" r="0.75" fill="#b84836" />
            <circle cx="42.2" cy="18.5" r="0.6" fill="#b84836" />
            <polygon points="42.2,21 43.2,22.4 42.2,23.8 41.2,22.4" fill="#b84836" />
            <circle cx="42.2" cy="27.5" r="2.2" fill="#fffaf4" stroke="#b84836" strokeWidth="0.55" />
            <path d="M40.8 27.6C40.8 28.4 43.6 28.4 43.6 27.6H40.8Z" fill="#b84836" />
            <path d="M42.2 26.2C42.6 26.8 42.6 27.2 42.2 27.5C41.8 27.2 41.8 26.8 42.2 26.2Z" fill="#d95b2b" />
            <circle cx="42.2" cy="39" r="1.4" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />

            {/* Strand L2 */}
            <line x1="46.2" y1="10" x2="46.2" y2="33" />
            <circle cx="46.2" cy="16" r="0.65" fill="#b84836" />
            <polygon points="46.2,18.5 47.1,20 46.2,21.5 45.3,20" fill="#b84836" />
            <circle cx="46.2" cy="25.5" r="2" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />
            <path d="M45 25.6C45 26.3 47.4 26.3 47.4 25.6H45Z" fill="#b84836" />
            <circle cx="46.2" cy="33" r="1" fill="#b84836" />

            {/* Strand L3 */}
            <line x1="50.2" y1="10" x2="50.2" y2="27" />
            <circle cx="50.2" cy="13.5" r="1.8" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />
            <path d="M49.1 13.6C49.1 14.3 51.3 14.3 51.3 13.6H49.1Z" fill="#b84836" />
            <polygon points="50.2,18 51.2,19.4 50.2,20.8 49.2,19.4" fill="#b84836" />
            <circle cx="50.2" cy="27" r="1.8" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />
          </g>

          {/* Hanging Terracotta Diya Garland Strings (Right side — 3 strands) */}
          <g stroke="#b84836" strokeWidth="0.55" fill="none" opacity="0.88">
            <line x1="81.6" y1="10" x2="81.6" y2="27" />
            <circle cx="81.6" cy="14" r="1.8" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />
            <path d="M80.5 14.1C80.5 14.8 82.7 14.8 82.7 14.1H80.5Z" fill="#b84836" />
            <polygon points="81.6,19 82.5,20.4 81.6,21.8 80.7,20.4" fill="#b84836" />
            <circle cx="81.6" cy="27" r="1.8" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />

            <line x1="85.8" y1="10" x2="85.8" y2="33" />
            <polygon points="85.8,19 86.7,20.4 85.8,21.8 84.9,20.4" fill="#b84836" />
            <circle cx="85.8" cy="25.8" r="2" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />
            <path d="M84.6 25.9C84.6 26.6 87 26.6 87 25.9H84.6Z" fill="#b84836" />
            <circle cx="85.8" cy="33" r="0.95" fill="#b84836" />

            <line x1="89.8" y1="10" x2="89.8" y2="39" />
            <circle cx="89.8" cy="27.5" r="2.2" fill="#fffaf4" stroke="#b84836" strokeWidth="0.55" />
            <path d="M88.4 27.6C88.4 28.4 91.2 28.4 91.2 27.6H88.4Z" fill="#b84836" />
            <circle cx="89.8" cy="39" r="1.4" fill="#fffaf4" stroke="#b84836" strokeWidth="0.5" />
          </g>

          {/* Script "Thank You" Greeting Title */}
          <text
            x="55"
            y="41.5"
            fill="#b74247"
            fontSize="10.2"
            fontWeight="700"
            fontStyle="italic"
            fontFamily="Georgia, serif"
          >
            Thank
          </text>
          <text
            x="55"
            y="50.5"
            fill="#b74247"
            fontSize="9.8"
            fontWeight="700"
            fontStyle="italic"
            fontFamily="Georgia, serif"
          >
            You
          </text>

          {/* Subtle clean message lines (right of flame) */}
          <line x1="56" y1="55.5" x2="77" y2="55.5" stroke="#475569" strokeOpacity="0.65" strokeWidth="0.8" strokeLinecap="round" />
          <line x1="56" y1="59.5" x2="86" y2="59.5" stroke="#475569" strokeOpacity="0.5" strokeWidth="0.7" strokeLinecap="round" />
          <line x1="56" y1="62.2" x2="85" y2="62.2" stroke="#475569" strokeOpacity="0.5" strokeWidth="0.7" strokeLinecap="round" />
          <line x1="56" y1="64.9" x2="76" y2="64.9" stroke="#475569" strokeOpacity="0.5" strokeWidth="0.7" strokeLinecap="round" />

          {/* Sign-off warm regards script */}
          <line x1="72" y1="71.2" x2="85" y2="71.2" stroke="#64748b" strokeOpacity="0.45" strokeWidth="0.65" strokeLinecap="round" />
          <text
            x="78"
            y="76"
            textAnchor="middle"
            fill="#b74247"
            fontSize="4.6"
            fontStyle="italic"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            With Love
          </text>

          {/* Bottom-left Rangoli diamond carpet */}
          <g transform="translate(50 75)">
            <polygon points="0,0 10,-5 20,0 10,5" fill="#d13b64" stroke="#fff8f0" strokeWidth="0.8" />
            <polygon points="10,-5 18,-1 10,3 2,-1" fill="#f49f1a" stroke="#fff8f0" strokeWidth="0.5" opacity="0.92" />
            <polygon points="-8,4 2,-1 12,4 2,9" fill="#3a8f6a" stroke="#fff8f0" strokeWidth="0.7" />
            <polygon points="4,6 14,1 24,6 14,11" fill="#f4a623" stroke="#fff8f0" strokeWidth="0.7" />
            <polygon points="12,10 20,6 28,10 20,14" fill="#d13b64" stroke="#fff8f0" strokeWidth="0.6" />
          </g>

          {/* Fluffy Marigold Flower & scattered orange petals */}
          <g transform="translate(62 72.5)">
            <circle cx="0" cy="0" r="3.4" fill="#e67214" />
            <circle cx="-1.1" cy="-0.8" r="1.7" fill="#f9a825" />
            <circle cx="1.2" cy="-0.6" r="1.6" fill="#ffbe33" />
            <circle cx="0.2" cy="1" r="1.5" fill="#f58a18" />
          </g>
          <ellipse cx="67.5" cy="77" rx="1.7" ry="0.9" fill="#f59a18" transform="rotate(-24 67.5 77)" />
          <ellipse cx="70.5" cy="83.5" rx="1.8" ry="0.9" fill="#eb8015" transform="rotate(18 70.5 83.5)" />
          <ellipse cx="59.5" cy="84.5" rx="2.1" ry="1.1" fill="#f9a825" transform="rotate(-12 59.5 84.5)" />

          {/* Luminous Flame Halo */}
          <circle cx="46.5" cy="60.5" r="10.5" fill="url(#gr-flame-halo)" />

          {/* Ornate Painted Clay Diya */}
          <g>
            {/* Tall Flame */}
            <g>
              <path
                d="M46.5 47C50 53.5 50.8 59.8 46.5 63.5C42.2 59.8 43 53.5 46.5 47Z"
                fill="url(#gr-flame-outer)"
              />
              <path
                d="M46.5 51.5C48.8 56 49.1 60 46.5 62.6C43.9 60 44.2 56 46.5 51.5Z"
                fill="#fff6b8"
              />
              <ellipse cx="46.5" cy="62.2" rx="1.5" ry="2.2" fill="#234f8c" opacity="0.72" />
            </g>

            {/* Golden oil rim & surface */}
            <ellipse cx="46.5" cy="72" rx="12.2" ry="4.4" fill="#a84925" />
            <ellipse cx="46.5" cy="72.2" rx="10.8" ry="3.3" fill="url(#gr-diya-oil)" />

            {/* Upright cotton wick */}
            <line x1="46.5" y1="62.2" x2="46.5" y2="71.6" stroke="#f7e7ba" strokeWidth="1.45" strokeLinecap="round" />
            <circle cx="46.5" cy="62.2" r="0.75" fill="#1e1e26" />

            {/* Terracotta Painted Bowl */}
            <path
              d="M34.3 72.2C34.3 81.8 40 86.2 46.5 86.2C53 86.2 58.7 81.8 58.7 72.2C55.6 75 51.3 76 46.5 76C41.7 76 37.4 75 34.3 72.2Z"
              fill="url(#gr-diya-bowl)"
            />
            {/* Decorative cream beaded dots along rim */}
            <g fill="#fff1d1" opacity="0.92">
              <circle cx="37.2" cy="75.2" r="0.55" />
              <circle cx="39.5" cy="76.1" r="0.55" />
              <circle cx="42" cy="76.8" r="0.55" />
              <circle cx="44.4" cy="77.2" r="0.55" />
              <circle cx="46.5" cy="77.3" r="0.55" />
              <circle cx="48.8" cy="77.2" r="0.55" />
              <circle cx="51.2" cy="76.8" r="0.55" />
              <circle cx="53.6" cy="76.1" r="0.55" />
              <circle cx="55.8" cy="75.2" r="0.55" />
            </g>
            {/* Hand-painted pink lotus motif + emerald leaves on bowl */}
            <path d="M46.5 79.4C48.2 80.9 48.2 82.8 46.5 83.9C44.8 82.8 44.8 80.9 46.5 79.4Z" fill="#df4b73" stroke="#fff1d1" strokeWidth="0.45" />
            <path d="M46.5 83.6C44.3 83.2 42.9 81.9 42.5 80.3C44.1 80.5 45.5 81.7 46.5 83.6Z" fill="#f07898" stroke="#fff1d1" strokeWidth="0.38" />
            <path d="M46.5 83.6C48.7 83.2 50.1 81.9 50.5 80.3C48.9 80.5 47.5 81.7 46.5 83.6Z" fill="#f07898" stroke="#fff1d1" strokeWidth="0.38" />
            <ellipse cx="40.3" cy="81.6" rx="1.7" ry="0.9" fill="#3a8f6a" transform="rotate(28 40.3 81.6)" />
            <ellipse cx="52.7" cy="81.6" rx="1.7" ry="0.9" fill="#3a8f6a" transform="rotate(-28 52.7 81.6)" />
          </g>
        </g>

        {/* Crisp outer frame stroke */}
        <rect x="39" y="10" width="54" height="77" rx="6" stroke="#ebd1b5" strokeWidth="0.95" fill="none" />
      </g>
    </svg>
  );
}

function InvitationsTemplateCard() {
  return (
    <svg viewBox="9 4 114 89" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
      <defs>
        <filter id="tpl-shadow-inv" x="-25%" y="-20%" width="150%" height="155%">
          <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#10363b" floodOpacity="0.22" />
        </filter>
        <linearGradient id="inv-teal-env" x1="22" y1="12" x2="72" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#265f65" />
          <stop offset="52%" stopColor="#1b484e" />
          <stop offset="100%" stopColor="#123136" />
        </linearGradient>
        <linearGradient id="inv-teal-flap" x1="48" y1="12" x2="48" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2b6b72" />
          <stop offset="100%" stopColor="#19444a" />
        </linearGradient>
        <linearGradient id="inv-card-paper" x1="48" y1="14" x2="100" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#faf3e4" />
          <stop offset="60%" stopColor="#f5ead4" />
          <stop offset="100%" stopColor="#eee0c5" />
        </linearGradient>
        <radialGradient id="inv-wax" cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#e27a61" />
          <stop offset="48%" stopColor="#bf4d38" />
          <stop offset="100%" stopColor="#7a2518" />
        </radialGradient>
        <clipPath id="inv-card-clip">
          <rect x="49" y="13" width="52" height="72" rx="1.5" />
        </clipPath>
      </defs>

      {/* Deep Emerald-Teal Tilted Envelope (Left Behind) */}
      <g transform="rotate(-11 49 49)" filter="url(#tpl-shadow-inv)">
        <rect x="26" y="12" width="48" height="68" rx="2.5" fill="url(#inv-teal-env)" stroke="#0f2c30" strokeWidth="0.6" />
        {/* Pointed Flap */}
        <path d="M26 12L50 38L74 12Z" fill="url(#inv-teal-flap)" stroke="#163b40" strokeWidth="0.5" />
        {/* Gold Mughal Arch filigree on flap */}
        <path
          d="M36 22C42 20 46 16.5 50 13.5C54 16.5 58 20 64 22"
          stroke="#d4ae60"
          strokeWidth="0.7"
          strokeOpacity="0.88"
          fill="none"
        />
        <path
          d="M49.5 18C48.5 21 47.8 24 47.5 27.5M50.5 18C51.5 21 52.2 24 52.5 27.5"
          stroke="#d4ae60"
          strokeWidth="0.55"
          strokeOpacity="0.8"
        />
        <circle cx="50" cy="18.2" r="0.9" fill="#f0d38c" />
        <ellipse cx="46.2" cy="21.5" rx="1.9" ry="0.85" fill="#d4ae60" opacity="0.75" transform="rotate(-34 46.2 21.5)" />
        <ellipse cx="53.8" cy="21.5" rx="1.9" ry="0.85" fill="#d4ae60" opacity="0.75" transform="rotate(34 53.8 21.5)" />

        {/* Gold botanical border vine down lower-left envelope edge */}
        <path
          d="M30.5 34L30.5 73H45"
          stroke="#cfa556"
          strokeWidth="0.65"
          strokeOpacity="0.72"
          fill="none"
        />
        <path
          d="M30.5 73C35 66 36 58 34 50C32.5 44 33.5 38 35.5 34"
          stroke="#cfa556"
          strokeWidth="0.65"
          strokeOpacity="0.82"
          fill="none"
        />
        <ellipse cx="36.2" cy="63" rx="2.4" ry="1" fill="#d8b267" opacity="0.72" transform="rotate(-48 36.2 63)" />
        <ellipse cx="32.2" cy="56" rx="2.1" ry="0.9" fill="#d8b267" opacity="0.7" transform="rotate(-128 32.2 56)" />
        <ellipse cx="36.8" cy="52" rx="2.1" ry="0.9" fill="#d8b267" opacity="0.7" transform="rotate(-40 36.8 52)" />
        <ellipse cx="32.5" cy="45" rx="1.9" ry="0.85" fill="#d8b267" opacity="0.68" transform="rotate(-132 32.5 45)" />

        {/* Sculpted Terracotta Wax Seal with Botanical Leaf Sprig */}
        <g>
          <path
            d="M36.5 35.5C37.5 31.8 41.2 30 44.8 31.4C47.7 32.4 49.4 35.5 48.2 38.8C47.2 41.8 43.8 43.4 40.4 42.3C37.4 41.3 35.6 38.6 36.5 35.5Z"
            fill="url(#inv-wax)"
            stroke="#732215"
            strokeWidth="0.6"
          />
          <circle cx="42.4" cy="36.9" r="4.3" fill="none" stroke="#8a2c1c" strokeWidth="0.55" opacity="0.7" />
          {/* Embossed leaf sprig */}
          <path d="M40.6 39.2L44.2 34.4" stroke="#f0a891" strokeWidth="0.65" strokeLinecap="round" />
          <ellipse cx="41.4" cy="36.4" rx="1.2" ry="0.55" fill="#f0a891" opacity="0.85" transform="rotate(-50 41.4 36.4)" />
          <ellipse cx="43.5" cy="37.4" rx="1.2" ry="0.55" fill="#f0a891" opacity="0.85" transform="rotate(140 43.5 37.4)" />
        </g>
      </g>

      {/* Main Ivory Floral Mughal-Arch Invitation Card (Slightly Right-Tilted Front) */}
      <g filter="url(#tpl-shadow-inv)">
        <g transform="rotate(4.5 75 49)">
          {/* Card Paper Base */}
          <rect x="49" y="13" width="52" height="72" rx="1.5" fill="url(#inv-card-paper)" stroke="#dfd0b2" strokeWidth="0.7" />

          <g clipPath="url(#inv-card-clip)">
            {/* Outer Gold Hairline Frame */}
            <rect x="52" y="16" width="46" height="66" stroke="#b98e46" strokeWidth="0.85" fill="none" />
            <rect x="53.3" y="17.3" width="43.4" height="63.4" stroke="#cfa85e" strokeWidth="0.45" fill="none" />

            {/* Deep Teal Corners behind the Scalloped Mughal Arch */}
            <path d="M53.3 17.3H75C70 21.5 64 22.8 59.5 27C55.5 30.8 54 34.5 53.3 39V17.3Z" fill="#1d5157" />
            <path d="M96.7 17.3H75C80 21.5 86 22.8 90.5 27C94.5 30.8 96 34.5 96.7 39V17.3Z" fill="#1d5157" />
            <path d="M53.3 80.7V61C55.5 70 61.5 76.5 71 80.7H53.3Z" fill="#1d5157" opacity="0.92" />
            <path d="M96.7 80.7V61C94.5 70 88.5 76.5 79 80.7H96.7Z" fill="#1d5157" opacity="0.92" />

            {/* Ivory Scalloped Mughal Ogee Arch Cutout */}
            <path
              d="M54.6 80.7V40.5C54.6 35 56.5 32 60.2 30.2C61.5 26 65.2 23.6 69.2 23C71 20 73.2 18.6 75 17.6C76.8 18.6 79 20 80.8 23C84.8 23.6 88.5 26 89.8 30.2C93.5 32 95.4 35 95.4 40.5V80.7Z"
              fill="url(#inv-card-paper)"
              stroke="#c49a4e"
              strokeWidth="0.9"
            />
            <path
              d="M56.4 79.2V41C56.4 36.2 58 33.4 61.3 31.8C62.6 27.8 66 25.5 69.6 25C71.3 22.3 73.3 20.8 75 19.8C76.7 20.8 78.7 22.3 80.4 25C84 25.5 87.4 27.8 88.7 31.8C92 33.4 93.6 36.2 93.6 41V79.2"
              stroke="#d5b26a"
              strokeWidth="0.4"
              fill="none"
            />

            {/* Top-left & Top-right Coral Blossoms + Teal/Gold Leaves */}
            <g transform="translate(59 22.5)">
              <ellipse cx="0" cy="-2.2" rx="1.6" ry="3.2" fill="#dc6d54" transform="rotate(-18)" />
              <ellipse cx="2.2" cy="-1.2" rx="1.4" ry="2.8" fill="#e6896d" transform="rotate(34)" />
              <ellipse cx="-2" cy="-1" rx="1.4" ry="2.7" fill="#c9523c" transform="rotate(-55)" />
              <circle cx="0" cy="0" r="1" fill="#f5c96e" />
            </g>
            <g transform="translate(91 22.5)">
              <ellipse cx="0" cy="-2.2" rx="1.6" ry="3.2" fill="#dc6d54" transform="rotate(18)" />
              <ellipse cx="-2.2" cy="-1.2" rx="1.4" ry="2.8" fill="#e6896d" transform="rotate(-34)" />
              <ellipse cx="2" cy="-1" rx="1.4" ry="2.7" fill="#c9523c" transform="rotate(55)" />
              <circle cx="0" cy="0" r="1" fill="#f5c96e" />
            </g>

            {/* Bottom-left & Bottom-right Botanical Swirl Sprigs */}
            <g>
              <path d="M55 61C58.5 64 59.5 69.5 62.5 73.5C65 76.8 68.5 78.5 71 79.5" stroke="#537f75" strokeWidth="0.7" fill="none" />
              <ellipse cx="57.8" cy="69" rx="2" ry="3.4" fill="#df6e54" transform="rotate(-24 57.8 69)" />
              <ellipse cx="56" cy="69.5" rx="1.3" ry="2.4" fill="#c9523c" transform="rotate(-48 56 69.5)" />
              <ellipse cx="62" cy="72.5" rx="1.7" ry="2.8" fill="#e6a65a" transform="rotate(36 62 72.5)" />
              <circle cx="65.5" cy="76.5" r="1.4" fill="#df7a61" />
            </g>
            <g>
              <path d="M95 61C91.5 64 90.5 69.5 87.5 73.5C85 76.8 81.5 78.5 79 79.5" stroke="#537f75" strokeWidth="0.7" fill="none" />
              <ellipse cx="92.2" cy="69" rx="2" ry="3.4" fill="#df6e54" transform="rotate(24 92.2 69)" />
              <ellipse cx="94" cy="69.5" rx="1.3" ry="2.4" fill="#c9523c" transform="rotate(48 94 69.5)" />
              <ellipse cx="88" cy="72.5" rx="1.7" ry="2.8" fill="#e6a65a" transform="rotate(-36 88 72.5)" />
              <circle cx="84.5" cy="76.5" r="1.4" fill="#df7a61" />
            </g>

            {/* Delicate Top & Bottom Center Finial Motifs */}
            <g transform="translate(75 26)">
              <path d="M0 -3.2C1.2 -1.2 1.2 1.2 0 3C-1.2 1.2 -1.2 -1.2 0 -3.2Z" fill="#d96b52" />
              <path d="M0 1.2C-2.4 0.4 -3.2 -1 -3.4 -1.8C-1.8 -1.6 -0.8 -0.6 0 1.2Z" fill="#c99c4d" />
              <path d="M0 1.2C2.4 0.4 3.2 -1 3.4 -1.8C1.8 -1.6 0.8 -0.6 0 1.2Z" fill="#c99c4d" />
              <circle cx="0" cy="-4.6" r="0.65" fill="#c99c4d" />
            </g>
            <g transform="translate(75 76.2) rotate(180)">
              <path d="M0 -2.6C1 -1 1 1 0 2.5C-1 1 -1 -1 0 -2.6Z" fill="#d96b52" />
              <path d="M0 1C-2.2 0.2 -3 -1 -3.2 -1.6C-1.6 -1.4 -0.8 -0.5 0 1Z" fill="#c99c4d" />
              <path d="M0 1C2.2 0.2 3 -1 3.2 -1.6C1.6 -1.4 0.8 -0.5 0 1Z" fill="#c99c4d" />
              <circle cx="0" cy="-4" r="0.6" fill="#c99c4d" />
            </g>

            {/* Subtle elegant invitation text inside the arch */}
            <text
              x="75"
              y="46.5"
              textAnchor="middle"
              fill="#1d5157"
              fontSize="4.6"
              fontWeight="700"
              letterSpacing="1"
              fontFamily="Arial, sans-serif"
            >
              YOU&apos;RE
            </text>
            <text
              x="75"
              y="55.5"
              textAnchor="middle"
              fill="#b84a39"
              fontSize="8.6"
              fontWeight="700"
              fontStyle="italic"
              fontFamily="Georgia, serif"
            >
              Invited
            </text>
            <line x1="66" y1="60" x2="84" y2="60" stroke="#c49a4e" strokeWidth="0.65" strokeLinecap="round" />
            <line x1="69" y1="63.5" x2="81" y2="63.5" stroke="#1d5157" strokeOpacity="0.45" strokeWidth="0.55" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function WishesTemplateCard() {
  return (
    <svg viewBox="9 4 114 89" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
      <defs>
        <filter id="tpl-shadow-wsh" x="-25%" y="-20%" width="150%" height="155%">
          <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#5c4628" floodOpacity="0.18" />
        </filter>
        <filter id="wsh-paper-lift" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="0.8" stdDeviation="0.55" floodColor="#2b2114" floodOpacity="0.24" />
        </filter>
        <clipPath id="tpl-clip-wsh">
          <rect x="41" y="12" width="50" height="73" rx="3" />
        </clipPath>
        <linearGradient id="wsh-sky" x1="66" y1="12" x2="66" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#faf4e8" />
          <stop offset="70%" stopColor="#f8f2e6" />
          <stop offset="100%" stopColor="#ebe6da" />
        </linearGradient>
        <linearGradient id="wsh-lake" x1="48" y1="62" x2="54" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3c9aa1" />
          <stop offset="100%" stopColor="#1e6f7a" />
        </linearGradient>
      </defs>

      {/* Main Paper-Cut "GOOD MORNING" Mediterranean Village Card (No Back Frame) */}
      <g filter="url(#tpl-shadow-wsh)">
        {/* Warm deckle-parchment outer border */}
        <rect x="39" y="10" width="54" height="77" rx="4.5" fill="#f2dfc0" stroke="#e0c69c" strokeWidth="0.9" />

        <g clipPath="url(#tpl-clip-wsh)">
          {/* Cream Paper Sky */}
          <rect x="41" y="12" width="50" height="73" fill="url(#wsh-sky)" />

          {/* Sunburst Rays (top-right corner) */}
          <g opacity="0.82">
            <polygon points="82,25 69,12 74,12" fill="#e9b24e" />
            <polygon points="82,25 76,12 80,12" fill="#f7d586" />
            <polygon points="82,25 83,12 87,12" fill="#e79f43" />
            <polygon points="82,25 89,12 91,12 91,16" fill="#f5cc72" />
            <polygon points="82,25 91,18 91,23" fill="#e8b24d" />
            <polygon points="82,25 64,17 66,14" fill="#f6d893" />
          </g>

          {/* Golden Rising Sun */}
          <circle cx="81.5" cy="24.5" r="5.6" fill="#f7be2e" />

          {/* Layered White Clouds */}
          <g>
            <path d="M68 20.5C68 18.8 69.5 17.7 71.1 18C72 16.5 74.2 16.4 75.2 17.8C76.6 17.7 77.6 18.7 77.6 20.1V20.5H68Z" fill="#ffffff" />
            <path d="M72 31C72 28.6 74.1 26.8 76.5 27.3C77.8 25 81.2 24.7 82.8 26.8C84.4 26.2 86.2 26.8 87.2 28.2C88.7 28 90.2 28.8 91 30.2V33H72V31Z" fill="#ffffff" />
          </g>

          {/* Tiny flying birds */}
          <path d="M69 17.2Q70 16.3 71 17.2Q72 16.3 73 17.2" stroke="#5d4c3b" strokeWidth="0.55" fill="none" strokeLinecap="round" />
          <path d="M73.5 24Q74.2 23.3 75 24Q75.8 23.3 76.5 24" stroke="#5d4c3b" strokeWidth="0.5" fill="none" strokeLinecap="round" />
          <path d="M73 36.2Q73.8 35.5 74.6 36.2Q75.4 35.5 76.2 36.2" stroke="#5d4c3b" strokeWidth="0.5" fill="none" strokeLinecap="round" />

          {/* Colorful Paper-Cut "GOOD" Typography */}
          <g filter="url(#wsh-paper-lift)" fontFamily="Arial Rounded MT Bold, Trebuchet MS, Arial, sans-serif" fontWeight="900" fontSize="10.2">
            <text x="44.2" y="29.5" fill="#1e6b78">G</text>
            <text x="52.4" y="29.5" fill="#f2bd3e">O</text>
            <text x="60.4" y="29.5" fill="#dd5947">O</text>
            <text x="68.4" y="29.5" fill="#7c9638">D</text>
          </g>

          {/* Colorful Paper-Cut "MORNING" Typography */}
          <g filter="url(#wsh-paper-lift)" fontFamily="Arial Rounded MT Bold, Trebuchet MS, Arial, sans-serif" fontWeight="900" fontSize="8.2">
            <text x="43.5" y="38.2" fill="#e57a29">M</text>
            <text x="50.8" y="38.2" fill="#7e943a">O</text>
            <text x="57.2" y="38.2" fill="#de5e56">R</text>
            <text x="63.3" y="38.2" fill="#237d85">N</text>
            <text x="69.4" y="38.2" fill="#e8ab30">I</text>
            <text x="72.4" y="38.2" fill="#7d619c">N</text>
            <text x="78.5" y="38.2" fill="#2d7a73">G</text>
          </g>

          {/* Tiny floral divider + subtitle */}
          <line x1="47.5" y1="42" x2="56.5" y2="42" stroke="#6e5a44" strokeWidth="0.45" />
          <circle cx="58.6" cy="42" r="1.2" fill="#e69e35" />
          <circle cx="58.6" cy="42" r="0.55" fill="#5c4628" />
          <line x1="60.7" y1="42" x2="69.5" y2="42" stroke="#6e5a44" strokeWidth="0.45" />
          <text x="58.5" y="46.2" textAnchor="middle" fill="#4f4030" fontSize="3" fontWeight="600" fontFamily="Georgia, serif">
            Brighten your day
          </text>

          {/* Distant Layered Sage & Mist Mountains */}
          <path d="M41 59Q52 48 64 56Q70 50 78 57V72H41Z" fill="#b9cbc3" />
          <path d="M41 54Q49 51 58 60L70 67H41Z" fill="#8ca35b" />
          <path d="M41 58Q50 56 59 64L51 74H41Z" fill="#6f8740" />

          {/* Sparkling Teal Valley River */}
          <path d="M41 68Q51 64 60 66L58 76L41 79Z" fill="url(#wsh-lake)" />

          {/* Lush Green Cypress Trees & Foliage behind village */}
          <ellipse cx="67" cy="54" rx="2.5" ry="6" fill="#3f6132" />
          <ellipse cx="70.5" cy="55" rx="2" ry="5.5" fill="#54783a" />
          <ellipse cx="89" cy="36" rx="3.2" ry="6" fill="#64823c" />
          <ellipse cx="64" cy="60" rx="5.5" ry="4.5" fill="#9ea642" />

          {/* Mediterranean Hillside Village Houses (Right Side) */}
          {/* Bell tower at top-right */}
          <rect x="83" y="33" width="6.5" height="10" fill="#f3eadb" />
          <polygon points="82.4,33 86.25,28.5 90.1,33" fill="#c95b2b" />
          <line x1="86.25" y1="26.5" x2="86.25" y2="28.8" stroke="#6e4b2e" strokeWidth="0.5" />
          <line x1="85.2" y1="27.3" x2="87.3" y2="27.3" stroke="#6e4b2e" strokeWidth="0.5" />
          <path d="M85.3 37.5V35.5A1 1 0 0 1 87.3 35.5V37.5Z" fill="#4f3e2c" />

          {/* Upper cream house */}
          <rect x="75" y="42" width="10" height="9" fill="#f5ede0" />
          <polygon points="74,42 82.5,38.5 85.5,42" fill="#d36834" />
          <rect x="77.2" y="44.5" width="1.6" height="2" fill="#2e5f56" />
          <rect x="81" y="44.5" width="1.6" height="2" fill="#2e5f56" />

          {/* Middle sunny yellow hero house */}
          <rect x="79" y="51" width="12" height="14" fill="#f5cf6b" />
          <polygon points="78,51 85,46 92,51" fill="#c95628" />
          <rect x="81.5" y="53.5" width="2" height="2.8" fill="#1e6f5e" />
          <rect x="85.8" y="53.5" width="2" height="2.8" fill="#1e6f5e" />
          <rect x="83.4" y="60.2" width="3" height="4.8" fill="#6b4226" />

          {/* Mid-left cream-teal house */}
          <rect x="70" y="55" width="9.5" height="11" fill="#f4eee1" />
          <polygon points="69,55 75.5,51 80,55" fill="#d96e35" />
          <rect x="72" y="57.2" width="1.8" height="2.4" fill="#236e66" />
          <rect x="75.5" y="57.2" width="1.8" height="2.4" fill="#236e66" />
          <rect x="73.2" y="62.2" width="3" height="3.8" fill="#3a7b84" />

          {/* Lower coral cottage */}
          <rect x="61.5" y="65" width="8.5" height="9" fill="#efb29a" />
          <polygon points="60.8,65 66,61.5 70.6,65" fill="#c8572a" />
          <rect x="64" y="68.5" width="2.5" height="4.5" fill="#2d6e5e" />

          {/* Curved Stone Wall & Staircase */}
          <path d="M41 80L68 72L78 65H87L76 85H41Z" fill="#d6be9c" />
          <path d="M41 79.5L68 71.5" stroke="#b69870" strokeWidth="1.3" />
          <path d="M68 85L76.5 67.5L83 67.5L76 85Z" fill="#efe2cc" />
          <line x1="74.5" y1="71.5" x2="80.5" y2="71.5" stroke="#b89f7c" strokeWidth="0.7" />
          <line x1="72.8" y1="75" x2="79.5" y2="75" stroke="#b89f7c" strokeWidth="0.7" />
          <line x1="71.2" y1="78.5" x2="78.5" y2="78.5" stroke="#b89f7c" strokeWidth="0.7" />
          <line x1="69.5" y1="82" x2="77.2" y2="82" stroke="#b89f7c" strokeWidth="0.7" />

          {/* Colorful Valley Clothesline */}
          <path d="M42 62.5Q52 67 62 64.5" stroke="#6c5740" strokeWidth="0.45" fill="none" />
          <g>
            <rect x="44.2" y="63.8" width="3.6" height="5.5" rx="0.4" fill="#ea8a7b" transform="rotate(8 44.2 63.8)" />
            <rect x="48.8" y="64.8" width="3.8" height="5.8" rx="0.4" fill="#f7c13e" transform="rotate(5 48.8 64.8)" />
            <rect x="53.6" y="65.2" width="3.6" height="5.6" rx="0.4" fill="#ffffff" transform="rotate(-4 53.6 65.2)" />
            <circle cx="55.4" cy="68" r="0.9" fill="#e5755f" />
            <rect x="58.2" y="64.8" width="3.3" height="5" rx="0.4" fill="#4f94a8" transform="rotate(-8 58.2 64.8)" />
          </g>

          {/* Bottom-left Terracotta Potted Flowers */}
          <polygon points="43,79.5 48.2,79.5 47.4,84.2 43.8,84.2" fill="#c76438" />
          <rect x="42.5" y="78.5" width="6.2" height="1.2" rx="0.4" fill="#d97546" />
          <path d="M45.6 78.5V74M45.6 78.5L43.5 75M45.6 78.5L47.8 74.8" stroke="#4f7438" strokeWidth="0.6" />
          <circle cx="43.5" cy="74.5" r="1.4" fill="#f6c142" />
          <circle cx="47.8" cy="74.2" r="1.3" fill="#e8836b" />
          <circle cx="45.6" cy="73.2" r="1.2" fill="#f6c142" />

          {/* Bottom-right lush foliage & blossoms */}
          <path d="M77 85C79 79 84 74 91 71V85Z" fill="#4e6e36" />
          <circle cx="85.5" cy="79.5" r="2" fill="#fff3e0" />
          <circle cx="85.5" cy="79.5" r="0.7" fill="#d99a36" />
          <circle cx="81.2" cy="82.2" r="1.6" fill="#eb8a6b" />
          <circle cx="81.2" cy="82.2" r="0.55" fill="#7c472b" />
          <circle cx="65.5" cy="82" r="1.8" fill="#f7c13e" />
          <circle cx="65.5" cy="82" r="0.6" fill="#8e4e18" />
        </g>

        {/* Crisp inner parchment frame line */}
        <rect x="41" y="12" width="50" height="73" rx="3" stroke="#e4cda4" strokeWidth="0.7" fill="none" />
      </g>
    </svg>
  );
}

function BusinessTemplateCard() {
  return (
    <svg viewBox="9 4 114 89" className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
      <defs>
        <filter id="tpl-shadow-biz" x="-25%" y="-20%" width="150%" height="155%">
          <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#091d27" floodOpacity="0.24" />
        </filter>
        <clipPath id="tpl-clip-biz">
          <rect x="39" y="10" width="54" height="77" rx="4.5" />
        </clipPath>
        <clipPath id="biz-speaker-clip">
          <circle cx="51" cy="61.5" r="8.8" />
        </clipPath>
        <linearGradient id="biz-sky" x1="66" y1="15" x2="66" y2="51" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#164663" />
          <stop offset="55%" stopColor="#123a52" />
          <stop offset="100%" stopColor="#0b222e" />
        </linearGradient>
        <linearGradient id="biz-tower" x1="60" y1="18" x2="77" y2="49" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#437c91" />
          <stop offset="55%" stopColor="#1b4d63" />
          <stop offset="100%" stopColor="#0d2a38" />
        </linearGradient>
      </defs>

      {/* Main Coded Corporate "BUSINESS WORKSHOP" Flyer Card (No Back Frame) */}
      <g filter="url(#tpl-shadow-biz)">
        {/* Deep Slate-Navy Card Base */}
        <rect x="39" y="10" width="54" height="77" rx="4.5" fill="#0b222e" />

        <g clipPath="url(#tpl-clip-biz)">
          {/* Upper Skyscraper Photo-Style Vector Backdrop */}
          <rect x="39" y="15" width="54" height="36" fill="url(#biz-sky)" />

          {/* Subtle angled skyscraper clouds */}
          <ellipse cx="79" cy="36" rx="14" ry="7" fill="#7aa6ba" opacity="0.2" />
          <ellipse cx="86" cy="39" rx="9" ry="5" fill="#c7e2ed" opacity="0.16" />

          {/* Left & Right Flanking Glass Towers */}
          <polygon points="39,29 52,16 44,51 39,51" fill="#0d2b3a" opacity="0.78" />
          <polygon points="82,16 93,16 93,38" fill="#133d54" opacity="0.65" />

          {/* Center Perspective Glass Skyscraper */}
          <polygon points="62,17 72,17 81,51 54,51" fill="url(#biz-tower)" />
          <polygon points="62,17 67.5,17 66,51 54,51" fill="#0c2a3a" opacity="0.35" />
          {/* Delicate horizontal & vertical glass window grid */}
          <g stroke="#9fd0e0" strokeOpacity="0.24" strokeWidth="0.45">
            <line x1="60.5" y1="22" x2="73.5" y2="22" />
            <line x1="59.2" y1="27" x2="74.8" y2="27" />
            <line x1="57.9" y1="32" x2="76.1" y2="32" />
            <line x1="56.5" y1="37" x2="77.5" y2="37" />
            <line x1="55.2" y1="42" x2="78.8" y2="42" />
            <line x1="54.2" y1="47" x2="79.8" y2="47" />
            <line x1="65" y1="17" x2="61" y2="51" />
            <line x1="68.5" y1="17" x2="69" y2="51" />
            <line x1="70.8" y1="17" x2="76" y2="51" />
          </g>

          {/* Bottom fade into navy content band */}
          <rect x="39" y="47" width="54" height="5" fill="#0b222e" opacity="0.7" />
          <rect x="39" y="50" width="54" height="37" fill="#0b222e" />

          {/* Top-right Gold Diagonal Corner Wedge */}
          <polygon points="68,10 93,10 93,14.5 72,14.5" fill="#f3c048" />

          {/* Top-left Gold Chevron Brand Banner */}
          <polygon points="39,14 66,14 70,17.8 66,21.6 39,21.6" fill="#ecc055" />
          {/* Mini Geometric Brand Mark + Name */}
          <path d="M42.2 19.2L44 16.8L45.8 19.2M43.2 19.2L44 18.1L44.8 19.2" stroke="#0b222e" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="47.8" y="19.1" fill="#0b222e" fontSize="3.4" fontWeight="800" fontFamily="Arial, sans-serif">
            Salford &amp; co.
          </text>

          {/* Bold Stacked Flyer Headline: BUSINESS / WORKSHOP */}
          <text
            x="42.5"
            y="30.5"
            fill="#f7c74a"
            fontSize="7.4"
            fontWeight="900"
            letterSpacing="0.2"
            fontFamily="Arial, sans-serif"
          >
            BUSINESS
          </text>
          <text
            x="42.5"
            y="37.8"
            fill="#ffffff"
            fontSize="7.4"
            fontWeight="900"
            letterSpacing="0.1"
            fontFamily="Arial, sans-serif"
          >
            WORKSHOP
          </text>

          {/* Short Crisp White Rule + Micro Copy Lines */}
          <rect x="42.5" y="40.5" width="9.5" height="1.15" rx="0.5" fill="#ffffff" />
          <line x1="42.5" y1="43.8" x2="66" y2="43.8" stroke="#dbeafe" strokeOpacity="0.82" strokeWidth="0.8" strokeLinecap="round" />
          <line x1="42.5" y1="46.2" x2="69" y2="46.2" stroke="#dbeafe" strokeOpacity="0.65" strokeWidth="0.8" strokeLinecap="round" />
          <line x1="42.5" y1="48.6" x2="62" y2="48.6" stroke="#dbeafe" strokeOpacity="0.55" strokeWidth="0.8" strokeLinecap="round" />

          {/* Bottom-left Circular Gold-Ringed Speaker Portrait */}
          <circle cx="51" cy="61.5" r="9.3" fill="#cfd6dd" stroke="#f3c048" strokeWidth="1.15" />
          <g clipPath="url(#biz-speaker-clip)">
            {/* Clean office background */}
            <rect x="42" y="52.5" width="18" height="18" fill="#cbd3dc" />
            <rect x="44" y="53" width="4" height="11" fill="#e5e9ee" opacity="0.6" />
            <rect x="54" y="53" width="4" height="11" fill="#a9b4bf" opacity="0.55" />
            {/* Stylized Executive Portrait (Suit + Tie + Head + Laptop) */}
            <circle cx="51" cy="58.6" r="2.7" fill="#d9a684" />
            <path d="M48.4 58.2C48.4 56.5 49.5 55.6 51 55.6C52.5 55.6 53.6 56.5 53.6 58.2C53 57.3 51.8 57 51 57C50.2 57 49 57.3 48.4 58.2Z" fill="#4f3728" />
            {/* Suit shoulders & white shirt V */}
            <path d="M45.2 69.5C45.2 64.8 47.6 62.6 51 62.6C54.4 62.6 56.8 64.8 56.8 69.5Z" fill="#1e2f46" />
            <polygon points="49.7,62.6 52.3,62.6 51,66.2" fill="#ffffff" />
            <line x1="51" y1="63.2" x2="51" y2="66.2" stroke="#1b2638" strokeWidth="0.9" />
            {/* White open laptop */}
            <polygon points="43.8,66.2 53.6,66.2 52.8,70.2 44.6,70.2" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.4" />
          </g>

          {/* Speaker Name Pill */}
          <rect x="42.5" y="72.4" width="17" height="4" rx="2" fill="none" stroke="#f3c048" strokeWidth="0.55" />
          <line x1="45.6" y1="74.4" x2="56.4" y2="74.4" stroke="#f3c048" strokeWidth="0.85" strokeLinecap="round" />

          {/* Bottom-right "WHAT YOU WILL GET" + 4 Gold-Dot Bullet Rows */}
          <text
            x="66"
            y="56.5"
            fill="#f7c74a"
            fontSize="2.7"
            fontWeight="800"
            fontFamily="Arial, sans-serif"
          >
            WHAT YOU WILL GET
          </text>
          {[59.5, 62.2, 64.9, 67.6].map((y, idx) => (
            <g key={`biz-row-${y}`}>
              <line
                x1={66.5 + (idx % 2 === 0 ? 0 : 2.5)}
                y1={y}
                x2="86.2"
                y2={y}
                stroke="#f3d277"
                strokeOpacity="0.85"
                strokeWidth="0.8"
                strokeLinecap="round"
              />
              <circle cx="88.6" cy={y} r="1" fill="#f3c048" />
            </g>
          ))}

          {/* Date line + miniature gold calendar icon */}
          <line x1="68.5" y1="72.2" x2="82.5" y2="72.2" stroke="#f3c048" strokeWidth="0.85" strokeLinecap="round" />
          <line x1="66.5" y1="74.6" x2="82.5" y2="74.6" stroke="#f3c048" strokeOpacity="0.72" strokeWidth="0.75" strokeLinecap="round" />
          <g transform="translate(84.2 70.6)">
            <rect x="0" y="0.9" width="5.2" height="4.4" rx="0.7" stroke="#f3c048" strokeWidth="0.55" fill="none" />
            <line x1="0" y1="2.2" x2="5.2" y2="2.2" stroke="#f3c048" strokeWidth="0.5" />
            <line x1="1.3" y1="0" x2="1.3" y2="1.4" stroke="#f3c048" strokeWidth="0.55" />
            <line x1="3.9" y1="0" x2="3.9" y2="1.4" stroke="#f3c048" strokeWidth="0.55" />
            <circle cx="1.4" cy="3.5" r="0.35" fill="#f3c048" />
            <circle cx="2.6" cy="3.5" r="0.35" fill="#f3c048" />
            <circle cx="3.8" cy="3.5" r="0.35" fill="#f3c048" />
          </g>

          {/* Bottom-left Contact micro lines */}
          <line x1="42.5" y1="79.5" x2="59" y2="79.5" stroke="#f3c048" strokeOpacity="0.78" strokeWidth="0.75" strokeLinecap="round" />
          <line x1="42.5" y1="81.9" x2="54" y2="81.9" stroke="#f3c048" strokeOpacity="0.62" strokeWidth="0.75" strokeLinecap="round" />

          {/* Bottom-right Gold "REGISTER NOW!" CTA Pill */}
          <rect x="69.5" y="78" width="20.5" height="4.8" rx="2.4" fill="#f7c74a" />
          <text
            x="79.75"
            y="81.3"
            textAnchor="middle"
            fill="#0b222e"
            fontSize="2.2"
            fontWeight="900"
            fontFamily="Arial, sans-serif"
          >
            REGISTER NOW!
          </text>

          {/* Bottom-left Gold Diagonal Accent Wedge */}
          <polygon points="39,84.5 64,84.5 67.5,87 39,87" fill="#f3c048" />
        </g>

        {/* Crisp outer card edge */}
        <rect x="39" y="10" width="54" height="77" rx="4.5" stroke="#163c50" strokeWidth="0.8" fill="none" />
      </g>
    </svg>
  );
}

export function MainTabIllustration({
  id,
  previewUrls,
}: {
  id: TabCardId;
  previewUrls?: string[];
}) {
  switch (id) {
    case 'all':
      return <AllTemplateCard previewUrls={previewUrls} />;
    case 'greetings':
      return <GreetingsTemplateCard />;
    case 'invitations':
      return <InvitationsTemplateCard />;
    case 'wishes':
      return <WishesTemplateCard />;
    case 'business':
      return <BusinessTemplateCard />;
  }
}

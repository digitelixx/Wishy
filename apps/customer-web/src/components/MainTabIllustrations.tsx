import type { SuperCategoryGroup } from '../data/superCategoryCatalog';

type TabCardId = 'all' | SuperCategoryGroup;

function AllIllustration() {
  return (
    <svg
      viewBox="0 0 184 96"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="allArchBg" x1="20" y1="8" x2="164" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="55%" stopColor="#f8efde" />
          <stop offset="100%" stopColor="#efe0c2" />
        </linearGradient>
        <linearGradient id="allGoldCard" x1="72" y1="6" x2="112" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fbf4e4" />
        </linearGradient>
      </defs>
      <rect width="184" height="96" fill="url(#allArchBg)" />
      {/* Delicate inner gold hairline arch */}
      <path
        d="M20 96V42C20 22 44 12 92 12C140 12 164 22 164 42V96"
        stroke="#c59a42"
        strokeOpacity="0.24"
        strokeWidth="0.9"
      />
      {/* Delicate orbital arc */}
      <ellipse
        cx="92"
        cy="54"
        rx="68"
        ry="26"
        transform="rotate(-8 92 54)"
        stroke="#c59a42"
        strokeOpacity="0.32"
        strokeWidth="0.9"
        strokeDasharray="3 4"
      />
      {/* Soft radial glow */}
      <circle cx="92" cy="48" r="34" fill="#c59a42" fillOpacity="0.11" />

      {/* Botanical olive sprigs */}
      <path d="M40 76C30 62 29 44 35 28" stroke="#9d8350" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
      <ellipse cx="29" cy="54" rx="5.5" ry="2.4" transform="rotate(-38 29 54)" fill="#c9ad72" opacity="0.6" />
      <ellipse cx="35" cy="42" rx="4.8" ry="2.1" transform="rotate(24 35 42)" fill="#b99c62" opacity="0.6" />
      <path d="M144 76C154 62 155 44 149 28" stroke="#9d8350" strokeWidth="1.1" strokeLinecap="round" opacity="0.65" />
      <ellipse cx="155" cy="54" rx="5.5" ry="2.4" transform="rotate(38 155 54)" fill="#c9ad72" opacity="0.6" />
      <ellipse cx="149" cy="42" rx="4.8" ry="2.1" transform="rotate(-24 149 42)" fill="#b99c62" opacity="0.6" />

      {/* Floating confetti ribbon arcs */}
      <path d="M48 22C52 17 57 18 59 13" stroke="#c59a42" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <path d="M134 21C130 16 125 18 123 12" stroke="#0e1726" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />

      {/* Focal floating card fan */}
      <g className="origin-bottom transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
        {/* Far left sage-ivory card */}
        <g transform="rotate(-24 62 66)">
          <rect x="44" y="26" width="32" height="48" rx="5" fill="#e6efe9" stroke="#a6bfa9" strokeWidth="1" />
          <path d="M60 40C63 45 63 50 60 54C57 50 57 45 60 40Z" fill="#4f7c5f" fillOpacity="0.5" />
        </g>
        {/* Left midnight navy foil card */}
        <g transform="rotate(-11 74 60)">
          <rect x="54" y="18" width="36" height="52" rx="5" fill="#111d33" stroke="#dfb663" strokeWidth="1.1" />
          <rect x="58" y="22" width="28" height="44" rx="3" stroke="#dfb663" strokeOpacity="0.4" strokeWidth="0.75" />
          <path d="M72 36L73.8 41.2L79 43L73.8 44.8L72 50L70.2 44.8L65 43L70.2 41.2Z" fill="#f0d28b" />
        </g>
        {/* Right blush-rose card */}
        <g transform="rotate(14 112 60)">
          <rect x="94" y="20" width="36" height="50" rx="5" fill="#fae5e0" stroke="#d9a08f" strokeWidth="1.1" />
          <circle cx="112" cy="39" r="7" fill="#c59a42" fillOpacity="0.18" />
          <path d="M112 34L113.5 38L117.5 39.5L113.5 41L112 45L110.5 41L106.5 39.5L110.5 38Z" fill="#9c2a42" fillOpacity="0.8" />
          <line x1="103" y1="53" x2="121" y2="53" stroke="#9c2a42" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
        </g>
        {/* Center hero embossed card popping slightly above top rim */}
        <rect x="72" y="7" width="40" height="62" rx="6" fill="url(#allGoldCard)" stroke="#c59a42" strokeWidth="1.5" />
        <rect x="76.5" y="11.5" width="31" height="53" rx="4" stroke="#e4cb90" strokeWidth="0.9" />
        <path d="M84 36C84 26 100 26 100 36" stroke="#c59a42" strokeWidth="0.9" strokeOpacity="0.65" />
        <circle cx="92" cy="36" r="7.5" fill="#c59a42" />
        <circle cx="92" cy="36" r="5" fill="#ebd194" />
        <path d="M92 32.8L92.9 35.1L95.2 36L92.9 36.9L92 39.2L91.1 36.9L88.8 36L91.1 35.1Z" fill="#8b651e" />
        <line x1="82" y1="50" x2="102" y2="50" stroke="#0e1726" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="85" y1="55" x2="99" y2="55" stroke="#c59a42" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Crisp accent sparkles */}
      <path d="M26 24L27.5 28L31.5 29.5L27.5 31L26 35L24.5 31L20.5 29.5L24.5 28Z" fill="#c59a42" />
      <path d="M158 22L159.2 25.2L162.5 26.4L159.2 27.6L158 30.8L156.8 27.6L153.5 26.4L156.8 25.2Z" fill="#0e1726" fillOpacity="0.6" />
      <circle cx="152" cy="68" r="2.2" fill="#c59a42" opacity="0.7" />
      <circle cx="33" cy="69" r="2" fill="#9c2a42" opacity="0.45" />
    </svg>
  );
}

function GreetingsIllustration() {
  return (
    <svg
      viewBox="0 0 184 96"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="grBg" x1="20" y1="8" x2="164" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff9ec" />
          <stop offset="55%" stopColor="#fbe9cb" />
          <stop offset="100%" stopColor="#f5d5a3" />
        </linearGradient>
        <radialGradient id="grGlow" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#ffca57" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffca57" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="184" height="96" fill="url(#grBg)" />
      {/* Intricate Mughal-style inner scallop arch */}
      <path
        d="M52 96V52C52 34 70 22 92 14C114 22 132 34 132 52V96H52Z"
        fill="#162238"
        fillOpacity="0.06"
        stroke="#c59a42"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      {/* Delicate orbital glow */}
      <circle cx="92" cy="46" r="36" fill="url(#grGlow)" />
      <ellipse
        cx="92"
        cy="56"
        rx="64"
        ry="22"
        stroke="#c59a42"
        strokeOpacity="0.3"
        strokeWidth="0.85"
        strokeDasharray="2 4"
      />

      {/* Hanging festive lanterns with beaded tassels */}
      <g className="transition-transform duration-500 ease-out group-hover:-translate-y-0.5">
        <line x1="42" y1="6" x2="42" y2="28" stroke="#b58328" strokeWidth="1.2" />
        <path d="M36 28H48L46 31H38L36 28Z" fill="#b58328" />
        <rect x="35" y="31" width="14" height="19" rx="7" fill="#d96b1f" stroke="#f7d890" strokeWidth="1.1" />
        <rect x="39.5" y="36" width="5" height="9" rx="2.5" fill="#fff4c4" />
        <line x1="42" y1="50" x2="42" y2="59" stroke="#b58328" strokeWidth="1.1" />
        <circle cx="42" cy="60.5" r="2" fill="#e58c1b" />

        <line x1="142" y1="6" x2="142" y2="22" stroke="#b58328" strokeWidth="1.2" />
        <path d="M136.5 22H147.5L145.5 25H138.5L136.5 22Z" fill="#b58328" />
        <rect x="135.5" y="25" width="13" height="18" rx="6.5" fill="#8f2442" stroke="#f7d890" strokeWidth="1.1" />
        <rect x="139.5" y="30" width="5" height="8" rx="2.5" fill="#ffecb5" />
        <line x1="142" y1="43" x2="142" y2="52" stroke="#b58328" strokeWidth="1.1" />
        <circle cx="142" cy="53.5" r="1.8" fill="#8f2442" />
      </g>

      {/* Focal glowing brass diya & marigold petals */}
      <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
        {/* Flame rays */}
        <path d="M92 7V12M78 14L81 18M106 14L103 18" stroke="#df8f1b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        {/* Layered flame */}
        <path d="M92 17C99.5 28.5 100.5 38.5 92 46C83.5 38.5 84.5 28.5 92 17Z" fill="#e58a17" />
        <path d="M92 25C96.5 32.5 97 39 92 43.5C87 39 87.5 32.5 92 25Z" fill="#ffd96b" />
        <path d="M92 31C94.2 35.5 94.5 39.5 92 42C89.5 39.5 89.8 35.5 92 31Z" fill="#fffce0" />
        {/* Brass diya vessel */}
        <path
          d="M64 52C64 66 76 74 92 74C108 74 120 66 120 52H64Z"
          fill="#a96f16"
          stroke="#f0cb75"
          strokeWidth="1.3"
        />
        <ellipse cx="92" cy="52" rx="28" ry="5.5" fill="#ebc368" />
        <ellipse cx="92" cy="52" rx="22" ry="3.2" fill="#c98e2a" fillOpacity="0.6" />
        <path d="M74 61C82 67 102 67 110 61" stroke="#fae4aa" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        {/* Pedestal foot */}
        <path d="M81 74H103L106 79H78L81 74Z" fill="#8b5a10" />
      </g>

      {/* Crescent moon & marigold accents */}
      <path d="M159 64C155.3 64 152.5 61 152.5 57.3C152.5 54.6 154.2 52.2 156.6 51.2C155.1 50.8 153.5 51 152 51.9C148.6 53.8 147.4 58.1 149.3 61.5C151.2 64.9 155.5 66.1 159 64Z" fill="#162238" fillOpacity="0.65" />
      <circle cx="66" cy="78" r="3" fill="#e58c1b" opacity="0.7" />
      <circle cx="118" cy="78" r="2.8" fill="#8f2442" opacity="0.55" />
      <path d="M25 66L26.5 70L30.5 71.5L26.5 73L25 77L23.5 73L19.5 71.5L23.5 70Z" fill="#c59a42" />
      <circle cx="158" cy="34" r="2" fill="#c59a42" />
    </svg>
  );
}

function InvitationsIllustration() {
  return (
    <svg
      viewBox="0 0 184 96"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="inBg" x1="20" y1="8" x2="164" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff9f7" />
          <stop offset="55%" stopColor="#f8ebe6" />
          <stop offset="100%" stopColor="#edd7d0" />
        </linearGradient>
      </defs>
      <rect width="184" height="96" fill="url(#inBg)" />
      {/* Delicate inner gold hairline arch */}
      <path
        d="M20 96V42C20 22 44 12 92 12C140 12 164 22 164 42V96"
        stroke="#c59a42"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />
      {/* Thin orbital arc */}
      <ellipse
        cx="92"
        cy="54"
        rx="68"
        ry="24"
        transform="rotate(6 92 54)"
        stroke="#c59a42"
        strokeOpacity="0.3"
        strokeWidth="0.85"
        strokeDasharray="3 4"
      />

      {/* Lush eucalyptus & blush rose buds */}
      <path d="M48 76C36 64 31 48 33 32" stroke="#4f7459" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
      <ellipse cx="30" cy="54" rx="6" ry="2.8" transform="rotate(-40 30 54)" fill="#6f9c7a" opacity="0.7" />
      <ellipse cx="38" cy="41" rx="5.2" ry="2.5" transform="rotate(24 38 41)" fill="#86b090" opacity="0.7" />
      <circle cx="40" cy="64" r="5" fill="#e8b8c0" stroke="#fff4f5" strokeWidth="0.8" />
      <circle cx="40" cy="64" r="2.2" fill="#c97b88" />

      <path d="M136 76C148 64 153 48 151 32" stroke="#4f7459" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
      <ellipse cx="154" cy="54" rx="6" ry="2.8" transform="rotate(40 154 54)" fill="#6f9c7a" opacity="0.7" />
      <ellipse cx="146" cy="41" rx="5.2" ry="2.5" transform="rotate(-24 146 41)" fill="#86b090" opacity="0.7" />
      <circle cx="144" cy="64" r="4.6" fill="#e8b8c0" stroke="#fff4f5" strokeWidth="0.8" />
      <circle cx="144" cy="64" r="2" fill="#c97b88" />

      {/* Envelope back */}
      <path
        d="M54 38L92 16L130 38V77C130 79.2 128.2 81 126 81H58C55.8 81 54 79.2 54 77V38Z"
        fill="#e5cfa8"
        stroke="#c59a42"
        strokeWidth="1.1"
      />

      {/* Rising Invitation Card — slides higher on hover! */}
      <g className="transition-transform duration-500 ease-out group-hover:-translate-y-2.5">
        <rect
          x="62"
          y="9"
          width="60"
          height="58"
          rx="5"
          fill="#ffffff"
          stroke="#d8ba78"
          strokeWidth="1.3"
        />
        <rect
          x="67"
          y="14"
          width="50"
          height="48"
          rx="3"
          stroke="#ebdcb8"
          strokeWidth="0.9"
        />
        <path d="M84 26C84 20 100 20 100 26" stroke="#c59a42" strokeWidth="0.9" />
        <path d="M92 20L93.2 22.8L96 24L93.2 25.2L92 28L90.8 25.2L88 24L90.8 22.8Z" fill="#c59a42" />
        <line x1="76" y1="33" x2="108" y2="33" stroke="#0e1726" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="81" y1="39" x2="103" y2="39" stroke="#c59a42" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="84" y1="45" x2="100" y2="45" stroke="#94a3b8" strokeWidth="1" strokeLinecap="round" />
      </g>

      {/* Envelope front pocket */}
      <path
        d="M54 39L92 61L130 39V77C130 79.2 128.2 81 126 81H58C55.8 81 54 79.2 54 77V39Z"
        fill="#fcf4e7"
        stroke="#c9a55a"
        strokeWidth="1.15"
      />
      <path d="M55 80L84 57M129 80L100 57" stroke="#dfd0b2" strokeWidth="1" />

      {/* Ribbon tails + ruby gold wax seal */}
      <path d="M87 65L80 79L87 75L92 78" fill="#9c2a42" fillOpacity="0.72" />
      <path d="M97 65L104 79L97 75L92 78" fill="#7c1d31" fillOpacity="0.72" />
      <circle cx="92" cy="61" r="9" fill="#9c2a42" stroke="#f2d59b" strokeWidth="1.2" />
      <circle cx="92" cy="61" r="6" stroke="#f2d59b" strokeOpacity="0.65" strokeWidth="0.9" />
      <path d="M92 57.5L93 60L95.5 61L93 62L92 64.5L91 62L88.5 61L91 60Z" fill="#fae5b8" />

      {/* Sparkles */}
      <path d="M155 21L156.4 24.6L160 26L156.4 27.4L155 31L153.6 27.4L150 26L153.6 24.6Z" fill="#c59a42" />
      <circle cx="29" cy="24" r="2.2" fill="#9c2a42" opacity="0.45" />
    </svg>
  );
}

function WishesIllustration() {
  return (
    <svg
      viewBox="0 0 184 96"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wiBg" x1="20" y1="8" x2="164" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffdf4" />
          <stop offset="52%" stopColor="#fdeed5" />
          <stop offset="100%" stopColor="#f8d8ac" />
        </linearGradient>
        <linearGradient id="wiSun" x1="92" y1="30" x2="92" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#f09a26" />
        </linearGradient>
      </defs>
      <rect width="184" height="96" fill="url(#wiBg)" />
      {/* Double delicate arch frame */}
      <path
        d="M44 96V49C44 26 66 15 92 15C118 15 140 26 140 49V96"
        stroke="#c59a42"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />

      {/* Glowing sunrise focal */}
      <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
        <circle cx="92" cy="54" r="32" fill="#f7c867" fillOpacity="0.22" />
        <circle cx="92" cy="54" r="22" fill="#f6be58" fillOpacity="0.35" />
        <circle cx="92" cy="54" r="14.5" fill="url(#wiSun)" />
        {/* Crisp sunburst rays */}
        <path
          d="M92 22V28M70 30L74.5 34.5M114 30L109.5 34.5M58 51H65M119 51H126"
          stroke="#d98b1e"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>

      {/* Soft layered clouds */}
      <path d="M18 70C18 64.5 22.5 60 28 60C30.5 55.5 36 53.5 41.5 55.5C46 52 53.5 54.5 55.5 60C60 60 64 64.5 64 70H18Z" fill="#ffffff" fillOpacity="0.88" />
      <path d="M120 70C120 64.5 124.5 60 130 60C132.5 55.5 138 53.5 143.5 55.5C148 52 155.5 54.5 157.5 60C162 60 166 64.5 166 70H120Z" fill="#ffffff" fillOpacity="0.88" />

      {/* Warm layered rolling hills */}
      <path d="M0 72C36 60 72 78 108 66C138 57 160 67 184 64V96H0V72Z" fill="#e8c38a" fillOpacity="0.58" />
      <path d="M0 80C48 71 98 86 144 76C160 73.5 172 75 184 77V96H0V80Z" fill="#cfa05a" fillOpacity="0.46" />

      {/* Floating love-note paper plane trailing dashed arc */}
      <path
        d="M36 42C48 22 72 12 96 16"
        stroke="#c59a42"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <g className="transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:-translate-y-1">
        <path d="M118 19L136 12L127 30L123 23L118 19Z" fill="#ffffff" stroke="#c59a42" strokeWidth="1" />
        <path d="M123 23L136 12" stroke="#c59a42" strokeWidth="0.9" />
      </g>

      {/* Warm glowing heart & stars */}
      <path
        d="M52 34C52 34 44 28.6 44 23.8C44 21.1 46.1 19 48.7 19C50.4 19 51.8 19.9 52 21.3C52.8 19.9 54.2 19 55.9 19C58.5 19 60.6 21.1 60.6 23.8C60.6 28.6 52 34 52 34Z"
        fill="#d95f6e"
        fillOpacity="0.88"
      />
      <path d="M150 32L151.4 35.6L155 37L151.4 38.4L150 42L148.6 38.4L145 37L148.6 35.6Z" fill="#c59a42" />
      <circle cx="30" cy="48" r="2" fill="#d98b1e" opacity="0.55" />
    </svg>
  );
}

function BusinessIllustration() {
  return (
    <svg
      viewBox="0 0 184 96"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bzBg" x1="20" y1="8" x2="164" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5f8fc" />
          <stop offset="55%" stopColor="#e8eef7" />
          <stop offset="100%" stopColor="#d9e2ef" />
        </linearGradient>
      </defs>
      <rect width="184" height="96" fill="url(#bzBg)" />
      {/* Subtle architectural concentric ring */}
      <circle cx="92" cy="52" r="38" stroke="#0e1726" strokeOpacity="0.08" strokeWidth="1" />
      <ellipse
        cx="92"
        cy="56"
        rx="68"
        ry="24"
        transform="rotate(-5 92 56)"
        stroke="#c59a42"
        strokeOpacity="0.28"
        strokeWidth="0.9"
        strokeDasharray="3 4"
      />

      {/* Studio stationery suite */}
      <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
        {/* Crisp white certificate / proposal sheet */}
        <rect
          x="60"
          y="10"
          width="62"
          height="68"
          rx="5"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        <line x1="70" y1="22" x2="104" y2="22" stroke="#0e1726" strokeWidth="2" strokeLinecap="round" />
        <line x1="70" y1="29" x2="96" y2="29" stroke="#94a3b8" strokeWidth="1.3" strokeLinecap="round" />
        {/* Growth sparkline chart */}
        <path
          d="M72 56L84 44L93 50L110 33"
          stroke="#c59a42"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M103 33H110V40"
          stroke="#c59a42"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Certificate gold seal bottom-right */}
        <circle cx="110" cy="65" r="6" fill="#c59a42" stroke="#f6e3b2" strokeWidth="1" />
        <path d="M108 70L106 79L110 76L114 79L112 70" fill="#9b762a" />

        {/* Angled luxury midnight navy visiting card */}
        <g transform="rotate(-9 58 60)">
          <rect
            x="28"
            y="42"
            width="58"
            height="34"
            rx="5"
            fill="#0e1726"
            stroke="#dfc07a"
            strokeWidth="1.25"
          />
          <rect x="35" y="51" width="11" height="11" rx="2.2" stroke="#dfc07a" strokeWidth="1.15" />
          <line x1="51" y1="54" x2="77" y2="54" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="51" y1="60" x2="70" y2="60" stroke="#dfc07a" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Gold & navy executive fountain pen nib */}
        <g transform="rotate(26 144 46)">
          <rect x="139" y="12" width="10" height="8" rx="1.8" fill="#c59a42" />
          <path
            d="M137 20H151L147.5 47L144 58L140.5 47L137 20Z"
            fill="#0e1726"
            stroke="#c59a42"
            strokeWidth="1.2"
          />
          <line x1="144" y1="36" x2="144" y2="56" stroke="#dfc07a" strokeWidth="1.1" />
          <circle cx="144" cy="36" r="2.4" fill="#dfc07a" />
        </g>
      </g>

      {/* Accents */}
      <path d="M35 23L36.5 27L40.5 28.5L36.5 30L35 34L33.5 30L29.5 28.5L33.5 27Z" fill="#c59a42" />
      <circle cx="158" cy="70" r="2.2" fill="#0e1726" fillOpacity="0.35" />
      <circle cx="48" cy="18" r="1.6" fill="#0e1726" fillOpacity="0.3" />
    </svg>
  );
}

export function MainTabIllustration({ id }: { id: TabCardId }) {
  switch (id) {
    case 'all':
      return <AllIllustration />;
    case 'greetings':
      return <GreetingsIllustration />;
    case 'invitations':
      return <InvitationsIllustration />;
    case 'wishes':
      return <WishesIllustration />;
    case 'business':
      return <BusinessIllustration />;
  }
}

export function SuperCategoryArtwork({ id }: { id: string }) {
  switch (id) {
    case 'wedding':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fffaf5" />
          <path d="M8 62C14 50 22 46 32 46C42 46 50 50 56 62" fill="#f7e3e8" />
          {/* Two interlocking gold rings */}
          <circle cx="25" cy="36" r="11" stroke="#c59a42" strokeWidth="3.2" />
          <circle cx="39" cy="36" r="11" stroke="#dfb663" strokeWidth="3.2" />
          {/* Diamond */}
          <polygon points="32,14 37,20 32,25 27,20" fill="#dbeafe" stroke="#c59a42" strokeWidth="1.4" />
          <circle cx="21" cy="18" r="2.2" fill="#e58ca0" />
          <circle cx="44" cy="19" r="1.8" fill="#dfb663" />
          {/* Bottom blush roses */}
          <circle cx="22" cy="59" r="6" fill="#e698a8" />
          <circle cx="32" cy="57" r="7" fill="#d97288" />
          <circle cx="42" cy="59" r="6" fill="#e698a8" />
          <ellipse cx="14" cy="60" rx="5" ry="2.5" transform="rotate(-24 14 60)" fill="#6d9c75" />
          <ellipse cx="50" cy="60" rx="5" ry="2.5" transform="rotate(24 50 60)" fill="#6d9c75" />
        </svg>
      );

    case 'birthday':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fff5eb" />
          {/* Confetti dots */}
          <circle cx="14" cy="14" r="2.4" fill="#e35c36" />
          <circle cx="50" cy="18" r="2.2" fill="#3b82f6" />
          <circle cx="20" cy="24" r="1.8" fill="#f59e0b" />
          <circle cx="45" cy="11" r="2" fill="#ec4899" />
          {/* Candles */}
          <rect x="24" y="20" width="4" height="12" rx="1" fill="#60a5fa" />
          <rect x="30" y="16" width="4" height="16" rx="1" fill="#f472b6" />
          <rect x="36" y="20" width="4" height="12" rx="1" fill="#fbbf24" />
          <ellipse cx="26" cy="16" rx="2.2" ry="3.6" fill="#f97316" />
          <ellipse cx="32" cy="12" rx="2.2" ry="3.8" fill="#f59e0b" />
          <ellipse cx="38" cy="16" rx="2.2" ry="3.6" fill="#f97316" />
          {/* Top cake tier */}
          <rect x="18" y="32" width="28" height="14" rx="4" fill="#f9a8d4" />
          <path d="M18 36Q22 41 26 36Q32 42 38 36Q42 41 46 36V32H18Z" fill="#fffdf9" />
          {/* Bottom cake tier */}
          <rect x="11" y="46" width="42" height="18" rx="4" fill="#e0634e" />
          <path d="M11 50Q17 56 24 50Q32 57 40 50Q47 56 53 50V46H11Z" fill="#fef3c7" />
          {/* Plate */}
          <rect x="7" y="63" width="50" height="4" rx="2" fill="#c59a42" />
        </svg>
      );

    case 'new-baby':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fff5f2" />
          {/* Soft stars & moon */}
          <path d="M16 14A7 7 0 1 0 23 23A5.5 5.5 0 1 1 16 14Z" fill="#e5b869" />
          <circle cx="46" cy="16" r="2.2" fill="#e5b869" />
          <circle cx="38" cy="24" r="1.6" fill="#f4a8b8" />
          {/* Cute pastel baby rattle */}
          <g transform="rotate(-24 34 44)">
            <rect x="31" y="40" width="6" height="22" rx="3" fill="#f4a6b4" />
            <circle cx="34" cy="34" r="13" fill="#fde2e6" stroke="#e894a6" strokeWidth="2.5" />
            <path d="M22 34H46" stroke="#e894a6" strokeWidth="2.5" />
            <circle cx="34" cy="34" r="4" fill="#f9d061" />
            <circle cx="34" cy="62" r="4.5" fill="#e894a6" />
          </g>
          {/* Tiny hearts */}
          <circle cx="48" cy="54" r="3" fill="#b8d9f0" />
          <circle cx="15" cy="52" r="2.5" fill="#b8d9f0" />
        </svg>
      );

    case 'memorial':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#f5f7fa" />
          {/* Soft halo */}
          <circle cx="32" cy="30" r="16" fill="#e6edf5" />
          {/* Candle flame */}
          <path d="M32 14C36 21 37 25 37 28C37 31 34.8 33 32 33C29.2 33 27 31 27 28C27 25 28 21 32 14Z" fill="#eab354" />
          <path d="M32 20C34 24 34.5 26.5 34.5 28C34.5 29.5 33.4 30.8 32 30.8C30.6 30.8 29.5 29.5 29.5 28C29.5 26.5 30 24 32 20Z" fill="#fff7d6" />
          {/* Candle body */}
          <rect x="24" y="34" width="16" height="26" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Peaceful olive leaves */}
          <ellipse cx="18" cy="58" rx="7" ry="3" transform="rotate(20 18 58)" fill="#94a3b8" />
          <ellipse cx="46" cy="58" rx="7" ry="3" transform="rotate(-20 46 58)" fill="#94a3b8" />
          <rect x="14" y="60" width="36" height="3.5" rx="1.8" fill="#cbd5e1" />
        </svg>
      );

    case 'anniversary':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#133829" />
          {/* Golden heart */}
          <path d="M32 23C32 23 24 18 24 13C24 10 26.5 8 29 8C30.5 8 31.4 8.8 32 10C32.6 8.8 33.5 8 35 8C37.5 8 40 10 40 13C40 18 32 23 32 23Z" fill="#e5b869" />
          {/* Two champagne flutes */}
          <g transform="rotate(-12 24 44)">
            <path d="M18 28H30L27.5 46C27 48.5 25.5 49.5 24 49.5C22.5 49.5 21 48.5 20.5 46Z" fill="#f7e2a8" stroke="#dfb663" strokeWidth="1.4" />
            <line x1="24" y1="49.5" x2="24" y2="62" stroke="#dfb663" strokeWidth="2" />
            <line x1="18" y1="62" x2="30" y2="62" stroke="#dfb663" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <g transform="rotate(12 40 44)">
            <path d="M34 28H46L43.5 46C43 48.5 41.5 49.5 40 49.5C38.5 49.5 37 48.5 36.5 46Z" fill="#f7e2a8" stroke="#dfb663" strokeWidth="1.4" />
            <line x1="40" y1="49.5" x2="40" y2="62" stroke="#dfb663" strokeWidth="2" />
            <line x1="34" y1="62" x2="46" y2="62" stroke="#dfb663" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <circle cx="14" cy="24" r="1.5" fill="#f2d59b" />
          <circle cx="50" cy="22" r="1.5" fill="#f2d59b" />
        </svg>
      );

    case 'school-career':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#173054" />
          {/* Graduation cap */}
          <polygon points="32,16 54,28 32,40 10,28" fill="#0f213b" stroke="#dfb663" strokeWidth="1.6" />
          <path d="M20 34V46C20 50 44 50 44 46V34" fill="#1e3c68" stroke="#dfb663" strokeWidth="1.2" />
          <line x1="50" y1="30" x2="50" y2="48" stroke="#f2c85b" strokeWidth="2" />
          <circle cx="50" cy="49" r="3" fill="#f2c85b" />
          {/* Rolled diploma */}
          <rect x="14" y="54" width="36" height="9" rx="4.5" fill="#f8f4e6" />
          <rect x="29" y="54" width="6" height="9" fill="#c59a42" />
        </svg>
      );

    case 'business':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#0e1726" />
          {/* Subtle rising chart bars */}
          <rect x="12" y="42" width="8" height="22" rx="2" fill="#233754" />
          <rect x="24" y="34" width="8" height="30" rx="2" fill="#2c466b" />
          <rect x="36" y="24" width="8" height="40" rx="2" fill="#3a5c8a" />
          <rect x="48" y="16" width="8" height="48" rx="2" fill="#c59a42" />
          {/* Golden trend line */}
          <path d="M14 38L28 30L40 20L52 12" stroke="#f2d59b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="52" cy="12" r="3" fill="#f2d59b" />
        </svg>
      );

    case 'religious-family':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fcf0df" />
          {/* Coconut & mango leaves */}
          <path d="M32 24L20 14L28 28Z" fill="#2e7d32" />
          <path d="M32 24L44 14L36 28Z" fill="#388e3c" />
          <path d="M32 24L14 22L24 30Z" fill="#43a047" />
          <path d="M32 24L50 22L40 30Z" fill="#43a047" />
          <ellipse cx="32" cy="24" rx="7" ry="9" fill="#8b4513" />
          {/* Kalash pot */}
          <circle cx="32" cy="46" r="15" fill="#d9772c" />
          <ellipse cx="32" cy="31" rx="10" ry="3.5" fill="#b45309" />
          <path d="M20 44C26 48 38 48 44 44" stroke="#facc15" strokeWidth="2.2" />
          <circle cx="32" cy="51" r="2.8" fill="#dc2626" />
          <rect x="23" y="60" width="18" height="4" rx="2" fill="#92400e" />
        </svg>
      );

    case 'festival-parties':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#5e1627" />
          {/* Bunting flags */}
          <path d="M4 16Q32 28 60 16" stroke="#f2d59b" strokeWidth="1.4" />
          <polygon points="8,18 20,21 12,32" fill="#f59e0b" />
          <polygon points="22,22 34,23 28,34" fill="#ec4899" />
          <polygon points="36,23 48,21 42,33" fill="#38bdf8" />
          <polygon points="48,20 58,17 56,29" fill="#84cc16" />
          {/* Golden firework burst */}
          <g stroke="#f7d582" strokeWidth="2" strokeLinecap="round">
            <line x1="32" y1="42" x2="32" y2="50" />
            <line x1="32" y1="58" x2="32" y2="66" />
            <line x1="20" y1="54" x2="27" y2="54" />
            <line x1="37" y1="54" x2="44" y2="54" />
            <line x1="23" y1="45" x2="28" y2="50" />
            <line x1="36" y1="58" x2="41" y2="63" />
            <line x1="41" y1="45" x2="36" y2="50" />
            <line x1="28" y1="58" x2="23" y2="63" />
          </g>
          <circle cx="32" cy="54" r="3.5" fill="#fff5cc" />
        </svg>
      );

    case 'national':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#ffffff" />
          {/* Tricolor waving ribbons */}
          <path d="M0 0H64V22C44 16 22 28 0 22Z" fill="#f08328" />
          <path d="M0 54C22 48 44 60 64 54V76H0Z" fill="#176b43" />
          {/* Ashoka Chakra wheel */}
          <circle cx="32" cy="38" r="11" stroke="#1e3a8a" strokeWidth="2" />
          <circle cx="32" cy="38" r="2.2" fill="#1e3a8a" />
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="27"
              x2="32"
              y2="49"
              stroke="#1e3a8a"
              strokeWidth="1"
              transform={`rotate(${deg} 32 38)`}
            />
          ))}
        </svg>
      );

    case 'jain-buddhist':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fff8e8" />
          {/* Serene golden halo */}
          <circle cx="32" cy="34" r="18" fill="#f7e8be" />
          {/* Sacred lotus */}
          <ellipse cx="32" cy="36" rx="6.5" ry="15" fill="#e0a943" />
          <ellipse cx="22" cy="40" rx="5.5" ry="12" transform="rotate(-30 22 40)" fill="#eac169" />
          <ellipse cx="42" cy="40" rx="5.5" ry="12" transform="rotate(30 42 40)" fill="#eac169" />
          <ellipse cx="14" cy="46" rx="5" ry="10" transform="rotate(-58 14 46)" fill="#f2d590" />
          <ellipse cx="50" cy="46" rx="5" ry="10" transform="rotate(58 50 46)" fill="#f2d590" />
          <path d="M12 56Q32 48 52 56Q32 62 12 56Z" fill="#4f8254" />
        </svg>
      );

    case 'parsi-sindhi':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#163d5c" />
          {/* Golden sunburst frame */}
          <circle cx="32" cy="32" r="13" fill="#23557a" />
          {/* Sacred flame */}
          <path d="M32 14C37 23 39 29 39 34C39 38.5 35.8 42 32 42C28.2 42 25 38.5 25 34C25 29 27 23 32 14Z" fill="#f5b841" />
          <path d="M32 24C34.5 29 35.5 32 35.5 34.5C35.5 36.8 34 38.5 32 38.5C30 38.5 28.5 36.8 28.5 34.5C28.5 32 29.5 29 32 24Z" fill="#fff6cc" />
          {/* Ornate brass urn */}
          <path d="M18 42H46L41 52H23Z" fill="#d4a644" />
          <rect x="28" y="52" width="8" height="8" fill="#b98e3b" />
          <rect x="20" y="60" width="24" height="5" rx="2.5" fill="#d4a644" />
        </svg>
      );

    case 'hindu':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#6e153e" />
          {/* Warm glow */}
          <circle cx="32" cy="30" r="18" fill="#f5b841" opacity="0.24" />
          {/* Diya flame */}
          <path d="M32 14C38 24 40 30 40 36C40 41 36.4 45 32 45C27.6 45 24 41 24 36C24 30 26 24 32 14Z" fill="#f7b93e" />
          <path d="M32 25C35 30 36 33.5 36 36.5C36 39 34.2 41 32 41C29.8 41 28 39 28 36.5C28 33.5 29 30 32 25Z" fill="#fff5c0" />
          {/* Clay diya bowl */}
          <path d="M10 46C10 58 20 64 32 64C44 64 54 58 54 46Z" fill="#d97724" />
          <path d="M16 48C22 54 42 54 48 48" stroke="#f7cf68" strokeWidth="2.2" />
          <circle cx="24" cy="56" r="2" fill="#f7cf68" />
          <circle cx="32" cy="58" r="2" fill="#f7cf68" />
          <circle cx="40" cy="56" r="2" fill="#f7cf68" />
        </svg>
      );

    case 'muslim':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#0d4e4c" />
          {/* Hanging lantern */}
          <line x1="48" y1="0" x2="48" y2="18" stroke="#f2d68a" strokeWidth="1.4" />
          <path d="M42 22L48 16L54 22L52 34H44Z" fill="#f2d68a" />
          <circle cx="48" cy="27" r="3" fill="#fff6cc" />
          {/* Crescent moon */}
          <path d="M35 18C23 18 14 27 14 39C14 51 23 60 35 60C40 60 44.5 58.3 48 55.5C43 61.5 35.5 64 28 63C17 61.5 9 52 9 41C9 29 19 19 31 19C32.5 19 34 19.2 35 19.5Z" fill="#f5d98a" />
          {/* Star */}
          <polygon points="36,30 38,35 43,36 39,39 40,44 36,41.5 32,44 33,39 29,36 34,35" fill="#fff2b8" />
        </svg>
      );

    case 'new-year':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#171929" />
          {/* Fireworks burst */}
          <g stroke="#f5d88e" strokeWidth="1.8" strokeLinecap="round">
            <line x1="32" y1="12" x2="32" y2="21" />
            <line x1="32" y1="33" x2="32" y2="42" />
            <line x1="17" y1="27" x2="26" y2="27" />
            <line x1="38" y1="27" x2="47" y2="27" />
            <line x1="21" y1="16" x2="27" y2="22" />
            <line x1="37" y1="32" x2="43" y2="38" />
            <line x1="43" y1="16" x2="37" y2="22" />
            <line x1="27" y1="32" x2="21" y2="38" />
          </g>
          <circle cx="32" cy="27" r="4" fill="#fff4c4" />
          <circle cx="14" cy="48" r="2" fill="#e6a89a" />
          <circle cx="50" cy="44" r="2" fill="#f5d88e" />
          <text x="32" y="61" textAnchor="middle" fill="#f5d88e" fontFamily="Georgia, serif" fontSize="15" fontWeight="700">
            2027
          </text>
        </svg>
      );

    case 'christian':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#174a35" />
          {/* Snowflakes */}
          <circle cx="14" cy="18" r="1.8" fill="#ffffff" opacity="0.7" />
          <circle cx="50" cy="22" r="2" fill="#ffffff" opacity="0.7" />
          {/* Tree star */}
          <polygon points="32,8 34.5,14 41,14.5 36,18.5 37.5,24.5 32,21 26.5,24.5 28,18.5 23,14.5 29.5,14" fill="#f5d472" />
          {/* Pine tree layers */}
          <polygon points="32,19 16,42 48,42" fill="#2c7a52" />
          <polygon points="32,30 12,56 52,56" fill="#226643" />
          {/* Trunk */}
          <rect x="27" y="56" width="10" height="10" rx="2" fill="#7c4a26" />
          {/* Red & gold baubles */}
          <circle cx="28" cy="34" r="2.8" fill="#e04646" />
          <circle cx="38" cy="38" r="2.6" fill="#f5d472" />
          <circle cx="24" cy="49" r="3" fill="#f5d472" />
          <circle cx="38" cy="49" r="3" fill="#e04646" />
        </svg>
      );

    case 'sikh':
    case 'sikh-punjabi':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#1e4682" />
          {/* Radiant golden sun */}
          <circle cx="32" cy="38" r="18" fill="#f5c14d" opacity="0.22" />
          <circle cx="32" cy="38" r="11" stroke="#f5c14d" strokeWidth="3.2" />
          {/* Center vertical sword motif */}
          <path d="M32 14L35 22L34 52H30L29 22Z" fill="#f5c14d" />
          {/* Curved side blades */}
          <path d="M22 24C14 34 14 48 24 58" stroke="#f5c14d" strokeWidth="3" strokeLinecap="round" />
          <path d="M42 24C50 34 50 48 40 58" stroke="#f5c14d" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="38" r="3.2" fill="#1e4682" />
        </svg>
      );

    case 'hindu-jan-may':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#ffe6b3" />
          {/* Spring kite & sun */}
          <circle cx="44" cy="20" r="8" fill="#f59e0b" />
          <path d="M28 24L43 39L28 54L13 39Z" fill="#e11d48" />
          <path d="M28 24L43 39L28 39Z" fill="#facc15" />
          <path d="M28 54C24 60 32 64 26 70" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'hindu-jun-sep':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#164e63" />
          {/* Peacock feather eye */}
          <ellipse cx="32" cy="38" rx="18" ry="23" fill="#0d9488" />
          <ellipse cx="32" cy="40" rx="12" ry="15" fill="#facc15" />
          <ellipse cx="32" cy="42" rx="7.5" ry="9" fill="#1d4ed8" />
          <circle cx="32" cy="44" r="4" fill="#0f172a" />
        </svg>
      );

    case 'hindu-oct-dec':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#6e153e" />
          {/* Glowing Diwali diya */}
          <path d="M32 18C38 28 39 36 32 42C25 36 26 28 32 18Z" fill="#fbbf24" />
          <path d="M32 25C35 31 35.5 36 32 39C28.5 36 29 31 32 25Z" fill="#fff7d6" />
          <path d="M12 44C12 55 21 60 32 60C43 60 52 55 52 44Z" fill="#f59e0b" />
          <ellipse cx="32" cy="44" rx="20" ry="4" fill="#fde68a" />
        </svg>
      );

    case 'special-days':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fff1f2" />
          {/* Gift / heart celebration */}
          <rect x="16" y="34" width="32" height="24" rx="4" fill="#e11d48" />
          <rect x="13" y="27" width="38" height="9" rx="3" fill="#fb7185" />
          <rect x="29" y="27" width="6" height="31" fill="#fde68a" />
          <path d="M32 27C25 27 22 18 28 18C31 18 32 23 32 27Z" fill="#f59e0b" />
          <path d="M32 27C39 27 42 18 36 18C33 18 32 23 32 27Z" fill="#f59e0b" />
        </svg>
      );

    case 'awareness-days':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#ecfdf5" />
          {/* Green leaf & globe */}
          <circle cx="32" cy="40" r="17" fill="#38bdf8" />
          <path d="M24 27C30 30 27 38 35 41C40 43 38 52 32 56C22 55 15 48 15 39C15 33 19 29 24 27Z" fill="#22c55e" />
          <path d="M40 28C45 31 48 35 48 40C44 41 41 37 40 28Z" fill="#16a34a" />
        </svg>
      );

    case 'pre-wedding':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fdf2f8" />
          {/* Diamond ring */}
          <circle cx="32" cy="44" r="13" stroke="#d97706" strokeWidth="4" />
          <polygon points="32,16 40,26 32,33 24,26" fill="#38bdf8" stroke="#0ea5e9" strokeWidth="1.5" />
          <polygon points="32,16 36,26 32,33 28,26" fill="#e0f2fe" />
        </svg>
      );

    case 'baby-kids':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#eff6ff" />
          {/* Soft rattle & star */}
          <circle cx="28" cy="29" r="13" fill="#f472b6" />
          <circle cx="28" cy="29" r="6" fill="#fbcfe8" />
          <rect x="25" y="41" width="6" height="19" rx="3" fill="#fbbf24" />
          <circle cx="47" cy="23" r="4" fill="#38bdf8" />
        </svg>
      );

    case 'puja-ceremonies':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fff7ed" />
          {/* Kalash & mango leaves */}
          <path d="M22 28C16 20 18 16 26 22M42 28C48 20 46 16 38 22" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="25" r="7" fill="#92400e" />
          <ellipse cx="32" cy="46" rx="14" ry="13" fill="#ea580c" />
          <rect x="22" y="31" width="20" height="5" rx="2.5" fill="#f59e0b" />
        </svg>
      );

    case 'parties':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#312e81" />
          {/* Disco / confetti burst */}
          <circle cx="32" cy="42" r="15" fill="#e2e8f0" />
          <path d="M17 42H47M32 27V57M21 32C28 36 36 36 43 32M21 52C28 48 36 48 43 52" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="30.5" y="10" width="3" height="17" fill="#cbd5e1" />
          <circle cx="16" cy="20" r="3" fill="#f472b6" />
          <circle cx="49" cy="24" r="3" fill="#facc15" />
          <circle cx="48" cy="60" r="2.5" fill="#38bdf8" />
        </svg>
      );

    case 'business-events':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#0f172a" />
          {/* Briefcase with gold clasp */}
          <rect x="13" y="28" width="38" height="28" rx="5" fill="#1e3a8a" stroke="#e2bc6d" strokeWidth="2" />
          <path d="M24 28V23C24 20.5 26 19 28.5 19H35.5C38 19 40 20.5 40 23V28" stroke="#e2bc6d" strokeWidth="2.5" />
          <rect x="27" y="38" width="10" height="6" rx="1.5" fill="#f5d484" />
        </svg>
      );

    case 'jayanti':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#4f2c17" />
          {/* Golden laurel wreath */}
          <circle cx="32" cy="38" r="16" stroke="#e6b86a" strokeWidth="2.5" strokeDasharray="5 4" />
          {/* Glowing star medallion */}
          <polygon points="32,20 36,31 48,32 39,39 42,50 32,44 22,50 25,39 16,32 28,31" fill="#f5d484" />
          <circle cx="32" cy="37" r="5" fill="#fff6d6" />
        </svg>
      );

    case 'daily-wishes':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#fff1cc" />
          <circle cx="32" cy="40" r="14" fill="#f5b841" opacity="0.28" />
          <circle cx="32" cy="40" r="9" fill="#f2a93b" />
          <path d="M0 50C16 44 48 56 64 48V76H0V50Z" fill="#e6a24c" opacity="0.55" />
          <path d="M32 18V25M18 26L22 30M46 26L42 30M13 40H20M44 40H51" stroke="#d9891f" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'personal-wishes':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#163a2c" />
          <rect x="10" y="14" width="44" height="48" rx="5" stroke="#e2c278" strokeWidth="1.8" />
          <path d="M32 24L35 34L45 37L35 40L32 50L29 40L19 37L29 34Z" fill="#f2d59b" />
        </svg>
      );

    case 'love-relationships':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#6e1f2f" />
          <path d="M32 52C32 52 14 40.5 14 28.5C14 22.8 18.4 18.5 23.6 18.5C27.2 18.5 30.2 20.5 32 23.6C33.8 20.5 36.8 18.5 40.4 18.5C45.6 18.5 50 22.8 50 28.5C50 40.5 32 52 32 52Z" fill="#f2c89c" />
        </svg>
      );

    case 'marketing':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#0e192b" />
          <rect x="12" y="18" width="40" height="40" rx="6" stroke="#e2bc6d" strokeWidth="2" />
          <path d="M22 46L30 36L36 42L44 28" stroke="#f2d59b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M37 28H44V35" stroke="#f2d59b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'cards-stationery':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#0e1726" />
          <rect x="9" y="21" width="46" height="34" rx="4" fill="#fffdf8" stroke="#c59a42" strokeWidth="2" />
          <circle cx="20" cy="34" r="5" fill="#c59a42" />
          <rect x="29" y="30" width="20" height="3.5" rx="1.5" fill="#0e1726" />
          <rect x="29" y="37" width="15" height="2.8" rx="1.4" fill="#94a3b8" />
          <rect x="15" y="45" width="34" height="2.5" rx="1.2" fill="#dfc07a" />
        </svg>
      );

    case 'announcements':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#173054" />
          <path d="M18 33L42 23V51L18 41V33Z" fill="#f2d59b" />
          <rect x="14" y="32" width="6" height="10" rx="2" fill="#e2bc6d" />
          <path d="M22 42L25 53H29L27 42" fill="#dfb663" />
          <path d="M47 31C50 34 50 40 47 43" stroke="#f2d59b" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'community-social':
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#edf4f1" />
          <circle cx="32" cy="28" r="7" fill="#1f5c45" />
          <circle cx="19" cy="34" r="5" fill="#4f8c73" />
          <circle cx="45" cy="34" r="5" fill="#4f8c73" />
          <path d="M18 52C18 44.5 24 39 32 39C40 39 46 44.5 46 52" fill="#1f5c45" />
          <path d="M11 53C11 47.5 14.5 43.5 19.5 43.5" stroke="#4f8c73" strokeWidth="4" strokeLinecap="round" />
          <path d="M53 53C53 47.5 49.5 43.5 44.5 43.5" stroke="#4f8c73" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 76" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="64" height="76" rx="6" fill="#0e192b" />
          <path d="M32 18L36 32L50 36L36 40L32 54L28 40L14 36L28 32Z" fill="#f2d59b" />
        </svg>
      );
  }
}

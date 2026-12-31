import { useEffect, useState, type MouseEvent } from 'react';

const LINE_1 = 'Every moment';
const LINE_2 = 'begins with a';
const ROTATING_WORDS = ['wish', 'invite', 'toast', 'story'];
const INITIAL_DELAY_MS = 250;
const CHAR_STAGGER_MS = 85;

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

function BurstText({
  text,
  startOffset,
}: {
  text: string;
  startOffset: number;
}) {
  return (
    <>
      {Array.from(text).map((char, idx) => (
        <span
          key={idx}
          className="animate-burst-char"
          style={{
            animationDelay: `${INITIAL_DELAY_MS + (startOffset + idx) * CHAR_STAGGER_MS}ms`,
          }}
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

function SparkleStar({
  className = '',
  fill = '#c59b47',
  variant = 'four',
}: {
  className?: string;
  fill?: string;
  variant?: 'four' | 'eight';
}) {
  if (variant === 'eight') {
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M14 1L15.8 10.6L25 7L17.4 12.6L27 14L17.4 15.4L25 21L15.8 17.4L14 27L12.2 17.4L3 21L10.6 15.4L1 14L10.6 12.6L3 7L12.2 10.6L14 1Z"
          fill={fill}
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 1C12.4 7.2 16.8 11.6 23 12C16.8 12.4 12.4 16.8 12 23C11.6 16.8 7.2 12.4 1 12C7.2 11.6 11.6 7.2 12 1Z"
        fill={fill}
      />
    </svg>
  );
}

export function HeroSection() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [wordIndex, setWordIndex] = useState(0);
  const [prevWordIndex, setPrevWordIndex] = useState<number | null>(null);
  const [hasCycled, setHasCycled] = useState(false);

  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      const interval = window.setInterval(() => {
        setHasCycled(true);
        setWordIndex((current) => {
          setPrevWordIndex(current);
          return (current + 1) % ROTATING_WORDS.length;
        });
      }, 3000);
      // Save for cleanup via closure ref
      cleanupInterval = interval;
    }, 1800);

    let cleanupInterval: number | null = null;
    return () => {
      window.clearTimeout(startTimer);
      if (cleanupInterval !== null) {
        window.clearInterval(cleanupInterval);
      }
    };
  }, []);

  const activeWord = ROTATING_WORDS[wordIndex];
  const prevWord =
    prevWordIndex !== null ? ROTATING_WORDS[prevWordIndex] : null;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -relY * 8, y: relX * 10 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section className="relative flex items-center overflow-x-clip bg-white py-8 sm:py-10 lg:h-[calc(100svh-74px)] lg:min-h-[520px] lg:max-h-[840px] lg:overflow-hidden lg:py-0">
      <div className="mx-auto grid w-full max-w-[1560px] items-center gap-6 px-6 sm:px-10 md:grid-cols-[1.08fr_0.92fr] md:gap-8 lg:px-14">
        {/* Left Copy Column — aligned cleanly with the header logo */}
        <div className="mx-auto max-w-[600px] text-center md:mx-0 md:text-left">
          <h1
            className="text-[42px] font-medium leading-[1.06] tracking-[-0.025em] text-[#0e1726] sm:text-[56px] lg:text-[66px] xl:text-[74px] [@media(max-height:700px)]:lg:text-[56px] [@media(max-height:700px)]:xl:text-[62px]"
            style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
          >
            <span className="block">
              <BurstText text={LINE_1} startOffset={0} />
            </span>
            <span className="block text-[#c59a42]">
              <BurstText text={LINE_2} startOffset={LINE_1.length + 1} />
            </span>
            <span className="inline-flex items-start text-[#c59a42]">
              <span className="relative inline-grid overflow-hidden pb-1">
                {/* Invisible width spacer */}
                <span
                  className="invisible col-start-1 row-start-1"
                  aria-hidden="true"
                >
                  {activeWord}
                </span>

                {/* Outgoing word sliding up */}
                {hasCycled && prevWord && prevWordIndex !== wordIndex && (
                  <span
                    key={`out-${prevWordIndex}-${wordIndex}`}
                    className="animate-slot-out col-start-1 row-start-1"
                    aria-hidden="true"
                  >
                    {prevWord}
                  </span>
                )}

                {/* Active word: initial slow Burst on load, smooth slot transition on cycle, per-letter Burst on hover */}
                {!hasCycled ? (
                  <span
                    key="initial-wish"
                    className="col-start-1 row-start-1"
                  >
                    <BurstText
                      text={activeWord}
                      startOffset={LINE_1.length + LINE_2.length + 2}
                    />
                  </span>
                ) : (
                  <span
                    key={`in-${wordIndex}`}
                    className="animate-slot-in col-start-1 row-start-1"
                  >
                    {Array.from(activeWord).map((char, idx) => (
                      <span
                        key={idx}
                        className="inline-block"
                        onMouseEnter={(event) =>
                          triggerCharBurst(event.currentTarget)
                        }
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                )}
              </span>
              <span
                className="animate-burst-char ml-2 mt-2 inline-flex sm:mt-3"
                style={{
                  animationDelay: `${INITIAL_DELAY_MS +
                    (LINE_1.length +
                      LINE_2.length +
                      ROTATING_WORDS[0].length +
                      3) *
                    CHAR_STAGGER_MS
                    }ms`,
                }}
                onMouseEnter={(event) => triggerCharBurst(event.currentTarget)}
              >
                <SparkleStar
                  className="animate-sparkle-twinkle h-4 w-4 sm:h-5 sm:w-5"
                  fill="#c59a42"
                />
              </span>
            </span>
          </h1>

          <p
            className="mx-auto mt-4 text-[15px] font-normal leading-[1.55] tracking-[-0.005em] text-slate-500 sm:mt-5 md:mx-0 md:whitespace-nowrap"
            style={{
              fontFamily: '"Plus Jakarta Sans", Arial, Helvetica, sans-serif',
            }}
          >
            Invites &amp; greetings crafted to share in one tap.
          </p>

          <div className="mt-6 sm:mt-7">
            <a
              href="/templates"
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-[6px] bg-[#d5b066] px-7 py-3 text-[13px] font-bold uppercase tracking-[0.12em] text-[#0b0f17] transition hover:-translate-y-0.5 hover:bg-[#c79f50] hover:shadow-[0_10px_22px_-10px_rgba(199,159,80,0.6)]"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              <span
                className="pointer-events-none absolute -inset-y-4 -left-16 w-12 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-[240px]"
                aria-hidden="true"
              />
              <span className="relative z-10">Create Yours</span>
            </a>
          </div>
        </div>

        {/* Right Single Card Composition — auto-scales on shorter screens so header + hero fit cleanly in one viewport */}
        <div
          className="relative mx-auto flex h-[450px] w-full max-w-[540px] items-center justify-center sm:h-[500px] md:ml-auto md:mr-2 lg:h-[540px] lg:max-w-[580px] lg:scale-[0.86] [@media(min-height:780px)]:lg:scale-[0.94] [@media(min-height:860px)]:lg:scale-100 [@media(max-height:680px)]:lg:scale-[0.76] [@media(max-height:600px)]:lg:scale-[0.68] origin-center"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: '1200px' }}
        >
          {/* 1. Layered Geometric Frame — Art-Deco hairline outer frame behind arch */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="animate-geo-breathe relative h-[430px] w-[320px] rounded-[24px] border border-[#14213a]/10 bg-transparent sm:h-[490px] sm:w-[366px] lg:h-[524px] lg:w-[392px]">
              {/* Corner Art-Deco gold bracket ticks */}
              <span className="absolute -left-px -top-px h-6 w-6 rounded-tl-[24px] border-l-2 border-t-2 border-[#c9a04b]/55" />
              <span className="absolute -right-px -top-px h-6 w-6 rounded-tr-[24px] border-r-2 border-t-2 border-[#c9a04b]/55" />
              <span className="absolute -bottom-px -left-px h-6 w-6 rounded-bl-[24px] border-b-2 border-l-2 border-[#c9a04b]/55" />
              <span className="absolute -bottom-px -right-px h-6 w-6 rounded-br-[24px] border-b-2 border-r-2 border-[#c9a04b]/55" />
            </div>
          </div>

          {/* 2. Gold Arch Shape — taller dome crowning cleanly ABOVE the card */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="h-[462px] w-[304px] -translate-y-2 rounded-t-[190px] rounded-b-[20px] bg-gradient-to-b from-[#efe0ba]/90 via-[#f8f2e4]/75 to-[#f3f5f8]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:h-[524px] sm:w-[346px] lg:h-[560px] lg:w-[372px]" />
          </div>

          {/* 3. Thin Golden Outline — crisp arch outline rising above dome with apex crown diamond */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <svg
              className="h-[490px] w-[342px] -translate-y-2 overflow-visible sm:h-[554px] sm:w-[390px] lg:h-[590px] lg:w-[416px]"
              viewBox="0 0 342 484"
              fill="none"
            >
              {/* Outer thin golden arch */}
              <path
                d="M19 462V172C19 88.6 86.6 21 171 21C255.4 21 323 88.6 323 172V462H19Z"
                stroke="url(#heroGoldArch)"
                strokeWidth="1.25"
              />
              {/* Delicate dashed inner arch */}
              <path
                d="M31 450V174C31 97.23 93.23 35 171 35C248.77 35 311 97.23 311 174V450H31Z"
                stroke="#c9a04b"
                strokeWidth="0.9"
                strokeDasharray="4 6"
                strokeOpacity="0.45"
              />
              {/* Apex sunburst diamond */}
              <path
                d="M171 6L179 21L171 36L163 21L171 6Z"
                fill="#fcf8ee"
                stroke="#c5973b"
                strokeWidth="1.15"
              />
              <circle cx="171" cy="21" r="2.6" fill="#b98e3b" />
              {/* Decorative side horizon ticks */}
              <line x1="6" y1="242" x2="26" y2="242" stroke="#c9a04b" strokeWidth="1" strokeOpacity="0.65" />
              <line x1="316" y1="242" x2="336" y2="242" stroke="#c9a04b" strokeWidth="1" strokeOpacity="0.65" />
              <defs>
                <linearGradient id="heroGoldArch" x1="171" y1="21" x2="171" y2="462" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#b98e3b" stopOpacity="0.95" />
                  <stop offset="0.55" stopColor="#dfb663" stopOpacity="0.65" />
                  <stop offset="1" stopColor="#c9a04b" stopOpacity="0.25" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* 4. Abstract Orbital Lines with Animated Traveling Gold & Navy Nodes */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <svg
              className="animate-orbit-sway h-[270px] w-[420px] overflow-visible sm:h-[300px] sm:w-[500px] lg:w-[548px]"
              viewBox="0 0 448 256"
              fill="none"
            >
              <path
                id="hero-primary-orbit"
                d="M16 128C16 77.19 109.12 36 224 36C338.88 36 432 77.19 432 128C432 178.81 338.88 220 224 220C109.12 220 16 178.81 16 128Z"
                stroke="url(#heroOrbitGold)"
                strokeWidth="1.25"
              />
              <circle r="3.8" fill="#d3a64a">
                <animateMotion dur="10s" repeatCount="indefinite">
                  <mpath href="#hero-primary-orbit" />
                </animateMotion>
              </circle>
              <circle r="2.3" fill="#0e1726">
                <animateMotion dur="10s" begin="-5s" repeatCount="indefinite">
                  <mpath href="#hero-primary-orbit" />
                </animateMotion>
              </circle>
              <defs>
                <linearGradient id="heroOrbitGold" x1="16" y1="128" x2="432" y2="128" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#c9a04b" stopOpacity="0.16" />
                  <stop offset="0.3" stopColor="#dfb663" stopOpacity="0.88" />
                  <stop offset="0.7" stopColor="#c5973b" stopOpacity="0.88" />
                  <stop offset="1" stopColor="#c9a04b" stopOpacity="0.16" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <svg
              className="animate-orbit-sway-alt h-[290px] w-[400px] overflow-visible sm:h-[318px] sm:w-[480px] lg:w-[520px]"
              viewBox="0 0 422 270"
              fill="none"
            >
              <ellipse
                cx="211"
                cy="135"
                rx="192"
                ry="70"
                stroke="#0e1726"
                strokeOpacity="0.24"
                strokeWidth="0.95"
                strokeDasharray="3 7"
              />
            </svg>
          </div>

          {/* 5. Star Decorations */}
          <SparkleStar
            variant="eight"
            className="animate-sparkle-twinkle pointer-events-none absolute left-4 top-[14%] z-30 h-7 w-7 lg:h-8 lg:w-8"
            fill="#d4a644"
          />
          <SparkleStar
            className="animate-sparkle-twinkle-delay pointer-events-none absolute right-4 top-[12%] z-30 h-6 w-6 lg:h-7 lg:w-7"
            fill="#0e1726"
          />
          <SparkleStar
            className="animate-sparkle-twinkle pointer-events-none absolute left-1 top-[55%] z-30 h-4 w-4"
            fill="#0e1726"
          />
          <SparkleStar
            className="animate-sparkle-twinkle-delay pointer-events-none absolute bottom-[14%] left-7 z-30 h-5 w-5"
            fill="#dfb663"
          />
          <SparkleStar
            variant="eight"
            className="animate-sparkle-twinkle pointer-events-none absolute bottom-[19%] right-2 z-30 h-7 w-7 lg:h-8 lg:w-8"
            fill="#c99f49"
          />
          <SparkleStar
            className="animate-sparkle-twinkle-delay pointer-events-none absolute right-14 top-[5%] z-30 h-3.5 w-3.5"
            fill="#e5c579"
          />
          <span
            className="animate-sparkle-twinkle pointer-events-none absolute left-16 top-[7%] z-30 h-2 w-2 rounded-full bg-[#c99f49]"
            aria-hidden="true"
          />
          <span
            className="animate-sparkle-twinkle-delay pointer-events-none absolute bottom-[8%] right-16 z-30 h-2 w-2 rounded-full bg-[#0e1726]/70"
            aria-hidden="true"
          />

          {/* Original Single Hero Card — Royal Twilight Wedding Invite */}
          <div
            className="animate-gentle-float relative z-20 translate-y-4 transition-transform duration-300 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: `translateY(8px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            <div className="relative w-[252px] overflow-hidden rounded-[22px] bg-[#0e182a] p-[8px] shadow-[0_32px_70px_-18px_rgba(14,23,38,0.5)] sm:w-[290px] lg:w-[316px] lg:p-[9px]">
              {/* Subtle velvet radial ambient glow */}
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(223,182,99,0.22),transparent_56%)]"
                aria-hidden="true"
              />

              {/* Diagonal metallic gold foil shimmer sweep */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
                <div className="animate-foil-shimmer absolute -inset-y-6 left-0 w-28 bg-gradient-to-r from-transparent via-[#f2d59b]/32 to-transparent" />
              </div>

              {/* Inner double hairline frame */}
              <div className="relative z-10 flex flex-col items-center rounded-[14px] border border-[#dfb663]/55 px-4 pb-5 pt-4 text-center sm:px-5 sm:pb-6 sm:pt-5">
                {/* Tiny corner gold diamonds */}
                <span className="absolute left-2.5 top-2.5 h-1.5 w-1.5 rotate-45 bg-[#dfb663]/80" />
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rotate-45 bg-[#dfb663]/80" />
                <span className="absolute bottom-2.5 left-2.5 h-1.5 w-1.5 rotate-45 bg-[#dfb663]/80" />
                <span className="absolute bottom-2.5 right-2.5 h-1.5 w-1.5 rotate-45 bg-[#dfb663]/80" />

                <p className="text-[7px] font-bold uppercase tracking-[0.26em] text-[#f2d59b]/85 lg:text-[8px]">
                  Together With Their Families
                </p>

                <h2
                  className="mt-1.5 text-[24px] font-bold leading-[1.08] tracking-[0.01em] text-[#f2d59b] sm:text-[28px] lg:text-[31px]"
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                >
                  Ananya &amp; Kabir
                </h2>

                {/* Arched luxury photo window */}
                <div className="mt-3 w-full overflow-hidden rounded-t-[130px] rounded-b-[14px] border border-[#dfb663]/55 bg-[#14223a] p-[3px] shadow-inner">
                  <div className="aspect-[4/4.2] w-full overflow-hidden rounded-t-[125px] rounded-b-[11px]">
                    <img
                      src="/images/hero-wedding.jpg"
                      alt="Twilight luxury Indian wedding mandap draped in champagne gold silk and glowing fairy lights"
                      className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                </div>

                {/* Delicate gold diamond divider */}
                <div className="my-3 flex w-32 items-center gap-2 lg:w-36">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#dfb663]/70" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#f2d59b]" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#dfb663]/70" />
                </div>

                <p className="text-[13px] font-bold tracking-[0.08em] text-[#f2d59b] sm:text-[15px] lg:text-[16px]">
                  DEC 14 · 7:00 PM
                </p>

                <p className="mt-1 text-[7px] font-semibold uppercase leading-[1.55] tracking-[0.18em] text-[#b9c6dc] lg:text-[8px]">
                  Taj Lake Palace · Udaipur
                  <br />
                  Royal Twilight Ceremony
                </p>

                <span className="mt-3.5 inline-flex items-center gap-1 rounded-[6px] border border-[#dfb663]/60 bg-[#f2d59b]/12 px-5 py-1.5 text-[8px] font-bold uppercase tracking-[0.2em] text-[#f2d59b] lg:text-[9px]">
                  ✦ RSVP Now
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

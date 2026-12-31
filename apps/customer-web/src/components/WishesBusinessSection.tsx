import { useState, type ReactNode } from 'react';

interface ShowcaseRow {
  id: string;
  label: string;
  badge: 'Wishes' | 'Business';
  href: string;
  tone: 'gold' | 'navy';
  glowColor: string;
  primaryTitle: string;
  secondaryTitle: string;
  renderPrimary: () => ReactNode;
  renderSecondary: () => ReactNode;
}

/* ==================== WISHES: DAILY ==================== */

function GoodMorningCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#fff7e2] via-[#ffe6b8] to-[#f8c882] p-5 text-center sm:p-6">
      {/* Rising sun rays */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full"
        viewBox="0 0 300 180"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="150" cy="130" r="64" fill="#fff4cf" fillOpacity="0.85" />
        <circle cx="150" cy="130" r="46" fill="#ffd97d" fillOpacity="0.7" />
        <path
          d="M0 140C60 118 120 154 185 130C230 114 270 128 300 122V180H0V140Z"
          fill="#e2a655"
          fillOpacity="0.45"
        />
      </svg>

      <p
        className="relative z-10 mt-3 text-[7px] font-bold uppercase tracking-[0.26em] text-[#9b6114]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Daily Wish
      </p>

      <div className="relative z-10">
        <h3
          className="text-[32px] font-semibold italic leading-[0.98] text-[#4b2d0a] sm:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Good
          <span className="block not-italic tracking-[0.02em] text-[#8f4e0c]">
            Morning
          </span>
        </h3>
        <p
          className="mx-auto mt-3 max-w-[170px] text-[8.5px] font-medium leading-[1.5] text-[#6d4515]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          May today bring calm moments, bright energy &amp; small joys.
        </p>
      </div>

      <p
        className="relative z-10 mb-1 text-[7px] font-bold uppercase tracking-[0.22em] text-[#7a4a12]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Fresh Start · Warmth
      </p>
    </div>
  );
}

function SuvicharCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#182738] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#dfc07a]/45" />
      <p
        className="relative z-10 mt-4 text-[6.5px] font-bold uppercase tracking-[0.24em] text-[#dfc07a]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Suvichar
      </p>
      <div className="relative z-10 px-2">
        <span className="block text-2xl leading-none text-[#dfc07a]/70">&ldquo;</span>
        <p
          className="mt-1 text-[17px] italic leading-[1.35] text-[#f9f4e7]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Kindness is the quiet light that brightens every room.
        </p>
        <div className="mx-auto mt-4 h-px w-10 bg-[#dfc07a]/60" />
      </div>
      <p
        className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.2em] text-[#cbd5e1]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Thought of the Day
      </p>
    </div>
  );
}

/* ==================== WISHES: PERSONAL ==================== */

function CongratsCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#163a2c] via-[#102b21] to-[#0a1d16] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#e2c278]/50" />
      <div className="pointer-events-none absolute inset-4 rounded-[10px] border border-dashed border-[#e2c278]/30" />

      <p
        className="relative z-10 mt-4 text-[7px] font-bold uppercase tracking-[0.24em] text-[#e2c278]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Proud Moment
      </p>

      <div className="relative z-10">
        <svg className="mx-auto mb-2 h-8 w-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2L14.5 9.2L22 12L14.5 14.8L12 22L9.5 14.8L2 12L9.5 9.2L12 2Z" fill="#f0d38b" />
        </svg>
        <h3
          className="text-[28px] font-semibold italic leading-[1] text-[#fdf4dc] sm:text-[31px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Congrats!
        </h3>
        <p
          className="mt-2.5 text-[8.5px] leading-[1.45] text-[#cfe3da]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Wishing you continued growth and joy on this milestone.
        </p>
      </div>

      <p
        className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.22em] text-[#e2c278]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Best Wishes Always
      </p>
    </div>
  );
}

function ThankYouCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#faf6ee] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#d6c29d]" />
      <p
        className="relative z-10 mt-4 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#8c6a32]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        With Gratitude
      </p>
      <div className="relative z-10">
        <h4
          className="text-[29px] italic leading-[1.05] text-[#2a231c]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Thank
          <span className="block not-italic text-[#9b762a]">You</span>
        </h4>
        <div className="mx-auto mt-3 h-px w-10 bg-[#c59a42]/70" />
      </div>
      <p
        className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#6d5c45]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Sincerely Appreciated
      </p>
    </div>
  );
}

/* ==================== WISHES: LOVE & RELATIONSHIPS ==================== */

function LoveNoteCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#6e1f2f] via-[#561624] to-[#390c17] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#f2d0b6]/35" />
      <p
        className="relative z-10 mt-4 text-[7px] font-bold uppercase tracking-[0.26em] text-[#f4cdb8]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Always &amp; Forever
      </p>
      <div className="relative z-10">
        <h3
          className="text-[32px] italic leading-[1] text-[#fff1eb] sm:text-[36px]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          With all
          <span className="block not-italic text-[#f2c89c]">my love</span>
        </h3>
      </div>
      <p
        className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.2em] text-[#f2d0b6]/90"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Love · Trust · Together
      </p>
    </div>
  );
}

function FriendshipCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#fdf0ed] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#e3b9b0]" />
      <p
        className="relative z-10 mt-4 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#9b4450]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Friendship
      </p>
      <div className="relative z-10">
        <h4
          className="text-[24px] font-semibold italic leading-[1.15] text-[#5e1f2a]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Grateful for a friend like you
        </h4>
      </div>
      <p
        className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#8c4b55]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Cheers to Memories
      </p>
    </div>
  );
}

/* ==================== BUSINESS: MARKETING ==================== */

function SalePosterCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#0e192b] via-[#132542] to-[#0b1322] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[12px] border border-[#e2bc6d]/50" />
      <span
        className="relative z-10 mt-3 rounded-[6px] bg-[#e2bc6d] px-2.5 py-0.5 text-[6.5px] font-extrabold uppercase tracking-[0.2em] text-[#0e1726]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Limited Offer
      </span>
      <div className="relative z-10">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f2d59b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Festive Sale
        </p>
        <h3
          className="mt-1 text-[42px] font-extrabold leading-[0.95] text-white"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          40%
          <span className="block text-[18px] font-bold tracking-[0.16em] text-[#e2bc6d]">
            OFF
          </span>
        </h3>
      </div>
      <p
        className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.2em] text-[#cbd5e1]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Shop Now · Your Brand
      </p>
    </div>
  );
}

function HiringCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-start justify-between overflow-hidden bg-[#f4f6fa] p-5 text-left sm:p-6">
      <div className="h-1.5 w-12 rounded-full bg-[#0e1726]" />
      <div className="relative z-10">
        <p
          className="text-[7px] font-bold uppercase tracking-[0.22em] text-[#b98e3b]"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Careers
        </p>
        <h4
          className="mt-1 text-[28px] font-extrabold leading-[1.02] text-[#0e1726]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          We&apos;re
          <span className="block text-[#1e4a8c]">Hiring</span>
        </h4>
        <p
          className="mt-2.5 text-[8.5px] leading-[1.45] text-slate-600"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          Join our growing team · Designer &amp; Marketing roles open.
        </p>
      </div>
      <span
        className="rounded-[6px] bg-[#0e1726] px-2.5 py-1 text-[6.5px] font-bold uppercase tracking-[0.18em] text-[#f2d59b]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Apply Today
      </span>
    </div>
  );
}

/* ==================== BUSINESS: CARDS & STATIONERY ==================== */

function VisitingCard() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0e1726] p-5 text-left sm:p-6">
      <div className="flex items-center justify-between">
        <span className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#dfc07a]/60 text-xs font-bold text-[#dfc07a]">
          AR
        </span>
        <span className="text-[6.5px] font-bold uppercase tracking-[0.2em] text-[#dfc07a]/80">
          Digital Card
        </span>
      </div>
      <div>
        <h3
          className="text-[22px] font-bold leading-tight text-white"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          Aarav Rathore
        </h3>
        <p className="mt-0.5 text-[8.5px] font-medium text-[#dfc07a]">
          Founder &amp; Creative Director
        </p>
        <div className="mt-3 h-px w-full bg-white/15" />
        <p className="mt-2.5 text-[7.5px] leading-[1.6] text-slate-300">
          +91 98200 00000
          <br />
          hello@yourstudio.com
        </p>
      </div>
      <p className="text-[6.5px] uppercase tracking-[0.2em] text-slate-400">
        Mumbai · India
      </p>
    </div>
  );
}

function CertificateCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#fffdf8] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-2.5 rounded-[10px] border-2 border-[#c59a42]/65" />
      <p
        className="relative z-10 mt-4 text-[6.5px] font-bold uppercase tracking-[0.24em] text-[#9b762a]"
        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
      >
        Certificate
      </p>
      <div className="relative z-10">
        <h4
          className="text-[20px] font-semibold leading-[1.15] text-[#0e1726]"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          Of Appreciation
        </h4>
        <div className="mx-auto my-2.5 h-px w-12 bg-[#c59a42]" />
        <p className="text-[7.5px] text-slate-500">Awarded with gratitude for excellence</p>
      </div>
      <div className="relative z-10 mb-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#c59a42] bg-[#faf3df] text-[10px] text-[#9b762a]">
        ★
      </div>
    </div>
  );
}

/* ==================== BUSINESS: ANNOUNCEMENTS & SOCIAL ==================== */

function OpeningNoticeCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#173054] to-[#0d1c33] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#e2bc6d]/50" />
      <p className="relative z-10 mt-4 text-[6.5px] font-bold uppercase tracking-[0.24em] text-[#e2bc6d]">
        Announcement
      </p>
      <div className="relative z-10">
        <h3
          className="text-[28px] font-bold leading-[1.05] text-white"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          New
          <span className="block text-[#f2d59b]">Address</span>
        </h3>
        <p className="mt-2.5 text-[8.5px] leading-[1.45] text-slate-200">
          We&apos;ve moved to a larger space to serve you better.
        </p>
      </div>
      <p className="relative z-10 mb-2 text-[6.5px] font-semibold uppercase tracking-[0.2em] text-[#cbd5e1]">
        Visit Us Soon
      </p>
    </div>
  );
}

function CommunityCard() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#edf4f1] p-5 text-center sm:p-6">
      <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#b5cec4]" />
      <p className="relative z-10 mt-4 text-[6.5px] font-bold uppercase tracking-[0.22em] text-[#1f5c45]">
        Community Notice
      </p>
      <div className="relative z-10">
        <h4
          className="text-[22px] font-bold leading-[1.15] text-[#12382a]"
          style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
        >
          Charity &amp; Blood Donation Drive
        </h4>
        <p className="mt-2 text-[8px] text-[#3f6254]">Sunday · 9 AM – 4 PM</p>
      </div>
      <p className="relative z-10 mb-2 text-[6.5px] font-bold uppercase tracking-[0.18em] text-[#1f5c45]">
        Join &amp; Support
      </p>
    </div>
  );
}

const WISHES_BUSINESS_ITEMS: ShowcaseRow[] = [
  {
    id: 'daily-wishes',
    label: 'Daily Wishes',
    badge: 'Wishes',
    href: '/wishes/daily-wishes',
    tone: 'gold',
    glowColor: 'rgba(232, 178, 86, 0.24)',
    primaryTitle: 'Good Morning Daily Wish Card',
    secondaryTitle: 'Suvichar Quote Card',
    renderPrimary: () => <GoodMorningCard />,
    renderSecondary: () => <SuvicharCard />,
  },
  {
    id: 'personal-wishes',
    label: 'Personal Wishes',
    badge: 'Wishes',
    href: '/wishes/personal-wishes',
    tone: 'navy',
    glowColor: 'rgba(34, 92, 68, 0.2)',
    primaryTitle: 'Congratulations Gold Foil Card',
    secondaryTitle: 'Warm Thank You Card',
    renderPrimary: () => <CongratsCard />,
    renderSecondary: () => <ThankYouCard />,
  },
  {
    id: 'love-relationships',
    label: 'Love & Relationships',
    badge: 'Wishes',
    href: '/wishes/love-relationships',
    tone: 'gold',
    glowColor: 'rgba(148, 48, 68, 0.2)',
    primaryTitle: 'With All My Love Card',
    secondaryTitle: 'Friendship Message Card',
    renderPrimary: () => <LoveNoteCard />,
    renderSecondary: () => <FriendshipCard />,
  },
  {
    id: 'marketing',
    label: 'Marketing & Offers',
    badge: 'Business',
    href: '/business/marketing',
    tone: 'navy',
    glowColor: 'rgba(24, 58, 108, 0.22)',
    primaryTitle: 'Festive Sale Poster Card',
    secondaryTitle: 'We Are Hiring Business Post',
    renderPrimary: () => <SalePosterCard />,
    renderSecondary: () => <HiringCard />,
  },
  {
    id: 'cards-stationery',
    label: 'Cards & Stationery',
    badge: 'Business',
    href: '/business/cards-stationery',
    tone: 'gold',
    glowColor: 'rgba(197, 154, 66, 0.22)',
    primaryTitle: 'Digital Visiting Card',
    secondaryTitle: 'Certificate of Appreciation',
    renderPrimary: () => <VisitingCard />,
    renderSecondary: () => <CertificateCard />,
  },
  {
    id: 'announcements',
    label: 'Announcements & Social',
    badge: 'Business',
    href: '/business/announcements',
    tone: 'navy',
    glowColor: 'rgba(31, 92, 69, 0.2)',
    primaryTitle: 'New Address Announcement Card',
    secondaryTitle: 'Community Drive Notice Card',
    renderPrimary: () => <OpeningNoticeCard />,
    renderSecondary: () => <CommunityCard />,
  },
];

function SparkleStar({
  className,
  fill = '#c9a04b',
  variant = 'four',
}: {
  className?: string;
  fill?: string;
  variant?: 'four' | 'eight';
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

export function WishesBusinessSection() {
  const [activeId, setActiveId] = useState(WISHES_BUSINESS_ITEMS[0].id);
  const activeItem =
    WISHES_BUSINESS_ITEMS.find((item) => item.id === activeId) ??
    WISHES_BUSINESS_ITEMS[0];

  return (
    <section
      id="wishes-business-section"
      className="flex scroll-mt-[74px] flex-col justify-center overflow-x-clip border-t border-[#efede7] bg-white py-12 lg:h-[calc(100svh-74px)] lg:min-h-[520px] lg:max-h-[860px] lg:overflow-hidden lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-14">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Visual Stage: Dual Overlapping Cards */}
          <div className="relative mx-auto flex min-h-[460px] w-full max-w-[680px] origin-center items-center justify-center sm:min-h-[520px] lg:col-span-7 lg:max-w-[720px] lg:scale-[0.82] [@media(min-height:760px)]:lg:scale-[0.9] [@media(min-height:860px)]:lg:scale-100 [@media(max-height:660px)]:lg:scale-[0.72]">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[78px] transition-colors duration-700 sm:h-[510px] sm:w-[510px]"
              style={{ backgroundColor: activeItem.glowColor }}
              aria-hidden="true"
            />

            {/* Soft Backing Frame */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="h-[420px] w-[76%] max-w-[500px] -rotate-2 rounded-[24px] border border-[#e3dfd4] bg-[#faf7f2]/85 shadow-[0_18px_38px_-24px_rgba(14,23,38,0.12)] sm:h-[468px]" />
            </div>

            <SparkleStar
              variant="eight"
              className="animate-sparkle-twinkle pointer-events-none absolute left-6 top-[11%] z-30 h-7 w-7 lg:h-8 lg:w-8"
              fill="#d4a644"
            />
            <SparkleStar
              className="animate-sparkle-twinkle-delay pointer-events-none absolute right-5 top-[12%] z-30 h-5 w-5"
              fill="#0e1726"
            />
            <SparkleStar
              className="animate-sparkle-twinkle pointer-events-none absolute bottom-[12%] left-8 z-30 h-5 w-5"
              fill="#c99f49"
            />
            <SparkleStar
              variant="eight"
              className="animate-sparkle-twinkle-delay pointer-events-none absolute bottom-[10%] right-6 z-30 h-7 w-7"
              fill="#c59a42"
            />

            {/* Primary Card */}
            <a
              key={`wb-primary-${activeItem.id}`}
              href={activeItem.href}
              aria-label={`Explore ${activeItem.primaryTitle}`}
              className="group relative z-30 -mt-8 aspect-[3/4.2] w-[54%] shrink-0 overflow-hidden rounded-[22px] shadow-[0_32px_62px_-16px_rgba(14,23,38,0.34)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_38px_72px_-16px_rgba(14,23,38,0.44)] sm:h-[clamp(330px,calc(100vh-300px),420px)] sm:w-auto"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {activeItem.renderPrimary()}
              </div>
            </a>

            {/* Secondary Card */}
            <a
              key={`wb-secondary-${activeItem.id}`}
              href={activeItem.href}
              aria-label={`Explore ${activeItem.secondaryTitle}`}
              className="group relative z-20 -ml-10 mt-14 aspect-[3/4.2] w-[54%] shrink-0 overflow-hidden rounded-[22px] border border-[#e6dfd0]/80 shadow-[0_24px_48px_-18px_rgba(14,23,38,0.24)] transition-all duration-500 hover:z-40 hover:-translate-y-1.5 hover:shadow-[0_30px_58px_-18px_rgba(14,23,38,0.34)] sm:-ml-12 sm:mt-16 sm:h-[clamp(330px,calc(100vh-300px),420px)] sm:w-auto"
            >
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]">
                {activeItem.renderSecondary()}
              </div>
            </a>
          </div>

          {/* Right Content Column: Combined Wishes & Business */}
          <div className="relative z-10 lg:col-span-5">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#b98e3b]"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              Wishes &amp; Business
            </p>

            <h2
              className="mt-3 text-[34px] font-medium leading-[1.12] tracking-[-0.025em] text-[#0e1726] sm:text-[38px] lg:text-[44px]"
              style={{ fontFamily: '"Urbanist", Arial, sans-serif' }}
            >
              <span className="block whitespace-nowrap">
                Share <span className="text-[#c59a42]">&ldquo;warm words&rdquo;</span>
              </span>
              <span className="block whitespace-nowrap">&amp; grow your brand</span>
            </h2>

            <p
              className="mt-4 max-w-[460px] text-[14.5px] leading-[1.65] text-slate-500"
              style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
            >
              Daily wishes, personal notes, marketing posters, digital visiting
              cards, and community notices — all ready in one place.
            </p>

            <div className="mt-7 max-w-[440px] space-y-2.5">
              {WISHES_BUSINESS_ITEMS.map((item) => {
                const isActive = item.id === activeId;
                const isGold = item.tone === 'gold';

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                    className={`group flex w-full items-center justify-between rounded-[6px] border px-5 py-3 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[#e3d7be] bg-[#faf7f0] shadow-[0_10px_24px_-16px_rgba(14,23,38,0.2)]'
                        : 'border-transparent bg-[#f4f5f7] hover:border-[#e3d7be] hover:bg-[#faf7f0]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="text-[14.5px] font-bold tracking-[-0.01em] text-[#0e1726]"
                        style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`rounded-[4px] px-1.5 py-0.5 text-[10px] font-semibold ${
                          item.badge === 'Wishes'
                            ? 'bg-[#f4ecda] text-[#8c641c]'
                            : 'bg-[#e6ecf4] text-[#1a3356]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <span
                      className={`text-[12.5px] font-bold tracking-[0.01em] transition-opacity duration-200 group-hover:underline group-hover:opacity-80 ${
                        isGold ? 'text-[#b98e3b]' : 'text-[#0e1726]'
                      }`}
                      style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
                    >
                      View more
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export type FestivalVisual =
  | 'christmas'
  | 'newyear'
  | 'sankranti'
  | 'republic'
  | 'valentine'
  | 'holi'
  | 'eid'
  | 'independence'
  | 'ganesh'
  | 'navratri'
  | 'diwali'
  | 'generic';

export interface FestivalEvent {
  id: string;
  name: string;
  cardTitle: string;
  shortLabel: string;
  date: string; // YYYY-MM-DD (local calendar date)
  badgeText: string;
  description: string;
  searchQuery: string;
  ctaLabel: string;
  tags: string[];
  visual: FestivalVisual;
  theme: {
    cardBg: string;
    cardBorder: string;
    cardHoverBorder: string;
    cardShadow: string;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    dotColor: string;
    tagBorder: string;
    tagText: string;
    buttonBg: string;
    buttonHoverBg: string;
    buttonShadow: string;
    watermarkColor: string;
    accentCardBg: string;
    accentText: string;
    accentBorder: string;
  };
  iconSymbol: string;
  eyebrow: string;
  subtitle: string;
}

const THEMES = {
  emerald: {
    cardBg: 'from-[#eff5f1] via-[#f7faf7] to-[#fdfaf3]',
    cardBorder: '#d6e2d9',
    cardHoverBorder: '#bfd3c5',
    cardShadow: 'rgba(22, 54, 40, 0.28)',
    badgeBg: '#f7e7e5',
    badgeBorder: '#edd2ce',
    badgeText: '#9b342d',
    dotColor: '#b5372e',
    tagBorder: '#cfe0d4',
    tagText: '#1d4935',
    buttonBg: '#1b3e30',
    buttonHoverBg: '#132c22',
    buttonShadow: 'rgba(27, 62, 48, 0.6)',
    watermarkColor: 'rgba(29, 73, 53, 0.05)',
    accentCardBg: '#143325',
    accentText: '#f2d59b',
    accentBorder: 'rgba(223, 182, 99, 0.48)',
  },
  gold: {
    cardBg: 'from-[#faf5e8] via-[#fcf8f0] to-[#f4efe4]',
    cardBorder: '#e6d5af',
    cardHoverBorder: '#d6bd85',
    cardShadow: 'rgba(185, 142, 59, 0.3)',
    badgeBg: '#f2e6c8',
    badgeBorder: '#e6d5ab',
    badgeText: '#956b1f',
    dotColor: '#c59a42',
    tagBorder: '#e4d3ab',
    tagText: '#8c641c',
    buttonBg: '#c59b47',
    buttonHoverBg: '#ad8537',
    buttonShadow: 'rgba(197, 155, 71, 0.65)',
    watermarkColor: 'rgba(185, 142, 59, 0.065)',
    accentCardBg: '#101c31',
    accentText: '#f2d59b',
    accentBorder: 'rgba(223, 182, 99, 0.45)',
  },
  saffron: {
    cardBg: 'from-[#fdf4ea] via-[#fffaf3] to-[#f9f1e3]',
    cardBorder: '#eed8bd',
    cardHoverBorder: '#dfc096',
    cardShadow: 'rgba(196, 118, 39, 0.22)',
    badgeBg: '#fcead5',
    badgeBorder: '#f2d3af',
    badgeText: '#9a4f16',
    dotColor: '#cf6f23',
    tagBorder: '#ebd2b4',
    tagText: '#8c4b18',
    buttonBg: '#b8621c',
    buttonHoverBg: '#994f15',
    buttonShadow: 'rgba(184, 98, 28, 0.5)',
    watermarkColor: 'rgba(184, 98, 28, 0.055)',
    accentCardBg: '#3a1f10',
    accentText: '#f6d49b',
    accentBorder: 'rgba(246, 212, 155, 0.45)',
  },
  royalNavy: {
    cardBg: 'from-[#f1f4fa] via-[#f8fafd] to-[#f3f4f8]',
    cardBorder: '#d7dfee',
    cardHoverBorder: '#bdc9e0',
    cardShadow: 'rgba(15, 29, 56, 0.22)',
    badgeBg: '#e8eef8',
    badgeBorder: '#d2dcef',
    badgeText: '#1c3563',
    dotColor: '#c59a42',
    tagBorder: '#cfd9ea',
    tagText: '#1b3159',
    buttonBg: '#0e1726',
    buttonHoverBg: '#1a2740',
    buttonShadow: 'rgba(14, 23, 38, 0.5)',
    watermarkColor: 'rgba(14, 23, 38, 0.05)',
    accentCardBg: '#0e1726',
    accentText: '#f2d59b',
    accentBorder: 'rgba(223, 182, 99, 0.45)',
  },
  rose: {
    cardBg: 'from-[#fcf2f3] via-[#fff8f8] to-[#f9f1ef]',
    cardBorder: '#edd4d7',
    cardHoverBorder: '#dfb8bd',
    cardShadow: 'rgba(150, 56, 67, 0.22)',
    badgeBg: '#f9e3e6',
    badgeBorder: '#ecc8cd',
    badgeText: '#8c2d38',
    dotColor: '#b33b49',
    tagBorder: '#e8cbcf',
    tagText: '#7f2933',
    buttonBg: '#8c2d38',
    buttonHoverBg: '#73222b',
    buttonShadow: 'rgba(140, 45, 56, 0.5)',
    watermarkColor: 'rgba(140, 45, 56, 0.05)',
    accentCardBg: '#3a1419',
    accentText: '#f6d8d4',
    accentBorder: 'rgba(246, 216, 212, 0.45)',
  },
  magenta: {
    cardBg: 'from-[#f8f1f8] via-[#fcf8fc] to-[#f6f1fa]',
    cardBorder: '#e6d3e7',
    cardHoverBorder: '#d4b5d6',
    cardShadow: 'rgba(128, 52, 126, 0.22)',
    badgeBg: '#f3e1f4',
    badgeBorder: '#e2c2e4',
    badgeText: '#7a2b7c',
    dotColor: '#b5389c',
    tagBorder: '#dfc5e1',
    tagText: '#6f2771',
    buttonBg: '#7a2b7c',
    buttonHoverBg: '#602162',
    buttonShadow: 'rgba(122, 43, 124, 0.48)',
    watermarkColor: 'rgba(122, 43, 124, 0.05)',
    accentCardBg: '#2e1233',
    accentText: '#f5d2f2',
    accentBorder: 'rgba(245, 210, 242, 0.45)',
  },
};

export const FESTIVAL_CALENDAR: FestivalEvent[] = [
  {
    id: 'christmas-2026',
    name: 'Christmas 2026',
    cardTitle: 'Christmas Cards & Party Invites',
    shortLabel: 'Christmas',
    date: '2026-12-25',
    badgeText: 'Christmas · Dec 25',
    description:
      'Cozy holiday dinner invitations, Secret Santa parties, and heartfelt digital greeting cards for family & friends.',
    searchQuery: 'Christmas',
    ctaLabel: 'Explore Christmas',
    tags: ['Dinner Invites', 'Secret Santa', 'Family Cards'],
    visual: 'christmas',
    theme: THEMES.emerald,
    iconSymbol: '✦',
    eyebrow: 'Warmest Holiday Wishes',
    subtitle: 'Merry Christmas',
  },
  {
    id: 'new-year-2027',
    name: 'New Year 2027',
    cardTitle: 'New Year 2027 Invites & Wishes',
    shortLabel: 'New Year 2027',
    date: '2027-01-01',
    badgeText: 'New Year · 2027',
    description:
      'Countdown party invitations, champagne rooftop soirées, and shareable 2027 greetings with live RSVPs.',
    searchQuery: 'New Year',
    ctaLabel: 'Explore New Year',
    tags: ['Countdown Party', 'Rooftop Soirée', '2027 Wishes'],
    visual: 'newyear',
    theme: THEMES.gold,
    iconSymbol: '✦',
    eyebrow: "New Year's Eve",
    subtitle: 'Midnight Toast',
  },
  {
    id: 'makar-sankranti-2027',
    name: 'Makar Sankranti 2027',
    cardTitle: 'Makar Sankranti & Pongal Wishes',
    shortLabel: 'Makar Sankranti',
    date: '2027-01-14',
    badgeText: 'Sankranti · Jan 14',
    description:
      'Bright kite-festival party invites, Pongal harvest greetings, and warm seasonal wishes to share instantly.',
    searchQuery: 'Makar Sankranti',
    ctaLabel: 'Explore Sankranti',
    tags: ['Kite Party', 'Pongal', 'Til-Gul Wishes'],
    visual: 'sankranti',
    theme: THEMES.saffron,
    iconSymbol: '◇',
    eyebrow: 'Harvest Celebration',
    subtitle: 'Happy Sankranti',
  },
  {
    id: 'republic-day-2027',
    name: 'Republic Day 2027',
    cardTitle: 'Republic Day Greetings & Invites',
    shortLabel: 'Republic Day',
    date: '2027-01-26',
    badgeText: 'National · Jan 26',
    description:
      'Dignified patriotic greetings, flag-hoisting event invitations, and community program cards.',
    searchQuery: 'Republic Day',
    ctaLabel: 'Explore Republic Day',
    tags: ['Flag Hoisting', 'Greetings', 'Office Events'],
    visual: 'republic',
    theme: THEMES.royalNavy,
    iconSymbol: '✺',
    eyebrow: '26 January',
    subtitle: 'Republic Day',
  },
  {
    id: 'valentines-day-2027',
    name: "Valentine's Day 2027",
    cardTitle: "Valentine's Cards & Date Invites",
    shortLabel: "Valentine's Day",
    date: '2027-02-14',
    badgeText: 'Love · Feb 14',
    description:
      'Romantic digital cards, candlelight dinner invites, and sweet personalized love notes in one tap.',
    searchQuery: 'Valentine',
    ctaLabel: "Explore Valentine's",
    tags: ['Date Night', 'Love Notes', 'Galentines'],
    visual: 'valentine',
    theme: THEMES.rose,
    iconSymbol: '♥',
    eyebrow: '14 February',
    subtitle: 'Be My Valentine',
  },
  {
    id: 'eid-ul-fitr-2027',
    name: 'Eid-ul-Fitr 2027',
    cardTitle: 'Eid Mubarak Cards & Dawat Invites',
    shortLabel: 'Eid-ul-Fitr',
    date: '2027-03-10',
    badgeText: 'Eid · Mar 10',
    description:
      'Elegant crescent-and-gold Eid Mubarak greetings, Iftar party cards, and family dawat invitations.',
    searchQuery: 'Eid-ul-Fitr',
    ctaLabel: 'Explore Eid',
    tags: ['Eid Mubarak', 'Iftar Party', 'Dawat Invites'],
    visual: 'eid',
    theme: THEMES.emerald,
    iconSymbol: '☾',
    eyebrow: 'Blessed Celebration',
    subtitle: 'Eid Mubarak',
  },
  {
    id: 'holi-2027',
    name: 'Holi 2027',
    cardTitle: 'Holi Party Invites & Color Wishes',
    shortLabel: 'Holi',
    date: '2027-03-22',
    badgeText: 'Holi · Mar 22',
    description:
      'Vibrant Holi brunch invites, rain-dance celebrations, and joyful festival greeting cards for friends & family.',
    searchQuery: 'Holi',
    ctaLabel: 'Explore Holi',
    tags: ['Holi Party', 'Holika Dahan', 'Color Wishes'],
    visual: 'holi',
    theme: THEMES.magenta,
    iconSymbol: '✿',
    eyebrow: 'Festival of Colors',
    subtitle: 'Happy Holi',
  },
  {
    id: 'easter-2027',
    name: 'Easter 2027',
    cardTitle: 'Easter Brunch & Greeting Cards',
    shortLabel: 'Easter',
    date: '2027-03-28',
    badgeText: 'Easter · Mar 28',
    description:
      'Pastel spring brunch invitations, egg-hunt party cards, and cheerful Easter wishes.',
    searchQuery: 'Easter',
    ctaLabel: 'Explore Easter',
    tags: ['Easter Brunch', 'Spring Wishes', 'Family'],
    visual: 'generic',
    theme: THEMES.gold,
    iconSymbol: '✦',
    eyebrow: 'Spring Celebration',
    subtitle: 'Happy Easter',
  },
  {
    id: 'independence-day-2027',
    name: 'Independence Day 2027',
    cardTitle: 'Independence Day Wishes & Events',
    shortLabel: 'Independence Day',
    date: '2027-08-15',
    badgeText: 'National · Aug 15',
    description:
      'Elegant 15th August greeting cards, corporate wishes, and celebration event invites.',
    searchQuery: 'Independence Day',
    ctaLabel: 'Explore Aug 15',
    tags: ['15 August', 'Wishes', 'Event Invites'],
    visual: 'independence',
    theme: THEMES.royalNavy,
    iconSymbol: '✺',
    eyebrow: '15 August',
    subtitle: 'Independence Day',
  },
  {
    id: 'raksha-bandhan-2027',
    name: 'Raksha Bandhan 2027',
    cardTitle: 'Raksha Bandhan Cards & Wishes',
    shortLabel: 'Raksha Bandhan',
    date: '2027-08-17',
    badgeText: 'Rakhi · Aug 17',
    description:
      'Heartfelt sibling greeting cards, family lunch invites, and personalized Rakhi wishes.',
    searchQuery: 'Raksha Bandhan',
    ctaLabel: 'Explore Rakhi',
    tags: ['Sibling Cards', 'Family Lunch', 'Wishes'],
    visual: 'generic',
    theme: THEMES.rose,
    iconSymbol: '✿',
    eyebrow: 'Bond of Love',
    subtitle: 'Happy Rakhi',
  },
  {
    id: 'ganesh-chaturthi-2027',
    name: 'Ganesh Chaturthi 2027',
    cardTitle: 'Ganpati Darshan & Puja Invites',
    shortLabel: 'Ganesh Chaturthi',
    date: '2027-09-04',
    badgeText: 'Ganpati · Sep 4',
    description:
      'Traditional Ganpati darshan invitations, aarti schedules, and auspicious Chaturthi greetings.',
    searchQuery: 'Ganesh Chaturthi',
    ctaLabel: 'Explore Ganpati',
    tags: ['Darshan Invite', 'Aarti Card', 'Wishes'],
    visual: 'ganesh',
    theme: THEMES.saffron,
    iconSymbol: 'ॐ',
    eyebrow: 'Ganpati Bappa Morya',
    subtitle: 'Ganesh Chaturthi',
  },
  {
    id: 'navratri-2027',
    name: 'Navratri & Garba 2027',
    cardTitle: 'Navratri Garba Night Invites',
    shortLabel: 'Navratri',
    date: '2027-09-30',
    badgeText: 'Navratri · Sep 30',
    description:
      'Festive Garba & Dandiya night invitations, Mata Ki Chowki cards, and Navratri greetings.',
    searchQuery: 'Navratri',
    ctaLabel: 'Explore Navratri',
    tags: ['Garba Night', 'Dandiya', 'Chowki Invite'],
    visual: 'navratri',
    theme: THEMES.magenta,
    iconSymbol: '✦',
    eyebrow: 'Nine Sacred Nights',
    subtitle: 'Shubh Navratri',
  },
  {
    id: 'diwali-2027',
    name: 'Diwali 2027',
    cardTitle: 'Diwali Cards & Party Invitations',
    shortLabel: 'Diwali',
    date: '2027-10-29',
    badgeText: 'Diwali · Oct 29',
    description:
      'Luminous gold-foil Diwali wishes, card-party invites, and Lakshmi Puja celebration cards.',
    searchQuery: 'Diwali',
    ctaLabel: 'Explore Diwali',
    tags: ['Card Party', 'Lakshmi Puja', 'Wishes'],
    visual: 'diwali',
    theme: THEMES.gold,
    iconSymbol: '❋',
    eyebrow: 'Festival of Lights',
    subtitle: 'Shubh Deepavali',
  },
  {
    id: 'christmas-2027',
    name: 'Christmas 2027',
    cardTitle: 'Christmas Cards & Party Invites',
    shortLabel: 'Christmas',
    date: '2027-12-25',
    badgeText: 'Christmas · Dec 25',
    description:
      'Cozy holiday dinner invitations, Secret Santa parties, and heartfelt digital greeting cards for family & friends.',
    searchQuery: 'Christmas',
    ctaLabel: 'Explore Christmas',
    tags: ['Dinner Invites', 'Secret Santa', 'Family Cards'],
    visual: 'christmas',
    theme: THEMES.emerald,
    iconSymbol: '✦',
    eyebrow: 'Warmest Holiday Wishes',
    subtitle: 'Merry Christmas',
  },
  {
    id: 'new-year-2028',
    name: 'New Year 2028',
    cardTitle: 'New Year 2028 Invites & Wishes',
    shortLabel: 'New Year 2028',
    date: '2028-01-01',
    badgeText: 'New Year · 2028',
    description:
      'Countdown party invitations, champagne rooftop soirées, and shareable 2028 greetings with live RSVPs.',
    searchQuery: 'New Year',
    ctaLabel: 'Explore New Year',
    tags: ['Countdown Party', 'Rooftop Soirée', '2028 Wishes'],
    visual: 'newyear',
    theme: THEMES.gold,
    iconSymbol: '✦',
    eyebrow: "New Year's Eve",
    subtitle: 'Midnight Toast',
  },
];

export interface EventCountdown {
  label: string;
  primary: string;
  secondary: string;
  dayNumber: string;
  monthShort: string;
}

export function getEventCountdown(dateStr: string, now = new Date()): EventCountdown {
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetStart = new Date(y, m - 1, d, 0, 0, 0);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (targetStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );
  const monthShort = targetStart
    .toLocaleString('en-US', { month: 'short' })
    .toUpperCase();

  if (diffDays === 0) {
    return {
      label: 'Today',
      primary: String(d),
      secondary: monthShort,
      dayNumber: String(d),
      monthShort,
    };
  }
  if (diffDays === 1) {
    return {
      label: 'Tomorrow',
      primary: '1d',
      secondary: `${monthShort} ${d}`,
      dayNumber: String(d),
      monthShort,
    };
  }
  if (diffDays > 1) {
    return {
      label: 'In',
      primary: `${diffDays}d`,
      secondary: `${monthShort} ${d}`,
      dayNumber: String(d),
      monthShort,
    };
  }
  return {
    label: 'Featured',
    primary: String(d),
    secondary: monthShort,
    dayNumber: String(d),
    monthShort,
  };
}

export function getUpcomingFestivals(count = 5, now = new Date()): FestivalEvent[] {
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();

  const upcoming = FESTIVAL_CALENDAR.filter((event) => {
    const [y, m, d] = event.date.split('-').map(Number);
    return new Date(y, m - 1, d).getTime() >= todayStart;
  }).sort((a, b) => a.date.localeCompare(b.date));

  if (upcoming.length >= count) {
    return upcoming.slice(0, count);
  }
  return [...upcoming, ...FESTIVAL_CALENDAR.slice(0, count - upcoming.length)];
}

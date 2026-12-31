import {
  fitFontSizeToBox,
  matchFontFromAdminLibrary,
  preloadAdminFonts,
  type AdminFontRecord,
  type DetectedFontStyleKind,
  type FontMatchCandidate,
} from './fontStyleMatcher';
import {
  buildTextMaskFromImage,
  recognizeLineByGlyphMatching,
  segmentLineBandsFromMask,
} from './pureCodeOcr';

export interface TextStyleRun {
  start: number;
  end: number;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic';
  fill?: string;
  underline?: boolean;
}

export interface WizardTextLayer {
  id: string;
  text: string;
  // Coordinates in natural image pixels
  left: number;
  top: number;
  width: number;
  height: number;
  // Original OCR bounding box in natural image pixels (for pure-code background erasing)
  origBox: { x0: number; y0: number; x1: number; y1: number } | null;
  eraseBg: boolean;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right';
  fill: string;
  underline?: boolean;
  letterSpacing?: number;
  uppercase?: boolean;
  superscriptOrdinals?: boolean;
  styleRuns?: TextStyleRun[];
  opacity?: number;
  manualWidth?: boolean;
  confidence: number;
  styleKind: DetectedFontStyleKind;
  matchedFonts: FontMatchCandidate[];
}

export interface WizardAnalysisResult {
  suggestedTitle: string;
  primarySuperCategory: string;
  primarySubCategory: string;
  extraCategories: string[];
  detectedText: string;
  width: number;
  height: number;
  layers: WizardTextLayer[];
}

export interface CategoryMatch {
  superCategory: string;
  subCategory: string;
  score: number;
}

export interface AutoAnalyzedTemplate {
  suggestedTitle: string;
  primarySuperCategory: string;
  primarySubCategory: string;
  extraCategories: string[];
  allMatches: CategoryMatch[];
  detectedText: string;
  lineCount: number;
  designJson: string;
  width: number;
  height: number;
}

interface ClassificationRule {
  superCategory: string;
  subCategory: string;
  keywords: string[];
  weight?: number;
}

const CLASSIFICATION_RULES: ClassificationRule[] = [
  // Wedding
  { superCategory: 'Wedding', subCategory: 'Save the Date', keywords: ['save the date', 'save date', 'mark your calendar'] },
  { superCategory: 'Wedding', subCategory: 'Roka', keywords: ['roka', 'tilak', 'shagun'] },
  { superCategory: 'Wedding', subCategory: 'Engagement', keywords: ['engagement', 'ring ceremony', 'sagai', 'got engaged', 'she said yes', 'engaged'] },
  { superCategory: 'Wedding', subCategory: 'Haldi', keywords: ['haldi', 'pithi', 'turmeric'] },
  { superCategory: 'Wedding', subCategory: 'Mehendi', keywords: ['mehendi', 'mehndi', 'henna'] },
  { superCategory: 'Wedding', subCategory: 'Sangeet', keywords: ['sangeet', 'dance night', 'musical night', 'ladies sangeet'] },
  { superCategory: 'Wedding', subCategory: 'Reception', keywords: ['reception', 'wedding reception', 'reception to follow', 'dinner gala'] },
  { superCategory: 'Wedding', subCategory: 'Bachelor/Bachelorette', keywords: ['bachelor', 'bachelorette', 'bridal shower', 'hens night', 'stag'] },
  { superCategory: 'Wedding', subCategory: 'Wedding Ceremony', keywords: ['wedding', 'marriage', 'nikah', 'walima', 'shubh vivah', 'vivah', 'shaadi', 'matrimony', 'bride', 'groom', 'tie the knot', 'getting married', 'forever', 'together with their families', 'bismillah', 'rukhsati', 'anand karaj'] },

  // Birthday
  { superCategory: 'Birthday', subCategory: '1st Birthday', keywords: ['1st birthday', 'first birthday', 'turning one', 'wild one', 'one year'] },
  { superCategory: 'Birthday', subCategory: 'Sweet 16', keywords: ['sweet 16', 'sweet sixteen', '16th birthday'] },
  { superCategory: 'Birthday', subCategory: '50th & 60th', keywords: ['50th birthday', '60th birthday', 'fabulous 50', 'fifty', 'sixty', 'golden birthday'] },
  { superCategory: 'Birthday', subCategory: 'Surprise Party', keywords: ['surprise party', 'surprise birthday', 'shhh', 'top secret'] },
  { superCategory: 'Birthday', subCategory: 'Kids', keywords: ['kids party', "children's day", 'childrens day', 'kids birthday', 'cartoon', 'princess', 'superhero', 'playtime', 'bouncy', 'balloon'] },
  { superCategory: 'Birthday', subCategory: 'Adult Milestones', keywords: ['birthday', 'bday', 'b-day', 'turning', 'cheers to', 'cake', 'happy birthday'] },

  // New Baby
  { superCategory: 'New Baby', subCategory: 'Pregnancy Announcement', keywords: ['pregnancy', 'expecting', 'baby on the way', 'coming soon', 'bun in the oven', 'we are pregnant'] },
  { superCategory: 'New Baby', subCategory: 'Baby Shower/Godh Bharai', keywords: ['baby shower', 'godh bharai', 'oh baby', 'its a boy', "it's a boy", 'its a girl', "it's a girl", 'gender reveal', 'sip and see'] },
  { superCategory: 'New Baby', subCategory: 'Birth Announcement', keywords: ['welcome baby', 'born', 'newborn', 'hello world', 'little bundle'] },
  { superCategory: 'New Baby', subCategory: 'Namkaran', keywords: ['namkaran', 'naming ceremony', 'barasa'] },
  { superCategory: 'New Baby', subCategory: 'Cradle Ceremony', keywords: ['cradle ceremony', 'palna'] },
  { superCategory: 'New Baby', subCategory: 'Annaprashan', keywords: ['annaprashan', 'rice ceremony', 'first rice'] },
  { superCategory: 'New Baby', subCategory: 'Mundan', keywords: ['mundan', 'tonsure'] },
  { superCategory: 'New Baby', subCategory: 'Aqiqah', keywords: ['aqiqah', 'aqeeqah'] },
  { superCategory: 'New Baby', subCategory: 'Baptism/Christening', keywords: ['baptism', 'christening', 'godparents', 'first communion'] },

  // Anniversary
  { superCategory: 'Anniversary', subCategory: 'Silver Jubilee', keywords: ['silver jubilee', '25th anniversary', '25 years'] },
  { superCategory: 'Anniversary', subCategory: 'Golden Jubilee', keywords: ['golden jubilee', '50th anniversary', '50 years'] },
  { superCategory: 'Anniversary', subCategory: '1st', keywords: ['anniversary', '1st anniversary', 'years of love', 'years together', 'wedding anniversary'] },

  // Memorial
  { superCategory: 'Memorial', subCategory: 'Prayer Meet', keywords: ['prayer meet', 'memorial', 'in loving memory', 'remembrance', 'tribute', 'celebration of life', 'condolence'] },
  { superCategory: 'Memorial', subCategory: 'Shraddha/Death Anniversary', keywords: ['shraddha', 'shradh', 'death anniversary', 'barsi', 'punya tithi', 'chautha', 'tehravin'] },

  // School & Career
  { superCategory: 'School & Career', subCategory: 'Graduation', keywords: ['graduation', 'graduate', 'class of', 'congrats grad', 'convocation'] },
  { superCategory: 'School & Career', subCategory: 'Farewell', keywords: ['farewell', 'goodbye', 'bon voyage', 'send off'] },
  { superCategory: 'School & Career', subCategory: 'Retirement', keywords: ['retirement', 'retiring', 'happy retirement'] },
  { superCategory: 'School & Career', subCategory: 'Reunion', keywords: ['reunion', 'alumni', 'batch of', 'class reunion'] },

  // Business
  { superCategory: 'Business', subCategory: 'Grand Opening', keywords: ['grand opening', 'opening ceremony', 'ribbon cutting', 'inauguration', 'store launch', 'new store'] },
  { superCategory: 'Business', subCategory: 'Product Launch', keywords: ['product launch', 'launching', 'unveiling', 'new collection'] },
  { superCategory: 'Business', subCategory: 'Office Party', keywords: ['office party', 'corporate party', 'team dinner', 'annual day', 'networking'] },
  { superCategory: 'Business', subCategory: 'Seminar/Conference', keywords: ['seminar', 'conference', 'workshop', 'webinar', 'summit', 'keynote', 'symposium'] },

  // Religious & Family
  { superCategory: 'Religious & Family', subCategory: 'Griha Pravesh', keywords: ['griha pravesh', 'grih pravesh', 'housewarming', 'house warming', 'new home', 'welcome to our new home', 'home blessing', 'vastu', 'new house'] },
  { superCategory: 'Religious & Family', subCategory: 'Satyanarayan Puja', keywords: ['satyanarayan', 'puja', 'pooja', 'katha', 'havan'] },
  { superCategory: 'Religious & Family', subCategory: 'Ganpati Darshan', keywords: ['ganpati darshan', 'bappa', 'visarjan', 'ganesh puja'] },
  { superCategory: 'Religious & Family', subCategory: 'Mata Ki Chowki', keywords: ['mata ki chowki', 'jagran', 'bhajan', 'kirtan'] },
  { superCategory: 'Religious & Family', subCategory: 'Janeu', keywords: ['janeu', 'upanayanam', 'thread ceremony'] },
  { superCategory: 'Religious & Family', subCategory: 'Iftar Party', keywords: ['iftar', 'ramadan', 'ramzan', 'roza'] },

  // Festival Parties & Festival Greetings
  { superCategory: 'Christian', subCategory: 'Christmas', keywords: ['christmas', 'xmas', 'merry christmas', 'santa', 'ho ho ho', 'noel', 'holiday party', 'secret santa'] },
  { superCategory: 'Christian', subCategory: 'Christmas Eve', keywords: ['christmas eve', 'midnight mass'] },
  { superCategory: 'Christian', subCategory: 'Easter', keywords: ['easter', 'happy easter', 'easter egg', 'resurrection'] },
  { superCategory: 'Christian', subCategory: 'Good Friday', keywords: ['good friday'] },

  { superCategory: 'New Year', subCategory: "New Year's Day", keywords: ['new year', 'happy new year', '2026', '2027', '2028', 'nye', 'countdown', 'midnight toast'] },
  { superCategory: 'New Year', subCategory: 'Tamil New Year', keywords: ['puthandu', 'tamil new year'] },
  { superCategory: 'New Year', subCategory: 'Bengali New Year', keywords: ['poila boishakh', 'bengali new year', 'shubho noboborsho'] },
  { superCategory: 'New Year', subCategory: 'Bahag Bihu', keywords: ['bihu', 'bahag bihu', 'rongali bihu'] },

  { superCategory: 'Hindu', subCategory: 'Diwali', keywords: ['diwali', 'deepavali', 'shubh deepavali', 'festival of lights', 'diya', 'rangoli', 'lakshmi puja'] },
  { superCategory: 'Hindu', subCategory: 'Holi', keywords: ['holi', 'happy holi', 'festival of colors', 'rang', 'gulal', 'gujiya'] },
  { superCategory: 'Hindu', subCategory: 'Makar Sankranti', keywords: ['makar sankranti', 'sankranti', 'uttarayan', 'kite', 'til gul'] },
  { superCategory: 'Hindu', subCategory: 'Pongal', keywords: ['pongal', 'thai pongal'] },
  { superCategory: 'Hindu', subCategory: 'Ganesh Chaturthi', keywords: ['ganesh chaturthi', 'ganesha', 'ganpati', 'vinayaka'] },
  { superCategory: 'Hindu', subCategory: 'Raksha Bandhan', keywords: ['raksha bandhan', 'rakhi'] },
  { superCategory: 'Hindu', subCategory: 'Janmashtami', keywords: ['janmashtami', 'krishna', 'dahi handi', 'gokul'] },
  { superCategory: 'Hindu', subCategory: 'Dussehra', keywords: ['dussehra', 'vijayadashami', 'ravan', 'navratri', 'garba', 'dandiya'] },
  { superCategory: 'Hindu', subCategory: 'Karwa Chauth', keywords: ['karwa chauth', 'karva chauth'] },
  { superCategory: 'Hindu', subCategory: 'Onam', keywords: ['onam', 'sadya', 'pookalam'] },
  { superCategory: 'Hindu', subCategory: 'Maha Shivratri', keywords: ['shivratri', 'mahashivratri', 'shiva'] },
  { superCategory: 'Hindu', subCategory: 'Ram Navami', keywords: ['ram navami', 'rama'] },
  { superCategory: 'Hindu', subCategory: 'Chhath Puja', keywords: ['chhath'] },
  { superCategory: 'Hindu', subCategory: 'Bhai Dooj', keywords: ['bhai dooj', 'bhau beej'] },

  { superCategory: 'Muslim', subCategory: 'Eid-ul-Fitr', keywords: ['eid mubarak', 'eid ul fitr', 'eid-ul-fitr', 'eid', 'chaand raat'] },
  { superCategory: 'Muslim', subCategory: 'Bakrid', keywords: ['bakrid', 'eid al adha', 'eid ul adha', 'qurbani'] },
  { superCategory: 'Muslim', subCategory: 'Eid-e-Milad', keywords: ['eid e milad', 'milad un nabi', 'mawlid'] },
  { superCategory: 'Muslim', subCategory: 'Muharram', keywords: ['muharram', 'ashura'] },

  { superCategory: 'Sikh', subCategory: 'Vaisakhi', keywords: ['vaisakhi', 'baisakhi'] },
  { superCategory: 'Sikh', subCategory: 'Guru Nanak Jayanti', keywords: ['guru nanak', 'gurpurab', 'prakash purab'] },
  { superCategory: 'Sikh', subCategory: 'Guru Gobind Singh Jayanti', keywords: ['guru gobind singh'] },

  { superCategory: 'National', subCategory: 'Republic Day', keywords: ['republic day', '26 january', '26th january', 'tricolor'] },
  { superCategory: 'National', subCategory: 'Independence Day', keywords: ['independence day', '15 august', '15th august', 'azadi'] },
  { superCategory: 'National', subCategory: 'Gandhi Jayanti', keywords: ['gandhi jayanti', 'mahatma gandhi', '2 october'] },

  { superCategory: 'Jain & Buddhist', subCategory: 'Mahavir Jayanti', keywords: ['mahavir jayanti', 'mahavir'] },
  { superCategory: 'Jain & Buddhist', subCategory: 'Buddha Purnima', keywords: ['buddha purnima', 'vesak', 'buddha'] },

  { superCategory: 'Parsi & Sindhi', subCategory: 'Parsi New Year', keywords: ['navroz', 'nowruz', 'parsi new year'] },
  { superCategory: 'Parsi & Sindhi', subCategory: 'Cheti Chand', keywords: ['cheti chand', 'jhulelal'] },

  { superCategory: 'Festival Parties', subCategory: 'Diwali', keywords: ['diwali party', 'card party', 'taash party'] },
  { superCategory: 'Festival Parties', subCategory: 'Holi', keywords: ['holi party', 'rain dance', 'color bash'] },
  { superCategory: 'Festival Parties', subCategory: 'Navratri Garba', keywords: ['garba night', 'dandiya night', 'navratri'] },
  { superCategory: 'Festival Parties', subCategory: 'Christmas', keywords: ['christmas party', 'holiday gala', 'xmas bash'] },
  { superCategory: 'Festival Parties', subCategory: 'New Year', keywords: ['new year party', 'nye party', 'midnight party'] },
];

export function classifyTemplateContent(
  ocrText: string,
  filename: string
): {
  primarySuperCategory: string;
  primarySubCategory: string;
  extraCategories: string[];
  allMatches: CategoryMatch[];
} {
  const haystack = `${filename.replace(/[_.-]+/g, ' ')} ${ocrText}`
    .toLowerCase()
    .replace(/\s+/g, ' ');

  const scores: CategoryMatch[] = [];

  for (const rule of CLASSIFICATION_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (haystack.includes(kw)) {
        // Longer exact phrases score significantly higher than short generic words
        score += kw.length >= 10 ? 5 : kw.length >= 6 ? 3 : 2;
      }
    }
    if (score > 0) {
      scores.push({
        superCategory: rule.superCategory,
        subCategory: rule.subCategory,
        score,
      });
    }
  }

  scores.sort((a, b) => b.score - a.score);

  if (scores.length === 0) {
    return {
      primarySuperCategory: 'Festival Parties',
      primarySubCategory: 'General',
      extraCategories: [],
      allMatches: [],
    };
  }

  const primary = scores[0]!;
  const related = new Set<string>();

  // Include all secondary sub-categories and super-categories that also strongly fit
  for (const match of scores.slice(1)) {
    if (match.score >= 2 && related.size < 6) {
      related.add(match.subCategory);
      if (match.superCategory !== primary.superCategory) {
        related.add(match.superCategory);
      }
    }
  }

  // Helpful cross-category pairings (e.g. Griha Pravesh also fits Housewarming / New Home)
  const hay = haystack;
  if (hay.includes('new home') || hay.includes('housewarming') || hay.includes('griha pravesh')) {
    related.add('Griha Pravesh');
    related.add('Religious & Family');
  }
  if (hay.includes('party') && ['Diwali', 'Holi', 'Christmas', 'New Year', 'Navratri Garba'].includes(primary.subCategory)) {
    related.add('Festival Parties');
  }
  if (hay.includes('wedding') && primary.superCategory === 'Wedding' && primary.subCategory !== 'Wedding Ceremony') {
    related.add('Wedding Ceremony');
  }

  // Keep primary out of extraCategories list
  related.delete(primary.subCategory);

  return {
    primarySuperCategory: primary.superCategory,
    primarySubCategory: primary.subCategory,
    extraCategories: Array.from(related),
    allMatches: scores.slice(0, 6),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function median(nums: number[]): number {
  if (nums.length === 0) return 255;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return ((sorted[mid - 1] ?? 255) + (sorted[mid] ?? 255)) / 2;
  }
  return sorted[mid] ?? 255;
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
}

function boxesOverlap(
  a: { x0: number; y0: number; x1: number; y1: number },
  b: { x0: number; y0: number; x1: number; y1: number },
  threshold = 0.32
): boolean {
  const ix0 = Math.max(a.x0, b.x0);
  const iy0 = Math.max(a.y0, b.y0);
  const ix1 = Math.min(a.x1, b.x1);
  const iy1 = Math.min(a.y1, b.y1);
  if (ix1 <= ix0 || iy1 <= iy0) return false;
  const inter = (ix1 - ix0) * (iy1 - iy0);
  const areaA = Math.max(1, (a.x1 - a.x0) * (a.y1 - a.y0));
  const areaB = Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0));
  return inter / Math.min(areaA, areaB) >= threshold;
}

/**
 * Builds two OCR-friendly canvases using a fast integral-image local adaptive threshold:
 * 1) `adaptive`: sharp black-on-white text regardless of gradients, dark arches, or colored ink
 * 2) `dilated`: 1px thickened strokes so ultra-thin cursive hairlines (Pinyon Script, Great Vibes, etc.) stay solid
 */
function buildAdaptiveCursiveCanvases(
  srcCanvas: HTMLCanvasElement,
  srcData: Uint8ClampedArray,
  w: number,
  h: number
): { adaptive: HTMLCanvasElement; dilated: HTMLCanvasElement; lightOnDark: HTMLCanvasElement } {
  const n = w * h;
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    lum[i] =
      (srcData[p] ?? 255) * 0.299 +
      (srcData[p + 1] ?? 255) * 0.587 +
      (srcData[p + 2] ?? 255) * 0.114;
  }

  // Summed-area table (integral image) for O(1) local mean luminance
  const stride = w + 1;
  const sat = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const rowOff = (y + 1) * stride;
    const prevOff = y * stride;
    const lumOff = y * w;
    for (let x = 0; x < w; x++) {
      rowSum += lum[lumOff + x] ?? 255;
      sat[rowOff + x + 1] = (sat[prevOff + x + 1] ?? 0) + rowSum;
    }
  }

  const radius = Math.max(18, Math.round(Math.min(w, h) * 0.032));
  const darkInkMask = new Uint8Array(n);
  const lightInkMask = new Uint8Array(n);

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    const r0 = y0 * stride;
    const r1 = (y1 + 1) * stride;
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        (sat[r1 + x1 + 1] ?? 0) -
        (sat[r0 + x1 + 1] ?? 0) -
        (sat[r1 + x0] ?? 0) +
        (sat[r0 + x0] ?? 0);
      const mean = sum / area;
      const v = lum[y * w + x] ?? 255;

      // Capture dark text on light local backgrounds (including very thin colored script!)
      if (v < mean - 11) {
        darkInkMask[y * w + x] = 1;
      }
      // Capture light/gold/white text on dark local arches/panels
      if (v > mean + 14) {
        lightInkMask[y * w + x] = 1;
      }
    }
  }

  const makeCanvasFromMask = (mask: Uint8Array): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return srcCanvas;
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let i = 0; i < n; i++) {
      const val = mask[i] ? 12 : 255;
      const p = i * 4;
      d[p] = val;
      d[p + 1] = val;
      d[p + 2] = val;
      d[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  };

  // 1px cross dilation joins broken hairline loops in cursive/calligraphy script fonts
  const dilatedMask = new Uint8Array(n);
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const i = row + x;
      if (
        darkInkMask[i] ||
        darkInkMask[i - 1] ||
        darkInkMask[i + 1] ||
        darkInkMask[i - w] ||
        darkInkMask[i + w]
      ) {
        dilatedMask[i] = 1;
      }
    }
  }

  return {
    adaptive: makeCanvasFromMask(darkInkMask),
    dilated: makeCanvasFromMask(dilatedMask),
    lightOnDark: makeCanvasFromMask(lightInkMask),
  };
}

function sampleRegionColors(
  data: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): { bg: string; fg: string; inkRatio: number; bgVariance: number } {
  const pad = 6;
  const rx0 = Math.max(0, Math.floor(x0 - pad));
  const ry0 = Math.max(0, Math.floor(y0 - pad));
  const rx1 = Math.min(imgW - 1, Math.ceil(x1 + pad));
  const ry1 = Math.min(imgH - 1, Math.ceil(y1 + pad));

  const bgR: number[] = [];
  const bgG: number[] = [];
  const bgB: number[] = [];
  const pushPx = (x: number, y: number) => {
    const idx = (y * imgW + x) * 4;
    if ((data[idx + 3] ?? 0) < 40) return;
    bgR.push(data[idx] ?? 255);
    bgG.push(data[idx + 1] ?? 255);
    bgB.push(data[idx + 2] ?? 255);
  };
  for (let x = rx0; x <= rx1; x += 2) {
    pushPx(x, ry0);
    pushPx(x, ry1);
  }
  for (let y = ry0; y <= ry1; y += 2) {
    pushPx(rx0, y);
    pushPx(rx1, y);
  }
  const mR = median(bgR);
  const mG = median(bgG);
  const mB = median(bgB);

  let diffSum = 0;
  for (let i = 0; i < bgR.length; i++) {
    diffSum += colorDist(bgR[i] ?? mR, bgG[i] ?? mG, bgB[i] ?? mB, mR, mG, mB);
  }
  const bgVariance = bgR.length > 0 ? diffSum / bgR.length : 0;

  const candidates: Array<{ r: number; g: number; b: number; d: number }> = [];
  let totalInterior = 0;
  let inkPixels = 0;
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(imgH - 1, Math.ceil(y1)); y += 2) {
    for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(imgW - 1, Math.ceil(x1)); x += 2) {
      const idx = (y * imgW + x) * 4;
      if ((data[idx + 3] ?? 0) < 80) continue;
      totalInterior++;
      const r = data[idx] ?? mR;
      const g = data[idx + 1] ?? mG;
      const b = data[idx + 2] ?? mB;
      const d = colorDist(r, g, b, mR, mG, mB);
      if (d > 28) {
        inkPixels++;
        candidates.push({ r, g, b, d });
      }
    }
  }
  candidates.sort((a, b) => b.d - a.d);
  const top = candidates.slice(0, Math.max(1, Math.ceil(candidates.length * 0.25)));
  const fgR = top.length ? top.reduce((s, c) => s + c.r, 0) / top.length : mR > 128 ? 20 : 245;
  const fgG = top.length ? top.reduce((s, c) => s + c.g, 0) / top.length : mG > 128 ? 24 : 245;
  const fgB = top.length ? top.reduce((s, c) => s + c.b, 0) / top.length : mB > 128 ? 38 : 245;

  return {
    bg: rgbToHex(mR, mG, mB),
    fg: rgbToHex(fgR, fgG, fgB),
    inkRatio: totalInterior > 0 ? inkPixels / totalInterior : 0.2,
    bgVariance,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

export async function autoAnalyzeTemplateImage(
  imageUrl: string,
  filename: string,
  onProgress?: (label: string, progress: number) => void
): Promise<AutoAnalyzedTemplate> {
  onProgress?.('Reading image dimensions...', 8);
  const img = await loadImage(imageUrl);
  const natW = img.naturalWidth || 1080;
  const natH = img.naturalHeight || 1080;

  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const workW = Math.max(1, Math.round(natW * scale));
  const workH = Math.max(1, Math.round(natH * scale));

  const off = document.createElement('canvas');
  off.width = workW;
  off.height = workH;
  const ctx = off.getContext('2d', { willReadFrequently: true });

  const cleanFileTitle =
    filename
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Untitled Template';

  if (!ctx) {
    const cls = classifyTemplateContent('', filename);
    return {
      suggestedTitle: cleanFileTitle,
      ...cls,
      detectedText: '',
      lineCount: 0,
      width: natW,
      height: natH,
      designJson: JSON.stringify(
        {
          version: '1.0.0',
          dimensions: { width: natW, height: natH },
          background: { type: 'image', value: imageUrl },
          primarySuperCategory: cls.primarySuperCategory,
          primarySubCategory: cls.primarySubCategory,
          extraCategories: cls.extraCategories,
          objects: [],
        },
        null,
        2
      ),
    };
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, workW, workH);
  ctx.drawImage(img, 0, 0, workW, workH);
  const imgData = ctx.getImageData(0, 0, workW, workH).data;
  const mask = buildTextMaskFromImage(imgData, workW, workH);
  onProgress?.('Segmenting text lines with pure code...', 45);
  const bands = segmentLineBandsFromMask(mask, workW, workH, false);

  const sx = natW / workW;
  const sy = natH / workH;
  const objects: Array<Record<string, unknown>> = [];
  const linesText: string[] = [];
  let biggestHeading = { text: '', height: 0 };
  let idx = 0;

  const fallbackFonts = [
    { family: 'Cormorant Garamond', weight: '400', style: 'normal' },
    { family: 'Manrope', weight: '400', style: 'normal' },
    { family: 'Cinzel', weight: '400', style: 'normal' },
  ];

  for (let i = 0; i < bands.length; i++) {
    const band = bands[i]!;
    onProgress?.(
      `Analyzing line ${i + 1} of ${bands.length} (pure code)...`,
      45 + Math.round(((i + 1) / Math.max(1, bands.length)) * 45)
    );
    const { x0, y0, x1, y1 } = band;
    const bw = x1 - x0;
    const bh = y1 - y0;
    const { bg, fg, inkRatio, bgVariance } = sampleRegionColors(
      imgData,
      workW,
      workH,
      x0,
      y0,
      x1,
      y1
    );
    if (bgVariance > 48 || inkRatio < 0.02 || inkRatio > 0.68) continue;

    const isHeading = bh * sy >= natH * 0.032;
    const fallbackLabel = isHeading ? `Heading ${idx + 1}` : `Text line ${idx + 1}`;
    const ocr = recognizeLineByGlyphMatching(
      mask,
      workW,
      band,
      fallbackFonts,
      fallbackLabel
    );
    const text = ocr.text;
    linesText.push(text);
    if (bh > biggestHeading.height && text.length >= 3 && text.length <= 42) {
      biggestHeading = { text, height: bh };
    }

    const padX = Math.max(5, bh * 0.2);
    const padY = Math.max(4, bh * 0.16);
    const maskLeft = Math.max(0, Math.round((x0 - padX) * sx));
    const maskTop = Math.max(0, Math.round((y0 - padY) * sy));
    const maskWidth = Math.min(natW - maskLeft, Math.round((bw + padX * 2) * sx));
    const maskHeight = Math.min(natH - maskTop, Math.round((bh + padY * 2) * sy));

    const centerX = (x0 + x1) / 2;
    const textAlign: 'left' | 'center' | 'right' =
      Math.abs(centerX - workW / 2) < workW * 0.16
        ? 'center'
        : centerX < workW * 0.45
          ? 'left'
          : 'right';

    const looksLikeScript = ocr.isConnectedScript;
    const fontSize = Math.max(
      12,
      Math.min(200, Math.round(bh * sy * (looksLikeScript ? 1.0 : 0.85)))
    );

    const idNum = idx++;
    objects.push({
      id: `ocr-mask-${idNum}`,
      type: 'shape',
      left: maskLeft,
      top: maskTop,
      width: maskWidth,
      height: maskHeight,
      fill: bg,
      rx: 4,
      ry: 4,
      permissions: { move: false, resize: false, rotate: false, delete: false },
    });
    objects.push({
      id: `ocr-text-${idNum}`,
      type: 'textbox',
      text,
      left: maskLeft,
      top: Math.round(y0 * sy),
      width: Math.max(60, maskWidth),
      height: Math.round(bh * sy),
      angle: 0,
      visible: true,
      fontFamily: looksLikeScript
        ? 'Pinyon Script'
        : fontSize >= natH * 0.04
          ? 'Cormorant Garamond'
          : 'Manrope',
      fontSize,
      fontWeight: looksLikeScript ? '400' : inkRatio > 0.36 ? '700' : '400',
      textAlign,
      fill: fg,
      permissions: {
        editText: true,
        changeFont: true,
        changeFontSize: true,
        changeColor: true,
        move: true,
        resize: true,
        rotate: true,
        delete: true,
      },
    });
  }

  const detectedText = linesText.join(' ');
  const cls = classifyTemplateContent(detectedText, filename);
  const suggestedTitle =
    cleanFileTitle && cleanFileTitle.length >= 3 && !/^(img|image|screenshot|photo|design|untitled)/i.test(cleanFileTitle)
      ? cleanFileTitle
      : biggestHeading.text || cleanFileTitle;

  const designJson = JSON.stringify(
    {
      version: '1.0.0',
      autoAnalyzed: true,
      dimensions: { width: natW, height: natH },
      background: { type: 'image', value: imageUrl },
      primarySuperCategory: cls.primarySuperCategory,
      primarySubCategory: cls.primarySubCategory,
      extraCategories: cls.extraCategories,
      detectedText: detectedText.slice(0, 600),
      objects,
    },
    null,
    2
  );

  onProgress?.(
    `Ready! Matched ${cls.primarySuperCategory} › ${cls.primarySubCategory} + ${linesText.length} editable text lines.`,
    100
  );

  return {
    suggestedTitle,
    ...cls,
    detectedText,
    lineCount: linesText.length,
    designJson,
    width: natW,
    height: natH,
  };
}

/**
 * Pure-code (NO AI) Canvas 2D ink-aware text eraser & background reconstructor.
 * For each region with eraseBg=true, detects letter strokes relative to the local
 * border ring color, dilates 2px to catch anti-aliased halos, then fills erased pixels
 * via iterative 8-neighbor diffusion from surrounding background pixels so gradients,
 * cream waves, and nearby flowers stay clean with ZERO rectangular patches.
 */
export function buildCleanBackgroundCanvas(
  img: HTMLImageElement,
  natW: number,
  natH: number,
  regions: Array<{ x0: number; y0: number; x1: number; y1: number; eraseBg: boolean }>
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = natW;
  c.height = natH;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return c;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, natW, natH);
  ctx.drawImage(img, 0, 0, natW, natH);

  const active = regions.filter((r) => r.eraseBg);
  if (active.length === 0) return c;

  const imgData = ctx.getImageData(0, 0, natW, natH);
  const d = imgData.data;

  // Keep a clean copy to sample untouched border references
  const orig = new Uint8ClampedArray(d);

  for (const reg of active) {
    const pad = Math.max(6, Math.round((reg.y1 - reg.y0) * 0.14));
    const rx0 = Math.max(0, Math.floor(reg.x0 - pad));
    const ry0 = Math.max(0, Math.floor(reg.y0 - pad));
    const rx1 = Math.min(natW - 1, Math.ceil(reg.x1 + pad));
    const ry1 = Math.min(natH - 1, Math.ceil(reg.y1 + pad));
    const rw = rx1 - rx0 + 1;
    const rh = ry1 - ry0 + 1;
    if (rw < 4 || rh < 4) continue;

    // Sample outer ring pixels (just outside the region box) for baseline local bg color
    const borderR: number[] = [];
    const borderG: number[] = [];
    const borderB: number[] = [];
    const sampleRing = (x: number, y: number) => {
      const cx = Math.max(0, Math.min(natW - 1, x));
      const cy = Math.max(0, Math.min(natH - 1, y));
      const p = (cy * natW + cx) * 4;
      borderR.push(orig[p] ?? 255);
      borderG.push(orig[p + 1] ?? 255);
      borderB.push(orig[p + 2] ?? 255);
    };
    const step = Math.max(1, Math.floor(rw / 60));
    for (let x = rx0; x <= rx1; x += step) {
      sampleRing(x, ry0);
      sampleRing(x, ry1);
    }
    const vStep = Math.max(1, Math.floor(rh / 40));
    for (let y = ry0; y <= ry1; y += vStep) {
      sampleRing(rx0, y);
      sampleRing(rx1, y);
    }
    const mR = median(borderR);
    const mG = median(borderG);
    const mB = median(borderB);

    // Local ink mask inside padded region (keeps border itself untouched so gradients anchor!)
    const n = rw * rh;
    const eraseMask = new Uint8Array(n);
    let localMaxDist = 0;

    // Per-row left/right edge blend handles soft horizontal/vertical gradients smoothly
    const rowLeftR = new Float32Array(rh);
    const rowLeftG = new Float32Array(rh);
    const rowLeftB = new Float32Array(rh);
    const rowRightR = new Float32Array(rh);
    const rowRightG = new Float32Array(rh);
    const rowRightB = new Float32Array(rh);
    for (let y = 0; y < rh; y++) {
      const gy = ry0 + y;
      const pL = (gy * natW + rx0) * 4;
      const pR = (gy * natW + rx1) * 4;
      rowLeftR[y] = orig[pL] ?? mR;
      rowLeftG[y] = orig[pL + 1] ?? mG;
      rowLeftB[y] = orig[pL + 2] ?? mB;
      rowRightR[y] = orig[pR] ?? mR;
      rowRightG[y] = orig[pR + 1] ?? mG;
      rowRightB[y] = orig[pR + 2] ?? mB;
    }

    for (let y = 1; y < rh - 1; y++) {
      const gy = ry0 + y;
      for (let x = 1; x < rw - 1; x++) {
        const gx = rx0 + x;
        const p = (gy * natW + gx) * 4;
        const r = orig[p] ?? mR;
        const g = orig[p + 1] ?? mG;
        const b = orig[p + 2] ?? mB;

        const tx = x / Math.max(1, rw - 1);
        const bgR = (rowLeftR[y] ?? mR) * (1 - tx) + (rowRightR[y] ?? mR) * tx;
        const bgG = (rowLeftG[y] ?? mG) * (1 - tx) + (rowRightG[y] ?? mG) * tx;
        const bgB = (rowLeftB[y] ?? mB) * (1 - tx) + (rowRightB[y] ?? mB) * tx;

        const distMed = colorDist(r, g, b, mR, mG, mB);
        const distRow = colorDist(r, g, b, bgR, bgG, bgB);
        const d = Math.min(distMed, distRow);
        // Track strongest local contrast (letter ink vs pastel bg) to avoid touching faint flowers
        if (d > localMaxDist) localMaxDist = d;
      }
    }
    const eraseThreshold = Math.max(22, Math.min(62, localMaxDist * 0.34));
    for (let y = 1; y < rh - 1; y++) {
      const gy = ry0 + y;
      for (let x = 1; x < rw - 1; x++) {
        const gx = rx0 + x;
        const p = (gy * natW + gx) * 4;
        const r = orig[p] ?? mR;
        const g = orig[p + 1] ?? mG;
        const b = orig[p + 2] ?? mB;

        const tx = x / Math.max(1, rw - 1);
        const bgR = (rowLeftR[y] ?? mR) * (1 - tx) + (rowRightR[y] ?? mR) * tx;
        const bgG = (rowLeftG[y] ?? mG) * (1 - tx) + (rowRightG[y] ?? mG) * tx;
        const bgB = (rowLeftB[y] ?? mB) * (1 - tx) + (rowRightB[y] ?? mB) * tx;

        const distMed = colorDist(r, g, b, mR, mG, mB);
        const distRow = colorDist(r, g, b, bgR, bgG, bgB);
        // Only erase crisp text strokes clearly stronger than faint background petals
        if (Math.min(distMed, distRow) > eraseThreshold) {
          eraseMask[y * rw + x] = 1;
        }
      }
    }

    // 2-pass dilation to erase subtle anti-aliased edge halos around thin strokes
    let currMask = eraseMask;
    for (let pass = 0; pass < 2; pass++) {
      const nextMask = new Uint8Array(currMask);
      for (let y = 1; y < rh - 1; y++) {
        const row = y * rw;
        for (let x = 1; x < rw - 1; x++) {
          const i = row + x;
          if (
            currMask[i] ||
            currMask[i - 1] ||
            currMask[i + 1] ||
            currMask[i - rw] ||
            currMask[i + rw]
          ) {
            nextMask[i] = 1;
          }
        }
      }
      currMask = nextMask;
    }

    // Track known pixels (0 = masked/to-fill, 1 = known background)
    const known = new Uint8Array(n);
    const bufR = new Float32Array(n);
    const bufG = new Float32Array(n);
    const bufB = new Float32Array(n);

    for (let y = 0; y < rh; y++) {
      const gy = ry0 + y;
      for (let x = 0; x < rw; x++) {
        const i = y * rw + x;
        const p = (gy * natW + (rx0 + x)) * 4;
        if (currMask[i]) {
          known[i] = 0;
          bufR[i] = mR;
          bufG[i] = mG;
          bufB[i] = mB;
        } else {
          known[i] = 1;
          bufR[i] = orig[p] ?? mR;
          bufG[i] = orig[p + 1] ?? mG;
          bufB[i] = orig[p + 2] ?? mB;
        }
      }
    }

    // Iterative inward 8-neighbor diffusion (fast pure-code harmonic inpainting)
    const maxPasses = Math.min(28, Math.max(10, Math.round(rh * 0.45)));
    for (let iter = 0; iter < maxPasses; iter++) {
      let remaining = 0;
      const toFill: Array<{ idx: number; r: number; g: number; b: number }> = [];
      for (let y = 1; y < rh - 1; y++) {
        const row = y * rw;
        for (let x = 1; x < rw - 1; x++) {
          const i = row + x;
          if (known[i]) continue;
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          let wSum = 0;

          const nbrs = [
            { off: -1, wt: 1.0 },
            { off: 1, wt: 1.0 },
            { off: -rw, wt: 1.0 },
            { off: rw, wt: 1.0 },
            { off: -rw - 1, wt: 0.7 },
            { off: -rw + 1, wt: 0.7 },
            { off: rw - 1, wt: 0.7 },
            { off: rw + 1, wt: 0.7 },
          ];
          for (const nb of nbrs) {
            const ni = i + nb.off;
            if (known[ni]) {
              sumR += (bufR[ni] ?? mR) * nb.wt;
              sumG += (bufG[ni] ?? mG) * nb.wt;
              sumB += (bufB[ni] ?? mB) * nb.wt;
              wSum += nb.wt;
            }
          }
          if (wSum > 0) {
            toFill.push({ idx: i, r: sumR / wSum, g: sumG / wSum, b: sumB / wSum });
          } else {
            remaining++;
          }
        }
      }
      if (toFill.length === 0) break;
      for (const f of toFill) {
        bufR[f.idx] = f.r;
        bufG[f.idx] = f.g;
        bufB[f.idx] = f.b;
        known[f.idx] = 1;
      }
      if (remaining === 0 && iter >= 4) break;
    }

    // Write smooth reconstructed background back onto canvas
    for (let y = 1; y < rh - 1; y++) {
      const gy = ry0 + y;
      for (let x = 1; x < rw - 1; x++) {
        const i = y * rw + x;
        if (!currMask[i]) continue;
        const p = (gy * natW + (rx0 + x)) * 4;
        d[p] = Math.max(0, Math.min(255, Math.round(bufR[i] ?? mR)));
        d[p + 1] = Math.max(0, Math.min(255, Math.round(bufG[i] ?? mG)));
        d[p + 2] = Math.max(0, Math.min(255, Math.round(bufB[i] ?? mB)));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return c;
}

/**
 * Renders the clean background canvas + editable text layers into a final composed PNG Blob
 * for use as the template card thumbnail (`previewUrl`).
 */
export interface OrdinalTextRun {
  text: string;
  sup: boolean;
}

const ORDINAL_SUFFIX_RE = /(\d+)(st|nd|rd|th)(?![a-zA-Z])/gi;

/**
 * Splits text into normal runs and raised ordinal suffix runs (1st, 2nd, 3rd, 4th, 31st...).
 */
export function splitOrdinalRuns(text: string, enabled = true): OrdinalTextRun[] {
  if (!enabled || !text) return [{ text, sup: false }];
  const runs: OrdinalTextRun[] = [];
  let lastIndex = 0;
  ORDINAL_SUFFIX_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ORDINAL_SUFFIX_RE.exec(text)) !== null) {
    const numEnd = match.index + match[1]!.length;
    if (numEnd > lastIndex) {
      runs.push({ text: text.slice(lastIndex, numEnd), sup: false });
    }
    runs.push({ text: match[2]!, sup: true });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    runs.push({ text: text.slice(lastIndex), sup: false });
  }
  return runs.length > 0 ? runs : [{ text, sup: false }];
}

export interface ResolvedTextSegment {
  text: string;
  sup: boolean;
  fontFamily: string;
  fontWeight: string;
  fontStyle: 'normal' | 'italic';
  fill: string;
  underline: boolean;
}

export type TextStylePatch = Partial<
  Pick<TextStyleRun, 'fontFamily' | 'fontWeight' | 'fontStyle' | 'fill' | 'underline'>
>;

/**
 * Merges a style patch onto [start, end) while preserving existing styles on other characters.
 */
export function applyStyleToRange(
  existing: TextStyleRun[] | undefined,
  start: number,
  end: number,
  patch: TextStylePatch
): TextStyleRun[] {
  const s = Math.max(0, start);
  const e = Math.max(s, end);
  if (e <= s) return existing ? [...existing] : [];

  const result: TextStyleRun[] = [];
  for (const run of existing ?? []) {
    if (run.end <= s || run.start >= e) {
      result.push({ ...run });
    } else {
      if (run.start < s) result.push({ ...run, end: s });
      const midStart = Math.max(run.start, s);
      const midEnd = Math.min(run.end, e);
      if (midEnd > midStart) {
        result.push({ ...run, start: midStart, end: midEnd, ...patch });
      }
      if (run.end > e) result.push({ ...run, start: e });
    }
  }

  // Fill gaps inside [s, e) that had no existing run
  const covered = result
    .filter((r) => r.end > s && r.start < e)
    .sort((a, b) => a.start - b.start);
  let cursor = s;
  for (const r of covered) {
    if (r.start > cursor) {
      result.push({ start: cursor, end: r.start, ...patch });
    }
    cursor = Math.max(cursor, r.end);
  }
  if (cursor < e) {
    result.push({ start: cursor, end: e, ...patch });
  }

  result.sort((a, b) => a.start - b.start || a.end - b.end);

  // Merge adjacent runs with identical style attributes
  const merged: TextStyleRun[] = [];
  for (const run of result) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.end === run.start &&
      prev.fontFamily === run.fontFamily &&
      prev.fontWeight === run.fontWeight &&
      prev.fontStyle === run.fontStyle &&
      prev.fill === run.fill &&
      prev.underline === run.underline
    ) {
      prev.end = run.end;
    } else {
      merged.push(run);
    }
  }
  return merged;
}

/**
 * Adjusts per-character style run indices when the user edits plain text.
 */
export function shiftStyleRunsOnEdit(
  runs: TextStyleRun[] | undefined,
  oldText: string,
  newText: string
): TextStyleRun[] {
  if (!runs || runs.length === 0 || oldText === newText) return runs ? [...runs] : [];
  let prefix = 0;
  const minLen = Math.min(oldText.length, newText.length);
  while (prefix < minLen && oldText[prefix] === newText[prefix]) prefix++;
  let oldSuffix = oldText.length;
  let newSuffix = newText.length;
  while (
    oldSuffix > prefix &&
    newSuffix > prefix &&
    oldText[oldSuffix - 1] === newText[newSuffix - 1]
  ) {
    oldSuffix--;
    newSuffix--;
  }
  const delta = newSuffix - oldSuffix;
  const shifted: TextStyleRun[] = [];
  for (const r of runs) {
    let start = r.start;
    let end = r.end;
    if (end <= prefix) {
      // entirely before edit
    } else if (start >= oldSuffix) {
      start += delta;
      end += delta;
    } else {
      if (start > prefix) start = prefix;
      if (end >= oldSuffix) {
        end += delta;
      } else {
        end = Math.min(end, newSuffix);
      }
    }
    start = Math.max(0, Math.min(newText.length, start));
    end = Math.max(0, Math.min(newText.length, end));
    if (end > start) {
      shifted.push({ ...r, start, end });
    }
  }
  return shifted;
}

/**
 * Resolves a layer's text into lines of fully styled segments (combining base style,
 * per-range `styleRuns`, optional `uppercase`, and ordinal superscript flags).
 */
export function resolveStyledTextLines(
  text: string,
  base: {
    fontFamily: string;
    fontWeight: string;
    fontStyle: 'normal' | 'italic';
    fill: string;
    underline?: boolean;
    uppercase?: boolean;
    superscriptOrdinals?: boolean;
  },
  styleRuns?: TextStyleRun[]
): ResolvedTextSegment[][] {
  const safeRuns = styleRuns ?? [];
  const useSup = base.superscriptOrdinals !== false;
  const supFlags = new Array<boolean>(text.length).fill(false);

  if (useSup && text.length > 0) {
    ORDINAL_SUFFIX_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = ORDINAL_SUFFIX_RE.exec(text)) !== null) {
      const supStart = match.index + match[1]!.length;
      const supEnd = match.index + match[0].length;
      for (let i = supStart; i < supEnd; i++) supFlags[i] = true;
    }
  }

  // Split text into line slices preserving exact character offsets
  const lines: ResolvedTextSegment[][] = [];
  let lineStart = 0;
  for (let i = 0; i <= text.length; i++) {
    if (i < text.length && text[i] !== '\n') continue;
    const lineEnd = i;
    const segs: ResolvedTextSegment[] = [];

    if (lineEnd > lineStart) {
      // Collect split boundaries within [lineStart, lineEnd)
      const bounds = new Set<number>([lineStart, lineEnd]);
      for (const r of safeRuns) {
        if (r.start > lineStart && r.start < lineEnd) bounds.add(r.start);
        if (r.end > lineStart && r.end < lineEnd) bounds.add(r.end);
      }
      for (let k = lineStart + 1; k < lineEnd; k++) {
        if (supFlags[k] !== supFlags[k - 1]) bounds.add(k);
      }
      const sorted = Array.from(bounds).sort((a, b) => a - b);

      for (let b = 0; b < sorted.length - 1; b++) {
        const a = sorted[b]!;
        const c = sorted[b + 1]!;
        if (c <= a) continue;
        let fontFamily = base.fontFamily;
        let fontWeight = base.fontWeight;
        let fontStyle: 'normal' | 'italic' = base.fontStyle;
        let fill = base.fill;
        let underline = Boolean(base.underline);
        for (const r of safeRuns) {
          if (r.start <= a && r.end >= c) {
            if (r.fontFamily !== undefined) fontFamily = r.fontFamily;
            if (r.fontWeight !== undefined) fontWeight = r.fontWeight;
            if (r.fontStyle !== undefined) fontStyle = r.fontStyle;
            if (r.fill !== undefined) fill = r.fill;
            if (r.underline !== undefined) underline = r.underline;
          }
        }
        const slice = text.slice(a, c);
        segs.push({
          text: base.uppercase ? slice.toUpperCase() : slice,
          sup: Boolean(supFlags[a]),
          fontFamily,
          fontWeight,
          fontStyle,
          fill,
          underline,
        });
      }
    }

    lines.push(segs);
    lineStart = i + 1;
  }

  return lines;
}

export async function renderComposedPreviewBlob(
  bgCanvas: HTMLCanvasElement,
  layers: WizardTextLayer[]
): Promise<Blob | null> {
  const c = document.createElement('canvas');
  c.width = bgCanvas.width;
  c.height = bgCanvas.height;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(bgCanvas, 0, 0);

  for (const layer of layers) {
    if (!layer.text.trim()) continue;
    ctx.save();
    const size = Math.max(8, layer.fontSize);
    const supSize = Math.max(6, size * 0.5);
    const supGap = size * 0.03;

    ctx.globalAlpha = layer.opacity !== undefined ? Math.max(0.05, Math.min(1, layer.opacity)) : 1;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const styledLines = resolveStyledTextLines(
      layer.text,
      {
        fontFamily: layer.fontFamily,
        fontWeight: layer.fontWeight || '400',
        fontStyle: layer.fontStyle || 'normal',
        fill: layer.fill || '#111827',
        underline: layer.underline,
        uppercase: layer.uppercase,
        superscriptOrdinals: layer.superscriptOrdinals,
      },
      layer.styleRuns
    );
    const lineHeight = size * 1.15;
    const anchorX =
      layer.textAlign === 'left'
        ? layer.left
        : layer.textAlign === 'right'
          ? layer.left + layer.width
          : layer.left + layer.width / 2;

    if (layer.letterSpacing && 'letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${layer.letterSpacing}px`;
    }

    // Wrap styled segments at word boundaries when manualWidth is set so saved PNG matches Step 2 & Step 3!
    const measureSegWidth = (seg: (typeof styledLines)[number][number]) => {
      const px = seg.sup ? supSize : size;
      ctx.font = `${seg.fontStyle} ${seg.fontWeight} ${px}px "${seg.fontFamily}", sans-serif`;
      return ctx.measureText(seg.text).width + (seg.sup ? supGap : 0);
    };

    const finalLines: typeof styledLines = [];
    if (layer.manualWidth && layer.width > 40) {
      const maxW = layer.width;
      for (const segs of styledLines) {
        if (segs.length === 0) {
          finalLines.push([]);
          continue;
        }
        // Tokenize segments into whitespace / word tokens preserving exact style per token
        const tokens: Array<(typeof segs)[number] & { isSpace: boolean }> = [];
        for (const seg of segs) {
          const parts = seg.text.match(/(\s+|\S+)/g) ?? [];
          for (const part of parts) {
            tokens.push({ ...seg, text: part, isSpace: /^\s+$/.test(part) });
          }
        }
        let curLine: typeof segs = [];
        let curW = 0;
        for (const tok of tokens) {
          const tw = measureSegWidth(tok);
          if (curLine.length > 0 && !tok.isSpace && curW + tw > maxW + 1) {
            while (curLine.length > 0 && /^\s+$/.test(curLine[curLine.length - 1]!.text)) {
              curLine.pop();
            }
            finalLines.push(curLine);
            curLine = [{ text: tok.text, sup: tok.sup, fontFamily: tok.fontFamily, fontWeight: tok.fontWeight, fontStyle: tok.fontStyle, fill: tok.fill, underline: tok.underline }];
            curW = tw;
          } else {
            curLine.push({ text: tok.text, sup: tok.sup, fontFamily: tok.fontFamily, fontWeight: tok.fontWeight, fontStyle: tok.fontStyle, fill: tok.fill, underline: tok.underline });
            curW += tw;
          }
        }
        finalLines.push(curLine);
      }
    } else {
      finalLines.push(...styledLines);
    }

    finalLines.forEach((segs, i) => {
      const y = layer.top + i * lineHeight;

      // Measure total line width so left/center/right alignment matches DOM preview accurately
      let totalW = 0;
      for (const seg of segs) {
        totalW += measureSegWidth(seg);
      }

      const startX =
        layer.textAlign === 'left'
          ? anchorX
          : layer.textAlign === 'right'
            ? anchorX - totalW
            : anchorX - totalW / 2;

      let cursorX = startX;
      for (const seg of segs) {
        const px = seg.sup ? supSize : size;
        if (seg.sup) cursorX += supGap;
        ctx.font = `${seg.fontStyle} ${seg.fontWeight} ${px}px "${seg.fontFamily}", sans-serif`;
        ctx.fillStyle = seg.fill || '#111827';
        const drawY = seg.sup ? y + size * 0.04 : y;
        ctx.fillText(seg.text, cursorX, drawY);
        const w = ctx.measureText(seg.text).width;
        if (seg.underline) {
          ctx.fillRect(cursorX, y + size * 0.96, w, Math.max(1.5, size * 0.055));
        }
        cursorX += w;
      }
    });
    ctx.restore();
  }

  return new Promise((resolve) => c.toBlob((blob) => resolve(blob), 'image/png'));
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

/**
 * Multi-pass pure-code OCR + pure-code Admin font matcher (NO AI).
 * Returns clean editable text layers mapped to real Admin fonts from `/api/admin/fonts`.
 */
export async function analyzeTemplateForWizard(
  imageUrl: string,
  filename: string,
  adminFonts: AdminFontRecord[],
  onProgress?: (label: string, progress: number) => void,
  backgroundImageUrl?: string | null
): Promise<WizardAnalysisResult> {
  onProgress?.('Loading Admin font library...', 5);
  await preloadAdminFonts(adminFonts);

  onProgress?.('Reading image & scanning layout...', 10);
  const img = await loadImage(imageUrl);
  const natW = img.naturalWidth || 1080;
  const natH = img.naturalHeight || 1080;

  const maxSide = 1500;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const workW = Math.max(1, Math.round(natW * scale));
  const workH = Math.max(1, Math.round(natH * scale));

  const off = document.createElement('canvas');
  off.width = workW;
  off.height = workH;
  const ctx = off.getContext('2d', { willReadFrequently: true });

  const cleanFileTitle =
    filename
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Untitled Template';

  if (!ctx) {
    const cls = classifyTemplateContent('', filename);
    return {
      suggestedTitle: cleanFileTitle,
      primarySuperCategory: cls.primarySuperCategory,
      primarySubCategory: cls.primarySubCategory,
      extraCategories: cls.extraCategories,
      detectedText: '',
      width: natW,
      height: natH,
      layers: [],
    };
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, workW, workH);
  ctx.drawImage(img, 0, 0, workW, workH);
  const imgData = ctx.getImageData(0, 0, workW, workH).data;
  // =====================================================================
  // FAST, 100%-ACCURATE PATH: Reference Image − Background Image Diff!
  // Zero flowers, zero noise — isolates 100% of text pixels including thin
  // calligraphy scripts like Pinyon Script ("Dinner Party").
  // =====================================================================
  if (backgroundImageUrl) {
    try {
      const bgImg = await loadImage(backgroundImageUrl);
      onProgress?.('Comparing Reference & Background images...', 18);

      const bgCanvas = document.createElement('canvas');
      bgCanvas.width = workW;
      bgCanvas.height = workH;
      const bgCtx = bgCanvas.getContext('2d', { willReadFrequently: true });
      if (bgCtx) {
        bgCtx.fillStyle = '#ffffff';
        bgCtx.fillRect(0, 0, workW, workH);
        bgCtx.drawImage(bgImg, 0, 0, workW, workH);
        const bgData = bgCtx.getImageData(0, 0, workW, workH).data;

        const n = workW * workH;
        const diffMask = new Uint8Array(n);
        for (let i = 0; i < n; i++) {
          const p = i * 4;
          const d = Math.hypot(
            (imgData[p] ?? 255) - (bgData[p] ?? 255),
            (imgData[p + 1] ?? 255) - (bgData[p + 1] ?? 255),
            (imgData[p + 2] ?? 255) - (bgData[p + 2] ?? 255)
          );
          if (d > 22) diffMask[i] = 1;
        }

        // Remove isolated 1px speckles from JPEG/scaling compression
        const cleanMask = new Uint8Array(n);
        for (let y = 1; y < workH - 1; y++) {
          const row = y * workW;
          for (let x = 1; x < workW - 1; x++) {
            const idx = row + x;
            if (!diffMask[idx]) continue;
            const nb =
              (diffMask[idx - 1] ?? 0) +
              (diffMask[idx + 1] ?? 0) +
              (diffMask[idx - workW] ?? 0) +
              (diffMask[idx + workW] ?? 0);
            if (nb >= 1) cleanMask[idx] = 1;
          }
        }

        // Build row projection to segment every single horizontal text line band cleanly
        const rowCounts = new Int32Array(workH);
        for (let y = 0; y < workH; y++) {
          let sum = 0;
          const row = y * workW;
          for (let x = 0; x < workW; x++) {
            sum += cleanMask[row + x] ?? 0;
          }
          rowCounts[y] = sum;
        }

        const minRowInk = Math.max(3, Math.round(workW * 0.004));
        const rawBands: Array<{ y0: number; y1: number }> = [];
        let inBand = false;
        let bStart = 0;
        let gapRun = 0;
        const maxInternalGap = Math.max(3, Math.round(workH * 0.004));

        for (let y = 0; y < workH; y++) {
          const hasInk = (rowCounts[y] ?? 0) >= minRowInk;
          if (hasInk) {
            if (!inBand) {
              inBand = true;
              bStart = y;
            }
            gapRun = 0;
          } else if (inBand) {
            gapRun++;
            if (gapRun > maxInternalGap) {
              const bEnd = y - gapRun;
              if (bEnd - bStart >= 6) {
                rawBands.push({ y0: bStart, y1: bEnd });
              }
              inBand = false;
              gapRun = 0;
            }
          }
        }
        if (inBand && workH - 1 - bStart >= 6) {
          rawBands.push({ y0: bStart, y1: workH - 1 });
        }

        // Compute tight x0..x1 for each band and filter tiny compression artifacts
        const bands: Array<{ x0: number; y0: number; x1: number; y1: number; inkPixels: number }> = [];
        for (const b of rawBands) {
          let x0 = workW;
          let x1 = 0;
          let inkPixels = 0;
          for (let y = b.y0; y <= b.y1; y++) {
            const row = y * workW;
            for (let x = 0; x < workW; x++) {
              if (cleanMask[row + x]) {
                inkPixels++;
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
              }
            }
          }
          if (x1 - x0 >= 18 && b.y1 - b.y0 >= 8 && inkPixels >= 40) {
            bands.push({ x0, y0: b.y0, x1, y1: b.y1, inkPixels });
          }
        }

        if (bands.length > 0) {
          onProgress?.('Matching Admin fonts & segmenting text (pure code)...', 45);
          const sx = natW / workW;
          const sy = natH / workH;
          const diffLayers: WizardTextLayer[] = [];
          const diffTexts: string[] = [];
          let biggest = { text: '', height: 0 };

          const maxBandH = Math.max(...bands.map((b) => b.y1 - b.y0 + 1));

          for (let i = 0; i < bands.length; i++) {
            const band = bands[i]!;
            const pct = 45 + Math.round(((i + 1) / bands.length) * 48);
            onProgress?.(`Analyzing line ${i + 1} of ${bands.length} (pure code)...`, pct);

            const bw = band.x1 - band.x0 + 1;
            const bh = band.y1 - band.y0 + 1;

            // Sample exact median foreground text color from clean diff mask pixels
            const rs: number[] = [];
            const gs: number[] = [];
            const bs: number[] = [];
            for (let y = band.y0; y <= band.y1; y++) {
              const row = y * workW;
              for (let x = band.x0; x <= band.x1; x++) {
                if (!cleanMask[row + x]) continue;
                const p = (row + x) * 4;
                rs.push(imgData[p] ?? 0);
                gs.push(imgData[p + 1] ?? 0);
                bs.push(imgData[p + 2] ?? 0);
              }
            }
            const fg =
              rs.length > 0
                ? rgbToHex(median(rs), median(gs), median(bs))
                : sampleRegionColors(imgData, workW, workH, band.x0, band.y0, band.x1, band.y1).fg;

            const isHeadingSize = bh * sy >= natH * 0.032 || bh >= maxBandH * 0.85;
            const styleKind: DetectedFontStyleKind = isHeadingSize ? 'serif' : 'sans';
            const fontFamily = isHeadingSize ? 'Playfair Display' : 'Manrope';
            const fontWeight = '400';
            const fontStyle: 'normal' | 'italic' = 'normal';

            const fallbackLabel = isHeadingSize
              ? `Title ${i + 1}`
              : `Text line ${i + 1}`;
            const recognized = recognizeLineByGlyphMatching(
              cleanMask,
              workW,
              band,
              [
                { family: fontFamily, weight: fontWeight, style: fontStyle },
                { family: 'Georgia', weight: '400', style: 'normal' },
                { family: 'Arial', weight: '400', style: 'normal' },
              ],
              fallbackLabel
            );
            const text = recognized.text;

            const natLeft = Math.max(0, Math.round(band.x0 * sx));
            const natTop = Math.max(0, Math.round(band.y0 * sy));
            const natWidth = Math.min(natW - natLeft, Math.max(60, Math.round(bw * sx)));
            const natHeight = Math.max(16, Math.round(bh * sy));

            const centerX = (band.x0 + band.x1) / 2;
            const textAlign: 'left' | 'center' | 'right' =
              Math.abs(centerX - workW / 2) < workW * 0.16
                ? 'center'
                : centerX < workW * 0.45
                  ? 'left'
                  : 'right';

            const fontSize = fitFontSizeToBox(
              text,
              fontFamily,
              fontWeight,
              fontStyle,
              natWidth,
              natHeight,
              false
            );

            if (!recognized.isPlaceholder) diffTexts.push(text);
            if (!recognized.isPlaceholder && bh > biggest.height && text.length >= 3 && text.length <= 42) {
              biggest = { text, height: bh };
            }

            diffLayers.push({
              id: `text-layer-${i + 1}`,
              text,
              left: natLeft,
              top: natTop,
              width: natWidth,
              height: natHeight,
              origBox: {
                x0: Math.round(band.x0 * sx),
                y0: Math.round(band.y0 * sy),
                x1: Math.round(band.x1 * sx),
                y1: Math.round(band.y1 * sy),
              },
              eraseBg: false,
              fontFamily,
              fontSize,
              fontWeight,
              fontStyle,
              textAlign,
              fill: fg,
              confidence: recognized.confidence,
              styleKind,
              matchedFonts: [],
            });
          }

          onProgress?.('Done!', 100);
          const joined = diffTexts.join(' ');
          const cls = classifyTemplateContent(joined, filename);
          const suggestedTitle =
            cleanFileTitle &&
            cleanFileTitle.length >= 3 &&
            !/^(img|image|screenshot|photo|design|untitled)/i.test(cleanFileTitle)
              ? cleanFileTitle
              : biggest.text || cleanFileTitle;

          return {
            suggestedTitle,
            primarySuperCategory: cls.primarySuperCategory,
            primarySubCategory: cls.primarySubCategory,
            extraCategories: cls.extraCategories,
            detectedText: joined,
            width: natW,
            height: natH,
            layers: diffLayers,
          };
        }
      }
    } catch {
      // Fall through cleanly to normal multi-pass OCR if diff load fails
    }
  }

  onProgress?.('Building pure-code ink mask...', 30);
  const textMask = buildTextMaskFromImage(imgData, workW, workH);
  const detectedBands = segmentLineBandsFromMask(textMask, workW, workH, false);

  onProgress?.('Matching similar fonts from Admin library...', 65);
  const sx = natW / workW;
  const sy = natH / workH;
  const layers: WizardTextLayer[] = [];
  const linesText: string[] = [];
  let biggestHeading = { text: '', height: 0 };
  const maxBandH = detectedBands.length
    ? Math.max(...detectedBands.map((b) => b.y1 - b.y0 + 1))
    : 40;

  detectedBands.forEach((band, i) => {
    const { x0, y0, x1, y1 } = band;
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    const { fg, inkRatio, bgVariance } = sampleRegionColors(
      imgData,
      workW,
      workH,
      x0,
      y0,
      x1,
      y1
    );
    if (bgVariance > 62 || inkRatio < 0.015 || inkRatio > 0.72) return;

    const isHeadingSize = bh * sy >= natH * 0.032 || bh >= maxBandH * 0.85;
    const styleKind: DetectedFontStyleKind = isHeadingSize ? 'serif' : 'sans';
    const fontFamily = isHeadingSize ? 'Playfair Display' : 'Manrope';
    const fontWeight = inkRatio > 0.36 ? '700' : '400';
    const fontStyle: 'normal' | 'italic' = 'normal';

    const fallbackLabel = isHeadingSize
      ? `Title ${layers.length + 1}`
      : `Text line ${layers.length + 1}`;
    const recognized = recognizeLineByGlyphMatching(
      textMask,
      workW,
      band,
      [
        { family: fontFamily, weight: fontWeight, style: fontStyle },
        { family: 'Georgia', weight: '400', style: 'normal' },
        { family: 'Arial', weight: '400', style: 'normal' },
      ],
      fallbackLabel
    );
    const text = recognized.text;

    if (!recognized.isPlaceholder) linesText.push(text);
    if (!recognized.isPlaceholder && bh > biggestHeading.height && text.length >= 3 && text.length <= 42) {
      biggestHeading = { text, height: bh };
    }

    const padX = Math.max(12, bw * 0.09);
    const natLeft = Math.max(0, Math.round((x0 - padX) * sx));
    const natTop = Math.max(0, Math.round(y0 * sy));
    const natWidth = Math.min(natW - natLeft, Math.max(96, Math.round((bw + padX * 2) * sx)));
    const natHeight = Math.max(20, Math.round(bh * sy));

    const centerX = (x0 + x1) / 2;
    const textAlign: 'left' | 'center' | 'right' =
      Math.abs(centerX - workW / 2) < workW * 0.16
        ? 'center'
        : centerX < workW * 0.45
          ? 'left'
          : 'right';

    const fontSize = fitFontSizeToBox(
      text,
      fontFamily,
      fontWeight,
      fontStyle,
      natWidth,
      natHeight,
      false
    );

    layers.push({
      id: `text-layer-${i + 1}`,
      text,
      left: natLeft,
      top: natTop,
      width: natWidth,
      height: natHeight,
      origBox: {
        x0: Math.round(x0 * sx),
        y0: Math.round(y0 * sy),
        x1: Math.round(x1 * sx),
        y1: Math.round(y1 * sy),
      },
      eraseBg: bgVariance <= 45,
      fontFamily,
      fontSize,
      fontWeight,
      fontStyle,
      textAlign,
      fill: fg,
      confidence: recognized.confidence,
      styleKind,
      matchedFonts: [],
    });
  });

  const detectedText = linesText.join(' ');
  const cls = classifyTemplateContent(detectedText, filename);
  const suggestedTitle =
    cleanFileTitle &&
    cleanFileTitle.length >= 3 &&
    !/^(img|image|screenshot|photo|design|untitled)/i.test(cleanFileTitle)
      ? cleanFileTitle
      : biggestHeading.text || cleanFileTitle;

  onProgress?.('Done!', 100);

  return {
    suggestedTitle,
    primarySuperCategory: cls.primarySuperCategory,
    primarySubCategory: cls.primarySubCategory,
    extraCategories: cls.extraCategories,
    detectedText,
    width: natW,
    height: natH,
    layers,
  };
}
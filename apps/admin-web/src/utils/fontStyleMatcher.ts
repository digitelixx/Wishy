import { loadRemoteFontPreview } from './parseFontFile';
import { classifyFontStyle, isBestFont } from './fontCatalogMeta';

export interface AdminFontRecord {
  id: number;
  name: string;
  family: string;
  style: string;
  weight: string;
  fileUrl: string;
  license: string;
  status: string;
}

export interface FontFeatureVector {
  inkDensity: number;
  strokeThickness: number;
  strokeContrast: number;
  slantAngle: number; // positive = forward cursive/italic slant
  baselineContinuity: number;
  charAspect: number; // avg width / height per char estimate
  terminalDensity: number; // top/bottom horizontal edge spikes (serifs vs flat sans)
}

export interface FontMatchCandidate {
  font: AdminFontRecord;
  score: number; // 0..100
  reason: string;
}

export type DetectedFontStyleKind =
  | 'calligraphy'
  | 'cursive'
  | 'serif'
  | 'sans'
  | 'display';

export interface FontMatchResult {
  styleKind: DetectedFontStyleKind;
  best: FontMatchCandidate | null;
  topMatches: FontMatchCandidate[];
  features: FontFeatureVector;
}

const fontFeatureCache = new Map<string, FontFeatureVector>();

export function resolveAdminFontUrl(fileUrl: string): string {
  if (!fileUrl) return '';
  if (/^https?:\/\//i.test(fileUrl) || fileUrl.startsWith('data:')) return fileUrl;
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  if (fileUrl.startsWith('/fonts/')) {
    return `${base.replace(/\/$/, '')}${fileUrl}`;
  }
  return fileUrl;
}

function classifyFontFamilyName(family: string): DetectedFontStyleKind {
  return classifyFontStyle(family);
}

/**
 * Pure-code deterministic feature extraction from a binary ink mask (1 = ink, 0 = background).
 */
/**
 * Pure-code shear-projection variance slant estimator (zero AI).
 * Tests forward/backward shear angles from -8° to +36° and finds the angle
 * where vertical column ink energy peaks (sharply upright strokes).
 * Returns tan(angle): ~0 for upright serif/sans, ~0.20-0.34 for cursive, ~0.35-0.70 for calligraphy.
 */
function estimateShearSlant(
  mask: Uint8Array,
  w: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number
): number {
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  if (bw < 6 || bh < 6) return 0;

  // Subsample ink coordinates for super fast O(samples) sweeps
  const step = bw * bh > 18000 ? 2 : 1;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let y = minY; y <= maxY; y += step) {
    const off = y * w;
    for (let x = minX; x <= maxX; x += step) {
      if (mask[off + x]) {
        xs.push(x - minX);
        ys.push(y - minY);
      }
    }
  }
  if (xs.length < 25) return 0;

  const extra = Math.ceil(bh * 0.8);
  const projLen = bw + extra * 2 + 4;
  const hist = new Int32Array(projLen);

  let bestTan = 0;
  let bestScore = -1;

  // Sweep forward slant angles (degrees) — positive means top leans right (classic calligraphy/italic)
  for (let deg = -8; deg <= 38; deg += 2) {
    const tanVal = Math.tan((deg * Math.PI) / 180);
    hist.fill(0);
    for (let i = 0; i < xs.length; i++) {
      // Shift bottom points right by y*tan to straighten forward-leaning strokes vertically
      const sx = Math.round(xs[i]! + ys[i]! * tanVal) + extra;
      if (sx >= 0 && sx < projLen) {
        hist[sx] = (hist[sx] ?? 0) + 1;
      }
    }
    let energy = 0;
    for (let j = 0; j < projLen; j++) {
      const c = hist[j] ?? 0;
      energy += c * c;
    }
    if (energy > bestScore) {
      bestScore = energy;
      bestTan = tanVal;
    }
  }

  return Math.max(0, bestTan);
}

export function extractMaskFeatures(
  mask: Uint8Array,
  w: number,
  h: number,
  charCountHint = 10
): FontFeatureVector {
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  let inkCount = 0;

  for (let y = 0; y < h; y++) {
    const off = y * w;
    for (let x = 0; x < w; x++) {
      if (mask[off + x]) {
        inkCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (inkCount < 10 || maxX <= minX || maxY <= minY) {
    return {
      inkDensity: 0.22,
      strokeThickness: 0.08,
      strokeContrast: 1.0,
      slantAngle: 0,
      baselineContinuity: 0.4,
      charAspect: 0.65,
      terminalDensity: 0.5,
    };
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const inkDensity = inkCount / (bw * bh);

  // Measure horizontal stroke run lengths (vertical stems width)
  let hRunsSum = 0;
  let hRunsCount = 0;
  for (let y = minY; y <= maxY; y++) {
    let run = 0;
    const off = y * w;
    for (let x = minX; x <= maxX; x++) {
      if (mask[off + x]) {
        run++;
      } else if (run > 0) {
        hRunsSum += run;
        hRunsCount++;
        run = 0;
      }
    }
    if (run > 0) {
      hRunsSum += run;
      hRunsCount++;
    }
  }

  // Measure vertical stroke run lengths (horizontal bars height)
  let vRunsSum = 0;
  let vRunsCount = 0;
  for (let x = minX; x <= maxX; x++) {
    let run = 0;
    for (let y = minY; y <= maxY; y++) {
      if (mask[y * w + x]) {
        run++;
      } else if (run > 0) {
        vRunsSum += run;
        vRunsCount++;
        run = 0;
      }
    }
    if (run > 0) {
      vRunsSum += run;
      vRunsCount++;
    }
  }

  const avgHRun = hRunsCount > 0 ? hRunsSum / hRunsCount : 1;
  const avgVRun = vRunsCount > 0 ? vRunsSum / vRunsCount : 1;
  const strokeThickness = Math.min(0.4, avgHRun / Math.max(1, bh));
  const strokeContrast = Math.min(3.5, Math.max(0.4, avgHRun / Math.max(0.5, avgVRun)));

  // Exact shear-projection variance slant angle (handles curved calligraphy loops accurately!)
  const slantAngle = estimateShearSlant(mask, w, minX, maxX, minY, maxY);

  // Baseline/x-height continuity: cursive connects more adjacent columns in middle band
  const bandY0 = Math.round(minY + bh * 0.35);
  const bandY1 = Math.round(minY + bh * 0.72);
  let filledCols = 0;
  for (let x = minX; x <= maxX; x++) {
    let hit = false;
    for (let y = bandY0; y <= bandY1; y++) {
      if (mask[y * w + x]) {
        hit = true;
        break;
      }
    }
    if (hit) filledCols++;
  }
  const baselineContinuity = filledCols / Math.max(1, bw);
  const charAspect = Math.min(1.8, Math.max(0.2, bw / Math.max(1, bh * Math.max(1, charCountHint))));

  // Measure horizontal "flare" near top & bottom (serif feet/brackets widen relative to stem middle!)
  const midBandY0 = Math.round(minY + bh * 0.4);
  const midBandY1 = Math.round(minY + bh * 0.62);
  const botBandY0 = Math.round(minY + bh * 0.8);
  const botBandY1 = Math.min(maxY, Math.round(minY + bh * 0.96));
  let midInk = 0;
  let midRows = 0;
  let botInk = 0;
  let botRows = 0;
  for (let y = midBandY0; y <= midBandY1; y++) {
    midRows++;
    const off = y * w;
    for (let x = minX; x <= maxX; x++) {
      if (mask[off + x]) midInk++;
    }
  }
  for (let y = botBandY0; y <= botBandY1; y++) {
    botRows++;
    const off = y * w;
    for (let x = minX; x <= maxX; x++) {
      if (mask[off + x]) botInk++;
    }
  }
  const midAvg = midRows > 0 ? midInk / midRows : 1;
  const botAvg = botRows > 0 ? botInk / botRows : 1;
  const terminalDensity = Math.min(2.2, Math.max(0.2, botAvg / Math.max(1, midAvg)));

  return {
    inkDensity,
    strokeThickness,
    strokeContrast,
    slantAngle,
    baselineContinuity,
    charAspect,
    terminalDensity,
  };
}

/**
 * Extracts a clean binary ink mask for a single detected text box inside an image canvas.
 */
export function extractRegionInkMask(
  srcData: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): { mask: Uint8Array; w: number; h: number } {
  const rx0 = Math.max(0, Math.floor(x0));
  const ry0 = Math.max(0, Math.floor(y0));
  const rx1 = Math.min(imgW - 1, Math.ceil(x1));
  const ry1 = Math.min(imgH - 1, Math.ceil(y1));
  const w = Math.max(1, rx1 - rx0 + 1);
  const h = Math.max(1, ry1 - ry0 + 1);

  // Sample border ring to find local background color
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let count = 0;
  const sample = (x: number, y: number) => {
    const cx = Math.max(0, Math.min(imgW - 1, x));
    const cy = Math.max(0, Math.min(imgH - 1, y));
    const p = (cy * imgW + cx) * 4;
    bgR += srcData[p] ?? 255;
    bgG += srcData[p + 1] ?? 255;
    bgB += srcData[p + 2] ?? 255;
    count++;
  };
  for (let x = rx0 - 3; x <= rx1 + 3; x += 2) {
    sample(x, ry0 - 3);
    sample(x, ry1 + 3);
  }
  for (let y = ry0 - 3; y <= ry1 + 3; y += 2) {
    sample(rx0 - 3, y);
    sample(rx1 + 3, y);
  }
  if (count > 0) {
    bgR /= count;
    bgG /= count;
    bgB /= count;
  } else {
    bgR = 255;
    bgG = 255;
    bgB = 255;
  }

  // Dynamic distance threshold relative to max contrast in box
  const dists = new Float32Array(w * h);
  let maxDist = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = ((ry0 + y) * imgW + (rx0 + x)) * 4;
      const d = Math.hypot(
        (srcData[p] ?? bgR) - bgR,
        (srcData[p + 1] ?? bgG) - bgG,
        (srcData[p + 2] ?? bgB) - bgB
      );
      dists[y * w + x] = d;
      if (d > maxDist) maxDist = d;
    }
  }

  const threshold = Math.max(24, Math.min(68, maxDist * 0.36));
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if ((dists[i] ?? 0) >= threshold) mask[i] = 1;
  }
  return { mask, w, h };
}

/**
 * Renders a sample phrase in an actual Admin font and measures its glyph features (pure code).
 */
function measureRenderedFontFeatures(font: AdminFontRecord): FontFeatureVector {
  const key = `${font.family}|${font.weight}|${font.style}`;
  const cached = fontFeatureCache.get(key);
  if (cached) return cached;

  const sampleText = 'Welcome Home';
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 120;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      inkDensity: 0.22,
      strokeThickness: 0.08,
      strokeContrast: 1.0,
      slantAngle: 0,
      baselineContinuity: 0.4,
      charAspect: 0.65,
      terminalDensity: 0.5,
    };
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#000000';
  ctx.font = `${font.style || 'normal'} ${font.weight || '400'} 54px "${font.family}", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(sampleText, 12, 60);

  const img = ctx.getImageData(0, 0, c.width, c.height).data;
  const mask = new Uint8Array(c.width * c.height);
  for (let i = 0; i < c.width * c.height; i++) {
    const p = i * 4;
    const lum = (img[p] ?? 255) * 0.299 + (img[p + 1] ?? 255) * 0.587 + (img[p + 2] ?? 255) * 0.114;
    if (lum < 180) mask[i] = 1;
  }

  const features = extractMaskFeatures(mask, c.width, c.height, sampleText.replace(/\s/g, '').length);
  fontFeatureCache.set(key, features);
  return features;
}

export async function preloadAdminFonts(fonts: AdminFontRecord[]): Promise<void> {
  // Preload curated Best fonts (plus first 60 if library is small) so 500+ font libraries open instantaneously
  const published = fonts.filter((f) => f.status === 'published');
  const toPreload =
    published.length > 80
      ? published.filter((f) => isBestFont(f.family)).slice(0, 75)
      : published;
  await Promise.all(
    toPreload.map((f) => loadRemoteFontPreview(f.family, resolveAdminFontUrl(f.fileUrl)))
  );
}

function classifyDetectedStyle(
  features: FontFeatureVector,
  text: string,
  isHeadingSize: boolean
): DetectedFontStyleKind {
  const letters = text.replace(/[^A-Za-z]/g, '');
  const isAllCaps = letters.length >= 3 && letters === letters.toUpperCase();

  // Strong forward shear angle (>= ~17°, tan >= 0.30) is unmistakably Calligraphy / Cursive script!
  if (features.slantAngle >= 0.32) {
    return features.strokeThickness < 0.095 || features.inkDensity < 0.2 ? 'calligraphy' : 'cursive';
  }
  if (!isAllCaps && features.slantAngle >= 0.17) {
    return features.strokeThickness < 0.085 || features.inkDensity < 0.19 ? 'calligraphy' : 'cursive';
  }
  if (!isAllCaps && features.inkDensity < 0.145 && features.slantAngle >= 0.08 && features.baselineContinuity >= 0.42) {
    return 'calligraphy';
  }

  // Serif detection: stroke modulation (thick stems / thin crossbars) OR bottom serif foot flare!
  const hasSerifSignals =
    features.strokeContrast >= 1.24 ||
    features.terminalDensity >= 1.08 ||
    (isAllCaps && features.strokeContrast >= 1.15 && features.strokeThickness < 0.12) ||
    (isHeadingSize && !isAllCaps && features.strokeThickness < 0.115);
  if (hasSerifSignals) {
    return 'serif';
  }

  if (isAllCaps && features.strokeThickness > 0.13 && features.charAspect < 0.56) {
    return 'display';
  }
  if (features.inkDensity > 0.36 && isHeadingSize) {
    return 'display';
  }
  return 'sans';
}

function describeStyleReason(styleKind: DetectedFontStyleKind, features: FontFeatureVector): string {
  if (styleKind === 'calligraphy') {
    return features.strokeThickness < 0.08 ? 'Thin slanted calligraphy' : 'Flowing calligraphy script';
  }
  if (styleKind === 'cursive') return 'Slanted cursive strokes';
  if (styleKind === 'serif') return 'High-contrast serif proportions';
  if (styleKind === 'display') return 'Bold display geometry';
  return 'Clean balanced sans strokes';
}

/**
 * Scores all published Admin fonts directly against a pre-extracted binary mask
 * (e.g. from the exact Reference − Background diff image with zero floral noise).
 */
export function matchFontFromCleanMask(
  mask: Uint8Array,
  w: number,
  h: number,
  text: string,
  adminFonts: AdminFontRecord[],
  isHeadingSize: boolean
): FontMatchResult {
  const charCount = Math.max(1, text.replace(/\s+/g, '').length);
  const features = extractMaskFeatures(mask, w, h, charCount);
  const styleKind = classifyDetectedStyle(features, text, isHeadingSize);

  const published = adminFonts.filter((f) => f.status === 'published');
  if (published.length === 0) {
    return { styleKind, best: null, topMatches: [], features };
  }

  const letters = text.replace(/[^A-Za-z]/g, '');
  const isAllCaps = letters.length >= 3 && letters === letters.toUpperCase();

  // Score curated Best fonts + style-matched pool (keeps 500+ font libraries fast!)
  const pool =
    published.length > 90
      ? published.filter((f) => {
          const fk = classifyFontFamilyName(f.family);
          return (
            isBestFont(f.family) ||
            fk === styleKind ||
            (styleKind === 'calligraphy' && fk === 'cursive') ||
            (styleKind === 'cursive' && fk === 'calligraphy')
          );
        })
      : published;
  const candidatePool = pool.length > 0 ? pool : published.slice(0, 80);

  const scored: FontMatchCandidate[] = candidatePool.map((font) => {
    const fVec = measureRenderedFontFeatures(font);
    const fontKind = classifyFontFamilyName(font.family);

    const dDensity = Math.abs(features.inkDensity - fVec.inkDensity) / 0.24;
    const dThick = Math.abs(features.strokeThickness - fVec.strokeThickness) / 0.1;
    const dContrast = Math.abs(features.strokeContrast - fVec.strokeContrast) / 1.25;
    const dSlant = Math.abs(features.slantAngle - fVec.slantAngle) / 0.28;
    const dCont = Math.abs(features.baselineContinuity - fVec.baselineContinuity) / 0.38;
    const dAspect = Math.abs(features.charAspect - fVec.charAspect) / 0.5;
    const dTerm = Math.abs(features.terminalDensity - fVec.terminalDensity) / 0.7;

    const geomDist =
      dDensity * 0.16 +
      dThick * 0.16 +
      dContrast * 0.14 +
      dSlant * 0.3 +
      dCont * 0.09 +
      dAspect * 0.07 +
      dTerm * 0.08;

    // Gentle category affinity so scores spread realistically (e.g. 92% vs 86% vs 79%)
    let styleAdjust = 0;
    if (fontKind === styleKind) {
      styleAdjust = 0.11;
    } else if (
      (styleKind === 'calligraphy' && fontKind === 'cursive') ||
      (styleKind === 'cursive' && fontKind === 'calligraphy')
    ) {
      styleAdjust = 0.03;
    } else {
      styleAdjust = -0.18;
    }

    // Extra affinity for classic editorial / invitation serifs on all-caps headers
    if (isAllCaps && styleKind === 'serif' && /cinzel|cormorant|eb garamond|libre baskerville|playfair|lora/i.test(font.family)) {
      styleAdjust += 0.04;
    }

    // Extra affinity for thin formal calligraphy (Pinyon Script!) when strokes are ultra-fine
    if (styleKind === 'calligraphy' && features.strokeThickness < 0.075 && /pinyon|allura|alex brush|italianno|herr von/i.test(font.family)) {
      styleAdjust += 0.04;
    }

    const rawScore = Math.max(0.28, Math.min(0.97, 0.9 - geomDist * 0.28 + styleAdjust));
    const score = Math.round(rawScore * 100);

    return {
      font,
      score,
      reason: fontKind === styleKind ? describeStyleReason(styleKind, features) : 'Close geometric match',
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const topMatches = scored.slice(0, 4);

  return {
    styleKind,
    best: topMatches[0] ?? null,
    topMatches,
    features,
  };
}

/**
 * Pure-code Canvas 2D font-size fitter: calculates the exact fontSize (in natural image px)
 * so the replacement Admin font occupies the same visual width & height as the Reference text.
 */
export function fitFontSizeToBox(
  text: string,
  fontFamily: string,
  fontWeight: string,
  fontStyle: string,
  targetWidth: number,
  targetHeight: number,
  isScript: boolean
): number {
  const safeText = text.trim() || 'Sample';
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (!ctx) return Math.max(12, Math.round(targetHeight * 0.85));

  const probeSize = 100;
  ctx.font = `${fontStyle || 'normal'} ${fontWeight || '400'} ${probeSize}px "${fontFamily}", sans-serif`;
  const metrics = ctx.measureText(safeText);

  const measuredW = Math.max(10, metrics.width);
  const ascent = metrics.actualBoundingBoxAscent || probeSize * 0.72;
  const descent = metrics.actualBoundingBoxDescent || probeSize * 0.2;
  const measuredH = Math.max(10, ascent + descent);

  const sizeByHeight = (targetHeight / measuredH) * probeSize;
  const sizeByWidth = (targetWidth / measuredW) * probeSize;

  // For scripts, prioritize matching width (so "Dinner Party" spans smoothly); for serif/sans balance both
  const fitted = isScript
    ? Math.min(sizeByWidth * 0.98, sizeByHeight * 1.15)
    : Math.min(sizeByWidth * 0.96, sizeByHeight * 1.04);

  return Math.max(12, Math.min(280, Math.round(fitted)));
}

/**
 * Pure-code font matching against the actual published Admin Fonts library.
 * Zero AI — compares deterministic pixel geometry of the detected text region
 * against each Admin font's rendered Canvas glyph metrics + style category.
 */
export function matchFontFromAdminLibrary(
  srcData: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  bbox: { x0: number; y0: number; x1: number; y1: number },
  text: string,
  adminFonts: AdminFontRecord[],
  isHeadingSize: boolean
): FontMatchResult {
  const { mask, w, h } = extractRegionInkMask(
    srcData,
    imgW,
    imgH,
    bbox.x0,
    bbox.y0,
    bbox.x1,
    bbox.y1
  );
  return matchFontFromCleanMask(mask, w, h, text, adminFonts, isHeadingSize);
}

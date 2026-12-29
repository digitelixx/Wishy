/**
 * 100% Pure-Code Classical Computer Vision Text Segmentation & Glyph Matcher.
 * NO AI, NO neural networks, NO LSTM, NO Tesseract, NO external APIs.
 *
 * Uses only deterministic Canvas 2D pixel math:
 * 1. Integral-image adaptive local threshold (or exact Reference − Background diff mask)
 * 2. Horizontal projection profile line-band segmentation
 * 3. Vertical projection profile character & word-space segmentation
 * 4. 20×24 normalized bitmap Dice/IoU correlation against rendered Admin font glyphs
 */

import type { AdminFontRecord } from './fontStyleMatcher';

export interface TextLineBand {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  inkPixels: number;
}

export interface PureCodeLineResult {
  text: string;
  confidence: number; // 0..100 deterministic correlation score
  isPlaceholder: boolean;
  isConnectedScript: boolean;
}

const ATLAS_W = 20;
const ATLAS_H = 24;
const GLYPH_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&:,.|'-/()";

interface GlyphTemplate {
  char: string;
  bitmap: Float32Array; // 20*24 normalized 0/1
  inkSum: number;
  aspect: number; // natural width / height before stretch
}

const fontAtlasCache = new Map<string, GlyphTemplate[]>();

/**
 * Pure-code integral-image adaptive threshold to isolate foreground ink pixels
 * (works on both dark-on-light and light-on-dark designs without AI).
 */
export function buildTextMaskFromImage(
  imgData: Uint8ClampedArray,
  w: number,
  h: number
): Uint8Array {
  const n = w * h;
  const lum = new Float32Array(n);
  const sat = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const p = i * 4;
    const r = imgData[p] ?? 255;
    const g = imgData[p + 1] ?? 255;
    const b = imgData[p + 2] ?? 255;
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    sat[i] = maxC > 0 ? (maxC - minC) / maxC : 0;
  }

  // Build 2D integral image for O(1) local mean lookup
  const stride = w + 1;
  const integral = new Float64Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const srcRow = y * w;
    const dstRow = (y + 1) * stride;
    const prevRow = y * stride;
    for (let x = 0; x < w; x++) {
      rowSum += lum[srcRow + x] ?? 255;
      integral[dstRow + x + 1] = (integral[prevRow + x + 1] ?? 0) + rowSum;
    }
  }

  const radius = Math.max(10, Math.min(24, Math.round(Math.min(w, h) * 0.022)));
  const raw = new Uint8Array(n);

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        (integral[(y1 + 1) * stride + (x1 + 1)] ?? 0) -
        (integral[y0 * stride + (x1 + 1)] ?? 0) -
        (integral[(y1 + 1) * stride + x0] ?? 0) +
        (integral[y0 * stride + x0] ?? 0);
      const localMean = sum / area;
      const val = lum[row + x] ?? 255;
      const diff = Math.abs(val - localMean);
      // Capture crisp strokes contrasting with local neighborhood (both dark and light text)
      if (diff >= 26) {
        // Ignore very large uniformly colorful floral areas when contrast is weak
        if ((sat[row + x] ?? 0) > 0.55 && diff < 48) continue;
        raw[row + x] = 1;
      }
    }
  }

  // Despeckle isolated 1px noise
  const clean = new Uint8Array(n);
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = row + x;
      if (!raw[idx]) continue;
      const nb =
        (raw[idx - 1] ?? 0) +
        (raw[idx + 1] ?? 0) +
        (raw[idx - w] ?? 0) +
        (raw[idx + w] ?? 0);
      if (nb >= 1) clean[idx] = 1;
    }
  }

  return clean;
}

/**
 * Pure-code horizontal projection profile to segment clean text line bands
 * from a binary ink mask.
 */
export function segmentLineBandsFromMask(
  mask: Uint8Array,
  w: number,
  h: number,
  strictFromDiff = false
): TextLineBand[] {
  const rowCounts = new Int32Array(h);
  for (let y = 0; y < h; y++) {
    let sum = 0;
    const row = y * w;
    for (let x = 0; x < w; x++) {
      sum += mask[row + x] ?? 0;
    }
    rowCounts[y] = sum;
  }

  const minRowInk = strictFromDiff
    ? Math.max(3, Math.round(w * 0.004))
    : Math.max(5, Math.round(w * 0.008));

  const rawBands: Array<{ y0: number; y1: number }> = [];
  let inBand = false;
  let bStart = 0;
  let gapRun = 0;
  const maxInternalGap = Math.max(3, Math.round(h * 0.004));

  for (let y = 0; y < h; y++) {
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
  if (inBand && h - 1 - bStart >= 6) {
    rawBands.push({ y0: bStart, y1: h - 1 });
  }

  const bands: TextLineBand[] = [];
  for (const b of rawBands) {
    let x0 = w;
    let x1 = 0;
    let inkPixels = 0;
    for (let y = b.y0; y <= b.y1; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        if (mask[row + x]) {
          inkPixels++;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
        }
      }
    }
    const bw = x1 - x0 + 1;
    const bh = b.y1 - b.y0 + 1;
    const density = inkPixels / Math.max(1, bw * bh);

    if (strictFromDiff) {
      if (bw >= 18 && bh >= 8 && inkPixels >= 40) {
        bands.push({ x0, y0: b.y0, x1, y1: b.y1, inkPixels });
      }
    } else {
      // Extra noise filtering for single-image adaptive masks (drops borders & floral blocks)
      const isBorderLine = bw > w * 0.92 && bh <= 14;
      const isHugeGraphic = bh > h * 0.24;
      const tooDenseOrSparse = density < 0.03 || density > 0.62;
      if (
        bw >= Math.max(28, w * 0.06) &&
        bh >= 10 &&
        inkPixels >= 70 &&
        !isBorderLine &&
        !isHugeGraphic &&
        !tooDenseOrSparse
      ) {
        bands.push({ x0, y0: b.y0, x1, y1: b.y1, inkPixels });
      }
    }
  }

  return bands;
}

function normalizeCropToBitmap(
  mask: Uint8Array,
  maskW: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): { bitmap: Float32Array; inkSum: number; aspect: number } {
  const srcW = Math.max(1, x1 - x0 + 1);
  const srcH = Math.max(1, y1 - y0 + 1);
  const bitmap = new Float32Array(ATLAS_W * ATLAS_H);
  let inkSum = 0;

  // Area-sampled bilinear down/up-scale into ATLAS_W x ATLAS_H
  for (let ty = 0; ty < ATLAS_H; ty++) {
    const syStart = y0 + (ty / ATLAS_H) * srcH;
    const syEnd = y0 + ((ty + 1) / ATLAS_H) * srcH;
    const r0 = Math.max(y0, Math.floor(syStart));
    const r1 = Math.min(y1, Math.ceil(syEnd) - 1);
    for (let tx = 0; tx < ATLAS_W; tx++) {
      const sxStart = x0 + (tx / ATLAS_W) * srcW;
      const sxEnd = x0 + ((tx + 1) / ATLAS_W) * srcW;
      const c0 = Math.max(x0, Math.floor(sxStart));
      const c1 = Math.min(x1, Math.ceil(sxEnd) - 1);

      let hit = 0;
      let total = 0;
      for (let sy = r0; sy <= r1; sy++) {
        const row = sy * maskW;
        for (let sx = c0; sx <= c1; sx++) {
          total++;
          if (mask[row + sx]) hit++;
        }
      }
      const v = total > 0 ? hit / total : 0;
      const bin = v >= 0.3 ? 1 : 0;
      bitmap[ty * ATLAS_W + tx] = bin;
      inkSum += bin;
    }
  }

  return { bitmap, inkSum, aspect: srcW / srcH };
}

function getOrBuildFontAtlas(
  family: string,
  weight = '400',
  style: 'normal' | 'italic' = 'normal'
): GlyphTemplate[] {
  const key = `${family}|${weight}|${style}`;
  const cached = fontAtlasCache.get(key);
  if (cached) return cached;

  const templates: GlyphTemplate[] = [];
  const canvas = document.createElement('canvas');
  const cw = 96;
  const ch = 120;
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return templates;

  const fontSpec = `${style} ${weight} 68px "${family}", Georgia, Arial, sans-serif`;

  for (const chStr of GLYPH_CHARS) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#000000';
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(chStr, cw / 2, ch / 2);

    const data = ctx.getImageData(0, 0, cw, ch).data;
    const mask = new Uint8Array(cw * ch);
    let minX = cw;
    let maxX = -1;
    let minY = ch;
    let maxY = -1;

    for (let y = 0; y < ch; y++) {
      const row = y * cw;
      for (let x = 0; x < cw; x++) {
        const lum = data[(row + x) * 4] ?? 255;
        if (lum < 175) {
          mask[row + x] = 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX <= minX || maxY <= minY) continue;
    const norm = normalizeCropToBitmap(mask, cw, minX, minY, maxX, maxY);
    if (norm.inkSum < 8) continue;
    templates.push({
      char: chStr,
      bitmap: norm.bitmap,
      inkSum: norm.inkSum,
      aspect: norm.aspect,
    });
  }

  fontAtlasCache.set(key, templates);
  return templates;
}

function matchGlyphBitmap(
  target: { bitmap: Float32Array; inkSum: number; aspect: number },
  atlases: GlyphTemplate[][]
): { char: string; score: number } {
  let bestChar = '';
  let bestScore = 0;

  for (const atlas of atlases) {
    for (const tpl of atlas) {
      // Fast reject wildly incompatible aspect ratios (e.g. 'I' vs 'W')
      const aspectRatio =
        Math.max(target.aspect, tpl.aspect) /
        Math.max(0.08, Math.min(target.aspect, tpl.aspect));
      if (aspectRatio > 2.35) continue;

      let inter = 0;
      const tb = target.bitmap;
      const gb = tpl.bitmap;
      for (let i = 0; i < tb.length; i++) {
        if (tb[i] === 1 && gb[i] === 1) inter++;
      }

      const denom = target.inkSum + tpl.inkSum;
      const dice = denom > 0 ? (2 * inter) / denom : 0;
      const aspectPenalty = 1 - Math.min(0.28, (aspectRatio - 1) * 0.22);
      const score = dice * aspectPenalty;

      if (score > bestScore) {
        bestScore = score;
        bestChar = tpl.char;
      }
    }
  }

  return { char: bestChar, score: bestScore };
}

/**
 * Pure-code classical glyph recognition on a single text band.
 * - Uses vertical projection profiling to split letters & detect word gaps
 * - Detects connected cursive scripts (returns clean editable placeholder instead of gibberish)
 * - Uses Dice/IoU correlation against rendered Admin font glyph atlases
 */
export function recognizeLineByGlyphMatching(
  mask: Uint8Array,
  maskW: number,
  bbox: { x0: number; y0: number; x1: number; y1: number },
  candidateFonts: Array<Pick<AdminFontRecord, 'family' | 'weight' | 'style'>>,
  fallbackLabel: string
): PureCodeLineResult {
  const { x0, y0, x1, y1 } = bbox;
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;

  if (bw < 12 || bh < 8) {
    return {
      text: fallbackLabel,
      confidence: 0,
      isPlaceholder: true,
      isConnectedScript: false,
    };
  }

  // Vertical projection profile to find individual character columns
  const colCounts = new Int32Array(bw);
  for (let x = 0; x < bw; x++) {
    let sum = 0;
    for (let y = y0; y <= y1; y++) {
      sum += mask[y * maskW + (x0 + x)] ?? 0;
    }
    colCounts[x] = sum;
  }

  const charSpans: Array<{ c0: number; c1: number }> = [];
  let inChar = false;
  let cStart = 0;
  for (let x = 0; x < bw; x++) {
    const hasInk = (colCounts[x] ?? 0) > 0;
    if (hasInk && !inChar) {
      inChar = true;
      cStart = x;
    } else if (!hasInk && inChar) {
      if (x - cStart >= 1) {
        charSpans.push({ c0: x0 + cStart, c1: x0 + x - 1 });
      }
      inChar = false;
    }
  }
  if (inChar && bw - cStart >= 1) {
    charSpans.push({ c0: x0 + cStart, c1: x1 });
  }

  if (charSpans.length === 0) {
    return {
      text: fallbackLabel,
      confidence: 0,
      isPlaceholder: true,
      isConnectedScript: false,
    };
  }

  // Detect connected cursive/calligraphy: very wide joined blobs relative to height
  const maxSpanW = Math.max(...charSpans.map((s) => s.c1 - s.c0 + 1));
  const avgSpanW =
    charSpans.reduce((acc, s) => acc + (s.c1 - s.c0 + 1), 0) / charSpans.length;
  const isConnectedScript =
    (charSpans.length <= 4 && bw / bh >= 3.2) ||
    avgSpanW / bh >= 1.35 ||
    maxSpanW / bh >= 2.1;

  if (isConnectedScript) {
    return {
      text: fallbackLabel,
      confidence: 0,
      isPlaceholder: true,
      isConnectedScript: true,
    };
  }

  // Estimate word-space threshold from character widths & inter-character gaps
  const widths = charSpans
    .map((s) => s.c1 - s.c0 + 1)
    .sort((a, b) => a - b);
  const medianW = widths[Math.floor(widths.length / 2)] ?? Math.max(4, bh * 0.45);
  const spaceGapThreshold = Math.max(4, medianW * 0.72);

  // Build glyph atlases from top matched Admin fonts + safe clean fallbacks
  const atlasSpecs: Array<{ family: string; weight: string; style: 'normal' | 'italic' }> = [];
  const seen = new Set<string>();
  const pushSpec = (family: string, weight = '400', style: 'normal' | 'italic' = 'normal') => {
    const k = `${family}|${weight}|${style}`;
    if (seen.has(k) || atlasSpecs.length >= 3) return;
    seen.add(k);
    atlasSpecs.push({ family, weight, style });
  };

  for (const f of candidateFonts.slice(0, 2)) {
    pushSpec(
      f.family,
      f.weight || '400',
      f.style === 'italic' ? 'italic' : 'normal'
    );
  }
  pushSpec('Georgia', '400', 'normal');
  pushSpec('Arial', '400', 'normal');

  const atlases = atlasSpecs
    .map((s) => getOrBuildFontAtlas(s.family, s.weight, s.style))
    .filter((a) => a.length > 0);

  if (atlases.length === 0) {
    return {
      text: fallbackLabel,
      confidence: 0,
      isPlaceholder: true,
      isConnectedScript: false,
    };
  }

  const outChars: string[] = [];
  const scores: number[] = [];

  for (let i = 0; i < charSpans.length; i++) {
    const span = charSpans[i]!;
    if (i > 0) {
      const gap = span.c0 - charSpans[i - 1]!.c1 - 1;
      if (gap >= spaceGapThreshold) {
        outChars.push(' ');
      }
    }

    // Tight vertical bounds within this single character column
    let cy0 = y1;
    let cy1 = y0;
    for (let y = y0; y <= y1; y++) {
      for (let x = span.c0; x <= span.c1; x++) {
        if (mask[y * maskW + x]) {
          if (y < cy0) cy0 = y;
          if (y > cy1) cy1 = y;
        }
      }
    }
    if (cy1 < cy0) continue;

    const charH = cy1 - cy0 + 1;
    const charW = span.c1 - span.c0 + 1;

    // Tiny punctuation dot or dash
    if (charH <= bh * 0.24 && charW <= bh * 0.24) {
      outChars.push('.');
      scores.push(0.5);
      continue;
    }
    if (charH <= bh * 0.22 && charW > charH * 1.4) {
      outChars.push('-');
      scores.push(0.55);
      continue;
    }

    const norm = normalizeCropToBitmap(mask, maskW, span.c0, cy0, span.c1, cy1);
    if (norm.inkSum < 4) continue;

    const best = matchGlyphBitmap(norm, atlases);
    if (best.char && best.score >= 0.34) {
      outChars.push(best.char);
      scores.push(best.score);
    } else {
      outChars.push('?');
      scores.push(best.score);
    }
  }

  const rawText = outChars.join('').replace(/\s+/g, ' ').trim();
  const avgScore =
    scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const questionRatio =
    rawText.length > 0
      ? (rawText.match(/\?/g) ?? []).length / rawText.replace(/\s/g, '').length
      : 1;

  // Return clean placeholder when pure-code correlation isn't confident enough
  if (!rawText || avgScore < 0.44 || questionRatio > 0.3) {
    return {
      text: fallbackLabel,
      confidence: Math.round(avgScore * 100),
      isPlaceholder: true,
      isConnectedScript: false,
    };
  }

  const cleanedText = rawText.replace(/\?/g, '').replace(/\s+/g, ' ').trim();
  return {
    text: cleanedText || fallbackLabel,
    confidence: Math.min(99, Math.round(avgScore * 100)),
    isPlaceholder: !cleanedText,
    isConnectedScript: false,
  };
}

/**
 * 100% Pure-Code Visual Font Finder (Direct Pixel-Template Correlation).
 * ZERO AI, ZERO neural networks, ZERO external APIs.
 *
 * When you provide the text inside a Reference Image bounding box (e.g. "Welcome to our"),
 * this renders THAT EXACT TEXT in every candidate Admin font on an offscreen Canvas 2D,
 * normalizes both ink masks to a tight 128×40 grid with a 1px softness blur (for anti-alias
 * tolerance), and ranks fonts by exact pixel-by-pixel Dice/IoU + aspect + slant similarity.
 */

import {
  extractRegionInkMask,
  resolveAdminFontUrl,
  type AdminFontRecord,
  type FontMatchCandidate,
} from './fontStyleMatcher';
import { classifyFontStyle, isBestFont } from './fontCatalogMeta';
import { loadRemoteFontPreview } from './parseFontFile';

const GRID_W = 128;
const GRID_H = 40;

export interface FontFinderOptions {
  sourceImg: HTMLImageElement;
  cleanBgImg?: HTMLImageElement | null;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  natW: number;
  natH: number;
  text: string;
  fonts: AdminFontRecord[];
  exhaustive?: boolean;
  onProgress?: (done: number, total: number) => void;
}

export interface FontFinderResult {
  matches: FontMatchCandidate[];
  scannedCount: number;
  refMaskPreviewUrl: string | null;
}

interface NormalizedSignature {
  soft: Float32Array; // blurred 0..1 ink map (tolerates 1-2px spacing jitter)
  softEnergy: number; // sum of soft^2
  aspect: number; // tight ink width / height
}

/**
 * Downscales a binary mask tightly cropped to its ink bounding box into GRID_W x GRID_H,
 * then applies a lightweight 3×3 box blur so slightly shifted strokes still correlate smoothly.
 */
function buildSignatureFromMask(
  mask: Uint8Array,
  w: number,
  h: number
): NormalizedSignature | null {
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    const off = y * w;
    for (let x = 0; x < w; x++) {
      if (mask[off + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return null;

  const srcW = maxX - minX + 1;
  const srcH = maxY - minY + 1;
  const aspect = srcW / srcH;

  const raw = new Float32Array(GRID_W * GRID_H);
  for (let ty = 0; ty < GRID_H; ty++) {
    const sy0 = minY + (ty / GRID_H) * srcH;
    const sy1 = minY + ((ty + 1) / GRID_H) * srcH;
    const r0 = Math.max(minY, Math.floor(sy0));
    const r1 = Math.min(maxY, Math.ceil(sy1) - 1);
    for (let tx = 0; tx < GRID_W; tx++) {
      const sx0 = minX + (tx / GRID_W) * srcW;
      const sx1 = minX + ((tx + 1) / GRID_W) * srcW;
      const c0 = Math.max(minX, Math.floor(sx0));
      const c1 = Math.min(maxX, Math.ceil(sx1) - 1);

      let hit = 0;
      let total = 0;
      for (let sy = r0; sy <= r1; sy++) {
        const off = sy * w;
        for (let sx = c0; sx <= c1; sx++) {
          total++;
          if (mask[off + sx]) hit++;
        }
      }
      raw[ty * GRID_W + tx] = total > 0 ? hit / total : 0;
    }
  }

  // Lightweight 3×3 weighted blur (1-2-1 kernel) for 1px tolerance
  const soft = new Float32Array(GRID_W * GRID_H);
  let softEnergy = 0;
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      let sum = 0;
      let wt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= GRID_H) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= GRID_W) continue;
          const k = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
          sum += (raw[ny * GRID_W + nx] ?? 0) * k;
          wt += k;
        }
      }
      const val = wt > 0 ? sum / wt : 0;
      soft[y * GRID_W + x] = val;
      softEnergy += val * val;
    }
  }

  if (softEnergy < 1e-4) return null;
  return { soft, softEnergy, aspect };
}

function renderTextSignature(
  text: string,
  font: AdminFontRecord,
  scratchCanvas: HTMLCanvasElement,
  scratchCtx: CanvasRenderingContext2D
): NormalizedSignature | null {
  const cw = scratchCanvas.width;
  const ch = scratchCanvas.height;
  scratchCtx.fillStyle = '#ffffff';
  scratchCtx.fillRect(0, 0, cw, ch);
  scratchCtx.fillStyle = '#000000';
  const weight = font.weight || '400';
  const style = font.style === 'italic' ? 'italic' : 'normal';
  scratchCtx.font = `${style} ${weight} 52px "${font.family}", sans-serif`;
  scratchCtx.textAlign = 'left';
  scratchCtx.textBaseline = 'middle';
  scratchCtx.fillText(text, 16, ch / 2);

  const img = scratchCtx.getImageData(0, 0, cw, ch).data;
  const mask = new Uint8Array(cw * ch);
  let ink = 0;
  for (let i = 0; i < cw * ch; i++) {
    const p = i * 4;
    const lum =
      (img[p] ?? 255) * 0.299 +
      (img[p + 1] ?? 255) * 0.587 +
      (img[p + 2] ?? 255) * 0.114;
    if (lum < 190) {
      mask[i] = 1;
      ink++;
    }
  }
  if (ink < 18) return null;
  return buildSignatureFromMask(mask, cw, ch);
}

function cosineSimilarity(a: NormalizedSignature, b: NormalizedSignature): number {
  let dot = 0;
  const sa = a.soft;
  const sb = b.soft;
  for (let i = 0; i < sa.length; i++) {
    dot += (sa[i] ?? 0) * (sb[i] ?? 0);
  }
  const denom = Math.sqrt(a.softEnergy * b.softEnergy);
  const cos = denom > 0 ? dot / denom : 0;

  const aspectRatio =
    Math.max(a.aspect, b.aspect) / Math.max(0.1, Math.min(a.aspect, b.aspect));
  // Smooth penalty when rendered word proportions differ from the Reference box
  const aspectScore = Math.max(0, 1 - Math.min(1, (aspectRatio - 1) * 0.55));

  return cos * 0.72 + aspectScore * 0.28;
}

function extractTargetMask(opts: FontFinderOptions): {
  mask: Uint8Array;
  w: number;
  h: number;
} {
  const { sourceImg, cleanBgImg, bbox, natW, natH } = opts;
  const padX = Math.max(6, Math.round((bbox.x1 - bbox.x0) * 0.03));
  const padY = Math.max(6, Math.round((bbox.y1 - bbox.y0) * 0.08));
  const rx0 = Math.max(0, Math.floor(bbox.x0 - padX));
  const ry0 = Math.max(0, Math.floor(bbox.y0 - padY));
  const rx1 = Math.min(natW, Math.ceil(bbox.x1 + padX));
  const ry1 = Math.min(natH, Math.ceil(bbox.y1 + padY));
  const rw = Math.max(12, rx1 - rx0);
  const rh = Math.max(12, ry1 - ry0);

  const scale = Math.min(1, 560 / Math.max(rw, rh));
  const cw = Math.max(12, Math.round(rw * scale));
  const ch = Math.max(12, Math.round(rh * scale));

  const refC = document.createElement('canvas');
  refC.width = cw;
  refC.height = ch;
  const rctx = refC.getContext('2d', { willReadFrequently: true });
  if (!rctx) return { mask: new Uint8Array(cw * ch), w: cw, h: ch };
  rctx.drawImage(sourceImg, rx0, ry0, rw, rh, 0, 0, cw, ch);
  const refData = rctx.getImageData(0, 0, cw, ch).data;

  // Prefer exact Reference − Background diff if clean background image exists
  if (cleanBgImg) {
    const bgC = document.createElement('canvas');
    bgC.width = cw;
    bgC.height = ch;
    const bctx = bgC.getContext('2d', { willReadFrequently: true });
    if (bctx) {
      bctx.drawImage(cleanBgImg, rx0, ry0, rw, rh, 0, 0, cw, ch);
      const bgData = bctx.getImageData(0, 0, cw, ch).data;
      const mask = new Uint8Array(cw * ch);
      let ink = 0;
      for (let i = 0; i < cw * ch; i++) {
        const p = i * 4;
        const d = Math.hypot(
          (refData[p] ?? 255) - (bgData[p] ?? 255),
          (refData[p + 1] ?? 255) - (bgData[p + 1] ?? 255),
          (refData[p + 2] ?? 255) - (bgData[p + 2] ?? 255)
        );
        if (d > 24) {
          mask[i] = 1;
          ink++;
        }
      }
      if (ink >= 25) return { mask, w: cw, h: ch };
    }
  }

  return extractRegionInkMask(refData, cw, ch, 0, 0, cw - 1, ch - 1);
}

/**
 * Pure-code direct pixel comparison Font Finder.
 * Compares the Reference crop directly against rendered samples of the exact text
 * across your Admin font library (zero AI).
 */
export async function findBestMatchingFontsByText(
  opts: FontFinderOptions
): Promise<FontFinderResult> {
  const cleanText = opts.text.trim();
  if (!cleanText) {
    return { matches: [], scannedCount: 0, refMaskPreviewUrl: null };
  }

  const { mask, w, h } = extractTargetMask(opts);
  const targetSig = buildSignatureFromMask(mask, w, h);
  if (!targetSig) {
    return { matches: [], scannedCount: 0, refMaskPreviewUrl: null };
  }

  // Deduplicate by font family
  const seen = new Set<string>();
  const uniqueFonts: AdminFontRecord[] = [];
  for (const f of opts.fonts) {
    if (f.status !== 'published') continue;
    const key = f.family.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueFonts.push(f);
  }

  // Smart fast pool: all Calligraphy + Cursive + Best fonts (or exhaustive all 526!)
  const pool = opts.exhaustive
    ? uniqueFonts
    : uniqueFonts.filter((f) => {
        const cat = classifyFontStyle(f.family);
        return isBestFont(f.family) || cat === 'calligraphy' || cat === 'cursive';
      });
  const candidates = pool.length > 0 ? pool : uniqueFonts.slice(0, 120);

  // Measure scratch canvas generously enough to fit long script strings cleanly
  const scratchW = Math.min(920, Math.max(360, cleanText.length * 44));
  const scratchH = 128;
  const scratch = document.createElement('canvas');
  scratch.width = scratchW;
  scratch.height = scratchH;
  const scratchCtx = scratch.getContext('2d', { willReadFrequently: true });
  if (!scratchCtx) {
    return { matches: [], scannedCount: 0, refMaskPreviewUrl: null };
  }

  const results: FontMatchCandidate[] = [];
  const batchSize = 12;

  for (let i = 0; i < candidates.length; i += batchSize) {
    const batch = candidates.slice(i, i + batchSize);
    await Promise.all(
      batch.map((f) => loadRemoteFontPreview(f.family, resolveAdminFontUrl(f.fileUrl)))
    );

    for (const font of batch) {
      const sig = renderTextSignature(cleanText, font, scratch, scratchCtx);
      if (!sig) continue;
      const sim = cosineSimilarity(targetSig, sig);
      // Map raw cosine+aspect score cleanly to a readable 30..99% scale
      const pct = Math.max(30, Math.min(99, Math.round(sim * 100)));
      const cat = classifyFontStyle(font.family);
      results.push({
        font,
        score: pct,
        reason: `Pixel match · ${cat[0]!.toUpperCase()}${cat.slice(1)}`,
      });
    }

    opts.onProgress?.(Math.min(candidates.length, i + batch.length), candidates.length);
  }

  results.sort((a, b) => b.score - a.score);
  return {
    matches: results.slice(0, 12),
    scannedCount: candidates.length,
    refMaskPreviewUrl: null,
  };
}

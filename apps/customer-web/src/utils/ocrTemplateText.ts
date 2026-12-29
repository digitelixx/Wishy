export interface DetectedEditableLine {
  id: string;
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
  maskLeft: number;
  maskTop: number;
  maskWidth: number;
  maskHeight: number;
  backgroundColor: string;
  textColor: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: '400' | '600' | '700';
  textAlign: 'left' | 'center' | 'right';
  confidence: number;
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
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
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
  threshold = 0.35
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
 * Builds local-adaptive + hairline-dilated + inverted canvases so OCR reliably detects:
 * - Thin cursive/calligraphy hairlines (Pinyon Script, Great Vibes, etc.)
 * - Text inside dark arches/banners (white/gold on burgundy, navy, sage)
 * - Soft watercolor/gradient card backgrounds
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
    lum[i] = srcData[p] * 0.299 + srcData[p + 1] * 0.587 + srcData[p + 2] * 0.114;
  }

  const stride = w + 1;
  const sat = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const rowOff = (y + 1) * stride;
    const prevOff = y * stride;
    const lumOff = y * w;
    for (let x = 0; x < w; x++) {
      rowSum += lum[lumOff + x];
      sat[rowOff + x + 1] = sat[prevOff + x + 1] + rowSum;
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
        sat[r1 + x1 + 1] - sat[r0 + x1 + 1] - sat[r1 + x0] + sat[r0 + x0];
      const mean = sum / area;
      const v = lum[y * w + x];

      if (v < mean - 11) darkInkMask[y * w + x] = 1;
      if (v > mean + 14) lightInkMask[y * w + x] = 1;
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
    if (data[idx + 3] < 40) return;
    bgR.push(data[idx]);
    bgG.push(data[idx + 1]);
    bgB.push(data[idx + 2]);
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

  // Measure background uniformity so we avoid masking floral illustrations
  let diffSum = 0;
  for (let i = 0; i < bgR.length; i++) {
    diffSum += colorDist(bgR[i], bgG[i], bgB[i], mR, mG, mB);
  }
  const bgVariance = bgR.length > 0 ? diffSum / bgR.length : 0;

  // Sample interior pixels for exact text ink color
  const candidates: Array<{ r: number; g: number; b: number; d: number }> = [];
  let totalInterior = 0;
  let inkPixels = 0;

  const ix0 = Math.max(0, Math.floor(x0));
  const iy0 = Math.max(0, Math.floor(y0));
  const ix1 = Math.min(imgW - 1, Math.ceil(x1));
  const iy1 = Math.min(imgH - 1, Math.ceil(y1));

  for (let y = iy0; y <= iy1; y += 2) {
    for (let x = ix0; x <= ix1; x += 2) {
      const idx = (y * imgW + x) * 4;
      if (data[idx + 3] < 80) continue;
      totalInterior++;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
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

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for OCR'));
    img.src = src;
  });
}

interface RawLineCandidate {
  text: string;
  confidence: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  fromContrastPass: boolean;
}

export async function extractEditableTextLayersFromImage(
  imageSrc: string,
  targetCanvasW: number,
  targetCanvasH: number,
  onProgress?: (status: string, progress: number) => void
): Promise<DetectedEditableLine[]> {
  onProgress?.('Preparing image for text detection…', 5);

  const img = await loadImageElement(imageSrc);
  const natW = img.naturalWidth || targetCanvasW;
  const natH = img.naturalHeight || targetCanvasH;

  // Higher working resolution improves cursive/calligraphy recognition
  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const workW = Math.max(1, Math.round(natW * scale));
  const workH = Math.max(1, Math.round(natH * scale));

  const off = document.createElement('canvas');
  off.width = workW;
  off.height = workH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, workW, workH);
  ctx.drawImage(img, 0, 0, workW, workH);
  const imgData = ctx.getImageData(0, 0, workW, workH).data;
  const { adaptive, dilated, lightOnDark } = buildAdaptiveCursiveCanvases(
    off,
    imgData,
    workW,
    workH
  );

  const { createWorker, PSM } = await import('tesseract.js');
  let passIndex = 0;
  const passLabels = [
    'Scanning printed & serif text…',
    'Scanning gradients & arches…',
    'Detecting cursive & calligraphy fonts…',
    'Scanning light/gold text on dark areas…',
  ];
  const worker = await createWorker('eng', 1, {
    logger: (msg) => {
      if (msg.status === 'recognizing text') {
        const base = 12 + passIndex * 20;
        const pct = Math.min(96, Math.round(base + msg.progress * 19));
        onProgress?.(passLabels[passIndex] ?? 'Analyzing text…', pct);
      } else if (msg.status) {
        onProgress?.('Loading text recognition engine…', 10);
      }
    },
  });

  try {
    // Use SPARSE_TEXT (PSM 11) so decorative invitations with mixed graphics & headings are captured thoroughly
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });

    const collected: RawLineCandidate[] = [];
    const pushLines = (
      blocks: Array<{
        paragraphs?: Array<{
          lines?: Array<{
            text?: string;
            confidence?: number;
            bbox: { x0: number; y0: number; x1: number; y1: number };
          }>;
        }>;
      }> | null,
      fromContrastPass: boolean
    ) => {
      for (const block of blocks ?? []) {
        for (const paragraph of block.paragraphs ?? []) {
          for (const line of paragraph.lines ?? []) {
            const rawText = (line.text ?? '').replace(/\s+/g, ' ').trim();
            if (!rawText) continue;
            const alnumCount = (rawText.match(/[A-Za-z0-9]/g) ?? []).length;
            if (alnumCount < 2 && !/^[0-9&]$/.test(rawText)) continue;
            const conf = line.confidence ?? 0;
            const minConf = fromContrastPass ? 12 : 30;
            if (conf < minConf) continue;

            const { x0, y0, x1, y1 } = line.bbox;
            const bw = x1 - x0;
            const bh = y1 - y0;
            if (bw < 12 || bh < 8 || bh > workH * 0.4) continue;

            collected.push({
              text: rawText,
              confidence: conf,
              bbox: { x0, y0, x1, y1 },
              fromContrastPass,
            });
          }
        }
      }
    };

    // Pass 1: Original image
    passIndex = 0;
    const res1 = await worker.recognize(off, {}, { blocks: true });
    pushLines(res1.data.blocks, false);

    // Pass 2: Local adaptive dark-on-light
    passIndex = 1;
    const res2 = await worker.recognize(adaptive, {}, { blocks: true });
    pushLines(res2.data.blocks, true);

    // Pass 3: Hairline-dilated cursive pass (joins ultra-thin calligraphy strokes)
    passIndex = 2;
    const res3 = await worker.recognize(dilated, {}, { blocks: true });
    pushLines(res3.data.blocks, true);

    // Pass 4: Light-on-dark inverted pass (white/gold script on dark arches)
    passIndex = 3;
    const res4 = await worker.recognize(lightOnDark, {}, { blocks: true });
    pushLines(res4.data.blocks, true);

    // Merge overlapping detections (prefer higher confidence)
    collected.sort((a, b) => b.confidence - a.confidence);
    const merged: RawLineCandidate[] = [];
    for (const cand of collected) {
      if (merged.some((m) => boxesOverlap(m.bbox, cand.bbox, 0.32))) {
        continue;
      }
      merged.push(cand);
    }

    const sx = targetCanvasW / workW;
    const sy = targetCanvasH / workH;
    const output: DetectedEditableLine[] = [];
    let counter = 0;

    for (const item of merged) {
      const { x0, y0, x1, y1 } = item.bbox;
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

      // Reject garbled low-confidence OCR & floral/gradient borders to prevent ugly patchwork
      const lettersOnly = item.text.replace(/[^A-Za-z]/g, '');
      const hasWeirdChars = /[(){}[\]|\\<>~`]/.test(item.text);
      const isReliable =
        item.confidence >= 58 &&
        !hasWeirdChars &&
        (lettersOnly.length >= 2 || /\d{2,}/.test(item.text));
      if (!isReliable || bgVariance > 16 || inkRatio < 0.03 || inkRatio > 0.65) {
        continue;
      }

      const padX = Math.max(5, bh * 0.2);
      const padY = Math.max(4, bh * 0.16);
      const maskLeft = Math.max(0, (x0 - padX) * sx);
      const maskTop = Math.max(0, (y0 - padY) * sy);
      const maskWidth = Math.min(targetCanvasW - maskLeft, (bw + padX * 2) * sx);
      const maskHeight = Math.min(targetCanvasH - maskTop, (bh + padY * 2) * sy);

      const lineCenterX = (x0 + x1) / 2;
      const textAlign: 'left' | 'center' | 'right' =
        Math.abs(lineCenterX - workW / 2) < workW * 0.16
          ? 'center'
          : lineCenterX < workW * 0.45
            ? 'left'
            : 'right';

      const isAllCaps =
        item.text.length >= 3 &&
        item.text === item.text.toUpperCase() &&
        /[A-Z]/.test(item.text);

      // Detect flowing script/calligraphy lines (thin ink ratio + mixed case + lower confidence / large height)
      const looksLikeThinScript =
        !isAllCaps &&
        inkRatio < 0.19 &&
        bh * sy >= targetCanvasH * 0.028 &&
        item.confidence < 75;
      const looksLikeScript =
        !isAllCaps &&
        inkRatio < 0.28 &&
        bh * sy >= targetCanvasH * 0.028 &&
        item.confidence < 72;

      const estFontSize = Math.max(
        12,
        Math.min(
          190,
          Math.round(bh * sy * (looksLikeScript ? 1.04 : 0.88))
        )
      );

      output.push({
        id: `ocr-line-${counter++}`,
        text: item.text,
        left: x0 * sx,
        top: y0 * sy,
        width: Math.max(48, (bw + padX * 2) * sx),
        height: bh * sy,
        maskLeft,
        maskTop,
        maskWidth,
        maskHeight,
        backgroundColor: bg,
        textColor: fg,
        fontSize: estFontSize,
        fontFamily: looksLikeThinScript
          ? 'Pinyon Script'
          : looksLikeScript
            ? 'Great Vibes'
            : estFontSize >= targetCanvasH * 0.04
              ? 'Cormorant Garamond'
              : isAllCaps
                ? 'Cinzel'
                : 'Manrope',
        fontWeight: looksLikeScript
          ? '400'
          : inkRatio > 0.36
            ? '700'
            : inkRatio > 0.2
              ? '600'
              : '400',
        textAlign,
        confidence: Math.round(item.confidence),
      });
    }

    // Sort top-to-bottom for clean layer stacking
    output.sort((a, b) => a.top - b.top);
    onProgress?.(
      output.length > 0
        ? `Done! ${output.length} editable text layers created.`
        : 'No readable text detected.',
      100
    );
    return output;
  } finally {
    await worker.terminate();
  }
}

export function getOcrCacheKey(cacheId: string): string {
  return `wishy_ocr_v4_${cacheId}`;
}

export function readOcrCache(cacheId: string): DetectedEditableLine[] | null {
  try {
    const raw = localStorage.getItem(getOcrCacheKey(cacheId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DetectedEditableLine[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function writeOcrCache(cacheId: string, lines: DetectedEditableLine[]): void {
  try {
    localStorage.setItem(getOcrCacheKey(cacheId), JSON.stringify(lines));
  } catch {
    // Ignore quota errors
  }
}

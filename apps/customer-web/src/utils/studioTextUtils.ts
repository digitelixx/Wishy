export interface StudioFontRecord {
  id: number;
  name: string;
  family: string;
  style: string;
  weight: string;
  fileUrl: string | null;
}

export interface TextStyleRun {
  start: number;
  end: number;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic';
  fill?: string;
  underline?: boolean;
}

export type TextStylePatch = Partial<
  Pick<TextStyleRun, 'fontFamily' | 'fontWeight' | 'fontStyle' | 'fill' | 'underline'>
>;

export interface StudioTextLayer {
  id: string;
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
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
}

export interface OrdinalTextRun {
  text: string;
  sup: boolean;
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

const ORDINAL_SUFFIX_RE = /(\d+)(st|nd|rd|th)(?![a-zA-Z])/gi;
const loadedFontKeys = new Set<string>();
const pendingFontLoads = new Map<string, Promise<boolean>>();

export function loadStudioFont(family: string, url: string | null | undefined): Promise<boolean> {
  if (!family || !url || typeof FontFace === 'undefined') return Promise.resolve(false);
  const key = `${family}::${url}`;
  if (loadedFontKeys.has(key)) return Promise.resolve(true);
  const existing = pendingFontLoads.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const face = new FontFace(family, `url("${url}")`);
      const loaded = await face.load();
      document.fonts.add(loaded);
      loadedFontKeys.add(key);
      return true;
    } catch {
      return false;
    } finally {
      pendingFontLoads.delete(key);
    }
  })();

  pendingFontLoads.set(key, promise);
  return promise;
}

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
      // before edit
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

  const lines: ResolvedTextSegment[][] = [];
  let lineStart = 0;
  for (let i = 0; i <= text.length; i++) {
    if (i < text.length && text[i] !== '\n') continue;
    const lineEnd = i;
    const segs: ResolvedTextSegment[] = [];

    if (lineEnd > lineStart) {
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

export async function renderComposedExportBlob(
  bgImage: HTMLImageElement,
  natW: number,
  natH: number,
  layers: StudioTextLayer[],
  format: 'png' | 'jpeg' = 'png'
): Promise<Blob | null> {
  const c = document.createElement('canvas');
  c.width = natW;
  c.height = natH;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  if (format === 'jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, natW, natH);
  }
  ctx.drawImage(bgImage, 0, 0, natW, natH);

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

    const measureSegWidth = (seg: ResolvedTextSegment) => {
      const px = seg.sup ? supSize : size;
      ctx.font = `${seg.fontStyle} ${seg.fontWeight} ${px}px "${seg.fontFamily}", sans-serif`;
      return ctx.measureText(seg.text).width + (seg.sup ? supGap : 0);
    };

    const finalLines: ResolvedTextSegment[][] = [];
    if (layer.manualWidth && layer.width > 40) {
      const maxW = layer.width;
      for (const segs of styledLines) {
        if (segs.length === 0) {
          finalLines.push([]);
          continue;
        }
        const tokens: Array<ResolvedTextSegment & { isSpace: boolean }> = [];
        for (const seg of segs) {
          const parts = seg.text.match(/(\s+|\S+)/g) ?? [];
          for (const part of parts) {
            tokens.push({ ...seg, text: part, isSpace: /^\s+$/.test(part) });
          }
        }
        let curLine: ResolvedTextSegment[] = [];
        let curW = 0;
        for (const tok of tokens) {
          const tw = measureSegWidth(tok);
          if (curLine.length > 0 && !tok.isSpace && curW + tw > maxW + 1) {
            while (curLine.length > 0 && /^\s+$/.test(curLine[curLine.length - 1]!.text)) {
              curLine.pop();
            }
            finalLines.push(curLine);
            curLine = [{
              text: tok.text,
              sup: tok.sup,
              fontFamily: tok.fontFamily,
              fontWeight: tok.fontWeight,
              fontStyle: tok.fontStyle,
              fill: tok.fill,
              underline: tok.underline,
            }];
            curW = tw;
          } else {
            curLine.push({
              text: tok.text,
              sup: tok.sup,
              fontFamily: tok.fontFamily,
              fontWeight: tok.fontWeight,
              fontStyle: tok.fontStyle,
              fill: tok.fill,
              underline: tok.underline,
            });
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

  return new Promise((resolve) =>
    c.toBlob(
      (blob) => resolve(blob),
      format === 'jpeg' ? 'image/jpeg' : 'image/png',
      format === 'jpeg' ? 0.95 : undefined
    )
  );
}

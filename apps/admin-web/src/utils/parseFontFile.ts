export const ALLOWED_FONT_EXTENSIONS = ['ttf', 'otf', 'woff', 'woff2'] as const;
export const MAX_FONT_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

export const FONT_WEIGHT_OPTIONS = [
  { value: '100', label: '100 — Thin' },
  { value: '200', label: '200 — ExtraLight' },
  { value: '300', label: '300 — Light' },
  { value: '400', label: '400 — Regular' },
  { value: '500', label: '500 — Medium' },
  { value: '600', label: '600 — SemiBold' },
  { value: '700', label: '700 — Bold' },
  { value: '800', label: '800 — ExtraBold' },
  { value: '900', label: '900 — Black' },
] as const;

export interface ParsedFontMeta {
  name: string;
  family: string;
  weight: string;
  style: 'normal' | 'italic';
  ext: string;
}

const WEIGHT_PATTERNS: Array<{ regex: RegExp; weight: string; label: string }> = [
  { regex: /(?:^|[\s_-])(extra\s*light|ultra\s*light)(?:$|[\s_-])/i, weight: '200', label: 'ExtraLight' },
  { regex: /(?:^|[\s_-])(semi\s*bold|demi\s*bold)(?:$|[\s_-])/i, weight: '600', label: 'SemiBold' },
  { regex: /(?:^|[\s_-])(extra\s*bold|ultra\s*bold)(?:$|[\s_-])/i, weight: '800', label: 'ExtraBold' },
  { regex: /(?:^|[\s_-])(thin|hairline)(?:$|[\s_-])/i, weight: '100', label: 'Thin' },
  { regex: /(?:^|[\s_-])(light)(?:$|[\s_-])/i, weight: '300', label: 'Light' },
  { regex: /(?:^|[\s_-])(regular|normal|roman|book)(?:$|[\s_-])/i, weight: '400', label: '' },
  { regex: /(?:^|[\s_-])(medium)(?:$|[\s_-])/i, weight: '500', label: 'Medium' },
  { regex: /(?:^|[\s_-])(bold)(?:$|[\s_-])/i, weight: '700', label: 'Bold' },
  { regex: /(?:^|[\s_-])(black|heavy)(?:$|[\s_-])/i, weight: '900', label: 'Black' },
];

export function getFontExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? '';
}

export function validateFontFile(file: File): string | null {
  const ext = getFontExtension(file.name);
  if (!(ALLOWED_FONT_EXTENSIONS as readonly string[]).includes(ext)) {
    return `Unsupported ".${ext || '?'}" format (use TTF, OTF, WOFF, or WOFF2)`;
  }
  if (file.size <= 0) {
    return 'File is empty';
  }
  if (file.size > MAX_FONT_FILE_BYTES) {
    return 'Exceeds 15 MB limit';
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function splitCamelCase(input: string): string {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseFontFilename(filename: string): ParsedFontMeta {
  const ext = getFontExtension(filename);
  const baseRaw = filename.replace(/\.[^.]+$/, '');
  const spaced = splitCamelCase(baseRaw);

  let style: 'normal' | 'italic' = 'normal';
  let working = spaced;

  if (/(?:^|\s)(italic|oblique)(?:$|\s)/i.test(working)) {
    style = 'italic';
    working = working.replace(/(?:^|\s)(italic|oblique)(?:$|\s)/gi, ' ').replace(/\s+/g, ' ').trim();
  }

  let weight = '400';
  let weightLabel = '';

  for (const pat of WEIGHT_PATTERNS) {
    if (pat.regex.test(working)) {
      weight = pat.weight;
      weightLabel = pat.label;
      working = working.replace(pat.regex, ' ').replace(/\s+/g, ' ').trim();
      break;
    }
  }

  if (!weightLabel && weight === '400') {
    const numMatch = working.match(/(?:^|\s)([1-9]00)(?:$|\s)/);
    if (numMatch && numMatch[1]) {
      weight = numMatch[1];
      working = working.replace(/(?:^|\s)[1-9]00(?:$|\s)/, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  // Strip trailing static markers like "VF" or "[wght]" cleanly only when redundant
  const family = (working || splitCamelCase(baseRaw) || 'Custom Font')
    .replace(/\s*\[\s*wght\s*\]\s*/gi, '')
    .trim();

  const nameParts = [family];
  if (weightLabel) nameParts.push(weightLabel);
  if (style === 'italic') nameParts.push('Italic');
  const name = nameParts.join(' ');

  return { name, family, weight, style, ext };
}

let previewCounter = 0;

export async function loadFontPreviewFromFile(file: File): Promise<string | null> {
  if (typeof FontFace === 'undefined' || !document.fonts) return null;
  try {
    const previewFamily = `wishy-preview-${Date.now()}-${++previewCounter}`;
    const buffer = await file.arrayBuffer();
    const face = new FontFace(previewFamily, buffer);
    const loaded = await face.load();
    document.fonts.add(loaded);
    return previewFamily;
  } catch {
    return null;
  }
}

const loadedRemoteFonts = new Set<string>();

export async function loadRemoteFontPreview(family: string, url: string): Promise<void> {
  if (typeof FontFace === 'undefined' || !document.fonts || !url) return;
  const key = `${family}::${url}`;
  if (loadedRemoteFonts.has(key)) return;
  loadedRemoteFonts.add(key);
  try {
    const face = new FontFace(family, `url("${url}")`);
    const loaded = await face.load();
    document.fonts.add(loaded);
  } catch {
    // Fallback to system font silently if remote font isn't reachable.
  }
}

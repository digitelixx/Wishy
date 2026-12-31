import manifestData from './fontCategoriesManifest.json';

/**
 * Single source of truth for classifying Admin fonts into the 5 style categories
 * (Calligraphy, Cursive, Serif, Sans, Display), marking curated "Best" fonts,
 * and distinguishing Organic (free/OFL/Apache) vs Paid (commercial/proprietary) fonts.
 */

export type FontStyleCategory =
  | 'calligraphy'
  | 'cursive'
  | 'serif'
  | 'sans'
  | 'display';

export type FontFilterTab = 'best' | 'all' | FontStyleCategory;

export const FONT_STYLE_LABELS: Record<FontStyleCategory, string> = {
  calligraphy: 'Calligraphy',
  cursive: 'Cursive',
  serif: 'Serif',
  sans: 'Sans',
  display: 'Display',
};

export const FONT_FILTER_TABS: Array<{ id: FontFilterTab; label: string }> = [
  { id: 'best', label: 'Best' },
  { id: 'all', label: 'All' },
  { id: 'calligraphy', label: 'Calligraphy' },
  { id: 'cursive', label: 'Cursive' },
  { id: 'serif', label: 'Serif' },
  { id: 'sans', label: 'Sans' },
  { id: 'display', label: 'Display' },
];

export const BEST_FONT_FAMILIES = new Set<string>([
  // Calligraphy
  'pinyon script', 'great vibes', 'alex brush', 'allura', 'parisienne', 'italianno',
  'herr von muellerhoff', 'petit formal script', 'rouge script', 'mrs saint delafield',
  'lavishly yours', 'windsong', 'corinthia', 'ballet', 'caramel', 'fleur de leah',
  'luxurious script', 'mea culpa', 'monte carlo', 'tangerine',
  // Cursive
  'dancing script', 'sacramento', 'satisfy', 'yellowtail', 'caveat', 'pacifico',
  'kaushan script', 'cookie', 'marck script', 'arizonia', 'lobster two', 'courgette',
  // Serif
  'playfair display', 'cormorant garamond', 'cinzel', 'eb garamond', 'libre baskerville',
  'lora', 'merriweather', 'bodoni moda', 'prata', 'dm serif display', 'fraunces',
  'marcellus', 'forum', 'bellefair', 'crimson pro', 'abril fatface', 'yeseva one',
  'rozha one', 'spectral', 'noto serif display',
  // Sans
  'manrope', 'montserrat', 'poppins', 'plus jakarta sans', 'urbanist', 'quicksand',
  'inter', 'dm sans', 'lato', 'raleway', 'nunito', 'work sans', 'outfit', 'jost',
  // Display
  'bebas neue', 'oswald', 'fredoka', 'lobster', 'anton', 'righteous', 'syne',
  'bungee', 'archivo black', 'cinzel decorative', 'alfa slab one',
]);

// Runtime override map populated from downloaded font metadata (exact Google Fonts categories)
const exactCategoryMap = new Map<string, FontStyleCategory>();
for (const [family, cat] of Object.entries(manifestData as Record<string, string>)) {
  if (
    cat === 'calligraphy' ||
    cat === 'cursive' ||
    cat === 'serif' ||
    cat === 'sans' ||
    cat === 'display'
  ) {
    exactCategoryMap.set(family.toLowerCase().trim(), cat);
  }
}

export function registerExactFontCategories(map: Record<string, FontStyleCategory>): void {
  for (const [family, cat] of Object.entries(map)) {
    exactCategoryMap.set(family.toLowerCase().trim(), cat);
  }
}

export function isBestFont(family: string): boolean {
  return BEST_FONT_FAMILIES.has(family.toLowerCase().trim());
}

/**
 * Classifies a font as "Paid" (commercial/proprietary license) vs "Organic" (free/open-source).
 */
export function isPaidFont(license: string | null | undefined): boolean {
  const lic = (license ?? '').toLowerCase().trim();
  if (!lic) return false;
  // Open/organic licenses always win
  if (/sil|ofl|open font|apache|mit|ubuntu|gpl|cc0|free|google fonts|organic/.test(lic)) {
    return false;
  }
  return /paid|commercial|licensed|proprietary|premium|pro|foundry|monotype|adobe|envato|creative market|myfonts|custom/.test(
    lic
  );
}

export function classifyFontStyle(family: string): FontStyleCategory {
  const low = family.toLowerCase().trim();
  const exact = exactCategoryMap.get(low);
  if (exact) return exact;

  if (
    /pinyon|great vibes|alex brush|allura|parisienne|italianno|herr von|petit formal|rouge script|mrs saint|lavish|whisper|windsong|meow|corinthia|ballet|caramel|festive|fleur|imperial|luxurious|mea culpa|monsieur|monte carlo|nauticus|passions|qwigley|ruthie|shalimar|smooch|stalemate|updock|vujahday|yesteryear|callig/.test(
      low
    )
  ) {
    return 'calligraphy';
  }
  if (
    /script|dancing|sacramento|tangerine|satisfy|yellowtail|caveat|pacifico|kaushan|cookie|marck|arizonia|bad script|bilbo|clicker|courgette|engagement|euphoria|hand|brush|pen|marker|indie|amatic|kalam|patrick|architect|shadows|permanent|neucha|gloria|reenie|cedarville|homemade|la belle|nothing you|kristi|zeyada/.test(
      low
    )
  ) {
    return 'cursive';
  }
  if (
    /playfair|cormorant|cinzel|baskerville|garamond|lora|merriweather|bodoni|prata|serif|times|caslon|crimson|spectral|bitter|arvo|domine|zilla|vollkorn|alegreya|faustina|fraunces|marcellus|forum|bellefair|cardinal|gelasio|newsreader|literata|libre|castoro|cormorant|sorts mill|goudy|old standard|tinos|nanum myeongjo|cardo|gilda|ortica|unna/.test(
      low
    )
  ) {
    return 'serif';
  }
  if (
    /abril|bebas|oswald|fredoka|lobster|anton|righteous|bungee|alfa slab|archivo black|yeseva|rozha|syne|display|bangers|titan|luckiest|stardos|black ops|creepster|monoton|fascinate|chango|ultra|sigmar|shrikhand|poetsen|concert|lilita|rubik mono|plaster|megrim|rye|limelight/.test(
      low
    )
  ) {
    return 'display';
  }
  return 'sans';
}

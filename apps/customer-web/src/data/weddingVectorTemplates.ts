export type VectorLayerBase = {
  id: string;
  label: string;
  left: number;
  top: number;
  angle?: number;
  opacity?: number;
};

export type VectorTextboxLayer = VectorLayerBase & {
  type: 'textbox';
  width: number;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic';
  textAlign?: 'left' | 'center' | 'right';
  charSpacing?: number;
  lineHeight?: number;
  fill: string;
};

export type VectorRectLayer = VectorLayerBase & {
  type: 'rect';
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  rx?: number;
  ry?: number;
};

export type VectorCircleLayer = VectorLayerBase & {
  type: 'circle';
  radius: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
};

export type VectorSvgLayer = VectorLayerBase & {
  type: 'svg';
  width: number;
  height: number;
  svg: string;
};

export type VectorFrameLayer = VectorLayerBase & {
  type: 'frame';
  width: number;
  height: number;
  frameType: 'arch' | 'rounded' | 'circle' | 'oval' | 'heart' | 'diamond' | 'square';
  placeholderText?: string;
  borderColor?: string;
};

export type VectorImageLayer = VectorLayerBase & {
  type: 'image';
  width: number;
  height: number;
  src: string;
};

export type VectorLayer =
  | VectorTextboxLayer
  | VectorRectLayer
  | VectorCircleLayer
  | VectorSvgLayer
  | VectorImageLayer
  | VectorFrameLayer;

export interface WeddingVectorTemplate {
  id: string;
  title: string;
  subtitle: string;
  subCategory: string;
  width: number;
  height: number;
  backgroundColor: string;
  themeSwatches: Array<{
    name: string;
    bg: string;
    primary: string;
    accent: string;
    text: string;
  }>;
  layers: VectorLayer[];
}

/* -------------------------------------------------------------------------- */
/* Reusable Pure Vector SVG Pieces (each inserted as its own movable element) */
/* -------------------------------------------------------------------------- */

const SVG_WEDDING_RINGS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 80" fill="none">
  <circle cx="40" cy="48" r="21" stroke="#3c3a37" stroke-width="2.2"/>
  <circle cx="70" cy="48" r="21" stroke="#3c3a37" stroke-width="2.2"/>
  <polygon points="55,14 63,24 55,31 47,24" fill="none" stroke="#3c3a37" stroke-width="2"/>
  <line x1="55" y1="5" x2="55" y2="11" stroke="#3c3a37" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="42" y1="10" x2="46" y2="14" stroke="#3c3a37" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="68" y1="10" x2="64" y2="14" stroke="#3c3a37" stroke-width="1.8" stroke-linecap="round"/>
</svg>`;

const SVG_WEDDING_RINGS_LIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 80" fill="none">
  <circle cx="40" cy="48" r="21" stroke="#f2e6ee" stroke-width="2.4"/>
  <circle cx="70" cy="48" r="21" stroke="#f2e6ee" stroke-width="2.4"/>
  <polygon points="55,14 63,24 55,31 47,24" fill="none" stroke="#f2e6ee" stroke-width="2"/>
  <line x1="55" y1="5" x2="55" y2="11" stroke="#f2e6ee" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="41" y1="10" x2="45" y2="15" stroke="#f2e6ee" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="69" y1="10" x2="65" y2="15" stroke="#f2e6ee" stroke-width="1.8" stroke-linecap="round"/>
</svg>`;

const SVG_ORNAMENT_DIVIDER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 26" fill="none">
  <line x1="6" y1="13" x2="86" y2="13" stroke="#6c5e50" stroke-width="1.3"/>
  <path d="M96 13C102 5 110 5 110 13C110 5 118 5 124 13C118 21 110 21 110 13C110 21 102 21 96 13Z" fill="#6c5e50"/>
  <line x1="134" y1="13" x2="214" y2="13" stroke="#6c5e50" stroke-width="1.3"/>
</svg>`;

const SVG_LOTUS_HANGING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 210" fill="none">
  <line x1="55" y1="0" x2="55" y2="136" stroke="#c89a56" stroke-width="1.6"/>
  <line x1="34" y1="0" x2="34" y2="95" stroke="#c89a56" stroke-width="1.2"/>
  <line x1="76" y1="0" x2="76" y2="78" stroke="#c89a56" stroke-width="1.2"/>
  <circle cx="34" cy="98" r="4" fill="#d9a65f"/>
  <circle cx="76" cy="81" r="4" fill="#d9a65f"/>
  <ellipse cx="55" cy="146" rx="13" ry="26" fill="#eb7399"/>
  <ellipse cx="36" cy="152" rx="12" ry="23" transform="rotate(-34 36 152)" fill="#f398b6"/>
  <ellipse cx="74" cy="152" rx="12" ry="23" transform="rotate(34 74 152)" fill="#f398b6"/>
  <ellipse cx="22" cy="160" rx="10" ry="18" transform="rotate(-56 22 160)" fill="#f7b6cb"/>
  <ellipse cx="88" cy="160" rx="10" ry="18" transform="rotate(56 88 160)" fill="#f7b6cb"/>
  <path d="M24 166Q55 182 86 166Q55 190 24 166Z" fill="#d84f7b"/>
  <line x1="55" y1="176" x2="55" y2="202" stroke="#c89a56" stroke-width="2.2"/>
  <polygon points="50,196 60,196 55,209" fill="#d9a65f"/>
</svg>`;

const SVG_LOTUS_BLOOM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" fill="none">
  <ellipse cx="60" cy="40" rx="14" ry="29" fill="#ec6f98"/>
  <ellipse cx="38" cy="46" rx="12" ry="25" transform="rotate(-32 38 46)" fill="#f59ab7"/>
  <ellipse cx="82" cy="46" rx="12" ry="25" transform="rotate(32 82 46)" fill="#f59ab7"/>
  <ellipse cx="24" cy="56" rx="10" ry="20" transform="rotate(-56 24 56)" fill="#f9bfd1"/>
  <ellipse cx="96" cy="56" rx="10" ry="20" transform="rotate(56 96 56)" fill="#f9bfd1"/>
  <ellipse cx="60" cy="50" rx="9" ry="16" fill="#d64271"/>
  <circle cx="60" cy="56" r="7" fill="#f7d35c"/>
  <path d="M10 74C32 62 88 62 110 74C92 86 28 86 10 74Z" fill="#1f7b58"/>
</svg>`;

const SVG_LILY_PAD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 90" fill="none">
  <path d="M75 10C115 10 144 29 144 50C144 71 114 84 75 84C36 84 6 71 6 50C6 31 32 14 68 10L75 46Z" fill="#237b59"/>
  <path d="M75 46L30 28M75 46L22 52M75 46L44 74M75 46L82 78M75 46L118 68M75 46L128 42M75 46L108 20" stroke="#47a47e" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

const SVG_MARIGOLD_TORAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 72" fill="none">
  <path d="M0 10 Q46 50 93 10 Q140 50 186 10 Q233 50 280 10 Q326 50 373 10 Q420 50 466 10 Q513 50 560 10" stroke="#2f7d32" stroke-width="3.5" fill="none"/>
  <g fill="#f59e0b">
    <circle cx="14" cy="14" r="8"/><circle cx="34" cy="24" r="8"/><circle cx="58" cy="24" r="8"/><circle cx="80" cy="14" r="8"/>
    <circle cx="107" cy="14" r="8"/><circle cx="128" cy="24" r="8"/><circle cx="152" cy="24" r="8"/><circle cx="174" cy="14" r="8"/>
    <circle cx="201" cy="14" r="8"/><circle cx="222" cy="24" r="8"/><circle cx="246" cy="24" r="8"/><circle cx="268" cy="14" r="8"/>
    <circle cx="295" cy="14" r="8"/><circle cx="316" cy="24" r="8"/><circle cx="340" cy="24" r="8"/><circle cx="362" cy="14" r="8"/>
    <circle cx="389" cy="14" r="8"/><circle cx="410" cy="24" r="8"/><circle cx="434" cy="24" r="8"/><circle cx="456" cy="14" r="8"/>
    <circle cx="483" cy="14" r="8"/><circle cx="504" cy="24" r="8"/><circle cx="528" cy="24" r="8"/><circle cx="548" cy="14" r="8"/>
  </g>
  <g fill="#ea580c">
    <circle cx="46" cy="28" r="9"/><circle cx="140" cy="28" r="9"/><circle cx="233" cy="28" r="9"/>
    <circle cx="326" cy="28" r="9"/><circle cx="420" cy="28" r="9"/><circle cx="513" cy="28" r="9"/>
  </g>
  <g fill="#facc15">
    <circle cx="46" cy="48" r="5"/><circle cx="46" cy="59" r="4"/>
    <circle cx="140" cy="48" r="5"/><circle cx="140" cy="59" r="4"/>
    <circle cx="233" cy="48" r="5"/><circle cx="233" cy="59" r="4"/>
    <circle cx="326" cy="48" r="5"/><circle cx="326" cy="59" r="4"/>
    <circle cx="420" cy="48" r="5"/><circle cx="420" cy="59" r="4"/>
    <circle cx="513" cy="48" r="5"/><circle cx="513" cy="59" r="4"/>
  </g>
  <g fill="#2e7d32">
    <path d="M22 6L28 20L16 14Z"/><path d="M72 6L78 20L66 14Z"/>
    <path d="M116 6L122 20L110 14Z"/><path d="M166 6L172 20L160 14Z"/>
    <path d="M210 6L216 20L204 14Z"/><path d="M260 6L266 20L254 14Z"/>
    <path d="M304 6L310 20L298 14Z"/><path d="M354 6L360 20L348 14Z"/>
    <path d="M398 6L404 20L392 14Z"/><path d="M448 6L454 20L442 14Z"/>
    <path d="M492 6L498 20L486 14Z"/><path d="M542 6L548 20L536 14Z"/>
  </g>
</svg>`;

const SVG_HANGING_BELL_LATKAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 220" fill="none">
  <line x1="21" y1="0" x2="21" y2="178" stroke="#d97706" stroke-width="2"/>
  <circle cx="21" cy="24" r="8" fill="#f59e0b"/>
  <circle cx="21" cy="44" r="8" fill="#ea580c"/>
  <circle cx="21" cy="64" r="8" fill="#facc15"/>
  <circle cx="21" cy="84" r="8" fill="#f59e0b"/>
  <circle cx="21" cy="104" r="8" fill="#ea580c"/>
  <circle cx="21" cy="124" r="8" fill="#facc15"/>
  <circle cx="21" cy="144" r="8" fill="#f59e0b"/>
  <path d="M8 176C8 164 34 164 34 176L38 190H4Z" fill="#ec4899"/>
  <circle cx="21" cy="195" r="5" fill="#f59e0b"/>
  <polygon points="15,200 27,200 21,218" fill="#facc15"/>
</svg>`;

const SVG_TERRACOTTA_MANDAP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 540" fill="none">
  <path d="M260 0C260 80 180 96 104 168C64 206 58 232 58 258H106C106 232 132 184 186 154C236 126 286 96 296 0Z" fill="#e88a42"/>
  <path d="M40 250H124V272C124 282 114 290 104 290H60C50 290 40 282 40 272Z" fill="#df7b33"/>
  <rect x="52" y="290" width="60" height="220" rx="4" fill="#ea8d48"/>
  <line x1="66" y1="302" x2="66" y2="498" stroke="#c96523" stroke-width="2.5"/>
  <line x1="82" y1="302" x2="82" y2="498" stroke="#c96523" stroke-width="2.5"/>
  <line x1="98" y1="302" x2="98" y2="498" stroke="#c96523" stroke-width="2.5"/>
  <rect x="40" y="504" width="84" height="28" rx="4" fill="#d9722c"/>
</svg>`;

const SVG_INDIAN_COUPLE_FLAT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 390" fill="none">
  <!-- Groom -->
  <ellipse cx="182" cy="60" rx="22" ry="26" fill="#e4b08e"/>
  <path d="M160 54C160 28 206 26 206 54C200 40 176 42 160 54Z" fill="#231917"/>
  <path d="M152 96C158 84 206 84 214 98L232 238L142 238Z" fill="#c9b48e"/>
  <rect x="150" y="238" width="28" height="122" rx="6" fill="#c9b48e"/>
  <rect x="184" y="238" width="28" height="122" rx="6" fill="#b8a17a"/>
  <path d="M210 96C236 122 246 190 226 270L202 266C218 202 212 142 194 106Z" fill="#8b1e24"/>
  <path d="M152 106L116 178L130 190L168 128Z" fill="#c9b48e"/>
  <path d="M168 100C178 134 196 134 206 100" stroke="#f5ecd7" stroke-width="4" fill="none"/>
  <!-- Bride -->
  <ellipse cx="98" cy="76" rx="19" ry="23" fill="#e7b493"/>
  <path d="M78 72C78 46 120 46 120 74C112 58 92 60 78 72Z" fill="#261918"/>
  <path d="M62 126C70 98 118 98 126 128L138 190H56Z" fill="#9c2a2e"/>
  <path d="M56 190C36 250 26 320 20 374H162C154 322 144 252 128 190Z" fill="#f3e7ce"/>
  <path d="M22 362H160V376H22Z" fill="#9c2a2e"/>
  <path d="M64 118C52 162 48 214 54 274L84 268C78 212 80 162 94 126Z" fill="#e49a80" opacity="0.9"/>
  <path d="M114 78C136 90 144 134 138 204L118 198C122 148 116 112 106 88Z" fill="#e49a80" opacity="0.88"/>
  <g fill="#9c2a2e" opacity="0.85">
    <circle cx="52" cy="238" r="3"/><circle cx="76" cy="248" r="3"/><circle cx="102" cy="242" r="3"/>
    <circle cx="44" cy="288" r="3.5"/><circle cx="72" cy="296" r="3.5"/><circle cx="104" cy="290" r="3.5"/><circle cx="132" cy="296" r="3.5"/>
    <circle cx="38" cy="336" r="3.5"/><circle cx="68" cy="340" r="3.5"/><circle cx="100" cy="336" r="3.5"/><circle cx="134" cy="340" r="3.5"/>
  </g>
</svg>`;

const SVG_BANANA_LEAVES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 210" fill="none">
  <path d="M10 205C18 130 48 56 96 14C108 42 98 118 58 205Z" fill="#4f9d3a"/>
  <path d="M26 205C56 146 112 104 192 92C194 134 152 178 96 205Z" fill="#3a812b"/>
  <path d="M58 205L88 46M96 205L168 116" stroke="#85cc5e" stroke-width="3" stroke-linecap="round"/>
  <path d="M40 120L66 112M48 92L74 84M114 148L138 132M132 168L158 152" stroke="#2f6621" stroke-width="2" opacity="0.5"/>
</svg>`;

const SVG_KALASH_POT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 86 150" fill="none">
  <rect x="18" y="64" width="6" height="82" fill="#6b3416"/>
  <rect x="62" y="64" width="6" height="82" fill="#6b3416"/>
  <circle cx="43" cy="38" r="28" fill="#d94d26"/>
  <ellipse cx="43" cy="18" rx="16" ry="7" fill="#9c2c12"/>
  <circle cx="30" cy="52" r="5" fill="#f59e0b"/><circle cx="43" cy="58" r="5" fill="#facc15"/><circle cx="56" cy="52" r="5" fill="#f59e0b"/>
  <line x1="30" y1="60" x2="30" y2="146" stroke="#f59e0b" stroke-width="4" stroke-dasharray="6 4"/>
  <line x1="43" y1="64" x2="43" y2="146" stroke="#ea580c" stroke-width="4" stroke-dasharray="6 4"/>
  <line x1="56" y1="60" x2="56" y2="146" stroke="#facc15" stroke-width="4" stroke-dasharray="6 4"/>
</svg>`;

const SVG_FESTIVE_UMBRELLA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 100" fill="none">
  <line x1="55" y1="42" x2="55" y2="96" stroke="#854d0e" stroke-width="4"/>
  <path d="M12 50C12 24 32 10 55 10C78 10 98 24 98 50Z" fill="#ec4899"/>
  <path d="M32 50C32 24 42 10 55 10C68 10 78 24 78 50Z" fill="#facc15"/>
  <path d="M46 50C46 26 50 10 55 10C60 10 64 26 64 50Z" fill="#f97316"/>
  <g fill="#facc15">
    <circle cx="18" cy="54" r="3"/><circle cx="34" cy="54" r="3"/><circle cx="55" cy="54" r="3"/><circle cx="76" cy="54" r="3"/><circle cx="92" cy="54" r="3"/>
  </g>
</svg>`;

const SVG_FLORAL_ARCH_MINT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 320" fill="none">
  <!-- Draped curtains -->
  <path d="M56 170C106 168 158 128 214 64L198 118C148 168 108 192 56 196Z" fill="#f8fafb" stroke="#dbe3e9" stroke-width="1.5"/>
  <path d="M404 170C354 168 302 128 246 64L262 118C312 168 352 192 404 196Z" fill="#f8fafb" stroke="#dbe3e9" stroke-width="1.5"/>
  <path d="M46 194L64 316L22 316L36 194Z" fill="#f3f6f8" stroke="#d4dfe6" stroke-width="1.2"/>
  <path d="M414 194L396 316L438 316L424 194Z" fill="#f3f6f8" stroke="#d4dfe6" stroke-width="1.2"/>
  <!-- Left & Right columns -->
  <rect x="44" y="180" width="38" height="140" fill="#e8b86a"/>
  <rect x="34" y="170" width="58" height="14" rx="4" fill="#d99f4a"/>
  <rect x="378" y="180" width="38" height="140" fill="#e8b86a"/>
  <rect x="368" y="170" width="58" height="14" rx="4" fill="#d99f4a"/>
  <!-- Foliage arch -->
  <path d="M62 174C62 84 138 26 230 26C322 26 398 84 398 174" stroke="#3f6e33" stroke-width="32" stroke-linecap="round" fill="none"/>
  <path d="M62 174C62 84 138 26 230 26C322 26 398 84 398 174" stroke="#5d8c49" stroke-width="20" stroke-dasharray="14 10" stroke-linecap="round" fill="none"/>
  <!-- Pink & ivory roses -->
  <g fill="#db3864">
    <circle cx="64" cy="154" r="14"/><circle cx="106" cy="88" r="14"/><circle cx="182" cy="36" r="15"/>
    <circle cx="272" cy="36" r="15"/><circle cx="348" cy="88" r="14"/><circle cx="394" cy="154" r="14"/>
  </g>
  <g fill="#fcf7df">
    <circle cx="80" cy="118" r="12"/><circle cx="144" cy="56" r="12"/><circle cx="228" cy="28" r="13"/>
    <circle cx="312" cy="56" r="12"/><circle cx="378" cy="118" r="12"/>
  </g>
</svg>`;

const SVG_BURGUNDY_PEONY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" fill="none">
  <!-- Leaves -->
  <path d="M180 86C136 44 106 16 146 6C184 16 212 52 214 96Z" fill="#7c1d26"/>
  <path d="M118 148C56 148 16 130 26 112C64 98 110 116 136 144Z" fill="#8f242d"/>
  <path d="M148 292C108 326 84 374 104 388C136 376 162 332 164 294Z" fill="#6d1720"/>
  <path d="M234 94C254 44 282 14 306 20C308 58 278 96 246 112Z" fill="#8f242d"/>
  <!-- Outer petals -->
  <ellipse cx="194" cy="196" rx="112" ry="96" fill="#68141d"/>
  <circle cx="132" cy="176" r="56" fill="#8f2530"/>
  <circle cx="212" cy="136" r="56" fill="#7a1b24"/>
  <circle cx="246" cy="212" r="58" fill="#5e111a"/>
  <circle cx="152" cy="242" r="58" fill="#7c1d26"/>
  <!-- Inner petals -->
  <circle cx="190" cy="194" r="54" fill="#a83743"/>
  <circle cx="164" cy="182" r="38" fill="#c1525e"/>
  <circle cx="206" cy="180" r="36" fill="#9c2935"/>
  <circle cx="186" cy="214" r="34" fill="#7e1b24"/>
  <!-- Golden stamen center -->
  <circle cx="188" cy="194" r="18" fill="#3f0b11"/>
  <g fill="#f5d472">
    <circle cx="182" cy="188" r="3.5"/><circle cx="194" cy="188" r="3.5"/><circle cx="188" cy="198" r="3.5"/>
    <circle cx="176" cy="196" r="2.8"/><circle cx="200" cy="196" r="2.8"/><circle cx="188" cy="182" r="2.8"/>
  </g>
</svg>`;

const SVG_WINE_LEAVES_CORNER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 150" fill="none">
  <path d="M18 140C10 92 18 46 42 18C62 50 56 96 34 140Z" fill="#7c1d26"/>
  <path d="M40 144C52 96 92 62 138 64C128 106 86 138 40 144Z" fill="#9a2f3a"/>
  <path d="M84 146C122 126 162 122 196 132C174 148 128 150 84 146Z" fill="#6d1720"/>
  <path d="M32 134L42 36M56 134L124 78" stroke="#c86b75" stroke-width="1.6" opacity="0.6"/>
</svg>`;

const SVG_ROSE_BOUQUET_CORNER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 180" fill="none">
  <g fill="#5b786a">
    <ellipse cx="48" cy="128" rx="28" ry="11" transform="rotate(-35 48 128)"/>
    <ellipse cx="116" cy="148" rx="30" ry="11" transform="rotate(-12 116 148)"/>
    <ellipse cx="164" cy="108" rx="26" ry="10" transform="rotate(-55 164 108)"/>
    <ellipse cx="78" cy="70" rx="26" ry="10" transform="rotate(-70 78 70)"/>
  </g>
  <g fill="#8aa194">
    <ellipse cx="32" cy="86" rx="24" ry="9" transform="rotate(-65 32 86)"/>
    <ellipse cx="152" cy="156" rx="26" ry="9" transform="rotate(14 152 156)"/>
  </g>
  <!-- Blush & cream roses -->
  <circle cx="74" cy="122" r="32" fill="#cfa0a4"/>
  <circle cx="74" cy="122" r="22" fill="#dfb9bc"/>
  <circle cx="74" cy="122" r="11" fill="#b87a80"/>
  <circle cx="122" cy="116" r="24" fill="#f5efe6"/>
  <circle cx="122" cy="116" r="15" fill="#e5d6c5"/>
  <circle cx="62" cy="72" r="20" fill="#d9aeb2"/>
  <circle cx="62" cy="72" r="11" fill="#f3e5e6"/>
  <circle cx="102" cy="148" r="18" fill="#ffffff"/>
</svg>`;

const SVG_GANESHA_MOTIF = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 120" fill="none">
  <path d="M55 12L44 26H66L55 12Z" fill="#dc2626"/>
  <ellipse cx="55" cy="44" rx="20" ry="18" fill="#dc2626"/>
  <ellipse cx="26" cy="44" rx="13" ry="19" fill="#dc2626"/>
  <ellipse cx="84" cy="44" rx="13" ry="19" fill="#dc2626"/>
  <path d="M55 48C55 68 42 74 42 86C42 94 52 96 58 90C54 88 52 84 56 76C62 66 64 56 62 46Z" fill="#dc2626"/>
  <path d="M30 88C30 72 80 72 80 88C84 104 68 112 55 112C42 112 26 104 30 88Z" fill="#dc2626"/>
  <circle cx="48" cy="40" r="2.5" fill="#fff3d6"/>
  <circle cx="62" cy="40" r="2.5" fill="#fff3d6"/>
  <line x1="55" y1="28" x2="55" y2="34" stroke="#fff3d6" stroke-width="2" stroke-linecap="round"/>
</svg>`;

const SVG_CARVED_ARCH_PALACE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 540" fill="none">
  <!-- Left & Right columns -->
  <rect x="44" y="64" width="66" height="440" fill="#dfd7be" stroke="#b9ad8b" stroke-width="2"/>
  <rect x="110" y="96" width="38" height="390" fill="#efe6cf" stroke="#d89d58" stroke-width="2"/>
  <rect x="450" y="64" width="66" height="440" fill="#dfd7be" stroke="#b9ad8b" stroke-width="2"/>
  <rect x="412" y="96" width="38" height="390" fill="#efe6cf" stroke="#d89d58" stroke-width="2"/>
  <!-- Top beam -->
  <rect x="30" y="34" width="500" height="32" rx="4" fill="#d9d1b6" stroke="#b9ad8b" stroke-width="2"/>
  <!-- Grand scalloped arch -->
  <path d="M110 156C140 88 206 58 280 58C354 58 420 88 450 156L424 176C396 122 344 96 280 96C216 96 164 122 136 176Z" fill="#e6dcc0" stroke="#c89a56" stroke-width="2.5"/>
  <!-- Inner lattice accent stripes -->
  <line x1="129" y1="112" x2="129" y2="470" stroke="#e4a45c" stroke-width="10" stroke-dasharray="12 10" opacity="0.6"/>
  <line x1="431" y1="112" x2="431" y2="470" stroke="#e4a45c" stroke-width="10" stroke-dasharray="12 10" opacity="0.6"/>
  <!-- Bases -->
  <rect x="32" y="486" width="90" height="24" rx="3" fill="#cfc6aa"/>
  <rect x="438" y="486" width="90" height="24" rx="3" fill="#cfc6aa"/>
</svg>`;

const SVG_PALM_LEAF_LEFT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 180" fill="none">
  <path d="M8 10C48 26 92 72 110 164" stroke="#6f8d42" stroke-width="3" fill="none"/>
  <g stroke="#7c9f48" stroke-width="4" stroke-linecap="round">
    <line x1="26" y1="22" x2="88" y2="14"/><line x1="40" y1="36" x2="104" y2="34"/>
    <line x1="54" y1="54" x2="112" y2="62"/><line x1="66" y1="74" x2="112" y2="96"/>
    <line x1="78" y1="96" x2="108" y2="132"/><line x1="36" y1="34" x2="12" y2="56"/>
    <line x1="50" y1="54" x2="16" y2="86"/><line x1="64" y1="78" x2="28" y2="118"/>
  </g>
</svg>`;

const SVG_DAISY_CORNER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 190" fill="none">
  <g fill="#6d9286">
    <ellipse cx="48" cy="112" rx="22" ry="9" transform="rotate(-48 48 112)"/>
    <ellipse cx="106" cy="50" rx="22" ry="9" transform="rotate(-18 106 50)"/>
    <ellipse cx="144" cy="40" rx="18" ry="8" transform="rotate(24 144 40)"/>
    <ellipse cx="52" cy="156" rx="18" ry="7" transform="rotate(-70 52 156)"/>
  </g>
  <!-- Big pink daisy -->
  <g transform="translate(76 66)">
    <g fill="#f9cbd5">
      <ellipse cx="0" cy="-26" rx="9" ry="18"/><ellipse cx="0" cy="26" rx="9" ry="18"/>
      <ellipse cx="-26" cy="0" rx="18" ry="9"/><ellipse cx="26" cy="0" rx="18" ry="9"/>
      <ellipse cx="-18" cy="-18" rx="9" ry="18" transform="rotate(-45 -18 -18)"/>
      <ellipse cx="18" cy="18" rx="9" ry="18" transform="rotate(-45 18 18)"/>
      <ellipse cx="18" cy="-18" rx="9" ry="18" transform="rotate(45 18 -18)"/>
      <ellipse cx="-18" cy="18" rx="9" ry="18" transform="rotate(45 -18 18)"/>
    </g>
    <circle cx="0" cy="0" r="12" fill="#9e6d68"/>
  </g>
  <!-- Small daisy -->
  <g transform="translate(128 52)">
    <g fill="#fde4ea">
      <circle cx="0" cy="-12" r="7"/><circle cx="0" cy="12" r="7"/><circle cx="-12" cy="0" r="7"/><circle cx="12" cy="0" r="7"/>
    </g>
    <circle cx="0" cy="0" r="6" fill="#c08e88"/>
  </g>
  <!-- Side daisy -->
  <g transform="translate(64 118)">
    <g fill="#fde4ea">
      <circle cx="0" cy="-12" r="7"/><circle cx="0" cy="12" r="7"/><circle cx="-12" cy="0" r="7"/><circle cx="12" cy="0" r="7"/>
    </g>
    <circle cx="0" cy="0" r="6" fill="#c08e88"/>
  </g>
</svg>`;

const SVG_CITY_SKYLINE_COUPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 190" fill="none">
  <!-- Towers -->
  <rect x="0" y="70" width="66" height="120" fill="#2e2932"/>
  <rect x="74" y="42" width="84" height="148" fill="#3a3136"/>
  <rect x="172" y="84" width="64" height="106" fill="#2e2932"/>
  <rect x="330" y="72" width="68" height="118" fill="#3a3136"/>
  <rect x="408" y="34" width="76" height="156" fill="#2e2932"/>
  <rect x="492" y="56" width="68" height="134" fill="#3a3136"/>
  <!-- Warm glowing windows -->
  <g fill="#f5d59c" opacity="0.8">
    <rect x="16" y="88" width="8" height="6"/><rect x="34" y="88" width="8" height="6"/><rect x="16" y="108" width="8" height="6"/>
    <rect x="92" y="60" width="10" height="7"/><rect x="114" y="60" width="10" height="7"/><rect x="134" y="80" width="10" height="7"/>
    <rect x="92" y="100" width="10" height="7"/><rect x="114" y="120" width="10" height="7"/>
    <rect x="348" y="90" width="10" height="6"/><rect x="368" y="110" width="10" height="6"/>
    <rect x="424" y="54" width="10" height="7"/><rect x="448" y="74" width="10" height="7"/><rect x="424" y="94" width="10" height="7"/>
    <rect x="508" y="76" width="10" height="7"/><rect x="530" y="96" width="10" height="7"/>
  </g>
  <!-- Couple silhouettes on bench -->
  <circle cx="246" cy="96" r="19" fill="#231c24"/>
  <path d="M214 146C214 118 228 96 246 96C262 96 270 118 268 146Z" fill="#231c24"/>
  <circle cx="288" cy="84" r="19" fill="#241c24"/>
  <path d="M256 146C258 114 272 102 292 102C318 102 332 118 332 146Z" fill="#e6e7ec"/>
  <!-- Wooden bench -->
  <rect x="176" y="138" width="208" height="52" rx="6" fill="#7c6348"/>
  <line x1="176" y1="158" x2="384" y2="158" stroke="#5d4833" stroke-width="2"/>
  <line x1="176" y1="176" x2="384" y2="176" stroke="#5d4833" stroke-width="2"/>
</svg>`;

const SVG_BISMILLAH_CREST = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 130" fill="none">
  <g stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
    <line x1="110" y1="10" x2="110" y2="82"/>
    <line x1="94" y1="22" x2="94" y2="70"/>
    <line x1="126" y1="20" x2="126" y2="76"/>
    <path d="M40 76C68 58 152 58 180 76C162 104 128 112 102 106C72 100 58 118 98 118C136 118 164 102 174 86"/>
    <path d="M48 92C68 82 96 86 114 96"/>
    <path d="M138 66C146 50 156 50 162 66"/>
    <circle cx="80" cy="48" r="2.5" fill="#ffffff"/>
    <circle cx="144" cy="42" r="2.5" fill="#ffffff"/>
    <path d="M62 68C70 54 84 54 90 68"/>
  </g>
</svg>`;

const SVG_MUGHAL_ARCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 660" fill="none">
  <path d="M230 0C220 34 190 54 150 66C92 84 72 126 72 162C28 176 0 218 0 272V660H460V272C460 218 432 176 388 162C388 126 368 84 310 66C270 54 240 34 230 0Z" fill="#849679"/>
</svg>`;

const SVG_WHITE_LILY_BOUQUET = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 190" fill="none">
  <g fill="#5b6e56">
    <ellipse cx="48" cy="148" rx="34" ry="11" transform="rotate(-24 48 148)"/>
    <ellipse cx="142" cy="158" rx="34" ry="10" transform="rotate(14 142 158)"/>
    <ellipse cx="174" cy="112" rx="30" ry="10" transform="rotate(-50 174 112)"/>
  </g>
  <!-- Deep burgundy peony -->
  <circle cx="172" cy="64" r="34" fill="#6b1d35"/>
  <circle cx="172" cy="64" r="22" fill="#8e2a48"/>
  <circle cx="172" cy="64" r="11" fill="#4f1024"/>
  <!-- White lily -->
  <g transform="translate(96 86)" fill="#ffffff" stroke="#e2dcd3" stroke-width="1.2">
    <ellipse cx="0" cy="-26" rx="11" ry="24"/>
    <ellipse cx="0" cy="26" rx="11" ry="24"/>
    <ellipse cx="-26" cy="0" rx="24" ry="11"/>
    <ellipse cx="26" cy="0" rx="24" ry="11"/>
    <circle cx="0" cy="0" r="8" fill="#d4b46a" stroke="none"/>
  </g>
  <circle cx="136" cy="134" r="22" fill="#faf5ec"/>
  <circle cx="136" cy="134" r="12" fill="#e5d7be"/>
</svg>`;

const SVG_PINK_BOTANICAL_SPRAY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 250" fill="none">
  <!-- Olive foliage -->
  <g fill="#5f7443">
    <ellipse cx="82" cy="54" rx="14" ry="30" transform="rotate(-18 82 54)"/>
    <ellipse cx="138" cy="72" rx="14" ry="30" transform="rotate(24 138 72)"/>
    <ellipse cx="192" cy="182" rx="14" ry="34" transform="rotate(36 192 182)"/>
    <ellipse cx="114" cy="206" rx="15" ry="32" transform="rotate(-28 114 206)"/>
  </g>
  <!-- Large coral-pink blossom -->
  <g transform="translate(52 146)">
    <circle cx="0" cy="-22" r="24" fill="#f2949c"/>
    <circle cx="22" cy="-6" r="24" fill="#f5a6ad"/>
    <circle cx="14" cy="20" r="24" fill="#eb7c86"/>
    <circle cx="-18" cy="18" r="24" fill="#f2949c"/>
    <circle cx="-22" cy="-8" r="24" fill="#f7b6bc"/>
    <circle cx="0" cy="0" r="13" fill="#e55d6a"/>
    <circle cx="0" cy="0" r="5" fill="#fff0c4"/>
  </g>
  <!-- Secondary pink blossom -->
  <g transform="translate(132 192)">
    <circle cx="0" cy="-16" r="19" fill="#f5a6ad"/>
    <circle cx="18" cy="2" r="19" fill="#eb7c86"/>
    <circle cx="-16" cy="4" r="19" fill="#f7b6bc"/>
    <circle cx="0" cy="14" r="18" fill="#f2949c"/>
    <circle cx="0" cy="2" r="9" fill="#d94f5c"/>
  </g>
  <!-- Small rose -->
  <circle cx="146" cy="108" r="20" fill="#f5a6ad"/>
  <circle cx="146" cy="108" r="11" fill="#e55d6a"/>
</svg>`;

const SVG_OLIVE_LEAVES_TOP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" fill="none">
  <g fill="#6b8045">
    <ellipse cx="48" cy="34" rx="22" ry="40" transform="rotate(-38 48 34)"/>
    <ellipse cx="116" cy="44" rx="20" ry="38" transform="rotate(14 116 44)"/>
    <ellipse cx="182" cy="36" rx="18" ry="34" transform="rotate(42 182 36)"/>
  </g>
  <line x1="20" y1="0" x2="66" y2="66" stroke="#9ab06b" stroke-width="2"/>
  <line x1="124" y1="0" x2="112" y2="74" stroke="#9ab06b" stroke-width="2"/>
</svg>`;

const SVG_ENVELOPE_POCKET = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 280" fill="none">
  <path d="M0 0L215 168L430 0V280H0Z" fill="#efe6da" stroke="#dfd3c3" stroke-width="1.5"/>
  <path d="M0 280L192 146C206 136 224 136 238 146L430 280Z" fill="#f6efe5" stroke="#dfd3c3" stroke-width="1.5"/>
</svg>`;

const SVG_LACE_BORDER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 380" fill="none">
  <rect x="6" y="6" width="398" height="368" rx="6" fill="none" stroke="#ffffff" stroke-width="10" stroke-dasharray="10 8"/>
  <rect x="20" y="20" width="370" height="340" rx="4" fill="none" stroke="#ffffff" stroke-width="3"/>
  <g fill="#ffffff">
    <circle cx="24" cy="48" r="10"/><circle cx="24" cy="112" r="10"/><circle cx="24" cy="176" r="10"/><circle cx="24" cy="240" r="10"/><circle cx="24" cy="304" r="10"/>
    <circle cx="386" cy="48" r="10"/><circle cx="386" cy="112" r="10"/><circle cx="386" cy="176" r="10"/><circle cx="386" cy="240" r="10"/><circle cx="386" cy="304" r="10"/>
    <circle cx="72" cy="24" r="10"/><circle cx="138" cy="24" r="10"/><circle cx="205" cy="24" r="10"/><circle cx="272" cy="24" r="10"/><circle cx="338" cy="24" r="10"/>
  </g>
  <g fill="#a3a893">
    <circle cx="24" cy="48" r="3.5"/><circle cx="24" cy="112" r="3.5"/><circle cx="24" cy="176" r="3.5"/><circle cx="24" cy="240" r="3.5"/><circle cx="24" cy="304" r="3.5"/>
    <circle cx="386" cy="48" r="3.5"/><circle cx="386" cy="112" r="3.5"/><circle cx="386" cy="176" r="3.5"/><circle cx="386" cy="240" r="3.5"/><circle cx="386" cy="304" r="3.5"/>
    <circle cx="72" cy="24" r="3.5"/><circle cx="138" cy="24" r="3.5"/><circle cx="205" cy="24" r="3.5"/><circle cx="272" cy="24" r="3.5"/><circle cx="338" cy="24" r="3.5"/>
  </g>
</svg>`;

const SVG_ICON_CALENDAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">
  <rect x="4" y="7" width="28" height="24" rx="4" stroke="#68141d" stroke-width="2.6"/>
  <line x1="4" y1="14" x2="32" y2="14" stroke="#68141d" stroke-width="2.6"/>
  <line x1="12" y1="3" x2="12" y2="9" stroke="#68141d" stroke-width="2.6" stroke-linecap="round"/>
  <line x1="24" y1="3" x2="24" y2="9" stroke="#68141d" stroke-width="2.6" stroke-linecap="round"/>
  <g fill="#68141d"><circle cx="12" cy="20" r="2"/><circle cx="18" cy="20" r="2"/><circle cx="24" cy="20" r="2"/><circle cx="12" cy="26" r="2"/><circle cx="18" cy="26" r="2"/></g>
</svg>`;

const SVG_ICON_HOME = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">
  <path d="M5 17L18 6L31 17V30H5Z" fill="#68141d"/>
  <rect x="14" y="20" width="8" height="10" fill="#fbf7f1"/>
</svg>`;

const SVG_ICON_CLOCK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">
  <circle cx="18" cy="18" r="13" stroke="#68141d" stroke-width="2.8"/>
  <line x1="18" y1="10" x2="18" y2="18" stroke="#68141d" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="18" y1="18" x2="24" y2="21" stroke="#68141d" stroke-width="2.8" stroke-linecap="round"/>
</svg>`;

const SVG_ICON_PIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 38" fill="none">
  <path d="M15 2C7.8 2 2 7.8 2 15C2 24.5 15 36 15 36C15 36 28 24.5 28 15C28 7.8 22.2 2 15 2Z" fill="#e6b7ba"/>
  <circle cx="15" cy="15" r="5.5" fill="#2c2544"/>
</svg>`;

const SVG_TIMELINE_GLASSES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 48" fill="none">
  <path d="M9 8H18L16 26C15.5 28 11.5 28 11 26Z" fill="#f2dfb8" stroke="#a68a5c" stroke-width="1.6"/>
  <line x1="13.5" y1="28" x2="13.5" y2="41" stroke="#a68a5c" stroke-width="1.6"/>
  <line x1="8" y1="41" x2="19" y2="41" stroke="#a68a5c" stroke-width="2"/>
  <path d="M22 8H31L29 26C28.5 28 24.5 28 24 26Z" fill="#f2dfb8" stroke="#a68a5c" stroke-width="1.6"/>
  <line x1="26.5" y1="28" x2="26.5" y2="41" stroke="#a68a5c" stroke-width="1.6"/>
  <line x1="21" y1="41" x2="32" y2="41" stroke="#a68a5c" stroke-width="2"/>
</svg>`;

const SVG_TIMELINE_DOVES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 36" fill="none">
  <path d="M6 26C10 14 20 8 28 14C22 18 18 26 6 26Z" fill="#e8e2d9" stroke="#c4b8aa" stroke-width="1.4"/>
  <path d="M50 26C46 14 36 8 28 14C34 18 38 26 50 26Z" fill="#e8e2d9" stroke="#c4b8aa" stroke-width="1.4"/>
  <circle cx="28" cy="11" r="2.2" fill="#c59a42"/>
</svg>`;

const SVG_TIMELINE_COUPLE_MINI = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 48" fill="none">
  <circle cx="16" cy="10" r="4.5" fill="#d9b29a"/>
  <path d="M8 44C10 26 12 18 16 18C20 18 22 26 24 44Z" fill="#f7f4f0" stroke="#d5cfc6" stroke-width="1.2"/>
  <circle cx="31" cy="9" r="4.5" fill="#d9b29a"/>
  <rect x="25" y="16" width="12" height="28" rx="3" fill="#4f5662"/>
</svg>`;

/* -------------------------------------------------------------------------- */
/* The 10 Recreated Layered Vector Wedding Templates                          */
/* -------------------------------------------------------------------------- */

export const WEDDING_VECTOR_TEMPLATES: WeddingVectorTemplate[] = [
  // 1. Emma & Joseph — Save the Date Lace Envelope
  {
    id: 'lace-envelope-save-the-date',
    title: 'Emma & Joseph Lace Envelope',
    subtitle: 'Vintage Save the Date inside a cream envelope',
    subCategory: 'Save the Date',
    width: 560,
    height: 780,
    backgroundColor: '#7f937d',
    themeSwatches: [
      { name: 'Garden Sage', bg: '#7f937d', primary: '#f5efe6', accent: '#efe6da', text: '#343b2e' },
      { name: 'Warm Cream', bg: '#e9dfd1', primary: '#ffffff', accent: '#dfd2c0', text: '#3f362d' },
      { name: 'Dusty Blue', bg: '#8da1b2', primary: '#f7f4ee', accent: '#e5dfd5', text: '#24313d' },
      { name: 'Blush Garden', bg: '#d9c2c0', primary: '#fffaf5', accent: '#f0dfdc', text: '#4e3032' },
    ],
    layers: [
      { id: 'bg-trees', label: 'Garden Canopy', type: 'svg', left: 0, top: 0, width: 560, height: 780, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 780"><rect width="560" height="780" fill="#a8b7b4"/><ellipse cx="110" cy="460" rx="180" ry="260" fill="#637652" opacity="0.65"/><ellipse cx="470" cy="420" rx="170" ry="290" fill="#5b6d46" opacity="0.7"/><ellipse cx="290" cy="80" rx="160" ry="140" fill="#89966b" opacity="0.6"/><ellipse cx="280" cy="720" rx="340" ry="110" fill="#8a965f" opacity="0.8"/></svg>` },
      { id: 'lace-frame', label: 'Lace Border Frame', type: 'svg', left: 68, top: 108, width: 424, height: 394, svg: SVG_LACE_BORDER },
      { id: 'card-base', label: 'Ivory Card Sheet', type: 'rect', left: 112, top: 152, width: 336, height: 420, fill: '#f2efe6', stroke: '#e5dfd3', strokeWidth: 1, rx: 6, ry: 6 },
      { id: 'txt-save', label: 'Save the Date Label', type: 'textbox', left: 132, top: 218, width: 296, text: 'SAVE THE DATE', fontFamily: 'Cinzel', fontSize: 18, fontWeight: '500', textAlign: 'center', charSpacing: 160, fill: '#4c5243' },
      { id: 'txt-emma', label: 'Bride Name', type: 'textbox', left: 118, top: 280, width: 220, text: 'Emma', fontFamily: 'Great Vibes', fontSize: 66, fontWeight: '400', textAlign: 'center', fill: '#353c2f' },
      { id: 'txt-and', label: 'Connector Word', type: 'textbox', left: 180, top: 342, width: 80, text: 'and', fontFamily: 'Cormorant Garamond', fontSize: 22, fontStyle: 'italic', textAlign: 'center', fill: '#4c5243' },
      { id: 'txt-joseph', label: 'Groom Name', type: 'textbox', left: 212, top: 336, width: 220, text: 'Joseph', fontFamily: 'Great Vibes', fontSize: 66, fontWeight: '400', textAlign: 'center', fill: '#353c2f' },
      { id: 'txt-date', label: 'Wedding Date', type: 'textbox', left: 132, top: 446, width: 296, text: '19.11.2029', fontFamily: 'Cinzel', fontSize: 20, fontWeight: '500', textAlign: 'center', charSpacing: 180, fill: '#4c5243' },
      { id: 'envelope-front', label: 'Cream Envelope Pocket', type: 'svg', left: 65, top: 414, width: 430, height: 280, svg: SVG_ENVELOPE_POCKET },
    ],
  },

  // 2. Maanvita & Darsh — Shubh Vivah Terracotta Mandap
  {
    id: 'shubh-vivah-mandap',
    title: 'Shubh Vivah Terracotta Arch',
    subtitle: 'Traditional Indian mandap with marigold toran & couple',
    subCategory: 'Wedding Ceremony',
    width: 560,
    height: 780,
    backgroundColor: '#ffffff',
    themeSwatches: [
      { name: 'Marigold Ivory', bg: '#ffffff', primary: '#e88a42', accent: '#9c2a2e', text: '#3b332f' },
      { name: 'Warm Cream', bg: '#fbf6ec', primary: '#d9722c', accent: '#8b1e24', text: '#3a2e28' },
      { name: 'Royal Blush', bg: '#fdf2f0', primary: '#c85b6a', accent: '#7a1f2d', text: '#3b2429' },
      { name: 'Emerald Gold', bg: '#f4f9f6', primary: '#1e6b4a', accent: '#c59a42', text: '#163829' },
    ],
    layers: [
      { id: 'toran-top', label: 'Marigold Toran Garland', type: 'svg', left: 0, top: 0, width: 560, height: 72, svg: SVG_MARIGOLD_TORAN },
      { id: 'mandap-arch', label: 'Terracotta Mandap Pillar', type: 'svg', left: 266, top: 96, width: 294, height: 540, svg: SVG_TERRACOTTA_MANDAP },
      { id: 'latkan-1', label: 'Hanging Latkan Left', type: 'svg', left: 332, top: 18, width: 40, height: 215, svg: SVG_HANGING_BELL_LATKAN },
      { id: 'latkan-2', label: 'Hanging Latkan Right', type: 'svg', left: 392, top: 18, width: 38, height: 190, svg: SVG_HANGING_BELL_LATKAN },
      { id: 'txt-shubh', label: 'Shubh Vivah Title', type: 'textbox', left: 36, top: 100, width: 240, text: 'शुभ विवाह', fontFamily: 'Noto Serif Devanagari', fontSize: 34, fontWeight: '600', textAlign: 'center', fill: '#a92c2e' },
      { id: 'txt-together', label: 'Host Line', type: 'textbox', left: 26, top: 210, width: 265, text: 'Together with their families', fontFamily: 'Montserrat', fontSize: 13, fontWeight: '400', textAlign: 'center', fill: '#57534e' },
      { id: 'txt-couple', label: 'Couple Names', type: 'textbox', left: 22, top: 242, width: 274, text: 'Maanvita\n&\nDarsh Chaudhry', fontFamily: 'Cormorant Garamond', fontSize: 32, fontWeight: '600', lineHeight: 1.15, textAlign: 'center', fill: '#1c1917' },
      { id: 'txt-invite', label: 'Invitation Body', type: 'textbox', left: 28, top: 362, width: 262, text: 'cordially invite you to join the\noccasion of their joyous\ncommitment on', fontFamily: 'Montserrat', fontSize: 12.5, lineHeight: 1.45, textAlign: 'center', fill: '#57534e' },
      { id: 'txt-month', label: 'Month', type: 'textbox', left: 30, top: 432, width: 256, text: 'JANUARY', fontFamily: 'Montserrat', fontSize: 13, fontWeight: '500', textAlign: 'center', charSpacing: 140, fill: '#44403c' },
      { id: 'rule-top', label: 'Date Divider Top', type: 'rect', left: 30, top: 458, width: 256, height: 1.5, fill: '#44403c' },
      { id: 'txt-day', label: 'Day Label', type: 'textbox', left: 26, top: 468, width: 86, text: 'SUNDAY', fontFamily: 'Montserrat', fontSize: 12, textAlign: 'center', fill: '#44403c' },
      { id: 'txt-date-num', label: 'Date Number', type: 'textbox', left: 112, top: 460, width: 92, text: '07', fontFamily: 'Playfair Display', fontSize: 32, fontWeight: '700', textAlign: 'center', fill: '#1c1917' },
      { id: 'txt-time', label: 'Event Time', type: 'textbox', left: 204, top: 468, width: 86, text: 'AT 11AM', fontFamily: 'Montserrat', fontSize: 12, textAlign: 'center', fill: '#44403c' },
      { id: 'rule-bot', label: 'Date Divider Bottom', type: 'rect', left: 30, top: 500, width: 256, height: 1.5, fill: '#44403c' },
      { id: 'txt-year', label: 'Year', type: 'textbox', left: 30, top: 508, width: 256, text: '2030', fontFamily: 'Montserrat', fontSize: 14, fontWeight: '500', textAlign: 'center', charSpacing: 120, fill: '#44403c' },
      { id: 'txt-venue', label: 'Venue Address', type: 'textbox', left: 28, top: 540, width: 260, text: 'at\n123 Anywhere St.,\nAny City, ST 12345', fontFamily: 'Montserrat', fontSize: 12.5, lineHeight: 1.4, textAlign: 'center', fill: '#57534e' },
      { id: 'divider-orn', label: 'Floral Divider', type: 'svg', left: 86, top: 612, width: 144, height: 18, svg: SVG_ORNAMENT_DIVIDER },
      { id: 'couple-vec', label: 'Bride & Groom Illustration', type: 'svg', left: 286, top: 344, width: 252, height: 382, svg: SVG_INDIAN_COUPLE_FLAT },
      { id: 'kalash-1', label: 'Kalash Pot Left', type: 'svg', left: 224, top: 604, width: 78, height: 142, svg: SVG_KALASH_POT },
      { id: 'kalash-2', label: 'Kalash Pot Right', type: 'svg', left: 286, top: 668, width: 58, height: 108, svg: SVG_KALASH_POT },
      { id: 'umbrella-1', label: 'Festive Umbrella Top', type: 'svg', left: 468, top: 598, width: 92, height: 86, svg: SVG_FESTIVE_UMBRELLA },
      { id: 'umbrella-2', label: 'Festive Umbrella Bottom', type: 'svg', left: 472, top: 676, width: 88, height: 80, svg: SVG_FESTIVE_UMBRELLA },
      { id: 'banana-leaves', label: 'Banana Leaves Corner', type: 'svg', left: 0, top: 572, width: 210, height: 208, svg: SVG_BANANA_LEAVES },
    ],
  },

  // 3. Maanvita & Darsh — Pastel Mint Lotus Arch
  {
    id: 'lotus-arch-wedding',
    title: 'Mint Lotus Floral Arch',
    subtitle: 'Hanging pink lotuses, floral arch & lotus pond',
    subCategory: 'Wedding Ceremony',
    width: 560,
    height: 780,
    backgroundColor: '#f3fced',
    themeSwatches: [
      { name: 'Pastel Mint', bg: '#f3fced', primary: '#1f7b58', accent: '#ec6f98', text: '#172e2b' },
      { name: 'Ivory Blossom', bg: '#fffaf4', primary: '#2d6b4f', accent: '#d9587a', text: '#1e2c26' },
      { name: 'Sky Lotus', bg: '#eef6fc', primary: '#24587e', accent: '#e06e96', text: '#142c42' },
      { name: 'Warm Peach', bg: '#fff3ec', primary: '#9c4c2f', accent: '#ec6f98', text: '#3d2219' },
    ],
    layers: [
      { id: 'lotus-hang-l', label: 'Hanging Lotus Left', type: 'svg', left: 48, top: 44, width: 100, height: 220, svg: SVG_LOTUS_HANGING },
      { id: 'lotus-hang-r', label: 'Hanging Lotus Right', type: 'svg', left: 422, top: 10, width: 92, height: 190, svg: SVG_LOTUS_HANGING },
      { id: 'txt-together', label: 'Host Line', type: 'textbox', left: 80, top: 48, width: 400, text: 'Together with their families', fontFamily: 'Cormorant Garamond', fontSize: 18, fontWeight: '500', textAlign: 'center', fill: '#223836' },
      { id: 'txt-couple', label: 'Couple Names', type: 'textbox', left: 60, top: 82, width: 440, text: 'Maanvita\n&\nDarsh Chaudhry', fontFamily: 'Cormorant Garamond', fontSize: 38, fontWeight: '600', lineHeight: 1.12, textAlign: 'center', fill: '#173030' },
      { id: 'txt-invite', label: 'Invitation Body', type: 'textbox', left: 80, top: 214, width: 400, text: 'cordially invite you to join the occasion of\ntheir joyous commitment on', fontFamily: 'Cormorant Garamond', fontSize: 17, lineHeight: 1.35, textAlign: 'center', fill: '#223836' },
      { id: 'txt-date', label: 'Wedding Date', type: 'textbox', left: 80, top: 266, width: 400, text: '20  |  March  |  2028', fontFamily: 'Cormorant Garamond', fontSize: 20, fontWeight: '700', textAlign: 'center', fill: '#173030' },
      { id: 'txt-venue', label: 'Venue Address', type: 'textbox', left: 90, top: 304, width: 380, text: 'at\n123 Anywhere St., Any\nCity, ST 12345', fontFamily: 'Cormorant Garamond', fontSize: 16.5, lineHeight: 1.35, textAlign: 'center', fill: '#223836' },
      { id: 'arch-floral', label: 'Floral Draped Arch', type: 'svg', left: 50, top: 356, width: 460, height: 320, svg: SVG_FLORAL_ARCH_MINT },
      { id: 'couple-vec', label: 'Bride & Groom', type: 'svg', left: 176, top: 478, width: 208, height: 292, svg: SVG_INDIAN_COUPLE_FLAT },
      { id: 'pad-left', label: 'Lily Pad Left', type: 'svg', left: -12, top: 682, width: 150, height: 90, svg: SVG_LILY_PAD },
      { id: 'pad-right', label: 'Lily Pad Right', type: 'svg', left: 374, top: 682, width: 162, height: 90, svg: SVG_LILY_PAD },
      { id: 'lotus-bot-l', label: 'Lotus Flower Left', type: 'svg', left: 48, top: 650, width: 108, height: 86, svg: SVG_LOTUS_BLOOM },
      { id: 'lotus-bot-r', label: 'Lotus Flower Right', type: 'svg', left: 432, top: 642, width: 112, height: 90, svg: SVG_LOTUS_BLOOM },
    ],
  },

  // 4. Dani Martinez & Olivia Wilson — Burgundy Arch & Event Timeline
  {
    id: 'burgundy-timeline-wedding',
    title: 'Burgundy Arch & Timeline',
    subtitle: 'Curved maroon arch with cream timeline panel & roses',
    subCategory: 'Wedding Ceremony',
    width: 560,
    height: 780,
    backgroundColor: '#fcf5eb',
    themeSwatches: [
      { name: 'Royal Burgundy', bg: '#fcf5eb', primary: '#5e0a12', accent: '#cfa0a4', text: '#3d1014' },
      { name: 'Forest Emerald', bg: '#f6faf7', primary: '#153d2e', accent: '#d8b66c', text: '#133025' },
      { name: 'Midnight Navy', bg: '#f4f6fa', primary: '#10203a', accent: '#d8b66c', text: '#0e1726' },
      { name: 'Dusty Plum', bg: '#faf4f8', primary: '#4e2042', accent: '#dfb6c4', text: '#36152e' },
    ],
    layers: [
      { id: 'arch-maroon', label: 'Burgundy Curved Arch', type: 'circle', left: -120, top: 132, radius: 290, fill: '#5e0a12' },
      { id: 'maroon-fill-bot', label: 'Burgundy Lower Panel', type: 'rect', left: 0, top: 400, width: 320, height: 380, fill: '#5e0a12' },
      { id: 'cream-timeline', label: 'Cream Timeline Arch', type: 'circle', left: 288, top: 300, radius: 260, fill: '#fff5e9' },
      { id: 'cream-fill-bot', label: 'Cream Timeline Base', type: 'rect', left: 288, top: 530, width: 272, height: 250, fill: '#fff5e9' },
      { id: 'floral-top-l', label: 'Floral Spray Top Left', type: 'svg', left: -10, top: 18, width: 220, height: 180, svg: SVG_ROSE_BOUQUET_CORNER },
      { id: 'floral-top-r', label: 'Floral Spray Top Right', type: 'svg', left: 344, top: 72, width: 220, height: 180, svg: SVG_ROSE_BOUQUET_CORNER },
      { id: 'floral-bot-l', label: 'Floral Spray Bottom Left', type: 'svg', left: -18, top: 590, width: 240, height: 192, svg: SVG_ROSE_BOUQUET_CORNER },
      { id: 'txt-heading', label: 'Wedding Invitation Heading', type: 'textbox', left: 60, top: 204, width: 340, text: 'Wedding invitation', fontFamily: 'Cormorant Garamond', fontSize: 27, fontWeight: '500', textAlign: 'center', fill: '#fdf3e7' },
      { id: 'txt-dani', label: 'Groom Name', type: 'textbox', left: 34, top: 262, width: 350, text: 'Dani Martinez', fontFamily: 'Great Vibes', fontSize: 52, textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-amp', label: 'Ampersand', type: 'textbox', left: 164, top: 320, width: 80, text: '&', fontFamily: 'Great Vibes', fontSize: 38, textAlign: 'center', fill: '#fdf3e7' },
      { id: 'txt-olivia', label: 'Bride Name', type: 'textbox', left: 30, top: 368, width: 340, text: 'Olivia Wilson', fontFamily: 'Great Vibes', fontSize: 52, textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-dec', label: 'Month Label', type: 'textbox', left: 34, top: 472, width: 100, text: 'DEC', fontFamily: 'Cinzel', fontSize: 18, fontWeight: '700', textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-23', label: 'Day Number', type: 'textbox', left: 26, top: 496, width: 116, text: '23', fontFamily: 'Playfair Display', fontSize: 48, fontWeight: '700', textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-2026', label: 'Year', type: 'textbox', left: 34, top: 552, width: 100, text: '2026', fontFamily: 'Cinzel', fontSize: 17, fontWeight: '700', textAlign: 'center', fill: '#ffffff' },
      { id: 'date-vbar', label: 'Vertical Divider', type: 'rect', left: 146, top: 476, width: 1.5, height: 96, fill: '#f5e4d2' },
      { id: 'txt-time', label: 'Time & Location', type: 'textbox', left: 158, top: 478, width: 120, text: '08:00 PM\nLOCATION\nDETAILS\nHERE', fontFamily: 'Montserrat', fontSize: 13.5, fontWeight: '600', lineHeight: 1.45, textAlign: 'center', fill: '#fdf3e7' },
      { id: 'timeline-line', label: 'Timeline Line', type: 'rect', left: 416, top: 412, width: 2, height: 224, fill: '#5e0a12' },
      { id: 'dot-1', label: 'Timeline Dot 1', type: 'circle', left: 411, top: 406, radius: 6, fill: '#5e0a12' },
      { id: 'dot-2', label: 'Timeline Dot 2', type: 'circle', left: 411, top: 480, radius: 6, fill: '#5e0a12' },
      { id: 'dot-3', label: 'Timeline Dot 3', type: 'circle', left: 411, top: 554, radius: 6, fill: '#5e0a12' },
      { id: 'dot-4', label: 'Timeline Dot 4', type: 'circle', left: 411, top: 628, radius: 6, fill: '#5e0a12' },
      { id: 'tl-t1', label: 'Arrival Text', type: 'textbox', left: 304, top: 394, width: 100, text: 'GUEST\nARRIVAL\n13:00 PM', fontFamily: 'Cinzel', fontSize: 11, fontWeight: '600', textAlign: 'right', fill: '#3f1014' },
      { id: 'tl-t2', label: 'Ceremony Text', type: 'textbox', left: 304, top: 468, width: 100, text: 'WEDDING\nCEREMONY\n13:00 PM', fontFamily: 'Cinzel', fontSize: 11, fontWeight: '600', textAlign: 'right', fill: '#3f1014' },
      { id: 'tl-t3', label: 'Food Text', type: 'textbox', left: 304, top: 544, width: 100, text: 'FOOD SERVED\n14:30 PM', fontFamily: 'Cinzel', fontSize: 11, fontWeight: '600', textAlign: 'right', fill: '#3f1014' },
      { id: 'tl-t4', label: 'Rukhsati Text', type: 'textbox', left: 304, top: 618, width: 100, text: 'RUKHSATI\n17:00 PM', fontFamily: 'Cinzel', fontSize: 11, fontWeight: '600', textAlign: 'right', fill: '#3f1014' },
      { id: 'tl-ic1', label: 'Couple Icon', type: 'svg', left: 446, top: 386, width: 46, height: 48, svg: SVG_TIMELINE_COUPLE_MINI },
      { id: 'tl-ic2', label: 'Rings Icon', type: 'svg', left: 444, top: 464, width: 52, height: 40, svg: SVG_WEDDING_RINGS },
      { id: 'tl-ic3', label: 'Toast Glasses Icon', type: 'svg', left: 448, top: 534, width: 40, height: 48, svg: SVG_TIMELINE_GLASSES },
      { id: 'tl-ic4', label: 'Doves Icon', type: 'svg', left: 442, top: 612, width: 56, height: 36, svg: SVG_TIMELINE_DOVES },
      { id: 'txt-addr', label: 'Bottom Address', type: 'textbox', left: 314, top: 686, width: 222, text: '123 Anywhere St., Any City,\nST 12345', fontFamily: 'Cormorant Garamond', fontSize: 15, fontWeight: '600', textAlign: 'center', fill: '#3f1014' },
    ],
  },

  // 5. Shopie & James — Editorial Save the Date & Burgundy Peony
  {
    id: 'burgundy-peony-save-date',
    title: 'Shopie & James Peony Editorial',
    subtitle: 'Ivory card with bold burgundy peony & RSVP arch badge',
    subCategory: 'Save the Date',
    width: 560,
    height: 780,
    backgroundColor: '#f8f5ee',
    themeSwatches: [
      { name: 'Wine Ivory', bg: '#f8f5ee', primary: '#68141d', accent: '#c9888e', text: '#5c141c' },
      { name: 'Emerald Ivory', bg: '#f5faf6', primary: '#174333', accent: '#d8b66c', text: '#143829' },
      { name: 'Navy Ivory', bg: '#f5f7fa', primary: '#0e192b', accent: '#c59a42', text: '#0e192b' },
      { name: 'Blush Cream', bg: '#fdf6f5', primary: '#9a3b4e', accent: '#e0a5ad', text: '#7d293b' },
    ],
    layers: [
      { id: 'peony-top', label: 'Burgundy Peony Top', type: 'svg', left: 268, top: 10, width: 312, height: 420, svg: SVG_BURGUNDY_PEONY },
      { id: 'peony-bot', label: 'Burgundy Peony Lower', type: 'svg', left: 326, top: 378, width: 270, height: 360, svg: SVG_BURGUNDY_PEONY },
      { id: 'leaves-bl', label: 'Wine Leaves Corner', type: 'svg', left: 0, top: 634, width: 210, height: 146, svg: SVG_WINE_LEAVES_CORNER },
      { id: 'txt-std', label: 'Save The Date Heading', type: 'textbox', left: 62, top: 68, width: 200, text: 'SAVE\nTHE\nDATE', fontFamily: 'Cinzel', fontSize: 44, fontWeight: '400', lineHeight: 1.05, textAlign: 'left', fill: '#68141d' },
      { id: 'txt-sub', label: 'Subtitle Line', type: 'textbox', left: 64, top: 236, width: 230, text: "YOU'RE INVITED FOR\nTHE WEDDING OF", fontFamily: 'Montserrat', fontSize: 13, fontWeight: '500', lineHeight: 1.45, textAlign: 'left', fill: '#6d3036' },
      { id: 'txt-shopie', label: 'Bride Name', type: 'textbox', left: 62, top: 294, width: 280, text: 'SHOPIE', fontFamily: 'Cinzel', fontSize: 52, fontWeight: '400', textAlign: 'left', fill: '#68141d' },
      { id: 'txt-and', label: 'And Script', type: 'textbox', left: 108, top: 356, width: 120, text: 'and', fontFamily: 'Great Vibes', fontSize: 38, textAlign: 'center', fill: '#6d3036' },
      { id: 'txt-james', label: 'Groom Name', type: 'textbox', left: 62, top: 408, width: 280, text: 'JAMES', fontFamily: 'Cinzel', fontSize: 54, fontWeight: '400', textAlign: 'left', fill: '#68141d' },
      { id: 'txt-body', label: 'Invite Paragraph', type: 'textbox', left: 62, top: 492, width: 270, text: 'We warmly invite you to join us as we celebrate our wedding day and begin a beautiful new chapter together.', fontFamily: 'Montserrat', fontSize: 11.5, lineHeight: 1.5, textAlign: 'left', fill: '#5d3236' },
      { id: 'ic-cal', label: 'Calendar Icon', type: 'svg', left: 62, top: 562, width: 28, height: 28, svg: SVG_ICON_CALENDAR },
      { id: 'txt-dt', label: 'Date Row', type: 'textbox', left: 100, top: 560, width: 180, text: '23 FEBRUARY\n2030', fontFamily: 'Montserrat', fontSize: 11.5, fontWeight: '700', lineHeight: 1.3, textAlign: 'left', fill: '#5c141c' },
      { id: 'ic-home', label: 'Venue Icon', type: 'svg', left: 62, top: 604, width: 28, height: 28, svg: SVG_ICON_HOME },
      { id: 'txt-loc', label: 'Venue Row', type: 'textbox', left: 100, top: 602, width: 200, text: 'LARANA HOTEL\n123 Anywhere St., Any City', fontFamily: 'Montserrat', fontSize: 11, fontWeight: '600', lineHeight: 1.3, textAlign: 'left', fill: '#5c141c' },
      { id: 'ic-clk', label: 'Clock Icon', type: 'svg', left: 62, top: 646, width: 28, height: 28, svg: SVG_ICON_CLOCK },
      { id: 'txt-tm', label: 'Time Row', type: 'textbox', left: 100, top: 644, width: 180, text: 'AT 3.00 PM\nOnwards', fontFamily: 'Montserrat', fontSize: 11, fontWeight: '600', lineHeight: 1.3, textAlign: 'left', fill: '#5c141c' },
      { id: 'rsvp-pill', label: 'RSVP Arch Badge', type: 'rect', left: 332, top: 556, width: 184, height: 224, fill: '#68141d', rx: 92, ry: 92 },
      { id: 'rsvp-dot', label: 'Accent Blush Circle', type: 'circle', left: 468, top: 572, radius: 22, fill: '#d29399' },
      { id: 'txt-rsvp', label: 'RSVP Contact Text', type: 'textbox', left: 356, top: 616, width: 138, text: 'FOR\nATTENDANCE\nCONFIRMATION,\nPLEASE CONTACT\nUS AT\n\nHANA:\n+123-456-7890', fontFamily: 'Montserrat', fontSize: 11.5, fontWeight: '500', lineHeight: 1.4, textAlign: 'left', fill: '#faf5ef' },
    ],
  },

  // 6. Maanvita & Darsh — Royal Carved Mandap & Ganesha
  {
    id: 'royal-mandap-ganesha',
    title: 'Royal Carved Mandap & Ganesha',
    subtitle: 'Grand sandstone arch, Ganesha motif, palms & lotus pond',
    subCategory: 'Wedding Ceremony',
    width: 560,
    height: 780,
    backgroundColor: '#fdf4dc',
    themeSwatches: [
      { name: 'Palace Sand', bg: '#fdf4dc', primary: '#d89d58', accent: '#dc2626', text: '#3e2d1a' },
      { name: 'Ivory Gold', bg: '#fffaf0', primary: '#c59a42', accent: '#9c2222', text: '#2f2416' },
      { name: 'Royal Rose', bg: '#fdf0ee', primary: '#b96d6b', accent: '#9e2638', text: '#3b1e20' },
      { name: 'Sage Temple', bg: '#f4f8f1', primary: '#6f8d42', accent: '#b83227', text: '#24351c' },
    ],
    layers: [
      { id: 'palace-arch', label: 'Carved Mandap Arch', type: 'svg', left: 0, top: 44, width: 560, height: 540, svg: SVG_CARVED_ARCH_PALACE },
      { id: 'toran-top', label: 'Top Floral Garlands', type: 'svg', left: 0, top: 0, width: 560, height: 68, svg: SVG_MARIGOLD_TORAN },
      { id: 'palm-l', label: 'Palm Fronds Left', type: 'svg', left: -12, top: 204, width: 120, height: 180, svg: SVG_PALM_LEAF_LEFT },
      { id: 'palm-r', label: 'Palm Fronds Right', type: 'svg', left: 454, top: 214, width: 120, height: 180, svg: SVG_PALM_LEAF_LEFT },
      { id: 'ganesha', label: 'Ganesha Crest Motif', type: 'svg', left: 242, top: 112, width: 76, height: 84, svg: SVG_GANESHA_MOTIF },
      { id: 'txt-mantra', label: 'Blessing Mantra', type: 'textbox', left: 110, top: 206, width: 340, text: '|| SHREE GANESHAYA NAMHA ||', fontFamily: 'Cinzel', fontSize: 12, fontWeight: '600', textAlign: 'center', charSpacing: 100, fill: '#b86246' },
      { id: 'txt-host', label: 'Host Line', type: 'textbox', left: 140, top: 242, width: 280, text: 'TOGETHER WITH THEIR\nFAMILIES', fontFamily: 'Montserrat', fontSize: 12, fontWeight: '500', lineHeight: 1.4, textAlign: 'center', fill: '#3d362c' },
      { id: 'txt-couple', label: 'Couple Names', type: 'textbox', left: 140, top: 292, width: 280, text: 'MAANVITA\n&\nDARSH', fontFamily: 'Cinzel', fontSize: 28, fontWeight: '700', lineHeight: 1.25, textAlign: 'center', fill: '#2c3d28' },
      { id: 'txt-body', label: 'Invitation Body', type: 'textbox', left: 132, top: 410, width: 296, text: 'CORDIALLY INVITE YOU AND YOUR FAMILY TO JOIN THE OCCASION OF THEIR JOYOUS WEDDING FESTIVITIES ON', fontFamily: 'Montserrat', fontSize: 11, fontWeight: '500', lineHeight: 1.5, textAlign: 'center', fill: '#3d362c' },
      { id: 'div-1', label: 'Top Divider', type: 'rect', left: 170, top: 482, width: 220, height: 1, fill: '#8b7b5d' },
      { id: 'txt-date', label: 'Wedding Date', type: 'textbox', left: 140, top: 494, width: 280, text: 'NOVEMBER\nMONDAY | 16 | 2026', fontFamily: 'Montserrat', fontSize: 13.5, fontWeight: '700', lineHeight: 1.4, textAlign: 'center', charSpacing: 80, fill: '#2c3d28' },
      { id: 'div-2', label: 'Bottom Divider', type: 'rect', left: 170, top: 544, width: 220, height: 1, fill: '#8b7b5d' },
      { id: 'txt-venue', label: 'Venue Address', type: 'textbox', left: 150, top: 562, width: 260, text: '123 ANYWHERE\nST., ANY CITY,\nST 12345', fontFamily: 'Montserrat', fontSize: 12, fontWeight: '500', lineHeight: 1.4, textAlign: 'center', fill: '#3d362c' },
      { id: 'txt-rsvp', label: 'RSVP Contact', type: 'textbox', left: 150, top: 642, width: 260, text: 'RSVP BY\n+123-456-7890', fontFamily: 'Montserrat', fontSize: 11.5, fontWeight: '600', lineHeight: 1.35, textAlign: 'center', fill: '#3d362c' },
      { id: 'lotus-l', label: 'Lotus Pond Left', type: 'svg', left: 6, top: 668, width: 140, height: 112, svg: SVG_LOTUS_BLOOM },
      { id: 'lotus-c', label: 'Lotus Pond Center', type: 'svg', left: 190, top: 678, width: 136, height: 104, svg: SVG_LOTUS_BLOOM },
      { id: 'lotus-r', label: 'Lotus Pond Right', type: 'svg', left: 418, top: 664, width: 142, height: 112, svg: SVG_LOTUS_BLOOM },
    ],
  },

  // 7. Connor & Samira — Starlight City Skyline
  {
    id: 'starlight-city-wedding',
    title: 'Starlight City Skyline',
    subtitle: 'Midnight sky, moon, daisy corners & couple on bench',
    subCategory: 'Reception',
    width: 560,
    height: 780,
    backgroundColor: '#0e1930',
    themeSwatches: [
      { name: 'Midnight Blush', bg: '#0e1930', primary: '#2d2642', accent: '#f5ccd6', text: '#e8b9be' },
      { name: 'Starlight Plum', bg: '#1e1633', primary: '#382a54', accent: '#f5d2dc', text: '#f5dce3' },
      { name: 'Deep Emerald', bg: '#0d221c', primary: '#1b3830', accent: '#f2d59b', text: '#f5e1b8' },
      { name: 'Charcoal Gold', bg: '#14171d', primary: '#242934', accent: '#dfb663', text: '#f2d59b' },
    ],
    layers: [
      { id: 'inner-card', label: 'Translucent Night Frame', type: 'rect', left: 54, top: 38, width: 452, height: 590, fill: '#2c2544', opacity: 0.9, rx: 32, ry: 32 },
      { id: 'moon', label: 'Glowing Moon', type: 'circle', left: -24, top: 244, radius: 42, fill: '#f6efc8' },
      { id: 'rings', label: 'Wedding Rings Icon', type: 'svg', left: 232, top: 8, width: 96, height: 68, svg: SVG_WEDDING_RINGS_LIGHT },
      { id: 'daisy-tl', label: 'Daisy Bouquet Top Left', type: 'svg', left: 12, top: 26, width: 196, height: 176, svg: SVG_DAISY_CORNER },
      { id: 'daisy-br', label: 'Daisy Bouquet Bottom Right', type: 'svg', left: 332, top: 446, width: 204, height: 184, svg: SVG_DAISY_CORNER },
      { id: 'txt-join', label: 'Header Label', type: 'textbox', left: 90, top: 92, width: 380, text: 'JOIN US\nFOR THE WEDDING OF', fontFamily: 'Urbanist', fontSize: 18, fontWeight: '500', lineHeight: 1.45, textAlign: 'center', charSpacing: 110, fill: '#e6b7ba' },
      { id: 'txt-names', label: 'Couple Names', type: 'textbox', left: 74, top: 172, width: 412, text: 'Connor &\nSamira', fontFamily: 'Great Vibes', fontSize: 66, lineHeight: 1.05, textAlign: 'center', fill: '#e8b9be' },
      { id: 'txt-thu', label: 'Day Label', type: 'textbox', left: 130, top: 344, width: 90, text: 'THU', fontFamily: 'Urbanist', fontSize: 20, fontWeight: '500', textAlign: 'center', fill: '#e6b7ba' },
      { id: 'div-l', label: 'Left Date Divider', type: 'rect', left: 222, top: 326, width: 2, height: 64, fill: '#e6b7ba' },
      { id: 'txt-24', label: 'Day Number', type: 'textbox', left: 226, top: 330, width: 108, text: '24', fontFamily: 'Urbanist', fontSize: 48, fontWeight: '500', textAlign: 'center', fill: '#f2c8cb' },
      { id: 'div-r', label: 'Right Date Divider', type: 'rect', left: 336, top: 326, width: 2, height: 64, fill: '#e6b7ba' },
      { id: 'txt-2025', label: 'Year', type: 'textbox', left: 342, top: 344, width: 90, text: '2025', fontFamily: 'Urbanist', fontSize: 20, fontWeight: '500', textAlign: 'center', fill: '#e6b7ba' },
      { id: 'txt-time', label: 'Event Time', type: 'textbox', left: 110, top: 412, width: 340, text: '8:00AM - 10:00AM', fontFamily: 'Urbanist', fontSize: 18, fontWeight: '500', textAlign: 'center', charSpacing: 90, fill: '#e6b7ba' },
      { id: 'pin-ic', label: 'Location Pin Icon', type: 'svg', left: 162, top: 458, width: 26, height: 34, svg: SVG_ICON_PIN },
      { id: 'txt-loc', label: 'Venue Address', type: 'textbox', left: 196, top: 456, width: 210, text: '123 ANYWHERE\nST., ANY CITY', fontFamily: 'Urbanist', fontSize: 18, fontWeight: '500', lineHeight: 1.35, textAlign: 'left', fill: '#e6b7ba' },
      { id: 'txt-footer', label: 'Closing Note', type: 'textbox', left: 90, top: 530, width: 380, text: 'WE LOOK FORWARD TO\nCELEBRATING WITH YOU!', fontFamily: 'Urbanist', fontSize: 17, fontWeight: '500', lineHeight: 1.4, textAlign: 'center', charSpacing: 80, fill: '#e6b7ba' },
      { id: 'skyline', label: 'City Skyline & Couple', type: 'svg', left: 0, top: 590, width: 560, height: 190, svg: SVG_CITY_SKYLINE_COUPLE },
    ],
  },

  // 8. Olivia Wilson & Adam Williams — Sage Mughal Arch
  {
    id: 'sage-nikah-arch',
    title: 'Sage Mughal Dome Arch',
    subtitle: 'Olive dome arch with Bismillah calligraphy & lilies',
    subCategory: 'Wedding Ceremony',
    width: 560,
    height: 780,
    backgroundColor: '#f6f5ee',
    themeSwatches: [
      { name: 'Olive Sage', bg: '#f6f5ee', primary: '#849679', accent: '#6b1d35', text: '#ffffff' },
      { name: 'Emerald Arch', bg: '#f5faf6', primary: '#1e523d', accent: '#d8b66c', text: '#ffffff' },
      { name: 'Navy Arch', bg: '#f4f6fa', primary: '#152c4a', accent: '#dfb663', text: '#f6e7c2' },
      { name: 'Blush Taupe', bg: '#faf4f2', primary: '#9f7d74', accent: '#6e2432', text: '#ffffff' },
    ],
    layers: [
      { id: 'mughal-arch', label: 'Sage Mughal Arch', type: 'svg', left: 50, top: 48, width: 460, height: 678, svg: SVG_MUGHAL_ARCH },
      { id: 'floral-tr', label: 'Lily Bouquet Top Right', type: 'svg', left: 326, top: -6, width: 240, height: 196, svg: SVG_WHITE_LILY_BOUQUET },
      { id: 'floral-bl', label: 'Lily Bouquet Bottom Left', type: 'svg', left: -12, top: 562, width: 230, height: 196, svg: SVG_WHITE_LILY_BOUQUET },
      { id: 'floral-br', label: 'Lily Bouquet Bottom Right', type: 'svg', left: 356, top: 590, width: 210, height: 178, svg: SVG_WHITE_LILY_BOUQUET },
      { id: 'bismillah', label: 'Bismillah Calligraphy', type: 'svg', left: 192, top: 118, width: 176, height: 104, svg: SVG_BISMILLAH_CREST },
      { id: 'txt-host', label: 'Host Line', type: 'textbox', left: 90, top: 248, width: 380, text: 'TOGETHER WITH THEIR FAMILIES', fontFamily: 'Montserrat', fontSize: 13.5, fontWeight: '600', textAlign: 'center', charSpacing: 90, fill: '#ffffff' },
      { id: 'txt-olivia', label: 'Bride Name', type: 'textbox', left: 90, top: 288, width: 380, text: 'Olivia Wilson', fontFamily: 'Great Vibes', fontSize: 52, textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-and', label: 'And Label', type: 'textbox', left: 200, top: 352, width: 160, text: 'AND', fontFamily: 'Montserrat', fontSize: 14, fontWeight: '600', textAlign: 'center', charSpacing: 120, fill: '#ffffff' },
      { id: 'txt-adam', label: 'Groom Name', type: 'textbox', left: 90, top: 378, width: 380, text: 'Adam Williams', fontFamily: 'Great Vibes', fontSize: 52, textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-req', label: 'Invitation Line', type: 'textbox', left: 90, top: 454, width: 380, text: 'REQUEST THE PLEASURE OF YOUR\nPRESENCE AT THEIR WEDDING', fontFamily: 'Montserrat', fontSize: 13.5, fontWeight: '500', lineHeight: 1.45, textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-oct', label: 'Month Label', type: 'textbox', left: 200, top: 514, width: 160, text: 'OCT', fontFamily: 'Montserrat', fontSize: 15, fontWeight: '600', textAlign: 'center', charSpacing: 140, fill: '#ffffff' },
      { id: 'rule-t1', label: 'Date Rule Top', type: 'rect', left: 102, top: 540, width: 122, height: 1.5, fill: '#ffffff' },
      { id: 'rule-t2', label: 'Date Rule Top Right', type: 'rect', left: 336, top: 540, width: 122, height: 1.5, fill: '#ffffff' },
      { id: 'txt-sun', label: 'Day Label', type: 'textbox', left: 102, top: 548, width: 122, text: 'SUNDAY', fontFamily: 'Montserrat', fontSize: 14, fontWeight: '500', textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-20', label: 'Day Number', type: 'textbox', left: 224, top: 534, width: 112, text: '20', fontFamily: 'Urbanist', fontSize: 48, fontWeight: '700', textAlign: 'center', fill: '#ffffff' },
      { id: 'txt-8am', label: 'Event Time', type: 'textbox', left: 336, top: 548, width: 122, text: 'AT 8 AM', fontFamily: 'Montserrat', fontSize: 14, fontWeight: '500', textAlign: 'center', fill: '#ffffff' },
      { id: 'rule-b1', label: 'Date Rule Bottom', type: 'rect', left: 102, top: 576, width: 122, height: 1.5, fill: '#ffffff' },
      { id: 'rule-b2', label: 'Date Rule Bottom Right', type: 'rect', left: 336, top: 576, width: 122, height: 1.5, fill: '#ffffff' },
      { id: 'txt-yr', label: 'Year', type: 'textbox', left: 200, top: 590, width: 160, text: '2024', fontFamily: 'Montserrat', fontSize: 15, fontWeight: '600', textAlign: 'center', charSpacing: 140, fill: '#ffffff' },
      { id: 'txt-venue', label: 'Venue Address', type: 'textbox', left: 96, top: 622, width: 368, text: 'AT BORCELLE HOTEL AND\nRESTAURANT\n123 ANYWHERE ST., ANY CITY', fontFamily: 'Montserrat', fontSize: 13.5, fontWeight: '500', lineHeight: 1.4, textAlign: 'center', fill: '#ffffff' },
    ],
  },

  // 9. Olivia & Richard — Minimal Editorial Photo Frame
  {
    id: 'editorial-photo-wedding',
    title: 'Olivia & Richard Photo Frame',
    subtitle: 'Minimal bordered wedding invite with uploadable photo slot',
    subCategory: 'Engagement',
    width: 560,
    height: 780,
    backgroundColor: '#ebe6e4',
    themeSwatches: [
      { name: 'Dove Gray', bg: '#ebe6e4', primary: '#6f6660', accent: '#c59a42', text: '#57504b' },
      { name: 'Ivory Cream', bg: '#faf6ef', primary: '#7a6850', accent: '#c59a42', text: '#3e3528' },
      { name: 'Blush Linen', bg: '#f6ebe9', primary: '#8f6165', accent: '#c59a42', text: '#523437' },
      { name: 'Soft Sage', bg: '#eaf0ea', primary: '#546b57', accent: '#b98e3b', text: '#2e3e30' },
    ],
    layers: [
      { id: 'outer-border', label: 'Outer Border Frame', type: 'rect', left: 28, top: 28, width: 504, height: 724, fill: 'transparent', stroke: '#7a706a', strokeWidth: 2 },
      { id: 'photo-slot', label: 'Couple Photo Frame', type: 'frame', left: 52, top: 52, width: 456, height: 472, frameType: 'square', placeholderText: 'Click to upload\nyour couple photo', borderColor: '#b9aeaa' },
      { id: 'txt-d1', label: 'Date Day', type: 'textbox', left: 416, top: 82, width: 72, text: '14', fontFamily: 'Cinzel', fontSize: 38, fontWeight: '500', textAlign: 'center', fill: '#3d3936' },
      { id: 'dline-1', label: 'Date Rule 1', type: 'rect', left: 422, top: 132, width: 60, height: 1.5, fill: '#3d3936' },
      { id: 'txt-d2', label: 'Date Month', type: 'textbox', left: 416, top: 140, width: 72, text: '05', fontFamily: 'Cinzel', fontSize: 38, fontWeight: '500', textAlign: 'center', fill: '#3d3936' },
      { id: 'dline-2', label: 'Date Rule 2', type: 'rect', left: 422, top: 190, width: 60, height: 1.5, fill: '#3d3936' },
      { id: 'txt-d3', label: 'Date Year', type: 'textbox', left: 416, top: 198, width: 72, text: '30', fontFamily: 'Cinzel', fontSize: 38, fontWeight: '500', textAlign: 'center', fill: '#3d3936' },
      { id: 'rings', label: 'Wedding Rings Icon', type: 'svg', left: 234, top: 500, width: 92, height: 66, svg: SVG_WEDDING_RINGS },
      { id: 'txt-olivia', label: 'Bride Name', type: 'textbox', left: 90, top: 568, width: 380, text: 'OLIVIA', fontFamily: 'Cinzel', fontSize: 40, fontWeight: '400', textAlign: 'center', charSpacing: 160, fill: '#5d554f' },
      { id: 'txt-and', label: 'And Script', type: 'textbox', left: 200, top: 614, width: 160, text: 'and', fontFamily: 'Great Vibes', fontSize: 34, textAlign: 'center', fill: '#5d554f' },
      { id: 'txt-richard', label: 'Groom Name', type: 'textbox', left: 90, top: 650, width: 380, text: 'RICHARD', fontFamily: 'Cinzel', fontSize: 40, fontWeight: '400', textAlign: 'center', charSpacing: 160, fill: '#5d554f' },
      { id: 'txt-footer', label: 'Wedding Subtitle', type: 'textbox', left: 90, top: 706, width: 380, text: 'WEDDING INVITATION', fontFamily: 'Montserrat', fontSize: 14, fontWeight: '500', textAlign: 'center', charSpacing: 180, fill: '#6e665f' },
    ],
  },

  // 10. Richard & Olivia — Polaroid Botanical Photo Frame
  {
    id: 'polaroid-botanical-wedding',
    title: 'Richard & Olivia Polaroid Floral',
    subtitle: 'White Polaroid photo slot with olive badge & pink roses',
    subCategory: 'Engagement',
    width: 560,
    height: 780,
    backgroundColor: '#f3f2ed',
    themeSwatches: [
      { name: 'Olive Blossom', bg: '#f3f2ed', primary: '#6c7250', accent: '#f2949c', text: '#6c7250' },
      { name: 'Sage Ivory', bg: '#f5f8f4', primary: '#4f6d52', accent: '#e5a3ac', text: '#3a523c' },
      { name: 'Burgundy Cream', bg: '#faf4f2', primary: '#6e1f2f', accent: '#df9aa2', text: '#5c1826' },
      { name: 'Warm Sand', bg: '#f7f1e6', primary: '#7a6345', accent: '#d89386', text: '#5c4932' },
    ],
    layers: [
      { id: 'leaves-top', label: 'Olive Leaves Top', type: 'svg', left: 320, top: 0, width: 240, height: 120, svg: SVG_OLIVE_LEAVES_TOP },
      { id: 'floral-bl', label: 'Pink Botanical Bouquet', type: 'svg', left: -12, top: 526, width: 262, height: 254, svg: SVG_PINK_BOTANICAL_SPRAY },
      { id: 'date-badge', label: 'Olive Date Badge', type: 'rect', left: 138, top: 54, width: 96, height: 214, fill: '#6c7250' },
      { id: 'txt-vert', label: 'Vertical Side Text', type: 'textbox', left: 26, top: 108, width: 120, text: 'Wedding\nInvitation', fontFamily: 'Montserrat', fontSize: 18, fontWeight: '500', lineHeight: 1.25, textAlign: 'center', angle: -90, fill: '#6c7250' },
      { id: 'txt-badge-date', label: 'Stacked Date', type: 'textbox', left: 140, top: 76, width: 92, text: '20\n12\n24', fontFamily: 'Urbanist', fontSize: 36, fontWeight: '700', lineHeight: 1.38, textAlign: 'center', fill: '#ffffff' },
      { id: 'polaroid-bg', label: 'White Polaroid Card', type: 'rect', left: 234, top: 48, width: 296, height: 470, fill: '#ffffff', stroke: '#e6e3dc', strokeWidth: 1.5, rx: 4, ry: 4 },
      { id: 'polaroid-photo', label: 'Polaroid Photo Frame', type: 'frame', left: 254, top: 68, width: 256, height: 356, frameType: 'rounded', placeholderText: 'Click to add\nyour photo here', borderColor: '#d0d5cb' },
      { id: 'txt-names', label: 'Couple Names', type: 'textbox', left: 236, top: 544, width: 298, text: 'Richard\n& Olivia', fontFamily: 'Playfair Display', fontSize: 52, fontWeight: '700', lineHeight: 1.05, textAlign: 'center', fill: '#6c7250' },
      { id: 'txt-addr', label: 'Venue Address', type: 'textbox', left: 254, top: 680, width: 268, text: '123 Anywhere St., Any\nCity, ST 12345', fontFamily: 'Montserrat', fontSize: 15, fontWeight: '500', lineHeight: 1.4, textAlign: 'center', fill: '#6c7250' },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Children's Day Party Vector Pieces (separate movable & recolorable layers) */
/* -------------------------------------------------------------------------- */

const SVG_SKY_CLOUDS_BG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 780" fill="none">
  <defs>
    <linearGradient id="cdSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d8f0fc"/>
      <stop offset="45%" stop-color="#bde2f7"/>
      <stop offset="78%" stop-color="#cde8f8"/>
      <stop offset="100%" stop-color="#e1f2fc"/>
    </linearGradient>
  </defs>
  <rect width="560" height="780" fill="url(#cdSky)"/>
  <g fill="#f4fbff" opacity="0.72">
    <ellipse cx="90" cy="110" rx="130" ry="62"/>
    <ellipse cx="220" cy="86" rx="140" ry="56"/>
    <ellipse cx="430" cy="128" rx="150" ry="68"/>
    <ellipse cx="520" cy="240" rx="120" ry="70"/>
    <ellipse cx="64" cy="296" rx="110" ry="78"/>
    <ellipse cx="320" cy="220" rx="170" ry="86" opacity="0.48"/>
    <ellipse cx="460" cy="390" rx="140" ry="90" opacity="0.6"/>
    <ellipse cx="120" cy="460" rx="150" ry="80" opacity="0.55"/>
    <ellipse cx="290" cy="520" rx="180" ry="70" opacity="0.6"/>
  </g>
</svg>`;

const SVG_BUNTING_LEFT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 68" fill="none">
  <path d="M0 14 Q105 40 210 12" stroke="#85929e" stroke-width="1.8" fill="none"/>
  <polygon points="4,16 32,20 14,56" fill="#e65c7a"/>
  <polygon points="34,21 62,25 46,60" fill="#599ad3"/>
  <polygon points="64,25 92,27 78,62" fill="#f9d061"/>
  <polygon points="94,27 122,27 110,62" fill="#e65c7a"/>
  <polygon points="124,26 150,24 138,58" fill="#599ad3"/>
  <polygon points="152,23 178,19 166,52" fill="#f49d56"/>
  <polygon points="180,18 206,13 196,44" fill="#f9d061"/>
</svg>`;

const SVG_BUNTING_RIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 68" fill="none">
  <path d="M0 12 Q105 40 210 14" stroke="#85929e" stroke-width="1.8" fill="none"/>
  <polygon points="4,13 30,18 14,44" fill="#f49d56"/>
  <polygon points="32,19 58,23 44,52" fill="#e65c7a"/>
  <polygon points="60,24 86,26 72,58" fill="#4682b4"/>
  <polygon points="88,27 116,27 102,62" fill="#f9d061"/>
  <polygon points="118,27 146,25 134,62" fill="#599ad3"/>
  <polygon points="148,25 176,21 164,60" fill="#e65c7a"/>
  <polygon points="178,20 206,16 196,56" fill="#4d8ec7"/>
</svg>`;

const SVG_TOP_VINE_GARLAND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 56" fill="none">
  <path d="M4 10 Q110 40 216 10" stroke="#4f8335" stroke-width="4" stroke-linecap="round" fill="none"/>
  <g fill="#5b963d">
    <ellipse cx="24" cy="18" rx="11" ry="5" transform="rotate(28 24 18)"/>
    <ellipse cx="48" cy="24" rx="11" ry="5" transform="rotate(-18 48 24)"/>
    <ellipse cx="76" cy="30" rx="12" ry="5.5" transform="rotate(22 76 30)"/>
    <ellipse cx="110" cy="32" rx="13" ry="6"/>
    <ellipse cx="144" cy="30" rx="12" ry="5.5" transform="rotate(-22 144 30)"/>
    <ellipse cx="172" cy="24" rx="11" ry="5" transform="rotate(18 172 24)"/>
    <ellipse cx="196" cy="18" rx="11" ry="5" transform="rotate(-28 196 18)"/>
    <ellipse cx="62" cy="14" rx="10" ry="5" transform="rotate(42 62 14)"/>
    <ellipse cx="158" cy="14" rx="10" ry="5" transform="rotate(-42 158 14)"/>
  </g>
  <g fill="#7bb654">
    <ellipse cx="36" cy="28" rx="9" ry="4" transform="rotate(48 36 28)"/>
    <ellipse cx="92" cy="38" rx="10" ry="4.5" transform="rotate(16 92 38)"/>
    <ellipse cx="128" cy="38" rx="10" ry="4.5" transform="rotate(-16 128 38)"/>
    <ellipse cx="184" cy="28" rx="9" ry="4" transform="rotate(-48 184 28)"/>
  </g>
  <g fill="#f9e270">
    <circle cx="42" cy="20" r="3.5"/><circle cx="88" cy="28" r="3.5"/><circle cx="114" cy="22" r="3"/><circle cx="148" cy="26" r="3.5"/><circle cx="178" cy="19" r="3.5"/>
  </g>
  <g fill="#fffdf2">
    <circle cx="64" cy="24" r="3"/><circle cx="126" cy="32" r="3"/><circle cx="100" cy="34" r="2.8"/>
  </g>
</svg>`;

const SVG_BRANCH_LEFT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" fill="none">
  <path d="M0 78 Q46 72 86 92 Q108 100 124 88" stroke="#7d5d3b" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M40 78 Q58 50 76 34" stroke="#7d5d3b" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g fill="#6ea64b">
    <ellipse cx="26" cy="58" rx="12" ry="5" transform="rotate(-24 26 58)"/>
    <ellipse cx="52" cy="48" rx="11" ry="4.5" transform="rotate(-40 52 48)"/>
    <ellipse cx="78" cy="32" rx="10" ry="4.5" transform="rotate(-35 78 32)"/>
    <ellipse cx="68" cy="70" rx="11" ry="4.5" transform="rotate(18 68 70)"/>
    <ellipse cx="96" cy="82" rx="12" ry="4.5" transform="rotate(-14 96 82)"/>
    <ellipse cx="114" cy="74" rx="10" ry="4" transform="rotate(-26 114 74)"/>
    <ellipse cx="46" cy="96" rx="11" ry="4.5" transform="rotate(34 46 96)"/>
  </g>
  <g fill="#8ec164">
    <ellipse cx="18" cy="92" rx="10" ry="4" transform="rotate(18 18 92)"/>
    <ellipse cx="86" cy="58" rx="10" ry="4" transform="rotate(-28 86 58)"/>
    <ellipse cx="104" cy="98" rx="10" ry="4" transform="rotate(18 104 98)"/>
  </g>
</svg>`;

const SVG_BRANCH_RIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" fill="none">
  <path d="M130 78 Q84 72 44 92 Q22 100 6 88" stroke="#7d5d3b" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M90 78 Q72 50 54 34" stroke="#7d5d3b" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g fill="#6ea64b">
    <ellipse cx="104" cy="58" rx="12" ry="5" transform="rotate(24 104 58)"/>
    <ellipse cx="78" cy="48" rx="11" ry="4.5" transform="rotate(40 78 48)"/>
    <ellipse cx="52" cy="32" rx="10" ry="4.5" transform="rotate(35 52 32)"/>
    <ellipse cx="62" cy="70" rx="11" ry="4.5" transform="rotate(-18 62 70)"/>
    <ellipse cx="34" cy="82" rx="12" ry="4.5" transform="rotate(14 34 82)"/>
    <ellipse cx="16" cy="74" rx="10" ry="4" transform="rotate(26 16 74)"/>
    <ellipse cx="84" cy="96" rx="11" ry="4.5" transform="rotate(-34 84 96)"/>
  </g>
  <g fill="#8ec164">
    <ellipse cx="112" cy="92" rx="10" ry="4" transform="rotate(-18 112 92)"/>
    <ellipse cx="44" cy="58" rx="10" ry="4" transform="rotate(28 44 58)"/>
    <ellipse cx="26" cy="98" rx="10" ry="4" transform="rotate(-18 26 98)"/>
  </g>
</svg>`;

const SVG_MEADOW_BUSHES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 190" fill="none">
  <g fill="#9ed06b">
    <ellipse cx="60" cy="116" rx="84" ry="58"/>
    <ellipse cx="190" cy="126" rx="92" ry="54"/>
    <ellipse cx="360" cy="118" rx="96" ry="58"/>
    <ellipse cx="496" cy="108" rx="88" ry="64"/>
  </g>
  <g fill="#73b149">
    <ellipse cx="32" cy="138" rx="68" ry="52"/>
    <ellipse cx="144" cy="148" rx="84" ry="54"/>
    <ellipse cx="282" cy="146" rx="96" ry="52"/>
    <ellipse cx="424" cy="142" rx="88" ry="54"/>
    <ellipse cx="526" cy="136" rx="72" ry="56"/>
  </g>
  <rect x="0" y="138" width="560" height="52" fill="#73b149"/>
  <g fill="#5b9637" opacity="0.6">
    <path d="M22 140L30 112L38 140Z"/><path d="M84 136L90 106L98 136Z"/>
    <path d="M196 144L204 114L212 144Z"/><path d="M352 140L360 110L368 140Z"/>
    <path d="M472 138L480 108L488 138Z"/><path d="M524 140L532 112L540 140Z"/>
  </g>
</svg>`;

const SVG_KID_GIRL_BOOK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" fill="none">
  <!-- Hair back -->
  <path d="M34 78C34 26 146 26 146 78L154 138C144 152 36 152 26 138Z" fill="#2c2420"/>
  <!-- Sweater -->
  <path d="M42 130C46 112 134 112 138 130L156 178L130 186L122 158H58L50 186L24 178Z" fill="#a894c8"/>
  <!-- Jeans -->
  <ellipse cx="90" cy="192" rx="64" ry="22" fill="#5e7f9e"/>
  <!-- Face -->
  <ellipse cx="90" cy="84" rx="42" ry="38" fill="#fcd1b0"/>
  <!-- Cheeks -->
  <ellipse cx="62" cy="96" rx="9" ry="5.5" fill="#f5a18a" opacity="0.65"/>
  <ellipse cx="118" cy="96" rx="9" ry="5.5" fill="#f5a18a" opacity="0.65"/>
  <!-- Hair bangs & clip -->
  <path d="M46 76C48 42 132 42 134 76C116 58 98 62 90 50C80 62 64 58 46 76Z" fill="#2c2420"/>
  <rect x="52" y="60" width="12" height="5" rx="2.5" transform="rotate(-24 52 60)" fill="#b99ce0"/>
  <!-- Closed happy eyes & smile -->
  <path d="M68 86Q74 92 80 86" stroke="#3c2a21" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M100 86Q106 92 112 86" stroke="#3c2a21" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M82 102Q90 109 98 102" stroke="#8a503f" stroke-width="2.2" stroke-linecap="round"/>
  <!-- Open green book -->
  <path d="M38 140L88 152L90 198L42 184Z" fill="#6f9c74" stroke="#4f7454" stroke-width="2"/>
  <path d="M142 140L92 152L90 198L138 184Z" fill="#638e68" stroke="#4f7454" stroke-width="2"/>
  <path d="M42 134L88 146V190L42 178Z" fill="#f8f5e8"/>
  <path d="M138 134L92 146V190L138 178Z" fill="#f1ede0"/>
  <!-- Little hands holding book -->
  <circle cx="48" cy="158" r="9" fill="#fcd1b0"/>
  <circle cx="132" cy="158" r="9" fill="#fcd1b0"/>
</svg>`;

const SVG_KID_BOY_DRAWING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" fill="none">
  <!-- Sage green hoodie -->
  <path d="M36 132C44 108 136 108 144 132L162 192L134 202L124 166H56L46 202L18 192Z" fill="#7ba379"/>
  <path d="M58 118C72 134 108 134 122 118" stroke="#5f825e" stroke-width="4" stroke-linecap="round"/>
  <!-- Curly afro hair -->
  <g fill="#422618">
    <circle cx="90" cy="48" r="28"/><circle cx="62" cy="58" r="22"/><circle cx="118" cy="58" r="22"/>
    <circle cx="52" cy="78" r="18"/><circle cx="128" cy="78" r="18"/><circle cx="74" cy="42" r="18"/><circle cx="106" cy="42" r="18"/>
  </g>
  <!-- Face -->
  <ellipse cx="90" cy="88" rx="40" ry="37" fill="#c9885b"/>
  <!-- Cheeks -->
  <ellipse cx="64" cy="100" rx="8" ry="5" fill="#b46b48" opacity="0.55"/>
  <ellipse cx="116" cy="100" rx="8" ry="5" fill="#b46b48" opacity="0.55"/>
  <!-- Eyes & smile -->
  <path d="M68 90Q74 96 80 90" stroke="#361e12" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M100 90Q106 96 112 90" stroke="#361e12" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M82 106Q90 112 98 106" stroke="#572c18" stroke-width="2.2" stroke-linecap="round"/>
  <!-- Drawing paper & blue pencil -->
  <rect x="44" y="182" width="92" height="32" rx="3" fill="#faf7ec" stroke="#dcd6c4" stroke-width="1.5"/>
  <line x1="60" y1="168" x2="80" y2="198" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>
  <polygon points="80,198 84,205 76,202" fill="#fcd1b0"/>
  <!-- Hands -->
  <circle cx="66" cy="184" r="10" fill="#c9885b"/>
  <circle cx="112" cy="190" r="10" fill="#c9885b"/>
</svg>`;

const SVG_KID_BOY_BLOCKS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" fill="none">
  <!-- Blue t-shirt -->
  <path d="M44 128C50 112 130 112 136 128L158 172L134 180L122 152H58L46 180L22 172Z" fill="#4f84c4"/>
  <!-- Khaki shorts/pants -->
  <ellipse cx="90" cy="192" rx="64" ry="22" fill="#c4a678"/>
  <!-- Blonde hair -->
  <path d="M46 80C42 36 86 24 114 34C138 42 142 68 134 86C124 62 94 56 76 62C64 66 56 74 46 80Z" fill="#d9a15b"/>
  <path d="M62 38L74 28L82 40L96 28L106 42" stroke="#c0843e" stroke-width="3" stroke-linecap="round"/>
  <!-- Face -->
  <ellipse cx="90" cy="84" rx="40" ry="37" fill="#fde0c4"/>
  <!-- Cheeks -->
  <ellipse cx="64" cy="96" rx="8" ry="5" fill="#f5a68e" opacity="0.6"/>
  <ellipse cx="116" cy="96" rx="8" ry="5" fill="#f5a68e" opacity="0.6"/>
  <!-- Eyes & smile -->
  <path d="M68 86Q74 92 80 86" stroke="#3c2a21" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M100 86Q106 92 112 86" stroke="#3c2a21" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M82 102Q90 109 98 102" stroke="#925242" stroke-width="2.2" stroke-linecap="round"/>
  <!-- Toy house wooden blocks -->
  <rect x="66" y="162" width="44" height="32" rx="3" fill="#e9b95c" stroke="#c99538" stroke-width="1.5"/>
  <polygon points="62,162 88,136 114,162" fill="#e05a47"/>
  <rect x="70" y="192" width="38" height="22" rx="2" fill="#6ab06e"/>
  <!-- Little hands -->
  <circle cx="62" cy="166" r="9.5" fill="#fde0c4"/>
  <circle cx="114" cy="166" r="9.5" fill="#fde0c4"/>
</svg>`;

const SVG_WOODEN_FENCE_LEFT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 110" fill="none">
  <rect x="8" y="20" width="12" height="90" rx="3" fill="#9c6a3e"/>
  <rect x="64" y="34" width="12" height="76" rx="3" fill="#9c6a3e"/>
  <rect x="120" y="42" width="12" height="68" rx="3" fill="#9c6a3e"/>
  <rect x="176" y="46" width="12" height="64" rx="3" fill="#9c6a3e"/>
  <rect x="230" y="48" width="12" height="62" rx="3" fill="#9c6a3e"/>
  <path d="M0 32L248 56V68L0 44Z" fill="#b98350"/>
  <path d="M0 64L248 84V96L0 76Z" fill="#a87342"/>
</svg>`;

const SVG_WOODEN_FENCE_RIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 110" fill="none">
  <rect x="8" y="48" width="12" height="62" rx="3" fill="#9c6a3e"/>
  <rect x="62" y="46" width="12" height="64" rx="3" fill="#9c6a3e"/>
  <rect x="118" y="42" width="12" height="68" rx="3" fill="#9c6a3e"/>
  <rect x="174" y="34" width="12" height="76" rx="3" fill="#9c6a3e"/>
  <rect x="230" y="20" width="12" height="90" rx="3" fill="#9c6a3e"/>
  <path d="M2 56L250 32V44L2 68Z" fill="#b98350"/>
  <path d="M2 84L250 64V76L2 96Z" fill="#a87342"/>
</svg>`;

const SVG_GARDEN_TULIPS_ROW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 72" fill="none">
  <!-- Grass blades -->
  <g fill="#5b9e39">
    <path d="M0 72L10 38L24 72Z"/><path d="M36 72L52 24L68 72Z"/><path d="M74 72L92 32L112 72Z"/>
    <path d="M120 72L136 28L152 72Z"/><path d="M180 72L196 34L214 72Z"/><path d="M240 72L254 22L272 72Z"/>
    <path d="M294 72L308 26L326 72Z"/><path d="M340 72L356 30L376 72Z"/><path d="M396 72L414 24L432 72Z"/>
    <path d="M446 72L464 34L482 72Z"/><path d="M494 72L512 26L532 72Z"/><path d="M530 72L546 38L560 72Z"/>
  </g>
  <g fill="#84c353">
    <path d="M16 72L28 46L40 72Z"/><path d="M100 72L116 42L130 72Z"/><path d="M210 72L224 44L238 72Z"/>
    <path d="M318 72L332 42L346 72Z"/><path d="M424 72L438 46L452 72Z"/><path d="M518 72L532 46L544 72Z"/>
  </g>
  <!-- Red tulips -->
  <g fill="#dc4235">
    <path d="M42 42C36 28 44 20 48 28C52 18 60 28 54 42Z"/>
    <path d="M138 46C132 32 140 24 144 32C148 22 156 32 150 46Z"/>
    <path d="M242 44C236 30 244 22 248 30C252 20 260 30 254 44Z"/>
    <path d="M322 46C316 32 324 24 328 32C332 22 340 32 334 46Z"/>
    <path d="M418 42C412 28 420 20 424 28C428 18 436 28 430 42Z"/>
    <path d="M498 46C492 32 500 24 504 32C508 22 516 32 510 46Z"/>
  </g>
  <!-- Tiny orange buds -->
  <g fill="#f58b3d">
    <circle cx="88" cy="40" r="5"/><circle cx="198" cy="44" r="5"/><circle cx="366" cy="40" r="5"/><circle cx="468" cy="42" r="5"/>
  </g>
</svg>`;

export const CHILDRENS_DAY_VECTOR_TEMPLATE: WeddingVectorTemplate = {
  id: 'childrens-day-party',
  title: "Children's Day Party",
  subtitle: 'Sky clouds, colorful bunting, 3 kids & garden fence',
  subCategory: 'Kids',
  width: 560,
  height: 780,
  backgroundColor: '#cde8f8',
  themeSwatches: [
    { name: 'Sky Meadow', bg: '#cde8f8', primary: '#73b149', accent: '#e65c7a', text: '#2f3d47' },
    { name: 'Sunny Cream', bg: '#fff5df', primary: '#7bb152', accent: '#f49d56', text: '#3d3428' },
    { name: 'Mint Picnic', bg: '#e3f5ec', primary: '#4c9c6b', accent: '#e65c7a', text: '#1d382c' },
    { name: 'Soft Lavender', bg: '#efeafa', primary: '#829e68', accent: '#a894c8', text: '#2f2940' },
  ],
  layers: [
    { id: 'sky-bg', label: 'Sky & Watercolor Clouds', type: 'svg', left: 0, top: 0, width: 560, height: 780, svg: SVG_SKY_CLOUDS_BG },
    { id: 'bunting-l', label: 'Left Bunting Flags', type: 'svg', left: 0, top: 0, width: 204, height: 64, svg: SVG_BUNTING_LEFT },
    { id: 'bunting-r', label: 'Right Bunting Flags', type: 'svg', left: 356, top: 0, width: 204, height: 64, svg: SVG_BUNTING_RIGHT },
    { id: 'top-vine', label: 'Top Leafy Garland', type: 'svg', left: 170, top: 0, width: 220, height: 54, svg: SVG_TOP_VINE_GARLAND },
    { id: 'txt-invited', label: 'Invited Heading', type: 'textbox', left: 60, top: 88, width: 440, text: "You're Invited To", fontFamily: 'Cinzel', fontSize: 28, fontWeight: '400', textAlign: 'center', charSpacing: 40, fill: '#475569' },
    { id: 'txt-title', label: "Children's Day Title", type: 'textbox', left: 24, top: 140, width: 512, text: "Children's Day", fontFamily: 'Cormorant Garamond', fontSize: 66, fontWeight: '600', textAlign: 'center', fill: '#3f4b56' },
    { id: 'txt-party', label: 'Party Title', type: 'textbox', left: 60, top: 224, width: 440, text: 'Party', fontFamily: 'Cormorant Garamond', fontSize: 64, fontWeight: '600', textAlign: 'center', fill: '#3f4b56' },
    { id: 'txt-desc', label: 'Invitation Message', type: 'textbox', left: 56, top: 318, width: 448, text: "Let's make memories and celebrate the children's day in\nstyle!", fontFamily: 'Cormorant Garamond', fontSize: 22, fontStyle: 'italic', fontWeight: '600', lineHeight: 1.35, textAlign: 'center', fill: '#1e293b' },
    { id: 'txt-date', label: 'Event Date', type: 'textbox', left: 60, top: 394, width: 440, text: 'SATURDAY 12 OCT, 2030', fontFamily: 'Cinzel', fontSize: 21, fontWeight: '600', textAlign: 'center', charSpacing: 40, fill: '#1e293b' },
    { id: 'txt-time', label: 'Event Time', type: 'textbox', left: 60, top: 438, width: 440, text: 'AT 5:00 PM', fontFamily: 'Cinzel', fontSize: 20, fontWeight: '600', textAlign: 'center', charSpacing: 40, fill: '#1e293b' },
    { id: 'txt-venue', label: 'Venue Address', type: 'textbox', left: 60, top: 478, width: 440, text: '123 Anywhere St., Any City', fontFamily: 'Cormorant Garamond', fontSize: 22, fontStyle: 'italic', fontWeight: '600', textAlign: 'center', fill: '#1e293b' },
    { id: 'branch-l', label: 'Left Tree Branch', type: 'svg', left: -6, top: 472, width: 122, height: 122, svg: SVG_BRANCH_LEFT },
    { id: 'branch-r', label: 'Right Tree Branch', type: 'svg', left: 444, top: 458, width: 122, height: 122, svg: SVG_BRANCH_RIGHT },
    { id: 'meadow-bushes', label: 'Garden Bushes & Lawn', type: 'svg', left: 0, top: 590, width: 560, height: 190, svg: SVG_MEADOW_BUSHES },
    { id: 'kid-girl', label: 'Girl Reading Book', type: 'svg', left: 26, top: 528, width: 184, height: 222, svg: SVG_KID_GIRL_BOOK },
    { id: 'kid-boy-draw', label: 'Boy Drawing', type: 'svg', left: 190, top: 546, width: 184, height: 220, svg: SVG_KID_BOY_DRAWING },
    { id: 'kid-boy-blocks', label: 'Boy Playing Blocks', type: 'svg', left: 348, top: 530, width: 184, height: 222, svg: SVG_KID_BOY_BLOCKS },
    { id: 'fence-l', label: 'Wooden Fence Left', type: 'svg', left: 0, top: 676, width: 256, height: 108, svg: SVG_WOODEN_FENCE_LEFT },
    { id: 'fence-r', label: 'Wooden Fence Right', type: 'svg', left: 304, top: 676, width: 256, height: 108, svg: SVG_WOODEN_FENCE_RIGHT },
    { id: 'tulips-row', label: 'Red Tulips & Grass', type: 'svg', left: 0, top: 710, width: 560, height: 70, svg: SVG_GARDEN_TULIPS_ROW },
  ],
};

const SVG_CUTE_SMILING_SUN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none">
  <g stroke="#f5b832" stroke-width="4" stroke-linecap="round">
    <line x1="48" y1="8" x2="48" y2="18"/>
    <line x1="48" y1="78" x2="48" y2="88"/>
    <line x1="8" y1="48" x2="18" y2="48"/>
    <line x1="78" y1="48" x2="88" y2="48"/>
    <line x1="20" y1="20" x2="27" y2="27"/>
    <line x1="69" y1="69" x2="76" y2="76"/>
    <line x1="76" y1="20" x2="69" y2="27"/>
    <line x1="27" y1="69" x2="20" y2="76"/>
  </g>
  <g stroke="#f9d05b" stroke-width="2.6" stroke-linecap="round">
    <line x1="33" y1="12" x2="36" y2="20"/>
    <line x1="63" y1="12" x2="60" y2="20"/>
    <line x1="84" y1="33" x2="76" y2="36"/>
    <line x1="84" y1="63" x2="76" y2="60"/>
    <line x1="63" y1="84" x2="60" y2="76"/>
    <line x1="33" y1="84" x2="36" y2="76"/>
    <line x1="12" y1="63" x2="20" y2="60"/>
    <line x1="12" y1="33" x2="20" y2="36"/>
  </g>
  <circle cx="48" cy="48" r="22" fill="#fbd85d" stroke="#f2a929" stroke-width="2"/>
  <circle cx="38" cy="51" r="4.5" fill="#f58b6f" opacity="0.72"/>
  <circle cx="58" cy="51" r="4.5" fill="#f58b6f" opacity="0.72"/>
  <circle cx="41" cy="45" r="2.4" fill="#593a1e"/>
  <circle cx="55" cy="45" r="2.4" fill="#593a1e"/>
  <path d="M43 52Q48 56 53 52" stroke="#593a1e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
</svg>`;

export const CHILDRENS_DAY_PLAY_TEMPLATE: WeddingVectorTemplate = {
  id: 'childrens-day-play',
  title: "Children's Day Playtime",
  subtitle: 'Layered bunting, birds, trees, wildflowers & kids with editable background color',
  subCategory: 'Kids',
  width: 560,
  height: 780,
  backgroundColor: '#e9faf4',
  themeSwatches: [
    { name: 'Mint Sky', bg: '#e9faf4', primary: '#73b149', accent: '#f5b832', text: '#42312b' },
    { name: 'Soft Sky', bg: '#e4f4fc', primary: '#5ea04a', accent: '#f5b832', text: '#2f3d47' },
    { name: 'Warm Cream', bg: '#fff8e8', primary: '#7bb152', accent: '#f49d56', text: '#42312b' },
    { name: 'Blush Cloud', bg: '#fdf1f3', primary: '#73b149', accent: '#ec6f98', text: '#482e35' },
  ],
  layers: [
    { id: 'bunting-garland', label: 'Colourful Bunting Garland', type: 'image', left: -12, top: -32, width: 584, height: 195, src: '/templates/childrens-day-play/bunting-garland.png' },
    { id: 'smiling-sun', label: 'Smiling Sun', type: 'svg', left: 248, top: 14, width: 64, height: 64, svg: SVG_CUTE_SMILING_SUN },
    { id: 'yellow-bird', label: 'Yellow Bird', type: 'image', left: 24, top: 286, width: 92, height: 77, src: '/templates/childrens-day-play/yellow-bird.png' },
    { id: 'green-bird', label: 'Green Bird', type: 'image', left: 452, top: 234, width: 82, height: 55, src: '/templates/childrens-day-play/green-bird.png' },
    { id: 'tree-cluster', label: 'Left Tree Cluster', type: 'image', left: -34, top: 386, width: 320, height: 213, src: '/templates/childrens-day-play/tree-cluster.png' },
    { id: 'tree-canopy', label: 'Right Canopy Tree', type: 'image', left: 374, top: 384, width: 204, height: 228, src: '/templates/childrens-day-play/tree-canopy.png' },
    { id: 'green-meadow', label: 'Rolling Green Meadow', type: 'image', left: -14, top: 556, width: 588, height: 196, src: '/templates/childrens-day-play/green-meadow.png' },
    { id: 'meadow-floor', label: 'Lower Meadow Base', type: 'rect', left: 0, top: 716, width: 560, height: 66, fill: '#82be47' },
    { id: 'three-children', label: 'Three Children Playing', type: 'image', left: 48, top: 444, width: 462, height: 308, src: '/templates/childrens-day-play/three-children.png' },
    { id: 'grass-bush-border', label: 'Grass & Bush Border', type: 'image', left: -14, top: 598, width: 588, height: 196, src: '/templates/childrens-day-play/grass-bush-border.png' },
    { id: 'txt-invited', label: 'Invited Line', type: 'textbox', left: 60, top: 82, width: 440, text: 'You’re Invited To', fontFamily: 'Quicksand', fontSize: 22, fontWeight: '600', textAlign: 'center', fill: '#42312b' },
    { id: 'txt-title', label: "Children's Day Heading", type: 'textbox', left: 30, top: 120, width: 500, text: 'CHILDREN’S DAY', fontFamily: 'Fredoka', fontSize: 48, fontWeight: '700', textAlign: 'center', charSpacing: 20, fill: '#45332d' },
    { id: 'txt-party', label: 'Party Heading', type: 'textbox', left: 60, top: 178, width: 440, text: 'PARTY', fontFamily: 'Fredoka', fontSize: 48, fontWeight: '700', textAlign: 'center', charSpacing: 30, fill: '#45332d' },
    { id: 'txt-tagline', label: 'Party Message', type: 'textbox', left: 64, top: 246, width: 432, text: 'Let’s make memories and celebrate the\nchildren’s day in style!', fontFamily: 'Quicksand', fontSize: 17.5, fontWeight: '700', lineHeight: 1.38, textAlign: 'center', fill: '#3f312c' },
    { id: 'txt-date-time', label: 'Date & Time', type: 'textbox', left: 64, top: 308, width: 432, text: 'Saturday 11 September 2030\n10.30 - 16.00', fontFamily: 'Fredoka', fontSize: 19, fontWeight: '600', lineHeight: 1.35, textAlign: 'center', fill: '#3c2e29' },
    { id: 'txt-venue', label: 'Venue Address', type: 'textbox', left: 80, top: 372, width: 400, text: '123 Anywhere St.,\nAny City, ST 12345', fontFamily: 'Quicksand', fontSize: 14.5, fontWeight: '600', lineHeight: 1.35, textAlign: 'center', fill: '#4d3e38' },
    { id: 'txt-rsvp', label: 'RSVP Contact', type: 'textbox', left: 60, top: 416, width: 440, text: 'R.S.V.P Estelle Darcy +123-456-7890', fontFamily: 'Quicksand', fontSize: 14, fontWeight: '700', textAlign: 'center', fill: '#3f312c' },
  ],
};

export const ALL_VECTOR_TEMPLATES: WeddingVectorTemplate[] = [
  CHILDRENS_DAY_VECTOR_TEMPLATE,
  CHILDRENS_DAY_PLAY_TEMPLATE,
  ...WEDDING_VECTOR_TEMPLATES,
];

export function findWeddingVectorTemplate(
  id: string | null
): WeddingVectorTemplate | null {
  if (!id) return null;
  return ALL_VECTOR_TEMPLATES.find((t) => t.id === id) ?? null;
}

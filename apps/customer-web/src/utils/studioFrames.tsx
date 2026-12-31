export type FrameCategory =
  | 'basic'
  | 'film'
  | 'devices'
  | 'paper'
  | 'flowers'
  | 'blobs'
  | 'retro'
  | 'letters'
  | 'numbers';

export interface FrameDefinition {
  id: string;
  label: string;
  category: FrameCategory;
  defaultW: number;
  defaultH: number;
  /** SVG clipPath geometry inside viewBox="0 0 100 100" */
  clipMarkup: string;
  /** Optional background behind photo clip (e.g. device bezel, film strip body, polaroid card) */
  backMarkup?: string;
  /** Optional foreground over photo clip (e.g. phone notch, film sprockets, vintage filigree) */
  overlayMarkup?: string;
  /** True for text-based letter/number masks where border overlay is skipped */
  isTextMask?: boolean;
  doubleRing?: boolean;
}

export interface StudioFrameLayer {
  id: string;
  frameId: string;
  left: number;
  top: number;
  width: number;
  height: number;
  imageUrl: string | null;
  imgZoom: number;
  imgPanX: number; // -50 .. +50 (%)
  imgPanY: number; // -50 .. +50 (%)
  borderColor: string;
  borderWidth: number;
  opacity: number;
  rotation: number;
  zFront: boolean;
}

function starPath(cx: number, cy: number, outerR: number, innerR: number, points: number, startAngle = -90): string {
  const cmds: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = ((startAngle + (i * 180) / points) * Math.PI) / 180;
    const x = (cx + r * Math.cos(ang)).toFixed(1);
    const y = (cy + r * Math.sin(ang)).toFixed(1);
    cmds.push(i === 0 ? `M${x},${y}` : `L${x},${y}`);
  }
  return cmds.join(' ') + ' Z';
}

function scallopPath(cx: number, cy: number, outerR: number, innerR: number, lobes: number): string {
  const cmds: string[] = [];
  const steps = lobes * 2;
  for (let i = 0; i < steps; i++) {
    const a1 = ((-90 + (i * 360) / steps) * Math.PI) / 180;
    const a2 = ((-90 + ((i + 1) * 360) / steps) * Math.PI) / 180;
    const aMid = (a1 + a2) / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x2 = (cx + r * Math.cos(a2)).toFixed(1);
    const y2 = (cy + r * Math.sin(a2)).toFixed(1);
    const cr = i % 2 === 0 ? outerR + 3 : innerR - 2;
    const cx1 = (cx + cr * Math.cos(aMid)).toFixed(1);
    const cy1 = (cy + cr * Math.sin(aMid)).toFixed(1);
    if (i === 0) {
      cmds.push(`M${(cx + innerR * Math.cos(a1)).toFixed(1)},${(cy + innerR * Math.sin(a1)).toFixed(1)}`);
    }
    cmds.push(`Q${cx1},${cy1} ${x2},${y2}`);
  }
  return cmds.join(' ') + ' Z';
}

function polyPath(cx: number, cy: number, r: number, sides: number, startAngle = -90): string {
  const cmds: string[] = [];
  for (let i = 0; i < sides; i++) {
    const ang = ((startAngle + (i * 360) / sides) * Math.PI) / 180;
    const x = (cx + r * Math.cos(ang)).toFixed(1);
    const y = (cy + r * Math.sin(ang)).toFixed(1);
    cmds.push(i === 0 ? `M${x},${y}` : `L${x},${y}`);
  }
  return cmds.join(' ') + ' Z';
}

function ornateOvalDots(): string {
  const els: string[] = [];
  for (let i = 0; i < 28; i++) {
    const ang = (i * 360) / 28;
    const rad = (ang * Math.PI) / 180;
    const x = (50 + Math.cos(rad) * 39).toFixed(1);
    const y = (50 + Math.sin(rad) * 45).toFixed(1);
    els.push(`<circle cx="${x}" cy="${y}" r="2.2" fill="none" stroke="#222" stroke-width="1.2"/>`);
  }
  return els.join('');
}

function ornateRectDots(rx = 8): string {
  const els: string[] = [];
  for (let x = 14; x <= 86; x += 9) {
    els.push(`<circle cx="${x}" cy="9" r="2.2" fill="none" stroke="#222" stroke-width="1.2"/>`);
    els.push(`<circle cx="${x}" cy="91" r="2.2" fill="none" stroke="#222" stroke-width="1.2"/>`);
  }
  for (let y = 16; y <= 84; y += 9) {
    els.push(`<circle cx="11" cy="${y}" r="2.2" fill="none" stroke="#222" stroke-width="1.2"/>`);
    els.push(`<circle cx="89" cy="${y}" r="2.2" fill="none" stroke="#222" stroke-width="1.2"/>`);
  }
  return `<rect x="8" y="6" width="84" height="88" rx="${rx}" fill="none" stroke="#222" stroke-width="2.2" stroke-dasharray="3 2"/>` + els.join('');
}

export const FRAME_SECTIONS: Array<{ id: FrameCategory; label: string }> = [
  { id: 'basic', label: 'Basic shapes' },
  { id: 'film', label: 'Film and photo' },
  { id: 'devices', label: 'Devices' },
  { id: 'paper', label: 'Paper' },
  { id: 'flowers', label: 'Flowers' },
  { id: 'blobs', label: 'Blobs' },
  { id: 'retro', label: 'Retro' },
  { id: 'letters', label: 'Letters' },
  { id: 'numbers', label: 'Numbers' },
];

export const TRENDING_FRAME_IDS = [
  'fr-square',
  'fr-round-sq',
  'fr-circle',
  'fr-tri',
  'fr-diamond',
  'fr-star5',
  'fr-scallop16',
  'fr-arrow-r',
  'fr-heart',
  'fr-para-r',
  'fr-phone-card',
  'fr-film-curved',
];

const LETTER_FRAMES: FrameDefinition[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({
  id: `fr-let-${ch.toLowerCase()}`,
  label: `Letter ${ch}`,
  category: 'letters',
  defaultW: 260,
  defaultH: 320,
  isTextMask: true,
  clipMarkup: `<text x="50" y="88" text-anchor="middle" font-family="'Arial Black','Impact','Montserrat',sans-serif" font-size="112" font-weight="900">${ch}</text>`,
}));

const NUMBER_FRAMES: FrameDefinition[] = '0123456789'.split('').map((num) => ({
  id: `fr-num-${num}`,
  label: `Number ${num}`,
  category: 'numbers',
  defaultW: 250,
  defaultH: 320,
  isTextMask: true,
  clipMarkup: `<text x="50" y="88" text-anchor="middle" font-family="'Arial Black','Impact','Montserrat',sans-serif" font-size="114" font-weight="900">${num}</text>`,
}));

export const STUDIO_FRAMES: FrameDefinition[] = [
  // 1. BASIC SHAPES (46 exact Canva shapes)
  { id: 'fr-square', label: 'Square', category: 'basic', defaultW: 310, defaultH: 310, clipMarkup: '<rect x="1" y="1" width="98" height="98"/>' },
  { id: 'fr-round-sq', label: 'Rounded Square', category: 'basic', defaultW: 310, defaultH: 310, clipMarkup: '<rect x="1" y="1" width="98" height="98" rx="18"/>' },
  { id: 'fr-circle', label: 'Circle', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: '<circle cx="50" cy="50" r="49"/>' },
  { id: 'fr-tri', label: 'Triangle', category: 'basic', defaultW: 320, defaultH: 290, clipMarkup: '<polygon points="50,3 98,97 2,97"/>' },
  { id: 'fr-tri-down', label: 'Inverted Triangle', category: 'basic', defaultW: 320, defaultH: 290, clipMarkup: '<polygon points="2,3 98,3 50,97"/>' },
  { id: 'fr-diamond', label: 'Diamond', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: '<polygon points="50,2 98,50 50,98 2,50"/>' },
  { id: 'fr-pent', label: 'Pentagon', category: 'basic', defaultW: 320, defaultH: 305, clipMarkup: `<path d="${polyPath(50, 54, 49, 5)}"/>` },
  { id: 'fr-hex', label: 'Hexagon', category: 'basic', defaultW: 305, defaultH: 330, clipMarkup: `<path d="${polyPath(50, 50, 49, 6)}"/>` },
  { id: 'fr-hex-flat', label: 'Flat Hexagon', category: 'basic', defaultW: 335, defaultH: 290, clipMarkup: `<path d="${polyPath(50, 50, 49, 6, 0)}"/>` },
  { id: 'fr-oct', label: 'Octagon', category: 'basic', defaultW: 310, defaultH: 310, clipMarkup: `<path d="${polyPath(50, 50, 49, 8, -22.5)}"/>` },
  { id: 'fr-star4', label: '4-Point Star', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: `<path d="${starPath(50, 50, 49, 17, 4)}"/>` },
  { id: 'fr-star5', label: '5-Point Star', category: 'basic', defaultW: 330, defaultH: 315, clipMarkup: `<path d="${starPath(50, 53, 49, 20, 5)}"/>` },
  { id: 'fr-star6', label: '6-Point Star', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: `<path d="${starPath(50, 50, 49, 28, 6)}"/>` },
  { id: 'fr-star8', label: '8-Point Star', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: `<path d="${starPath(50, 50, 49, 34, 8)}"/>` },
  { id: 'fr-star10', label: '10-Point Burst', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: `<path d="${starPath(50, 50, 49, 35, 10)}"/>` },
  { id: 'fr-star14', label: '14-Point Burst', category: 'basic', defaultW: 325, defaultH: 325, clipMarkup: `<path d="${starPath(50, 50, 49, 36, 14)}"/>` },
  { id: 'fr-scallop8', label: 'Scallop Wave', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: `<path d="${scallopPath(50, 50, 47, 40, 8)}"/>` },
  { id: 'fr-scallop16', label: 'Scallop Seal', category: 'basic', defaultW: 320, defaultH: 320, clipMarkup: `<path d="${starPath(50, 50, 49, 41, 16)}"/>` },
  { id: 'fr-seal24', label: 'Burst Seal', category: 'basic', defaultW: 325, defaultH: 325, clipMarkup: `<path d="${starPath(50, 50, 49, 43, 24)}"/>` },
  { id: 'fr-arrow-r', label: 'Right Arrow', category: 'basic', defaultW: 330, defaultH: 255, clipMarkup: '<polygon points="2,28 50,28 50,4 98,50 50,96 50,72 2,72"/>' },
  { id: 'fr-arrow-l', label: 'Left Arrow', category: 'basic', defaultW: 330, defaultH: 255, clipMarkup: '<polygon points="98,28 50,28 50,4 2,50 50,96 50,72 98,72"/>' },
  { id: 'fr-arrow-u', label: 'Up Arrow', category: 'basic', defaultW: 255, defaultH: 330, clipMarkup: '<polygon points="28,98 28,50 4,50 50,2 96,50 72,50 72,98"/>' },
  { id: 'fr-arrow-d', label: 'Down Arrow', category: 'basic', defaultW: 255, defaultH: 330, clipMarkup: '<polygon points="28,2 28,50 4,50 50,98 96,50 72,50 72,2"/>' },
  { id: 'fr-arrow-lr', label: 'Double Arrow', category: 'basic', defaultW: 350, defaultH: 230, clipMarkup: '<polygon points="2,50 32,14 32,33 68,33 68,14 98,50 68,86 68,67 32,67 32,86"/>' },
  { id: 'fr-arrow-ud', label: 'Vertical Arrow', category: 'basic', defaultW: 230, defaultH: 350, clipMarkup: '<polygon points="50,2 86,32 67,32 67,68 86,68 50,98 14,68 33,68 33,32 14,32"/>' },
  { id: 'fr-chevron-r', label: 'Tag Arrow', category: 'basic', defaultW: 360, defaultH: 195, clipMarkup: '<polygon points="2,24 72,24 98,50 72,76 2,76"/>' },
  { id: 'fr-swallowtail', label: 'Flag Banner', category: 'basic', defaultW: 360, defaultH: 195, clipMarkup: '<polygon points="2,24 74,24 98,50 74,76 2,76 22,50"/>' },
  { id: 'fr-ribbon', label: 'Ribbon Banner', category: 'basic', defaultW: 365, defaultH: 190, clipMarkup: '<polygon points="2,24 98,24 84,50 98,76 2,76 16,50"/>' },
  { id: 'fr-hex-wide', label: 'Wide Hexagon', category: 'basic', defaultW: 365, defaultH: 190, clipMarkup: '<polygon points="22,22 78,22 98,50 78,78 22,78 2,50"/>' },
  { id: 'fr-pill', label: 'Pill Capsule', category: 'basic', defaultW: 360, defaultH: 195, clipMarkup: '<rect x="2" y="22" width="96" height="56" rx="28"/>' },
  { id: 'fr-speech-sq', label: 'Speech Box', category: 'basic', defaultW: 320, defaultH: 280, clipMarkup: '<path d="M4,8 H96 V72 H38 L16,96 V72 H4 Z"/>' },
  { id: 'fr-speech-ov', label: 'Speech Bubble', category: 'basic', defaultW: 320, defaultH: 285, clipMarkup: '<path d="M50,6 C78,6 98,22 98,42 C98,62 78,78 50,78 C43,78 36,77 30,75 L16,96 L20,71 C9,64 2,54 2,42 C2,22 22,6 50,6 Z"/>' },
  { id: 'fr-heart', label: 'Heart', category: 'basic', defaultW: 330, defaultH: 305, clipMarkup: '<path d="M50,94 C14,70 2,48 2,31 C2,15 15,5 29,5 C39,5 46,11 50,20 C54,11 61,5 71,5 C85,5 98,15 98,31 C98,48 86,70 50,94 Z"/>' },
  { id: 'fr-plus', label: 'Cross / Plus', category: 'basic', defaultW: 300, defaultH: 300, clipMarkup: '<path d="M33,2 H67 V33 H98 V67 H67 V98 H33 V67 H2 V33 H33 Z"/>' },
  { id: 'fr-cloud', label: 'Cloud', category: 'basic', defaultW: 350, defaultH: 245, clipMarkup: '<path d="M22,82 H80 A18,18 0 0,0 80,46 A20,20 0 0,0 44,34 A24,24 0 0,0 22,82 Z"/>' },
  { id: 'fr-banner-down', label: 'Pointed Flag', category: 'basic', defaultW: 270, defaultH: 340, clipMarkup: '<polygon points="6,2 94,2 94,76 50,98 6,76"/>' },
  { id: 'fr-bookmark', label: 'Bookmark', category: 'basic', defaultW: 270, defaultH: 340, clipMarkup: '<polygon points="6,2 94,2 94,98 50,78 6,98"/>' },
  { id: 'fr-ticket-sq', label: 'Concave Ticket', category: 'basic', defaultW: 310, defaultH: 310, clipMarkup: '<path d="M16,2 H84 A14,14 0 0,0 98,16 V84 A14,14 0 0,0 84,98 H16 A14,14 0 0,0 2,84 V16 A14,14 0 0,0 16,2 Z"/>' },
  { id: 'fr-bevel', label: 'Cut Corner', category: 'basic', defaultW: 310, defaultH: 310, clipMarkup: '<polygon points="22,2 78,2 98,22 98,78 78,98 22,98 2,78 2,22"/>' },
  { id: 'fr-house-down', label: 'Badge Wide', category: 'basic', defaultW: 340, defaultH: 265, clipMarkup: '<polygon points="2,24 50,10 98,24 98,80 50,94 2,80"/>' },
  { id: 'fr-para-r', label: 'Slant Right', category: 'basic', defaultW: 350, defaultH: 245, clipMarkup: '<polygon points="22,6 98,6 78,94 2,94"/>' },
  { id: 'fr-para-l', label: 'Slant Left', category: 'basic', defaultW: 350, defaultH: 245, clipMarkup: '<polygon points="2,6 78,6 98,94 22,94"/>' },
  { id: 'fr-trap-u', label: 'Trapezoid Up', category: 'basic', defaultW: 340, defaultH: 245, clipMarkup: '<polygon points="22,6 78,6 98,94 2,94"/>' },
  { id: 'fr-trap-d', label: 'Trapezoid Down', category: 'basic', defaultW: 340, defaultH: 245, clipMarkup: '<polygon points="2,6 98,6 78,94 22,94"/>' },
  { id: 'fr-u-shield', label: 'U-Shield', category: 'basic', defaultW: 270, defaultH: 340, clipMarkup: '<path d="M8,2 H92 V56 A42,42 0 0,1 8,56 Z"/>' },
  { id: 'fr-arch', label: 'Arch Window', category: 'basic', defaultW: 275, defaultH: 365, clipMarkup: '<path d="M4,98 V46 A46,46 0 0,1 96,46 V98 Z"/>' },

  // 2. FILM AND PHOTO (5)
  {
    id: 'fr-polaroid',
    label: 'Polaroid',
    category: 'film',
    defaultW: 300,
    defaultH: 360,
    backMarkup: '<rect x="2" y="2" width="96" height="96" rx="3" fill="#f3f4f6" stroke="#d1d5db" stroke-width="1.4"/>',
    clipMarkup: '<rect x="8" y="8" width="84" height="68" rx="1"/>',
    overlayMarkup: '<rect x="8" y="8" width="84" height="68" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>',
  },
  {
    id: 'fr-film-2',
    label: '2-Frame Film',
    category: 'film',
    defaultW: 420,
    defaultH: 195,
    backMarkup: '<rect x="0" y="24" width="100" height="52" fill="#111111"/>',
    clipMarkup: '<rect x="4" y="31" width="44" height="38" rx="1"/><rect x="52" y="31" width="44" height="38" rx="1"/>',
    overlayMarkup: '<g fill="#f8fafc" opacity="0.85"><rect x="6" y="26.5" width="4" height="3" rx="0.6"/><rect x="16" y="26.5" width="4" height="3" rx="0.6"/><rect x="26" y="26.5" width="4" height="3" rx="0.6"/><rect x="36" y="26.5" width="4" height="3" rx="0.6"/><rect x="54" y="26.5" width="4" height="3" rx="0.6"/><rect x="64" y="26.5" width="4" height="3" rx="0.6"/><rect x="74" y="26.5" width="4" height="3" rx="0.6"/><rect x="84" y="26.5" width="4" height="3" rx="0.6"/><rect x="6" y="70.5" width="4" height="3" rx="0.6"/><rect x="16" y="70.5" width="4" height="3" rx="0.6"/><rect x="26" y="70.5" width="4" height="3" rx="0.6"/><rect x="36" y="70.5" width="4" height="3" rx="0.6"/><rect x="54" y="70.5" width="4" height="3" rx="0.6"/><rect x="64" y="70.5" width="4" height="3" rx="0.6"/><rect x="74" y="70.5" width="4" height="3" rx="0.6"/><rect x="84" y="70.5" width="4" height="3" rx="0.6"/></g>',
  },
  {
    id: 'fr-strip-3',
    label: '3-Panel Strip',
    category: 'film',
    defaultW: 400,
    defaultH: 250,
    backMarkup: '<rect x="1" y="18" width="98" height="64" fill="#1f2937"/>',
    clipMarkup: '<rect x="2" y="20" width="30" height="60"/><rect x="35" y="20" width="30" height="60"/><rect x="68" y="20" width="30" height="60"/>',
  },
  {
    id: 'fr-grid-4',
    label: '4-Window Grid',
    category: 'film',
    defaultW: 340,
    defaultH: 300,
    backMarkup: '<rect x="2" y="14" width="96" height="72" rx="4" fill="#111827"/>',
    clipMarkup: '<rect x="6" y="18" width="42" height="30" rx="2"/><rect x="52" y="18" width="42" height="30" rx="2"/><rect x="6" y="52" width="42" height="30" rx="2"/><rect x="52" y="52" width="42" height="30" rx="2"/>',
  },
  {
    id: 'fr-film-curved',
    label: 'Curved Film Strip',
    category: 'film',
    defaultW: 420,
    defaultH: 230,
    backMarkup: '<rect x="0" y="16" width="100" height="68" fill="#0d0d0d"/>',
    clipMarkup: '<path d="M2,23 H28 Q31,50 28,77 H2 Z"/><path d="M36,23 H64 Q67,50 64,77 H36 Q33,50 36,23 Z"/><path d="M72,23 H98 V77 H72 Q69,50 72,23 Z"/>',
  },

  // 3. DEVICES (4)
  {
    id: 'fr-iphone',
    label: 'Smartphone',
    category: 'devices',
    defaultW: 230,
    defaultH: 430,
    backMarkup: '<rect x="22" y="3" width="56" height="94" rx="10" fill="#111111"/><rect x="25" y="6" width="50" height="88" rx="8" fill="#ffffff"/>',
    clipMarkup: '<rect x="25" y="6" width="50" height="88" rx="8"/>',
    overlayMarkup: '<rect x="41" y="7" width="18" height="4.2" rx="2.1" fill="#111111"/>',
  },
  {
    id: 'fr-imac',
    label: 'Desktop Monitor',
    category: 'devices',
    defaultW: 420,
    defaultH: 340,
    backMarkup: '<rect x="6" y="16" width="88" height="58" rx="4" fill="#111111"/><rect x="6" y="66" width="88" height="12" rx="2" fill="#e5e7eb"/><path d="M40,78 L60,78 L63,91 H37 Z" fill="#d1d5db"/><rect x="31" y="90" width="38" height="3.5" rx="1.7" fill="#9ca3af"/>',
    clipMarkup: '<rect x="9" y="19" width="82" height="47" rx="1.5"/>',
  },
  {
    id: 'fr-tablet',
    label: 'Tablet',
    category: 'devices',
    defaultW: 310,
    defaultH: 400,
    backMarkup: '<rect x="13" y="4" width="74" height="92" rx="6" fill="#111111"/>',
    clipMarkup: '<rect x="17" y="8" width="66" height="84" rx="3"/>',
  },
  {
    id: 'fr-laptop',
    label: 'Laptop',
    category: 'devices',
    defaultW: 440,
    defaultH: 290,
    backMarkup: '<rect x="12" y="18" width="76" height="52" rx="4" fill="#111111"/><rect x="2" y="70" width="96" height="6" rx="2" fill="#d1d5db"/><rect x="38" y="70" width="24" height="2.4" rx="1" fill="#9ca3af"/>',
    clipMarkup: '<rect x="15" y="21" width="70" height="46" rx="1.5"/>',
  },

  // 4. PAPER (4 torn-edge photo frames)
  {
    id: 'fr-paper-1',
    label: 'Torn Paper',
    category: 'paper',
    defaultW: 350,
    defaultH: 290,
    clipMarkup: '<path d="M4,18 L12,14 L22,19 L31,13 L42,17 L53,12 L64,18 L76,13 L86,18 L96,15 L98,84 L89,89 L78,84 L66,90 L55,84 L43,91 L32,85 L21,89 L11,83 L2,87 Z"/>',
  },
  {
    id: 'fr-paper-strip',
    label: 'Torn Strip',
    category: 'paper',
    defaultW: 420,
    defaultH: 155,
    clipMarkup: '<path d="M2,36 L14,32 L26,37 L38,33 L50,37 L64,32 L77,36 L88,33 L98,37 L98,66 L87,69 L73,65 L60,69 L45,66 L32,70 L18,65 L2,68 Z"/>',
  },
  {
    id: 'fr-paper-bot',
    label: 'Torn Bottom',
    category: 'paper',
    defaultW: 330,
    defaultH: 310,
    clipMarkup: '<path d="M4,8 H96 V86 L86,91 L76,84 L64,92 L52,85 L40,91 L28,84 L16,90 L4,85 Z"/>',
  },
  {
    id: 'fr-paper-mat',
    label: 'Ripped Mat',
    category: 'paper',
    defaultW: 340,
    defaultH: 340,
    backMarkup: '<path d="M2,6 L14,2 L28,6 L42,2 L58,6 L72,2 L86,6 L98,4 L98,94 L85,98 L70,94 L55,98 L40,94 L25,98 L10,94 L2,96 Z" fill="#ecebe6" stroke="#d6d3cb" stroke-width="1"/>',
    clipMarkup: '<rect x="11" y="12" width="78" height="76" rx="1"/>',
  },

  // 5. FLOWERS (6)
  {
    id: 'fr-fl-daisy',
    label: 'Daisy Bloom',
    category: 'flowers',
    defaultW: 320,
    defaultH: 320,
    clipMarkup: '<circle cx="50" cy="20" r="16"/><circle cx="72" cy="28" r="16"/><circle cx="80" cy="50" r="16"/><circle cx="72" cy="72" r="16"/><circle cx="50" cy="80" r="16"/><circle cx="28" cy="72" r="16"/><circle cx="20" cy="50" r="16"/><circle cx="28" cy="28" r="16"/><circle cx="50" cy="50" r="26"/>',
  },
  {
    id: 'fr-fl-blossom',
    label: '5-Petal Blossom',
    category: 'flowers',
    defaultW: 325,
    defaultH: 315,
    clipMarkup: '<ellipse cx="50" cy="24" rx="19" ry="20"/><ellipse cx="76" cy="43" rx="20" ry="18" transform="rotate(20 76 43)"/><ellipse cx="66" cy="74" rx="19" ry="20"/><ellipse cx="34" cy="74" rx="19" ry="20"/><ellipse cx="24" cy="43" rx="20" ry="18" transform="rotate(-20 24 43)"/><circle cx="50" cy="50" r="20"/>',
  },
  {
    id: 'fr-fl-clover',
    label: 'Soft Clover',
    category: 'flowers',
    defaultW: 320,
    defaultH: 320,
    clipMarkup: '<circle cx="34" cy="30" r="22"/><circle cx="66" cy="30" r="22"/><circle cx="72" cy="58" r="22"/><circle cx="50" cy="74" r="22"/><circle cx="28" cy="58" r="22"/><circle cx="50" cy="50" r="24"/>',
  },
  {
    id: 'fr-fl-lily',
    label: '4-Petal Flower',
    category: 'flowers',
    defaultW: 320,
    defaultH: 320,
    clipMarkup: '<ellipse cx="30" cy="30" rx="22" ry="22"/><ellipse cx="70" cy="30" rx="22" ry="22"/><ellipse cx="70" cy="70" rx="22" ry="22"/><ellipse cx="30" cy="70" rx="22" ry="22"/><circle cx="50" cy="50" r="24"/>',
  },
  {
    id: 'fr-fl-sun',
    label: 'Sunflower',
    category: 'flowers',
    defaultW: 320,
    defaultH: 320,
    clipMarkup: `<path d="${scallopPath(50, 50, 48, 37, 10)}"/>`,
  },
  {
    id: 'fr-fl-lotus',
    label: 'Lotus Frame',
    category: 'flowers',
    defaultW: 330,
    defaultH: 280,
    clipMarkup: '<path d="M50,10 C68,28 70,58 50,82 C30,58 32,28 50,10 Z"/><path d="M50,82 C66,56 84,38 96,34 C94,68 74,88 50,88 Z"/><path d="M50,82 C34,56 16,38 4,34 C6,68 26,88 50,88 Z"/>',
  },

  // 6. BLOBS (6 organic liquid shapes)
  {
    id: 'fr-blob-1',
    label: 'Soft Blob',
    category: 'blobs',
    defaultW: 330,
    defaultH: 300,
    clipMarkup: '<path d="M18,22 C36,4 74,10 88,30 C102,52 92,84 64,92 C36,100 6,86 6,58 C6,40 8,30 18,22 Z"/>',
    overlayMarkup: '<path d="M18,22 C36,4 74,10 88,30 C102,52 92,84 64,92 C36,100 6,86 6,58 C6,40 8,30 18,22 Z" fill="none" stroke="#94a3b8" stroke-width="0.9"/>',
  },
  {
    id: 'fr-blob-2',
    label: 'Wide Pebble',
    category: 'blobs',
    defaultW: 360,
    defaultH: 225,
    clipMarkup: '<path d="M10,56 C6,32 34,20 60,26 C84,32 98,46 92,66 C86,84 52,86 28,80 C14,76 12,68 10,56 Z"/>',
  },
  {
    id: 'fr-blob-3',
    label: 'Tall Wave',
    category: 'blobs',
    defaultW: 265,
    defaultH: 350,
    clipMarkup: '<path d="M22,18 C40,4 72,8 82,30 C92,52 72,62 76,82 C80,96 42,100 22,88 C6,78 18,62 12,44 C8,30 14,24 22,18 Z"/>',
  },
  {
    id: 'fr-blob-4',
    label: 'Cloud Pebble',
    category: 'blobs',
    defaultW: 340,
    defaultH: 280,
    clipMarkup: '<path d="M18,38 C16,14 48,6 70,18 C92,30 98,64 78,82 C58,100 24,94 14,72 C8,58 19,50 18,38 Z"/>',
  },
  {
    id: 'fr-blob-5',
    label: 'Teardrop Blob',
    category: 'blobs',
    defaultW: 290,
    defaultH: 330,
    clipMarkup: '<path d="M50,6 C68,6 88,36 90,58 C92,82 72,96 48,94 C22,92 8,74 10,52 C12,30 32,6 50,6 Z"/>',
  },
  {
    id: 'fr-blob-6',
    label: 'Fluid Oval',
    category: 'blobs',
    defaultW: 340,
    defaultH: 260,
    clipMarkup: '<path d="M8,52 C4,24 38,8 68,16 C94,24 100,56 84,78 C66,98 20,92 10,68 Z"/>',
  },

  // 7. RETRO (4 ornate & gold ring vintage frames)
  {
    id: 'fr-retro-oval',
    label: 'Vintage Oval',
    category: 'retro',
    defaultW: 280,
    defaultH: 360,
    clipMarkup: '<ellipse cx="50" cy="50" rx="35" ry="41"/>',
    overlayMarkup: `<ellipse cx="50" cy="50" rx="36" ry="42" fill="none" stroke="#1f2937" stroke-width="1.8"/>${ornateOvalDots()}`,
  },
  {
    id: 'fr-retro-rect',
    label: 'Vintage Rect',
    category: 'retro',
    defaultW: 290,
    defaultH: 360,
    clipMarkup: '<rect x="15" y="13" width="70" height="74" rx="2"/>',
    overlayMarkup: ornateRectDots(3),
  },
  {
    id: 'fr-retro-sq',
    label: 'Ornate Square',
    category: 'retro',
    defaultW: 330,
    defaultH: 330,
    clipMarkup: '<rect x="14" y="14" width="72" height="72" rx="10"/>',
    overlayMarkup: ornateRectDots(12),
  },
  {
    id: 'fr-gold-ring',
    label: 'Royal Gold Ring',
    category: 'retro',
    defaultW: 330,
    defaultH: 330,
    doubleRing: true,
    clipMarkup: '<circle cx="50" cy="50" r="42"/>',
  },

  // 8. LETTERS (A–Z)
  ...LETTER_FRAMES,

  // 9. NUMBERS (0–9)
  ...NUMBER_FRAMES,

  // Bonus vertical rounded card used in Trending
  {
    id: 'fr-phone-card',
    label: 'Story Card',
    category: 'film',
    defaultW: 240,
    defaultH: 390,
    clipMarkup: '<rect x="16" y="4" width="68" height="92" rx="8"/>',
  },
];

export function findFrameDef(frameId: string): FrameDefinition {
  return STUDIO_FRAMES.find((f) => f.id === frameId) ?? STUDIO_FRAMES[0];
}

/** Exact Canva-style sunny sky + fluffy white cloud + olive-green rolling hills placeholder */
const PLACEHOLDER_SCENE = `
  <defs>
    <linearGradient id="pf-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c3e7fa"/>
      <stop offset="72%" stop-color="#edf8ff"/>
      <stop offset="100%" stop-color="#f8fcff"/>
    </linearGradient>
    <linearGradient id="pf-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#87a62a"/>
      <stop offset="100%" stop-color="#6b8813"/>
    </linearGradient>
  </defs>
  <rect x="-10" y="-10" width="120" height="120" fill="url(#pf-sky)"/>
  <circle cx="38" cy="24" r="8" fill="#ffffff"/>
  <circle cx="48" cy="20" r="10.5" fill="#ffffff"/>
  <circle cx="59" cy="24" r="8" fill="#ffffff"/>
  <rect x="36" y="24" width="25" height="8" rx="4" fill="#ffffff"/>
  <path d="M-10,72 Q22,48 56,70 T115,68 V115 H-10 Z" fill="#c1d96c"/>
  <path d="M-10,82 Q36,56 76,78 T115,74 V115 H-10 Z" fill="url(#pf-hill)"/>
`;

export function buildFrameSvgMarkup(
  frameId: string,
  opts: {
    clipId: string;
    imageUrl?: string | null;
    imgZoom?: number;
    imgPanX?: number;
    imgPanY?: number;
    borderColor?: string;
    borderWidth?: number;
    previewMode?: boolean;
  }
): string {
  const def = findFrameDef(frameId);
  const {
    clipId,
    imageUrl = null,
    imgZoom = 1,
    imgPanX = 0,
    imgPanY = 0,
    borderColor = '#d4af37',
    borderWidth = 0,
    previewMode = false,
  } = opts;

  const zoom = Math.max(1, Math.min(3, imgZoom));
  const scaled = 100 * zoom;
  const imgX = (100 - scaled) / 2 + (imgPanX / 100) * scaled;
  const imgY = (100 - scaled) / 2 + (imgPanY / 100) * scaled;

  const safeHref = imageUrl
    ? imageUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    : '';

  const content = imageUrl
    ? `<image href="${safeHref}" x="${imgX.toFixed(2)}" y="${imgY.toFixed(2)}" width="${scaled.toFixed(2)}" height="${scaled.toFixed(2)}" preserveAspectRatio="xMidYMid slice"/>`
    : PLACEHOLDER_SCENE.replace(/pf-/g, `${clipId}-`);

  const doubleRingOverlay = def.doubleRing
    ? `<circle cx="50" cy="50" r="46.5" fill="none" stroke="${borderColor || '#d4af37'}" stroke-width="1.6" opacity="0.9"/>
       <circle cx="50" cy="50" r="43" fill="none" stroke="${borderColor || '#d4af37'}" stroke-width="2.6"/>`
    : '';

  const borderOverlay =
    !previewMode && borderWidth > 0 && !def.doubleRing && !def.isTextMask && !def.overlayMarkup
      ? def.clipMarkup.replace(
          /<(circle|ellipse|rect|polygon|path)\b/g,
          `<$1 fill="none" stroke="${borderColor}" stroke-width="${Math.min(10, borderWidth * 0.65)}" stroke-linejoin="round"`
        )
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="${previewMode ? 'xMidYMid meet' : 'none'}" style="display:block;width:100%;height:100%;">
    <defs>
      <clipPath id="${clipId}">${def.clipMarkup}</clipPath>
    </defs>
    ${def.backMarkup ?? ''}
    <g clip-path="url(#${clipId})">${content}</g>
    ${def.overlayMarkup ?? ''}
    ${doubleRingOverlay}
    ${borderOverlay}
  </svg>`;
}

export function drawFramesOnCanvas(
  ctx: CanvasRenderingContext2D,
  frames: StudioFrameLayer[],
  onlyFront: boolean
): Promise<void> {
  const list = frames.filter((f) => Boolean(f.zFront) === onlyFront);
  if (list.length === 0) return Promise.resolve();
  return Promise.all(
    list.map(
      (f) =>
        new Promise<void>((resolve) => {
          const svg = buildFrameSvgMarkup(f.frameId, {
            clipId: `exp-${f.id}`,
            imageUrl: f.imageUrl,
            imgZoom: f.imgZoom,
            imgPanX: f.imgPanX,
            imgPanY: f.imgPanY,
            borderColor: f.borderColor,
            borderWidth: f.borderWidth,
          });
          const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.save();
            ctx.globalAlpha = f.opacity;
            const cx = f.left + f.width / 2;
            const cy = f.top + f.height / 2;
            ctx.translate(cx, cy);
            if (f.rotation) ctx.rotate((f.rotation * Math.PI) / 180);
            ctx.drawImage(img, -f.width / 2, -f.height / 2, f.width, f.height);
            ctx.restore();
            resolve();
          };
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  ).then(() => undefined);
}

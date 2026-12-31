export type ShapeCategory =
  | 'lines'
  | 'basic'
  | 'polygons'
  | 'stars'
  | 'arrows'
  | 'flowchart'
  | 'badges'
  | 'hearts'
  | 'frames';

export interface ShapeDefinition {
  id: string;
  label: string;
  category: ShapeCategory;
  defaultW: number;
  defaultH: number;
  strokeOnly?: boolean;
  render: (fill: string, stroke: string, strokeWidth: number) => string;
}

export type ShapeAnimPreset =
  | 'fade'
  | 'pop'
  | 'slide'
  | 'bounce'
  | 'rotate'
  | 'burst'
  | 'pulse'
  | 'float';

export type ShapeAnimMode = 'both' | 'enter' | 'exit';

export interface ShapeAnimation {
  preset: ShapeAnimPreset;
  mode: ShapeAnimMode;
  /** 0.2 .. 1.0 */
  intensity: number;
}

export const SHAPE_ANIMATION_PRESETS: Array<{
  id: ShapeAnimPreset;
  label: string;
  desc: string;
}> = [
  { id: 'fade', label: 'Fade', desc: 'Soft dissolve' },
  { id: 'pop', label: 'Pop', desc: 'Snappy spring' },
  { id: 'slide', label: 'Slide', desc: 'Smooth lift' },
  { id: 'bounce', label: 'Bounce', desc: 'Playful drop' },
  { id: 'rotate', label: 'Rotate', desc: 'Spin reveal' },
  { id: 'burst', label: 'Burst', desc: 'Punchy zoom' },
  { id: 'pulse', label: 'Pulse', desc: 'Gentle beat' },
  { id: 'float', label: 'Float', desc: 'Airy hover' },
];

export const SHAPE_ANIM_KEYFRAMES_CSS = `
@keyframes ws-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes ws-fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes ws-fade-both { 0% { opacity: 0; } 28%, 72% { opacity: 1; } 100% { opacity: 0; } }

@keyframes ws-pop-in { 0% { opacity: 0; transform: scale(calc(1 - 0.65 * var(--amp, 0.7))); } 65% { opacity: 1; transform: scale(calc(1 + 0.14 * var(--amp, 0.7))); } 100% { opacity: 1; transform: scale(1); } }
@keyframes ws-pop-out { 0% { opacity: 1; transform: scale(1); } 30% { opacity: 1; transform: scale(calc(1 + 0.12 * var(--amp, 0.7))); } 100% { opacity: 0; transform: scale(calc(1 - 0.65 * var(--amp, 0.7))); } }
@keyframes ws-pop-both { 0% { opacity: 0; transform: scale(calc(1 - 0.65 * var(--amp, 0.7))); } 22% { opacity: 1; transform: scale(calc(1 + 0.14 * var(--amp, 0.7))); } 34%, 68% { opacity: 1; transform: scale(1); } 80% { transform: scale(calc(1 + 0.1 * var(--amp, 0.7))); } 100% { opacity: 0; transform: scale(calc(1 - 0.65 * var(--amp, 0.7))); } }

@keyframes ws-slide-in { 0% { opacity: 0; transform: translateY(calc(70px * var(--amp, 0.7))); } 100% { opacity: 1; transform: translateY(0); } }
@keyframes ws-slide-out { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(calc(-70px * var(--amp, 0.7))); } }
@keyframes ws-slide-both { 0% { opacity: 0; transform: translateY(calc(70px * var(--amp, 0.7))); } 28%, 72% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(calc(-70px * var(--amp, 0.7))); } }

@keyframes ws-bounce-in { 0% { opacity: 0; transform: translateY(calc(-85px * var(--amp, 0.7))); } 52% { opacity: 1; transform: translateY(calc(14px * var(--amp, 0.7))); } 74% { transform: translateY(calc(-10px * var(--amp, 0.7))); } 100% { opacity: 1; transform: translateY(0); } }
@keyframes ws-bounce-out { 0% { opacity: 1; transform: translateY(0); } 30% { transform: translateY(calc(-18px * var(--amp, 0.7))); } 100% { opacity: 0; transform: translateY(calc(85px * var(--amp, 0.7))); } }
@keyframes ws-bounce-both { 0% { opacity: 0; transform: translateY(calc(-85px * var(--amp, 0.7))); } 20% { opacity: 1; transform: translateY(calc(12px * var(--amp, 0.7))); } 30%, 68% { opacity: 1; transform: translateY(0); } 80% { transform: translateY(calc(-16px * var(--amp, 0.7))); } 100% { opacity: 0; transform: translateY(calc(85px * var(--amp, 0.7))); } }

@keyframes ws-rotate-in { 0% { opacity: 0; transform: rotate(calc(-180deg * var(--amp, 0.7))) scale(0.65); } 100% { opacity: 1; transform: rotate(0deg) scale(1); } }
@keyframes ws-rotate-out { 0% { opacity: 1; transform: rotate(0deg) scale(1); } 100% { opacity: 0; transform: rotate(calc(180deg * var(--amp, 0.7))) scale(0.65); } }
@keyframes ws-rotate-both { 0% { opacity: 0; transform: rotate(calc(-180deg * var(--amp, 0.7))) scale(0.65); } 28%, 72% { opacity: 1; transform: rotate(0deg) scale(1); } 100% { opacity: 0; transform: rotate(calc(180deg * var(--amp, 0.7))) scale(0.65); } }

@keyframes ws-burst-in { 0% { opacity: 0; transform: scale(calc(0.25 - 0.15 * var(--amp, 0.7))); filter: blur(3px); } 55% { opacity: 1; transform: scale(calc(1 + 0.28 * var(--amp, 0.7))); filter: blur(0); } 100% { opacity: 1; transform: scale(1); filter: blur(0); } }
@keyframes ws-burst-out { 0% { opacity: 1; transform: scale(1); } 45% { opacity: 1; transform: scale(calc(1 + 0.24 * var(--amp, 0.7))); } 100% { opacity: 0; transform: scale(0.15); filter: blur(3px); } }
@keyframes ws-burst-both { 0% { opacity: 0; transform: scale(0.15); filter: blur(3px); } 20% { opacity: 1; transform: scale(calc(1 + 0.26 * var(--amp, 0.7))); filter: blur(0); } 32%, 68% { opacity: 1; transform: scale(1); } 82% { transform: scale(calc(1 + 0.22 * var(--amp, 0.7))); } 100% { opacity: 0; transform: scale(0.15); filter: blur(3px); } }

@keyframes ws-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(calc(1 + 0.14 * var(--amp, 0.7))); } }
@keyframes ws-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(calc(-16px * var(--amp, 0.7))); } }
`;

export function getShapeAnimName(anim: ShapeAnimation): string {
  if (anim.preset === 'pulse') return 'ws-pulse';
  if (anim.preset === 'float') return 'ws-float';
  const suffix = anim.mode === 'enter' ? 'in' : anim.mode === 'exit' ? 'out' : 'both';
  return `ws-${anim.preset}-${suffix}`;
}

export type ShapeEffect = 'none' | 'shadow' | 'hard-shadow' | 'glow' | 'blur';
export type ShapeStrokeStyle = 'solid' | 'dashed' | 'dotted';

export interface StudioShapeLayer {
  id: string;
  shapeId: string;
  left: number;
  top: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeStyle?: ShapeStrokeStyle;
  opacity: number;
  rotation: number;
  zFront: boolean;
  cornerRadius?: number;
  effect?: ShapeEffect;
  animation?: ShapeAnimation | null;
}

export function getShapeEffectCss(effect: ShapeEffect | undefined, fill: string): string | undefined {
  if (!effect || effect === 'none') return undefined;
  if (effect === 'shadow') return 'drop-shadow(0 12px 22px rgba(14, 23, 38, 0.28))';
  if (effect === 'hard-shadow') return 'drop-shadow(8px 10px 0 rgba(14, 23, 38, 0.32))';
  if (effect === 'glow') return `drop-shadow(0 0 18px ${fill === 'transparent' ? '#7c3aed' : fill})`;
  if (effect === 'blur') return 'blur(2.5px)';
  return undefined;
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number, points: number, startAngle = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = ((startAngle + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function polygonPoints(cx: number, cy: number, r: number, sides: number, startAngle = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const ang = ((startAngle + (i * 360) / sides) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const sAttr = (stroke: string, sw: number) =>
  sw > 0 ? `stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '';

export const SHAPE_SECTIONS: Array<{ id: ShapeCategory; label: string }> = [
  { id: 'lines', label: 'Lines' },
  { id: 'basic', label: 'Basic shapes' },
  { id: 'polygons', label: 'Polygons' },
  { id: 'stars', label: 'Stars' },
  { id: 'arrows', label: 'Arrows' },
  { id: 'flowchart', label: 'Flowchart shapes' },
  { id: 'badges', label: 'Badges & ribbons' },
  { id: 'hearts', label: 'Hearts & fun' },
  { id: 'frames', label: 'Frames' },
];

export const STUDIO_SHAPES: ShapeDefinition[] = [
  // LINES (7)
  { id: 'line-diamond', label: 'Diamond Line', category: 'lines', defaultW: 380, defaultH: 48, strokeOnly: true, render: (f) => `<line x1="14" y1="50" x2="86" y2="50" stroke="${f}" stroke-width="5.5"/><polygon points="10,38 20,50 10,62 0,50" fill="${f}"/><polygon points="90,38 100,50 90,62 80,50" fill="${f}"/>` },
  { id: 'line-dot', label: 'Dot Line', category: 'lines', defaultW: 380, defaultH: 48, strokeOnly: true, render: (f) => `<line x1="12" y1="50" x2="88" y2="50" stroke="${f}" stroke-width="5.5"/><circle cx="10" cy="50" r="8" fill="${f}"/><circle cx="90" cy="50" r="8" fill="${f}"/>` },
  { id: 'line-dashed', label: 'Dashed Line', category: 'lines', defaultW: 380, defaultH: 36, strokeOnly: true, render: (f) => `<line x1="4" y1="50" x2="96" y2="50" stroke="${f}" stroke-width="6" stroke-dasharray="12 9" stroke-linecap="round"/>` },
  { id: 'line', label: 'Straight Line', category: 'lines', defaultW: 380, defaultH: 36, strokeOnly: true, render: (f) => `<line x1="4" y1="50" x2="96" y2="50" stroke="${f}" stroke-width="6" stroke-linecap="round"/>` },
  { id: 'line-dotted', label: 'Dotted Line', category: 'lines', defaultW: 380, defaultH: 36, strokeOnly: true, render: (f) => `<line x1="8" y1="50" x2="94" y2="50" stroke="${f}" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round"/>` },
  { id: 'line-double', label: 'Double Line', category: 'lines', defaultW: 380, defaultH: 48, strokeOnly: true, render: (f) => `<line x1="4" y1="38" x2="96" y2="38" stroke="${f}" stroke-width="5" stroke-linecap="round"/><line x1="4" y1="62" x2="96" y2="62" stroke="${f}" stroke-width="5" stroke-linecap="round"/>` },
  { id: 'line-open-arrow', label: 'Arrow Line', category: 'lines', defaultW: 380, defaultH: 60, strokeOnly: true, render: (f) => `<line x1="6" y1="50" x2="88" y2="50" stroke="${f}" stroke-width="5.5" stroke-linecap="round"/><polyline points="74,34 92,50 74,66" fill="none" stroke="${f}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` },

  // BASIC SHAPES (11) — flush edge-to-edge inside 0..100 viewBox
  { id: 'square', label: 'Square', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<rect x="${sw/2}" y="${sw/2}" width="${100-sw}" height="${100-sw}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'round-square', label: 'Rounded Square', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<rect x="${sw/2}" y="${sw/2}" width="${100-sw}" height="${100-sw}" rx="18" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'circle', label: 'Circle', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<circle cx="50" cy="50" r="${50-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'triangle', label: 'Triangle', category: 'basic', defaultW: 230, defaultH: 205, render: (f, s, sw) => `<polygon points="50,${sw/2} ${100-sw/2},${100-sw/2} ${sw/2},${100-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'triangle-down', label: 'Inverted Triangle', category: 'basic', defaultW: 230, defaultH: 205, render: (f, s, sw) => `<polygon points="${sw/2},${sw/2} ${100-sw/2},${sw/2} 50,${100-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'cut-corner', label: 'Bevel Shape', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<polygon points="30,${sw/2} ${100-sw/2},${sw/2} ${100-sw/2},70 70,${100-sw/2} ${sw/2},${100-sw/2} ${sw/2},30" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'arch-solid', label: 'Arch', category: 'basic', defaultW: 220, defaultH: 270, render: (f, s, sw) => `<path d="M${sw/2},${100-sw/2} V50 A${50-sw/2},${50-sw/2} 0 0,1 ${100-sw/2},50 V${100-sw/2} Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'quarter-arc', label: 'Curved Arc', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<path d="M${sw/2},${100-sw/2} A${100-sw},${100-sw} 0 0,1 ${100-sw/2},${sw/2} V36 A64,64 0 0,0 36,${100-sw/2} Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'right-triangle', label: 'Right Triangle', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<polygon points="${sw/2},${sw/2} ${sw/2},${100-sw/2} ${100-sw/2},${100-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'oval', label: 'Oval', category: 'basic', defaultW: 300, defaultH: 180, render: (f, s, sw) => `<ellipse cx="50" cy="50" rx="${50-sw/2}" ry="${50-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'ring', label: 'Ring', category: 'basic', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<circle cx="50" cy="50" r="42" fill="none" stroke="${f}" stroke-width="16"/>${sw > 0 ? `<circle cx="50" cy="50" r="${50-sw/2}" fill="none" ${sAttr(s, sw)}/>` : ''}` },

  // POLYGONS (9) — flush edge-to-edge
  { id: 'pentagon', label: 'Pentagon', category: 'polygons', defaultW: 225, defaultH: 220, render: (f, s, sw) => `<polygon points="${polygonPoints(50, 54, 50 - sw/2, 5)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'hexagon', label: 'Hexagon', category: 'polygons', defaultW: 230, defaultH: 215, render: (f, s, sw) => `<polygon points="${polygonPoints(50, 50, 50 - sw/2, 6)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'hexagon-flat', label: 'Flat Hexagon', category: 'polygons', defaultW: 235, defaultH: 210, render: (f, s, sw) => `<polygon points="${polygonPoints(50, 50, 50 - sw/2, 6, 0)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'octagon', label: 'Octagon', category: 'polygons', defaultW: 225, defaultH: 225, render: (f, s, sw) => `<polygon points="${polygonPoints(50, 50, 50 - sw/2, 8, -22.5)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'heptagon', label: 'Heptagon', category: 'polygons', defaultW: 225, defaultH: 225, render: (f, s, sw) => `<polygon points="${polygonPoints(50, 51, 50 - sw/2, 7)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'diamond', label: 'Diamond', category: 'polygons', defaultW: 220, defaultH: 240, render: (f, s, sw) => `<polygon points="50,${sw/2} ${100-sw/2},50 50,${100-sw/2} ${sw/2},50" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'parallelogram', label: 'Parallelogram', category: 'polygons', defaultW: 290, defaultH: 170, render: (f, s, sw) => `<polygon points="20,${sw/2} ${100-sw/2},${sw/2} 80,${100-sw/2} ${sw/2},${100-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'trapezoid', label: 'Trapezoid', category: 'polygons', defaultW: 290, defaultH: 170, render: (f, s, sw) => `<polygon points="20,${sw/2} 80,${sw/2} ${100-sw/2},${100-sw/2} ${sw/2},${100-sw/2}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'plus', label: 'Cross / Plus', category: 'polygons', defaultW: 210, defaultH: 210, render: (f, s, sw) => `<path d="M34,${sw/2} H66 V34 H${100-sw/2} V66 H66 V${100-sw/2} H34 V66 H${sw/2} V34 H34 Z" fill="${f}" ${sAttr(s, sw)}/>` },

  // STARS (7)
  { id: 'star-4', label: '4-Point Star', category: 'stars', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<path d="M50,2 Q57,43 98,50 Q57,57 50,98 Q43,57 2,50 Q43,43 50,2 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'star-5', label: '5-Point Star', category: 'stars', defaultW: 220, defaultH: 215, render: (f, s, sw) => `<polygon points="${starPoints(50, 52, 47, 19, 5)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'star-6', label: '6-Point Star', category: 'stars', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<polygon points="${starPoints(50, 50, 47, 27, 6)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'star-8', label: '8-Point Star', category: 'stars', defaultW: 220, defaultH: 220, render: (f, s, sw) => `<polygon points="${starPoints(50, 50, 47, 30, 8)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'star-10', label: '10-Point Burst', category: 'stars', defaultW: 225, defaultH: 225, render: (f, s, sw) => `<polygon points="${starPoints(50, 50, 47, 34, 10)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'seal-12', label: '12-Point Seal', category: 'stars', defaultW: 225, defaultH: 225, render: (f, s, sw) => `<polygon points="${starPoints(50, 50, 47, 37, 12)}" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'burst-16', label: 'Sunburst', category: 'stars', defaultW: 235, defaultH: 235, render: (f, s, sw) => `<polygon points="${starPoints(50, 50, 47, 35, 16)}" fill="${f}" ${sAttr(s, sw)}/>` },

  // ARROWS (7)
  { id: 'arrow-block', label: 'Right Arrow', category: 'arrows', defaultW: 260, defaultH: 200, render: (f, s, sw) => `<polygon points="4,30 52,30 52,8 96,50 52,92 52,70 4,70" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'arrow-left-block', label: 'Left Arrow', category: 'arrows', defaultW: 260, defaultH: 200, render: (f, s, sw) => `<polygon points="96,30 48,30 48,8 4,50 48,92 48,70 96,70" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'arrow-up-block', label: 'Up Arrow', category: 'arrows', defaultW: 200, defaultH: 260, render: (f, s, sw) => `<polygon points="30,96 30,48 8,48 50,4 92,48 70,48 70,96" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'arrow-down-block', label: 'Down Arrow', category: 'arrows', defaultW: 200, defaultH: 260, render: (f, s, sw) => `<polygon points="30,4 30,52 8,52 50,96 92,52 70,52 70,4" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'arrow-double-block', label: 'Double Arrow', category: 'arrows', defaultW: 300, defaultH: 180, render: (f, s, sw) => `<polygon points="4,50 32,16 32,34 68,34 68,16 96,50 68,84 68,66 32,66 32,84" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'arrow-right', label: 'Thin Right Arrow', category: 'arrows', defaultW: 320, defaultH: 100, strokeOnly: true, render: (f) => `<line x1="6" y1="50" x2="88" y2="50" stroke="${f}" stroke-width="8" stroke-linecap="round"/><polyline points="66,26 90,50 66,74" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` },
  { id: 'arrow-both', label: 'Thin Double Arrow', category: 'arrows', defaultW: 340, defaultH: 100, strokeOnly: true, render: (f) => `<line x1="12" y1="50" x2="88" y2="50" stroke="${f}" stroke-width="8" stroke-linecap="round"/><polyline points="30,28 10,50 30,72" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="70,28 90,50 70,72" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` },

  // FLOWCHART SHAPES (6)
  { id: 'flow-hex', label: 'Preparation', category: 'flowchart', defaultW: 300, defaultH: 150, render: (f, s, sw) => `<polygon points="24,18 76,18 96,50 76,82 24,82 4,50" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'pill', label: 'Terminator Pill', category: 'flowchart', defaultW: 320, defaultH: 120, render: (f, s, sw) => `<rect x="4" y="20" width="92" height="60" rx="30" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'rect', label: 'Process Rect', category: 'flowchart', defaultW: 310, defaultH: 170, render: (f, s, sw) => `<rect x="4" y="18" width="92" height="64" rx="8" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'flow-diamond', label: 'Decision', category: 'flowchart', defaultW: 260, defaultH: 190, render: (f, s, sw) => `<polygon points="50,12 96,50 50,88 4,50" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'flow-doc', label: 'Document Wave', category: 'flowchart', defaultW: 290, defaultH: 190, render: (f, s, sw) => `<path d="M6,18 H94 V72 Q72,92 50,72 T6,72 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'flow-para', label: 'Data Slant', category: 'flowchart', defaultW: 300, defaultH: 165, render: (f, s, sw) => `<polygon points="20,18 96,18 80,82 4,82" fill="${f}" ${sAttr(s, sw)}/>` },

  // BADGES & RIBBONS (6)
  { id: 'ribbon', label: 'Ribbon Banner', category: 'badges', defaultW: 360, defaultH: 130, render: (f, s, sw) => `<polygon points="4,26 96,26 86,50 96,74 4,74 14,50" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'bookmark', label: 'Bookmark', category: 'badges', defaultW: 160, defaultH: 250, render: (f, s, sw) => `<polygon points="16,6 84,6 84,94 50,72 16,94" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'tag', label: 'Price Tag', category: 'badges', defaultW: 280, defaultH: 160, render: (f, s, sw) => `<path d="M6,26 H68 L94,50 L68,74 H6 Z" fill="${f}" ${sAttr(s, sw)}/><circle cx="72" cy="50" r="5" fill="#ffffff"/>` },
  { id: 'shield', label: 'Shield', category: 'badges', defaultW: 210, defaultH: 240, render: (f, s, sw) => `<path d="M50,6 L88,18 V48 C88,72 70,86 50,94 C30,86 12,72 12,48 V18 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'ticket', label: 'Ticket', category: 'badges', defaultW: 320, defaultH: 160, render: (f, s, sw) => `<path d="M6,22 H94 V40 A10,10 0 0,0 94,60 V78 H6 V60 A10,10 0 0,0 6,40 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'crown', label: 'Crown', category: 'badges', defaultW: 250, defaultH: 175, render: (f, s, sw) => `<polygon points="8,82 14,24 36,52 50,18 64,52 86,24 92,82" fill="${f}" ${sAttr(s, sw)}/>` },

  // HEARTS & FUN (8)
  { id: 'heart', label: 'Heart', category: 'hearts', defaultW: 220, defaultH: 205, render: (f, s, sw) => `<path d="M50,88 C16,66 6,46 6,31 C6,17 17,8 30,8 C39,8 46,13 50,21 C54,13 61,8 70,8 C83,8 94,17 94,31 C94,46 84,66 50,88 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'speech', label: 'Speech Bubble', category: 'hearts', defaultW: 260, defaultH: 210, render: (f, s, sw) => `<path d="M14,14 H86 A8,8 0 0,1 94,22 V62 A8,8 0 0,1 86,70 H42 L22,90 V70 H14 A8,8 0 0,1 6,62 V22 A8,8 0 0,1 14,14 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'cloud', label: 'Cloud', category: 'hearts', defaultW: 280, defaultH: 180, render: (f, s, sw) => `<path d="M24,78 H78 A16,16 0 0,0 78,46 A18,18 0 0,0 44,36 A20,20 0 0,0 24,78 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'drop', label: 'Teardrop', category: 'hearts', defaultW: 175, defaultH: 235, render: (f, s, sw) => `<path d="M50,6 C50,6 86,48 86,64 A36,36 0 0,1 14,64 C14,48 50,6 50,6 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'moon', label: 'Crescent Moon', category: 'hearts', defaultW: 210, defaultH: 210, render: (f, s, sw) => `<path d="M62,10 A42,42 0 1,0 84,78 A33,33 0 1,1 62,10 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'leaf', label: 'Leaf', category: 'hearts', defaultW: 210, defaultH: 220, render: (f, s, sw) => `<path d="M14,88 C10,36 42,10 88,12 C88,58 64,88 14,88 Z" fill="${f}" ${sAttr(s, sw)}/>` },
  { id: 'flower', label: 'Flower', category: 'hearts', defaultW: 225, defaultH: 225, render: (f, s, sw) => `<g fill="${f}" ${sAttr(s, sw)}><circle cx="50" cy="24" r="17"/><circle cx="76" cy="43" r="17"/><circle cx="66" cy="73" r="17"/><circle cx="34" cy="73" r="17"/><circle cx="24" cy="43" r="17"/></g><circle cx="50" cy="50" r="12" fill="#f8fafc"/>` },
  { id: 'clover', label: 'Blob Wave', category: 'hearts', defaultW: 240, defaultH: 220, render: (f, s, sw) => `<path d="M22,26 C40,6 76,10 86,32 C98,56 84,86 58,90 C32,94 10,80 10,56 C10,42 14,34 22,26 Z" fill="${f}" ${sAttr(s, sw)}/>` },

  // FRAMES (6)
  { id: 'frame-square', label: 'Square Frame', category: 'frames', defaultW: 420, defaultH: 420, strokeOnly: true, render: (f) => `<rect x="6" y="6" width="88" height="88" fill="none" stroke="${f}" stroke-width="4"/>` },
  { id: 'frame-double', label: 'Double Frame', category: 'frames', defaultW: 440, defaultH: 520, strokeOnly: true, render: (f) => `<rect x="5" y="5" width="90" height="90" fill="none" stroke="${f}" stroke-width="3"/><rect x="12" y="12" width="76" height="76" fill="none" stroke="${f}" stroke-width="1.6"/>` },
  { id: 'frame-circle', label: 'Circle Frame', category: 'frames', defaultW: 420, defaultH: 420, strokeOnly: true, render: (f) => `<circle cx="50" cy="50" r="44" fill="none" stroke="${f}" stroke-width="4"/>` },
  { id: 'frame-arch', label: 'Arch Frame', category: 'frames', defaultW: 420, defaultH: 540, strokeOnly: true, render: (f) => `<path d="M8,94 V48 A42,42 0 0,1 92,48 V94 Z" fill="none" stroke="${f}" stroke-width="4"/>` },
  { id: 'frame-diamond', label: 'Diamond Frame', category: 'frames', defaultW: 380, defaultH: 380, strokeOnly: true, render: (f) => `<polygon points="50,6 94,50 50,94 6,50" fill="none" stroke="${f}" stroke-width="4"/>` },
  { id: 'frame-corners', label: 'Corner Brackets', category: 'frames', defaultW: 460, defaultH: 520, strokeOnly: true, render: (f) => `<path d="M8,28 V8 H28 M72,8 H92 V28 M92,72 V92 H72 M28,92 H8 V72" fill="none" stroke="${f}" stroke-width="4.5" stroke-linecap="square"/>` },
];

export function findShapeDef(shapeId: string): ShapeDefinition {
  return STUDIO_SHAPES.find((s) => s.id === shapeId) ?? STUDIO_SHAPES[0];
}

const tightViewBoxCache = new Map<string, string>();

function getTightViewBox(shapeId: string, strokeWidth: number): string {
  const key = `${shapeId}:${strokeWidth}`;
  const cached = tightViewBoxCache.get(key);
  if (cached) return cached;
  if (typeof document === 'undefined' || !document.body) return '0 0 100 100';

  const def = findShapeDef(shapeId);
  // Keep line-only shapes centered inside a clean 100x100 box vertically so lines remain crisp
  if (def.strokeOnly && def.category === 'lines') {
    return '0 0 100 100';
  }

  const inner = def.render('#000', '#000', strokeWidth);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:100px;height:100px;visibility:hidden;pointer-events:none;';
  svg.innerHTML = inner;
  document.body.appendChild(svg);
  let vb = '0 0 100 100';
  try {
    const b = svg.getBBox();
    if (b.width > 1 && b.height > 1) {
      let pad = strokeWidth > 0 ? strokeWidth / 2 : 0;
      if (shapeId === 'ring') pad = 8;
      else if (def.strokeOnly && def.category === 'frames') {
        const m = inner.match(/stroke-width="([0-9.]+)"/);
        pad = m ? parseFloat(m[1]) / 2 : 2.5;
      } else if (def.strokeOnly) {
        const m = inner.match(/stroke-width="([0-9.]+)"/);
        pad = m ? parseFloat(m[1]) / 2 : 4;
      }
      const x = +(b.x - pad).toFixed(2);
      const y = +(b.y - pad).toFixed(2);
      const w = +Math.max(1, b.width + pad * 2).toFixed(2);
      const h = +Math.max(1, b.height + pad * 2).toFixed(2);
      vb = `${x} ${y} ${w} ${h}`;
    }
  } catch {
    vb = '0 0 100 100';
  } finally {
    document.body.removeChild(svg);
  }
  tightViewBoxCache.set(key, vb);
  return vb;
}

export function getShapeNaturalDimensions(
  shapeId: string,
  maxSize = 260
): { width: number; height: number } {
  const def = findShapeDef(shapeId);
  if (def.strokeOnly && def.category === 'lines') {
    return { width: def.defaultW, height: def.defaultH };
  }
  const vb = getTightViewBox(shapeId, 0).split(/\s+/).map(Number);
  const vbW = vb[2] || 100;
  const vbH = vb[3] || 100;
  const ratio = vbW / Math.max(1, vbH);
  if (ratio >= 1) {
    return {
      width: Math.round(maxSize),
      height: Math.max(24, Math.round(maxSize / ratio)),
    };
  }
  return {
    width: Math.max(24, Math.round(maxSize * ratio)),
    height: Math.round(maxSize),
  };
}

export function buildShapeSvgMarkup(
  shapeId: string,
  fill: string,
  stroke = '#1d1826',
  strokeWidth = 0,
  preserveAspect: 'none' | 'xMidYMid meet' = 'none',
  strokeStyle: ShapeStrokeStyle = 'solid'
): string {
  const def = findShapeDef(shapeId);
  const actualFill = fill === 'transparent' ? 'none' : fill;
  const effectiveStroke = def.strokeOnly ? stroke || fill : stroke;
  let inner = def.render(actualFill, effectiveStroke, strokeWidth);

  // Apply chosen stroke style (dashed / dotted) across any stroked SVG element
  if (strokeStyle === 'dashed') {
    inner = inner.replace(/stroke-dasharray="[^"]*"/g, '');
    inner = inner.replace(
      /<(rect|circle|ellipse|polygon|path|line|polyline)\b/g,
      '<$1 stroke-dasharray="10 6"'
    );
  } else if (strokeStyle === 'dotted') {
    inner = inner.replace(/stroke-dasharray="[^"]*"/g, '');
    inner = inner.replace(
      /<(rect|circle|ellipse|polygon|path|line|polyline)\b/g,
      '<$1 stroke-dasharray="1.5 6" stroke-linecap="round"'
    );
  }

  // Override stroke width on stroke-only lines/frames when user sets strokeWidth > 0
  if (def.strokeOnly && strokeWidth > 0) {
    inner = inner.replace(/stroke-width="[^"]*"/g, `stroke-width="${Math.max(1, Math.min(20, strokeWidth))}"`);
    if (stroke && def.category === 'frames') {
      inner = inner.replace(/stroke="[^"]*"/g, `stroke="${effectiveStroke}"`);
    }
  }

  const viewBox = getTightViewBox(shapeId, strokeWidth);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="100%" height="100%" preserveAspectRatio="${preserveAspect}" style="display:block;width:100%;height:100%;">${inner}</svg>`;
}

export function drawShapesOnCanvas(
  ctx: CanvasRenderingContext2D,
  shapes: StudioShapeLayer[],
  onlyFront: boolean
): Promise<void> {
  const list = shapes.filter((s) => Boolean(s.zFront) === onlyFront);
  if (list.length === 0) return Promise.resolve();
  return Promise.all(
    list.map(
      (s) =>
        new Promise<void>((resolve) => {
          const svg = buildShapeSvgMarkup(
            s.shapeId,
            s.fill,
            s.stroke,
            s.strokeWidth,
            'none',
            s.strokeStyle ?? 'solid'
          );
          const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
          const img = new Image();
          img.onload = () => {
            ctx.save();
            ctx.globalAlpha = s.opacity;
            const filterCss = getShapeEffectCss(s.effect, s.fill);
            if (filterCss && 'filter' in ctx) {
              ctx.filter = filterCss;
            }
            const cx = s.left + s.width / 2;
            const cy = s.top + s.height / 2;
            ctx.translate(cx, cy);
            if (s.rotation) ctx.rotate((s.rotation * Math.PI) / 180);
            ctx.drawImage(img, -s.width / 2, -s.height / 2, s.width, s.height);
            ctx.restore();
            resolve();
          };
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  ).then(() => undefined);
}

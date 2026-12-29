import { ImagePlus } from 'lucide-react';
import type { WeddingVectorTemplate } from '../data/weddingVectorTemplates';

interface Props {
  template: WeddingVectorTemplate;
  overrideBg?: string;
  onClick?: () => void;
  showBadge?: boolean;
  className?: string;
}

export function WeddingVectorArtwork({
  template,
  overrideBg,
}: {
  template: WeddingVectorTemplate;
  overrideBg?: string;
}) {
  const bg = overrideBg ?? template.backgroundColor;
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: bg }}
    >
      <svg
        viewBox={`0 0 ${template.width} ${template.height}`}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {template.layers.map((layer) => {
          if (layer.type === 'rect') {
            return (
              <rect
                key={layer.id}
                x={layer.left}
                y={layer.top}
                width={layer.width}
                height={layer.height}
                rx={layer.rx ?? 0}
                ry={layer.ry ?? 0}
                fill={layer.fill}
                stroke={layer.stroke}
                strokeWidth={layer.strokeWidth ?? 0}
                opacity={layer.opacity ?? 1}
              />
            );
          }

          if (layer.type === 'circle') {
            return (
              <circle
                key={layer.id}
                cx={layer.left + layer.radius}
                cy={layer.top + layer.radius}
                r={layer.radius}
                fill={layer.fill}
                stroke={layer.stroke}
                strokeWidth={layer.strokeWidth ?? 0}
                opacity={layer.opacity ?? 1}
              />
            );
          }

          if (layer.type === 'frame') {
            return (
              <g key={layer.id}>
                <rect
                  x={layer.left}
                  y={layer.top}
                  width={layer.width}
                  height={layer.height}
                  rx={layer.frameType === 'rounded' ? 16 : 6}
                  fill="#dce4e8"
                  stroke={layer.borderColor ?? '#9fb3ce'}
                  strokeWidth={3}
                  strokeDasharray="10 6"
                />
                <path
                  d={`M${layer.left + layer.width * 0.18} ${layer.top + layer.height * 0.68} L${layer.left + layer.width * 0.42} ${layer.top + layer.height * 0.44} L${layer.left + layer.width * 0.62} ${layer.top + layer.height * 0.62} L${layer.left + layer.width * 0.76} ${layer.top + layer.height * 0.48} L${layer.left + layer.width * 0.88} ${layer.top + layer.height * 0.68} Z`}
                  fill="#b8c6cf"
                />
                <circle
                  cx={layer.left + layer.width * 0.34}
                  cy={layer.top + layer.height * 0.34}
                  r={Math.min(layer.width, layer.height) * 0.08}
                  fill="#f1f5f8"
                />
              </g>
            );
          }

          if (layer.type === 'image') {
            return (
              <image
                key={layer.id}
                href={layer.src}
                x={layer.left}
                y={layer.top}
                width={layer.width}
                height={layer.height}
                opacity={layer.opacity ?? 1}
                preserveAspectRatio="xMidYMid meet"
              />
            );
          }

          if (layer.type === 'svg') {
            const vbMatch = layer.svg.match(/viewBox=["']([^"']+)["']/i);
            const viewBox = vbMatch ? vbMatch[1] : undefined;
            return (
              <svg
                key={layer.id}
                x={layer.left}
                y={layer.top}
                width={layer.width}
                height={layer.height}
                viewBox={viewBox}
                preserveAspectRatio="xMidYMid meet"
                dangerouslySetInnerHTML={{
                  __html: layer.svg.replace(/^<svg[^>]*>|<\/svg>$/gi, ''),
                }}
              />
            );
          }

          const lines = layer.text.split('\n');
          const anchor =
            layer.textAlign === 'left'
              ? 'start'
              : layer.textAlign === 'right'
                ? 'end'
                : 'middle';
          const x =
            layer.textAlign === 'left'
              ? layer.left
              : layer.textAlign === 'right'
                ? layer.left + layer.width
                : layer.left + layer.width / 2;
          const lineHeightPx = layer.fontSize * (layer.lineHeight ?? 1.2);
          const transform = layer.angle
            ? `rotate(${layer.angle} ${layer.left + layer.width / 2} ${layer.top + lineHeightPx / 2})`
            : undefined;

          return (
            <text
              key={layer.id}
              x={x}
              y={layer.top + layer.fontSize * 0.88}
              fill={layer.fill}
              fontFamily={`"${layer.fontFamily}", serif`}
              fontSize={layer.fontSize}
              fontWeight={layer.fontWeight ?? '400'}
              fontStyle={layer.fontStyle ?? 'normal'}
              textAnchor={anchor}
              letterSpacing={
                layer.charSpacing ? `${layer.charSpacing / 1000}em` : undefined
              }
              transform={transform}
              opacity={layer.opacity ?? 1}
            >
              {lines.map((line, i) => (
                <tspan key={i} x={x} dy={i === 0 ? 0 : lineHeightPx}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function WeddingVectorThumbnail({
  template,
  overrideBg,
  onClick,
  showBadge = true,
  className = '',
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Preview ${template.title}`}
      className={`group relative block w-full overflow-hidden rounded-[18px] border border-[#e6e2d8] bg-white text-left shadow-[0_8px_24px_-14px_rgba(14,23,38,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c59a42] hover:shadow-[0_18px_36px_-16px_rgba(14,23,38,0.28)] focus:outline-none ${className}`}
      style={{
        aspectRatio: `${template.width} / ${template.height}`,
      }}
    >
      <WeddingVectorArtwork template={template} overrideBg={overrideBg} />

      {/* Subtle badge */}
      {showBadge && (
        <span
          className="pointer-events-none absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-[6px] bg-white/92 px-2 py-0.5 text-[9.5px] font-bold text-[#0e1726] shadow-xs backdrop-blur-xs"
          style={{ fontFamily: '"Manrope", Arial, sans-serif' }}
        >
          {template.layers.some((l) => l.type === 'frame') ? (
            <>
              <ImagePlus className="h-2.5 w-2.5 text-[#b98e3b]" />
              <span>Photo</span>
            </>
          ) : (
            'Vector'
          )}
        </span>
      )}
    </button>
  );
}

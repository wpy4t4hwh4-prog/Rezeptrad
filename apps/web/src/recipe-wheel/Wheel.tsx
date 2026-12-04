import type { Recipe } from "./types";
import { segmentAngle } from "./types";

const PALETTE = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#34d399", "#2dd4bf",
  "#22d3ee", "#3b82f6", "#6366f1", "#a855f7", "#ec4899", "#92400e",
];

const SIZE = 320;
const RADIUS = SIZE / 2;
const LABEL_RADIUS = RADIUS - 55;

function polar(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [RADIUS + radius * Math.cos(rad), RADIUS + radius * Math.sin(rad)];
}

function wedgePath(index: number, count: number): string {
  const segment = segmentAngle(count);
  const start = index * segment;
  const end = start + segment;
  const largeArc = segment > 180 ? 1 : 0;
  const [x0, y0] = polar(start, RADIUS - 2);
  const [x1, y1] = polar(end, RADIUS - 2);
  return `M ${RADIUS} ${RADIUS} L ${x0} ${y0} A ${RADIUS - 2} ${RADIUS - 2} 0 ${largeArc} 1 ${x1} ${y1} Z`;
}

export interface WheelProps {
  items: Recipe[];
  rotation: number;
  spinning: boolean;
}

export function Wheel({ items, rotation, spinning }: WheelProps) {
  const count = items.length;

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label="Glücksrad"
      >
        {count === 0 ? (
          <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 2} fill="#e5e7eb" />
        ) : (
          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: `${RADIUS}px ${RADIUS}px`,
              transition: spinning
                ? "transform 4.5s cubic-bezier(0.12, 0.8, 0.2, 1)"
                : "none",
            }}
          >
            {items.map((item, index) => {
              const segment = segmentAngle(count);
              const mid = index * segment + segment / 2;
              const [tx, ty] = polar(mid, LABEL_RADIUS);
              return (
                <g key={item.id}>
                  <path
                    d={wedgePath(index, count)}
                    fill={PALETTE[index % PALETTE.length]}
                    fillOpacity={0.88}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  <g transform={`translate(${tx} ${ty}) rotate(${mid + 90})`}>
                    <text
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={item.emoji.length > 0 ? 18 : 12}
                      fill="#ffffff"
                    >
                      {item.emoji}
                    </text>
                    <text
                      y={16}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={10}
                      fontWeight={700}
                      fill="#ffffff"
                    >
                      {item.title.length > 14 ? `${item.title.slice(0, 13)}…` : item.title}
                    </text>
                  </g>
                </g>
              );
            })}
            <circle cx={RADIUS} cy={RADIUS} r={32} fill="#ffffff" stroke="#e5e7eb" strokeWidth={2} />
            <text x={RADIUS} y={RADIUS} textAnchor="middle" dominantBaseline="central" fontSize={22}>
              🍀
            </text>
          </g>
        )}
      </svg>
      <svg
        className="absolute"
        style={{ top: -8, left: "50%", transform: "translateX(-50%)" }}
        width={28}
        height={22}
        viewBox="0 0 28 22"
        aria-hidden="true"
      >
        <polygon points="14,22 0,0 28,0" fill="#dc2626" />
      </svg>
      {count === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-10 text-center">
          <span className="text-3xl">🍽️</span>
          <p className="text-sm font-medium text-gray-600">Noch keine Rezepte</p>
          <p className="text-xs text-gray-500">Tippe auf „+“, um eines hinzuzufügen.</p>
        </div>
      )}
    </div>
  );
}

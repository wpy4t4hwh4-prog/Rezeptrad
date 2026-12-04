import type { Recipe } from "./types";
import { segmentAngle } from "./types";

const PALETTE = [
  "#f43f5e", "#f97316", "#facc15", "#22c55e", "#34d399", "#2dd4bf",
  "#22d3ee", "#3b82f6", "#6366f1", "#a855f7", "#ec4899", "#fb7185",
];

const SIZE = 300;
const RADIUS = SIZE / 2;
const LABEL_RADIUS = RADIUS - 52;

function polar(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [RADIUS + radius * Math.cos(rad), RADIUS + radius * Math.sin(rad)];
}

function wedgePath(index: number, count: number): string {
  const segment = segmentAngle(count);
  const start = index * segment;
  const end = start + segment;
  const largeArc = segment > 180 ? 1 : 0;
  const [x0, y0] = polar(start, RADIUS - 4);
  const [x1, y1] = polar(end, RADIUS - 4);
  return `M ${RADIUS} ${RADIUS} L ${x0} ${y0} A ${RADIUS - 4} ${RADIUS - 4} 0 ${largeArc} 1 ${x1} ${y1} Z`;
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
        style={{ filter: "drop-shadow(0 10px 24px rgba(0,0,0,0.45))" }}
      >
        <defs>
          <linearGradient id="pointerGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="gloss" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="38%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
          </linearGradient>
          <radialGradient id="edgeShade" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
          </radialGradient>
          <radialGradient id="orbGrad" cx="34%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#c4b5fd" />
            <stop offset="62%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#5b21b6" />
          </radialGradient>
        </defs>

        {count === 0 ? (
          <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 4} style={{ fill: "var(--bg)" }} />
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
                    fillOpacity={0.92}
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth={2}
                  />
                  <g transform={`translate(${tx} ${ty}) rotate(${mid + 90})`}>
                    <text
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={18}
                      fill="#ffffff"
                      style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))" }}
                    >
                      {item.emoji}
                    </text>
                    <text
                      y={16}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={10}
                      fontWeight={800}
                      fill="#ffffff"
                      stroke="rgba(0,0,0,0.25)"
                      strokeWidth={2.5}
                      paintOrder="stroke"
                    >
                      {item.title.length > 14 ? `${item.title.slice(0, 13)}…` : item.title}
                    </text>
                  </g>
                </g>
              );
            })}

            <circle
              cx={RADIUS}
              cy={RADIUS}
              r={RADIUS - 4}
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth={3}
            />

            <circle
              cx={RADIUS}
              cy={RADIUS}
              r={30}
              fill="url(#orbGrad)"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth={1.5}
              style={{ filter: "drop-shadow(0 3px 8px rgba(91,33,182,0.45))" }}
            />
            <text
              x={RADIUS}
              y={RADIUS}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={20}
            >
              🍀
            </text>
          </g>
        )}

        {count > 0 && (
          <>
            <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 4} fill="url(#edgeShade)" pointerEvents="none" />
            <circle
              cx={RADIUS}
              cy={RADIUS}
              r={RADIUS - 4}
              fill="url(#gloss)"
              pointerEvents="none"
              style={{ mixBlendMode: "overlay" }}
            />
          </>
        )}
      </svg>

      <svg
        className="absolute"
        style={{
          top: -10,
          left: "50%",
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 4px 10px rgba(220,38,38,0.6))",
        }}
        width={30}
        height={24}
        viewBox="0 0 30 24"
        aria-hidden="true"
      >
        <polygon
          points="15,24 0,0 30,0"
          fill="url(#pointerGrad)"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth={1}
        />
      </svg>

      {count === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-10 text-center">
          <span style={{ fontSize: 30 }}>🍽️</span>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)" }}>
            Noch keine Rezepte
          </p>
          <p style={{ fontSize: 11, color: "var(--muted)" }}>
            Tippe auf „＋ Neues Rezept“
          </p>
        </div>
      )}
    </div>
  );
}

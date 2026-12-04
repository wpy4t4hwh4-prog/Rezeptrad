import type { Recipe } from "./types";
import { segmentAngle } from "./types";

const SIZE = 340;
const RADIUS = SIZE / 2;
const LABEL_RADIUS = RADIUS - 56;

function polar(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [RADIUS + radius * Math.cos(rad), RADIUS + radius * Math.sin(rad)];
}

function wedgePath(index: number, count: number, radius: number): string {
  const segment = segmentAngle(count);
  const start = index * segment;
  const end = start + segment;
  const largeArc = segment > 180 ? 1 : 0;
  const [x0, y0] = polar(start, radius);
  const [x1, y1] = polar(end, radius);
  return `M ${RADIUS} ${RADIUS} L ${x0} ${y0} A ${radius} ${radius} 0 ${largeArc} 1 ${x1} ${y1} Z`;
}

export interface WheelProps {
  items: Recipe[];
  rotation: number;
  spinning: boolean;
  winIndex: number | null;
}

export function Wheel({ items, rotation, spinning, winIndex }: WheelProps) {
  const count = items.length;

  return (
    <div className="relative" style={{ width: "100%", height: "100%" }}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width="100%"
        height="100%"
        role="img"
        aria-label="Speiserad"
      >
        <defs>
          <radialGradient id="discGrad" cx="38%" cy="32%" r="85%">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="45%" stopColor="#1e40af" />
            <stop offset="80%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#93c5fd" />
          </radialGradient>
          <radialGradient id="softEdge" cx="50%" cy="50%" r="50%">
            <stop offset="76%" stopOpacity="0" style={{ stopColor: "var(--bg)" }} />
            <stop offset="97%" stopOpacity="0.55" style={{ stopColor: "var(--bg)" }} />
            <stop offset="100%" stopOpacity="1" style={{ stopColor: "var(--bg)" }} />
          </radialGradient>
        </defs>

        {count === 0 ? (
          <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 2} fill="url(#discGrad)" opacity={0.25} />
        ) : (
          <>
            <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 2} fill="url(#discGrad)" />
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
                const isWin = winIndex === index;
                return (
                  <g key={item.id}>
                    <path
                      d={wedgePath(index, count, RADIUS - 2)}
                      fill="#ffffff"
                      fillOpacity={isWin ? 0.34 : index % 2 === 0 ? 0.1 : 0.2}
                      stroke="#ffffff"
                      strokeOpacity={0.65}
                      strokeWidth={1}
                      style={{ transition: "fill-opacity 0.4s ease" }}
                    />
                    <g transform={`translate(${tx} ${ty}) rotate(${mid + 90})`}>
                      <text
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={21}
                        fill="#ffffff"
                        fillOpacity={0.95}
                        style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.35))" }}
                      >
                        {item.emoji}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
            <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 2} fill="url(#softEdge)" pointerEvents="none" />
            <circle
              cx={RADIUS}
              cy={RADIUS}
              r={34}
              fill="#ffffff"
              stroke="rgba(0,0,0,0.08)"
              strokeWidth={1}
              style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.25))" }}
            />
            <text
              x={RADIUS}
              y={RADIUS}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={24}
              fontWeight={800}
              fill="#ff3b30"
            >
              S.
            </text>
          </>
        )}
      </svg>

      <svg
        className="absolute"
        style={{
          top: -8,
          left: "50%",
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 3px 8px rgba(255,59,48,0.55))",
        }}
        width={26}
        height={20}
        viewBox="0 0 26 20"
        aria-hidden="true"
      >
        <polygon points="13,20 0,0 26,0" fill="#ff3b30" />
      </svg>

      {count === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-10 text-center">
          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>
            Noch keine Rezepte
          </p>
          <p style={{ fontSize: 12, color: "var(--muted)" }}>„＋ Neues Rezept“ tippen</p>
        </div>
      )}
    </div>
  );
}

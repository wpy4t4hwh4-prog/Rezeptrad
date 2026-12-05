import type { Recipe } from "./types";
import { segmentAngle } from "./types";

const SIZE = 340;
const RADIUS = SIZE / 2;
const LABEL_RADIUS = RADIUS - 58;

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
  const winner = winIndex !== null ? items[winIndex] : null;

  return (
    <div className="wheel-wrap">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width="100%"
        height="100%"
        role="img"
        aria-label="Speiserad"
        style={{ display: "block" }}
      >
        <defs>
          <radialGradient id="discGrad" cx="42%" cy="38%" r="78%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="45%" stopColor="#1e3a8a" />
            <stop offset="75%" stopColor="#2563eb" />
            <stop offset="92%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.55" />
          </radialGradient>
          <radialGradient id="softEdge" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopOpacity="0" style={{ stopColor: "var(--bg)" }} />
            <stop offset="88%" stopOpacity="0.45" style={{ stopColor: "var(--bg)" }} />
            <stop offset="100%" stopOpacity="1" style={{ stopColor: "var(--bg)" }} />
          </radialGradient>
        </defs>

        {count === 0 ? (
          <circle cx={RADIUS} cy={RADIUS} r={RADIUS - 2} fill="url(#discGrad)" opacity={0.3} />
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
                      fillOpacity={isWin ? 0.3 : index % 2 === 0 ? 0.05 : 0.1}
                      stroke="#ffffff"
                      strokeOpacity={0.3}
                      strokeWidth={1}
                      style={{ transition: "fill-opacity 0.5s ease" }}
                    />
                    <g transform={`translate(${tx} ${ty}) rotate(${mid + 90})`}>
                      <text
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={20}
                        fill="#ffffff"
                        fillOpacity={isWin ? 1 : 0.8}
                        style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.3))" }}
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
              r={38}
              fill="var(--bg)"
              style={{ filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.18))" }}
            />
            {winner ? (
              <text
                x={RADIUS}
                y={RADIUS}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={32}
              >
                {winner.emoji}
              </text>
            ) : (
              <text
                x={RADIUS}
                y={RADIUS}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={26}
                fontWeight={800}
                fill="#e8321e"
              >
                S.
              </text>
            )}
          </>
        )}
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

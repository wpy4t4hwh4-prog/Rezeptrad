import { useEffect, useRef } from "react";

import type { Recipe } from "./types";
import { segmentAngle } from "./types";

const SIZE = 340;
const RADIUS = SIZE / 2;
const BASE_R = 146;
const LABEL_RADIUS = 104;
const SPIN_MS = 4500;

const WOB_A = [16, -10, 20, -15, 11, -20, 13, -8];
const WOB_B = [-12, 15, -18, 12, -14, 17, -9, 19];

function blobPath(cx: number, cy: number, r: number, wob: number[]): string {
  const n = wob.length;
  const rx = r * 1.04;
  const ry = r * 0.94;
  const pts: ReadonlyArray<readonly [number, number]> = wob.map((w, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + (rx + w) * Math.cos(a), cy + (ry + w * 0.8) * Math.sin(a)] as const;
  });
  const at = (i: number): readonly [number, number] => pts[((i % n) + n) % n] ?? [cx, cy];
  const f = (v: number) => v.toFixed(2);
  let d = `M ${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d} Z`;
}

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

const BLOB_A = blobPath(RADIUS, RADIUS, BASE_R, WOB_A);
const BLOB_CLIP = blobPath(RADIUS, RADIUS, BASE_R + 10, WOB_A);

export interface WheelProps {
  items: Recipe[];
  rotation: number;
  spinning: boolean;
  winIndex: number | null;
}

export function Wheel({ items, rotation, spinning, winIndex }: WheelProps) {
  const count = items.length;
  const winner = winIndex !== null ? items[winIndex] : null;

  const blobRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const tintRef = useRef<SVGGElement>(null);
  const gradRef = useRef<SVGRadialGradientElement>(null);

  useEffect(() => {
    if (!spinning) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / SPIN_MS, 1);
      const w = Math.sin(Math.PI * p);
      const wob = WOB_A.map((v, i) => v + ((WOB_B[i] ?? v) - v) * w);
      if (blobRef.current) blobRef.current.setAttribute("d", blobPath(RADIUS, RADIUS, BASE_R, wob));
      if (glowRef.current)
        glowRef.current.setAttribute("d", blobPath(RADIUS, RADIUS, BASE_R + 30, wob));
      if (tintRef.current)
        tintRef.current.style.filter = `hue-rotate(${(w * 30).toFixed(2)}deg) saturate(${(1 + w * 0.45).toFixed(3)})`;
      if (gradRef.current) {
        gradRef.current.setAttribute("cx", `${42 + w * 18}%`);
        gradRef.current.setAttribute("cy", `${38 + w * 16}%`);
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spinning]);

  return (
    <div className="wheel-wrap">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width="100%"
        height="100%"
        role="img"
        aria-label="Speiserad"
        style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <radialGradient ref={gradRef} id="discGrad" cx="42%" cy="38%" r="80%">
            <stop offset="0%" stopColor="#7c2d12" />
            <stop offset="42%" stopColor="#c2410c" />
            <stop offset="72%" stopColor="#f97316" />
            <stop offset="92%" stopColor="#fdba74" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.5" />
          </radialGradient>
          <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fb923c" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#fdba74" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fdba74" stopOpacity="0" />
          </radialGradient>
          <clipPath id="blobClip">
            <path d={BLOB_CLIP} />
          </clipPath>
        </defs>

        {count === 0 ? (
          <path ref={blobRef} d={BLOB_A} fill="url(#discGrad)" opacity={0.3} />
        ) : (
          <>
            <path
              ref={glowRef}
              d={blobPath(RADIUS, RADIUS, BASE_R + 30, WOB_A)}
              fill="url(#glowGrad)"
              opacity={0.9}
              style={{ filter: "blur(30px)" }}
            />
            <g ref={tintRef}>
              <path ref={blobRef} d={BLOB_A} fill="url(#discGrad)" />
              <g
                clipPath="url(#blobClip)"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transformOrigin: `${RADIUS}px ${RADIUS}px`,
                  transition: spinning
                    ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.8, 0.2, 1)`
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
                        d={wedgePath(index, count, RADIUS)}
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
                <circle
                  cx={RADIUS}
                  cy={RADIUS}
                  r={34}
                  style={{ fill: "var(--bg)", filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.18))" }}
                />
                {winner ? (
                  <text
                    x={RADIUS}
                    y={RADIUS}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={30}
                  >
                    {winner.emoji}
                  </text>
                ) : (
                  <g stroke="#e8321e" strokeWidth={2} strokeLinecap="round">
                    <line x1={RADIUS} y1={RADIUS - 11} x2={RADIUS} y2={RADIUS + 11} />
                    <line x1={RADIUS - 11} y1={RADIUS} x2={RADIUS + 11} y2={RADIUS} />
                  </g>
                )}
              </g>
            </g>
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

import { useEffect, useRef } from "react";

import type { Recipe } from "./types";
import { segmentAngle } from "./types";

const SIZE = 340;
const RADIUS = SIZE / 2;
const BASE_R = 152;
const LABEL_RADIUS = 104;
const SPIN_MS = 4500;

const WOB_A = [8, 7, 5, 5, 5, 1, -6, -11, -8, -3, -1, 0, 2, 8, 11, 7, 0, -4, -4, -5, -7, -9, -5, 3];
const WOB_B = [3, -1, -1, -3, -8, -10, -7, 0, 5, 5, 5, 7, 8, 4, -4, -9, -8, -5, -4, -4, 0, 6, 11, 9];

const WARM_PALETTES: string[][] = [
  ["#f59e0b", "#f59e0b", "#f472b6", "#ec4899"],
  ["#be123c", "#e11d48", "#fda4af", "#f472b6"],
  ["#f47267", "#e53e3e", "#fbcfe8", "#fda4af"],
  ["#06b6d4", "#06b6d4", "#a5f3fc", "#a5f3fc"],
  ["#047857", "#047857", "#a7f3d0", "#6ee7b7"],
  ["#84cc16", "#84cc16", "#fef3c7", "#fde68a"],
  ["#e53e3e", "#e53e3e", "#e6d5b8", "#f5f5f4"],
  ["#0f172a", "#1e293b", "#a5f3fc", "#67e8f9"],
  ["#1e1b16", "#44403c", "#e5e7eb", "#d6d3d1"],
];

function hexLerp(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}


function blobPath(cx: number, cy: number, r: number, wob: number[]): string {
  const n = wob.length;
  const rx = r * 1.015;
  const ry = r * 0.985;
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
const BLOB_CLIP = blobPath(RADIUS, RADIUS, BASE_R, WOB_A);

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
  const blurRef = useRef<SVGPathElement>(null);
  const tintRef = useRef<SVGGElement>(null);
  const gradRef = useRef<SVGRadialGradientElement>(null);
  const stopRefs = useRef<Array<SVGStopElement | null>>([]);
  const gradBlurRef = useRef<SVGRadialGradientElement>(null);
  const blurStopRefs = useRef<Array<SVGStopElement | null>>([]);
  const restPalette = useRef(0);

  useEffect(() => {
    if (!spinning) return;
    let raf = 0;
    let start: number | null = null;
    const tick = (t: number) => {
      if (start === null) start = t;
      const p = Math.min((t - start) / SPIN_MS, 1);
      const w = Math.sin(Math.PI * p);
      const wob = WOB_A.map((v, i) => v + ((WOB_B[i] ?? v) - v) * w * 1.3);
      const d = blobPath(RADIUS, RADIUS, BASE_R, wob);
      if (blobRef.current) blobRef.current.setAttribute("d", d);
      if (blurRef.current) blurRef.current.setAttribute("d", d);
      const target = (restPalette.current + 1) % WARM_PALETTES.length;
      const e = (1 - Math.cos(Math.PI * p)) / 2;
      if (p >= 1) restPalette.current = target;
      if (gradRef.current) {
        gradRef.current.setAttribute("cx", `${RADIUS + w * 20}`);
        gradRef.current.setAttribute("cy", `${RADIUS + w * 16}`);
      }
      if (gradBlurRef.current) {
        gradBlurRef.current.setAttribute("cx", `${RADIUS + w * 20}`);
        gradBlurRef.current.setAttribute("cy", `${RADIUS + w * 16}`);
      }
      const rest = WARM_PALETTES[restPalette.current] ?? WARM_PALETTES[0]!;
      const next = WARM_PALETTES[target] ?? WARM_PALETTES[0]!;
      const colorAt = (i: number) =>
        hexLerp(
          rest[i] ?? "#f97316",
          next[i] ?? "#fdba74",
          e,
        );
      stopRefs.current.forEach((stop, i) => {
        if (stop) stop.setAttribute("stop-color", colorAt(i));
      });
      blurStopRefs.current.forEach((stop, i) => {
        if (stop) stop.setAttribute("stop-color", colorAt(i));
      });
      if (blurRef.current) blurRef.current.setAttribute("stroke", colorAt(3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spinning]);

  return (
    <div className="wheel-wrap">
      <svg
        className="wheel-layer wheel-blur"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient
            ref={gradBlurRef}
            id="discGradBlur"
            gradientUnits="userSpaceOnUse"
            cx={RADIUS}
            cy={RADIUS}
            r={152}
          >
            <stop offset="0%" stopColor="#f59e0b" ref={(el) => { blurStopRefs.current[0] = el; }} />
            <stop offset="70%" stopColor="#f59e0b" ref={(el) => { blurStopRefs.current[1] = el; }} />
            <stop offset="90%" stopColor="#f472b6" ref={(el) => { blurStopRefs.current[2] = el; }} />
            <stop offset="100%" stopColor="#ec4899" ref={(el) => { blurStopRefs.current[3] = el; }} />
          </radialGradient>
          <clipPath id="blobClip">
            <path d={BLOB_CLIP} />
          </clipPath>
        </defs>
        <path ref={blurRef} d={BLOB_A} fill="url(#discGradBlur)" stroke="#ec4899" strokeWidth={24} />
      </svg>
      <svg
        className="wheel-layer"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label="Speiserad"
      >
        <defs>
          <radialGradient
            ref={gradRef}
            id="discGrad"
            gradientUnits="userSpaceOnUse"
            cx={RADIUS}
            cy={RADIUS}
            r={152}
          >
            <stop offset="0%" stopColor="#f59e0b" ref={(el) => { stopRefs.current[0] = el; }} />
            <stop offset="70%" stopColor="#f59e0b" ref={(el) => { stopRefs.current[1] = el; }} />
            <stop offset="90%" stopColor="#f472b6" ref={(el) => { stopRefs.current[2] = el; }} />
            <stop offset="100%" stopColor="#ec4899" ref={(el) => { stopRefs.current[3] = el; }} />
          </radialGradient>
        </defs>
        {count === 0 ? (
          <path ref={blobRef} d={BLOB_A} fill="url(#discGrad)" opacity={0.3} />
        ) : (
          <>
            <g ref={tintRef}>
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
                        fillOpacity={isWin ? 0.25 : 0}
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

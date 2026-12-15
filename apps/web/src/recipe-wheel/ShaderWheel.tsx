import { useEffect, useRef, useState } from "react";

import type { Recipe } from "./types";
import { segmentAngle } from "./types";
import { Wheel } from "./Wheel";
import {
  FRAGMENT_SRC,
  SHADER_LABEL_RADIUS,
  SHADER_SPIN_MS,
  SHADER_WHEEL_SIZE,
  VERTEX_SRC,
  WARM_PALETTES,
  cosEase,
  cubicBezier,
  hexToVec3,
  lerpVec3,
} from "./shader-wheel-lib";

const SIZE = SHADER_WHEEL_SIZE;
const RADIUS = SIZE / 2;
const DPR_CAP = 2;
const GRAIN = 0.035;
/** Dieselbe Kurve wie v1s CSS-Transition, damit Shader-Rad und SVG-Text-Overlay synchron drehen. */
const SPIN_EASE = cubicBezier(0.12, 0.8, 0.2, 1);

interface Uniforms {
  u_res: WebGLUniformLocation | null;
  u_time: WebGLUniformLocation | null;
  u_rotation: WebGLUniformLocation | null;
  u_count: WebGLUniformLocation | null;
  u_win: WebGLUniformLocation | null;
  u_morph: WebGLUniformLocation | null;
  u_dim: WebGLUniformLocation | null;
  u_gradOff: WebGLUniformLocation | null;
  u_col0: WebGLUniformLocation | null;
  u_col1: WebGLUniformLocation | null;
  u_col2: WebGLUniformLocation | null;
  u_col3: WebGLUniformLocation | null;
  u_grain: WebGLUniformLocation | null;
}

type Cols = [number, number, number][];

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("kein Shader-Objekt");
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "unbekannt";
    gl.deleteShader(shader);
    throw new Error(`Shader-Kompilierung fehlgeschlagen: ${log}`);
  }
  return shader;
}

function paletteCols(rest: number, next: number, e: number): Cols {
  const a = WARM_PALETTES[rest] ?? WARM_PALETTES[0]!;
  const b = WARM_PALETTES[next] ?? WARM_PALETTES[0]!;
  return a.map((hex, i) => {
    const to = b[Math.min(i, b.length - 1)] ?? hex;
    return lerpVec3(hexToVec3(hex), hexToVec3(to), e);
  }) as Cols;
}

export interface ShaderWheelProps {
  items: Recipe[];
  rotation: number;
  spinning: boolean;
  winIndex: number | null;
}

export function ShaderWheel({ items, rotation, spinning, winIndex }: ShaderWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const uniRef = useRef<Uniforms | null>(null);
  const rotRef = useRef(0);
  const restPalette = useRef(0);
  const rafRef = useRef(0);
  const [glOk, setGlOk] = useState<boolean | null>(null);

  const count = items.length;
  const winner = winIndex !== null ? items[winIndex] : null;

  const draw = (rotDeg: number, morph: number, cols: Cols, timeSec: number) => {
    const gl = glRef.current;
    const uni = uniRef.current;
    const canvas = canvasRef.current;
    if (!gl || !uni || !canvas || canvas.width === 0) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uni.u_res, canvas.width, canvas.height);
    gl.uniform1f(uni.u_time, timeSec);
    gl.uniform1f(uni.u_rotation, (rotDeg * Math.PI) / 180);
    gl.uniform1f(uni.u_count, count);
    gl.uniform1f(uni.u_win, winIndex !== null ? winIndex : -1);
    gl.uniform1f(uni.u_morph, morph);
    gl.uniform1f(uni.u_dim, count === 0 ? 1 : 0);
    gl.uniform2f(uni.u_gradOff, morph * 0.059, morph * 0.047); // ~20px/16px bei 340px
    gl.uniform3f(uni.u_col0, ...(cols[0] ?? [1, 1, 1]));
    gl.uniform3f(uni.u_col1, ...(cols[1] ?? [1, 1, 1]));
    gl.uniform3f(uni.u_col2, ...(cols[2] ?? [1, 1, 1]));
    gl.uniform3f(uni.u_col3, ...(cols[3] ?? [1, 1, 1]));
    gl.uniform1f(uni.u_grain, GRAIN);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // WebGL-Kontext einmalig aufsetzen; bei Fehlschlag fällt die Komponente auf das SVG-Rad zurück
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext("webgl", {
          alpha: true,
          antialias: true,
          premultipliedAlpha: false,
          preserveDrawingBuffer: false,
        }) as WebGLRenderingContext | null) ??
        (canvas.getContext("experimental-webgl", {
          alpha: true,
        }) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }
    if (!gl) {
      setGlOk(false);
      return;
    }
    try {
      const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SRC);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
      const prog = gl.createProgram();
      if (!prog) throw new Error("kein Programm");
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) ?? "Link fehlgeschlagen");
      }
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const u = (name: string) => gl.getUniformLocation(prog, name);
      uniRef.current = {
        u_res: u("u_res"),
        u_time: u("u_time"),
        u_rotation: u("u_rotation"),
        u_count: u("u_count"),
        u_win: u("u_win"),
        u_morph: u("u_morph"),
        u_dim: u("u_dim"),
        u_gradOff: u("u_gradOff"),
        u_col0: u("u_col0"),
        u_col1: u("u_col1"),
        u_col2: u("u_col2"),
        u_col3: u("u_col3"),
        u_grain: u("u_grain"),
      };
      glRef.current = gl;
      setGlOk(true);
    } catch (err) {
      console.warn("shader-rad: WebGL nicht verfügbar, fallback auf svg", err);
      glRef.current = null;
      uniRef.current = null;
      setGlOk(false);
    }
  }, []);

  // Canvas an die Button-Größe koppeln (DPR gedeckelt)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || glOk !== true) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [glOk]);

  // Ruhestand: ein statisches Frame je Änderung
  useEffect(() => {
    if (glOk !== true || spinning) return;
    const cols = paletteCols(restPalette.current, restPalette.current, 0);
    draw(rotRef.current, 0, cols, 0);
  }, [glOk, spinning, count, winIndex]); // items-Coverage über count; Palette ruht ohnehin

  // Dreh: rAF-Loop, Shader rechnet jedes Frame neu (Rotation, Morph, Farbwechsel)
  useEffect(() => {
    if (glOk !== true || !spinning) return;
    const from = rotRef.current;
    const to = rotation;
    const target = (restPalette.current + 1) % WARM_PALETTES.length;
    let start: number | null = null;
    const tick = (t: number) => {
      if (start === null) start = t;
      const p = Math.min((t - start) / SHADER_SPIN_MS, 1);
      const eased = SPIN_EASE(p);
      const rot = from + (to - from) * eased;
      rotRef.current = rot;
      if (p >= 1) restPalette.current = target;
      const cols = paletteCols(restPalette.current, target, cosEase(p));
      draw(rot, Math.sin(Math.PI * p), cols, t / 1000);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        draw(to, 0, paletteCols(target, target, 0), t / 1000);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw/rotRef sind stabile Refs
  }, [glOk, spinning, rotation]);

  if (glOk === false) {
    return <Wheel items={items} rotation={rotation} spinning={spinning} winIndex={winIndex} />;
  }

  return (
    <div className="wheel-wrap">
      <canvas ref={canvasRef} className="wheel-canvas" aria-hidden="true" />
      <svg
        className="wheel-layer"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label="Speiserad (shader)"
        style={{ pointerEvents: "none" }}
      >
        {count > 0 && (
          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: `${RADIUS}px ${RADIUS}px`,
              transition: spinning
                ? `transform ${SHADER_SPIN_MS}ms cubic-bezier(0.12, 0.8, 0.2, 1)`
                : "none",
            }}
          >
            {items.map((item, index) => {
              const segment = segmentAngle(count);
              const mid = index * segment + segment / 2;
              const rad = (mid * Math.PI) / 180;
              const tx = RADIUS + SHADER_LABEL_RADIUS * Math.cos(rad);
              const ty = RADIUS + SHADER_LABEL_RADIUS * Math.sin(rad);
              const isWin = winIndex === index;
              return (
                <text
                  key={item.id}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={20}
                  fill="#ffffff"
                  fillOpacity={isWin ? 1 : 0.8}
                  style={{
                    transform: `rotate(${mid + 90}deg)`,
                    transformOrigin: `${tx}px ${ty}px`,
                    filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.3))",
                  }}
                >
                  {item.emoji}
                </text>
              );
            })}
          </g>
        )}
        {winner && (
          <text
            x={RADIUS}
            y={RADIUS}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={30}
          >
            {winner.emoji}
          </text>
        )}
      </svg>
      {count === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-10 text-center">
          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>
            Noch keine Rezepte
          </p>
          <p style={{ fontSize: 12, color: "var(--muted)" }}>„+ Neues Rezept“ tippen</p>
        </div>
      )}
    </div>
  );
}

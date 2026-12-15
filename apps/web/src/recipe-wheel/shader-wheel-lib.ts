/**
 * Reine Logik + GLSL-Quellen für das Shader-Rad (v2).
 *
 * Alles, was hier landet, ist ohne WebGL testbar: Paletten, Easing, Segment-Mathe.
 * Die GLSL-Strings liegen hier, damit Tests sie auf Konsistenz prüfen können.
 */

export const SHADER_WHEEL_SIZE = 340;
export const SHADER_BASE_R = 152 / (SHADER_WHEEL_SIZE / 2); // normalisiert: 152/170
export const SHADER_HUB_R = 34 / (SHADER_WHEEL_SIZE / 2); // 34/170
export const SHADER_LABEL_RADIUS = 104;
export const SHADER_SPIN_MS = 4500;

/** Dieselben 9 Duotone-Paletten wie in v1 (Wheel.tsx). */
export const WARM_PALETTES: string[][] = [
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

export function hexToVec3(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}

export function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

/** Kosinus-Ease wie in v1: Farbe wechselt weich je Dreh. */
export function cosEase(p: number): number {
  return (1 - Math.cos(Math.PI * p)) / 2;
}

/**
 * Kubische Bézier-Easing-Funktion ( dieselbe Kurve wie das CSS
 * `cubic-bezier(0.12, 0.8, 0.2, 1)` in v1, damit Shader- und SVG-Overlay synchron laufen).
 */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const derivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) break;
      const d = derivX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    t = Math.min(1, Math.max(0, t));
    return sampleY(t);
  };
}

/**
 * Segment-Index unter einem Winkel — exakte JS-Parallele zur Shader-Logik
 * (`floor((th - rotation) / seg)` mod count), damit Tests die Übereinstimmung
 * mit `winnerIndex` (Zeiger oben = -90° = 270°) prüfen können.
 */
export function segmentIndexAt(
  th: number,
  rotationRad: number,
  count: number,
): number {
  if (count <= 0) return 0;
  const seg = (Math.PI * 2) / count;
  const idx = Math.floor((th - rotationRad) / seg);
  const m = ((idx % count) + count) % count;
  return Math.min(m, count - 1);
}

export const VERTEX_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const FRAGMENT_SRC = `
precision mediump float;

uniform vec2  u_res;      // Canvas-Größe in Gerätepixeln
uniform float u_time;     // Sekunden
uniform float u_rotation; // Rad, im Uhrzeigersinn (Bildschirm-Koords, y unten)
uniform float u_count;    // Anzahl Segmente
uniform float u_win;      // Gewinner-Segment oder -1
uniform float u_morph;    // Blob-Morph-Hüllkurve 0..1 (sin(pi*p) beim Dreh)
uniform float u_dim;      // 1 = leeres Rad abdunkeln
uniform vec2  u_gradOff;  // wanderender Gradient-Mittelpunkt (normalisiert)
uniform vec3  u_col0;
uniform vec3  u_col1;
uniform vec3  u_col2;
uniform vec3  u_col3;
uniform float u_grain;   // Filmkorn-Stärke gegen Banding

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Zwei statische Wobble-Felder (Fourier-Summen); der Shader mischt sie per
// u_morph — organische Blob-Form wie das Catmull-Rom in v1.
float wobA(float th) {
  return 0.050 * sin(3.0 * th)
       + 0.035 * sin(5.0 * th + 1.7)
       + 0.022 * sin(8.0 * th + 0.6)
       + 0.012 * sin(13.0 * th + 2.9);
}
float wobB(float th) {
  return 0.045 * sin(3.0 * th + 2.1)
       + 0.040 * sin(6.0 * th + 0.4)
       + 0.025 * sin(9.0 * th + 3.3)
       + 0.015 * sin(12.0 * th + 1.1);
}

void main() {
  // Bildschirm-Koords mit y nach unten (wie SVG), zentriert, auf Höhe normiert
  vec2 p = vec2(gl_FragCoord.x - 0.5 * u_res.x,
                0.5 * u_res.y - gl_FragCoord.y) / u_res.y;
  float r = length(p);
  float th = atan(p.y, p.x); // y unten -> Winkel läuft im Uhrzeigersinn

  float wob = mix(wobA(th), wobB(th), clamp(u_morph * 1.3, 0.0, 1.0));
  float rad = ${SHADER_BASE_R.toFixed(5)} * (1.0 + wob);
  float d = r - rad; // ~ signierte Distanz zur Blob-Kante

  // Duotone-Verlauf: erste Farbe dominant bis 70 %, dann weich zu Farbe 2/3
  vec2 g = p - u_gradOff;
  float gt = clamp(length(g) / ${SHADER_BASE_R.toFixed(5)}, 0.0, 1.0);
  vec3 col;
  if (gt < 0.7)      col = mix(u_col0, u_col1, smoothstep(0.0, 0.7, gt));
  else if (gt < 0.9) col = mix(u_col1, u_col2, smoothstep(0.7, 0.9, gt));
  else               col = mix(u_col2, u_col3, smoothstep(0.9, 1.0, gt));

  float inside = step(d, 0.0);

  // Segmente: weiße Trennlinien + Gewinner-Highlight (nur innerhalb des Blobs)
  if (u_count > 0.5 && inside > 0.5) {
    float seg = 6.28318530718 / u_count;
    float a = th - u_rotation;
    float f = fract(a / seg);
    float distPx = min(f, 1.0 - f) * seg * r * u_res.y; // Abstand zur Trennlinie in Pixeln
    float line = 1.0 - smoothstep(0.5, 1.5, distPx);
    col = mix(col, vec3(1.0), line * 0.35);
    float segIdx = mod(floor(a / seg), u_count);
    if (u_win > -0.5 && abs(segIdx - u_win) < 0.5) {
      col = mix(col, vec3(1.0), 0.25);
    }
  }

  // Hub: weiße Scheibe + rotes Fadenkreuz (Fadenkreuz nur ohne Gewinner)
  float hub = 1.0 - smoothstep(${SHADER_HUB_R.toFixed(5)} - 0.004,
                                ${SHADER_HUB_R.toFixed(5)} + 0.004, r);
  col = mix(col, vec3(1.0), hub);
  if (u_win < -0.5 && r < ${SHADER_HUB_R.toFixed(5)}) {
    vec2 hp = p;
    float cross = max(
      step(abs(hp.x), 0.011) * step(abs(hp.y), 0.032),
      step(abs(hp.y), 0.011) * step(abs(hp.x), 0.032));
    col = mix(col, vec3(0.91, 0.20, 0.12), cross);
  }

  // Weicher, unscharfer Rand DIREKT auf dem Rad: innen deckend, außen
  // exponentiell auslaufend (GPU-Weichzeichnung statt CSS-blur-Layer)
  float blurW = 0.028; // ~10 px bei 340 px
  float aa = max(fwidth(d), 1e-5);
  float cover = exp(-max(d, 0.0) / blurW) * (1.0 - smoothstep(-aa, 0.0, d));
  cover *= mix(1.0, 0.3, u_dim);

  // Filmkorn gegen Banding (Vanta-Trick), nur wo das Rad sichtbar ist
  col += (hash(gl_FragCoord.xy + vec2(fract(u_time) * 61.7)) - 0.5) * u_grain * cover;

  gl_FragColor = vec4(col, cover);
}
`;

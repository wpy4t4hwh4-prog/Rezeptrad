import { describe, expect, test } from "bun:test";

import {
  FRAGMENT_SRC,
  SHADER_BASE_R,
  SHADER_HUB_R,
  VERTEX_SRC,
  WARM_PALETTES,
  cosEase,
  cubicBezier,
  hexToVec3,
  lerpVec3,
  segmentIndexAt,
} from "./shader-wheel-lib";
import { winnerIndex } from "./types";

describe("shader-wheel palette utils", () => {
  test("hexToVec3 parses hex colors to 0..1 rgb", () => {
    expect(hexToVec3("#000000")).toEqual([0, 0, 0]);
    expect(hexToVec3("#ffffff")).toEqual([1, 1, 1]);
    const [r, g, b] = hexToVec3("#f59e0b");
    expect(r).toBeCloseTo(245 / 255, 5);
    expect(g).toBeCloseTo(158 / 255, 5);
    expect(b).toBeCloseTo(11 / 255, 5);
  });

  test("lerpVec3 interpolates linearly", () => {
    expect(lerpVec3([0, 0, 0], [1, 1, 1], 0)).toEqual([0, 0, 0]);
    expect(lerpVec3([0, 0, 0], [1, 1, 1], 1)).toEqual([1, 1, 1]);
    expect(lerpVec3([0, 0.5, 1], [1, 0.5, 0], 0.5)).toEqual([0.5, 0.5, 0.5]);
  });

  test("cosEase hits 0, 0.5, 1 at the ends and middle", () => {
    expect(cosEase(0)).toBeCloseTo(0, 10);
    expect(cosEase(0.5)).toBeCloseTo(0.5, 10);
    expect(cosEase(1)).toBeCloseTo(1, 10);
  });

  test("all palettes have 4 hex colors", () => {
    expect(WARM_PALETTES.length).toBe(9);
    for (const p of WARM_PALETTES) {
      expect(p.length).toBe(4);
      for (const hex of p) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe("shader-wheel easing", () => {
  const ease = cubicBezier(0.12, 0.8, 0.2, 1); // v1s CSS-Kurve

  test("bezier easing fixes the endpoints", () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
  });

  test("bezier easing is monotonic increasing", () => {
    let prev = -1;
    for (let i = 0; i <= 100; i++) {
      const v = ease(i / 100);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });
});

describe("shader segment math matches v1 winnerIndex", () => {
  // Zeiger oben = -90° (y nach unten) = 270° in v1-Koordinaten
  const POINTER_TH = -Math.PI / 2;

  test("segmentIndexAt equals winnerIndex for many rotations/counts", () => {
    for (const count of [1, 2, 5, 20]) {
      for (const rotDeg of [0, 90, 137.5, 360, 725, 1234.5]) {
        const rotRad = (rotDeg * Math.PI) / 180;
        expect(segmentIndexAt(POINTER_TH, rotRad, count)).toBe(winnerIndex(rotDeg, count));
      }
    }
  });

  test("segmentIndexAt handles count 0", () => {
    expect(segmentIndexAt(0, 0, 0)).toBe(0);
  });
});

describe("glsl sources", () => {
  test("vertex and fragment shader have a main and balanced braces", () => {
    for (const src of [VERTEX_SRC, FRAGMENT_SRC]) {
      expect(src).toContain("void main()");
      const open = (src.match(/{/g) ?? []).length;
      const close = (src.match(/}/g) ?? []).length;
      expect(open).toBe(close);
      const po = (src.match(/\(/g) ?? []).length;
      const pc = (src.match(/\)/g) ?? []).length;
      expect(po).toBe(pc);
    }
  });

  test("fragment shader carries all uniforms the component sets", () => {
    for (const name of [
      "u_res",
      "u_time",
      "u_rotation",
      "u_count",
      "u_win",
      "u_morph",
      "u_dim",
      "u_gradOff",
      "u_col0",
      "u_col1",
      "u_col2",
      "u_col3",
      "u_grain",
    ]) {
      expect(FRAGMENT_SRC).toContain(`uniform`) ;
      expect(FRAGMENT_SRC).toContain(name);
    }
  });

  test("normalized radii are sane", () => {
    expect(SHADER_BASE_R).toBeCloseTo(152 / 170, 5);
    expect(SHADER_HUB_R).toBeCloseTo(34 / 170, 5);
    expect(SHADER_HUB_R).toBeLessThan(SHADER_BASE_R);
  });
});

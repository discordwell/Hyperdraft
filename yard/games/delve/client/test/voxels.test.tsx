import { describe, expect, it } from "vitest";
import { INK, ramp } from "../skin.tsx";
import { Raster } from "../skin/voxels.ts";

describe("textured cubes (LN471)", () => {
  function cube(seed = 0) {
    const r = new Raster(18, 17);
    r.box(0, 0, 0, 12, 12, 12, INK.stone, "rock", 0, seed);
    return r;
  }

  it("projects three textured faces in stepped light without filtering", () => {
    const r = cube();
    const steps = (x: number, y: number, w: number, h: number) => {
      const values = r.pixels.flatMap((ink, i) => {
        const u = i % r.w - x, v = Math.floor(i / r.w) - y;
        return u >= 0 && v >= 0 && u < w && v < h ? [ramp(INK.stone).indexOf(ink)] : [];
      });
      expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
      expect(new Set(values).size).toBeGreaterThanOrEqual(3);
      return values.reduce((a, b) => a + b) / values.length;
    };
    const front = steps(0, 5, 12, 12);
    expect(steps(6, 1, 6, 4)).toBeGreaterThan(front + 1);
    expect(steps(12, 5, 6, 7)).toBeLessThan(front - 2);
    expect(r.pixels[0]).toBe("");
    expect(r.pixels.at(-1)).toBe("");
    expect(r.pixels).toEqual(cube().pixels);
    expect(r.pixels).not.toEqual(cube(3).pixels);
  });

  it("occludes a far box even if drawn last, with no gap where two cubes meet", () => {
    const r = cube();
    const before = r.pixels.slice();
    r.box(1, 1, 12, 4, 4, 1, INK.lamp);
    expect(r.pixels).toEqual(before);
    const wall = new Raster(24, 12);
    for (const x of [0, 12]) wall.box(x, 0, 0, 12, 12, 12, INK.iron);
    expect(wall.pixels.every(Boolean)).toBe(true);
  });
});

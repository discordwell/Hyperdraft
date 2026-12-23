import { describe, expect, it } from "vitest";
import { CRUISE } from "../rail/parts.ts";
import { STRIDE_MS, drawingAt, strideOf, swayAt } from "../rail/strides.ts";
import ROWS from "../rail/strides.json" with { type: "json" };
import { SIZES } from "../sizes.tsx";

describe("a run in four painted drawings", () => {
  it("shows pushing off, stretched, landing and gathered, each once a stride", () => {
    const seen: number[] = [];
    for (let i = 0; i < 100; ++i) if (drawingAt(7 + i / 100) !== seen.at(-1)) seen.push(drawingAt(7 + i / 100));
    expect(seen).toEqual([1, 2, 3, 0]);
  });

  it("goes back at the ground's speed while a foot stands, and is never thrown", () => {
    // A wide figure at the cruise: the cap does not bite.
    const [wide, scale] = [2000, 1.3];
    const ms = 4;
    for (const u of [0.05, 0.2, 0.55, 0.7]) expect((swayAt(u + ms / STRIDE_MS, wide, 1, scale) - swayAt(u, wide, 1, scale)) / ms).toBeCloseTo(CRUISE * scale, 6);
    let last = swayAt(0, wide, 3.6, scale);
    for (let i = 1; i <= 200; ++i) {
      const now = swayAt(i / 200, wide, 3.6, scale);
      expect(Math.abs(now - last)).toBeLessThan(0.01 * wide);
      last = now;
    }
  });

  it("lies on the idle painting it was measured on", () => {
    for (const id of Object.keys(ROWS)) {
      const { w, h } = SIZES[`char.${id}.idle`]!;
      expect(strideOf(id)!.of).toEqual([w, h]);
    }
  });
});

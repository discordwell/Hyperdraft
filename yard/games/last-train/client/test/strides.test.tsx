import { describe, expect, it } from "vitest";
import { PASSES, STRIDE_MS, bentAt, drawingAt, strideOf, swingAt } from "../rail/strides.ts";
import ROWS from "../rail/strides.json" with { type: "json" };
import { SIZES } from "../sizes.tsx";

describe("a run in four painted drawings", () => {
  it("shows pushing off, stretched, landing and gathered, each once a stride", () => {
    const seen: number[] = [];
    for (let i = 0; i < 100; ++i) if (drawingAt(7 + i / 100) !== seen.at(-1)) seen.push(drawingAt(7 + i / 100));
    expect(seen).toEqual([1, 2, 3, 0]);
  });

  // Regression (filmed, 2026-12-23): the whole dog went with its feet, 66 px back and forth, five times a second.
  it("keeps its head and its back where they are, while a foot on the ground goes back with it and is never thrown", () => {
    const wide = 425;
    const ms = 4;
    for (const down of [0, 0.3, 0.6]) expect(bentAt(down)).toBe(0);
    expect(bentAt(1)).toBe(1);
    for (const u of [0.05, 0.2, 0.55, 0.7]) expect((swingAt(u + ms / STRIDE_MS, wide) - swingAt(u, wide)) / ms).toBeCloseTo(PASSES, 1);
    for (let i = 1; i <= 200; ++i) expect(Math.abs(swingAt(i / 200, wide) - swingAt((i - 1) / 200, wide))).toBeLessThan(0.01 * wide);
  });

  it("lies on the idle painting it was measured on", () => {
    for (const id of Object.keys(ROWS)) {
      const { w, h } = SIZES[`char.${id.replace("-rope", "")}.idle`]!;
      expect(strideOf(id)!.of).toEqual([w, h]);
    }
  });
});

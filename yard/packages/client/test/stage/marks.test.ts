// Skin B's marks on the painted stage (VERIFY-client-b, 2026-12-03): skin A's
// ink-and-paper idioms leaked into B. A hit flashed the figure into a flat
// cream silhouette. In B a hit lights the painting. Block is drawn on the
// plates only (screen look 1, defect 4). Node draws with skin B (theme/skin.ts).

import { describe, expect, it } from "vitest";
import { FxLayer, towardMatrix } from "../../src/stage/effects.ts";
import type { Spot } from "../../src/stage/effects.ts";
import { skin } from "../../src/shared/theme/skin.ts";

/** A colour through a 5 by 4 colour matrix, as 0 to 1 channels. */
function through(m: readonly number[], rgb: readonly [number, number, number]): number[] {
  return [0, 1, 2].map((row) => m[row * 5]! * rgb[0] + m[row * 5 + 1]! * rgb[1] + m[row * 5 + 2]! * rgb[2] + m[row * 5 + 4]!);
}

describe("skin B's marks on the stage", () => {
  it("lights a hit figure toward paper and keeps it a painting, not a flat cut-out", () => {
    expect(skin.id).toBe("B");
    // paperFlash's matrix (a ColorMatrixFilter needs a page).
    const m = towardMatrix(skin.color.paper, skin.stage.flash);
    const coat = through(m, [0.8, 0.6, 0.3]);
    const shoe = through(m, [0.2, 0.1, 0.1]);
    // Two colours stay two colours, each lighter than it was.
    expect(Math.abs(coat[0]! - shoe[0]!)).toBeGreaterThan(0.2);
    expect(coat[0]).toBeGreaterThan(0.8);
    expect(shoe[0]).toBeGreaterThan(0.2);
  });

  // Screen look 1, defect 4: Block drawn as a shield in front of a figure stood on its neighbour in a row (the
  // Peacoat's covered a Pickpocket's head at 1024) and repeated the plate's shield. Block is the plate's shield alone.
  it("draws nothing over the figures at rest, Block or no Block: Block is the shield on the plate", () => {
    const fx = new FxLayer();
    const spot: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 340, width: 140, height: 340, side: 1, tip: null };
    fx.draw(1000, [], new Map<"augie" | number, Spot>([["augie", spot], [1, { ...spot, x: 460, front: 420, side: -1 }]]), { width: 1440, height: 900 }, true);
    expect(fx.marks()).toEqual([]);
  });

  // Regression (the motion fix stage, Hale's blow on a Block): a guard's arc went on from the last point drawn, so after
  // the striker's speed lines an ink line ran across the stage from the striker to the guard.
  it("draws a guard's arc from its own start, never joined to a mark drawn before it", () => {
    const fx = new FxLayer();
    const augie: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 360, width: 140, height: 340, side: 1, tip: null };
    const hale: Spot = { ...augie, x: 900, front: 830, side: -1 };
    fx.draw(10, [{ kind: "smear", who: 1, t0: 0, t1: 70 }, { kind: "guard", who: "augie", t0: 0, t1: 160, high: 0.62, toward: -1 }], new Map<"augie" | number, Spot>([["augie", augie], [1, hale]]), { width: 1440, height: 900 }, false);
    const strokes = (fx as unknown as { lines: { context: { instructions: { action: string; data: { path: { bounds: { minX: number; maxX: number } } } }[] } } }).lines.context.instructions.filter((i) => i.action === "stroke");
    const guard = strokes.slice(-2);
    for (const g of guard) {
      expect(g.data.path.bounds.minX).toBeGreaterThan(augie.front - 60);
      expect(g.data.path.bounds.maxX).toBeLessThan(augie.front + 60);
    }
  });

  it("puts a blow's star where the striker's fist ends, on the one it strikes", () => {
    const augie: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 360, width: 140, height: 340, side: 1, tip: null };
    const foe: Spot = { ...augie, x: 500, front: 430, side: -1 };
    const star = (tip: Spot["tip"]) => {
      const fx = new FxLayer();
      fx.draw(10, [{ kind: "impact", who: 1, t0: 0, t1: 200, high: 0.5, size: 26, kill: false, toward: 1, by: "augie" }], new Map<"augie" | number, Spot>([["augie", { ...augie, tip }], [1, foe]]), { width: 1440, height: 900 }, false);
      const m = fx.marks()[0]!;
      return { x: m.x + m.w / 2, y: m.y + m.h / 2 };
    };
    const near = (a: { x: number; y: number }, x: number, y: number) => Math.hypot(a.x - x, a.y - y) < 6;
    expect(near(star({ x: 450, y: 360 }), 450, 360)).toBe(true);
    // Through him: no further than the middle of him. Short of him: on his front, never in the air.
    expect(near(star({ x: 560, y: 360 }), 500, 360)).toBe(true);
    expect(near(star({ x: 380, y: 360 }), 430, 360)).toBe(true);
  });
});

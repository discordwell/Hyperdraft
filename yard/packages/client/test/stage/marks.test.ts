// Skin B's marks on the painted stage (VERIFY-client-b, 2026-12-03): skin A's
// ink-and-paper idioms leaked into B. A hit flashed the figure into a flat
// cream silhouette, and Block stood in front of a figure as A's tall paper
// crescent, a white blade on the picture. In B a hit lights the painting and
// Block is B's shield. Node draws with skin B (theme/skin.ts).

import { describe, expect, it } from "vitest";
import { Graphics } from "pixi.js";
import { FxLayer, towardMatrix } from "../../src/stage/effects.ts";
import type { Spot } from "../../src/stage/effects.ts";
import { pixiColor, skin } from "../../src/shared/theme/skin.ts";

/** A colour through a 5 by 4 colour matrix, as 0 to 1 channels. */
function through(m: readonly number[], rgb: readonly [number, number, number]): number[] {
  return [0, 1, 2].map((row) => m[row * 5]! * rgb[0] + m[row * 5 + 1]! * rgb[1] + m[row * 5 + 2]! * rgb[2] + m[row * 5 + 4]!);
}

/** Every fill colour a Graphics was drawn with. */
function fills(g: Graphics): number[] {
  const out: number[] = [];
  for (const i of g.context.instructions) if (i.action === "fill") out.push((i.data as { style: { color: number } }).style.color);
  return out;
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

  it("stands Block in front of a figure as B's shield, in the guard's colours, never A's paper crescent", () => {
    const fx = new FxLayer();
    const spot: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 340, width: 140, height: 340, side: 1 };
    const rig = { leaveAt: null, guardAt: 0 } as never;
    fx.draw(1000, [], new Map([["augie", spot]]), new Map([["augie", rig]]), new Map([["augie", 5]]), { width: 1440, height: 900 }, true);
    const guards = (fx.root.children[1] as unknown as { children: Graphics[] }).children.filter((g) => g.visible);
    expect(guards).toHaveLength(1);
    const colors = fills(guards[0]!);
    expect(colors).toContain(pixiColor(skin.stage.guard.fill));
    expect(colors).not.toContain(pixiColor(skin.color.paper));
    // A shield, about a fifth of the figure, not a crescent a third of it tall.
    const b = guards[0]!.getLocalBounds();
    expect(b.height).toBeLessThan(spot.height * 0.25);
  });
});

// The design box (SPEC §5.4; game.ts `DesignBox`): between 1024 by 768 and 1440 by 900 the box is the window and
// rectangles interpolate; past that range a side keeps its nearest size and the box scales to fit, centred; a window
// the box would shrink below 60% of itself in asks for landscape. Regression (2026-12-06, BRIEF 5.12, the owner: "The
// side button to move on sometimes was clipped."): a window wider than 1440 and shorter than 768 took its height as the
// box's, and the box clipped the bottom of every page.

import { describe, expect, it } from "vitest";
import { MIN_SCALE, between, boxFor } from "../src/layout/screens.ts";
import { boxAt } from "./helpers.ts";

describe("the design box", () => {
  it("is the window between the two sizes, and interpolates a rectangle between its places", () => {
    const b = boxAt(1280, 820);
    expect(b.size).toEqual({ w: 1280, h: 820 });
    expect(b.scale).toBe(1);
    const r = between({ x: 0, y: 0, w: 100, h: 100 }, { x: 40, y: 40, w: 200, h: 200 }, b);
    expect(r.x).toBeCloseTo(40 * b.fx);
    expect(r.h).toBeCloseTo(100 + 100 * b.fy);
  });

  it("keeps a side's nearest size past the range and fits the window whole, centred", () => {
    const wide = boxAt(1920, 720);
    expect(wide.size).toEqual({ w: 1440, h: 768 });
    expect(wide.size.h * wide.scale).toBeLessThanOrEqual(720 + 1e-9);
    expect(wide.offset.x).toBeGreaterThan(0);
    const big = boxAt(2880, 1800);
    expect(big.size).toEqual({ w: 1440, h: 900 });
    expect(big.scale).toBe(2);
  });

  it("asks for landscape only below 60% of the box", () => {
    expect(boxFor({ w: 1024 * MIN_SCALE + 1, h: 768 * MIN_SCALE + 1 }).ok).toBe(true);
    expect(boxFor({ w: 390, h: 844 })).toEqual({ ok: false, reason: "landscape" });
  });
});

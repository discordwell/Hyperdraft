// A wave told at a way stands in the way's opening (ui-v2 D12: "darkened ... clipped to the window or doorway, so they
// read as people at the glass and not as holes"; the art manifest's `ways`, art top-up 2), placed by the opening and
// not by the floor line. Screen A4 (2026-12-05): a figure stood a step upstage at the way's spot is drawn above the
// cellar's drain (its gap is at 0.79 to 0.85, in front of the fight line), so clipped to the gap nothing of it showed.

import { describe, expect, it } from "vitest";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { STAGE, UPSTAGE, insidePolygon, standAt, standInOpening } from "../../src/shared/layout/stand.ts";

const PICTURE: Rect = { x: 0, y: -75, w: 1440, h: 810 };
const FULL = (STAGE.feet - STAGE.head) * PICTURE.h;
// The finals' polygons (B-frozen-1205c manifest), shares of the unmirrored plate.
const DRAIN = [[0.852, 0.789], [0.912, 0.789], [0.912, 0.851], [0.846, 0.851]] as const;
const WINDOW = [[0.851, 0.152], [0.971, 0.0765], [0.971, 0.332], [0.851, 0.361]] as const;
const BLIND = [[0.851, 0.15], [0.971, 0.075], [0.971, 0.165], [0.955, 0.19], [0.935, 0.205], [0.92, 0.215], [0.905, 0.235], [0.89, 0.255], [0.875, 0.255], [0.86, 0.29], [0.852, 0.31]] as const;
const ARCH = [[0.597, 0.84], [0.597, 0.38], [0.63, 0.31], [0.7, 0.25], [0.8, 0.205], [0.88, 0.204], [1, 0.236], [1, 0.84]] as const;
const DOOR = [[0.022, 0.535], [0.129, 0.535], [0.129, 0.848], [0.022, 0.848]] as const;

/** How much of a figure's box (`aspect` as wide as tall) lies in the opening's box: the part of it that shows. */
function shown(feet: { x: number; y: number }, h: number, clip: readonly { x: number; y: number }[], aspect = 0.5): number {
  const box = { x: feet.x - (aspect / 2) * h, y: feet.y - h, w: aspect * h, h };
  const x0 = Math.max(box.x, Math.min(...clip.map((p) => p.x)));
  const x1 = Math.min(box.x + box.w, Math.max(...clip.map((p) => p.x)));
  const y0 = Math.max(box.y, Math.min(...clip.map((p) => p.y)));
  const y1 = Math.min(box.y + box.h, Math.max(...clip.map((p) => p.y)));
  return Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
}

describe("a figure in a way's opening", () => {
  it("shows a rat in the cellar drain's gap, where a step upstage at the drain's spot showed nothing", () => {
    const rat = 0.25 * FULL;
    const upstage = standAt(PICTURE, 0.9, UPSTAGE);
    const r = standInOpening(PICTURE, DRAIN, false, 0.9, rat);
    // The old placement: entirely above the gap.
    expect(shown({ x: upstage.x, y: upstage.y }, rat * upstage.scale, r.clip, 1.5)).toBe(0);
    expect(shown(r.feet, r.height, r.clip, 1.5)).toBeGreaterThan(0.5 * (r.clip[1]!.x - r.clip[0]!.x) * (r.clip[2]!.y - r.clip[1]!.y));
    expect(insidePolygon(r.clip, { x: r.feet.x, y: r.feet.y - 0.8 * r.height })).toBe(true);
  });

  it("stands a man in a window from the chest up, his head under the torn blind, sized by the window", () => {
    const r = standInOpening(PICTURE, WINDOW, false, { x: 0.9, lift: 0.3 }, FULL, { occluders: [BLIND] });
    const head = { x: r.feet.x, y: r.feet.y - r.height + 0.05 * r.height };
    expect(insidePolygon(r.clip, head)).toBe(true);
    // Not behind the blind.
    const blind = BLIND.map(([x, y]) => ({ x: PICTURE.x + x * PICTURE.w, y: PICTURE.y + y * PICTURE.h }));
    expect(insidePolygon(blind, head)).toBe(false);
    // Feet below the sill: only the chest up shows.
    expect(r.feet.y).toBeGreaterThan(Math.max(...r.clip.map((p) => p.y)));
  });

  it("stands a man in a cellar door that goes down, and two side by side, apart", () => {
    const a = standInOpening(PICTURE, DOOR, true, 0.9, FULL, { i: 0, n: 2 });
    const b = standInOpening(PICTURE, DOOR, true, 0.9, FULL, { i: 1, n: 2 });
    expect(b.feet.x).toBeGreaterThan(a.feet.x);
    // A reverse shot flips the opening with the plate: the door at the right.
    expect(Math.min(...a.clip.map((p) => p.x))).toBeGreaterThan(0.85 * PICTURE.w);
    expect(insidePolygon(a.clip, { x: a.feet.x, y: a.feet.y - 0.95 * a.height })).toBe(true);
  });

  it("leaves a figure deep under the Jungle's arch where its spot stands it", () => {
    const at = { x: 0.8, lift: 0.35 };
    const up = standAt(PICTURE, at, UPSTAGE);
    const r = standInOpening(PICTURE, ARCH, false, at, FULL);
    expect(r.feet).toEqual({ x: up.x, y: up.y });
    expect(r.height).toBeCloseTo(FULL * up.scale, 6);
  });
});

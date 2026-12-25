// The marks over the figures and the fills that light them. The first game's look (VERIFY-client-b, 2026-12-03): a hit
// flashed a figure into a flat silhouette; a hit lights it and keeps it itself. Block is drawn on the plates only, so
// the stage draws nothing at rest.

import { describe, expect, it } from "vitest";
import type { Spot } from "../../src/stage/effects.ts";
import type { StageTokens } from "../../src/stage/light.ts";
import { FLASH_K, FxLayer, spotOn, towardMatrix, whereIs } from "../../src/stage/effects.ts";

const TOKENS: StageTokens = { keyline: "#1c2340", flash: "#f4f1e6", pool: "#f4f1e6", dark: "#1c1a22", rim: "#d8e4ee", shade: "#101014" };

/** A colour through a 5 by 4 colour matrix, as 0 to 1 channels. */
function through(m: readonly number[], rgb: readonly [number, number, number]): number[] {
  return [0, 1, 2].map((row) => m[row * 5]! * rgb[0] + m[row * 5 + 1]! * rgb[1] + m[row * 5 + 2]! * rgb[2] + m[row * 5 + 4]!);
}

describe("the marks on the stage", () => {
  it("lights a hit figure toward the flash colour and keeps it itself, not a flat cut-out", () => {
    const m = towardMatrix(TOKENS.flash, FLASH_K);
    const coat = through(m, [0.8, 0.6, 0.3]);
    const shoe = through(m, [0.2, 0.1, 0.1]);
    expect(Math.abs(coat[0]! - shoe[0]!)).toBeGreaterThan(0.2);
    expect(coat[0]).toBeGreaterThan(0.8);
    expect(shoe[0]).toBeGreaterThan(0.2);
  });

  it("draws nothing over the figures at rest: Block is the plate's", () => {
    const fx = new FxLayer(TOKENS);
    const spot: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 340, skin: 340, width: 140, height: 340, side: 1, tip: null };
    fx.draw(1000, [], new Map([["hero", spot], ["e1", { ...spot, x: 460, front: 420, skin: 420, side: -1 }]]), { width: 1440 }, true);
    expect(fx.marks()).toEqual([]);
  });

  // Regression (the first game's motion fix stage): a guard's arc went on from the last point drawn, so after the
  // striker's speed lines a line ran across the stage from the striker to the guard.
  it("draws a guard's arc from its own start, never joined to a mark drawn before it", () => {
    const fx = new FxLayer(TOKENS);
    const hero: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 360, skin: 360, width: 140, height: 340, side: 1, tip: null };
    const foe: Spot = { ...hero, x: 900, front: 830, skin: 830, side: -1 };
    fx.draw(10, [{ kind: "smear", who: "e1", t0: 0, t1: 70 }, { kind: "guard", who: "hero", t0: 0, t1: 160, high: 0.62, toward: -1 }], new Map([["hero", hero], ["e1", foe]]), { width: 1440 }, false);
    const strokes = (fx as unknown as { lines: { context: { instructions: { action: string; data: { path: { bounds: { minX: number; maxX: number } } } }[] } } }).lines.context.instructions.filter((i) => i.action === "stroke");
    for (const g of strokes.slice(-2)) {
      expect(g.data.path.bounds.minX).toBeGreaterThan(hero.front - 60);
      expect(g.data.path.bounds.maxX).toBeLessThan(hero.front + 60);
    }
  });

  // Regression (played, 2026-12-21): a running dog struck sat up, its drawing half as long as its stride's, and the
  // blow's star burst on the ground where its nose had been.
  it("bursts a blow's star on the drawing it is struck in, not where its rest's front was", () => {
    const fx = new FxLayer(TOKENS);
    const dog: Spot = { x: 900, feetY: 600, chestY: 400, headY: 300, front: 700, skin: 820, width: 400, height: 220, side: -1, tip: null };
    fx.draw(10, [{ kind: "impact", who: "dog", t0: 0, t1: 200, high: 0.6, size: 26, kill: false, toward: 1 }], new Map([["dog", dog]]), { width: 1440 }, false);
    const m = fx.marks()[0]!;
    expect(Math.abs(m.x + m.w / 2 - 820)).toBeLessThan(8);
  });

  // Regression (a player's look, 2026-12-22): shot from the train above, the first of two foes had the star at his front,
  // on the one beside him.
  it("bursts a star that comes over a figure on its body, well inside its front", () => {
    const fx = new FxLayer(TOKENS);
    const foe: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 460, skin: 460, width: 320, height: 340, side: 1, tip: null };
    fx.draw(10, [{ kind: "impact", who: "foe", t0: 0, t1: 200, high: 0.6, size: 26, kill: false, toward: 1, over: true }], new Map([["foe", foe]]), { width: 1440 }, false);
    const m = fx.marks()[0]!;
    expect(m.x + m.w).toBeLessThan(400);
  });

  // Regression (a player's look, 2026-12-24): a crane's arm is flung up and back as it is hit, and the star of the blow
  // burst in the air where the arm had been.
  it("bursts it on the drawing he is struck in, as wide as that is at the star's height", () => {
    const seen: number[] = [];
    const crane: Spot = { x: 1150, feetY: 600, chestY: 400, headY: 300, front: 940, skin: 940, width: 420, height: 200, side: -1, tip: null, across: (y) => (seen.push(y), [1130, 1180]) };
    const drawn = (spot: Spot) => {
      const fx = new FxLayer(TOKENS);
      fx.draw(10, [{ kind: "impact", who: "crane", t0: 0, t1: 200, high: 0.6, size: 26, kill: false, toward: 1, over: true }], new Map([["crane", spot]]), { width: 1440 }, false);
      const m = fx.marks()[0]!;
      return m.x + m.w / 2;
    };
    expect(Math.abs(drawn(crane) - 1130)).toBeLessThan(8);
    expect(seen).toContain(480);
    // On a drawing as wide there as the figure is, and on one with nothing there, it stays where it was.
    for (const across of [(): [number, number] => [950, 1350], () => null]) expect(Math.abs(drawn({ ...crane, across }) - 1087)).toBeLessThan(8);
  });

  // Regression (2026-12-24, seen in stills): on a stage where the hero faces the way her foes do, the lines flew out of the
  // far side of the star, clear of it: their middle was told from the way she faces, not the striker.
  it.each([1, -1] as const)("draws no star of its own where the striker's picture has one in it, only the lines that fly out, from there, a victim facing %i", (side) => {
    const hero: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 300 + side * 60, skin: 300 + side * 60, width: 140, height: 340, side, tip: null };
    const foe: Spot = { ...hero, x: 600, front: 420, skin: 420, side: -1, tip: { x: 340, y: 590 } };
    const drawn = (starred: boolean) => {
      const fx = new FxLayer(TOKENS);
      fx.draw(10, [{ kind: "impact", who: "hero", t0: 0, t1: 200, high: 0.6, size: 26, kill: false, toward: -1, by: "e1", ...(starred ? { starred } : {}) }], new Map([["hero", hero], ["e1", foe]]), { width: 1440 }, false);
      const fills = (fx as unknown as { lines: { context: { instructions: { action: string }[] } } }).lines.context.instructions.filter((i) => i.action === "fill").length;
      return { fills, m: fx.marks()[0]! };
    };
    expect(drawn(false).fills).toBeGreaterThan(0);
    const { fills, m } = drawn(true);
    expect(fills).toBe(0);
    expect(Math.abs(m.x + m.w / 2 - 364)).toBeLessThan(4);
    expect(Math.abs(m.y + m.h / 2 - 590)).toBeLessThan(4);
  });

  // Regression (filmed, 2026-12-25): a dog's forelegs folded under the star of a light blow, and it stayed in the air where
  // his head had been.
  it("has the star of a scratch go with the body it burst on, and any other stay where it burst", () => {
    const laid = { x: 900, y: 600, turn: 0, lean: 0, tall: 1, bows: 0 };
    const dog: Spot = { x: 900, feetY: 600, chestY: 400, headY: 300, front: 700, skin: 700, width: 400, height: 220, side: -1, tip: null, laid };
    const now: Spot = { ...dog, x: 930, front: 730, skin: 730, laid: { ...laid, x: 930, turn: -0.1, tall: 0.9, bows: 50 } };
    const middle = (goes: boolean, spots: readonly Spot[]): { readonly x: number; readonly y: number } => {
      const fx = new FxLayer(TOKENS);
      const star = { kind: "impact", who: "dog", t0: 0, t1: 200, high: 0.6, size: 26, kill: false, toward: 1, ...(goes ? { goes } : {}) } as const;
      for (const [i, spot] of spots.entries()) fx.draw(150 + i, [star], new Map([["dog", spot]]), { width: 1440 }, false);
      const m = fx.marks()[0]!;
      return { x: m.x + m.w / 2, y: m.y + m.h / 2 };
    };
    const [first, stays, went] = [middle(true, [dog]), middle(false, [dog, dog]), middle(true, [dog, now])];
    expect(Math.hypot(first.x - stays.x, first.y - stays.y)).toBeLessThan(2);
    // Down with his head, by what it bows and by what he turns about his feet, and back with him.
    expect(went.y - first.y).toBeGreaterThan(50);
    expect(went.x).toBeGreaterThan(first.x + 20);
  });

  it("finds the same spot of a figure again, however he is laid", () => {
    const sp: Spot = { x: 900, feetY: 600, chestY: 400, headY: 300, front: 700, skin: 700, width: 400, height: 220, side: -1, tip: null };
    for (const on of [{ x: 900, y: 600, turn: 0.2, lean: -0.15, tall: 0.85, bows: 40 }, { x: 860, y: 580, turn: -0.3, lean: 0.1, tall: 1.05, bows: -30 }]) {
      const at = whereIs(sp, on, spotOn(sp, on, { x: 760, y: 470 }));
      expect([at.x, at.y].map((v) => Math.round(v * 100) / 100)).toEqual([760, 470]);
    }
  });

  it("draws a mark only inside its window", () => {
    const fx = new FxLayer(TOKENS);
    const hero: Spot = { x: 300, feetY: 600, chestY: 400, headY: 300, front: 360, skin: 360, width: 140, height: 340, side: 1, tip: null };
    const impact = { kind: "impact" as const, who: "hero", t0: 100, t1: 300, high: 0.6, size: 26, kill: false, toward: -1 as const };
    fx.draw(50, [impact], new Map([["hero", hero]]), { width: 1440 }, false);
    expect(fx.marks()).toEqual([]);
    fx.draw(120, [impact], new Map([["hero", hero]]), { width: 1440 }, false);
    expect(fx.marks().length).toBe(1);
    fx.draw(300, [impact], new Map([["hero", hero]]), { width: 1440 }, false);
    expect(fx.marks()).toEqual([]);
  });
});

// The director's beats that the S1 fixture does not reach, fed directly: a
// killed figure turns ink and drains before the row closes up; a fled one
// walks off still facing the fight; Block that takes a whole hit rings, and cracks when emptied;
// a status lands as its stamp.

import { describe, expect, it } from "vitest";
import { Director, beat } from "../../src/stage/director.ts";
import { SWAY, sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";

const env = { playPose: () => "book" as const, spendPose: () => "book" as const, attacks: () => true, playTarget: () => null, hasArt: () => false };

function scene(uids: readonly number[]): StageScene {
  const w = 800 / Math.max(1, uids.length);
  return {
    width: 1440,
    height: 424,
    act: 1,
    caseId: "c",
    plateKey: "bg/case/c",
    raining: false,
    picture: { x: 0, y: 0, w: 1440, h: 810 },
    unit: 810,
    bandTop: 654,
    mirror: false,
    floor: 344,
    augie: { feet: { x: 300, y: 344 }, height: 280, pose: "idle" },
    enemies: uids.map((uid, i) => ({ uid, id: "goon", role: "minion", feet: { x: 600 + w * (i + 0.5), y: 344 }, height: 190, slotWidth: w })),
    people: [],
    waiting: [],
    reducedMotion: false,
  };
}

const look = (d: Director, who: "augie" | number, t: number) => sample(d.rigs.get(who)!, t, { now: 0, reduced: false, drunk: 0 });

describe("the director", () => {
  it("turns a killed enemy to ink, drains it, and closes the row only after it is gone", () => {
    const d = new Director(env);
    d.place(scene([1, 2]), 0);
    d.defeat(1, "killed", 1000);
    // The fold removes it from the scene at once; it stays on the stage until its exit ends.
    d.place(scene([2]), 1000);
    expect(look(d, 1, 1050).pose).toBe("hit");
    expect(look(d, 1, 1050).ink).toBe(false);
    expect(look(d, 1, 1000 + beat.inkAt + 10).ink).toBe(true);
    const mid = look(d, 1, 1000 + (beat.drainAt + beat.gone) / 2).drain;
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    const before = look(d, 2, 1000 + beat.gone - 100).x;
    expect(before).toBeCloseTo(600 + 600, 0);
    d.prune(1000 + beat.gone);
    expect(d.rigs.has(1)).toBe(false);
    expect(look(d, 2, 1000 + beat.gone + beat.slide).x).toBeCloseTo(1000, 0);
  });

  // The maintainer's ruling, 2026-12-03: nothing is mirrored (B's light comes from the upper left in screen space), so
  // a fleeing enemy no longer turns away; it backs off still facing the fight.
  it("walks a fleeing enemy off the stage's right edge", () => {
    const d = new Director(env);
    d.place(scene([1]), 0);
    d.defeat(1, "fled", 1000);
    const mid = look(d, 1, 1200);
    expect(mid.x).toBeGreaterThan(1000);
    expect(look(d, 1, 1000 + beat.walk).x).toBeGreaterThan(1440);
  });

  it("rings Block that takes a whole hit and cracks it when the hit empties it", () => {
    const d = new Director(env);
    d.place(scene([1]), 0);
    d.hit("augie", 4, 4, 1, 1000, 300);
    d.block("augie", -4, 2, 1000);
    const held = d.fx.find((f) => f.kind === "guard");
    expect(held !== undefined && held.kind === "guard" && held.broke).toBe(false);
    expect(look(d, "augie", 1000 + beat.strike + 10).pose).toBe("idle");
    d.hit("augie", 3, 2, 1, 2000, 300);
    d.block("augie", -2, 0, 2000);
    const broke = d.fx.filter((f) => f.kind === "guard").at(-1);
    expect(broke !== undefined && broke.kind === "guard" && broke.broke).toBe(true);
    expect(look(d, "augie", 2000 + beat.strike + 10).pose).toBe("hurt");
  });

  it("lands a status as its stamp, and only on a gain", () => {
    const d = new Director(env);
    d.place(scene([1]), 0);
    d.status(1, "shaken", -1, 1000);
    expect(d.fx).toEqual([]);
    d.status(1, "shaken", 2, 1000);
    expect(d.fx).toEqual([expect.objectContaining({ kind: "stamp", who: 1, glyph: "shaken" })]);
  });

  it("sways Augie's idle at Drunk 3 or more (SPEC §8.2), and never under reduced motion", () => {
    const d = new Director(env);
    d.place(scene([]), 0);
    const r = d.rigs.get("augie")!;
    const quarter = SWAY.period / 4;
    expect(sample(r, 0, { now: quarter, reduced: false, drunk: 2 }).rotation).toBe(0);
    expect(sample(r, 0, { now: quarter, reduced: false, drunk: 3 }).rotation).toBeCloseTo(SWAY.radians, 6);
    expect(sample(r, 0, { now: quarter, reduced: true, drunk: 3 }).rotation).toBe(0);
  });
});

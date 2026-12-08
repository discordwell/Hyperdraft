// A new window size is not a restaging (the owner, 2026-12-06, BRIEF 5.13: "it'd be nice to handle resizing much
// more gracefully because right now it just kind of awkwardly pops in"). Regression: the director read a scene laid
// out for a new size as figures moved by the game, so Augie walked (200 to 900 ms, with the bob) and the enemies slid
// to where the new layout stands them, arriving after the picture and every plate on the page had moved.

import { describe, expect, it } from "vitest";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";

const env = { playPose: () => "book" as const, attackOf: () => ({ how: "fist" as const, hits: 1 }), playTarget: () => null, hasArt: () => false };

/** A scene laid out `k` times the 1440-wide one, its feet line `k` times as low. */
function scene(k: number, opts: { readonly augieX?: number; readonly people?: boolean } = {}): StageScene {
  const w = 1440 * k;
  return {
    width: w,
    height: 900 * k,
    act: 1,
    caseId: "c",
    plateKey: "bg/case/c",
    raining: false,
    picture: { x: 0, y: 0, w, h: 810 * k },
    unit: 810 * k,
    bandTop: 654 * k,
    mirror: false,
    floor: 590 * k,
    augie: { feet: { x: (opts.augieX ?? 400) * k, y: 590 * k }, height: 300 * k, pose: "idle" },
    enemies: [1, 2].map((uid, i) => ({ uid, id: "goon", role: "minion", feet: { x: (900 + 200 * i) * k, y: 590 * k }, height: 200 * k, slotWidth: 200 * k })),
    people: opts.people === true ? [{ key: "p:dot", who: "dot", drawn: "dot", name: "Dot", feet: { x: 1250 * k, y: 520 * k }, height: 180 * k, clip: null, face: null }] : [],
    waiting: [],
    look: NO_LOOK,
    reducedMotion: false,
  };
}

const at = (d: Director, who: "augie" | number | string, t: number) => {
  const s = sample(d.rigs.get(who as never)!, t, { now: 0, reduced: false, drunk: 0, idles: false });
  return { x: s.x, y: s.y };
};

describe("a new size", () => {
  it("stands every figure at its new place at once, and nobody moves after", () => {
    const d = new Director(env);
    d.place(scene(1, { people: true }), 0);
    d.place(scene(0.75, { people: true }), 1000);
    for (const t of [1000, 1016, 1300, 2500]) {
      expect(at(d, "augie", t)).toEqual({ x: 300, y: 442.5 });
      expect(at(d, 1, t)).toEqual({ x: 675, y: 442.5 });
      expect(at(d, 2, t)).toEqual({ x: 825, y: 442.5 });
      expect(at(d, "p:dot", t)).toEqual({ x: 937.5, y: 390 });
    }
    expect(d.moving(1000)).toBe(false);
  });

  it("carries a walk under way to the same end in the new picture", () => {
    const d = new Director(env);
    d.place(scene(1), 0);
    // The game moves Augie: he walks from 400 to 700.
    d.place(scene(1, { augieX: 700 }), 100);
    const mid = at(d, "augie", 300).x;
    expect(mid).toBeGreaterThan(400);
    expect(mid).toBeLessThan(700);
    d.place(scene(0.5, { augieX: 700 }), 300);
    // Where he was, carried with the picture: no jump but the size's own.
    expect(at(d, "augie", 300).x).toBeCloseTo(mid * 0.5, 5);
    expect(at(d, "augie", 5000)).toEqual({ x: 350, y: 295 });
  });

  it("still walks a figure the game moves after the resize", () => {
    const d = new Director(env);
    d.place(scene(1), 0);
    d.place(scene(0.75), 1000);
    d.place(scene(0.75, { augieX: 700 }), 2000);
    expect(at(d, "augie", 2000).x).toBe(300);
    expect(d.moving(2001)).toBe(true);
    expect(at(d, "augie", 5000).x).toBe(525);
  });
});

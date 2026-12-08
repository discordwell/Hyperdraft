// A new size is not a restaging (the owner, 2026-12-06, BRIEF 5.13: resizing "just kind of awkwardly pops in"): every
// figure stands at its new place at once, a move under way is carried to the same end, and a figure the game moves
// after the resize still walks.

import { describe, expect, it } from "vitest";
import type { FigureId } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { Cast } from "./fixture.ts";
import { HERO, scene, tableEnv } from "./fixture.ts";

const CAST: readonly Cast[] = [{ id: "e1", x: 900 }, { id: "e2", art: "blob", x: 1100 }, { id: "by", kind: "bystander", x: 1250, y: 520, height: 260 }];

const at = (d: Director, who: FigureId, t: number) => {
  const s = sample(d.rigs.get(who)!, t, { now: 0, reduced: false, idles: false, level: "light", scale: 1 });
  return { x: s.x, y: s.y };
};

/** The scene at `k` of 1440 by 900, with the hero at `heroX` (at 1440 wide). */
const at1440 = (k: number, heroX = 400) => scene([{ ...HERO, x: heroX }, ...CAST], { width: 1440 * k, hero: false, acting: "hero" });

describe("a new size", () => {
  it("stands every figure at its new place at once, and nobody moves after", () => {
    const d = new Director(tableEnv());
    d.place(at1440(1), 0);
    d.place(at1440(0.75), 1000);
    for (const t of [1000, 1016, 1300, 2500]) {
      expect(at(d, "hero", t)).toEqual({ x: 300, y: 442.5 });
      expect(at(d, "e1", t)).toEqual({ x: 675, y: 442.5 });
      expect(at(d, "e2", t)).toEqual({ x: 825, y: 442.5 });
      expect(at(d, "by", t)).toEqual({ x: 937.5, y: 390 });
    }
    expect(d.moving(1000)).toBe(false);
  });

  it("carries a walk under way to the same end in the new picture", () => {
    const d = new Director(tableEnv());
    d.place(at1440(1), 0);
    // The game moves the hero: he walks from 400 to 700.
    d.place(at1440(1, 700), 100);
    const mid = at(d, "hero", 300).x;
    expect(mid).toBeGreaterThan(400);
    expect(mid).toBeLessThan(700);
    d.place(at1440(0.5, 700), 300);
    expect(at(d, "hero", 300).x).toBeCloseTo(mid * 0.5, 5);
    expect(at(d, "hero", 5000)).toEqual({ x: 350, y: 295 });
  });

  it("still walks a figure the game moves after the resize", () => {
    const d = new Director(tableEnv());
    d.place(at1440(1), 0);
    d.place(at1440(0.75), 1000);
    d.place(at1440(0.75, 700), 2000);
    expect(at(d, "hero", 2000).x).toBe(300);
    expect(d.moving(2001)).toBe(true);
    expect(at(d, "hero", 5000).x).toBe(525);
  });
});

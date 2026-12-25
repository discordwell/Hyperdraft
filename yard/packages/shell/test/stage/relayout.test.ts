// A new size of the window is no restaging. Ruling 5.13: resizing "just kind of awkwardly pops in".

import { expect, it } from "vitest";
import type { FigureId } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import { HERO, scene, tableEnv } from "./fixture.ts";

it("in a new size everybody stands at his place at once, and one on his way goes on to the same end", () => {
  const d = new Director(tableEnv());
  const x = (who: FigureId, t: number): number => sample(d.rigs.get(who)!, t, { now: 0, reduced: false, idles: false, level: "light", scale: 1 }).x;
  const sized = (k: number, hero = 400) => scene([{ ...HERO, x: hero }, { id: "e1", x: 900 }], { width: 1440 * k, hero: false, acting: "hero" });
  d.place(sized(1), 0);
  d.place(sized(0.75), 1000);
  for (const t of [1000, 2000]) expect([x("hero", t), x("e1", t)]).toEqual([300, 675]);
  expect(d.moving(1000)).toBe(false);

  d.place(sized(0.75, 700), 2000);
  const mid = x("hero", 2200);
  expect(mid).toBeGreaterThan(300);
  expect(mid).toBeLessThan(525);
  d.place(sized(0.5, 700), 2200);
  expect(x("hero", 2200)).toBeCloseTo((mid * 0.5) / 0.75, 5);
  expect(x("hero", 9000)).toBe(350);
});

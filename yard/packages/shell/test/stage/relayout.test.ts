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

// Filmed, 2026-12-24: a man set for a blow stood so no more as he ran for a place lower than he is, counted as another figure, and was a third of his size from the first frame.
it("one on his way to a place of another size comes to it on the way, also where he stands another way than before", () => {
  const d = new Director(tableEnv());
  const one = (x: number, height: number, art: string) => ((s) => ({ ...s, figures: s.figures.map((f) => ({ ...f, art })) }))(scene([{ id: "e1", x, height }]));
  const tall = (t: number): number => ((r) => r.height * r.grow.at(t))(d.rigs.get("e1")!);
  d.place(one(1120, 300, "enemy/guard+braced"), 0);
  d.present(1000);
  d.place(one(560, 150, "enemy/guard"), 1000, true);
  expect(tall(1001)).toBeGreaterThan(280);
  expect(tall(6000)).toBeCloseTo(150, 3);
});

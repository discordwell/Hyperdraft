// One who rides on another (StageFigure.rides): a cow on an engine's footplate, a foe on a carriage's roof.

import { expect, it } from "vitest";
import type { StageFigure } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { act, scene, tableEnv } from "./fixture.ts";
import type { Mounted } from "./stage-harness.ts";
import { mount } from "./stage-harness.ts";

const LOOK = { now: 0, reduced: false, scale: 1, idles: false, level: "light" } as const;

it("one who rides goes wherever what carries him goes", () => {
  const m = mount([{ id: "cow", art: "blob", x: 380, y: 470, faces: "right", rides: "hero", height: 120 }, { id: "e1", x: 1000 }]);
  const at = (who: string, on: Mounted = m) => on.driver.director.sampleOf(on.driver.director.rigs.get(who)!, on.now(), LOOK);
  const away = (): readonly number[] => [at("cow").x - at("hero").x, at("cow").y - at("hero").y], rest = away(), stood = at("hero").x;
  let moved = 0;
  m.play(act("hero", "e1", { amount: 4 }));
  for (let i = 0; i < 120; i++) {
    m.run(16);
    moved = Math.max(moved, Math.abs(at("hero").x - stood));
    away().forEach((x, k) => expect(x, `at ${16 * i} ms`).toBeCloseTo(rest[k]!, 3));
  }
  expect(moved).toBeGreaterThan(40);
});

// Regressions: a foe on the ground was up on the carriage in one frame (2026-12-21), or flew out over the page's top on his way (2026-12-23).
it("one on the ground climbs up to what he will ride on, is not there at once though the scene comes again, and never flies over it", () => {
  const d = new Director(tableEnv());
  const placed = (foe: Partial<StageFigure>) => ((s) => ({ ...s, figures: s.figures.map((f) => (f.id === "foe" ? { ...f, ...foe } : f)) }))(scene([{ id: "car", x: 600, y: 400 }, { id: "foe", x: 1000, y: 700, height: 200 }]));
  const up = placed({ feet: { x: 600, y: 300 }, rides: "car" }), at = (t: number) => d.sampleOf(d.rigs.get("foe")!, t, LOOK);
  d.place(placed({}), 0);
  d.place(up, 1000);
  const way = Array.from({ length: 200 }, (_, i) => {
    if (i === 10) d.place(up, 1100);
    return at(1000 + 10 * i);
  });
  expect([way[0]!.x, way[0]!.y]).toEqual([1000, 700]);
  way.forEach((s, i) => expect(Math.hypot(s.x - (way[i - 1] ?? s).x, s.y - (way[i - 1] ?? s).y), `at ${10 * i} ms`).toBeLessThan(60));
  expect(Math.min(...way.map((s) => s.y - 200 * s.sy))).toBeGreaterThanOrEqual(99);
  expect([at(4000).x, at(4000).y]).toEqual([600, 300]);
});

// Regression (a stranger's film, 2026-12-25): a dog on its way home came down where its mate ran, one body with two heads.
it("lets go and drops, and comes down past whoever stands between it and its place, over them till then", () => {
  const d = new Director({ poses: () => ["idle", "attack", "hit"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", leaps: "drops" }), pictured: () => true, front: () => 100, back: () => 100 });
  const f = (id: string, x: number, y: number): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false });
  for (const [mate, home] of [[700, 1200], [700, 860], [320, 1000], [1300, 1000]] as const) {
    d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", 300, 350), f("car", home - 40, 350), f("dog", home, 700), f("mate", mate, 700)] }, 0);
    const at = (t: number) => d.sampleOf(d.rigs.get("dog")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
    d.attack({ beat: "attack", who: "dog", at: ["engine"], hits: 1, swing: "bite", weight: "medium" }, 5000, 5400);
    d.hit("engine", 6, false, null, 5400, 400);
    const name = `past ${mate} to ${home}`;
    let landed = 5500;
    while (at(landed).y < 699) landed += 5;
    const x = at(landed).x;
    const past = Math.min(mate + 200, home - 61);
    if (mate < home) expect(Math.abs(x - past), `${name}: down just behind it, or by its own place`).toBeLessThan(10);
    else expect(x, `${name}: nobody is in its way`).toBeLessThan(home - 60);
    expect(x, name).toBeLessThan(home);
    for (let t = landed; t < 7400; t += 10) expect(at(t + 10).x, `${name}: on from there on its feet`).toBeGreaterThanOrEqual(at(t).x);
    expect([at(7400).x, at(7400).y], name).toEqual([home, 700]);
    d.fx = [];
  }
});

// Ask last-train T6-train-stage: the stage a train's fight needs, on the 2D stage the screen checks read. A figure that
// rides on another (a cow on the engine's footplate, a foe on a car's roof; StageFigure.rides) is carried by every move
// its carrier makes and never walks on its own; a figure whose defeat look is `slides` is left behind, off the stage's
// right edge, as a train runs past a beaten foe or an uncoupled car; one whose entry look is `slides` comes on from its
// edge with no step, as a car is coupled on.

import { describe, expect, it } from "vitest";
import type { Log } from "../../src/game.ts";
import { beat } from "../../src/stage/director.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const at = (m: ReturnType<typeof mount>, who: string, t: number) => {
  const r = m.driver.director.rigs.get(who)!;
  return m.driver.director.sampleOf(r, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
};

describe("the train's stage", () => {
  it("carries a rider with every move of the figure it stands on", () => {
    const cast: Cast[] = [
      { id: "cow", art: "blob", x: 380, y: 470, faces: "right", rides: "hero", height: 120 },
      { id: "e1", x: 1000 },
    ];
    const m = mount(cast, { motion: "full" });
    const t0 = m.now();
    const hero0 = at(m, "hero", t0);
    const cow0 = at(m, "cow", t0);
    m.play(act("hero", "e1", { amount: 4 }));
    let moved = 0;
    for (let i = 0; i < 120; i++) {
      m.run(16);
      const t = m.now();
      const h = at(m, "hero", t);
      const c = at(m, "cow", t);
      moved = Math.max(moved, Math.abs(h.x - hero0.x));
      // Where the hero is, the cow is, as far from it as it stood at rest.
      expect(c.x - h.x, `at ${Math.round(t - t0)} ms`).toBeCloseTo(cow0.x - hero0.x, 3);
      expect(c.y - h.y, `at ${Math.round(t - t0)} ms`).toBeCloseTo(cow0.y - hero0.y, 3);
    }
    expect(moved, "the hero stepped out to strike").toBeGreaterThan(40);
  });

  it("leaves a figure whose defeat slides behind, off the stage's right edge, and holds the cut that long", () => {
    const m = mount([{ id: "e1", x: 1000 }], { motion: "full", env: { looks: () => ({ hit: "flash" as const, defeat: "slides" as const }) } });
    expect(m.driver.director.goingMs("e1", "fall", null)).toBe(beat.walk);
    const kill: Log<FxEvent> = [{ block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: ["e1"], hits: 1, swing: "blow" }, { e: "kill", who: "e1", amount: 20 }] }];
    m.play(kill);
    const xs: number[] = [];
    for (let i = 0; i < 200 && (xs.at(-1) ?? 0) <= 1440; i++) {
      m.run(16);
      const r = m.driver.director.rigs.get("e1");
      if (r === undefined) break;
      if (r.leaveAt === null) continue;
      const s = at(m, "e1", m.now());
      expect(s.alpha, "in full, never fading").toBe(1);
      xs.push(s.x);
    }
    expect(xs.at(-1)!, "off the right edge").toBeGreaterThan(1440);
    // Never back toward the hero past the blow's shake, and only rightward once the slide is under way.
    for (const x of xs) expect(x).toBeGreaterThan(1000 - 8);
    const under = xs.findIndex((x) => x > 1060);
    for (let i = under + 1; i < xs.length; i++) expect(xs[i]!).toBeGreaterThanOrEqual(xs[i - 1]! - 0.01);
  });

  it("couples a figure whose entry slides on from the right with no step", () => {
    const m = mount([{ id: "car", x: 1000 }], { motion: "full", gone: ["car"], env: { looks: () => ({ hit: "flash" as const, defeat: "fade" as const, enters: "slides" as const }) } });
    m.play([{ e: "enter", who: "car", from: "right" }]);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < 160; i++) {
      m.run(16);
      if (m.driver.director.rigs.get("car") === undefined) continue;
      const s = at(m, "car", m.now());
      xs.push(s.x);
      ys.push(s.y);
    }
    expect(xs[0]!).toBeGreaterThan(1440);
    expect(xs.at(-1)!).toBeCloseTo(1000, 0);
    for (let i = 1; i < xs.length; i++) expect(xs[i]!).toBeLessThanOrEqual(xs[i - 1]! + 0.01);
    // No stride: its feet never leave the floor's line.
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(0.5);
  });
});

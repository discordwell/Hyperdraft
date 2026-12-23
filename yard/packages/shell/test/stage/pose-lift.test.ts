// Ask only-skating T6-pose-lift: a pose drawn in the air (a skater's ollie) landed with its wheels on the floor, for
// the finals and the stage stood every pose's lowest row on the feet. A pose's lift (StageFigure.lifts, a share of the
// idle height; the finals' manifest gives it in stage units, `liftsOf` reads it) raises its drawing above the feet,
// at every motion level, and the shadow stays on the floor.

import { describe, expect, it } from "vitest";
import { liftsOf } from "../../src/game.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

describe("a pose drawn off the ground", () => {
  for (const motion of ["full", "reduced"] as const)
    it(`stands its lift above the feet, the shadow on the floor (motion ${motion})`, () => {
      const m = mount([{ id: "e1", x: 1000 }], { motion, hero: { id: "hero", art: "duelist", weight: "medium", x: 400, faces: "right", height: 340, lifts: { attack: 0.25 } } });
      m.play(act("hero", "e1", { amount: 4 }));
      const seen = { attack: 0, idle: 0 };
      for (let i = 0; i < 200; i++) {
        m.run(16);
        const r = m.driver.director.rigs.get("hero")!;
        const s = m.driver.director.sampleOf(r, m.now(), { now: 0, reduced: motion === "reduced", scale: 1, idles: false, level: motion === "reduced" ? "off" : "light" });
        if (s.pose === "attack") {
          seen.attack++;
          // Above its ground by the lift, whatever else moves it; the ground is the feet's.
          expect(s.ground - s.y).toBeGreaterThanOrEqual(0.25 * 340 - 30);
          if (motion === "reduced") expect(s.ground - s.y).toBeCloseTo(0.25 * 340, 6);
        } else if (s.pose === "idle" && motion === "reduced") {
          seen.idle++;
          expect(s.y).toBe(s.ground);
        }
      }
      expect(seen.attack, "the hero struck in its attack pose").toBeGreaterThan(0);
    });

  // Seen 2026-12-23: a skater's model crouched for her jump a hand's breadth over the ledge and touched down as far above
  // it, for the picture of an ollie is hung in the air and the model, which goes up by itself, was hung there too.
  it("leaves a move the figure does by itself on the ground it starts from", () => {
    const highest = (own: boolean): number => {
      const m = mount([{ id: "e1", x: 1000 }], { hero: { id: "hero", art: "duelist", weight: "medium", x: 400, faces: "right", height: 340, lifts: { attack: 0.25 } }, env: { plays: () => own } });
      m.play([{ e: "play", who: "hero", pose: "attack", ms: 400 }]);
      let high = 0;
      for (let i = 0; i < 24; i++) {
        m.run(16);
        const r = m.driver.director.rigs.get("hero")!, s = m.driver.director.sampleOf(r, m.now(), { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
        expect(s.pose).toBe("attack");
        high = Math.max(high, s.ground - s.y);
      }
      return high;
    };
    expect(highest(false) - highest(true)).toBeCloseTo(0.25 * 340, 6);
    expect(highest(true)).toBeLessThan(10);
  });

  it("reads a manifest entry's lifts in stage units as shares of the idle height", () => {
    expect(liftsOf({ height: 0.24, lifts: { pop: 0.06 } })).toEqual({ pop: 0.25 });
    expect(liftsOf({ height: 0.24 })).toEqual({});
  });
});

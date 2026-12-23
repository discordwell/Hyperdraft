// A dog's gallop (rail/gallop.ts), asked as the rig asks it. How it looks is looked at, not tested here.

import { describe, expect, it } from "vitest";
import type { Leg } from "../rail/gallop.ts";
import { BOUND_MS, GROUND, LEGS, beatOf, body, flies, foot, limb, pose } from "../rail/gallop.ts";
import { Ride } from "../rail/ride.ts";
import CUTS from "../rail/runner-cuts.json" with { type: "json" };
import { Travel } from "../rail/travel.ts";
import { SIZES } from "../sizes.tsx";

const legs = Object.keys(LEGS) as Leg[];
const DEG = Math.PI / 180;

describe("a dog at the gallop", () => {
  it("has each carrying paw go back as fast as the ground, and is off the ground twice in a bound", () => {
    const ms = 3;
    for (const leg of legs) {
      const u = LEGS[leg].down + 0.1;
      const [a, b] = [foot(leg, u), foot(leg, u + ms / BOUND_MS)];
      expect(a.stands && b.stands).toBe(true);
      expect((b.x - a.x) / ms).toBeCloseTo(GROUND, 6);
      expect(b.y).toBe(a.y);
    }
    const stands = (u: number): boolean => legs.some((leg) => foot(leg, u).stands);
    for (let i = 0; i < 100; ++i) if (flies(i / 100) > 0.5) expect(stands(i / 100)).toBe(false);
    expect(Math.max(...[0.35, 0.39, 0.43].map((u) => flies(u)))).toBeGreaterThan(30);
    expect(flies(0.9)).toBeGreaterThan(40);
  });

  it("never flips a leg nor throws a paw from one moment to the next", () => {
    for (const rush of [0, 1]) {
      for (const leg of legs) {
        const paw = (u: number) => {
          const to = { x: 0, y: 0 };
          limb(leg, u, rush, body(u, rush))(...LEGS[leg].paw, to);
          return { ...to, turns: pose(leg, u, rush, body(u, rush)).turns };
        };
        let last = paw(0);
        for (let i = 1; i <= 240; ++i) {
          const now = paw(i / 240);
          expect(Math.hypot(now.x - last.x, now.y - last.y)).toBeLessThan(16);
          for (const j of [0, 1]) expect(Math.abs(now.turns[j]!)).toBeLessThan(100 * DEG);
          expect(now.y).toBeGreaterThan(LEGS[leg].hip[1]);
          last = now;
        }
      }
    }
  });

  it("runs quicker at a highball without a leap of the legs, each dog in its own step", () => {
    // Ten minutes in, a train gathers to a highball: from one frame to the next no dog goes a tenth of a bound.
    const travel = new Travel();
    travel.load(5);
    for (let i = 0; i < 36000; ++i) travel.step(1000 / 60);
    travel.whistle();
    const steps = Array.from({ length: 180 }, () => {
      const before = beatOf(travel.stride, 0.6);
      travel.step(1000 / 60);
      return beatOf(travel.stride, 0.6) - before;
    });
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect(Math.max(...steps)).toBeLessThan(0.1);
    expect(Math.max(...steps)).toBeGreaterThan(1.7 * steps[0]!);
    expect(beatOf(0, 0.6) % 1).not.toBeCloseTo(beatOf(0, 0.4) % 1, 1);
  });

  it("leaves the others on their legs to their bob", () => {
    const travel = new Travel();
    const ride = new Ride(travel);
    const turns = Array.from({ length: 60 }, () => (travel.step(16), ride.step(), ride.foe("e1", "enemy/rustler", 300, 0.3)!.turn));
    expect(Math.max(...turns.map(Math.abs))).toBeGreaterThan(1 * DEG);
  });

  // Regression: a rider painted anew kept the cuts of his old painting, and his horse ran without legs.
  it("is cut from the painting that the game shows", () => {
    for (const [id, { of }] of Object.entries(CUTS)) {
      const { w, h } = SIZES[`char.${id}.idle`]!;
      expect(of).toEqual([w, h]);
    }
  });
});

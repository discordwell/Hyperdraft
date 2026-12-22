// A landing played back (client/playback.ts): however long the line, it is over in time, it ends on the sum that hits, and
// a bigger landing is a bigger one.

import { describe, expect, it } from "vitest";
import type { MotionLevel } from "../../../../packages/shell/src/game.ts";
import { FORCE_PAUSE, windowPause } from "../../../../packages/shell/src/stage/weight.ts";
import type { Landing, TallyStep } from "../../mechanics/types.ts";
import { forceOf, playbackOf, stepAt } from "../playback.ts";

/** A line of `n` tricks of five points each, each a quarter more on the multiplier. */
function landing(n: number): Landing {
  const tally = Array.from({ length: n }, (_, i): TallyStep => ({ uid: i + 1, key: `t${i}` as TallyStep["key"], points: 5 * (i + 1), times: 1 + 0.25 * (i + 1), plain: 0, parts: [{ what: "tricks", n: i + 1, adds: 0.25 * (i + 1) }] }));
  return { deals: Math.floor(5 * n * (1 + 0.25 * n)), items: [], seven20: false, tally } as unknown as Landing;
}

describe("a landing played back", () => {
  it.each(["light", "lively"] as MotionLevel[])("is at its blow and past its pause within two and a half seconds however long the line (motion %s)", (level) => {
    for (const n of [1, 3, 5, 8, 12, 20, 60]) {
      const p = playbackOf(landing(n), level);
      expect(p.hit + 220 + windowPause(p.landing.deals, null, 0) + FORCE_PAUSE, `${n} tricks`).toBeLessThanOrEqual(2500);
    }
  });

  it("shows the tricks in their order, ends on the whole line, and says the sum before it hits", () => {
    for (const n of [1, 4, 40]) {
      const p = playbackOf(landing(n));
      expect(p.steps.map((s) => s.uid)).toEqual(p.landing.tally.slice(-p.steps.length).map((s) => s.uid));
      expect(stepAt(p, 0)).toBe(0);
      expect(p.steps[stepAt(p, p.sum - 1)!]).toMatchObject(p.landing.tally.at(-1)!);
      expect(stepAt(p, p.sum)).toBeNull();
      expect(p.hit - p.sum).toBeGreaterThanOrEqual(300);
    }
  });

  it("with motion off shows the finished sum alone", () => {
    const p = playbackOf(landing(6), "off");
    expect(p.steps).toEqual([]);
    expect(p.sum).toBe(0);
    expect(p.hit).toBeGreaterThanOrEqual(1000);
  });

  it("is bigger for a bigger landing", () => {
    expect(forceOf(5)).toBe(0);
    for (const [less, more] of [[12, 40], [40, 120], [120, 390]] as const) expect(forceOf(more)).toBeGreaterThan(forceOf(less) + 0.1);
    expect(forceOf(5000)).toBe(1);
  });
});

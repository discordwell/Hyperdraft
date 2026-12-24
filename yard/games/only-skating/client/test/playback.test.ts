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
  it.each(["light", "lively"] as MotionLevel[])("is at its blow and past its pause within 2.6 seconds however long the line (motion %s)", (level) => {
    // The page's own numbers (docs/yard/only-skating/polish.md): the line 1500 at most, the breath, and the wind by its force.
    for (const n of [1, 3, 5, 8, 12, 20, 60]) {
      const p = playbackOf(landing(n), level);
      expect(p.hit + 220 + windowPause(p.landing.deals, null, 0) + FORCE_PAUSE, `${n} tricks`).toBeLessThanOrEqual(2600);
    }
  });

  it("shows the tricks in their order, ends on the whole line, and says the sum before it hits", () => {
    for (const n of [1, 4, 40]) {
      const p = playbackOf(landing(n));
      expect(p.steps.map((s) => s.uid)).toEqual(p.landing.tally.slice(-p.steps.length).map((s) => s.uid));
      expect(stepAt(p, 0)).toBe(0);
      expect(p.steps[stepAt(p, p.sum - 1)!]).toMatchObject(p.landing.tally.at(-1)!);
      expect(stepAt(p, p.sum)).toBeNull();
      expect(p.hit - p.sum).toBeGreaterThanOrEqual(220);
      // The number sets out for whom it hits once it has been seen to stand.
      expect(p.leaves - p.sum).toBeGreaterThanOrEqual(60);
    }
  });

  it("counts faster and faster, and from three tricks on holds its breath before the sum", () => {
    for (const n of [2, 3, 5, 9]) {
      const p = playbackOf(landing(n));
      for (let i = 1; i < n; i++) expect(p.steps[i]!.ms, `${n} tricks, the ${i + 1}th`).toBeLessThanOrEqual(p.steps[i - 1]!.ms);
      expect(p.steps[0]!.ms).toBeGreaterThan(p.steps.at(-1)!.ms);
      expect(p.counted).toBeLessThanOrEqual(1500 + n);
      expect(p.sum - p.counted).toBe(n < 3 ? 0 : 120);
      // Nothing new is said in it.
      expect(stepAt(p, p.sum - 1)).toBe(n - 1);
    }
  });

  it("with motion off shows the finished sum alone", () => {
    const p = playbackOf(landing(6), "off");
    expect(p.steps).toEqual([]);
    expect(p.sum).toBe(0);
    expect(p.hit).toBeGreaterThanOrEqual(1000);
  });

  it("comes up a deep place one step after another, adds the whole landing once more at each, and is there on the number that hits", () => {
    for (const n of [1, 2, 4, 30]) {
      const once = landing(4), deals = once.deals * n;
      const p = playbackOf({ ...once, deals, items: n === 1 ? [] : [{ what: "place", n, words: "" }] } as unknown as Landing);
      const up = p.steps.flatMap((s) => (s.mark === undefined ? [] : [s.mark]));
      expect(p.steps.length - up.length, "her own tricks first").toBe(4);
      expect(once.deals + up.reduce((sum, m) => sum + m.adds, 0)).toBe(deals);
      if (n > 1) expect(up.at(-1)).toMatchObject({ on: 1, sum: deals });
      expect(up.map((m) => m.on)).toEqual(up.map((_, i) => up.length - i));
      expect(p.counted - playbackOf(once).counted, `${n} steps`).toBeLessThanOrEqual(960);
      expect(stepAt(p, p.sum)).toBeNull();
    }
  });

  it("is bigger for a bigger landing", () => {
    expect(forceOf(5)).toBe(0);
    for (const [less, more] of [[12, 40], [40, 120], [120, 390]] as const) expect(forceOf(more)).toBeGreaterThan(forceOf(less) + 0.1);
    expect(forceOf(5000)).toBe(1);
  });
});

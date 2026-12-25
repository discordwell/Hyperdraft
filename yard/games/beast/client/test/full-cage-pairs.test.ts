// A full cage under A Cell for Two: the same crowd as in full-cage.test.ts, two by two. Regression (looked at 2026-12-25): those
// that pair off still stood in one line, five or eight of them a thumb high, when any other crowd already stood as in a full lift.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/full-cage-pairs.test.ts

import { describe, expect, it } from "vitest";
import { cagedLines } from "../shares.ts";

/** Between the bars of a desk's cage, and as high as it grows. */
const ROOM = 190, HIGH = 330;
/** Things of different sizes, each about two thirds as wide as it is tall. */
const TALL = [250, 120, 180, 200, 90, 250, 100, 110];
const tall = (uid: number): number => TALL[uid - 1]!, wide = (uid: number): number => 0.62 * tall(uid);

describe.each([2, 3, 5, 8])("%i that pair off in the cage", (n) => {
  const roster = Array.from({ length: n }, (_, k) => k + 1);
  const pairs = Array.from({ length: Math.ceil(n / 2) }, (_, k) => (2 * k + 1 < n ? { of: [2 * k + 1, 2 * k + 2] } : { of: [n], over: true as const }));
  const laid = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])), pairs }, ROOM, wide, () => undefined, tall, HIGH);
  const high = (x: (typeof laid)[number]): number => tall(x.uid) * x.fit;

  it("stand between the bars and under the frame, larger than side by side", () => {
    const abreast = Math.min(1, ROOM / roster.reduce((sum, uid) => sum + 0.65 * wide(uid), 0));
    expect(laid.map((x) => x.uid).toSorted((a, b) => a - b)).toEqual(roster);
    for (const x of laid) {
      if (n > 3) expect(x.fit, `${x.uid}`).toBeGreaterThan(1.3 * abreast);
      expect((1 + x.up) * high(x), `${x.uid} under the frame`).toBeLessThanOrEqual(HIGH + 0.5);
      expect(Math.abs(x.x - ROOM / 2) + (wide(x.uid) * x.fit) / 2, `${x.uid} between the bars`).toBeLessThanOrEqual(ROOM / 2 + 0.5);
    }
  });

  it("have the two of a pair next to one another in one line, and nobody's face behind a head", () => {
    const of = (uid: number): (typeof laid)[number] => laid.find((x) => x.uid === uid)!;
    for (const p of pairs.filter((x) => x.of.length === 2)) {
      const [a, b] = p.of.map(of) as [(typeof laid)[number], (typeof laid)[number]];
      expect(a.line).toBe(b.line);
      expect(laid.filter((x) => x.line === a.line && (x.x - a.x) * (x.x - b.x) < 0)).toEqual([]);
    }
    for (const x of laid) {
      const over = laid.filter((f) => f.line < x.line && Math.abs(f.x - x.x) < 0.25 * (wide(f.uid) * f.fit + wide(x.uid) * x.fit));
      // The face is in the upper third.
      for (const f of over) expect((x.up + 0.66) * high(x), `${x.uid}'s face over ${f.uid}`).toBeGreaterThan((1 + f.up) * high(f));
    }
  });
});

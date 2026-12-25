// A full cage, asked for so (2026-12-25): "Whoever is in the cage must be seen", as in a full lift, the small ones in front, the
// big ones behind and above them, every face free. Regression (filmed, the same day): five of five kinds stood in one line,
// a thumb high at the foot of an empty cage, and nobody could say who was in it.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/full-cage.test.ts

import { describe, expect, it } from "vitest";
import { cagedLines } from "../shares.ts";

/** Between the bars of a desk's cage, and as high as it grows. */
const ROOM = 190, HIGH = 330;
/** Things of different sizes, each about as wide as it is tall. */
const TALL = [70, 210, 90, 150, 180, 120, 200, 100];

describe.each([5, 8])("%i in the cage", (n) => {
  const roster = Array.from({ length: n }, (_, k) => k + 1), tall = (uid: number): number => TALL[uid - 1]!;
  const laid = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])) }, ROOM, tall, () => undefined, tall, HIGH);
  const top = (x: (typeof laid)[number]): number => (1 + x.up) * tall(x.uid) * x.fit;

  it("have the small ones in front, and each line's faces over the heads of the one before it", () => {
    const lines = Math.max(...laid.map((x) => x.line)) + 1;
    expect(lines).toBeGreaterThan(1);
    for (let k = 1; k < lines; k++) {
      const [before, here] = [laid.filter((x) => x.line === k - 1), laid.filter((x) => x.line === k)];
      expect(Math.max(...before.map((x) => tall(x.uid)))).toBeLessThanOrEqual(Math.min(...here.map((x) => tall(x.uid))));
      // The face of the tallest there is in the upper third of it.
      const biggest = here.reduce((a, b) => (top(a) > top(b) ? a : b));
      expect(top(biggest) - tall(biggest.uid) * biggest.fit * 0.34).toBeGreaterThan(Math.max(...before.map(top)) - 1);
    }
    // Those at the back are drawn first.
    expect(laid.map((x) => x.line)).toEqual(laid.map((x) => x.line).toSorted((a, b) => b - a));
  });

  // Regression (looked at 2026-12-25): under A Cell for Two they still stood in one line, a thumb high.
  it("stand two by two under A Cell for Two, the two of a pair side by side, larger than in one line and nobody's face behind a head", () => {
    const wide = (uid: number): number => 0.62 * tall(uid), pairs = Array.from({ length: Math.ceil(n / 2) }, (_, k) => (2 * k + 1 < n ? { of: [2 * k + 1, 2 * k + 2] } : { of: [n], over: true as const }));
    const two = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])), pairs }, ROOM, wide, () => undefined, tall, HIGH), high = (x: (typeof two)[number]): number => tall(x.uid) * x.fit;
    const abreast = Math.min(1, ROOM / roster.reduce((sum, uid) => sum + 0.65 * wide(uid), 0));
    expect(two.map((x) => x.uid).toSorted((a, b) => a - b)).toEqual(roster);
    for (const x of two) {
      expect(x.fit, `${x.uid}`).toBeGreaterThan(1.2 * abreast);
      expect(Math.abs(x.x - ROOM / 2) + (wide(x.uid) * x.fit) / 2, `${x.uid} between the bars`).toBeLessThanOrEqual(ROOM / 2 + 0.5);
      expect((1 + x.up) * high(x), `${x.uid} under the frame`).toBeLessThanOrEqual(HIGH + 0.5);
      for (const f of two) if (f.line < x.line && Math.abs(f.x - x.x) < 0.25 * (wide(f.uid) * f.fit + wide(x.uid) * x.fit)) expect((x.up + 0.66) * high(x), `${x.uid}'s face over ${f.uid}`).toBeGreaterThan((1 + f.up) * high(f));
    }
    for (const { of } of pairs.filter((p) => p.of.length === 2)) {
      const [a, b] = of.map((uid) => two.find((x) => x.uid === uid)!) as [(typeof two)[number], (typeof two)[number]];
      expect([a.line, two.filter((x) => x.line === a.line && (x.x - a.x) * (x.x - b.x) < 0)]).toEqual([b.line, []]);
    }
  });
});

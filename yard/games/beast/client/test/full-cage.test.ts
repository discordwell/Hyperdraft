// A full cage, asked for so (2026-12-25): "Whoever is in the cage must be seen", as in a full lift, the small ones in front, the
// big ones behind and above them, every face free. Regression (filmed, the same day): five of five kinds stood in one line,
// a thumb high at the foot of an empty cage, and nobody could say who was in it.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/full-cage.test.ts

import { describe, expect, it } from "vitest";
import { cagedLines } from "../shares.ts";

/** Between the bars of a desk's cage, and as high as it grows. */
const ROOM = 220, HIGH = 330;
/** Things of different sizes, each about as wide as it is tall. */
const TALL = [70, 210, 90, 150, 180, 120, 200, 100];

describe.each([5, 8])("%i in the cage", (n) => {
  const roster = Array.from({ length: n }, (_, k) => k + 1), tall = (uid: number): number => TALL[uid - 1]!;
  const laid = cagedLines({ roster, stands: new Map(roster.map((uid) => [uid, "cage" as const])) }, ROOM, tall, () => undefined, tall, HIGH);
  const top = (x: (typeof laid)[number]): number => (1 + x.up) * tall(x.uid) * x.fit;

  it("stand between the bars and under the frame, far larger than side by side", () => {
    const abreast = ROOM / roster.reduce((sum, uid) => sum + 0.55 * tall(uid), 0);
    for (const x of laid) {
      expect(x.fit, `${x.uid}`).toBeGreaterThan(1.3 * Math.min(1, abreast));
      expect(top(x), `${x.uid} under the frame`).toBeLessThanOrEqual(HIGH + 0.5);
      expect(Math.abs(x.x - ROOM / 2) + (tall(x.uid) * x.fit) / 2, `${x.uid} between the bars`).toBeLessThanOrEqual(ROOM / 2 + 0.5);
    }
  });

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
});

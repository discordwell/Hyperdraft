// Blows follow one another faster than their numbers go: none of them ever lies over another (client/board/numbers.ts).
import { describe, expect, it } from "vitest";
import type { Over } from "../board/numbers.ts";
import { STANDS, heightOf, makeRoom, sizeOf, wideOf } from "../board/numbers.ts";
import type { Drop } from "../board/scene.ts";

const DESK: Over = { px: 34, wide: 1793, top: 0 };
const PHONE: Over = { px: 46, wide: 1760, top: 130 };
/** How often and where they come. */
const blow = (at: number, x: number, y: number, n: number, good = true) => ({ at, x, y, s: `−${n}`, good, hard: Math.min(1, n / 10) });
const CASES: Readonly<Record<string, ReturnType<typeof blow>[]>> = {
  "three in a row, one higher than the last": [blow(0, 1411, 150, 4), blow(420, 1400, 100, 7), blow(760, 1411, 135, 7)],
  "six of a swarm, 120 ms apart": [0, 1, 2, 3, 4, 5].map((i) => blow(i * 120, 1500 + 8 * i, 300 - 12 * i, 1 + i)),
  "at the top of the water": [0, 1, 2, 3].map((i) => blow(i * 200, 1600, 20 + 20 * i, 12)),
  "over Maren": [blow(0, 577, 292, 8, false), blow(330, 595, 354, 3, false), blow(560, 592, 416, 3, false), blow(760, 577, 300, 18, false)],
};

describe("numbers", () => {
  for (const [form, o] of [["desk", DESK], ["phone", PHONE]] as const)
    for (const [name, blows] of Object.entries(CASES))
      it(`none over another: ${name}, ${form}`, () => {
        let all: Drop[] = [];
        for (let ms = 0; ms < 2500; ms += 16) {
          for (const b of blows) if (b.at >= ms && b.at < ms + 16) all = makeRoom(all, { x: b.x, y: b.y, s: b.s, good: b.good, hard: b.hard, age: 0 }, o);
          // The newest is there, where it was struck.
          for (const [i, a] of all.entries())
            for (const b of all.slice(0, i)) {
              const over = [(wideOf(a, o.px) + wideOf(b, o.px)) / 2 - Math.abs(a.x - b.x), 0.4 * (sizeOf(a, o.px) + sizeOf(b, o.px)) - Math.abs(heightOf(a, a.age, o) - heightOf(b, b.age, o))];
              expect(Math.min(...over), `${a.s} over ${b.s} at ${ms} ms`).toBeLessThan(6);
            }
          const u = 1 - Math.exp(-0.016 * 20);
          for (const d of all) {
            d.age += 0.016;
            if (d.to !== undefined) Object.assign(d, { x: d.x + (d.to.x - d.x) * u, y: d.y + (d.to.y - d.y) * u });
          }
          all = all.filter((d) => d.age < STANDS);
        }
      });

  // The lead, 2026-12-23: what the topmost kin lost lay under the number of the hunter's own strike.
  it.each([["under it", 340], ["on it", 296]] as const)("none over the number of a strike that comes: struck %s", (_, y) => {
    const strike = { x: 1310, y: 294, w: 62, h: 34 };
    for (const hard of [0, 0.3, 1]) {
      const [d] = makeRoom([], { x: 1290, y, s: "−2", good: true, hard, age: 0 }, { ...DESK, written: [strike] });
      for (let age = 0; age < STANDS; age += 0.05) {
        const over = [(wideOf(d!, DESK.px) + strike.w) / 2 - Math.abs(d!.x - strike.x), 0.4 * sizeOf(d!, DESK.px) + strike.h / 2 - Math.abs(heightOf(d!, age, DESK) - strike.y)];
        expect(Math.min(...over), `${hard} at ${age}`).toBeLessThan(1);
      }
      expect(Math.hypot(d!.x - 1290, 0), "it stays by what was struck").toBeLessThan(110);
    }
  });

  it("leaves in peace what it does not touch", () => {
    const far: Drop = { x: 300, y: 300, s: "−2", good: false, age: 0.1 };
    expect(makeRoom([far], { x: 1400, y: 120, s: "−4", good: true, age: 0 }, DESK)).toEqual([far, { x: 1400, y: 120, s: "−4", good: true, age: 0 }]);
  });
});

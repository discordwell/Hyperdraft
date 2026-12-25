// SCP-079 (mechanics/cage/foes/scp_079.ts): its memory holds three of his cards, and the fourth frightens it three times over.

import { describe, expect, it } from "vitest";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

/** Plays the cards of the hand in this order, those of `aimed` at it, and says the Fright and the memory after each. */
function played(f: FoeFight, order: readonly number[], aimed: readonly number[]) {
  const seen: (readonly [fright: number, memory: number | undefined])[] = [];
  let now = f;
  for (const c of order) {
    now = playIn(now, c, aimed.includes(c) ? 0 : null);
    const x = lineOf(now, 0);
    seen.push([x.fright, x.foe?.memory]);
  }
  return { now, seen };
}

describe("SCP-079", () => {
  it("fills its memory with three cards, takes the fourth's Fright three times, and starts again", () => {
    const f = foeFight(["scp_079"], ["duck", "duck", "duck", "surprise", "duck"]);
    expect(lineOf(f, 0).foe?.memory).toBe(0);
    const { now, seen } = played(f, [0, 1, 2, 3, 4], [3]);
    const once = lineOf(playIn(f, 3, 0), 0).fright;
    expect(seen).toEqual([[0, 1], [0, 2], [0, 3], [3 * once, 0], [3 * once, 1]]);
    expect(lineOf(asShown(now).after, 0).foe?.memory).toBe(1);
  });

  it("ends a hand with more Fright the better its fourth card is", () => {
    const f = foeFight(["scp_079"], ["surprise", "duck", "duck", "duck"]);
    const [first, last] = [[0, 1, 2, 3], [1, 2, 3, 0]].map((order) => played(f, order, [0]).seen.at(-1)![0]);
    expect(last).toBe(3 * first!);
  });

  it("runs in on what comes again, with no panic from it", () => {
    const once = lineOf(playIn(foeFight(["scp_079"], ["surprise"]), 0, 0), 0).fright;
    const f = foeFight([{ key: "scp_079", fright: lineOf(foeFight(["scp_079"]), 0).nerve - once - 1 }], ["duck", "duck", "duck", "surprise"]);
    const x = lineOf(playIn(played(f, [0, 1, 2], []).now, 3, 0), 0);
    expect([x.inCage, x.panic]).toEqual([true, 0]);
  });

  it("counts no card while it is in the cage", () => {
    const f = foeFight([{ key: "scp_079", in: true }], ["duck", "duck"], { bars: 40 });
    expect(played(f, [0, 1], []).seen.map(([, memory]) => memory)).toEqual([0, 0]);
  });
});

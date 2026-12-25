// P-build's tests (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the Build's cards at the
// skeleton's shape, each of its words played on a fake room and said in words of its own, its route's spike, and the
// rules the synthesis states for its words (5.8, 9.12; the fixer's F2, F5, F7), each played as a player would meet it.
//
// The pack is loaded before the rules: a family that imports value.ts would otherwise load the words while the rules
// are still loading (words.ts reads `burstFright` as it loads).

import { describe, expect, it } from "vitest";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { holdPrice, turnStartRules } from "../../mechanics/cage/rules.ts";
import { fakeRoom } from "../helpers/fake-room.ts";

/** A thing in the cage at its nerve, pushing `push`. */
const IN = (push: number) => ({ nerve: 10, push, fright: 10, hit: 4 });

describe("P-build: the Build's rules, played", () => {

  it("a turn saved after the older Brace Yourself, which made a hold cheaper, is priced as it stood", () => {
    const r = fakeRoom([IN(10)], { inside: [1], s: { bars: 4 } });
    famOf(r.s, "build").cheap = 1;
    expect(holdPrice(r.s, r.port, r.ctx)).toBe(6);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(holdPrice(r.s, r.port, r.ctx)).toBe(6 * r.ctx.t.doorPrice);
  });
});

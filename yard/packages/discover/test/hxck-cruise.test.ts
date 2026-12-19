// The HX check's own plants for the cruise reading (BRIEF 5.40; LN296): a census made up by hand, the strongest player's
// arms with each fight's cost kept by its place. Snowball (hard first fights, then nearly free) and Late Bloomer (online
// only at the sixth fight, then nearly free) carry the run; Bulwark wins as often but its later fights still climb as the
// starter's do, and is not named.

import { describe, expect, it } from "vitest";
import { readCruise } from "../src/cruise.ts";
import { armId } from "../src/census-read.ts";
import type { CensusMeasured } from "../src/census-read.ts";

const LINE = { wins: 0.75, costShare: 0.33, leastLate: 30, earlyFights: 3 };
const FIGHTS = 15;

/** An arm of `runs` runs, `won` of them won, every run reaching all fights, fight i costing `cost(i)` of the most. */
function arm(id: string, runs: number, won: number, cost: (i: number) => number) {
  return {
    arm: { id },
    runs: Array.from({ length: runs }, (_, i) => ({ result: i < won ? "won" : "lost" })),
    agg: { fights: runs * FIGHTS, cost: Array.from({ length: FIGHTS }, (_, i) => cost(i) * runs), costFights: Array.from({ length: FIGHTS }, () => runs) },
  };
}

describe("the HX check: a pick that carries the run", () => {
  it("names the cruise cards and not the honest strong one", () => {
    const p = "strongest";
    const m = {
      players: [{ name: p }],
      cards: [{ card: "snowball", name: "Snowball" }, { card: "bloomer", name: "Late Bloomer" }, { card: "bulwark", name: "Bulwark" }],
      arms: [
        arm(armId(p, "base"), 100, 10, (i) => (i < 3 ? 0.15 : 0.5)),
        arm(armId(p, "card:snowball"), 100, 92, (i) => (i < 3 ? 0.4 : 0.08)),
        arm(armId(p, "card:bloomer"), 100, 88, (i) => (i < 3 ? 0.4 : i < 6 ? 0.6 : 0.05)),
        arm(armId(p, "card:bulwark"), 100, 92, (i) => (i < 3 ? 0.05 : 0.17)),
      ],
    } as unknown as CensusMeasured;
    const r = readCruise(m, LINE);
    expect(r.arms.map((a) => [a.name, a.carries])).toEqual([["Snowball", true], ["Late Bloomer", true], ["Bulwark", false]]);
    expect(r.arms.find((a) => a.name === "Bulwark")!.relative).toBeGreaterThan(0.9);
  });
});

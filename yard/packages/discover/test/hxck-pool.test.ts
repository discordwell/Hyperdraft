// The HX check's own plants for the pool census (BRIEF 5.43; LN332: "A run does not show the player the same cards again
// and again"). An offer rule that picks two uncommons a run and shows them in every offer shows a given uncommon in few
// runs, so the count-on line never sees it, though every run is the same two cards again and again. It shows far fewer
// different cards a run than an even draw from its pool at its offers would: the played measure under its closed form.
// An honest draw from the same pool, as often, stands beside its closed form and is read, not failed.

import { describe, expect, it } from "vitest";
import { gameRefOf, loadGame, readSeen } from "../src/index.ts";
import { countedOn, sameAgain } from "../src/pool-seen-report.ts";
import type { SeenRun } from "../src/index.ts";

const STAMP = { tool: "discover:pool-seen" as const, game: "four-dollars", contentHash: "c", engineHash: "e", playerHash: "p", difficulty: "hard", players: [{ name: "greedy", what: "the greedy rung" }], seeds: { pool: "dev", from: 0, runs: 0 }, floor: 0.3, fightTurns: 60, threadHours: 0 };
const REF = { cards: { common: 0.93, uncommon: 0.63, rare: 0.47 }, relics: { other: 0.15, boss: 0.27 } };

/** A seeded draw (mulberry32), so the plant reads the same on every machine. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("the HX check: a run shown the same cards again and again", () => {
  // BRIEF 5.43 (2026-12-14): a run does not show the player the same cards again and again; the count-on line did not see it.
  it("is caught where the rule picks different ones each run, and an even draw from the same pool is not", async () => {
    const game = await loadGame(gameRefOf("four-dollars"));
    const defs = game.content.cards as Readonly<Record<string, { readonly rarity: string; readonly type: string }>>;
    const uncommons = Object.keys(defs).filter((id) => defs[id]!.rarity === "uncommon" && defs[id]!.type !== "junk").sort();
    expect(uncommons.length).toBeGreaterThan(30);
    const run = (seed: number, offers: readonly (readonly string[])[]): SeenRun => ({ seed, result: "won", act: 3, cards: offers.map((ids) => ({ a: 1, s: "normal", ids })), relics: [], took: [], revived: 0, closed: 0 });
    // Sticky: two uncommons a run, by the run's seed, shown in each of its eight offers.
    const sticky = Array.from({ length: 300 }, (_, i) => run(i, Array.from({ length: 8 }, () => [uncommons[i % uncommons.length]!, uncommons[(i + 1) % uncommons.length]!])));
    // Even: eight offers of three different uncommons drawn from the whole pool.
    const even = Array.from({ length: 300 }, (_, i) => {
      const r = rng(1000 + i);
      return run(i, Array.from({ length: 8 }, () => {
        const pick = new Set<string>();
        while (pick.size < 3) pick.add(uncommons[Math.floor(r() * uncommons.length)]!);
        return [...pick];
      }));
    });
    const s = readSeen(game, sticky, STAMP, 0.67, REF);
    const e = readSeen(game, even, STAMP, 0.67, REF);
    // Neither is counted on: a given uncommon shows in few runs of the sticky rule, and in under the line of the even one.
    expect(countedOn(s, 0.67)).toEqual([]);
    expect(countedOn(e, 0.67)).toEqual([]);
    // Side by side: the played chance and the closed form, each the pool's own number so the plant holds at any pool
    // size. Two of the pool a run, against eight even offers of two: 0.036 and 0.256 at 55 uncommons, 0.018 and 0.136 at
    // the doubled pool's 110 (2026-12-20; the line read "over 0.2" and failed at 83, a pool no worse for being larger).
    const P = s.cards.uncommon.pool;
    expect(s.cards.uncommon.chance).toBeLessThan(0.1);
    expect(Math.abs(s.cards.uncommon.chance - 2 / P)).toBeLessThan(0.005);
    expect(Math.abs(s.cards.uncommon.closedByOffer - (1 - (1 - 2 / P) ** 8))).toBeLessThan(0.002);
    expect(s.cards.uncommon.closedByOffer).toBeGreaterThan(5 * s.cards.uncommon.chance);
    expect(Math.abs(e.cards.uncommon.chance - e.cards.uncommon.closedByOffer)).toBeLessThan(0.03);
    // The sticky rule is named, the even one is not.
    expect(sameAgain(s, 0.6).map((x) => [x.kind, x.group])).toEqual([["card", "uncommon"]]);
    expect(sameAgain(e, 0.6)).toEqual([]);
  });
});

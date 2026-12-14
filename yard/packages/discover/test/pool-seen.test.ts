// The pool census's measure (src/pool-seen.ts; harness unit HX-b, BRIEF 5.43): whole runs carried to the end, each offer
// counted by its source, named slots read apart, and the played chance beside an even draw's.

import { describe, expect, it } from "vitest";
import { parseFlags } from "@yard/sim";
import { drawChance, gameRefOf, loadGame, namedSlots, playSeenRun, poolFor, readSeen } from "../src/index.ts";
import type { SeenRun } from "../src/index.ts";
import { makeBot } from "@yard/sim";

const STAMP = { tool: "discover:pool-seen" as const, game: "stub", contentHash: "c", engineHash: "e", playerHash: "p", difficulty: "hard", players: [{ name: "greedy", what: "the greedy rung" }], seeds: { pool: "dev", from: 0, runs: 0 }, floor: 0.3, fightTurns: 60, threadHours: 0 };
const REF = { cards: { common: 0.94, uncommon: 0.65, rare: 0.5 }, relics: { other: 0.15, boss: 0.27 } };

describe("an even draw", () => {
  it("gives the reference game's own chance at its own offers", () => {
    // Slay the Spire's Ironclad, middle case (yard/notes/pool-seen/sts.md): 36 uncommons, 34.5 shown a run, 62% measured.
    expect(drawChance(36, 34.5)).toBeCloseTo(0.62, 2);
    expect(drawChance(16, 10.4)).toBeCloseTo(0.49, 2);
    // The smallest pool that brings 10 offers a run to half the runs: 15 (14 gives 52%).
    expect(poolFor(10, 0.5)).toBe(15);
    expect(drawChance(14, 10)).toBeGreaterThan(0.5);
    expect(poolFor(0, 0.5)).toBeNull();
  });
});

describe("named slots", () => {
  const run = (seed: number, offers: SeenRun["cards"]): SeenRun => ({ seed, result: "won", act: 3, cards: offers, relics: [], revived: 0, closed: 0 });
  it("are the sources that show the same list every time, never the shop", () => {
    const runs = [run(1, [{ a: 1, s: "opening", ids: ["a", "b", "c"] }, { a: 1, s: "normal", ids: ["d", "e", "f"] }, { a: 1, s: "shop", ids: ["g"] }]), run(2, [{ a: 1, s: "opening", ids: ["a", "b", "c"] }, { a: 1, s: "normal", ids: ["g", "h", "d"] }, { a: 1, s: "shop", ids: ["g"] }])];
    expect([...namedSlots(runs, "cards").keys()]).toEqual(["opening"]);
  });
});

describe("whole runs of the fixture", () => {
  it("are carried to the end, every offer counted by its source, the played chance near an even draw's", async () => {
    const game = await loadGame(gameRefOf("stub"));
    const bot = makeBot(game, parseFlags(["--bot", "greedy"]).spec);
    const runs = Array.from({ length: 12 }, (_, i) => playSeenRun(game, bot, { difficulty: "hard", floor: 0.3, fightTurns: 60 }, 1_000_000 + i));
    expect(runs.map((r) => r.result)).toEqual(runs.map(() => "won"));
    for (const r of runs) for (const o of r.cards) expect(new Set(o.ids).size).toBe(o.ids.length);
    expect(new Set(runs.flatMap((r) => r.cards.map((o) => o.s))).size).toBeGreaterThan(1);
    const m = readSeen(game, runs, STAMP, 0.67, REF);
    expect(m.whole).toBe(12);
    for (const r of ["common", "uncommon", "rare"] as const) {
      const x = m.cards[r];
      if (x.pool === 0 || x.offers < 1) continue;
      // The stub's pools are a handful of cards, so a choice of three shows a good part of one at once: the plain form
      // misses that, the form that draws each offer's cards different does not.
      expect(Math.abs(x.chance - x.closedByOffer)).toBeLessThan(0.1);
    }
    // The same seeds play the same offers.
    const again = playSeenRun(game, bot, { difficulty: "hard", floor: 0.3, fightTurns: 60 }, 1_000_000);
    expect(again).toEqual(runs[0]);
  }, 600_000);
});

describe("the source of an offer", () => {
  it("is the fight's tier where the run steps onto a stop and starts its fight in one step (a boss's stop is no fight kind)", async () => {
    const game = await loadGame(gameRefOf("stub-map"));
    const bot = makeBot(game, parseFlags(["--bot", "greedy"]).spec);
    const r = playSeenRun(game, bot, { difficulty: "hard", floor: 0.3, fightTurns: 60 }, 1_000_001);
    const tiers = new Set(Object.values(game.content.cases).map((c) => c.tier as string));
    const boss = r.cards.filter((o) => o.ids.every((id) => game.content.cards[id as never]?.rarity === "rare") && o.ids.length > 1);
    expect(boss.length).toBeGreaterThan(0);
    for (const o of boss) expect(tiers.has(o.s) || o.s === "shop" || o.s === "elite", o.s).toBe(true);
    expect(r.cards.some((o) => o.s.startsWith("stop:") && boss.includes(o))).toBe(false);
  }, 300_000);
});

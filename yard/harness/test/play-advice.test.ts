// The lines `yard playable` says of how a game plays (harness/run/play-advice.ts): each names what is worth a look and
// what it was read on, and is not said on too little.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game } from "../../packages/core/src/index.ts";
import type { BossFight, BossTurn } from "../../packages/discover/src/boss.ts";
import { judgeBoss } from "../../packages/discover/src/boss.ts";
import { countedOn, sameAgain } from "../../packages/discover/src/pool-seen-report.ts";
import type { SeenRun } from "../../packages/discover/src/pool-seen.ts";
import { readSeen } from "../../packages/discover/src/pool-seen.ts";
import type { WaitTier } from "../../packages/sim/src/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { bossLine, dudLine, hostedWins, seenLine, waitLine, winsLine } from "../run/play-advice.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

describe("wins", () => {
  it("are the strongest player's on the hosted build, said where it wins next to none", () => {
    const yard = testDir("yard-play-advice-");
    mkdirSync(join(yard, "playtests/readings"), { recursive: true });
    writeFileSync(join(yard, "playtests/readings/g.json"), JSON.stringify({ built: "2026-12-22", commit: "753e07f22350", players: [{ who: "habits", won: 9, runs: 20 }, { who: "strongest", won: 0, runs: 22 }] }));
    expect(hostedWins("other", yard)).toBeNull();
    expect(winsLine("g", hostedWins("g", yard)!)).toBe("the strongest test player, on the build of 2026-12-22 (753e07f22), won none of 22 runs on Hard: how far one that knows the game gets now, pnpm yard heads --game g");
  });

  it("are not said of a game won now and then, nor on a run or two", () => {
    expect(winsLine("g", { won: 2, runs: 30, by: "x" })).toBeNull();
    expect(winsLine("g", { won: 0, runs: 2, by: "x" })).toBeNull();
  });
});

describe("a boss", () => {
  const nothing = { health: 0, block: 0, cards: 0 };
  const turn = (n: number, health: number): BossTurn => ({ turn: n, took: { ...nothing, health }, bare: nothing, set: [], standing: true });
  const fights = (hits: readonly number[], n: number): BossFight[] => Array.from({ length: n }, () => ({ turns: hits.length, result: "lost", route: "", by: "player", foe: hits.map((h, i) => turn(i + 1, h)) }));
  const line = (hits: readonly number[], n: number) => bossLine("g", judgeBoss({ cases: [{ case: "b", name: "The Toll", tier: "boss", act: 1, fights: fights(hits, n) }] }, { setup: 2, idle: 0.25, firstTurn: 0.1, dueWithin: 2 }));

  it("that does nothing on most of its turns is named with how many", () => {
    expect(line([0, 0, 0, 0, 0, 8], 2)).toBe("The Toll does nothing to the player on 6 of its 8 turns after its first 2 (2 fights): more fights, pnpm discover:boss --game g");
  });

  it("that hits every turn is not, nor one seen for three turns", () => {
    expect(line([0, 0, 5, 5, 5, 8], 2)).toBeNull();
    expect(line([0, 0, 0, 0, 0], 1)).toBeNull();
  });
});

describe("waiting", () => {
  const tier = (over: Partial<WaitTier>): WaitTier => ({ tier: "elite", fights: 6, lostByPlain: 0, plain: 9, waiter: 10, plainWon: 6, waiterWon: 6, cost: 1, se: 1, median: 0, line: [["Bar", 9], ["Wait", 4]], ...over });
  const line = (t: WaitTier) => waitLine({ tool: "wait", contentHash: "", arm: "", turns: 4, runs: 6, tiers: [t] });

  it("that costs nothing is a safe place, with what was played there", () => {
    expect(line(tier({}))).toBe("a safe place to wait in elite fights: holding back for 4 turns cost 0 health in the middle one of 6, playing Bar, Wait");
  });

  it("that costs health is none, nor is it said of two fights", () => {
    expect(line(tier({ cost: 30, median: 28 }))).toBeNull();
    expect(line(tier({ fights: 2 }))).toBeNull();
  });
});

describe("what a run offers", () => {
  // The scaffold's pool, all of it uncommon: commons are read and never said of.
  const cards = Object.fromEntries(Object.entries(scaffold.content.cards).map(([id, c]) => [id, c.type === "junk" ? c : { ...c, rarity: "uncommon" }]));
  const game = { ...scaffold, content: { ...scaffold.content, cards } } as unknown as Game;
  const uncommon = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity === "uncommon").map((c) => c.id as string);
  const runs = (n: number, took: readonly string[], ids = uncommon): SeenRun[] => Array.from({ length: n }, (_, seed) => ({ seed, result: "won", act: 3, cards: [{ a: 1, s: "normal", ids: ids.filter((_x, i) => i % 5 !== seed % 5) }], relics: [], took, revived: 0, closed: 0 }));
  const seen = (r: readonly SeenRun[]) =>
    seenLine("g", readSeen(game, r, { tool: "discover:pool-seen", game: "g", contentHash: "", engineHash: "", playerHash: "", difficulty: "hard", players: [], seeds: { pool: "dev", from: 0, runs: r.length }, floor: 0, fightTurns: 0, threadHours: 0 }, 0.67, { cards: { common: 1, uncommon: 1, rare: 1 }, relics: { other: 1, boss: 1 } }), { countedOn, sameAgain });

  it("is said where a given card comes in four runs of five, and not of a few runs", () => {
    expect(seen(runs(40, []))).toContain("a given uncommon card is shown in 80% of runs (4 a run from a pool of 5)");
    expect(seen(runs(5, []))).toBeNull();
  });

  it("and what nobody takes of it is named, with how often it was offered", () => {
    const [dud, ...others] = uncommon;
    expect(dudLine(game, runs(40, others))).toContain(`never takes 1 of the ${uncommon.length} cards it was offered 12 times or more`);
    expect(dudLine(game, runs(40, others))).toContain(`${game.content.cards[dud as never]!.name} (`);
    expect(dudLine(game, runs(40, uncommon))).toBeNull();
    expect(dudLine(game, runs(3, []))).toBeNull();
  });
});

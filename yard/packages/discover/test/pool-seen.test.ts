// How often a card is shown in a run (BRIEF 5.43), as told, is how often it is.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { makeBot } from "@yard/sim";
import { gameRefOf, loadGame, playSeenRun, readSeen } from "../src/index.ts";
import type { SeenRun } from "../src/index.ts";
import { countedOn, sameAgain } from "../src/pool-seen-report.ts";
import { rng } from "../src/stats.ts";

const LINE = 0.67;
const read = (game: Game, runs: readonly SeenRun[]) =>
  readSeen(game, runs, { tool: "discover:pool-seen", game: "g", contentHash: "", engineHash: "", playerHash: "", difficulty: "hard", players: [], seeds: { pool: "dev", from: 0, runs: 0 }, floor: 0.3, fightTurns: 60, threadHours: 0 }, LINE, { cards: { common: 1, uncommon: 1, rare: 1 }, relics: { other: 1, boss: 1 } });
const play = async (id: string, seeds: readonly number[]): Promise<SeenRun[]> => {
  const game = await loadGame(gameRefOf(id));
  const bot = makeBot(game, { bot: "greedy" });
  return seeds.map((s) => playSeenRun(game, bot, { difficulty: "hard", floor: 0.3, fightTurns: 60 }, s));
};
const told = (seed: number, cards: SeenRun["cards"], relics: SeenRun["relics"] = []): SeenRun => ({ seed, result: "won", act: 3, cards, relics, took: [], met: [], given: [], deck: { first: 0, last: 0, better: 0 }, stops: [], revived: 0, closed: 0 });

describe("what a run shows", () => {
  // Promise: the same seed gives the same run, and how often a card is seen, as told, is so (2026-12-13).
  it("is the same for the same seed, and each card's share is the runs it was shown in", async () => {
    const [a, b, c] = await play("stub", [1_000_000, 1_000_001, 1_000_000]);
    expect(c).toEqual(a);
    const cards = (r: SeenRun): Set<string> => new Set(r.cards.flatMap((o) => o.ids));
    for (const x of read(await loadGame(gameRefOf("stub")), [a!, b!]).perCard) expect(x.runs, x.id).toBe([a!, b!].filter((r) => cards(r).has(x.id)).length / 2);
  }, 60_000);

  // Bug 2026-12-13: a boss's cards were counted under its place on the map.
  it("counts a boss's cards as the boss's where the step onto its place begins the fight", async () => {
    expect((await play("delve", [1_000_001]))[0]!.cards.map((o) => o.s)).toContain("boss");
  }, 60_000);

  // Bug 2026-12-13: a thing only one place shows read as never drawn from the pool.
  it("counts a thing only one place shows as that place's, and not as the pool's", async () => {
    const game = await loadGame(gameRefOf("four-dollars"));
    const [a, b, c] = Object.keys(game.content.relics) as [string, string, string];
    const m = read(game, [1, 2, 3, 4].map((seed) => told(seed, [], [{ a: 1, s: "opening", ids: [a] }, { a: 1, s: "eliteRelic", ids: [seed % 2 === 0 ? b : c] }])));
    expect(m.perRelic.map((t) => t.id)).not.toContain(a);
    expect(m.slots.map((x) => x.source)).toEqual(["opening"]);
  });

  // BRIEF 5.43 (2026-12-14): a run does not show the player the same cards again and again; the count-on line did not see it.
  it("is told where each run shows its own two cards again and again, and not where the draw is even", async () => {
    const game = await loadGame(gameRefOf("four-dollars"));
    const pool = Object.values(game.content.cards).filter((c) => c.rarity === "uncommon").map((c) => c.id as string);
    const roll = rng(1);
    const draw = (n: number): string[] => [...pool].map((id) => [roll(), id] as const).sort(([x], [y]) => x - y).slice(0, n).map(([, id]) => id);
    const runs = (offers: () => string[][]): SeenRun[] => Array.from({ length: 200 }, (_, seed) => told(seed, offers().map((ids) => ({ a: 1, s: "normal", ids }))));
    const same = read(game, runs(() => ((two) => Array.from({ length: 8 }, () => two))(draw(2))));
    const even = read(game, runs(() => Array.from({ length: 8 }, () => draw(3))));
    expect([same, even].map((m) => countedOn(m, LINE))).toEqual([[], []]);
    expect([same, even].map((m) => sameAgain(m, 0.6).map((x) => x.group))).toEqual([["uncommon"], []]);
  });
});

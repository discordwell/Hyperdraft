// The census of pairs (src/pairs.ts) on a made-up game with three pairs planted among plain things: it finds the three,
// says what each is, and names nothing else; with the pairs' rules taken out it names nothing.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { parseFlags } from "../src/cli.ts";
import type { Usual } from "../src/pairs-play.ts";
import { casesOf, playFight, thingsOf, usualRuns } from "../src/pairs-play.ts";
import type { CensusResult, Play } from "../src/pairs.ts";
import { census, pairsOf } from "../src/pairs.ts";
import { makeBot } from "../src/task.ts";
import { PLANTED, pairsGame } from "./pairs-game.ts";

const usualOf = (game: Game): Usual[] => [1, 2].flatMap((seed) => usualRuns(game, makeBot(game, parseFlags(["--bot", "greedy"]).spec), seed));

function censusOf(game: Game, salt: number): Promise<CensusResult> {
  const usual = usualOf(game);
  const play: Play = async (_, units) => units.map((u) => u.jobs.map((j) => playFight(game, usual, j, u.pair)));
  return census({ things: thingsOf(game, []), cases: casesOf(game), usual, health: {}, salt, sizes: { shuffles: 2, second: 40, third: 10, last: 10 } }, play);
}

const named = (r: CensusResult): string[] => r.found.map((f) => `${f.kind}: ${[...f.pair].sort().join(" + ")}`).sort();

describe("a census of pairs", () => {
  it("tries every two things, and a card with its second copy", () => {
    const keys = thingsOf(pairsGame({ rules: true }), []).map((t) => t.key);
    const pairs = pairsOf(thingsOf(pairsGame({ rules: true }), []));
    expect(keys).toEqual(expect.arrayContaining([...PLANTED.lock, ...PLANTED.once, ...PLANTED.forever]));
    expect(pairs).toContainEqual(["card:p_jab", "card:p_jab"]);
    expect(pairs).not.toContainEqual(["relic:p_mat", "relic:p_mat"]);
    expect(new Set(pairs.map((p) => [...p].sort().join())).size).toBe(pairs.length);
  });

  it("finds the three planted and nothing else", async () => {
    const r = await censusOf(pairsGame({ rules: true }), 0);
    expect(r.alone).toEqual([]);
    expect(named(r)).toEqual([`forever: ${PLANTED.forever.join(" + ")}`, `lock: ${PLANTED.lock.join(" + ")}`, `once: ${PLANTED.once.join(" + ")}`]);
  });

  it("finds none of them with their rules taken out", async () => {
    const r = await censusOf(pairsGame({ rules: false }), 0);
    expect(named(r)).toEqual([]);
  });
});

// The census of pairs (bin/pairs-census.ts) on a made-up game with four pairs planted among plain things: it finds the four,
// says what each is and which of them play themselves, and names nothing else; with the pairs' rules taken out it names nothing.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { parseFlags } from "../src/cli.ts";
import type { Usual } from "../bin/pairs-play.ts";
import { casesOf, playFight, thingsOf, usualRuns } from "../bin/pairs-play.ts";
import type { CensusResult, Play } from "../bin/pairs-census.ts";
import { census } from "../bin/pairs-census.ts";
import { makeBot } from "../src/task.ts";
import { PLANTED, pairsGame } from "./pairs-game.ts";

const usualOf = (game: Game): Usual[] => [1, 2].flatMap((seed) => usualRuns(game, makeBot(game, parseFlags(["--bot", "greedy"]).spec), seed));

function censusOf(game: Game, salt: number): Promise<CensusResult> {
  const usual = usualOf(game);
  const play: Play = async (_, units) => units.map((u) => u.jobs.map((j) => playFight(game, usual, j, u.pair)));
  return census({ things: thingsOf(game, []), cases: casesOf(game), usual, health: {}, salt, sizes: { shuffles: 2, usual: 0.8, more: 60, second: 24, again: 16, third: 8, fourth: 8 } }, play);
}

const named = (r: CensusResult, itself?: boolean): string[] => r.found.filter((f) => itself === undefined || f.decides!.itself === itself).map((f) => `${f.kind}: ${[...f.pair].sort().join(" + ")}`).sort();

describe("a census of pairs", () => {
  it.each([0, 2])("finds the four planted and nothing else, on shuffles %i", async (salt) => {
    const r = await censusOf(pairsGame({ rules: true }), salt);
    expect(r.alone).toEqual([]);
    const [forever, lock, choice, once] = [`forever: ${PLANTED.forever.join(" + ")}`, `lock: ${PLANTED.lock.join(" + ")}`, `lock: ${PLANTED.choice.join(" + ")}`, `once: ${PLANTED.once.join(" + ")}`];
    expect(named(r)).toEqual([forever, lock, choice, once]);
    expect(named(r, true)).toEqual(expect.arrayContaining([forever, once]));
    expect(named(r, false)).toContain(choice);
  });

  it("finds none of them with their rules taken out", async () => {
    const r = await censusOf(pairsGame({ rules: false }), 0);
    expect(named(r)).toEqual([]);
  });
});

// The census of pairs (bin/pairs-census.ts) on a made-up game with four pairs planted among plain things: it finds the four,
// says what each is and which of them play themselves, and names nothing else.

import { expect, it } from "vitest";
import { parseFlags } from "../src/cli.ts";
import { casesOf, playFight, thingsOf, usualRuns } from "../bin/pairs-play.ts";
import type { CensusResult, Play } from "../bin/pairs-census.ts";
import { census } from "../bin/pairs-census.ts";
import { makeBot } from "../src/task.ts";
import { PLANTED, pairsGame } from "./pairs-game.ts";

const named = (r: CensusResult, itself?: boolean): string[] => r.found.filter((f) => itself === undefined || f.decides!.itself === itself).map((f) => `${f.kind}: ${[...f.pair].sort().join(" + ")}`).sort();

// The promise of the census: it finds what was planted, says which play themselves, and names nothing else.
it("a census of pairs finds the four planted and nothing else", { timeout: 180_000 }, async () => {
  const game = pairsGame({ rules: true });
  const usual = usualRuns(game, makeBot(game, parseFlags(["--bot", "greedy"]).spec), 1);
  const play: Play = async (_, units) => units.map((u) => u.jobs.map((j) => playFight(game, usual, j, u.pair)));
  const r = await census({ things: thingsOf(game, []), cases: casesOf(game), usual, health: {}, salt: 0, sizes: { shuffles: 1, usual: 0.8, more: 20, second: 12, again: 16, third: 8, fourth: 8 } }, play);
  expect(r.alone).toEqual([]);
  const [forever, lock, choice, once] = [`forever: ${PLANTED.forever.join(" + ")}`, `lock: ${PLANTED.lock.join(" + ")}`, `lock: ${PLANTED.choice.join(" + ")}`, `once: ${PLANTED.once.join(" + ")}`];
  expect(named(r)).toEqual([forever, lock, choice, once]);
  expect(named(r, true)).toEqual([forever, once]);
});

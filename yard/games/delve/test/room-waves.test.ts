// A fight's second wave, which the cleared room brings in (rule 180), is priced by the players as foes already in the
// room (A4 r1, the integrator, 2026-12-18; core content tuning `roomWaves`, ask T3-wave-leaf, harness HU-b). Regression:
// the acts gave many fights such a wave and the pack did not state it, so felling the last foe of the first wave read
// as a loss to the searching players' leaf. On Crawlers (Hard, run seed 1000773, the run's fifth fight) the strongest
// player and one five times as wide both held a last crawler at 10 health behind their walls for 100 turns, and
// fights.every-fight-ends failed the stage's gate. Played here as the gate plays it: the strongest rung's whole run on
// that seed, every fight cut at 100 turns.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, runFights } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

/** The strongest rung (the ladder's reference: the search with the game's leaf, its fitted drafter and its rollouts). */
const STRONGEST = ["--bot", "p4", "--policy", "games/delve/players/run-policy.json", "--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--max-steps", "50000"];
const SEED = 1000773;
const CAP = 100;
// A4 r2 (2026-12-18, author-act-two): the run on this seed goes two fights further since the late offers (LN439) and
// Temper's count of every edge (LN456), 12 fights in 48 s alone where it was 10 in 19 s, so each arm has three minutes.
const TIME = 180_000;

/** The Crawlers fight of the strongest rung's Hard run on the seed, on `g`: its turns and how it ended. */
function crawlers(g: Game): { readonly turns: number; readonly end: string } {
  const bot = makeBot(g, parseFlags(["--game", "delve", ...STRONGEST]).spec);
  const fight = runFights(g, SEED, bot, "hard", CAP).find((f) => f.case === "delve_fight_10");
  if (fight === undefined) throw new Error(`run seed ${SEED} meets no Crawlers`);
  return { turns: fight.turns, end: fight.end };
}

describe("a wave the cleared room brings is priced as foes already in the room (roomWaves)", () => {
  it("the pack states it, and the strongest rung's Crawlers on run seed 1000773 ends before the cap", () => {
    expect(game.content.tuning.roomWaves).toBe(true);
    expect(crawlers(game).turns).toBeLessThan(CAP);
  }, TIME);

  it("break: a pack that does not state it, caught: the same fight is still going at the cap", () => {
    const { roomWaves: _waves, ...tuning } = game.content.tuning;
    expect(crawlers({ ...game, content: { ...game.content, tuning } }).turns).toBeGreaterThanOrEqual(CAP);
  }, TIME);
});

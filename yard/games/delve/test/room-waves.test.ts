// A fight's second wave, which the cleared room brings in (rule 180), is priced by the players as foes already in the
// room (A4 r1, the integrator, 2026-12-18; core content tuning `roomWaves`, ask T3-wave-leaf, harness HU-b). Regression:
// the acts gave many fights such a wave and the pack did not state it, so felling the last foe of the first wave read
// as a loss to the searching players' leaf. On Crawlers (Hard, run seed 1000773, the run's fifth fight) the strongest
// player and one five times as wide both held a last crawler at 10 health behind their walls for 100 turns, and
// fights.every-fight-ends failed the stage's gate. Played here as the gate plays it, up to the end of that fight: the
// strongest rung's run on that seed, every fight cut at 100 turns.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { enemyMaxHp } from "../../../packages/core/src/index.ts";
import { EVAL_WEIGHTS, T2_DEFAULTS, encounterState, makeBot, newStats, paceOf, parseFlags, playMeasuredRun, rootContext, simIn, wavesToCome } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { game } from "../content/index.ts";

/** The strongest rung (the ladder's reference: the search with the game's leaf, its fitted drafter and its rollouts). */
const STRONGEST = ["--bot", "p4", "--policy", "games/delve/players/run-policy.json", "--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--max-steps", "50000"];
const SEED = 1000773;
const CAP = 100;
// A4 r2 (2026-12-18, author-act-two): the run on this seed goes two fights further since the late offers (LN439) and
// Temper's count of every edge (LN456), 12 fights in 48 s alone where it was 10 in 19 s, so each arm has three minutes.
// A4 r3 (2026-12-19, the integrator): the events (LN469) are hub choices the strongest rung weighs by rollouts, so the
// same 12 fights take 151 s alone under a load of 6 where round 2 took 48 s; the arm has seven minutes.
// 2026-12-22: Hard's foes grew, and the whole run no longer fitted in them; it stops now where the Crawlers fight ends.
const TIME = 420_000;

/** The last turn of the Crawlers fight in the strongest rung's Hard run on the seed: `CAP` where the fight was cut. */
function crawlersTurns(): number {
  const CRAWLERS = fightId(10);
  class FightOver extends Error {}
  let turns: number | null = null;
  const bot = makeBot(game, parseFlags(["--game", "delve", ...STRONGEST]).spec);
  try {
    playMeasuredRun(game, SEED, bot, newStats(), {
      difficulty: "hard", cap: 20_000, tier0: "off", fightTurns: CAP,
      onStep: ({ before, after }) => {
        if (before.screen.screen !== "encounter" || before.screen.enc.caseId !== CRAWLERS) return;
        turns = before.screen.enc.turn;
        if (after.screen.screen !== "encounter") throw new FightOver();
      },
    });
  } catch (e) {
    if (!(e instanceof FightOver)) throw e;
  }
  if (turns === null) throw new Error(`run seed ${SEED} meets no Crawlers`);
  return turns;
}

describe("a wave the cleared room brings is priced as foes already in the room (roomWaves)", () => {
  it("the pack states it, and the strongest rung, playing its run on seed 1000773 as far as the Crawlers, ends that fight before the 100-turn cap", () => {
    expect(game.content.tuning.roomWaves).toBe(true);
    expect(crawlersTurns()).toBeLessThan(CAP);
  }, TIME);

  // A4 r2 integrator (2026-12-19): the whole-run break no longer catches. Since the late offers (LN439) and Temper's
  // count of every edge (LN456) the strongest rung ends this Crawlers in 7 turns with or without the pack's word, so the
  // break is read where the word acts: the leaf's price of the wave the cleared room brings, on delve's own Crawlers.
  it("break: a pack that does not state it, caught: the leaf prices the Crawlers' room-brought wave at nothing", () => {
    const deck = (["pick", "pick", "mattock", "wall", "brace", "lamp"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 1 }));
    const s = encounterState(game, { caseId: fightId(10), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, SEED);
    const ctx = rootContext(game, s, T2_DEFAULTS, { steps: 0 } as never);
    const priced = (g: Game) => wavesToCome(simIn(g, s), EVAL_WEIGHTS, ctx, paceOf(simIn(g, s)), []);
    const kase = game.content.cases[fightId(10)]!;
    const room = kase.waves.flatMap((w) => w.enemies).reduce((v, x) => v + EVAL_WEIGHTS.enemyHp * enemyMaxHp(game, s.run, game.content.enemies[x.enemy]!) + EVAL_WEIGHTS.enemyAlive, 0);
    expect(simIn(game, s).enc.waves.map((w) => w.due)).toEqual(kase.waves.map(() => null));
    expect(priced(game)).toBeCloseTo(room, 9);
    const { roomWaves: _waves, ...tuning } = game.content.tuning;
    expect(priced({ ...game, content: { ...game.content, tuning } })).toBe(0);
  });
});

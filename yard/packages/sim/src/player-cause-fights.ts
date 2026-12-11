// The player-cause reading (player-cause.ts) on an arm of fights: the strength and routes measures' lab plays fixed
// fights, each from a fresh encounter, and reads a fight's value. The arm's pilot plays each fight watched, and the
// wider pilot plays it again, paired fight by fight. In this thread: a measure reads it on a sample of its fights.

import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { STALL_TURNS } from "./harness.ts";
import { publicModel } from "./model.ts";
import type { PlayerCause, PlayerCauseLimits, WatchRead } from "./player-cause.ts";
import { PLAYER_CAUSE_LIMITS, WatchedBot, judgePlayerCause, pairedHeadline, turnsRead, widerSpec } from "./player-cause.ts";
import type { BotSpec } from "./task.ts";
import { makeBot } from "./task.ts";

/** A fight played out: won or not, and the health it left (0 for a loss). */
export type FightPlayed = { readonly won: boolean; readonly hpLeft: number; readonly watch?: WatchRead };

/** Plays a fresh encounter to its end (or STALL_TURNS turns, not won) with the spec's player. */
export function playFightOut(game: Game, start: GameState, spec: BotSpec): FightPlayed {
  const bot = makeBot(game, spec);
  bot.reset();
  let state = start;
  while (state.screen.screen === "encounter" && state.screen.enc.turn <= STALL_TURNS) {
    const key = bot.decide(observe(game, state), publicModel(game, state)).key;
    const l = legalAction(game, state, key);
    if (l === null) throw new Error(`${bot.name} chose ${key}, which is not legal`);
    const r = step(game, state, l.action);
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
  }
  const won = state.screen.screen !== "encounter" && state.run.lastEncounter?.result === "victory";
  return { won, hpLeft: won ? state.run.hp : 0, ...(bot instanceof WatchedBot ? { watch: bot.watch() } : {}) };
}

/**
 * The reading on fights: each start played by the arm's player, watched, and by the wider player. A fight's value is the
 * lab's: the health it leaves, or minus `death` for a loss.
 */
export function readFightsCause(o: { readonly game: Game; readonly gameId: string; readonly arm: string; readonly starts: readonly GameState[]; readonly spec: BotSpec; readonly death: number; readonly limits?: PlayerCauseLimits }): PlayerCause {
  const limits = o.limits ?? PLAYER_CAUSE_LIMITS;
  const watched: BotSpec = { ...o.spec, watch: { width: limits.width, margin: limits.margin, ...(limits.every === undefined ? {} : { every: limits.every }) } };
  const wider = widerSpec(o.spec, limits.width);
  const value = (f: FightPlayed) => (f.won ? f.hpLeft : -o.death);
  const base = o.starts.map((s) => playFightOut(o.game, s, watched));
  const wide = o.starts.map((s) => playFightOut(o.game, s, wider));
  const turns = turnsRead(base.map((f, seed) => ({ seed, watch: f.watch })));
  const headline = pairedHeadline("a fight's value", base.map(value), wide.map(value));
  const { verdict, reasons } = judgePlayerCause(turns, headline, limits);
  return { tool: "player-cause", game: o.gameId, arm: o.arm, player: o.spec, wider, limits, turns, headline, verdict, reasons };
}

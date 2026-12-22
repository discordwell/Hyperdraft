// A player of the sim at a shell game's engine: what chooses the actions of the whole-game test (`pnpm full`,
// loops/whole.ts). The harness's, not the shell's: the shell imports no engine's rules and no player (its no-game test). The sim's players play a game's pack (its rules on the chassis); a game's client engine may keep
// state and keys of its own (engine.ts `PackBridge`). So the player reads the pack's state inside the engine's, is asked
// for the pack's actions there (one between fights or in a choice, a fight's turn up to its end), and the bridge gives
// the engine's keys that make them. An engine with no bridge is the pack's own: its state is the pack's, and the player's
// key must be one the engine takes, listed or not (a look at the draw pile is answered in any order, and lists a few).
//
// The player is told the page's state through the headless copy, which the whole-game test holds equal to the page
// after every action (the page's observation is the copy's). It reads that state as the sim's players do: the
// observation and a public model that draws every hidden part again from what is public (packages/sim model.ts), so it
// knows no more than the page shows. Pure and in Node: no DOM.

import type { Game, GameState } from "../packages/core/src/index.ts";
import { gameForRun, legalAction, observe, step } from "../packages/core/src/index.ts";
import type { ActionKey, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";
import type { Bot } from "../packages/sim/src/index.ts";
import { publicModel } from "../packages/sim/src/index.ts";

/** What chooses the next keys of a run on a shell game's engine. */
export type EnginePlayer<G extends GameShape> = {
  /** This engine's keys to take next from `state`, one or more, each legal when its turn comes. */
  next(state: StateOf<G>): readonly ActionKey[];
  /** The pack's state inside `state`: what the player reads, and where the run's act is. */
  packState(state: StateOf<G>): GameState;
};

/** The most of the pack's actions one turn of a fight is asked for. */
const TURN_CAP = 60;

const inFight = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.pending === null;

/** The player's next action on the pack: its key, and whether it ends a turn. */
function decide(pack: Game, bot: Bot, s: GameState): { readonly key: string; readonly endsTurn: boolean } {
  const g = gameForRun(pack, s.run);
  const key = bot.decide(observe(g, s), publicModel(g, s)).key as string;
  const legal = legalAction(g, s, key);
  if (legal === null) throw new Error(`${bot.name} chose ${key}, which the pack does not take there`);
  return { key, endsTurn: legal.action.t === "endTurn" };
}

/**
 * The pack's actions the player takes from `s`: in a fight with no choice open, its turn up to its end (an end of turn,
 * the fight over, a choice opened); anywhere else, one action. The turn is played on a copy to ask for each next action.
 */
function turnOf(pack: Game, bot: Bot, s: GameState): string[] {
  const out: string[] = [];
  let q = s;
  for (let i = 0; i < TURN_CAP; i++) {
    const d = decide(pack, bot, q);
    out.push(d.key);
    if (!inFight(q) || d.endsTurn) break;
    const g = gameForRun(pack, q.run);
    const r = step(g, q, legalAction(g, q, d.key)!.action);
    if (!r.ok) throw new Error(`the pack refused ${d.key}, which it listed`);
    q = r.state;
    if (!inFight(q)) break;
  }
  return out;
}

/**
 * The sim's `bot` playing `engine`, whose rules are `pack`'s. The bot starts afresh: one player a run.
 */
export function enginePlayer<G extends GameShape>(engine: Engine<G>, pack: Game, bot: Bot): EnginePlayer<G> {
  bot.reset();
  const bridge = engine.pack;
  const packState = (s: StateOf<G>): GameState => (bridge === undefined ? s : bridge.state(s)) as GameState;
  return {
    packState,
    next(s) {
      const p = packState(s);
      if (bridge === undefined) {
        const key = decide(pack, bot, p).key;
        if (!engine.step(s, key as ActionKey).ok) throw new Error(`${bot.name} chose ${key}, which the engine does not offer: an engine whose keys are not its pack's names how to make them (engine.ts PackBridge)`);
        return [key as ActionKey];
      }
      const turn = turnOf(pack, bot, p);
      const keys = bridge.route(s, turn);
      if (keys.length === 0) throw new Error(`the engine's bridge makes ${turn.join(", ")} with no key`);
      return keys;
    },
  };
}

/** How a run played by a player ended, played on the engine alone. */
export type Played = { readonly result: "won" | "lost" | null; readonly actions: number; readonly act: number; readonly final: unknown };

/**
 * Plays a run on the engine alone, from `start`, with the player, to its end or `cap` actions: what a seed's run will
 * be in the browser when the page is right (the engine and the player are deterministic).
 */
export function playOut<G extends GameShape>(engine: Engine<G>, player: EnginePlayer<G>, start: StateOf<G>, cap = 3000): Played {
  let s = start;
  let n = 0;
  let act: number = player.packState(s).run.act;
  while (n < cap) {
    for (const key of player.next(s)) {
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`the engine refused ${key} at action ${n + 1}: ${r.reason}`);
      s = r.state;
      n++;
      act = Math.max(act, player.packState(s).run.act);
      const ended = engine.ended(r.log);
      if (ended !== null) return { result: ended, actions: n, act, final: s };
    }
  }
  return { result: null, actions: n, act, final: s };
}

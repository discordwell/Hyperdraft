// A fight played on to its end by the quick strong player (packages/sim bots.ts `SearchBot`), which sees what a player sees
// and no more. It is the narrow one of the owner's letter of 2026-12-24 ("a narrow search is enough for it: beam 4, 16
// nodes, one sample, 1500 steps"): a turn takes it about a fifth of a second.

import type { Action, Game, GameState, Observation } from "../../core/src/index.ts";
import { actionKey, legalAction, observe, step } from "../../core/src/index.ts";
import type { ActionKey, GameShape, StateOf } from "../../shell/src/engine.ts";
import { offeredAs } from "../../shell/src/engine.ts";
import { BOT_DEFAULTS, SearchBot } from "../../sim/src/bots.ts";
import { publicModel } from "../../sim/src/model.ts";
import type { T2Params } from "../../sim/src/turn-search.ts";
import type { Rules } from "./fight.ts";
import { asked, cameOf, entered, fightOn, markOf, packOf, playedIn, shuffled } from "./fight.ts";

export const NARROW: T2Params = { ...BOT_DEFAULTS.t2, beam: 4, maxNodes: 16, chanceSamples: 1, maxSteps: 1500, probes: true, distinct: true };

/** Turns a fight is played on for at most: one that goes on past them is not won. */
const TURNS_MOST = 40;
/** Actions of one turn at most, for a pack whose turn a search never ends. */
const ACTIONS_MOST = 80;

/** How a fight played on came out: won or not, the health left, and the turns it took from there. */
export type Came = { readonly won: boolean; readonly hp: number; readonly turns: number };

/** The fight's own open turn, as much as the player's search reads of it: the list of all that is legal costs more than the search's first look, and it makes its own moves. */
const OPEN = { screen: { view: "encounter", pending: null }, legal: [] } as unknown as Observation;

/** The strong player, thinking `steps` ahead at most for one action. */
const thinks = (game: Game, steps: number): SearchBot => new SearchBot(game, { ...BOT_DEFAULTS, t2: { ...NARROW, maxSteps: steps } });

/** The pack's keys as the page's engine has them (Engine.pack `route`). */
const routed = <G extends GameShape>(r: Rules<G>, on: StateOf<G>, keys: readonly string[]): readonly ActionKey[] => (r.engine.pack === undefined ? (keys as readonly ActionKey[]) : r.engine.pack.route(on, keys));

/** One action of the player's on a state of the pack's, and where it leads. */
function moved(game: Game, state: GameState, bot: SearchBot): { readonly state: GameState; readonly action: Action } {
  const enc = fightOn(state)!;
  const obs = enc.pending === null ? OPEN : observe(game, state);
  const { key } = bot.decide(obs, publicModel(game, state));
  const action = legalAction(game, state, key as string)?.action;
  if (action === undefined) throw new Error(`the player chose ${key}, which cannot be done`);
  const r = step(game, state, action, { events: false });
  if (!r.ok) throw new Error(`the player chose ${key}, which was refused`);
  return { state: r.state, action };
}

const over = (s: GameState): boolean => {
  const enc = fightOn(s);
  return enc === null || enc.outcome !== null;
};

/** Plays a fight on to its end, `steps` of the engine's thought ahead at most for one action. A player who has got out of it, or beaten it, has won it. */
export function playOn(game: Game, from: GameState, steps: number = NARROW.maxSteps!): Came {
  const bot = thinks(game, steps);
  let state = from, turns = 0;
  for (let acts = 0; !over(state) && turns < TURNS_MOST && acts < ACTIONS_MOST; acts++) {
    const turn = fightOn(state)!.turn;
    ({ state } = moved(game, state, bot));
    if (fightOn(state)?.turn !== turn) [turns, acts] = [turns + 1, 0];
  }
  return { won: over(state) && won(state), hp: state.run.hp, turns };
}

/** Whether a state past its fight has won it. */
const won = (s: GameState): boolean => {
  const enc = fightOn(s);
  if (enc !== null) return enc.outcome === "victory";
  return s.screen.screen !== "over" || s.screen.result === "won";
};

/** What keys came to: the state after them, whether the turn is over there, and those that were taken, with the answers given on the way. `left`: how many of them could not be taken. `early`: something hidden came to light before they were through, and the rest was not tried. */
export type Taken<G extends GameShape> = { readonly state: StateOf<G>; readonly came: "ended" | "shown" | "goes on"; readonly keys: readonly ActionKey[]; readonly left: number; readonly early: boolean };

/**
 * The keys taken in order from a state, up to the turn's end or the first thing hidden that comes to light. A key that cannot
 * be taken any more is passed over; an end of the turn that names a card he has in hand no more (`offeredAs`) is taken without. What a card asks and the next key does not answer the strong player answers, `steps` thought
 * ahead, and that alone: the keys go on after it, so that a turn with such a card in it is still the same turn otherwise.
 */
export function taken<G extends GameShape>(r: Rules<G>, from: StateOf<G>, keys: readonly ActionKey[], steps: number = NARROW.maxSteps!): Taken<G> {
  const did: ActionKey[] = [];
  let state = from, left = 0, came: Taken<G>["came"] = markOf(r, from).turn === null ? "ended" : "goes on";
  const take = (said: ActionKey): boolean => {
    const as = r.engine.step(state, said), key = as.ok ? said : (offeredAs(said) as ActionKey), s = key === said ? as : r.engine.step(state, key);
    if (!s.ok) return false;
    const before = markOf(r, state);
    state = s.state;
    did.push(key);
    came = cameOf(r, before, state);
    return true;
  };
  const is = (x: Taken<G>["came"]): boolean => came === x;
  const answers = (): void => {
    while (is("goes on") && asked(r, state)) {
      const game = playedIn(r, state), key = actionKey(moved(game, packOf(r, state), thinks(game, steps)).action) as string;
      for (const k of routed(r, state, [key])) if (!take(k)) throw new Error(`the page refused the answer ${k}`);
    }
  };
  if (!is("goes on")) return { state, came, keys: did, left, early: false };
  for (const [i, key] of keys.entries()) {
    let done = take(key);
    if (!done && asked(r, state)) {
      answers();
      done = is("goes on") && take(key);
    }
    if (!done) left++;
    if (!is("goes on")) return { state, came, keys: did, left, early: is("shown") && (!done || i + 1 < keys.length) };
  }
  answers();
  return { state, came, keys: did, left, early: false };
}

/**
 * A fight played on from a state with the hidden cards drawn anew: first `keys`, then the player. Without keys the player
 * has the whole of it.
 */
export function playFrom<G extends GameShape>(r: Rules<G>, from: StateOf<G>, keys: readonly ActionKey[], shuffle: number, steps?: number): Came {
  const at = shuffled(r, from, shuffle);
  return playOn(playedIn(r, at), packOf(r, keys.length === 0 ? at : taken(r, at, keys, steps).state), steps);
}

/** The player's own turn from a state of the pack's, as the cards lie, up to its end, or to the first thing hidden (`shown`): the pack's keys of its actions, and where they lead. */
function own(game: Game, from: GameState, shown: boolean, steps: number): { readonly keys: readonly string[]; readonly state: GameState } {
  const bot = thinks(game, steps);
  let state = from;
  const keys: string[] = [];
  const { turn } = fightOn(state)!;
  const unseen = (s: GameState): string => JSON.stringify([fightOn(s)?.piles.unseen.length, fightOn(s)?.shuffles, fightOn(s)?.arrived.length]);
  for (let acts = 0; acts < ACTIONS_MOST; acts++) {
    const was = unseen(state), m = moved(game, state, bot);
    keys.push(actionKey(m.action) as string);
    state = m.state;
    if (over(state) || fightOn(state)!.turn !== turn || (shown && unseen(state) !== was)) break;
  }
  return { keys, state };
}

/** The player's own turn from a state, up to its end or the first thing hidden: the pack's keys of its actions. */
export const ownTurn = <G extends GameShape>(r: Rules<G>, from: StateOf<G>): readonly string[] => own(playedIn(r, from), packOf(r, from), true, NARROW.maxSteps!).keys;

/** Where the player's own turn from a state of the pack's ends, `steps` thought ahead for an action. */
export const turnEnd = <G extends GameShape>(r: Rules<G>, from: StateOf<G>, steps: number): GameState => own(playedIn(r, from), packOf(r, from), false, steps).state;

/** The same turn in the page's own keys, whole. */
export function turnOut<G extends GameShape>(r: Rules<G>, from: StateOf<G>): { readonly keys: readonly ActionKey[]; readonly end: StateOf<G> } {
  const { turn } = markOf(r, from), keys: ActionKey[] = [];
  let on = from;
  for (let n = -1; markOf(r, on).turn === turn && n < keys.length; ) {
    n = keys.length;
    for (const key of routed(r, on, ownTurn(r, on))) {
      const s = r.engine.step(on, key);
      if (!s.ok || markOf(r, on).turn !== turn) break;
      on = s.state;
      keys.push(key);
    }
  }
  return { keys, end: on };
}

/** Health added to a player who is about to fall, so that how far he falls short can be read. */
const DEEP = 100_000;

/** The health a player who fell was short of, to have stood with one left: his own keys on the cards as they lay. Null where he falls to something else than a want of health. */
export function shortOf<G extends GameShape>(r: Rules<G>, from: StateOf<G>, keys: readonly ActionKey[]): number | null {
  const pack = packOf(r, from);
  const after = packOf(r, taken(r, entered(r, { ...pack, run: { ...pack.run, hp: pack.run.hp + DEEP, maxHp: pack.run.maxHp + DEEP } }), keys).state);
  const short = DEEP + 1 - after.run.hp;
  return fightOn(after) === null || short <= 0 ? null : short;
}

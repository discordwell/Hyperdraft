// The made-up game's turns with draws, worked out exactly (ways-game.ts): what the search's own play comes to over every
// card that can come, and the most that any play comes to. For small hands whose cards draw one card each.

import type { Action, Game, GameState } from "@yard/core";
import { cloneState, legalActions } from "@yard/core";
import type { T2Params } from "../src/index.ts";
import { NO_CONTEXT, applyInPlace, evaluate, leafValue, outcomeKey, publicModel, searchTurn, simIn } from "../src/index.ts";

type Came = { readonly chance: number; readonly state: GameState; readonly over: number | null };

const fightOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc;
};

/** Where `move` can lead, one for each kind of card it can draw. A pile drawn empty is shuffled as this state has it. */
export function after(game: Game, s: GameState, move: Action, p: T2Params): Came[] {
  const made = (from: GameState, chance: number): Came => {
    const es = simIn(game, cloneState(from));
    applyInPlace(es, move);
    return { chance, state: es.state, over: es.enc.outcome === null ? null : evaluate(es, p.weights) };
  };
  const one = made(s, 1);
  const unseen = fightOf(s).piles.unseen;
  if (one.over !== null || unseen.length === 0) return [one];
  const stayed = new Set(fightOf(one.state).piles.unseen);
  const place = unseen.findIndex((u) => !stayed.has(u));
  if (place < 0) return [one];
  const kinds = new Map<string, number[]>();
  unseen.forEach((u, i) => {
    const kind = s.run.deck[u]!.card;
    kinds.set(kind, [...(kinds.get(kind) ?? []), i]);
  });
  return [...kinds.values()].map((at) => {
    const from = cloneState(s);
    const pile = fightOf(from).piles.unseen;
    [pile[place], pile[at[0]!]] = [pile[at[0]!]!, pile[place]!];
    return made(from, at.length / unseen.length);
  });
}

const ended = (game: Game, s: GameState, p: T2Params): number => leafValue(game, s, p.weights, { steps: 0 }, false, { ...NO_CONTEXT, dues: [] }, 40, true).value;
const mean = (came: readonly Came[], worth: (s: GameState) => number): number => came.reduce((sum, c) => sum + c.chance * (c.over ?? worth(c.state)), 0);

/** The most any play of the turn comes to: every move at every place, for every card that can come. */
export function bestPlay(game: Game, s: GameState, p: T2Params): number {
  const known = new Map<string, number>();
  const go = (at: GameState): number => {
    const key = outcomeKey(simIn(game, at));
    const had = known.get(key);
    if (had !== undefined) return had;
    const moves = legalActions(game, at).filter((l) => l.action.t !== "endTurn");
    const best = Math.max(ended(game, at, p), ...moves.map((l) => mean(after(game, at, l.action, p), go)));
    known.set(key, best);
    return best;
  };
  return go(s);
}

/** What the turn comes to as the search plays it, searching again after each draw. */
export function searchPlay(game: Game, s: GameState, p: T2Params): number {
  const { plays, chance } = searchTurn(game, publicModel(game, s).sample(0), p, { steps: 0, ...(p.maxSteps === undefined ? {} : { cap: p.maxSteps }) }).plans[0]!;
  const go = (at: GameState, i: number): number => {
    const move = plays[i];
    if (move === undefined) return chance ? searchPlay(game, at, p) : ended(game, at, p);
    return mean(after(game, at, move, p), (next) => go(next, i + 1));
  };
  return go(s, 0);
}

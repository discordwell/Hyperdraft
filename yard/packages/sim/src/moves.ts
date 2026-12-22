// The moves of a turn: a card of the hand played (at a foe, in the way the defining module plays it) and a module's own
// act. Every player, count and reader takes them from here, so a game whose modules state ways of playing or acts (core
// mechanic.ts Plays, Acts) is searched, counted and told like any other. model.ts `applyInPlace` makes one.

import type { Action, EncounterState, EncSim, Game } from "@yard/core";
import { actionKey, defOf, mechActName, mechActs, mechPlayName, modulesOf, playActionsOf, turnProblem } from "@yard/core";

/** A move of the player's turn. Outside a fight a `mech` action is a module's own screen, and no move. */
export type TurnMove = Extract<Action, { readonly t: "play" | "mech" }>;

export const isMove = (a: Action): a is TurnMove => a.t === "play" || a.t === "mech";

/** Whether two moves are the same: the same card at the same foe in the same way, or the same act. */
export const sameMove = (a: Action, b: Action): boolean => actionKey(a) === actionKey(b);

/**
 * Whether the game's modules list moves of their own: ways of playing a card, or acts. Acts that count as plays (core
 * Acts `play`) are among core's own plays, and a game with no others is searched as it was.
 */
export const listsMoves = (game: Game): boolean => modulesOf(game).some((m) => m.plays !== undefined || (m.acts !== undefined && m.acts.play !== true));

/** A move with its place on its menu: 0 for the likeliest way of playing its card. */
export type RankedMove = { readonly move: TurnMove; readonly rank: number };

/**
 * Every move listed now, the likeliest first: each card's first way in hand order, then each card's second, and so on. A
 * menu's order is its module's word on what is likely. The acts come in with the cards, as many to a round as there are
 * cards to play. In a game whose modules list none, the plays in hand order then foe order, as core lists them.
 */
export function rankedMoves(es: EncSim): RankedMove[] {
  const plays = playActionsOf(es) as TurnMove[];
  if (!listsMoves(es.game)) return plays.map((move) => ({ move, rank: 0 }));
  const ways = es.game.rules.mechanics.defining.plays !== undefined;
  const placed = new Map<number, number>();
  const out = plays.map((move): RankedMove => {
    if (!ways || move.t !== "play") return { move, rank: 0 };
    const rank = placed.get(move.card) ?? 0;
    placed.set(move.card, rank + 1);
    return { move, rank };
  });
  const round = Math.max(1, new Set(plays.map((p) => (p.t === "play" ? p.card : 0))).size);
  mechActs(es, "rest").forEach((move, i) => out.push({ move, rank: Math.floor(i / round) }));
  return out.sort((a, b) => a.rank - b.rank);
}

/** `rankedMoves`, the moves alone. */
export const turnMoves = (es: EncSim): TurnMove[] => rankedMoves(es).map((m) => m.move);

/**
 * Whether this move, found on one sample or listed in another order, can be made here: the module's own word where it has
 * the say, listed or not, else whether core lists it.
 */
export function canMake(es: EncSim, move: Action): boolean {
  if (es.enc.outcome !== null || es.enc.pending !== null) return false;
  if (move.t === "mech" || es.game.rules.mechanics.defining.plays !== undefined) return turnProblem(es, move) === null;
  return playActionsOf(es).some((a) => sameMove(a, move));
}

/** Whether nothing is done yet this turn: no card played and no act done. */
export const nothingDone = (enc: EncounterState): boolean => enc.turnState.played === 0 && (enc.turnState.acts ?? 0) === 0;

/** A move in words: the card's name, and the way its module plays it ("Jab on the bosun"); an act as its module names it. */
export function moveWords(es: EncSim, move: TurnMove): string {
  if (move.t === "mech") return mechActName(es, move.id, move.payload);
  const card = es.run.deck[move.card] === undefined ? `#${move.card}` : defOf(es.game, es.run, move.card).name;
  const way = mechPlayName(es, move.card, { target: move.target, how: move.how ?? "" });
  return way === "" ? card : `${card} ${way}`;
}

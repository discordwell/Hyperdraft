// The moves of a turn: a card of the hand played (at a foe, in the way the defining module plays it) and a module's own
// act. Every player, count and reader takes them from here, so a game whose modules state ways of playing or acts (core
// mechanic.ts Plays, Acts) is searched, counted and told like any other. model.ts `applyInPlace` makes one.

import type { Action, EncounterState, EncSim, Game } from "@yard/core";
import { actionKey, defOf, mechActName, mechActs, mechPlayName, playActionsOf, turnProblem } from "@yard/core";

/** A move of the player's turn. Outside a fight a `mech` action is a module's own screen, and no move. */
export type TurnMove = Extract<Action, { readonly t: "play" | "mech" }>;

export const isMove = (a: Action): a is TurnMove => a.t === "play" || a.t === "mech";

/** Whether two moves are the same: the same card at the same foe in the same way, or the same act. */
export const sameMove = (a: Action, b: Action): boolean => actionKey(a) === actionKey(b);

/**
 * Whether the game's turn is made of moves of its own: its defining module states ways of playing a card. A game that
 * lists acts and no such ways (Last Train) keeps the narrower search, which makes its acts beside the plays.
 */
export const listsMoves = (game: Game): boolean => game.rules.mechanics.defining.plays !== undefined;

/** A move with its place on its menu: 0 for the likeliest way of playing its card. */
export type RankedMove = { readonly move: TurnMove; readonly rank: number };

/**
 * Every move listed now, the likeliest first: each card's first way in hand order, then each card's second, and so on. A
 * menu's order is its module's word on what is likely. The acts come in with the cards, as many to a round as there are
 * cards to play. In a game whose module states no ways, the plays in hand order then foe order, as core lists them, and
 * after them the acts.
 *
 * Regression (2026-12-24): there the acts were left out, so no player ever set Last Train's sight or moved a carriage, and a
 * count said of a card that lets her move them that its coupled side was worth nothing.
 */
export function rankedMoves(es: EncSim): RankedMove[] {
  const plays = playActionsOf(es) as TurnMove[];
  if (!listsMoves(es.game)) return [...plays, ...mechActs(es, "rest")].map((move) => ({ move, rank: 0 }));
  const placed = new Map<number, number>();
  const out = plays.map((move): RankedMove => {
    if (move.t !== "play") return { move, rank: 0 };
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

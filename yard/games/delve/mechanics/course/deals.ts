// The rules of the deals (deals/; packages/core/src/deals.ts) that are more than the numbers and lists a deal's file
// sets. Each is asked where the course already does the thing it changes, and changes nothing in a run that plays under
// another deal or none.

import type { CardUid, EncSim, Game } from "../../../../packages/core/src/index.ts";
import { playsDeal, raiseTier } from "../../../../packages/core/src/index.ts";
import type { CourseState, Laid } from "../types.ts";

// ---------------------------------------------------------------------------
// Double or Nothing: twice the course and twice the tools, and no edge touches another.

/** Whether no edge can touch another edge in a row (row.ts `RowView.edgesApart`). */
export const edgesApart = (game: Game): boolean => playsDeal(game, "double-or-nothing");

// ---------------------------------------------------------------------------
// Borrow What You Like: the King lends one of every rare card. One laid goes back as the fight is won, and the card laid
// after it gains a tier for good.

/** Whether the card is one the King lent this run: under the deal, every rare card is. */
export const isLent = (game: Game, card: string): boolean => playsDeal(game, "borrow-what-you-like") && game.content.cards[card as never]?.rarity === "rare";

/**
 * The cards of the row a lent card raises: the next to its right, once for each lent card in a fight, and never past
 * the metal of the act's own seam, as a raise of Keld's for nothing goes (forge.ts). A lent card after a lent card
 * wastes it, and so does one with nothing after it.
 */
export function raisedByRow(es: EncSim, c: CourseState, row: readonly Laid[], metal: number): number[] {
  const cardOf = (l: Laid) => es.run.deck[l.uid as CardUid]!;
  return row.flatMap((l, i) => {
    const next = row[i + 1];
    if (next === undefined || !isLent(es.game, cardOf(l).card) || c.lent?.includes(l.uid) === true) return [];
    return isLent(es.game, cardOf(next).card) || cardOf(next).tier >= metal ? [] : [next.uid];
  });
}

/**
 * As the Work starts: each card laid after a lent one is raised, so it fires at its new tier, and the lent ones are
 * marked to go back. Hands back the cards raised.
 */
export function layLent(es: EncSim, c: CourseState, row: readonly Laid[], metal: number): readonly number[] {
  const raised = raisedByRow(es, c, row, metal);
  for (const uid of raised) raiseTier(es, uid as CardUid);
  for (const l of row) markLent(es, c, l.uid);
  return raised;
}

/** A lent card laid, or fired from the hand, goes back once the fight is won. */
export function markLent(es: EncSim, c: CourseState, uid: number): void {
  const card = es.run.deck[uid as CardUid];
  if (card === undefined || !isLent(es.game, card.card) || c.lent?.includes(uid) === true) return;
  c.lent = [...(c.lent ?? []), uid];
}

/** As a won fight closes: the lent cards he laid leave the deck. Hands back how many. */
export function returnLent(es: EncSim, c: CourseState): number {
  const back = (c.lent ?? []).filter((uid) => es.run.deck[uid as CardUid] !== undefined);
  for (const uid of back) {
    delete es.run.deck[uid as CardUid];
    es.log.emit({ e: "cardRemoved", card: uid as CardUid });
  }
  return back.length;
}

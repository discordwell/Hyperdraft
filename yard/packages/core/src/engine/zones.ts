// Card zones: drawing, shuffling, discarding, the hand cap (rules 8, 14,
// 16-20, 25, 63, 88-89, 144). Unit: drink, scry and pairs (U4).

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState } from "../state.ts";
import type { Zone } from "../events.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 95's first step: every deck card into the draw pile by shuffle 1
 * (rngKeys.shuffle(enc.key, 1), forced orders honoured). Window empty.
 */
export function formDrawPile(es: EncSim): void {
  notImplemented("formDrawPile");
}

/**
 * Draws up to n cards one at a time to the right end of the hand (rule 14):
 * front of the window first (rule 88); an empty draw pile shuffles the discard
 * pile in (rule 19) unless it is empty too, which ends the draw (rule 20); a
 * full hand ends the draw and leaves the card on top (rule 18). After each
 * card: pairs.checkPairOnDraw, then `cardDrawn` triggers. Returns cards drawn.
 */
export function drawCards(es: EncSim, n: number): number {
  return notImplemented("drawCards");
}

/** Rule 19: the discard pile becomes the unseen draw pile in rolled order; the window is empty then. */
export function shuffleDiscardIntoDraw(es: EncSim): void {
  notImplemented("shuffleDiscardIntoDraw");
}

/** Takes a card out of the hand (rule 16 / 25). Throws if it is not there. */
export function removeFromHand(es: EncSim, uid: CardUid): void {
  notImplemented("removeFromHand");
}

/** Puts a card on the discard pile from wherever it is. */
export function toDiscard(es: EncSim, uid: CardUid): void {
  notImplemented("toDiscard");
}

/** Rule 89: on top of the draw pile, joining the front of the window. */
export function toDrawTop(es: EncSim, uid: CardUid): void {
  notImplemented("toDrawTop");
}

/** Rule 144: to the right end of the hand, or the discard pile if the hand is full. */
export function toHandOrDiscard(es: EncSim, uid: CardUid): void {
  notImplemented("toHandOrDiscard");
}

/** Rule 21's "the rest of your hand is discarded except Pocket cards" (rule 8). */
export function discardHandAtEndOfTurn(es: EncSim): void {
  notImplemented("discardHandAtEndOfTurn");
}

/** Where a card is now. */
export function zoneOf(enc: EncounterState, uid: CardUid): Zone {
  return notImplemented("zoneOf");
}

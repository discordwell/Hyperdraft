// Pairs (rules 91-94). Unit: drink, scry and pairs (U4).

import type { CardUid } from "../ids.ts";
import type { CardSymbol } from "../symbols.ts";
import type { EncSim } from "../rules.ts";
import { notImplemented } from "../todo.ts";

/** Rule 92: a wild shares with any card that has a symbol; a card with no symbols shares none. */
export function sharesSymbol(a: readonly CardSymbol[], b: readonly CardSymbol[]): boolean {
  return notImplemented("sharesSymbol");
}

/**
 * Rule 91, for the card just drawn to `handIndex` (the right end): if it shares
 * a symbol with the card to its left (triggers.effectiveSymbols), both become
 * Paired; emits `paired`; fires `cardDrawnPaired` for the drawn card if it
 * became Paired. Called by drawCards before the `cardDrawn` hook.
 */
export function checkPairOnDraw(es: EncSim, handIndex: number): void {
  notImplemented("checkPairOnDraw");
}

/** Master Plan's setPaired: makes a card in hand Paired and fires `cardDrawnPaired` if it was not already. */
export function makePaired(es: EncSim, uid: CardUid): void {
  notImplemented("makePaired");
}

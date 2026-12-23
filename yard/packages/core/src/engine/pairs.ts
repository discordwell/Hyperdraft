// Pairs (rules 91-94). Unit: drink, scry and pairs (U4).
// Rule 94 ("Paired:" text) is the interpreter's `paired` condition, read from
// EffectCtx.paired as the card left the hand.

import type { CardUid } from "../ids.ts";
import type { Condition, Count, StaticMod, Trigger } from "../ops.ts";
import type { CardSymbol } from "../symbols.ts";
import type { EncSim } from "../rules.ts";
import { effectiveSymbols, fireHook } from "./triggers.ts";

/** Everything a rule can be written with that asks whether a card is Paired, as it stands in the content's data. */
const ASKS: readonly string[] = [
  { cond: "paired" } satisfies Condition,
  { count: "pairedInHand" } satisfies Count,
  { on: "cardDrawnPaired" } satisfies Pick<Trigger, "on">,
  { on: "pairedPlayed" } satisfies Pick<Trigger, "on">,
  { which: "paired" } satisfies Pick<Extract<StaticMod, { readonly mod: "endOfTurnKeep" }>, "which">,
].map((x) => JSON.stringify(x).slice(1, -1));

const asked = new WeakMap<object, boolean>();

/**
 * Whether a card's face or a relic, as the content defines it, does anything by a card's being Paired. One that makes cards
 * Paired and does nothing by it does not count.
 */
export function readsPaired(def: object): boolean {
  let known = asked.get(def);
  if (known === undefined) {
    const data = JSON.stringify(def);
    asked.set(def, (known = ASKS.some((x) => data.includes(x))));
  }
  return known;
}

/** Rule 92: a wild shares with any card that has a symbol; a card with no symbols shares none. */
export function sharesSymbol(a: readonly CardSymbol[], b: readonly CardSymbol[]): boolean {
  if (a.length === 0 || b.length === 0) return false;
  if (a.includes("wild") || b.includes("wild")) return true;
  return a.some((s) => b.includes(s));
}

/**
 * Rule 91, for the card just drawn to `handIndex` (the right end): if it shares
 * a symbol with the card to its left (triggers.effectiveSymbols), both become
 * Paired; emits `paired`; fires `cardDrawnPaired` for the drawn card if it
 * became Paired. Called by drawCards before the `cardDrawn` hook.
 */
export function checkPairOnDraw(es: EncSim, handIndex: number): void {
  if (es.game.content.tuning.pairs === false) return; // Fork 8's alternative
  const hand = es.enc.piles.hand;
  const left = hand[handIndex - 1];
  const drawn = hand[handIndex];
  if (left === undefined || drawn === undefined) return;
  if (!sharesSymbol(effectiveSymbols(es, left.uid), effectiveSymbols(es, drawn.uid))) return;
  left.paired = true;
  drawn.paired = true;
  es.log.emit({ e: "paired", cards: [left.uid, drawn.uid] });
  // DESIGN.md section 5, choice 2: the hook is for the drawn card, not its left neighbour.
  fireHook(es, { on: "cardDrawnPaired", card: drawn.uid });
}

/** Master Plan's setPaired: makes a card in hand Paired and fires `cardDrawnPaired` if it was not already. */
export function makePaired(es: EncSim, uid: CardUid): void {
  if (es.game.content.tuning.pairs === false) return; // Fork 8's alternative
  const card = es.enc.piles.hand.find((h) => h.uid === uid);
  // Rule 93: Paired lives only in the hand, so a card that has left it is not made Paired.
  if (card === undefined || card.paired) return;
  card.paired = true;
  es.log.emit({ e: "paired", cards: [uid] });
  fireHook(es, { on: "cardDrawnPaired", card: uid });
}

// The antimemetic field (A4 r3, the integrator, 2026-12-21; LN698, LN701, LN741): one rule with two strengths, read off a
// thing's data (types.ts `ThingData.field`). While a thing with a field stands on the board (loose or in the open cage,
// not yet shut in), every `field`-th card he plays in a turn discards one card from his hand at random once the card is
// done: SCP-3125's part at 1, every card (LN698), and the Grey Man at 2, every second card (LN701).
//
// The count is the turn's: the cards played this turn, the card being done among them (core `turnState.played` counts
// the cards whose play has finished). So the first card of a turn never discards under the Grey Man and the second
// always does, and no number of his has to be kept on the screen to know which card it will be (LN172). It runs as a
// card is done, at its `loud` (every card's last operation, cage.check), after the noise, the run-in and a door the card
// shut: a door that shuts the field's thing in ends the field before its card's turn to discard comes.
//
// The pick is a roll of its own (core `rngKeys.handPick`), one per card of the hand by its uid (core `rollFrom`), so the
// hand's order never moves it, and an example can state it.
//
// 2026-12-22 (the coordinator): a card SCP-3125's part takes gives him Block (`ThingData.fieldBlock`), so playing a card
// into the field is a choice and not only a price.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { addBlock, emitMech, rngKeys, rollFrom, toDiscard } from "../../../../packages/core/src/index.ts";
import { CAGE } from "../types.ts";
import { thingDataOf } from "./data.ts";
import { fieldLine } from "./field-words.ts";
import { cardSaid } from "./named.ts";

/** A field on the board: the thing that has it, the cards played in a turn to each card it discards, and the Block each is worth to him. */
type Field = { readonly every: number; readonly uid: number; readonly block: number };

/** The strongest field on the board now: the fewest cards played in a turn to each card it discards; null where none stands. */
function fieldOn(es: EncSim): Field | null {
  let on: Field | null = null;
  for (const e of es.enc.enemies) {
    const d = thingDataOf(es.game, e.enemy);
    if (d?.field !== undefined && (on === null || d.field < on.every)) on = { every: d.field, uid: e.uid as number, block: d.fieldBlock ?? 0 };
  }
  return on;
}

/** How often the strongest field on the board now takes a card (`fieldOn`); null where none stands. */
export const fieldNow = (es: EncSim): number | null => fieldOn(es)?.every ?? null;

/**
 * The thing whose field takes his cards, by its uid, and whether it takes one as the next card he plays is done: that
 * card's place in the turn is one of the field's, and the hand holds a card beside it (2026-12-22); and the Block a card
 * it takes is worth to him. Null with no field.
 */
export function fieldAhead(es: EncSim): { readonly by: number; readonly next: boolean; readonly block: number } | null {
  const on = fieldOn(es);
  return on === null ? null : { by: on.uid, block: on.block, next: (es.enc.turnState.played + 1) % on.every === 0 && es.enc.piles.hand.length > 1 };
}

/**
 * The hand card the field discards as the `place`-th card of this turn is done: the card of the lowest roll (core
 * `rollFrom`), or, where an example states the roll, that place in the hand by uid.
 */
export function fieldPick(es: EncSim, place: number): CardUid | null {
  const hand = es.enc.piles.hand.map((h) => h.uid).sort((a, b) => a - b);
  return rollFrom(es.run, rngKeys.handPick(es.enc.key, es.enc.turn, place), hand, String) ?? null;
}

/** As a card is done: under a field of k, the k-th, 2k-th, ... card played this turn discards one card from his hand at random. The card, or null for none. */
export function fieldAfterCard(es: EncSim): CardUid | null {
  if (es.enc.outcome !== null) return null;
  const on = fieldOn(es);
  if (on === null) return null;
  const place = es.enc.turnState.played + 1;
  if (place % on.every !== 0) return null;
  const pick = fieldPick(es, place);
  if (pick === null) return null;
  const name = cardSaid(es, pick);
  toDiscard(es, pick);
  emitMech(es, CAGE, "field", 1, () => fieldLine(name), { card: pick });
  if (on.block > 0) addBlock(es, { unit: "player" }, on.block);
  return pick;
}

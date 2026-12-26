// The antimemetic field (A4 r3, the integrator, 2026-12-21; LN698, LN701, LN741): one rule with two strengths, read off a
// thing's data (types.ts `ThingData.field`). While a thing with a field stands on the board (loose or in the open cage,
// not yet shut in), every `field`-th card he plays in a turn discards one card from his hand at random once the card is
// done: SCP-3125 in its first fight at 1, every card (LN698), and the Grey Man at 2, every second card (LN701).
//
// In SCP-3125's second fight (2026-12-25, as asked, BRIEF 5.168) the field is the room's and on nobody who stands in it
// (gate.ts `roomsField`): each card takes two, and Beast Mode draws as many in their place (beast-mode.ts): what is taken is
// taken first, then the others are drawn, the pile shuffled anew where it is empty.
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
// 2026-12-22 (the coordinator): a card SCP-3125 takes gives him Block (`ThingData.fieldBlock`), so playing a card
// into the field is a choice and not only a price.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { addBlock, emitMech, faceNow, rngKeys, rollFrom, toDiscard } from "../../../../packages/core/src/index.ts";
import type { CageState } from "../types.ts";
import { CAGE } from "../types.ts";
import { beastMode } from "./beast-mode.ts";
import { thingDataOf } from "./data.ts";
import { fieldLine } from "./field-words.ts";
import { roomsField } from "./gate.ts";
import { DRAWING } from "./kind.ts";
import { cardSaid } from "./named.ts";
import { cagePort } from "./port.ts";

/** A field: the thing that has it, or null where it is the room's; the cards played in a turn to each time it takes; how many it takes then; and the Block each is worth to him. */
type Field = { readonly every: number; readonly takes: number; readonly uid: number | null; readonly block: number };

/** The strongest field on him now: the room's, else the one that takes after the fewest cards played in a turn; null where none stands. */
function fieldOn(es: EncSim): Field | null {
  const room = roomsField(es);
  if (room !== null) return { every: 1, takes: room.takes, uid: null, block: room.block };
  let on: Field | null = null;
  for (const e of es.enc.enemies) {
    const d = thingDataOf(es.game, e.enemy);
    if (d?.field !== undefined && (on === null || d.field < on.every)) on = { every: d.field, takes: 1, uid: e.uid as number, block: d.fieldBlock ?? 0 };
  }
  return on;
}

/** Whether a field takes his cards now. */
export const fieldStands = (es: EncSim): boolean => fieldOn(es) !== null;

/** Whether what a foe takes from his hand is drawn anew. */
const drawsAnew = (es: EncSim): boolean => beastMode((es.enc.mech?.[CAGE] as unknown as CageState | undefined) ?? null);

/**
 * The field as the page shows it: whose it is by its uid (null: the room's), how many cards it takes at a time, how many it
 * takes as the next card he plays is done (none where that card's place in the turn is not one of the field's, and never
 * more than the hand holds beside it), how many more where that card brings him one (`drawn`, `onDrawn`), whether he draws as many in their place (`anew`), and the
 * Block each is worth to him.
 */
export type FieldAhead = { readonly by: number | null; readonly takes: number; readonly next: number; readonly drawn: number; readonly anew: boolean; readonly block: number };
export function fieldAhead(es: EncSim): FieldAhead | null {
  const on = fieldOn(es);
  if (on === null) return null;
  const next = (es.enc.turnState.played + 1) % on.every === 0 ? Math.min(on.takes, Math.max(0, es.enc.piles.hand.length - 1)) : 0;
  return { by: on.uid, takes: on.takes, next, drawn: onDrawn(es, on), anew: drawsAnew(es), block: on.block };
}

/** The card operations that put a card in his hand: a draw, and Free Samples' pick. */
const BRINGS: ReadonlySet<string> = new Set([...DRAWING, "pickNew", "pickNewBetter"]);

/**
 * How many cards more than `FieldAhead.next` it takes where the next card he plays brings him one: it takes once that card is done, so out of what
 * it brought as well. 0 where the hand holds enough beside the card, and where none in it brings any. Regression (2026-12-26): New Plan alone in
 * the hand was said to cost no other card, and the field took the one it drew.
 */
function onDrawn(es: EncSim, on: Field): number {
  if ((es.enc.turnState.played + 1) % on.every !== 0) return 0;
  const { hand } = es.enc.piles;
  return hand.some((c) => faceNow(es, c.uid)?.effect.some((o) => o.op === "draw" || (o.op === "mech" && BRINGS.has(o.ev))) === true) ? Math.max(0, on.takes - (hand.length - 1)) : 0;
}

/**
 * The hand card the field discards as the `place`-th card of this turn is done: the card of the lowest roll (core
 * `rollFrom`), or, where an example states the roll, that place in the hand by uid.
 */
export function fieldPick(es: EncSim, place: number): CardUid | null {
  const hand = es.enc.piles.hand.map((h) => h.uid).sort((a, b) => a - b);
  return rollFrom(es.run, rngKeys.handPick(es.enc.key, es.enc.turn, place), hand, String) ?? null;
}

/** As a card is done: under a field of k, the k-th, 2k-th, ... card played this turn discards cards from his hand at random, and with Beast Mode as many are drawn then. The cards it took. */
export function fieldAfterCard(es: EncSim): readonly CardUid[] {
  const on = es.enc.outcome === null ? fieldOn(es) : null, place = es.enc.turnState.played + 1;
  if (on === null || place % on.every !== 0) return [];
  const taken: CardUid[] = [];
  while (taken.length < on.takes) {
    const pick = fieldPick(es, place);
    if (pick === null) break;
    const name = cardSaid(es, pick);
    toDiscard(es, pick);
    taken.push(pick);
    emitMech(es, CAGE, "field", 1, () => fieldLine(name), { card: pick });
    if (on.block > 0) addBlock(es, { unit: "player" }, on.block);
  }
  if (taken.length > 0 && drawsAnew(es)) {
    const port = cagePort(es, null);
    port.emit("replaced", taken.length);
    port.replace(taken.length);
  }
  return taken;
}

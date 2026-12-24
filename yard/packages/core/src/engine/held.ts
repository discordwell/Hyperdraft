// A card that does something if you still hold it (docs/yard/four-dollars/fights.md, part 11, dealt cards; content
// CardFace `held`): as your turn ends, once the pitched cards have gone, each such card left in your hand is used up and
// its `held` text happens, in hand order. One that is played or pitched is used up as well, so it never comes round again.
// Unit: engine (U1).

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import { drive, runEffect } from "./interpreter.ts";
import { isFavor, spendFavor } from "./favors.ts";
import { faceOf } from "./lookup.ts";
import { toDiscard, toExhausted } from "./zones.ts";

const heldOf = (es: EncSim, uid: CardUid) => faceOf(es.game, es.run, uid)?.held;

/** Where a card goes once it is pitched: to the discard pile, out of the fight for one that will not keep or can be handed over once, and out of the run for whoever owed you one. */
export function putAway(es: EncSim, uid: CardUid): void {
  if (isFavor(es.run, uid)) spendFavor(es, uid);
  else if (heldOf(es, uid) === undefined && faceOf(es.game, es.run, uid)?.once !== true) toDiscard(es, uid);
  else toExhausted(es, uid);
}

/** `goesOff`: told each one as its text happens. */
export function runHeld(es: EncSim, goesOff?: (card: CardUid) => void): void {
  for (const h of [...es.enc.piles.hand]) {
    const held = heldOf(es, h.uid);
    if (held === undefined) continue;
    toExhausted(es, h.uid);
    if (held.length === 0) continue;
    goesOff?.(h.uid);
    runEffect(es, held, { source: { src: "card", card: h.uid, attack: false }, target: null, subject: { subj: "card", uid: h.uid }, paired: h.paired }, null);
    drive(es);
    if (es.enc.outcome !== null) return;
  }
}

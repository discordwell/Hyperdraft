// What a card that costs nothing brings down on you, in the rooms on Hard where nobody gives anything away (act2/two-sides.ts,
// act3/boxed.ts). A favor somebody owes you is no card, and spending a card is not playing it.

import type { CardUid, EncSim } from "@yard/core";
import { dealHit, faceOf, isFavor, playCost } from "@yard/core";

/** A card's play is done: with a cost of 0 on it, it hits you for so much. */
export function chargeForNothing(es: EncSim, card: CardUid, hits: number | undefined): void {
  if (hits === undefined || isFavor(es.run, card)) return;
  const face = faceOf(es.game, es.run, card);
  if (face !== null && playCost(es, card, face) === 0) dealHit(es, { src: "case" }, null, { unit: "player" }, hits, true);
}

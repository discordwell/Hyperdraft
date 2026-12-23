// A stand-in for the parts of engine/zones.ts (unit U4) the engine calls:
// forming the draw pile, drawing from its top, and discarding the hand. No
// pairs, shuffles or hand cap; those are U4's and tested there.

import type { EncSim } from "../../../src/rules.ts";
import type { CardUid } from "../../../src/ids.ts";

export function formDrawPile(es: EncSim): void {
  const order = Object.values(es.run.deck).map((c) => c.uid);
  es.enc.shuffles = 1;
  es.enc.piles.window = [];
  es.enc.piles.unseen = order;
  es.log.emit({ e: "shuffled", from: "deck", order });
}

export function drawCards(es: EncSim, n: number): number {
  const piles = es.enc.piles;
  let drawn = 0;
  while (drawn < n) {
    const fromWindow = piles.window.length > 0;
    const uid = fromWindow ? piles.window.shift() : piles.unseen.shift();
    if (uid === undefined) break;
    piles.hand.push({ uid, paired: false });
    es.log.emit({ e: "cardMoved", card: uid, from: fromWindow ? "window" : "unseen", to: "hand", index: piles.hand.length - 1 });
    drawn += 1;
  }
  return drawn;
}

export function discardHandAtEndOfTurn(es: EncSim): void {
  const piles = es.enc.piles;
  for (const { uid } of piles.hand.splice(0)) {
    piles.discard.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "hand", to: "discard", index: piles.discard.length - 1 });
  }
}

/** Rule 16: the played card leaves the hand for `resolving`. */
export function removeFromHand(es: EncSim, uid: CardUid): void {
  const piles = es.enc.piles;
  piles.hand = piles.hand.filter((h) => h.uid !== uid);
  piles.resolving = uid;
  es.log.emit({ e: "cardMoved", card: uid, from: "hand", to: "resolving", index: 0 });
}

/** A card the play itself used up (engine/zones.ts `useUp`): read as the real one reads it. */
export const usedUpAsPlayed = (es: EncSim, uid: CardUid): boolean => es.enc.turnState.usedUp?.includes(uid) === true;

/** Cards face up are the zones' own business (no case here has any). */
export const turnUp = (): void => {};

/** One more card Exhausted this turn: counted as the real one counts it. */
export function noteExhausted(es: EncSim): void {
  es.enc.turnState.exhausted = (es.enc.turnState.exhausted ?? 0) + 1;
}

// The cards a fight makes: Fireflies and Shadows, here for one fight and gone after it. The lantern's rules (wick.ts) and
// the foes' (foes.ts) both make them.

import type { CardId, CardUid, EncSim } from "../../../packages/core/src/index.ts";
import { cardId, createCard, gainPlace, toHandOrDiscard } from "../../../packages/core/src/index.ts";

const FIREFLY: CardId = cardId("moth_firefly"), SHADOW: CardId = cardId("moth_shadow");

export function make(es: EncSim, name: "firefly" | "shadow", put: (uid: CardUid) => void): void {
  const def = name === "firefly" ? FIREFLY : SHADOW;
  const uid = createCard(es.run, def, 0, "encounter", gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def, tier: 0, lifetime: "encounter" });
  put(uid);
}

/** A Firefly in the hand, where it has room for one. Where it has none the page is told so: two of them came to nothing without a word (filmed 2026-12-24). */
export function giveFirefly(es: EncSim): void {
  if (es.enc.piles.hand.length < es.game.content.economy.handCap) make(es, "firefly", (uid) => toHandOrDiscard(es, uid));
  else es.log.emit({ e: "handFull" });
}

export const isFirefly = (es: EncSim, card: CardUid): boolean => es.run.deck[card]?.card === FIREFLY;

import type { CardFaceView } from "@yard/core";
import type { Store } from "./store.ts";

/** A card's face by uid, from the newest observation: the run's deck, then the encounter's piles (a card made this encounter). */
export function faceOf(store: Store, uid: number): CardFaceView | null {
  const s = store.getSnapshot();
  const deck = s.obs?.run.deck.find((c) => c.uid === uid);
  if (deck !== undefined) return deck;
  const enc = s.encounter;
  if (enc === null) return null;
  for (const c of [...enc.hand, ...enc.discard, ...enc.exhausted, ...enc.habits, ...enc.window]) if (c.uid === uid) return c;
  return null;
}

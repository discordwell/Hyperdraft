// A card of yours that somebody holds (docs/yard/four-dollars/fights.md, part 4): out of every pile and face up beside
// him, until he gives it back, goes down or leaves. What comes back comes to your hand, costs nothing and stays there
// until you use it, so it is worth the same whether he drops it in your turn or as it ends.
// Who takes one, and when, is the fight's own rule. Unit: engine (U1).

import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import { defOf, faceOf } from "./lookup.ts";
import { toHandOrDiscard, toTaken } from "./zones.ts";

/** What this one holds of yours, or everybody with no one named, in the order taken. */
export const heldBy = (es: Pick<EncSim, "enc">, by?: EnemyUid): readonly CardUid[] => (es.enc.taken ?? []).filter((t) => by === undefined || t.by === by).map((t) => t.card);

/** The cards of your hand by what is printed on them, the dearest first and of two alike the one further left. Junk is no use to anybody, and what you have just got back you hold on to. */
export function dearestFirst(es: EncSim): CardUid[] {
  const cost = (uid: CardUid): number => faceOf(es.game, es.run, uid)?.cost ?? 0;
  return es.enc.piles.hand.filter((h) => h.free !== true).map((h) => h.uid).filter((uid) => defOf(es.game, es.run, uid).type !== "junk").sort((a, b) => cost(b) - cost(a));
}

/** He takes this card, from wherever it is. */
export function takeCard(es: EncSim, card: CardUid, by: EnemyUid): void {
  toTaken(es, card, by);
}

/** What he holds comes back to your hand, or what everybody holds with no one named: free, and there until you use it. */
export function giveBack(es: EncSim, by?: EnemyUid): void {
  for (const card of heldBy(es, by)) {
    toHandOrDiscard(es, card);
    const back = es.enc.piles.hand.find((h) => h.uid === card);
    if (back !== undefined) back.free = true;
  }
}

// A card of yours that somebody holds (docs/yard/four-dollars/fights.md, part 4): out of every pile and face up beside
// him, until he gives it back, goes down or leaves (or another picks it up there, `FoeRules.heir`). What comes back comes to your hand, costs nothing and stays there
// until you use it, so it is worth the same whether he drops it in your turn or as it ends.
// Who takes one, and when, is the fight's own rule. Unit: engine (U1).

import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import { defOf, faceOf } from "./lookup.ts";
import { toHandOrDiscard, toTaken } from "./zones.ts";

/** What this one holds of yours, or everybody with no one named, in the order taken. */
export const heldBy = (es: Pick<EncSim, "enc">, by?: EnemyUid): readonly CardUid[] => (es.enc.taken ?? []).filter((t) => by === undefined || t.by === by).map((t) => t.card);

/** Cards of yours by what is printed on them, the dearest first and of two alike the one named first: your hand's, or `of`. Junk is no use to anybody, and what you have just got back you hold on to. */
export function dearestFirst(es: EncSim, of: readonly CardUid[] = es.enc.piles.hand.filter((h) => h.free !== true).map((h) => h.uid)): CardUid[] {
  const cost = (uid: CardUid): number => faceOf(es.game, es.run, uid)?.cost ?? 0;
  return of.filter((uid) => defOf(es.game, es.run, uid).type !== "junk").sort((a, b) => cost(b) - cost(a));
}

/** He takes this card, from wherever it is; `keeps`: and it leaves the deck as the case closes, if he still has it then. */
export function takeCard(es: EncSim, card: CardUid, by: EnemyUid, keeps = false): void {
  toTaken(es, card, by, keeps);
}

/** The cards somebody took to keep, as the case closes: out of the deck for good. */
export function loseKept(es: EncSim): void {
  for (const t of es.enc.taken ?? []) {
    if (t.keeps !== true || es.run.deck[t.card] === undefined) continue;
    delete es.run.deck[t.card];
    es.log.emit({ e: "cardRemoved", card: t.card });
  }
}

/** What he holds comes back to your hand, or what everybody holds with no one named: free, and there until you use it. */
export function giveBack(es: EncSim, by?: EnemyUid): void {
  for (const card of heldBy(es, by)) {
    toHandOrDiscard(es, card);
    const back = es.enc.piles.hand.find((h) => h.uid === card);
    if (back !== undefined) back.free = true;
  }
}

/** What one held of yours another picks up, to keep it if he did. */
export function handOn(es: EncSim, from: EnemyUid, to: EnemyUid): void {
  for (const t of (es.enc.taken ?? []).filter((x) => x.by === from)) toTaken(es, t.card, to, t.keeps);
}

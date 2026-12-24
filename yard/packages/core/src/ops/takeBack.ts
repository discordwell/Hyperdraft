// The `takeBack` operation: what you spent last turn, in your hand again. Unit: operations and text.
// Execute: each of the cards spent last turn (EncounterState.spentLast), in the order spent, goes to the right end of the
// hand from the discard pile or the draw pile and is Paired there; `free`: it costs nothing until it is used. One that is
// in the hand already only becomes Paired; one used up, taken or in play stays where it is, and so does one with no room.
// Text: the cards you spent last turn come back to your hand, Paired. In your hand it names them.

import type { EncSim, OpModule, TextCtx } from "../rules.ts";
import type { CardUid } from "../ids.ts";
import { defOf } from "../engine/lookup.ts";
import { makePaired } from "../engine/pairs.ts";
import { toHandOrDiscard, zoneOf } from "../engine/zones.ts";
import { andList } from "../text/grammar.ts";

/** Those of last turn's cards that can come. */
function coming(es: EncSim): readonly CardUid[] {
  return (es.enc.spentLast ?? []).filter((uid) => es.run.deck[uid] !== undefined && ["discard", "window", "unseen", "hand"].includes(zoneOf(es.enc, uid)));
}

export const takeBack: OpModule<"takeBack"> = {
  execute(op, _ctx, es) {
    const { piles } = es.enc;
    for (const uid of coming(es)) {
      const held = () => piles.hand.find((h) => h.uid === uid);
      if (held() === undefined && piles.hand.length < es.game.content.economy.handCap) toHandOrDiscard(es, uid);
      const card = held();
      if (card === undefined) continue;
      if (op.free === true) card.free = true;
      makePaired(es, uid);
    }
  },
  text(op, tc) {
    const names = namesNow(tc) ?? ["the cards you spent last turn"];
    const one = namesNow(tc)?.length === 1;
    const free = op.free !== true ? "" : one ? ", and costs nothing until you use it" : ", and cost nothing until you use them";
    return `${andList(names)} ${one ? "comes" : "come"} back to your hand, Paired${free}`;
  },
};

/** The names of the cards that would come now, on a card in your hand; null where it is told as a rule. */
function namesNow(tc: TextCtx): readonly string[] | null {
  if (tc.inHand !== true || tc.combat === null || tc.combat.countsUnknown === true) return null;
  const es = tc.combat.es;
  const names = coming(es).map((uid) => defOf(es.game, es.run, uid).name);
  return names.length === 0 ? null : names;
}

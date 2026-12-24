// The `setPaired` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Master Plan: the trigger's subject card (pairs.makePaired).
// Text, for example: each card you draw is Paired (rendered with its cardDrawn trigger)
//
// A card that has left the hand before its trigger runs is not made Paired
// (rule 93: Paired lasts only while the card is in the hand).

import type { OpModule } from "../rules.ts";
import { makePaired } from "../engine/pairs.ts";

export const setPaired: OpModule<"setPaired"> = {
  execute(op, ctx, es) {
    if (op.all === true) {
      for (const uid of es.enc.piles.hand.map((h) => h.uid)) makePaired(es, uid);
      return;
    }
    const subject = ctx.subject;
    if (subject === null || subject.subj !== "card") return;
    if (!es.enc.piles.hand.some((h) => h.uid === subject.uid)) return;
    makePaired(es, subject.uid);
  },
  text(op) {
    return op.all === true ? "every card in your hand is Paired" : "each card you draw is Paired";
  },
};

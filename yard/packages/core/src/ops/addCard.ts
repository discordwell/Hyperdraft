// The `addCard` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 144: a new card (temporary: lifetime encounter) to the hand, or the discard pile if full.
// Text, for example: add a temporary Jab to your hand
//
// The card is added, not drawn, so it does not check pairs (rule 91 is about
// drawing). It comes from no zone, so one `cardGained` event announces it.

import type { OpModule } from "../rules.ts";
import { cardDef, createCard } from "../engine/lookup.ts";
import { article, voiceOf, words } from "../text/grammar.ts";

export const addCard: OpModule<"addCard"> = {
  execute(op, _ctx, es) {
    const lifetime = op.temporary ? "encounter" : "run";
    const uid = createCard(es.run, op.card, op.upgraded, lifetime);
    const piles = es.enc.piles;
    const toHand = piles.hand.length < es.game.content.economy.handCap;
    if (toHand) piles.hand.push({ uid, paired: false });
    else piles.discard.push(uid);
    es.log.emit({ e: "cardGained", card: uid, def: op.card, upgraded: op.upgraded, lifetime, to: toHand ? "hand" : "discard" });
  },
  text(op, tc) {
    const name = cardDef(tc.game.content, op.card).name;
    const card = article(words(op.temporary ? "temporary" : "", op.upgraded ? "upgraded" : "", name));
    return `${voiceOf(tc) === "it" ? "adds" : "add"} ${card} to your hand`;
  },
};

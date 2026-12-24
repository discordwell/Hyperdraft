// The `addCard` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 144: a new card (temporary: lifetime encounter) to the hand, or the discard pile if full.
// Text, for example: add a temporary Jab to your hand
//
// The card is added, not drawn, so it does not check pairs (rule 91 is about
// drawing). `cardGained` puts it in the deck; zones.toHandOrDiscard moves it.

import type { OpModule } from "../rules.ts";
import { kindSaid } from "../engine/label.ts";
import { createCard, gainPlace } from "../engine/lookup.ts";
import { toHandOrDiscard } from "../engine/zones.ts";
import { article, voiceOf, words } from "../text/grammar.ts";

export const addCard: OpModule<"addCard"> = {
  execute(op, _ctx, es) {
    const lifetime = op.temporary ? "encounter" : "run";
    const tier = op.tier ?? (op.upgraded ? 1 : 0);
    const uid = createCard(es.run, op.card, tier, lifetime, gainPlace(es.state));
    es.log.emit({ e: "cardGained", card: uid, def: op.card, tier, lifetime });
    toHandOrDiscard(es, uid);
  },
  text(op, tc) {
    const card = article(words(op.temporary ? "temporary" : "", kindSaid(tc.game, op.card, op.tier ?? (op.upgraded ? 1 : 0))));
    return `${voiceOf(tc) === "it" ? "adds" : "add"} ${card} to your hand`;
  },
};

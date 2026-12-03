// The `addJunk` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 63: a new Junk card (lifetime from its def) to the discard pile or the top of the draw pile.
// Text, for example: shuffle a Bruise into your discard pile
//
// The new card is put straight into its pile and announced with one
// `cardGained` event, since it comes from no zone. On top of the draw pile it
// joins the front of the window (rule 89). Text: "adds a Bruise to your
// discard pile", "puts a Bruise on top of your draw pile".

import type { OpModule } from "../rules.ts";
import type { CardLifetime } from "../state.ts";
import type { JunkCardDef } from "../content.ts";
import { cardDef, createCard } from "../engine/lookup.ts";
import { article, voiceOf } from "../text/grammar.ts";

const LIFETIME: Readonly<Record<JunkCardDef["leaves"], CardLifetime>> = { encounter: "encounter", act: "act", never: "run" };

export const addJunk: OpModule<"addJunk"> = {
  execute(op, _ctx, es) {
    const def = cardDef(es.game.content, op.card);
    if (def.type !== "junk") throw new Error(`addJunk: ${op.card} is not a Junk card`);
    const lifetime = LIFETIME[def.leaves];
    const uid = createCard(es.run, op.card, false, lifetime);
    const piles = es.enc.piles;
    if (op.to === "discard") piles.discard.push(uid);
    else piles.window.unshift(uid);
    es.log.emit({ e: "cardGained", card: uid, def: op.card, upgraded: false, lifetime, to: op.to === "discard" ? "discard" : "window" });
  },
  text(op, tc) {
    const card = article(cardDef(tc.game.content, op.card).name);
    const it = voiceOf(tc) === "it";
    if (op.to === "discard") return `${it ? "adds" : "add"} ${card} to your discard pile`;
    return `${it ? "puts" : "put"} ${card} on top of your draw pile`;
  },
};

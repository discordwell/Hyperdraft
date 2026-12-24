// The `addJunk` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 63: a new Junk card (lifetime from its def) to the discard pile or the top of the draw pile.
// Text, for example: shuffle a Bruise into your discard pile
//
// `cardGained` puts the new card in the deck, and a zone move puts it in its
// pile. On top of the draw pile it joins the front of the window (rule 89). Text: "adds a Bruise to your
// discard pile", "puts a Bruise on top of your draw pile".

import type { OpModule } from "../rules.ts";
import type { CardLifetime } from "../state.ts";
import type { JunkCardDef } from "../content.ts";
import { cardDef, createCard, gainPlace } from "../engine/lookup.ts";
import { toDiscard, toDrawTop } from "../engine/zones.ts";
import { article, voiceOf } from "../text/grammar.ts";

const LIFETIME: Readonly<Record<JunkCardDef["leaves"], CardLifetime>> = { encounter: "encounter", act: "act", never: "run", shop: "run" };

export const addJunk: OpModule<"addJunk"> = {
  execute(op, _ctx, es) {
    const def = cardDef(es.game.content, op.card);
    if (def.type !== "junk") throw new Error(`addJunk: ${op.card} is not a Junk card`);
    // Rule 145 (run-whole.md R7, 2026-12-06): the first act-long Junk an encounter adds stays the act; any later one of it
    // in that encounter is temporary (rule 144), so the act-long load is at most one a case. A card gained in this
    // encounter has an origin under its key (gainPlace).
    const here = `${es.enc.key}/`;
    const again = def.leaves === "act" && Object.values(es.run.deck).some((c) => c.card === op.card && c.lifetime === "act" && String(c.origin).startsWith(here));
    const lifetime = again ? "encounter" : LIFETIME[def.leaves];
    const uid = createCard(es.run, op.card, 0, lifetime, gainPlace(es.state));
    es.log.emit({ e: "cardGained", card: uid, def: op.card, tier: 0, lifetime });
    if (op.to === "discard") toDiscard(es, uid);
    else toDrawTop(es, uid);
  },
  text(op, tc) {
    const card = article(cardDef(tc.game.content, op.card).name);
    const it = voiceOf(tc) === "it";
    if (op.to === "discard") return `${it ? "adds" : "add"} ${card} to your discard pile`;
    return `${it ? "puts" : "put"} ${card} on top of your draw pile`;
  },
};

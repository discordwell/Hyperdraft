// The `comeBack` operation (Jab made better). Unit: operations and text.
// Execute: a card being played goes where the operation says as its play finishes (encounter.finishCardPlay); one that was
// pitched, and lies in the discard pile by then, goes there at once.
// Text: this goes back to your hand; this goes on top of your draw pile

import type { OpModule } from "../rules.ts";
import { toDrawTop, toHandOrDiscard } from "../engine/zones.ts";

export const comeBack: OpModule<"comeBack"> = {
  execute(op, ctx, es) {
    if (ctx.source.src !== "card") return;
    const uid = ctx.source.card;
    if (es.enc.piles.resolving === uid) es.enc.turnState.comesBack = op.to;
    else if (!es.enc.piles.discard.includes(uid)) return;
    else if (op.to === "hand") toHandOrDiscard(es, uid);
    else toDrawTop(es, uid);
  },
  text(op) {
    return op.to === "hand" ? "this goes back to your hand" : "this goes on top of your draw pile";
  },
};

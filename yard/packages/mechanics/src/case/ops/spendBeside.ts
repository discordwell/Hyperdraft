// The `spendBeside` operation (The Old One-Two). Unit: case track.
// Execute: of the cards that lay beside the one being played (state.ts EffectCtx `beside`), the nearest still in your hand
// on each side may be spent now, one of the two or both, one at a time, over the spend limit (spend.ts pitchNow). One you
// could not spend at the turn's end, or of which nothing would come, is not asked for, and with none there nothing is.
// Text: you may spend the card on either side of this, on top of your spend limit

import type { CardUid, EffectCtx, EncSim, OpModule } from "@yard/core";
import { beginModuleChoice } from "@yard/core";
import { spendableCards } from "../module.ts";
import { SPEND_NOW, spendTells } from "../spend.ts";

function besideNow(es: EncSim, beside: NonNullable<EffectCtx["beside"]>): readonly CardUid[] {
  const [can, held] = [spendableCards(es), es.enc.piles.hand.map((h) => h.uid)];
  return [beside.left, beside.right]
    .flatMap((side) => side.filter((uid) => held.includes(uid)).slice(0, 1))
    .filter((uid) => can.includes(uid) && spendTells(es, uid));
}

export const spendBeside: OpModule<"spendBeside"> = {
  execute(op, ctx, es) {
    if (ctx.beside === undefined) return;
    const cards = besideNow(es, ctx.beside);
    if (cards.length > 0) beginModuleChoice(es, { id: "case", ev: SPEND_NOW }, op.sides === "both" ? cards.length : 1, false, cards);
  },
  text(op) {
    return `you may spend the card on ${op.sides === "both" ? "each" : "either"} side of this, on top of your spend limit`;
  },
};

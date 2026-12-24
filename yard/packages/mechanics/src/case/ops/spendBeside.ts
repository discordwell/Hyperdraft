// The `spendBeside` operation (The Old One-Two). Unit: case track.
// Execute: of the cards that lay beside the one being played (state.ts EffectCtx `beside`), the nearest still in your hand
// on its right, or on each side, may be spent now, one at a time, over the spend limit (spend.ts pitchNow). One you could
// not spend at the turn's end is not asked for, and with none there nothing is.
// Text: you may spend the card to the right of this, on top of your spend limit

import type { CardUid, EffectCtx, EncSim, OpModule } from "@yard/core";
import { beginModuleChoice } from "@yard/core";
import { spendableCards } from "../module.ts";
import { SPEND_NOW } from "../spend.ts";

function besideNow(es: EncSim, beside: NonNullable<EffectCtx["beside"]>, sides: "right" | "both"): readonly CardUid[] {
  const [can, held] = [spendableCards(es), es.enc.piles.hand.map((h) => h.uid)];
  return (sides === "both" ? [beside.left, beside.right] : [beside.right])
    .flatMap((side) => side.filter((uid) => held.includes(uid)).slice(0, 1))
    .filter((uid) => can.includes(uid));
}

export const spendBeside: OpModule<"spendBeside"> = {
  execute(op, ctx, es) {
    if (ctx.beside === undefined) return;
    const cards = besideNow(es, ctx.beside, op.sides);
    if (cards.length > 0) beginModuleChoice(es, { id: "case", ev: SPEND_NOW }, cards.length, false, cards);
  },
  text(op) {
    return `you may spend the card ${op.sides === "both" ? "on each side of" : "to the right of"} this, on top of your spend limit`;
  },
};

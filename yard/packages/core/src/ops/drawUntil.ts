// The `drawUntil` operation (Cross-Reference). Unit: operations and text.
// Execute: one card at a time, each with what drawing it sets off, until the hand shows enough different symbols, the hand
// is full or nothing is left to draw.
// Text: draw cards until your hand shows 4 different symbols

import type { OpModule } from "../rules.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { drawCards } from "../engine/zones.ts";

const SHOWN = { base: 0, per: 1, of: { count: "differentSymbols", in: "hand" } } as const;

export const drawUntil: OpModule<"drawUntil"> = {
  execute(op, ctx, es) {
    while (es.enc.outcome === null && evalAmount(es, SHOWN, ctx) < op.symbols && drawCards(es, 1) > 0);
  },
  text(op) {
    return `draw cards until your hand shows ${op.symbols === 5 ? "all 5" : op.symbols} ${op.symbols === 5 ? "" : "different "}symbols`;
  },
  // Regression (a stranger by thumb, 2026-12-28): with two cards laid out to be spent it drew nothing, for a hand that
  // seemed to hold one wild. A card laid out has not left the hand.
  less(op, tc) {
    if (tc.combat === null || tc.combat.countsUnknown === true || tc.inHand !== true || evalAmount(tc.combat.es, SHOWN, tc.combat.ctx) < op.symbols) return null;
    return `Your hand shows ${op.symbols === 5 ? "all 5" : op.symbols} now. A card you've laid out to spend still counts.`;
  },
};

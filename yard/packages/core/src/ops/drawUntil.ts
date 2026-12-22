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
};

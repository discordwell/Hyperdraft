// The `draw` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: zones.drawCards.
// Text, for example: draw 1 card; draw 2 cards

import type { OpModule } from "../rules.ts";
import { drawCards } from "../engine/zones.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";

export const draw: OpModule<"draw"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n <= 0) return;
    const had = new Set(es.enc.piles.hand.map((h) => h.uid));
    drawCards(es, n);
    if (op.free === true) for (const h of es.enc.piles.hand) if (!had.has(h.uid)) h.free = true;
  },
  text(op, tc) {
    if (typeof op.n === "number" && op.n >= tc.game.content.economy.handCap) return "draw until your hand is full";
    const free = op.free !== true ? "" : op.n === 1 ? "that costs nothing and stays in your hand until you use it" : "that cost nothing and stay in your hand until you use them";
    return words("draw", quantity(tc, op.n, (n) => (n === 1 ? "card" : "cards"), { things: true }), free);
  },
};

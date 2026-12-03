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
    if (n > 0) drawCards(es, n);
  },
  text(op, tc) {
    return words("draw", quantity(tc, op.n, (n) => (n === 1 ? "card" : "cards")));
  },
};

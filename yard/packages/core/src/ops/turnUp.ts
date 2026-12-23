// The `turnUp` operation.
// Execute: the next cards of the draw pile lie in your window until it holds n, as if scried and all kept; it shuffles nothing.
// Text, for example: put the next 3 cards in your window

import type { OpModule } from "../rules.ts";
import { turnUp as lie } from "../engine/zones.ts";
import { plural } from "../text/grammar.ts";

export const turnUp: OpModule<"turnUp"> = {
  execute(op, _ctx, es) {
    lie(es, es.enc.piles.window.length + op.n);
  },
  text(op) {
    return `put the next ${op.n === 1 ? "card" : plural(op.n, "card", "cards")} in your window`;
  },
};

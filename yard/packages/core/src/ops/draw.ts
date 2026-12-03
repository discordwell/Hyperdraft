// The `draw` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: zones.drawCards.
// Text, for example: draw 1 card; draw 2 cards

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const draw: OpModule<"draw"> = {
  execute(op, ctx, es) {
    notImplemented("draw.execute");
  },
  text(op, tc) {
    return notImplemented("draw.text");
  },
};

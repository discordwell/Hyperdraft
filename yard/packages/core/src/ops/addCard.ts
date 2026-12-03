// The `addCard` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 144: a new card (temporary: lifetime encounter) to the hand, or the discard pile if full.
// Text, for example: add a temporary Jab to your hand

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const addCard: OpModule<"addCard"> = {
  execute(op, ctx, es) {
    notImplemented("addCard.execute");
  },
  text(op, tc) {
    return notImplemented("addCard.text");
  },
};

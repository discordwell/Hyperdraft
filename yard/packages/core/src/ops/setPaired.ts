// The `setPaired` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Master Plan: the trigger's subject card (pairs.makePaired).
// Text, for example: each card you draw is Paired (rendered with its cardDrawn trigger)

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const setPaired: OpModule<"setPaired"> = {
  execute(op, ctx, es) {
    notImplemented("setPaired.execute");
  },
  text(op, tc) {
    return notImplemented("setPaired.text");
  },
};

// The `swapAction` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 139: adds an ActiveSwap; shown intents of the old action change at once (intents.refreshSwappedIntents).
// Text, for example: the Butler's Feeds the Fire becomes Douse the Lamps

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const swapAction: OpModule<"swapAction"> = {
  execute(op, ctx, es) {
    notImplemented("swapAction.execute");
  },
  text(op, tc) {
    return notImplemented("swapAction.text");
  },
};

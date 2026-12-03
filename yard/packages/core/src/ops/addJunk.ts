// The `addJunk` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 63: a new Junk card (lifetime from its def) to the discard pile or the top of the draw pile.
// Text, for example: shuffle a Bruise into your discard pile

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const addJunk: OpModule<"addJunk"> = {
  execute(op, ctx, es) {
    notImplemented("addJunk.execute");
  },
  text(op, tc) {
    return notImplemented("addJunk.text");
  },
};

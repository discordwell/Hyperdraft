// The `summon` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rules 54-55: encounter.addEnemy up to `upTo` of that enemy on the board.
// Text, for example: 1 Sewer Rat arrives; a Goon arrives, up to 2 Goons

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const summon: OpModule<"summon"> = {
  execute(op, ctx, es) {
    notImplemented("summon.execute");
  },
  text(op, tc) {
    return notImplemented("summon.text");
  },
};

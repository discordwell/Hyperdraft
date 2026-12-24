// The `giveBack` operation (Harrow's Fingers Farrow, whose pockets you turn out). Unit: operations and text (U2).
// Execute: every card of yours that somebody holds comes back to your hand (engine/taken.ts).
// Text: every card he holds comes back to your hand, free till you use it

import type { OpModule } from "../rules.ts";
import { giveBack as comeBack } from "../engine/taken.ts";

export const giveBack: OpModule<"giveBack"> = {
  execute(_op, _ctx, es) {
    comeBack(es);
  },
  text() {
    return "every card he holds comes back to your hand, free till you use it";
  },
};

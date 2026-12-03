// The `reward` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 43: gold now; a card or relic grant is queued in enc.bonusRewards for closeCase.
// Text, for example: gain 15 gold

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const reward: OpModule<"reward"> = {
  execute(op, ctx, es) {
    notImplemented("reward.execute");
  },
  text(op, tc) {
    return notImplemented("reward.text");
  },
};

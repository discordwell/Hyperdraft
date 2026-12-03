// The `endReeling` operation (bible part 4 V36, 2026-12-03). Unit: drink.
// Execute: Rule 170's "an effect ends it": your Reeling ends with no miss, so
// nothing that watches for a miss (V35) happens, and the hand's Attack cards
// stop saying they will miss (rule 171). Nothing without Reeling.
// Text: you are no longer Reeling

import type { OpModule } from "@yard/core";
import { stopReeling } from "@yard/core";

export const endReeling: OpModule<"endReeling"> = {
  execute(_op, _ctx, es) {
    stopReeling(es);
  },
  text() {
    return "you are no longer Reeling";
  },
};

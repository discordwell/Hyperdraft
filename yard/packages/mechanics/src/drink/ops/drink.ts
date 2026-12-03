// The `drink` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Rule 80: drunk.addDrunk(n), except the first Drink card each encounter under firstDrinkFree (Hip Flask).
// Text, for example: drink; drink 2

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const drink: OpModule<"drink"> = {
  execute(op, ctx, es) {
    notImplemented("drink.execute");
  },
  text(op, tc) {
    return notImplemented("drink.text");
  },
};

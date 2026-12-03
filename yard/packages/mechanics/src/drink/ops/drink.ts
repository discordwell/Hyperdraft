// The `drink` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Rule 80: drunk.addDrunk(n), except the first Drink card each encounter under firstDrinkFree (Hip Flask).
// Text, for example: drink; drink 2

import type { OpModule } from "@yard/core";
import { addDrunk, nextDrinkFree } from "../drunk.ts";

export const drink: OpModule<"drink"> = {
  execute(op, _ctx, es) {
    const free = nextDrinkFree(es);
    es.enc.player.firstDrinkUsed = true;
    if (!free) addDrunk(es, op.n);
  },
  text(op) {
    // Rule 80: "Drink" alone means Drink 1.
    return op.n === 1 ? "drink" : `drink ${op.n}`;
  },
};

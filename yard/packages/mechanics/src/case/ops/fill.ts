// The `fill` operation (bible part 1 section 8; V15). Unit: case track (U3).
// Execute: Rule 38: spend.fillWilds with the evaluated amount, on the case or the optional step.
// Text, for example: fill 1; fill 2 on the optional step; fill 1 for each different symbol among the other cards in your hand;
// in combat, no optional step to fill when none is open

import type { OpModule } from "@yard/core";
import { eachPhrase, evalAmount, shownAmount } from "@yard/core";
import { fillWilds, optionalRoom } from "../spend.ts";

export const fill: OpModule<"fill"> = {
  execute(op, ctx, es) {
    fillWilds(es, evalAmount(es, op.n, ctx), op.on ?? "case");
  },
  text(op, tc) {
    const where = op.on === "optional" ? " on the optional step" : "";
    const shown = shownAmount(tc, op.n);
    // A count that comes to 0 shows its words, as every other operation does: what the card waits on, not "Fill 0".
    if (shown !== null && (shown !== 0 || typeof op.n === "number" || op.on === "optional")) {
      // In combat, only what the optional step has room for.
      const n = op.on === "optional" && tc.combat !== null ? Math.min(shown, optionalRoom(tc.combat.es)) : shown;
      if (op.on === "optional" && n === 0) return "no optional step to fill";
      return `fill ${n}${where}${tc.inHand !== true || typeof op.n === "number" ? "" : ` (${op.n.base === 0 ? "" : `${op.n.base}, plus `}${op.n.per} for each ${eachPhrase(tc, op.n.of)})`}`;
    }
    if (typeof op.n === "number") return `fill ${op.n}${where}`;
    // Fill keeps "for each" even at 1 per count: "Fill 1 for each ...", "Fill 2, plus 1 for each ...".
    const { base, per, of } = op.n;
    const each = `${per} for each ${eachPhrase(tc, of)}`;
    return base === 0 ? `fill ${each}${where}` : `fill ${base}${where}, plus ${each}`;
  },
};

// The `scry` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: scry.beginScry with the evaluated amount (Pocket Loupe's bonus is added inside beginScry).
// Text, for example: scry 3
//
// In combat the text shows the number beginScry will reveal, scryBonus
// statics included, so shown and done cannot differ.

import type { OpModule } from "../rules.ts";
import { beginScry } from "../engine/scry.ts";
import { staticTotal } from "../engine/triggers.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";

export const scry: OpModule<"scry"> = {
  execute(op, ctx, es) {
    beginScry(es, evalAmount(es, op.n, ctx));
  },
  text(op, tc) {
    const combat = tc.combat;
    const bonus = combat === null ? 0 : staticTotal(combat.es, "scryBonus");
    return words("scry", quantity(tc, op.n, () => "", { fix: (n) => n + bonus }));
  },
};

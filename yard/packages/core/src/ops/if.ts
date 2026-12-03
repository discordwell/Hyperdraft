// The `if` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Runs `then` when the condition holds, else `else`, as a pushed frame so they keep rule 68 order.
// Text, for example: Draw 1 card. Paired: draw 2 cards instead. / Paired: gain 1 energy. / Paired: deal 7 damage again.
//
// The condition is read when the `if` is reached, not when the effect started.
// The text function renders the operation alone ("Paired: gain 1 energy." as
// a clause); the card renderer (text/render.ts) prints the forms above, which
// need the operation before the `if`.

import type { OpModule } from "../rules.ts";
import { evalCondition, pushEffect } from "../engine/interpreter.ts";
import { clauses, conditionText } from "../text/render.ts";

export const ifOp: OpModule<"if"> = {
  execute(op, ctx, es) {
    const branch = evalCondition(es, op.cond, ctx) ? op.then : op.else;
    if (branch.length > 0) pushEffect(es, branch, ctx, null);
  },
  text(op, tc) {
    const then = clauses(tc, op.then);
    const otherwise = clauses(tc, op.else);
    if (op.cond.cond === "paired") {
      return otherwise === "" ? `Paired: ${then}` : `${otherwise}. Paired: ${then} instead`;
    }
    const lead = `${conditionText(tc, op.cond)}, ${then}`;
    return otherwise === "" ? lead : `${lead}; otherwise, ${otherwise}`;
  },
};

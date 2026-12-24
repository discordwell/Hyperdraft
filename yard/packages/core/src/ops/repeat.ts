// The `repeat` operation: an effect once for each of a count, "For each energy spent, gain 6 Block."

import type { OpModule } from "../rules.ts";
import { evalAmount, pushEffect } from "../engine/interpreter.ts";
import { clauses } from "../text/render.ts";
import { quantity } from "../text/grammar.ts";

export const repeat: OpModule<"repeat"> = {
  execute(op, ctx, es) {
    for (let left = evalAmount(es, op.times, ctx); left > 0; left--) pushEffect(es, op.effect, ctx, null);
  },
  text(op, tc) {
    return `${clauses(tc, op.effect)}, ${quantity(tc, op.times, (n) => (n === 1 ? "time" : "times"))}`;
  },
};

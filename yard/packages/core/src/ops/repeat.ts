// The `repeat` operation: an effect once for each of a count, "For each energy spent, gain 6 Block."

import type { OpModule, TextCtx } from "../rules.ts";
import type { DamageOp, RepeatOp } from "../ops.ts";
import { evalAmount, pushEffect } from "../engine/interpreter.ts";
import { clauses } from "../text/render.ts";
import { andList, quantity } from "../text/grammar.ts";
import { damage } from "./damage.ts";

export const repeat: OpModule<"repeat"> = {
  execute(op, ctx, es) {
    for (let left = evalAmount(es, op.times, ctx); left > 0; left--) pushEffect(es, op.effect, ctx, null);
  },
  text(op, tc) {
    const count = quantity(tc, op.times, (n) => (n === 1 ? "time" : "times"));
    const hits = landedIn(tc, op);
    if (hits === null) return `${clauses(tc, op.effect)}, ${count}`;
    const { landed: _landed, landedBy: _by, ...combat } = tc.combat!;
    const plain: TextCtx = { ...tc, combat };
    const same = hits.amounts.every((n) => n === hits.amounts[0]);
    const said = clauses(plain, op.effect).replace(damage.text(hits.by, plain), same ? `deal ${hits.amounts[0]} damage` : "deal damage");
    return `${said}, ${count}${same ? "" : `: ${andList(hits.amounts.map(String))}`}`;
  },
};

/**
 * In hand, what each hit at the chosen enemy landed for on the copy of the play: every round meets him as the ones before
 * left him, so the first number is not every number. Regression (2026-12-24): over Soldier Dace, who feels one hit a turn,
 * Sucker Punch+ said 3 damage 3 times and landed 4, 1 and 1. Null where the copy listed none.
 */
function landedIn(tc: TextCtx, op: RepeatOp): { readonly by: DamageOp; readonly amounts: readonly number[] } | null {
  const by = op.effect.find((x) => x === tc.combat?.landedBy);
  const landed = tc.combat?.landed ?? [];
  if (by?.op !== "damage" || by.target.sel !== "chosen" || by.times !== 1 || landed.length === 0) return null;
  return { by, amounts: landed.map((h) => h.amount) };
}

// The `takeGrit` operation (Get Under His Skin). Unit: operations and text.
// Execute: each target loses all its Grit and you gain as much, once for each, so what watches for your Grit hears it.
// Text: take all its Grit; take every enemy's Grit

import type { Op } from "../ops.ts";
import type { StatusId } from "../statuses.ts";
import type { EffectCtx } from "../state.ts";
import type { OpModule } from "../rules.ts";
import { hitBonusStatus, statusTableOf } from "../statuses.ts";
import { changeStacks, statusesOf } from "../engine/statuses.ts";
import { pushInOrder, selectUnits } from "../engine/interpreter.ts";
import { gameStatusName } from "../text/grammar.ts";

export const takeGrit: OpModule<"takeGrit"> = {
  execute(op, ctx, es) {
    const grit = hitBonusStatus(statusTableOf(es.game)) as StatusId;
    const parts: { op: Op; ctx: EffectCtx }[] = [];
    for (const unit of selectUnits(es, op.target, ctx)) {
      const n = statusesOf(es, unit)[grit] ?? 0;
      if (n <= 0) continue;
      changeStacks(es, unit, grit, -n);
      parts.push({ op: { op: "gainGrit", n }, ctx });
    }
    pushInOrder(es, parts);
  },
  text(op, tc) {
    const grit = gameStatusName(tc.game, hitBonusStatus(statusTableOf(tc.game)));
    return op.target.sel === "chosen" ? `take all of the target's ${grit}` : `take every enemy's ${grit}`;
  },
};

// The `pin` operation (Pin It on Him). Unit: operations and text.
// Execute: a number goes on the man: a wild for each `per` health he has now, rounded down, on top of one he bears already.
// He pays it to the case once, as he falls or as something of yours makes him flee (engine/pins.ts).
// Text: when you defeat the target or make it flee, Fill 1 for each 10 health it has now

import type { OpModule } from "../rules.ts";
import { enemyByUid } from "../engine/lookup.ts";
import { pinWorth } from "../engine/pins.ts";

export const pin: OpModule<"pin"> = {
  execute(op, ctx, es) {
    const e = ctx.target === null ? null : enemyByUid(es, ctx.target);
    const n = e === null ? 0 : pinWorth(e, op);
    if (e === null || n === 0) return;
    e.pinned = (e.pinned ?? 0) + n;
    es.log.emit({ e: "pinned", enemy: e.uid, n, total: e.pinned });
  },
  text: (op) => `when you defeat the target or make it flee, Fill 1 for each ${op.per} health it has now`,
};

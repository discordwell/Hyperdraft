// The `shakeOff` operation (Walk It Off). Unit: operations and text.
// Execute: every harmful status on you ends; with `onto`, every enemy gets as much of each as you had.
// Text: lose your Exposed, Shaken and Bleeding; put your Exposed, Shaken and Bleeding on every enemy

import type { Op } from "../ops.ts";
import type { OpModule } from "../rules.ts";
import type { StatusId } from "../statuses.ts";
import type { EffectCtx } from "../state.ts";
import { changeStacks, statusesOf } from "../engine/statuses.ts";
import { pushInOrder } from "../engine/interpreter.ts";
import { andList } from "../text/grammar.ts";
import { harmful } from "./spread.ts";

const you = { unit: "player" } as const;

export const shakeOff: OpModule<"shakeOff"> = {
  execute(op, ctx, es) {
    const parts: { op: Op; ctx: EffectCtx }[] = [];
    for (const d of harmful(es.game)) {
      const status = d.id as StatusId;
      const n = statusesOf(es, you)[status] ?? 0;
      if (n <= 0) continue;
      changeStacks(es, you, status, -n);
      if (op.onto === true) parts.push({ op: { op: "applyStatus", status, stacks: n, target: { sel: "allEnemies" } }, ctx });
    }
    pushInOrder(es, parts);
  },
  text(op, tc) {
    const names = andList(harmful(tc.game).map((d) => d.name));
    return op.onto === true ? `put your ${names} on every enemy` : `shake off your ${names}`;
  },
};

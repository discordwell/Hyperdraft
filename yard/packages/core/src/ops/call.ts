// The `call` operation (encounter v2, 2026-12-04). Unit: operations and text (U2).
// Execute: Rules 138, 176: the first wave still to come, in the case's order, comes in now (engine/waves.ts); nothing when none is left.
//   With `upTo`, one after another until that many enemies stand; with `waves`, so many of them.
// Text: the next wave comes in; then gain 2 Shaken / the next 2 waves come in / the next one waiting comes in, until there are 3 of them

import type { OpModule } from "../rules.ts";
import { callUpTo, callWave, calledWaves, onInAt } from "../engine/waves.ts";
import { clauses } from "../text/render.ts";

export const call: OpModule<"call"> = {
  execute(op, _ctx, es) {
    if (op.upTo === undefined) callWave(es, op.waves);
    else callUpTo(es, op.upTo);
  },
  text(op, tc) {
    // What they do as they come in is known as soon as they can be called (engine/waves.ts `onInAt`).
    const es = tc.combat?.es;
    const does = es === undefined || op.upTo !== undefined ? [] : calledWaves(es, op.waves).flatMap((i) => onInAt(es, i) ?? []);
    if (op.upTo === undefined) return `${op.waves === undefined ? "the next wave comes" : `the next ${op.waves} waves come`} in${does.length === 0 ? "" : `; then ${clauses(tc, does)}`}`;
    return `the next one waiting comes in, until there are ${op.upTo} of them`;
  },
};

// The `call` operation (encounter v2, 2026-12-04). Unit: operations and text (U2).
// Execute: Rules 138, 176: the first wave still to come, in the case's order, comes in now (engine/waves.ts); nothing when none is left.
//   With `upTo`, one after another until that many enemies stand; with `waves`, so many of them; with `again` and none left, the
//   last that came, once a case. A card remembers whom it called (turnState.cameIn), for what it then does to each of them.
// Text: the next wave comes in; then gain 2 Shaken / the next 2 waves come in / the next one waiting comes in, until there are 3 of them

import type { EncSim, OpModule } from "../rules.ts";
import { callUpTo, callWave, calledDo, calledWaves, wavesToCall } from "../engine/waves.ts";
import { clauses } from "../text/render.ts";

/** Of a card that calls the last wave in once more: in a fight, how many are left to call and whether it is that last one's second time. */
function againText(es: EncSim | undefined): string {
  if (es === undefined) return "the next wave comes in now. With none left, the last one comes back, once a case";
  const left = wavesToCall(es);
  return left > 1 ? `the next of ${left} waves comes in now` : left === 1 ? "the next wave, the last of the case, comes in now" : calledWaves(es, { waves: 1, again: true }).length > 0 ? "the last wave comes back now" : "the next wave comes in now";
}

export const call: OpModule<"call"> = {
  execute(op, ctx, es) {
    if (ctx.source.src === "card") es.enc.turnState.cameIn = callWave(es, op, true);
    else if (op.upTo === undefined) callWave(es, op);
    else callUpTo(es, op.upTo);
  },
  text(op, tc) {
    // What they do as they come in is known as soon as they can be called (engine/waves.ts `calledDo`).
    const es = tc.combat?.es;
    const does = es === undefined || op.upTo !== undefined ? [] : calledDo(es, op, tc.combat!.ctx.source);
    if (op.upTo === undefined) return `${op.waves === undefined ? "the next wave comes in" : op.waves !== 1 ? `the next ${op.waves} waves come in` : op.again === true ? againText(es) : "the next wave comes in now"}${does.length === 0 ? "" : `; then ${clauses(tc, does)}`}`;
    return `the next one waiting comes in, until there are ${op.upTo} of them`;
  },
};

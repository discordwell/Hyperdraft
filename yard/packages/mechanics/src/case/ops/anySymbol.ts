// The `anySymbol` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: the open beat's step that still asks the most symbols takes any symbol from here on, its count and what is on it kept.
// Text: the step that asks the most takes any symbol for the rest of this fight

import type { OpModule, StepState } from "@yard/core";
import { SYMBOLS, openSteps } from "@yard/core";
import { rewriteStep } from "../progress.ts";

const asksStill = (s: StepState): number => Math.max(0, ...s.def.goals.map((g) => (g.goal === "symbols" && g.accepts.length < SYMBOLS.length ? g.count - s.placed : 0)));

export const anySymbol: OpModule<"anySymbol"> = {
  execute(_op, _ctx, es) {
    const step = openSteps(es.enc.progress).reduce<StepState | null>((most, s) => (!s.filled && asksStill(s) > (most === null ? 0 : asksStill(most)) ? s : most), null);
    if (step === null) return;
    const goals = step.def.goals.map((g) => (g.goal === "symbols" ? { ...g, accepts: SYMBOLS } : g)) as unknown as typeof step.def.goals;
    rewriteStep(es, { step: "key", key: step.key }, { ...step.def, goals }, null);
  },
  text() {
    return "the step that asks the most takes any symbol for the rest of this fight";
  },
};

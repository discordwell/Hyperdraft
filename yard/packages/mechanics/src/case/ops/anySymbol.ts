// The `anySymbol` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: the step marked to go first, else the open beat's step that still asks the most symbols, takes any symbol from
// here on, its count and what is on it kept.
// Text: a step takes any symbol for the rest of this fight

import type { OpModule, StepState } from "@yard/core";
import { SYMBOLS, firstStep, openSteps } from "@yard/core";
import { rewriteStep } from "../progress.ts";

const asksStill = (s: StepState): number => Math.max(0, ...s.def.goals.map((g) => (g.goal === "symbols" && g.accepts.length < SYMBOLS.length ? g.count - s.placed : 0)));

export const anySymbol: OpModule<"anySymbol"> = {
  execute(_op, _ctx, es) {
    const open = openSteps(es.enc.progress);
    const marked = open.find((s) => s.key === firstStep(es.enc.progress) && asksStill(s) > 0);
    const step = marked ?? open.reduce<StepState | null>((most, s) => (!s.filled && asksStill(s) > (most === null ? 0 : asksStill(most)) ? s : most), null);
    if (step === null) return;
    const goals = step.def.goals.map((g) => (g.goal === "symbols" ? { ...g, accepts: SYMBOLS } : g)) as unknown as typeof step.def.goals;
    rewriteStep(es, { step: "key", key: step.key }, { ...step.def, goals }, null);
  },
  text() {
    return "a step takes any symbol for the rest of this fight";
  },
};

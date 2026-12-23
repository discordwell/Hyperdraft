// The Packard on Pier Nine (fights.md 6): the tide is coming in under the crates. A turn that puts nothing on them takes 1
// off what was there.

import type { EncSim, StepKey } from "@yard/core";
import { emitMech, openSteps } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const theStep = (es: EncSim) => openSteps(es.enc.progress).find((s) => s.key === ((roomOf(es).rule as unknown as { readonly step: StepKey }).step));

/** What was on the step as the turn began: null while it is not to be worked yet. */
type Tide = { readonly had: number | null };

export const tideRule: RoomRule<Tide | null> = {
  id: "the_tide",
  hooks: {
    turnStart: (es) => keep(es, { had: theStep(es)?.placed ?? null }),
    turnEnd: (es, s) => {
      const step = theStep(es);
      if (s === null || s.had === null || step === undefined || step.placed > s.had || step.placed === 0) return;
      step.placed -= 1;
      es.log.emit({ e: "unplaced", step: step.key, n: 1, after: step.placed });
      emitMech(es, "case", "tide", 1, () => `The tide takes 1 off ${step.def.name}.`);
    },
  },
};

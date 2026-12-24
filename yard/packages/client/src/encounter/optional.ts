// Whether a card in the hand or the clip has a symbol for the case's open optional step (rule 42): the step lights for it
// while it is lifted or carried, and takes it (CaseBand.tsx `OpenOptional`, drag.ts).

import type { EncounterModel } from "./model.ts";

export function optionalTakes(m: EncounterModel, uid: number): boolean {
  const step = m.enc.optional;
  if (step === null || step.filled) return false;
  const shows = m.faceOf(uid)?.symbols ?? [];
  return step.goals.some((g) => g.goal === "symbols" && shows.some((s) => s === "wild" || g.accepts.includes(s)));
}

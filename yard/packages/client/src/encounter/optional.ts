// Whether a card in the hand or the clip has a symbol for a step of the case: the open optional one (rule 42) lights for
// it while it is lifted or carried, and takes it (CaseBand.tsx `OpenOptional`); a card carried to a step that has no use
// for it goes home (drag.ts).

import type { StepView } from "@yard/core";
import type { EncounterModel } from "./model.ts";

function takes(m: EncounterModel, step: Pick<StepView, "filled" | "goals">, uid: number): boolean {
  if (step.filled) return false;
  const face = m.faceOf(uid);
  // Drunk, a dead card may still be spent as a wild (rule 167's relief).
  const dead = face !== null && "deadSymbols" in face && face.deadSymbols.length > 0 && m.enc.drinking.relief.deadSpendsWild;
  const shows = face?.symbols ?? [];
  return step.goals.some((g) => g.goal === "symbols" && (dead || shows.some((s) => s === "wild" || g.accepts.includes(s))));
}

export const optionalTakes = (m: EncounterModel, uid: number): boolean => m.enc.optional !== null && takes(m, m.enc.optional, uid);

/** The same of the step `key`, open or still waiting; a step filled or passed over takes nothing. */
export function stepTakes(m: EncounterModel, key: string, uid: number): boolean {
  const step = m.enc.beats.flatMap((b) => b.steps).find((s) => s.key === key);
  return step !== undefined && takes(m, step, uid);
}

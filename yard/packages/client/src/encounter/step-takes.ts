// Whether a card in the hand or the clip has a symbol for a step of the case, the optional one too, open or still waiting:
// the first thing asked of a step a card is carried to, before the rules are (places.ts).

import type { StepView } from "@yard/core";
import type { EncounterModel } from "./model.ts";

export function stepTakes(m: EncounterModel, step: Pick<StepView, "filled" | "goals">, uid: number): boolean {
  if (step.filled) return false;
  const face = m.faceOf(uid);
  // Drunk, a dead card may still be spent as a wild (rule 167's relief).
  const dead = face !== null && "deadSymbols" in face && face.deadSymbols.length > 0 && m.enc.drinking.relief.deadSpendsWild;
  const shows = face?.symbols ?? [];
  return step.goals.some((g) => g.goal === "symbols" && (dead || shows.some((s) => s === "wild" || g.accepts.includes(s))));
}

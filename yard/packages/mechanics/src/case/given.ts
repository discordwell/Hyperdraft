// What a relic of yours fills as the case starts (the Press Card, A Careful Man). Unit: case track.
//
// With one step to put it on it goes there at once, before anybody has moved. With more, where it goes is yours to say, and
// nothing has been asked of you yet: it waits, and goes down with the first card you play, or among your spend as the turn
// ends, where the rules put what comes or on the step you have marked to go first (core `CaseProgress.first`). Until then
// the page shows it in pencil, for it is in the plan of ending the turn.

import type { EncSim, Given } from "@yard/core";
import { markable, openSteps, progressSteps } from "@yard/core";
import { fillWilds } from "./spend.ts";

/** How many of the steps that would take it now there are, the optional one too. */
function placesNow(es: EncSim): number {
  const { progress } = es.enc;
  const open = new Set([...openSteps(progress).map((s) => s.key), ...(progress.optional === null ? [] : [progress.optional.def.key])]);
  return markable(progress).filter((k) => open.has(k)).length;
}

export function give(es: EncSim, given: Given): void {
  if (placesNow(es) > 1) es.enc.progress.given = [...(es.enc.progress.given ?? []), given];
  else lay(es, given);
}

/** What waits goes on the case. */
export function layGiven(es: EncSim): void {
  const { given = [] } = es.enc.progress;
  delete es.enc.progress.given;
  for (const x of given) if (es.enc.outcome === null) lay(es, x);
}

/**
 * A step that a relic of yours begins says so, as one that a flag or a piece began does (a player, 2026-12-23: "began at 4
 * of 5, and nobody says why").
 */
function lay(es: EncSim, { relic, n }: Given): void {
  const before = new Map(progressSteps(es.enc.progress).map((s) => [s.key, s.placed]));
  const t = es.enc.turnState as { brought?: true }; t.brought = true; // TRIAL think:hers: what you brought in fills no step of this turn's
  fillWilds(es, n);
  delete (es.enc.turnState as { brought?: true }).brought;
  for (const s of progressSteps(es.enc.progress)) if (s.placed > before.get(s.key)! && s.startedBy?.some((x) => "relic" in x && x.relic === relic) !== true) s.startedBy = [...(s.startedBy ?? []), { relic }];
}

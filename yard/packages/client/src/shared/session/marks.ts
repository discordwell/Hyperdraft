// The bill's moments in a step (rules 166-170; the owner's "play now, pay
// later", 2026-12-03), which core rolls and marks but does not emit as events:
// read from the action and the observations either side of it, and laid by the
// timeline at the events they belong to (timeline/cue.ts `Mark`). Pure.

import type { Action, EncounterView, Observation } from "@yard/core";
import type { Mark } from "../timeline/cue.ts";

const encounter = (o: Observation): EncounterView | null => (o.screen.view === "encounter" ? o.screen : null);

export function marksOf(before: Observation, action: Action, after: Observation): Mark[] {
  const was = encounter(before);
  const now = encounter(after);
  const out: Mark[] = [];
  // Rule 170: the first Attack card played while Reeling misses.
  if (action.t === "play" && was !== null && was.bill.reeling && was.hand.find((h) => h.uid === action.card)?.type === "attack") out.push({ mark: "missed", card: action.card, target: action.target });
  if (now === null) return out;
  // Rules 166 and 169: rolled only as a turn starts, so only a step that started a turn has them.
  const started = was === null || was.case.id !== now.case.id || was.turn !== now.turn;
  if (!started) return out;
  for (const h of now.hand) if (h.blurred) out.push({ mark: "blurred", card: h.uid });
  if (now.bill.reeling) out.push({ mark: "reeling" });
  return out;
}

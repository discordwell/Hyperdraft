// Drinking's moment in a step that core does not emit as an event (rule 167;
// the owner's third design, 2026-12-04): an Attack card marked to miss that is
// played, read from the action and the observation before it, and laid by the
// timeline at the event it belongs to (timeline/cue.ts `Mark`). Pure. Core's
// `marked` event carries a card's marks as the draw rolls them.

import type { Action, EncounterView, Observation } from "@yard/core";
import type { Mark } from "../timeline/cue.ts";

const encounter = (o: Observation): EncounterView | null => (o.screen.view === "encounter" ? o.screen : null);

export function marksOf(before: Observation, action: Action, _after: Observation): Mark[] {
  const was = encounter(before);
  // Rule 167: an Attack card marked to miss misses when played (unless Iron Liver paid for the hit).
  if (action.t === "play" && was !== null && was.hand.find((h) => h.uid === action.card)?.miss === "misses") return [{ mark: "missed", card: action.card, target: action.target }];
  return [];
}

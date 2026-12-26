// How much of a fight is done (promise 23): the things shut in over those the fight writes, and never less than it was. More may come than were written, by an
// egg, a boss's call or one more SCP-3586, and the last cell may be burned open, but what he had done by then he has done.
// Regression (the gate's probe, on other rooms than before, 2026-12-24): a cell burned open took a third of the fight back, and every gull a card brought a sixth.

import type { CageState } from "../types.ts";

/**
 * The things caged, each once (a cell's `kinds`): a Special Guest's heads count twice in its pay, never here. One that was in a
 * cell and is in the room again (a burned cell's, Group Photo's: `opened`) has been caged all the same.
 */
const caged = (s: CageState): number => s.cells.reduce((n, c) => n + c.kinds.length, 0) + (s.opened?.length ?? 0);

/** 0 to 1; null for a fight that writes none. */
export const progressOf = (s: CageState): number | null => (s.written <= 0 ? null : Math.max(s.reached ?? 0, Math.min(1, caged(s) / s.written)));

/** Before more come than were written, or a cell is opened: what is done till then is kept. */
export function keepsReach(s: CageState): void {
  const now = progressOf(s) ?? 0;
  if (now > 0) s.reached = now;
}

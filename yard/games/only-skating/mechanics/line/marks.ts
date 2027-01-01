// The four marks: what hangs over a fight that is a debt's (docs/yard/only-skating/daemons.md section 3). Each pulls at the one question of
// every turn, to land or to ride on, and the place keeps its own rule.

import type { Kind } from "../types.ts";

/** What hangs there, in the words the map, the fight and the wiki say of it. */
export const MARK_SAYS: Readonly<Record<Kind, string>> = {
  spin: "Somebody falls every turn, or the axe does.",
  grind: "Land and leave one standing, and whoever fell gets up again, whole.",
  flip: "End two turns the same way, and the whip cracks.",
  hands: "He takes your first trick. Ride on: it's back, twice. Land: he keeps it.",
};

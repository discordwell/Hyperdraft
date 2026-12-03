// The enemy turn. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 51, in order: from the Heat turn on, every enemy gains economy.heatGrit
 * Grit; each enemy on the board when the turn began acts left to right (rule
 * 52: Block removed, Bleeding, then its intent, Hesitate doing nothing); then
 * the Scene acts. Then rule 53: caseTrack.afterEnemyTurn (Survive), every
 * enemy's Exposed and Shaken drop by 1, and every enemy and the Scene show
 * their next intents. Stops at once if the encounter ends.
 */
export function runEnemyTurn(es: EncSim): void {
  notImplemented("runEnemyTurn");
}

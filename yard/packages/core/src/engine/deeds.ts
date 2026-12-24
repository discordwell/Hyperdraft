// What is left to do of a deed (content DeedGoal): the defining module sees one done (mechanics case/deeds.ts), and this
// says whether it still can be, for the screen, the words and the test players. Unit: engine (U1).

import type { Deed } from "../content.ts";
import type { EncSim } from "../rules.ts";
import { lying } from "./down.ts";

/** Whether a deed can still be done: a man who is gone can be neither struck nor left standing, and a round goes by. */
export function deedOpen(es: EncSim, d: Deed): boolean {
  if (d.did === "busy" || d.did === "rule") return true;
  if (d.did === "downOn" && es.enc.turn > d.turn) return false;
  return es.enc.enemies.some((e) => e.enemy === d.enemy) || lying(es).some((x) => x.enemy.enemy === d.enemy);
}

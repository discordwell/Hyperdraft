// What you feel of a blow a turn late (`blowsLate`). It hits as ever, and what gets through your Block waits on the fight in
// place of coming off your health. As your next turn ends, with your cards on the case and before the enemies move, it does;
// a case closed by then never took it. What answers a blow has answered it as it was struck.

import type { EncSim } from "../rules.ts";
import { hasStatic } from "./in-force.ts";

/** Whether a blow at you is felt late. */
export const feelsLate = (es: EncSim): boolean => hasStatic(es, "blowsLate");

/** So much of a blow got through, and waits. */
export function feelLater(es: EncSim, n: number): number {
  if (n <= 0) return 0;
  const { due = 0, waits = 0 } = es.enc.late ?? {};
  es.enc.late = { due, waits: waits + n };
  es.log.emit({ e: "late", n, waits: waits + n });
  return n;
}

/** Your turn starts: what waited comes off as it ends. */
export function lateIsDue(es: EncSim): void {
  const { late } = es.enc;
  if (late !== undefined) es.enc.late = { due: late.due + late.waits, waits: 0 };
}

/** Takes what is due off the fight and says how much it is. */
export function takeLate(es: EncSim): number {
  const { due = 0, waits = 0 } = es.enc.late ?? {};
  if (waits > 0) es.enc.late = { due: 0, waits };
  else delete es.enc.late;
  return due;
}

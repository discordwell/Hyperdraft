// Most health for the run (ask only-skating T3-most-health): a module lowers it as a price, never under a floor, and
// raises it as a gift, from `run.close`, `hub.apply` or a fight's hook. Before these, a run's most health was set at its
// start and nothing changed it. Unit: run layer (U5).

import type { Sim } from "../rules.ts";
import type { EffectSource } from "../state.ts";
import { healRun } from "./rewards.ts";

function wholeFromZero(n: number, what: string): void {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error(`${what} by ${n}: a whole number from 0`);
}

/**
 * Lowers the run's most health by `n`, never under `floor` and never under 1 (only-skating's session arm: the Bailiff
 * takes 4 for each fight he leaves unpaid, never under 30). It never raises a most already under the floor. Health
 * above the new most comes down to it, with its `hp` event (cause "bleeding", a loss that is no hit, credited to `by`
 * where given), so every reader that follows health by its events, the Tier 0 fold among them, reads what the state
 * holds. No event names the cut itself: the module says it in its own words (`emitMech`). Returns what came off the
 * most, 0 where it stood at the floor.
 */
export function lowerMostHealth(sim: Sim, n: number, floor = 1, by?: EffectSource): number {
  wholeFromZero(n, "most health lowered");
  const run = sim.state.run;
  const to = Math.max(run.maxHp - n, Math.min(run.maxHp, Math.max(1, floor)));
  const cut = run.maxHp - to;
  run.maxHp = to;
  if (run.hp > to) {
    const delta = to - run.hp;
    run.hp = to;
    sim.log.emit(by === undefined ? { e: "hp", unit: { unit: "player" }, delta, after: to, cause: "bleeding" } : { e: "hp", unit: { unit: "player" }, delta, after: to, cause: "bleeding", by });
  }
  return cut;
}

/**
 * Raises the run's most health by `n` and heals as much, as a gift of more health does in the reference game (only-skating's
 * Regrowth: "15 more health"), with the heal's `hp` event. Returns `n`.
 */
export function raiseMostHealth(sim: Sim, n: number): number {
  wholeFromZero(n, "most health raised");
  sim.state.run.maxHp += n;
  healRun(sim, n);
  return n;
}

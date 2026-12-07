// Statuses (rules 73-79). Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EffectCtx, Subject } from "../state.ts";
import type { StatusId, Statuses } from "../statuses.ts";
import { STATUSES } from "../statuses.ts";
import type { UnitRef } from "../events.ts";
import { enemyByUid } from "./lookup.ts";
import { fireHook, hasStatic } from "./triggers.ts";
import { loseHp } from "./damage.ts";

/** The unit's statuses (player or enemy). */
export function statusesOf(es: EncSim, unit: UnitRef): Statuses {
  if (unit.unit === "player") return es.enc.player.statuses;
  const e = enemyByUid(es, unit.uid);
  if (e === null) throw new Error(`enemy ${unit.uid} is not on the board`);
  return e.statuses;
}

function isGone(es: EncSim, unit: UnitRef): boolean {
  return unit.unit === "enemy" && enemyByUid(es, unit.uid) === null;
}

/** Changes a unit's stacks by `delta` (never below 0) and emits `status`. No triggers. */
export function changeStacks(es: EncSim, unit: UnitRef, status: StatusId, delta: number): void {
  const s = statusesOf(es, unit);
  const after = Math.max(0, s[status] + delta);
  const change = after - s[status];
  if (change === 0) return;
  s[status] = after;
  es.log.emit({ e: "status", unit, status, delta: change, after });
}

/**
 * Rule 78: stacks add. Then rule 79: fires `statusApplied` triggers for this
 * application before anything else is applied (triggers.ts fireHook pushes
 * their frames on top of the stack).
 */
export function applyStatus(es: EncSim, unit: UnitRef, status: StatusId, stacks: number, ctx: EffectCtx): void {
  // Rule 70: nothing happens to an enemy that is gone; applying nothing is not an application.
  if (stacks <= 0 || isGone(es, unit) || es.enc.outcome !== null) return;
  changeStacks(es, unit, status, stacks + probeExtra(es, unit, status));
  if (status === "exposed" && unit.unit === "enemy" && youApply(ctx)) {
    const e = enemyByUid(es, unit.uid);
    if (e !== null) e.exposedFresh = true;
  }
  const subject: Subject = unit.unit === "player" ? { subj: "player" } : { subj: "enemy", uid: unit.uid };
  fireHook(es, { on: "statusApplied", subject, status, by: ctx.source });
}

/** The duration probes (Tuning.exposedExtra, shakenExtra): stacks added to Exposed or Shaken applied to an enemy; 0 as the rules stand. */
function probeExtra(es: EncSim, unit: UnitRef, status: StatusId): number {
  if (unit.unit !== "enemy") return 0;
  const t = es.game.content.tuning;
  if (status === "exposed") return t.exposedExtra ?? 0;
  if (status === "shaken") return t.shakenExtra ?? 0;
  return 0;
}

/** Rule 156: a status you apply comes from your cards, Habits or relics (start-of-turn effects included, rule 13). */
function youApply(ctx: EffectCtx): boolean {
  const src = ctx.source.src;
  return src === "card" || src === "habit" || src === "relic";
}

/**
 * Rule 76: Exposed and Shaken lose 1 stack for the player, or for every enemy (not under an `enemyStatusesStay`
 * static, V34b), except that an enemy keeps its Exposed the first time after you put Exposed on it (the mark clears).
 */
export function decayStatuses(es: EncSim, side: "player" | "enemies"): void {
  if (side === "player") {
    changeStacks(es, { unit: "player" }, "exposed", -1);
    changeStacks(es, { unit: "player" }, "shaken", -1);
    return;
  }
  const stay = hasStatic(es, "enemyStatusesStay");
  for (const e of es.enc.enemies) {
    const fresh = e.exposedFresh;
    e.exposedFresh = false;
    if (stay) continue;
    const unit: UnitRef = { unit: "enemy", uid: e.uid };
    if (!fresh) changeStacks(es, unit, "exposed", -1);
    changeStacks(es, unit, "shaken", -1);
  }
}

/** Rule 77: lose HP equal to Bleeding, then Bleeding loses 1. Block does not stop it. */
export function bleed(es: EncSim, unit: UnitRef): void {
  if (isGone(es, unit)) return;
  const n = statusesOf(es, unit).bleeding;
  if (n <= 0) return;
  loseHp(es, unit, n);
  // A unit that died of it is gone, and an ended encounter changes nothing more (rule 39).
  if (isGone(es, unit) || es.enc.outcome !== null) return;
  changeStacks(es, unit, "bleeding", -1);
}

/** How many of the four statuses have at least one stack (Every Angle). */
export function differentStatuses(s: Statuses): number {
  return STATUSES.filter((id) => s[id] > 0).length;
}

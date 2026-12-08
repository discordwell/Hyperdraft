// Statuses (rules 73-79), read from the game's table (statuses.ts): what each does is its behaviour, when it loses
// stacks is its ticks. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EffectCtx, Subject } from "../state.ts";
import type { StatusId, StatusKey, StatusStacks, StatusTable, Statuses } from "../statuses.ts";
import { statusKit, statusTableOf } from "../statuses.ts";
import type { UnitRef } from "../events.ts";
import { enemyByUid } from "./lookup.ts";
import { fireHook, hasStatic } from "./triggers.ts";
import { loseHp } from "./damage.ts";

/** The unit's statuses (player or enemy): every status of the game's table, whatever its type names (statuses.ts). */
export function statusesOf(es: EncSim, unit: UnitRef): Statuses {
  if (unit.unit === "player") return es.enc.player.statuses;
  const e = enemyByUid(es, unit.uid);
  if (e === null) throw new Error(`enemy ${unit.uid} is not on the board`);
  return e.statuses;
}

function isGone(es: EncSim, unit: UnitRef): boolean {
  return unit.unit === "enemy" && enemyByUid(es, unit.uid) === null;
}

/** Changes a unit's stacks by `delta` (never below 0, never above the status's cap) and emits `status`. No triggers. */
export function changeStacks(es: EncSim, unit: UnitRef, status: StatusKey, delta: number): void {
  const s: StatusStacks = statusesOf(es, unit);
  const before = s[status] ?? 0;
  const cap = statusKit(statusTableOf(es.game)).byId.get(status)?.cap;
  const after = Math.min(cap ?? Infinity, Math.max(0, before + delta));
  const change = after - before;
  if (change === 0) return;
  s[status] = after;
  // The event's type names the classic four, as the client that reads it does (X5 widens it); a game's own id passes through.
  es.log.emit({ e: "status", unit, status: status as StatusId, delta: change, after });
}

/**
 * Rule 78: stacks add. Then rule 79: fires `statusApplied` triggers for this
 * application before anything else is applied (triggers.ts fireHook pushes
 * their frames on top of the stack).
 */
export function applyStatus(es: EncSim, unit: UnitRef, status: StatusKey, stacks: number, ctx: EffectCtx): void {
  // Rule 70: nothing happens to an enemy that is gone; applying nothing is not an application.
  if (stacks <= 0 || isGone(es, unit) || es.enc.outcome !== null) return;
  const def = statusKit(statusTableOf(es.game)).byId.get(status);
  if (def === undefined) throw new Error(`status ${status} is not one the game states`);
  changeStacks(es, unit, status, stacks + probeExtra(es, unit, def.behaviour));
  if (def.sparesFresh === true && unit.unit === "enemy" && youApply(ctx)) {
    const e = enemyByUid(es, unit.uid);
    if (e !== null) e.exposedFresh = true;
  }
  const subject: Subject = unit.unit === "player" ? { subj: "player" } : { subj: "enemy", uid: unit.uid };
  fireHook(es, { on: "statusApplied", subject, status: status as StatusId, by: ctx.source });
}

/** The duration probes (Tuning.exposedExtra, shakenExtra): stacks added to a takes-more or deals-less status applied to an enemy; 0 as the rules stand. */
function probeExtra(es: EncSim, unit: UnitRef, behaviour: string): number {
  if (unit.unit !== "enemy") return 0;
  const t = es.game.content.tuning;
  if (behaviour === "takesMore") return t.exposedExtra ?? 0;
  if (behaviour === "dealsLess") return t.shakenExtra ?? 0;
  return 0;
}

/** Rule 156: a status you apply comes from your cards, Habits or relics (start-of-turn effects included, rule 13). */
function youApply(ctx: EffectCtx): boolean {
  const src = ctx.source.src;
  return src === "card" || src === "habit" || src === "relic";
}

/**
 * Rule 76: each status that ticks at the side's end loses 1 stack for the player, or for every enemy (not under an
 * `enemyStatusesStay` static, V34b), except that an enemy keeps a status that spares a fresh application the first
 * time after you put it on (the mark clears).
 */
export function decayStatuses(es: EncSim, side: "player" | "enemies"): void {
  const ticking = statusKit(statusTableOf(es.game)).sideEnd;
  if (side === "player") {
    for (const d of ticking) changeStacks(es, { unit: "player" }, d.id, -1);
    return;
  }
  const stay = hasStatic(es, "enemyStatusesStay");
  for (const e of es.enc.enemies) {
    const fresh = e.exposedFresh;
    e.exposedFresh = false;
    if (stay) continue;
    const unit: UnitRef = { unit: "enemy", uid: e.uid };
    for (const d of ticking) if (!(fresh && d.sparesFresh === true)) changeStacks(es, unit, d.id, -1);
  }
}

/** Rule 77: for each status that does damage over time, lose HP equal to its stacks, then it ticks. Block does not stop it. */
export function bleed(es: EncSim, unit: UnitRef): void {
  const kit = statusKit(statusTableOf(es.game));
  for (const id of kit.byBehaviour.overTime) {
    if (isGone(es, unit)) return;
    const n = (statusesOf(es, unit) as StatusStacks)[id] ?? 0;
    if (n <= 0) continue;
    loseHp(es, unit, n);
    // A unit that died of it is gone, and an ended encounter changes nothing more (rule 39).
    if (isGone(es, unit) || es.enc.outcome !== null) return;
    if (kit.afterHurt.has(id)) changeStacks(es, unit, id, -1);
  }
}

/** How many different statuses have at least one stack (Every Angle). */
export function differentStatuses(s: StatusStacks): number {
  let n = 0;
  for (const id in s) if ((s[id] ?? 0) > 0) n++;
  return n;
}

/** The HP a unit's damage-over-time statuses take as its next turn starts. */
export function overTimeStacks(table: StatusTable, s: StatusStacks): number {
  let n = 0;
  for (const id of statusKit(table).byBehaviour.overTime) n += s[id] ?? 0;
  return n;
}

// Statuses (rules 73-79), read from the game's table (statuses.ts): what each does is its behaviour, when it loses
// stacks is its ticks. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EffectCtx, EffectSource, StatusLot, Subject } from "../state.ts";
import type { StatusId, StatusKey, StatusStacks, StatusTable, Statuses } from "../statuses.ts";
import { statusKit, statusTableOf } from "../statuses.ts";
import type { UnitRef } from "../events.ts";
import { enemyByUid } from "./lookup.ts";
import { hasStatic, staticsOf } from "./in-force.ts";
import { fireHook } from "./triggers.ts";
import { loseHp, twinsOf } from "./damage.ts";
import { idiv } from "../math.ts";
import { mechFoeBleeds, runStatusApplied } from "../mechanic.ts";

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
  if (before === 0 && delta <= 0) return;
  const cap = statusKit(statusTableOf(es.game)).byId.get(status)?.cap;
  const after = Math.min(cap ?? Infinity, Math.max(0, before + delta));
  const change = after - before;
  if (change === 0) return;
  s[status] = after;
  if (change < 0) shrinkLots(es, unit, status, after);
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
  putStatus(es, unit, status, stacks, ctx);
  for (const twin of twinsOf(es, unit)) putStatus(es, twin, status, stacks, ctx);
}

function putStatus(es: EncSim, unit: UnitRef, status: StatusKey, stacks: number, ctx: EffectCtx): void {
  const def = statusKit(statusTableOf(es.game)).byId.get(status);
  if (def === undefined) throw new Error(`status ${status} is not one the game states`);
  const had = (statusesOf(es, unit) as StatusStacks)[status] ?? 0;
  changeStacks(es, unit, status, stacks + probeExtra(es, unit, def.behaviour));
  if (def.behaviour === "overTime") addLot(es, unit, status, ((statusesOf(es, unit) as StatusStacks)[status] ?? 0) - had, ctx.source);
  if (def.sparesFresh === true && unit.unit === "enemy" && youApply(ctx)) {
    const e = enemyByUid(es, unit.uid);
    if (e !== null) e.exposedFresh = true;
  }
  const subject: Subject = unit.unit === "player" ? { subj: "player" } : { subj: "enemy", uid: unit.uid };
  fireHook(es, { on: "statusApplied", subject, status: status as StatusId, by: ctx.source });
  runStatusApplied(es, { unit, status: status as StatusId, n: ((statusesOf(es, unit) as StatusStacks)[status] ?? 0) - had, by: ctx.source });
}

/** The duration probes (Tuning.exposedExtra, shakenExtra): stacks added to a takes-more or deals-less status applied to an enemy; 0 as the rules stand. */
function probeExtra(es: EncSim, unit: UnitRef, behaviour: string): number {
  if (unit.unit !== "enemy") return 0;
  const t = es.game.content.tuning;
  if (behaviour === "takesMore") return t.exposedExtra ?? 0;
  if (behaviour === "dealsLess") return t.shakenExtra ?? 0;
  return 0;
}

/**
 * Rule 156: a status you apply comes from your cards, Habits or relics (start-of-turn effects included, rule 13), or from a
 * step of the case that you filled: that is done as your turn ends, and what it put on him has to be there in your next one.
 */
function youApply(ctx: EffectCtx): boolean {
  const src = ctx.source.src;
  return src === "card" || src === "habit" || src === "relic" || src === "step" || src === "optional";
}

/** Whether statuses on that side fall by themselves no more (static `statusesStay`). */
const statusesStay = (es: EncSim, side: "player" | "enemies"): boolean =>
  staticsOf(es, "statusesStay").some((mod) => side === "enemies" || mod.side === undefined);

/**
 * Rule 76: each status that ticks at the side's end loses 1 stack for the player, or for every enemy (not under an
 * `enemyStatusesStay` static, V34b), except that an enemy keeps a status that spares a fresh application the first
 * time after you put it on (the mark clears).
 */
export function decayStatuses(es: EncSim, side: "player" | "enemies"): void {
  const ticking = statusKit(statusTableOf(es.game)).sideEnd;
  if (side === "player") {
    if (statusesStay(es, side)) return;
    for (const d of ticking) changeStacks(es, { unit: "player" }, d.id, -1);
    return;
  }
  const stay = statusesStay(es, side) || hasStatic(es, "enemyStatusesStay");
  for (const e of es.enc.enemies) {
    const fresh = e.exposedFresh;
    e.exposedFresh = false;
    if (stay) continue;
    const unit: UnitRef = { unit: "enemy", uid: e.uid };
    for (const d of ticking) if (!(fresh && d.sparesFresh === true)) changeStacks(es, unit, d.id, -1);
  }
}

// ---- whose a tick is (Tuning.tickCredit "stacks"; ask delve A3-tick-credit) ----------------------------------------

const unitKey = (unit: UnitRef): string => (unit.unit === "player" ? "player" : String(unit.uid));
const credits = (es: EncSim): boolean => es.game.content.tuning.tickCredit === "stacks";

/** Stacks of `status` a source put on `unit`, where the game credits ticks. */
function addLot(es: EncSim, unit: UnitRef, status: StatusKey, n: number, by: EffectSource): void {
  if (!credits(es) || n <= 0) return;
  const lots = ((es.enc.lots ??= {})[unitKey(unit)] ??= {});
  const list = (lots[status] ??= []);
  const same = list.find((l) => JSON.stringify(l.by) === JSON.stringify(by));
  if (same !== undefined) same.n += n;
  else list.push({ by, n });
}

/** `n` shared across `lots` in proportion to their stacks, the largest remainders first; what is left over is no one's. */
function shares(n: number, lots: readonly StatusLot[]): number[] {
  const total = lots.reduce((a, l) => a + l.n, 0);
  if (total <= 0) return lots.map(() => 0);
  const out = lots.map((l) => idiv(n * l.n, total));
  let left = Math.min(n, total) - out.reduce((a, b) => a + b, 0);
  // The remainders, whole numbers over `total`: the largest first, then the lot put on first.
  const order = lots.map((l, i) => ({ i, r: n * l.n - out[i]! * total })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    out[i]!++;
    left--;
  }
  return out;
}

/** A status's stacks fell to `after`: its lots fall with them, in proportion. */
function shrinkLots(es: EncSim, unit: UnitRef, status: StatusKey, after: number): void {
  const list = es.enc.lots?.[unitKey(unit)]?.[status];
  if (list === undefined) return;
  const total = list.reduce((a, l) => a + l.n, 0);
  if (total <= after) return;
  const kept = shares(after, list);
  list.forEach((l, i) => (l.n = kept[i]!));
  es.enc.lots![unitKey(unit)]![status] = list.filter((l) => l.n > 0);
}

/** A tick of `n` on `unit`: each lot's share named by its source, the rest by none. */
function tick(es: EncSim, unit: UnitRef, status: StatusKey, n: number): void {
  const list = credits(es) ? (es.enc.lots?.[unitKey(unit)]?.[status] ?? []) : [];
  const parts = shares(n, list);
  let named = 0;
  list.forEach((l, i) => {
    if (parts[i]! <= 0 || isGone(es, unit) || es.enc.outcome !== null) return;
    named += parts[i]!;
    loseHp(es, unit, parts[i]!, l.by);
  });
  if (n - named > 0 && !isGone(es, unit) && es.enc.outcome === null) loseHp(es, unit, n - named);
}

/** Rule 77: for each status that does damage over time, lose HP equal to its stacks, then it ticks. Block does not stop it. */
export function bleed(es: EncSim, unit: UnitRef): void {
  const kit = statusKit(statusTableOf(es.game));
  for (const id of kit.byBehaviour.overTime) {
    if (isGone(es, unit)) return;
    const n = (statusesOf(es, unit) as StatusStacks)[id] ?? 0;
    if (n <= 0) continue;
    const takes = unit.unit === "enemy" ? mechFoeBleeds(es, unit.uid, n) : n;
    if (takes > 0) tick(es, unit, id, takes);
    // A unit that died of it is gone, and an ended encounter changes nothing more (rule 39).
    if (isGone(es, unit) || es.enc.outcome !== null) return;
    if (kit.afterHurt.has(id) && !statusesStay(es, unit.unit === "player" ? "player" : "enemies")) changeStacks(es, unit, id, -1);
  }
}

/** How many different statuses have at least one stack (Every Angle). */
export function differentStatuses(s: StatusStacks, among?: readonly StatusId[]): number {
  let n = 0;
  for (const id of among ?? Object.keys(s)) if ((s[id as StatusId] ?? 0) > 0) n++;
  return n;
}

/** The HP a unit's damage-over-time statuses take as its next turn starts. */
export function overTimeStacks(table: StatusTable, s: StatusStacks): number {
  let n = 0;
  for (const id of statusKit(table).byBehaviour.overTime) n += s[id] ?? 0;
  return n;
}

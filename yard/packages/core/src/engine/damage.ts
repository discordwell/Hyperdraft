// The one damage function (rules 64-67, 72). Statuses change numbers at named
// points here and nowhere else. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EffectSource, EnemyState, RunState } from "../state.ts";
import type { Statuses } from "../statuses.ts";
import type { Tuning } from "../content.ts";
import type { UnitRef } from "../events.ts";
import type { Bps } from "../math.ts";
import { mulBps } from "../math.ts";
import { enemyByUid } from "./lookup.ts";
import { settle } from "./encounter.ts";

/**
 * Rule 65's factors in basis points. Shaken cuts a third (rule 75; 2026-12-06, BRIEF 5.8, the owner: "Weaken, the
 * status effect, should probably do a little bit more"): 6667, which with the one rounding at the end gives exactly
 * two thirds of every hit this game can deal, and an Exposed and Shaken hit exactly its number (15000 x 6667 rounds to
 * 10000).
 */
const EXPOSED_BPS = 15000;
const SHAKEN_BPS = 6667;
const ONE_BPS = 10000;

/** Rules 74 and 75's factors in basis points. */
export type HitFactors = { readonly exposed: Bps; readonly shaken: Bps };

export const RULE_FACTORS: HitFactors = { exposed: EXPOSED_BPS, shaken: SHAKEN_BPS };

/** The factors a game plays: the rules' unless its tuning states a probe (Tuning.exposedBps, shakenBps). */
export function hitFactors(tuning: Tuning): HitFactors {
  if (tuning.exposedBps === undefined && tuning.shakenBps === undefined) return RULE_FACTORS;
  return { exposed: tuning.exposedBps ?? EXPOSED_BPS, shaken: tuning.shakenBps ?? SHAKEN_BPS };
}

/**
 * Rule 65 (attacks) / 66 (anything else), before Block: base, plus the
 * attacker's Grit, times 3/2 if the target is Exposed, times 2/3 if the
 * attacker is Shaken, rounded down ONCE at the end (math.ts mulBps on the
 * product of both factors, not twice). Not an attack: base unchanged.
 * Never below 0. Pure, so intents (rule 47) and text use it too.
 */
export function computeHit(base: number, attacker: Statuses | null, target: Statuses, attack: boolean, f: HitFactors = RULE_FACTORS): number {
  if (!attack) return Math.max(0, base);
  const withGrit = base + (attacker === null ? 0 : attacker.grit);
  // 15000 x 6667 / 10000 = 10000.5, floored to 10000: the two factors cancel, and the one rounding is at the end.
  let factor = ONE_BPS;
  if (target.exposed > 0) factor = mulBps(factor, f.exposed);
  if (attacker !== null && attacker.shaken > 0) factor = mulBps(factor, f.shaken);
  return Math.max(0, mulBps(withGrit, factor));
}

/** Whether damage from this source with this operation kind is an attack (rule 64). */
export function isAttack(source: EffectSource, op: "damage" | "attack"): boolean {
  if (op === "attack") return source.src === "enemy";
  return source.src === "card" && source.attack;
}

/** The live enemy a unit ref names, or null for the player. Throws for a removed enemy. */
function enemyOrNull(es: EncSim, unit: UnitRef): EnemyState | null {
  if (unit.unit === "player") return null;
  const e = enemyByUid(es, unit.uid);
  if (e === null) throw new Error(`enemy ${unit.uid} is not on the board`);
  return e;
}

function isGone(es: EncSim, unit: UnitRef): boolean {
  return unit.unit === "enemy" && enemyByUid(es, unit.uid) === null;
}

function statusesOfUnit(es: EncSim, unit: UnitRef): Statuses {
  const e = enemyOrNull(es, unit);
  return e === null ? es.enc.player.statuses : e.statuses;
}

/** Takes up to `n` HP from a unit, never below 0, and emits `hp`. Returns the HP lost. */
function takeHp(es: EncSim, unit: UnitRef, n: number, cause: "damage" | "bleeding"): number {
  if (n <= 0) return 0;
  const e = enemyOrNull(es, unit);
  const before = e === null ? es.run.hp : e.hp;
  const after = Math.max(0, before - n);
  if (e === null) es.run.hp = after;
  else e.hp = after;
  const lost = before - after;
  if (lost > 0) es.log.emit({ e: "hp", unit, delta: -lost, after, cause });
  return lost;
}

/**
 * One hit: computeHit, Block absorbs (rule 72), HP lost, events `hit`/`block`/`hp`,
 * then encounter.settle (rule 69). Returns the HP lost.
 */
export function dealHit(es: EncSim, source: EffectSource, attacker: UnitRef | null, target: UnitRef, base: number, attack: boolean): number {
  if (es.enc.outcome !== null) return 0;
  // Rule 70: a target that is gone takes nothing.
  if (isGone(es, target)) return 0;
  const attackerStatuses = attacker === null || isGone(es, attacker) ? null : statusesOfUnit(es, attacker);
  const amount = computeHit(base, attackerStatuses, statusesOfUnit(es, target), attack, hitFactors(es.game.content.tuning));
  const e = enemyOrNull(es, target);
  const block = e === null ? es.enc.player.block : e.block;
  const absorbed = Math.min(block, amount);
  es.log.emit({ e: "hit", target, amount, attack, absorbed });
  if (absorbed > 0) {
    if (e === null) es.enc.player.block -= absorbed;
    else e.block -= absorbed;
    es.log.emit({ e: "block", unit: target, delta: -absorbed, after: block - absorbed });
  }
  const lost = takeHp(es, target, amount - absorbed, "damage");
  settle(es);
  return lost;
}

/** HP loss that Block does not stop (rule 77's Bleeding). Settles afterwards. */
export function loseHp(es: EncSim, unit: UnitRef, n: number): void {
  if (es.enc.outcome !== null || isGone(es, unit)) return;
  takeHp(es, unit, n, "bleeding");
  settle(es);
}

export function addBlock(es: EncSim, unit: UnitRef, n: number): void {
  if (n <= 0 || isGone(es, unit)) return;
  const e = enemyOrNull(es, unit);
  if (e === null) es.enc.player.block += n;
  else e.block += n;
  es.log.emit({ e: "block", unit, delta: n, after: e === null ? es.enc.player.block : e.block });
}

/**
 * Heals the player up to max HP (rule 98). Usable in and out of encounters.
 * Returns the HP gained. It has no log, so the caller emits `hp` with cause "heal".
 */
export function healPlayer(run: RunState, n: number): number {
  if (n <= 0) return 0;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  return run.hp - before;
}

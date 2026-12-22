// Rivals (rules 60-62). Unit: case track (U3).

import type { EncSim, EffectCtx, EnemyId, MeterState } from "@yard/core";
import { caseDef, enemyByUid } from "@yard/core";
import { fireAtOnce, resolveAtOnce } from "./steps.ts";

/** The enemy type of an `advance` operation's source, or null if it is not an enemy on the board. */
export function advancingActor(es: EncSim, ctx: EffectCtx): EnemyId | null {
  if (ctx.source.src !== "enemy") return null;
  // Rule 62: an enemy that is gone advances nothing.
  return enemyByUid(es, ctx.source.enemy)?.enemy ?? null;
}

/**
 * Rule 60: fills n boxes when the enemy is one the rival names (an enemy
 * that is defeated no longer advances, rule 62). Rule 61: when it fills, the
 * result runs once (source: rival) and `meterFull` triggers fire; the
 * encounter does not end.
 */
export function advanceMeter(es: EncSim, enemy: EnemyId, n: number): void {
  const meter = es.enc.progress.meter;
  const rival = caseDef(es.game.content, es.enc.caseId).rival;
  if (meter === null || rival === null || meter.done || n <= 0) return;
  if (!rival.advancedBy.includes(enemy)) return;
  fill(es, meter, n, {});
  if (meter.filled < meter.size) return;
  meter.done = true;
  es.log.emit({ e: "meterFull" });
  resolveAtOnce(es, rival.result, { src: "rival" });
  fireAtOnce(es, { on: "meterFull" });
}

function fill(es: EncSim, meter: MeterState, n: number, page: { readonly page?: true }): void {
  const before = meter.filled;
  meter.filled = Math.min(meter.size, meter.filled + n);
  es.log.emit({ e: "meter", delta: meter.filled - before, after: meter.filled, ...page });
}

/** A card of yours puts `n` on the page you owe on (content RivalDef `page`); nothing in a case that keeps none. */
export function owe(es: EncSim, n: number): void {
  const meter = es.enc.progress.meter;
  if (meter === null || caseDef(es.game.content, es.enc.caseId).rival?.page === undefined || meter.filled >= meter.size) return;
  fill(es, meter, n, { page: true });
}

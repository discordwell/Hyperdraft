// Rivals (rules 60-62). Unit: case track (U3).

import type { ActorRef, EncSim, EffectCtx } from "@yard/core";
import { caseDef, enemyByUid } from "@yard/core";
import { fireAtOnce, resolveAtOnce } from "./steps.ts";

/** The actor of an `advance` operation's source, or null if it is not an enemy or the Scene. */
export function advancingActor(es: EncSim, ctx: EffectCtx): ActorRef | null {
  if (ctx.source.src === "scene") return { actor: "scene" };
  if (ctx.source.src !== "enemy") return null;
  // Rule 62: an enemy that is gone advances nothing.
  const enemy = enemyByUid(es, ctx.source.enemy);
  return enemy === null ? null : { actor: "enemy", enemy: enemy.enemy };
}

/**
 * Rule 60: fills n boxes when the actor is one the rival names (an enemy
 * that is defeated no longer advances, rule 62). Rule 61: when it fills, the
 * result runs once (source: rival) and `meterFull` triggers fire; the
 * encounter does not end.
 */
export function advanceMeter(es: EncSim, actor: ActorRef, n: number): void {
  const meter = es.enc.progress.meter;
  const rival = caseDef(es.game.content, es.enc.caseId).rival;
  if (meter === null || rival === null || meter.done || n <= 0) return;
  const named = rival.advancedBy.some((a) => (a.actor === "scene" ? actor.actor === "scene" : actor.actor === "enemy" && actor.enemy === a.enemy));
  if (!named) return;
  const before = meter.filled;
  meter.filled = Math.min(meter.size, meter.filled + n);
  es.log.emit({ e: "meter", delta: meter.filled - before, after: meter.filled });
  if (meter.filled < meter.size) return;
  meter.done = true;
  es.log.emit({ e: "meterFull" });
  resolveAtOnce(es, rival.result, { src: "rival" });
  fireAtOnce(es, { on: "meterFull" });
}

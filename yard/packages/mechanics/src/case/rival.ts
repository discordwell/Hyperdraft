// Rivals (rules 60-62). Unit: case track (U3).

import type { ActorRef, EncSim, EffectCtx } from "@yard/core";
import { notImplemented } from "@yard/core";

/** The actor of an `advance` operation's source, or null if it is not an enemy or the Scene. */
export function advancingActor(es: EncSim, ctx: EffectCtx): ActorRef | null {
  return notImplemented("advancingActor");
}

/**
 * Rule 60: fills n boxes when the actor is one the rival names (an enemy
 * that is defeated no longer advances, rule 62). Rule 61: when it fills, the
 * result runs once (source: rival) and `meterFull` triggers fire; the
 * encounter does not end.
 */
export function advanceMeter(es: EncSim, actor: ActorRef, n: number): void {
  notImplemented("advanceMeter");
}

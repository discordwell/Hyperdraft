// Statuses (rules 73-79). Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EffectCtx } from "../state.ts";
import type { StatusId, Statuses } from "../statuses.ts";
import type { UnitRef } from "../events.ts";
import { notImplemented } from "../todo.ts";

/** The unit's statuses (player or enemy). */
export function statusesOf(es: EncSim, unit: UnitRef): Statuses {
  return notImplemented("statusesOf");
}

/**
 * Rule 78: stacks add. Then rule 79: fires `statusApplied` triggers for this
 * application before anything else is applied (triggers.ts fireHook pushes
 * their frames on top of the stack).
 */
export function applyStatus(es: EncSim, unit: UnitRef, status: StatusId, stacks: number, ctx: EffectCtx): void {
  notImplemented("applyStatus");
}

/** Rule 76: Exposed and Shaken lose 1 stack for the player, or for every enemy. */
export function decayStatuses(es: EncSim, side: "player" | "enemies"): void {
  notImplemented("decayStatuses");
}

/** Rule 77: lose HP equal to Bleeding, then Bleeding loses 1. Block does not stop it. */
export function bleed(es: EncSim, unit: UnitRef): void {
  notImplemented("bleed");
}

/** How many of the four statuses have at least one stack (Every Angle). */
export function differentStatuses(s: Statuses): number {
  return notImplemented("differentStatuses");
}

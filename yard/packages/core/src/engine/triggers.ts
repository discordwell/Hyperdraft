// Triggers and static modifiers from relics, Habits in play and enemies.
// Unit: engine (U1).

import type { CardUid } from "../ids.ts";
import type { StaticMod, StaticModKind, Trigger } from "../ops.ts";
import type { CardSymbol, Sym } from "../symbols.ts";
import type { EncSim } from "../rules.ts";
import type { EffectSource, Subject } from "../state.ts";
import { notImplemented } from "../todo.ts";

export type HookEvent =
  | { readonly on: "encounterStart" }
  | { readonly on: "turnStart" }
  | { readonly on: "cardDrawn"; readonly card: CardUid }
  | { readonly on: "cardDrawnPaired"; readonly card: CardUid }
  | { readonly on: "statusApplied"; readonly subject: Subject }
  | { readonly on: "anyStepFilled" }
  | { readonly on: "meterFull" };

/**
 * Pushes a frame for every matching trigger whose condition holds, so they run
 * before the current frame continues (rule 79). Order (rule 13): relics in the
 * order got, then Habits in the order played, then enemies left to right.
 * Frames are pushed in reverse so the first runs first.
 */
export function fireHook(es: EncSim, event: HookEvent): void {
  notImplemented("fireHook");
}

/** All static modifiers of one kind now in force (relics, then Habits in play). */
export function staticsOf<K extends StaticModKind>(es: EncSim, kind: K): Extract<StaticMod, { readonly mod: K }>[] {
  return notImplemented("staticsOf");
}

/** The sum of a numeric static modifier's values (n, delta) now in force; 0 if none. */
export function staticTotal(es: EncSim, kind: "scryBonus" | "hunchBonus" | "drawPerTurn" | "energyPerTurn" | "spendLimitAlways"): number {
  return notImplemented("staticTotal");
}

/** Symbols that count as wild now (Little Black Book). */
export function wildSymbols(es: EncSim): Sym[] {
  return notImplemented("wildSymbols");
}

/** A card's symbols with wildSymbols applied: each listed symbol shows as "wild". */
export function effectiveSymbols(es: EncSim, uid: CardUid): CardSymbol[] {
  return notImplemented("effectiveSymbols");
}

/** The triggers of everything now in play, in rule 13 order, with their sources. Exposed for observe and tests. */
export function activeTriggers(es: EncSim): { readonly trigger: Trigger; readonly source: EffectSource }[] {
  return notImplemented("activeTriggers");
}

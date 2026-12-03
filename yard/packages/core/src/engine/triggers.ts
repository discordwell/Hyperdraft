// Triggers and static modifiers from relics, Habits in play and enemies.
// Unit: engine (U1).

import type { CardUid } from "../ids.ts";
import type { Passives, StaticMod, StaticModKind, Trigger } from "../ops.ts";
import type { CardSymbol, Sym } from "../symbols.ts";
import { SYMBOLS, inSymbolOrder } from "../symbols.ts";
import type { EncSim } from "../rules.ts";
import type { EffectCtx, EffectSource, Subject } from "../state.ts";
import { cardOf, defOf, enemyDef, relicDef } from "./lookup.ts";
import { evalCondition, pushEffect } from "./interpreter.ts";

export type HookEvent =
  | { readonly on: "encounterStart" }
  | { readonly on: "turnStart" }
  | { readonly on: "cardDrawn"; readonly card: CardUid }
  | { readonly on: "cardDrawnPaired"; readonly card: CardUid }
  /**
   * `by` is the source of the effect that applied the status. A relic's or a
   * Habit's trigger on statuses going onto enemies reads "whenever YOU apply a
   * status to an enemy" (Con Artist), so it fires only for statuses the
   * player's own cards, Habits and relics apply. A trigger on statuses going
   * onto the player fires whoever applied them.
   */
  | { readonly on: "statusApplied"; readonly subject: Subject; readonly by: EffectSource }
  | { readonly on: "anyStepFilled" }
  | { readonly on: "meterFull" };

function isPlayerSource(source: EffectSource): boolean {
  return source.src === "card" || source.src === "habit" || source.src === "relic";
}

/** Whether a trigger listens for this event. Conditions are checked separately. */
function matches(trigger: Trigger, source: EffectSource, event: HookEvent): boolean {
  if (trigger.on !== event.on) return false;
  if (trigger.on === "statusApplied" && event.on === "statusApplied") {
    if (trigger.to !== (event.subject.subj === "player" ? "player" : "enemy")) return false;
    // "Whenever you apply a status to an enemy": not Heat, not an enemy buffing itself or its row.
    if (trigger.to === "enemy" && isPlayerSource(source) && !isPlayerSource(event.by)) return false;
  }
  return true;
}

function subjectOf(event: HookEvent): Subject | null {
  switch (event.on) {
    case "cardDrawn":
    case "cardDrawnPaired":
      return { subj: "card", uid: event.card };
    case "statusApplied":
      return event.subject;
    default:
      return null;
  }
}

/**
 * Pushes a frame for every matching trigger whose condition holds, so they run
 * before the current frame continues (rule 79). Order (rule 13): relics in the
 * order got, then Habits in the order played, then enemies left to right.
 * Frames are pushed in reverse so the first runs first.
 */
export function fireHook(es: EncSim, event: HookEvent): void {
  if (es.enc.outcome !== null) return;
  const subject = subjectOf(event);
  const firing: { readonly effect: Trigger["effect"]; readonly ctx: EffectCtx }[] = [];
  for (const { trigger, source } of activeTriggers(es)) {
    if (!matches(trigger, source, event)) continue;
    const ctx: EffectCtx = { source, target: null, subject, paired: false };
    if (trigger.when !== null && !evalCondition(es, trigger.when, ctx)) continue;
    firing.push({ effect: trigger.effect, ctx });
  }
  for (let i = firing.length - 1; i >= 0; i--) {
    const f = firing[i]!;
    pushEffect(es, f.effect, f.ctx, null);
  }
}

/** The passives of a Habit in play, at its upgrade level. */
function habitPassives(es: EncSim, uid: CardUid): Passives {
  const def = defOf(es.game, es.run, uid);
  if (def.type !== "habit") throw new Error(`card ${uid} in play is not a Habit`);
  return cardOf(es.run, uid).upgraded ? def.upgraded.passives : def.base.passives;
}

/** Passives in rule 13 order: relics in the order got, then Habits in the order played. */
function passivesInOrder(es: EncSim): { readonly passives: Passives; readonly source: EffectSource }[] {
  return [
    ...es.run.relics.map((relic) => ({ passives: relicDef(es.game.content, relic).passives, source: { src: "relic", relic } as const })),
    ...es.enc.piles.habits.map((card) => ({ passives: habitPassives(es, card), source: { src: "habit", card } as const })),
  ];
}

/** All static modifiers of one kind now in force (relics, then Habits in play). */
export function staticsOf<K extends StaticModKind>(es: EncSim, kind: K): Extract<StaticMod, { readonly mod: K }>[] {
  const out: Extract<StaticMod, { readonly mod: K }>[] = [];
  for (const { passives } of passivesInOrder(es)) {
    for (const s of passives.statics) {
      if (s.mod === kind) out.push(s as Extract<StaticMod, { readonly mod: K }>);
    }
  }
  return out;
}

/** The sum of a numeric static modifier's values (n, delta) now in force; 0 if none. */
export function staticTotal(es: EncSim, kind: "scryBonus" | "hunchBonus" | "drawPerTurn" | "energyPerTurn" | "spendLimitAlways"): number {
  let total = 0;
  for (const s of staticsOf(es, kind)) {
    switch (s.mod) {
      case "scryBonus":
      case "hunchBonus":
        total += s.n;
        break;
      case "drawPerTurn":
      case "energyPerTurn":
      case "spendLimitAlways":
        total += s.delta;
        break;
    }
  }
  return total;
}

/** Symbols that count as wild now (Little Black Book). */
export function wildSymbols(es: EncSim): Sym[] {
  const wild = new Set(staticsOf(es, "symbolIsWild").map((s) => s.symbol));
  return SYMBOLS.filter((s) => wild.has(s));
}

/** A card's symbols with wildSymbols applied (each listed symbol shows as "wild"), in rule 1 order. */
export function effectiveSymbols(es: EncSim, uid: CardUid): CardSymbol[] {
  const def = defOf(es.game, es.run, uid);
  if (def.type === "junk") return [];
  const wild = wildSymbols(es);
  return inSymbolOrder(def.symbols.map((s) => (s !== "wild" && wild.includes(s) ? "wild" : s)));
}

/** The triggers of everything now in play, in rule 13 order, with their sources. Exposed for observe and tests. */
export function activeTriggers(es: EncSim): { readonly trigger: Trigger; readonly source: EffectSource }[] {
  const out: { trigger: Trigger; source: EffectSource }[] = [];
  for (const { passives, source } of passivesInOrder(es)) {
    for (const trigger of passives.triggers) out.push({ trigger, source });
  }
  for (const e of es.enc.enemies) {
    const source: EffectSource = { src: "enemy", enemy: e.uid };
    for (const trigger of enemyDef(es.game.content, e.enemy).triggers) out.push({ trigger, source });
  }
  return out;
}

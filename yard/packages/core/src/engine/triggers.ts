// Triggers and static modifiers from relics, Habits in play and enemies.
// Unit: engine (U1).

import type { CardUid, EnemyUid } from "../ids.ts";
import type { Condition, Trigger } from "../ops.ts";
import type { StatusId, StatusKey, StatusTable } from "../statuses.ts";
import { CLASSIC_STATUSES, hitBonusStatus } from "../statuses.ts";
import type { CardSymbol, Sym } from "../symbols.ts";
import { SYMBOLS, inSymbolOrder } from "../symbols.ts";
import type { EncSim } from "../rules.ts";
import type { TriggerSource } from "../events.ts";
import type { EffectCtx, EffectSource, Subject } from "../state.ts";
import { staticsOf, staticsWithSource, triggersInPlay, triggersOn } from "./in-force.ts";
import { defOf, enemyDef } from "./lookup.ts";
import { evalCondition, pushTrigger, runPushed } from "./interpreter.ts";
import { faceSymbols, opsIn } from "../query.ts";
import { mechSymbols } from "../mechanic.ts";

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
  | { readonly on: "statusApplied"; readonly subject: Subject; readonly status: StatusId; readonly by: EffectSource }
  | { readonly on: "anyStepFilled" }
  | { readonly on: "meterFull" }
  /** `paired`: whether the card was Paired as it left the hand to be spent (V19); `shows`: the symbols it was spent with (F2). */
  | { readonly on: "cardSpent"; readonly card: CardUid; readonly paired: boolean; readonly shows: readonly CardSymbol[] }
  | { readonly on: "symbolSpent" }
  | { readonly on: "turnEnd" }
  | { readonly on: "hunch" }
  | { readonly on: "floor" }
  | { readonly on: "symbolLost" }
  | { readonly on: "drinkPlayed"; readonly card: CardUid }
  | { readonly on: "pairedPlayed"; readonly card: CardUid }
  /** V35: the card that missed, and the target it was played at. */
  | { readonly on: "cardMissed"; readonly card: CardUid; readonly target: EnemyUid | null }
  | { readonly on: "scried" }
  | { readonly on: "enemyDefeated"; readonly enemy: EnemyUid }
  /** Rule 54 (LN466): the enemy that came in after the encounter started. */
  | { readonly on: "enemyArrived"; readonly enemy: EnemyUid }
  | { readonly on: "enemyAttacked"; readonly enemy: EnemyUid }
  | { readonly on: "firstHit" }
  | { readonly on: "playerStepFilled"; readonly optional: boolean }
  | { readonly on: "caseClosed" }
  | { readonly on: "mech"; readonly id: string; readonly ev: string; readonly subject?: Subject };

function isPlayerSource(source: EffectSource): boolean {
  return source.src === "card" || source.src === "habit" || source.src === "relic";
}

/** Whether a trigger listens for this event. Conditions are checked separately. */
function matches(trigger: Trigger, source: EffectSource, event: HookEvent): boolean {
  if (trigger.on !== event.on) return false;
  if (trigger.on === "statusApplied" && event.on === "statusApplied") {
    if (trigger.to !== (event.subject.subj === "player" ? "player" : "enemy")) return false;
    // "Whenever you apply a status to an enemy": not an enemy buffing itself or its row.
    if (trigger.to === "enemy" && isPlayerSource(source) && !isPlayerSource(event.by)) return false;
    // V28: one status only; and "an enemy applies" (rule 156, unless it names an enemy).
    if (trigger.status !== undefined && trigger.status !== event.status) return false;
    if (trigger.by === "enemy" && event.by.src !== "enemy") return false;
  }
  if (trigger.on === "mech" && event.on === "mech" && (trigger.id !== event.id || trigger.ev !== event.ev)) return false;
  // "Whenever a step fills" hears the optional step as well; "the optional step" hears that one alone.
  if (trigger.on === "playerStepFilled" && event.on === "playerStepFilled" && trigger.optional && !event.optional) return false;
  return true;
}

function subjectOf(event: HookEvent): Subject | null {
  switch (event.on) {
    case "cardDrawn":
    case "cardDrawnPaired":
    case "cardSpent":
    case "drinkPlayed":
    case "pairedPlayed":
    case "cardMissed":
      return { subj: "card", uid: event.card };
    case "statusApplied":
      return event.subject;
    case "enemyDefeated":
    case "enemyArrived":
    case "enemyAttacked":
      return { subj: "enemy", uid: event.enemy };
    case "mech":
      return event.subject ?? null;
    default:
      return null;
  }
}

/**
 * Pushes a frame for every matching trigger, so they run before the current
 * frame continues (rule 79). Order (rule 13): relics in the order got, then
 * Habits in the order played, then enemies left to right. Frames are pushed in
 * reverse so the first runs first. Each trigger's condition is read when its
 * frame starts, so it sees what the triggers before it did (Union Card's draw
 * completes the hand Index Box looks at).
 */
export function fireHook(es: EncSim, event: HookEvent, only?: (source: TriggerSource) => boolean): void {
  if (es.enc.outcome !== null) return;
  const { on } = event;
  let firing: { readonly trigger: Trigger; readonly source: TriggerSource }[] | null = null;
  for (const f of triggersOn(es, on)) if (matches(f.trigger, f.source, event) && (only === undefined || only(f.source))) (firing ??= []).push(f);
  for (const e of es.enc.enemies) {
    const { triggers } = enemyDef(es.game.content, e.enemy);
    if (!triggers.some((t) => t.on === on)) continue;
    const source: TriggerSource = { src: "enemy", enemy: e.uid };
    for (const trigger of triggers) if (matches(trigger, source, event) && (only === undefined || only(source))) (firing ??= []).push({ trigger, source });
  }
  if (firing === null) return;
  const subject = subjectOf(event);
  // V19: a `paired` condition on a spent card reads whether it was Paired as it left the hand; F2's `subjectHas` reads
  // the symbols it was spent with.
  const spent = event.on === "cardSpent" ? { paired: event.paired, shows: event.shows } : { paired: false };
  const target = event.on === "cardMissed" ? event.target : null;
  for (let i = firing.length - 1; i >= 0; i--) {
    const { trigger, source } = firing[i]!;
    pushTrigger(es, trigger.effect, { source, target, subject, ...spent }, { when: trigger.when, by: source, on: trigger.on });
  }
}

/** You are about to be hit: the first time in a fight, what waits for it happens now. Kept on the fight only where something waits. */
export function firstHit(es: EncSim): void {
  if (es.enc.wasHit === true || triggersOn(es, "firstHit").length === 0) return;
  es.enc.wasHit = true;
  runPushed(es, () => fireHook(es, { on: "firstHit" }));
}

/**
 * The sum of a numeric static modifier's values (n, delta) now in force; 0 if
 * none. A spendLimitAlways (V33) or a scryBonus (F1) with a condition counts
 * only while it holds, read now. With `conditions` "unseen", for a text that
 * cannot know the state the effect will meet (a part printed after a choice or
 * a hidden draw, text/hand.ts), a condition that the choice or the draw can
 * move is left out, and such a bonus left to its relic's own words (Shiner's
 * Paired cards in hand, which Crime Scene's own Put may take); a condition on
 * your Drunk is still read now, since only a Drink moves it and no card drinks
 * between its choice and a later scry (the doubled pool's review, 2026-12-20:
 * Shot Glass's 2 was left off Second Look's second scry, which revealed it).
 */
export function staticTotal(
  es: EncSim,
  kind: "scryBonus" | "hunchBonus" | "drawPerTurn" | "energyPerTurn" | "spendLimitAlways" | "drinkScries",
  conditions: "now" | "unseen" = "now",
): number {
  let total = 0;
  for (const { mod: s, source } of staticsWithSource(es, kind)) {
    const known = (when: Condition) => conditions === "now" || (when.cond === "compare" && when.of.count === "drunk");
    const holds = (when: Condition | undefined) => when === undefined || (known(when) && evalCondition(es, when, { source, target: null, subject: null, paired: false }));
    switch (s.mod) {
      case "scryBonus":
        if (holds(s.when)) total += s.n;
        break;
      case "hunchBonus":
      case "drinkScries":
        total += s.n;
        break;
      case "spendLimitAlways":
        if (holds(s.when)) total += s.delta;
        break;
      case "drawPerTurn":
      case "energyPerTurn":
        if (holds(s.when)) total += s.delta;
        break;
    }
  }
  return total;
}

const NO_SYMBOLS: readonly Sym[] = [];

/** Symbols that count as wild now (Little Black Book). */
export function wildSymbols(es: EncSim): readonly Sym[] {
  // Asked for every card's symbols at every end of a searched turn, and almost always none is in force (mayHold).
  const mods = staticsOf(es, "symbolIsWild");
  if (mods.length === 0) return NO_SYMBOLS;
  const wild = new Set(mods.map((s) => s.symbol));
  return SYMBOLS.filter((s) => wild.has(s));
}

/** A card's symbols before this turn's marks: as printed, with wildSymbols applied (each listed symbol shows as "wild"), in rule 1 order; Junk shows none (rule 9). */
export function baseSymbols(es: EncSim, uid: CardUid): CardSymbol[] {
  const symbols = faceSymbols(defOf(es.game, es.run, uid), es.run.deck[uid]!.tier);
  const wild = wildSymbols(es);
  const slept = es.enc.turnState.twice !== undefined;
  const twice = staticsOf(es, "symbolTwice");
  const own = !slept && twice.length === 0 ? symbols : symbols.flatMap((s) => (slept || twice.some((t) => t.symbol === s) ? [s, s] : [s]));
  if (own.length === 0 || (wild.length === 0 && own === symbols)) return own;
  return inSymbolOrder(wild.length === 0 ? own : own.map((s) => (s !== "wild" && wild.includes(s) ? "wild" : s)));
}

/**
 * A card's symbols as they count now: its printed ones, except that a hand card whose symbols are dead this turn
 * shows none (rule 168), so it is not spent, pairs with nothing (rule 92) and adds no kind where symbols are counted.
 */
export function effectiveSymbols(es: EncSim, uid: CardUid): CardSymbol[] {
  if (es.enc.piles.hand.some((h) => h.uid === uid && h.dead === true)) return [];
  const shows = mechSymbols(es, uid, baseSymbols(es, uid));
  const { turnState, piles } = es.enc;
  // The `thisTurn` operation's "wild": the cards in the hand, and those played with Both, which are spent beside them.
  return turnState.allWild === true && (piles.hand.some((h) => h.uid === uid) || turnState.bothPlayed.includes(uid)) ? shows.map(() => "wild" as const) : shows;
}

/**
 * The symbols among `shows` that something in play is still waiting for (the `symbolSpent` hook), a wild being none:
 * for each, whose triggers it is a first for. They are no longer waiting for it after this.
 */
export function firstSeen(es: EncSim, shows: readonly CardSymbol[]): readonly ((source: EffectSource) => boolean)[] {
  const waiting = triggersOn(es, "symbolSpent");
  if (waiting.length === 0) return [];
  const out: ((source: EffectSource) => boolean)[] = [];
  for (const sym of new Set(shows)) {
    if (sym === "wild") continue;
    const waited = new Set<string>();
    for (const { source } of waiting) if (!symbolsSeen(es, source).includes(sym)) waited.add(seenBy(source));
    if (waited.size === 0) continue;
    for (const who of waited) es.enc.symbolsSeen = { ...es.enc.symbolsSeen, [who]: [...(es.enc.symbolsSeen?.[who] ?? []), sym] };
    out.push((source) => waited.has(seenBy(source)));
  }
  return out;
}

const seenBy = (source: EffectSource): string => (source.src === "habit" ? `habit ${source.card}` : source.src === "relic" ? `relic ${source.relic}` : source.src);

/** The symbols something in play has had its first of (the `symbolSpent` hook). */
export const symbolsSeen = (es: EncSim, source: EffectSource): readonly Sym[] => es.enc.symbolsSeen?.[seenBy(source)] ?? [];

/** The symbols a room's rule has taken off a card for now (`symbolsOf`): its own that do not count. A drunk's dead card is not one of these, nor one the rule turned into wilds: it has other symbols, and none is missing. */
export function struckSymbols(es: EncSim, uid: CardUid): CardSymbol[] {
  if (es.enc.piles.hand.some((h) => h.uid === uid && h.dead === true)) return [];
  const count = [...effectiveSymbols(es, uid)];
  const own = baseSymbols(es, uid);
  const wilds = (of: readonly CardSymbol[]): number => of.filter((x) => x === "wild").length;
  if (wilds(count) > wilds(own)) return [];
  return own.filter((x) => {
    const at = count.indexOf(x);
    if (at !== -1) count.splice(at, 1);
    return at === -1;
  });
}

/** The triggers of everything now in play, in rule 13 order, with their sources. Exposed for observe and tests. */
export function activeTriggers(es: EncSim): { readonly trigger: Trigger; readonly source: TriggerSource }[] {
  const out = [...triggersInPlay(es)];
  for (const e of es.enc.enemies) {
    const source: TriggerSource = { src: "enemy", enemy: e.uid };
    for (const trigger of enemyDef(es.game.content, e.enemy).triggers) out.push({ trigger, source });
  }
  return out;
}

// ---------------------------------------------------------------------------
// V28's lint: a trigger whose own effect fires the hook it listens on, with
// no filter that stops it, never ends (Bad Temper unfiltered: its gainGrit is
// a status applied to the player, which fires it again). T1 of the doubled
// pool: two or more triggers that fire each other in a ring never end either
// (one that applies Shaken for your Exposed beside one that applies Exposed
// for your Shaken), and a status's hook fires even at its cap.

/**
 * Whether trigger `a`, firing, sets off `b`: `b` a `statusApplied` trigger
 * listening for a status `a`'s effect applies, from the player (so
 * `by: "enemy"` stops it), to the side it watches. A status aimed at `a`'s
 * subject lands on the side `a` watches when `a` is a `statusApplied` trigger,
 * and on either side otherwise. A condition on either is taken to hold.
 */
export function triggerFeeds(a: Trigger, b: Trigger, table: StatusTable = CLASSIC_STATUSES): boolean {
  if (b.on !== "statusApplied" || b.by === "enemy") return false;
  const subjectSide = a.on === "statusApplied" ? a.to : "both";
  return opsIn(a.effect).some((op) => {
    let status: StatusKey;
    let side: "player" | "enemy" | "both";
    if (op.op === "gainGrit") {
      status = hitBonusStatus(table);
      side = "player";
    } else if (op.op === "applyStatus") {
      status = op.status;
      side = op.target.sel === "player" || op.target.sel === "self" ? "player" : op.target.sel === "subject" ? subjectSide : "enemy";
    } else return false;
    if (b.status !== undefined && b.status !== status) return false;
    return side === "both" || side === b.to;
  });
}

/**
 * Whether a relic's or Habit's trigger can fire itself: a `statusApplied`
 * trigger whose effect applies a status it listens for, from the player (so
 * `by: "enemy"` stops it), to the side it watches. Content lints call this.
 */
export function triggerFeedsItself(trigger: Trigger, table: StatusTable = CLASSIC_STATUSES): boolean {
  return trigger.on === "statusApplied" && triggerFeeds(trigger, trigger, table);
}

/**
 * T1: the rings among these triggers, each as the indexes of two or more
 * `statusApplied` triggers that fire each other round and back (a ring of one
 * is `triggerFeedsItself`'s), in order of their first index. Content lints
 * call this over every relic's and Habit's trigger.
 */
export function triggerRings(triggers: readonly Trigger[], table: StatusTable = CLASSIC_STATUSES): number[][] {
  const next = triggers.map((a, i) => (a.on === "statusApplied" ? triggers.flatMap((b, j) => (j !== i && triggerFeeds(a, b, table) ? [j] : [])) : []));
  // Every trigger a chain from each one sets off.
  const reach = next.map((first) => {
    const seen = new Set<number>();
    const todo = [...first];
    for (let j = todo.pop(); j !== undefined; j = todo.pop()) {
      if (seen.has(j)) continue;
      seen.add(j);
      todo.push(...next[j]!);
    }
    return seen;
  });
  const rings: number[][] = [];
  for (const [i, from] of reach.entries()) {
    if (!from.has(i) || rings.some((r) => r.includes(i))) continue;
    rings.push([...from].filter((j) => reach[j]!.has(i)).sort((x, y) => x - y));
  }
  return rings;
}

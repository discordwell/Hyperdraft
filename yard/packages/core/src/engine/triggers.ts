// Triggers and static modifiers from relics, Habits in play and enemies.
// Unit: engine (U1).

import type { CardUid, EnemyUid, RelicId } from "../ids.ts";
import type { Condition, Passives, StaticMod, StaticModKind, Trigger } from "../ops.ts";
import type { StatusId, StatusKey, StatusTable } from "../statuses.ts";
import { CLASSIC_STATUSES, hitBonusStatus } from "../statuses.ts";
import type { CardSymbol, Sym } from "../symbols.ts";
import { SYMBOLS, inSymbolOrder } from "../symbols.ts";
import type { EncSim } from "../rules.ts";
import type { TriggerSource } from "../events.ts";
import type { Content } from "../content.ts";
import type { EffectCtx, EffectSource, Subject } from "../state.ts";
import { cardOf, caseDef, defOf, enemyDef, relicDef } from "./lookup.ts";
import { evalCondition, pushTrigger } from "./interpreter.ts";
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
  if (trigger.on === "playerStepFilled" && event.on === "playerStepFilled" && trigger.optional !== event.optional) return false;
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
  if (es.enc.outcome !== null || !mayFire(es, event.on)) return;
  const subject = subjectOf(event);
  const firing: { readonly trigger: Trigger; readonly source: TriggerSource; readonly ctx: EffectCtx }[] = [];
  const consider = (trigger: Trigger, source: TriggerSource): void => {
    if (!matches(trigger, source, event) || (only !== undefined && !only(source))) return;
    // V19: a `paired` condition on a spent card reads whether it was Paired as it left the hand; F2's `subjectHas` reads
    // the symbols it was spent with.
    const ctx: EffectCtx = { source, target: event.on === "cardMissed" ? event.target : null, subject, paired: event.on === "cardSpent" && event.paired };
    firing.push({ trigger, source, ctx: event.on === "cardSpent" ? { ...ctx, shows: event.shows } : ctx });
  };
  // activeTriggers' order, with a trigger on another hook passed over before its source is built: a search leaf fires
  // hooks at every step, and building every trigger of every relic and Habit for each was its largest cost (Her Mark 5).
  forEachPassive(es, (passives, source) => {
    let src: TriggerSource | null = null;
    for (const trigger of passives.triggers) if (trigger.on === event.on) consider(trigger, (src ??= source()));
  });
  for (const e of es.enc.enemies) {
    let src: TriggerSource | null = null;
    for (const trigger of enemyDef(es.game.content, e.enemy).triggers) if (trigger.on === event.on) consider(trigger, (src ??= { src: "enemy", enemy: e.uid }));
  }
  for (let i = firing.length - 1; i >= 0; i--) {
    const { trigger, source, ctx } = firing[i]!;
    pushTrigger(es, trigger.effect, ctx, { when: trigger.when, by: source, on: trigger.on });
  }
}

/** The relics, Habit cards (either face) and enemies with a trigger on each hook, read once a content. */
const triggerSources = new WeakMap<Content, ReadonlyMap<string, { readonly relics: ReadonlySet<string>; readonly cards: ReadonlySet<string>; readonly enemies: ReadonlySet<string> }>>();
function triggerSourcesOf(c: Content): ReadonlyMap<string, { readonly relics: ReadonlySet<string>; readonly cards: ReadonlySet<string>; readonly enemies: ReadonlySet<string> }> {
  let out = triggerSources.get(c);
  if (out === undefined) {
    const m = new Map<string, { relics: Set<string>; cards: Set<string>; enemies: Set<string> }>();
    const at = (on: string) => m.get(on) ?? (m.set(on, { relics: new Set(), cards: new Set(), enemies: new Set() }), m.get(on)!);
    for (const r of Object.values(c.relics)) for (const t of r.passives.triggers) at(t.on).relics.add(r.id as string);
    for (const d of Object.values(c.cards)) if (d.type === "habit") for (const t of [...d.base.passives.triggers, ...d.upgraded.passives.triggers]) at(t.on).cards.add(d.id as string);
    for (const e of Object.values(c.enemies)) for (const t of e.triggers) at(t.on).enemies.add(e.id as string);
    triggerSources.set(c, (out = m));
  }
  return out;
}

/** The relics that work in this fight: the run's, but for those somebody has tagged (ops.ts TagOp) and those for another sort of fight (content `RelicDef.against`). */
export function relicsOn(es: EncSim): readonly RelicId[] {
  const { content } = es.game;
  const off = (r: RelicId): boolean => {
    const { against } = relicDef(content, r);
    return (against !== undefined && against !== caseDef(content, es.enc.caseId).tier) || es.enc.tagged?.includes(r) === true;
  };
  return es.run.relics.some(off) ? es.run.relics.filter((r) => !off(r)) : es.run.relics;
}

/** Whether anything in play has a trigger on this hook (a search leaf fires hooks at every step, and most find none). */
function mayFire(es: EncSim, on: HookEvent["on"]): boolean {
  const can = triggerSourcesOf(es.game.content).get(on);
  if (can === undefined) return false;
  const playing = habitPlaying(es);
  return (
    relicsOn(es).some((r) => can.relics.has(r)) ||
    es.enc.piles.habits.some((uid) => can.cards.has(cardOf(es.run, uid).card)) ||
    (playing !== null && can.cards.has(cardOf(es.run, playing).card)) ||
    es.enc.enemies.some((e) => can.enemies.has(e.enemy))
  );
}

/**
 * Rule 5 where the game puts a Habit in play first (Tuning.habitInPlayFirst, form F5): the Habit whose text is running,
 * already in play; null otherwise, and always where the game does not.
 */
function habitPlaying(es: EncSim): CardUid | null {
  const uid = es.enc.piles.resolving;
  if (uid === null || es.game.content.tuning.habitInPlayFirst !== true) return null;
  return defOf(es.game, es.run, uid).type === "habit" ? uid : null;
}

/** The passives of a Habit in play, at its upgrade level. */
function habitPassives(es: EncSim, uid: CardUid): Passives {
  const def = defOf(es.game, es.run, uid);
  if (def.type !== "habit") throw new Error(`card ${uid} in play is not a Habit`);
  return cardOf(es.run, uid).tier > 0 ? def.upgraded.passives : def.base.passives;
}

/**
 * Visits passives in rule 13 order: relics in the order got, then Habits in
 * the order played, the one being played last where the game puts it in play
 * first (F5). The source is built only when asked for, because these lookups
 * run on every step of a search (the bot engineer's profile: 14%).
 */
function forEachPassive(es: EncSim, visit: (passives: Passives, source: () => TriggerSource) => void): void {
  for (const relic of relicsOn(es)) visit(relicDef(es.game.content, relic).passives, () => ({ src: "relic", relic }));
  for (const card of es.enc.piles.habits) visit(habitPassives(es, card), () => ({ src: "habit", card }));
  const playing = habitPlaying(es);
  if (playing !== null) visit(habitPassives(es, playing), () => ({ src: "habit", card: playing }));
}

type StaticOf<K extends StaticModKind> = Extract<StaticMod, { readonly mod: K }>;

/** The relics and Habit cards (either face) with a static of each kind, read once a content. */
const staticSources = new WeakMap<Content, ReadonlyMap<StaticModKind, { readonly relics: ReadonlySet<string>; readonly cards: ReadonlySet<string> }>>();
function staticSourcesOf(c: Content): ReadonlyMap<StaticModKind, { readonly relics: ReadonlySet<string>; readonly cards: ReadonlySet<string> }> {
  let out = staticSources.get(c);
  if (out === undefined) {
    const m = new Map<StaticModKind, { relics: Set<string>; cards: Set<string> }>();
    const at = (k: StaticModKind) => m.get(k) ?? (m.set(k, { relics: new Set(), cards: new Set() }), m.get(k)!);
    for (const r of Object.values(c.relics)) for (const st of r.passives.statics) at(st.mod).relics.add(r.id as string);
    for (const d of Object.values(c.cards)) if (d.type === "habit") for (const st of [...d.base.passives.statics, ...d.upgraded.passives.statics]) at(st.mod).cards.add(d.id as string);
    staticSources.set(c, (out = m));
  }
  return out;
}

/**
 * Whether anything in play could hold a static of this kind: a relic or Habit whose content has one. Static lookups run
 * at every leaf of a search and almost always find none, so a run holding no such relic or Habit is answered without
 * walking every static (Her Mark 5: the trace gate's slowest items spent a tenth of their time walking them).
 */
function mayHold(es: EncSim, kind: StaticModKind): boolean {
  const playing = habitPlaying(es);
  if (relicsOn(es).length === 0 && es.enc.piles.habits.length === 0 && playing === null) return false;
  const can = staticSourcesOf(es.game.content).get(kind);
  if (can === undefined) return false;
  return (
    relicsOn(es).some((r) => can.relics.has(r)) ||
    es.enc.piles.habits.some((uid) => can.cards.has(cardOf(es.run, uid).card)) ||
    (playing !== null && can.cards.has(cardOf(es.run, playing).card))
  );
}

/** Static modifiers of one kind now in force with their sources, relics in the order got and then Habits in the order played (V31's order). */
export function staticsWithSource<K extends StaticModKind>(es: EncSim, kind: K): { readonly mod: StaticOf<K>; readonly source: EffectSource }[] {
  const out: { mod: StaticOf<K>; source: EffectSource }[] = [];
  if (!mayHold(es, kind)) return out;
  forEachPassive(es, (passives, source) => {
    for (const s of passives.statics) {
      if (s.mod === kind) out.push({ mod: s as StaticOf<K>, source: source() });
    }
  });
  return out;
}

/** All static modifiers of one kind now in force (relics, then Habits in play). */
export function staticsOf<K extends StaticModKind>(es: EncSim, kind: K): StaticOf<K>[] {
  return staticsWithSource(es, kind).map((s) => s.mod);
}

/** Whether a static modifier of this kind is in force. */
export function hasStatic(es: EncSim, kind: StaticModKind): boolean {
  if (!mayHold(es, kind)) return false;
  let found = false;
  forEachPassive(es, (passives) => {
    if (!found && passives.statics.some((s) => s.mod === kind)) found = true;
  });
  return found;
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
  const twice = staticsOf(es, "symbolTwice");
  const own = twice.length === 0 ? symbols : symbols.flatMap((s) => (twice.some((t) => t.symbol === s) ? [s, s] : [s]));
  if (own.length === 0 || (wild.length === 0 && twice.length === 0)) return own;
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
  if (!mayFire(es, "symbolSpent")) return [];
  const out: ((source: EffectSource) => boolean)[] = [];
  for (const sym of new Set(shows)) {
    if (sym === "wild") continue;
    const waited = new Set<string>();
    forEachPassive(es, (passives, source) => {
      if (passives.triggers.some((t) => t.on === "symbolSpent") && !symbolsSeen(es, source()).includes(sym)) waited.add(seenBy(source()));
    });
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
  const out: { trigger: Trigger; source: TriggerSource }[] = [];
  forEachPassive(es, (passives, source) => {
    if (passives.triggers.length === 0) return;
    const src = source();
    for (const trigger of passives.triggers) out.push({ trigger, source: src });
  });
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

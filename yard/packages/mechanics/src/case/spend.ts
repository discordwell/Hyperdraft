// End-of-turn spending (rules 21-29, 7, 10, 167) and Fill (rule 38).
// Unit: case track (U3).

import type { CardSymbol, CardUid, EncSim, EnemyUid, GameEvent, HandCard, SentTo, StepKey, StepState, SymbolsGoal, Payroll, Sym, Tuning } from "@yard/core";
import { SCREEN_SEED, activeTriggers, callWave, choosable, cloneState, createLog, deadSpendable, defeatEnemy, defOf, effectiveSymbols, encSim, faceOf, firstSeen, firstStep, giveAnswer, hasStatic, inSymbolOrder, lying, noteSpent, oneGoesFirst, openSteps, progressSteps, provoke, putAway, redrawPiles, settle as settleFight, spendLimit, staticsOf, staticTotal, stepSize, takeAway, takersOf, workStep } from "@yard/core";
import { holdable, holdsNow, planPlacementDetail, shared, spareTake, symbolGoalOf, takeSize, withMade } from "./place.ts";
import type { Pool, Take, Wish } from "./place.ts";
import { layGiven } from "./given.ts";
import { defeatDoneKeys } from "./progress.ts";
import { ruleOf, ruleState } from "./rooms/played.ts";
import type { RoomRule } from "./rooms/rule.ts";
import { fillStep, fireAtOnce, runAtOnce, settle } from "./steps.ts";

/**
 * The cards you may spend: the hand's, whoever owes you one, and the window's front card under
 * spendFromWindow (V34a). Junk never (rule 9); a card with dead symbols only
 * under Rosa's Tab (rule 168, V34c).
 */
export function spendableCards(es: EncSim): CardUid[] {
  const { piles } = es.enc;
  const front = piles.window[0];
  const deadOk = deadSpendable(es);
  const cards = piles.hand.filter((h) => deadOk || h.dead !== true).map((h) => h.uid);
  for (const r of es.enc.rack ?? []) cards.push(r.card);
  if (front !== undefined && hasStatic(es, "spendFromWindow")) cards.push(front);
  return cards.filter((uid) => defOf(es.game, es.run, uid).type !== "junk");
}

/**
 * Rule 26: wilds from a turn's spent symbols (Both cards included); wilds
 * never count as a kind (rule 2). `threshold` kinds give `wilds`, all five
 * give `allFive`; a threshold above 5 turns Hunch off (V29). Eureka's
 * hunchBonus adds to a Hunch that fires.
 */
export function hunchWilds(spent: readonly (readonly CardSymbol[])[], hunch: Tuning["hunch"], bonus: number): number {
  const kinds = new Set<Sym>();
  for (const card of spent) for (const s of card) if (s !== "wild") kinds.add(s);
  if (hunch.threshold > 5) return 0;
  if (kinds.size >= 5) return hunch.allFive + bonus;
  if (kinds.size >= hunch.threshold) return hunch.wilds + bonus;
  return 0;
}

/**
 * How a turn's different symbols come to a wild, and cards that fit nothing (`floor`), as the page says it under the spend
 * slots. `wild`: one lies among those spent.
 */
export function wildSaid(rule: Tuning["hunch"], floor: Pick<NonNullable<Tuning["floor"]>, "minSpent" | "wilds"> | null, wild = false): string {
  const bad = floor === null ? "" : ` ${floor.minSpent === 2 ? "Two" : floor.minSpent} or more cards give you ${floor.wilds} too, if none of them fits a step.`;
  return `${rule.threshold} different symbols spent in one turn give you ${rule.wilds} wild, all five give ${rule.allFive}.${wild ? " Wilds don't count." : bad}`;
}

/** What this turn has of the different symbols that make a wild, before a card is spent at its end; null where none make one (V29). */
export function wildNow(es: EncSim): { readonly now: number; readonly of: number; readonly line: string } | null {
  const rule = hunchRule(es), { floor } = es.game.content.tuning, { bothPlayed, bothDead, early = [] } = es.enc.turnState;
  if (rule.threshold > 5) return null;
  const spent = [...bothPlayed.filter((_, place) => !bothDead.includes(place)).map((uid) => effectiveSymbols(es, uid)), ...early].flat();
  const twice = (n: number): number => twiceOver(es, n);
  return {
    now: new Set(spent.filter((s) => s !== "wild")).size,
    of: rule.threshold,
    line: wildSaid({ ...rule, wilds: twice(rule.wilds), allFive: twice(rule.allFive) }, floor === null ? null : { ...floor, wilds: twice(floor.wilds) }, spent.includes("wild")),
  };
}

/** So many wilds on their way to the case, as they count this turn: twice where everything does (Sleep on It, core `TurnState.twice`). */
export const twiceOver = (es: EncSim, wilds: number): number => (es.enc.turnState.twice === "all" ? 2 * wilds : wilds);

/** A Hunch of so many wilds is had: said, and what watches for one happens. Placing the wilds is the caller's. */
function haveHunch(es: EncSim, wilds: number): void {
  es.log.emit({ e: "hunch", wilds });
  fireAtOnce(es, { on: "hunch" });
}

/** Deduce: a Hunch with no symbols spent for it, its wilds placed at once. None where Hunch is off (V29). */
export function getHunch(es: EncSim): void {
  const hunch = hunchRule(es);
  if (hunch.threshold > 5) return;
  const wilds = hunch.wilds + staticTotal(es, "hunchBonus");
  haveHunch(es, twiceOver(es, wilds));
  if (es.enc.outcome === null) fillWilds(es, wilds);
}

/** Rule 26 as in force: the tuning's threshold, or the largest hunchThreshold static (V29). */
export function hunchRule(es: EncSim): Tuning["hunch"] {
  const base = es.game.content.tuning.hunch;
  const mods = staticsOf(es, "hunchThreshold");
  if (mods.length === 0) return base;
  return { ...base, threshold: Math.max(...mods.map((m) => m.n)) };
}

/**
 * Rule 29 as in force for a turn that spent `spent` cards: the wilds the Floor
 * gives, or 0 when it does not apply by count (it still needs none of them to fit).
 * No Floor in the tuning, no Floor. floorRule statics (V30): the smallest
 * minSpent, and the largest wilds on a turn that spent the tuning's minimum.
 * A spend limit under the minimum lowers it to the limit, so one spend at a
 * limit of 1 makes progress (ruling 11, 2026-12-04: "the spend limit is never
 * below 1 and one spend always makes progress (the Floor)").
 */
export function floorWilds(es: EncSim, spent: number): number {
  const floor = es.game.content.tuning.floor;
  if (floor === null) return 0;
  const mods = staticsOf(es, "floorRule");
  // The spends an answer used were not taken off the limit by anything on the board, so they do not lower it here.
  const limit = spendLimit(es) + (es.enc.turnState.answered ?? 0);
  // A room that takes no pitch at the turn's end has no bad hand to make up for.
  if (limit < 1) return 0;
  let minSpent = Math.min(floor.minSpent, limit);
  let wilds = floor.wilds;
  for (const m of mods) {
    if (m.minSpent !== undefined) minSpent = Math.min(minSpent, m.minSpent);
    if (m.wilds !== undefined && spent >= floor.minSpent) wilds = Math.max(wilds, m.wilds);
  }
  return spent >= minSpent ? twiceOver(es, wilds) : 0;
}

/** Whether a turn that spent this many gets the Floor's wild where its cards fit too (`floorRule` fits: the Loaded Dice). */
const floorOnFit = (es: EncSim, spent: number): boolean => staticsOf(es, "floorRule").some((m) => m.fits === true && m.minSpent === spent);

/** Fork 4's draft C Floor (tuning.floor.energy): true if the Floor needs no energy, or you have enough left, which it takes. */
function payFloorEnergy(es: EncSim): boolean {
  const cost = es.game.content.tuning.floor?.energy ?? 0;
  const player = es.enc.player;
  if (cost <= 0) return true;
  if (player.energy < cost) return false;
  player.energy -= cost;
  es.log.emit({ e: "energy", delta: -cost, after: player.energy });
  return true;
}

type SpentCard = { readonly uid: CardUid; readonly paired: boolean; readonly dead: boolean };

/**
 * Rule 21 steps 2 to 6, the middle of the end of the turn:
 *
 * 2. `turnEnd` triggers (V20), with energy still there. Their Fills wait in
 *    `turnState.pooledWilds` (V15). Then, where a spend may go past the limit (core `spendMost`), one of them goes first
 *    for each card it is over.
 * Spent cards go to the discard pile (rule 25): hand cards left to right,
 *    then the window's front card under spendFromWindow (V34a) and whoever owes you one, who leaves the run.
 * 3. Hunch (rule 26) from the spent and Both cards' symbols, then `hunch`
 *    triggers (V21), whose Fills also wait.
 * 4. Symbols, Hunch wilds and the waiting wilds are placed together, step by
 *    step and re-planned after each fill (rules 27, 33, 42, 138).
 * 5. The Floor (rule 29), then `floor` triggers (V22).
 * 6. Each spent card's Spent: text and then its `cardSpent` triggers (V18,
 *    V19): hand cards left to right, Both cards in play order, the window card
 *    last, each with whether it was Paired as it left the hand.
 *
 * Stops the moment the encounter ends (rule 39). A spent card's text never
 * runs (rule 10), only its Spent: text.
 *
 * `sent`: the steps cards were put on by hand. The rest goes to the step marked to go first (core `CaseProgress.first`),
 * or with `optionalFirst` to the optional one, before the rules place it.
 *
 * Returns the symbols that were spent this turn, as they counted, those of a card spent in the middle of it too.
 */
export function endTurnSpend(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean, sent: SentTo = {}): readonly CardSymbol[] {
  const { enc, log } = es;
  const fromHand: SpentCard[] = enc.piles.hand.filter((h) => spend.includes(h.uid)).map((h) => ({ uid: h.uid, paired: h.paired, dead: h.dead === true }));
  const fromWindow: SpentCard[] = spend.filter((uid) => !fromHand.some((h) => h.uid === uid)).map((uid) => ({ uid, paired: false, dead: false }));
  // Rule 168: a Both card played with dead symbols spends nothing (it counts for neither Hunch nor the Floor), unless
  // Rosa's Tab spends a card with dead symbols as 1 wild (V34c).
  const deadWild = hasStatic(es, "deadSpendWild");
  const both: SpentCard[] = enc.turnState.bothPlayed
    .map((uid, place) => ({ uid, paired: enc.turnState.bothPaired.includes(place), dead: enc.turnState.bothDead.includes(place) }))
    .filter((c) => deadWild || !c.dead);
  const spent = [...fromHand, ...fromWindow];
  const cards = [...spent, ...both].map((c) => c.uid);

  const limit = spendLimit(es);
  // Step 2. A trigger may count what is being spent, so it is noted first.
  noteSpent(es, cards);
  enc.turnState.pooledWilds = 0;
  fireAtOnce(es, { on: "turnEnd" });
  layGiven(es);
  if (enc.outcome !== null) return [];
  // Each card past the limit has one of them go first, before a symbol lands.
  for (let n = spent.length - limit; n > 0 && enc.outcome === null; n--) oneGoesFirst(es);
  if (enc.outcome !== null) return [];

  const block = cards.length > 0;
  if (block) log.open("spend", "spend");
  // V34c (Rosa's Tab, 2026-12-04): from step 1 a spent card with dead symbols shows 1 wild, so Hunch reads no kind from it.
  const perCard = [...spent, ...both].map((c): readonly CardSymbol[] => (deadWild && c.dead ? deadShows(es) : effectiveSymbols(es, c.uid)));
  // F2: each spent card's `cardSpent` triggers read the symbols it was spent with.
  const shows = new Map([...spent, ...both].map((c, i) => [c, perCard[i]!]));
  const all = inSymbolOrder(perCard.flat());
  if (block) log.emit({ e: "spent", cards, symbols: all });
  for (const c of spent) putAway(es, c.uid);

  // Step 3. What was spent in the middle of the turn over the limit counts here and for the Floor as if it were spent now.
  const early = enc.turnState.early ?? [];
  const hunch = twiceOver(es, hunchWilds([...perCard, ...early], hunchRule(es), staticTotal(es, "hunchBonus")));
  if (hunch > 0) haveHunch(es, hunch);
  const pooled = enc.turnState.pooledWilds ?? 0;
  enc.turnState.pooledWilds = null;

  // Step 4. A room's rule may take the pool first, and say what of it goes on the case (a door the symbols are tried on).
  const shown = all.filter((s): s is Sym => s !== "wild");
  const pool: Pool = { symbols: shown, wilds: all.length - shown.length + hunch + pooled };
  const some = enc.outcome === null && shown.length + pool.wilds > 0;
  const goes: ReturnType<typeof triedOn> = some ? triedOn(es, pool) : pool;
  const showsOf = (uid: CardUid): readonly CardSymbol[] => shows.get(spent.find((c) => c.uid === uid)!) ?? [];
  const first = optionalFirst ? (enc.progress.optional?.def.key ?? null) : firstStep(enc.progress);
  const went = some && goes.symbols.length + goes.wilds > 0 ? placePool(es, goes, all.length, wishesOf(es, sent, showsOf, hunchMade(es, sent, showsOf, hunch)), first) : NONE;

  // Step 5. "None fits" is said of the cards, those spent earlier in the turn too: nothing they showed went onto the case,
  // was held for it (rule 28) or was tried on a room's door. What a Fill placed, this turn or as it ends (`pooled`), is not
  // theirs, and neither is what the optional step took of symbols the case had no use for.
  const spentInAll = cards.length + early.length;
  const floor = floorWilds(es, spentInAll);
  const none = goes.tried !== true && enc.turnState.earlyFit !== true && went.symbols === 0 && (went.wilds === 0 || pool.wilds === pooled);
  if (enc.outcome === null && floor > 0 && (none || floorOnFit(es, spentInAll)) && payFloorEnergy(es)) {
    log.emit({ e: "floor", wilds: floor });
    // Made by the cards spent, so where they were all put, it goes too.
    const [to, ...others] = new Set(spent.map((c) => sent[c.uid]));
    placePool(es, { symbols: [], wilds: floor }, 0, to === undefined || others.length > 0 ? [] : [{ key: to, take: { symbols: [], wilds: 0 }, made: floor }]);
    if (none) fireAtOnce(es, { on: "floor" });
  }
  matchMisfits(es);

  // Step 6.
  for (const c of [...fromHand, ...both, ...fromWindow]) {
    if (enc.outcome !== null) break;
    const text = faceOf(es.game, es.run, c.uid)?.spent ?? [];
    runAtOnce(es, text, { source: { src: "card", card: c.uid, attack: false }, target: null, subject: { subj: "card", uid: c.uid }, paired: c.paired });
    fireAtOnce(es, { on: "cardSpent", card: c.uid, paired: c.paired, shows: shows.get(c)! });
    fireFirsts(es, shows.get(c)!);
  }
  if (block) log.close();
  return [...all, ...early.flat()];
}

/** What of a spend goes on the case, by the room's rule: a door the symbols are tried on, a lot that takes no more than it asks. */
function triedOn(es: EncSim, pool: Pool): ReturnType<NonNullable<RoomRule["tries"]>> {
  const goes: ReturnType<NonNullable<RoomRule["tries"]>> = ruleOf(es)?.tries?.(es, ruleState(es), pool) ?? pool;
  if (goes.tried === true) es.enc.turnState.placed = true;
  if (goes.over !== undefined) putOnOptional(es, spareTake(es.enc.progress, goes.over));
  return goes;
}

/** What this step takes, open now or waiting, the optional one too; null once it is full, and for one that takes no symbols. */
export function takesOn(es: EncSim, key: StepKey): SymbolsGoal | null {
  const { optional } = es.enc.progress;
  if (optional?.def.key === key) return optional.filled ? null : optional.def.goal;
  const s = progressSteps(es.enc.progress).find((x) => x.key === key);
  return s === undefined || s.filled ? null : symbolGoalOf(s.def);
}

/** What the cards put on a step by hand ask for it: those of their symbols it takes, and with them the wilds they make together. */
function wishesOf(es: EncSim, sent: SentTo, shows: (uid: CardUid) => readonly CardSymbol[], made: Made | null): Wish[] {
  const asked = new Map<StepKey, CardSymbol[]>();
  for (const [uid, key] of Object.entries(sent)) {
    const goal = takesOn(es, key);
    if (goal !== null) asked.set(key, [...(asked.get(key) ?? []), ...shows(Number(uid) as CardUid).filter((x) => x === "wild" || goal.accepts.includes(x))]);
  }
  return [...asked].map(([key, xs]) => ({ key, take: { symbols: xs.filter((x): x is Sym => x !== "wild"), wilds: xs.filter((x) => x === "wild").length }, made: made?.key === key ? made.n : 0 }));
}

/** The wilds the cards put on one step make by themselves. */
type Made = { readonly key: StepKey; readonly n: number };

/**
 * A Hunch the cards put on one step make by themselves: its wilds go there as well. Regression (a player, 2026-12-23): two
 * cards let go on the train made one, and it went to the book, which the Mayor was about to strike.
 */
function hunchMade(es: EncSim, sent: SentTo, shows: (uid: CardUid) => readonly CardSymbol[], wilds: number): Made | null {
  if (wilds <= 0) return null;
  const on = (key: StepKey): readonly (readonly CardSymbol[])[] => Object.entries(sent).filter(([, to]) => to === key).map(([uid]) => shows(Number(uid) as CardUid));
  const key = Object.values(sent).find((to) => hunchWilds(on(to), hunchRule(es), 0) > 0);
  return key === undefined ? null : { key, n: wilds };
}

/** The symbols a spent card shows that somebody in play has waited for (the `symbolSpent` hook), once for each. */
function fireFirsts(es: EncSim, shows: readonly CardSymbol[]): void {
  for (const waited of firstSeen(es, shows)) fireAtOnce(es, { on: "symbolSpent" }, waited);
}

/** What a card with dead symbols is spent for where it may be (V34c): 1 wild, which counts like any symbol. */
const deadShows = (es: EncSim): readonly CardSymbol[] => (es.enc.turnState.twice === undefined ? ["wild"] : ["wild", "wild"]);

/** The symbols a card of the hand goes on the case with: 1 wild for one with dead symbols, where those may be spent (V34c). */
const spentShows = (es: EncSim, held: HandCard): readonly CardSymbol[] => (held.dead === true && hasStatic(es, "deadSpendWild") ? deadShows(es) : effectiveSymbols(es, held.uid));

/** The word of a card that has you spend one now, over the limit (core `Mechanic.handChoice`; ops/spendBeside.ts). */
export const SPEND_NOW = "spend";

/** The open steps a card of the hand can go on, the optional one too: those that take a symbol it shows. */
export function stepsFor(es: EncSim, uid: CardUid): readonly StepKey[] {
  const held = es.enc.piles.hand.find((h) => h.uid === uid);
  if (held === undefined) return [];
  const shows = spentShows(es, held);
  const takes = (accepts: readonly Sym[]): boolean => shows.some((s) => s === "wild" || accepts.includes(s));
  const { optional } = es.enc.progress;
  return [
    ...openSteps(es.enc.progress).filter((s) => takes(symbolGoalOf(s.def)?.accepts ?? [])).map((s) => s.key),
    ...(optional !== null && !optional.filled && takes(optional.def.goal.accepts) ? [optional.def.key] : []),
  ];
}

/**
 * Whether anything comes of spending this card of the hand now: a step or an enemy takes it, a later step holds what it
 * shows, or something happens as it is spent, by its own text or by what waits for a spend.
 */
export const spendTells = (es: EncSim, uid: CardUid): boolean =>
  stepsFor(es, uid).length > 0 ||
  takersOf(es, uid).length > 0 ||
  holdsNow(es.enc.progress, defeatDoneKeys(es)) ||
  faceOf(es.game, es.run, uid)?.spent !== undefined ||
  activeTriggers(es).some((t) => t.trigger.on === "cardSpent" || t.trigger.on === "symbolSpent");

/** The test players' answer to SPEND_NOW: of the cards asked for, the one with most the steps still want, unless there is energy enough to play it and all the rest. */
export function pickToSpend(es: EncSim): CardUid | null {
  const asked = choosable(es.enc);
  const fits = (uid: CardUid): number => {
    const open = openSteps(es.enc.progress).flatMap((s) => { const g = symbolGoalOf(s.def); return g === null ? [] : [{ accepts: g.accepts, room: g.count - s.placed }]; });
    return spentShows(es, es.enc.piles.hand.find((h) => h.uid === uid)!).filter((x) => open.some((o) => o.room > 0 && (x === "wild" || o.accepts.includes(x)))).length;
  };
  const best = [...asked].sort((a, b) => fits(b) - fits(a) || a - b)[0];
  return best !== undefined && fits(best) > 0 && es.enc.piles.hand.length > es.enc.player.energy ? best : null;
}

/**
 * Pitches one card of the hand now, in the middle of a turn: its symbols go on the case like a spend's and its Spent:
 * text happens. As a room's rule has it, it is no spend of the turn's end, so it counts for neither Hunch nor the Floor.
 * `own`: you spend it, over the limit, `on` a step or where the rule puts it (null), and it counts for all a spend does.
 */
export function pitchNow(es: EncSim, uid: CardUid, own?: { readonly on: StepKey | null }): void {
  const held = es.enc.piles.hand.find((h) => h.uid === uid);
  if (held === undefined || es.enc.outcome !== null) return;
  const shows = spentShows(es, held);
  es.log.open("spend", "spend");
  es.log.emit({ e: "spent", cards: [uid], symbols: inSymbolOrder([...shows]) });
  putAway(es, uid);
  const symbols = shows.filter((s): s is Sym => s !== "wild");
  const pool: Pool = { symbols, wilds: shows.length - symbols.length };
  if (own === undefined) {
    es.enc.turnState.spentNow = [...(es.enc.turnState.spentNow ?? []), uid];
    if (shows.length > 0) placePool(es, pool, shows.length);
  } else {
    noteSpent(es, [uid]);
    es.enc.turnState.early = [...(es.enc.turnState.early ?? []), shows];
    const goes: ReturnType<typeof triedOn> = shows.length > 0 ? triedOn(es, pool) : pool;
    const wishes = own.on === null ? [] : wishesOf(es, { [uid]: own.on }, () => shows, null);
    const went = goes.symbols.length + goes.wilds > 0 ? placePool(es, goes, shows.length, wishes) : NONE;
    if (goes.tried === true || went.symbols + went.wilds > 0) es.enc.turnState.earlyFit = true;
  }
  matchMisfits(es);
  if (es.enc.outcome === null) {
    runAtOnce(es, faceOf(es.game, es.run, uid)?.spent ?? [], { source: { src: "card", card: uid, attack: false }, target: null, subject: { subj: "card", uid }, paired: held.paired });
    fireAtOnce(es, { on: "cardSpent", card: uid, paired: held.paired, shows });
    fireFirsts(es, shows);
  }
  es.log.close();
}

/** The same card given to an enemy in place of the case, whom it stops as one spent on him would (core engine/answer.ts). */
export function giveOver(es: EncSim, uid: CardUid, to: EnemyUid): void {
  giveAnswer(es, to, uid, undefined, true);
  settleFight(es);
}

/**
 * Rule 38 (Fill N, Press Card, Deduce): N wilds placed now like spent symbols,
 * except during rule 21 steps 2 and 3, when they join the turn's symbols
 * (V15). With `on: "optional"` they go on the open optional step instead, up
 * to its size, at once; with `"open"`, no more than the steps open now still ask. Each counts twice where everything does.
 */
export function fillWilds(es: EncSim, fills: number, on: "case" | "optional" | "open" = "case"): void {
  const wilds = twiceOver(es, fills);
  const n = on === "open" ? Math.min(wilds, openRoom(es)) : wilds;
  if (n <= 0) return;
  if (on === "optional") return fillOptional(es, n);
  const ts = es.enc.turnState;
  if (ts.pooledWilds !== null) {
    ts.pooledWilds += n;
    return;
  }
  const takes = roomLets(es, n);
  if (takes <= 0) return;
  ruleOf(es)?.hasFilled?.(es, ruleState(es), takes);
  placePool(es, { symbols: [], wilds: takes });
}

/** So many symbols put on this very step, whatever step is marked to go first; whoever called settles what that fills. */
export function putOn(es: EncSim, s: StepState, n: number): void {
  const had = s.placed;
  s.placed = Math.min(stepSize(s.def) ?? 0, had + countsFor(es, s.def.payroll, twiceOver(es, n)));
  es.enc.turnState.placed = true;
  es.log.emit({ e: "placed", step: s.key, optional: false, n: s.placed - had, after: s.placed });
}

/** How many of so many wilds the room lets on to the case (one knock a turn, Knock Three Times). */
const roomLets = (es: EncSim, n: number): number => ruleOf(es)?.fills?.(es, ruleState(es), n) ?? n;

/**
 * How many of `n` wilds filled now go anywhere: on a step, on the one that the filling opens, held for a later one or on the
 * optional step. The rest the room stops, or nothing here can take (rule 28). Where they may fill a step they are filled on
 * a copy, for that changes what takes them. Regression (2026-12-24): Stool Pigeon said "Fill 1" with one box left at the
 * testimony, and the second lay on Captain Royce himself, who takes any symbol once the rest is full (lays.ts).
 */
export function fillsNow(es: EncSim, n: number): number {
  const wilds = roomLets(es, n);
  if (wilds <= 0) return 0;
  if (openRoom(es) > wilds && openSteps(es.enc.progress).every((s) => s.def.payroll === undefined)) return wilds;
  const state = cloneState(es.state, es.game);
  redrawPiles(state, SCREEN_SEED);
  return wilds - placePool(encSim({ game: es.game, state, log: createLog(false) }), { symbols: [], wilds }).over;
}

/** How many symbols the steps open now still ask. */
export const openRoom = (es: EncSim): number => openSteps(es.enc.progress).reduce((n, s) => n + Math.max(0, (stepSize(s.def) ?? 0) - s.placed), 0);

/** V15: how many wilds the optional step can take now, 0 with no open optional step. */
export function optionalRoom(es: EncSim): number {
  const opt = es.enc.progress.optional;
  return opt === null || opt.filled ? 0 : opt.def.goal.count - opt.placed;
}

/** V15: wilds on the optional step, up to its room; a filled one gives its reward at once (rule 43). */
function fillOptional(es: EncSim, n: number): void {
  const opt = es.enc.progress.optional;
  const take = Math.min(n, optionalRoom(es));
  if (opt === null || take <= 0) return;
  es.enc.turnState.placed = true;
  putOnOptional(es, { symbols: [], wilds: take });
}

/**
 * Rule 28 (ruling 10, 2026-12-04: "symbols that no open step takes are held
 * and placed when the next beat opens"): as a beat opens, the held symbols are
 * taken out and placed on it like a spend's, and what it does not take is held
 * again or lost. They went onto the case when they were held, so placing them
 * does not count again for the Floor (rule 29).
 */
export function placeHeld(es: EncSim): void {
  const { progress, turnState } = es.enc;
  const h = progress.held;
  const n = h.symbols.length + h.wilds;
  if (n === 0 || es.enc.outcome !== null) return;
  progress.held = { symbols: [], wilds: 0 };
  es.log.emit({ e: "held", added: -n, symbols: [], wilds: 0 });
  const counted = turnState.placed;
  placePool(es, { symbols: h.symbols, wilds: h.wilds });
  matchMisfits(es);
  turnState.placed = counted;
}

/** Whether the case takes one more wild now: on an open step, on the optional one, or held for a later one. */
function takesWild(es: EncSim): boolean {
  const { progress } = es.enc;
  if (openRoom(es) + optionalRoom(es) > 0) return true;
  const done = defeatDoneKeys(es);
  return holdsNow(progress, done) && takeSize(holdable(progress, { symbols: progress.held.symbols, wilds: progress.held.wilds + 1 }, done)) > takeSize(progress.held);
}

/** So many symbols fitted nothing, where two such make a wild (`misfitsMatch`): they are counted while the case still takes one. */
function countMisfits(es: EncSim, n: number): void {
  if (n === 0 || !hasStatic(es, "misfitsMatch") || !takesWild(es)) return;
  es.enc.misfits = (es.enc.misfits ?? 0) + n;
  es.log.emit({ e: "matched", wilds: 0, left: es.enc.misfits });
}

/**
 * Every two symbols that fitted nothing make a wild, laid on the case at once, and an odd one waits for the next. They were
 * lost all the same: whatever counts or pays a symbol lost has had them.
 */
function matchMisfits(es: EncSim): void {
  const n = es.enc.misfits ?? 0;
  if (n < 2 || es.enc.outcome !== null) return;
  const left = takesWild(es) ? n % 2 : 0;
  const wilds = takesWild(es) ? twiceOver(es, (n - left) / 2) : 0;
  if (left === 0) delete es.enc.misfits;
  else es.enc.misfits = left;
  es.log.emit({ e: "matched", wilds, left });
  if (wilds > 0) placePool(es, { symbols: [], wilds });
}

/**
 * How many of a pool's symbols and wilds went onto the case: on its steps, held for the later ones, or on the optional step
 * first where the case could use them (rule 29). `over`: how many of the pool nothing took, lost or left as the case closed.
 */
type Went = { readonly symbols: number; readonly wilds: number; readonly over: number };
const NONE: Went = { symbols: 0, wilds: 0, over: 0 };
const plus = (a: Went, t: Take): Went => ({ ...a, symbols: a.symbols + t.symbols.length, wilds: a.wilds + t.wilds });

/** What a wish still asks for once this much of it lies there. */
function lessBy(w: Wish, take: Take): Wish {
  const own = shared(take, w.take);
  return { key: w.key, take: without(w.take, own), made: Math.max(0, w.made - (take.wilds - own.wilds)) };
}

/**
 * Places a pool (rules 27, 33, 42, 183): plan, then put the plan's placements
 * on the open beat's steps left to right until one fills a step; its on-fill
 * effect happens (it may Rewrite a step, bring enemies or call a wave, rule
 * 138), and the rest is planned again, the next beat once the open one has
 * filled. When the open beat took no symbols as the placement started (ruling
 * 16, holdsNow), what is left the later steps hold, as many as they still
 * need, and the optional step takes what it can of the rest, unless it went
 * first (rule 42); what is left then is lost (rule 28): `held` and
 * `symbolsLost`. `spent` is how many of the pool are symbols of cards spent, whose loss the `symbolLost` hook tells of.
 * `wishes`: what was put on a step by hand. `first`: the step that takes all it can of the rest, and before the others.
 * Returns what went onto the case.
 */
function placePool(es: EncSim, pool: Pool, spent = 0, wishes: readonly Wish[] = [], first: StepKey | null = firstStep(es.enc.progress)): Went {
  let rest: Pool = pool;
  let asked = wishes;
  let went = NONE;
  settle(es);
  // Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat
  // has only its Defeat left)", read once as the placement starts, so a spend that fills a symbol step holds nothing.
  const hold = holdsNow(es.enc.progress, defeatDoneKeys(es));
  const optional = es.enc.progress.optional;
  const wish = optional === null ? undefined : asked.find((w) => w.key === optional.def.key);
  const marked = optional !== null && first === optional.def.key;
  if (es.enc.outcome === null && (marked || wish !== undefined)) {
    // Put on the optional step instead of the case, a symbol the case could use counts as placed (rule 29).
    const plain = planPlacementDetail(es.enc.progress, pool, null, defeatDoneKeys(es));
    went = [...plain.steps.map((s) => s.take), plain.held].reduce(plus, went);
    const plan = planPlacementDetail(es.enc.progress, rest, first, defeatDoneKeys(es), hold, asked);
    const now = marked ? plan.optional : shared(plan.optional, withMade(wish!));
    rest = without(rest, now);
    asked = asked.filter((w) => w !== wish);
    putOnOptional(es, now, wish);
  }
  const lead = marked ? null : first;
  while (es.enc.outcome === null) {
    const plan = planPlacementDetail(es.enc.progress, rest, lead, defeatDoneKeys(es), hold, asked);
    let again = false;
    for (const p of [...plan.steps.filter((x) => x.key === lead), ...plan.steps.filter((x) => x.key !== lead)]) {
      const s = openSteps(es.enc.progress).find((x) => x.key === p.key);
      // The plan reaches the next beat only past fills, after which it is planned again.
      if (s === undefined) continue;
      const pays = s.def.payroll;
      const take = pays === undefined ? p.take : oneOf(p.take);
      const n = takeSize(take);
      const worth = n > 0 ? countsFor(es, pays, n) : n;
      const had = s.placed;
      // Nothing happens after the symbol that closes the case (rule 39), so what the case has no use for goes before it.
      // That can change the case (the wheel, grabbed, may leave nobody driving), so the rest is planned again.
      if (closes(es, s, worth) && takeSize(plan.optional) > 0) {
        rest = without(rest, plan.optional);
        putOnOptional(es, plan.optional);
        again = true;
        break;
      }
      s.placed = pays === undefined ? s.placed + worth : Math.min(stepSize(s.def) ?? 0, s.placed + worth);
      went = plus(went, take);
      rest = without(rest, take);
      const own = asked.find((w) => w.key === s.key);
      asked = asked.map((w) => (w === own ? lessBy(w, take) : w));
      es.log.emit({ e: "placed", step: s.key, optional: false, n: s.placed - had, after: s.placed, ...laidDown(take, own) });
      // Encounter v2 2.6: Augie stands at the step he last put symbols on.
      if (n > 0) workStep(es, s.key);
      if (n > 0) provoke(es, { reach: s.key });
      // Rule 33: settle fills a complete step, with its on-fill effect; the rest is then planned again.
      payThoseDue(es, pays, had, s.placed);
      settle(es);
      // A payroll takes one symbol at a time: the next may be worth more, or less.
      if (s.filled || es.enc.outcome !== null || (pays !== undefined && n > 0)) {
        again = true;
        break;
      }
    }
    if (!again) break;
  }
  if (went.symbols + went.wilds > 0) es.enc.turnState.placed = true;
  // Fork 4's draft A substitution (tuning.substitution): every n symbols the case could not use become 1 wild
  // for an open symbol step. It shows as a Floor, the rule it replaces.
  const n = es.game.content.tuning.substitution ?? 0;
  const symbolStepOpen = openSteps(es.enc.progress).some((s) => s.def.goals.some((g) => g.goal === "symbols"));
  const subs = n > 0 && es.enc.outcome === null && symbolStepOpen ? Math.floor(rest.symbols.length / n) : 0;
  if (subs > 0) {
    es.log.emit({ e: "floor", wilds: subs });
    const more = placePool(es, { symbols: rest.symbols.slice(subs * n), wilds: rest.wilds + subs }, spent, [], lead);
    return { symbols: went.symbols + more.symbols, wilds: went.wilds + more.wilds, over: more.over };
  }
  if (es.enc.outcome !== null) return { ...went, over: takeSize(rest) };
  // Rule 28: on a placement that holds, the held symbols and the rest together, as many as the later steps still need,
  // are held; the rest is lost. On any other the held stay as they were and the whole rest is lost (ruling 16).
  const progress = es.enc.progress;
  const before = progress.held;
  const all: Pool = { symbols: [...before.symbols, ...rest.symbols], wilds: before.wilds + rest.wilds };
  const keep = hold ? holdable(progress, all, defeatDoneKeys(es)) : before;
  const had = before.symbols.length + before.wilds;
  const added = takeSize(keep) - had;
  if (added !== 0 || keep.wilds !== before.wilds) {
    progress.held = { symbols: [...keep.symbols], wilds: keep.wilds };
    es.log.emit({ e: "held", added, symbols: [...keep.symbols], wilds: keep.wilds });
  }
  if (added > 0) {
    es.enc.turnState.placed = true;
    went = { ...went, symbols: went.symbols + keep.symbols.length - before.symbols.length, wilds: went.wilds + keep.wilds - before.wilds };
  }
  const waste = without(all, keep);
  const spare = spareTake(progress, waste);
  putOnOptional(es, spare);
  const lost = without(waste, spare);
  const lostN = lost.symbols.length + lost.wilds;
  if (lostN > 0) {
    es.log.emit({ e: "symbolsLost", n: lostN, symbols: inSymbolOrder(lost.symbols), wilds: lost.wilds });
    countMisfits(es, lost.symbols.length);
    ruleOf(es)?.wasted?.(es, ruleState(es), lostN);
    for (let i = 0; i < Math.min(lostN, spent); i++) fireAtOnce(es, { on: "symbolLost" });
  }
  return { ...went, over: lostN };
}

/** What of a pool lies down on a step, for the log: which symbols, and how many of them are those of the cards put there by hand, with what these made. */
function laidDown(take: Take, wish: Wish | undefined): Pick<Extract<GameEvent, { readonly e: "placed" }>, "symbols" | "wilds" | "own"> {
  const own = wish === undefined ? 0 : takeSize(shared(take, withMade(wish)));
  return { symbols: inSymbolOrder([...take.symbols]), wilds: take.wilds, ...(own === 0 ? {} : { own }) };
}

/** Symbols and wilds on the optional step; filled, it gives its reward at once (rule 43). */
function putOnOptional(es: EncSim, take: Take, wish?: Wish): void {
  const opt = es.enc.progress.optional;
  const n = takeSize(take);
  if (opt === null || n === 0) return;
  opt.placed += n;
  es.log.emit({ e: "placed", step: opt.def.key, optional: true, n, after: opt.placed, ...laidDown(take, wish) });
  if (opt.placed >= opt.def.goal.count) fillStep(es, opt.def.key, true);
}

/** Whether `more` on this open step fills the last of the case there is to fill. */
function closes(es: EncSim, s: StepState, more: number): boolean {
  if (s.placed + more < (stepSize(s.def) ?? Infinity)) return false;
  const done = defeatDoneKeys(es);
  return es.enc.progress.beats.every((b) => (b.any === true && b.steps.includes(s)) || b.steps.every((x) => x === s || x.filled || done.includes(x.key)));
}

/** The first symbol of a take, or its first wild. */
function oneOf(take: Take): Take {
  return take.symbols.length > 0 ? { symbols: take.symbols.slice(0, 1), wilds: 0 } : { symbols: [], wilds: Math.min(1, take.wilds) };
}

/** What one symbol, or the money for one, counts on a step: more on a payroll while one of its people lies beaten. */
export const countsFor = (es: EncSim, p: Payroll | undefined, n: number): number => (p !== undefined && lying(es).some((d) => d.enemy.enemy === p.enemy) ? p.down : n);

/** Everybody paid off by what a payroll's step went up by, one after another. */
export function payThoseDue(es: EncSim, p: Payroll | undefined, had: number, placed: number): void {
  if (p !== undefined) for (let due = Math.floor(placed / p.each) - Math.floor(had / p.each); due > 0; due--) payOff(es, p);
}

/** Sends one of a payroll's people home for good, whoever lies beaten first, then the one at the front; the next in line steps up. */
function payOff(es: EncSim, p: Payroll): void {
  const down = lying(es).find((d) => d.enemy.enemy === p.enemy);
  const up = es.enc.enemies.find((e) => e.enemy === p.enemy);
  if (down !== undefined) takeAway(es, down.enemy.uid, "fled");
  else if (up !== undefined) defeatEnemy(es, up.uid, "fled");
  callWave(es);
  settleFight(es);
}

function without(pool: Pool, take: Take): Pool {
  const symbols = [...pool.symbols];
  for (const s of take.symbols) {
    const i = symbols.indexOf(s);
    if (i !== -1) symbols.splice(i, 1);
  }
  return { symbols, wilds: pool.wilds - take.wilds };
}

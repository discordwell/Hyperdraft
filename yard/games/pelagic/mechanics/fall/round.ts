// The round at the turn's end (T4 unit fall-round; 3.2 step 6, promises 5 to 7, 9, 13, 14, 22, 23). `fallTurnEnd` is
// the module's `hooks.turnEnd`. In order:
//   the hand's spend step (`spendExtra`, fall-play), then
//   6a eating, eaters in the order they joined (promise 7); under Hollow Stone guards eat here too and nobody rests;
//   6b Maren's Bite (promise 14); a Vent Keeper with `ventFirst` vents here, before the strikes;
//   6c strikes and the kin's blocks, by `kinBlocks` as drawn before End turn (promise 9): Gulp (and Hollow Stone's
//      eat) before damage, then each striker's `strikes` triggers, then the damage of every pair at once, read before
//      any of it lands: Shoal's bonus (promise 23), Lantern Shark's, Through, a kin's power back on its striker;
//   6d tending, then each follower's end-of-turn triggers and Lantern Shark's `shoalStrike`;
//   6e Bold (promise 13), or the game's Bite in its place under F13's `byRule` arm.
// Each step emits its event (types.ts `FALL_EV`) with its `about`, and `sinkTheDead` runs after every hit. The orders
// are kept in `orders` for the hunt's turn (`beforeBlock`). The mana is emptied and `putDown` set to 0 last.
//
// Readings settled here, where the synthesis leaves one open (docs/yard/pelagic/mechanic/as-built.md lists them):
// - a kin blocks one striker, and a striker meets one kin; a kin that can kill several picks the biggest (by size, a tie
//   the first to join), so the block rule names one striker for each kin;
// - under Lantern Shard (`shoalMore n`) Shoal gives n, not 1, for each other Shoal striker: its words' "+2 for each
//   other Shoal striker" is n 2 (Warm Stone's `ventMore` adds to Vent's 4; the Shard's n is Shoal's whole number);
// - a striker under Hollow Stone eats the larger of its Gulp and the Stone's eat as it strikes, never both;
// - a Vent Keeper with `ventFirst` vents before the strikes every turn (11.6's "may" is no choice the payload holds);
// - under F13 `byRule` the payload carries no Bite: on a turn Bold would rise, the game bites at the first price,
//   while her health is above it, and Bold does not rise.

import type { CardUid, EffectSource, EncSim, EnemyState, EnemyUid, Game, MechAbout, PayloadFire, TurnEnd } from "../../../../packages/core/src/index.ts";
import { actionDef, changeStacks, dealHit, emitMech, enemyByUid, intentHidden, loseHp, opsIn, patternOf } from "../../../../packages/core/src/index.ts";
import { STATUS } from "../../content/keys.ts";
import type { Clause, FallPayload, FallState, FallTuning, Follower, KeepsakeRule, KinBlock, Order } from "../types.ts";
import { FALL, FALL_EV, parsePayload } from "../types.ts";
import { inkGiven, inkRefused } from "../ink/bill.ts";
import { inkOf } from "../state.ts";
import { doClauses, sinkNow, triggersOf } from "./cardop.ts";
import { fallKeepsakes, foeOf } from "./data.ts";
import { foePowerOf, keywordOf, kinBySize, powerOf, putIn, sizeOf, staticsOfFollower, takeOut, theHunter, toughnessOf } from "./floor.ts";
import { spendExtra } from "./hand.ts";
import { fallTuning } from "./tuning.ts";

// ---- a follower's face and keepsakes, read where they are used (LN2017) --------------------------------------------

/** The module's own effects, as the narration names them (`cause`). */
export const FALL_SOURCE: EffectSource = { src: "module", id: FALL };

export const hasKeyword = (game: Game, f: Follower, kw: "shoal" | "through"): boolean => keywordOf(game, f, kw) !== undefined;

/** A follower's Gulp, Rich, Tend or Shell number, 0 without it. */
export const keywordN = (game: Game, f: Follower, kw: "gulp" | "rich" | "tend" | "shell"): number => keywordOf(game, f, kw)?.n ?? 0;

/** A keepsake rule of a kind the run holds, or undefined. */
export function keepsake<K extends KeepsakeRule["k"]>(es: EncSim, k: K): Extract<KeepsakeRule, { readonly k: K }> | undefined {
  return fallKeepsakes(es.game, es.run).find((r): r is Extract<KeepsakeRule, { readonly k: K }> => r.k === k);
}

// ---- the floor as the round reads it -------------------------------------------------------------------------------

/** Followers in the order they joined: eaters eat, strikers strike and triggers fire in it. */
/** A held rule's `n`, or 0 when it is not held (the slice's ten that add to a number). */
export const keepsakeN = (es: EncSim, k: "tendMore" | "deathsFeed" | "fryAtStart" | "twoColours" | "gulpMore" | "inkedVent" | "eatMore" | "ventKin"): number => keepsake(es, k)?.n ?? 0;

export const byJoined = (fs: readonly Follower[]): Follower[] => [...fs].sort((a, b) => a.joined - b.joined);

export const followerById = (s: FallState, id: number): Follower | undefined => s.followers.find((f) => f.id === id);

/** The biggest of these by size now (13): a tie goes to the first to join. */
export function biggest(es: EncSim, s: FallState, fs: readonly Follower[]): Follower | undefined {
  return [...fs].sort((a, b) => sizeOf(es, s, b) - sizeOf(es, s, a) || a.joined - b.joined)[0];
}

/** The smallest of these by size now: a tie goes to the first to join. */
export function smallest(es: EncSim, s: FallState, fs: readonly Follower[]): Follower | undefined {
  return [...fs].sort((a, b) => sizeOf(es, s, a) - sizeOf(es, s, b) || a.joined - b.joined)[0];
}

/** A follower's toughness left this round. */
export const toughLeft = (es: EncSim, s: FallState, f: Follower): number => toughnessOf(es, s, f) - f.damage;

/** Whether this foe is a kin (a foe without the fall's data is none). */
export const isKin = (es: EncSim, e: EnemyState): boolean => foeOf(es.game, e.enemy)?.role === "kin";

const stingsOf = (es: EncSim, e: EnemyState): number => foeOf(es.game, e.enemy)?.stings ?? 0;

const has = (e: EnemyState, status: string): boolean => ((e.statuses as Readonly<Record<string, number>>)[status] ?? 0) > 0;

/** Whether a kin shows Guard this turn (a hidden intent shows nothing). */
function showsGuard(es: EncSim, e: EnemyState): boolean {
  if (e.intent === null || e.intent.hesitate || intentHidden(es, e.uid)) return false;
  const action = actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty);
  return opsIn(action.effect).some((op) => op.op === "mech" && op.id === FALL && op.ev === "guard");
}

/** The orders the round takes: a follower standing, each order one it may take; the rest wait (promise 4, 5). */
export function ordersTaken(es: EncSim, s: FallState, orders: readonly Order[]): Order[] {
  return orders.filter((o) => {
    const f = followerById(s, o.follower);
    if (f === undefined || o.kind === "w") return false;
    if (o.kind === "g") return o.guards !== undefined;
    if (f.isNew || f.rested) return false;
    return o.kind !== "t" || keywordN(es.game, f, "tend") > 0;
  });
}

/** The strikers these orders name, in the order they joined. */
export function strikersOf(es: EncSim, s: FallState, orders: readonly Order[]): Follower[] {
  const ids = new Set(ordersTaken(es, s, orders).filter((o) => o.kind === "s").map((o) => o.follower));
  return byJoined(s.followers.filter((f) => ids.has(f.id)));
}

/** The first striker of these, by the order they joined. */
const firstOf = (strikers: readonly Follower[]): Follower | undefined => byJoined(strikers)[0];

/** Shoal's bonus for each other Shoal striker: 1, or Lantern Shard's n (F14 `keepsPlace` "free" turns the Shard off). */
function shoalEach(es: EncSim, t: FallTuning): number {
  if (t.keepsPlace !== "cost") return 1;
  return Math.max(1, ...fallKeepsakes(es.game, es.run).flatMap((k) => (k.k === "shoalMore" ? [k.n] : [])));
}

/** A striker's power as it strikes: `powerOf` and Shoal's +1 for each other Shoal follower striking with it, and Lantern Shark's. */
export function strikePower(es: EncSim, s: FallState, f: Follower, strikers: readonly Follower[]): number {
  const { game } = es;
  let p = powerOf(es, s, f);
  if (hasKeyword(game, f, "shoal")) {
    const others = strikers.filter((o) => o.id !== f.id && hasKeyword(game, o, "shoal")).length;
    p += others * shoalEach(es, fallTuning(game));
    // Lantern Shark: Maren's other Shoal strikers get +power while it stands, striking or not.
    for (const l of s.followers) if (l.id !== f.id) for (const st of staticsOfFollower(game, l)) if (st.st === "shoalStrikers") p += st.power;
  }
  if (!s.struckThisFight && firstOf(strikers)?.id === f.id) for (const k of fallKeepsakes(es.game, es.run)) if (k.k === "firstStrikerFight") p += k.power;
  return p;
}

/** Whether a striker carries Through: its keyword, Shark Tooth's first striker each turn, Bill Chip's each fight. */
export function strikerThrough(es: EncSim, s: FallState, f: Follower, strikers: readonly Follower[]): boolean {
  if (hasKeyword(es.game, f, "through")) return true;
  if (firstOf(strikers)?.id !== f.id) return false;
  return fallKeepsakes(es.game, es.run).some((k) => (k.k === "firstStrikerThrough" && !s.struckThisTurn) || (k.k === "firstStrikerFight" && !s.struckThisFight));
}

/** What a kin deals a striker it blocks: its power, `stings` more, Shell less. */
export const blockHits = (es: EncSim, s: FallState, e: EnemyState, f: Follower): number => Math.max(0, foePowerOf(es, s, e) + stingsOf(es, e) - keywordN(es.game, f, "shell"));

/**
 * The kin's blocks for these orders, by the rule on the screen (3.3): each ready kin, biggest first (a tie the
 * leftmost), steps in front of the biggest striker it can kill and live through; failing that, the biggest it can kill;
 * failing that, a kin that shows Guard or stings steps in front of the biggest striker. Dazzled and Grabbed kin do not
 * block, and a striker meets one kin. What the screen draws before End turn and the round does (promise 9).
 */
export function kinBlocks(es: EncSim, s: FallState, orders: readonly Order[]): readonly KinBlock[] {
  const strikers = strikersOf(es, s, orders);
  if (strikers.length === 0) return [];
  const kin = kinBySize(es, s).filter((e) => e.hp > 0 && !has(e, STATUS.dazzled) && !has(e, STATUS.grabbed));
  const open = [...strikers];
  const out: KinBlock[] = [];
  for (const k of kin) {
    if (open.length === 0) break;
    const kills = (f: Follower) => blockHits(es, s, k, f) >= toughLeft(es, s, f);
    const lives = (f: Follower) => strikePower(es, s, f, strikers) < k.hp;
    const pick =
      biggest(es, s, open.filter((f) => kills(f) && lives(f))) ??
      biggest(es, s, open.filter(kills)) ??
      (showsGuard(es, k) || stingsOf(es, k) > 0 ? biggest(es, s, open) : undefined);
    if (pick === undefined) continue;
    out.push({ kin: k.uid as number, striker: pick.id });
    open.splice(open.indexOf(pick), 1);
  }
  return out;
}

/** The Bite's price in her health now (F13 `bite-price`): 2 and 1 more each Bite this fight; flat 2; by rule, flat 2. */
export function bitePrice(game: Game, s: FallState): number {
  const b = fallTuning(game).bite;
  return b.form === "rising" ? b.price + b.step * s.bites : b.price;
}

// ---- events and triggers -----------------------------------------------------------------------------------------

const aboutFollower = (f: Follower, more: Omit<MechAbout, "block" | "card"> = {}): MechAbout => (f.card === null ? { block: f.id, ...more } : { block: f.id, card: f.card as CardUid, ...more });

export const emitFall = (es: EncSim, ev: string, n: number, about?: MechAbout): void => emitMech(es, FALL, ev, n, undefined, about);

/** The fires of the turn's end being forecast (`endTurn.forecast`), or null when none is. */
let recording: PayloadFire[] | null = null;

/** Runs a turn's end and returns the cards it fired, in order (core PayloadFire). */
export function firesOf(run: () => void): readonly PayloadFire[] {
  const outer = recording;
  const fires: PayloadFire[] = [];
  recording = fires;
  try {
    run();
  } finally {
    recording = outer;
  }
  return fires;
}

/** A follower's clauses firing: recorded for the forecast, then done by `doClauses`. */
function fire(es: EncSim, s: FallState, f: Follower, does: readonly Clause[]): void {
  if (recording !== null && f.card !== null) {
    const card = f.card as CardUid;
    recording.push({ at: Math.max(0, s.followers.indexOf(f)), card, tier: f.tier, times: recording.filter((x) => x.card === card).length + 1 });
  }
  doClauses(es, s, does, { card: f.card as CardUid | null, target: null, self: f });
}

/** A follower's triggers of one kind, fired in its words' order and recorded for the forecast. */
export function fireOwn(es: EncSim, s: FallState, f: Follower, when: "eats" | "turnEnd" | "survives"): void {
  for (const t of triggersOf(es, f, when)) if (es.enc.outcome === null) fire(es, s, f, t.does);
}

/** A follower eats up to `n` now: each bite +1/+1 till the fight ends (promise 7). Its `eats` triggers fire. Returns the bites. */
export function eatNow(es: EncSim, s: FallState, f: Follower, n: number, ev: string): number {
  const took = takeOut(s, n);
  if (took <= 0) return 0;
  f.bites += took;
  emitFall(es, ev, took, aboutFollower(f));
  fireOwn(es, s, f, "eats");
  return took;
}

/** Maren's Bite: her health for 1 of the hunter's, past every kin (promise 14). */
function biteNow(es: EncSim, s: FallState, price: number): void {
  const hunter = theHunter(es);
  if (hunter === null) return;
  loseHp(es, { unit: "player" }, price, FALL_SOURCE);
  loseHp(es, { unit: "enemy", uid: hunter }, 1, FALL_SOURCE);
  s.bites += 1;
  emitFall(es, FALL_EV.bite, price, { foe: hunter });
  sinkNow(es, s);
}

// ---- the round ---------------------------------------------------------------------------------------------------

const NONE: FallPayload = { orders: [], ink: false, bite: false, spend: [] };

/** 6c: Gulp before damage, `strikes` triggers, then every pair's damage at once, read before any lands; the dead sink. */
function strike(es: EncSim, s: FallState, orders: readonly Order[], ate: Set<number>): void {
  const { game } = es;
  const strikers = strikersOf(es, s, orders);
  if (strikers.length === 0) return;
  const blocks = kinBlocks(es, s, orders);
  const hollow = keepsake(es, "hollowStone");
  for (const f of strikers) {
    const gulp = keywordN(game, f, "gulp");
    const n = Math.max(gulp > 0 ? gulp + keepsakeN(es, "gulpMore") : 0, hollow?.eat ?? 0);
    if (n > 0 && eatNow(es, s, f, n, FALL_EV.gulp) > 0) ate.add(f.id);
  }
  const shoal = strikers.filter((f) => hasKeyword(game, f, "shoal"));
  for (const f of strikers) {
    for (const t of triggersOf(es, f, "strikes")) {
      if (t.when !== "strikes" || es.enc.outcome !== null) continue;
      const others = shoal.filter((o) => o.id !== f.id).length;
      if (t.strikesWith === undefined || others >= t.strikesWith) fire(es, s, f, t.does);
    }
  }
  if (es.enc.outcome !== null) return;
  const hunter = theHunter(es);
  const lands = strikers
    .filter((f) => followerById(s, f.id) !== undefined)
    .map((f) => {
      const power = strikePower(es, s, f, strikers);
      const block = blocks.find((b) => b.striker === f.id);
      const kin = block === undefined ? null : enemyByUid(es, block.kin as EnemyUid);
      if (kin === null) return { f, kin: null, toKin: 0, back: 0, toHunter: power };
      const toHunter = strikerThrough(es, s, f, strikers) ? Math.max(0, power - kin.hp) : 0;
      return { f, kin: kin.uid, toKin: power, back: blockHits(es, s, kin, f), toHunter };
    });
  s.struckThisTurn = true;
  s.struckThisFight = true;
  for (const l of lands) {
    if (l.kin === null) continue;
    l.f.damage += l.back;
    emitFall(es, FALL_EV.block, l.f.id, aboutFollower(l.f, { foe: l.kin }));
  }
  for (const l of lands) if (l.kin !== null) dealHit(es, FALL_SOURCE, null, { unit: "enemy", uid: l.kin }, l.toKin, false);
  for (const l of lands) {
    if (l.toHunter <= 0 || hunter === null || enemyByUid(es, hunter) === null) continue;
    const lost = dealHit(es, FALL_SOURCE, null, { unit: "enemy", uid: hunter }, l.toHunter, false);
    emitFall(es, FALL_EV.strike, lost, aboutFollower(l.f, { foe: hunter }));
  }
  sinkNow(es, s);
}

/** 6e: Bold, when the hunter lost no health this turn while a follower that could have struck did not eat (3.4). */
function readBold(es: EncSim, s: FallState, t: FallTuning, couldStrike: readonly number[], ate: ReadonlySet<number>): void {
  const hunter = theHunter(es);
  const e = hunter === null ? null : enemyByUid(es, hunter);
  if (e === null || hunter === null || e.hp < s.hunterAtStart) return;
  if (!couldStrike.some((id) => !ate.has(id))) return;
  if (t.bite.form === "byRule") {
    const price = bitePrice(es.game, s);
    if (es.run.hp > price) return biteNow(es, s, price);
  }
  const rise = t.bold === "rising" ? s.bold + 1 : 1;
  s.bold += 1;
  s.boldSum += rise;
  changeStacks(es, { unit: "enemy", uid: hunter }, STATUS.bold, rise);
  emitFall(es, FALL_EV.bold, rise, { foe: hunter });
}

/** The module's `hooks.turnEnd`: the round of 3.2 step 6, in order (the header). */
export function fallTurnEnd(es: EncSim, s: FallState, end: TurnEnd): void {
  sinkNow(es, s);
  const parsed = parsePayload(end.payload);
  const p = "refused" in parsed ? NONE : parsed;
  spendExtra(es, s, p.spend);
  const t = fallTuning(es.game);
  const orders = ordersTaken(es, s, p.orders);
  const kindOf = (f: Follower) => orders.find((o) => o.follower === f.id)?.kind;
  // Bold reads who could have struck as the round began: a follower that joined before this turn (3.4).
  const couldStrike = s.followers.filter((f) => !f.isNew && !f.rested).map((f) => f.id);
  const ate = new Set<number>();
  const hollow = keepsake(es, "hollowStone");

  // 6a: eaters in the order they joined; under Hollow Stone guards eat as they act and nobody rests.
  for (const f of byJoined(s.followers)) {
    const kind = kindOf(f);
    if (kind === "e") {
      if (eatNow(es, s, f, t.eat + keepsakeN(es, "eatMore"), FALL_EV.eat) > 0) ate.add(f.id);
      if (hollow === undefined) f.rested = true;
    } else if (kind === "g" && hollow !== undefined && eatNow(es, s, f, hollow.eat, FALL_EV.eat) > 0) ate.add(f.id);
    if (es.enc.outcome !== null) return;
  }

  // 6b: the Bite, while her health is above its price (problem refuses the rest), and a Keeper that vents first.
  if (p.bite && t.bite.form !== "byRule" && es.run.hp > bitePrice(es.game, s)) biteNow(es, s, bitePrice(es.game, s));
  if (es.enc.outcome !== null) return;
  const ventsFirst = (f: Follower) => staticsOfFollower(es.game, f).some((st) => st.st === "ventFirst");
  for (const f of byJoined(s.followers.filter(ventsFirst))) fireOwn(es, s, f, "turnEnd");
  if (es.enc.outcome !== null) return;

  // 6c
  const shoalStruck = strikersOf(es, s, orders).filter((f) => hasKeyword(es.game, f, "shoal")).length;
  strike(es, s, orders, ate);
  if (es.enc.outcome !== null) return;

  // 6d: tenders, then the floor's own at the end of the turn.
  for (const f of byJoined(s.followers)) {
    if (kindOf(f) !== "t") continue;
    const n = keywordN(es.game, f, "tend") + keepsakeN(es, "tendMore");
    putIn(es, s, n, true);
    f.rested = true;
    emitFall(es, FALL_EV.tend, n, aboutFollower(f));
  }
  for (const f of byJoined(s.followers)) {
    if (followerById(s, f.id) === undefined || es.enc.outcome !== null) continue;
    if (!ventsFirst(f)) fireOwn(es, s, f, "turnEnd");
    for (const trig of triggersOf(es, f, "shoalStrike")) if (trig.when === "shoalStrike" && shoalStruck >= trig.least && es.enc.outcome === null) fire(es, s, f, trig.does);
  }
  const glass = keepsake(es, "shoalVent");
  if (glass !== undefined && shoalStruck >= glass.least && es.enc.outcome === null) doClauses(es, s, [{ do: "vent", n: glass.n }], { card: null, target: null, self: null });
  if (es.enc.outcome !== null) return;

  // 6e
  readBold(es, s, t, couldStrike, ate);
  if (es.enc.outcome !== null) return;

  // Cuttlebone: when she inks (her flag and the ink takes it, or the fight's first given), Vent before the ink bills.
  const ink = inkOf(es);
  const inks = ink !== null && (inkGiven(es, ink) || (p.ink && inkRefused(es.game, es) === null));
  if (inks && keepsakeN(es, "inkedVent") > 0) doClauses(es, s, [{ do: "vent", n: keepsakeN(es, "inkedVent") }], { card: null, target: null, self: null });
  if (es.enc.outcome !== null) return;
  // F7's lasting Black Water: a turn she inks after a follower of hers struck, the hunter takes its number for each ink
  // this fight, this turn's counted (the ink counts it after the fall's turn end).
  if (inks && s.inkLine > 0 && s.struckThisTurn) doClauses(es, s, [{ do: "damage", n: s.inkLine * (ink.inks + 1), to: "hunter" }], { card: null, target: null, self: null });
  if (es.enc.outcome !== null) return;

  s.orders = orders.filter((o) => followerById(s, o.follower) !== undefined);
  s.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
  s.putDown = 0;
}

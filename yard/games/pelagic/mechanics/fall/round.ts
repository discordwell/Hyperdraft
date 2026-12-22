// The round at the turn's end (T4 unit fall-round; 3.2 step 6, promises 5 to 7, 9, 13, 14, 22, 23). `fallTurnEnd` is
// the module's `hooks.turnEnd`. In order:
//   the hand's spend step (`spendExtra`, fall-play), then
//   6a eating, eaters in the order they joined (promise 7); each is tapped;
//   6b a Vent Keeper with `ventFirst` vents here, before the strikes;
//   6c the strikers' Gulp (Hollow Stone's too, floor.ts `gulpOf`) and their `strikes` triggers, then under Gizzard
//      Stone the Gulp of every follower with another order, then the kin's blocks (`blocksNow`), then the damage of every pair at once, read before any of it lands: Shoal's bonus (promise 23),
//      Lantern Shark's, Through, a kin's power back on its striker; every striker is tapped;
//   6d tending, then each follower's end-of-turn triggers and Lantern Shark's `shoalStrike`.
// Each step emits its event (types.ts `FALL_EV`) with its `about`, and `sinkTheDead` runs after every hit. The orders
// are kept in `orders` for the hunt's turn (`beforeBlock`). The mana is emptied and `putDown` set to 0, and the kin untap
// last: the hunt's turn begins.
//
// Creature combat is Magic's (2026-12-21, the owner: "just do it the Magic way!"): a kin is its power and toughness on
// the attack and on the block alike; one that struck or ate in the hunt's turn is tapped (`FallState.tapped`) and cannot
// block in her next; what a strike sets off (Gulp, a `strikes` trigger) happens before the kin block, so a kin reads the
// numbers its striker strikes with; and a kin blocks as a sensible defender does (`blocksNow`), by no mark it shows.
//
// Readings settled here, where the synthesis leaves one open (docs/yard/pelagic/mechanic/as-built.md lists them):
// - a kin blocks one striker, and a striker meets one kin; a kin that can kill several picks the biggest (by size, a tie
//   the first to join), so the block rule names one striker for each kin;
// - under Lantern Shard (`shoalMore n`) Shoal gives n, not 1, for each other Shoal striker: its words' "+2 for each
//   other Shoal striker" is n 2 (Warm Stone's `ventMore` adds to Vent's 4; the Shard's n is Shoal's whole number);
// - Hollow Stone gives every follower of hers Gulp 2, and one with a larger Gulp of its own keeps the larger (floor.ts
//   `gulpOf`; the owner, 2026-12-21: "All followers gain Gulp 2.");
// - a Vent Keeper with `ventFirst` vents before the strikes every turn (11.6's "may" is no choice the payload holds).

import type { CardUid, EffectSource, EncSim, EnemyState, EnemyUid, Game, MechAbout, PayloadFire, TurnEnd } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, dealHit, emitMech, encSim, enemyByUid } from "../../../../packages/core/src/index.ts";
import type { BlockWhy, Clause, FallPayload, FallState, FallTuning, Follower, KeepsakeRule, KinBlock, Order } from "../types.ts";
import { FALL, FALL_EV, parsePayload } from "../types.ts";
import { inkGiven } from "../ink/bill.ts";
import { fallOf, inkOf } from "../state.ts";
import { doClauses, sinkNow, triggersOf } from "./cardop.ts";
import { fallKeepsakes, foeOf } from "./data.ts";
import { canBlock, foePowerOf, gulpMore, gulpOf, keywordOf, kinBySize, powerOf, putIn, sizeOf, staticsOfFollower, takeOut, theHunter, toughnessOf } from "./floor.ts";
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
export const keepsakeN = (es: EncSim, k: "tendMore" | "deathsFeed" | "fryAtStart" | "twoColours" | "inkedVent" | "eatMore" | "ventKin"): number => keepsake(es, k)?.n ?? 0;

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

/** Whether a kin stings: any damage it deals a follower kills it. */
export const stings = (es: EncSim, e: EnemyState): boolean => foeOf(es.game, e.enemy)?.stings === true;

/** The orders the round takes: a follower standing, each order one it may take; the rest wait (promise 4, 5). */
export function ordersTaken(es: EncSim, s: FallState, orders: readonly Order[]): Order[] {
  return orders.filter((o) => {
    const f = followerById(s, o.follower);
    if (f === undefined || o.kind === "w") return false;
    if (o.kind === "g") return o.guards !== undefined;
    if (f.isNew || f.tapped) return false;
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

/** A part of a strike and where it comes from: the follower's own power, the other Shoal strikers, a Lantern Shark, a keepsake. */
export type StrikePart = { readonly by: "power" | "shoal" | "shark" | "keepsake"; readonly n: number };

/**
 * A striker's power as it strikes, by its parts: `powerOf`, Shoal's +1 for each other Shoal striker, Lantern Shark's, and
 * a keepsake's for the first striker. The one place the sum is made: the page's working shows the same parts.
 */
export function strikeParts(es: EncSim, s: FallState, f: Follower, strikers: readonly Follower[]): readonly StrikePart[] {
  const { game } = es;
  const parts: StrikePart[] = [{ by: "power", n: powerOf(es, s, f) }];
  const add = (by: StrikePart["by"], n: number): void => void (n !== 0 && parts.push({ by, n }));
  if (hasKeyword(game, f, "shoal")) {
    const others = strikers.filter((o) => o.id !== f.id && hasKeyword(game, o, "shoal")).length;
    add("shoal", others * shoalEach(es, fallTuning(game)));
    // Lantern Shark: Maren's other Shoal strikers get +power while it stands, striking or not.
    for (const l of s.followers) if (l.id !== f.id) for (const st of staticsOfFollower(game, l)) if (st.st === "shoalStrikers") add("shark", st.power);
  }
  if (!s.struckThisFight && firstOf(strikers)?.id === f.id) for (const k of fallKeepsakes(es.game, es.run)) if (k.k === "firstStrikerFight") add("keepsake", k.power);
  return parts;
}

/** A striker's power as it strikes: the sum of its parts. */
export const strikePower = (es: EncSim, s: FallState, f: Follower, strikers: readonly Follower[]): number => strikeParts(es, s, f, strikers).reduce((n, x) => n + x.n, 0);

/** Whether a striker carries Through: its keyword, Shark Tooth's first striker each turn, Bill Chip's each fight. */
export function strikerThrough(es: EncSim, s: FallState, f: Follower, strikers: readonly Follower[]): boolean {
  if (hasKeyword(es.game, f, "through")) return true;
  if (firstOf(strikers)?.id !== f.id) return false;
  return fallKeepsakes(es.game, es.run).some((k) => (k.k === "firstStrikerThrough" && !s.struckThisTurn) || (k.k === "firstStrikerFight" && !s.struckThisFight));
}

/** What a kin deals a follower it meets, on the block and on the attack alike: its power, less the follower's Shell. */
export const kinDeals = (es: EncSim, s: FallState, e: EnemyState, f: Follower): number => Math.max(0, foePowerOf(es, s, e) - keywordN(es.game, f, "shell"));

/** Whether a kin that meets a follower kills it: its damage is all the follower has left, or it stings and does any. */
export function kinKills(es: EncSim, s: FallState, e: EnemyState, f: Follower): boolean {
  const n = kinDeals(es, s, e, f);
  return n > 0 && (stings(es, e) || n >= toughLeft(es, s, f));
}

/** Damage on a follower from a foe's blow; a sting's, where it does any, is at least what kills it. */
export function takesBlow(es: EncSim, s: FallState, f: Follower, n: number, sting: boolean): void {
  f.damage = sting && n > 0 ? Math.max(f.damage + n, toughnessOf(es, s, f)) : f.damage + n;
}

/** A kin before a striker, and why (`KinBlock`), while the blocks are worked out. */
type Pair = { readonly k: EnemyState; readonly f: Follower; readonly why: BlockWhy };

/**
 * The kin's blocks as the strikers stand to strike, by the rule on the screen (3.3). Each untapped kin, biggest first (a
 * tie the leftmost), blocks one striker, the biggest there is of the first kind it finds: one it kills and lives; one it
 * lives through; one it trades with, both dying. It lets the rest by, unless the strikes that reach the hunter would
 * fell it: then a kin throws itself in front of the hardest of them, one with no block of its own first, until the hunter
 * lives, or not at all where that cannot be done. A tapped, Dazzled or Grabbed kin does not block (floor.ts `canBlock`).
 */
export function blocksNow(es: EncSim, s: FallState, strikers: readonly Follower[]): readonly KinBlock[] {
  const kin = kinBySize(es, s).filter((e) => canBlock(s, e));
  if (kin.length === 0 || strikers.length === 0) return [];
  const power = new Map(strikers.map((f) => [f.id, strikePower(es, s, f, strikers)]));
  const kills = (k: EnemyState, f: Follower): boolean => kinKills(es, s, k, f);
  const lives = (k: EnemyState, f: Follower): boolean => power.get(f.id)! < k.hp;
  const looks: readonly { readonly why: BlockWhy; readonly at: (k: EnemyState, f: Follower) => boolean }[] = [
    { why: "kills", at: (k, f) => kills(k, f) && lives(k, f) },
    { why: "lives", at: lives },
    { why: "trades", at: kills },
  ];
  const open = [...strikers];
  const pairs: Pair[] = [];
  for (const k of kin) {
    for (const { why, at } of looks) {
      const f = biggest(es, s, open.filter((x) => at(k, x)));
      if (f === undefined) continue;
      pairs.push({ k, f, why });
      open.splice(open.indexOf(f), 1);
      break;
    }
  }
  return saving(es, s, strikers, kin, pairs, power).map(({ k, f, why }) => ({ kin: k.uid as number, striker: f.id, why }));
}

/** The blocks as they are where they keep the hunter standing, or where no block would; else with as many kin thrown in front of the hardest strikes as do. */
function saving(es: EncSim, s: FallState, strikers: readonly Follower[], kin: readonly EnemyState[], pairs: readonly Pair[], power: ReadonlyMap<number, number>): readonly Pair[] {
  const uid = theHunter(es);
  const health = uid === null ? 0 : (enemyByUid(es, uid)?.hp ?? 0);
  const whole = (f: Follower): number => power.get(f.id)!;
  /** What this kin before this striker keeps from the hunter: all of it, or with Through as much as the kin's toughness. */
  const stops = (k: EnemyState, f: Follower): number => (strikerThrough(es, s, f, strikers) ? Math.min(whole(f), k.hp) : whole(f));
  let now = pairs;
  const reaches = (): number => strikers.reduce((n, f) => n + whole(f), 0) - now.reduce((n, p) => n + stops(p.k, p.f), 0);
  while (reaches() >= health) {
    const f = strikers.filter((x) => now.every((p) => p.f !== x)).sort((a, b) => whole(b) - whole(a) || a.joined - b.joined)[0];
    if (f === undefined) return pairs;
    // Each kin by what it would stop here less what it stops where it stands: the most, and of a tie the smallest kin.
    let best: { readonly k: EnemyState; readonly more: number } | null = null;
    for (const k of [...kin].reverse()) {
      const at = now.find((p) => p.k === k);
      const more = stops(k, f) - (at === undefined ? 0 : stops(k, at.f));
      if (more > (best?.more ?? 0)) best = { k, more };
    }
    if (best === null) return pairs;
    const { k } = best;
    now = [...now.filter((p) => p.k !== k), { k, f, why: "saves" }];
  }
  return now;
}

/**
 * The kin's blocks for these orders: what the screen draws before End turn and the round does (promise 9). Pure: what
 * happens before the blocks (eaters, a Keeper that vents first, a striker's Gulp and its `strikes` triggers) is done on
 * a copy of the fight, so the blocks read the numbers the strikes land with.
 */
export function kinBlocks(es: EncSim, s: FallState, orders: readonly Order[]): readonly KinBlock[] {
  const strikers = strikersOf(es, s, orders);
  if (strikers.length === 0 || !es.enc.enemies.some((e) => isKin(es, e) && canBlock(s, e))) return [];
  return asTheyStrike(es, s, orders, (at, copy, on) => blocksNow(at, copy, on)) ?? [];
}

/** Each striker as it strikes for these orders, what it eats first in it: its power and toughness, and its strike by its parts. */
export type StrikerAhead = { readonly striker: number; readonly power: number; readonly toughness: number; readonly parts: readonly StrikePart[] };
export function strikesAhead(es: EncSim, s: FallState, orders: readonly Order[]): readonly StrikerAhead[] {
  if (strikersOf(es, s, orders).length === 0) return [];
  return asTheyStrike(es, s, orders, (at, copy, on) => on.map((f) => ({ striker: f.id, power: powerOf(at, copy, f), toughness: toughnessOf(at, copy, f), parts: strikeParts(at, copy, f, on) }))) ?? [];
}

/**
 * Reads the fight as the strikers strike, everything of hers that comes before it done (`beforeBlocks`): on the fight
 * itself where nothing does, else on a copy. Null where the fight ends first.
 */
function asTheyStrike<T>(es: EncSim, s: FallState, orders: readonly Order[], read: (es: EncSim, s: FallState, strikers: readonly Follower[]) => T): T | null {
  const strikers = strikersOf(es, s, orders);
  const stirs = (f: Follower): boolean => (s.fall > 0 && gulpOf(es, f) > 0) || triggersOf(es, f, "strikes").length > 0;
  const first = s.fall > 0 && (orders.some((o) => o.kind === "e") || s.followers.some((f) => ventsFirst(es, f)));
  if (!first && !strikers.some(stirs)) return read(es, s, strikers);
  const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
  const copy = fallOf(at)!;
  const outer = recording;
  recording = null;
  try {
    beforeBlocks(at, copy, ordersTaken(at, copy, orders));
  } finally {
    recording = outer;
  }
  return at.enc.outcome === null ? read(at, copy, strikersOf(at, copy, orders)) : null;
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

// ---- the round ---------------------------------------------------------------------------------------------------

const NONE: FallPayload = { orders: [], ink: false, spend: [] };

/** Whether a follower vents before the strikes (Vent Keeper practised). */
const ventsFirst = (es: EncSim, f: Follower): boolean => staticsOfFollower(es.game, f).some((st) => st.st === "ventFirst");

/**
 * 6a, 6b and the start of 6c, everything of hers that comes before a kin blocks: eaters in the order they joined, each
 * tapped; a Keeper that vents first; then each striker's Gulp and its `strikes` triggers, and the others' Gulp where a
 * keepsake gives it.
 */
function beforeBlocks(es: EncSim, s: FallState, orders: readonly Order[]): void {
  const eaters = new Set(orders.filter((o) => o.kind === "e").map((o) => o.follower));
  for (const f of byJoined(s.followers)) {
    if (!eaters.has(f.id)) continue;
    eatNow(es, s, f, fallTuning(es.game).eat + keepsakeN(es, "eatMore"), FALL_EV.eat);
    f.tapped = true;
    if (es.enc.outcome !== null) return;
  }
  for (const f of byJoined(s.followers.filter((x) => ventsFirst(es, x)))) fireOwn(es, s, f, "turnEnd");
  if (es.enc.outcome !== null) return;

  const gulps = (f: Follower): void => {
    const gulp = gulpOf(es, f);
    if (gulp > 0) eatNow(es, s, f, gulp + gulpMore(es), FALL_EV.gulp);
  };
  const strikers = strikersOf(es, s, orders);
  for (const f of strikers) gulps(f);
  const shoal = strikers.filter((f) => hasKeyword(es.game, f, "shoal"));
  for (const f of strikers) {
    for (const t of triggersOf(es, f, "strikes")) {
      if (t.when !== "strikes" || es.enc.outcome !== null) continue;
      const others = shoal.filter((o) => o.id !== f.id).length;
      if (t.strikesWith === undefined || others >= t.strikesWith) fire(es, s, f, t.does);
    }
  }
  // Gizzard Stone (the owner, 2026-12-21: "Gulp triggers on any action, not only attacking (attackers eat first)"): once
  // the strikers are done, each follower with another order gulps too, in the order they joined; one that waits does not.
  if (keepsake(es, "gulpAny") === undefined) return;
  const acts = new Set(orders.filter((o) => o.kind !== "s" && o.kind !== "w").map((o) => o.follower));
  for (const f of byJoined(s.followers)) if (acts.has(f.id) && es.enc.outcome === null) gulps(f);
}

/** The rest of 6c: the kin block (`blocksNow`), every pair's damage at once, read before any lands; the strikers are tapped and the dead sink. */
function strike(es: EncSim, s: FallState, orders: readonly Order[]): void {
  const strikers = strikersOf(es, s, orders);
  if (strikers.length === 0) return;
  const blocks = blocksNow(es, s, strikers);
  const hunter = theHunter(es);
  const lands = strikers.map((f) => {
    const power = strikePower(es, s, f, strikers);
    const block = blocks.find((b) => b.striker === f.id);
    const kin = block === undefined ? null : enemyByUid(es, block.kin as EnemyUid);
    if (kin === null) return { f, kin: null, sting: false, toKin: 0, back: 0, toHunter: power };
    const toHunter = strikerThrough(es, s, f, strikers) ? Math.max(0, power - kin.hp) : 0;
    return { f, kin: kin.uid, sting: stings(es, kin), toKin: power, back: kinDeals(es, s, kin, f), toHunter };
  });
  s.struckThisTurn = true;
  s.struckThisFight = true;
  for (const l of lands) {
    l.f.tapped = true;
    if (l.kin === null) continue;
    takesBlow(es, s, l.f, l.back, l.sting);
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

/** The module's `hooks.turnEnd`: the round of 3.2 step 6, in order (the header). */
export function fallTurnEnd(es: EncSim, s: FallState, end: TurnEnd): void {
  sinkNow(es, s);
  const parsed = parsePayload(end.payload);
  const p = "refused" in parsed ? NONE : parsed;
  spendExtra(es, s, p.spend);
  const orders = ordersTaken(es, s, p.orders);
  const kindOf = (f: Follower) => orders.find((o) => o.follower === f.id)?.kind;

  // 6a, 6b, and what the strikes set off before the kin block.
  beforeBlocks(es, s, orders);
  if (es.enc.outcome !== null) return;

  // 6c
  const shoalStruck = strikersOf(es, s, orders).filter((f) => hasKeyword(es.game, f, "shoal")).length;
  strike(es, s, orders);
  if (es.enc.outcome !== null) return;

  // 6d: tenders, then the floor's own at the end of the turn.
  for (const f of byJoined(s.followers)) {
    if (kindOf(f) !== "t") continue;
    const n = keywordN(es.game, f, "tend") + keepsakeN(es, "tendMore");
    putIn(es, s, n, true);
    f.tapped = true;
    emitFall(es, FALL_EV.tend, n, aboutFollower(f));
  }
  for (const f of byJoined(s.followers)) {
    if (followerById(s, f.id) === undefined || es.enc.outcome !== null) continue;
    if (!ventsFirst(es, f)) fireOwn(es, s, f, "turnEnd");
    for (const trig of triggersOf(es, f, "shoalStrike")) if (trig.when === "shoalStrike" && shoalStruck >= trig.least && es.enc.outcome === null) fire(es, s, f, trig.does);
  }
  const glass = keepsake(es, "shoalVent");
  if (glass !== undefined && shoalStruck >= glass.least && es.enc.outcome === null) doClauses(es, s, [{ do: "vent", n: glass.n }], { card: null, target: null, self: null });
  if (es.enc.outcome !== null) return;

  // Cuttlebone: when she inks (her flag and the ink takes it, or the fight's first given), Vent before the ink bills.
  const ink = inkOf(es);
  const inks = ink !== null && (inkGiven(es, ink) || p.ink);
  if (inks && keepsakeN(es, "inkedVent") > 0) doClauses(es, s, [{ do: "vent", n: keepsakeN(es, "inkedVent") }], { card: null, target: null, self: null });
  if (es.enc.outcome !== null) return;
  // F7's lasting Black Water: a turn she inks after a follower of hers struck, the hunter takes its number for each ink
  // this fight, this turn's counted (the ink counts it after the fall's turn end).
  if (inks && s.inkLine > 0 && s.struckThisTurn) doClauses(es, s, [{ do: "damage", n: s.inkLine * (ink.inks + 1), to: "hunter" }], { card: null, target: null, self: null });
  if (es.enc.outcome !== null) return;

  s.orders = orders.filter((o) => followerById(s, o.follower) !== undefined);
  s.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
  s.putDown = 0;
  // The hunt's turn begins: its kin untap (the owner, 2026-12-21, the Magic way).
  s.tapped = [];
}

// Whom the kin block, and what a strike of the hunt's meets (rules 5 and 9).
//
// The kin's rule is on the screen: each untapped kin, biggest first, blocks one striker: the biggest it kills and lives;
// else one it lives through; else one it trades with. It throws itself in front of others only to save the hunter. It
// reads all of a striker's strikes, so one that strikes three times is weighed as three. A kin blocks once a turn, for a
// strike made now as much as for one at the end.
//
// A strike of the hunt's meets its guards in the order she put them there. Without Through it stops at the first; with it, what
// the guard's toughness did not take goes on, and loses more at each guard. A guard hits a kin back, and never the hunter,
// but for one whose own rule says so (own.ts).

import type { ActionDef, EncSim, EnemyState, EnemyUid, HitAnswer, IncomingHit } from "../../../../packages/core/src/index.ts";
import { actionText, cloneState, computeHit, createLog, encSim, enemyByUid, enemyDef, evalAmount, hitFactors, opsIn, statusTableOf } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../state.ts";
import type { BlockWhy, Cause, Ev, FallState, FallTuning, Follower, KinBlock, Order, StrikeRef } from "../types.ts";
import { FALL_EV, payloadText, strikeNth } from "../types.ts";
import { FALL_SOURCE, HUNTS, acts, fallFoeDeals, hasActed, fallIntentHidden, foeCause, foeData, foeTakes, ruleCause, showMarks, shownAction } from "./foes.ts";
import { anyStatic, biggest, byId, canBlock, causeOf, floorStatic, foeMark, foeRead, has, isKin, keepsakeOf, keepsakeStatic, kinBySize, kinPower, leftOf, powerOf, sizeOf, staticOf, strikesOf, theHunter, topOf, toughnessOf } from "./floor.ts";
import { countTurn } from "./ledger.ts";
import { heldArms, ownBites, ownBitten, ownGoesAt, ownHears, ownHeeds, ownHoldsOut, ownParts } from "./own.ts";
import { isPart, partsOf } from "./parts.ts";
import { ordersTaken } from "./payload.ts";
import { ENDED, bearerId, happen, hurtFrom, oneThing, tell } from "./queue.ts";
import { fallTurnEnd, setOut, strikersOf } from "./round.ts";
import { fallTuning } from "./tuning.ts";
import { draw } from "./verbs/card.ts";
import { dazzle, sting, weakBy, willWeakBy } from "./verbs/mark.ts";
import { hit, pump } from "./verbs/strike.ts";

/** What a Through strike loses more at its `i`th guard, from 0. */
export const throughLoss = (t: FallTuning, i: number): number => t.through[Math.min(i, t.through.length - 1)] ?? 0;

// ---- a follower's strike -------------------------------------------------------------------------------------------------

/** A part of a strike and where it comes from. */
export type StrikePart = { readonly by: "power" | "shoal" | "first" | "held"; readonly n: number };

/** The flag that keeps who makes her first strike of the turn, by its id, until that strike has landed; `LANDED` from then on. */
export const FIRST = "turn.first";
export const LANDED = -1;
/** What the Sword Tip adds to her first strike of the turn, which it also gives Through; 0 for any other. */
const firstAdds = (es: EncSim, s: FallState, f: Follower): number => (s.flags[FIRST] === f.id ? keepsakeStatic(es, s, "firststriker") : 0);
/** Whether its strikes go on past what blocks it. */
export const goesThrough = (es: EncSim, s: FallState, f: Follower): boolean => has(es, s, f, "through") || firstAdds(es, s, f) > 0;

/** The flag of a follower that has set out on a strike this turn, at END TURN or before it, by who it is: one that leaves and joins again is the same one. */
const STRUCK = "turn.struck ";
/** How many of those have sunk since: where Shoal counts the turn's dead too, each is counted once. */
const STRUCK_SUNK = "turn.strucksunk";
export const setsForth = (s: FallState, f: Follower): void => void (s.flags[STRUCK + bearerId(s, topOf(s, f))] = 1);
export const hasSunk = (s: FallState, f: Follower): void => void (s.flags[STRUCK + bearerId(s, f)] === 1 && (s.flags[STRUCK_SUNK] = (s.flags[STRUCK_SUNK] ?? 0) + 1));
/** Whether it has set out on a strike this turn. */
export const hasStruck = (s: FallState, f: Follower): boolean => s.flags[STRUCK + bearerId(s, topOf(s, f))] === 1;
/** How many of hers have set out on a strike this turn. */
export const struck = (s: FallState): number => Object.keys(s.flags).filter((k) => k.startsWith(STRUCK)).length;
/** How many of the others strike this turn: those that have, one gone since too, and those told to. */
function othersStrike(es: EncSim, s: FallState, f: Follower): number {
  const who = new Set(Object.keys(s.flags).filter((k) => k.startsWith(STRUCK)).map((k) => k.slice(STRUCK.length)));
  for (const x of strikersOf(s)) if (strikesOf(es, s, x) > 0) who.add(bearerId(s, x));
  who.delete(bearerId(s, topOf(s, f)));
  return who.size + (floorStatic(es, s, "shoal_dead") > 0 ? s.ledger.turn.sunk - (s.flags[STRUCK_SUNK] ?? 0) : 0);
}

/** A follower's strike as it stands now, by its parts: its power, then Shoal. `beside`: how many strike with it at the least, whatever her orders say. */
export function strikeParts(es: EncSim, s: FallState, f: Follower, beside = 0): readonly StrikePart[] {
  const others = has(es, s, f, "shoal") ? Math.max(beside, othersStrike(es, s, f)) : 0;
  const shoal = others > 0 ? others * Math.max(1, anyStatic(es, s, "shoal_each")) : 0;
  const first = firstAdds(es, s, f);
  const held = heldArms(s);
  return [{ by: "power", n: powerOf(es, s, f) }, ...(shoal > 0 ? [{ by: "shoal", n: shoal } as const] : []), ...(first > 0 ? [{ by: "first", n: first } as const] : []), ...(held > 0 ? [{ by: "held", n: held } as const] : [])];
}
export const strikePower = (es: EncSim, s: FallState, f: Follower, beside = 0): number => strikeParts(es, s, f, beside).reduce((n, p) => n + p.n, 0);

/** Whether no kin may step in front of it, `together` followers striking with it counted. */
export function isClear(es: EncSim, s: FallState, f: Follower, together: number): boolean {
  const crowd = keepsakeStatic(es, s, "mass_clear");
  return f.clear || (crowd > 0 && together >= crowd) || staticOf(es, s, f, "clear") > 0 || (floorStatic(es, s, "clear_shoal") > 0 && has(es, s, f, "shoal"));
}

// ---- whom the kin block ----------------------------------------------------------------------------------------------------

/** A striker as the kin weigh it: what each of its strikes does, and how many there are. */
type Striker = { readonly f: Follower; readonly power: number; readonly times: number };
/** How a striker's strikes go before this kin if nothing else happens: whether it dies, whether the kin lives, what reaches the hunter. */
type Bout = { readonly kills: boolean; readonly lives: boolean; readonly past: number };

function bout(es: EncSim, s: FallState, k: EnemyState, x: Striker): Bout {
  const shell = foeData(es, k)?.shell ?? 0;
  const back = Math.max(0, kinPower(es, s, k) - staticOf(es, s, x.f, "shell"));
  const through = goesThrough(es, s, x.f);
  const takes = Math.max(0, x.power - shell);
  let hp = k.hp;
  let left = leftOf(es, s, x.f);
  let past = 0;
  for (let i = 0; i < x.times && left > 0; i++) {
    if (hp <= 0) {
      past += x.power;
      continue;
    }
    if (through) past += Math.max(0, takes - hp - throughLoss(fallTuning(es.game), 0));
    hp -= takes;
    left -= back;
  }
  return { kills: left <= 0, lives: hp > 0, past };
}

type Pair = { readonly k: EnemyState; readonly x: Striker; readonly why: BlockWhy };
const LOOKS: readonly { readonly why: BlockWhy; readonly at: (b: Bout) => boolean }[] = [
  { why: "kills", at: (b) => b.kills && b.lives },
  { why: "lives", at: (b) => b.lives },
  { why: "trades", at: (b) => b.kills },
];

/** Whether this kin throws itself in front of a strike that would fell the hunter. One the hunter has a word of its own for (own.ts `holdsOut`) goes by that. */
export const throwsItself = (es: EncSim, s: FallState, e: EnemyState): boolean => canBlock(s, e) && ownHoldsOut(es, s, e) === false;

/**
 * The blocks for these strikers as they stand now. `together`: how many strike at once with them, where some have sunk
 * since. `times`: how often each strikes, where it is not by its own number (a strike made now is one). `clear`: no kin may
 * step in front of any of them. One that the hunter holds out itself (own.ts `holdsOut`) steps nowhere: it is before her
 * biggest whatever says that nothing blocks that one.
 */
export function blocksNow(es: EncSim, s: FallState, strikers: readonly Follower[], o: { readonly together?: number; readonly times?: number; readonly clear?: boolean } = {}): readonly KinBlock[] {
  const kin = kinBySize(es, s).filter((e) => canBlock(s, e) && ownHoldsOut(es, s, e) !== null);
  if (kin.length === 0) return [];
  const count = o.together ?? strikers.length;
  const all = strikers.map((f): Striker => ({ f, power: strikePower(es, s, f), times: o.times ?? strikesOf(es, s, f) }));
  // The biggest first; of two the same, the one that joined first.
  const strike = all.filter((x) => x.times > 0).sort((a, b) => sizeOf(es, s, b.f) - sizeOf(es, s, a.f) || a.f.joined - b.f.joined);
  const clear = strike.filter((x) => o.clear === true || isClear(es, s, x.f, count));
  const open = strike.filter((x) => !clear.includes(x));
  const pairs: Pair[] = [];
  const held = kin.filter((k) => ownHoldsOut(es, s, k) === true);
  for (const k of kin) {
    if (held.includes(k)) {
      const x = strike.find((y) => pairs.every((p) => p.x !== y));
      if (x === undefined) continue;
      pairs.push({ k, x, why: "held" });
      if (open.includes(x)) open.splice(open.indexOf(x), 1);
      continue;
    }
    const bouts = open.map((x) => ({ x, b: bout(es, s, k, x) }));
    for (const { why, at } of LOOKS) {
      const x = bouts.find(({ b }) => at(b))?.x;
      if (x === undefined) continue;
      pairs.push({ k, x, why });
      open.splice(open.indexOf(x), 1);
      break;
    }
  }
  return saving(es, s, clear, all, kin.filter((k) => throwsItself(es, s, k)), pairs).map(({ k, x, why }) => ({ kin: k.uid as number, striker: x.f.id, why }));
}

/**
 * The blocks as they are where the hunter lives through them, or where no block would save it; else with a kin thrown in
 * front of the hardest striker nobody blocks, and so on until the hunter lives.
 */
function saving(es: EncSim, s: FallState, clear: readonly Striker[], all: readonly Striker[], kin: readonly EnemyState[], pairs: readonly Pair[]): readonly Pair[] {
  const uid = theHunter(es);
  const health = uid === null ? 0 : (enemyByUid(es, uid)?.hp ?? 0);
  const whole = (x: Striker): number => x.power * x.times;
  /** What this kin keeps from the hunter where it stands. */
  const stops = (k: EnemyState, x: Striker): number => whole(x) - bout(es, s, k, x).past;
  let now = pairs;
  const reaches = (): number => all.reduce((n, x) => n + whole(x), 0) - now.reduce((n, p) => n + stops(p.k, p.x), 0);
  while (reaches() >= health) {
    const x = all.filter((y) => !clear.includes(y) && now.every((p) => p.x !== y)).sort((a, b) => whole(b) - whole(a) || a.f.joined - b.f.joined)[0];
    if (x === undefined) return pairs;
    // Each kin by what it would keep here less what it keeps where it stands; of two the same, the smallest kin.
    let best: { readonly k: EnemyState; readonly more: number } | null = null;
    for (const k of [...kin].reverse()) {
      const at = now.find((p) => p.k === k);
      const more = stops(k, x) - (at === undefined ? 0 : stops(k, at.x));
      if (more > (best?.more ?? 0)) best = { k, more };
    }
    if (best === null) return pairs;
    const { k } = best;
    now = [...now.filter((p) => p.k !== k), { k, x, why: "saves" }];
  }
  return now;
}

/** A copy of the fight, to try things on. */
const copyOf = (es: EncSim): EncSim => encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });

/**
 * Reads a copy of the fight as the strikers have set out on these orders: the eaters have eaten, the strikers gulped and
 * done what they do as they strike. `known`: the id the screen knows one by, which is another's on the copy once it has
 * left and joined again.
 */
function asTheyStrike<T>(es: EncSim, s: FallState, orders: readonly Order[], read: (es: EncSim, s: FallState, strikers: readonly Follower[], known: (f: Follower) => number) => T): T | null {
  if (!ordersTaken(es, s, orders).some((o) => o.kind === "s")) return null;
  const at = copyOf(es);
  const copy = fallOf(at)!;
  setOut(at, copy, orders);
  const ids = new Map(s.followers.map((f) => [bearerId(s, f), f.id]));
  return at.enc.outcome === null ? read(at, copy, strikersOf(copy), (f) => ids.get(bearerId(copy, f)) ?? f.id) : null;
}

/** How many were told to strike together, one that has sunk since too. */
export const together = (s: FallState): number => s.orders.filter((o) => o.kind === "s").length;

/** The blocks as they will be for these orders: what the screen draws before END TURN and the round does. Pure. */
export function kinBlocks(es: EncSim, s: FallState, orders: readonly Order[]): readonly KinBlock[] {
  if (!kinBySize(es, s).some((e) => canBlock(s, e))) return [];
  return asTheyStrike(es, s, orders, (at, copy, strikers, known) => blocksNow(at, copy, strikers, { together: together(copy) }).map((b) => ({ ...b, striker: known(byId(copy, b.striker)!) }))) ?? [];
}

/** Each striker as it sets out on these orders: its power and toughness, its strike by its parts, and how often it strikes: an eater may be her biggest by then. */
export type StrikerAhead = { readonly striker: number; readonly power: number; readonly toughness: number; readonly parts: readonly StrikePart[]; readonly times: number };
export function strikesAhead(es: EncSim, s: FallState, orders: readonly Order[]): readonly StrikerAhead[] {
  return (
    asTheyStrike(es, s, orders, (at, copy, strikers, known) =>
      strikers.map((f) => ({ striker: known(f), power: powerOf(at, copy, f), toughness: toughnessOf(at, copy, f), parts: strikeParts(at, copy, f), times: strikesOf(at, copy, f) })),
    ) ?? []
  );
}

// ---- the hunt's strikes, as they are shown ------------------------------------------------------------------------------------

/** A strike the hunt shows for this round, as it lands before any guard. A dark hunter's is `hidden`: no number, no words, and only its first is known. `lit`: a Dazzle lies on it, and `amount` is what that leaves. */
export type ShownStrike = { readonly ref: StrikeRef; readonly foe: EnemyUid; readonly amount: number; readonly flags: readonly string[]; readonly hidden?: true; readonly lit?: true };
/** One still to come, with no Dazzle on it, and what it would be with one. `misses`: it hits nobody. */
type Coming = ShownStrike & { readonly half: number; readonly misses: boolean };

export const hunterRef = (i: number): StrikeRef => (i === 0 ? "h" : `h${i + 1}`);

/** Every strike a dark hunter may make this round: as many as the most it ever makes in one, which who has met it knows. */
export function darkStrikes(es: EncSim, x: ShownStrike): readonly ShownStrike[] {
  const e = enemyByUid(es, x.foe);
  if (x.hidden !== true || e === null) return [x];
  const most = Math.max(1, ...enemyDef(es.game.content, e.enemy).pattern.actions.map((a) => opsIn(a.effect).filter((op) => op.op === "attack").length));
  return Array.from({ length: most }, (_, i) => ({ ...x, ref: hunterRef(i) }));
}

/** The flag of a strike of the hunter's that comes for no more than so much this round, by its ref (Trade Teeth); `EVERY` of all it makes. */
const TEETH = "turn.teeth ";
const EVERY = "all";
/** How many strikes of the hunt's are cut down so this round, as far as it is known: the one traded for, and the others together. */
export const cutShort = (s: FallState): number => Object.keys(s.flags).filter((k) => k.startsWith(TEETH)).length;
/** What a strike of the hunt's lands for, on the arm she sees and as it comes: half where a Dazzle lies on it, less by the Sting that weakens it, and never more than what one of hers has traded for it. */
function comesFor(s: FallState, ref: StrikeRef, whole: number, lit: boolean, weak: number): number {
  const most = Math.min(s.flags[TEETH + ref] ?? Infinity, typeof ref === "string" ? (s.flags[TEETH + EVERY] ?? Infinity) : Infinity);
  return Math.min(most, Math.max(0, (lit ? Math.floor(whole / 2) : whole) - weak));
}

/** The strikes the hunt shows now, in the order they come, whole; in its turn, those it has still to make. */
function coming(es: EncSim, s: FallState): readonly Coming[] {
  const out: Coming[] = [];
  let misses = s.flags["turn.miss"] ?? 0;
  const hunts = s.flags[HUNTS] === 1;
  const made = hunts ? (s.flags["turn.strikes"] ?? 0) : 0;
  for (const e of es.enc.enemies) {
    const kin = isKin(es, e);
    const marks = foeRead(s, e.uid);
    const action = shownAction(es, e);
    if (action === null || e.hp <= 0 || e.justIn || e.intent?.hesitate === true || (kin && (marks.dazzled > 0 || (hunts && hasActed(s, e.uid))))) continue;
    if (fallIntentHidden(es, s, e.uid)) {
      out.push({ ref: "h", foe: e.uid, amount: 0, half: 0, misses: false, flags: [], hidden: true });
      continue;
    }
    const weak = hunts ? weakBy(s, e.uid) : willWeakBy(es, s, e.uid);
    const ctx = { source: { src: "enemy", enemy: e.uid } as const, target: null, subject: null, paired: false };
    let i = 0;
    for (const op of opsIn(action.effect)) {
      if (op.op !== "attack") continue;
      const whole = computeHit(fallFoeDeals(es, s, e.uid, evalAmount(es, op.amount, ctx)), e.statuses, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
      if (!kin && i++ < made) continue;
      const ref = kin ? (e.uid as number) : hunterRef(i - 1);
      const lands = (lit: boolean): number => (misses > 0 ? 0 : comesFor(s, ref, whole, lit, weak));
      out.push({ ref, foe: e.uid, amount: lands(false), half: lands(true), misses: misses > 0, flags: op.flags ?? [] });
      misses -= 1;
    }
  }
  return out;
}

/** The strikes the hunt shows now, in the order they come. `put`: those of the hunter's she has put a Dazzle on. */
export function shownStrikes(es: EncSim, put?: readonly StrikeRef[]): readonly ShownStrike[] {
  const s = fallOf(es);
  if (s === null) return [];
  const all = coming(es, s);
  const lit = lightsOn(es, s, all, put ?? s.lit ?? []);
  return all.map(({ half, misses: _, ...x }) => (lit.includes(x.ref) ? { ...x, amount: half, lit: true } : x));
}

/** The same with no Dazzle on any of them. */
export const wholeStrikes = (es: EncSim, s: FallState): readonly ShownStrike[] => coming(es, s);

// ---- a Dazzle on the hunter lies on one of its strikes -----------------------------------------------------------------------

/** What a strike of `n` would do to those who stand before it now, and past them: read, not struck. */
function wouldDo(es: EncSim, s: FallState, x: Coming, n: number): { readonly reaches: number; readonly sinks: number } {
  let left = n;
  let sinks = 0;
  const guards = x.flags.includes("squeeze") ? [] : x.flags.includes("beckon") ? beckons(es, s, x.ref) : guardsOn(es, s, x.ref);
  guards.forEach((g, i) => {
    if (left <= 0) return;
    const [shell, room] = [staticOf(es, s, g, "shell"), leftOf(es, s, g)];
    if (left - shell >= room) sinks += sizeOf(es, s, g);
    left = x.flags.includes("through") ? Math.max(0, left - shell - room - throughLoss(fallTuning(es.game), i)) : 0;
  });
  return { reaches: left, sinks };
}

/**
 * The hunter's strikes that a Dazzle lies on, one on each. The one she has put somewhere (`put`) lies there; any other
 * lies where it saves her the most health as the guards stand, then the most of hers, then the
 * most of the strike: so on one that misses last of all. A dark hunter's nobody sees.
 * The lead, 2026-12-24, of a stranger ("The ink picks which strike Glow halves. It took the 14, which one guard stops
 * anyway"): "She aims the light."
 */
function lightsOn(es: EncSim, s: FallState, all: readonly Coming[], put: readonly StrikeRef[]): readonly StrikeRef[] {
  const hunter = theHunter(es);
  const n = hunter === null ? 0 : foeRead(s, hunter).dazzled;
  if (n <= 0) return [];
  const his = all.filter((x) => x.foe === hunter && x.hidden !== true);
  const hers = put.filter((ref, i) => put.indexOf(ref) === i && his.some((x) => x.ref === ref)).slice(0, n);
  const saves = (x: Coming): readonly number[] => {
    const [whole, half] = [wouldDo(es, s, x, x.amount), wouldDo(es, s, x, x.half)];
    return [whole.reaches - half.reaches, whole.sinks - half.sinks, x.amount - x.half];
  };
  const more = (a: readonly number[], b: readonly number[]): number => a.map((v, i) => b[i]! - v).find((d) => d !== 0) ?? 0;
  const rest = his.flatMap((x) => (hers.includes(x.ref) ? [] : [{ ref: x.ref, saves: saves(x) }])).sort((a, b) => more(a.saves, b.saves));
  return [...hers, ...rest.slice(0, n - hers.length).map((x) => x.ref)];
}

/** The hunt's turn has begun, and the Dazzles on the hunter lie where they lie; one that comes after this finds its place as the next strike is made. */
export const lightsFall = (es: EncSim, s: FallState, put: readonly StrikeRef[]): void => void (s.lit = es.enc.outcome === null ? [...lightsOn(es, s, coming(es, s), put)] : []);

/** In the hunt's turn: a Dazzle on the first of the hunter's strikes still to come that has none and would not miss. Where there is none, nothing. */
export function dazzleNext(es: EncSim, s: FallState, cause: Cause): void {
  const hunter = theHunter(es);
  const next = hunter === null || es.enc.outcome !== null ? undefined : coming(es, s).find((x) => x.foe === hunter && x.hidden !== true && !x.misses && s.lit?.includes(x.ref) !== true);
  if (next === undefined) return;
  s.lit = [...(s.lit ?? []), next.ref];
  dazzle(es, s, hunter!, cause);
}

/** Whether a Dazzle on the hunter has more strikes than one to lie on. */
function wanders(es: EncSim, s: FallState): boolean {
  const hunter = theHunter(es);
  const n = hunter === null ? 0 : foeRead(s, hunter).dazzled;
  return n > 0 && coming(es, s).filter((x) => x.foe === hunter && x.hidden !== true).length > n;
}

/**
 * The fight the hunter's strikes are read in with her orders standing so: this one, or where its strikes hang on them
 * (own.ts `heeds`) a copy on which her turn has ended with these orders, as its own turn begins. Pure.
 */
const asItHunts = (es: EncSim, s: FallState, orders: readonly Order[], light: readonly StrikeRef[] = []): EncSim => (ownHeeds(es, s) ? played(es, s, orders, light) : es);
function played(es: EncSim, s: FallState, orders: readonly Order[], light: readonly StrikeRef[]): EncSim {
  if (s.flags[ENDED] === 1) return es;
  const at = copyOf(es);
  fallTurnEnd(at, fallOf(at)!, { payload: payloadText({ orders, light, spend: [] }), heard: [] });
  return at.enc.outcome === null ? at : es;
}

/** Who of hers still stands as the hunter strikes with her orders standing so, where its own rule may take one before that; null where none does. */
export function standingThen(es: EncSim, s: FallState, orders: readonly Order[]): ReadonlySet<number> | null {
  const at = asItHunts(es, s, orders);
  return at === es ? null : new Set(fallOf(at)!.followers.map((f) => f.id));
}

/**
 * The strikes the hunt shows with her orders standing so, and with a Dazzle on those of `light`. The kin's are the ones shown now, but for the parts of a
 * hunter: whether a kin still stands to make its strike the forecast tells. Where a Dazzle lies is read as the hunt's turn begins, with who guards then.
 */
export function strikesOn(es: EncSim, s: FallState, orders: readonly Order[], light: readonly StrikeRef[] = []): readonly ShownStrike[] {
  const at = asItHunts(es, s, orders, light);
  if (at === es) return shownStrikes(es, wanders(es, s) ? (fallOf(played(es, s, orders, light))!.lit ?? light) : light);
  // Of a hunter of several bodies every strike hangs on who of them has fallen by then.
  const its = (x: ShownStrike): boolean => typeof x.ref === "string" || ownParts(es, s);
  return [...shownStrikes(at).filter(its), ...shownStrikes(es).filter((x) => !its(x))];
}
/** Which strikes those are, where nothing else is asked: a Dazzle takes none away. */
export const refsOn = (es: EncSim, s: FallState, orders: readonly Order[]): readonly StrikeRef[] => (ownHeeds(es, s) ? strikesOn(es, s, orders) : shownStrikes(es)).map((x) => x.ref);

/**
 * The hunter's hardest strike of this round, as it shows with nobody told anything and no Dazzle on it; of two the same the first. Null where it shows none:
 * it is quiet, or dark. A strike of one of its bodies is its own.
 */
export function hardestStrike(es: EncSim, s: FallState): ShownStrike | null {
  const at = asItHunts(es, s, []);
  const hunter = theHunter(es);
  const its = coming(at, fallOf(at)!).filter((x) => x.hidden !== true && x.amount > 0 && (x.foe === hunter || partsOf(es, s).some((e) => e.uid === x.foe)));
  return its.reduce<Coming | null>((a, b) => (a === null || b.amount > a.amount ? b : a), null);
}

/**
 * This follower has the power of the hunter's hardest strike this round, and that strike comes for no more than the follower's; nothing where that is not the
 * stronger of the two. `all`: each other strike of the hunter's is cut to as much.
 */
export function tradeTeeth(es: EncSim, s: FallState, f: Follower, cause: Cause, all: boolean): void {
  const hard = hardestStrike(es, s);
  const own = powerOf(es, s, f);
  if (hard === null || hard.amount <= own) return;
  const before = coming(es, s);
  for (const at of [TEETH + hard.ref, ...(all ? [TEETH + EVERY] : [])]) s.flags[at] = Math.min(s.flags[at] ?? Infinity, own);
  // A slimed one has half of what it is given.
  pump(es, s, f, (hard.amount - own) * (topOf(s, f).slimed === true ? 2 : 1), 0, cause);
  for (const x of coming(es, s)) {
    const was = before.find((y) => y.ref === x.ref)?.amount ?? 0;
    if (x.amount < was) tell(es, s, FALL_EV.trades, x.amount, { who: { e: x.foe }, cause, strike: { ref: x.ref, n: was } });
  }
}

/** What a foe shows, in words, each strike the number `strikesOn` gives it; null for one that shows nothing or is held still. */
export function turnText(es: EncSim, s: FallState, uid: EnemyUid, orders: readonly Order[], light: readonly StrikeRef[] = []): string | null {
  const at = asItHunts(es, s, orders, light);
  const e = enemyByUid(at, uid);
  const a = e === null || e.intent?.hesitate === true ? null : shownAction(at, e);
  if (a === null) return null;
  // One that has not struck since her last turn may block in this one as well.
  if (e !== null && isKin(at, e) && canBlock(s, e) && a.effect.some((op) => op.op === "mech" && op.ev === "wait")) return `${a.name}: waits, so it can block now and in your next turn`;
  const lands = (at === es ? strikesOn(es, s, orders, light) : shownStrikes(at)).filter((x) => x.foe === uid && x.hidden !== true).map((x) => x.amount);
  if (lands.length === 0 && holdsStrike(a)) return null;
  let i = 0;
  return actionText({ game: es.game, combat: null }, { ...a, effect: a.effect.map((op) => (op.op === "attack" ? { ...op, amount: lands[i++]!, sized: true } : op)) }, "enemy");
}
const holdsStrike = (a: ActionDef): boolean => a.effect.some((op) => op.op === "attack");

// ---- the hunt's strikes, as they land ----------------------------------------------------------------------------------------------

/** Whom a keepsake lets guard though it strikes (Glass Eye): the first of these orders told to strike, by its number. Null without it, and while nobody is told to. */
export const firstToStrike = (es: EncSim, s: FallState, orders: readonly Order[]): number | null => {
  const first = orders.find((o) => o.kind === "s");
  return first === undefined || keepsakeStatic(es, s, "first_guards") === 0 ? null : first.follower;
};
/** Whether one that strikes or eats may guard all the same: by its own card, by its guest's, for this turn, or as the first of these orders to strike. */
export const canStillGuard = (es: EncSim, s: FallState, f: Follower, orders: readonly Order[] = s.orders): boolean =>
  f.wake || (s.flags["turn.wake"] ?? 0) > 0 || staticOf(es, s, f, "still_guards") > 0 || staticOf(es, s, f, "host_wake") > 0 || firstToStrike(es, s, orders) === f.id;
const canGuard = (es: EncSim, s: FallState, f: Follower): boolean => !f.tapped || canStillGuard(es, s, f);

/** The followers standing against a strike, in the order she put them there. */
export const guardsOn = (es: EncSim, s: FallState, ref: StrikeRef): readonly Follower[] =>
  s.orders.filter((o) => o.guards === ref).flatMap((o) => s.followers.find((f) => f.id === o.follower && canGuard(es, s, f)) ?? []);

/** Everyone with a strike to guard who still stands. */
export function allGuards(s: FallState): readonly Follower[] {
  const ids = new Set(s.orders.filter((o) => o.guards !== undefined).map((o) => o.follower));
  return s.followers.filter((f) => ids.has(f.id));
}
/** The flags that keep, as the hunt's turn begins, how many guard and how many had gone back to her hand. */
const GUARDS = "turn.guards";
const LIFTED = "turn.lifted";
/** The hunt's turn is about to begin: those whose words say so are bigger beside each other as they guard, and all are counted. */
export function guardsSet(es: EncSim, s: FallState): void {
  const guards = allGuards(s);
  const all = floorStatic(es, s, "guard_all") > 0;
  const rope = keepsakeStatic(es, s, "guard_tough");
  if (rope > 0) for (const f of guards) pump(es, s, f, 0, rope, { by: "keepsake", key: keepsakeOf(es, s, "guard_tough")!.key });
  for (const f of guards) if (all || staticOf(es, s, f, "guard_each") > 0) pump(es, s, f, guards.length - 1, guards.length - 1, causeOf(f));
  s.flags[GUARDS] = guards.length;
  s.flags[LIFTED] = s.ledger.turn.lifted;
}
/** The hunt's turn is over: heard where somebody guarded and none of them sank. One that went back to her hand did not sink. */
export function guardsStood(es: EncSim, s: FallState): void {
  const n = allGuards(s).length;
  if (n > 0 && (s.flags[GUARDS] ?? 0) - n <= s.ledger.turn.lifted - (s.flags[LIFTED] ?? 0)) happen(es, s, { what: "survives", who: null, n, cause: ruleCause("guard") });
}

/** Beckon: her smallest untapped follower must stand in its way, wherever she had put it, and meets the strike first. */
function beckons(es: EncSim, s: FallState, ref: StrikeRef): readonly Follower[] {
  const set = guardsOn(es, s, ref);
  const [f] = s.followers.filter((x) => !x.tapped).sort((a, b) => sizeOf(es, s, a) - sizeOf(es, s, b) || b.joined - a.joined);
  return f === undefined ? set : [f, ...set.filter((x) => x.id !== f.id)];
}
/** It is there: who is pulled guards that strike and no other. */
function beckoned(es: EncSim, s: FallState, ref: StrikeRef): readonly Follower[] {
  const met = beckons(es, s, ref);
  const [f] = met;
  if (f === undefined || f.tapped) return met;
  if (!s.orders.some((o) => o.follower === f.id && o.guards !== undefined)) s.flags[GUARDS] = (s.flags[GUARDS] ?? 0) + 1;
  s.orders = [...s.orders.filter((o) => o.follower !== f.id), { follower: f.id, kind: "g", guards: ref }];
  return met;
}

/** The flags that keep how hard the strike that comes now is, before any guard, and how much of it is past them. */
const COMES = "turn.comes";
const PAST = "turn.past";
/** The flag of the strike that came last: a guard stood against it, also one it went past without meeting (a squeeze). */
const MET = "turn.met";
/** The strike that comes now, for what is told of it. A kin may have sunk on its guard by then. */
const strikeOf = (es: EncSim, s: FallState, foe: EnemyUid): { readonly ref: StrikeRef; readonly n: number } => ({ ref: foe === theHunter(es) ? hunterRef((s.flags["turn.strikes"] ?? 1) - 1) : (foe as number), n: s.flags[COMES] ?? 0 });

/** A strike of `n` meets one guard. Returns what goes on past it. */
function meets(es: EncSim, s: FallState, e: EnemyState, g: Follower, n: number, o: { readonly through: number | null; readonly gape: boolean; readonly threads: number; readonly sword: boolean }): number {
  const kin = isKin(es, e);
  const cause = foeCause(es, e.uid);
  const who = { f: g.id } as const;
  const foe = { e: e.uid } as const;
  const shell = staticOf(es, s, g, "shell");
  const room = Math.max(0, leftOf(es, s, g));
  const back = powerOf(es, s, g);
  const takes = Math.max(0, n - shell);
  const bites = kin || ownBitten(es, s);
  oneThing(es, s, () => {
    if (kin && ownBites(es, s)) holes(g, Math.min(takes, room));
    else g.damage += takes;
    hurtFrom(g, cause);
    tell(es, s, FALL_EV.guard, Math.min(takes, room), { who, foe, cause, strike: { ...strikeOf(es, s, e.uid), left: n } });
    if (o.gape) s.flags["gape"] = g.id;
    blowHeard(es, s, [...(bites ? hitsFoe(es, s, g, e, back) : []), { what: "struck", who, n: takes, foe, cause }]);
    shellBack(es, s, g, e.uid, Math.min(n, shell));
    if (o.threads > 0) sting(es, s, g, o.threads, cause, foe);
  });
  delete s.flags["gape"];
  if (!kin && es.enc.outcome === null) ownHears(es, s, "met", g, s.flags[COMES] ?? 0, o.sword, s.flags["turn.strikes"] === 1);
  return o.through === null ? 0 : Math.max(0, n - shell - room - o.through);
}

/** So much of its power and of its toughness is gone for the fight. */
const holes = (f: Follower, n: number): void => void (n > 0 && (f.holes = (f.holes ?? 0) + n));

/** A kin's strike of `n` that nobody met lands on `f`, by the hunter's own rule: `f` is no guard, and does not hit it back. */
function bites(es: EncSim, s: FallState, e: EnemyState, f: Follower, n: number): void {
  const cause = foeCause(es, e.uid);
  const who = { f: f.id } as const;
  const foe = { e: e.uid } as const;
  const shell = staticOf(es, s, f, "shell");
  const takes = Math.min(Math.max(0, n - shell), Math.max(0, leftOf(es, s, f)));
  oneThing(es, s, () => {
    holes(f, takes);
    hurtFrom(f, cause);
    tell(es, s, FALL_EV.bitten, takes, { who, foe, cause, strike: strikeOf(es, s, e.uid) });
    blowHeard(es, s, [{ what: "struck", who, n: takes, foe, cause }]);
    shellBack(es, s, f, e.uid, Math.min(n, shell));
  });
}

/** What a shell stopped hits the one who struck, where its words say so. */
export function shellBack(es: EncSim, s: FallState, f: Follower, foe: EnemyUid, stopped: number): void {
  if (stopped > 0 && staticOf(es, s, f, "shell_back") > 0) hit(es, s, foe, stopped, causeOf(f));
}

/** What one blow did is heard event by event, and the dead wait for the last: one that goes back to her hand as it is hit goes unhurt. */
export const blowHeard = (es: EncSim, s: FallState, all: readonly Ev[]): void => all.forEach((ev, i) => happen(es, s, ev, i < all.length - 1 ? { more: true } : {}));

/** A follower's blow lands on the kin that blocks it, or on the foe it guards against, and is told. Returns what is heard of it: a hurt and, of a kin with nothing left, a kill. */
export function hitsFoe(es: EncSim, s: FallState, f: Follower, foe: EnemyState, n: number): readonly Ev[] {
  const cause = causeOf(f);
  const own = { who: { f: f.id }, foe: { e: foe.uid }, cause } as const;
  const kin = isKin(es, foe);
  hurtFrom(foe, cause);
  const lost = foeTakes(es, s, foe.uid, n, FALL_SOURCE, { cause, told: (told) => tell(es, s, FALL_EV.blow, told, own) });
  if (lost <= 0) return [];
  return [{ what: "hurts", n: lost, ...own, ...(kin && !isPart(s, foe) ? { blocked: true } : {}) }, ...(kin && foe.hp <= 0 ? [{ what: "kills", n: lost, ...own } as const] : [])];
}

export function fallBeforeBlock(es: EncSim, s: FallState, hit: IncomingHit): HitAnswer {
  s.hpAtHit = es.run.hp;
  if (hit.source.src !== "enemy") return { pass: hit.amount, block: true };
  const e = enemyByUid(es, hit.source.enemy);
  if (e === null) return { pass: 0, block: true };
  acts(s, e.uid);
  const marks = foeMark(s, e.uid);
  let ref: StrikeRef = e.uid as number;
  let lit = false;
  if (isKin(es, e)) marks.tapped = true;
  else {
    const i = s.flags["turn.strikes"] ?? 0;
    ref = hunterRef(i);
    // With one that has come since the hunt's turn began, on those that are left.
    if (marks.dazzled > 0) lightsFall(es, s, s.lit ?? []);
    s.flags["turn.strikes"] = i + 1;
    if (marks.dazzled > 0 && s.lit?.includes(ref) === true) {
      marks.dazzled -= 1;
      showMarks(es, s, e.uid);
      lit = true;
    }
  }
  let n = comesFor(s, ref, hit.amount, lit, weakBy(s, e.uid));
  s.flags[COMES] = n;
  const misses = s.flags["turn.miss"] ?? 0;
  if (misses > 0) {
    s.flags["turn.miss"] = misses - 1;
    tell(es, s, FALL_EV.missed, 0, { who: { e: e.uid }, cause: foeCause(es, e.uid), strike: strikeOf(es, s, e.uid) });
    return { pass: 0, block: true, amount: 0 };
  }
  const amount = n;
  if (isKin(es, e)) {
    const at = ownGoesAt(es, s);
    const hunter = theHunter(es);
    if (at.him && hunter !== null) {
      foeTakes(es, s, hunter, n, FALL_SOURCE, { cause: foeCause(es, e.uid), told: (lost) => tell(es, s, FALL_EV.blood, lost, { who: { e: e.uid }, foe: { e: hunter }, cause: foeCause(es, e.uid), strike: strikeOf(es, s, e.uid) }) });
      if (es.enc.outcome !== null) return { pass: 0, block: true, amount: 0 };
    } else if (!at.her) tell(es, s, FALL_EV.circles, 0, { foe: { e: e.uid }, cause: foeCause(es, e.uid), strike: strikeOf(es, s, e.uid) });
    if (!at.her) return { pass: 0, block: true, amount: 0 };
  }
  const word = (w: string): boolean => hit.flags.includes(w);
  const tuning = fallTuning(es.game);
  const threads = foeData(es, e)?.threads ?? (word("sting") ? tuning.threads : 0);
  let met = 0;
  for (const { id } of word("squeeze") ? [] : word("beckon") ? beckoned(es, s, ref) : guardsOn(es, s, ref)) {
    // What the guard before it set off may have taken it off the floor.
    const g = byId(s, id);
    if (g === null || n <= 0) continue;
    n = meets(es, s, e, g, n, { through: word("through") ? throughLoss(tuning, met) : null, gape: word("gape"), threads, sword: word("sword") });
    met += 1;
    // Bitten to death by the guard it struck, it has hit nobody: "is defeated" was followed by "hits for 7" (2026-12-23).
    if (es.enc.outcome !== null) return { pass: 0, block: true, amount: 0 };
  }
  const prey = met === 0 && n > 0 && isKin(es, e) && ownBites(es, s) ? biggest(es, s) : null;
  if (prey !== null) {
    bites(es, s, e, prey, n);
    return { pass: 0, block: true, amount };
  }
  const draws = s.flags["turn.wakedraws"] ?? 0;
  if (met > 0 && n <= 0 && draws > 0) oneThing(es, s, () => draw(es, s, draws, ruleCause("guard")));
  s.flags[PAST] = n;
  s.flags[MET] = met > 0 || guardsOn(es, s, ref).length > 0 ? 1 : 0;
  return { pass: n, block: true, amount };
}

export function fallAfterHit(es: EncSim, s: FallState, hit: IncomingHit): void {
  const lost = s.hpAtHit - es.run.hp;
  if (lost <= 0) return;
  s.touched = true;
  countTurn(s.ledger, "bled", lost);
  if (hit.source.src !== "enemy") return;
  tell(es, s, FALL_EV.reaches, s.flags[PAST] ?? lost, { foe: { e: hit.source.enemy }, cause: foeCause(es, hit.source.enemy), strike: strikeOf(es, s, hit.source.enemy) });
  if (hit.source.enemy === theHunter(es)) ownHears(es, s, "reached", lost);
  if (es.run.hp <= 0) return;
  const cause = foeCause(es, hit.source.enemy);
  happen(es, s, { what: "reached", who: null, n: lost, foe: { e: hit.source.enemy }, cause, ...(s.flags[MET] === 1 ? { blocked: true } : {}) });
}

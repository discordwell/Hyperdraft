// The line's fight state made and emptied (synthesis 9.1). Unit `line-bar`.

import type { CardUid, EncSim, Nested } from "../../../../packages/core/src/index.ts";
import { caseDef, stopAt } from "../../../../packages/core/src/index.ts";
import { godOfFight } from "../debt/daemons.ts";
import { part } from "../../content/keys.ts";
import type { Bar, CaseLine, LineCard, LineRun, LineState, Remembered } from "../types.ts";
import { KINDS, emptyBar } from "../types.ts";
import { refusedNext, tallyAfter } from "./boards.ts";
import { NO_COMPANY, lineStarts, noCompany } from "./company.ts";
import { caseLineOf } from "./data.ts";
import { marksIn } from "./spot-verbs.ts";
import { keepsBonus, spotStarts } from "./spots.ts";
import { staleLands } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** The spot of a fight whose case names none (the check names it): a floor, the plainest ground, of spin. */
const NO_SPOT: CaseLine = { spot: "floor", kinds: ["spin"] };

/**
 * The ground a fight is fought on: its case's own, and at the stop of one of the gods' daemons, who has driven out whoever was there, that
 * place's shape and the kinds it favours, bare of any rule or bonus. Where nobody was known yet it is his fight's own floor.
 */
function groundOf(es: EncSim): CaseLine {
  const own = caseLineOf(es.game, es.enc.caseId) ?? NO_SPOT, was = godOfFight(es.enc.caseId) === null || es.run.map === undefined ? null : (stopAt(es.run.map)?.case ?? null);
  const there = was === null ? null : caseLineOf(es.game, was);
  return there === null ? own : { spot: there.spot, kinds: there.kinds, bare: true };
}

/** The bar a fight starts with: the worms' last meals, and the one the last fight was won with where the run kept it. */
export function fightStarts(kept: LineRun | null): Bar {
  const bar = lineStarts(kept?.company ?? NO_COMPANY);
  for (const k of KINDS) bar[k] += kept?.bar?.[k] ?? 0;
  return bar;
}

/** The line as a fight opens: empty but for the bar the run kept (`keepLine`) and the worms' last meals (`lineStarts`), the closing-in count at 0 (as if she had just landed), the spot from the case. */
export function initLine(es: EncSim, kept: LineRun | null = null): LineState {
  const t = lineTuning(es.game);
  const kase = groundOf(es);
  const ultimate = kase.ultimate === "always";
  // A run an earlier build saved between fights may lack what whoever came with her keeps today (core `continueRetired` sees to one saved in a fight).
  // What an earlier build let a card wait from one fight into the next, it lets go.
  const company = { ...NO_COMPANY, ...kept?.company, waits: null };
  const bar = fightStarts(kept);
  return {
    cards: [],
    trickPoints: 0,
    plainPoints: 0,
    bar,
    grip: 0,
    closing: 0,
    held: 0,
    keepBlock: false,
    printed: emptyBar(),
    tricksThisTurn: 0,
    shuffled: false,
    mult: 0,
    windUps: 0,
    ridden: 0,
    rode: false,
    riding: null,
    tookOnRide: false,
    wipedOut: false,
    deathGrip: { armed: false, spent: false },
    spot: { shape: kase.spot, kinds: [...kase.kinds], ultimate, bonus: keepsBonus(kase.trick) && kase.bare !== true, ...(kase.bare === true ? { bare: true as const } : {}), trick: spotStarts(kase) },
    marks: marksIn(kept?.marks, es.run.act),
    grabbedBy: null,
    roped: false,
    whistled: false,
    sand: 0,
    marked: false,
    heckled: false,
    lifted: [],
    seized: [],
    landedOn: [],
    mostTaken: [],
    gotUp: [],
    keptDown: [],
    keeps: false,
    biggestOn: [],
    called: null,
    receiver: false,
    reached: 0,
    cameOut: false,
    doubled: false,
    landings: 0,
    paid: 0,
    lost: [],
    fed: false,
    chips: [],
    next: { draw: 0, energy: 0, back: [] },
    scratched: false,
    rides: 0,
    plays: 0,
    flinch: [],
    aimers: [],
    bailed: false,
    sponsored: false,
    landedWith: null,
    notches: kept?.notches ?? {},
    company,
    refused: kept?.refused ?? null,
    did: emptyBar(),
    didMost: null,
    mostTricks: 0,
    longest: kept?.record?.longest ?? 0,
    ...(kept?.record === undefined ? {} : { record: kept.record }),
    ...(kept?.record?.near === undefined ? {} : { near: kept.record.near }),
  };
}

/** Again, for a copy: a list, and a bar or another small record. A fight an earlier build saved may lack one, and its copy does then. */
const list = <T>(v: readonly T[]): T[] => v?.slice();
const one = <T extends object>(v: T): T => v && { ...v };

const cardOf = (x: LineCard): LineCard => (x.also === undefined ? { ...x, put: { ...x.put } } : { ...x, put: { ...x.put }, also: { ...x.also } });

/**
 * A copy of the line that shares nothing with it that changes (core `Mechanic.copy`): what nests in it, by name. What is only
 * ever given anew (its type is read-only) is shared. `Plain` is why a list added to `LineState` and not to this does not
 * compile, but for one that may be missing: those are copied after.
 */
export function copyLine(s: LineState): LineState {
  type Plain = Omit<LineState, Nested<LineState>>;
  const c: LineState = {
    ...(s as Plain),
    cards: s.cards.map(cardOf),
    bar: one(s.bar), printed: one(s.printed), did: one(s.did), landedWith: s.landedWith && one(s.landedWith), deathGrip: one(s.deathGrip),
    spot: { ...s.spot, trick: s.spot.trick && { ...s.spot.trick, on: list(s.spot.trick.on) } }, next: { ...s.next, back: list(s.next.back) },
    lifted: list(s.lifted), landedOn: list(s.landedOn), mostTaken: list(s.mostTaken), gotUp: list(s.gotUp), keptDown: list(s.keptDown), biggestOn: list(s.biggestOn), flinch: list(s.flinch), seized: list(s.seized), aimers: list(s.aimers),
    marks: s.marks, lost: s.lost, chips: s.chips, notches: s.notches, company: s.company,
  };
  if (s.arrivals !== undefined) c.arrivals = s.arrivals.slice();
  if (s.owes !== undefined) c.owes = s.owes.slice();
  // What the long hand has is a card of the line, and its own words still add to it.
  if (s.watched?.hand != null) c.watched = { ...s.watched, hand: { ...s.watched.hand, card: cardOf(s.watched.hand.card) } };
  return c;
}

/**
 * What the run remembers of her landings once this fight is over: the biggest at an ordinary one, the longest line, and those that came nearest to what the gods ask for.
 * Regression (2026-12-24, somebody's whole evening): the Stairs of Old asked for a number she had never seen. It was the most
 * that had reached anybody, which with Kicker is three times what LAND had said, and nothing said where it came from.
 */
function remembered(es: EncSim, s: LineState | null, before: Remembered | undefined): Remembered | undefined {
  if (s === null || s.landings === 0) return before;
  const { tier, id } = caseDef(es.game.content, es.enc.caseId), top = tier === "normal" ? s.biggest ?? 0 : 0, had = before?.best ?? 0;
  const at = top > had ? (id as string) : before?.at;
  return { best: Math.max(had, top), ...(at === undefined ? {} : { at }), longest: Math.max(before?.longest ?? 0, s.longest), ...(s.near === undefined ? {} : { near: s.near }) };
}

/** What the run keeps of the line as a fight closes: under Long Ride Home, the bar of her first line that could win it, so that riding on with that one adds nothing, but for a fight won on its first turn (a bar that grew from one such win to the next won most of Act 1 for nothing); the Notched Deck's points; what whoever came with her has done; the marks the act's spots have left her with; and what the run counts of its tricks and is refused next (`boards.ts`). Null for nothing. */
export function keepLine(es: EncSim, s: LineState | null, before: LineRun | null): LineRun | null {
  // A copy the Wood Chipper made has its card's points, and is gone with the fight.
  const notches = Object.fromEntries(Object.entries(s?.notches ?? before?.notches ?? {}).filter(([uid]) => s?.chips?.includes(Number(uid)) !== true));
  const bar = s !== null && es.enc.outcome === "victory" && es.enc.turn > 1 && es.run.relics.includes(part("long_ride_home")) ? { ...(s.firstWin ?? s.landedWith ?? s.bar) } : null;
  const company = { ...(s?.company ?? before?.company ?? NO_COMPANY), waits: null };
  const tally = tallyAfter(es, s, before?.tally);
  const held = s?.marks ?? before?.marks;
  const marks = held === undefined || Object.keys(held.of).length === 0 ? {} : { marks: held };
  const record = remembered(es, s, before?.record);
  return bar === null && Object.keys(notches).length === 0 && noCompany(company) && tally === undefined && Object.keys(marks).length === 0 && record === undefined ? null : { bar, notches, company, ...(tally === undefined ? {} : { tally }), ...refusedNext(es, s), ...marks, ...(record === undefined ? {} : { record }) };
}

/** A Stash made a double of one of her cards: it has the points that card has gained for good, and is free if that one is the Limpet's. */
export function doubledLine(kept: LineRun | null, card: CardUid, made: CardUid): LineRun | null {
  if (kept === null) return null;
  const more = kept.notches[card];
  const free = kept.company?.stamped.includes(card) === true;
  return {
    ...kept,
    ...(more === undefined ? {} : { notches: { ...kept.notches, [made]: more } }),
    ...(free ? { company: { ...kept.company!, stamped: [...kept.company!.stamped, made] } } : {}),
  };
}

/**
 * The points that come to her line while it is landing, by fight, which are the next one's: a landing opens it, and the line
 * it leaves (`freshLine`) begins with them.
 */
const forNext = new WeakMap<object, number>();
export const landingOpens = (es: EncSim): void => void forNext.set(es.enc, 0);
/** Puts them by for the next line, and says whether there is one to wait for. */
export function waitsForNext(es: EncSim, n: number): boolean {
  const so = forNext.get(es.enc);
  if (so !== undefined) forNext.set(es.enc, so + n);
  return so !== undefined;
}

/**
 * Empties the line after a landing: its cards, points, bar (but for the worms' last meals), what cards added to the multiplier, Wind Ups and rides, and the Grip or wipe-out a landing in the foes' turn leaves nothing to answer for; the closing-in count back to 0;
 * what Dead Hang held (the landing settled it), the ride's god trick, and sand and the mark (they took from this
 * landing). Grip stays. Her Block kept for the next turn stays (Scab Over played this turn).
 */
export function freshLine(es: EncSim, s: LineState): void {
  staleLands(es, s);
  s.cards = [];
  s.trickPoints = forNext.get(es.enc) ?? 0;
  forNext.delete(es.enc);
  s.plainPoints = 0;
  s.bar = lineStarts(s.company);
  s.mult = 0;
  delete s.gave;
  s.windUps = 0;
  s.ridden = 0;
  delete s.laps;
  delete s.crumples;
  delete s.tired;
  s.tookOnRide = false;
  s.closing = 0;
  s.held = 0;
  s.riding = null;
  s.sand = 0;
  s.marked = false;
}

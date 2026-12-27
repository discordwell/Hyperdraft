// A turn played out: each thing that happened gets its moment, and changes the numbers on the board as it happens. How
// long a turn takes is known beforehand (`lasts`), because the page waits for it.

import { lasts as cracks, passes } from "./crack-time.ts";
import type { Spot } from "./arms-types.ts";
import type { Leaves } from "./ends.ts";
import { CROSSES } from "./clasps.ts";
import { gape } from "./gape.ts";
import { DEATH, STILL, homes, FREED } from "./ends.ts";
import { letsAt } from "./flights.ts";
import { gifts } from "./given.ts";
import { lateAs } from "./late.ts";
import { told as numbered } from "./gash.ts";
import { pxOf } from "./hits.ts";
import { inTurn } from "./order.ts";
import type { Ev, Fight, Foe, Hand, Thing } from "./seam.ts";
import { foeOf, goesIn, handOf, holds, isWound, thingOf } from "./seam.ts";
import { CLENCH, EACH, LANDS, rows } from "./rows.ts";
import type { Stage } from "./stage.ts";
import { FALLS, HANGS, LIES, LIFTS, RESTS } from "./blocks.ts";
import { HAULS } from "../../look/hauled.ts";

/** Milliseconds until the next thing happens. What is not here takes no time. */
const TAKES: Readonly<Record<string, number>> = { strike: 200, hurt: 190, break: 260, squeeze: CLENCH, knit: 170, bleed: 230, drink: 150, grow: 130, gun: 210, land: 0, block: 300, wound: 330, batter: 330, lob: 230, claw: 230, slip: 110, blank: 260, blast: 420, unknown: 240, city: 260, /* the city's own missiles come up from below (asked for so for the marks at 10, 20 and 30 lights, 2026-12-27) */ storm: 950, enter: 380, ram: 430, lost: DEATH.over, swallow: 950, haul: 230, leave: 320, seize: 320, snatch: 260, drops: 200, stick: 300, stow: 340, cut: 220, mend: 200, dark: 520, lights: 620, boards: 420, tends: 160, act: 260, loft: 200, change: 140, /* the saw comes, and goes through (asked for so, 2026-12-24) */ saw: 640 };
const MOST = 2900;
/** After the last thing, until the page goes on. */
const TAIL = 260;
/** As it is won each wound that still bleeds has so long, and nothing hurries it: one sees what goes, and where from, before the win is shown (reported 2026-12-24). */
const RUNS_OUT = 460;
/** How much quicker than usual the blows of a turn may follow each other, at most. */
const BRISK = 0.72;
/** And how much quicker the page goes on after a blow that is the only one. */
const ALONE = 0.3;
/** A scratch is short: there is one for every ship, every turn. */
/** What hangs on a great one falls loose as that breaks: so long after that the first of it opens, and one goes home so long after another (asked for so, 2026-12-24). */
const LOOSE = 900, AFTER = 120;
/** What comes back to the hand: slow enough to be followed from ship to ship (asked for so, 2026-12-24). */
const BACK = (ships: number): number => 200 + 200 * ships;
const ofItself = (e: Ev): number => (e.t === "back" ? BACK(e.n ?? 1) : e.t === "hurt" && e.by === "hands" ? LANDS : e.t === "act" && e.act === "graze" ? 80 : /* words bring it in at once, a hand carries it */ e.t === "stow" && e.arm === undefined ? 0 : e.t === "bleed" && e.rib == null ? 130 : (TAKES[e.t] ?? 0));
/** The next ship comes so soon after this one broke: this one still falls (asked for so, 2026-12-24). */
const FOLLOWS = 700;
/** The fight is won. Where the last ship broke in the same turn her opened hands have their time first. */
const wins = (e: Ev, events: readonly Ev[]): number => (e.next === true ? FOLLOWS - TAIL : events.some((q) => q.t === "break") ? 1250 : homes(e.n ?? 0) - TAIL);
/** A wreck changes places with a container: it is seen to lie there before the same hand comes out with the other (the owner's coordinator, 2026-12-27: "slow enough to be understood once"). */
const BREATH = 240;
/** What happens where nothing has to be watched: it is there at once. */
const QUIET = new Set(["grab", "put", "letgo", "draw", "gone"]);
/** Until what she throws hits: a ship is the heaviest, a thing takes the longer the harder it hits, and what flies on from one to the next is on its way already. And how soon after the hit the next thing happens. */
const HEAVY = 500, light = (n: number): number => Math.min(420, 250 + 8 * n), ON = 240, HIT = 100;
/** What happens in the air or in the hit itself takes no time of its own: for each such event the throw it belongs to, and how long after that it comes. */
type Tossed = { readonly flies: ReadonlyMap<Ev, number>; readonly along: ReadonlyMap<Ev, { readonly of: Ev; readonly after: number }> };
/** Whether this hand takes out what stood where it has just set down something else. */
const changes = (events: readonly Ev[], e: Ev): boolean => e.t === "grab" && e.arm !== undefined && events.slice(0, events.indexOf(e)).some((q) => q.t === "stow" && q.arm === e.arm);
function tosses(events: readonly Ev[]): Tossed {
  const flies = new Map<Ev, number>(), along = new Map<Ev, { readonly of: Ev; readonly after: number }>(), throws = events.filter((e) => e.t === "throw");
  for (const e of throws) flies.set(e, throws.find((q) => q.id === e.id) !== e ? ON : e.id?.[0] === "f" ? HEAVY : light(e.n ?? 0));
  let of: Ev | null = null;
  for (const e of events) {
    if (e.t === "throw") of = e;
    if (of === null || e === of) continue;
    const hits = flies.get(of) as number, last = throws.findLast((q) => q.id === of?.id) as Ev;
    if (e.t === "letgo" && e.why === "throw") along.set(e, { of, after: letsAt * hits });
    else if (e.t === "seize" && e.id === of.id) along.set(e, { of, after: hits });
    else if (e.t === "hurt" && e.by != null && (e.by === of.id || (e.id === of.id && e.by === of.to))) along.set(e, { of, after: hits });
    // It is gone only where it hits last.
    else if (e.t === "gone" && e.id === of.id) along.set(e, { of: last, after: flies.get(last) as number });
    // What goes through a ship is larger as it comes out of it.
    else if (e.t === "grow" && e.id === of.id && of !== last) along.set(e, { of, after: hits });
    else if (e.t === "home" && e.id === of.id) along.set(e, { of: last, after: (flies.get(last) as number) + 40 });
  }
  // Another hand answers the one that throws in the moment that one opens, while what it threw still flies: it closes, or strikes; several one after another (asked for so, 2026-12-24).
  for (const e of throws) {
    const from = events.indexOf(e), hit = events.findIndex((q, i) => i > from && ((q.t === "hurt" && q.by === e.id) || (q.t === "gone" && q.id === e.id) || q.t === "throw" || q.t === "break")), opens = events.findIndex((q, i) => i > from && i < hit && q.t === "letgo" && q.why === "throw");
    if (opens < 0 || events[hit]?.t === "break" || events[hit]?.t === "throw") continue;
    let after = letsAt * (flies.get(e) as number);
    events.slice(opens + 1, hit).forEach((q, j, all) => {
      const closes = q.t === "squeeze" && all[j + 1]?.t === "hurt";
      if (!closes && !(q.t === "hurt" && q.by?.[0] === "a")) return;
      along.set(q, { of: e, after });
      if (closes) along.set(all[j + 1] as Ev, { of: e, after: after + CLENCH });
      after += EACH;
    });
  }
  return { flies, along };
}

/** Until the same blow is in her, once it has gone through what stood in its way. */
const THROUGH = 130;
/** What does not hold is gone in the moment it is struck, and is out of her hands: for each such blow what else happens in it, and whether the rest of it goes on into her. */
function shatters(events: readonly Ev[]): ReadonlyMap<Ev, { readonly with: readonly Ev[]; readonly on: boolean }> {
  return new Map(events.flatMap((e, i) => {
    if (e.t !== "block") return [];
    const next = events.findIndex((q, k) => k > i && HITS.has(q.t)), then = events.slice(i + 1, next < 0 ? undefined : next), gone = then.findIndex((q) => q.t === "gone" && q.id === e.id), on = events[next];
    return gone < 0 ? [] : [[e, { with: then.slice(0, gone + 1).filter((q) => q.id === e.id || (q.t === "letgo" && q.why === "gone")), on: on !== undefined && goesIn(on) && on.by === e.by && on.rib === e.rib && on.order === e.order }] as const];
  }));
}

/** Whoever goes off is gone in the same moment, and there is its wound: with the three one after the other it stood whole in its old place again before it went (2026-12-23). */
const goesOff = (events: readonly Ev[]): ReadonlySet<Ev> => new Set(events.flatMap((e, i) => { const to = e.t !== "blast" ? -1 : events.findIndex((q, k) => k > i && HITS.has(q.t)); return to < 0 ? [] : events.slice(i, to).filter((q) => q === e || (q.t === "leave" && q.id === e.id)); }));

/** Milliseconds: from one of the small blows of a ship to the next, for as long as the last of them has, and until the blood of a blunt blow is in the drop. */
const RAINS = 105, RAINED = 200, POURS = 240;
/** Milliseconds in which a missile that hung over her goes down into its bay, faster and faster: it is there with its blow (asked for so, 2026-12-23). */
const DIVES = 280;
/** Milliseconds between the last blow of a turn and a ship that was known to come: its arrival is a thing of its own, for the eye and for the ear (asked for so, 2026-12-23). */
const ARRIVES = 500;
/** Milliseconds from her brow in a ship to that ship's own blow: it has to be back in its bay to strike from there (Dead Ahead, a ship that is not caught: asked for so, 2026-12-24). */
const RETURNS = 520;
/** What somebody else does: with it the blows of one ship are over. */
const OVER: ReadonlySet<string> = new Set(["act", "lob", "land", "blast", "seize", "stick", "cut", "call", "enter", "leave", "dark", "won", "lost", "break", "strike", "throw", "squeeze"]);
/** `quick`: how long each of many blows of one ship has. `goesOn`: those with which a ship that struck already goes on to another bay; `sweeps`: and that bay is the next one, so that all of it is one swing. `blunt`: what goes off or comes down and leaves no wound. */
type Gathered = { readonly events: readonly Ev[]; readonly blunt: ReadonlySet<Ev>; readonly quick: ReadonlyMap<Ev, number>; readonly goesOn: ReadonlySet<Ev>; readonly sweeps: ReadonlySet<Ev> };
const known = new WeakMap<readonly Ev[], Gathered>();
/** The blows of one ship on several bays, blunt or not, fall along her in the order of the bays, and what they take leaves her blood once, after the last of them (asked for so, 2026-12-23). All else is as it was told. */
export function gathered(told: readonly Ev[]): Gathered {
  const had = known.get(told); if (had !== undefined) return had;
  const events: Ev[] = [], quick = new Map<Ev, number>(), goesOn = new Set<Ev>(), sweeps = new Set<Ev>(), burns = (e: Ev): boolean => e.t === "bleed" && e.rib == null;
  for (let i = 0; i < told.length;) {
    // Missiles that come down in one turn do it one close after another, each burst with its own blow, and what they take leaves her blood once (asked for so, 2026-12-23).
    const down: Ev[][] = []; let past = i; while (told[past]?.t === "land" && told[past]!.rib != null) { const from = past++, { id } = told[from]!; while (past < told.length && (HITS.has(told[past]!.t) || burns(told[past]!) || told[past]!.t === "letgo" || (told[past]!.t === "gone" && (told[past]!.id === id || told[past - 1]!.t === "block")))) past++; down.push(told.slice(from, past)); }
    if (down.length > 1) {
      down.forEach((unit, n) => { const all = unit.filter((e) => HITS.has(e.t)); for (const e of all) { quick.set(e, (n === down.length - 1 ? RAINED : RAINS) / all.length); if (n > 0) goesOn.add(e); } });
      const all = down.flat(), lost = all.filter(burns); events.push(...all.filter((e) => !burns(e)), ...lost.slice(-1).map((e) => ({ ...e, n: lost.reduce((sum, q) => sum + (q.n ?? 0), 0) }))); i = past; continue;
    }
    /* those that another ship gave the order for come after its own, as a second blow (asked for so, 2026-12-24) */ const { by, order } = told[i]!, hits = (e: Ev): boolean => HITS.has(e.t) && e.by === by && e.order === order; let end = i;
    if (by != null && hits(told[i]!)) for (let k = i; k < told.length; k++) { const e = told[k]!; if (OVER.has(e.t) || (HITS.has(e.t) && !hits(e))) break; if (hits(e) || (k === end && (burns(e) || e.t === "gone" || e.t === "letgo"))) end = k + 1; }
    const units: Ev[][] = []; for (const e of told.slice(i, end)) if (units.length === 0 || (hits(e) && e.rib !== units.at(-1)![0]!.rib)) units.push([e]); else units.at(-1)!.push(e);
    if (units.length < 2) { events.push(told[i]!); i++; continue; }
    const at = (unit: readonly Ev[]): number => unit[0]!.rib ?? 0; units.sort((a, b) => at(a) - at(b));
    // Side by side they are one swing along her, from her head on as the ships lie, bow first, that lands in each of them in turn; strewn each is a blow of its own (asked for so, 2026-12-23).
    const swing = units.every((u, n) => n === 0 || at(u) - at(units[n - 1]!) === 1);
    units.forEach((unit, n) => { const all = unit.filter(hits); for (const e of all) { quick.set(e, (n === units.length - 1 ? RAINED : /* one that falls on her is on all of her at once */ told.some((q) => q.t === "act" && q.act === FALLS_ON && q.by === by) ? 0 : RAINS) / all.length); if (n > 0) goesOn.add(e); if (n > 0 && swing) sweeps.add(e); } });
    const all = units.flat(), lost = all.filter(burns); events.push(...all.filter((e) => !burns(e)), ...lost.slice(-1).map((e) => ({ ...e, n: lost.reduce((sum, q) => sum + (q.n ?? 0), 0) }))); i = end;
  }
  // Its missiles leave a ship one after the other, and it does not take longer for the many (asked for so, 2026-12-23).
  events.forEach((e, i) => { const then = events.slice(i + 1).find((q) => q.t !== "aim"); if (e.t === "lob" && then?.t === "lob" && then.by === e.by) quick.set(e, RAINS); });
  const blunt = new Set(events.filter((e, i) => (e.t === "blast" || e.t === "land") && events.slice(i + 1).find((q) => HITS.has(q.t))?.t === "batter"));
  const out: Gathered = { events, quick, goesOn, sweeps, blunt }; known.set(told, out); known.set(events, out); return out;
}

/** What she threw as the last ship broke drifts off for so long before a hand has it, and is brought in; another hand sets out so long after the one before; and all of it takes no longer than this (asked for so, 2026-12-24). */
const DRIFTS_OFF = 320, FETCHES = 1000 * HAULS, AFTER_ONE = 110, ALL_HOME = 1500;
type Fetched = { readonly goes: number; readonly has: number; readonly lands: number };
/** For each that comes back to her, by its id: when its hand sets out, when it has it, and when it stands in its cubicle. A hand that brings two goes twice. */
function fetched(events: readonly Ev[], brief: boolean): { readonly of: ReadonlyMap<string, Fetched>; readonly ms: number } {
  const all = events.filter((e) => e.t === "returns"), hands = [...new Set(all.map((e) => e.arm ?? e.id))], one = DRIFTS_OFF + FETCHES;
  const trips = all.map((e, i) => all.slice(0, i).filter((q) => q.arm !== undefined && q.arm === e.arm).length), whole = one * (Math.max(-1, ...trips) + 1) + AFTER_ONE * Math.max(0, hands.length - 1), k = Math.min(1, (brief ? 0.6 : 1) * (ALL_HOME / Math.max(1, whole)));
  return { of: new Map(all.map((e, i) => { const goes = k * (one * trips[i]! + AFTER_ONE * hands.indexOf(e.arm ?? e.id)); return [e.id ?? "", { goes, has: goes + k * DRIFTS_OFF, lands: goes + k * one }]; })), ms: k * whole };
}

/** `takes`: milliseconds until what comes of it: what is thrown hits, a hull that is pressed gives. `struck`: it breaks in the grip or the hit itself. `last`: with it nobody is left. */
type Beat = { readonly at: number; readonly e: Ev; readonly takes: number; readonly struck?: true; /** What was struck did not hold. */ readonly shatters?: true; /** What a hull has left then, where that is not as it was told. */ readonly hull?: number; readonly last?: Leaves; /** A ship's blow: for so long before it lands it is wound up, and so long it stays there. */ readonly winds?: number; readonly rests?: number };
/** So many ms longer than the others this ship is on its way to its first blow of a turn. The page, the board and what is said beside it are told the same. */
export type Longer = (by: string, /** Not that, but how long it needs to tear itself out of her hands, or to end. */ of?: "comes" | "tears" | "ends") => number;
const NOBODY: Longer = () => 0;
/** Sentence lets go, and falls on her in its own time; the first time it lifts off her again, the second time what is left of it lies there for a while before it comes apart (asked for so, 2026-12-24). */
const FALLS_ON = "falls", UP = "rises", OWN_TIME: Readonly<Record<string, number>> = { [FALLS_ON]: 1000 * FALLS, [UP]: 1000 * (RESTS + LIFTS), ends: 1000 * LIES }, falling = (e: Ev): number => (e.t !== "act" ? 0 : (OWN_TIME[e.act ?? ""] ?? 0));
/** In the order they were told in; what burns her may come sooner than what was told before it. */
export function beats(told_: readonly Ev[], leaves: Leaves | null = null, brief = false, longer: Longer = NOBODY): { readonly list: readonly Beat[]; readonly ms: number } {
  const { events, quick, goesOn } = gathered(told_);
  // What somebody aboard gives to a hand grows on the way there: nothing waits for that.
  const given = new Set(gifts(events).map((g) => g.grows)), { flies, along } = tosses(events), broken = shatters(events), off = goesOff(events), row = rows(events), within = new Map([...broken].flatMap(([e, b]) => b.with.map((q) => [q, e] as const)));
  const home = fetched(events, brief), isBack = (e: Ev): boolean => home.of.has(e.id ?? "") && (e.t === "returns" || (e.t === "stow" && events.findLastIndex((q) => q.t === "returns" && q.id === e.id) < events.indexOf(e)));
  const free = freeing(events), /** With that the page belongs to who draws the end of it, and what is told after it takes no time. */ past = free === null ? Infinity : events.indexOf(free), lastly = !brief && free === null && events.some((e) => e.t === "won"), runs = (e: Ev): boolean => e.t === "bleed" && e.rib != null;
  const takes = (e: Ev): number => { if (e === free) return brief ? FREED.still : FREED[e.why === "lit" ? "lit" : "broken"]; if (events.indexOf(e) > past) return 0; const far = flies.get(e), hands = row.get(e); if (hands !== undefined && !along.has(e)) return hands.takes - hands.soon; return isBack(e) ? 0 : falling(e) > 0 ? falling(e) : far !== undefined ? far + HIT : given.has(e) || along.has(e) || within.has(e) || off.has(e) ? 0 : quick.has(e) ? quick.get(e)! : broken.get(e)?.on === true ? THROUGH : e.t === "won" ? wins(e, events) : lastly && runs(e) ? RUNS_OUT : called(events, e) ? REVOLTS : e.t === "crack" ? cracks(e.hands?.length ?? 0) * (brief ? 0.4 : 1) : crosses(e) && crosses(events[events.indexOf(e) + 1]) ? 0 : ofItself(e); };
  if (events.every((e) => QUIET.has(e.t) || (e.t === "stow" && e.arm === undefined) || (TAKES[e.t] === undefined && e.t !== "won" && e !== free && !flies.has(e)) || given.has(e))) return { list: [], ms: 0 };
  // What she won goes home at its own pace, however much came before it; and so she dies, one wound after another.
  const dies = events.some((e) => e.t === "lost"), slow = (e: Ev): boolean => e === free || LAST.has(e.t) || e.t === "crack" || falling(e) > 0 || ((dies || lastly) && runs(e));
  const own = (e: Ev): number => (slow(e) ? 0 : takes(e)), sum = (some: readonly Ev[]): number => some.reduce((n, e) => n + own(e), 0), k = Math.min(1, MOST / Math.max(1, sum(events)));
  // The first blow needs its time to come in. What burns her runs meanwhile, and the rest makes good what it can: a turn is hardly longer for it (asked for by the lead, 2026-12-23).
  const first = events.findIndex((e, i) => HITS.has(e.t) || crosses(e) || e.t === "land" || e.t === "blast" || cuts(events, i) !== null || (e.t === "seize" && events[0]?.t !== "throw")), before = first < 0 ? 0 : sum(events.slice(0, first)) * k, waits = first < 0 || events.some((e) => falling(e) > 0) ? 0 : Math.max(0, (events[first]!.t === "land" ? DIVES : COMES) - before), all = sum(events) * k + TAIL, early = new Map<Ev, number>(); let meanwhile = before;
  events.forEach((e, i) => { const burns = i > first && ((e.t === "act" && e.act === "graze") || (e.t === "bleed" && e.rib == null && events[i - 1]?.act === "graze")), t = own(e) * k; if (burns && meanwhile + t <= before + waits) { early.set(e, meanwhile); meanwhile += t; } });
  const after = first < 0 ? 0 : sum(events.slice(first).filter((e) => !early.has(e))) * k, brisk = waits === 0 ? 1 : Math.max(events.filter((e) => HITS.has(e.t)).length > 1 ? BRISK : ALONE, Math.min(1, (1.1 * all - TAIL - before - waits) / Math.max(1, after)));
  // A great one that tears itself loose has all to itself for that: first it stands open, then the hands that were on it fly off one after the other (asked for so, 2026-12-23).
  const flings = new Map<Ev, { readonly after: number; readonly takes: number; readonly first: boolean }>(); if (!brief) for (const by of new Set(events.flatMap((e) => (e.t === "letgo" && e.why === "made" && e.from !== undefined ? [e.from] : [])))) { const ms = longer(by, "tears"), all = events.filter((e) => e.t === "letgo" && e.why === "made" && e.from === by), grips = new Map(events.findLast((e) => e.t === "squeeze" && e.id === by)?.hands ?? []), row = all.toSorted((a, b) => (grips.get(a.arm ?? "") ?? 0) - (grips.get(b.arm ?? "") ?? 0)); if (ms > 0) all.forEach((e, i) => flings.set(e, { /* one after another, the strongest last */ after: 260 + 140 * row.indexOf(e), takes: i === all.length - 1 ? ms : 0, first: i === 0 })); }
  let at = 0;
  const thrown = new Map<Ev, { readonly at: number; readonly pace: number }>();
  // Before the last ship breaks nothing moves. The page goes on no later for it.
  const last = leaves === null ? undefined : events.findLast((e) => e.t === "break"), still = leaves === null ? 0 : STILL[leaves] * 1000, more: Beat[] = [];
  let struck = -Infinity, over = false; const follows = events.some((e) => e.next === true); const ran = new Map<string, number>();
  const broke = events.findLastIndex((e) => e.t === "break"), fell = new Set(brief || broke < 0 ? [] : events.slice(broke).flatMap((e) => (e.t === "change" ? [e.id] : [])));
  const list = events.map((e, i): Beat => {
    const soon = early.get(e), far = flies.get(e), pace = k * (first >= 0 && i >= first ? brisk : 1);
    if (soon !== undefined) return { at: soon, e, takes: 0 };
    if (i === first) at += waits;
    if (e.t === "enter" && !brief && events[i - 1]?.t !== "call") at = Math.max(at, struck + ARRIVES);
    if (HITS.has(e.t) && !brief) at = Math.max(at, (ran.get(e.by ?? "") ?? -Infinity) + RETURNS);
    if (e === last) { more.push({ at, e: { t: "lull", n: still }, takes: 0 }); at += still; }
    if (i > broke && e.t === "change" && fell.has(e.id) && events[i - 1]?.t === "break") at += LOOSE;
    // A great one has its own end, and only then what was won goes home, and with that what fell off it.
    const goes = i > broke && e.t === "stow" && fell.has(e.id); if (goes && over) at += AFTER;
    if ((e.t === "won" || goes) && !brief && !over && !follows && free === null) { over = true; at += Math.max(0, ...events.flatMap((q) => (q.t === "break" ? [longer(q.id ?? "", "ends")] : []))); }
    if (e.act === FALLS_ON && e.t === "act") more.push({ at: at + falling(e) - 1, e: { t: "falls", id: e.by ?? "", n: events.reduce((n, q) => n + (HITS.has(q.t) && q.by === e.by ? (q.n ?? 0) : 0), 0) }, takes: 0 });
    // From hand to hand up the chain, each with its number, and then the last one over to the ship (crack.ts).
    if (e.t === "crack") { const all = e.hands ?? [], k_ = brief ? 0.4 : 1; passes(all.length).forEach((ms, j) => more.push({ at: at + ms * k_, e: { t: "passes", arm: all[j]![0] ?? "", n: all[j]![1], at: j, from: all[j + 1]?.[0] ?? all[j - 1]?.[0] ?? "" }, takes: 0 })); more.push({ at: at + (passes(all.length).at(-1) ?? 0) * k_, e: { t: "flung", arm: all.at(-1)?.[0] ?? "", to: e.to ?? "" }, takes: 0 }); }
    if (e.t === "lost") more.push(...DEATH.beats.map((ms, n): Beat => ({ at: at + ms, e: { t: "heart", n }, takes: 0 })), { at: at + DEATH.goes, e: { t: "goes" }, takes: 0 });
    if (e.t === "grab" && !brief && changes(events, e)) at += BREATH;
    if (far !== undefined) thrown.set(e, { at, pace });
    const tears_ = flings.get(e); if (tears_?.first === true) more.push({ at, e: { t: "tears", id: e.from ?? "", n: longer(e.from ?? "", "tears") }, takes: 0 });
    const hands = row.get(e), answers = hands === undefined ? undefined : along.get(e), opens = answers === undefined ? undefined : thrown.get(answers.of), from = answers !== undefined && opens !== undefined ? opens.at + answers.after * opens.pace : at - (hands?.soon ?? 0) * pace + (tears_?.after ?? 0);
    if (isBack(e)) {
      const { goes, has, lands } = home.of.get(e.id ?? "")!, from = at;
      if (e.t === "returns") { if (e.arm !== undefined) more.push({ at: at + goes, e: { t: "reaches", id: e.id ?? "", arm: e.arm }, takes: 0 }); }
      else if (e.arm !== undefined) more.push({ at: at + lands, e: { ...e, t: "stowed" }, takes: 0 });
      if (!events.slice(i + 1).some(isBack)) at += home.ms;
      return { at: from + (e.t === "returns" ? 0 : has), e, takes: lands - has };
    }
    if (e.t === "stow" && e.arm !== undefined) more.push({ at: at + Math.max(0, own(e) * pace - AHEAD), e: { t: "down", id: e.id ?? "", in: Math.min(AHEAD, own(e) * pace) }, takes: 0 }, { at: at + own(e) * pace + (!brief && events.some((q, j) => j > i && q.arm === e.arm && changes(events, q)) ? BREATH : 0), e: { ...e, t: "stowed" }, takes: 0 });
    for (const [nth, { arm, n, more: again, step, after: then, stays }] of (hands?.parts ?? []).entries()) {
      const one = { ...(e.id === undefined ? {} : { id: e.id }), ...(arm === null ? {} : { arm }), n, ...(again ? { why: "more" } : {}) };
      // What the hull has left once this hand has pressed: what it has after all of them, and what those still to come take.
      const least = events[i + 1]?.left, left = least == null ? {} : { left: least + (hands?.parts ?? []).slice(nth + 1).reduce((sum, q) => sum + q.n, 0) };
      more.push({ at: from + then * pace, e: { ...one, t: "grips", in: CLENCH * pace, ...left, ...(step === null ? {} : { at: step }) }, takes: CLENCH * pace });
      if (stays > 0) more.push({ at: from + (then + CLENCH) * pace, e: { ...one, t: "gives" }, takes: stays * pace });
    }
    const was = events.slice(0, i).findLast((q) => q.t === "hurt" && q.id === e.id), b = { at: from, e: e.t === "stow" && !brief && events.some((q, j) => j > i && q.arm === e.arm && changes(events, q)) ? { ...e, in: BREATH } : e, takes: e.t === "crack" ? takes(e) : (far ?? hands?.takes ?? own(e)) * pace, ...(e.t === "break" && (thrown.size > 0 || was?.by === "hands") ? { struck: true as const } : {}), ...(broken.has(e) ? { shatters: true as const } : {}), ...(e === last && leaves !== null ? { last: leaves } : {}) };
    if (HITS.has(e.t) || e.t === "blast") struck = from; if (e.t === "hurt" && e.by === "ram" && e.id !== undefined) ran.set(e.id, from);
    at += own(e) * pace + (slow(e) ? takes(e) : 0) + (tears_?.takes ?? 0);
    // The last of those that answer a throw may close after it has hit.
    if (opens !== undefined) at = Math.max(at, from + CLENCH * opens.pace);
    return b;
  }).map((b): Beat => { const with_ = along.get(b.e), t = with_ === undefined ? undefined : thrown.get(with_.of); return with_ === undefined || t === undefined ? b : { ...b, at: t.at + with_.after * t.pace }; });
  for (const [i, b] of list.entries()) { const by = within.get(b.e), of = by === undefined ? undefined : list.find((q) => q.e === by); if (of !== undefined) list[i] = { ...b, at: of.at }; }
  // Today's turn is what it was before her hands came one by one: it is longer by a third of that at most, and where she wants it quick by nothing but them.
  const told = [...list, ...more].toSorted((a, b) => a.at - b.at), hers = [...row].reduce((n, [, r]) => n + (r.takes - r.soon - CLENCH) * k, 0);
  const theirs = blows(events), whole = at - (last === undefined ? 0 : still) + TAIL, { of, late } = inTurn(told, (e) => (HITS.has(e.t) && !goesOn.has(e)) || e.t === "blast", (e) => e.by != null && (theirs.has(e) || events.some((q, i) => q === e && (cuts(events, i) !== null || (e.t === "seize" && events[0]?.t !== "throw")))), (e) => e.t === "hurt" && e.by === "hands", brief ? 0 : (whole - hers) / 3 - hers, k * brisk, brief ? NOBODY : longer);
  // What a blunt blow takes is told at her blood as it gets there.
  const poured = new Set(events.flatMap((e, i) => (e.t === "bleed" && e.rib == null && events[i - 1]?.t === "batter" ? [e] : [])));
  const hulls = sinks(list);
  const laid = [...list, ...more].map((b): Beat => { const it = { ...b, ...of.get(b), ...(hulls.has(b.e) ? { hull: hulls.get(b.e)! } : {}) }; return poured.has(b.e) && !dies ? { ...it, at: it.at + POURS * k } : it; });
  // Whoever has longer sets out in silence, and that is said: until when, in ms (asked for so, 2026-12-23).
  const looms = brief ? [] : [...new Set([...theirs].map((e) => e.by ?? ""))].filter((by) => longer(by) > 0).flatMap((by): Beat[] => { const b = laid.filter((q) => theirs.has(q.e) && q.e.by === by).toSorted((x, y) => x.at - y.at)[0], n = b?.winds ?? 0; return b === undefined ? [] : [{ at: b.at - n, e: { t: "looms", by, n }, takes: 0 }]; });
  return { list: [...laid, ...looms], ms: Math.round(whole + late) };
}
export const lasts = (events: readonly Ev[], brief = false, longer = NOBODY): number => beats(events, null, brief, longer).ms;
/** Milliseconds until this event of them comes; past the last one, until all have. */
export const comes = (events: readonly Ev[], i: number, brief = false, longer = NOBODY): number => { const { list, ms } = beats(events, null, brief, longer); return list.find((b) => b.e === events[i])?.at ?? ms; };

/** As a turn ends her hands tire one after the other from left to right, whatever order that was told in: some slip, the others hold on with less. It takes no longer for that. */
function evening(list: readonly Beat[], ms: number, s: Stage, v: Fight): Beat[] {
  const at = s.at(), x = (b: { readonly e: Ev }): number => at(b.e.arm ?? "").x, slips = list.filter((b) => b.e.t === "slip"), of = new Map(slips.map((b) => [b, list.filter((q) => q === b || (q.e.t === "letgo" && q.e.why === "slip" && q.e.arm === b.e.arm))]));
  const all = [...of.values()].flat(), first = Math.min(...all.map((b) => b.at)), last = Math.max(...all.map((b) => b.at)), alone = list.every((b) => b.at < first || b.at > last || all.includes(b) || b.takes === 0);
  const moved = new Map(alone ? slips.toSorted((a, b) => x(a) - x(b)).flatMap((b, i) => (of.get(b) as Beat[]).map((q) => [q, q.at - b.at + (slips[i] as Beat).at] as const)) : []);
  // Those that hold on share what is left after the last blow.
  const next = s.next, holds = next.over !== null ? [] : v.arms.filter((a) => { const then = handOf(next, a.id); return a.on !== null && then?.on === a.on && then.grip < a.grip; }).map((a) => ({ e: { t: "tires", arm: a.id } as Ev })).toSorted((a, b) => x(a) - x(b)), from = Math.min(ms - TAIL, first), step = (ms - from - 60) / Math.max(1, holds.length);
  return [...list.map((b) => ({ ...b, at: moved.get(b) ?? b.at })), ...holds.map((b, i): Beat => ({ ...b, at: from + step * i, takes: 0 }))].toSorted((a, b) => a.at - b.at);
}

/** The battle over the city is won with this: whoever is left turns and runs (`flees` in fight/engine.ts). */
export const freeing = (events: readonly Ev[]): Ev | null => events.find((e) => e.t === "flees") ?? null;
/** Whoever is left then. */
export const runningIn = (e: Ev): readonly string[] => (e.to as unknown as readonly string[] | null | undefined) ?? [];
/** After these there is no fight. */
const LAST: ReadonlySet<string> = new Set(["won", "lost"]);
/** Where a hit is seen before what was told ahead of it, a hull goes down in the order it is seen: what it has left after each hurt. It had gone up again (asked for so, 2026-12-24). */
function sinks(told: readonly Beat[]): ReadonlyMap<Ev, number> {
  const out = new Map<Ev, number>();
  for (const id of new Set(told.flatMap(({ e }) => (e.t === "hurt" && e.id !== undefined ? [e.id] : [])))) {
    const its = told.filter(({ e }) => e.id === id && (e.t === "hurt" || e.t === "mend")), seen = its.toSorted((a, b) => a.at - b.at), first = its[0]!.e;
    if (first.left == null || its.some(({ e }) => e.t === "mend") || seen.every((b, i) => b === its[i])) continue;
    let left = first.left + (first.n ?? 0); for (const { e } of seen) out.set(e, (left = Math.max(0, left - (e.n ?? 0))));
  }
  return out;
}
/** What is only a moment to wait: a turn that is cut short has none of it. */
/** So many ms before a hand has it there the page says `down`: a sound has a beginning, also in a turn that plays twice as fast; and a press before that puts it there at once, and the sound with it (asked for so, 2026-12-24). */
const AHEAD = 240;
const WAITS: ReadonlySet<string> = new Set(["lull", "heart", "grips", "gives", "looms", "tears", "crack", "passes", "flung"]);
export type Playing = { readonly ms: number; readonly last: boolean; begun: boolean; /** Whether anything happened. */ to(t: number, stage: Stage, view: Fight): boolean; /** Whatever is left, at once. */ rest(stage: Stage, view: Fight): void };
/** `leaves`: with these events the last ship is gone, and whose it was. */
export function play(told_: readonly Ev[], leaves: Leaves | null, brief = false, longer = NOBODY): Playing {
  const how = gathered(told_), { events, quick } = how;
  const { list: told, ms } = beats(events, leaves, brief, longer); let list = told.toSorted((a, b) => a.at - b.at); const own = blows(events), nets: ReadonlySet<Ev> = new Set(events.filter((e) => events.some((q) => netted(q, e)))), cut = new Map(events.map((e, i) => [e, cuts(events, i)] as const));
  let next = 0; const sent = new Set<Beat>();
  return {
    ms, last: events.some((e) => LAST.has(e.t) && /* the board stays for another ship */ e.next !== true), begun: false,
    to(t, stage, view) { if (!this.begun) list = evening(list, ms, stage, view); this.begun = true; const from = next; for (const b of list) if (!sent.has(b) && b.at <= t + Math.min(LEAD, b.winds ?? LEAD)) { sent.add(b); launch(b, t, stage, own, cut, nets, how); } while (next < list.length && list[next]!.at <= t) { const b = list[next++] as Beat, later = list.slice(next); happen(b, stage, view, later, how, (later.find((q) => HITS.has(q.e.t))?.at ?? Infinity) - b.at); } return next > from; },
    rest(stage, view) { while (next < list.length) { const b = list[next++] as Beat; if (!WAITS.has(b.e.t)) happen(b, stage, view, [], how, null); } },
  };
}

/** What comes slowly has to set out before the moment it arrives: so many milliseconds. */
const LEAD = 1000;
/** The first blow of a turn has at least this long to come. */
const COMES = 500;
/** Seconds a ship is without its shield before it breaks; one that is struck by what is thrown loses it in the hit. */
const BARE = 0.2;
const HITS: ReadonlySet<string> = new Set(["wound", "batter", "block", "blank"]);
/** A hand has called the city against a ship: that needs its time, and the ship stands until it has broken (Rebel Radio: asked for so, 2026-12-24). */
const called = (events: readonly Ev[], e: Ev | undefined): boolean => e?.t === "city" && events.some((q) => q.t === "use"), REVOLTS = 1100;
/** Two ships strike each other before one of her bays (False Rib: asked for so, 2026-12-24): both blows meet there in one moment. */
const crosses = (e: Ev | undefined): boolean => e?.t === "gun" && e.rib != null;
/** A blow that has met another so: it does not come a second time. */
const crossed = (events: readonly Ev[], e: Ev): boolean => HITS.has(e.t) && events.some((q) => crosses(q) && q.id === e.by && q.rib === e.rib);
/** The hits that are a ship's own blow: not those of a missile that comes down now, nor of a ship that has just gone off. */
function blows(events: readonly Ev[]): ReadonlySet<Ev> {
  const out = new Set<Ev>(); let own = true;
  for (const e of events) if (crossed(events, e)) continue; else if (e.t === "land" || e.t === "blast" || (e.t === "act" && e.act === FALLS_ON)) own = false; else if (e.t === "aim" || e.t === "act") own = true; else if (HITS.has(e.t) && own) out.add(e);
  return out;
}
/** A throw, and that whoever it was thrown at keeps it. */
const netted = (thrown: Ev, e: Ev): boolean => thrown.t === "throw" && e.t === "seize" && e.id === thrown.id && e.by === thrown.to;
/** Which hand of hers a ship goes for: one is cut, or lets go at once of what it held. */
const cuts = (events: readonly Ev[], i: number): string | null => { const e = events[i], then = events[i + 1]; return (e?.t === "cut" ? e.arm : e?.t === "act" && (then?.t === "letgo" || then?.t === "out") ? then.arm : null) ?? null; };
/** What passes over her hands is over the middle of its way as they let go, and so much later at the end of it (asked for so, 2026-12-24). */
const PASSES = 0.55;
/** What is seen on the ship that does it, in a piece of it that comes down: a hand goes limp that it puts to sleep, one piece for each; lights of the city go out; or it passes over her, whether a hand lets go or not. Whose, and which piece (asked for so, 2026-12-24). */
function falls(events: readonly Ev[], e: Ev): { readonly by: string; readonly piece: number; /** So many seconds later it is at its place. */ readonly after: number } | null {
  if (e.t === "act" && e.act === "tidy" && e.by != null) return { by: e.by, piece: 0, after: PASSES };
  if (e.t === "dark") return e.by == null ? null : { by: e.by, piece: 0, after: 0 };
  const i = events.indexOf(e), act = events[i - 1]; if (act?.t !== "act" || act.by == null) return null;
  return e.t === "letgo" && act.act === "snuff" ? { by: act.by, piece: events.slice(0, i - 1).filter((q) => q.t === "act" && q.act === "snuff" && q.by === act.by).length, after: 0 } : null;
}
/** What has been seen on its way: it needs no mark. */
const seen = new WeakSet<Ev>();
function launch({ at, e, struck, rests }: Beat, t: number, s: Stage, own: ReadonlySet<Ev>, cut: ReadonlyMap<Ev, string | null>, nets: ReadonlySet<Ev>, { events, goesOn, sweeps, blunt }: Gathered): void {
  const now = Math.max(0, at - t), lead = Math.max(0.12, now / 1000), rib = typeof e.rib === "number" ? e.rib : null, by = e.by ?? "", place = (id: string): Spot => s.at()(id);
  if (own.has(e) && rib !== null && s.pos.has(by)) {
    // What was stopped in part is one blow: it is on its way already, and goes on.
    const key = `${by}.${rib}.${e.order ?? ""}`, on = goesIn(e) && under.get(s) === key, into = e.t === "batter" ? s.dents(rib) : s.rib(rib, true); under.set(s, e.t === "block" ? key : "");
    if (on || goesOn.has(e)) { s.goesOn(by, goesIn(e) ? into : s.stops(rib), lead, rests, sweeps.has(e)); seen.add(e); } else if (s.blow(by, goesIn(e) ? into : s.stops(rib), lead, e.t === "blank" ? "stops" : "strikes", rests)) { seen.add(e); if (e.order !== undefined) s.orders(e.order, lead); }
  }
  if (e.t === "blast" && e.id !== undefined) s.blow(e.id, rib === null ? s.middle : blunt.has(e) ? s.dents(rib) : s.rib(rib, true), lead, "self");
  const down = falls(events, e); if (down !== null) s.orders(down.by, lead + down.after, down.piece);
  const hand = cut.get(e) ?? null; if (hand !== null && s.pos.has(by) && ((e.act === "snuff" || e.act === "tidy") && s.caps(by) ? true : e.act === "press" ? s.takes(by, hand, lead) : s.cuts(by, hand, lead))) seen.add(e);
  if (e.t === "seize" && e.id !== undefined && s.pos.has(by) && s.takes(by, e.id, lead, nets.has(e))) seen.add(e);
  if (e.t === "land" && e.id !== undefined) { const hit = events[events.indexOf(e) + 1]?.t === "gone" ? events[events.indexOf(e) + 2] : events[events.indexOf(e) + 1]; s.dives(e.id, rib === null ? place(e.to ?? "") : hit?.t === "block" || hit?.t === "blank" ? s.stops(rib) : s.dents(rib), lead, DIVES / 1000); }
  if (e.t === "lull") s.shuts(lead);
  if (e.t === "break") s.falls(e.id ?? "", Math.max(0, now / 1000 - (struck === true ? HIT / 1000 : BARE)));
  // Whom she has in her hands strikes whom she wants.
  if (e.t === "gun" && rib !== null) { if (e.id !== undefined && s.pos.has(e.id) && s.blow(e.id, s.stops(rib), lead)) seen.add(e); }
  else if (e.t === "gun" && e.to != null && e.id !== undefined && e.id !== e.to && s.blow(e.id, place(e.to), lead)) { seen.add(e); s.enters(e.to, place(e.id), e.id, lead * 0.8); }
}
/** Which blow was just stopped in part: by whom, and before which rib. */
const under = new WeakMap<Stage, string>();

/** What the state of a hand has of the cubicle it has just stowed something in. */
const stowed = (rack: number | undefined): Partial<Hand> => ({ acted: true, memo: { stowed: rack } }) as unknown as Partial<Hand>;
const setHand = (v: Fight, id: string | null | undefined, to: Partial<Hand>): void => { v.arms = v.arms.map((a) => (a.id === id ? { ...a, ...to } : a)); };
/** Its hull goes down to so much, and what it has lost this turn goes up with that. */
const takesOff = (foe: Foe, to: number): void => { if (foe.lost !== undefined && to < foe.hull) foe.lost += foe.hull - to; foe.hull = to; };
/** A thing that was not there before, with all that the rules may ask of it. */
const aThing = (id: string, kind: string, n: number, more: Partial<Thing>): Thing => ({ ...{ stands: false, held: 0, aim: null, bag: [], by: null, air: 0, words: null, card: null, plan: [], memo: {} }, id, kind, n, of: null, rib: null, home: null, left: null, land: null, ...more });

/** It is told in these that it comes back to her: it does not go to pieces where it strikes. */
const nthHome = (events: readonly Ev[], id: string): number => events.filter((e) => e.t === "returns").findIndex((e) => e.id === id), comesHome = (events: readonly Ev[], id: string): boolean => nthHome(events, id) >= 0, /** It is several that were tied together, and what does not break of them comes back. */ comesApart = (events: readonly Ev[], id: string): boolean => events.some((e) => e.t === "returns" && e.off === id), comesIn = (events: readonly Ev[], id: string): boolean => events.some((e) => e.t === "stow" && e.id === id);
/** `room`: milliseconds until she is struck again; null: the turn was cut short, and nothing of it moves her any more. */
function happen({ e, takes, last, shatters: broken, hull }: Beat, s: Stage, v: Fight, later: readonly Beat[], { quick, blunt: dents, events }: Gathered, room: number | null): void {
  const told = broken === true ? { ...e, left: 0 } : last === undefined ? e : { ...e, why: last }; if (e.t !== "break") s.voice(/* cut short, it stands there at once */ e.t === "down" && room === null ? { ...told, in: 0 } : e.t === "haul" ? { ...told, in: room === null ? 0 : CROSSES * takes } : told);
  const now = s.now, z = s.unit, at = s.at(), id = e.id ?? "", n = e.n ?? 0, foe = foeOf(v, id), thing = thingOf(v, id), next = s.next;
  const say = (p: Spot, text: string, color: string, up = 52): void => s.add({ k: "say", x: p.x, y: p.y - up * z, text, color, from: now, life: 1 });
  const bits = (p: Spot, color: string, many: number): void => s.add({ k: "bits", x: p.x, y: p.y, n: many, color, from: now, life: 0.75, seed: now * 7 + p.x });
  const stands = (p: Spot, key: string): void => { s.pos.set(key, { x: p.x, y: p.y, vx: 0, vy: 0, shake: 1, seen: now }); };
  const lunge = (key: string | null | undefined, to: Spot, how: number): void => { const q = s.pos.get(key ?? ""); if (q !== undefined) { q.vx = (to.x - q.x) * how; q.vy = (to.y - q.y) * how; } };
  const ribAt = typeof e.rib === "number" ? e.rib : null, rib = ribAt === null ? null : s.rib(ribAt), wound = ribAt === null ? undefined : v.wounds[ribAt];
  const open = (left: number): void => { if (wound === undefined || ribAt === null) return; wound.n = left; s.her.tell({ wounds: { [ribAt]: gape(left) } }); };
  /** What it takes off the ship it hits. */
  const harm = (): number => { const hits = later.filter((q) => q.e.t === "hurt" && q.e.id === e.to); return (hits.find((q) => q.e.by === (e.t === "throw" ? id : e.arm)) ?? hits[0])?.e.n ?? 0; };
  switch (e.t) {
    case "throw": if (thing !== undefined && (comesHome(events, id) || comesApart(events, id))) s.staysWhole(id); s.flings(id, e.to ?? "", takes / 1000, harm(), later.some((q) => netted(e, q.e)), later.some((q) => q.e.t === "back" && q.e.id === id && q.e.held !== true)); break;
    case "back": s.comesBack(id, takes / 1000, e.held === true); break;
    case "strike": if (s.her.rests === true && e.arm != null) s.flings(e.arm, e.to ?? "", takes / 1000, harm()); /* on trial her fist is drawn back and swung as what she throws is */ else lunge(e.arm, at(e.to ?? ""), 14); break;
    case "squeeze": s.presses(id, takes / 1000, foe === undefined ? 0 : n / Math.max(1, foe.hull)); break;
    // One of the hands on it: it has begun to close; and then it has taken its part.
    case "grips": if (e.arm !== undefined && e.why !== "more") s.clenches(e.arm, takes / 1000); break;
    case "gives": if (foe !== undefined) { takesOff(foe, Math.max(/* a ship may take less than they give (asked for so, 2026-12-24) */ later.find(({ e: q }) => q.t === "hurt" && q.id === id && q.by === "hands")?.e.left ?? 0, foe.hull - n)); s.takesPart(id, e.arm ?? null, n, takes / 1000); if (e.arm !== undefined && e.why === "more") s.jaws(e.arm); } break;
    case "hurt": if (foe !== undefined) {
        takesOff(foe, hull ?? e.left ?? foe.hull - n); s.counts(id, -n);
        // What is taken off Sentence in the turn it falls comes down on nobody: its blow is said as it will be.
        if (foe.kind === HANGS) foe.acts = foe.acts.map((a) => { const falls = a.t !== "shot" ? undefined : later.find((q) => HITS.has(q.e.t) && q.e.by === id && q.e.rib === a.rib)?.e.n; return falls === undefined ? a : { ...a, n: falls }; });
        if (e.by === "hands") { s.yields(id); break; }
        if (e.by === "ram") { s.runDown(id, n); break; }
        if (e.by === "storm") s.jolt(1);
        // What a whole chain has thrown lands: she feels it in every hand.
        if (events.some((q) => q.t === "crack" && q.who === e.by)) s.jolt(Math.min(1, n / 240));
        s.shake(id, 1); if (!s.flies(id) && !s.flies(e.by ?? "")) { bits(s.body(id), "#8da0b3", 7); /* whose words it is: that hand shuts on the ship it holds, or goes for the other (asked for so, 2026-12-24) */ const by = handOf(v, e.by ?? ""); if (by !== undefined) { if (holds(by, id)) s.nips(by.id, id); else lunge(by.id, at(id), 9); } }
      }
      break;
    case "mend": if (foe !== undefined) { foe.hull += n; s.counts(id, n); } break;
    case "lull": s.halt(n / 1000); break;
    // She does not breathe any more.
    case "lost": s.her.tell({ dead: "still" }); s.hush(); break;
    case "break": {
      if (s.sunders(id, freeing(events))) break;
      const p = at(id), /* nothing is left of Sentence, and its stone does not burst */ slab = foe?.kind === HANGS, wreck = slab ? null : (e.wreck ?? null); if (!slab) { bits(s.body(id), "#aebccb", 30); s.jolt(0.7); } const tears = s.breaks(id, wreck, last ?? null, e.arm ?? null); /* it is heard to tear when it is seen to */ s.voice(tears === undefined ? told : { ...told, in: tears });
      v.foes = v.foes.filter((f) => f.id !== id);
      // It will be back: its outline stands there as it falls apart, and goes again if another breaks in the same turn (asked for so, 2026-12-24).
      if (e.back !== undefined && foe !== undefined) v.comes = [...(v.comes ?? []), { kind: foe.kind, in: e.back, slot: foe.slot, again: id, ...(foe.memo?.["blood"] === undefined ? {} : { blood: Number(foe.memo["blood"]), sent: true as const }) }];
      if (wreck !== null) {
        if (thingOf(v, wreck) === undefined) v.things.push(aThing(wreck, "wreck", /* one that is not there in the end, for it is left behind or no board follows, has what it broke into (reported 2026-12-24: 9 stood on a wreck of 6 that was cut into 3 and 3) */ thingOf(next, wreck) === undefined ? n : thingOf(next, wreck)!.n - later.reduce((m, { e: q }) => m + (q.id !== wreck ? 0 : q.t === "grow" ? (q.n ?? 0) : q.t === "block" ? -(q.n ?? 0) : 0), 0), { of: foe?.kind ?? null, rib: foe?.rib ?? null }));
        stands(p, wreck);
      }
      for (const a of v.arms) if (a.on === id) setHand(v, a.id, { on: a.id === e.arm ? wreck : null });
      break;
    }
    // It comes from wherever it lay, and its teeth are in the wreck; the next that is told is that there are two (asked for so, 2026-12-24).
    case "saw": {
      const comes = handOf(v, e.arm ?? "") === undefined ? e.hand : undefined; if (comes !== undefined) v.arms.push({ ...structuredClone(comes), on: null, also: [], limp: false });
      const by = handOf(v, e.arm ?? ""); if (by === undefined || holds(by, id)) break;
      if (by.on === null && !by.limp) { setHand(v, by.id, { on: id }); s.saws(by.id); } else lunge(by.id, at(id), 9);
      break;
    }
    case "make": {
      if (thing !== undefined) break;
      if (e.off !== undefined) {
        const whole = thingOf(v, e.off), p = at(e.off); v.things.push(aThing(id, "wreck", n, { of: e.of ?? null, memo: { sawn: 2 } })); if (whole !== undefined) Object.assign(whole, { memo: { ...whole.memo, sawn: 1 } });
        // The saw has gone through, and it has the half that it is given next.
        const saw = handOf(v, e.by ?? ""); if (saw !== undefined && saw.on === e.off && handOf(next, saw.id)?.on !== e.off) setHand(v, saw.id, { on: later.some(({ e: q }) => q.t === "give" && q.arm === saw.id && q.to === id) ? id : null });
        bits(p, "#ffd9a0", 22); bits(p, "#aebccb", 14); s.jolt(0.5); s.cutsOff(e.off, id); break;
      }
      // A block of Sentence comes out of its own place in the wall.
      const wall = e.of === HANGS ? v.foes.find((f) => f.kind === HANGS) : undefined; if (wall !== undefined) { v.things.push(aThing(id, "wreck", n, { of: HANGS, left: thingOf(next, id)?.left ?? null })); s.sheds(id, wall); break; }
      const from = later.find((q) => q.e.wreck === id)?.e.id, there = thingOf(next, id), arm = typeof e.in === "string" ? e.in : null, stays = from === undefined && e.kind === "wreck" ? v.comes?.find((q) => q.again !== undefined && q.kind === there?.of) : undefined;
      v.things.push(aThing(id, e.kind ?? "scrap", n, { of: e.of ?? there?.of ?? foeOf(v, from)?.kind ?? null, rib: ribAt }));
      stands(from !== undefined ? at(from) : stays !== undefined ? at(lateAs(stays.slot)) : arm !== null ? at(arm) : (rib ?? s.middle), id);
      if (stays !== undefined) v.comes = (v.comes ?? []).filter((q) => q !== stays);
      if (arm !== null) setHand(v, arm, { on: id });
      break;
    }
    case "drink": case "heal": s.returns(n); v.blood = Math.min(v.max, v.blood + n); break;
    case "home": s.comesHome(id, n); break;
    case "grow": if (thing !== undefined) thing.n = e.now ?? thing.n + n; else if (foe !== undefined) { foe.hull += n; s.counts(id, n); break; } if (s.owes(id) || /* one that is cut in two has lost nothing: the other half has the rest */ events[events.indexOf(e) - 1]?.off === id) break; say(at(id), `${n < 0 ? "−" : "+"}${Math.abs(n)}`, n < 0 ? "#ffb3a5" : "#a9ecc6"); break;
    case "change": if (thing !== undefined) { s.offBough(id, true); thing.kind = e.kind ?? thing.kind; thing.n = n; bits(at(id), "#e8dccb", 8); } break;
    case "bundle": if (thing !== undefined) thing.n = n; break;
    // It comes off the ship it struck, in this act or in one before it, and her hand is on its way there.
    case "returns": {
      // What it was tied to breaks as they come apart.
      if (e.off !== undefined && !comesHome(events, e.off) && thingOf(v, e.off) !== undefined) { bits(at(e.off), "#b99b7c", 12); v.things = v.things.filter((q) => q.id !== e.off); s.fetched(e.off); }
      if (thing === undefined) v.things.push(aThing(id, "crate", n, {})); else { /* of several that were one it is only itself */ Object.assign(thing, { n, bag: thingOf(next, id)?.bag ?? [] }); if (thing.home !== null) break; }
      const wreck = events.find((q) => q.t === "break" && q.id === e.from)?.wreck; s.comesOffWhole(id, nthHome(events, id), at(foeOf(v, e.from ?? "")?.id ?? wreck ?? ""), e.off); if (e.arm === undefined && !comesIn(events, id)) s.fetched(id); break;
    }
    case "reaches": if (thing !== undefined && thing.home === null) setHand(v, e.arm, { on: id, limp: false }); /* no cubicle is free: the hand keeps it */ if (!comesIn(events, id)) s.fetched(id); break;
    case "into": v.things = v.things.filter((q) => q.id !== id); break;
    case "knit": if (rib !== null) { open(e.left ?? 0); } break;
    case "bleed": {
      // When she dies of it, the drop is empty with the last of her wounds.
      const rest = later.some((q) => q.e.t === "lost") ? later.reduce((m, { e: q }) => m + (q.t === "bleed" ? (q.n ?? 0) : 0), 0) : 0;
      // Whoever has broken the last ship is not killed by the same turn's end.
      v.blood = rest > 0 ? Math.ceil((v.blood * rest) / (rest + n)) : Math.max(later.some((q) => q.e.t === "won") ? 1 : 0, v.blood - n);
      if (rib !== null) { s.add({ k: "drops", x: rib.x, y: rib.y + 14 * z, n: Math.min(16, 3 + n), from: now, life: 1 }); } s.loses(n); // What she loses is told at her blood alone: a minus at a wound was read as a wound that closes (asked for so, 2026-12-23).
      break;
    }
    case "gun": if (ribAt !== null) { s.clash(ribAt, n); break; } if (!seen.has(e)) s.marks(id, at(e.to ?? ""), "#ffe6a3"); break;
    case "act": if (e.act === FALLS_ON) { s.letsFall(e.by ?? ""); /* it is seen as it comes down */ for (const q of later) if (HITS.has(q.e.t) && q.e.by === e.by) seen.add(q.e); } else if (e.act === UP) s.lifts(); else if (e.act === "graze") s.rubs(e.by ?? id); else if (e.act === "haul") s.jolt(0.5); break;
    case "falls": s.liesOn(id, n); break;
    case "won": s.homeward(takes / 1000); break;
    case "flees": s.frees(e); break;
    case "goes": s.dies(); break;
    // A light of Viviston goes out: the row at the top shows it now, and not when the turn is over.
    case "lights": s.lights_(e); if (e.left !== undefined) v.lights = e.left; break;
    case "dark": if (e.left !== undefined) v.lights = e.left; break;
    // She goes for the ship that is held out before her brow, and the hurt that comes next is the blow itself (Dead Ahead: asked for so, 2026-12-24).
    case "ram": s.runsDown(e.to ?? "", takes / 1000, n); break;
    case "city": if (called(events, e)) s.revolts(e.to ?? "", events.find((q) => q.t === "use")?.who ?? "", takes / 1000); else s.add({ k: "ray", a: s.window, b: at(e.to ?? ""), r: s.radius(e.to ?? "") * 0.8, from: now, life: 0.9 }); break;
    case "blast": { s.goesOff(id); s.jolt(1); const hit = later.find((q) => HITS.has(q.e.t) && q.e.by === id); if (hit !== undefined) seen.add(hit.e); /* its blow needs no mark */ break; }
    case "storm": s.storms((e.to ?? []) as unknown as readonly string[], takes / 1000, e.at); break;
    case "block": case "blank": case "wound": case "batter": {
      if (ribAt !== null) s.fallen(e.by ?? "", ribAt);
      if (rib === null || ribAt === null) break;
      const through = e.t === "wound", blunt = e.t === "batter", to = through ? rib : blunt ? s.dents(ribAt) : s.front(ribAt); if (crossed(events, e)) break; if (!seen.has(e)) s.marks(e.by ?? "", { x: to.x, y: to.y - 34 * z }, "#ffb3a5");
      if (s.bursts(e.by ?? "")) { bits(to, "#ffb27a", 26); s.add({ k: "ring", x: to.x, y: to.y, r: 64 * z, color: "rgba(255,178,122,.5)", from: now, life: 0.35 }); }
      if (through) { const was = wound?.n ?? 0, is = e.now ?? was + n; if (wound !== undefined) wound.n = is; s.gashed(ribAt, was, is, n, e.by ?? null, room === null); s.add({ k: "say", x: rib.x, y: rib.y - 58 * z, of: { id: `w${ribAt}`, x: 0, y: -58 * z, way: { x: 0, y: -42 * z } }, text: `${n}`, px: pxOf(n), color: "#ff7a68", from: room === null ? now : now + numbered(n), life: 1, stays: true }); /* one that Thin Skin makes of a blunt blow: it falls on her as that does, and the hand closes over it (asked for so, 2026-12-24) */ if (e.soft !== undefined) s.clenches(e.soft, takes / 1000); if (room !== null) s.struck(ribAt, n, room, e.soft === undefined ? null : (e.by ?? "")); }
      else if (blunt) { if (room !== null) { s.struck(ribAt, n, room, e.by ?? ""); s.pours(ribAt, n, takes / 1000, quick.has(e)); } }
      else {
        if (thing !== undefined && e.t === "block") { thing.n = Math.max(0, thing.n - n); say(to, `−${n}`, "#ebe4d8", /* one that is torn: between its halves, for a hand comes to rest above */ s.her.rests === true && thing.n === 0 ? -34 : 44); }
        if (broken === true) s.shatters(id, ribAt); else if (e.t === "block") s.checks(id, e.by ?? "", ribAt, n, thing?.n ?? foe?.hull ?? n);
        bits(to, "#e8dccb", broken === true ? 24 : 9);
      }
      break;
    }
    case "lob": { const from = at(e.by ?? ""); if (thing === undefined) v.things.push(aThing(id, "shell", n, { land: ribAt, by: e.by ?? null })); else thing.land = ribAt; if (!s.sendsOut(id, e.by ?? "")) stands(from, id); break; }
    case "loft": if (thing !== undefined && e.on !== undefined) { thing.land = e.on; thing.left = null; } break;
    case "land": { /* a missile is seen as it comes down: its blow needs no mark (asked for so, 2026-12-23) */ const hit = later.find((q) => HITS.has(q.e.t)); if (s.her.rests === true && hit !== undefined) seen.add(hit.e); break; }
    case "enter": { const f = foeOf(next, id); if (foe === undefined && f !== undefined) { v.foes.push(structuredClone(f));
        // Whoever was known to come later comes from where its outline stood.
        const late = (v.comes ?? []).find((q) => q.kind === f.kind && q.slot === (e.behind ?? f.slot)); if (late !== undefined) { v.comes = v.comes!.filter((q) => q !== late); s.comesIn(id, late.slot); break; }
        // Whoever is called comes from the ship that called; others from beyond the top.
        if (s.bringsRound(id)) break;
        const by = later.find((q) => q.e.t === "call" && q.e.id === id)?.e.by;
        stands(by != null && s.pos.has(by) ? at(by) : { x: s.middle.x, y: -160 * z }, id);
      }
      break;
    }
    case "swallow": s.swallows(id, ribAt, takes / 1000); break;
    // One bay further along her (Keelhaul: asked for so, 2026-12-24).
    case "haul": if (foe !== undefined && ribAt !== null) s.haulsOn(id, ribAt, takes / 1000); break;
    case "leave": v.foes = v.foes.filter((f) => f.id !== id); break;
    case "seize": { const by = foeOf(v, e.by ?? ""); if (!seen.has(e)) lunge(e.by, at(id), 5); if (by !== undefined && thing !== undefined) by.has = [...(by.has ?? []), thing]; v.things = v.things.filter((q) => q.id !== id); for (const a of v.arms) if (a.on === id) setHand(v, a.id, { on: null }); break; }
    case "stick": setHand(v, e.arm, { stuck: e.by ?? null }); break;
    case "cut": if (!seen.has(e)) s.marks(e.by ?? "", at(e.arm ?? ""), "#ffb3a5"); say(at(e.arm ?? ""), `−${n}`, "#ffb3a5"); break;
    case "grip": setHand(v, e.arm, { grip: e.now ?? 0 }); break;
    case "tires": { const a = handOf(v, e.arm ?? ""), then = handOf(next, e.arm ?? ""); if (a !== undefined && then !== undefined && a.on !== null && a.on === then.on) { setHand(v, a.id, { grip: then.grip }); s.tires(a.id); } break; }
    case "slip": setHand(v, e.arm, { limp: true }); break;
    // Where she laid it, before what comes of that: it had gone back under her for as long as its first squeeze tore at the ship (2026-12-24).
    case "grab": case "pass": {
      const a = handOf(v, e.arm ?? ""), to = (e.t === "pass" ? e.id : e.to) ?? "", it = thingOf(v, to); if (a === undefined || holds(a, to) || (it === undefined && !isWound(to) && foeOf(v, to) === undefined && handOf(v, to) === undefined)) break;
      setHand(v, a.id, a.on === null ? { on: to, limp: false } : { also: [...(a.also ?? []), to] });
      if (it !== undefined) Object.assign(it, { home: null, left: null, land: null, rib: thingOf(next, to)?.rib ?? it.rib });
      break;
    }
    case "tears": s.tears(id); break;
    case "letgo": setHand(v, e.arm, { on: null, limp: true }); if (e.why === "made") { const by = foeOf(v, e.from ?? ""); if (by !== undefined) { if (!v.arms.some((a) => a.on === by.id)) by.rib = null; s.throwsOff(by.id, e.arm ?? ""); } } if (e.why === "throw") s.opens(e.arm ?? ""); break;
    case "person": for (const g of gifts([e, ...later.slice(0, 2).map((b) => b.e)]).slice(0, 1)) s.gives(g); break;
    case "linked": s.lengthens(e.arm ?? "", n); break;
    case "crack": s.cracks((e.hands ?? []).flatMap(([arm, x]) => (arm === null ? [] : [[arm, x] as const])), e.to ?? "", takes / 1000); break;
    case "passes": s.jerks(e.arm ?? "", e.from ?? "", Number(e.at ?? 0)); break;
    case "flung": { const p = s.pos.has(e.to ?? "") ? at(e.to ?? "") : null; setHand(v, e.arm, { on: e.to ?? null }); if (p !== null) lunge(e.arm, p, 11); break; }
    case "give": { const a = v.arms.find((q) => q.id === e.arm); if (a !== undefined && e.to != null && !holds(a, e.to)) setHand(v, a.id, { on: e.to }); break; }
    case "put": if (thing !== undefined) thing.rib = ribAt; else if (foe !== undefined) foe.rib = ribAt; if (ribAt !== null) s.gains(id, ribAt); break;
    // A hand carries it in: it is hers when it stands there (asked for so, 2026-12-23).
    case "stow": if (thing !== undefined) { thing.rib = null; thing.left = null; if (e.arm !== undefined && e.rack !== undefined && s.fetching(id)) s.fetches(e.arm, id, e.rack, takes / 1000); else if (e.arm !== undefined && e.rack !== undefined && !s.calmly) s.stows(e.arm, id, e.rack, takes / 1000, (typeof e.in === "number" ? e.in : 0) / 1000); else { if (e.arm === undefined && (thing.kind === "wreck" || s.fetching(id))) s.sinksIn(id); thing.home = ribAt; Object.assign(thing, { rack: e.rack }); if (e.arm !== undefined) setHand(v, e.arm, { on: null, ...stowed(e.rack) }); } } break;
    case "stowed": s.fetched(id); if (thing !== undefined) { thing.home = ribAt; Object.assign(thing, { rack: e.rack }); } setHand(v, e.arm, { on: null, ...stowed(e.rack) }); s.opens(e.arm ?? ""); break;
    case "gone": if (thing !== undefined && (comesHome(events, id) || comesApart(events, id))) { Object.assign(thing, { home: null, rib: null, left: null, land: null }); s.comesOffWhole(id, Math.max(0, nthHome(events, id)), at(id)); break; } if (thing !== undefined) { if (thing.kind === "fruit") s.offBough(id, !later.some((q) => q.e.t === "spent" || q.e.t === "mend" || q.e.t === "pull")); else /* a missile bursts where it struck, and a planter breaks */ if (s.dived(id)) { if (!s.pots(id)) { const p = at(id); bits(p, "#ffb27a", 26); s.add({ k: "ring", x: p.x, y: p.y, r: 64 * z, color: "rgba(255,178,122,.5)", from: now, life: 0.35 }); } } else if (!s.flies(id) && !s.pots(id)) bits(at(id), "#b99b7c", 12); v.things = v.things.filter((q) => q.id !== id); for (const a of v.arms) if (a.on === id) setHand(v, a.id, { on: null }); } break;
    default: break;
  }
}

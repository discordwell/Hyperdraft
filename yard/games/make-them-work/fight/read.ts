// What the page reads off the fight before anything is pressed: the turn as it would go, played ahead by the very rules that will
// play it. Nothing here is reckoned a second time.

import { larger } from "./act4b.ts";
import { type Lying, lying } from "./lying.ts";
import type { Ev, Fight, Man } from "./rules.ts";
import { PLACES, clone, hasSeat, manyOf, refused, step, weeksAfter } from "./rules.ts";

export type Turn = {
  readonly end: Fight;
  /** Who hands him how much, a shrug taken off none of it, and what is shrugged off of all of it. */
  readonly costs: ReadonlyMap<number, number>; readonly held: number;
  /** How many rounds a night went on for. */
  readonly rounds: number;
  /** What Doug's own work costs him. */
  readonly tired: number;
  /** Hours that reach them, and hours that go to him, a shrug taken off neither. */
  readonly hours: number; readonly theirs: number;
  /** What each hands over in all, by their id (0: a card). */
  readonly by: ReadonlyMap<number, number>;
  /** What is left free in the week of each one who was handed something. */
  readonly free: ReadonlyMap<number, number>;
  /** Who signs, or is full; who fails and starts again; who is taken back; who gives up a desk to somebody new; who sleeps tomorrow. */
  readonly signs: ReadonlySet<number>; readonly goes: ReadonlySet<number>; readonly fails: ReadonlySet<number>; readonly poached: ReadonlySet<number>; readonly sleeps: ReadonlySet<number>;
  /** Where several stand on one place: how many of them sign. */
  readonly some: ReadonlyMap<number, number>;
  /** Whoever is let go and back the same evening: how many sign for him, and how many hours are free in his week then. */
  readonly letter: ReadonlyMap<number, { readonly names: number; readonly free: number; /** Who had gone home and comes back with him. */ readonly others: number; /** What he and they take that evening. */ readonly costs: number }>;
  /** Whose money is gone in the morning, and how many hours are free in his week then. */
  readonly closes: ReadonlyMap<number, number>;
  /** How often each works, and set off by whom. */
  readonly works: ReadonlyMap<number, ReadonlyMap<number, number>>;
  /** The hours still free in the week of whoever sits at the top, once the turn is over, all of his and all of his weeks. */
  readonly top: number;
  /** Who picks up which phone, and what everybody has read by then. */
  readonly lies: Lying;
  /** Whom The One-Thing Man says no to by the end of it, for this one hands over the most, and how many hours do not count; null where he says no to nobody. */
  readonly no: { readonly id: number; readonly n: number } | null;
  /** Who of his is kept from working this evening, and who is a guest all night and sleeps tomorrow, each with whoever does it. */
  readonly kept: ReadonlyMap<number, number>; readonly guest: ReadonlyMap<number, number>;
  /** Whose hours past the mark arrive tomorrow (rules.ts `mostOfOne`), and how many. */
  readonly late: ReadonlyMap<number, number>;
  /** It wins a day early: tomorrow evening would do it without a card. */
  readonly early: boolean;
};

/**
 * What somebody's hours were before this morning made them larger, or null where nothing has grown: a player by hand "saw them grow in tooltips more than I felt them" (30 December 2026).
 * While he is still asked whether to stop for a day, the numbers on the board are those of a day that grows, and so the old one is today's.
 */
export function yesterday(f: Fight, m: Man, hours: number): number | null {
  const open = (f.asks ?? []).some((x) => x.q === "stop" && x.silent === 1), now = larger(open ? { grew: (f.grew ?? 0) + 1 } : f), then = open ? larger(f) : (f.before ?? now), times = m.times ?? 1;
  const n = Math.round((hours * then * (m.before ?? times)) / (now * times));
  return n > 0 && n < hours ? n : null;
}
/** Under whose id stands what he pays for the gnome's answers (survey.ts). */
export const GNOME = -1;
const add = (m: Map<number, number>, k: number, n: number): void => void m.set(k, (m.get(k) ?? 0) + n);
const topOf = (f: Fight): number => [...f.room, ...f.lift].reduce((n, m) => n + (m.top === true ? m.free + weeksAfter(m) : 0), 0);

/** As much patience as nobody can take: to see all that they would do to him. */
const ENDLESS = 1e9;
function turn(f: Fight, key: string): Turn {
  const { state: end, events } = step(f, key), all = end.over === "lost" ? step({ ...f, patience: ENDLESS }, key).events : events, by = new Map<number, number>(), free = new Map<number, number>(), works = new Map<number, Map<number, number>>();
  const signs = new Set<number>(), fails = new Set<number>(), goes = new Set<number>(), poached = new Set<number>(), kept = new Map<number, number>(), guest = new Map<number, number>(), late = new Map<number, number>();
  const costs = new Map<number, number>(), closes = new Map<number, number>(), some = new Map<number, number>(), letter = new Map<number, { readonly names: number; readonly free: number; readonly others: number; readonly costs: number }>(), with_ = new Map<number, readonly number[]>();
  let hours = 0, theirs = 0, tired = 0, held = 0, top = topOf(f), no = ((id) => (id === null ? null : { id, n: f.heaps![id]! }))(refused(f));
  // What the next morning does to a week (longer, half free again) is not yet said at the end of this one; what his row hands over in it is, and the button and the boss say the same:
  // "END TURN says 392, the boss himself says 132. Two numbers for the same thing" (Stock Options, a player at a desk, 2026-12-30).
  let night = false;
  for (const e of events as readonly Ev[]) {
    if (e.t === "strike") {
      if (e.side === 1) theirs += e.n;
      else {
        add(by, e.by, e.n);
        // The evening's hours are those that are counted afterwards. What his row hands over in the morning is the next day's, and in the boss's number all the same, for he says it too.
        hours += night ? 0 : e.n - e.held;
        free.set(e.at, night ? Math.max(0, (free.get(e.at) ?? f.room.find((m) => m.id === e.at)?.free ?? e.left + e.n - e.held) - (e.n - e.held)) : e.left);
      }
    } else if (e.t === "work") {
      const of = works.get(e.id) ?? new Map<number, number>();
      add(of, e.why, 1);
      works.set(e.id, of);
    } else if (e.t === "signs" || e.t === "full") signs.add(e.id);
    // Whoever goes home with a full week begins the next one in the morning: said today, and not of the week that begins then.
    else if (e.t === "done" || (e.t === "anew" && !night)) fails.add(e.id);
    else if (e.t === "closes") closes.set(e.id, e.free);
    else if (e.t === "letter") (letter.set(e.id, { names: e.names, free: e.free, others: (e.with ?? []).reduce((n, m) => n + manyOf(m), 0), costs: 0 }), with_.set(e.id, [e.id, ...(e.with ?? []).map((m) => m.id)]));
    else if (e.t === "many" && e.signs === true) (add(some, e.id, 1), free.set(e.id, e.free!));
    else if (e.t === "home") goes.add(e.id);
    else if (e.t === "kept" && !night) kept.set(e.id, e.by);
    else if (e.t === "guest") guest.set(e.id, e.by);
    else if (e.t === "off" && e.side === 0 && e.past === true) add(late, e.by, e.n);
    else if (e.t === "poach") poached.add(e.man.id);
    else if (e.t === "no" && !night) no = { id: e.id, n: (no?.n ?? 0) + e.n };
    else if (e.t === "morning") night = true;
    // A new week of his begins with another no, and all heaps with it.
    if (e.t === "anew" && !night) no = null;
  }
  // What it costs him is told to the end also where he gives in before: it went no further than whoever finished him, and that looked like less than the day before.
  for (const e of all)
    if (e.t === "strike" && e.side === 1) ((held += e.held), add(costs, e.gnome ? GNOME : e.by, e.n), add(by, e.gnome ? GNOME : e.by, e.n));
    // What he has given in on is not his again, as it is where somebody with more patience would have won ("you give in, −0", a player on Hard, 2026-12-30).
    else if (e.t === "tired" && !(end.over === "lost" && e.n < 0)) tired += e.n;
  for (const [id, x] of letter) letter.set(id, { ...x, costs: with_.get(id)!.reduce((n, q) => n + (costs.get(q) ?? 0), 0) });
  if (end.over === "won") top = 0;
  else if (!night) top = topOf(end);
  else top = topAfter(f, events);
  return { end, hours, theirs, costs, held, rounds: events.filter((e) => e.t === "round").length, tired, by, free, signs, fails, goes, closes, some, letter, poached, sleeps: new Set(end.crew.filter((m) => m.asleep).map((m) => m.id)), works, top, lies: lying(f, all, end.over !== null), no, kept, guest, late, early: end.early === true };
}
/** The same sum as his row leaves it, before the morning. */
function topAfter(f: Fight, events: readonly Ev[]): number {
  const left = new Map([...f.room, ...f.lift].flatMap((m) => (m.top === true ? [[m.id, { who: m.who, free: m.free, more: m.more, week: m.week }] as [number, { who: string; free: number; more: number; week: number }]] : [])));
  let night = false;
  for (const e of events) {
    if (e.t === "morning") night = true;
    if (night && e.t !== "strike") continue;
    const of = e.t === "strike" ? left.get(e.at) : e.t === "anew" || e.t === "full" || e.t === "done" || e.t === "letter" ? left.get(e.id) : undefined;
    if (of === undefined) continue;
    if (e.t === "strike") of.free = night ? Math.max(0, of.free - (e.n - e.held)) : e.left;
    else if (e.t === "anew") ((of.free = e.free), (of.more = e.more), (of.week = e.week));
    else if (e.t === "full") ((of.free = 0), (of.more = 0));
    else if (e.t === "done") of.free = 0;
    else if (e.t === "letter") of.free = e.free;
  }
  return [...left.values()].reduce((n, x) => n + x.free + weeksAfter(x), 0);
}

export type Ahead = { readonly end: Turn; readonly night: Turn };
const read = new WeakMap<Fight, Ahead>();
/** Both ways a turn can end from here. */
export function ahead(f: Fight): Ahead | null {
  if (f.over !== null) return null;
  const had = read.get(f) ?? { end: turn(f, "end"), night: turn(f, "ot") };
  read.set(f, had);
  return had;
}
/** What an evening costs him: by whom, what is shrugged off of it, and his own work; and whether it wins. */
export type Evening = { readonly n: number; readonly by: ReadonlyMap<number, number>; readonly held: number; readonly tired: number; readonly wins: boolean };
const next = new WeakMap<Fight, Evening>();
const NONE: Evening = { n: 0, by: new Map(), held: 0, tired: 0, wins: false };
/**
 * What the evening after this turn costs him if he plays nothing until then, whoever comes down in between among them; 0 once the fight is over. It is seen a day before,
 * for a room can take three times as much tomorrow as today (main, 30 December 2026: "the number has to be seen a day before and there has to be an answer"). With as much patience as he has it went on only
 * until he gave in, and TOMORROW fell from 34 to 18 on the day before the end: "I took it for good news" (a player on Hard, the same day).
 */
export const tomorrow = (t: Turn): number => tomorrowBy(t).n;
export function tomorrowBy({ end }: Turn): Evening {
  if (end.over !== null) return NONE;
  const had = next.get(end);
  if (had !== undefined) return had;
  const by = new Map<number, number>();
  let n = 0, held = 0, tired = 0;
  const then = step({ ...end, patience: ENDLESS }, "end");
  for (const e of then.events)
    if (e.t === "strike" && e.side === 1) ((n += e.n - e.held), (held += e.held), add(by, e.gnome ? GNOME : e.by, e.n));
    else if (e.t === "tired") ((n += e.n), (tired += e.n));
  // With the patience he has: Doug's own work may be more than that.
  const all: Evening = { n, by, held, tired, wins: then.state.over === "won" && step(end, "end").state.over === "won" };
  next.set(end, all);
  return all;
}
/**
 * Both ways the turn can end with a card let go so; and where the card itself ends the fight, that. Two players won theirs by setting somebody down, from two buttons that said YOU GIVE IN, and while she was held
 * nothing had said so (2026-12-30): there is no turn to play ahead any more once it is won, and the page showed the one without her.
 */
export function withIt(f: Fight, key: string): Ahead | null {
  const then = tried(f, key);
  if (then.over === null) return ahead(then);
  const all = turn(f, key);
  return { end: all, night: all };
}
const after = new WeakMap<Fight, Map<string, Fight>>();
/** The fight with this done, kept as long as the fight it was done in stands on the page. */
export function tried(f: Fight, key: string): Fight {
  const of = after.get(f) ?? new Map<string, Fight>(), had = of.get(key) ?? step(f, key).state;
  after.set(f, of.set(key, had));
  return had;
}

const news = new WeakMap<Fight, Map<string, boolean>>();
/** Whether something he has not seen yet comes of it at once, as a card he draws: then it can't be taken back (door.ts `reveals`). */
export function showsNew(f: Fight, key: string): boolean {
  const of = news.get(f) ?? new Map<string, boolean>(), had = of.get(key) ?? step(f, key).events.some((e) => e.t === "draw");
  news.set(f, of.set(key, had));
  return had;
}

/** The board with somebody of his who is held set down in his row, as `w` has it. Whoever signs because they work at once stands in the room still, as with any other card, and not in both rows. */
export const withPerson = (f: Fight, w: Fight): Fight => ({ ...f, desk: w.desk, crew: w.crew.filter((m) => !f.room.some((x) => x.id === m.id)) });

/** The hours a card hands over at once, by whoever works for it or by itself. */
export function now(f: Fight, key: string): number {
  return step(f, key).events.reduce((n, e) => n + (e.t === "strike" && e.side === 0 ? e.n - e.held : 0), 0);
}

/** The same moment with one of theirs at his next desk. */
export function moved(f: Fight, id: number): Fight {
  const key = `moved ${id}`, of = after.get(f) ?? new Map<string, Fight>(), had = of.get(key);
  if (had !== undefined) return had;
  const x = clone(f), i = x.room.findIndex((m) => m.id === id), [m] = x.room.splice(i, 1) as [Man];
  x.aim.splice(x.aim.indexOf(id), 1);
  if (x.room.length === 0 && x.lift.length > 0) {
    const next = x.lift.shift()!;
    x.room.push(next);
    x.aim.push(next.id);
  }
  if (hasSeat(x, m.who)) x.crew.push({ ...m, free: m.week, cans: 0, rivals: [], asleep: false });
  after.set(f, of.set(key, x));
  return x;
}
/** How END TURN would leave him if somebody from upstairs were down here already. */
export function withThem(f: Fight, id: number): Fight | null {
  const x = clone(f), i = x.lift.findIndex((m) => m.id === id);
  if (i < 0 || x.room.length >= PLACES) return null;
  const [m] = x.lift.splice(i, 1) as [Man];
  x.room.push(m);
  x.aim.push(m.id);
  return ahead(x)?.end.end ?? null;
}

export type Power = {
  readonly hours: number; readonly shrug: number; readonly by: ReadonlyMap<number, number>;
  /** Whom each has work, and what each writes and calls. */
  readonly sets: ReadonlyMap<number, ReadonlySet<number>>; readonly makes: ReadonlyMap<number, Readonly<Record<"emails" | "calls", number>>>;
};
/** What one more of them would add. */
type Gain = Pick<Power, "hours" | "shrug">;
/** What his row hands over in one plain turn, if nobody it reaches signs. */
export function power(f: Fight): Power {
  const x = clone(f);
  x.room = [{ id: -1, who: "intern", step: 1, free: 1e9, week: 1e9, cans: 0, asleep: false, rivals: [], more: 0, full: false }];
  x.aim = [-1];
  x.lift = [];
  x.desk[1].shrug = 0;
  x.patience = 1e9;
  let hours = 0, shrug = 0;
  const by = new Map<number, number>(), sets = new Map<number, Set<number>>(), makes = new Map<number, Record<"emails" | "calls", number>>();
  for (const e of step(x, "end").events) {
    if (e.t === "theirs") break;
    if (e.t === "work" && e.why > 0) sets.set(e.why, (sets.get(e.why) ?? new Set()).add(e.id));
    if (e.t === "make" && (e.what === "emails" || e.what === "calls") && e.n > 0) makes.set(e.by, ((had) => ({ ...had, [e.what]: had[e.what] + e.n }))(makes.get(e.by) ?? { emails: 0, calls: 0 }));
    if (e.t === "strike") {
      hours += e.n;
      by.set(e.by, (by.get(e.by) ?? 0) + e.n);
    } else if (e.t === "make" && e.what === "shrug") shrug += e.n;
  }
  return { hours, shrug, by, sets, makes };
}
const gains = new WeakMap<Fight, Map<string, Gain>>();
/** What one of theirs would add to it from the next desk. */
export function gain(f: Fight, m: Man): Gain {
  const of = gains.get(f) ?? new Map<string, Gain>(), key = `${m.who}*${m.step}`, had = of.get(key);
  if (had !== undefined) return had;
  const now = of.get("now") ?? power(f), then = power(moved(f, m.id)), more = { hours: then.hours - now.hours, shrug: then.shrug - now.shrug };
  gains.set(f, of.set("now", now).set(key, more));
  return more;
}

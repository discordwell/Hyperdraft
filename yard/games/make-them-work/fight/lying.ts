// What lies on the floor of a side, and who uses it: phones that ring, and paper. Read off a turn as the rules played it (read.ts, play.tsx), and never reckoned a second time: who picks up which phone, what it is worth to
// them, and how much paper somebody has read by then. The page draws it (floor.tsx).

import { EMAILS, type Does, ME, PEOPLE, inSentence } from "./people.ts";
import { type Ev, type Fight, type Man, type Side, jobIn, lastOut } from "./rules.ts";

/** Who does something with the calls and the emails that lie on a table, and with what is shrugged off. */
export const TAKERS: Readonly<Record<"calls" | "emails" | "shrug", readonly Does[]>> = { calls: ["perCall", "emailsPerCall", "callsToEmails", "callsToWork"], emails: ["perEmail", "emailsPerCall"], shrug: ["perShrug"] };

/** What comes of one phone: so many hours, so many emails, or so many jobs of the others. */
export type Worth = { readonly sign: "hours" | "email" | "work-again"; readonly n: number };
/** So many phones, put down by one of the row (`by`; 0: they lie there already, or a card brings them), and who picks them up: null, nobody does today. */
export type Rings = { readonly by: number; readonly to: number | null; n: number; each: Worth | null };
/** What somebody has read of the paper when they first work: how much there is by then, how many of it make one more, and what more they do for all of it. `from`: who has written of it today. */
export type Reads = { readonly n: number; readonly every: number; readonly more: number; readonly from: readonly number[] };
/** `jobs`: what comes of each time somebody with phones or paper does their job this day (`Calls`), up to the night. */
export type Lying = { readonly rings: readonly [readonly Rings[], readonly Rings[]]; readonly reads: ReadonlyMap<number, Reads>; readonly jobs: ReadonlyMap<number, readonly Job[]> };

/** `on`: what it came by, a phone or the paper that lies there; null: they do it anyway. */
export type Job = Worth & { readonly on: "call" | "email" | null };
/** Who has a receiver at their ear, how many they have picked up before it, and what came of each time those with phones or paper have done their job. */
export type Calls = { readonly ear: number | null; readonly nth: number; readonly jobs: ReadonlyMap<number, readonly Job[]>;
  /** Whose job is not over yet: hours that are too much for one go on to the next, and are one number all the same. */
  readonly at: number | null;
};
export const NO_CALLS: Calls = { ear: null, nth: 0, jobs: new Map(), at: null };
export const takersIn = (events: readonly Ev[]): ReadonlySet<number> => new Set(events.flatMap((e) => (e.t === "picks" ? [e.by] : [])));
/** How many of the hours that somebody hands over at once come of the paper that lies there. */
export const paperOf = (reads: Reads | undefined, emails: number, step: number): number => (reads === undefined ? 0 : Math.floor(emails / reads.every) * step);
/** What an event does to that. `takes`: who picks up in this turn. `paper`: `paperOf` whoever it is asked of. */
export function called(was: Calls, e: Ev, takes: ReadonlySet<number>, paper: (id: number) => number): Calls {
  const { ear, jobs, at } = was, had = (id: number): readonly Job[] => jobs.get(id) ?? [], on = (id: number): Job["on"] => (ear === id ? "call" : null);
  const has = (id: number, all: readonly Job[]): Calls => ({ ...was, jobs: new Map([...jobs, [id, all]]), at: id });
  switch (e.t) {
    // Whoever is set off by a call works while it is still on.
    case "work": return { ...was, ...(ear === null || e.why === ear || e.id === ear ? {} : { ear: null }), ...(e.id === at ? { at: null } : {}) };
    case "picks": return { ...was, ear: e.by, nth: was.nth + 1, at: null };
    case "make": return e.what === "emails" && e.n > 0 && takes.has(e.by) ? has(e.by, [...had(e.by), { sign: "email", n: e.n, on: on(e.by) }]) : was;
    case "strike": {
      if (e.by <= 0) return was;
      const goes = at === e.by, of = had(e.by);
      if (takes.has(e.by)) return has(e.by, goes ? [...of.slice(0, -1), { ...of.at(-1)!, n: of.at(-1)!.n + e.n }] : [...of, { sign: "hours", n: e.n, on: on(e.by) }]);
      const read = paper(e.by), n = e.n + (goes ? of.at(-1)!.n + of.at(-2)!.n : 0);
      return read > 0 ? has(e.by, [...(goes ? of.slice(0, -2) : of), { sign: "hours", n: Math.max(0, n - read), on: null }, { sign: "hours", n: Math.min(read, n), on: "email" }]) : was;
    }
    // What came of the phones is still seen while theirs are at it.
    case "theirs": return { ...was, ear: null, at: null };
    case "round": case "evening": case "morning": return NO_CALLS;
    default: return was;
  }
}

const doesIn = (f: Fight, side: Side, m: Man): Does | null => ((who) => (who === null ? null : PEOPLE[who]!.does))(jobIn(side === 0 ? f.crew : f.room.includes(m) ? f.room : [...f.room, m], m, lastOut(f, side)));
/** Who picks up next as the row sits now. */
export const picksUp = (f: Fight): Man | undefined => f.crew.find((m) => !m.asleep && m.who !== ME && TAKERS.calls.includes(doesIn(f, 0, m) ?? "strike"));

/** What becomes of all that lies there and is put there, until the next morning. */
export function lying(f: Fight, events: readonly Ev[], over: boolean): Lying {
  type Lot = { by: number; n: number; stays?: true };
  const floor: [Lot[], Lot[]] = [[], []], rings: [Rings[], Rings[]] = [[], []], reads = new Map<number, Reads>(), mail = [f.desk[0].emails, f.desk[1].emails], wrote: [number[], number[]] = [[], []];
  for (const side of [0, 1] as const) if (f.desk[side].calls > 0) floor[side].push({ by: 0, n: f.desk[side].calls });
  // The phone that was picked up last, until it is seen what comes of it.
  let now: Rings | null = null, calls = NO_CALLS, day = true;
  const takes = takersIn(events), stepOf = (id: number): number => [...f.crew, ...f.room, ...f.lift].find((m) => m.id === id)?.step ?? 1;
  const put = (side: Side, by: number, to: number | null, n: number): Rings => {
    const had = rings[side].find((x) => x.by === by && x.to === to) ?? { by, to, n: 0, each: null };
    if (had.n === 0) rings[side].push(had);
    had.n += n;
    return had;
  };
  for (const e of events) {
    if (e.t === "morning") break;
    if (e.t === "theirs") ((floor[1] = []), (mail[1] = 0), (now = null));
    // What a night comes to is no row of numbers any more.
    if (e.t === "night") day = false;
    if (day) calls = called(calls, e, takes, (id) => paperOf(reads.get(id), mail[f.crew.some((m) => m.id === id) ? 0 : 1]!, stepOf(id)));
    else calls = NO_CALLS;
    if (e.t === "make" && e.n !== 0) {
      if (e.what === "calls") floor[e.side].push({ by: e.by, n: e.n });
      else if (e.what === "emails") {
        mail[e.side] = Math.max(0, mail[e.side]! + e.n);
        if (e.n > 0 && e.by > 0) wrote[e.side].push(e.by);
        if (now !== null && now.to === e.by) ((now.each ??= { sign: "email", n: e.n }), (now = null));
      }
    } else if (e.t === "picks") {
      const lots = floor[e.side], seen = rings[e.side].filter((x) => x.to === e.by);
      now = null;
      if (e.stays === true) {
        // They all ring on, and he is said once to pick them up.
        for (const lot of lots) if (!seen.some((x) => x.by === lot.by)) ((now ??= put(e.side, lot.by, e.by, lot.n)), now.by === lot.by || put(e.side, lot.by, e.by, lot.n), (lot.stays = true));
      } else
        for (let left = e.n; left > 0 && lots.length > 0; ) {
          const lot = lots[0]!, n = Math.min(left, lot.n), ring = put(e.side, lot.by, e.by, n);
          now = ring.each === null ? ring : null;
          (left -= n), (lot.n -= n);
          if (lot.n === 0) lots.shift();
        }
    } else if (e.t === "work") {
      const m = (e.side === 0 ? f.crew : [...f.room, ...f.lift]).find((x) => x.id === e.id), does = m === undefined ? null : doesIn(f, e.side, m);
      if (now?.each?.sign === "hours" && e.id === now.to) now = null;
      if (now !== null && now.each?.sign !== "hours" && (e.why === now.to || e.id === now.to)) now.each = { sign: "work-again", n: (now.each?.n ?? 0) + 1 };
      if (m !== undefined && does !== null && TAKERS.emails.includes(does) && !reads.has(e.id)) {
        const n = mail[e.side]!, every = does === "perEmail" ? EMAILS.every : 1;
        reads.set(e.id, { n, every, more: Math.floor(n / every) * m.step, from: [...new Set(wrote[e.side])] });
      }
    } else if (e.t === "strike") {
      // Hours that are too much for one go on to the next, and are one number all the same.
      if (now !== null && now.each?.sign !== "work-again" && e.by === now.to) now.each = { sign: "hours", n: (now.each?.n ?? 0) + e.n };
    }
  }
  // Whoever was at it when the fight was over had taken all of them.
  for (const side of [0, 1] as const) {
    const last = events.findLast((e) => e.t === "picks" && e.side === side), by = over && last?.t === "picks" ? last.by : null;
    for (const lot of floor[side]) if (lot.stays !== true) ((ring) => void (ring.each ??= by === null ? null : (rings[side].find((x) => x.to === by && x.each !== null)?.each ?? null)))(put(side, lot.by, by, lot.n));
  }
  return { rings, reads, jobs: calls.jobs };
}

/** What is said once in a player's life beside the first phones of his that somebody will pick up, and beside the first paper somebody reads: short, for from then on the picture says it. */
export const firstCall = (who: string, each: Worth | null): string => `${inSentence(who)} picks up${each?.sign === "hours" ? `: ${each.n} more hours for each call` : " every phone"}.`;
export const firstMail = (who: string, { n, every, more }: Reads): string => ((each) => `${inSentence(who)} reads them: ${each} more ${each === 1 ? "hour" : "hours"} for ${every > 1 ? `every ${every} emails` : "each email"}.`)(more / Math.floor(n / every));

/** Phones in one place: with whoever picks them up, with whoever puts them down after that one has worked, or at the left end of the row (`at` null). */
export type Heap = {
  readonly at: number | null;
  /** How many lie there, how many come today, and who puts those down. */
  readonly lie: number; readonly come: number; readonly from: readonly number[];
  readonly each: Worth | null;
  /** When they are picked up: today, tomorrow, or by nobody. */
  readonly when: "today" | "tomorrow" | "never";
};
/** The phones of a side as the turn would go. `there`: how many lie there now, whatever the card that is held would add. `end`: the fight as the turn leaves it. */
export function heapsOf(f: Fight, side: Side, { rings }: Lying, there: number, end: Fight): readonly Heap[] {
  const row = side === 0 ? f.crew : [...f.room, ...f.lift], late = side === 0 && end.over === null && picksUp(end) !== undefined ? ("tomorrow" as const) : ("never" as const), out = new Map<string, { -readonly [K in keyof Heap]: Heap[K] }>();
  let left = there;
  for (const { by, to, n, each } of rings[side]) {
    // Whoever signs in this turn and picks up at once has no place in the row yet.
    const at = to !== null ? (row.some((m) => m.id === to) ? to : null) : row.some((m) => m.id === by) ? by : null, when = to !== null ? ("today" as const) : late, key = `${at} ${when}`;
    const had = out.get(key) ?? { at, lie: 0, come: 0, from: [], each: null, when }, lie = by === 0 ? Math.min(left, n) : 0;
    left -= lie;
    out.set(key, { ...had, lie: had.lie + lie, come: had.come + n - lie, from: by > 0 && to !== null && by !== at ? [...had.from, by] : had.from, each: had.each ?? each });
  }
  return [...out.values()];
}

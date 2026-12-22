// What a set of runs says about a build: rows in (kit-row.ts), facts out. Pure: bin/reading.ts plays the runs,
// reading-words.ts writes the lines, and the next build's reading compares its facts with these.
//
// Three kinds of run are played (reading-plan.ts says how many, and in what order):
//
// - plain: a player as it is. Where its runs end, and how often it wins.
// - drawn: the card taken at each reward is drawn at random from the offer and "nothing". Whether a run held a card is
//   then luck, not judgement, so what the runs that drew it did afterwards is the card's doing. These runs only NAME the
//   few cards that look best and worst of the whole pool. Nothing is claimed from them: the best looking of a hundred
//   cards looks good by luck too.
// - set: on other seeds, each named card is always taken or always left, by a balanced table in which every run tells of
//   every card; and each run goes for one kind of deck. The claims come from these, held to the number of cards tried.
//
// Where the strongest player is slow for what it thinks over between fights, and wins no more for it, the same player
// without that is played in its place ("quick"): five or ten times the runs, so lines that would say "too close to call"
// can say something. The two are first played on the same seeds, and the quick one is used only where it kept up.
//
// A card is judged on the runs that met it. Whether a run meets a card for the first time cannot depend on what it was
// told to do with it, so the two sides differ in nothing else.

import type { KitRow } from "./kit-row.ts";

/** The two test players: the strongest there is, and the same with a person's habits. */
export type Who = "strongest" | "habits";

/** What a run was played to find out, by whom, and whether by the quick form of that player. */
export type Arm = { readonly who: Who; readonly quick: boolean } & (
  | { readonly arm: "plain" }
  | { readonly arm: "drawn"; /** The chance that it takes a card at all. */ readonly take: number }
  | { readonly arm: "set"; /** The kind of deck it goes for; null: its own choice. */ readonly deck: string | null; readonly always: readonly string[]; readonly never: readonly string[] }
);

export type Played = { readonly arm: Arm; readonly row: KitRow };

/** A run that gave no row: its player or its game failed, or it was given up as endless. */
export type Failed = { readonly arm: Arm; readonly seed: number; readonly why: string };

// ---- how sure ------------------------------------------------------------------------------------------------------

/** "sure": luck alone would show as much less than once in 1000 readings; "likely": less than once in 20; else "close". */
export type Sure = "sure" | "likely" | "close";

export const sureOf = (p: number): Sure => (p < 0.001 ? "sure" : p < 0.05 ? "likely" : "close");

/** The items by a key each has, in the order the keys first come. */
export function groupBy<T, K>(xs: readonly T[], key: (x: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const x of xs) {
    const its = out.get(key(x));
    if (its === undefined) out.set(key(x), [x]);
    else its.push(x);
  }
  return out;
}

const logFactorials: number[] = [0];
function logFactorial(n: number): number {
  for (let i = logFactorials.length; i <= n; i++) logFactorials.push(logFactorials[i - 1]! + Math.log(i));
  return logFactorials[n]!;
}

/** Fisher's exact test, two-sided: the chance that luck alone splits the wins of `a` and `b` at least this unevenly. */
export function fisher(a: Count, b: Count): number {
  const n = a.runs + b.runs;
  const won = a.won + b.won;
  const ways = (k: number): number => {
    const parts = [k, a.runs - k, won - k, b.runs - won + k];
    return Math.exp(logFactorial(a.runs) + logFactorial(b.runs) + logFactorial(won) + logFactorial(n - won) - logFactorial(n) - parts.reduce((s, x) => s + logFactorial(x), 0));
  };
  const seen = ways(a.won);
  let p = 0;
  for (let k = Math.max(0, won - b.runs); k <= Math.min(a.runs, won); k++) if (ways(k) <= seen * (1 + 1e-9)) p += ways(k);
  return Math.min(1, p);
}

/** The chance of a value this far from 0 on a normal curve, both sides. */
function beyond(z: number): number {
  // Abramowitz and Stegun 7.1.26: within 1.5e-7.
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
}

/** The fewest a side for the rank test's normal curve to hold. */
const RANKED = 8;

/** Mann and Whitney's rank test, two-sided, ties counted: the chance that luck alone puts one side this far ahead. */
export function rankTest(a: readonly number[], b: readonly number[]): number {
  if (a.length < RANKED || b.length < RANKED) return 1;
  const all = [...a, ...b];
  const rank = midranks(all);
  const n = all.length;
  const sum = a.reduce((s, x) => s + rank(x), 0);
  const ties = [...groupBy(all, (x) => x).values()].reduce((s, t) => s + t.length ** 3 - t.length, 0);
  const spread = Math.sqrt(((a.length * b.length) / 12) * (n + 1 - ties / (n * (n - 1))));
  if (spread === 0) return 1;
  return beyond(Math.max(0, Math.abs(sum - (a.length * (n + 1)) / 2) - 0.5) / spread);
}

/** Each value's place in the list, 1 the least, equals sharing the middle of theirs. */
function midranks(xs: readonly number[]): (x: number) => number {
  const at = new Map<number, number>();
  const sorted = [...xs].sort((x, y) => x - y);
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j < sorted.length && sorted[j] === sorted[i]) j++;
    at.set(sorted[i]!, (i + 1 + j) / 2);
    i = j;
  }
  return (x) => at.get(x)!;
}

/** Holm's correction: each chance raised for how many were looked at, in the order given. */
export function holm(ps: readonly number[]): number[] {
  const order = ps.map((p, i) => ({ p, i })).sort((x, y) => x.p - y.p);
  const out: number[] = Array.from({ length: ps.length }, () => 1);
  let most = 0;
  order.forEach(({ p, i }, k) => (out[i] = most = Math.max(most, Math.min(1, p * (ps.length - k)))));
  return out;
}

/** The share of runs won that `won` of `runs` leaves room for, 95 times in 100 (Wilson). */
export function room({ won, runs }: Count): readonly [number, number] {
  if (runs === 0) return [0, 1];
  const z = 1.96;
  const den = 1 + (z * z) / runs;
  const mid = (won / runs + (z * z) / (2 * runs)) / den;
  const half = (z * Math.sqrt(((won / runs) * (1 - won / runs)) / runs + (z * z) / (4 * runs * runs))) / den;
  return [won === 0 ? 0 : mid - half, won === runs ? 1 : mid + half];
}

// ---- the facts -----------------------------------------------------------------------------------------------------

export type Count = { readonly won: number; readonly runs: number };

/** A set of runs: how many were won, and the fights a run won on average, which still tells where nearly none was won. */
export type Came = Count & { readonly fights: number };

/** A fight runs were lost in: how many, and the health the middle one of them came in with. */
export type End = { readonly act: number; readonly case: string; readonly name: string; readonly tier: string; readonly lost: number; readonly hpIn: number; readonly maxHp: number };

export type PlayerFacts = Count & {
  readonly who: Who;
  /** Runs lost by the act they ended in; every act reached is there. */
  readonly acts: readonly { readonly act: number; readonly lost: number }[];
  /** The most first. A run lost outside a fight is under the case "". */
  readonly ends: readonly End[];
};

/** Runs that failed or never ended, together where they failed alike. */
export type Broken = {
  /** "stopped": an error. "endless": a fight or a run past any length a player would sit through. "hung": still going after `HANGS` times what such a run takes. "refused": this build cannot make the player, so no run was played. */
  readonly how: "stopped" | "endless" | "hung" | "refused";
  readonly runs: number;
  readonly who: Who;
  /** The fight it never got out of, where the row says. */
  readonly fight: string | null;
  readonly act: number | null;
  /** A seed that shows it. */
  readonly seed: number | null;
  readonly why: string;
};

/**
 * The strongest player and its quick form on the same seeds: the runs both ended, those only one of the two won, and how
 * many times longer the strongest took. `quick`: the quick one played this reading.
 */
export type Pilot = { readonly quick: boolean; readonly runs: number; readonly strongestAlone: number; readonly quickAlone: number; readonly times: number };

/**
 * It must have been played on this many seeds, be this many times faster, and lose no more than this share of them. So few
 * seeds cannot tell a small loss from luck. Being wrong about one costs little, since every claim compares runs of one
 * player; doing without the quick one costs most of the runs. So it is dropped only where it is plainly worse.
 */
const KEPT_UP = { runs: 8, times: 2, share: 0.2 } as const;

export function pilotOf(played: readonly Played[]): Pilot {
  const of = (quick: boolean): Map<number, KitRow> => new Map(played.flatMap((p) => (p.arm.arm === "plain" && p.arm.who === "strongest" && p.arm.quick === quick && ended(p.row) ? [[p.row.seed, p.row]] : [])));
  const quicks = of(true);
  const pairs = [...of(false)].flatMap(([seed, a]) => (quicks.has(seed) ? [[a, quicks.get(seed)!] as const] : []));
  const [strongestAlone, quickAlone] = [pairs.filter(([a, b]) => won(a) && !won(b)).length, pairs.filter(([a, b]) => won(b) && !won(a)).length];
  const took = (i: 0 | 1): number => pairs.reduce((s, p) => s + p[i].seconds, 0);
  const times = Math.round((10 * took(0)) / Math.max(0.01, took(1))) / 10;
  return { quick: pairs.length >= KEPT_UP.runs && times >= KEPT_UP.times && strongestAlone - quickAlone <= KEPT_UP.share * pairs.length, runs: pairs.length, strongestAlone, quickAlone, times };
}

/**
 * What tells two sets of runs apart in this build: the runs won; or, where hardly any run is won, how far they got; or
 * nothing, where nearly all are won whatever the deck.
 */
export type Measure = "won" | "far" | "none";

export type DeckFacts = Came & { readonly name: string };

export type Decks = {
  readonly who: Who;
  readonly by: Measure;
  /** Best first. */
  readonly tried: readonly DeckFacts[];
  /** The chance that luck alone puts the first this far ahead of the rest, and the last this far behind, for as many decks as were tried. */
  readonly best: number;
  readonly worst: number;
  /** Decks the game names whose cards cannot be told from its data: not tried. */
  readonly unmarked: readonly string[];
};

/** For a game that names no kinds of deck: what the decks that won took in Act 1, against those that also got past Act 1 and lost. */
export type Held = { readonly who: Who; readonly wins: number; readonly losses: number; readonly cards: readonly { readonly id: string; readonly name: string; readonly wins: number; readonly losses: number; readonly p: number }[] };

/** One card tried: the runs that met it, told always to take it and told never to. `p` counts how many cards were tried. */
export type CardFacts = { readonly id: string; readonly name: string; readonly always: Came; readonly never: Came; readonly p: number };

export type Cards = {
  readonly who: Who;
  readonly by: Measure;
  /** Cards that runs drawing at random were offered, and those runs. */
  readonly pool: number;
  readonly drawn: number;
  /** The ones tried: best first by how much taking it did. */
  readonly tried: readonly CardFacts[];
};

export type Facts = {
  readonly v: 1;
  readonly game: string;
  readonly title: string;
  readonly commit: string;
  /** The day the build was made, and the day it was read: "2026-12-22". */
  readonly built: string;
  readonly read: string;
  readonly minutes: number;
  /** Every run that ended. */
  readonly runs: number;
  /** The test players' own version: two readings by different ones differ by the player too. */
  readonly kit: string;
  readonly pilot: Pilot | null;
  readonly players: readonly PlayerFacts[];
  readonly broken: readonly Broken[];
  /** Runs given up for the time they took, that need be no more than slow ones. */
  readonly givenUp: number;
  readonly decks: Decks | null;
  readonly held: Held | null;
  readonly cards: Cards | null;
};

const median = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[(xs.length - 1) >> 1] ?? 0;
const won = (r: KitRow): boolean => r.result === "won";
const ended = (r: KitRow): boolean => r.result !== "capped";
const fightsWon = (r: KitRow): number => r.fights.filter((f) => f.won).length;

/** How far a run got, to be compared and not added up: a won run is past any other. */
const far = (r: KitRow): number => (won(r) ? Infinity : r.act * 1000 + r.day);

export function came(rows: readonly KitRow[]): Came {
  const fights = rows.reduce((s, r) => s + fightsWon(r), 0) / Math.max(1, rows.length);
  return { won: rows.filter(won).length, runs: rows.length, fights: Math.round(fights * 10) / 10 };
}

export function playerFacts(who: Who, all: readonly KitRow[]): PlayerFacts {
  const rows = all.filter(ended);
  const lost = rows.filter((r) => !won(r));
  const reached = Math.max(0, ...rows.map((r) => r.act));
  const ends = [...groupBy(lost, (r) => `${r.act} ${r.end?.case ?? ""}`).values()].map((rs): End => {
    const e = rs[0]!.end;
    return { act: rs[0]!.act, case: e?.case ?? "", name: e?.name ?? "", tier: e?.tier ?? "", lost: rs.length, hpIn: median(rs.map((r) => r.end?.hpIn ?? 0)), maxHp: median(rs.map((r) => r.end?.maxHp ?? 0)) };
  });
  return {
    who,
    ...{ won: rows.length - lost.length, runs: rows.length },
    acts: Array.from({ length: reached }, (_, i) => ({ act: i + 1, lost: lost.filter((r) => r.act === i + 1).length })),
    ends: ends.sort((a, b) => b.lost - a.lost || a.act - b.act || a.case.localeCompare(b.case)),
  };
}

/** Minutes after which the clock gave a run up (kit-runner.ts); null for one stopped by a fault. */
const gaveUpAfter = (f: Failed): number | null => {
  const minutes = /^no end after (\d+) minutes/.exec(f.why)?.[1];
  return minutes === undefined ? null : Number(minutes);
};

/** A run still going after this many times what the middle one of its kind takes hangs, more likely than it is slow. */
export const HANGS = 20;

/** The runs of the same kind by the same player take about as long. */
const kindOf = (a: Arm): string => `${a.arm} ${a.quick}`;

/** Seconds the middle run of this kind took; null where hardly any was played. */
export function usualSeconds(played: readonly Played[], arm: Arm): number | null {
  const s = played.filter((p) => kindOf(p.arm) === kindOf(arm)).map((p) => p.row.seconds);
  return s.length < 5 ? null : median(s);
}

function hung(played: readonly Played[], f: Failed): boolean {
  const [minutes, usual] = [gaveUpAfter(f), usualSeconds(played, f.arm)];
  return minutes !== null && usual !== null && minutes * 60 >= HANGS * usual;
}

/** The runs with no end and the runs that failed, alike ones together, the most first. */
export function brokenOf(played: readonly Played[], failed: readonly Failed[]): Broken[] {
  const one = (how: Broken["how"], who: Who, seed: number, why: string, row?: KitRow): Broken => {
    const last = row?.fights.at(-1);
    const stuck = last !== undefined && !last.won ? last : undefined;
    return { how, runs: 1, who, fight: stuck?.name ?? null, act: row?.act ?? null, seed, why: plainWhy(why) };
  };
  const all = [
    ...played.filter((p) => !ended(p.row)).map((p) => one("endless", p.arm.who, p.row.seed, "", p.row)),
    ...failed.filter((f) => gaveUpAfter(f) === null).map((f) => one("stopped", f.arm.who, f.seed, f.why)),
    ...failed.filter((f) => hung(played, f)).map((f) => one("hung", f.arm.who, f.seed, `${gaveUpAfter(f)} minutes`)),
  ];
  return [...groupBy(all, (b) => `${b.how} ${b.fight ?? ""} ${b.why}`).values()].map((bs) => ({ ...bs[0]!, runs: bs.length })).sort((a, b) => b.runs - a.runs);
}

/** An error's first line, with no folder of this machine in it and no number that differs from run to run. */
export function plainWhy(why: string): string {
  const first = why.split("\n").find((l) => l.trim() !== "") ?? "";
  return first.replace(/(file:\/\/)?(\/[\w.@~-]+)+\/([\w.@-]+)/g, "$3").replace(/ \(act \d+, day \d+, action \d+\)/, "").trim().slice(0, 200);
}

/** Between these shares of runs won, the wins tell two sets apart. */
const TELLS = [0.1, 0.9] as const;

export function measureOf(rows: readonly KitRow[]): Measure {
  const { won: w, runs } = came(rows);
  return w < TELLS[0] * runs ? "far" : w > TELLS[1] * runs ? "none" : "won";
}

function apart(by: Measure, a: readonly KitRow[], b: readonly KitRow[]): number {
  return by === "none" ? 1 : by === "won" ? fisher(came(a), came(b)) : rankTest(a.map(far), b.map(far));
}

/** How far `a` came ahead of `b`, by the measure: only its order and its sign are read. */
const ahead = (by: Measure, a: Came, b: Came): number => (by === "far" ? a.fights - b.fights : a.won / Math.max(1, a.runs) - b.won / Math.max(1, b.runs));

export function deckFacts(played: readonly Played[], unmarked: readonly string[]): Decks | null {
  const set = played.flatMap((p) => (p.arm.arm === "set" && p.arm.deck !== null && ended(p.row) ? [{ deck: p.arm.deck, who: p.arm.who, row: p.row }] : []));
  if (set.length === 0) return null;
  const by = measureOf(set.map((s) => s.row));
  const rowsOf = (name: string, its: boolean): KitRow[] => set.filter((s) => (s.deck === name) === its).map((s) => s.row);
  const tried = [...new Set(set.map((s) => s.deck))].map((name) => ({ name, ...came(rowsOf(name, true)) }));
  const nothing: Came = { won: 0, runs: 1, fights: 0 };
  tried.sort((a, b) => ahead(by, b, nothing) - ahead(by, a, nothing) || a.name.localeCompare(b.name));
  const chance = (name: string): number => Math.min(1, apart(by, rowsOf(name, true), rowsOf(name, false)) * tried.length);
  return { who: set[0]!.who, by, tried, best: chance(tried[0]!.name), worst: chance(tried.at(-1)!.name), unmarked };
}

export function heldFacts(who: Who, all: readonly KitRow[], nameOf: (id: string) => string): Held | null {
  const past = all.filter((r) => ended(r) && (won(r) || r.act > 1));
  const wins = past.filter(won);
  const losses = past.filter((r) => !won(r));
  if (wins.length === 0) return null;
  const took = (rows: readonly KitRow[], id: string): number => rows.filter((r) => r.cards.some((c) => c.act === 1 && c.took === id)).length;
  const ids = [...new Set(past.flatMap((r) => r.cards.flatMap((c) => (c.act === 1 && c.took !== null ? [c.took] : []))))];
  const cards = ids.map((id) => {
    const [w, l] = [took(wins, id), took(losses, id)];
    return { id, name: nameOf(id), wins: w, losses: l, p: fisher({ won: w, runs: wins.length }, { won: l, runs: losses.length }) };
  });
  const ps = holm(cards.map((c) => c.p));
  return { who, wins: wins.length, losses: losses.length, cards: cards.map((c, i) => ({ ...c, p: ps[i]! })).sort((a, b) => a.p - b.p || b.wins - a.wins || a.id.localeCompare(b.id)).slice(0, 5) };
}

// ---- cards ---------------------------------------------------------------------------------------------------------

/** Times a card must have been drawn, and passed over, before the drawn runs may name it. */
const SEEN = 5;

/** What the drawn runs hint at for one card: how far above 0 (or below) taking it stands, in standard errors. */
export type Hint = { readonly id: string; readonly took: number; readonly left: number; readonly z: number };

/**
 * What one answer to an offer did for the drawn runs. `gain`: how many places it moved a run among all the drawn runs, by
 * how far they got, as a share of them, against the usual answer to the same offers. `se`: its standard error.
 */
export type Drawn = { readonly took: number; readonly left: number; readonly gain: number; readonly se: number };

/** The answer that takes no card, among the card ids. */
export const TOOK_NONE = "";

/**
 * Every answer the drawn runs could give, by card id, and `TOOK_NONE`. At each offer the chance of drawing an answer is
 * known (the chance of taking any, shared among those offered), so what the runs that drew it did, against what its
 * chance alone would give, is a fair test of it. A run's worth is its place among all the drawn runs by how far it got,
 * less the usual place of runs offered cards in that act.
 */
export function drawnOf(played: readonly Played[]): Map<string, Drawn> {
  const drawn = played.flatMap((p) => (p.arm.arm === "drawn" && ended(p.row) ? [{ take: p.arm.take, row: p.row }] : []));
  const place = midranks(drawn.map((d) => far(d.row)));
  const offers = drawn.flatMap(({ take, row }) => row.cards.filter((c) => c.from === "reward" && c.offered.length > 0).map((c) => ({ ...c, take, worth: place(far(row)) / drawn.length })));
  const usual = new Map([...groupBy(offers, (o) => o.act)].map(([act, os]) => [act, os.reduce((s, o) => s + o.worth, 0) / os.length]));
  const sums = new Map<string, { took: number; left: number; sum: number; spread: number; weight: number }>();
  for (const o of offers)
    for (const id of new Set([...o.offered, TOOK_NONE])) {
      const s = sums.get(id) ?? { took: 0, left: 0, sum: 0, spread: 0, weight: 0 };
      const chance = id === TOOK_NONE ? 1 - o.take : o.take / o.offered.length;
      const y = o.worth - usual.get(o.act)!;
      const it = (o.took ?? TOOK_NONE) === id;
      const even = chance * (1 - chance);
      sums.set(id, { took: s.took + (it ? 1 : 0), left: s.left + (it ? 0 : 1), sum: s.sum + ((it ? 1 : 0) - chance) * y, spread: s.spread + even * y * y, weight: s.weight + even });
    }
  return new Map([...sums].map(([id, s]) => [id, { took: s.took, left: s.left, gain: s.weight === 0 ? 0 : s.sum / s.weight, se: s.weight === 0 ? 0 : Math.sqrt(s.spread) / s.weight }]));
}

/** Every card the drawn runs were offered, the best looking first. */
export function hints(played: readonly Played[]): Hint[] {
  return [...drawnOf(played)]
    .filter(([id]) => id !== TOOK_NONE)
    .map(([id, d]) => ({ id, took: d.took, left: d.left, z: d.se === 0 ? 0 : d.gain / d.se }))
    .sort((a, b) => b.z - a.z || a.id.localeCompare(b.id));
}

/** The few cards worth trying on other seeds: up to `each` of the best looking, and of the worst. */
export function candidates(all: readonly Hint[], each: number): { readonly best: string[]; readonly worst: string[] } {
  const seen = all.filter((h) => h.took >= SEEN && h.left >= SEEN);
  return { best: seen.filter((h) => h.z > 0).slice(0, each).map((h) => h.id), worst: seen.filter((h) => h.z < 0).slice(-each).reverse().map((h) => h.id) };
}

export function cardFacts(played: readonly Played[], nameOf: (id: string) => string): Cards | null {
  const set = played.flatMap((p) => (p.arm.arm === "set" && ended(p.row) ? [{ arm: p.arm, row: p.row }] : []));
  const ids = [...new Set(set.flatMap((s) => [...s.arm.always, ...s.arm.never]))];
  if (ids.length === 0) return null;
  const by = measureOf(set.map((s) => s.row));
  const met = (id: string, told: "always" | "never"): KitRow[] => set.filter((s) => s.arm[told].includes(id) && s.row.cards.some((c) => c.offered.includes(id))).map((s) => s.row);
  const ps = holm(ids.map((id) => apart(by, met(id, "always"), met(id, "never"))));
  const tried = ids.map((id, i): CardFacts => ({ id, name: nameOf(id), always: came(met(id, "always")), never: came(met(id, "never")), p: ps[i]! }));
  tried.sort((a, b) => ahead(by, b.always, b.never) - ahead(by, a.always, a.never) || a.id.localeCompare(b.id));
  const drawn = played.filter((p) => p.arm.arm === "drawn" && ended(p.row));
  return { who: set[0]!.arm.who, by, pool: new Set(drawn.flatMap((d) => d.row.cards.flatMap((c) => c.offered))).size, drawn: drawn.length, tried };
}

// ---- all of it -----------------------------------------------------------------------------------------------------

export type Read = {
  readonly game: string;
  readonly title: string;
  readonly commit: string;
  readonly built: string;
  readonly read: string;
  readonly minutes: number;
  readonly played: readonly Played[];
  readonly failed: readonly Failed[];
  /** The players this build cannot make, each with why. */
  readonly refused: readonly { readonly who: Who; readonly why: string }[];
  /** What the trial of the quick player came to; null where there was none. */
  readonly pilot: Pilot | null;
  /** The decks the game names whose cards its data does not mark; null for a game that names none. */
  readonly unmarked: readonly string[] | null;
  readonly cardName: (id: string) => string;
};

export function factsOf(r: Read): Facts {
  const quick = r.pilot?.quick ?? false;
  const plain = (who: Who): KitRow[] => r.played.flatMap((p) => (p.arm.arm === "plain" && p.arm.who === who && p.arm.quick === quick ? [p.row] : []));
  const whos = (["strongest", "habits"] as const).filter((w) => plain(w).some(ended));
  const decks = deckFacts(r.played, r.unmarked ?? []);
  const base = r.played.find((p) => p.arm.arm !== "plain")?.arm.who ?? whos[0];
  const rows = r.played.filter((p) => ended(p.row));
  return {
    v: 1,
    ...{ game: r.game, title: r.title, commit: r.commit, built: r.built, read: r.read, minutes: r.minutes },
    runs: rows.length,
    kit: [...new Set(rows.map((p) => p.row.kit))].join("+"),
    pilot: r.pilot,
    players: whos.map((w) => playerFacts(w, plain(w))),
    broken: [...r.refused.map((x): Broken => ({ how: "refused", runs: 0, who: x.who, fight: null, act: null, seed: null, why: plainWhy(x.why) })), ...brokenOf(r.played, r.failed)],
    givenUp: r.failed.filter((f) => gaveUpAfter(f) !== null && !hung(r.played, f)).length,
    decks,
    held: decks !== null || base === undefined ? null : heldFacts(base, plain(base), r.cardName),
    cards: cardFacts(r.played, r.cardName),
  };
}

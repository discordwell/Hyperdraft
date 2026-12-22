// What a set of runs says about a build: rows in (kit-row.ts), facts out. Pure: bin/reading.ts plays the runs,
// reading-words.ts writes the lines, and the next build's reading compares its facts with these.
//
// Five kinds of run are played (reading-plan.ts says how many, and in what order):
//
// - plain: a player as it is. Where its runs end, and how often it wins.
// - before: the same on the build hosted before this one, on the same seeds: what the last change did, told run by run
//   (`Since`). Runs its own page kept are not played again. Where the game's
//   own list of what its cards are worth to a test player changed too, the player chooses otherwise, and what it wins more
//   may be its choosing and not the game: then both builds are played with cards drawn, as below, and those compared.
// - deck: one kind of deck forced: its cards always taken, the other kinds' never. On the plain runs' seeds, whose own
//   choice of deck it is set beside.
// - drawn: the card taken at each reward is drawn at random from the offer and "nothing". Whether a run held a card is
//   then luck, not judgement, so what the runs that drew it did afterwards is the card's doing. These runs only NAME the
//   few cards that look best and worst of the whole pool. No card is claimed from them: the best looking of a hundred
//   cards looks good by luck too. Taking a card or passing is a roll too, so they do say what a card nobody chose costs;
//   and beside the plain runs, what the player's own choosing is worth.
// - set: on other seeds, each named card is always taken or always left, by a balanced table in which every run tells of
//   every card. The claims come from these, held to the number of cards tried.
//
// Where the strongest player is slow for what it thinks over between fights, and wins no more for it, the same player
// without that is played in its place ("quick"): five or ten times the runs, so lines that would say "too close to call"
// can say something. The two are first played on the same seeds, and the quick one is used only where it kept up.
//
// A card is judged on the runs that met it. Whether a run meets a card for the first time cannot depend on what it was
// told to do with it, so the two sides differ in nothing else.

import type { KitRow } from "./kit-row.ts";
import { mix, mixString, unit } from "./model.ts";

/** The two test players: the strongest there is, and the same with a person's habits. */
export type Who = "strongest" | "habits";

/** What a run was played to find out, by whom, and whether by the quick form of that player. */
export type Arm = { readonly who: Who; readonly quick: boolean } & (
  | { readonly arm: "plain" }
  | { /** On the build hosted before this one: as plain, or as drawn where `take` is there. */ readonly arm: "before"; readonly take?: number }
  | { readonly arm: "deck"; readonly deck: string }
  | { readonly arm: "drawn"; /** The chance that it takes a card at all. */ readonly take: number }
  | { readonly arm: "set"; readonly always: readonly string[]; readonly never: readonly string[] }
);

export type Played = { readonly arm: Arm; readonly row: KitRow };

/** A run that gave no row: its player or its game failed, or it was given up as endless. */
export type Failed = { readonly arm: Arm; readonly seed: number; readonly why: string };

// ---- how sure ------------------------------------------------------------------------------------------------------

/** "sure": luck alone would show as much less than once in 1000 readings; "likely": less than once in 20; else "close". */
export type Sure = "sure" | "likely" | "close";

export const sureOf = (p: number): Sure => (p < 0.001 ? "sure" : p < 0.05 ? "likely" : "close");

/**
 * The chance that luck alone takes the sum of these at least as far from 0 as it is, had each come out for or against by
 * the toss of a coin: the exact test of runs in pairs. Whole numbers.
 */
export function signFlip(ds: readonly number[]): number {
  const sizes = ds.map(Math.abs).filter((d) => d > 0);
  const most = sizes.reduce((s, d) => s + d, 0);
  /** The chance of each sum, from -most to most. */
  let chance = new Float64Array(2 * most + 1);
  chance[most] = 1;
  for (const d of sizes) {
    const next = new Float64Array(chance.length);
    chance.forEach((p, i) => {
      if (p === 0) return;
      next[i - d]! += p / 2;
      next[i + d]! += p / 2;
    });
    chance = next;
  }
  const seen = Math.abs(ds.reduce((s, d) => s + d, 0));
  return Math.min(1, chance.reduce((s, p, i) => (Math.abs(i - most) >= seen ? s + p : s), 0));
}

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

/** A fight runs were lost in: how many of those that met it, and the health they came in with, against those that won it (the middle one of each; null where none won). */
export type End = { readonly act: number; readonly case: string; readonly name: string; readonly tier: string; readonly lost: number; readonly met: number; readonly hpIn: number; readonly hpWon: number | null; readonly maxHp: number };

/** What the first, second, ... fight of an act cost in health, over the runs that fought it. `spread`: how far one run's cost lies from the mean, as a standard deviation. */
export type Cost = { readonly act: number; readonly nth: number; readonly runs: number; readonly mean: number; readonly spread: number };

export type PlayerFacts = Count & {
  readonly who: Who;
  /** Runs lost by the act they ended in; every act reached is there. */
  readonly acts: readonly { readonly act: number; readonly lost: number }[];
  /** The most first. A run lost outside a fight is under the case "". */
  readonly ends: readonly End[];
  readonly costs: readonly Cost[];
  /** Runs given up for the time they took. They are the long ones, so the rest are not a fair sample; `mostlyWon`: most of the longest finished ones were won. */
  readonly unfinished: number;
  readonly mostlyWon: boolean;
};

/**
 * What one run came to, kept so that a later build can be set beside this one run by run: its seed, 1 where it was won, the
 * fights it won, the act and day it ended, and a mark of all it did. Two runs with one mark did the same from first to last.
 */
export type SeedRun = readonly [seed: number, won: 0 | 1, fights: number, act: number, day: number, did: string];

/** The runs of one player, in one form (`quick`), by one kit. Only runs alike in all three can be set side by side. */
export type BySeed = { readonly who: Who; readonly quick: boolean; readonly kit: string; readonly runs: readonly SeedRun[] };

/** Runs of two builds on the same seeds. `onlyNow`, `onlyThen`: the pairs won in one of the two alone. */
export type Pairs = {
  /** Null: both players' together. */
  readonly who: Who | null;
  readonly now: Came;
  readonly then: Came;
  readonly onlyNow: number;
  readonly onlyThen: number;
  /** The chance that luck alone sets the runs won, and the fights won in a run, this far apart. */
  readonly pWon: number;
  readonly pFights: number;
};

/** This build beside the one before it, on the same seeds. */
export type Since = {
  /** Each run beside one by the same player in the same form: all of them together, then each player's. */
  readonly like: readonly Pairs[];
  /**
   * For a player that played this reading in another form than the page before had it in, or by another kit: that page's
   * runs beside this one's. The player changed there as well as the build, so nothing is claimed from it.
   */
  readonly unlike: readonly (Pairs & { /** The form it had then. */ readonly quick: boolean })[];
  /** The acts of a whole run in each build, by the runs that were won. Null: none was won in one of them. */
  readonly acts: { readonly now: number; readonly then: number } | null;
};

/** The build hosted before this one, as the same players found it: from runs of this reading, or from its own. */
export type Before = {
  readonly commit: string;
  readonly built: string;
  readonly players: readonly PlayerFacts[];
  /** Runs of it that broke. */
  readonly broke: number;
  /** The list of what the cards are worth changed between the two, so `players` drew their cards, and these are this build's runs that did. */
  readonly drawn: readonly PlayerFacts[] | null;
  /** Run by run. Missing or null: its page is from before runs were kept, and only the counts can be compared. */
  readonly since?: Since | null;
};

/** The player's own picks, and cards drawn at random by the same player. */
export type Picks = { readonly by: Measure; readonly own: Came; readonly drawn: Came; readonly p: number };

/**
 * What a card nobody chose does in one act: fights won in the whole run where a random card was taken, less where it was
 * passed, at rewards of the same act and number. `low` to `high`: the room luck leaves, 95 times in 100. `p` counts the acts.
 */
export type Blind = { readonly act: number; readonly rewards: number; readonly more: number; readonly low: number; readonly high: number; readonly p: number };
export type Blinds = { readonly runs: number; /** The build pays for passing, and the pass had its pay in it. */ readonly paid: boolean; readonly acts: readonly Blind[] };

/** Runs that failed or never ended, together where they failed alike. */
export type Broken = {
  /** "stopped": an error. "endless": a fight or a run past any length a player would sit through. "refused": no player could play the build. */
  readonly how: "stopped" | "endless" | "refused";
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
 * player and the page says what the trial came to; doing without the quick one costs most of the runs. So it is dropped
 * only where it is plainly worse, and a machine too busy for more than three pairs still uses it.
 */
const KEPT_UP = { runs: 3, times: 2, share: 0.2 } as const;

export function pilotOf(played: readonly Played[]): Pilot {
  const of = (quick: boolean): Map<number, KitRow> => new Map(played.flatMap((p) => (p.arm.arm === "plain" && p.arm.who === "strongest" && p.arm.quick === quick && ended(p.row) ? [[p.row.seed, p.row]] : [])));
  const quicks = of(true);
  const pairs = [...of(false)].flatMap(([seed, a]) => (quicks.has(seed) ? [[a, quicks.get(seed)!] as const] : []));
  const [strongestAlone, quickAlone] = [pairs.filter(([a, b]) => won(a) && !won(b)).length, pairs.filter(([a, b]) => won(b) && !won(a)).length];
  const took = (i: 0 | 1): number => pairs.reduce((s, p) => s + p[i].seconds, 0);
  const times = Math.round((10 * took(0)) / Math.max(0.01, took(1))) / 10;
  return { quick: pairs.length >= KEPT_UP.runs && times >= KEPT_UP.times && strongestAlone - quickAlone <= Math.max(1, KEPT_UP.share * pairs.length), runs: pairs.length, strongestAlone, quickAlone, times };
}

/**
 * What tells two sets of runs apart in this build: the runs won; or, where hardly any run is won, how far they got; or
 * nothing, where nearly all are won whatever the deck.
 */
export type Measure = "won" | "far" | "none";

/**
 * How a forced deck did beside the player's own choice of deck: "better" or "short", more than luck does; "wins", about as
 * often; or "unclear". Where few runs are won, luck is judged on how far each got, a won run furthest; but a deck wins only
 * by winning.
 */
export type Stands = "better" | "wins" | "short" | "unclear";

/** One kind of deck, forced. `p`: the chance that luck alone sets it this far from the player's own choice, for as many kinds as were tried. */
export type DeckFacts = Came & { readonly name: string; readonly stands: Stands; readonly p: number };

/** Best first. `own`: the same player's own choice, on the same seeds. */
export type Decks = { readonly by: Measure; readonly own: Came; readonly tried: readonly DeckFacts[] };

/** A kind of deck: what a player would call it, and its cards. A card two kinds want is in both. */
export type DeckKind = { readonly name: string; readonly cards: readonly string[] };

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
  readonly v: 2;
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
  /** Every plain run, for the reading of the next build. Missing in a page from before they were kept. */
  readonly seeds?: readonly BySeed[];
  /** Null: no build was hosted before this one, or these players cannot play it. */
  readonly before: Before | null;
  readonly broken: readonly Broken[];
  /** The players this build cannot be played by, where another could play it: a player's lack, and no fault of the build. */
  readonly without: readonly Who[];
  /** This build plays as that one did, run for run, and all the rest here is what was read of that one. */
  readonly same: { readonly commit: string; readonly built: string } | null;
  readonly picks: Picks | null;
  readonly blind: Blinds | null;
  /** The kinds of deck that were there to force, and whether the build states them itself (`Game.deckKinds`) or they were read off its cards. */
  readonly kinds: readonly DeckKind[];
  readonly stated: boolean;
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

export function playerFacts(who: Who, all: readonly KitRow[], unfinished = 0): PlayerFacts {
  const rows = all.filter(ended);
  const lost = rows.filter((r) => !won(r));
  const reached = Math.max(0, ...rows.map((r) => r.act));
  const ends = [...groupBy(lost, (r) => `${r.act} ${r.end?.case ?? ""}`).values()].map((rs): End => {
    const [act, e] = [rs[0]!.act, rs[0]!.end];
    const beat = e === null ? [] : rows.flatMap((r) => r.fights.filter((f) => f.won && f.act === act && f.case === e.case).slice(0, 1));
    return { act, case: e?.case ?? "", name: e?.name ?? "", tier: e?.tier ?? "", lost: rs.length, met: rs.length + beat.length, hpIn: median(rs.map((r) => r.end?.hpIn ?? 0)), hpWon: beat.length === 0 ? null : median(beat.map((f) => f.hpIn)), maxHp: median(rs.map((r) => r.end?.maxHp ?? 0)) };
  });
  return {
    who,
    ...{ won: rows.length - lost.length, runs: rows.length },
    acts: Array.from({ length: reached }, (_, i) => ({ act: i + 1, lost: lost.filter((r) => r.act === i + 1).length })),
    ends: ends.sort((a, b) => b.lost - a.lost || a.act - b.act || a.case.localeCompare(b.case)),
    costs: costsOf(rows),
    unfinished,
    mostlyWon: longestWon(rows),
  };
}

// ---- two builds, run by run ----------------------------------------------------------------------------------------

/** All a run did, as a short mark: what it met, what each fight cost, what it chose and what it ended with. What the kit only notes beside that is left out, so a newer kit's rows of the same run have the same mark. */
export function didOf(r: KitRow): string {
  const said = [
    [r.result, r.act, r.day],
    r.fights.map((f) => [f.act, f.day, f.case, f.hpIn, f.hpOut, f.maxHp, f.turns, f.won]),
    r.cards.map((c) => [c.act, c.from, c.offered, c.took]),
    r.rests.map((x) => [x.act, x.hp, x.maxHp, x.chose]),
    r.forks.map((x) => [x.act, x.hp, x.took]),
    r.deck,
    r.relics,
  ];
  return mixString(JSON.stringify(said)).toString(36);
}

/** The runs that ended, by the player that played them. */
export function bySeed(played: readonly Played[]): BySeed[] {
  const its = played.filter((p) => ended(p.row));
  return [...groupBy(its, (p) => `${p.arm.who} ${p.arm.quick} ${p.row.kit}`).values()].map((ps) => ({
    ...{ who: ps[0]!.arm.who, quick: ps[0]!.arm.quick, kit: ps[0]!.row.kit },
    runs: [...new Map(ps.map(({ row: r }): [number, SeedRun] => [r.seed, [r.seed, won(r) ? 1 : 0, fightsWon(r), r.act, r.day, didOf(r)]])).values()].sort((a, b) => a[0] - b[0]),
  }));
}

type Pair = { readonly who: Who; readonly now: SeedRun; readonly then: SeedRun };

function pairs(now: BySeed, then: BySeed): Pair[] {
  const its = new Map(then.runs.map((r) => [r[0], r]));
  return now.runs.flatMap((r) => (its.has(r[0]) ? [{ who: now.who, now: r, then: its.get(r[0])! }] : []));
}

const cameOf = (runs: readonly SeedRun[]): Came => ({ won: runs.filter((r) => r[1] === 1).length, runs: runs.length, fights: tenth(runs.reduce((s, r) => s + r[2], 0) / Math.max(1, runs.length)) });

function pairFacts(who: Who | null, ps: readonly Pair[]): Pairs {
  /** Runs on one seed have its luck in common, whoever played them, so they are one toss and not two. */
  const flip = (field: 1 | 2): number => signFlip([...groupBy(ps, (p) => p.now[0]).values()].map((same) => same.reduce((s, p) => s + p.now[field] - p.then[field], 0)));
  return {
    who,
    ...{ now: cameOf(ps.map((p) => p.now)), then: cameOf(ps.map((p) => p.then)) },
    ...{ onlyNow: ps.filter((p) => p.now[1] > p.then[1]).length, onlyThen: ps.filter((p) => p.then[1] > p.now[1]).length },
    ...{ pWon: flip(1), pFights: flip(2) },
  };
}

/** Two builds' runs, those of the same seed by the same player side by side. `quick`: the form this reading's players had. Null: no run has another to stand beside. */
export function sinceOf(now: readonly BySeed[], then: readonly BySeed[], quick: boolean): Since | null {
  const same = (a: BySeed, b: BySeed): boolean => a.who === b.who && a.quick === b.quick && a.kit === b.kit;
  const all = now.flatMap((a) => then.filter((b) => same(a, b)).flatMap((b) => pairs(a, b)));
  const whos = [...groupBy(all, (p) => p.who)].map(([who, ps]) => pairFacts(who, ps));
  const main = now.filter((a) => a.quick === quick);
  const unlike = main.flatMap((a) => {
    const [most] = then.filter((b) => b.who === a.who).sort((x, y) => y.runs.length - x.runs.length);
    if (most === undefined || same(a, most)) return [];
    const ps = pairs(a, most);
    return ps.length === 0 ? [] : [{ ...pairFacts(a.who, ps), quick: most.quick }];
  });
  const whole = (sets: readonly BySeed[]): number => Math.max(0, ...sets.flatMap((s) => s.runs.filter((r) => r[1] === 1).map((r) => r[3])));
  const acts = { now: whole(now), then: whole(then) };
  return all.length + unlike.length === 0 ? null : { like: all.length === 0 ? [] : whos.length === 1 ? whos : [pairFacts(null, all), ...whos], unlike, acts: Math.min(acts.now, acts.then) === 0 ? null : acts };
}

/** Whether most of the longest tenth of the runs were won. */
function longestWon(rows: readonly KitRow[]): boolean {
  const longest = [...rows].sort((a, b) => b.seconds - a.seconds).slice(0, Math.max(5, Math.ceil(rows.length / 10)));
  return 2 * longest.filter(won).length > longest.length;
}

function costsOf(rows: readonly KitRow[]): Cost[] {
  const fights = rows.flatMap((r) => [...groupBy(r.fights, (f) => f.act).values()].flatMap((fs) => fs.map((f, i) => ({ act: f.act, nth: i + 1, cost: f.hpIn - f.hpOut }))));
  return [...groupBy(fights, (f) => `${f.act} ${f.nth}`).values()]
    .map((fs): Cost => {
      const mean = fs.reduce((s, f) => s + f.cost, 0) / fs.length;
      const spread = Math.sqrt(fs.reduce((s, f) => s + (f.cost - mean) ** 2, 0) / Math.max(1, fs.length - 1));
      return { act: fs[0]!.act, nth: fs[0]!.nth, runs: fs.length, mean: tenth(mean), spread: tenth(spread) };
    })
    .sort((a, b) => a.act - b.act || a.nth - b.nth);
}
const tenth = (x: number): number => Math.round(10 * x) / 10;

/** The chance that luck alone sets two means this far apart (Welch, on a normal curve: each has tens of runs behind it). */
export function costApart(a: Cost, b: Cost): number {
  const wide = Math.sqrt(a.spread ** 2 / a.runs + b.spread ** 2 / b.runs);
  return wide === 0 ? 1 : beyond((a.mean - b.mean) / wide);
}

/** Given up for the time it took (kit-runner.ts, or the reading's own clock), and not stopped by a fault. */
export const gaveUp = (f: Failed): boolean => /^no end /.test(f.why);

/** The runs with no end and the runs that failed, alike ones together, the most first. */
export function brokenOf(played: readonly Played[], failed: readonly Failed[]): Broken[] {
  const one = (how: Broken["how"], who: Who, seed: number, why: string, row?: KitRow): Broken => {
    const last = row?.fights.at(-1);
    const stuck = last !== undefined && !last.won ? last : undefined;
    return { how, runs: 1, who, fight: stuck?.name ?? null, act: row?.act ?? null, seed, why: plainWhy(why) };
  };
  const all = [
    ...played.filter((p) => !ended(p.row)).map((p) => one("endless", p.arm.who, p.row.seed, "", p.row)),
    ...failed.filter((f) => !gaveUp(f)).map((f) => one("stopped", f.arm.who, f.seed, f.why)),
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

export function measureOf(rows: readonly KitRow[], few: number = TELLS[0]): Measure {
  const { won: w, runs } = came(rows);
  return w < few * runs ? "far" : w > TELLS[1] * runs ? "none" : "won";
}

function apart(by: Measure, a: readonly KitRow[], b: readonly KitRow[]): number {
  return by === "none" ? 1 : by === "won" ? fisher(came(a), came(b)) : rankTest(a.map(far), b.map(far));
}

/** How far `a` came ahead of `b`, by the measure: only its order and its sign are read. */
const ahead = (by: Measure, a: Came, b: Came): number => (by === "far" ? a.fights - b.fights : a.won / Math.max(1, a.runs) - b.won / Math.max(1, b.runs));

/** Of the few runs each kind of deck gets, the wins tell nothing where fewer than this share are won: 40 runs that won none could be luck. */
const FEW_WON = 0.2;

/** A deck that wins this share of what the player's own choice wins, or more, wins about as often. */
const AS_OFTEN = 0.75;

export function deckFacts(played: readonly Played[], quick: boolean): Decks | null {
  const forced = groupBy(played.flatMap((p) => (p.arm.arm === "deck" && ended(p.row) ? [{ deck: p.arm.deck, who: p.arm.who, row: p.row }] : [])), (x) => x.deck);
  const who = [...forced.values()][0]?.[0]?.who;
  const own = played.flatMap((p) => (p.arm.arm === "plain" && p.arm.who === who && p.arm.quick === quick && ended(p.row) ? [p.row] : []));
  if (own.length === 0) return null;
  const by = measureOf([...own, ...[...forced.values()].flat().map((x) => x.row)], FEW_WON);
  const chose = came(own);
  const tried = [...forced].map(([name, xs]): DeckFacts => {
    const its = came(xs.map((x) => x.row));
    const p = Math.min(1, apart(by, xs.map((x) => x.row), own) * forced.size);
    const apartBy = sureOf(p) === "close" ? 0 : ahead(by, its, chose);
    const often = by === "none" || (its.won > 0 && its.won * chose.runs >= AS_OFTEN * chose.won * its.runs);
    return { name, ...its, p, stands: apartBy > 0 && often ? "better" : apartBy < 0 ? "short" : often ? "wins" : "unclear" };
  });
  return { by, own: chose, tried: tried.sort((a, b) => ahead("won", b, a) || ahead("far", b, a) || a.name.localeCompare(b.name)) };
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

// ---- what choosing cards is worth ----------------------------------------------------------------------------------

/** Runs of each side before the player's picks are set beside random ones, and runs before a card nobody chose is spoken of. */
const PICKED = 40;

export function picksOf(played: readonly Played[], quick: boolean): Picks | null {
  // The player with habits passes some rewards out of habit, so its runs and the drawn ones differ by more than the picks.
  const of = (arm: "plain" | "drawn"): KitRow[] => played.flatMap((p) => (p.arm.arm === arm && p.arm.who === "strongest" && p.arm.quick === quick && ended(p.row) ? [p.row] : []));
  const [own, drawn] = [of("plain"), of("drawn")];
  if (Math.min(own.length, drawn.length) < PICKED) return null;
  const by = measureOf([...own, ...drawn]);
  return { by, own: came(own), drawn: came(drawn), p: apart(by, own, drawn) };
}

/** Rewards of an act, and times the runs are dealt again to see how much luck there is. */
const BLIND = { rewards: 60, deals: 400 } as const;

/**
 * What a card nobody chose does, act by act, over the drawn runs. Whether one was taken is a roll at each reward, so runs
 * that took one there and runs that passed there differ by that alone. A run counts at each of its rewards, so the luck is
 * found by dealing whole runs again.
 */
export function blindOf(played: readonly Played[], paid: boolean): Blinds | null {
  const runs = played.flatMap((p) => {
    if (p.arm.arm !== "drawn" || !ended(p.row)) return [];
    const acts = groupBy(p.row.cards.filter((c) => c.from === "reward" && c.offered.length > 0), (c) => c.act);
    return [{ fights: fightsWon(p.row), at: [...acts].flatMap(([act, cs]) => cs.map((c, i) => ({ act, cell: act * 100 + i, took: c.took !== null }))) }];
  });
  const rewards = new Map([...groupBy(runs.flatMap((r) => r.at), (x) => x.act)].map(([act, xs]) => [act, xs.length]));
  const acts = [...rewards].filter(([, n]) => n >= BLIND.rewards).map(([act]) => act).sort((a, b) => a - b);
  if (acts.length === 0 || runs.length < PICKED) return null;
  const more = (of: typeof runs): Map<number, number> => {
    const cells = new Map<number, [number, number, number, number]>();
    for (const r of of)
      for (const x of r.at) {
        const c = cells.get(x.cell) ?? [0, 0, 0, 0];
        cells.set(x.cell, c);
        c[x.took ? 0 : 2]++;
        c[x.took ? 1 : 3] += r.fights;
      }
    const sums = new Map<number, [number, number]>();
    for (const [cell, [taken, a, passed, b]] of cells) {
      if (taken === 0 || passed === 0) continue;
      const weight = (taken * passed) / (taken + passed);
      const act = Math.floor(cell / 100);
      const s = sums.get(act) ?? [0, 0];
      sums.set(act, [s[0] + weight * (a / taken - b / passed), s[1] + weight]);
    }
    return new Map([...sums].map(([act, [sum, weight]]) => [act, sum / weight]));
  };
  const seen = more(runs);
  const dealt = Array.from({ length: BLIND.deals }, (_, k) => more(runs.map((_r, i) => runs[Math.floor(unit(mix(k, i)) * runs.length)]!)));
  const each = acts.flatMap((act) => {
    const [is, again] = [seen.get(act), dealt.flatMap((d) => d.get(act) ?? []).sort((a, b) => a - b)];
    if (is === undefined || again.length < BLIND.deals / 2) return [];
    const mean = again.reduce((s, x) => s + x, 0) / again.length;
    const wide = Math.sqrt(again.reduce((s, x) => s + (x - mean) ** 2, 0) / again.length);
    return [{ act, rewards: rewards.get(act)!, more: hundredth(is), low: hundredth(is - 1.96 * wide), high: hundredth(is + 1.96 * wide), p: wide === 0 ? 1 : beyond(is / wide) }];
  });
  const ps = holm(each.map((e) => e.p));
  return each.length === 0 ? null : { runs: runs.length, paid, acts: each.map((e, i) => ({ ...e, p: ps[i]! })) };
}
const hundredth = (x: number): number => Math.round(100 * x) / 100;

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
  /** The build hosted before this one; `players` from its own reading, or null to take them from this one's runs of it. */
  readonly before: { readonly commit: string; readonly built: string; readonly known: Before | null; /** Its own page's runs, where they were kept. */ readonly seeds?: readonly BySeed[]; /** The game's list of what its cards are worth to a test player is another there. */ readonly otherList: boolean } | null;
  /** Passing a card pays something in this build. */
  readonly paid: boolean;
  /** See `Facts`. With two or more to tell apart, nothing need be said of what winning decks held instead. */
  readonly kinds: readonly DeckKind[];
  readonly stated: boolean;
  readonly cardName: (id: string) => string;
};

export function factsOf(r: Read): Facts {
  const quick = r.pilot?.quick ?? false;
  const its = r.played.filter((p) => p.arm.arm !== "before");
  const failed = r.failed.filter((f) => f.arm.arm !== "before");
  const drew = r.before?.otherList ?? false;
  const then = <T extends Played | Failed>(xs: readonly T[]): T[] => xs.filter((x) => x.arm.arm === "before" && (x.arm.take !== undefined) === drew);
  const played = [...its, ...then(r.played)];
  const of = (arm: Arm["arm"], who: Who): KitRow[] => played.flatMap((p) => (p.arm.arm === arm && p.arm.who === who && p.arm.quick === quick ? [p.row] : []));
  const facts = (arm: Arm["arm"]): PlayerFacts[] => (["strongest", "habits"] as const).filter((w) => of(arm, w).some(ended)).map((w) => playerFacts(w, of(arm, w), r.failed.filter((f) => gaveUp(f) && f.arm.arm === arm && f.arm.who === w && f.arm.quick === quick).length));
  const players = facts("plain");
  const before = facts("before");
  const decks = deckFacts(its, quick);
  const base = its.find((p) => p.arm.arm !== "plain")?.arm.who ?? players[0]?.who;
  const rows = its.filter((p) => ended(p.row));
  const plain = bySeed(its.filter((p) => p.arm.arm === "plain"));
  /** Of the runs of one seed by one player, those of this reading come after the page before's and stand for them. */
  const since = drew ? sinceOf(bySeed(its.filter((p) => p.arm.arm === "drawn")), bySeed(then(r.played)), quick) : sinceOf(plain, joined([...(r.before?.seeds ?? []), ...bySeed(then(r.played))]), quick);
  const known = r.before?.known ?? null;
  const was = known ?? (r.before === null || (before.length === 0 && since === null) ? null : { commit: r.before.commit, built: r.before.built, players: before, broke: brokenOf(then(r.played), then(r.failed)).reduce((s, b) => s + b.runs, 0), drawn: drew ? facts("drawn") : null });
  return {
    v: 2,
    same: null,
    ...{ game: r.game, title: r.title, commit: r.commit, built: r.built, read: r.read, minutes: r.minutes },
    runs: rows.length,
    kit: kitOf(its),
    pilot: r.pilot,
    players,
    seeds: plain,
    without: rows.length === 0 ? [] : r.refused.map((x) => x.who),
    before: was === null ? null : { ...was, since },
    broken: [...(rows.length > 0 ? [] : r.refused).map((x): Broken => ({ how: "refused", runs: 0, who: x.who, fight: null, act: null, seed: null, why: plainWhy(x.why) })), ...brokenOf(its, failed)],
    picks: picksOf(its, quick),
    blind: blindOf(its, r.paid),
    kinds: r.kinds,
    stated: r.stated,
    decks,
    held: r.kinds.length > 1 || base === undefined ? null : heldFacts(base, of("plain", base), r.cardName),
    cards: cardFacts(its, r.cardName),
  };
}

/** Sets of runs of one player as one set each, a later run of a seed in place of an earlier. */
function joined(sets: readonly BySeed[]): BySeed[] {
  return [...groupBy(sets, (s) => `${s.who} ${s.quick} ${s.kit}`).values()].map((ss) => ({ ...ss[0]!, runs: [...new Map(ss.flatMap((s) => s.runs).map((r) => [r[0], r])).values()] }));
}

/** How many runs of two builds are set side by side to see whether they are the same game. */
export const ALIKE = 10;

/**
 * Whether this build plays as the one before did: null until `ALIKE` runs of each by the quick player, on the same seeds,
 * are in. Every step of a run hangs on all before it, so runs that end with the same health, cards and forks are the same.
 */
export function sameGame(played: readonly Played[]): boolean | null {
  const of = (arm: "plain" | "before"): Map<number, string> =>
    new Map(played.filter((p) => p.arm.arm === arm && p.arm.who === "strongest" && p.arm.quick).map((p) => [p.row.seed, JSON.stringify({ ...p.row, seconds: 0, commit: "", plays: "", player: "" })]));
  const [now, then] = [of("plain"), of("before")];
  const both = [...then].filter(([seed]) => now.has(seed));
  if (both.some(([seed, row]) => now.get(seed) !== row)) return false;
  return both.length >= ALIKE ? true : null;
}

/** The kit these runs were played with. */
export const kitOf = (played: readonly Played[]): string => [...new Set(played.map((p) => p.row.kit))].sort().join("+");

/** What a build's own reading says of it, for the reading of the next; null where other players made it, or too few runs. */
export function knownFrom(last: Facts, by: { readonly kit: string; readonly quick: boolean }, least: number): Before | null {
  const same = last.v === 2 && last.kit === by.kit && (last.pilot?.quick ?? false) === by.quick;
  return same && last.players.length > 0 && last.players.every((p) => p.runs >= least) ? { commit: last.commit, built: last.built, players: last.players, broke: last.broken.reduce((s, b) => s + b.runs, 0), drawn: null } : null;
}

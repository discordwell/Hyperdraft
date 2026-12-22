// The exam of a test player: does it win where a person played at least as often as the person did, and does it find the
// decks the person won with. Rows and facts in, numbers out; nothing here plays or reads a file (bin/exam.ts does).

import { mix, unit } from "./model.ts";
import { groupBy, room } from "./reading.ts";
import type { KitRow } from "./kit-row.ts";
import type { RunFacts } from "./run-facts.ts";

/** What the exam needs of a run a person played. */
export type PersonRun = {
  /** The start, by the name the test players' rows give it. */
  readonly start: string;
  readonly game: string;
  readonly commit: string;
  readonly difficulty: string;
  readonly actions: number;
  readonly won: boolean;
  /** Left by the player before it ended: it counts as not won. */
  readonly left: boolean;
  readonly cards: KitRow["cards"];
  /** For each fight, how many times each card was played. */
  readonly plays: RunFacts["plays"];
};

/** A run of fewer actions was opened and not played. */
export const PLAYED = 40;

/** Fewer runs of a person than this cannot say how often they win: four wins of four leave room for one in two. */
export const ENOUGH = 5;

// ---- question 1: does it win at least as often ----------------------------------------------------------------------

export type Rate = {
  /** The share won. */
  readonly rate: number;
  readonly low: number;
  readonly high: number;
};

export type Wins = {
  readonly person: Rate & { readonly won: number; readonly runs: number; readonly left: number };
  /** Each start counts once, by its share of wins, however many times it was played. `starts`: those it has played; the person's rate is over the same. */
  readonly player: Rate & { readonly won: number; readonly runs: number; readonly starts: number };
  /** The player's rate less the person's. */
  readonly more: Rate;
  /** The chance that the player, on starts like these, wins at least as often as the person. */
  readonly sure: number;
  readonly verdict: "passed" | "failed" | "open" | "too few" | "not played";
  /** The person's starts it has not played. */
  readonly unplayed: number;
};

/** The chance either way at which question 1 is answered. */
const SURE = 0.95;

/** Compares a person's runs with a player's runs from the same starts. Runs of other starts are left out. */
export function winsOf(person: readonly PersonRun[], rows: readonly KitRow[]): Wins {
  const by = groupBy(rows, (r) => r.start ?? "");
  const met = person.filter((p) => by.has(p.start));
  const shares = met.map((p) => {
    const its = by.get(p.start)!;
    return { won: its.filter((r) => r.result === "won").length, runs: its.length };
  });
  const count = { won: met.filter((p) => p.won).length, runs: met.length };
  const [won, runs] = [shares.reduce((s, x) => s + x.won, 0), shares.reduce((s, x) => s + x.runs, 0)];
  const { rate, worth } = byStart(shares);
  const a = rateOf(count.won, count.runs);
  const b = rateOf(rate * worth, worth);
  const sure = met.length === 0 ? 0.5 : atLeast({ won: rate * worth, runs: worth }, count);
  const verdict = met.length === 0 ? "not played" : met.length < ENOUGH ? "too few" : sure >= SURE ? "passed" : sure <= 1 - SURE ? "failed" : "open";
  return {
    person: { ...a, ...count, left: met.filter((p) => p.left).length },
    player: { ...b, won, runs, starts: met.length },
    // Newcombe's interval for the difference of two shares, from the room each has.
    more: { rate: b.rate - a.rate, low: b.rate - a.rate - Math.hypot(b.rate - b.low, a.high - a.rate), high: b.rate - a.rate + Math.hypot(b.high - b.rate, a.rate - a.low) },
    sure,
    verdict,
    unplayed: person.length - met.length,
  };
}

function rateOf(won: number, runs: number): Rate {
  const [low, high] = room({ won, runs });
  return { rate: runs === 0 ? 0 : won / runs, low, high };
}

type Count = { readonly won: number; readonly runs: number };

/**
 * The share won, each start counted once, and what the runs are WORTH: how many runs, each from a start of its own, would
 * tell as much. Where every roll of a start goes as its first did, four rolls of it are worth one run; where a start says
 * nothing of how its rolls go, they are worth four. Which it is, the runs themselves show: by how much more the starts
 * differ from each other than the rolls of one start do (the intraclass correlation, by its analysis of variance).
 */
export function byStart(starts: readonly Count[]): { readonly rate: number; readonly worth: number } {
  const [k, n] = [starts.length, starts.reduce((s, x) => s + x.runs, 0)];
  if (k === 0) return { rate: 0, worth: 0 };
  const rate = starts.reduce((s, x) => s + x.won / x.runs, 0) / k;
  if (k === 1 || n === k) return { rate, worth: k };
  const all = starts.reduce((s, x) => s + x.won, 0) / n;
  const between = starts.reduce((s, x) => s + x.runs * (x.won / x.runs - all) ** 2, 0) / (k - 1);
  const within = starts.reduce((s, x) => s + (x.won * (x.runs - x.won)) / x.runs, 0) / (n - k);
  const each = (n - starts.reduce((s, x) => s + x.runs ** 2, 0) / n) / (k - 1);
  const spread = between + (each - 1) * within;
  // All won or all lost: nothing shows how much a start decides, so it is taken to decide everything.
  const alike = spread === 0 ? 1 : Math.min(1, Math.max(0, (between - within) / spread));
  return { rate, worth: k ** 2 / starts.reduce((s, x) => s + alike + (1 - alike) / x.runs, 0) };
}

/** The chance that the share behind `a` is at least the one behind `b`, each known only by its runs (Jeffreys' prior). */
export function atLeast(a: Count, b: Count): number {
  const steps = 4000;
  const density = ({ won, runs }: Count): number[] => {
    const logs = Array.from({ length: steps }, (_, i) => {
      const x = (i + 0.5) / steps;
      return (won - 0.5) * Math.log(x) + (runs - won - 0.5) * Math.log(1 - x);
    });
    const most = logs.reduce((m, x) => Math.max(m, x), -Infinity);
    const raw = logs.map((l) => Math.exp(l - most));
    const all = raw.reduce((s, x) => s + x, 0);
    return raw.map((x) => x / all);
  };
  const [da, db] = [density(a), density(b)];
  let below = 0;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    sum += da[i]! * (below + db[i]! / 2);
    below += db[i]!;
  }
  return sum;
}

// ---- question 2: does it find the deck --------------------------------------------------------------------------------

/** A deck a person won with: each card taken in the run that was played late in it, by how much of the late play it did. */
export type WonDeck = { readonly start: string; readonly cards: ReadonlyMap<string, { readonly weight: number; readonly copies: number }> };

const takes = (cards: KitRow["cards"]): string[] => cards.flatMap((c) => (c.took === null ? [] : [c.took]));

/**
 * The deck of a run. A card taken in the run weighs its share of all the plays of such cards in the second half of the
 * run's fights: a card that was carried and not played, or played only while the deck was still the starter's, weighs
 * little. Null where no card taken was played late.
 */
export function deckOf(run: Pick<PersonRun, "start" | "cards" | "plays">): WonDeck | null {
  const copies = new Map<string, number>();
  for (const id of takes(run.cards)) copies.set(id, (copies.get(id) ?? 0) + 1);
  const played = new Map<string, number>();
  for (const fight of run.plays.slice(Math.floor(run.plays.length / 2))) for (const [id, n] of Object.entries(fight)) if (copies.has(id)) played.set(id, (played.get(id) ?? 0) + n);
  const all = [...played.values()].reduce((s, n) => s + n, 0);
  if (all === 0) return null;
  const cards = [...played].sort(([a, x], [b, y]) => y - x || a.localeCompare(b)).map(([id, n]) => [id, { weight: n / all, copies: copies.get(id)! }] as const);
  return { start: run.start, cards: new Map(cards) };
}

/** How much of a deck a set of cards holds, 0 to 1: the weight of each of its cards, by the share of its copies that are there. */
export function holds(deck: WonDeck, ids: Iterable<string>): number {
  const have = new Map<string, number>();
  for (const id of ids) have.set(id, (have.get(id) ?? 0) + 1);
  return [...deck.cards].reduce((s, [id, { weight, copies }]) => s + (weight * Math.min(have.get(id) ?? 0, copies)) / copies, 0);
}

/** What a run's picks came to, against what its own offers allowed; each a share of the person's deck (`holds`). */
export type Likeness = {
  /** What it took. */
  readonly held: number;
  /** What picking blindly among the cards of the same offers would hold on average. */
  readonly blind: number;
  /** What taking the deck's weightiest card still missing, wherever one was offered, would hold. */
  readonly most: number;
};

/** What was on sale and not bought may have cost too much, so a visit that bought none was no chance to take a card. */
const wasOffered = (c: KitRow["cards"][number]): boolean => c.offered.length > 0 && (c.took !== null || c.from !== "shop");

export function likeness(deck: WonDeck, cards: KitRow["cards"]): Likeness {
  const offers = cards.filter(wasOffered);
  let blind = 0;
  for (const [id, { weight, copies }] of deck.cards) {
    // The chance of each number of copies, up to the person's: past that another copy adds nothing.
    let chance = [1, ...Array.from({ length: copies }, () => 0)];
    for (const o of offers) {
      if (o.took === null) continue;
      const p = o.offered.filter((x) => x === id).length / o.offered.length;
      if (p > 0) chance = chance.map((c, n) => (n === copies ? c : c * (1 - p)) + (n === 0 ? 0 : chance[n - 1]! * p));
    }
    blind += (weight * chance.reduce((s, c, n) => s + c * n, 0)) / copies;
  }
  const left = new Map([...deck.cards].map(([id, c]) => [id, c.copies]));
  let most = 0;
  for (const o of offers) {
    const best = o.offered.filter((id) => (left.get(id) ?? 0) > 0).sort((a, b) => each(deck, b) - each(deck, a))[0];
    if (best === undefined) continue;
    left.set(best, left.get(best)! - 1);
    most += each(deck, best);
  }
  return { held: holds(deck, takes(cards)), blind, most };
}

/** What one copy of a card of the deck weighs. */
const each = (deck: WonDeck, id: string): number => deck.cards.get(id)!.weight / deck.cards.get(id)!.copies;

/** The least of a person's deck that a deck like it holds. */
export const LEAST = 1 / 3;

/**
 * A DECK LIKE THE PERSON'S: it holds a third of that deck or more, and stands nearer to the most its own offers allowed
 * than to what picking blindly among them gives. So it is the choosing that is judged: a run that was offered little of
 * the deck, or that holds some of it because it holds a card of everything, is not like it.
 */
export const isLike = (l: Likeness): boolean => l.held >= LEAST && l.held >= (l.blind + l.most) / 2;

/** A set of runs held against the decks a person won with on their build. */
export type Found = {
  readonly runs: number;
  readonly won: number;
  /** Runs whose deck was like one of the person's, won or not; and those of them that were won. */
  readonly like: number;
  readonly likeWon: number;
  /** Runs whose offers held enough for such a deck. */
  readonly could: number;
  readonly starts: ReadonlyMap<string, Tally>;
};

/** The starts of which at least one run was like a deck of the person's. */
export const likeFrom = (f: Found): number => [...f.starts.values()].filter((t) => t.like > 0).length;

/** The runs of one start. */
type Tally = { readonly runs: number; readonly won: number; readonly like: number };

export function foundOf(decks: readonly WonDeck[], rows: readonly KitRow[]): Found {
  let [won, like, likeWon, could] = [0, 0, 0, 0];
  const starts = new Map<string, Tally>();
  for (const r of rows) {
    const its = decks.map((d) => likeness(d, r.cards));
    const [w, l] = [r.result === "won", its.some(isLike)];
    won += Number(w);
    like += Number(l);
    likeWon += Number(w && l);
    could += Number(its.some((x) => x.most >= LEAST));
    const start = r.start ?? String(r.seed);
    const t = starts.get(start) ?? { runs: 0, won: 0, like: 0 };
    starts.set(start, { runs: t.runs + 1, won: t.won + Number(w), like: t.like + Number(l) });
  }
  return { runs: rows.length, won, like, likeWon, could, starts };
}

/** Adds up what was found on several builds, each against its own decks. */
export const sumOf = (xs: readonly Found[]): Found =>
  xs.reduce((a, b) => ({ runs: a.runs + b.runs, won: a.won + b.won, like: a.like + b.like, likeWon: a.likeWon + b.likeWon, could: a.could + b.could, starts: new Map([...a.starts, ...b.starts]) }), { runs: 0, won: 0, like: 0, likeWon: 0, could: 0, starts: new Map() });

/** How far apart two sets of runs from the same starts are. */
export type Apart = {
  /** The share of the first less that of the second, each start counted once. */
  readonly more: number;
  /** Where that would lie on starts like these, 95 times of a hundred. It says something only where enough starts differ. */
  readonly low: number;
  readonly high: number;
  /** The chance that luck alone sets them so far apart. */
  readonly p: number;
  readonly starts: number;
  /** The starts on which the two came out differently at all. */
  readonly differ: number;
  /**
   * "more", "less": the first is clearly the larger, or the smaller. "alike": no clear difference, though enough starts
   * differ to have shown one. "few": so few differ that no result could have been a clear one.
   */
  readonly says: "more" | "less" | "alike" | "few";
};

/** Luck alone sets two sets of runs this far apart less than once in twenty times. */
const CLEAR = 0.05;

/** With fewer starts that differ, even all of them one way is what luck alone gives oftener than CLEAR. */
export const DIFFER = Math.floor(1 + Math.log2(1 / CLEAR)) + 1;

const FLIPS = 20_000;

/**
 * Two sets of runs set against each other start by start. A start decides much of how a run of it goes, so ten starts
 * played four times each say hardly more than ten runs: what counts is on how many STARTS the one did better. Were the
 * two alike, each start's difference could as well have fallen the other way: `p` is how often such flips give a
 * difference as large as this one.
 */
export function apart(a: Found, b: Found, what: "won" | "like"): Apart {
  const by = [...a.starts].flatMap(([start, x]) => {
    const y = b.starts.get(start);
    return y === undefined ? [] : [x[what] / x.runs - y[what] / y.runs];
  });
  const differ = by.filter((d) => d !== 0).length;
  if (differ === 0) return { more: 0, low: 0, high: 0, p: 1, starts: by.length, differ, says: "few" };
  const sum = by.reduce((s, d) => s + d, 0);
  const more = sum / by.length;
  const off = 1.96 * Math.sqrt(by.reduce((s, d) => s + (d - more) ** 2, 0) / Math.max(1, by.length - 1) / by.length);
  const far = Math.abs(sum) - 1e-9;
  let as = 0;
  for (let i = 0; i < FLIPS; i++) if (Math.abs(by.reduce((s, d, k) => s + (unit(mix(i, k)) < 0.5 ? -d : d), 0)) >= far) as++;
  const p = (as + 1) / (FLIPS + 1);
  return { more, low: Math.max(-1, more - off), high: Math.min(1, more + off), p, starts: by.length, differ, says: differ < DIFFER ? "few" : p >= CLEAR ? "alike" : sum > 0 ? "more" : "less" };
}

/**
 * Whether the measure tells a player that goes for the deck from one that does not: runs set on the deck must come out
 * like it clearly more often than runs whose cards are drawn at random. Null while either is unplayed.
 */
export function tells(set: Found, random: Found): "yes" | "no" | "few" | null {
  if (set.runs === 0 || random.runs === 0) return null;
  const { says } = apart(set, random, "like");
  return says === "more" ? "yes" : says === "few" ? "few" : "no";
}

/** A card of the person's decks, and what a player did with it. */
export type CardMet = { readonly id: string; readonly weight: number; readonly offered: number; readonly took: number };

/** The cards that did a tenth or more of a won deck's late play, and how often runs on that build that were offered one took it: the most passed over first. */
export function passedOver(decks: readonly WonDeck[], rows: readonly KitRow[]): CardMet[] {
  const weight = new Map<string, number>();
  for (const d of decks) for (const [id, c] of d.cards) weight.set(id, Math.max(weight.get(id) ?? 0, c.weight));
  const offers = rows.flatMap((r) => r.cards.filter(wasOffered));
  return [...weight]
    .filter(([, w]) => w >= 0.1)
    .map(([id, w]) => ({ id, weight: w, offered: offers.filter((o) => o.offered.includes(id)).length, took: offers.filter((o) => o.took === id).length }))
    .filter((c) => c.offered > 0)
    .sort((a, b) => b.weight * (1 - b.took / b.offered) - a.weight * (1 - a.took / a.offered));
}

/**
 * Cards the person was offered on a build and hardly ever took: rivals of the decks they won with. A player set on such a
 * deck leaves them alone.
 */
export function rivals(runs: readonly Pick<PersonRun, "cards">[], decks: readonly WonDeck[]): string[] {
  const met = new Map<string, { offered: number; took: number }>();
  for (const o of runs.flatMap((r) => r.cards.filter(wasOffered)))
    for (const id of new Set(o.offered)) {
      const m = met.get(id) ?? { offered: 0, took: 0 };
      met.set(id, { offered: m.offered + 1, took: m.took + Number(o.took === id) });
    }
  return [...met].filter(([id, m]) => m.offered >= 3 && m.took === 0 && !decks.some((d) => d.cards.has(id))).map(([id]) => id).sort();
}

// ---- the kinds of deck ------------------------------------------------------------------------------------------------

/** A kind of deck and the runs it was tried in. */
export type Tried = { readonly name: string; readonly rows: readonly KitRow[] };

/** The kind that won the largest share of its runs; of two alike the one that got further. Null before each has been tried `least` times. */
export function bestKind<K extends Tried>(kinds: readonly K[], least: number): K | null {
  if (kinds.length === 0 || kinds.some((k) => k.rows.length < least)) return null;
  const mean = (k: K, of: (r: KitRow) => number): number => k.rows.reduce((s, r) => s + of(r), 0) / k.rows.length;
  const won = (r: KitRow): number => Number(r.result === "won");
  return [...kinds].sort((a, b) => mean(b, won) - mean(a, won) || mean(b, (r) => 100 * r.act + r.day) - mean(a, (r) => 100 * r.act + r.day))[0]!;
}

// ---- where it fails, why ------------------------------------------------------------------------------------------------

export type Why = {
  /** "few": the two differ on too few starts to say. */
  readonly fault: "choosing" | "playing" | "unclear" | "few";
  readonly plain: Found;
  readonly set: Found;
  /** What it won with the person's cards, against what it won as it chooses. */
  readonly apart: Apart;
};

/** The starts a set of runs won from, at least once. */
export const wonFrom = (f: Found): number => [...f.starts.values()].filter((t) => t.won > 0).length;

/**
 * What is at fault where a player falls short of a person, from the same starts played as it chooses and played with the
 * person's cards pressed on it. It wins more with them: it can play the deck and does not find it, so its choosing is at
 * fault. It wins no more with them, and clearly less often than the person: its playing is. `person`: the person's runs,
 * of which it takes as many as for question 1 to be behind.
 */
export function whyOf(plain: Found, set: Found, person: Count): Why | null {
  if (plain.runs === 0 || set.runs === 0) return null;
  const its = apart(set, plain, "won");
  const { rate, worth } = byStart([...set.starts.values()]);
  const behind = person.runs >= ENOUGH && atLeast({ won: rate * worth, runs: worth }, person) <= 1 - SURE;
  return { fault: its.says === "more" ? "choosing" : behind ? "playing" : its.says === "few" ? "few" : "unclear", plain, set, apart: its };
}

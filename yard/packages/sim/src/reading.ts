// What a set of runs says about a build: rows in (kit-row.ts), facts out. Pure: bin/reading.ts plays the runs,
// reading-words.ts writes the lines, and the next build's reading compares its facts with these.
//
// Five kinds of run are played (reading-plan.ts says how many, and in what order):
//
// - plain: a player as it is. Where its runs end, and how often it wins.
// - before: the same on the build before, on the same seeds: what the last change did, told run by run (`Since`). Runs its
//   own page kept are not played again. Where the game's own list of what its cards are worth to a test player changed
//   too, the player chooses otherwise, and what it wins more may be its choosing and not the game: then both builds are
//   played with cards drawn, as below, and those compared.
// - deck: one kind of deck forced: its cards always taken, the other kinds' never. On the plain runs' seeds, whose own
//   choice of deck it is set beside. The best of several is partly luck, so the kind that did best is played again on
//   seeds no kind was picked on, and what it wins there is what is said of it.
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
import type { Count, InLot } from "./how-sure.ts";
import { apartInLots, beyond, fisher, groupBy, holm, midranks, rankTest, sureOf } from "./how-sure.ts";
import { mix, unit } from "./model.ts";
import type { BySeed, Fights, Met, SeedRun, Signs, Since } from "./reading-since.ts";
import { alike, asThisKit, bySeed, cameOf, ended, fightsOf, fightsWon, gaveUp, joined, kitIn, kitsIn, metJoined, metOf, signsOf, sinceOf, tenth, won } from "./reading-since.ts";

export type { Count } from "./how-sure.ts";
export { fisher, groupBy, holm, rankTest, room, signFlip, sureOf } from "./how-sure.ts";
export type { Beside, BySeed, Fights, Foe, Met, Pairs, Signs, Since, Toll, Took } from "./reading-since.ts";
export { alike, gaveUp } from "./reading-since.ts";

/** The two test players: the strongest there is, and the same with a person's habits. */
export type Who = "strongest" | "habits";

/** What a run was played to find out, by whom, and whether by the quick form of that player. */
export type Arm = { readonly who: Who; readonly quick: boolean } & (
  | { readonly arm: "plain" }
  | { /** On the build hosted before this one: as plain, or as drawn where `take` is there. */ readonly arm: "before"; readonly take?: number }
  | { readonly arm: "deck"; readonly deck: string; /** The kind that did best, played again on seeds it was not picked on. */ readonly again?: true }
  | { readonly arm: "drawn"; /** The chance that it takes a card at all. */ readonly take: number }
  | { readonly arm: "set"; readonly always: readonly string[]; readonly never: readonly string[] }
);

export type Played = { readonly arm: Arm; readonly row: KitRow };

/** A run that gave no row: its player or its game failed, or it was given up as endless. */
export type Failed = { readonly arm: Arm; readonly seed: number; readonly why: string };

// ---- the facts -----------------------------------------------------------------------------------------------------

/** A set of runs: how many were won, and the fights a run won on average, which still tells where nearly none was won. */
export type Came = Count & { readonly fights: number };

/**
 * A fight runs were lost in: how many of those that met it, and the health they came in with, against those that won it
 * (the mean of each; null where none won). `hpTells`: the two lie further apart than luck sets them; absent on facts of
 * before 22 December 2026.
 */
export type End = { readonly act: number; readonly case: string; readonly name: string; readonly tier: string; readonly lost: number; readonly met: number; readonly hpIn: number; readonly hpWon: number | null; readonly hpTells?: boolean; readonly maxHp: number };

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

/** What a test player judges a move by: what the game says its board is worth (its value.ts), and its own code. */
export type Judged = "value" | "player";

/** The build this one is set beside, hosted before it, as the same players found it: from runs of this reading, or from its own. */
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
  /** What changed between the two of how the build's own test player judges a move. */
  readonly judged?: readonly Judged[];
  /** Builds hosted between the two that no page was made of. */
  readonly between?: number;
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
  /** Of "endless": whether the player stood still where it could have done more (KitRow.idle); absent where no row says. */
  readonly idle?: boolean;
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

/**
 * Best first. `own`: the same player's own choice, on the same seeds. `again`: the best of them on every seed it was
 * not picked on, played for that or not, since the best of six looks better by luck than it is. `all`: every kind's runs
 * together, but for those of `again`, and the chance that luck alone sets their wins this far from the own choice's.
 */
export type Decks = {
  readonly by: Measure;
  readonly own: Came;
  readonly tried: readonly DeckFacts[];
  readonly again?: (Came & { readonly name: string }) | null;
  readonly all?: Count & { readonly p: number };
  /** How many kinds the build has, tried or not. */
  readonly kinds?: number;
};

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

/** The questions a short reading leaves out. */
export type Kept = "decks" | "picks" | "blind" | "cards";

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
  /** How many of `runs` an earlier version of the test players played than the one that wrote the page. */
  readonly older?: number;
  readonly pilot: Pilot | null;
  readonly players: readonly PlayerFacts[];
  /** Every plain run, and what they met, for the reading of the next build. Missing in a page from before they were kept. */
  readonly seeds?: readonly BySeed[];
  readonly met?: readonly Met[];
  /** What the fights take, beside the build before. */
  readonly fights?: Fights;
  /** Signs that the player, and not the game, is what these runs show. */
  readonly signs?: Signs | null;
  /** The questions this reading had no time to ask, whose answers here are those of an earlier build's. */
  readonly kept?: Readonly<Partial<Record<Kept, { readonly commit: string; readonly built: string; /** By an earlier version of the test players than this reading's. */ readonly older?: true }>>>;
  /** What the lines call the cards and the parts they speak of. */
  readonly names?: Readonly<Record<string, string>>;
  /** Null: no build was hosted before this one, or these players cannot play it. */
  readonly before: Before | null;
  readonly broken: readonly Broken[];
  /** The players this build cannot be played by, where another could play it: a player's lack, and no fault of the build. */
  readonly without: readonly Who[];
  /** This build plays as that one did, run for run, and all the rest here is what was read of that one. */
  readonly same: {
    readonly commit: string;
    readonly built: string;
    /** The runs of both that were alike; ten, where a page does not say. */
    readonly runs?: number;
    /** The kinds of deck here were played on this build. */
    readonly decks?: boolean;
    /** This build's own runs that broke, on seeds that one was not played on or broke on too; `broken` is what was read of that one. */
    readonly broken?: readonly Broken[];
  } | null;
  readonly picks: Picks | null;
  readonly blind: Blinds | null;
  /** The kinds of deck that were there to force, and whether the build states them itself (`Game.deckKinds`) or they were read off its cards. */
  readonly kinds: readonly DeckKind[];
  readonly stated: boolean;
  readonly decks: Decks | null;
  readonly held: Held | null;
  readonly cards: Cards | null;
};

/** The fewest runs a fight ended, and that won it, before the health they came with is set side by side. */
const HP_TELLS = 5;

const median = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[(xs.length - 1) >> 1] ?? 0;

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
    const [came, those] = [spreadOf(rs.map((r) => r.end?.hpIn ?? 0)), spreadOf(beat.map((f) => f.hpIn))];
    return { act, case: e?.case ?? "", name: e?.name ?? "", tier: e?.tier ?? "", lost: rs.length, met: rs.length + beat.length, hpIn: Math.round(came.mean), hpWon: beat.length === 0 ? null : Math.round(those.mean), hpTells: Math.min(came.runs, those.runs) >= HP_TELLS && costApart(came, those) < 0.05, maxHp: median(rs.map((r) => r.end?.maxHp ?? 0)) };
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

/** Whether most of the longest tenth of the runs were won. */
function longestWon(rows: readonly KitRow[]): boolean {
  const longest = [...rows].sort((a, b) => b.seconds - a.seconds).slice(0, Math.max(5, Math.ceil(rows.length / 10)));
  return 2 * longest.filter(won).length > longest.length;
}

function costsOf(rows: readonly KitRow[]): Cost[] {
  const fights = rows.flatMap((r) => [...groupBy(r.fights, (f) => f.act).values()].flatMap((fs) => fs.map((f, i) => ({ act: f.act, nth: i + 1, cost: f.hpIn - f.hpOut }))));
  return [...groupBy(fights, (f) => `${f.act} ${f.nth}`).values()]
    .map((fs): Cost => {
      const { runs, mean, spread } = spreadOf(fs.map((f) => f.cost));
      return { act: fs[0]!.act, nth: fs[0]!.nth, runs, mean: tenth(mean), spread: tenth(spread) };
    })
    .sort((a, b) => a.act - b.act || a.nth - b.nth);
}

type Spread = Pick<Cost, "runs" | "mean" | "spread">;
function spreadOf(xs: readonly number[]): Spread {
  const mean = xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length);
  return { runs: xs.length, mean, spread: Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, xs.length - 1)) };
}

/** The chance that luck alone sets two means this far apart (Welch, on a normal curve: each has tens of runs behind it). */
export function costApart(a: Spread, b: Spread): number {
  const wide = Math.sqrt(a.spread ** 2 / a.runs + b.spread ** 2 / b.runs);
  return wide === 0 ? (a.mean === b.mean ? 1 : 0) : beyond((a.mean - b.mean) / wide);
}

/** The runs with no end and the runs that failed, alike ones together, the most first. */
export function brokenOf(played: readonly Played[], failed: readonly Failed[]): Broken[] {
  const one = (how: Broken["how"], who: Who, seed: number, why: string, row?: KitRow): Broken => {
    const last = row?.fights.at(-1);
    const stuck = last !== undefined && !last.won ? last : undefined;
    return { how, runs: 1, who, fight: stuck?.name ?? null, act: row?.act ?? null, seed, why: plainWhy(why), ...(row?.idle === undefined ? {} : { idle: row.idle }) };
  };
  const all = [
    ...played.filter((p) => !ended(p.row)).map((p) => one("endless", p.arm.who, p.row.seed, "", p.row)),
    ...failed.filter((f) => !gaveUp(f)).map((f) => one("stopped", f.arm.who, f.seed, f.why)),
  ];
  return [...groupBy(all, (b) => `${b.how} ${b.fight ?? ""} ${b.why} ${b.idle ?? ""}`).values()].map((bs) => ({ ...bs[0]!, runs: bs.length })).sort((a, b) => b.runs - a.runs);
}

/** An error's first line, with no folder of this machine in it and no number that differs from run to run. */
export function plainWhy(why: string): string {
  const first = why.split("\n").find((l) => l.trim() !== "") ?? "";
  return first.replace(/(file:\/\/)?(\/[\w.@~-]+)+\/([\w.@-]+)/g, "$3").replace(/ \(act \d+, day \d+, action \d+\)/, "").trim().slice(0, 200);
}

/** A set of runs to be set beside another: what it came to, and how far each run got. */
type Side = { readonly came: Came; readonly far: readonly number[] };
const side = (rows: readonly KitRow[]): Side => ({ came: came(rows), far: rows.map(far) });
/** The same of runs a page kept. */
const keptSide = (runs: readonly SeedRun[]): Side => ({ came: cameOf(runs), far: runs.map(([, w, , act, day]) => (w === 1 ? Infinity : act * 1000 + day)) });

/** Between these shares of runs won, the wins tell two sets apart. */
const TELLS = [0.1, 0.9] as const;

function measureOf(sides: readonly Side[], few: number = TELLS[0]): Measure {
  const [w, runs] = [sides.reduce((s, x) => s + x.came.won, 0), sides.reduce((s, x) => s + x.came.runs, 0)];
  return w < few * runs ? "far" : w > TELLS[1] * runs ? "none" : "won";
}

function apart(by: Measure, a: Side, b: Side): number {
  return by === "none" ? 1 : by === "won" ? fisher(a.came, b.came) : rankTest(a.far, b.far);
}

/** How far `a` came ahead of `b`, by the measure: only its order and its sign are read. */
const ahead = (by: Measure, a: Came, b: Came): number => (by === "far" ? a.fights - b.fights : a.won / Math.max(1, a.runs) - b.won / Math.max(1, b.runs));

/** Of the few runs each kind of deck gets, the wins tell nothing where fewer than this share are won: 40 runs that won none could be luck. */
const FEW_WON = 0.2;

/** A deck that wins this share of what the player's own choice wins, or more, wins about as often. */
const AS_OFTEN = 0.75;

/** Runs of the kind that did best, on seeds it was not picked on, that are enough to judge it by: the ones it was picked on flatter it. */
export const FRESH = 20;
/** The most runs of a kind there may be as the best is picked (reading-plan.ts), so those after them are as fair as the ones played for that alone. */
export const PICKED_ON = 30;

/** `kept`: runs of the player's own choice that an earlier page of the same game kept, if this reading has none of its own to speak of. */
export function deckFacts(played: readonly Played[], quick: boolean, kept: readonly BySeed[] = []): Decks | null {
  const its = played.flatMap((p) => (p.arm.arm === "deck" && ended(p.row) ? [{ arm: p.arm, row: p.row }] : []));
  const forced = groupBy(its.filter((x) => x.arm.again === undefined), (x) => x.arm.deck);
  const who = its[0]?.arm.who;
  const plain = played.flatMap((p) => (p.arm.arm === "plain" && p.arm.who === who && p.arm.quick === quick && ended(p.row) ? [p.row] : []));
  const old = kept.find((k) => k.who === who && k.quick === quick);
  const own = old !== undefined && old.runs.length > plain.length ? keptSide(old.runs) : side(plain);
  if (own.came.runs === 0) return null;
  const sides = [...forced].map(([name, xs]) => ({ name, it: side(xs.map((x) => x.row)) }));
  const by = measureOf([own, ...sides.map((x) => x.it)], FEW_WON);
  /** The share won on each seed: the kinds share their seeds, so one is one toss, however many were played on it. */
  const inLots = (runs: readonly (readonly [seed: number, won: boolean])[]): InLot[] => [...groupBy(runs, ([seed]) => seed)].map(([lot, its]) => ({ lot, x: its.filter(([, w]) => w).length / its.length }));
  const all = [...forced.values()].flat().map((x) => x.row);
  const ownRuns = old !== undefined && old.runs.length > plain.length ? old.runs.map(([seed, w]) => [seed, w === 1] as const) : plain.map((r) => [r.seed, won(r)] as const);
  const pAll = all.length === 0 ? 1 : apartInLots([{ weight: 1, a: inLots(all.map((r) => [r.seed, won(r)])), b: inLots(ownRuns) }]);
  const once = its.filter((x) => x.arm.again !== undefined);
  const later = [...(forced.get(once[0]?.arm.deck ?? "") ?? [])].sort((a, b) => a.row.seed - b.row.seed).slice(PICKED_ON);
  const again = once.length === 0 ? null : { name: once[0]!.arm.deck, it: side([...once, ...later].map((x) => x.row)) };
  const tried = sides.map(({ name, it }): DeckFacts => {
    const fair = again?.name === name && again.it.came.runs >= FRESH ? again.it : it;
    const p = Math.min(1, apart(by, fair, own) * forced.size);
    const apartBy = sureOf(p) === "close" ? 0 : ahead(by, fair.came, own.came);
    const often = by === "none" || (fair.came.won > 0 && fair.came.won * own.came.runs >= AS_OFTEN * own.came.won * fair.came.runs);
    return { name, ...it.came, p, stands: apartBy > 0 && often ? "better" : apartBy < 0 ? "short" : often ? "wins" : "unclear" };
  });
  return { by, own: own.came, tried: tried.sort((a, b) => ahead("won", b, a) || ahead("far", b, a) || a.name.localeCompare(b.name)), again: again === null ? null : { name: again.name, ...again.it.came }, all: { won: all.filter(won).length, runs: all.length, p: pAll } };
}

/** Runs of each kind of deck before one of them may be called the best. */
const PICKED_FROM = 12;

/** The kind of deck that did best, for another go on seeds it was not picked on. Null: too few runs yet, or nothing between them. */
export function bestDeck(d: Decks | null, kinds: number): string | null {
  if (d === null || d.tried.length < Math.max(2, kinds) || d.tried.some((t) => t.runs < PICKED_FROM)) return null;
  return [...d.tried].sort((a, b) => ahead(d.by, b, a) || ahead("far", b, a))[0]!.name;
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
  const [mine, random] = [side(own), side(drawn)];
  const by = measureOf([mine, random]);
  return { by, own: mine.came, drawn: random.came, p: apart(by, mine, random) };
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
  const by = measureOf([side(set.map((s) => s.row))]);
  const met = (id: string, told: "always" | "never"): KitRow[] => set.filter((s) => s.arm[told].includes(id) && s.row.cards.some((c) => c.offered.includes(id))).map((s) => s.row);
  const ps = holm(ids.map((id) => apart(by, side(met(id, "always")), side(met(id, "never")))));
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
  /** The build hosted before this one. `known`: the counts of its own page, where these players made it (`knownFrom`). */
  readonly before: { readonly commit: string; readonly built: string; readonly known: Before | null; /** The game's list of what its cards are worth to a test player is another there. */ readonly otherList: boolean; /** See `Before`. */ readonly judged?: readonly Judged[]; readonly between?: number; /** The ids of all the fights it has, by its own content; null where that cannot be read, and then no fight is called new. */ readonly cases?: readonly string[] | null } | null;
  /** The facts of the game's page as it stands, of whatever build. */
  readonly last?: Facts | null;
  /** Passing a card pays something in this build. */
  readonly paid: boolean;
  /** The version of the test players that writes the page. Missing: that of the runs. */
  readonly kit?: string;
  /** See `Facts`. With two or more to tell apart, nothing need be said of what winning decks held instead. */
  readonly kinds: readonly DeckKind[];
  readonly stated: boolean;
  readonly cardName: (id: string) => string;
  /** What the screen calls a part (a relic). */
  readonly partName?: (id: string) => string;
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
  const base = its.find((p) => p.arm.arm !== "plain")?.arm.who ?? players[0]?.who;
  const rows = its.filter((p) => ended(p.row));
  const as = (arm: "plain" | "drawn"): Played[] => its.filter((p) => p.arm.arm === arm);
  const seedsOf = (arm: "plain" | "drawn"): BySeed[] => bySeed(as(arm), failed.filter((f) => f.arm.arm === arm));
  const [plain, met] = [seedsOf("plain"), metOf(as("plain"))];
  /** What the page of the build before kept, where that is the page there is. */
  const page = r.before !== null && r.last?.commit === r.before.commit ? r.last : null;
  const replayed = bySeed(then(r.played), then(r.failed));
  const kept = asThisKit(page?.seeds ?? [], page?.seeds ?? [], replayed);
  const seen = new Set(kept.flatMap((s) => s.runs.map((x) => `${s.who} ${s.quick} ${s.kit} ${x[0]}`)));
  const fresh = then(r.played).filter((p) => !seen.has(`${p.arm.who} ${p.arm.quick} ${kitIn(p)} ${p.row.seed}`));
  // Of the runs of one seed by one player, those of this reading come after the page's and stand for them.
  const since = drew ? sinceOf(seedsOf("drawn"), replayed, quick, quick) : sinceOf(plain, joined([...kept, ...replayed]), quick, page === null ? quick : (page.pilot?.quick ?? false));
  const inForm = (ms: readonly Met[]): Met[] => ms.filter((m) => m.quick === quick);
  const [metNow, metThen] = drew ? [metOf(as("drawn")), metOf(then(r.played))] : [inForm(met), metJoined([...inForm(asThisKit(page?.met ?? [], page?.seeds ?? [], replayed)).filter((m) => met.some((x) => x.kit === m.kit)), ...inForm(metOf(fresh))])];
  const own = inForm(met).find((m) => m.who === "strongest") ?? inForm(met)[0];
  const signs = own === undefined ? null : signsOf(own, metThen.find((m) => !drew && m.who === own.who) ?? page?.met?.find((m) => m.who === own.who) ?? null);
  const known = r.before?.known ?? null;
  const was = known ?? (r.before === null || (before.length === 0 && since === null) ? null : { commit: r.before.commit, built: r.before.built, players: before, broke: brokenOf(then(r.played), then(r.failed)).reduce((s, b) => s + b.runs, 0), drawn: drew ? facts("drawn") : null });
  const partName = r.partName ?? ((id: string): string => id);
  const twin = page === null || drew ? null : alike(plain, joined([...kept, ...replayed]), true);
  const decks = deckFacts(its, quick, twin?.same === true ? page?.seeds : []);
  const older = r.kit === undefined ? 0 : rows.filter((p) => p.row.kit !== r.kit).length;
  const now: Facts = {
    v: 2,
    same: null,
    ...{ game: r.game, title: r.title, commit: r.commit, built: r.built, read: r.read, minutes: r.minutes },
    runs: rows.length,
    kit: kitOf(its),
    ...(older === 0 ? {} : { older }),
    pilot: r.pilot,
    players,
    seeds: plain,
    met,
    fights: fightsOf(metNow, metThen, r.before?.cases ? new Set(r.before.cases) : null),
    signs,
    names: signs === null ? {} : Object.fromEntries([...signs.most.map((id) => [id, r.cardName(id)]), ...signs.parts.map((x) => [x.id, partName(x.id)])]),
    without: rows.length === 0 ? [] : r.refused.map((x) => x.who),
    before: was === null ? null : { ...was, since, judged: r.before?.judged ?? [], ...(r.before?.between ? { between: r.before.between } : {}) },
    broken: [...(rows.length > 0 ? [] : r.refused).map((x): Broken => ({ how: "refused", runs: 0, who: x.who, fight: null, act: null, seed: null, why: plainWhy(x.why) })), ...brokenOf(its, failed)],
    picks: picksOf(its, quick),
    blind: blindOf(its, r.paid),
    kinds: r.kinds,
    stated: r.stated,
    decks: decks === null ? null : { ...decks, kinds: r.kinds.length },
    held: r.kinds.length > 1 || base === undefined ? null : heldFacts(base, of("plain", base), r.cardName),
    cards: cardFacts(its, r.cardName),
  };
  return twin?.same === true ? standing(now, page!, twin.runs) : keeping(now, r.last ?? null);
}

/** The fewest runs of each kind of deck, and of each side of a card, that are worth a word. */
const ENOUGH = { deck: 12, card: 4 } as const;
/** The kinds of deck that were played often enough to be told of. Null: fewer than two were. */
export const enoughDecks = (d: Decks | null): Decks | null => {
  const tried = (d?.tried ?? []).filter((t) => t.runs >= ENOUGH.deck);
  return d === null || tried.length < 2 ? null : { ...d, tried };
};
export const enoughCards = (c: Cards | null): Cards | null => {
  const tried = (c?.tried ?? []).filter((x) => Math.min(x.always.runs, x.never.runs) >= ENOUGH.card);
  return c === null || tried.length === 0 ? null : { ...c, tried };
};

/** What was found of the build before, for one that plays as it does: all of it, and what this reading found beside. */
function standing(now: Facts, page: Facts, runs: number): Facts {
  const { decks: _asked, ...kept } = page.kept ?? {};
  const anew = enoughDecks(now.decks) !== null;
  return {
    ...page,
    ...{ commit: now.commit, built: now.built, read: now.read, minutes: page.minutes + now.minutes, runs: page.runs + now.runs, kinds: now.kinds, stated: now.stated },
    ...{ seeds: joined([...(page.seeds ?? []), ...(now.seeds ?? [])]), decks: anew ? now.decks : page.decks, kept: anew ? kept : (page.kept ?? {}) },
    broken: [...page.broken, ...(page.same?.broken ?? [])],
    same: { commit: page.same?.commit ?? page.commit, built: page.same?.built ?? page.built, runs, decks: anew, broken: now.broken },
  };
}

/** This build's facts, and under the questions it had no time to ask, what the page before says to them. */
function keeping(now: Facts, page: Facts | null): Facts {
  if (page === null || page.v !== 2 || page.commit === now.commit) return now;
  const told: Readonly<Record<Kept, (f: Facts) => boolean>> = {
    decks: (f) => enoughDecks(f.decks) !== null,
    picks: (f) => f.picks !== null,
    blind: (f) => f.blind !== null,
    cards: (f) => (enoughCards(f.cards)?.tried ?? []).some((c) => sureOf(c.p) !== "close"),
  };
  const old = (Object.keys(told) as Kept[]).filter((q) => (q === "cards" ? enoughCards(now.cards) === null : !told[q](now)) && told[q](page));
  return { ...now, ...Object.fromEntries(old.map((q) => [q, page[q]])), kept: Object.fromEntries(old.map((q) => [q, { ...(page.kept?.[q] ?? { commit: page.commit, built: page.built }), ...(kitsIn(page.kit) === kitsIn(now.kit) ? {} : { older: true as const }) }])) };
}

/** The kits these runs count as. */
export const kitOf = (played: readonly Played[]): string => [...new Set(played.map(kitIn))].sort().join("+");

/** What a build's own reading says of it, for the reading of the next; null where other players made it, or too few runs. */
export function knownFrom(last: Facts, by: { readonly kit: string; readonly quick: boolean }, least: number): Before | null {
  const same = last.v === 2 && last.kit === by.kit && (last.pilot?.quick ?? false) === by.quick;
  return same && last.players.length > 0 && last.players.every((p) => p.runs >= least) ? { commit: last.commit, built: last.built, players: last.players, broke: last.broken.reduce((s, b) => s + b.runs, 0), drawn: null } : null;
}

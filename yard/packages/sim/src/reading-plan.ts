// Which runs a reading plays, and in what order (reading.ts says what each kind of run is for). Pure: bin/reading.ts asks
// for the next few runs each time a processor is free, and says how much of its time is gone.
//
// Every slice of the time buys whole sets of runs, so a reading that is given ten minutes says the same things as one
// given forty, less surely.

import type { CardDef, Game } from "@yard/core";
import type { KitRow } from "./kit-row.ts";
import type { Arm, BySeed, DeckKind, Pilot, Played, Who } from "./reading.ts";
import { bestDeck, came, candidates, deckFacts, hints } from "./reading.ts";
import { ALIKE } from "./reading-since.ts";
import { mixString } from "./model.ts";
import { linesOf } from "./run-policy.ts";

/** A few runs of one arm, played by one process. `file` names them. */
export type Chunk = { readonly file: string; readonly arm: Arm; readonly seeds: "dev" | "confirm"; readonly from: number; readonly runs: number };

/** How a reading's time is shared, and where each part has enough. */
export const SHAPE = {
  /**
   * The strongest player and its quick form are tried on this many seeds; by this share of the time the choice between
   * them is made on what there is.
   */
  trial: 16,
  trialUntil: 0.2,
  /** The share of the time by which the plain runs are done, and the drawn ones; the rest is the set runs'. */
  plainUntil: 0.4,
  drawnUntil: 0.75,
  /**
   * However much time is gone, so many come first of each in turn: each player's runs of this build and of the one before,
   * each kind of deck there is time for, and the kind that did best once more on other seeds.
   */
  first: 20,
  /** Then these and the kinds of deck go up together to so many, the one behind next. */
  plainLeast: 40,
  /** Runs of each player on the build before. */
  beforeEach: 80,
  /** Runs of each kind of deck, forced, at the most. */
  deckEach: 80,
  /** A kind of deck is begun only where there is time to bring it, and those begun before it, to so many: fewer tell nothing of it. */
  deckLeast: 15,
  deckUntil: 0.55,
  /** Runs enough: 200 leave 7 in 100 either way. */
  plainEach: 200,
  drawn: 1000,
  set: 6000,
  /** The chance that a drawn run takes a card at all. */
  take: 0.75,
  /** Cards tried of the best looking, and of the worst: 8 in all is the most that 16 mixes keep apart. */
  each: 4,
  /** Seconds of play in one chunk, about. */
  chunkSeconds: 45,
  chunkRuns: 20,
  /** Runs of the kind of deck that did best, once more, from this far into the seeds: past any a kind was picked on. */
  again: 40,
  againFrom: 80,
  /** Fewer at once of a kind of deck, so that a reading cut short has as many of each. */
  deckChunk: 10,
  /** Where in its pool each kind of run starts: the set runs' seeds are nobody else's. */
  setFrom: 2000,
} as const;

// ---- kinds of deck -------------------------------------------------------------------------------------------------

/** The fewest cards that make a kind of deck. */
const LEAST = 4;
const OFFERED: readonly string[] = ["common", "uncommon", "rare"];

/** The fewest of the names one field must hold to be the field that files the cards. */
const FILES = 0.5;

/**
 * The kinds of deck of a build that does not state them (`Game.deckKinds`): those its builders name (`names`, from its
 * plan), each with its cards. A card's data says which it belongs to in a field of the game's own; the field is found by
 * what it holds: the one that holds the most of the names. Where no field holds half of them, a card that mentions a
 * name anywhere in its data belongs to it. A game with no names of its own has those its cards are filed under
 * (`archetype`), or the files its cards are written in (`files`: each file's name and its cards), or none: null.
 */
export function deckKinds(game: Game, names: readonly string[], files: readonly DeckKind[] = []): { readonly kinds: readonly DeckKind[]; readonly unmarked: readonly string[] } | null {
  const pool = (Object.values(game.content.cards) as CardDef[]).flatMap((c) => (c.type !== "junk" && OFFERED.includes(c.rarity) ? [c] : []));
  if (names.length === 0) {
    const some = (ks: readonly DeckKind[]): DeckKind[] => ks.map((k) => ({ name: k.name, cards: pool.map((c) => c.id as string).filter((id) => k.cards.includes(id)) })).filter((k) => k.cards.length >= LEAST);
    const filed = some([...linesOf(game).keys()].map((name) => ({ name, cards: pool.filter((c) => c.archetype === name).map((c) => c.id as string) })));
    // One file with most of the cards is the whole pack, not a kind.
    const kinds = filed.length > 0 ? filed : some(files).filter((k) => k.cards.length <= pool.length / 2);
    return kinds.length === 0 ? null : { kinds, unmarked: [] };
  }
  type Field = Map<string, Set<string>>;
  const fields = new Map<string, Field>();
  const note = (field: string, name: string, card: string): void => {
    const f = fields.get(field) ?? new Map<string, Set<string>>();
    fields.set(field, f);
    f.set(name, (f.get(name) ?? new Set()).add(card));
  };
  const walk = (v: unknown, field: string, card: string): void => {
    if (typeof v === "string") return names.includes(v) ? note(field, v, card) : undefined;
    if (typeof v !== "object" || v === null) return;
    for (const [k, x] of Object.entries(v)) {
      if (names.includes(k)) note(`${field}:`, k, card);
      walk(x, Array.isArray(v) ? field : `${field}.${k}`, card);
    }
  };
  for (const c of pool) for (const [k, v] of Object.entries(c)) if (k !== "id" && k !== "name") walk(v, k, c.id);
  const size = (f: Field): number => [...f.values()].filter((s) => s.size >= LEAST).length;
  // Of two that hold as many names, the one that says the name before the one that has it as a key.
  const [field, best] = [...fields].sort(([a, x], [b, y]) => size(y) - size(x) || Number(a.endsWith(":")) - Number(b.endsWith(":")))[0] ?? ["", new Map() as Field];
  const marked = field !== "" && size(best) >= FILES * names.length;
  const cardsOf = (name: string): string[] => {
    const its = marked ? [best.get(name)] : [...fields.values()].map((f) => f.get(name));
    return pool.map((c) => c.id as string).filter((id) => its.some((s) => s?.has(id)));
  };
  const all = names.map((name) => ({ name, cards: cardsOf(name) }));
  return { kinds: all.filter((k) => k.cards.length >= LEAST), unmarked: all.filter((k) => k.cards.length < LEAST).map((k) => k.name) };
}

/**
 * The kinds in the order they are begun. Where a game is slow and has many, a reading has time for some of them, so which
 * come first goes by the build's commit: the readings of one build after another do not all try the same few.
 */
export function inTurn(kinds: readonly DeckKind[], commit: string): readonly DeckKind[] {
  const from = kinds.length === 0 ? 0 : mixString(commit) % kinds.length;
  return [...kinds.slice(from), ...kinds.slice(0, from)];
}

// ---- always and never ----------------------------------------------------------------------------------------------

const odd = (x: number): boolean => x.toString(2).replaceAll("0", "").length % 2 === 1;

/** Eight columns of the 16-row table that no two others add up to, so two cards together are not read as a third alone. */
const COLUMNS = Array.from({ length: 16 }, (_, i) => i).filter(odd);

/**
 * Sixteen ways of telling a player "always take" or "never take" each of up to eight cards. Each card is told always in
 * half of them, whatever is told of any other. Each two that follow one another are opposites, so a table broken off
 * half way is balanced too.
 */
export function mixes(cards: readonly string[]): { readonly always: readonly string[]; readonly never: readonly string[] }[] {
  if (cards.length > COLUMNS.length) throw new Error(`${cards.length} cards: 16 mixes keep ${COLUMNS.length} apart at most`);
  const rows = Array.from({ length: 8 }, (_, i) => [i, 15 ^ i]).flat();
  return rows.map((r) => {
    const always = cards.filter((_, i) => odd(r & COLUMNS[i]!));
    return { always, never: cards.filter((c) => !always.includes(c)) };
  });
}

// ---- the order of play ---------------------------------------------------------------------------------------------

/** What the set runs try, settled once as they start: who plays them, which cards, and how many runs a chunk. */
export type Design = { readonly who: Who; readonly cards: readonly string[]; readonly size: number };

export type Ask = {
  /** The players this build can make. */
  readonly whos: readonly Who[];
  readonly kinds: readonly DeckKind[];
  /** Every chunk handed out so far, finished or not. */
  readonly given: readonly Chunk[];
  readonly played: readonly Played[];
  /** The choice between the strongest player and its quick form (reading.ts `pilotOf`), once it is made. */
  readonly pilot: Pilot | null;
  readonly design: Design | null;
  /**
   * Whether this build is the same game as the one before. "ask": to be found out first, by the strongest player in its
   * quick form or not; `both`: the old build's page kept no runs, so it is played too. "same": it is, so that one's page
   * stands and only the kinds of deck are left to play. "no": it is another, or there is no page.
   */
  readonly alike: { readonly is: "ask"; readonly quick: boolean; readonly both: boolean } | { readonly is: "same" } | { readonly is: "no" };
  /** The build before this one is to be played too: there is one, and what is known of it is not enough. */
  readonly before: boolean;
  /** How many of that build's runs by a player in a form are there already, from its own page. They began at the first seed. None, until some played again show that those of an older kit count too. */
  readonly known: (who: Who, quick: boolean) => number;
  /** Where the page of the build before stands: the runs of the player's own choice of deck that it kept. */
  readonly own?: readonly BySeed[];
  /** Where `before`: the two are to be compared with cards drawn at random, since what the player holds the cards worth changed between them. */
  readonly byDrawn: boolean;
  /** The share of the time that is gone. */
  readonly gone: number;
  /** How many runs more end in the time that is left, about, on all the slots there are. Missing: any number. */
  readonly fits?: number;
};

/** Minutes after which a run is given up at the most, and at the least. */
const LONGEST = 15;
export const SHORTEST = 5;
/**
 * After how many minutes a run is given up: three times the slowest of its kind so far, that none is given up for being a
 * long one, but no more than a fifth of the reading's time, or one that never ends holds its slot for half of it.
 * `seconds`: what the runs of its kind took.
 */
export function patience(seconds: readonly number[], minutes: number): number {
  const most = Math.max(SHORTEST, Math.min(LONGEST, Math.floor(minutes / 5)));
  return seconds.length < 5 ? most : Math.max(SHORTEST, Math.min(most, Math.ceil((3 * Math.max(...seconds)) / 60)));
}

/** The player whose wins are nearest half its runs: where nearly all are won, or nearly none, a card's doing hardly shows. */
export function nearestHalf(whos: readonly Who[], played: readonly Played[], quick: boolean): Who {
  const off = (w: Who): number => {
    const c = came(played.filter((p) => p.arm.arm === "plain" && p.arm.who === w && p.arm.quick === quick).map((p) => p.row));
    return c.runs === 0 ? 1 : Math.abs(c.won / c.runs - 0.5);
  };
  return [...whos].sort((a, b) => off(a) - off(b))[0]!;
}

export function design(a: Pick<Ask, "whos" | "played" | "pilot">): Design {
  const { best, worst } = candidates(hints(a.played), SHAPE.each);
  const drawn = a.played.filter((p) => p.arm.arm === "drawn");
  return { who: drawn[0]?.arm.who ?? nearestHalf(a.whos, a.played, a.pilot?.quick ?? false), cards: [...best, ...worst], size: chunkSize(drawn.map((p) => p.row)) };
}

/** Runs that take about `chunkSeconds` together, by what the runs so far took; one, where none is known. */
function chunkSize(rows: readonly KitRow[]): number {
  if (rows.length === 0) return 1;
  const each = rows.reduce((s, r) => s + r.seconds, 0) / rows.length;
  return Math.max(1, Math.min(SHAPE.chunkRuns, Math.round(SHAPE.chunkSeconds / Math.max(0.01, each))));
}

/**
 * The next runs to play. "pilot" and "design": the choice of the player, or what the set runs try, is due and nobody has
 * made it. Null: all is played.
 */
export function next(a: Ask): Chunk | "pilot" | "design" | null {
  if (a.whos.length === 0) return null;
  const given = (arm: Arm["arm"], who?: Who, quick?: boolean): Chunk[] => a.given.filter((c) => c.arm.arm === arm && (who === undefined || c.arm.who === who) && (quick === undefined || c.arm.quick === quick));
  const count = (cs: readonly Chunk[]): number => cs.reduce((s, c) => s + c.runs, 0);
  const rows = (arm: Arm["arm"], who?: Who, quick?: boolean): KitRow[] => a.played.filter((p) => p.arm.arm === arm && (who === undefined || p.arm.who === who) && (quick === undefined || p.arm.quick === quick)).map((p) => p.row);
  /** The seeds that are covered, from the first on: those of the build before by its page too. */
  const asIs = (arm: "plain" | "before", who: Who, quick: boolean): number => Math.max(arm === "before" ? a.known(who, quick) : 0, ...given(arm, who, quick).map((c) => c.from + c.runs));
  const asItIs = (arm: "plain" | "before", who: Who, quick: boolean, most: number): Chunk => {
    const from = asIs(arm, who, quick);
    const like = [...rows("plain", who, quick), ...rows("before", who, quick)];
    return { file: `${arm}-${who}${quick ? "-quick" : ""}-${from}`, arm: { arm, who, quick }, seeds: "confirm", from, runs: Math.max(1, Math.min(most - from, chunkSize(like))) };
  };
  const least = <T>(xs: readonly T[], size: (x: T) => number): T => [...xs].sort((x, y) => size(x) - size(y))[0]!;

  const thenDrawn = given("before").filter((c) => c.arm.arm === "before" && c.arm.take !== undefined);
  const drawing = (arm: "drawn" | "before", quick: boolean, most: number): Chunk => {
    const who = [...given("drawn"), ...thenDrawn][0]?.arm.who ?? nearestHalf(a.whos, a.played, quick);
    const from = count(arm === "drawn" ? given("drawn") : thenDrawn);
    const like = rows("drawn");
    return { file: `${arm === "before" ? "before-" : ""}drawn-${from}`, arm: { arm, who, quick, take: SHAPE.take }, seeds: "dev", from, runs: Math.min(most - from, chunkSize(like.length > 0 ? like : rows("plain", who, quick))) };
  };

  if (a.alike.is === "ask") {
    const { quick, both } = a.alike;
    const arm = least(both ? (["before", "plain"] as const) : (["plain"] as const), (x) => count(given(x, "strongest", quick)));
    if (count(given(arm, "strongest", quick)) < ALIKE.runs) return asItIs(arm, "strongest", quick, ALIKE.runs);
  }
  if (a.pilot === null) {
    // Once enough of the slow ones are out, the processors that wait for them play quick ones, which will be of use if kept.
    const quick = count(given("plain", "strongest", false)) >= SHAPE.trial || least([false, true], (q) => count(given("plain", "strongest", q)));
    const tried = Math.min(rows("plain", "strongest", false).length, rows("plain", "strongest", true).length);
    if (a.whos.includes("strongest") && tried < SHAPE.trial && a.gone < SHAPE.trialUntil) return asItIs("plain", "strongest", quick, Infinity);
    return "pilot";
  }
  const { quick } = a.pilot;

  type Part = { readonly has: number; readonly most: number; readonly until: number; readonly chunk: () => Chunk };
  const its = (arm: "plain" | "before", most: number): Part[] => a.whos.map((w) => ({ has: asIs(arm, w, quick), most, until: SHAPE.plainUntil, chunk: () => asItIs(arm, w, quick, most) }));
  const [now, then] = [count(given("drawn")), count(thenDrawn)];
  const before: Part[] = !a.before
    ? []
    : !a.byDrawn
      ? its("before", SHAPE.beforeEach)
      : (["before", "drawn"] as const).map((arm) => ({ has: arm === "drawn" ? now : then, most: SHAPE.beforeEach, until: SHAPE.plainUntil, chunk: () => drawing(arm, quick, SHAPE.beforeEach) }));
  const who = a.whos[0]!;
  const kinds = (a.kinds.length > 1 ? a.kinds : []).map((k): Part => {
    const from = count(given("deck").filter((c) => c.arm.arm === "deck" && c.arm.deck === k.name && !c.arm.again));
    const like = rows("deck").length > 0 ? rows("deck") : rows("plain", who, quick);
    return { has: from, most: SHAPE.deckEach, until: SHAPE.deckUntil, chunk: () => ({ file: `deck-${k.name.replace(/\W+/g, "-")}-${from}`, arm: { arm: "deck", who, quick, deck: k.name }, seeds: "confirm", from, runs: Math.min(SHAPE.deckEach - from, SHAPE.deckChunk, chunkSize(like)) }) };
  });
  const plain = its("plain", SHAPE.plainEach);
  /** The best of them once more, as soon as there is one to name: it stays that one, and no other kind is begun. */
  const once = given("deck").flatMap((c) => (c.arm.arm === "deck" && c.arm.again ? [c] : []));
  const begun = kinds.filter((k) => k.has > 0);
  const toCome = begun.reduce((s, k) => s + Math.max(0, SHAPE.deckLeast - k.has), 0);
  // One kind alone could be set beside no other, so the first is begun where there is time for two.
  const room = once.length === 0 && toCome + SHAPE.deckLeast * (begun.length === 0 ? 2 : 1) <= (a.fits ?? Infinity);
  const kindsNow = [...begun, ...(room ? kinds.filter((k) => k.has === 0).slice(0, 1) : [])];
  const best = once[0]?.arm.arm === "deck" ? once[0].arm.deck : kindsNow.length > 1 && kindsNow.every((k) => k.has >= SHAPE.first) ? bestDeck(deckFacts(a.played, quick, a.own), kindsNow.length) : null;
  const from = count(once);
  const again: Part[] = best === null ? [] : [{ has: from, most: SHAPE.again, until: 1, chunk: () => ({ file: `deck-again-${from}`, arm: { arm: "deck", who, quick, deck: best, again: true }, seeds: "confirm", from: SHAPE.againFrom + from, runs: Math.min(SHAPE.again - from, SHAPE.deckChunk, chunkSize(rows("deck"))) }) }];
  /** Until the best is known no kind gets more: a reading that ends there has runs to name it by and none to say what it wins. */
  const more = best === null ? [] : [...kindsNow, ...again];
  const behind = (ps: readonly Part[], enough: number): Part | undefined => ps.filter((p) => p.has < Math.min(enough, p.most)).sort((x, y) => x.has - y.has)[0];

  if (a.design === null && (a.byDrawn || given("drawn").length === 0)) {
    if (a.alike.is === "same") return (behind(kindsNow, SHAPE.first) ?? behind(again, SHAPE.first) ?? behind([...kindsNow, ...again], SHAPE.plainLeast))?.chunk() ?? null;
    const next =
      behind(plain, SHAPE.first) ??
      behind(before, SHAPE.first) ??
      behind(kindsNow, SHAPE.first) ??
      behind(again, SHAPE.first) ??
      // As many of each, however little the time: the next chunk takes the one behind.
      behind([...plain, ...before, ...more], SHAPE.plainLeast) ??
      behind([...before, ...plain, ...kindsNow, ...again].filter((p) => a.gone < p.until), SHAPE.plainEach);
    if (next !== undefined) return next.chunk();
  }

  const drawn = count(given("drawn"));
  if (a.design === null && drawn < SHAPE.drawn && (a.gone < SHAPE.drawnUntil || drawn === 0)) return drawing("drawn", quick, SHAPE.drawn);

  if (a.design === null) return "design";
  const { cards, size } = a.design;
  const set = given("set").length;
  // Where too little was drawn to name a card, the time that is left goes to whatever has the fewest runs.
  if (cards.length === 0) return behind([...plain, ...before, ...kindsNow, ...again], Infinity)?.chunk() ?? null;
  if (set * size >= SHAPE.set) return null;
  // Two mixes that follow one another are opposites, and are played on the same seeds.
  const table = mixes(cards);
  return { file: `set-${set}`, arm: { arm: "set", who: a.design.who, quick, ...table[set % table.length]! }, seeds: "confirm", from: SHAPE.setFrom + (set >> 1) * size, runs: size };
}

/**
 * How many of `runs` more runs, one after the other, end in the time that is left, by how long each took so far. Runs cut
 * by the clock would be the long ones, and leaving those out makes the count of wins wrong, so the last of them has the time
 * of the longest there was, and half as much again while few are known.
 */
export function fitting(runs: number, left: number, took: readonly number[]): number {
  const longest = Math.max(...took) * (took.length < SHAPE.first ? 1.5 : 1);
  if (left < longest) return 0;
  return Math.min(runs, 1 + Math.floor(((left - longest) * took.length) / took.reduce((s, x) => s + x, 0)));
}

// ---- how the runner is asked ---------------------------------------------------------------------------------------

/** What makes a player its quick form: its own search in a fight, and no playing ahead between fights. */
const QUICK = ["--bot", "t2"] as const;

/** A kind of deck forced: its cards, and those of the other kinds that are not its own too. */
export function forced(kinds: readonly DeckKind[], deck: string): readonly [readonly string[], readonly string[]] {
  const its = kinds.find((k) => k.name === deck)?.cards ?? [];
  return [its, [...new Set(kinds.flatMap((k) => k.cards))].filter((c) => !its.includes(c))];
}

/**
 * The runner's flags for an arm (bin/play-build.ts). The habits pass over some rewards by themselves; where a card is
 * drawn or set, that would stand in for the draw, so there the player has them all but that one. Every run goes its
 * player's own way: a route is taken up for one form of the player on one build, and the runs of a reading are set beside
 * one another and beside the build before.
 */
export function flagsOf(arm: Arm, kinds: readonly DeckKind[]): string[] {
  const player = (name: string, ...more: string[]): string[] => ["--player", [name, ...(arm.quick ? QUICK : []), ...more].join(" "), "--route", "own"];
  if (arm.arm === "plain" || (arm.arm === "before" && arm.take === undefined)) return player(arm.who);
  const habits = arm.who === "habits" ? ["--habits", "full-pass"] : [];
  if (arm.arm === "drawn" || arm.arm === "before") return [...player("strongest"), ...habits, "--draft", `random:${arm.take}`];
  const [always, never] = arm.arm === "deck" ? forced(kinds, arm.deck) : [arm.always, arm.never];
  return [...player("strongest", ...always.map((c) => `--prefer ${c}`), ...never.map((c) => `--omit ${c}`)), ...habits];
}

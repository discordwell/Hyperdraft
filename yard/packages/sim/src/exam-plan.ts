// What an exam plays (exam.ts says what it finds out): the commands, in the order that answers the most first. A plan is
// bare: builds, seeds and lists of card ids. It names no person and holds nothing of how a run of theirs went, so it may
// be played on any machine (bin/exam.ts --play).

import { createHash } from "node:crypto";
import type { PersonRun, WonDeck } from "./exam.ts";
import { deckOf, rivals } from "./exam.ts";
import { TAKE } from "./find-cards.ts";
import type { KnownCards } from "./known-cards.ts";
import { groupBy } from "./reading.ts";
import { seedsOf } from "./seeds.ts";

/** Where a run starts: the first line of a run log with nothing else in it, as `play-build.ts --starts` reads it. */
export type BareStart = { readonly t: "head"; readonly game: string; readonly runId: string; readonly setup: { readonly seed: number; readonly difficulty: string; readonly coldOpen?: string; readonly tuning?: string } };

/** One command of play-build.ts. */
export type Job = {
  /** "<game>.<build>.<difficulty>.<arm>": the file its rows go to. Two jobs may share one. */
  readonly rows: string;
  readonly game: string;
  readonly commit: string;
  /** "drawn": runs of a cheap player whose cards are drawn at random, and from them the table of what cards are worth. */
  readonly what: "runs" | "drawn";
  readonly player: string;
  /** Folder of starts, and how many times each is played. */
  readonly starts: string;
  readonly salts: number;
  readonly difficulty: string;
  /** File of what cards are worth, laid on the player. */
  readonly cards?: string;
  /** `cards` is not made yet: it is to be the one of these files whose runs won the most, on the starts of `tried`. */
  readonly best?: { readonly of: readonly string[]; readonly tried: string };
  readonly draft?: string;
};

export type Plan = {
  readonly jobs: readonly Job[];
  /** By folder name. */
  readonly starts: Readonly<Record<string, readonly BareStart[]>>;
  /** By file name. */
  readonly cards: Readonly<Record<string, KnownCards>>;
  /** What the kind of deck is called whose list a file is. */
  readonly kinds: Readonly<Record<string, string>>;
};

/** A run a person played, with the start it began from in full. */
export type Sat = PersonRun & { readonly seed: number; readonly opening: string; readonly tuning: string | null; /** The build's name for its own content (known-cards.ts). */ readonly content: string; /** How many acts a run of the build has. */ readonly acts: number };

/** Fewer starts than this are too few to look for a deck on: seeds of the test pool are added. */
export const STARTS = 10;

/** The most times a start is played where no deck is looked for. */
export const ROLLS = 4;

/** Cards drawn at random at each reward, as the runs that find the cards' worths are played (find-cards.ts). */
const draft = `random:${TAKE}`;

/** A table of cards costs some 400 runs, so one is made for a build a person played this often, and for a game's most played build. */
export const TABLE = 5;

const short = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 10);
export const startId = (s: { readonly game: string; readonly commit: string; readonly seed: number; readonly difficulty: string }): string => `s-${short([s.game, s.commit, s.seed, s.difficulty].join("|"))}`;

/** The players the exam knows by a word of its own; any other is asked of play-build.ts as it stands. */
export const TOLD = "told";
/** The strongest, held to the one of the game's own kinds of deck (core `Game.deckKinds`) that wins the most. */
export const KIND = "kind";
const MADE = [TOLD, KIND];

/**
 * How many runs each kind of deck is tried in, and from where in the test pool: on seeds that no other run of the exam
 * has. The best of several is partly the luckiest of them, so what it won there is not what it is judged by.
 */
export const TRY = { runs: 20, from: 6000 } as const;

/** A kind of deck of a game, of the cards that a build has. */
export type Kind = { readonly id: string; readonly name: string; readonly cards: readonly string[] };
export const armOf = (player: string): string => (player === "strongest" ? "plain" : player.replace(/^strongest /, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, ""));

/** What a player held to a kind of deck is told: its cards before any other, the other kinds' never. No runs say so. */
function kindList(kind: Kind, kinds: readonly Kind[], content: string): KnownCards {
  const others = kinds.flatMap((k) => k.cards).filter((id) => !kind.cards.includes(id));
  return { v: 1, game: content, runs: 0, none: 0, worth: Object.fromEntries([...kind.cards.map((id) => [id, 1] as const), ...others.map((id) => [id, -1] as const)]) };
}

const fileOf = (list: KnownCards): string => `c-${short(JSON.stringify(list))}.json`;

/** What a player set on a deck is told: the person's cards by weight, their rivals never, and the rest as it likes. */
function listOf(deck: WonDeck, its: readonly string[], content: string): KnownCards {
  const worth = [...[...deck.cards].map(([id, c]) => [id, Math.max(0.01, Math.round(c.weight * 100) / 100)] as const), ...its.map((id) => [id, -1] as const)];
  return { v: 1, game: content, runs: 0, none: 0, worth: Object.fromEntries(worth) };
}

export type Asked = {
  readonly players: readonly string[];
  /** Runs of each player on a build, about. */
  readonly deckRuns: number;
  /** By build, "<game>|<commit>": the game's kinds of deck. */
  readonly kinds?: Readonly<Record<string, readonly Kind[]>>;
};

export function planOf(sat: readonly Sat[], { players, deckRuns, kinds: allKinds = {} }: Asked): Plan {
  const starts: Record<string, readonly BareStart[]> = {};
  const cards: Record<string, KnownCards> = {};
  const named: Record<string, string> = {};
  const jobs: Job[] = [];
  const bare = (s: Pick<Sat, "game" | "commit" | "seed" | "difficulty" | "tuning"> & { readonly opening?: string }): BareStart => ({
    t: "head",
    game: s.game,
    runId: startId(s),
    setup: { seed: s.seed, difficulty: s.difficulty, ...(s.opening === undefined ? {} : { coldOpen: s.opening }), ...(s.tuning === null ? {} : { tuning: s.tuning }) },
  });
  for (const ofGame of groupBy(sat, (s) => s.game).values()) {
    // The builds a person played most say the most.
    const builds = [...groupBy(ofGame, (s) => `${s.game}.${s.commit.slice(0, 8)}.${s.difficulty}`)].sort(([, a], [, b]) => b.length - a.length);
    const first: Job[] = [];
    const then: Job[] = [];
    for (const [i, [build, runs]] of builds.entries()) {
      const { game, commit, difficulty, tuning, content } = runs[0]!;
      const decks = runs.flatMap((r) => (r.won ? (deckOf(r) ?? []) : []));
      const own = runs.map(bare).sort((a, b) => a.runId.localeCompare(b.runId));
      const have = new Set(own.map((s) => s.setup.seed));
      const fill = decks.length === 0 ? [] : seedsOf("dev", STARTS).filter((seed) => !have.has(seed)).slice(0, Math.max(0, STARTS - own.length)).map((seed) => bare({ game, commit, seed, difficulty, tuning }));
      const all = [...own, ...fill];
      // Where only the wins are to be counted, a person's one or two runs are not made more by playing their starts forty times.
      const salts = Math.min(decks.length === 0 ? ROLLS : Infinity, Math.max(1, Math.round(deckRuns / all.length)));
      starts[`${build}.own`] = own;
      if (fill.length > 0) starts[`${build}.fill`] = fill;
      const job = (arm: string, on: string, more: Partial<Job> = {}): Job => ({ rows: `${build}.${arm}`, game, commit, what: "runs", player: "strongest", starts: `${build}.${on}`, salts, difficulty, ...more });
      const both = (arm: string, more: Partial<Job> = {}): Job[] => ["own", ...(fill.length > 0 ? ["fill"] : [])].map((on) => job(arm, on, more));
      const table = `t-${short(build)}.json`;
      const drawn = job("drawn", "own", { what: "drawn", cards: table, draft });
      const often = i === 0 || runs.length >= TABLE;
      const tabled = players.includes(TOLD) && often;
      const kinds = players.includes(KIND) && often ? (allKinds[`${game}|${commit}`] ?? []) : [];
      const tries = kinds.map((k) => {
        const list = kindList(k, kinds, content);
        cards[fileOf(list)] = list;
        named[fileOf(list)] = k.name;
        return job("kinds", "try", { cards: fileOf(list), salts: 1 });
      });
      if (tries.length > 0) starts[`${build}.try`] = seedsOf("dev", TRY.runs, TRY.from).map((seed) => bare({ game, commit, seed, difficulty, tuning }));
      const of = tries.map((t) => t.cards!);
      // Named by the lists it is the best of: where a game names its kinds otherwise, the best is to be found again.
      const best: Partial<Job> = { cards: `k-${short([build, ...of].join("|"))}.json`, best: { of, tried: `${build}.kinds` } };
      const asked = players.filter((p) => (p !== TOLD || tabled) && (p !== KIND || tries.length > 0)).map((p) => ({ p, more: p === TOLD ? { cards: table } : p === KIND ? best : { player: p } }));
      const plain = asked.filter(({ p }) => !MADE.includes(p));
      const its = rivals(runs, decks);
      const sets = decks.map((deck, i) => {
        const list = listOf(deck, its, content);
        const file = fileOf(list);
        // Dealt round the starts: no list says which start it came from, and all together the starts are the other arms'.
        starts[`${build}.set${i}`] = all.filter((_, j) => j % decks.length === i);
        cards[file] = list;
        return job("set", `set${i}`, { cards: file });
      });
      const random = decks.length === 0 ? [] : both("random", { draft });
      const once = (jobs: readonly Job[]): Job[] => jobs.map((j) => ({ ...j, salts: 1 }));
      // Every start once before any start twice: a game that is stopped half way has a little of everything.
      first.push(...once(plain.map(({ p, more }) => job(armOf(p), "own", more))));
      then.push(...once([...sets, ...random]), ...plain.map(({ p, more }) => job(armOf(p), "own", more)));
      if (tabled) then.push(drawn, job(TOLD, "own", { cards: table }));
      if (tries.length > 0) then.push(...tries, job(KIND, "own", best));
      then.push(...sets, ...random, ...(fill.length === 0 ? [] : asked.map(({ p, more }) => job(armOf(p), "fill", more))));
    }
    jobs.push(...first, ...then);
  }
  return { jobs, starts, cards, kinds: named };
}

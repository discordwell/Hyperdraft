// What an exam plays (exam.ts says what it finds out): the commands, in the order that answers the most first. A plan has
// no run of a person in it, and still it has the cards of the decks they won with and how much each was played. So it
// stays on the machine that has their runs; `toSend` is the part of it that may be played on any other.

import { createHash } from "node:crypto";
import type { PersonRun, WonDeck } from "./exam.ts";
import { deckOf, rivals } from "./exam.ts";
import { TAKE } from "./find-cards.ts";
import type { KnownCards } from "./known-cards.ts";
import { groupBy } from "./reading.ts";
import { seedsOf } from "./seeds.ts";

/** Where a run starts: the first line of a run log with nothing else in it, as `play-build.ts --starts` reads it. */
export type Start = { readonly t: "head"; readonly game: string; readonly runId: string; readonly setup: { readonly seed: number; readonly difficulty: string; readonly coldOpen?: string; readonly tuning?: string } };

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
  readonly starts: Readonly<Record<string, readonly Start[]>>;
  /** By file name. */
  readonly cards: Readonly<Record<string, KnownCards>>;
  /** What the kind of deck is called whose list a file is. */
  readonly kinds: Readonly<Record<string, string>>;
};

/** A run a person played, with the start it began from in full. */
export type Sat = PersonRun & {
  readonly seed: number;
  /** The first fight, where the person's profile chose another than the seed alone gives. */
  readonly opening: string | null;
  /** The game's tuning, where it was not the one a run has that names none. */
  readonly tuning: string | null;
  /** The build's name for its own content (known-cards.ts). */
  readonly content: string;
  /** How many acts a run of the build has. */
  readonly acts: number;
};

/** Fewer starts than this are too few to look for a deck on: seeds of the test pool are added. */
export const STARTS = 10;

/**
 * More seeds of the test pool, each played once by the first player and by each that is told something: a person's few
 * starts seldom differ on enough of them to say whether the telling helps (exam.ts `apart`). No table, kind of deck or
 * other run of the exam has these seeds.
 */
export const FRESH = { runs: 40, from: 100 } as const;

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
/** Whether a file of cards is a list that a plan wrote. The other files there are found by playing. */
export const isList = (file: string): boolean => file.startsWith("c-");

/** What a player set on a deck is told: the person's cards by weight, their rivals never, and the rest as it likes. */
function listOf(deck: WonDeck, its: readonly string[], content: string): KnownCards {
  const worth = [...[...deck.cards].map(([id, c]) => [id, Math.max(0.01, Math.round(c.weight * 100) / 100)] as const), ...its.map((id) => [id, -1] as const)];
  return { v: 1, game: content, runs: 0, none: 0, worth: Object.fromEntries(worth) };
}

/** The arm that is told the cards of a deck the person won with. */
const SET = "set";

/**
 * The part of a plan that may be played on any machine: no list made of a person's cards, and of the starts a build, a
 * seed and a difficulty alone. A start that needs more said, as the first fight a person's profile chose, is not in it.
 */
export function toSend(plan: Plan): Plan {
  const isBare = (s: Start): boolean => Object.keys(s.setup).every((k) => k === "seed" || k === "difficulty");
  const starts = Object.fromEntries(Object.entries(plan.starts).map(([name, its]) => [name, its.filter(isBare)] as const));
  const jobs = plan.jobs.filter((j) => armIn(j.rows) !== SET && (j.what === "drawn" || (starts[j.starts]?.length ?? 0) > 0));
  const lists = new Set(jobs.flatMap((j) => [j.cards, ...(j.best?.of ?? [])]));
  const on = new Set(jobs.map((j) => j.starts));
  return {
    jobs,
    starts: Object.fromEntries(Object.entries(starts).filter(([name]) => on.has(name))),
    cards: Object.fromEntries(Object.entries(plan.cards).filter(([file]) => lists.has(file))),
    kinds: plan.kinds,
  };
}

const armIn = (rows: string): string => rows.split(".").at(-1)!;

export type Asked = {
  readonly players: readonly string[];
  /** Runs of each player on a build, about. */
  readonly deckRuns: number;
  /** By build, "<game>|<commit>": the game's kinds of deck. */
  readonly kinds?: Readonly<Record<string, readonly Kind[]>>;
};

export function planOf(sat: readonly Sat[], { players, deckRuns, kinds: allKinds = {} }: Asked): Plan {
  const starts: Record<string, readonly Start[]> = {};
  const cards: Record<string, KnownCards> = {};
  const named: Record<string, string> = {};
  const jobs: Job[] = [];
  const bare = (s: Pick<Sat, "game" | "commit" | "seed" | "difficulty" | "tuning"> & { readonly opening?: string | null }): Start => ({
    t: "head",
    game: s.game,
    runId: startId(s),
    setup: { seed: s.seed, difficulty: s.difficulty, ...((s.opening ?? null) === null ? {} : { coldOpen: s.opening! }), ...(s.tuning === null ? {} : { tuning: s.tuning }) },
  });
  for (const ofGame of groupBy(sat, (s) => s.game).values()) {
    // The builds a person played most say the most.
    const builds = [...groupBy(ofGame, (s) => `${s.game}.${s.commit.slice(0, 8)}.${s.difficulty}`)].sort(([, a], [, b]) => b.length - a.length);
    const first: Job[] = [];
    const then: Job[] = [];
    for (const [i, [build, runs]] of builds.entries()) {
      const { game, commit, difficulty, tuning, content } = runs[0]!;
      const decks = runs.flatMap((r) => (r.won ? (deckOf(r) ?? []) : []));
      const have = new Set(runs.map((r) => r.seed));
      const pool = (n: number, from = 0): Start[] => seedsOf("dev", n, from).filter((seed) => !have.has(seed)).map((seed) => bare({ game, commit, seed, difficulty, tuning }));
      const all = [...runs.map(bare).sort((a, b) => a.runId.localeCompare(b.runId)), ...(decks.length === 0 ? [] : pool(STARTS).slice(0, Math.max(0, STARTS - runs.length)))];
      // Where only the wins are to be counted, a person's one or two runs are not made more by playing their starts forty times.
      const salts = Math.min(decks.length === 0 ? ROLLS : Infinity, Math.max(1, Math.round(deckRuns / all.length)));
      starts[`${build}.all`] = all;
      const job = (arm: string, more: Partial<Job> = {}): Job => ({ rows: `${build}.${arm}`, game, commit, what: "runs", player: "strongest", starts: `${build}.all`, salts, difficulty, ...more });
      const table = `t-${short(build)}.json`;
      const drawn = job("drawn", { what: "drawn", cards: table, draft });
      const often = i === 0 || runs.length >= TABLE;
      const tabled = players.includes(TOLD) && often;
      const kinds = players.includes(KIND) && often ? (allKinds[`${game}|${commit}`] ?? []) : [];
      const tries = kinds.map((k) => {
        const list = kindList(k, kinds, content);
        cards[fileOf(list)] = list;
        named[fileOf(list)] = k.name;
        return job("kinds", { starts: `${build}.try`, cards: fileOf(list), salts: 1 });
      });
      if (tries.length > 0) starts[`${build}.try`] = pool(TRY.runs, TRY.from);
      const of = tries.map((t) => t.cards!);
      // Named by the lists it is the best of: where a game names its kinds otherwise, the best is to be found again.
      const best: Partial<Job> = { cards: `k-${short([build, ...of].join("|"))}.json`, best: { of, tried: `${build}.kinds` } };
      const asked = players.filter((p) => (p !== TOLD || tabled) && (p !== KIND || tries.length > 0)).map((p) => ({ p, more: p === TOLD ? { cards: table } : p === KIND ? best : { player: p } }));
      const jobsOf = (is: (player: string) => boolean): Job[] => asked.filter(({ p }) => is(p)).map(({ p, more }) => job(armOf(p), more));
      const [plain, told, kind] = [jobsOf((p) => !MADE.includes(p)), jobsOf((p) => p === TOLD), jobsOf((p) => p === KIND)];
      const its = rivals(runs, decks);
      const sets = decks.map((deck, i) => {
        const list = listOf(deck, its, content);
        const file = fileOf(list);
        // Dealt round the starts: no list says which start it came from, and all together the starts are the other arms'.
        starts[`${build}.part${i}`] = all.filter((_, j) => j % decks.length === i);
        cards[file] = list;
        return job(SET, { starts: `${build}.part${i}`, cards: file });
      });
      const random = decks.length === 0 ? [] : [job("random", { draft })];
      const once = (jobs: readonly Job[]): Job[] => jobs.map((j) => ({ ...j, salts: 1 }));
      // Every start once before any start twice: a game that is stopped half way has a little of everything.
      first.push(...once(plain));
      then.push(...once([...sets, ...random]), ...plain);
      then.push(...(tabled ? [drawn] : []), ...told, ...tries, ...kind, ...sets, ...random);
      if (tabled || tries.length > 0) {
        starts[`${build}.fresh`] = pool(FRESH.runs, FRESH.from);
        then.push(...[...told, ...kind, ...plain.slice(0, 1)].map((j) => ({ ...j, starts: `${build}.fresh`, salts: 1 })));
      }
    }
    jobs.push(...first, ...then);
  }
  return { jobs, starts, cards, kinds: named };
}

// The chunk command of only-skating's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the fork's players, on a range of a seed pool.
//
//   node games/only-skating/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, core `applyOverrides`; a path that
// does not exist is refused); build the arm's population (`POPULATIONS`: whole runs, fights, fights in the routes
// measure's shape, from decks.ts); play each with its player, recording (record.ts); compute the fork's measure, LN315's
// five readings and T5's rows (measures.ts); write `{ fork, arm, seeds, n, measures }` as JSON to --out, or print it.
//
// The players (forks.json `player`): the reference player is the engine's searching player (`makeBot(game, { bot: "t2"
// })`), whose leaf adds both modules' value and whose run policy answers the gods' offer as the menu orders it (the
// first listed until none, Walk on among them); the lookahead (`bot: "p4"`) answers it by its rollouts, fork offer's
// second pass (LN345). Both draft by the harness's selective drafter where the census's lift table is found (`--lift`,
// else `<runs>/<game>/lab/lift.json` beside the job's chunks), read on any content (an arm changes the content's hash);
// with none, by the run policy, and the result says which.
//
// Every arm plays whole runs as it stands (tag "run"), so LN315's five readings and T5's rows are read on every arm on
// the same seeds; the parties' reading (the matched neutral foe, synthesis 15.5) on the first `PARTY_SEEDS` of them (on
// all of fork ride-pays's). A fork whose measure asks for an offer other than the arm's plays its runs again under it
// ("offer-<arm>").
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers it)
// and plays on that many threads, the units dealt to them in turn; each unit's record is its own, so the result does not
// depend on the count.
// Seeds are paired: a run's seed is the pool's; a fight's is keyed by the pool's seed, the fight and the deck's size;
// never by the arm or the player, so every arm meets the same shuffles.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, Json } from "../../../packages/core/src/index.ts";
import { applyOverrides, contentAt } from "../../../packages/core/src/index.ts";
import type { Bot, BotSpec, DraftSpec, PoolName } from "../../../packages/sim/src/index.ts";
import { isPoolName, makeBot, mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { ROUTE_SHAPE } from "../../../packages/discover/src/routes.ts";
import { shaped } from "../../../packages/discover/src/shape.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { TARGETS } from "../../../harness/targets.ts";
import type { CardKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { DebtTuning } from "../mechanics/types.ts";
import type { DeckName, RouteName } from "./decks.ts";
import { HANDS, ROUTES, ROUTE_DECKS, deckSpec, handOf, pairOf } from "./decks.ts";
import type { MeasureCtx, Records } from "./measures.ts";
import { measuresOf } from "./measures.ts";
import type { DummyRecord, FightRecord, RunPlan, RunRecord, Seat } from "./record.ts";
import { fightStart, neutralGame, playDummy, playFight, playRun } from "./record.ts";

// ---- the forks file ---------------------------------------------------------------------------------------------------

/** An arm: content paths and their values (an arm with none plays the pack as it stands). */
export type Arm = { readonly name: string; readonly sets: Readonly<Record<string, Json>> };
export type ForkDef = { readonly id: string; readonly measure: string; readonly direction: string; readonly arms: readonly Arm[] };

export const FORKS_FILE = new URL("../bible/forks.json", import.meta.url);

function fail(why: string): never {
  throw new Error(why);
}

/** bible/forks.json read at the boundary: T5's own reading (each fork's id, measure and direction), then each fork's arms. */
export function readForks(raw: unknown): readonly ForkDef[] {
  const { forks } = forksJob(raw, "bible/forks.json");
  const list = (raw as { forks: unknown[] }).forks;
  return forks.map((f, i) => {
    const x = list[i] as Record<string, unknown>;
    const arms = Array.isArray(x["arms"]) && x["arms"].length > 0 ? (x["arms"] as unknown[]) : fail(`fork ${f.id} names no arms`);
    return {
      ...f,
      arms: arms.map((a, j): Arm => {
        const y = (typeof a === "object" && a !== null ? a : {}) as Record<string, unknown>;
        const name = typeof y["name"] === "string" && y["name"] !== "" ? y["name"] : fail(`fork ${f.id}: arm ${j + 1} has no name`);
        const sets = typeof y["sets"] === "object" && y["sets"] !== null && !Array.isArray(y["sets"]) ? (y["sets"] as Record<string, Json>) : fail(`fork ${f.id}: arm ${name} has no sets`);
        return { name, sets };
      }),
    };
  });
}

const shapeOf = (v: unknown): string => (Array.isArray(v) ? "list" : typeof v === "object" && v !== null ? "record" : "scalar");

/**
 * The game with these content paths set (core `applyOverrides`): refused, with every fault named, when a path does not
 * exist, or when a list or a record would take a value of another shape.
 */
export function applySets(game: Game, sets: Readonly<Record<string, Json>>, name: string): Game {
  const entries = Object.entries(sets);
  if (entries.length === 0) return game;
  const faults = entries.flatMap(([path, value]) => {
    const old = contentAt(game.content, path);
    if (old === undefined) return [`${path} does not exist`];
    if (shapeOf(old) !== shapeOf(value)) return [`${path} holds ${JSON.stringify(old)} and cannot take ${JSON.stringify(value)}`];
    return [];
  });
  if (faults.length > 0) throw new Error(`${name} does not apply:\n  ${faults.join("\n  ")}`);
  return applyOverrides(game, { tuning: [], content: entries.map(([path, value]) => ({ path: path.split("."), value })) });
}

/** The arm's game: the pack (or `base`) with the arm's sets. */
export const armGame = (fork: ForkDef, arm: Arm, base: Game): Game => applySets(base, arm.sets, `fork ${fork.id}, arm ${arm.name}`);

/** The arm's game played under another offer (fork letoff-when's, gift-size's and breath's measures). */
export const offerGame = (game: Game, offer: DebtTuning["offer"] | null): Game => (offer === null ? game : applySets(game, { "tuning.mech.debt.offer": offer }, `the offer ${offer}`));

/** The probe pack, loaded when a chunk plays: the forks file, its arms and its populations are read without it. */
export const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

// ---- the players ------------------------------------------------------------------------------------------------------

/** The forks' players (forks.json `player`): the searching player with the run policy, and with the lookahead (P4). */
export const PLAYERS = ["reference", "lookahead"] as const;
export type PlayerName = (typeof PLAYERS)[number];

export function specFor(player: PlayerName, draft: DraftSpec | null): BotSpec {
  const bot = player === "reference" ? "t2" : "p4";
  return draft === null ? { bot } : { bot, draft };
}

/** The lift table the selective drafter reads: `--lift`, else the run folder's beside the job's chunks (`<runs>/<game>/jobs/...` to `<runs>/<game>/lab/lift.json`). */
export function liftTableFor(out: string | undefined, lift: string | undefined): string | null {
  if (lift !== undefined) return existsSync(lift) ? resolve(lift) : fail(`--lift ${lift} does not exist`);
  if (out === undefined) return null;
  const parts = resolve(out).split(sep);
  const at = parts.lastIndexOf("jobs");
  if (at < 1) return null;
  const file = join(parts.slice(0, at).join(sep) || sep, "lab", "lift.json");
  return existsSync(file) ? file : null;
}

// ---- the units --------------------------------------------------------------------------------------------------------

type Offer = DebtTuning["offer"];

/** One thing played: a whole run; a fight from full health; a fight in the routes measure's shape. */
export type Unit =
  | { readonly kind: "run"; readonly tag: string; readonly player: PlayerName; readonly offer: Offer | null; readonly dead: boolean; readonly neutral: boolean; readonly seed: number }
  | { readonly kind: "fight"; readonly tag: string; readonly deck: DeckName; readonly player: PlayerName; readonly fight: string; readonly seed: number }
  | { readonly kind: "dummy"; readonly tag: string; readonly deck: DeckName; readonly hand: readonly CardKey[]; readonly handNo: number; readonly pool: PoolName; readonly fight: string; readonly seed: number };

export type Played = RunRecord | FightRecord | DummyRecord;

/** The routes measure's fights (`pnpm discover:routes`): every hard fight and boss. */
export const ROUTES_FIGHTS: readonly string[] = FIGHT_KEYS.filter((k) => FIGHTS[k]!.tier !== "normal");
/** Each act's fights, and Act 1's plain fights (fork ride-pays's starter). */
export const ACT_FIGHTS = (act: number): readonly string[] => FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act);
export const ACT1_PLAIN: readonly string[] = FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === 1 && FIGHTS[k]!.tier === "normal");

/** The pool's first seeds the parties' reading is made on (synthesis 15.5: 16 seeds a case). */
export const PARTY_SEEDS = 16;
/** The pool's first seeds fights from full health are played on (forks.json: "x 40 dev seeds"). */
export const FIGHT_SEEDS = 40;

/** A seed of the chunk and its place in the pool, so a population reads "the pool's first N" the same however the job is cut. */
export type Seed = { readonly seed: number; readonly at: number };

const runsOf = (seeds: readonly Seed[], tag: string, o: { readonly player?: PlayerName; readonly offer?: Offer | null; readonly dead?: boolean; readonly neutral?: (s: Seed) => boolean } = {}): Unit[] =>
  seeds.map((s): Unit => ({ kind: "run", tag, player: o.player ?? "reference", offer: o.offer ?? null, dead: o.dead ?? false, neutral: o.neutral?.(s) ?? false, seed: s.seed }));

/** The arm's base runs: every seed, the parties' reading on the pool's first `PARTY_SEEDS`. */
const base = (seeds: readonly Seed[], o: { readonly dead?: boolean; readonly neutral?: boolean } = {}): Unit[] => runsOf(seeds, "run", { dead: o.dead ?? false, neutral: (s) => o.neutral ?? s.at < PARTY_SEEDS });

/** Fights of the routes measure for a named deck: the pool's first `ROUTE_SHAPE.fights` seeds, one fight each, the fights in turn. */
const deckReads = (seeds: readonly Seed[], deck: DeckName, pool: PoolName = "dev"): Unit[] =>
  seeds.filter((s) => s.at < ROUTE_SHAPE.fights).map((s): Unit => ({ kind: "dummy", tag: deck, deck, hand: [], handNo: -1, pool, fight: ROUTES_FIGHTS[s.at % ROUTES_FIGHTS.length]!, seed: s.seed }));

/** The random hands of a route's scaler: each of `HANDS` hands on the pool's first `ROUTE_SHAPE.quick` seeds, one fight each. */
const handReads = (seeds: readonly Seed[], route: RouteName): Unit[] =>
  seeds.filter((s) => s.at < ROUTE_SHAPE.quick).flatMap((s) =>
    Array.from({ length: HANDS }, (_, h): Unit => ({ kind: "dummy", tag: `hand:${route}`, deck: "starter", hand: handOf(ROUTE_DECKS[route].scaler, h), handNo: h, pool: "dev", fight: ROUTES_FIGHTS[(s.at + h) % ROUTES_FIGHTS.length]!, seed: s.seed })),
  );

/** A route's reading three ways: the starter (the base), the partner deck, the scaler alone; and its hands where asked. */
const routeReads = (seeds: readonly Seed[], route: RouteName, hands: boolean, pool: PoolName = "dev"): Unit[] => [
  ...deckReads(seeds, "starter", pool),
  ...deckReads(seeds, route, pool),
  ...deckReads(seeds, `${route}-alone`, pool),
  ...(hands ? handReads(seeds, route) : []),
];

export type Population = {
  readonly about: string;
  /** The units of the arm on the chunk's seeds; `confirm`, the same places in the confirm pool (fork quick-line). */
  readonly units: (arm: string, seeds: readonly Seed[], confirm: readonly Seed[]) => Unit[];
};

/** Each fork's population, as forks.json words it, beside the arm's base runs. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
  "step-720": {
    about: "the starter, the 720's partner deck and its 360 alone, each on the routes measure's fights (every hard fight and boss, foes and her health times its stress) on the pool's first 48 seeds; 48 random hands of a 360 and three cards that are no scaler, each on its first 12; whole runs",
    units: (_arm, seeds) => [...routeReads(seeds, "seven-twenty", true), ...base(seeds)],
  },
  unwind: {
    about: "whole runs, three acts",
    units: (_arm, seeds) => base(seeds),
  },
  "letoff-when": {
    about: "whole runs, three acts, under the weighed offer (the arm as it stands), take-everything and never",
    units: (_arm, seeds) => [...base(seeds), ...runsOf(seeds, "offer-always", { offer: "always" }), ...runsOf(seeds, "offer-never", { offer: "never" })],
  },
  "gift-size": {
    about: "whole runs, three acts, under the weighed offer with each plain fight after a let-off played again with the freed gifts dealt dead, and under never",
    units: (_arm, seeds) => [...base(seeds, { dead: true }), ...runsOf(seeds, "offer-never", { offer: "never" })],
  },
  breath: {
    about: "whole runs, three acts, under the weighed offer and under never",
    units: (_arm, seeds) => [...base(seeds), ...runsOf(seeds, "offer-never", { offer: "never" })],
  },
  "ride-pays": {
    about: "the starter in Act 1's plain fights from full health on the pool's first 40 seeds; whole runs with every turn's end also read against the matched neutral foes",
    units: (_arm, seeds) => [
      ...seeds.filter((s) => s.at < FIGHT_SEEDS).flatMap((s) => ACT1_PLAIN.map((f): Unit => ({ kind: "fight", tag: "starter-act1", deck: "starter", player: "reference", fight: f, seed: s.seed }))),
      ...base(seeds, { neutral: true }),
    ],
  },
  "hold-reader": {
    about: "the starter, the Held Line's partner deck and its Hang On alone on the routes measure's fights, and 48 random hands with Hang On; whole runs for the readings",
    units: (_arm, seeds) => [...routeReads(seeds, "held-line", true), ...base(seeds)],
  },
  "quick-line": {
    about: "the starter, the Quick Line's partner deck and its Roll Away alone on the routes measure's fights, on dev and confirm seeds; whole runs",
    units: (_arm, seeds, confirm) => [...routeReads(seeds, "quick-line", false), ...routeReads(confirm, "quick-line", false, "confirm"), ...base(seeds)],
  },
  "draw-grows": {
    about: "each route's deck at each act's size and five cards smaller, from full health in that act's fights (one a seed, in turn) on the pool's first 40 seeds; whole runs for the readings",
    units: (_arm, seeds) => [
      ...seeds.filter((s) => s.at < FIGHT_SEEDS).flatMap((s) =>
        ROUTES.flatMap((route) =>
          ([1, 2, 3] as const).flatMap((act) => {
            const fights = ACT_FIGHTS(act);
            const f = fights[s.at % fights.length]!;
            return [
              { kind: "fight", tag: "grown", deck: `${route}-act${act}`, player: "reference", fight: f, seed: s.seed } as const,
              { kind: "fight", tag: "smaller", deck: `${route}-act${act}-less`, player: "reference", fight: f, seed: s.seed } as const,
            ];
          }),
        ),
      ),
      ...base(seeds),
    ],
  },
  "scout-twice": {
    about: "the spin deck with none, one and two Scout the Spot, from full health in a hard fight or boss a seed (in turn); whole runs",
    units: (_arm, seeds) => [
      ...seeds.flatMap((s) => ([0, 1, 2] as const).map((n): Unit => ({ kind: "fight", tag: "scout", deck: `spin-scout-${n}`, player: "reference", fight: ROUTES_FIGHTS[s.at % ROUTES_FIGHTS.length]!, seed: s.seed }))),
      ...base(seeds),
    ],
  },
  offer: {
    about: "whole runs, three acts, by the run policy's reference player and again by the lookahead (P4)",
    units: (_arm, seeds) => [...base(seeds), ...runsOf(seeds, "lookahead", { player: "lookahead" })],
  },
};

// ---- playing the units ------------------------------------------------------------------------------------------------

/** A fight's run seed: the pool's seed, the fight and the deck's size; never the arm or the player. */
export const fightSeed = (seed: number, fightKey: string, deck: DeckName): number => mix(seed, mixString(fightKey), mixString(pairOf(deck)));

/** The seats a thread plays from: a player on the arm's game (under an offer, shaped, or neutral), each made when first asked for. */
export class Seats {
  private readonly made = new Map<string, Seat>();
  private readonly arm: Game;
  private readonly draft: DraftSpec | null;
  constructor(arm: Game, draft: DraftSpec | null) {
    this.arm = arm;
    this.draft = draft;
  }

  private game(offer: Offer | null, way: "plain" | "shaped" | "neutral"): Game {
    const g = offerGame(this.arm, offer);
    return way === "shaped" ? shaped(g, { masks: [], stress: ROUTE_SHAPE.stress }) : way === "neutral" ? neutralGame(g) : g;
  }

  seat(player: PlayerName, offer: Offer | null = null, way: "plain" | "shaped" | "neutral" = "plain"): Seat {
    const key = `${player}|${offer}|${way}`;
    let s = this.made.get(key);
    if (s === undefined) {
      const game = this.game(offer, way);
      // Fights in the routes measure's shape play no run: they draft nothing.
      const bot: Bot = makeBot(game, specFor(player, way === "shaped" ? null : this.draft));
      this.made.set(key, (s = { game, bot }));
    }
    return s;
  }
}

const maxHpOf = (game: Game): number => game.content.economy.maxHp;

/** Plays one unit. */
export function playUnit(seats: Seats, u: Unit): Played {
  switch (u.kind) {
    case "run": {
      const seat = seats.seat(u.player, u.offer);
      const plan: RunPlan = { dead: u.dead, neutral: u.neutral ? seats.seat(u.player, u.offer, "neutral") : null, difficulty: "hard" };
      return playRun(seat, plan, u.seed, { tag: u.tag, player: u.player });
    }
    case "fight": {
      const seat = seats.seat(u.player);
      const d = deckSpec(u.deck);
      const hp = maxHpOf(seat.game);
      const start = fightStart(seat.game, { caseId: fight(u.fight), deck: d.cards, parts: d.parts, gifts: d.gifts, hp, maxHp: hp, seed: fightSeed(u.seed, u.fight, u.deck) });
      return playFight(seat, start, { tag: u.tag, deck: u.deck, player: u.player, seed: u.seed }).record;
    }
    case "dummy": {
      const seat = seats.seat("reference", null, "shaped");
      const d = deckSpec(u.deck);
      const hp = maxHpOf(seat.game) * ROUTE_SHAPE.stress;
      const setup = { caseId: fight(u.fight), deck: [...d.cards, ...u.hand], parts: d.parts, gifts: d.gifts, hp, maxHp: hp, seed: mix(u.seed, mixString(u.fight)) };
      return playDummy(seat, setup, ROUTE_SHAPE.late[1], { tag: u.tag, deck: u.deck, hand: u.hand, handNo: u.handNo, pool: u.pool, player: "reference", seed: u.seed, fight: u.fight });
    }
  }
}

/** Plays units in order on this thread. */
export function playUnits(arm: Game, draft: DraftSpec | null, units: readonly Unit[]): Played[] {
  const seats = new Seats(arm, draft);
  return units.map((u) => playUnit(seats, u));
}

/** The records of a population, sorted by what each is. */
export function sortRecords(units: readonly Unit[], played: readonly Played[]): Records {
  const of = <T>(kind: Unit["kind"]): T[] => played.filter((_, i) => units[i]!.kind === kind) as T[];
  return { runs: of<RunRecord>("run"), fights: of<FightRecord>("fight"), dummies: of<DummyRecord>("dummy") };
}

export function lookup(forkId: string, armName: string): { fork: ForkDef; arm: Arm; pop: Population } {
  const forks = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")));
  const fork = forks.find((f) => f.id === forkId) ?? fail(`no fork "${forkId}" in bible/forks.json: ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((a) => a.name === armName) ?? fail(`fork ${forkId} has no arm "${armName}": ${fork.arms.map((a) => a.name).join(", ")}`);
  const pop = POPULATIONS[fork.id] ?? fail(`fork ${fork.id} has no population in players/forks.ts`);
  return { fork, arm, pop };
}

/** The chunk's seeds of a pool, each with its place in it. */
export const seedsAt = (pool: PoolName, from: number, to: number): Seed[] => seedsOf(pool, to - from, from).map((seed, i) => ({ seed, at: from + i }));

type Job = { readonly fork: string; readonly arm: string; readonly draft: DraftSpec | null; readonly units: readonly Unit[] };

/**
 * The units dealt to `k` threads in turn (unit i to thread i mod k), so a population whose costly units come last (fork
 * offer's lookahead runs, twelve times a reference run) is spread over every thread; `gather` puts the records back in
 * the units' order.
 */
export const dealt = <T>(units: readonly T[], k: number): T[][] => Array.from({ length: k }, (_, t) => units.filter((_, i) => i % k === t));
export function gather<T>(parts: readonly (readonly T[])[], n: number): T[] {
  const k = parts.length;
  return Array.from({ length: n }, (_, i) => parts[i % k]![Math.floor(i / k)]!);
}

/** Plays the units on `threads` threads; the records come back in the units' order. */
async function playAll(game: Game, job: Job, threads: number): Promise<Played[]> {
  const k = Math.max(1, Math.min(threads, job.units.length));
  if (k === 1) return playUnits(game, job.draft, job.units);
  const out = await Promise.all(
    dealt(job.units, k).map(
      (units) =>
        new Promise<Played[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { onlySkatingForks: { ...job, units } satisfies Job } });
          w.once("message", (m: Played[]) => ok(m));
          w.once("error", no);
          w.once("exit", (code) => (code === 0 ? undefined : no(new Error(`a fork thread exited ${code}`))));
        }),
    ),
  );
  return gather(out, job.units.length);
}

export type ForkResult = {
  readonly fork: string;
  readonly arm: string;
  readonly seeds: { readonly pool: PoolName; readonly from: number; readonly to: number };
  /** Units played, by kind. */
  readonly n: { readonly runs: number; readonly fights: number; readonly dummies: number };
  readonly population: string;
  /** Who drafted the whole runs: the selective drafter's table, or the run policy. */
  readonly drafter: string;
  /** The fork's measure, LN315's five readings and T5's rows on the arm's base runs (measures.ts `measuresOf`). */
  readonly measures: ReturnType<typeof measuresOf>;
  readonly seconds: number;
};

/** The measure's windows and line, read from the harness at run time; the 720's half turns from the game's tuning. */
export const measureCtx = (game: Game): MeasureCtx => ({ windows: { early: ROUTE_SHAPE.early, late: ROUTE_SHAPE.late }, line: TARGETS["routes.line"].value, halvesFor: debtTuning(game).weigh.halvesFor });

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number, lift: string | null): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const game = armGame(fork, arm, await loadPack());
  const draft: DraftSpec | null = lift === null ? null : { kind: "lift", table: lift, anyContent: true };
  const units = pop.units(arm.name, seedsAt(pool, from, to), seedsAt("confirm", from, to));
  const records = sortRecords(units, await playAll(game, { fork: fork.id, arm: arm.name, draft, units }, threads));
  return {
    fork: fork.id,
    arm: arm.name,
    seeds: { pool, from, to },
    n: { runs: records.runs.length, fights: records.fights.length, dummies: records.dummies.length },
    population: pop.about,
    drafter: lift === null ? "the reference player's run policy (no census lift table found)" : `the selective drafter on ${lift}`,
    measures: measuresOf(fork.id, records, measureCtx(game)),
    seconds: Math.round((Date.now() - t0) / 100) / 10,
  };
}

export async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: node games/only-skating/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]";
  let v: Record<string, string | undefined>;
  try {
    v = parseArgs({ args: [...argv], options: { fork: { type: "string" }, arm: { type: "string" }, pool: { type: "string", default: "dev" }, from: { type: "string" }, to: { type: "string" }, workers: { type: "string", default: "1" }, out: { type: "string" }, lift: { type: "string" } } }).values;
  } catch (e) {
    console.error(`${e instanceof Error ? e.message : String(e)}\n${usage}`);
    return 2;
  }
  const from = Number(v["from"]);
  const to = Number(v["to"]);
  const workers = Number(v["workers"]);
  const pool = v["pool"] ?? "dev";
  if (v["fork"] === undefined || v["arm"] === undefined || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to <= from || !Number.isInteger(workers) || workers < 1 || !isPoolName(pool)) {
    console.error(usage);
    return 2;
  }
  if (pool === "frozen") {
    console.error("the forks are measured on dev seeds (confirm to confirm); the frozen pool is the review stops'");
    return 2;
  }
  const lift = liftTableFor(v["out"], v["lift"]);
  const result = await withSlots(workers, ({ slots }) => runChunk(v["fork"]!, v["arm"]!, pool, from, to, slots, lift), { what: `only-skating forks ${v["fork"]} ${v["arm"]}` });
  const text = `${JSON.stringify(result, null, 1)}\n`;
  if (v["out"] === undefined) process.stdout.write(text);
  else {
    mkdirSync(dirname(resolve(v["out"])), { recursive: true });
    writeFileSync(resolve(v["out"]), text);
  }
  return 0;
}

if (!isMainThread && (workerData as { onlySkatingForks?: Job } | null)?.onlySkatingForks !== undefined) {
  const job = (workerData as { onlySkatingForks: Job }).onlySkatingForks;
  const { fork, arm } = lookup(job.fork, job.arm);
  const pack = await loadPack();
  parentPort!.postMessage(playUnits(armGame(fork, arm, pack), job.draft, job.units));
} else if (isMainThread && import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}

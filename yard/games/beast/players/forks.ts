// The chunk command of beast's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the fork's players, on a range of a seed pool.
//
//   node games/beast/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, core `applyOverrides`, which
// refuses a path that does not exist; fork strain's size arms carry `size`, which sizes.ts applies); build the fork's
// population (decks.ts's decks; the eight fights of content/keys.ts, alone from full health or as an act in order with
// health and the modules' run state carried; the act sizes of sizes.ts; whole runs for fork dare; the map's fights that
// hold a hider for fork hidden); play each with the fork's players (the reference player, `makeBot(game, { bot: "t2" })`;
// greedy; the plays-everything player of decks.ts), recording each turn (record.ts); compute the fork's measures
// (measures.ts); write `{ fork, arm, seeds, n, measures }` as JSON to --out, or print it.
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers
// it) and plays on that many threads, each on its share of the population in order, so the result does not depend on
// the count. Seeds are paired: a fight's run seed is keyed by the pool's seed, the case and the deck's size, never by the
// arm, the player or the act's size, so every arm and player meets the same shuffles, and decks of one size do too.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { ActNo, CaseId, Game, Json, RunState } from "../../../packages/core/src/index.ts";
import { applyOverrides, contentAt, newRun, seed as runSeed } from "../../../packages/core/src/index.ts";
import type { Bot, PoolName } from "../../../packages/sim/src/index.ts";
import { botOptions, isPoolName, makeBot, mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { playOut, shaped } from "../../../packages/discover/src/index.ts";
import { ROUTE_SHAPE } from "../../../packages/discover/src/routes.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { game as pack } from "../content/index.ts";
import type { FightKey } from "../content/keys.ts";
import { FIGHT_KEYS, fightId } from "../content/keys.ts";
import { kindId } from "../mechanics/pen/cards.ts";
import { hidersIn } from "../mechanics/pen/data.ts";
import { penTuning } from "../mechanics/pen/tuning.ts";
import type { DeckName } from "./decks.ts";
import { DECKS_17, DECKS_24, PlaysEverything, deckFor, pairOf } from "./decks.ts";
import * as M from "./measures.ts";
import type { ActRecord, DeckEntry, FightRecord, Probes, RunRecord, Seat } from "./record.ts";
import { NO_PROBES, fightStart, playFight, playRun } from "./record.ts";
import { sized } from "./sizes.ts";

// ---- the forks file -------------------------------------------------------------------------------------------------

/** An arm: content paths and their values; fork strain's size arms also carry `size`, bps of each act's nerve and strain. */
export type Arm = { readonly name: string; readonly sets: Readonly<Record<string, Json>>; readonly size?: number };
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
        const size = y["size"];
        if (size !== undefined && !(typeof size === "number" && Number.isInteger(size) && size > 0)) fail(`fork ${f.id}: arm ${name}'s size is bps of an act's nerve and strain, a whole number above 0`);
        return { name, sets, ...(typeof size === "number" ? { size } : {}) };
      }),
    };
  });
}

/** The shape of a value, for the check that an arm sets a path to a value of the kind it holds. */
function shapeOf(v: unknown): string {
  if (Array.isArray(v)) return `[${v.length === 0 ? "" : shapeOf(v[0])}]`;
  if (typeof v === "object" && v !== null) return `{${Object.keys(v).sort().map((k) => `${k}:${shapeOf((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return typeof v;
}

/**
 * The game with these content paths set (core `applyOverrides`): refused, with every fault named, when a path does not
 * exist or the value is not of the kind the path holds (a number for a number, the same keys for a record).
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

/** The arm's game: the pack with the arm's sets. Its size, where it carries one, is applied as each act is sized. */
export function armGame(fork: ForkDef, arm: Arm, base: Game = pack): Game {
  return applySets(base, arm.sets, `fork ${fork.id}, arm ${arm.name}`);
}

/**
 * The game with the tally switched off (fork hundred-days' probe): as given, a lock no door reaches; in the variant,
 * day-bars no door earns. Everything else is the arm's.
 */
export function tallyOff(game: Game): Game {
  const t = penTuning(game);
  const never = 1_000_000_000;
  return applySets(game, t.hundredDays === "count-up" ? { "tuning.mech.pen.countUpEvery": never } : { "tuning.mech.pen.hundred": never }, "the tally switched off");
}

// ---- the players ----------------------------------------------------------------------------------------------------

/** The fork's players (forks.json `player`). */
export const PLAYERS = ["reference", "greedy", "plays-everything"] as const;
export type PlayerName = (typeof PLAYERS)[number];

/** The reference player: the engine's searching player at the expert's weights, whose leaf adds the modules' value. */
export const REFERENCE = { bot: "t2" } as const;

export function botFor(game: Game, player: PlayerName): Bot {
  switch (player) {
    case "reference":
      return makeBot(game, REFERENCE);
    case "greedy":
      return makeBot(game, { bot: "greedy" });
    case "plays-everything":
      return new PlaysEverything(game, botOptions(REFERENCE).t2);
  }
}

// ---- the populations ------------------------------------------------------------------------------------------------

/**
 * One thing played: a fight alone from full health; an act in order with health carried; a whole run of the probe's
 * act on the Site's plan; or a fight of the route reading, stressed as the routes measure stresses it and read to the
 * late window's end.
 */
export type Unit = {
  readonly kind: "fight" | "act" | "run" | "lab";
  readonly size: ActNo;
  readonly caseId: string | null;
  readonly deck: DeckName;
  readonly player: PlayerName;
  readonly seed: number;
};

export type Records = { readonly fights: readonly FightRecord[]; readonly acts: readonly ActRecord[]; readonly runs: readonly RunRecord[]; readonly lab: readonly M.LabOut[] };

export type Population = {
  readonly about: string;
  readonly probes: "none" | "tally" | "dry";
  readonly units: (game: Game, seeds: readonly number[]) => Unit[];
  readonly measure: (r: Records) => unknown;
  /** Why the population is empty on this game, or null. */
  readonly empty?: (game: Game) => string | null;
};

/** The simulation's eight fights (content/keys.ts), in its order. */
export const FIGHTS: readonly CaseId[] = FIGHT_KEYS.map(fightId);

/** An act in order (sim.py `ACT`): six fights, then a rest before the boss. The Hall Monitor's fight is not in it. */
export const ACT_ORDER: readonly FightKey[] = ["moths", "chairs", "drain", "guards", "drains", "eyes", "boss"];

const SIZES_BY_DECK: readonly (readonly [DeckName, ActNo])[] = [["starter", 1], ...DECKS_17.map((d) => [d, 2] as const), ...DECKS_24.map((d) => [d, 3] as const)];
const FIVE: readonly DeckName[] = ["starter", ...DECKS_17];

const fightUnits = (seeds: readonly number[], decks: readonly (readonly [DeckName, ActNo])[], players: readonly PlayerName[], cases: readonly string[] = FIGHTS, kind: "fight" | "lab" = "fight"): Unit[] =>
  seeds.flatMap((seed) => decks.flatMap(([deck, size]) => cases.flatMap((caseId) => players.map((player): Unit => ({ kind, size, caseId, deck, player, seed })))));

const actUnits = (seeds: readonly number[], decks: readonly (readonly [DeckName, ActNo])[], players: readonly PlayerName[]): Unit[] =>
  seeds.flatMap((seed) => decks.flatMap(([deck, size]) => players.map((player): Unit => ({ kind: "act", size, caseId: null, deck, player, seed }))));

const at = (decks: readonly DeckName[], size: ActNo): (readonly [DeckName, ActNo])[] => decks.map((d) => [d, size] as const);

/** The map's fights that hold a hider (pen/data.ts `hidersIn`: a thing that hides by its own data or by its case's list). */
export function hiderCases(game: Game): string[] {
  return Object.values(game.content.cases)
    .filter((c) => hidersIn(game, c.id).size > 0)
    .map((c) => c.id);
}

/** Each fork's population and measure, as forks.json words them. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
  "hundred-days": {
    about: "the days deck of seventeen x the eight fights, each from full health, at Act 1's, Act 2's and Act 3's sizes, for the reference player, each turn's end stepped beside the same under the game with the tally switched off",
    probes: "tally",
    units: (_g, seeds) => fightUnits(seeds, [1, 2, 3].map((s) => ["days", s as ActNo] as const), ["reference"]),
    measure: (r) => M.hundredDays(r.fights),
  },
  burst: {
    about: "the starter, the plain deck of seventeen and the three route decks of seventeen x an act of Act 1's things in order (moths, chairs, drain, guards, drains, eyes, a rest as the content's Rest heals, the boss) with health and the modules' run state carried, for the reference player and greedy",
    probes: "none",
    units: (_g, seeds) => actUnits(seeds, at(FIVE, 1), ["reference", "greedy"]),
    measure: (r) => M.burst(r.acts, "reference", "greedy"),
  },
  strain: {
    about: "the deck an act leaves against that act's things: the starter at Act 1's size, the plain and route decks of seventeen at Act 2's, of twenty-four at Act 3's; the eight fights from full health for the reference and plays-everything players, and the act in order with health carried for greedy and plays-everything",
    probes: "none",
    units: (_g, seeds) => [...fightUnits(seeds, SIZES_BY_DECK, ["reference", "plays-everything"]), ...actUnits(seeds, SIZES_BY_DECK, ["greedy", "plays-everything"])],
    measure: (r) => M.strain(r.fights, r.acts, { reference: "reference", greedy: "greedy", everything: "plays-everything", plain: (s) => (s === 2 ? "plain" : s === 3 ? "plain24" : null), starter: "starter" }),
  },
  rattle: {
    about: "the starter, the plain deck of seventeen and the three route decks of seventeen x the eight fights, each from full health, at Act 1's and Act 2's sizes, for the reference player",
    probes: "none",
    units: (_g, seeds) => fightUnits(seeds, [...at(FIVE, 1), ...at(FIVE, 2)], ["reference"]),
    measure: (r) => M.rattle(r.fights),
  },
  dare: {
    about: "whole runs of the probe's act on the Site's plan, for the reference player (its run policy between fights), with the starter and two Last to Leave, an I Bet I Can and a Found You!, against the starter with two Hold the Door, a Lights Out and the Found You! in the same slots",
    probes: "dry",
    units: (_g, seeds) => seeds.flatMap((seed) => (["dares", "dare-plain"] as const).map((deck): Unit => ({ kind: "run", size: 1, caseId: null, deck, player: "reference", seed }))),
    measure: (r) => M.dare(r.runs, "dares", "dare-plain"),
  },
  megaphone: {
    about: "the Hype deck and the pot deck of seventeen x the eight fights from full health at Act 2's size, for the reference player; and the Hype deck and the plain deck of seventeen on the same fights stressed as the routes measure stresses them, read to the late window's end, for its route reading",
    probes: "none",
    units: (_g, seeds) => [...fightUnits(seeds, at(["hype", "pot"], 2), ["reference"]), ...fightUnits(seeds, at(["hype", "plain"], 2), ["reference"], FIGHTS, "lab")],
    measure: (r) => M.megaphone(r.fights, r.lab, { hype: "hype", pot: "pot", plain: "plain" }, ROUTE_SHAPE),
  },
  hidden: {
    about: "the map's fights that hold a hider (a thing that hides by its own `mech.pen.hides` or by its case's) x the starter and the plain deck of seventeen, each from full health at Act 1's size, for the reference player",
    probes: "dry",
    units: (g, seeds) => fightUnits(seeds, at(["starter", "plain"], 1), ["reference"], hiderCases(g)),
    measure: (r) => M.hidden(r.fights),
    empty: (g) => (hiderCases(g).length === 0 ? "no case of the pack holds a thing that hides (a thing's `mech.pen.hides`, or its case's)" : null),
  },
};

// ---- playing a population -------------------------------------------------------------------------------------------

const starterTierOf = (game: Game): number => game.content.tuning.starterTier ?? 0;

/** A deck at the pack's starting tier, as the run holds it. */
export function deckOf(game: Game, name: DeckName): DeckEntry[] {
  return deckFor(name, starterTierOf(game)).map((c) => ({ card: kindId(c.key), tier: c.tier }));
}

/** A fight's run seed: the pool's seed, the case and the deck's size; never the arm, the player or the act's size. */
export const fightSeed = (unit: Unit, caseId: string): number => mix(unit.seed, mixString(caseId), mixString(pairOf(unit.deck)));

/** The seats a thread plays from, one for each player and act size, each made when first asked for. */
export class Seats {
  private readonly made = new Map<string, Seat>();
  private readonly arm: Game;
  private readonly size: number;
  private readonly probes: Population["probes"];
  constructor(arm: Game, size: number, probes: Population["probes"]) {
    this.arm = arm;
    this.size = size;
    this.probes = probes;
  }

  seat(act: ActNo, player: PlayerName): Seat {
    const key = `${act}|${player}`;
    let s = this.made.get(key);
    if (s === undefined) {
      const game = sized(this.arm, { act, bps: this.size });
      const probes: Probes = this.probes === "tally" ? { tally: tallyOff(game), dry: false } : this.probes === "dry" ? { tally: null, dry: true } : NO_PROBES;
      this.made.set(key, (s = { game, bot: botFor(game, player), probes }));
    }
    return s;
  }

  /**
   * The seat of the route reading: the act's game in the routes measure's shape (discover shape.ts `shaped`: each foe
   * at its own nerve, the room filled again as it is cleared), and a player that searches that game, rooms and all.
   */
  lab(act: ActNo, player: PlayerName): Seat {
    const key = `lab|${act}|${player}`;
    let s = this.made.get(key);
    if (s === undefined) {
      const game = shaped(this.seat(act, player).game, { masks: [], stress: ROUTE_SHAPE.stress });
      this.made.set(key, (s = { game, bot: botFor(game, player), probes: NO_PROBES }));
    }
    return s;
  }
}

const maxHpOf = (game: Game): number => game.content.economy.maxHp;

/** Plays one unit. */
export function playUnit(seats: Seats, unit: Unit): FightRecord | ActRecord | RunRecord | M.LabOut {
  const seat = seats.seat(unit.size, unit.player);
  const { game } = seat;
  const deck = deckOf(game, unit.deck);
  const maxHp = maxHpOf(game);
  const meta = { size: unit.size, deck: unit.deck, player: unit.player, seed: unit.seed };
  switch (unit.kind) {
    case "fight": {
      const caseId = (unit.caseId ?? fail("a fight unit names its case")) as CaseId;
      return playFight(seat, fightStart(game, { caseId, deck, hp: maxHp, maxHp, mech: null, seed: fightSeed(unit, caseId) }), meta).record;
    }
    case "lab": {
      // The routes measure's shape, the Beast's health times the stress; read to the late window's end (discover lab.ts
      // `playOut`).
      const caseId = (unit.caseId ?? fail("a lab unit names its case")) as CaseId;
      const lab = seats.lab(unit.size, unit.player);
      const hp = maxHp * ROUTE_SHAPE.stress;
      const out = playOut(lab.game, fightStart(lab.game, { caseId, deck, hp, maxHp: hp, mech: null, seed: fightSeed(unit, caseId) }), lab.bot, ROUTE_SHAPE.late[1]);
      return { deck: unit.deck, out };
    }
    case "act": {
      // The act in order: health carried with no heal between fights but a rest before the boss, as the content's Rest
      // heals (sim.py `act`, REST); the modules' run state carried (the block, what the dare is owed).
      const fights: FightRecord[] = [];
      let hp = maxHp;
      let mech: RunState["mech"] | null = null;
      for (const key of ACT_ORDER) {
        const caseId = fightId(key);
        if (key === "boss") hp = Math.min(maxHp, hp + Math.floor((maxHp * game.content.economy.restHeal) / 10_000));
        const { record, end } = playFight(seat, fightStart(game, { caseId, deck, hp, maxHp, mech, seed: fightSeed(unit, caseId) }), meta);
        fights.push(record);
        if (!record.won) return { ...meta, cleared: false, hpEnd: 0, fights };
        hp = record.hpEnd;
        mech = end.run.mech ?? null;
      }
      return { ...meta, cleared: true, hpEnd: hp, fights };
    }
    case "run": {
      const start = newRun(game, { seed: runSeed(mix(unit.seed, mixString(pairOf(unit.deck)))), difficulty: "regular", deck: deck.map((c) => ({ card: c.card, upgraded: false, tier: c.tier })) });
      return playRun(seat, start, { deck: unit.deck, player: unit.player, seed: unit.seed });
    }
  }
}

/** Plays units in order on this thread. */
export function playUnits(arm: Game, size: number, pop: Population, units: readonly Unit[]): (FightRecord | ActRecord | RunRecord | M.LabOut)[] {
  const seats = new Seats(arm, size, pop.probes);
  return units.map((u) => playUnit(seats, u));
}

/** The records of a population, sorted by what each is. */
export function sortRecords(units: readonly Unit[], records: readonly (FightRecord | ActRecord | RunRecord | M.LabOut)[]): Records {
  const of = <T>(kind: Unit["kind"]): T[] => records.filter((_, i) => units[i]!.kind === kind) as T[];
  return { fights: of<FightRecord>("fight"), acts: of<ActRecord>("act"), runs: of<RunRecord>("run"), lab: of<M.LabOut>("lab") };
}

function lookup(forkId: string, armName: string): { fork: ForkDef; arm: Arm; pop: Population } {
  const forks = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")));
  const fork = forks.find((f) => f.id === forkId) ?? fail(`no fork "${forkId}" in bible/forks.json: ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((a) => a.name === armName) ?? fail(`fork ${forkId} has no arm "${armName}": ${fork.arms.map((a) => a.name).join(", ")}`);
  const pop = POPULATIONS[fork.id] ?? fail(`fork ${fork.id} has no population in players/forks.ts`);
  return { fork, arm, pop };
}

type Job = { readonly fork: string; readonly arm: string; readonly units: readonly Unit[] };

/** Plays the units on `threads` threads, each a run of them in order; the records come back in the units' order. */
async function playAll(game: Game, size: number, job: Job, pop: Population, threads: number): Promise<(FightRecord | ActRecord | RunRecord | M.LabOut)[]> {
  const k = Math.max(1, Math.min(threads, job.units.length));
  if (k === 1) return playUnits(game, size, pop, job.units);
  const part = Math.ceil(job.units.length / k);
  const parts = Array.from({ length: k }, (_, i) => job.units.slice(i * part, (i + 1) * part)).filter((p) => p.length > 0);
  const out = await Promise.all(
    parts.map(
      (units) =>
        new Promise<(FightRecord | ActRecord | RunRecord | M.LabOut)[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { beastForks: { ...job, units } satisfies Job } });
          w.once("message", (m: (FightRecord | ActRecord | RunRecord | M.LabOut)[]) => ok(m));
          w.once("error", no);
          w.once("exit", (code) => (code === 0 ? undefined : no(new Error(`a fork thread exited ${code}`))));
        }),
    ),
  );
  return out.flat();
}

export type ForkResult = {
  readonly fork: string;
  readonly arm: string;
  readonly seeds: { readonly pool: PoolName; readonly from: number; readonly to: number };
  /** Fights, acts, runs and stressed fights played. */
  readonly n: number;
  readonly population: string;
  readonly measures: unknown;
  /** Why the population is empty on this pack, where it is. */
  readonly empty?: string;
  readonly seconds: number;
};

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const game = armGame(fork, arm);
  const size = arm.size ?? 10_000;
  const units = pop.units(game, seedsOf(pool, to - from, from));
  const records = await playAll(game, size, { fork: fork.id, arm: arm.name, units }, pop, threads);
  const empty = pop.empty?.(game) ?? null;
  return {
    fork: fork.id, arm: arm.name, seeds: { pool, from, to }, n: records.length, population: pop.about, measures: pop.measure(sortRecords(units, records)),
    ...(empty === null ? {} : { empty }), seconds: Math.round((Date.now() - t0) / 100) / 10,
  };
}

async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: node games/beast/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>]";
  let v: Record<string, string | undefined>;
  try {
    v = parseArgs({ args: [...argv], options: { fork: { type: "string" }, arm: { type: "string" }, pool: { type: "string", default: "dev" }, from: { type: "string" }, to: { type: "string" }, workers: { type: "string", default: "1" }, out: { type: "string" } } }).values;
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
  const result = await withSlots(workers, ({ slots }) => runChunk(v["fork"]!, v["arm"]!, pool, from, to, slots), { what: `beast forks ${v["fork"]} ${v["arm"]}` });
  const text = `${JSON.stringify(result, null, 2)}\n`;
  if (v["out"] === undefined) process.stdout.write(text);
  else {
    mkdirSync(dirname(resolve(v["out"])), { recursive: true });
    writeFileSync(resolve(v["out"]), text);
  }
  return 0;
}

if (!isMainThread && (workerData as { beastForks?: Job } | null)?.beastForks !== undefined) {
  const job = (workerData as { beastForks: Job }).beastForks;
  const { fork, arm, pop } = lookup(job.fork, job.arm);
  parentPort!.postMessage(playUnits(armGame(fork, arm), arm.size ?? 10_000, pop, job.units));
} else if (isMainThread && import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}

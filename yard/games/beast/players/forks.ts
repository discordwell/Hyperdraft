// The chunk command of beast's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the fork's players, on a range of a seed pool.
//
//   node games/beast/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, core `applyOverrides`, which
// refuses a path that does not exist) and its `sizes` (fork gate's boss, which sizes.ts applies); build the fork's
// population (decks.ts's decks; the eight fights of content/keys.ts from full health, or an act in order with health and
// the modules' run state carried; the act sizes of sizes.ts); play each with the fork's players (the reference player,
// `makeBot(game, { bot: "t2" })`; the careless player of decks.ts; the slow player of slow.ts), recording each turn
// (record.ts); compute the fork's measure (measures.ts); write `{ fork, arm, seeds, n, measures }` as JSON to --out, or
// print it.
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
import { applyOverrides, contentAt } from "../../../packages/core/src/index.ts";
import type { Bot, PoolName } from "../../../packages/sim/src/index.ts";
import { isPoolName, makeBot, mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { forksJob } from "../../../packages/sim/src/forks-file.ts";
import type { FightKey } from "../content/keys.ts";
import { FIGHT_KEYS, FIGHT_TIERS, fightId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { DeckName } from "./decks.ts";
import { Careless, PLAIN_DECKS, deckFor, pairOf } from "./decks.ts";
import * as M from "./measures.ts";
import type { ActRecord, DeckEntry, FightMeta, FightRecord, Seat } from "./record.ts";
import { fightStart, lostAtStart, playFight } from "./record.ts";
import type { BossSizes } from "./sizes.ts";
import { sized } from "./sizes.ts";
import { Slow } from "./slow.ts";

// ---- the forks file -------------------------------------------------------------------------------------------------

/** An arm: content paths and their values; fork gate's arms also carry `sizes`, the act's boss as sizes.ts builds him. */
export type Arm = { readonly name: string; readonly sets: Readonly<Record<string, Json>>; readonly sizes?: BossSizes };
export type ForkDef = { readonly id: string; readonly measure: string; readonly direction: string; readonly arms: readonly Arm[] };

export const FORKS_FILE = new URL("../bible/forks.json", import.meta.url);

function fail(why: string): never {
  throw new Error(why);
}

/** An arm's `sizes` read at the boundary: `bossAs` "rooms", `count` a whole number above 0, and nothing else. */
function sizesOf(raw: unknown, where: string): BossSizes {
  const o = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : fail(`${where}: sizes is { bossAs?: "rooms", count?: n }`);
  const other = Object.keys(o).filter((k) => k !== "bossAs" && k !== "count");
  if (other.length > 0) fail(`${where}: sizes knows bossAs and count, not ${other.join(", ")}`);
  if (o["bossAs"] !== undefined && o["bossAs"] !== "rooms") fail(`${where}: sizes.bossAs is "rooms" (the boss grown as his rooms)`);
  const c = o["count"];
  if (c !== undefined && !(typeof c === "number" && Number.isInteger(c) && c > 0)) fail(`${where}: sizes.count is what his count adds each move, a whole number above 0`);
  return { ...(o["bossAs"] === "rooms" ? { bossAs: "rooms" as const } : {}), ...(typeof c === "number" ? { count: c } : {}) };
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
        return { name, sets, ...(y["sizes"] === undefined ? {} : { sizes: sizesOf(y["sizes"], `fork ${f.id}, arm ${name}`) }) };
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
 * exist or the value is not of the kind the path holds (a number for a number, the same keys for a record, a list for a
 * list).
 */
export function applySets(game: Game, sets: Readonly<Record<string, Json>>, name: string): Game {
  const entries = Object.entries(sets);
  if (entries.length === 0) return game;
  const faults = entries.flatMap(([path, value]) => {
    const old = contentAt(game.content, path);
    if (old === undefined) return [`${path} does not exist`];
    const kind = (v: unknown): string => (Array.isArray(v) ? "list" : shapeOf(v));
    if (kind(old) !== kind(value)) return [`${path} holds ${JSON.stringify(old)} and cannot take ${JSON.stringify(value)}`];
    return [];
  });
  if (faults.length > 0) throw new Error(`${name} does not apply:\n  ${faults.join("\n  ")}`);
  return applyOverrides(game, { tuning: [], content: entries.map(([path, value]) => ({ path: path.split("."), value })) });
}

/** The arm's game: the pack (or `base`) with the arm's sets. Its sizes, where it carries them, are applied as each act is sized. */
export function armGame(fork: ForkDef, arm: Arm, base: Game): Game {
  return applySets(base, arm.sets, `fork ${fork.id}, arm ${arm.name}`);
}

/** The probe pack, loaded when a chunk plays: the forks file, its arms and its populations are read without it. */
export const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

// ---- the players ----------------------------------------------------------------------------------------------------

/** The forks' players (forks.json `player`). */
export const PLAYERS = ["reference", "careless", "slow"] as const;
export type PlayerName = (typeof PLAYERS)[number];

/**
 * The reference player: the engine's searching player at the expert's weights, whose leaf adds the modules' value, with
 * the beam the gate's measuring player trusts (`probes`, and `distinct`: one node of each outcome, ask T5-search-order)
 * and a boss's fight searched over the next four turns, as the trunk's reference plays it (LN293, `--boss-c3 4,6,4`).
 * T5 r7 (looker-rules finding 1): at its defaults its search was beaten on 5.1% of turns by one five times as wide, and
 * round 5 closed every fork on it, so the forks and the gate read one player.
 */
export const REFERENCE = { bot: "t2", t2: { probes: true, distinct: true }, bossC3: { width: 4, rollouts: 6, horizon: 4 } } as const;

export function botFor(game: Game, player: PlayerName): Bot {
  switch (player) {
    case "reference":
      return makeBot(game, REFERENCE);
    case "careless":
      return new Careless(game);
    case "slow":
      return new Slow(game);
  }
}

// ---- the populations ------------------------------------------------------------------------------------------------

/** One thing played: a fight alone from full health, or an act in order with health carried. */
export type Unit = {
  readonly kind: "fight" | "act";
  readonly size: ActNo;
  readonly caseId: string | null;
  readonly deck: DeckName;
  readonly player: PlayerName;
  readonly seed: number;
};

export type Records = { readonly fights: readonly FightRecord[]; readonly acts: readonly ActRecord[] };

export type Population = {
  readonly about: string;
  readonly units: (seeds: readonly number[]) => Unit[];
  readonly measure: (r: Records) => unknown;
};

/** The simulation's eight fights (content/keys.ts), in its order. */
export const FIGHTS: readonly CaseId[] = FIGHT_KEYS.map(fightId);

/** The ordinary rooms: the five plain fights of the eight. */
export const PLAIN_FIGHTS: readonly CaseId[] = FIGHT_KEYS.filter((k) => FIGHT_TIERS[k] === "normal").map(fightId);

/** An act in order (sim.py `ACT`): six fights, then a rest before the boss. The Hall Monitor's fight is not in it. */
export const ACT_ORDER: readonly FightKey[] = ["moths", "chairs", "drain", "guards", "drains", "eyes", "boss"];

const fightUnits = (seeds: readonly number[], decks: readonly DeckName[], size: ActNo, players: readonly PlayerName[], cases: readonly string[]): Unit[] =>
  seeds.flatMap((seed) => decks.flatMap((deck) => cases.flatMap((caseId) => players.map((player): Unit => ({ kind: "fight", size, caseId, deck, player, seed })))));

const actUnits = (seeds: readonly number[], decks: readonly DeckName[], size: ActNo, players: readonly PlayerName[]): Unit[] =>
  seeds.flatMap((seed) => decks.flatMap((deck) => players.map((player): Unit => ({ kind: "act", size, caseId: null, deck, player, seed }))));

/** The decks and players each measure reads its records by. */
export const NAMES: M.Names = {
  reference: "reference", careless: "careless", slow: "slow", starter: "starter", plain: PLAIN_DECKS, cover: "plain-cover",
  show: "show", volume: "volume", showMakers: "show-makers", draw3: "draw3",
};

const PLAIN_AND_ROUTES: readonly DeckName[] = [...PLAIN_DECKS, "show", "volume"];

/** Each fork's population and measure, as forks.json words them. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
  "door-price": {
    about: "the starter x an act of Act 1's size in order (moths, chairs, drain, guards, drains, eyes, a rest, the boss) with health and the modules' run state carried, for the careless player and the reference player",
    units: (seeds) => actUnits(seeds, ["starter"], 1, ["careless", "reference"]),
    measure: (r) => M.doorPrice(r.acts, NAMES),
  },
  "cell-bars": {
    about: "the starter x an act of Act 1's size with health carried, for the careless player and the reference player; and the starter x the eight fights from full health at Act 1's size, for the reference player",
    units: (seeds) => [...actUnits(seeds, ["starter"], 1, ["careless", "reference"]), ...fightUnits(seeds, ["starter"], 1, ["reference"], FIGHTS)],
    measure: (r) => M.cellBars(r.fights, r.acts, NAMES),
  },
  "hype-rule": {
    about: "the Show and the Show's makers alone, decks of seventeen x an act of Act 2's size with health carried, for the reference player",
    units: (seeds) => actUnits(seeds, ["show", "show-makers"], 2, ["reference"]),
    measure: (r) => M.hypeRule(r.acts, NAMES),
  },
  push: {
    about: "the seven plain decks, the Show and the Volume, decks of seventeen x an act of Act 2's size with health carried, for the reference player",
    units: (seeds) => actUnits(seeds, PLAIN_AND_ROUTES, 2, ["reference"]),
    measure: (r) => M.push(r.acts, NAMES),
  },
  left: {
    about: "the plain cover deck of seventeen x the five plain fights from full health at Act 2's size, for the slow player; and the starter x an act of Act 1's size with health carried, for the reference player",
    units: (seeds) => [...fightUnits(seeds, ["plain-cover"], 2, ["slow"], PLAIN_FIGHTS), ...actUnits(seeds, ["starter"], 1, ["reference"])],
    measure: (r) => M.left(r.fights, r.acts, NAMES),
  },
  "draw-back": {
    about: "the plain deck with three Read Me the Rules, the Show and the Volume, decks of seventeen x an act of Act 2's size with health carried, for the reference player",
    units: (seeds) => actUnits(seeds, ["draw3", "show", "volume"], 2, ["reference"]),
    measure: (r) => M.drawBack(r.acts, NAMES),
  },
  gate: {
    about: "the seven plain decks, the Show and the Volume, decks of seventeen x an act of Act 2's size with health carried, for the reference player; an arm's sizes change the act's boss",
    units: (seeds) => actUnits(seeds, PLAIN_AND_ROUTES, 2, ["reference"]),
    measure: (r) => M.gate(r.acts, NAMES),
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
  private readonly made = new Map<string, { readonly game: Game; readonly bot: Bot }>();
  private readonly arm: Game;
  private readonly boss: BossSizes | undefined;
  constructor(arm: Game, boss?: BossSizes) {
    this.arm = arm;
    this.boss = boss;
  }

  seat(act: ActNo, player: PlayerName): { readonly game: Game; readonly bot: Bot } {
    const key = `${act}|${player}`;
    let s = this.made.get(key);
    if (s === undefined) {
      const game = sized(this.arm, { act, ...(this.boss === undefined ? {} : { boss: this.boss }) });
      this.made.set(key, (s = { game, bot: botFor(game, player) }));
    }
    return s;
  }
}

const maxHpOf = (game: Game): number => game.content.economy.maxHp;

/** Plays one unit. */
export function playUnit(seats: Seats, unit: Unit): FightRecord | ActRecord {
  const seat = seats.seat(unit.size, unit.player);
  const { game } = seat;
  const deck = deckOf(game, unit.deck);
  const maxHp = maxHpOf(game);
  const meta = { size: unit.size, deck: unit.deck, player: unit.player, seed: unit.seed };
  if (unit.kind === "fight") {
    const caseId = (unit.caseId ?? fail("a fight unit names its case")) as CaseId;
    return playFight(seat, fightStart(game, { caseId, deck, hp: maxHp, maxHp, mech: null, seed: fightSeed(unit, caseId) }), meta).record;
  }
  return playAct(seat, deck, meta, (caseId) => fightSeed(unit, caseId));
}

/**
 * An act in order: health carried with no heal between fights but a rest before the boss, as the content's Rest heals
 * (sim.py `act`, REST); the modules' run state carried (the block, what the dare is owed). A forfeit owed from the fight
 * before lands as the next one starts and can take his last health there: that fight is lost before its first turn.
 */
export function playAct(seat: Seat, deck: readonly DeckEntry[], meta: FightMeta, seedOf: (caseId: CaseId) => number): ActRecord {
  const { game } = seat;
  const maxHp = maxHpOf(game);
  const fights: FightRecord[] = [];
  let hp = maxHp;
  let mech: RunState["mech"] | null = null;
  for (const key of ACT_ORDER) {
    const caseId = fightId(key);
    if (key === "boss") hp = Math.min(maxHp, hp + Math.floor((maxHp * game.content.economy.restHeal) / 10_000));
    const start = fightStart(game, { caseId, deck, hp, maxHp, mech, seed: seedOf(caseId) });
    if (start.screen.screen === "over") {
      fights.push(lostAtStart(game, caseId, meta, hp));
      return { ...meta, cleared: false, hpEnd: 0, fights };
    }
    const { record, end } = playFight(seat, start, meta);
    fights.push(record);
    if (!record.won) return { ...meta, cleared: false, hpEnd: 0, fights };
    hp = record.hpEnd;
    mech = end.run.mech ?? null;
  }
  return { ...meta, cleared: true, hpEnd: hp, fights };
}

/** Plays units in order on this thread. */
export function playUnits(arm: Game, boss: BossSizes | undefined, units: readonly Unit[]): (FightRecord | ActRecord)[] {
  const seats = new Seats(arm, boss);
  return units.map((u) => playUnit(seats, u));
}

/** The records of a population, sorted by what each is. */
export function sortRecords(units: readonly Unit[], records: readonly (FightRecord | ActRecord)[]): Records {
  const of = <T>(kind: Unit["kind"]): T[] => records.filter((_, i) => units[i]!.kind === kind) as T[];
  return { fights: of<FightRecord>("fight"), acts: of<ActRecord>("act") };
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
async function playAll(game: Game, arm: Arm, job: Job, threads: number): Promise<(FightRecord | ActRecord)[]> {
  const k = Math.max(1, Math.min(threads, job.units.length));
  if (k === 1) return playUnits(game, arm.sizes, job.units);
  const part = Math.ceil(job.units.length / k);
  const parts = Array.from({ length: k }, (_, i) => job.units.slice(i * part, (i + 1) * part)).filter((p) => p.length > 0);
  const out = await Promise.all(
    parts.map(
      (units) =>
        new Promise<(FightRecord | ActRecord)[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { beastForks: { ...job, units } satisfies Job } });
          w.once("message", (m: (FightRecord | ActRecord)[]) => ok(m));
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
  /** Fights and acts played. */
  readonly n: number;
  readonly population: string;
  readonly measures: unknown;
  readonly seconds: number;
};

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const game = armGame(fork, arm, await loadPack());
  const units = pop.units(seedsOf(pool, to - from, from));
  const records = await playAll(game, arm, { fork: fork.id, arm: arm.name, units }, threads);
  return {
    fork: fork.id, arm: arm.name, seeds: { pool, from, to }, n: records.length, population: pop.about, measures: pop.measure(sortRecords(units, records)),
    seconds: Math.round((Date.now() - t0) / 100) / 10,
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
  const { fork, arm } = lookup(job.fork, job.arm);
  const base = await loadPack();
  parentPort!.postMessage(playUnits(armGame(fork, arm, base), arm.sizes, job.units));
} else if (isMainThread && import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}

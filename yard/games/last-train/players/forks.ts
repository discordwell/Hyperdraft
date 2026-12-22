// The chunk command of last-train's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the fork's players, on a range of a seed pool.
//
//   node games/last-train/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, core `applyOverrides`; a path that
// does not exist is refused); build the arm's population (`POPULATIONS`: whole runs, fights, fights in the routes
// measure's shape, from decks.ts); add LN280's four numbers' own reads on the chunk's first `FOUR_SEEDS` seeds (payback
// and every flatcar against half; the other two are read on every fight played); play each with its player, recording
// (record.ts); compute the fork's measure and the four numbers (measures.ts); write `{ fork, arm, seeds, n, measures,
// four }` as JSON to --out, or print it.
//
// The reference player is the engine's searching player (`makeBot(game, { bot: "t2" })`), whose leaf adds the modules'
// value. It drafts by the harness's selective drafter where the census's lift table is found (`--lift`, else
// `<runs>/<game>/lab/lift.json` beside the job's chunks), read on any content (an arm changes the content's hash);
// with none, by its run policy, and the result says which.
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers it)
// and plays on that many threads, each on its share of the units in order, so the result does not depend on the count.
// Seeds are paired: a run's seed is the pool's; a fight's is keyed by the pool's seed, the case and the deck's size; a
// payback's by the seed, the card and the case: never by the arm or the player, so every arm meets the same shuffles.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, Json } from "../../../packages/core/src/index.ts";
import { applyOverrides, cardId, contentAt } from "../../../packages/core/src/index.ts";
import type { Bot, BotSpec, DraftSpec, PoolName } from "../../../packages/sim/src/index.ts";
import { isPoolName, makeBot, mix, mixString, seedsOf, unit } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { ROUTE_SHAPE } from "../../../packages/discover/src/routes.ts";
import { shaped } from "../../../packages/discover/src/shape.ts";
import { rewardPool } from "../../../packages/discover/src/stages.ts";
import { scalersOf } from "../../../packages/discover/src/scalers.ts";
import { forksJob } from "../../../packages/sim/src/forks-file.ts";
import { TARGETS } from "../../../harness/targets.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { DEALT_FIGHTS, FIGHTS, FIGHT_KEYS, STARTER, fight } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import type { DeckName } from "./decks.ts";
import { ACT_DECKS, ACT_FLATCARS, DECKS, Highballer, JADE, PAYBACK, PAYBACK_CARDS, TrainOnly, pairOf } from "./decks.ts";
import type { Records, Windows } from "./measures.ts";
import * as M from "./measures.ts";
import type { DummyRecord, FightRecord, PaybackRecord, RunPlan, RunRecord } from "./record.ts";
import { PLAIN_PLAN, fightStart, playDummy, playFight, playPayback, playRun } from "./record.ts";

// ---- the forks file ---------------------------------------------------------------------------------------------------

/** An arm: content paths and their values (an arm with none differs in its population). */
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
 * exist, or when a list or a record would take a value of another shape. A scalar may take another scalar: a card's act
 * holds a number or "all" (types.ts `Act`, the hopper's `n`).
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

/** The probe pack, loaded when a chunk plays: the forks file, its arms and its populations are read without it. */
export const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

// ---- the players ------------------------------------------------------------------------------------------------------

/** The forks' players (forks.json `player`). */
export const PLAYERS = ["reference", "highball", "train-only"] as const;
export type PlayerName = (typeof PLAYERS)[number];

/** The reference player: the engine's searching player at the expert's weights, drafting by `draft` where given. */
export const referenceSpec = (draft: DraftSpec | null): BotSpec => (draft === null ? { bot: "t2" } : { bot: "t2", draft });

export function botFor(game: Game, player: PlayerName, draft: DraftSpec | null): Bot {
  switch (player) {
    case "reference":
      return makeBot(game, referenceSpec(draft));
    case "highball":
      return new Highballer(game, makeBot(game, referenceSpec(draft)));
    case "train-only":
      return new TrainOnly(game);
  }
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

export type PlanName = "plain" | "berth" | "act1";
const PLANS: Readonly<Record<PlanName, RunPlan>> = { plain: PLAIN_PLAN, berth: { ...PLAIN_PLAN, berthABoss: true }, act1: { ...PLAIN_PLAN, acts: 1 } };

/** One thing played: a whole run; a fight from full health; a fight in the routes measure's shape; a payback read. */
export type Unit =
  | { readonly kind: "run"; readonly tag: string; readonly plan: PlanName; readonly loadout: readonly FittingKey[]; readonly player: PlayerName; readonly seed: number }
  | { readonly kind: "fight"; readonly tag: string; readonly deck: DeckName; readonly player: PlayerName; readonly fight: FightKey; readonly flatcars: number; readonly seed: number }
  | { readonly kind: "dummy"; readonly tag: string; readonly deck: DeckName; readonly hand: readonly CardKey[]; readonly player: PlayerName; readonly fight: FightKey; readonly seed: number }
  | { readonly kind: "payback"; readonly card: CardKey; readonly arm: "couple" | "play"; readonly fight: FightKey; readonly seed: number };

export type Played = RunRecord | FightRecord | DummyRecord | PaybackRecord;

/** The routes measure's fights (`pnpm discover:routes`): every boss and every hard fight. */
export const ROUTES_FIGHTS: readonly FightKey[] = FIGHT_KEYS.filter((k) => FIGHTS[k].tier !== "normal");
/** The nine plain fights of the chart, three an act, one of each trouble mark. */
export const PLAIN_FIGHTS: readonly FightKey[] = DEALT_FIGHTS.filter((k) => FIGHTS[k].tier === "normal");
/** Payback's fights: Act 1's plain fights, one of each mark, in the routes measure's shape. */
export const PAYBACK_FIGHTS: readonly FightKey[] = PLAIN_FIGHTS.filter((k) => FIGHTS[k].act === 1);
/** Turns a payback read follows the card from the turn it is coupled or played (modes.mjs `payback`). */
export const PAYBACK_TURNS = 8;
/** The chunk's seeds LN280's four numbers' own reads (payback, every flatcar against half) are played on. */
export const FOUR_SEEDS = 8;

const runs = (seeds: readonly number[], tag: string, plan: PlanName, loadouts: readonly (readonly FittingKey[])[] = [[]], player: PlayerName = "reference"): Unit[] =>
  seeds.flatMap((seed) => loadouts.map((loadout): Unit => ({ kind: "run", tag, plan, loadout, player, seed })));

/** Each seed plays every fight of the list with every deck, from full health. */
const fightsOf = (seeds: readonly number[], fights: readonly FightKey[], decks: readonly DeckName[], tag: string, flatcars: number, player: PlayerName = "reference"): Unit[] =>
  seeds.flatMap((seed) => fights.flatMap((fight) => decks.map((deck): Unit => ({ kind: "fight", tag, deck, player, fight, flatcars, seed }))));

const dummies = (seeds: readonly number[], deck: DeckName, tag: string, hand: (seed: number) => readonly CardKey[] = () => [], players: readonly PlayerName[] = ["reference"]): Unit[] =>
  seeds.flatMap((seed) => ROUTES_FIGHTS.flatMap((f) => players.map((player): Unit => ({ kind: "dummy", tag, deck, hand: hand(seed), player, fight: f, seed }))));

/** LN280's four numbers' own reads: each example card coupled and played, and each act's reference deck at its hard fights and boss on every flatcar and on half. */
export function fourUnits(seeds: readonly number[]): Unit[] {
  const first = seeds.slice(0, FOUR_SEEDS);
  const payback = first.flatMap((seed, i) => PAYBACK_CARDS.flatMap((card) => (["couple", "play"] as const).map((arm): Unit => ({ kind: "payback", card, arm, fight: PAYBACK_FIGHTS[i % PAYBACK_FIGHTS.length]!, seed }))));
  const spread = ([1, 2, 3] as const).flatMap((act) => {
    const full = ACT_FLATCARS[act] + 1;
    const hard = FIGHT_KEYS.filter((k) => FIGHTS[k].act === act && FIGHTS[k].tier !== "normal");
    const deck: DeckName = act === 1 ? "act1" : act === 2 ? "act2" : "act3";
    return first.flatMap((seed) => hard.flatMap((f) => [
      { kind: "fight", tag: "spread-full", deck, player: "reference", fight: f, flatcars: full, seed } as const,
      { kind: "fight", tag: "spread-half", deck, player: "reference", fight: f, flatcars: Math.floor(full / 2), seed } as const,
    ]));
  });
  return [...payback, ...spread];
}

/** What a fork's measure is read with. */
export type MeasureCtx = { readonly windows: Windows; readonly line: number };

export type Population = {
  readonly about: string;
  readonly units: (arm: string, seeds: readonly number[], filler: (seed: number) => readonly CardKey[]) => Unit[];
  readonly measure: (r: Records, ctx: MeasureCtx, arm: string) => unknown;
};

const isStarter = (kind: string): boolean => (KINDS as Readonly<Record<string, { readonly rarity: string } | undefined>>)[kind]?.rarity === "starter";

/** The stacking fork's decks: for each draw card, none, one and two copies; the second arm with a Whistle Stop in each. */
const ladders = (arm: string): Readonly<Record<string, readonly [DeckName, DeckName, DeckName]>> =>
  arm === "with-payoff" ? { salvage_crew: ["plain-stop", "crew-1-stop", "crew-2-stop"], mail_car: ["plain-stop", "mail-1-stop", "mail-2-stop"] } : { salvage_crew: ["plain", "crew-1", "crew-2"], mail_car: ["plain", "mail-1", "mail-2"] };

/** Each fork's population and measure, as forks.json words them. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
  "first-fire": {
    about: "the starter, and the starter with three random cards that are no payoff (one hand a seed), each on every boss and hard fight in the routes measure's shape; whole runs of Act 1",
    units: (_arm, seeds, filler) => [...dummies(seeds, "starter", "starter"), ...dummies(seeds, "starter", "hand", filler), ...runs(seeds, "run", "act1")],
    measure: (r, c) => M.firstFire(r, c.windows, c.line),
  },
  highball: {
    about: "whole runs, three acts",
    units: (_arm, seeds) => runs(seeds, "run", "plain"),
    measure: (r) => M.highball(r),
  },
  "plays-itself": {
    about: "whole runs, three acts; arm berth-a-boss takes a Berth after each boss beaten, its card the run's best car (record.ts bestCar)",
    units: (arm, seeds) => runs(seeds, "run", arm === "berth-a-boss" ? "berth" : "plain"),
    measure: (r) => M.playsItselfFork(r),
  },
  "car-hit": {
    about: "whole runs, three acts",
    units: (_arm, seeds) => runs(seeds, "run", "plain"),
    measure: (r) => M.carHit(r),
  },
  "dining-car": {
    about: "whole runs, three acts (each card reward's offer and take); the jade cars' payback in the four numbers",
    units: (_arm, seeds) => runs(seeds, "run", "plain"),
    measure: (r) => M.diningCar(r, JADE),
  },
  hook: {
    about: "Act 1 runs with health carried",
    units: (_arm, seeds) => runs(seeds, "run", "act1"),
    measure: (r) => M.hook(r, isStarter),
  },
  stacking: {
    about: "the plain deck with none, one and two Salvage Crews or Mail Cars (arm with-payoff: and a Whistle Stop) x the nine plain fights at Act 2's flatcars, from full health",
    units: (arm, seeds) => fightsOf(seeds, PLAIN_FIGHTS, [...new Set(Object.values(ladders(arm)).flat())], "stack", ACT_FLATCARS[2]),
    measure: (r, _c, arm) => M.stacking(r, ladders(arm)),
  },
  chain: {
    about: "the Works deck and the starter on every boss and hard fight in the routes measure's shape; whole runs, three acts",
    units: (_arm, seeds) => [...dummies(seeds, "works", "works"), ...dummies(seeds, "starter", "starter"), ...runs(seeds, "run", "plain")],
    measure: (r, c) => M.chain(r, c.windows),
  },
  "flying-switch": {
    about: "whole runs, three acts, with Flying Switch from the start, with Cowbell, and with neither",
    units: (_arm, seeds) => runs(seeds, "run", "plain", [["flying_switch"], ["brass_bell"], []]),
    measure: (r) => M.flyingSwitch(r),
  },
  hopper: {
    about: "the Ash deck and the same with two Rivet Guns for its Ash Hoppers, on every boss and hard fight in the routes measure's shape, by the reference player and the highball player",
    units: (_arm, seeds) => [...dummies(seeds, "ash", "ash", undefined, ["reference", "highball"]), ...dummies(seeds, "ash-rivets", "ash", undefined, ["reference", "highball"])],
    measure: (r, c) => M.hopper(r, c.windows),
  },
  "armour-plate": {
    about: "the Act 2 deck with Armour Plate (arm armour-plate) or a Cowcatcher (arm cowcatcher) x the nine plain fights at Act 2's flatcars, from full health",
    units: (arm, seeds) => fightsOf(seeds, PLAIN_FIGHTS, [arm === "cowcatcher" ? "act2-cowcatcher" : "act2-armour"], "armour", ACT_FLATCARS[2]),
    measure: (r) => M.armourPlate(r),
  },
  town: {
    about: "the Company Town from full health at Act 2's flatcars: the Act 2 deck by the train-only player, and the Act 2 decks (the reference deck and the four routes) by the reference player",
    units: (_arm, seeds) => [...fightsOf(seeds, ["a2_town"], ["act2"], "town", ACT_FLATCARS[2], "train-only"), ...fightsOf(seeds, ["a2_town"], ACT_DECKS(2), "town", ACT_FLATCARS[2])],
    measure: (r) => M.town(r),
  },
};

// ---- playing the units ------------------------------------------------------------------------------------------------

/** A fight's run seed: the pool's seed, the case and the deck's size; never the arm or the player. */
export const fightSeed = (seed: number, fightKey: string, deck: DeckName): number => mix(seed, mixString(fightKey), mixString(pairOf(deck)));

/** The seats a thread plays from: a player on the arm's game, or on it in the routes measure's shape; each made when first asked for. */
export class Seats {
  private readonly made = new Map<string, { readonly game: Game; readonly bot: Bot }>();
  readonly arm: Game;
  readonly shapedGame: Game;
  private readonly draft: DraftSpec | null;
  constructor(arm: Game, draft: DraftSpec | null) {
    this.arm = arm;
    this.shapedGame = shaped(arm, { masks: [], stress: ROUTE_SHAPE.stress });
    this.draft = draft;
  }

  seat(player: PlayerName, stressed: boolean): { readonly game: Game; readonly bot: Bot } {
    const key = `${player}|${stressed}`;
    let s = this.made.get(key);
    if (s === undefined) {
      const game = stressed ? this.shapedGame : this.arm;
      this.made.set(key, (s = { game, bot: botFor(game, player, this.draft) }));
    }
    return s;
  }
}

const maxHpOf = (game: Game): number => game.content.economy.maxHp;
const deckEntries = (cards: readonly CardKey[], tier: number) => cards.map((c) => ({ card: cardId(c), tier }));
const starterTierOf = (game: Game): number => game.content.tuning.starterTier ?? 0;

/** Plays one unit. */
export function playUnit(seats: Seats, u: Unit): Played {
  switch (u.kind) {
    case "run": {
      const seat = seats.seat(u.player, false);
      return playRun(seat, { ...PLANS[u.plan], loadout: u.loadout }, u.seed, { tag: u.tag, deck: "starter", player: u.player });
    }
    case "fight": {
      const seat = seats.seat(u.player, false);
      const hp = maxHpOf(seat.game);
      const start = fightStart(seat.game, { caseId: fight(u.fight), deck: deckEntries(DECKS[u.deck], starterTierOf(seat.game)), hp, maxHp: hp, flatcars: u.flatcars, seed: fightSeed(u.seed, u.fight, u.deck) });
      return playFight(seat, start, { tag: u.tag, deck: u.deck, player: u.player, seed: u.seed }).record;
    }
    case "dummy": {
      const seat = seats.seat(u.player, true);
      const hp = maxHpOf(seat.game) * ROUTE_SHAPE.stress;
      return playDummy(seat.game, seat.bot, [...DECKS[u.deck], ...u.hand], fight(u.fight) as string, hp, ROUTE_SHAPE.late[1], mix(u.seed, mixString(u.fight)), { tag: u.tag, deck: u.deck, hand: u.hand, player: u.player, seed: u.seed });
    }
    case "payback": {
      const seat = seats.seat("reference", true);
      const ctx = PAYBACK[u.card] ?? fail(`no payback setup for ${u.card}`);
      const hp = maxHpOf(seat.game) * ROUTE_SHAPE.stress;
      const cards: CardKey[] = [...STARTER, u.card, ...(Object.values(ctx.berths) as CardKey[])];
      const start = fightStart(seat.game, {
        caseId: fight(u.fight), deck: deckEntries(cards, starterTierOf(seat.game)), hp, maxHp: hp, flatcars: Math.max(ctx.slot, 3) + 2, berths: ctx.berths, seed: mix(u.seed, mixString(u.card), mixString(u.fight)),
      });
      return playPayback(seat, { card: u.card, arm: u.arm, slot: ctx.slot, start, turns: PAYBACK_TURNS, seed: u.seed });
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
  return { runs: of<RunRecord>("run"), fights: of<FightRecord>("fight"), dummies: of<DummyRecord>("dummy"), paybacks: of<PaybackRecord>("payback") };
}

function lookup(forkId: string, armName: string): { fork: ForkDef; arm: Arm; pop: Population } {
  const forks = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")));
  const fork = forks.find((f) => f.id === forkId) ?? fail(`no fork "${forkId}" in bible/forks.json: ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((a) => a.name === armName) ?? fail(`fork ${forkId} has no arm "${armName}": ${fork.arms.map((a) => a.name).join(", ")}`);
  const pop = POPULATIONS[fork.id] ?? fail(`fork ${fork.id} has no population in players/forks.ts`);
  return { fork, arm, pop };
}

/**
 * The filler hands of fork first-fire: three cards a seed drawn from the reward pool's cards that are no payoff (no
 * scaler of the module's `scales`, as `pnpm discover:routes` reads them), keyed by the seed alone.
 */
export function fillerOf(game: Game): (seed: number) => readonly CardKey[] {
  const pool = rewardPool(game);
  const scalers = new Set(scalersOf(game, pool).scalers.map((s) => s.id));
  const filler = pool.filter((c) => !scalers.has(c) && c in KINDS) as CardKey[];
  if (filler.length === 0) return () => [];
  return (seed) => Array.from({ length: 3 }, (_, i) => filler[Math.floor(unit(mix(seed, 0x6f11, i)) * filler.length)]!);
}

type Job = { readonly fork: string; readonly arm: string; readonly draft: DraftSpec | null; readonly units: readonly Unit[] };

/** Plays the units on `threads` threads, each a run of them in order; the records come back in the units' order. */
async function playAll(game: Game, job: Job, threads: number): Promise<Played[]> {
  const k = Math.max(1, Math.min(threads, job.units.length));
  if (k === 1) return playUnits(game, job.draft, job.units);
  const part = Math.ceil(job.units.length / k);
  const parts = Array.from({ length: k }, (_, i) => job.units.slice(i * part, (i + 1) * part)).filter((p) => p.length > 0);
  const out = await Promise.all(
    parts.map(
      (units) =>
        new Promise<Played[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { lastTrainForks: { ...job, units } satisfies Job } });
          w.once("message", (m: Played[]) => ok(m));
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
  /** Units played, by kind. */
  readonly n: { readonly runs: number; readonly fights: number; readonly dummies: number; readonly paybacks: number };
  readonly population: string;
  /** Who drafted the whole runs: the selective drafter's table, or the run policy. */
  readonly drafter: string;
  readonly measures: unknown;
  /** LN280's four numbers on this arm (measures.ts `fourNumbers`; LN287). */
  readonly four: M.FourNumbers;
  readonly seconds: number;
};

/** The measure's windows and line, read from the harness at run time. */
export const measureCtx = (): MeasureCtx => ({ windows: { early: ROUTE_SHAPE.early, late: ROUTE_SHAPE.late }, line: TARGETS["routes.line"].value });

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number, lift: string | null): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const game = armGame(fork, arm, await loadPack());
  const draft: DraftSpec | null = lift === null ? null : { kind: "lift", table: lift, anyContent: true };
  const seeds = seedsOf(pool, to - from, from);
  const units = [...pop.units(arm.name, seeds, fillerOf(game)), ...fourUnits(seeds)];
  const records = sortRecords(units, await playAll(game, { fork: fork.id, arm: arm.name, draft, units }, threads));
  return {
    fork: fork.id,
    arm: arm.name,
    seeds: { pool, from, to },
    n: { runs: records.runs.length, fights: records.fights.length, dummies: records.dummies.length, paybacks: records.paybacks.length },
    population: pop.about,
    drafter: lift === null ? "the reference player's run policy (no census lift table found)" : `the selective drafter on ${lift}`,
    measures: pop.measure({ ...records, fights: records.fights.filter((f) => !f.tag.startsWith("spread-")) }, measureCtx(), arm.name),
    four: M.fourNumbers(records),
    seconds: Math.round((Date.now() - t0) / 100) / 10,
  };
}

async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: node games/last-train/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]";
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
  const result = await withSlots(workers, ({ slots }) => runChunk(v["fork"]!, v["arm"]!, pool, from, to, slots, lift), { what: `last-train forks ${v["fork"]} ${v["arm"]}` });
  const text = `${JSON.stringify(result, null, 1)}\n`;
  if (v["out"] === undefined) process.stdout.write(text);
  else {
    mkdirSync(dirname(resolve(v["out"])), { recursive: true });
    writeFileSync(resolve(v["out"]), text);
  }
  return 0;
}

if (!isMainThread && (workerData as { lastTrainForks?: Job } | null)?.lastTrainForks !== undefined) {
  const job = (workerData as { lastTrainForks: Job }).lastTrainForks;
  const { fork, arm } = lookup(job.fork, job.arm);
  const base = await loadPack();
  parentPort!.postMessage(playUnits(armGame(fork, arm, base), job.draft, job.units));
} else if (isMainThread && import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}


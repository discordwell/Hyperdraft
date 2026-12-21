// The chunk command of pelagic's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the fork's players, on a range of a seed pool (T4 unit forks, 2026-12-19;
// only-skating's players/forks.ts is the precedent).
//
//   node games/pelagic/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths under `tuning.mech.fall` and
// `tuning.mech.ink`, core `applyOverrides`; a path that does not exist is refused); build the arm's population
// (`POPULATIONS`, with decks.ts); play each unit with its player, recording (record.ts); compute the fork's measure
// (measures.ts); write `{ fork, arm, seeds, n, measures }` as JSON to --out, or print it.
//
// The players (forks.json `player`): the reference player is the engine's searching player (`makeBot(game, { bot: "t2"
// })`), whose leaf adds the fall's and the ink's value, drafting whole runs by the harness's selective drafter where the
// census's lift table is found (`--lift`, else `<runs>/<game>/lab/lift.json` beside the job's chunks; T5's job runs the
// census first), else by its run policy, and the result says which. Beside it: the greedy player (`bot: "greedy"`, F1);
// the never-striking player (the searching player with every strike made a wait, no Bite, and every card that wounds a
// foe unplayable: synthesis 15.4's "no strike and no damage card"; F3, F13); the no-ink player (the searching player
// with her ink struck from every end of the turn; F2's "ink forbidden").
//
// Every arm plays whole runs as it stands (tag "run") on every seed, so the runs' readings are read on every arm on the
// same seeds. A fork's other players read the same fights again from the same start (`Shadow`), so a lead is read on
// paired fights.
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers it)
// and plays on that many threads, the units dealt to them in turn; each unit's record is its own, so the result does not
// depend on the count. Seeds are paired: a run's seed is the pool's; a single fight's is keyed by the pool's seed and the
// fight; never by the arm or the player, so every arm meets the same shuffles.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { CardDef, Game, Json } from "../../../packages/core/src/index.ts";
import { applyOverrides, cardId, contentAt } from "../../../packages/core/src/index.ts";
import type { Bot, BotSpec, DraftSpec, PoolName } from "../../../packages/sim/src/index.ts";
import { isPoolName, makeBot, mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { ROUTE_SHAPE } from "../../../packages/discover/src/routes.ts";
import { shaped } from "../../../packages/discover/src/shape.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { FIGHTS } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import type { Clause, FallCard, Trigger } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import type { LookCount, RouteName, Shape, Stacking } from "./decks.ts";
import { LOOK_COUNTS, ROUTES, SHAPE_DECKS, lookDeck, routeDecks } from "./decks.ts";
import type { MeasureCtx, Records } from "./measures.ts";
import { measuresOf } from "./measures.ts";
import type { DummyRecord, FightRecord, RunPlan, RunRecord, Seat, Shadow } from "./record.ts";
import { RuledBot, fightStart, neverStrikes, noInk, playDummy, playFight, playRun } from "./record.ts";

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

/** The probe pack, loaded when a chunk plays: the forks file, its arms and its populations are read without it. */
export const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

// ---- the players ------------------------------------------------------------------------------------------------------

export const PLAYERS = ["reference", "greedy", "never-strikes", "no-ink"] as const;
export type PlayerName = (typeof PLAYERS)[number];

/** A clause that wounds a foe with no strike: damage, and Vent (the hunter takes for each food). */
const wounds = (c: Clause): boolean => c.do === "damage" || c.do === "vent";

/** A trigger that fires with no strike: every one but those a strike fires (`strikes`, `shoalStrike`). */
const unstruck = (t: Trigger): boolean => t.when !== "strikes" && t.when !== "shoalStrike";

/** A card that wounds a foe with no strike: a face's clauses, a trigger that needs no strike, or a source's as it is laid. */
export function woundsWithNoStrike(card: FallCard): boolean {
  const clauses = [...card.faces.flatMap((f) => [...(f.does ?? []), ...(f.triggers ?? []).filter(unstruck).flatMap((t) => t.does)]), ...(card.source?.onLay ?? [])];
  return clauses.some(wounds);
}

/** Mana no turn holds: a card that costs it is never played (the fall pays the mana; core spends no energy, so core's own `noPlay` mask does not reach a card). */
const OUT_OF_REACH = 99;

/**
 * The game the never-striking player plays (synthesis 15.4: no strike and no damage card): every card that wounds a foe
 * with no strike costs mana no turn holds, at both tiers; a source that wounds as it is laid is laid for its mana alone.
 */
export function neverStrikingGame(game: Game): Game {
  const cards = { ...game.content.cards } as Record<string, CardDef>;
  for (const [id, def] of Object.entries(cards)) {
    const c = cardOf(game, cardId(id));
    if (def.type === "junk" || c === null || !woundsWithNoStrike(c)) continue;
    const kept: FallCard =
      c.kind === "source"
        ? { ...c, source: { ...c.source!, onLay: (c.source?.onLay ?? []).filter((x) => !wounds(x)) } }
        : { ...c, faces: c.faces.map((f) => ({ ...f, cost: { generic: OUT_OF_REACH, pips: {} } })) as unknown as FallCard["faces"] };
    cards[id] = { ...def, mech: { ...def.mech, [FALL]: kept as unknown as Json } } as CardDef;
  }
  return { ...game, content: { ...game.content, cards: cards as Game["content"]["cards"] } };
}

export function specFor(player: PlayerName, draft: DraftSpec | null): BotSpec {
  const bot = player === "greedy" ? "greedy" : "t2";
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

/** One thing played: a whole run (with the fork's shadows); a fight from full health; a fight in the routes measure's shape. */
export type Unit =
  | { readonly kind: "run"; readonly tag: string; readonly player: PlayerName; readonly shadows: readonly ShadowName[]; readonly shape: Shape | null; readonly seed: number }
  | { readonly kind: "fight"; readonly tag: string; readonly looks: LookCount; readonly fight: string; readonly seed: number }
  | { readonly kind: "dummy"; readonly tag: string; readonly route: RouteName; readonly deck: string; readonly fight: string; readonly seed: number };

/** The shadows a fork's runs play, by name (the seats are made on the thread). */
export type ShadowName = "greedy" | "never-strikes" | "without";

export type Played = RunRecord | FightRecord | DummyRecord;

/** The routes measure's fights (`pnpm discover:routes`): every hard fight and boss. */
export const ROUTES_FIGHTS: readonly string[] = FIGHTS.filter((f) => f.tier !== "normal").map((f) => f.key);
/** Act 1's fights, plain, hard and its boss: where the stacking fork's starter decks are read from full health. */
export const ACT1_FIGHTS: readonly string[] = FIGHTS.filter((f) => f.act === 1).map((f) => f.key);

/** The keepsakes fork keeps-place reads (LN139). */
export const PLACE_KEEPSAKES: readonly string[] = ["hollow-stone", "lantern-shard"];

/** A seed of the chunk and its place in the pool, so a population reads "the pool's first N" the same however the job is cut. */
export type Seed = { readonly seed: number; readonly at: number };

const runsOf = (seeds: readonly Seed[], tag: string, o: { readonly player?: PlayerName; readonly shadows?: readonly ShadowName[]; readonly shape?: Shape } = {}): Unit[] =>
  seeds.map((s): Unit => ({ kind: "run", tag, player: o.player ?? "reference", shadows: o.shadows ?? [], shape: o.shape ?? null, seed: s.seed }));

/** The arm's base runs: every seed, with the fork's shadows. */
const base = (seeds: readonly Seed[], shadows: readonly ShadowName[] = []): Unit[] => runsOf(seeds, "run", { shadows });

/** A route's decks in the routes measure's shape, on the pool's first `ROUTE_SHAPE.fights` seeds, one fight each, the fights in turn. */
const routeReads = (seeds: readonly Seed[], route: RouteName, decks: readonly string[]): Unit[] =>
  seeds.filter((s) => s.at < ROUTE_SHAPE.fights).flatMap((s) => decks.map((deck): Unit => ({ kind: "dummy", tag: deck, route, deck, fight: ROUTES_FIGHTS[s.at % ROUTES_FIGHTS.length]!, seed: s.seed })));

export type Population = {
  readonly about: string;
  readonly units: (seeds: readonly Seed[]) => Unit[];
};

/** Each fork's population, as forks.json words it. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
  foe: {
    about: "whole runs, three acts; each fight played again from the same start by the greedy player",
    units: (seeds) => base(seeds, ["greedy"]),
  },
  "ink-bill": {
    about: "whole runs, three acts, by the reference player and again by the no-ink player",
    units: (seeds) => [...base(seeds), ...runsOf(seeds, "no-ink", { player: "no-ink" })],
  },
  bold: {
    about: "whole runs, three acts; each fight played again from the same start by the never-striking player",
    units: (seeds) => base(seeds, ["never-strikes"]),
  },
  "hunter-feed": { about: "whole runs, three acts", units: (seeds) => base(seeds) },
  eel: {
    about: "Gorge's base, partners, partners with the Pelican Eel and the Eel alone, Shoal's and Vent's bases and scalers alone, each on the routes measure's fights (every hard fight and boss, the hunter's health and hers times its stress) on the pool's first 48 seeds; whole runs",
    units: (seeds) => [
      ...routeReads(seeds, "gorge", ["gorge-base", "gorge", "gorge-partners", "gorge-alone"]),
      ...routeReads(seeds, "shoal", ["shoal-base", "shoal-alone"]),
      ...routeReads(seeds, "vent", ["vent-base", "vent-alone"]),
      ...base(seeds),
    ],
  },
  "vent-pay": {
    about: "Vent's base, partners and partners with the Vent Keeper on the routes measure's fights on the pool's first 48 seeds; whole runs, with Hot Plume's share of the boss-3 fight's damage",
    units: (seeds) => [...routeReads(seeds, "vent", ["vent-base", "vent", "vent-partners"]), ...base(seeds)],
  },
  "ink-line": {
    about: "Ink's base, Black Water alone, and Black Water with its partners on the routes measure's fights on the pool's first 48 seeds; whole runs",
    units: (seeds) => [...routeReads(seeds, "ink", ["ink-base", "ink", "ink-alone"]), ...base(seeds)],
  },
  colours: {
    about: "whole runs on Hard from the starter in three shapes: even (the starter), a splash and one colour (players/decks.ts)",
    units: (seeds) => [...base(seeds), ...runsOf(seeds, "shape:splash", { shape: "splash" }), ...runsOf(seeds, "shape:mono", { shape: "mono" })],
  },
  stacking: {
    about: "decks of the starter with none, one and two looks (players/decks.ts) from full health in one of Act 1's fights a seed, in turn; whole runs",
    units: (seeds) => [...seeds.flatMap((s) => LOOK_COUNTS.map((n): Unit => ({ kind: "fight", tag: `looks-${n}`, looks: n, fight: ACT1_FIGHTS[s.at % ACT1_FIGHTS.length]!, seed: s.seed }))), ...base(seeds)],
  },
  practice: { about: "whole runs, three acts", units: (seeds) => base(seeds) },
  opening: { about: "whole runs, three acts", units: (seeds) => base(seeds) },
  "shop-lean": { about: "whole runs, three acts", units: (seeds) => base(seeds) },
  "bite-price": {
    about: "whole runs, three acts; each fight played again from the same start by the never-striking player",
    units: (seeds) => base(seeds, ["never-strikes"]),
  },
  "keeps-place": {
    about: "whole runs, three acts; each fight where Hollow Stone or Lantern Shard is held played again without it, and the first fight after a card is taken played again without that card",
    units: (seeds) => base(seeds, ["without"]),
  },
  // F15, the draw (2026-12-21).
  draw: { about: "whole runs, three acts", units: (seeds) => base(seeds) },
};

// ---- playing the units ------------------------------------------------------------------------------------------------

/** A single fight's run seed: the pool's seed and the fight; never the arm, the deck or the player. */
export const fightSeed = (seed: number, fightKey: string): number => mix(seed, mixString(fightKey));

/** The seats a thread plays from, each made when first asked for. */
export class Seats {
  private readonly made = new Map<string, Seat>();
  private readonly arm: Game;
  private readonly draft: DraftSpec | null;
  constructor(arm: Game, draft: DraftSpec | null) {
    this.arm = arm;
    this.draft = draft;
  }

  private make(key: string, game: Game, name: string, bot: () => Bot): Seat {
    let s = this.made.get(key);
    if (s === undefined) this.made.set(key, (s = { game, bot: bot(), name }));
    return s;
  }

  seat(player: PlayerName): Seat {
    switch (player) {
      case "reference":
        return this.make(player, this.arm, player, () => makeBot(this.arm, specFor("reference", this.draft)));
      case "greedy":
        return this.make(player, this.arm, player, () => makeBot(this.arm, specFor("greedy", this.draft)));
      case "no-ink":
        return this.make(player, this.arm, player, () => new RuledBot(makeBot(this.arm, specFor("reference", this.draft)), "no-ink", noInk));
      case "never-strikes": {
        const g = neverStrikingGame(this.arm);
        return this.make(player, g, player, () => new RuledBot(makeBot(g, specFor("reference", null)), "never-strikes", neverStrikes));
      }
    }
  }

  /** The routes measure's seat: the reference player on the arm's game shaped by the measure's stress; it drafts nothing. */
  shaped(): Seat {
    const g = shaped(this.arm, { masks: [], stress: ROUTE_SHAPE.stress });
    return this.make("shaped", g, "reference", () => makeBot(g, specFor("reference", null)));
  }

  /** A fork's shadow by name: a seat that plays each fight again, or the fight again without a keepsake or a card. */
  shadow(name: ShadowName): Shadow {
    return name === "without" ? { kind: "without", keepsakes: PLACE_KEEPSAKES, card: true } : { kind: "seat", tag: name, seat: this.seat(name) };
  }
}

const maxHpOf = (game: Game): number => game.content.economy.maxHp;
const stackingOf = (game: Game): Stacking => (contentAt(game.content, "tuning.mech.fall.stacking") === "whisk" ? "whisk" : "three");

/** Plays one unit. */
export function playUnit(seats: Seats, u: Unit): Played {
  switch (u.kind) {
    case "run": {
      const seat = seats.seat(u.player);
      const plan: RunPlan = { difficulty: "hard", shadows: u.shadows.map((s) => seats.shadow(s)), ...(u.shape === null ? {} : { starter: SHAPE_DECKS[u.shape] }) };
      return playRun(seat, plan, u.seed, { tag: u.tag });
    }
    case "fight": {
      const seat = seats.seat("reference");
      const d = lookDeck(u.looks, stackingOf(seat.game));
      const hp = maxHpOf(seat.game);
      const start = fightStart(seat.game, { fight: u.fight, deck: d.cards, keepsakes: d.keepsakes, hp, maxHp: hp, seed: fightSeed(u.seed, u.fight) });
      return playFight(seat, start, { tag: u.tag, seed: u.seed }).record;
    }
    case "dummy": {
      const seat = seats.shaped();
      const d = routeDecks(u.route)[u.deck] ?? fail(`route ${u.route} has no deck ${u.deck}`);
      const hp = maxHpOf(seat.game) * ROUTE_SHAPE.stress;
      return playDummy(seat, { fight: u.fight, deck: d.cards, keepsakes: d.keepsakes, hp, maxHp: hp, seed: fightSeed(u.seed, u.fight) }, ROUTE_SHAPE.late[1], { tag: u.tag, deck: u.deck, seed: u.seed });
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

/** The units dealt to `k` threads in turn (unit i to thread i mod k); `gather` puts the records back in the units' order. */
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
          const w = new Worker(new URL(import.meta.url), { workerData: { pelagicForks: { ...job, units } satisfies Job } });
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
  /** Units played, by kind, and the shadow fights the runs played. */
  readonly n: { readonly runs: number; readonly fights: number; readonly dummies: number; readonly shadows: number };
  readonly population: string;
  /** Who drafted the whole runs: the selective drafter's table, or the run policy. */
  readonly drafter: string;
  /** The fork's measure, and the readings of the arm's base runs (measures.ts `measuresOf`). */
  readonly measures: ReturnType<typeof measuresOf>;
  readonly seconds: number;
};

/** The measure's window and line, read from the harness at run time. */
export const measureCtx = (): MeasureCtx => ({ late: ROUTE_SHAPE.late, line: TARGETS["routes.line"].value });

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number, lift: string | null, pack?: Game): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const game = armGame(fork, arm, pack ?? (await loadPack()));
  const draft: DraftSpec | null = lift === null ? null : { kind: "lift", table: lift, anyContent: true };
  const units = pop.units(seedsAt(pool, from, to));
  const played = pack === undefined ? await playAll(game, { fork: fork.id, arm: arm.name, draft, units }, threads) : playUnits(game, draft, units);
  const records = sortRecords(units, played);
  return {
    fork: fork.id,
    arm: arm.name,
    seeds: { pool, from, to },
    n: { runs: records.runs.length, fights: records.fights.length, dummies: records.dummies.length, shadows: records.runs.reduce((n, r) => n + r.shadows.length, 0) },
    population: pop.about,
    drafter: lift === null ? "the reference player's run policy (no census lift table found)" : `the selective drafter on ${lift}`,
    measures: measuresOf(fork.id, records, measureCtx()),
    seconds: Math.round((Date.now() - t0) / 100) / 10,
  };
}

export async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: node games/pelagic/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]";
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
  const result = await withSlots(workers, ({ slots }) => runChunk(v["fork"]!, v["arm"]!, pool, from, to, slots, lift), { what: `pelagic forks ${v["fork"]} ${v["arm"]}` });
  const text = `${JSON.stringify(result, null, 1)}\n`;
  if (v["out"] === undefined) process.stdout.write(text);
  else {
    mkdirSync(dirname(resolve(v["out"])), { recursive: true });
    writeFileSync(resolve(v["out"]), text);
  }
  return 0;
}

if (!isMainThread && (workerData as { pelagicForks?: Job } | null)?.pelagicForks !== undefined) {
  const job = (workerData as { pelagicForks: Job }).pelagicForks;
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

/** Every card key a deck names is a card of the game (by `idOf`). */
export const missingCards = (game: Game, keys: readonly string[]): string[] => keys.filter((k) => game.content.cards[idOf(k) as keyof Game["content"]["cards"]] === undefined && game.content.relics[idOf(k) as keyof Game["content"]["relics"]] === undefined);

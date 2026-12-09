// The chunk command of delve's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the reference player, on a range of a seed pool.
//
//   node games/delve/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, as a variant file writes them:
// core tunings.ts `applyTuning`, which refuses a path that does not exist); build the fork's population (decks.ts's
// decks, the place's fights by `mech.course.place` and tier, acts in order with health and the modules' run state
// carried); play each with the reference player, `makeBot(game, { bot: "t2" })`, recording each turn (record.ts);
// compute the fork's measure (measures.ts); write `{ fork, arm, seeds, n, measures }` as JSON to --out, or print it.
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers
// it) and plays on that many threads, each on its share of the population in order, so the result does not depend on
// the count. Seeds are paired: a fight's run seed is keyed by the pool's seed, the case and the population's pair key,
// never by the arm or the control, so every arm and control meets the same shuffles where its deck allows.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { CaseDef, CaseId, EncSim, EndTurnPayloads, Game, TuningValue } from "../../../packages/core/src/index.ts";
import { applyTuning, payloadsOf, tuningFaults } from "../../../packages/core/src/index.ts";
import type { PoolName } from "../../../packages/sim/src/index.ts";
import { botOptions, isPoolName, makeBot, mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { CourseCaseData, Place } from "../mechanics/types.ts";
import { PLACES } from "../mechanics/types.ts";
import type { DelveTuning, WithMech } from "../mechanics/x4b.ts";
import { WAITS } from "../mechanics/x4b.ts";
import { ARCHETYPES, PLACE_HP, SPIKES, deckFor, swapped } from "./decks.ts";
import * as M from "./measures.ts";
import type { ActRecord, FightRecord, Probes, Seat } from "./record.ts";
import { courseData, fightStart, holdsLight, isWall, playFight } from "./record.ts";

// ---- the forks file -------------------------------------------------------------------------------------------------

export type Arm = { readonly name: string; readonly sets: Readonly<Record<string, TuningValue>> };
export type ForkDef = { readonly id: string; readonly measure: string; readonly direction: string; readonly arms: readonly Arm[]; readonly waits?: string };

export const FORKS_FILE = new URL("../bible/forks.json", import.meta.url);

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
        const sets = typeof y["sets"] === "object" && y["sets"] !== null && !Array.isArray(y["sets"]) ? (y["sets"] as Record<string, TuningValue>) : fail(`fork ${f.id}: arm ${name} has no sets`);
        return { name, sets };
      }),
      ...(typeof x["waits"] === "string" ? { waits: x["waits"] } : {}),
    };
  });
}

function fail(why: string): never {
  throw new Error(why);
}

/** The game with these content paths set: refused, with every fault named, when a path does not exist, holds another kind of value, or already holds it. */
export function applySets(game: Game, sets: Readonly<Record<string, TuningValue>>, name: string): Game {
  if (Object.keys(sets).length === 0) return game;
  const t = { name, title: name, about: name, sets };
  const faults = tuningFaults(game.content, t);
  if (faults.length > 0) throw new Error(`${name} does not apply:\n  ${faults.join("\n  ")}`);
  return { ...game, content: applyTuning(game.content, t) };
}

// ---- the players ----------------------------------------------------------------------------------------------------

/** The reference player (forks.json `player`): the engine's searching player at its default weights. */
export const REFERENCE = { bot: "t2" } as const;

/**
 * Fork fell-light's player: the reference player with every row that lays a wall and a light together taken out of
 * its search. The defining module is wrapped so its menu, its search's seeds and what it grows leave those rows out
 * (a grown row keeps every card of the row it grew from, so no row past one left out is ever reached). The player
 * changes, not the rules: the fight is stepped under the game as it is.
 */
export function withoutWallAndLight(game: Game): Game {
  const p = payloadsOf(game);
  const both = (es: EncSim, payload: string): boolean => {
    const data = p.cards(payload).map((uid) => {
      const card = es.run.deck[uid]?.card;
      return card === undefined ? undefined : courseData(game, card);
    });
    return data.some(isWall) && data.some(holdsLight);
  };
  const grow = p.search.grow;
  const endTurn: EndTurnPayloads = {
    ...p,
    menu: (es) => p.menu(es).filter((x) => !both(es, x)),
    search: {
      seeds: (es, all) => p.search.seeds(es, all).filter((x) => !both(es, x)),
      ...(grow === undefined ? {} : { grow: (es: EncSim, payload: string) => grow(es, payload).filter((x) => !both(es, x)) }),
    },
  };
  const defining = { ...game.rules.mechanics.defining, endTurn };
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

// ---- the populations ------------------------------------------------------------------------------------------------

/** A control of a population: content paths set on top of the arm, or a card swapped in each deck. */
export type Control = { readonly name: string; readonly sets?: Readonly<Record<string, TuningValue>>; readonly swap?: { readonly from: KindKey; readonly to: KindKey } };

/** One thing played: a fight alone at the place's full health, or the place's act in order. `pair` keys its seeds. */
export type Unit = { readonly kind: "fight" | "act"; readonly place: Place; readonly caseId: string | null; readonly deck: string; readonly control: string; readonly seed: number; readonly pair: string };

export type Records = { readonly fights: readonly FightRecord[]; readonly acts: readonly ActRecord[] };

export type Population = {
  readonly about: string;
  readonly player: "reference" | "no-wall-and-light";
  readonly probes: Probes;
  readonly controls: readonly Control[];
  readonly units: (game: Game, seeds: readonly number[]) => Unit[];
  readonly measure: (r: Records) => unknown;
};

/** A fork that cannot be measured yet: what it waits on, by WAITS's words. */
export type Waiting = { readonly waits: readonly string[] };

const AS_IT_IS: Control = { name: "as-it-is" };
const NO_PROBES: Probes = { order: false, beam: false };
const TIER_RANK: Readonly<Record<CaseDef["tier"], number>> = { normal: 0, elite: 1, boss: 2 };

/** The place of a case (`mech.course.place`), or undefined for a case the course does not fight. */
export function placeOf(c: CaseDef): Place | undefined {
  return ((c as WithMech<CaseDef>).mech?.["course"] as CourseCaseData | undefined)?.place;
}

/** The place's fights in order: its ordinary fights, then its elite, then its boss, each in the content's order. */
export function fightsOf(game: Game, place: Place): CaseDef[] {
  return Object.values(game.content.cases)
    .map((c, i) => ({ c, i }))
    .filter((x) => placeOf(x.c) === place)
    .sort((a, b) => TIER_RANK[a.c.tier] - TIER_RANK[b.c.tier] || a.i - b.i)
    .map((x) => x.c);
}

const fightUnits = (game: Game, seeds: readonly number[], places: readonly Place[], decks: (p: Place) => readonly string[], controls: readonly Control[], several = false): Unit[] =>
  seeds.flatMap((seed) =>
    places.flatMap((place) =>
      fightsOf(game, place)
        .filter((c) => !several || c.enemies.length > 1)
        .flatMap((c) => decks(place).flatMap((deck) => controls.map((ctl): Unit => ({ kind: "fight", place, caseId: c.id, deck, control: ctl.name, seed, pair: deck })))),
    ),
  );

const FELL_DECKS = ["starter", ...ARCHETYPES];
const placeDecks = (): readonly string[] => ARCHETYPES;
const SPIKE_DECKS = SPIKES.map((s) => `starter+${s}`);
const PICK_DECK = "starter+pick";

const DEAD_LAMP: Control = { name: "lamp-never-laid", sets: { "tuning.mech.course.dead": [kindId("lamp")] } };
const BRACE_FOR_LAMP: Control = { name: "brace-for-lamp", swap: { from: "lamp", to: "brace" } };
const LODE_SILENT: Control = { name: "lode-silent", sets: { "tuning.mech.course.lodeHeard": false } };

/** Each fork's population and measure, as forks.json words them; a fork that cannot be measured yet says what it waits on. */
export const POPULATIONS: Readonly<Record<string, Population | Waiting>> = {
  "fell-turn": {
    about: "the Fell's fights x the bare starter and the Fell's four decks, each fight alone at the Fell's full health",
    player: "reference",
    probes: { order: true, beam: false },
    controls: [AS_IT_IS],
    units: (g, seeds) => fightUnits(g, seeds, ["fell"], () => FELL_DECKS, [AS_IT_IS]),
    measure: (r) => M.fellTurn(r.fights),
  },
  "fell-light": {
    about: "the Fell's several-foe fights x the starter and the Fell's four decks x three controls (as it is; the Lampstone never laid; a Brace in each Lampstone's place), for a player that never lays a wall and a light in one turn",
    player: "no-wall-and-light",
    probes: NO_PROBES,
    controls: [AS_IT_IS, DEAD_LAMP, BRACE_FOR_LAMP],
    units: (g, seeds) => fightUnits(g, seeds, ["fell"], () => FELL_DECKS, [AS_IT_IS, DEAD_LAMP, BRACE_FOR_LAMP], true),
    measure: (r) => M.fellLight(r.fights),
  },
  "spike-bill": {
    about: "the Fell's act in order (health carried, a quarter of full health healed between fights, the modules' run state carried; no forge) x the starter plus each spike, plus a Pick, and plus Struck Lode with its loose ore silent",
    player: "reference",
    probes: NO_PROBES,
    controls: [AS_IT_IS, LODE_SILENT],
    units: (_g, seeds) =>
      seeds.flatMap((seed) => [
        ...[...SPIKE_DECKS, PICK_DECK].map((deck): Unit => ({ kind: "act", place: "fell", caseId: null, deck, control: AS_IT_IS.name, seed, pair: "starter+one" })),
        { kind: "act", place: "fell", caseId: null, deck: "starter+lode", control: LODE_SILENT.name, seed, pair: "starter+one" },
      ]),
    measure: (r) => M.spikeBill(r.acts, SPIKE_DECKS, PICK_DECK),
  },
  walls: {
    about: "every place's fights x its four decks",
    player: "reference",
    probes: NO_PROBES,
    controls: [AS_IT_IS],
    units: (g, seeds) => fightUnits(g, seeds, PLACES, placeDecks, [AS_IT_IS]),
    measure: (r) => M.walls(r.fights),
  },
  "won-fight": {
    about: "every place's fights x its four decks",
    player: "reference",
    probes: NO_PROBES,
    controls: [AS_IT_IS],
    units: (g, seeds) => fightUnits(g, seeds, PLACES, placeDecks, [AS_IT_IS]),
    measure: (r) => M.wonFight(r.fights),
  },
  "seam-pay": {
    about: "every place's fights x its four decks",
    player: "reference",
    probes: NO_PROBES,
    controls: [AS_IT_IS],
    units: (g, seeds) => fightUnits(g, seeds, PLACES, placeDecks, [AS_IT_IS]),
    measure: (r) => M.seamPay(r.fights),
  },
  "course-length": {
    about: "the Salt's and the Noon Hall's fights x the four decks of their place, with the order and the four-times beam probes",
    player: "reference",
    probes: { order: true, beam: true },
    controls: [AS_IT_IS],
    units: (g, seeds) => fightUnits(g, seeds, ["salt", "hall"], placeDecks, [AS_IT_IS]),
    measure: (r) => M.courseLength(r.fights),
  },
  draw: {
    about: "every place's fights x its four decks",
    player: "reference",
    probes: NO_PROBES,
    controls: [AS_IT_IS],
    units: (g, seeds) => fightUnits(g, seeds, PLACES, placeDecks, [AS_IT_IS]),
    measure: (r) => M.draw(r.fights),
  },
  // Its policies price an ore at a share of the course's own value of it at the search's leaf, and its acts forge
  // between fights: neither exists until X4b lands (x4b.ts step 5 deletes these WAITS entries, and this line stops
  // compiling until the policies are built on the landed value and hub).
  "dig-price": { waits: [WAITS.value, WAITS.hub] },
};

// ---- playing a population -------------------------------------------------------------------------------------------

const starterTierOf = (game: Game): number => (game.content.tuning as Partial<DelveTuning>).starterTier ?? 1;

/** The seats a thread plays from: one for each control, its game the arm's with the control on top. */
function seatsFor(armGame: Game, pop: Population): Map<string, { readonly seat: Seat; readonly control: Control }> {
  const params = botOptions(REFERENCE).t2;
  return new Map(
    pop.controls.map((control) => {
      const game = applySets(armGame, control.sets ?? {}, `control ${control.name}`);
      const botGame = pop.player === "no-wall-and-light" ? withoutWallAndLight(game) : game;
      return [control.name, { control, seat: { game, botGame, bot: makeBot(botGame, REFERENCE), params, probes: pop.probes } }];
    }),
  );
}

function deckOf(game: Game, unit: Unit, control: Control) {
  const deck = deckFor(unit.deck, unit.place, starterTierOf(game));
  return (control.swap === undefined ? deck : swapped(deck, control.swap.from, control.swap.to)).map((c) => ({ card: kindId(c.key), tier: c.tier }));
}

const fightSeed = (unit: Unit, caseId: string): number => mix(unit.seed, mixString(caseId), mixString(unit.pair));

/** Plays one unit: a fight alone at the place's full health, or the place's act in order. */
export function playUnit(seat: Seat, control: Control, unit: Unit): FightRecord | ActRecord {
  const deck = deckOf(seat.game, unit, control);
  const maxHp = PLACE_HP[unit.place];
  const meta = { place: unit.place, deck: unit.deck, control: unit.control, seed: unit.seed };
  if (unit.kind === "fight") {
    const caseId = unit.caseId ?? fail("a fight unit names its case");
    return playFight(seat, fightStart(seat.game, { caseId: caseId as CaseId, deck, hp: maxHp, maxHp, mech: null, seed: fightSeed(unit, caseId) }), meta).record;
  }
  // The act in order: health carried with a quarter of full health healed between fights (sim.ts `playAct`), the
  // modules' run state carried (the noise's act count, the course's ore); the forge waits on X4b.
  const fights: FightRecord[] = [];
  let hp = maxHp;
  let mech = null as Parameters<typeof fightStart>[1]["mech"];
  for (const c of fightsOf(seat.game, unit.place)) {
    const { record, end } = playFight(seat, fightStart(seat.game, { caseId: c.id, deck, hp, maxHp, mech, seed: fightSeed(unit, c.id) }), meta);
    fights.push(record);
    if (!record.won) return { ...meta, cleared: false, fights };
    mech = end.run.mech ?? null;
    hp = Math.min(maxHp, record.hpEnd + Math.round(maxHp / 4));
  }
  return { ...meta, cleared: fights.length > 0, fights };
}

/** Plays units in order on this thread. */
export function playUnits(armGame: Game, pop: Population, units: readonly Unit[]): (FightRecord | ActRecord)[] {
  const seats = seatsFor(armGame, pop);
  return units.map((u) => {
    const s = seats.get(u.control) ?? fail(`no control ${u.control}`);
    return playUnit(s.seat, s.control, u);
  });
}

const isAct = (r: FightRecord | ActRecord): r is ActRecord => "cleared" in r;

/** The arm's game: the pack with the arm's sets. */
export function armGame(fork: ForkDef, arm: Arm, base: Game = pack): Game {
  return applySets(base, arm.sets, `fork ${fork.id}, arm ${arm.name}`);
}

type Job = { readonly fork: string; readonly arm: string; readonly units: readonly Unit[] };

function lookup(forkId: string, armName: string): { fork: ForkDef; arm: Arm; pop: Population | Waiting } {
  const forks = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")));
  const fork = forks.find((f) => f.id === forkId) ?? fail(`no fork "${forkId}" in bible/forks.json: ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((a) => a.name === armName) ?? fail(`fork ${forkId} has no arm "${armName}": ${fork.arms.map((a) => a.name).join(", ")}`);
  const pop = POPULATIONS[fork.id] ?? fail(`fork ${fork.id} has no population in players/forks.ts`);
  return { fork, arm, pop };
}

/** Plays the units on `threads` threads, each a run of them in order; the records come back in the units' order. */
async function playAll(game: Game, job: Job, pop: Population, threads: number): Promise<(FightRecord | ActRecord)[]> {
  const k = Math.max(1, Math.min(threads, job.units.length));
  if (k === 1) return playUnits(game, pop, job.units);
  const size = Math.ceil(job.units.length / k);
  const parts = Array.from({ length: k }, (_, i) => job.units.slice(i * size, (i + 1) * size)).filter((p) => p.length > 0);
  const out = await Promise.all(
    parts.map(
      (units) =>
        new Promise<(FightRecord | ActRecord)[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { delveForks: { ...job, units } satisfies Job } });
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
  /** Fights or acts played. */
  readonly n: number;
  readonly population: string;
  readonly measures: unknown;
  readonly waits?: readonly string[];
  readonly seconds: number;
};

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const seeds = { pool, from, to };
  const note = fork.waits === undefined ? [] : [fork.waits];
  if ("waits" in pop) return { fork: fork.id, arm: arm.name, seeds, n: 0, population: "none: it waits", measures: null, waits: [...pop.waits, ...note], seconds: 0 };
  const game = armGame(fork, arm);
  const units = pop.units(game, seedsOf(pool, to - from, from));
  const records = await playAll(game, { fork: fork.id, arm: arm.name, units }, pop, threads);
  const measures = pop.measure({ fights: records.filter((r): r is FightRecord => !isAct(r)), acts: records.filter(isAct) });
  return { fork: fork.id, arm: arm.name, seeds, n: records.length, population: pop.about, measures, ...(note.length > 0 ? { waits: note } : {}), seconds: Math.round((Date.now() - t0) / 100) / 10 };
}

async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: node games/delve/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>]";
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
  const result = await withSlots(workers, ({ slots }) => runChunk(v["fork"]!, v["arm"]!, pool, from, to, slots), { what: `delve forks ${v["fork"]} ${v["arm"]}` });
  const text = `${JSON.stringify(result, null, 2)}\n`;
  if (v["out"] === undefined) process.stdout.write(text);
  else {
    mkdirSync(dirname(resolve(v["out"])), { recursive: true });
    writeFileSync(resolve(v["out"]), text);
  }
  return 0;
}

if (!isMainThread && (workerData as { delveForks?: Job } | null)?.delveForks !== undefined) {
  const job = (workerData as { delveForks: Job }).delveForks;
  const { fork, arm, pop } = lookup(job.fork, job.arm);
  if ("waits" in pop) throw new Error(`fork ${fork.id} waits: ${pop.waits.join("; ")}`);
  parentPort!.postMessage(playUnits(armGame(fork, arm), pop, job.units));
} else if (isMainThread && import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}

// The chunk command of delve's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for its player, on a range of a seed pool.
//
//   node games/delve/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--difficulty hard] [--out <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, as a variant file writes them:
// core tunings.ts `applyTuning`, which refuses a path that does not exist); build the fork's population (decks.ts's
// decks, the place's fights by `mech.course.place` and tier, acts in order with health and the modules' run state
// carried, and for dig-price the forge between fights; whole runs for mason-blow, temper-step and light-room); play
// each with the reference player, `makeBot(game, { bot: "t2" })`, or a policy of it, recording each turn (record.ts),
// and the whole runs with the strong player (runs.ts); compute the fork's measure (measures.ts); write
// `{ fork, arm, seeds, n, measures }` as JSON to --out, or print it.
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers
// it) and plays on that many threads, each on its share of the population in order, so the result does not depend on
// the count. Seeds are paired: a fight's run seed is keyed by the pool's seed, the case and the population's pair key,
// never by the arm or the control, so every arm and control meets the same shuffles where its deck allows. A whole
// run's seed is the pool's seed itself, so every road, arm and control of a fork plays the same seeds.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { CaseDef, CaseId, Difficulty, EncSim, EndTurnPayloads, Game, GameState, TuningValue } from "../../../packages/core/src/index.ts";
import { applyHub, applyTuning, cloneState, createLog, hubOffers, payloadsOf, starterTier, tuningFaults } from "../../../packages/core/src/index.ts";
import type { BotSpec, PoolName } from "../../../packages/sim/src/index.ts";
import { botOptions, isPoolName, makeBot, mix, mixString, seedsOf } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { forksJob } from "../../../packages/sim/src/forks-file.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { oreCount } from "../mechanics/course/forge.ts";
import type { CourseCaseData, Place, Road } from "../mechanics/types.ts";
import { COURSE, PLACES, ROADS } from "../mechanics/types.ts";
import { ARCHETYPES, PLACE_HP, SPIKES, deckFor, swapped } from "./decks.ts";
import * as M from "./measures.ts";
import type { ActRecord, DeckEntry, FightRecord, ForgeRecord, Probes, Seat } from "./record.ts";
import { courseData, fightStart, holdsLight, isWall, playFight } from "./record.ts";
import type { Grant, RunPlan } from "./runs.ts";
import { STRONG, STRONG_ORE, oreAt, playRun } from "./runs.ts";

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
 * The engine's player a population is played by: in every chunk the population's own (the reference player, or the
 * strong player for whole runs, runs.ts `STRONG`); a test may play the greedy one.
 */
export type Player = BotSpec & { readonly bot: "t2" | "greedy" };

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

/**
 * A control of a population: content paths set on top of the arm, a card swapped in each deck, the ore priced at a
 * share by the player (dig-price), or cards granted in a whole run beside its plan's (light-room).
 */
export type Control = {
  readonly name: string;
  readonly sets?: Readonly<Record<string, TuningValue>>;
  readonly swap?: { readonly from: KindKey; readonly to: KindKey };
  readonly oreShare?: number;
  readonly grants?: readonly Grant[];
};

/** A fight alone at the place's full health, or the place's act in order. `pair` keys its seeds. */
export type FightUnit = { readonly kind: "fight" | "act"; readonly place: Place; readonly caseId: string | null; readonly deck: string; readonly control: string; readonly seed: number; readonly pair: string };

/** A whole run on the population's plan `deck`, its seed the pool's own. */
export type RunUnit = { readonly kind: "run"; readonly deck: string; readonly control: string; readonly seed: number };

/** One thing played. */
export type Unit = FightUnit | RunUnit;

export type Records = { readonly fights: readonly FightRecord[]; readonly acts: readonly ActRecord[]; readonly runs: readonly M.ForkRun[] };

export type Population = {
  readonly about: string;
  /** The reference player; it held to no row with a wall and a light (fell-light); or the strong player of whole runs (runs.ts `STRONG`, ore at `STRONG_ORE`). */
  readonly player: "reference" | "no-wall-and-light" | "strong";
  readonly probes: Probes;
  /** An act in order takes the forge's offers between fights, the first listed until none is (the sim's run policy). */
  readonly forge?: boolean;
  /** Whole runs: each plan by its deck name (runs.ts). */
  readonly plans?: Readonly<Record<string, RunPlan>>;
  /** Whole runs play Hard, whatever the chunk's `--difficulty`. */
  readonly hard?: boolean;
  readonly controls: readonly Control[];
  readonly units: (game: Game, seeds: readonly number[]) => Unit[];
  readonly measure: (r: Records) => unknown;
};

const AS_IT_IS: Control = { name: "as-it-is" };
const NO_PROBES: Probes = { order: false, beam: false };
const TIER_RANK: Readonly<Record<CaseDef["tier"], number>> = { normal: 0, elite: 1, boss: 2 };

/** The place of a case (`mech.course.place`), or undefined for a case the course does not fight. */
export function placeOf(c: CaseDef): Place | undefined {
  return (c.mech?.["course"] as CourseCaseData | undefined)?.place;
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

/** dig-price's four policies (forks.json): ore at none, half, all and twice the course's own value of it. "ore-none" prices ore at nothing; it still digs where a dig is the best hit left. */
export const ORE_POLICIES: readonly Control[] = [
  { name: "ore-none", oreShare: 0 },
  { name: "ore-half", oreShare: 0.5 },
  { name: "ore-as-priced", oreShare: 1 },
  { name: "ore-twice", oreShare: 2 },
];

// ---- whole runs (T4 round 4: mason-blow, temper-step, light-room; synthesis 13.15 and 16.4) --------------------------

/**
 * The forge's orders of synthesis 13.15's whole runs (synthesis/r6/probe/y.sh): the wall first and then the road's
 * scaler (Drive Home, the smith's edges); the mason raises the Fold before the wall.
 */
const FORGE_CAIRN: readonly KindKey[] = ["wall", "drive", "chisel", "mattock", "pick", "sledge", "brace"];
const FORGE_MASON: readonly KindKey[] = ["fold", "wall", "drive", "mattock", "chisel", "pick", "sledge", "brace"];
const FORGE_SMITH: readonly KindKey[] = ["wall", "chisel", "mattock", "pick", "sledge", "drive", "brace"];

/** Two of a road's kind, after the third and the sixth fight won (forks.json; 13.15: the middle of the meadow and the caves' opening). */
const twoAfter = (kind: KindKey): Grant[] => [{ kind, after: 3 }, { kind, after: 6 }];

/**
 * Each road from its first-morning seed with two of its kind (forks.json mason-blow): Cairns for the cairn road,
 * Drystone Walls for the mason, and for the smith two edges raised at the forge (no edge raised past the starter's tier
 * once two are). light-room reads the smith the same way.
 */
export const ROAD_PLANS: Readonly<Record<Road, RunPlan>> = {
  cairn: { road: "cairn", grants: twoAfter("cairn"), forge: FORGE_CAIRN, raisedCap: null },
  mason: { road: "mason", grants: twoAfter("wall"), forge: FORGE_MASON, raisedCap: null },
  edge: { road: "edge", grants: [], forge: FORGE_SMITH, raisedCap: 2 },
};

/** The smith with every edge it draws raised at the forge as ore allows (forks.json temper-step): no cap. */
export const SMITH_EVERY_EDGE: RunPlan = { ...ROAD_PLANS.edge, raisedCap: null };

/**
 * mason-blow's mason: its two walls and a Topple after the sixth fight won, in every arm, so that arm `topple-fold` (a
 * Topple under a Fold hits once more for each wall it throws) has a card to read. With walls alone no deck held a Topple
 * and the arm played as as-decided (T4 round 4's forks unit). Round 5's mason took a Topple too (synthesis 13.15).
 */
export const MASON_WITH_TOPPLE: RunPlan = { ...ROAD_PLANS.mason, grants: [...twoAfter("wall"), { kind: "topple", after: 6 }] };

/** light-room's card, and its two controls: the deck without it, and with it given at the starter's tier after the third fight won. */
const LIGHT_ROOM: KindKey = "lightroom";
const WITHOUT_IT: Control = { name: "without-light-the-room" };
const WITH_IT: Control = { name: "with-light-the-room", grants: [{ kind: LIGHT_ROOM, after: 3 }] };

const runUnits = (seeds: readonly number[], decks: readonly string[], controls: readonly Control[]): Unit[] =>
  seeds.flatMap((seed) => decks.flatMap((deck) => controls.map((c): Unit => ({ kind: "run", deck, control: c.name, seed }))));

/** Each fork's population and measure, as forks.json words them. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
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
  "dig-price": {
    about: "each of the three acts in order (health carried, a quarter of full health healed between fights, the modules' run state carried, the forge's offers taken between fights) x its four decks x four policies of the reference player (ore at none, half, as the course prices it, twice)",
    player: "reference",
    probes: NO_PROBES,
    forge: true,
    controls: ORE_POLICIES,
    units: (_g, seeds) =>
      seeds.flatMap((seed) => PLACES.flatMap((place) => ARCHETYPES.flatMap((deck) => ORE_POLICIES.map((p): Unit => ({ kind: "act", place, caseId: null, deck, control: p.name, seed, pair: deck }))))),
    measure: (r) => M.digPrice(r.acts, ORE_POLICIES.map((p) => p.name)),
  },
  "mason-blow": {
    about: "whole runs on Hard for the strong player x the three roads from their seeds (two Cairns, two Drystone Walls, after fights 3 and 6 won, and the mason a Topple after fight 6; the smith's edges raised at the forge, two at most)",
    player: "strong",
    probes: NO_PROBES,
    hard: true,
    plans: { ...ROAD_PLANS, mason: MASON_WITH_TOPPLE },
    controls: [AS_IT_IS],
    units: (_g, seeds) => runUnits(seeds, ROADS, [AS_IT_IS]),
    measure: (r) => M.masonBlow(r.runs),
  },
  "temper-step": {
    about: "whole runs on Hard for the strong player x the smith from its seed with every edge it draws raised at the forge, and the cairn road and the mason from their seeds with two of their kind after fights 3 and 6 won",
    player: "strong",
    probes: NO_PROBES,
    hard: true,
    plans: { ...ROAD_PLANS, edge: SMITH_EVERY_EDGE },
    controls: [AS_IT_IS],
    units: (_g, seeds) => runUnits(seeds, ROADS, [AS_IT_IS]),
    measure: (r) => M.temperStep(r.runs),
  },
  "light-room": {
    about: "whole runs on Hard for the strong player x the three roads from their seeds (two of their kind after fights 3 and 6 won; the smith's edges raised at the forge, two at most) x without Light the Room and with it given at the starter's tier after fight 3 won",
    player: "strong",
    probes: NO_PROBES,
    hard: true,
    plans: ROAD_PLANS,
    controls: [WITHOUT_IT, WITH_IT],
    units: (_g, seeds) => runUnits(seeds, ROADS, [WITHOUT_IT, WITH_IT]),
    measure: (r) => M.lightRoom(r.runs, LIGHT_ROOM, WITH_IT.name, WITHOUT_IT.name),
  },
};

// ---- playing a population -------------------------------------------------------------------------------------------

/**
 * The seats a thread plays from: one for each control, its game the arm's with the control on top, its player the one
 * named or else the population's own (the strong player with ore at `STRONG_ORE` for whole runs, the reference player
 * for the rest).
 */
export function seatsFor(armGame: Game, pop: Population, player?: Player): Map<string, { readonly seat: Seat; readonly control: Control }> {
  const params = botOptions(REFERENCE).t2;
  const who: BotSpec = player ?? (pop.player === "strong" ? STRONG : REFERENCE);
  return new Map(
    pop.controls.map((control) => {
      const game = applySets(armGame, control.sets ?? {}, `control ${control.name}`);
      const searched = pop.player === "no-wall-and-light" ? withoutWallAndLight(game) : game;
      const share = control.oreShare ?? (pop.player === "strong" ? STRONG_ORE : undefined);
      const botGame = share === undefined ? searched : oreAt(searched, share);
      return [control.name, { control, seat: { game, botGame, bot: makeBot(botGame, who), params, probes: pop.probes } }];
    }),
  );
}

function deckOf(game: Game, unit: FightUnit, control: Control) {
  const deck = deckFor(unit.deck, unit.place, starterTier(game));
  return (control.swap === undefined ? deck : swapped(deck, control.swap.from, control.swap.to)).map((c) => ({ card: kindId(c.key), tier: c.tier }));
}

const fightSeed = (unit: FightUnit, caseId: string): number => mix(unit.seed, mixString(caseId), mixString(unit.pair));

/**
 * Between fights, the forge's offers taken as the sim's run policy takes a module's acts: the first listed until none
 * is, through core's own path (`applyHub`, under the L62 guard). Returns the deck at its tiers and the run state after,
 * with the tiers raised and the ore spent.
 */
export function forged(game: Game, end: GameState): { readonly deck: readonly DeckEntry[]; readonly mech: GameState["run"]["mech"]; readonly forge: ForgeRecord } {
  const sim = { game, state: cloneState(end), log: createLog(false) };
  let tiers = 0;
  for (; tiers < 100; tiers++) {
    const [first] = hubOffers(game, sim.state.run);
    if (first === undefined) break;
    applyHub(sim, first.action.id, first.action.payload);
  }
  const deck = Object.values(sim.state.run.deck)
    .filter((c) => c.lifetime === "run")
    .sort((a, b) => a.uid - b.uid)
    .map((c): DeckEntry => ({ card: c.card, tier: c.tier }));
  const ore = oreCount(end.run.mech?.[COURSE] ?? null) - oreCount(sim.state.run.mech?.[COURSE] ?? null);
  return { deck, mech: sim.state.run.mech, forge: { tiers, ore } };
}

/**
 * Plays one unit: a fight alone at the place's full health, or the place's act in order. Regular unless `difficulty`
 * names Hard (the job's chunks play Regular; T5 r3 reads the first minute on Hard beside it).
 */
export function playUnit(seat: Seat, control: Control, unit: FightUnit, forge = false, difficulty: Difficulty = "regular"): FightRecord | ActRecord {
  const deck = deckOf(seat.game, unit, control);
  const maxHp = PLACE_HP[unit.place];
  const meta = { place: unit.place, deck: unit.deck, control: unit.control, seed: unit.seed };
  if (unit.kind === "fight") {
    const caseId = unit.caseId ?? fail("a fight unit names its case");
    return playFight(seat, fightStart(seat.game, { caseId: caseId as CaseId, deck, hp: maxHp, maxHp, mech: null, seed: fightSeed(unit, caseId), difficulty }), meta).record;
  }
  // The act in order: health carried with a quarter of full health healed between fights (sim.ts `playAct`), the
  // modules' run state carried (the noise's act count, the course's ore), and where the population forges, the forge's
  // offers taken after each fight won (the sim's `forgeUp`): the next fight plays the raised deck with the ore left.
  const fights: FightRecord[] = [];
  let hp = maxHp;
  let mech = null as Parameters<typeof fightStart>[1]["mech"];
  let cards: readonly DeckEntry[] = deck;
  for (const c of fightsOf(seat.game, unit.place)) {
    const { record, end } = playFight(seat, fightStart(seat.game, { caseId: c.id, deck: cards, hp, maxHp, mech, seed: fightSeed(unit, c.id), difficulty }), meta);
    if (!record.won) {
      fights.push(record);
      return { ...meta, cleared: false, fights };
    }
    if (forge) {
      const after = forged(seat.game, end);
      fights.push({ ...record, forge: after.forge });
      cards = after.deck;
      mech = after.mech ?? null;
    } else {
      fights.push(record);
      mech = end.run.mech ?? null;
    }
    hp = Math.min(maxHp, record.hpEnd + Math.round(maxHp / 4));
  }
  return { ...meta, cleared: fights.length > 0, fights };
}

/** Plays one whole run on its plan, the control's grants beside the plan's, on Hard (runs.ts). */
export function playRunUnit(seat: Seat, control: Control, unit: RunUnit, plan: RunPlan): M.ForkRun {
  const p = control.grants === undefined ? plan : { ...plan, grants: [...plan.grants, ...control.grants] };
  return { ...playRun(seat, p, unit.seed, "hard"), deck: unit.deck, control: unit.control };
}

type Played = FightRecord | ActRecord | M.ForkRun;

/**
 * Plays units in order on this thread, by the population's own player unless a test names another; fights and acts at
 * Regular unless named, whole runs on Hard.
 */
export function playUnits(armGame: Game, pop: Population, units: readonly Unit[], player?: Player, difficulty: Difficulty = "regular"): Played[] {
  const seats = seatsFor(armGame, pop, player);
  return units.map((u) => {
    const s = seats.get(u.control) ?? fail(`no control ${u.control}`);
    if (u.kind === "run") return playRunUnit(s.seat, s.control, u, pop.plans?.[u.deck] ?? fail(`no plan "${u.deck}" in the population`));
    return playUnit(s.seat, s.control, u, pop.forge === true, difficulty);
  });
}

const isRun = (r: Played): r is M.ForkRun => "result" in r;
const isAct = (r: Played): r is ActRecord => "cleared" in r;
const isFight = (r: Played): r is FightRecord => !isRun(r) && !isAct(r);

/** The arm's game: the pack with the arm's sets. */
export function armGame(fork: ForkDef, arm: Arm, base: Game = pack): Game {
  return applySets(base, arm.sets, `fork ${fork.id}, arm ${arm.name}`);
}

/** A thread's share of a chunk; `player` is absent in every chunk the job runs (the population's own plays). */
type Job = { readonly fork: string; readonly arm: string; readonly units: readonly Unit[]; readonly difficulty: Difficulty; readonly player?: Player };

function lookup(forkId: string, armName: string): { fork: ForkDef; arm: Arm; pop: Population } {
  const forks = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")));
  const fork = forks.find((f) => f.id === forkId) ?? fail(`no fork "${forkId}" in bible/forks.json: ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((a) => a.name === armName) ?? fail(`fork ${forkId} has no arm "${armName}": ${fork.arms.map((a) => a.name).join(", ")}`);
  const pop = POPULATIONS[fork.id] ?? fail(`fork ${fork.id} has no population in players/forks.ts`);
  return { fork, arm, pop };
}

/** Plays the units on `threads` threads, each a run of them in order; the records come back in the units' order. */
async function playAll(game: Game, job: Job, pop: Population, threads: number): Promise<Played[]> {
  const k = Math.max(1, Math.min(threads, job.units.length));
  if (k === 1) return playUnits(game, pop, job.units, job.player, job.difficulty);
  const size = Math.ceil(job.units.length / k);
  const parts = Array.from({ length: k }, (_, i) => job.units.slice(i * size, (i + 1) * size)).filter((p) => p.length > 0);
  const out = await Promise.all(
    parts.map(
      (units) =>
        new Promise<Played[]>((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { delveForks: { ...job, units } satisfies Job } });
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
  /** Fights, acts or whole runs played. */
  readonly n: number;
  readonly population: string;
  readonly measures: unknown;
  readonly waits?: readonly string[];
  /** Present when the chunk played Hard: a whole-run population's always, a fight's or an act's when named (the job plays those at Regular). */
  readonly difficulty?: "hard";
  readonly seconds: number;
};

/**
 * One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads; fights and acts at Regular unless
 * named, whole runs on Hard. The population's own player plays unless `player` names another (a test's greedy player).
 */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number, difficulty: Difficulty = "regular", player?: Player): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const seeds = { pool, from, to };
  const note = fork.waits === undefined ? [] : [fork.waits];
  const game = armGame(fork, arm);
  const units = pop.units(game, seedsOf(pool, to - from, from));
  const records = await playAll(game, { fork: fork.id, arm: arm.name, units, difficulty, ...(player === undefined ? {} : { player }) }, pop, threads);
  const measures = pop.measure({ fights: records.filter(isFight), acts: records.filter(isAct), runs: records.filter(isRun) });
  const hard = difficulty === "hard" || pop.hard === true;
  return {
    fork: fork.id, arm: arm.name, seeds, n: records.length, population: pop.about, measures,
    ...(note.length > 0 ? { waits: note } : {}), ...(hard ? { difficulty: "hard" as const } : {}), seconds: Math.round((Date.now() - t0) / 100) / 10,
  };
}

async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: node games/delve/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--difficulty hard] [--out <file>]";
  let v: Record<string, string | undefined>;
  try {
    v = parseArgs({ args: [...argv], options: { fork: { type: "string" }, arm: { type: "string" }, pool: { type: "string", default: "dev" }, from: { type: "string" }, to: { type: "string" }, workers: { type: "string", default: "1" }, difficulty: { type: "string", default: "regular" }, out: { type: "string" } } }).values;
  } catch (e) {
    console.error(`${e instanceof Error ? e.message : String(e)}\n${usage}`);
    return 2;
  }
  const from = Number(v["from"]);
  const to = Number(v["to"]);
  const workers = Number(v["workers"]);
  const pool = v["pool"] ?? "dev";
  const difficulty = v["difficulty"];
  if (difficulty !== "regular" && difficulty !== "hard") {
    console.error(usage);
    return 2;
  }
  if (v["fork"] === undefined || v["arm"] === undefined || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to <= from || !Number.isInteger(workers) || workers < 1 || !isPoolName(pool)) {
    console.error(usage);
    return 2;
  }
  if (pool === "frozen") {
    console.error("the forks are measured on dev seeds (confirm to confirm); the frozen pool is the review stops'");
    return 2;
  }
  const result = await withSlots(workers, ({ slots }) => runChunk(v["fork"]!, v["arm"]!, pool, from, to, slots, difficulty), { what: `delve forks ${v["fork"]} ${v["arm"]}` });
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
  parentPort!.postMessage(playUnits(armGame(fork, arm), pop, job.units, job.player, job.difficulty));
} else if (isMainThread && import.meta.main) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? (e.stack ?? e.message) : String(e));
      process.exit(1);
    },
  );
}

// The chunk command of only-skating's forks job (bible/forks.json `job`; the probes stage runs it, harness/jobs/T5.job.ts):
// one arm of one fork on its population, for the fork's players, on a range of a seed pool.
//
//   node games/only-skating/players/forks.ts --fork <id> --arm <name> --pool dev --from <n> --to <n> --workers <n> [--out <file>] [--lift <file>]
//
// From yard/. In steps: read bible/forks.json; apply the arm's `sets` (content paths, core `applyOverrides`; a path that
// does not exist is refused); build the arm's population (`POPULATIONS`); play each unit with its player, recording
// (record.ts); compute the fork's measure, LN315's five readings, T5's rows and the starter-alone level (measures.ts);
// write `{ fork, arm, seeds, n, measures }` as JSON to --out, or print it.
//
// The players (forks.json `player`): the reference player is the ladder's reference rung, else its search rung
// (harness/jobs/ladder.ts `rungsOf`), whose leaf adds both modules' value and whose run policy answers the gods' offer as
// the module's weighing lists it; the lookahead is the ladder's measuring player (`measuringRung`), whose rollouts answer
// the offer in the weighing's place (LN345, LN642). Both draft by the harness's selective drafter where the census's lift
// table is found (`--lift`, else `<runs>/<game>/lab/lift.json` beside the job's chunks; T5's job runs the census first),
// with none by the run policy, and the result says which. A deck plan drafts as the reference player does and takes, of
// the cards offered, only what its plan takes (`PlanBot`); the 540 census and the starter-alone level take no card.
//
// It holds `--workers` slots of the machine's worker lock while it plays (inside the job, the job's own lease covers it)
// and plays on that many threads, the units dealt to them in turn; each unit's record is its own, so the result does not
// depend on the count. Seeds are paired: a run's seed is the pool's; a placed fight's or a wait's is keyed by the pool's
// seed and the fight, never by the arm or the player, so every arm meets the same shuffles.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, ActionKey, Game, GameState, Json, Observation } from "../../../packages/core/src/index.ts";
import { applyOverrides, contentAt, newRun, seed as seedOf } from "../../../packages/core/src/index.ts";
import type { Bot, BotSpec, Decision, DraftSpec, PoolName, PublicModel } from "../../../packages/sim/src/index.ts";
import { isPoolName, makeBot, mix, mixString, parseFlags, seedsOf } from "../../../packages/sim/src/index.ts";
import { withSlots } from "../../../packages/lock/src/index.ts";
import { withDead } from "../../../packages/discover/src/census.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { measuringRung, rungsOf } from "../../../harness/jobs/ladder.ts";
import { LIMITS, TARGETS } from "../../../harness/targets.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";
import { featsOn } from "../mechanics/feats.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Arm as Bargain, BlessingId, DebtRun, DebtTuning, LineView, Symbols } from "../mechanics/types.ts";
import { BLESSINGS_OF, DEBT } from "../mechanics/types.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import type { Act, CensusDeck, PlanName, Waiter } from "./decks.ts";
import { ACT_SIZE, CENSUS, CENSUS_ADDS, PLANS, TWO_SPINS, WAITERS, cardRead, kitBlessings, kitDeck, kitParts, planPick, planTakes, waiterPlan } from "./decks.ts";
import type { MeasureCtx, Records } from "./measures.ts";
import { measuresOf } from "./measures.ts";
import type { FightRecord, RunPlan, RunRecord, Seat, WaitRecord } from "./record.ts";
import { debtRunOf, fightStart, freeAndClear, lineView, neutralGame, playFight, playRun, playWait } from "./record.ts";

const GAME_ID = "only-skating";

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

type Offer = DebtTuning["offer"];

/** The arm's game played under another offer (the debt's own switch: `always`, `never`). */
export const offerGame = (game: Game, offer: Offer | null): Game => (offer === null ? game : applySets(game, { "tuning.mech.debt.offer": offer }, `the offer ${offer}`));

/** The arm's game with the 540 printing `TWO_SPINS` spins at every tier (LN646), set on its line data by path. */
export function twoSpinGame(game: Game): Game {
  const def = (game.content.cards as Readonly<Record<string, Parameters<typeof cardLineOf>[1]>>)["five_forty"] ?? fail("the 540 is not in the pack");
  const line = cardLineOf(game, def) ?? fail("the 540 carries no line data");
  const symbols = line.symbols.map((s: Symbols) => ({ ...s, spin: TWO_SPINS })) as unknown as Json;
  return applySets(game, { "cards.five_forty.mech.line.symbols": symbols }, "the 540 at two spins");
}

/** The probe pack, loaded when a chunk plays: the forks file, its arms and its populations are read without it. */
export const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

// ---- the players ------------------------------------------------------------------------------------------------------

/** The forks' players (forks.json `player`): the ladder's reference (or search) rung, and its measuring player with rollouts. */
export const PLAYERS = ["reference", "lookahead"] as const;
export type PlayerName = (typeof PLAYERS)[number];

/** Each player's sim flags, as the ladder states them for this game. */
export function playerFlags(player: PlayerName): readonly string[] {
  const m = readManifest(GAME_ID);
  if (player === "lookahead") return (measuringRung(m) ?? fail("the ladder names no measuring player for this game")).flags;
  const { rungs } = rungsOf(m);
  return (rungs.find((r) => r.id === "reference") ?? rungs.find((r) => r.id === "search") ?? fail("the ladder names no search rung")).flags;
}

/** A player's spec: its flags read by the sim, with the drafter given. */
export function specFor(player: PlayerName, draft: DraftSpec | null): BotSpec {
  const spec = parseFlags(["--game", GAME_ID, ...playerFlags(player)]).spec;
  return draft === null ? spec : { ...spec, draft };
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

const keyed = (obs: Observation, key: string) => obs.legal.find((l) => l.key === key)?.action ?? null;
const decision = (key: ActionKey, d: Decision): Decision => ({ key, steps: d.steps, search: null });

/**
 * A deck plan's drafter (decks.ts): `inner` everywhere, except that a card it takes or buys that the plan does not take
 * is swapped for the card the plan wants most of the same offer, or for skipping the reward (leaving the shop) where the
 * plan takes none. A card the inner player skips stays skipped.
 */
export class PlanBot implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly plan: PlanName;
  constructor(game: Game, inner: Bot, plan: PlanName) {
    this.game = game;
    this.inner = inner;
    this.plan = plan;
    this.name = `${inner.name}, drafting ${plan}`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    const a = keyed(obs, d.key);
    if (a === null || (a.t !== "takeCard" && a.t !== "buyCard")) return d;
    const deck = obs.run.deck.flatMap((c) => {
      const r = cardRead(this.game, c.card as string, c.tier);
      return r === null ? [] : [r];
    });
    const read = cardRead(this.game, a.card as string);
    if (read !== null && planTakes(this.plan, read, deck)) return d;
    const same = obs.legal.filter((l) => l.action.t === a.t);
    const offered = same.flatMap((l) => {
      const r = cardRead(this.game, (l.action as Extract<Action, { t: "takeCard" | "buyCard" }>).card as string);
      return r === null ? [] : [{ l, r }];
    });
    const pick = planPick(this.plan, offered.map((x) => x.r), deck);
    if (pick !== null) return decision(offered.find((x) => x.r === pick)!.l.key, d);
    const away = obs.legal.find((l) => l.action.t === (a.t === "takeCard" ? "skipCard" : "leaveFence"));
    return away === undefined ? d : decision(away.key, d);
  }
}

/** A player that takes no card (the 540 census, the starter-alone level): `inner` everywhere, but a card it would take or buy is skipped, or the shop left. */
export class NoCardBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  constructor(inner: Bot) {
    this.inner = inner;
    this.name = `${inner.name}, taking no card`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    const a = keyed(obs, d.key);
    if (a === null || (a.t !== "takeCard" && a.t !== "buyCard")) return d;
    const away = obs.legal.find((l) => l.action.t === (a.t === "takeCard" ? "skipCard" : "leaveFence"));
    return away === undefined ? d : decision(away.key, d);
  }
}

/**
 * The staller (Q1, synthesis 13.2's "the staller, against the judge"): `inner` everywhere, except that while a Bailiff
 * of hers stands and no landing listed would let a debt go, it rides on wherever riding is listed and their turn would
 * leave her standing.
 */
export class StallBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  constructor(inner: Bot) {
    this.inner = inner;
    this.name = `${inner.name}, stalling for the feat`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    const a = keyed(obs, d.key);
    if (a === null || a.t !== "endTurn" || obs.screen.view !== "encounter") return d;
    const view: LineView | null = lineView(obs);
    const gods = obs.screen.mech?.[DEBT] as unknown as { readonly owed?: readonly { readonly bailiff: string | null }[] } | undefined;
    const standing = (gods?.owed ?? []).some((x) => x.bailiff === "standing");
    if (view === null || !standing || view.lands.some((l) => l.letsGo > 0) || view.ride.takes >= obs.run.hp) return d;
    const ride = obs.legal.find((l) => l.action.t === "endTurn" && l.action.payload === "ride");
    return ride === undefined ? d : decision(ride.key, d);
  }
}

// ---- the units --------------------------------------------------------------------------------------------------------

/**
 * One thing played. A run: by a player, under an offer, drafting by a plan, from a census deck taking no card, with a
 * blessing forced on it from the start, with every blessing's debt dropped as it is taken (`unbound`), by the staller,
 * with its turns read against the neutral foes. A placed fight: a plan's kit at an act's boss (or the Last Park), free
 * and clear. A wait: a waiter's kit in one of an act's plain fights.
 */
export type Unit =
  | {
      readonly kind: "run";
      readonly tag: string;
      readonly seed: number;
      readonly player: PlayerName;
      readonly offer?: Offer;
      readonly plan?: PlanName;
      readonly census?: CensusDeck;
      readonly forced?: BlessingId;
      readonly unbound?: true;
      readonly stall?: true;
      readonly neutral?: true;
    }
  | { readonly kind: "placed"; readonly tag: "placed"; readonly seed: number; readonly plan: PlanName; readonly act: Act; readonly fight: string }
  | { readonly kind: "wait"; readonly tag: "wait"; readonly seed: number; readonly waiter: Waiter; readonly act: 1 | 2 | 3; readonly fight: string };

export type Played = RunRecord | FightRecord | WaitRecord;

/** A seed of the chunk and its place in the pool, so a population reads "the pool's first N" the same however the job is cut. */
export type Seed = { readonly seed: number; readonly at: number };

/**
 * How many of the pool's first seeds each part of a population is played on (forks.json `population`). Timed on the
 * pack at T4 round 4 (one thread): a whole run about 1 s, the lookahead's about 2 s, a census run 0.4 s, a placed fight
 * at an act's boss under 0.1 s and at the Last Park about 9 s, a wait under 0.1 s; so each part is read on enough seeds
 * for a share to about 0.1 either way, the Last Park's on fewer.
 */
export const SEEDS_OF = {
  /** The parties' neutral read on the base runs (LN352; 16 seeds a case). */
  party: 16,
  /** The starter-alone level (LN640). */
  level: 100,
  /** Each deck plan's whole runs. */
  plan: 100,
  /** The 540 census's decks. */
  census: 200,
  /** The staller's runs. */
  stall: 200,
  /** The lookahead's runs. */
  lookahead: 100,
  /** Each blessing forced alone. */
  forced: 40,
  /** Each kit at each act's boss and the Last Park (a fight at the Last Park runs about 9 s, up to 30). */
  placed: 10,
  /** Each waiter in each act's plain fights, one a seed. */
  wait: 100,
} as const;

/** Turns a waiter rides on (LN644's table read eight). */
export const WAIT_TURNS = 8;

const first = (seeds: readonly Seed[], n: number): readonly Seed[] => seeds.filter((s) => s.at < n);

/** What a population knows of the arm it is built for: the arm's name, its bargain, and the fights its content holds. */
export type PopCtx = { readonly arm: string; readonly bargain: Bargain; readonly cases: ReadonlySet<string> };

type RunOpts = Omit<Extract<Unit, { kind: "run" }>, "kind" | "tag" | "seed" | "player"> & { readonly player?: PlayerName };
const runsOf = (seeds: readonly Seed[], tag: string, o: RunOpts = {}): Unit[] => seeds.map((s): Unit => ({ kind: "run", tag, seed: s.seed, player: "reference", ...o }));

/** The arm's base runs (every seed, the parties' read on the pool's first `SEEDS_OF.party`), and the starter-alone level (LN640). */
const base = (seeds: readonly Seed[]): Unit[] => [
  ...seeds.map((s): Unit => ({ kind: "run", tag: "run", seed: s.seed, player: "reference", ...(s.at < SEEDS_OF.party ? { neutral: true as const } : {}) })),
  ...runsOf(first(seeds, SEEDS_OF.level), "starter-alone", { census: "starter" }),
];

/** A grind waiter and a Hands waiter in each act's plain fights (LN644), on the pool's first `SEEDS_OF.wait` seeds. */
const waits = (seeds: readonly Seed[]): Unit[] =>
  first(seeds, SEEDS_OF.wait).flatMap((s) =>
    WAITERS.flatMap((w) =>
      ([1, 2, 3] as const).flatMap((a) => {
        const fights = PLAIN_OF(a);
        return fights.length === 0 ? [] : [{ kind: "wait", tag: "wait", seed: s.seed, waiter: w, act: a, fight: fights[s.at % fights.length]! } satisfies Unit];
      }),
    ),
  );

/** The 540 census's decks (LN512, LN646), Long Rail's only in the codex arm. */
const census540 = (c: PopCtx, seeds: readonly Seed[]): Unit[] =>
  CENSUS.filter((d) => d !== "long-rail" || c.bargain === "codex").flatMap((d) => runsOf(first(seeds, SEEDS_OF.census), `census:${d}`, { census: d }));

/** Each deck plan's whole runs on the pool's first `SEEDS_OF.plan` seeds. */
const plans = (seeds: readonly Seed[]): Unit[] => PLANS.flatMap((p) => runsOf(first(seeds, SEEDS_OF.plan), `plan:${p}`, { plan: p }));

/** The bosses' fights by act, and the Last Park's, where the content holds them. */
export const BOSS_OF: Readonly<Record<Act, string>> = Object.fromEntries(([1, 2, 3, 4] as const).map((a) => [a, FIGHT_KEYS.find((k) => FIGHTS[k]!.act === a && FIGHTS[k]!.tier === "boss") ?? ""])) as Record<Act, string>;
/** Each act's plain fights. */
export const PLAIN_OF = (act: number): readonly string[] => FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act && FIGHTS[k]!.tier === "normal");

const has = (c: PopCtx, key: string): boolean => key !== "" && c.cases.has(fight(key) as string);

export type Population = {
  readonly about: string;
  /** The units of the arm on the chunk's seeds. */
  readonly units: (c: PopCtx, seeds: readonly Seed[]) => Unit[];
};

/** Each fork's population, as forks.json words it, beside the arm's base runs and the starter-alone level. */
export const POPULATIONS: Readonly<Record<string, Population>> = {
  bargain: {
    about:
      "whole runs by the reference player under the weighing, taking every offer and never; the power with no debt (each blessing woken and its debt dropped as taken); the staller; the lookahead's rollouts in the weighing's place; each blessing forced alone from the start, offers refused after; each deck plan's kit placed free and clear at each act's boss and the Last Park",
    units: (c, seeds) => [
      ...base(seeds),
      ...runsOf(seeds, "offer-always", { offer: "always" }),
      ...runsOf(seeds, "offer-never", { offer: "never" }),
      ...runsOf(seeds, "unbound", { unbound: true }),
      ...runsOf(first(seeds, SEEDS_OF.stall), "stall", { stall: true }),
      ...runsOf(first(seeds, SEEDS_OF.lookahead), "lookahead", { player: "lookahead" }),
      ...(BLESSINGS_OF[c.bargain] as readonly BlessingId[]).flatMap((b) => runsOf(first(seeds, SEEDS_OF.forced), `forced:${b}`, { forced: b, offer: "never" })),
      ...first(seeds, SEEDS_OF.placed).flatMap((s) => PLANS.flatMap((p) => ([1, 2, 3, 4] as const).filter((a) => has(c, BOSS_OF[a])).map((a): Unit => ({ kind: "placed", tag: "placed", seed: s.seed, plan: p, act: a, fight: BOSS_OF[a] })))),
    ],
  },
  // T5 r7: god-tricks closed on `lead` and spin-on on `tricks` (run/results/T5/r7/p1/triage.md). Their waiters and their
  // 540 census are still read, beside signature's deck plans.
  signature: {
    about:
      "whole runs by each deck plan (a strict one-kind deck of each kind, one kind and a splash of each, an even mix); beside them, kept from the forks T5 r7 closed, a grind waiter and a Hands waiter riding on for their first turns in each act's plain fights (LN644), and the 540 census: whole runs from the starter, the starter and one 540, the 540 at two spins, a dead card in its place, two 540s, and in the codex arm Long Rail in its place, each taking no card after (LN512, LN646)",
    units: (c, seeds) => [...base(seeds), ...plans(seeds), ...waits(seeds), ...census540(c, seeds)],
  },
};

// ---- playing the units ------------------------------------------------------------------------------------------------

/** A placed fight's or a wait's run seed: the pool's seed and the fight; never the arm or the player. */
export const fightSeed = (seed: number, fightKey: string): number => mix(seed, mixString(fightKey));

/** The game a unit plays: the arm's under its offer, with the census's dead card or the two-spin 540, or neutral. */
type Way = "plain" | "neutral" | "dead" | "two-spins";
const wayOf = (census: CensusDeck | undefined): Way => (census === "dead" ? "dead" : census === "540-two-spins" ? "two-spins" : "plain");

/** The seats a thread plays from, each made when first asked for. */
export class Seats {
  private readonly made = new Map<string, Seat>();
  private readonly games = new Map<string, Game>();
  private readonly arm: Game;
  private readonly draft: DraftSpec | null;
  constructor(arm: Game, draft: DraftSpec | null) {
    this.arm = arm;
    this.draft = draft;
  }

  game(offer: Offer | null, way: Way): Game {
    const key = `${offer}|${way}`;
    let g = this.games.get(key);
    if (g === undefined) {
      const o = offerGame(this.arm, offer);
      g = way === "neutral" ? neutralGame(o) : way === "dead" ? withDead(o) : way === "two-spins" ? twoSpinGame(o) : o;
      this.games.set(key, g);
    }
    return g;
  }

  /** A seat: the player on the game; `draws`: "none" takes no card and removes none (the census), else the arm's drafter; `wrap`: a plan or the staller. */
  seat(player: PlayerName, offer: Offer | null, way: Way, draws: "drafter" | "none", wrap: PlanName | "stall" | null): Seat {
    const key = `${player}|${offer}|${way}|${draws}|${wrap}`;
    let s = this.made.get(key);
    if (s === undefined) {
      const game = this.game(offer, way);
      const spec = draws === "none" ? { ...specFor(player, { kind: "none" }), removesNone: true as const } : specFor(player, this.draft);
      const made = makeBot(game, spec);
      const inner = draws === "none" ? new NoCardBot(made) : made;
      const bot = wrap === null ? inner : wrap === "stall" ? new StallBot(inner) : new PlanBot(game, inner, wrap);
      this.made.set(key, (s = { game, bot }));
    }
    return s;
  }
}

/** A new run with a blessing forced on it as if taken at Act 1's stash: its debt owed, and in the codex arm its price paid. */
export function forcedStart(game: Game, runSeed: number, blessing: BlessingId): GameState {
  const state = newRun(game, { seed: seedOf(runSeed), difficulty: "hard" });
  const t = debtTuning(game);
  const r = debtRunOf(state.run);
  const god = blessingDef(t.bargain, blessing).god;
  const id = r.nextId;
  const next: DebtRun = {
    ...r,
    blessings: [...r.blessings, { id: blessing, god, act: 1, debt: id, awake: false }],
    owed: [...r.owed, { id, god, blessing, act: 1, from: "stash" }],
    nextId: id + 1,
  };
  state.run.mech = { ...state.run.mech, [DEBT]: next as never };
  if (t.bargain === "codex") {
    state.run.maxHp -= t.codex.priceMaxHp;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp - t.codex.priceHp);
  }
  return state;
}

const maxHpOf = (game: Game): number => game.content.economy.maxHp;

/** Plays one unit. */
export function playUnit(seats: Seats, u: Unit): Played {
  switch (u.kind) {
    case "run": {
      const offer = u.offer ?? null;
      const way = wayOf(u.census);
      const seat = seats.seat(u.player, offer, way, u.census === undefined ? "drafter" : "none", u.plan ?? (u.stall === true ? "stall" : null));
      const plan: RunPlan = {
        neutral: u.neutral === true ? seats.seat(u.player, offer, "neutral", "drafter", null) : null,
        difficulty: "hard",
        ...(u.unbound === true ? { unbound: true } : {}),
        ...(u.census === undefined ? {} : { deck: CENSUS_ADDS[u.census] }),
        plan: u.plan ?? null,
      };
      const from = u.forced === undefined ? undefined : forcedStart(seat.game, u.seed, u.forced);
      return playRun(seat, plan, u.seed, { tag: u.tag, player: u.player }, from);
    }
    case "placed": {
      const seat = seats.seat("reference", null, "plain", "drafter", null);
      const g = seat.game;
      const hp = maxHpOf(g);
      const start = fightStart(g, {
        caseId: fight(u.fight), deck: kitDeck(g, u.plan, ACT_SIZE[u.act]), parts: kitParts(u.plan, u.act),
        debt: freeAndClear(kitBlessings(debtTuning(g).bargain, u.plan, u.act), u.act), hp, maxHp: hp, seed: fightSeed(u.seed, u.fight),
      });
      return playFight(seat, start, { tag: "placed", deck: u.plan, player: "reference", seed: u.seed }).record;
    }
    case "wait": {
      const seat = seats.seat("reference", null, "plain", "drafter", null);
      const g = seat.game;
      const hp = maxHpOf(g);
      const plan = waiterPlan(u.waiter);
      const start = fightStart(g, { caseId: fight(u.fight), deck: kitDeck(g, plan, ACT_SIZE[u.act]), parts: kitParts(plan, u.act), hp, maxHp: hp, seed: fightSeed(u.seed, u.fight) });
      return playWait(seat, start, WAIT_TURNS, { tag: "wait", deck: plan, fight: u.fight, act: u.act, seed: u.seed });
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
  return { runs: of<RunRecord>("run"), fights: of<FightRecord>("placed"), waits: of<WaitRecord>("wait") };
}

export function lookup(forkId: string, armName: string): { fork: ForkDef; arm: Arm; pop: Population } {
  const forks = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")));
  const fork = forks.find((f) => f.id === forkId) ?? fail(`no fork "${forkId}" in bible/forks.json: ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((a) => a.name === armName) ?? fail(`fork ${forkId} has no arm "${armName}": ${fork.arms.map((a) => a.name).join(", ")}`);
  const pop = POPULATIONS[fork.id] ?? fail(`fork ${fork.id} has no population in players/forks.ts`);
  return { fork, arm, pop };
}

/** What a population is built from for an arm's game. */
export const popCtx = (arm: string, game: Game): PopCtx => ({ arm, bargain: debtTuning(game).bargain, cases: new Set(Object.keys(game.content.cases)) });

/** The chunk's seeds of a pool, each with its place in it. */
export const seedsAt = (pool: PoolName, from: number, to: number): Seed[] => seedsOf(pool, to - from, from).map((seed, i) => ({ seed, at: from + i }));

/** A thread's work: the fork and arm it plays (each thread loads the pack and applies the arm itself), its drafter and units. */
type Job = { readonly fork: string; readonly arm: string; readonly draft: DraftSpec | null; readonly units: readonly Unit[] };

/**
 * The units dealt to `k` threads in turn (unit i to thread i mod k), so a population whose costly units come together
 * (the lookahead's runs, about ten times a reference run) is spread over every thread; `gather` puts the records back
 * in the units' order.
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
          const w = new Worker(new URL(import.meta.url), { workerData: { forkThread: { ...job, units } satisfies Job } });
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
  readonly n: { readonly runs: number; readonly fights: number; readonly waits: number };
  readonly population: string;
  /** Who played, and who drafted the whole runs: the selective drafter's table, or the run policy. */
  readonly players: Readonly<Record<PlayerName, string>>;
  readonly drafter: string;
  /** The fork's measure, LN315's five readings, T5's rows and the starter-alone level (measures.ts `measuresOf`). */
  readonly measures: ReturnType<typeof measuresOf>;
  readonly seconds: number;
};

/** What the measures read beside the records: the feats (mechanics/feats.ts), the run's blessings, and the safe wait's turns and cost from the harness at run time. */
export const measureCtx = (game: Game): MeasureCtx => ({
  featOn: (bar, act) => featsOn(bar, act).length > 0,
  perRun: debtTuning(game).perRun,
  waitTurns: WAIT_TURNS,
  waitAt: LIMITS["wait.turns"].value,
  waitCost: TARGETS["wait.cost"].value as number,
});

/** One chunk: the arm of the fork on seeds [from, to) of the pool, on `threads` threads. */
export async function runChunk(forkId: string, armName: string, pool: PoolName, from: number, to: number, threads: number, lift: string | null): Promise<ForkResult> {
  const t0 = Date.now();
  const { fork, arm, pop } = lookup(forkId, armName);
  const game = armGame(fork, arm, await loadPack());
  const draft: DraftSpec | null = lift === null ? null : { kind: "lift", table: lift, anyContent: true };
  const units = pop.units(popCtx(arm.name, game), seedsAt(pool, from, to));
  const records = sortRecords(units, await playAll(game, { fork: fork.id, arm: arm.name, draft, units }, threads));
  return {
    fork: fork.id,
    arm: arm.name,
    seeds: { pool, from, to },
    n: { runs: records.runs.length, fights: records.fights.length, waits: records.waits.length },
    population: pop.about,
    players: { reference: playerFlags("reference").join(" "), lookahead: playerFlags("lookahead").join(" ") },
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

// LN557: a thread's work is named for what it is, never by the game's title.
if (!isMainThread && (workerData as { forkThread?: Job } | null)?.forkThread !== undefined) {
  const job = (workerData as { forkThread: Job }).forkThread;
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

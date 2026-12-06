// The stand-in bench (act1-rulings, "The build that leaves Act 1"; game2-players, 2026-12-04). STAND-IN: Acts 2 and
// 3 do not exist yet, so a build that leaves Act 1 is scored on a fixed set of harder fights made from Act 1's own
// cases by overrides: every enemy with more HP and harder hits, every symbol step asking for more, and every wave a
// turn earlier. It answers one question only: does this build grow, or did it scrape by (the owner, BRIEF 5.2: "Are
// you making a proper build or are you just scraping by the skin of your teeth and you're going to get fucked in Act
// Two and Three?"). Every line that prints it says it is a stand-in. When Acts 2 and 3 exist, their fights replace it.
//
// Between them the ten fights ask for damage (Big Sal's office, the Ragman's cage), Block (the Peacoat's Two Swings,
// the fire, the Water Tower's bulls), every symbol (lips, lens and book in Night Court, the cellar and Fulton Street;
// key in the cellar, the Homburg and the fire; boot in Ninth Street and Fulton Street), a sweep (the cellar's and the
// Homburg's rats) and staying power (the cage's boss, the elites).

import type { Amount, CardId, Difficulty, Effect, EnemyDef, Game, GameState, Op, RelicId, StepDef } from "@yard/core";
import { caseDef, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import { encounterState, flat } from "./bot.ts";
import type { Overrides } from "./overrides.ts";
import { applyOverrides } from "./overrides.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";
import { hpAfterFight } from "./harness.ts";
import { publicModel } from "./model.ts";

/** One bench fight: an Act 1 case and what it is made harder by, beyond the bench's enemies (BENCH_SCALE). */
export type BenchFight = {
  readonly key: string;
  readonly case: string;
  /** What it asks of a build, as the bench's report prints it. */
  readonly asks: string;
  /** Symbols added to each of its symbol steps and ways. */
  readonly extra: number;
};

/** The bench's enemies: regulars and elites or bosses (by role) with their HP and every hit times these, rounded up. */
export const BENCH_SCALE = { regular: { hp: 1.8, hits: 1.5 }, elite: { hp: 1.35, hits: 1.25 } } as const;

/** Every wave of a bench fight comes this many turns earlier, never before turn 2 (as Hard's rule 134 moves them). */
export const BENCH_EARLIER = 1;

/** The HP each bench fight starts at: the max, so the score is the build's and not the act's. */
export const BENCH_HP = 70;

/** A death on the bench counts the HP going in and this much more, as the refit's labels count one (fit.ts). */
export const BENCH_DEATH = 100;

export const BENCH: readonly BenchFight[] = [
  { key: "cellar", case: "wine_cellar", asks: "every symbol, a sweep of rats", extra: 1 },
  { key: "court", case: "night_court", asks: "lips, lens and book; Bleeding", extra: 1 },
  { key: "fulton", case: "fulton_street_at_dawn", asks: "lips, boot and key; three steps against muggers", extra: 1 },
  { key: "tower", case: "chalk_on_the_water_tower", asks: "lens and book, then kills or keys; Block against bulls", extra: 1 },
  { key: "fire", case: "smoke_over_tar_street", asks: "Block against a fire nothing can kill; keys", extra: 1 },
  { key: "ninth", case: "ninth_street_shakedown", asks: "boot; a Mack and a Mugger as the last wave", extra: 1 },
  { key: "homburg", case: "the_gray_homburg", asks: "key and book under refilling rats", extra: 1 },
  { key: "sal", case: "big_sals_back_office", asks: "damage: an elite race", extra: 0 },
  { key: "peacoat", case: "twelve_dollars_and_a_watch", asks: "Block against Two Swings", extra: 0 },
  { key: "cage", case: "the_ledger_cage", asks: "staying power: the boss at bench numbers", extra: 0 },
];

const up = (n: number, k: number): number => Math.ceil(n * k);

function scaleAmount(a: Amount, k: number): Amount {
  return typeof a === "number" ? up(a, k) : { ...a, base: up(a.base, k), per: up(a.per, k) };
}

/** An effect with every hit on the player times `k`: attack intents and the Scene's damage. */
function harderEffect(effect: Effect, k: number): Effect {
  return effect.map((op): Op => {
    if (op.op === "attack") return { ...op, amount: scaleAmount(op.amount, k) };
    if (op.op === "damage" && op.target.sel === "player") return { ...op, amount: scaleAmount(op.amount, k) };
    if (op.op === "if") return { ...op, then: harderEffect(op.then, k), else: harderEffect(op.else, k) };
    if (op.op === "delay") return { ...op, effect: harderEffect(op.effect, k) };
    return op;
  });
}

function harderEnemy(e: EnemyDef): EnemyDef {
  const s = e.role === "elite" || e.role === "boss" ? BENCH_SCALE.elite : BENCH_SCALE.regular;
  return { ...e, hp: up(e.hp, s.hp), pattern: { ...e.pattern, actions: e.pattern.actions.map((a) => ({ ...a, effect: harderEffect(a.effect, s.hits) })) as never } };
}

function longerStep(s: StepDef, extra: number): StepDef {
  return { ...s, goals: s.goals.map((g) => (g.goal === "symbols" ? { ...g, count: g.count + extra } : g)) as never };
}

/** The bench's game: every enemy harder (BENCH_SCALE), and each bench fight's case longer, its Scene's hits harder and its waves earlier. */
export function benchGame(game: Game): Game {
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, harderEnemy(e)]));
  const cases = { ...game.content.cases } as Record<string, (typeof game.content.cases)[keyof typeof game.content.cases]>;
  for (const f of BENCH) {
    const c = caseDef(game.content, f.case as never);
    const k = BENCH_SCALE.regular.hits;
    cases[f.case] = {
      ...c,
      beats: c.beats.map((b) => ({ ...b, steps: b.steps.map((s) => longerStep(s, f.extra)) })) as never,
      waves: c.waves.map((w) => (w.turn === null ? w : { ...w, turn: typeof w.turn === "number" ? Math.max(2, w.turn - BENCH_EARLIER) : ([Math.max(2, w.turn[0] - BENCH_EARLIER), Math.max(3, w.turn[1] - BENCH_EARLIER)] as const) })) as never,
      scene: c.scene.pattern === null ? c.scene : { ...c.scene, pattern: { ...c.scene.pattern, actions: c.scene.pattern.actions.map((a) => ({ ...a, effect: harderEffect(a.effect, k) })) as never } },
    };
  }
  return { ...game, content: { ...game.content, enemies: enemies as never, cases: cases as never } };
}

/** A build as an act leaves it: its cards (id, upgraded) and its relics. */
export type BenchBuild = { readonly deck: readonly (readonly [string, boolean])[]; readonly relics: readonly string[] };

/** One bench fight played: the HP it cost (a death counting the HP going in), whether it killed, and its turns. */
export type BenchResult = { readonly fight: string; readonly seed: number; readonly hpLost: number; readonly died: boolean; readonly turns: number };

/** The fight's start: the build at BENCH_HP, its shuffles and rolls keyed by `seed`. */
export function benchStart(bench: Game, build: BenchBuild, fight: BenchFight, seed: number): GameState {
  return encounterState(bench, {
    caseId: fight.case as never,
    difficulty: "regular",
    soured: false,
    deck: build.deck.map(([card, upgraded]) => ({ card: card as CardId, upgraded })),
    relics: build.relics as RelicId[],
    flags: [],
    hp: BENCH_HP,
  }, seed);
}

/** Actions before a bench fight counts as lost. */
const BENCH_CAP = 3000;

/** Plays one bench fight to its end with `bot`. */
export function playBench(bench: Game, build: BenchBuild, fight: BenchFight, seed: number, bot: Bot): BenchResult {
  let state = benchStart(bench, build, fight, seed);
  bot.reset();
  let turns = 0;
  for (let i = 0; i < BENCH_CAP && state.screen.screen === "encounter"; i++) {
    turns = state.screen.enc.turn;
    const obs = observe(bench, state);
    const key = bot.decide(obs, publicModel(bench, state)).key;
    const legal = obs.legal.find((l) => l.key === key);
    if (legal === undefined) throw new Error(`bench: ${bot.name} chose ${key}, which is not legal`);
    const r = step(bench, state, legal.action, { events: false });
    if (!r.ok) throw new Error("bench: a legal action was rejected");
    if (r.state.screen.screen !== "encounter") {
      const won = r.state.run.lastEncounter?.result === "victory";
      // The case's heal comes with its close (rule 96), so the HP it cost is read from the closing step's events.
      const again = won ? step(bench, state, legal.action, { events: true }) : null;
      const end = again === null || !again.ok ? 0 : hpAfterFight(flat(again.events), state.run.hp);
      return { fight: fight.key, seed, hpLost: won ? BENCH_HP - end : BENCH_HP, died: !won, turns };
    }
    state = r.state;
  }
  return { fight: fight.key, seed, hpLost: BENCH_HP, died: true, turns };
}

/** A bench fight's value: minus the HP it cost, and BENCH_DEATH more for a death. */
export function benchValue(r: BenchResult): number {
  return -r.hpLost - (r.died ? BENCH_DEATH : 0);
}

// ---------------------------------------------------------------------------
// Builds that leave Act 1, and the bench's job on the worker pool

/** Acts a build counts for: one act of later fights, eight of them (bible part 1 section 3.2: 8 cases an act). */
export const BENCH_ACT_FIGHTS = 8;

/** The bench's seeds: fight `i` of the bench on sample `k` is keyed by these, the same for every build, so builds are compared on the same shuffles. */
export function benchSeed(k: number, fight: number): number {
  return 61_000_000 + 1000 * k + fight;
}

/** The bench's value of a build on sample `k`: the mean over the bench's fights of benchValue; null (a dead run) is every fight lost. */
export function benchMean(results: readonly BenchResult[] | null): number {
  if (results === null || results.length === 0) return -(BENCH_HP + BENCH_DEATH);
  return results.reduce((a, r) => a + benchValue(r), 0) / results.length;
}

/** Plays every bench fight for `build` on sample `k` with `bot`. */
export function benchBuild(bench: Game, build: BenchBuild, bot: Bot, k: number, fights: readonly BenchFight[] = BENCH): BenchResult[] {
  return fights.map((f, i) => playBench(bench, build, f, benchSeed(k, i), bot));
}

/** The build a run's state holds: its run cards (not the act's Junk) and its relics. */
export function buildOf(state: GameState): BenchBuild {
  return {
    deck: Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => [c.card, c.upgraded] as const),
    relics: [...state.run.relics],
  };
}

/** What sim:bench sends a worker: builds left by `runner`'s runs on `seeds` (or the `builds` given), each played on the bench by `bencher` on `samples` samples, as it is and, with `bare`, without its relics. */
export type BenchJob = {
  readonly game: GameRef;
  readonly overrides: Overrides;
  readonly difficulty: Difficulty;
  readonly runner: BotSpec | null;
  readonly seeds: readonly number[];
  readonly builds?: readonly BenchBuild[];
  readonly bencher: BotSpec;
  readonly samples: number;
  readonly bare: boolean;
};

/** One build on the bench: the run it came from (its seed, and whether it left Act 1 alive), and each bench fight on each sample. */
export type BenchRow = { readonly seed: number; readonly won: boolean; readonly build: BenchBuild | null; readonly results: readonly BenchResult[]; readonly bare: readonly BenchResult[] | null };

/** Plays `runner` through a run on `seed` to its end and returns the build it leaves with, or null if it died. */
export function runBuild(game: Game, runner: Bot, s: number, difficulty: Difficulty): BenchBuild | null {
  let state = newRun(game, { seed: seed(s), difficulty });
  runner.reset();
  const act = state.run.act;
  for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act === act; i++) {
    const obs = observe(game, state);
    const key = runner.decide(obs, publicModel(game, state)).key;
    const legal = obs.legal.find((l) => l.key === key);
    if (legal === undefined) throw new Error(`bench: ${runner.name} chose ${key}, which is not legal`);
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("bench: a legal action was rejected");
    state = r.state;
  }
  return state.screen.screen === "over" && state.screen.result === "lost" ? null : buildOf(state);
}

export async function benchJob(job: BenchJob): Promise<BenchRow[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bench = benchGame(game);
  const bencher = makeBot(bench, job.bencher);
  const runner = job.runner === null ? null : makeBot(game, job.runner);
  return job.seeds.map((s, i) => {
    const build = job.builds?.[i] ?? (runner === null ? null : runBuild(game, runner, s, job.difficulty));
    if (build === null) return { seed: s, won: false, build: null, results: [], bare: null };
    const all = (b: BenchBuild) => Array.from({ length: job.samples }, (_, k) => benchBuild(bench, b, bencher, k)).flat();
    return { seed: s, won: true, build, results: all(build), bare: job.bare ? all({ ...build, relics: [] }) : null };
  });
}

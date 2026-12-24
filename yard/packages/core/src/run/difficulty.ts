// Per-encounter numbers that depend on difficulty and souring (rules 131,
// 133, 135-137, 148). Unit: run layer (U5).

import type { CaseId } from "../ids.ts";
import type { ActDef, CaseDef, CaseStepDef, Difficulty, Economy, EnemyDef, Growth, LeadDef, StepGoals, SymbolsGoal, WaveTurn } from "../content.ts";
import type { Effect } from "../ops.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";
import { cardDef, caseDef } from "../engine/lookup.ts";
import { caseSteps } from "../query.ts";
import type { Bps } from "../math.ts";
import { idiv, mulBps, mulBpsCeil } from "../math.ts";
import { adjusted, economyValue } from "./economy.ts";
import { dealRule } from "../content.ts";
import { isAbout, nobodyComes, runStatics } from "./worn.ts";

/** The symbol way of a step, if it has one (rule 37 allows at most one). */
export function symbolsWay(goals: StepGoals): SymbolsGoal | null {
  for (const g of goals) if (g.goal === "symbols") return g;
  return null;
}

/**
 * The index of the step whose symbol way asks for the most symbols, the earliest on a tie (caseSteps' order); -1 if none.
 * One that asks for a single symbol is a single thing (a knock on a door), and is never the one that asks more.
 */
export function largestSymbolStep(steps: readonly CaseStepDef[]): number {
  let best = -1;
  let bestCount = 1;
  steps.forEach((step, i) => {
    const way = symbolsWay(step.goals);
    if (way !== null && way.count > bestCount) {
      best = i;
      bestCount = way.count;
    }
  });
  return best;
}

/** A step as this setting asks it (SymbolsGoal `hardCount`) and fills it (StepDef `hardOnFill`), and as the run's deal does (content `DealRules` stepsAsk). */
export function asked<S extends { readonly goals: StepGoals; readonly onFill?: Effect; readonly hardOnFill?: Effect }>(game: Game, given: S, difficulty: RunState["difficulty"]): S {
  const step = difficulty === "hard" && given.hardOnFill !== undefined && given.onFill !== given.hardOnFill ? { ...given, onFill: given.hardOnFill } : given;
  // TRIAL think:hers: HERS=asks:12500 in place of Dot's 15000.
  const tried = /(?:^|,)asks:(\d+)/.exec((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env["HERS"] ?? "")?.[1];
  const part = dealRule(game, "stepsAsk") === undefined || tried === undefined ? dealRule(game, "stepsAsk") : (Number(tried) as ReturnType<typeof dealRule<"stepsAsk">>);
  if (!step.goals.some((g) => g.goal === "symbols" && (g.hardCount !== undefined || part !== undefined))) return step;
  const count = (g: SymbolsGoal): number => {
    const n = (difficulty === "hard" ? g.hardCount : undefined) ?? g.count;
    return part === undefined || n < 2 ? n : mulBpsCeil(n, part);
  };
  const goals = step.goals.map((g) => (g.goal === "symbols" ? { goal: g.goal, accepts: g.accepts, count: count(g) } : g)) as unknown as StepGoals;
  return { ...step, goals };
}

function withExtraSymbols(step: CaseStepDef, extra: number): CaseStepDef {
  const goals = step.goals.map((g) => (g.goal === "symbols" ? { ...g, count: g.count + extra } : g)) as unknown as StepGoals;
  return { ...step, goals };
}

/**
 * Rules 134, 148 and Fork 6's offset: a wave's turn `by` turns later
 * (negative: earlier), never before turn 2; a coin's two turns that meet
 * become one.
 */
export function shiftedTurn(turn: WaveTurn, by: number): WaveTurn {
  if (turn === null) return null;
  const at = (n: number) => Math.max(2, n + by);
  if (typeof turn === "number") return at(turn);
  const first = at(turn[0]);
  const second = at(turn[1]);
  return first === second ? first : [first, second];
}

const onHard = new WeakMap<CaseDef, CaseDef>();
/**
 * The case on this difficulty: on Hard with the waves and the beats only Hard has (content `hardWaves`, `hardBeats`) after
 * its own, with whoever is there from the start on Hard (`WaveDef.hardFromTheStart`) in the room, and with a wave on the
 * turn it has there (`WaveDef.hardTurn`).
 */
export function onDifficulty(def: CaseDef, difficulty: Difficulty): CaseDef {
  const there = def.waves.filter((w) => w.hardFromTheStart === true);
  if (difficulty !== "hard" || (def.hardWaves === undefined && def.hardBeats === undefined && there.length === 0 && def.waves.every((w) => w.hardTurn === undefined) && def.beats.every((b) => b.nextTurn !== "hard"))) return def;
  // The beats are in with the rest from here on, so what was made says no more of them.
  const { hardBeats = [], ...own } = def;
  const made = onHard.get(def) ?? {
    ...own,
    enemies: [...def.enemies, ...there.flatMap((w) => w.enemies)],
    waves: [...def.waves.filter((w) => w.hardFromTheStart !== true).map((w) => (w.hardTurn === undefined ? w : { ...w, turn: w.hardTurn })), ...(def.hardWaves ?? [])],
    beats: [...def.beats, ...hardBeats].map((b) => (b.nextTurn === "hard" ? { ...b, nextTurn: true as const } : b)) as unknown as typeof def.beats,
  };
  onHard.set(def, made);
  return made;
}

/**
 * The case as played: every wave's turn 1 earlier on Hard (134) and 1 earlier
 * when soured (148), moved by Fork 6's `waveOffset`, never before turn 2; each
 * step asking its own number on Hard where it has one (SymbolsGoal `hardCount`);
 * and the largest symbol step +1 on Hard in Acts 2 and 3 where the game says so
 * (136), +1 when soured (148), and at the last boss more by what the deck's
 * papers say (readOut), all adding up. "Largest" ties go to the earliest step.
 */
export function effectiveCase(game: Game, run: RunState, caseId: CaseId, soured: boolean): CaseDef {
  const plain = onDifficulty(caseDef(game.content, caseId), run.difficulty);
  const own = caseSteps(plain).some((s) => asked(game, s, run.difficulty) !== s);
  const { optional } = plain;
  // A bonus on the side with a number of its own for Hard asks the one that counts, as a step does.
  const side = optional?.goal.hardCount === undefined ? optional : { ...optional, goal: { goal: optional.goal.goal, accepts: optional.goal.accepts, count: run.difficulty === "hard" ? optional.goal.hardCount : optional.goal.count } };
  const def = own || side !== optional ? { ...plain, optional: side, beats: plain.beats.map((b) => ({ ...b, steps: b.steps.map((s) => asked(game, s, run.difficulty)) as unknown as typeof b.steps })) as unknown as typeof plain.beats } : plain;
  const { economy, tuning } = game.content;
  const later = (tuning.waveOffset ?? 0) - (run.difficulty === "hard" ? economy.hard.waveEarlier : 0) - (soured ? 1 : 0);
  const moved = heldOff(game, run, later === 0 ? def : { ...def, waves: def.waves.map((w) => (w.onItsTurn === true ? w : { ...w, turn: shiftedTurn(w.turn, later) })) });
  const extra = (run.difficulty === "hard" && run.act >= 2 ? economy.hard.largestStepExtra : 0) + (soured ? 1 : 0) + (def.tier === "boss" && run.act === game.content.acts[game.content.acts.length - 1]!.act ? readOut(game, run) : 0);
  // A case with no step (X4b) has no step to grow.
  if (extra === 0 || moved.beats.length === 0) return moved;
  const largest = caseSteps(moved)[largestSymbolStep(caseSteps(moved))]?.key;
  const grown = (step: CaseStepDef): CaseStepDef => (step.key === largest ? withExtraSymbols(step, extra) : step);
  const [first, ...rest] = moved.beats.map((b) => ({ ...b, steps: [grown(b.steps[0]), ...b.steps.slice(1).map(grown)] as const }));
  return { ...moved, beats: [first!, ...rest] };
}

/** The case with what you carry against whoever is still to come: nobody does past the one it is about, or the first of them does so many turns later (ops.ts `arrivals`). */
function heldOff(game: Game, run: RunState, def: CaseDef): CaseDef {
  if (def.waves.length === 0) return def;
  if (nobodyComes(game, run)) return { ...def, waves: def.waves.slice(0, def.waves.findLastIndex((w) => w.enemies.some((s) => isAbout(def, s.enemy))) + 1) };
  const later = runStatics(game, run, "arrivals").reduce((n, s) => n + (s.first === "never" ? 0 : s.first.later), 0);
  const first = def.waves.findIndex((w) => w.turn !== null);
  return later === 0 || first === -1 ? def : { ...def, waves: def.waves.map((w, i) => (i === first ? { ...w, turn: shiftedTurn(w.turn, later) } : w)) };
}

/** What the papers still in the deck make the last boss's largest step ask on top (content `JunkCardDef.lastBossAsks`). */
export function readOut(game: Game, run: RunState): number {
  return Object.values(run.deck).reduce((n, c) => {
    const def = cardDef(game.content, c.card);
    return n + (def.type === "junk" ? (def.lastBossAsks ?? 0) : 0);
  }, 0);
}

/** What `enemyMaxHp` asks of a game: how much Hard adds. */
type HardHealth = { readonly content: { readonly economy: Pick<Economy, "hard"> } };

/**
 * Rule 137: elites and bosses +10% HP on Hard, rounded up. The enemy's own role decides, so a Goon in an elite's case
 * keeps its HP. In a fight that gets ready while it is left alone (`kase`, content `CaseDef.grows`), everybody has the
 * day's part of it; in an elite's or a boss's, he alone, since his boys are as they are anywhere (or `everybody`, where it says so). Whoever lives on other people
 * has their health too.
 */
export function enemyMaxHp(game: HardHealth, run: Pick<RunState, "difficulty">, enemy: EnemyDef): number;
export function enemyMaxHp(game: HardHealth, run: Pick<RunState, "difficulty" | "day">, enemy: EnemyDef, kase: Pick<CaseDef, "grows" | "tier" | "beats"> | undefined): number;
export function enemyMaxHp(game: HardHealth, run: Pick<RunState, "difficulty"> & Partial<Pick<RunState, "day">>, enemy: EnemyDef, kase?: Pick<CaseDef, "grows" | "tier" | "beats">): number {
  const hard = run.difficulty === "hard";
  const base = hard ? (enemy.hardBaseHp ?? enemy.hp) : enemy.hp;
  const hp = hard && (enemy.role === "elite" || enemy.role === "boss") ? mulBpsCeil(base, game.content.economy.hard.eliteBossHp) : base;
  const own = kase?.grows === undefined || (kase.tier !== "normal" && kase.grows.everybody !== true && enemy.role !== "elite" && enemy.role !== "boss") ? hp : mulBpsCeil(hp, grownBy(kase.grows, run.day!));
  // The people he lives on are on top of his own, and no difficulty makes one of them worth more (StepDef `life`).
  return own + (kase?.beats ?? []).flatMap((b) => b.steps).reduce((n, s) => n + (s.life?.enemy === enemy.id ? s.life.each : 0), 0);
}

/** The part of its people's health a fight that gets ready has on `day` (content `Growth`). */
export function grownBy(g: Growth, day: number): Bps {
  const [from, to] = g.days;
  const [least, most] = g.healthBps;
  return day >= to ? most : day <= from ? least : least + idiv((most - least) * (day - from), to - from);
}

/** Rule 131, after the owned relics' leadLifespan changes (V32), which come before Hard's -1. */
export function leadLifespan(game: Game, run: RunState, lead: LeadDef): number {
  return leadDays(game, run, lead.lifespan);
}

/** Any lifespan as a lead is open, such as a soured lead's 2 (rule 118): the relics' changes (V32), then Hard's -1 (rule 131). */
export function leadDays(game: Game, run: RunState, days: number): number {
  return daysOpen(game, run, adjusted(game, run, "leadLifespan", days));
}

/** Rule 131 on any number of days. */
export function daysOpen(game: Game, run: RunState, days: number): number {
  return run.difficulty === "hard" ? Math.max(1, days - game.content.economy.hard.leadLifespan) : days;
}

/** Rules 96 and 133: HP healed after closing a case, after relics (V32). */
export function healAfterCase(game: Game, run: RunState): number {
  return economyValue(game, run, "healAfterCase");
}

/** Rules 133 and 186: the heal between acts, after a boss's rewards and into the act `into` (a share of missing HP, rounded down). */
export function healBetweenActs(game: Game, run: RunState, into?: ActDef): number {
  return mulBps(run.maxHp - run.hp, (into?.healsIn ?? game.content.economy.bossHealMissing)[run.difficulty]);
}

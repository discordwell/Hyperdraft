// Lint 8's readings of the incoming a case shows (part 1 section 5, lint 8;
// bands from section 3.3), over any game, so a probe can read them on content
// with overrides (sim's applyOverrides) as lints.test.ts reads them on noir.
//
// `incomingStill` is lint 8's own reading: the incoming on the screen (rule
// 154) at the start of each of the first 3 turns, the player spending nothing.
//
// `incomingFast` (2026-12-03, for the Act 1 retuning) reads what lint 8's idle
// player never sees: an enemy that arrives, or an action swapped in, when a
// step fills (rules 138, 139). It fills every step at the earliest turn a
// player could with the starting deck and a hand that holds every card
// wanted. Each turn, in the player's turn:
// - a current step that takes no symbols and names enemies: they take up to
//   the starting deck's best turn of damage (`fastPace().kill`), leftmost
//   first, one hit each through the engine (Block absorbs it);
// - then the case takes as many wilds as the deck's best spend shows
//   (`fastPace().wilds`), as a Fill (rule 38), so they move on from a filled
//   step as spent symbols do (rule 33) and every on-fill effect happens.
// Incoming is read as the turn starts (lint 8's reading) and again after those
// fills, when an arrival already shows the intent it acts on this enemy turn
// (rule 54); the turn counts the larger. The wilds and the damage are an upper
// bound on the starting deck (both from one hand, in any order), so an arrival
// comes as early as any player could bring it.

import type { CaseDef, CaseTier, Content, Effect, EnemyUid, FlagId, Game, GameState, Goal } from "@yard/core";
import { SCHEMA, caseSlots, cloneState, contentHash, createLog, encSim, finishEncounter, initialRun, observe, openSteps, opsIn, runEffect, seed, startEncounter, step } from "@yard/core";

/** Part 1 section 3.3's incoming bands, Act 1. */
export const BAND: Record<CaseTier, { readonly low: number; readonly high: number }> = {
  normal: { low: 4, high: 8 },
  elite: { low: 9, high: 14 },
  boss: { low: 10, high: 16 },
};

/** Lint 8's seeds. */
export const SEEDS: readonly number[] = Array.from({ length: 120 }, (_, i) => 1 + i);

/** A case started on the board with the starting deck at full HP, and the flags given. */
function started(game: Game, c: CaseDef, runSeed: number, flags: readonly FlagId[]): GameState {
  const content = game.content;
  const run = initialRun(game, {
    seed: seed(runSeed), difficulty: "regular", forced: {},
    deck: content.starterDeck.map((card) => ({ card, upgraded: false })),
    hp: 70, gold: 99, relics: [], flags: [...flags],
  });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: c.id, soured: false, street: c.street ? { act: 1, day: 2 } : null });
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  return state;
}

function shownIncoming(game: Game, s: GameState): number | null {
  if (s.screen.screen !== "encounter") return null;
  const o = observe(game, s);
  return o.screen.view === "encounter" ? o.screen.incoming.total : null;
}

function endTurn(game: Game, s: GameState): GameState {
  const r = step(game, s, { t: "endTurn", spend: [], optionalFirst: false });
  if (!r.ok) throw new Error("rejected");
  return r.state;
}

/** Lint 8: incoming on the screen at the start of each of the first 3 turns, the player spending nothing. */
export function incomingStill(game: Game, c: CaseDef, runSeed: number, flags: readonly FlagId[]): number[] {
  let state = started(game, c, runSeed, flags);
  const out: number[] = [];
  for (let t = 1; t <= 3; t++) {
    const shown = shownIncoming(game, state);
    if (shown === null) break;
    out.push(shown);
    state = endTurn(game, state);
  }
  return out;
}

export type Pace = { readonly wilds: number; readonly kill: number };

/** The starting deck's best spend in symbols (Hunch included) and its best turn of printed damage to one enemy (Exposed's 3/2 and energy cards included), each within one hand. */
export function fastPace(c: Content): Pace {
  const deck = c.starterDeck.map((id) => c.cards[id]!).filter((d) => d.type !== "junk");
  const combos = <T,>(xs: readonly T[], k: number): T[][] => (k === 0 ? [[]] : xs.flatMap((x, i) => combos(xs.slice(i + 1), k - 1).map((rest) => [x, ...rest])));
  const perms = <T,>(xs: readonly T[]): T[][] => (xs.length === 0 ? [[]] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest])));
  const num = (a: unknown) => (typeof a === "number" ? a : 0);
  let wilds = 0;
  for (const set of combos(deck, Math.min(c.tuning.spendLimit, deck.length))) {
    const shown = set.flatMap((d) => d.symbols);
    const kinds = new Set(shown.filter((s) => s !== "wild")).size;
    const hunch = kinds >= 5 ? c.tuning.hunch.allFive : kinds >= c.tuning.hunch.threshold ? c.tuning.hunch.wilds : 0;
    wilds = Math.max(wilds, shown.length + hunch);
  }
  let kill = 0;
  for (let k = 1; k <= Math.min(c.tuning.draw, deck.length); k++) {
    for (const set of combos(deck, k)) {
      for (const order of perms(set)) {
        let energy = c.economy.energy;
        let exposed = false;
        let dealt = 0;
        for (const d of order) {
          if (d.base.cost > energy) continue;
          energy -= d.base.cost;
          for (const op of opsIn(d.base.effect)) {
            if (op.op === "gainEnergy") energy += num(op.n);
            if (op.op === "damage" && op.target.sel === "chosen") dealt += Math.floor((num(op.amount) * num(op.times) * (exposed ? 3 : 2)) / 2);
            if (op.op === "applyStatus" && op.status === "exposed" && op.target.sel === "chosen") exposed = true;
          }
        }
        kill = Math.max(kill, dealt);
      }
    }
  }
  return { wilds, kill };
}

/** Whether a Defeat goal names this enemy (rule 35). */
function names(goal: Goal, e: { readonly enemy: string; readonly cast: string | null }): boolean {
  if (goal.goal !== "defeat") return false;
  return typeof goal.enemy === "object" ? e.cast === goal.enemy.cast : e.enemy === goal.enemy;
}

/** Runs `effect` in the player's turn of a copy of `state` and returns the copy. */
function inTurn(game: Game, state: GameState, effect: Effect, target: EnemyUid | null): GameState {
  const sim = { game, state: cloneState(state), log: createLog(false) };
  const es = encSim(sim);
  runEffect(es, effect, { source: { src: "case" }, target, subject: null, paired: false }, null);
  if (es.enc.outcome !== null) finishEncounter(es);
  return sim.state;
}

/** Incoming over the first 3 turns with every step filled at the earliest turn (above): each turn the larger of its start and after its fills. */
export function incomingFast(game: Game, c: CaseDef, runSeed: number, flags: readonly FlagId[], pace: Pace = fastPace(game.content)): number[] {
  let state = started(game, c, runSeed, flags);
  const out: number[] = [];
  for (let t = 1; t <= 3 && state.screen.screen === "encounter"; t++) {
    let worst = shownIncoming(game, state) ?? 0;
    const enc = state.screen.enc;
    // Rule 183: when no open step takes symbols, the turn goes into the enemies the open Defeat steps name.
    const open = openSteps(enc.progress);
    if (open.length > 0 && !open.some((s) => s.def.goals.some((g) => g.goal === "symbols"))) {
      let budget = pace.kill;
      for (const e of enc.enemies.filter((x) => open.some((s) => s.def.goals.some((g) => names(g, x))))) {
        const hit = Math.min(budget, e.hp + e.block);
        if (hit <= 0) break;
        budget -= hit;
        state = inTurn(game, state, [{ op: "damage", amount: hit, times: 1, target: { sel: "chosen" } }], e.uid);
        if (state.screen.screen !== "encounter") break;
      }
    }
    if (state.screen.screen === "encounter") state = inTurn(game, state, [{ op: "fill", n: pace.wilds }], null);
    worst = Math.max(worst, shownIncoming(game, state) ?? 0);
    out.push(worst);
    if (state.screen.screen !== "encounter") break;
    state = endTurn(game, state);
  }
  return out;
}

/**
 * Lint 20's largest row (audit item 20): the most enemies on the board at once
 * over a case's first `turns` turns, the player killing nothing, either
 * spending nothing (every wave on its own turn, every arrival the room makes)
 * or filling every step at the earliest turn as `incomingFast` does (every
 * wave a step calls), the larger of the two.
 */
export function largestRow(game: Game, c: CaseDef, runSeed: number, flags: readonly FlagId[], turns = 8, pace: Pace = fastPace(game.content)): number {
  let most = 0;
  for (const fast of [false, true]) {
    let state = started(game, c, runSeed, flags);
    for (let t = 1; t <= turns && state.screen.screen === "encounter"; t++) {
      most = Math.max(most, state.screen.enc.enemies.length);
      if (fast) state = inTurn(game, state, [{ op: "fill", n: pace.wilds }], null);
      if (state.screen.screen !== "encounter") break;
      most = Math.max(most, state.screen.enc.enemies.length);
      state = endTurn(game, state);
    }
  }
  return most;
}

/** Every flag a case's start reads (Scene and enemy swaps, enemy slots of every wave, start progress), so lint 8 measures each version of the case. */
export function startFlags(content: Content, c: CaseDef): FlagId[] {
  const flags = new Set<FlagId>();
  for (const p of [c.scene.pattern, ...caseSlots(c).map((s) => content.enemies[s.enemy]!.pattern)]) for (const sw of p?.swaps ?? []) if (sw.when.swap === "flag") flags.add(sw.when.flag);
  for (const s of caseSlots(c)) if (s.ifFlag !== undefined) flags.add(s.ifFlag);
  return [...flags];
}

/** Each case, and each version a start flag makes. */
export function caseVersions(content: Content): (readonly [CaseDef, readonly FlagId[]])[] {
  return Object.values(content.cases).flatMap((c) => [[c, [] as FlagId[]] as const, ...startFlags(content, c).map((f) => [c, [f]] as const)]);
}

export type IncomingRow = {
  readonly version: string;
  readonly tier: CaseTier;
  /** The band's top. */
  readonly top: number;
  /** Lint 8's top over the seeds, and the fast reading's with the first turn it reached it. */
  readonly still: number;
  readonly fast: number;
  readonly turn: number;
};

/** Both readings' tops per case version, over `seeds`. */
export function incomingTable(game: Game, versions: readonly (readonly [CaseDef, readonly FlagId[]])[], seeds: readonly number[] = SEEDS): IncomingRow[] {
  const pace = fastPace(game.content);
  return versions.map(([c, flags]) => {
    let fast = 0;
    let turn = 0;
    let still = 0;
    for (const sd of seeds) {
      incomingFast(game, c, sd, flags, pace).forEach((x, i) => {
        if (x > fast) [fast, turn] = [x, i + 1];
      });
      still = Math.max(still, ...incomingStill(game, c, sd, flags));
    }
    return { version: `${c.id}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}`, tier: c.tier, top: BAND[c.tier].high, still, fast, turn };
  });
}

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
// fills; the turn counts the larger. An arrival in your turn is just in (rule
// 54, 2026-12-06): it adds nothing to this turn's Incoming and is read from the
// next turn's start. The wilds and the damage are an upper
// bound on the starting deck (both from one hand, in any order), so an arrival
// comes as early as any player could bring it.

import type { CaseDef, CaseTier, Content, Effect, EnemyUid, FlagId, Game, GameState, Goal } from "@yard/core";
import { SCHEMA, caseSlots, cloneState, contentHash, createLog, encSim, finishEncounter, initialRun, observe, openSteps, opsIn, runEffect, seed, startEncounter, step } from "@yard/core";

/**
 * Part 1 section 3.3's incoming bands, Act 1, re-derived by tune-attrition (2026-12-05) from the expert's measured cost
 * (rulings 17 and 22): an ordinary case's first three turns at 5 to 12 (was 4 to 8, which kept every hit under one
 * Block card), and an elite's top at 20 (was 14), moved by the regulars it calls (the Goon's Punch 7); its elites'
 * own sizes are the next step's. tune-fights (2026-12-06) resized the elites to the expert and moved the elite's top to
 * 22: Big Sal now gets up from his desk on turn 2 beside his one boy, and his Shakedown 8 lands with the Goon's Punch 7
 * on the turn after a Grab's Exposed (rule 65).
 */
export const BAND: Record<CaseTier, { readonly low: number; readonly high: number }> = {
  normal: { low: 5, high: 12 },
  elite: { low: 9, high: 22 },
  boss: { low: 10, high: 16 },
};

/**
 * Rule 185: the top an ordinary case's first three turns may reach once the act's calendar has brought its people, by
 * the latest calendar flag the version holds (tune-attrition, 2026-12-05). These are lint 8's idle reading (the starting
 * deck, nothing killed, every Mugger growing), so they sit far above what a deck of day 5 or day 9 meets.
 */
export const CALENDAR_TOP: Readonly<Record<string, number>> = {
  word_out: 30, ragman_paying: 45,
  // Run-whole.md section 3.1 (2026-12-06): Act 2's 40 and 55, Act 3's 48 and 64.
  coyle_asking: 40, dunne_paying: 55,
  league_knows: 48, tenants_out: 64,
};

/**
 * Lint 8's bands by act (run-whole.md section 3.1 and R6, 2026-12-06, first-pass bands, monotone across the acts): Act 2
 * normal 9 to 18, elite 14 to 28, boss 16 to 26 (act2-staged.md section 2); Act 3 normal 10 to 24, elite 16 to 32 (R6:
 * the floor 16, not 14), boss 20 to 32 (act3-staged.md section 1).
 */
export const BANDS: Readonly<Record<number, Record<CaseTier, { readonly low: number; readonly high: number }>>> = {
  1: BAND,
  2: { normal: { low: 9, high: 18 }, elite: { low: 14, high: 28 }, boss: { low: 16, high: 26 } },
  3: { normal: { low: 10, high: 24 }, elite: { low: 16, high: 32 }, boss: { low: 20, high: 32 } },
};

/** Lint 8's band for a case version: its act's and tier's, or the calendar's top for a version that holds its flags (no floor then). */
export function bandOf(c: CaseDef, flags: readonly FlagId[]): { readonly low: number | null; readonly high: number } {
  const tops = flags.map((f) => CALENDAR_TOP[f]).filter((x): x is number => x !== undefined);
  return tops.length === 0 ? BANDS[c.act]![c.tier] : { low: null, high: Math.max(...tops) };
}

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
  startEncounter(sim, { caseId: c.id, soured: false, street: c.street ? { act: c.act, day: 2 } : null });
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

/** fastPace's answer for each content, worked out once: it reads every order of every hand the starting deck can draw. */
const paces = new WeakMap<Content, Pace>();

/** The starting deck's best spend in symbols (Hunch included) and its best turn of printed damage to one enemy (Exposed's 3/2 and energy cards included), each within one hand. */
export function fastPace(c: Content): Pace {
  const known = paces.get(c);
  if (known !== undefined) return known;
  const pace = searchPace(c);
  paces.set(c, pace);
  return pace;
}

function searchPace(c: Content): Pace {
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

/**
 * Each case, and each version a start flag makes. The act's calendar flags (rule 185) come one after another, so their
 * versions are cumulative: from day 5 the first, from day 9 both.
 */
export function caseVersions(content: Content): (readonly [CaseDef, readonly FlagId[]])[] {
  const calendar = content.acts.flatMap((a) => (a.calendar ?? []).map((x) => x.flag));
  // A boss case chosen by flags (rule 107) is met only with them set (tune-fights, 2026-12-06: the Roofs' warned Ragman
  // fights from his first turn), so they are in every version of it.
  const choosing = (c: CaseDef): FlagId[] =>
    content.acts.flatMap((a) => a.boss.variants.filter((v) => v.case === c.id).flatMap((v) => v.when.flatMap((w) => (w.cond === "flag" && w.set ? [w.flag] : []))));
  return Object.values(content.cases).flatMap((c) => {
    const base = choosing(c);
    const flags = startFlags(content, c).filter((f) => !base.includes(f));
    const own = flags.filter((f) => !calendar.includes(f)).map((f) => [c, [...base, f]] as const);
    const read = calendar.filter((f) => flags.includes(f));
    const days = read.map((_, i) => [c, [...base, ...read.slice(0, i + 1)]] as const);
    return [[c, base] as const, ...own, ...days];
  });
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
    return { version: `${c.id}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}`, tier: c.tier, top: bandOf(c, flags).high, still, fast, turn };
  });
}

// What a case shows a player who spends nothing, and the most people it can have in the room, over any game, so a probe
// can read them on content with overrides (sim's applyOverrides) as lints.test.ts reads them on noir.

import type { CaseDef, CaseTier, Content, Effect, EnemyUid, FlagId, Game, GameState, Goal } from "@yard/core";
import { caseSlots, cloneState, contentHash, createLog, encSim, finishEncounter, initialRun, observe, openSteps, opsIn, runEffect, SCHEMA, seed, spendAction, startEncounter, step } from "@yard/core";

/** The seeds the lints read a case on. */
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
  const r = step(game, s, spendAction([]));
  if (!r.ok) throw new Error("rejected");
  return r.state;
}

/** Incoming on the screen at the start of each of the first 3 turns, the player spending nothing. */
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

/** Runs `effect` in the player's turn of a copy of `state` and returns the copy. */
function inTurn(game: Game, state: GameState, effect: Effect, target: EnemyUid | null): GameState {
  const sim = { game, state: cloneState(state), log: createLog(false) };
  const es = encSim(sim);
  runEffect(es, effect, { source: { src: "case" }, target, subject: null, paired: false }, null);
  if (es.enc.outcome !== null) finishEncounter(es);
  return sim.state;
}

/**
 * Lint 20's largest row (audit item 20): the most enemies on the board at once
 * over a case's first `turns` turns, the player killing nothing, either
 * spending nothing (every wave on its own turn, every arrival the room makes)
 * or filling every step at the earliest turn a player could (every wave a step
 * calls), the larger of the two.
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

/** Every flag a case's start reads (Scene and enemy swaps, enemy slots of every wave, start progress), so a lint reads each version of the case. */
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

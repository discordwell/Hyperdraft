// Simulated fights for the behaviour check: every case in the content, 400
// seeds each, played by the random bot through the real `step`. After every
// step it reads each enemy's pattern cursor and shown intent, so it records
// which action each enemy took at each point of its pattern. The claims the
// enemy pages print are then checked against what happened.
//
// The player's HP is raised so fights run long enough to show patterns; no
// pattern reads HP. An enemy that no case brings gets a plain arena of its
// own, so every enemy on the wiki is simulated.

import type { ActionId, CaseDef, CaseId, Content, EnemyId, FlagId, Game, GameState } from "@yard/core";
import { caseId, enemiesOfCase, legalActions, step, stepKey } from "@yard/core";
import { encounterState, rand, randomPolicy } from "@yard/sim";
import type { Behaviour, Claim } from "./behaviour.ts";

export const SEEDS = 400;
export const TOLERANCE_POINTS = 5;
const TURN_CAP = 12;
const ACTION_CAP = 600;
const SIM_HP = 999;

/** One enemy's or one Scene's pattern as one fight showed it: the action at each pattern position seen. */
export type Track = { readonly actions: Map<number, ActionId> };

/** Every enemy's tracks, and every case's Scene tracks. */
export type Tracks = { readonly enemies: Map<EnemyId, Track[]>; readonly scenes: Map<CaseId, Track[]> };

function arenaCase(enemy: EnemyId, act: 1 | 2 | 3): CaseDef {
  return {
    id: caseId(`wiki_arena_${enemy}`),
    name: "Arena",
    act,
    tier: "normal",
    street: false,
    enemies: [{ enemy, cast: null, ownStep: null }],
    scene: { name: "Arena", pattern: null },
    heatTurn: 99,
    steps: [{ key: stepKey("wiki_arena_hold"), name: "Hold on", goals: [{ goal: "survive", turns: TURN_CAP }], onFill: [], startProgress: [] }],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
  };
}

/** The game the simulator plays: the content plus arenas, with room for long fights. */
function simGame(game: Game): { game: Game; cases: CaseId[] } {
  const content = game.content;
  const reached = new Set<EnemyId>();
  for (const def of Object.values(content.cases)) for (const e of enemiesOfCase(content, def)) reached.add(e);
  const arenas = Object.values(content.enemies)
    .filter((e) => !reached.has(e.id))
    .map((e) => arenaCase(e.id, e.acts[0] ?? 1));
  const cases = { ...content.cases };
  for (const a of arenas) cases[a.id] = a;
  const simContent: Content = { ...content, cases, economy: { ...content.economy, maxHp: SIM_HP } };
  return { game: { content: simContent, rules: game.rules }, cases: Object.keys(cases) as CaseId[] };
}

type Live = { readonly enemy: EnemyId; readonly track: Track };

/** Records the shown action at each pattern position, as shown: a swapped action (rule 139) is matched to its claim by checkClaim. */
function record(state: GameState, tracks: Map<number, Live>, scene: Track): void {
  if (state.screen.screen !== "encounter") return;
  for (const e of state.screen.enc.enemies) {
    if (e.intent === null || e.cursor.taken === 0) continue;
    let t = tracks.get(e.uid);
    if (t === undefined) {
      t = { enemy: e.enemy, track: { actions: new Map() } };
      tracks.set(e.uid, t);
    }
    const at = e.cursor.taken - 1;
    if (!t.track.actions.has(at)) t.track.actions.set(at, e.intent.action);
  }
  const sc = state.screen.enc.scene;
  if (sc.intent !== null && sc.cursor.taken > 0 && !scene.actions.has(sc.cursor.taken - 1)) scene.actions.set(sc.cursor.taken - 1, sc.intent.action);
}

/** Plays every case `seeds` times and returns every enemy's and every Scene's tracks. */
export function simulateFights(game: Game, seeds = SEEDS): Tracks {
  const sim = simGame(game);
  const flagIds = Object.keys(game.content.flags) as FlagId[];
  const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const out = new Map<EnemyId, Track[]>();
  const sceneOut = new Map<CaseId, Track[]>();
  for (const id of sim.cases) {
    for (let s = 1; s <= seeds; s++) {
      const r = rand(s * 2654435761 + id.length);
      // Half the fights run with every flag set, so flag swaps and flag-gated enemies show up.
      const flags = s % 2 === 0 ? flagIds : [];
      let state = encounterState(sim.game, { caseId: id, difficulty: "regular", soured: false, deck, relics: [], flags, hp: SIM_HP }, s);
      const tracks = new Map<number, Live>();
      const scene: Track = { actions: new Map() };
      record(state, tracks, scene);
      for (let i = 0; i < ACTION_CAP; i++) {
        if (state.screen.screen !== "encounter" || state.screen.enc.turn > TURN_CAP) break;
        const result = step(sim.game, state, randomPolicy(r, legalActions(sim.game, state)).action, { events: false });
        if (!result.ok) throw new Error(`the simulator's own legal action was rejected in ${id}`);
        state = result.state;
        record(state, tracks, scene);
      }
      for (const t of tracks.values()) {
        const list = out.get(t.enemy) ?? [];
        list.push(t.track);
        out.set(t.enemy, list);
      }
      sceneOut.set(id, [...(sceneOut.get(id) ?? []), scene]);
    }
  }
  return { enemies: out, scenes: sceneOut };
}

export type ClaimResult = {
  readonly claim: Claim;
  readonly ok: boolean;
  /** Actions checked. */
  readonly seen: number;
  /** For odds: the simulated share in percent. */
  readonly measured: number | null;
  readonly detail: string;
};

/**
 * Checks one claim over every track of its enemy or Scene. `swaps` maps an
 * action to the actions a pattern swap (rule 139) can show in its place, so a
 * swapped action counts as the one it replaced.
 */
export function checkClaim(claim: Claim, tracks: readonly Track[], swaps: ReadonlyMap<ActionId, readonly ActionId[]> = new Map()): ClaimResult {
  const is = (got: ActionId, want: ActionId) => got === want || (swaps.get(want)?.includes(got) ?? false);
  switch (claim.kind) {
    case "opens": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        claim.actions.forEach((a, i) => {
          const got = t.actions.get(i);
          if (got === undefined) return;
          seen++;
          if (!is(got, a)) bad++;
        });
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} differ` };
    }
    case "cycle": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i < claim.after) continue;
          seen++;
          if (!is(got, claim.order[(i - claim.after) % claim.order.length]!)) bad++;
        }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} out of order` };
    }
    case "odds": {
      let seen = 0;
      let hits = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i < claim.after) continue;
          seen++;
          if (is(got, claim.action)) hits++;
        }
      const measured = seen === 0 ? 0 : (100 * hits) / seen;
      const ok = seen > 0 && Math.abs(measured - claim.percent) <= TOLERANCE_POINTS;
      return { claim, ok, seen, measured, detail: `stated about ${claim.percent}%, simulated ${measured.toFixed(1)}% over ${seen}` };
    }
    case "neverTwice": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i <= claim.after) continue;
          const prev = t.actions.get(i - 1);
          if (prev === undefined) continue;
          seen++;
          if (is(got, claim.action) && is(prev, claim.action)) bad++;
        }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} repeats in ${seen} pairs` };
    }
  }
}

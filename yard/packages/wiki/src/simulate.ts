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
import { caseId, legalActions, step, stepKey } from "@yard/core";
import { encounterState, rand, randomPolicy } from "@yard/sim";
import type { Behaviour, Claim } from "./behaviour.ts";

export const SEEDS = 400;
export const TOLERANCE_POINTS = 5;
const TURN_CAP = 12;
const ACTION_CAP = 600;
const SIM_HP = 999;

/** One enemy's pattern as one fight showed it: the action at each pattern position seen. */
export type Track = { readonly enemy: EnemyId; readonly actions: Map<number, ActionId> };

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

/** Every enemy type a case can bring: its slots, and summons in its Scene, steps and rival, and in those enemies' patterns. */
export function enemiesOfCase(content: Content, def: CaseDef): Set<EnemyId> {
  const found = new Set<EnemyId>();
  const scan = (x: unknown): void => {
    if (Array.isArray(x)) for (const v of x) scan(v);
    else if (typeof x === "object" && x !== null) {
      const o = x as Record<string, unknown>;
      if (o["op"] === "summon" && typeof o["enemy"] === "string") addEnemy(o["enemy"] as EnemyId);
      for (const v of Object.values(o)) scan(v);
    }
  };
  const addEnemy = (id: EnemyId): void => {
    if (found.has(id)) return;
    found.add(id);
    const e = content.enemies[id];
    if (e !== undefined) scan([e.pattern, e.triggers]);
  };
  for (const slot of def.enemies) addEnemy(slot.enemy);
  scan([def.scene, def.steps, def.optional, def.rival, def.onClose]);
  return found;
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

function record(state: GameState, tracks: Map<number, Track>, swapsBack: ReadonlyMap<EnemyId, ReadonlyMap<ActionId, ActionId>>): void {
  if (state.screen.screen !== "encounter") return;
  for (const e of state.screen.enc.enemies) {
    if (e.intent === null || e.cursor.taken === 0) continue;
    let t = tracks.get(e.uid);
    if (t === undefined) {
      t = { enemy: e.enemy, actions: new Map() };
      tracks.set(e.uid, t);
    }
    const at = e.cursor.taken - 1;
    if (!t.actions.has(at)) t.actions.set(at, swapsBack.get(e.enemy)?.get(e.intent.action) ?? e.intent.action);
  }
}

/** Plays every case `seeds` times and returns every enemy's tracks. */
export function simulateFights(game: Game, behaviours: ReadonlyMap<EnemyId, Behaviour>, seeds = SEEDS): Map<EnemyId, Track[]> {
  const sim = simGame(game);
  const swapsBack = new Map([...behaviours].map(([id, b]) => [id, b.swapsBack] as const));
  const flagIds = Object.keys(game.content.flags) as FlagId[];
  const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const out = new Map<EnemyId, Track[]>();
  for (const id of sim.cases) {
    for (let s = 1; s <= seeds; s++) {
      const r = rand(s * 2654435761 + id.length);
      // Half the fights run with every flag set, so flag swaps and flag-gated enemies show up.
      const flags = s % 2 === 0 ? flagIds : [];
      let state = encounterState(sim.game, { caseId: id, difficulty: "regular", soured: false, deck, relics: [], flags, hp: SIM_HP }, s);
      const tracks = new Map<number, Track>();
      record(state, tracks, swapsBack);
      for (let i = 0; i < ACTION_CAP; i++) {
        if (state.screen.screen !== "encounter" || state.screen.enc.turn > TURN_CAP) break;
        const result = step(sim.game, state, randomPolicy(r, legalActions(sim.game, state)).action, { events: false });
        if (!result.ok) throw new Error(`the simulator's own legal action was rejected in ${id}`);
        state = result.state;
        record(state, tracks, swapsBack);
      }
      for (const t of tracks.values()) {
        const list = out.get(t.enemy) ?? [];
        list.push(t);
        out.set(t.enemy, list);
      }
    }
  }
  return out;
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

/** Checks one claim over every track of its enemy. */
export function checkClaim(claim: Claim, tracks: readonly Track[]): ClaimResult {
  switch (claim.kind) {
    case "opens": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        claim.actions.forEach((a, i) => {
          const got = t.actions.get(i);
          if (got === undefined) return;
          seen++;
          if (got !== a) bad++;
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
          if (got !== claim.order[(i - claim.after) % claim.order.length]) bad++;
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
          if (got === claim.action) hits++;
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
          if (got === claim.action && prev === claim.action) bad++;
        }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} repeats in ${seen} pairs` };
    }
  }
}

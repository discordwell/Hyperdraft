// One typed deep copy per step (tech-core rec 6). Not structuredClone, which
// measured 50x slower. Unit: engine (U1).
//
// Every level is copied with a spread first, so a scalar field added to a
// state type later is carried without a change here. Objects marked readonly
// in state.ts (content defs, forced rolls, frames' effects and contexts) are
// never mutated, so they are shared.

import type { Json } from "../mechanic.ts";
import type {
  EncounterState,
  EnemyState,
  FenceStock,
  GameState,
  OpenLead,
  RunState,
  Screen,
} from "../state.ts";

/** A deep copy of plain JSON. */
function copyJson(v: Json): Json {
  if (v === null || typeof v !== "object") return v;
  // PROBE ONLY (branch probe/take-or-skip): the same copy with plain loops, for speed.
  if (Array.isArray(v)) {
    const a: Json[] = new Array(v.length);
    for (let i = 0; i < v.length; i++) {
      const x = v[i] as Json;
      a[i] = x === null || typeof x !== "object" ? x : copyJson(x);
    }
    return a;
  }
  const out: Record<string, Json> = {};
  const o = v as Record<string, Json>;
  for (const k in o) {
    const x = o[k] as Json;
    out[k] = x === null || typeof x !== "object" ? x : copyJson(x);
  }
  return out;
}

/** A module's state (mechanic.ts) is plain JSON of its own shape, so it is copied whole; absent stays absent. */
function cloneMech(o: { readonly mech?: Record<string, Json> }): { mech?: Record<string, Json> } {
  return o.mech === undefined ? {} : { mech: copyJson(o.mech) as Record<string, Json> };
}

function cloneRun(r: RunState): RunState {
  return {
    ...r,
    ...cloneMech(r),
    // CardInstance is immutable, so the cards are shared and only the record is copied.
    deck: { ...r.deck },
    relics: [...r.relics],
    flags: [...r.flags],
    leads: r.leads.map((l): OpenLead => ({ ...l })),
    offered: [...r.offered],
    closed: [...r.closed],
    actLog: { ...r.actLog },
    // The stops are never changed in place, so they are shared; where the player stands and has been is copied.
    ...(r.map === undefined ? {} : { map: { ...r.map, taken: [...r.map.taken], passed: [...r.map.passed] } }),
  };
}

function cloneEnemy(e: EnemyState): EnemyState {
  return {
    ...e,
    statuses: { ...e.statuses },
    cursor: { ...e.cursor },
    intent: e.intent === null ? null : { ...e.intent },
  };
}

function cloneEncounter(enc: EncounterState): EncounterState {
  const p = enc.piles;
  const pr = enc.progress;
  return {
    ...enc,
    player: { ...enc.player, statuses: { ...enc.player.statuses } },
    piles: {
      ...p,
      window: [...p.window],
      unseen: [...p.unseen],
      hand: p.hand.map((h) => ({ ...h })),
      discard: [...p.discard],
      exhausted: [...p.exhausted],
      habits: [...p.habits],
    },
    enemies: enc.enemies.map(cloneEnemy),
    arrived: [...enc.arrived],
    defeated: [...enc.defeated],
    scene: { ...enc.scene, cursor: { ...enc.scene.cursor }, intent: enc.scene.intent === null ? null : { ...enc.scene.intent } },
    waves: enc.waves.map((w) => ({ ...w })),
    stage: { ...enc.stage },
    progress: {
      ...pr,
      beats: pr.beats.map((b) => ({ steps: b.steps.map((s) => ({ ...s })) })),
      optional: pr.optional === null ? null : { ...pr.optional },
      meter: pr.meter === null ? null : { ...pr.meter },
      held: { symbols: [...pr.held.symbols], wilds: pr.held.wilds },
    },
    swaps: [...enc.swaps],
    turnState: {
      ...enc.turnState,
      bothPlayed: [...enc.turnState.bothPlayed],
      bothPaired: [...enc.turnState.bothPaired],
      bothDead: [...enc.turnState.bothDead],
      ...(enc.turnState.out === undefined ? {} : { out: [...enc.turnState.out] }),
    },
    bonusRewards: [...enc.bonusRewards],
    delayed: [...enc.delayed],
    pending: enc.pending === null ? null : { ...enc.pending, stack: enc.pending.stack.map((f) => ({ ...f })) },
    ...cloneMech(enc),
  };
}

function cloneFence(stock: FenceStock): FenceStock {
  return {
    ...stock,
    cards: stock.cards.map((c) => ({ ...c })),
    ...(stock.secondShelf === undefined ? {} : { secondShelf: stock.secondShelf.map((c) => ({ ...c })) }),
    relics: stock.relics.map((r) => ({ ...r })),
  };
}

function cloneScreen(s: Screen): Screen {
  switch (s.screen) {
    case "encounter":
      return { ...s, enc: cloneEncounter(s.enc) };
    case "reward":
      return { ...s, queue: [...s.queue] };
    case "fence":
      return { ...s, stock: cloneFence(s.stock) };
    case "study":
    case "board":
    case "over":
      return { ...s };
  }
}

/** A deep copy sharing nothing mutable with `s`. Content references (ids, StepDef values from content) may be shared because nothing mutates them. */
export function cloneState(s: GameState): GameState {
  return { ...s, run: cloneRun(s.run), screen: cloneScreen(s.screen) };
}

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

/** Whether a value of plain JSON is a list or a record, which a copy copies further. */
const nests = (v: Json): v is readonly Json[] | { readonly [key: string]: Json } => typeof v === "object" && v !== null;

/**
 * A deep copy of plain JSON. Built key by key: a spread first and then its own keys read again took twice as long, and this
 * is what a preview of a card does most, a third to a half of a Beast! page's time (2026-12-23).
 */
export function copyJson(v: Json): Json {
  if (!nests(v)) return v;
  if (Array.isArray(v)) {
    const out: Json[] = [];
    for (let i = 0; i < v.length; i++) {
      const x = v[i]!;
      out.push(nests(x) ? copyJson(x) : x);
    }
    return out;
  }
  const from = v as Readonly<Record<string, Json>>;
  const out: Record<string, Json> = {};
  for (const k in from) {
    const x = from[k]!;
    out[k] = nests(x) ? copyJson(x) : x;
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
    ...(enc.lots === undefined ? {} : { lots: Object.fromEntries(Object.entries(enc.lots).map(([unit, by]) => [unit, Object.fromEntries(Object.entries(by).map(([status, lots]) => [status, lots.map((l) => ({ ...l }))]))])) }),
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
    ...(enc.down === undefined ? {} : { down: enc.down.map((d) => ({ ...d, enemy: cloneEnemy(d.enemy) })) }),
    ...(enc.tagged === undefined ? {} : { tagged: [...enc.tagged] }),
    ...(enc.taken === undefined ? {} : { taken: [...enc.taken] }),
    ...(enc.rack === undefined ? {} : { rack: [...enc.rack] }),
    arrived: [...enc.arrived],
    defeated: [...enc.defeated],
    scene: { ...enc.scene, cursor: { ...enc.scene.cursor }, intent: enc.scene.intent === null ? null : { ...enc.scene.intent } },
    waves: enc.waves.map((w) => ({ ...w })),
    stage: { ...enc.stage },
    progress: {
      ...pr,
      beats: pr.beats.map((b) => ({ ...b, steps: b.steps.map((s) => ({ ...s })) })),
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
      ...(enc.turnState.usedUp === undefined ? {} : { usedUp: [...enc.turnState.usedUp] }),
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
      return s.then === undefined ? { ...s } : { ...s, then: { ...s.then, queue: [...s.then.queue] } };
    case "board":
    case "over":
      return { ...s };
  }
}

/** A deep copy sharing nothing mutable with `s`. Content references (ids, StepDef values from content) may be shared because nothing mutates them. */
export function cloneState(s: GameState): GameState {
  return { ...s, run: cloneRun(s.run), screen: cloneScreen(s.screen) };
}

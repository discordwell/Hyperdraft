// One typed deep copy per step (tech-core rec 6). Not structuredClone, which
// measured 50x slower. Unit: engine (U1).
//
// Every level is copied with a spread first, so a scalar field added to a
// state type later is carried without a change here, and the lists and records
// in it are then set one by one: a second spread in one literal is slow.
// Objects marked readonly in state.ts (content defs, forced rolls, frames'
// effects and contexts) are never mutated, so they are shared.

import type { Json } from "../mechanic.ts";
import { modulesOf } from "../mechanic.ts";
import type { Game } from "../rules.ts";
import type {
  EncounterState,
  EnemyState,
  FenceStock,
  GameState,
  OpenLead,
  RunState,
  Screen,
  TurnState,
} from "../state.ts";

/**
 * A deep copy of plain JSON. A record is copied whole first and only what nests in it is copied again: a record built key by
 * key is turned into a hash table by V8 past some 16 keys, so every module of a big state read its own fields slowly from
 * the first copy on (2026-12-23). A record kept by number (what is said of each card or foe, by its uid) is copied by
 * `Object.assign`, which is ten times quicker than a spread there and ten times slower for a record of many names.
 */
export function copyJson(v: Json): Json {
  return typeof v !== "object" || v === null ? v : Array.isArray(v) ? copyList(v) : copyRecord(v as JsonRecord);
}

type JsonRecord = { readonly [key: string]: Json };

function copyList(v: readonly Json[]): Json {
  const out = v.slice();
  for (let i = 0; i < out.length; i++) {
    const x = out[i]!;
    if (typeof x === "object" && x !== null) out[i] = Array.isArray(x) ? copyList(x) : copyRecord(x as JsonRecord);
  }
  return out;
}

const NINE = "9".charCodeAt(0);

// Its members by lists and not by `for in`, which is four times slower for good once it has met one record that something
// was deleted from.
function copyRecord(v: JsonRecord): Json {
  const names = Object.keys(v);
  if (names.length === 0) return {};
  const numbered = names[0]!.charCodeAt(0) <= NINE;
  const out: Record<string, Json> = numbered ? Object.assign({}, v) : { ...v };
  const values = Object.values(v);
  for (let i = 0; i < values.length; i++) {
    const x = values[i]!;
    if (typeof x === "object" && x !== null) out[names[i]!] = Array.isArray(x) ? copyList(x) : copyRecord(x as JsonRecord);
  }
  return out;
}

/** The modules' states in a fight, each copied by its module where that says how (mechanic.ts `copy`). */
function copyMech(mech: Record<string, Json>, game: Game | undefined): Record<string, Json> {
  const out: Record<string, Json> = {};
  const modules = game === undefined ? [] : modulesOf(game);
  for (const id in mech) {
    const s = mech[id]!;
    const copy = s === null ? undefined : modules.find((m) => m.id === id)?.copy;
    out[id] = copy === undefined ? copyState(s) : copy(s);
  }
  return out;
}

/**
 * A module's state in a fight, copied whole. `copyRecord` again, by itself: where V8 has met few sorts of record it puts
 * back what nests in one three times quicker, and such a state has the most of it.
 */
export function copyState<T extends Json>(s: T): T;
export function copyState(s: Json): Json {
  if (typeof s !== "object" || s === null || Array.isArray(s)) return copyJson(s);
  const out: Record<string, Json> = { ...(s as JsonRecord) };
  const values = Object.values(s as JsonRecord);
  const names = Object.keys(s);
  for (let i = 0; i < values.length; i++) {
    const x = values[i]!;
    if (typeof x === "object" && x !== null) out[names[i]!] = copyJson(x);
  }
  return out;
}

function cloneRun(r: RunState): RunState {
  const out = { ...r };
  // CardInstance is immutable, so the cards are shared and only the record is copied.
  out.deck = { ...r.deck };
  out.relics = r.relics.slice();
  out.flags = r.flags.slice();
  out.leads = r.leads.map((l): OpenLead => ({ ...l }));
  out.offered = r.offered.slice();
  out.closed = r.closed.slice();
  out.actLog = { ...r.actLog };
  // What a module keeps through a run it gives anew at every step of the run (mechanic.ts `run`), and never changes in place.
  if (r.mech !== undefined) out.mech = { ...r.mech };
  // The stops are never changed in place, so they are shared; where the player stands and has been is copied.
  if (r.map !== undefined) out.map = { ...r.map, taken: r.map.taken.slice(), passed: r.map.passed.slice() };
  return out;
}

function cloneEnemy(e: EnemyState): EnemyState {
  const out = { ...e };
  out.statuses = { ...e.statuses };
  out.cursor = { ...e.cursor };
  if (e.intent !== null) out.intent = { ...e.intent };
  return out;
}

const cloneLots = (lots: NonNullable<EncounterState["lots"]>): NonNullable<EncounterState["lots"]> =>
  Object.fromEntries(Object.entries(lots).map(([unit, by]) => [unit, Object.fromEntries(Object.entries(by).map(([status, of]) => [status, of.map((l) => ({ ...l }))]))]));

function cloneTurn(t: TurnState): TurnState {
  const out = { ...t };
  out.bothPlayed = t.bothPlayed.slice();
  out.bothPaired = t.bothPaired.slice();
  out.bothDead = t.bothDead.slice();
  if (t.out !== undefined) out.out = t.out.slice();
  if (t.usedUp !== undefined) out.usedUp = t.usedUp.slice();
  return out;
}

function cloneEncounter(enc: EncounterState, game: Game | undefined): EncounterState {
  const { piles, progress } = enc;
  const out = { ...enc };
  if (enc.lots !== undefined) out.lots = cloneLots(enc.lots);
  out.player = { ...enc.player, statuses: { ...enc.player.statuses } };
  out.piles = {
    ...piles,
    window: piles.window.slice(),
    unseen: piles.unseen.slice(),
    hand: piles.hand.map((h) => ({ ...h })),
    discard: piles.discard.slice(),
    exhausted: piles.exhausted.slice(),
    habits: piles.habits.slice(),
  };
  out.enemies = enc.enemies.map(cloneEnemy);
  if (enc.down !== undefined) out.down = enc.down.map((d) => ({ ...d, enemy: cloneEnemy(d.enemy) }));
  if (enc.tagged !== undefined) out.tagged = enc.tagged.slice();
  if (enc.taken !== undefined) out.taken = enc.taken.slice();
  if (enc.rack !== undefined) out.rack = enc.rack.slice();
  out.arrived = enc.arrived.slice();
  out.defeated = enc.defeated.slice();
  out.scene = { ...enc.scene, cursor: { ...enc.scene.cursor }, intent: enc.scene.intent === null ? null : { ...enc.scene.intent } };
  out.waves = enc.waves.map((w) => ({ ...w }));
  out.stage = { ...enc.stage };
  out.progress = {
    ...progress,
    beats: progress.beats.map((b) => ({ ...b, steps: b.steps.map((s) => ({ ...s })) })),
    optional: progress.optional === null ? null : { ...progress.optional },
    meter: progress.meter === null ? null : { ...progress.meter },
    held: { symbols: progress.held.symbols.slice(), wilds: progress.held.wilds },
  };
  out.swaps = enc.swaps.slice();
  out.turnState = cloneTurn(enc.turnState);
  out.bonusRewards = enc.bonusRewards.slice();
  out.delayed = enc.delayed.slice();
  if (enc.pending !== null) out.pending = { ...enc.pending, stack: enc.pending.stack.map((f) => ({ ...f })) };
  if (enc.mech !== undefined) out.mech = copyMech(enc.mech, game);
  return out;
}

function cloneFence(stock: FenceStock): FenceStock {
  return {
    ...stock,
    cards: stock.cards.map((c) => ({ ...c })),
    ...(stock.secondShelf === undefined ? {} : { secondShelf: stock.secondShelf.map((c) => ({ ...c })) }),
    relics: stock.relics.map((r) => ({ ...r })),
  };
}

function cloneScreen(s: Screen, game: Game | undefined): Screen {
  switch (s.screen) {
    case "encounter":
      return { ...s, enc: cloneEncounter(s.enc, game) };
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

/**
 * A deep copy sharing nothing mutable with `s`. Content references (ids, StepDef values from content) may be shared because
 * nothing mutates them. With its `game` it is made quicker where a module copies its own state (mechanic.ts `copy`).
 */
export function cloneState(s: GameState, game?: Game): GameState {
  return { ...s, run: cloneRun(s.run), screen: cloneScreen(s.screen, game) };
}

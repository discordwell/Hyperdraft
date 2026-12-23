// What each count a fight keeps on its screen does, read from play (BRIEF 5.33; rows LN172 and LN174; core mechanic.ts
// `CountDef`). A module declares its counts with a way to read and set each; the engine tells the rest by itself:
//
// - What raises it and what lowers it: its value before and after every step of the fights a player plays. A change in a
//   card's play is the card's (which card is kept); a change in the turn's end, the foes' turn or the next turn's start
//   is the turn's.
// - What it does: on a copy of the fight the count is taken away (set to 0, on every foe for a count on each foe), the
//   same action is taken, and the two steps are compared on what the engine itself counts (core `CountMove`): a foe out
//   of the fight, a foe's move made or not, the hero's health lost, a foe's health lost, the run's money, the hand,
//   another count, the module's progress, the fight's end, a play refused. Each move is read at its gate (core
//   `CountGate`): a card's play, or the block of the turn's end where the two copies first part (the turn's end, the
//   foes' turn, the next start). A count the turn's end raises from none is taken back off there, before the foes'
//   turn, and the rest of the step read (core `StepOptions.betweenTurns`).
// - What it does later: a count whose module states its work lands turns later (core `CountDef.lands`; ask delve
//   A3-counts-later: the noise passes a mark as a turn ends, and what it wakes comes in a turn or two later) is followed
//   on the copy along the plays as made, through the rest of the turn and that many turns more, and every later step is
//   read for what the step itself moved (`laterMoves`). The copy and the played fight already differ there, so each move
//   is read at the gate where its own reading first parts, a foe is one foe in both by its origin (core rule 129), not
//   its uid, which the count's arrival moves, and a foe only one of them holds (one the count brought in) is read by
//   what it does: a move made, a hit taken. A copy that refuses a play or a turn's end is followed no further.
// - Whether one count stands in for another: with the first taken away, the second raised to the most it reached in the
//   fights read (on the foes the first's move named, for a count on each foe), and the step taken again: where every
//   move taking the first away made is given back, the second stands in for it there. Two counts both needed for one
//   result (bars and Fright: a thing runs in only at its nerve, and the pen holds only while the bars meet the push) are
//   not stand-ins: raising one never gives back what taking the other away took.
//
// What it cannot see: a count the module shows and does not declare; a move that shows only past the next turn's start
// of a count whose module does not state `lands` (a count that pays at a far mark shows only on the step it is
// reached), or past the turns it states; a stand-in for a count's later work (the stand-ins compare the one step); a
// reason a person would give in words. The readings of a sentence by a person are a reader seat's.

import type { Action, CountDef, CountGate, CountMove, CountSource, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Mechanic } from "@yard/core";
import { COUNT_GATES, cloneState, contentHash, createLog, mechState, modulesOf, payloadsOf, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import { playMeasuredRun } from "./harness.ts";
import { isMove } from "./moves.ts";
import { newStats } from "./metrics.ts";
import { simIn } from "./model.ts";

/** A declared count with its module, keyed `<module>.<id>`. */
export type CountRef = { readonly module: Mechanic; readonly def: CountDef; readonly key: string };

/** Every count the game's modules declare, defining module first. */
export function countRefs(game: Game): CountRef[] {
  return modulesOf(game).flatMap((m) => (m.counts ?? []).map((def) => ({ module: m, def: def as CountDef, key: `${m.id}.${def.id}` })));
}

/** A count's value: one number, or each foe's by uid. */
export type CountValue = number | Readonly<Record<number, number>>;

const sum = (v: CountValue): number => (typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0));
/** The most on one foe, or the number. */
const peak = (v: CountValue): number => (typeof v === "number" ? v : Math.max(0, ...Object.values(v)));

/** The count's value on a state in a fight, or null outside one. */
export function readCount(game: Game, state: GameState, c: CountRef): CountValue | null {
  if (state.screen.screen !== "encounter") return null;
  const es = simIn(game, state);
  return c.def.read(es, mechState(es, c.module) as never);
}

/**
 * A copy of `state` with the count set: `to` a number for the whole count (on every foe it is on, for a count on each
 * foe), or each named foe's to its own number.
 */
export function withCount(game: Game, state: GameState, c: CountRef, to: number | ReadonlyMap<number, number>): GameState {
  const copy = cloneState(state);
  const es = simIn(game, copy);
  const s = mechState(es, c.module) as never;
  if (c.def.on === "fight") c.def.set(es, s, typeof to === "number" ? to : 0);
  else if (typeof to === "number") for (const uid of Object.keys(c.def.read(es, s) as Record<number, number>)) c.def.set(es, s, to, Number(uid) as never);
  else for (const [uid, n] of to) c.def.set(es, s, n, uid as never);
  return copy;
}

// ---------------------------------------------------------------------------
// Comparing two steps

/** One move a count makes, read on a step: its kind, the gate it shows at, and what it is on. */
export type Move = { readonly move: CountMove; readonly when: CountGate; readonly on: string };

/** A step taken: refused, or its state after and its events. */
type Taken = { readonly ok: false } | { readonly ok: true; readonly state: GameState; readonly events: readonly EventBlock[] };

function take(game: Game, state: GameState, action: Action): Taken {
  const r = step(game, state, action, { events: true });
  return r.ok ? { ok: true, state: r.state, events: r.events } : { ok: false };
}

/**
 * The step on a copy whose counts were changed: the same action, or, for a turn's end the copy refuses, its first listed
 * end (a door that cannot be shut without its bars is held), with `refused` set so the move "play" is read beside what
 * the turn then does.
 */
function takeStep(game: Game, state: GameState, action: Action): Taken & { readonly refused?: true } {
  const r = take(game, state, action);
  if (r.ok || action.t !== "endTurn" || state.screen.screen !== "encounter") return r;
  const first = payloadsOf(game).menu(simIn(game, state))[0];
  if (first === undefined) return r;
  const again = take(game, state, { t: "endTurn", payload: first });
  return again.ok ? { ...again, refused: true } : r;
}

/** The step on a copy with count `c` taken away. */
const takeAway = (game: Game, state: GameState, action: Action, c: CountRef) => takeStep(game, withCount(game, state, c, 0), action);

/** Runs `f` on the fight with its log quiet: what the reading sets is no event of the step it compares (a count's `set` may emit). */
function unlogged(es: EncSim, f: () => void): void {
  const log = es.log;
  Object.assign(es, { log: createLog(false) });
  try {
    f();
  } finally {
    Object.assign(es, { log });
  }
}

/** Each count's value after the turn's end of an end-of-turn step, before the foes' turn; null where the fight ends there. */
export function atTurnEnd(game: Game, before: GameState, action: Action, refs: readonly CountRef[]): Map<string, CountValue> | null {
  let got: Map<string, CountValue> | null = null;
  step(game, before, action, {
    events: false,
    betweenTurns: (es) =>
      unlogged(es, () => {
        got = new Map(refs.map((c) => [c.key, c.def.read(es, mechState(es, c.module) as never)]));
      }),
  });
  return got;
}

/** The step again, count `c` set back to `was` after the turn's end and before the foes' turn. */
function takeRaiseBack(game: Game, before: GameState, action: Action, c: CountRef, was: CountValue): Taken {
  const r = step(game, before, action, {
    events: true,
    betweenTurns: (es) =>
      unlogged(es, () => {
        const s = mechState(es, c.module) as never;
        if (c.def.on === "fight") c.def.set(es, s, sum(was));
        else for (const uid of Object.keys(c.def.read(es, s) as Record<number, number>)) c.def.set(es, s, typeof was === "number" ? 0 : (was[Number(uid)] ?? 0), Number(uid) as never);
      }),
  });
  return r.ok ? { ok: true, state: r.state, events: r.events } : { ok: false };
}

/** Every event with the block it stands in (the innermost), in order. */
function walk(entries: readonly LogEntry[], block: string, out: { block: string; e: GameEvent }[] = []): { block: string; e: GameEvent }[] {
  for (const x of entries) {
    if ("block" in x) walk(x.children, x.block, out);
    else out.push({ block, e: x });
  }
  return out;
}

/** The foes that made a move, by the name of their block, in order: a block with something in it (a held foe's has nothing). */
function actors(entries: readonly LogEntry[], out: string[] = []): string[] {
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === "enemyAct" && walk(x.children, "").some(({ e }) => e.e !== "intent")) out.push(x.label);
    actors(x.children, out);
  }
  return out;
}

const GATE_OF: Readonly<Record<string, CountGate>> = {
  play: "card",
  trigger: "card",
  endTurn: "turn-end",
  spend: "turn-end",
  caseStep: "turn-end",
  deaths: "turn-end",
  enemyTurn: "foes",
  enemyAct: "foes",
  sceneAct: "foes",
  turnStart: "turn-start",
};

/** The gate where two steps' events first part: a card's play for a play, else the block of the turn's end it is in. */
function gateOf(action: Action, a: readonly LogEntry[], b: readonly LogEntry[]): CountGate {
  if (action.t !== "endTurn") return "card";
  const x = walk(a, "");
  const y = walk(b, "");
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const p = x[i];
    const q = y[i];
    if (p !== undefined && q !== undefined && p.block === q.block && JSON.stringify(p.e) === JSON.stringify(q.e)) continue;
    return GATE_OF[(p ?? q)!.block] ?? "turn-end";
  }
  return "turn-end";
}

/** The foes defeated in a step, by uid, with how. */
function outs(entries: readonly LogEntry[]): Set<number> {
  return new Set(walk(entries, "").flatMap(({ e }) => (e.e === "defeated" ? [Number(e.enemy)] : [])));
}

/** Each foe's health change over a step, by uid. */
function foeDeltas(entries: readonly LogEntry[]): Map<number, number> {
  const out = new Map<number, number>();
  for (const { e } of walk(entries, "")) if (e.e === "hp" && e.unit.unit === "enemy") out.set(Number(e.unit.uid), (out.get(Number(e.unit.uid)) ?? 0) + e.delta);
  return out;
}

/** The foes two steps treat otherwise: one out in one and not the other, or whose health moved otherwise. */
export function movedFoes(a: Taken, b: Taken): number[] {
  if (!a.ok || !b.ok) return [];
  const oa = outs(a.events);
  const ob = outs(b.events);
  const da = foeDeltas(a.events);
  const db = foeDeltas(b.events);
  const out = new Set<number>([...oa].filter((u) => !ob.has(u)).concat([...ob].filter((u) => !oa.has(u))));
  for (const u of new Set([...da.keys(), ...db.keys()])) if ((da.get(u) ?? 0) !== (db.get(u) ?? 0)) out.add(u);
  return [...out].sort((x, y) => x - y);
}

/**
 * Whether two steps leave the fight the same on what the engine counts: the same foes out and the same foes moving, the
 * hero's health and Block, each foe's health, the fight's end and the modules' progress. A stand-in is read on where a
 * step leaves the fight, not on how it got there (the third game's pot brings a thing in by paying it to its nerve, and
 * Fright by frightening it there: the thing is caught either way).
 */
export function sameResult(game: Game, a: Taken, b: Taken): boolean {
  if (!a.ok || !b.ok) return false;
  if (ended(a) !== ended(b)) return false;
  if (JSON.stringify([...outs(a.events)].sort()) !== JSON.stringify([...outs(b.events)].sort())) return false;
  if (JSON.stringify(actors(a.events)) !== JSON.stringify(actors(b.events))) return false;
  if (a.state.run.hp !== b.state.run.hp || a.state.run.gold !== b.state.run.gold || blockOf(a.state) !== blockOf(b.state)) return false;
  if (a.state.screen.screen !== "encounter" || b.state.screen.screen !== "encounter") return true;
  const hp = (s: GameState) => (s.screen.screen === "encounter" ? JSON.stringify(s.screen.enc.enemies.map((e) => [e.uid, e.hp])) : "");
  return hp(a.state) === hp(b.state) && JSON.stringify(progressOf(game, a.state)) === JSON.stringify(progressOf(game, b.state));
}

/** Health a step took from the hero and from the foes. */
function healthLost(entries: readonly LogEntry[]): { readonly hero: number; readonly foes: number } {
  let hero = 0;
  let foes = 0;
  for (const { e } of walk(entries, "")) {
    if (e.e !== "hp" || e.delta >= 0) continue;
    if (e.unit.unit === "player") hero -= e.delta;
    else foes -= e.delta;
  }
  return { hero, foes };
}

const ended = (t: Taken & { ok: true }): string => (t.state.screen.screen === "encounter" ? "going" : (t.state.run.lastEncounter?.result ?? "over"));

/** Each module's progress after a step, in a fight. */
function progressOf(game: Game, state: GameState): number[] {
  if (state.screen.screen !== "encounter") return [];
  const es = simIn(game, state);
  return modulesOf(game).map((m) => m.progress?.(es, mechState(es, m) as never) ?? 0);
}

/** The hero's Block after a step (0 out of a fight). */
const blockOf = (state: GameState): number => (state.screen.screen === "encounter" ? state.screen.enc.player.block : 0);

/** The hand as the next turn starts (its cards and their marks) and the energy. */
function handOf(state: GameState): string {
  return state.screen.screen === "encounter" ? `${JSON.stringify(state.screen.enc.piles.hand)}/${state.screen.enc.player.energy}` : "";
}

/**
 * The moves count `c` makes on one step: `a` the step as played, `b` the same action on the copy with the count taken
 * away (`bStart`). `others` are the counts read for a move of another count (conversion).
 */
export function movesOf(game: Game, action: Action, a: Taken & { ok: true }, b: Taken & { readonly refused?: true }, others: readonly CountRef[], c: CountRef): Move[] {
  const refused: Move = { move: "play", when: action.t === "endTurn" ? "turn-end" : "card", on: "the play" };
  if (!b.ok) return [refused];
  const when = gateOf(action, a.events, b.events);
  const out: Move[] = b.refused === true ? [refused] : [];
  const add = (move: CountMove, on: string): void => void out.push({ move, when, on });
  const outA = outs(a.events);
  const outB = outs(b.events);
  for (const u of outA) if (!outB.has(u)) add("out", "a foe");
  for (const u of outB) if (!outA.has(u)) add("keeps", "a foe");
  const actA = actors(a.events);
  const actB = actors(b.events);
  if (actA.length < actB.length) add("stops", "a foe");
  else if (actA.length > actB.length) add("spurs", "a foe");
  const hA = healthLost(a.events);
  const hB = healthLost(b.events);
  if (hA.hero < hB.hero || (hA.hero === hB.hero && blockOf(a.state) > blockOf(b.state))) add("guards", "the hero");
  else if (hA.hero > hB.hero || (hA.hero === hB.hero && blockOf(a.state) < blockOf(b.state))) add("costs", "the hero");
  if (hA.foes > hB.foes) add("hurts", "a foe");
  if (ended(a) !== ended(b)) add("ends", "the fight");
  else {
    // The run's money, read as the hero's health is (ask T5-count-money: the third game's won dare pays prize money as
    // the turn ends, and taken away it paid nothing the reading compared). Only where both steps end the fight alike: a
    // fight's own pay as it is won is its end's, which "ends" says.
    if (a.state.run.gold > b.state.run.gold) add("pays", "the run");
    else if (a.state.run.gold < b.state.run.gold) add("charges", "the run");
    if (a.state.screen.screen === "encounter" && b.state.screen.screen === "encounter") {
      if (JSON.stringify(progressOf(game, a.state)) !== JSON.stringify(progressOf(game, b.state))) add("objective", "the fight");
      if (action.t === "endTurn" && handOf(a.state) !== handOf(b.state)) add("hand", "the hero");
      for (const o of others) {
        if (o.key === c.key) continue;
        const va = readCount(game, a.state, o);
        const vb = readCount(game, b.state, o);
        if (va !== null && vb !== null && JSON.stringify(va) !== JSON.stringify(vb)) add("count", o.def.name);
      }
    }
  }
  return out;
}

/** A step's events, each with the gate of the block it stands in: every one at "card" for a play, as `gateOf` reads one. */
function gated(action: Action, entries: readonly LogEntry[]): { readonly gate: CountGate; readonly block: string; readonly e: GameEvent }[] {
  return walk(entries, "").map(({ block, e }) => ({ block, e, gate: action.t === "endTurn" ? (GATE_OF[block] ?? "turn-end") : "card" }));
}

/** The foes standing in a fight: each one's origin (core rule 129), by uid. */
const originsOf = (state: GameState): Map<number, string> => new Map(state.screen.screen === "encounter" ? state.screen.enc.enemies.map((e) => [Number(e.uid), String(e.origin)] as const) : []);

/**
 * The moves count `c` makes on a step past the one it was taken away on (core CountDef.lands): `a` the step as played
 * from `pa`, `b` the same action on the copy from `pb`. The two fights may already differ before the step, so a move is
 * only what this step did otherwise: the health, Block and money it moved, the foes it took out, the moves the foes
 * made, and what changed in the modules' progress and the other counts (a hand that already differed is not read again).
 * Each move is read at the first gate where its own reading parts, not where the two steps' events first part: those
 * part at the first event a foe only one fight holds stands in. A foe only one fight holds (one the count brought in or
 * kept off) is read by what it does, a move made and a hit taken, never as a foe the count took out or hurt.
 *
 * A foe is one foe in both fights by its origin, never its uid: a uid is a foe's place among the fight's arrivals, so
 * the arrival the count brought in or kept off moves every later one's (a wave's, a summon's) by one, and two foes
 * would be read as one (review of ask delve A3-counts-later). The origin names a foe's rolls (core rule 129), so it is
 * the same in both fights for a foe that came in alike.
 */
export function laterMoves(game: Game, action: Action, pa: GameState, a: Taken & { ok: true }, pb: GameState, b: Taken & { readonly refused?: true }, others: readonly CountRef[], c: CountRef): Move[] {
  const refused: Move = { move: "play", when: action.t === "endTurn" ? "turn-end" : "card", on: "the play" };
  if (!b.ok) return [refused];
  const out: Move[] = b.refused === true ? [refused] : [];
  const first = gateOf(action, a.events, b.events);
  const add = (move: CountMove, on: string, when: CountGate | null): void => void out.push({ move, when: when ?? first, on });
  const xa = gated(action, a.events);
  const xb = gated(action, b.events);
  /** The first gate, in the turn's order, where `fa` summed over the played step's events differs from `fb` over the copy's. */
  const parts = (fa: (e: GameEvent) => number, fb: (e: GameEvent) => number = fa): CountGate | null => {
    const at = (x: typeof xa, g: CountGate, f: (e: GameEvent) => number) => x.reduce((n, y) => (y.gate === g ? n + f(y.e) : n), 0);
    return COUNT_GATES.find((g) => at(xa, g, fa) !== at(xb, g, fb)) ?? null;
  };
  // The foes both fights hold, each fight's by its uid there, named by origin.
  const oa = originsOf(pa);
  const ob = originsOf(pb);
  const inB = new Set(ob.values());
  const both = new Set([...oa.values()].filter((o) => inB.has(o)));
  const sharedA = new Map([...oa].filter(([, o]) => both.has(o)));
  const sharedB = new Map([...ob].filter(([, o]) => both.has(o)));
  // Foes out, by origin, each at the gate its fall shows.
  const fallen = (x: typeof xa, shared: ReadonlyMap<number, string>) => new Map(x.flatMap((y) => (y.e.e === "defeated" && shared.has(Number(y.e.enemy)) ? [[shared.get(Number(y.e.enemy))!, y.gate] as const] : [])));
  const outA = fallen(xa, sharedA);
  const outB = fallen(xb, sharedB);
  for (const [u, g] of outA) if (!outB.has(u)) add("out", "a foe", g);
  for (const [u, g] of outB) if (!outA.has(u)) add("keeps", "a foe", g);
  // A foe's move is made in its block of the foes' turn.
  const actA = actors(a.events);
  const actB = actors(b.events);
  const acting: CountGate = action.t === "endTurn" ? "foes" : "card";
  if (actA.length < actB.length) add("stops", "a foe", acting);
  else if (actA.length > actB.length) add("spurs", "a foe", acting);
  const hA = healthLost(a.events);
  const hB = healthLost(b.events);
  const blockA = blockOf(a.state) - blockOf(pa);
  const blockB = blockOf(b.state) - blockOf(pb);
  const heroAt = parts((e) => (e.e === "hp" && e.unit.unit === "player" && e.delta < 0 ? -e.delta : 0)) ?? parts((e) => (e.e === "block" && e.unit.unit === "player" ? e.delta : 0));
  if (hA.hero < hB.hero || (hA.hero === hB.hero && blockA > blockB)) add("guards", "the hero", heroAt);
  else if (hA.hero > hB.hero || (hA.hero === hB.hero && blockA < blockB)) add("costs", "the hero", heroAt);
  const foeLoss = (shared: ReadonlyMap<number, string>) => (e: GameEvent): number => (e.e === "hp" && e.unit.unit === "enemy" && shared.has(Number(e.unit.uid)) && e.delta < 0 ? -e.delta : 0);
  const lossA = foeLoss(sharedA);
  const lossB = foeLoss(sharedB);
  if (xa.reduce((n, y) => n + lossA(y.e), 0) > xb.reduce((n, y) => n + lossB(y.e), 0)) add("hurts", "a foe", parts(lossA, lossB));
  if (ended(a) !== ended(b)) {
    // Where the fight that ended ended: the last event of its step's blocks.
    const end = (ended(a) !== "going" ? xa : xb).filter((y) => y.block !== "").at(-1);
    add("ends", "the fight", end?.gate ?? null);
    return out;
  }
  const goldA = a.state.run.gold - pa.run.gold;
  const goldB = b.state.run.gold - pb.run.gold;
  const goldAt = parts((e) => (e.e === "gold" ? e.delta : 0));
  if (goldA > goldB) add("pays", "the run", goldAt);
  else if (goldA < goldB) add("charges", "the run", goldAt);
  if (a.state.screen.screen !== "encounter" || b.state.screen.screen !== "encounter") return out;
  const moved = (p: readonly number[], q: readonly number[]): string => JSON.stringify(q.map((n, i) => n - (p[i] ?? 0)));
  if (moved(progressOf(game, pa), progressOf(game, a.state)) !== moved(progressOf(game, pb), progressOf(game, b.state))) add("objective", "the fight", null);
  if (action.t === "endTurn" && handOf(a.state) !== handOf(b.state) && handOf(pa) === handOf(pb)) add("hand", "the hero", null);
  for (const o of others) {
    if (o.key === c.key) continue;
    // What the step did to it: on each foe both fights hold, in the order of their origins, for a count on each foe.
    const change = (p: GameState, q: GameState, shared: ReadonlyMap<number, string>): string => {
      const vp = readCount(game, p, o);
      const vq = readCount(game, q, o);
      if (vp === null || vq === null) return "";
      if (typeof vp === "number" || typeof vq === "number") return String(sum(vq) - sum(vp));
      return JSON.stringify([...shared].sort(([, x], [, y]) => (x < y ? -1 : 1)).map(([u]) => (vq[u] ?? 0) - (vp[u] ?? 0)));
    };
    if (change(pa, a.state, sharedA) !== change(pb, b.state, sharedB)) add("count", o.def.name, null);
  }
  return out;
}

/** A move's signature: its kind, what it is on, and its gate. Two counts with one signature may do one job. */
export const signature = (m: Pick<Move, "move" | "when" | "on">): string => `${m.move} ${m.on} at ${m.when}`;

// ---------------------------------------------------------------------------
// The reading

/** One count as play read it. */
export type CountSeen = {
  readonly key: string;
  readonly name: string;
  readonly on: "fight" | "foe";
  readonly says: string;
  readonly mechanic: string | null;
  readonly claims: CountDef["claims"];
  /** Fights it stood above 0 in at some step. */
  readonly stood: number;
  /** The most it reached (on one foe, for a count on each foe). */
  readonly most: number;
  /** Fights a card raised it in, and the turn; the cards that raised it, with the fights each did. */
  readonly raised: { readonly card: number; readonly turn: number; readonly cards: Readonly<Record<string, number>> };
  readonly lowered: { readonly card: number; readonly turn: number };
  /** Its moves by signature: the steps and fights each showed in. */
  readonly moves: readonly { readonly move: CountMove; readonly when: CountGate; readonly on: string; readonly steps: number; readonly fights: number }[];
  /** Steps it was taken away on (it stood above 0), and fights any move showed in. */
  readonly tried: number;
  readonly moved: number;
  /** For each other count: the steps where raising it gave back every move taking this one away made, of the steps tried. */
  readonly standIns: Readonly<Record<string, { readonly gave: number; readonly of: number }>>;
  /** The cards put in the starting deck for it to be met (it stood in no plain run), when it was read again so. */
  readonly with?: readonly string[];
  /** The cases whose fights alone it stands in, as its module declares (core CountDef.standsIn). */
  readonly standsIn?: readonly string[];
  /** The turns past the next turn's start each step it was taken away on was followed, as its module declares (core CountDef.lands). */
  readonly lands?: number;
};

export type CountsReading = {
  readonly tool: "counts";
  readonly contentHash: string;
  /** The player, in words, and the runs and fights it played. */
  readonly arm: string;
  readonly runs: number;
  readonly fights: number;
  readonly counts: readonly CountSeen[];
};

/** How the reading plays. */
export type CountsOptions = {
  readonly seeds: readonly number[];
  readonly difficulty: "hard" | "regular";
  /** The steps taken away on, at most, spread over the fights (the reading's cost). */
  readonly steps: number;
  /** Turns past which a fight is cut. */
  readonly fightTurns?: number;
  /** Cards put in the starting deck (a count's makers, so its runs meet it). */
  readonly cards?: readonly string[];
};

/** A step a count moved something on, kept for the stand-ins: the step as played and the count. */
type Kept = { readonly fight: number; readonly before: GameState; readonly action: Action; readonly count: string; readonly after: Taken & { ok: true } };

/**
 * A copy of the fight with count `c` taken away, followed along the plays as made while its work may still land (core
 * CountDef.lands): the copy as it stands before the next step, the turn ends still to follow, and the moves already
 * read for the step it was taken away on (each is counted once for that step).
 */
type Follow = { readonly c: CountRef; state: GameState; ends: number; readonly seen: Set<string> };

/** The turns past the next turn's start a count's work is followed (core CountDef.lands), 0 where it states none. */
function landsOf(c: CountRef): number {
  const n = c.def.lands;
  if (n === undefined) return 0;
  if (!Number.isInteger(n) || n < 1) throw new Error(`the count ${c.key} states lands ${n}: the turns its work takes to land are a whole number from 1`);
  return n;
}

type Tally = {
  stood: Set<number>;
  most: number;
  raisedCard: Set<number>;
  raisedTurn: Set<number>;
  cards: Map<string, Set<number>>;
  loweredCard: Set<number>;
  loweredTurn: Set<number>;
  moves: Map<string, { move: CountMove; when: CountGate; on: string; steps: number; fights: Set<number> }>;
  tried: number;
  moved: Set<number>;
  standIns: Map<string, { gave: number; of: number }>;
  /**
   * The signatures of its own moves on the steps it was taken away on, not on the later steps a follow read: the
   * stand-ins compare the one step, so another count is tried as one only for a job both show there.
   */
  oneStep: Set<string>;
};

const newTally = (): Tally => ({ stood: new Set(), most: 0, raisedCard: new Set(), raisedTurn: new Set(), cards: new Map(), loweredCard: new Set(), loweredTurn: new Set(), moves: new Map(), tried: 0, moved: new Set(), standIns: new Map(), oneStep: new Set() });

/** Raises a stand-in is tried at one by one before they grow by half again each rung. */
const FINE = 20;

/**
 * A stand-in's raises, least first: every whole number to FINE, then half again each rung, up to `most`. A raise must
 * be found nearly exact: a thing frightened one past its nerve pushes the pen open, where one at it is held.
 */
export function ladder(most: number): number[] {
  const out: number[] = [];
  for (let n = 1; n <= most; n = n < FINE ? n + 1 : Math.ceil(n * 1.5)) out.push(n);
  if (out.at(-1) !== most && most > 0) out.push(most);
  return out;
}

/** A stand-in's raise: the count raised by `by` (on the foes `foes` names, or every foe it is on). */
function raised(game: Game, state: GameState, c: CountRef, by: number, foes: readonly number[]): number | ReadonlyMap<number, number> {
  if (c.def.on === "fight") return sum(readCount(game, state, c) ?? 0) + by;
  const now = (readCount(game, state, c) ?? {}) as Readonly<Record<number, number>>;
  const per = new Map<number, number>();
  const names = foes.length > 0 ? foes.filter((u) => now[u] !== undefined) : Object.keys(now).map(Number);
  for (const uid of names) per.set(uid, (now[uid] ?? 0) + by);
  return per;
}

/**
 * Plays `seeds` whole runs with `bot`; on every play and every turn's end of a fight, takes each count standing above 0
 * away on a copy and reads what it moved; then, on a spread of the steps where a count moved something (at most
 * `o.steps`), whether another count raised gives it back.
 */
export function readCounts(game: Game, bot: Bot, arm: string, o: CountsOptions): CountsReading {
  const refs = countRefs(game);
  const tally = new Map(refs.map((c) => [c.key, newTally()]));
  const lands = new Map(refs.map((c) => [c.key, landsOf(c)]));
  const kept: Kept[] = [];
  let follows: Follow[] = [];
  let fights = 0;
  let met = 0;
  let roll = 0x9e3779b9;
  const pick = (n: number): number => {
    roll = (Math.imul(roll ^ (roll >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0;
    return roll % n;
  };
  for (const seed of o.seeds) {
    let fight = -1;
    playMeasuredRun(game, seed, bot, newStats(), {
      difficulty: o.difficulty,
      cap: 20_000,
      tier0: "off",
      ...(o.fightTurns === undefined ? {} : { fightTurns: o.fightTurns }),
      ...(o.cards === undefined ? {} : { cards: o.cards }),
      onStep: (seen) => {
        if (seen.before.screen.screen !== "encounter") {
          if (seen.after.screen.screen === "encounter") fight = fights++;
          return;
        }
        if (fight < 0) fight = fights++;
        const f = fight;
        // A choice a card's play pauses for (a give-away's pick from the hand, a scry) is that card's play: what it raises,
        // the card raised (beast A3 r1: Give It Away's pick read as the turn raising Used up).
        const enc = seen.before.screen.enc;
        const choosing = !isMove(seen.action) && seen.action.t !== "endTurn" && enc.pending !== null && enc.piles.resolving !== null ? enc.piles.resolving : null;
        // An act in the turn is the player's own doing, as a card's play is, and no card's.
        const by: CountSource = isMove(seen.action) || choosing !== null ? "card" : "turn";
        const card = seen.action.t === "play" ? (seen.before.run.deck[seen.action.card]?.card ?? null) : choosing !== null ? (seen.before.run.deck[choosing]?.card ?? null) : null;
        const a: Taken = { ok: true, state: seen.after, events: seen.events };
        // Each count as the turn's end leaves it, before the foes' turn: a count raised there is read for what it does in
        // the rest of the step (ask beast T4-count-same-step).
        const mid = seen.action.t === "endTurn" ? atTurnEnd(game, seen.before, seen.action, refs) : null;
        const tallyMoves = (t: Tally, moves: readonly Move[], later = false): boolean => {
          if (moves.length === 0) return false;
          t.moved.add(f);
          for (const m of moves) {
            const sig = signature(m);
            if (!later && m.move !== "count" && m.move !== "play") t.oneStep.add(sig);
            const row = t.moves.get(sig) ?? { move: m.move, when: m.when, on: m.on, steps: 0, fights: new Set<number>() };
            row.steps++;
            row.fights.add(f);
            t.moves.set(sig, row);
          }
          return true;
        };
        // The copies of this fight still followed take the step as played. A move counts once for the step its count was
        // taken away on, where it first shows. A copy that refuses the play, or a fight that ends, is followed no further:
        // a turn's end the copy refuses is read ended on the menu's first end, as on the step taken away on, and past it
        // the copy's plays are no longer the plays as made.
        follows = follows.filter((fl) => {
          const b = takeStep(game, fl.state, seen.action);
          const fresh = laterMoves(game, seen.action, seen.before, a, fl.state, b, refs, fl.c).filter((m) => {
            const sig = signature(m);
            if (fl.seen.has(sig)) return false;
            fl.seen.add(sig);
            return true;
          });
          tallyMoves(tally.get(fl.c.key)!, fresh, true);
          if (!b.ok || b.refused === true || b.state.screen.screen !== "encounter" || seen.after.screen.screen !== "encounter") return false;
          fl.state = b.state;
          return seen.action.t !== "endTurn" || --fl.ends > 0;
        });
        /** Follows the copy `b` of the step count `c` was taken away on, through the rest of the turn and `lands` turns more. */
        const follow = (c: CountRef, b: Taken, moves: readonly Move[]): void => {
          const n = lands.get(c.key)!;
          if (n === 0 || !b.ok || b.state.screen.screen !== "encounter" || seen.after.screen.screen !== "encounter") return;
          follows.push({ c, state: b.state, ends: n + (seen.action.t === "endTurn" ? 0 : 1), seen: new Set(moves.map(signature)) });
        };
        for (const c of refs) {
          const t = tally.get(c.key)!;
          const was = readCount(game, seen.before, c);
          const now = seen.after.screen.screen === "encounter" ? readCount(game, seen.after, c) : null;
          if (was !== null && sum(was) > 0) t.stood.add(f);
          if (was !== null) t.most = Math.max(t.most, peak(was));
          if (now !== null) t.most = Math.max(t.most, peak(now));
          if (now !== null && was !== null) {
            // A rise on any foe is a rise, as a fall on any is a fall (a thing's Fright rises as another's goes with it).
            const keys = new Set([...Object.keys(typeof was === "number" ? { 0: was } : was), ...Object.keys(typeof now === "number" ? { 0: now } : now)]);
            let up = false;
            let down = false;
            for (const k of keys) {
              if (typeof now !== "number" && now[Number(k)] === undefined) continue; // a foe that left
              const p = typeof was === "number" ? was : (was[Number(k)] ?? 0);
              const q = typeof now === "number" ? now : (now[Number(k)] ?? 0);
              if (q > p) up = true;
              if (q < p) down = true;
            }
            if (up) (by === "card" ? t.raisedCard : t.raisedTurn).add(f);
            if (down) (by === "card" ? t.loweredCard : t.loweredTurn).add(f);
            if (up && card !== null) t.cards.set(card, (t.cards.get(card) ?? new Set()).add(f));
          }
          // Raised at this turn's end from none: the step taken again with the raise taken back off where it happens. A
          // count spent in the turn it is made never stands before a step (the third game's Cornered, raised by a burst
          // and hitting in the same step's foes' turn).
          const raisedThen = mid?.get(c.key);
          if (was !== null && sum(was) <= 0 && raisedThen !== undefined && sum(raisedThen) > 0) {
            t.most = Math.max(t.most, peak(raisedThen));
            t.stood.add(f);
            t.raisedTurn.add(f);
            t.tried++;
            const back = takeRaiseBack(game, seen.before, seen.action, c, was);
            const moves = movesOf(game, seen.action, a, back, refs, c);
            tallyMoves(t, moves);
            follow(c, back, moves);
            continue;
          }
          // What it does: taken away on a copy, the same action taken.
          if (was === null || sum(was) <= 0 || (!isMove(seen.action) && seen.action.t !== "endTurn")) continue;
          t.tried++;
          const gone = takeAway(game, seen.before, seen.action, c);
          const moves = movesOf(game, seen.action, a, gone, refs, c);
          follow(c, gone, moves);
          if (!tallyMoves(t, moves)) continue;
          // A spread of the steps it moved something on, for the stand-ins (a reservoir: each as likely as any other).
          met++;
          const k: Kept = { fight: f, before: cloneState(seen.before), action: seen.action, count: c.key, after: a };
          if (kept.length < o.steps) kept.push(k);
          else {
            const j = pick(met);
            if (j < o.steps) kept[j] = k;
          }
        }
        if (seen.after.screen.screen !== "encounter") fight = -1;
      },
    });
    fight = -1;
    // A run cut inside a fight leaves its copies with no more steps.
    follows = [];
  }

  // Stand-ins: with the count taken away, each other count whose moves share one of its signatures raised by a ladder
  // (1, 2, 3, 4, 6, 8, 12, 16, ... up to the most it reached), on the foes taking the count away treated otherwise for a
  // count on each foe; the least raise that gives every move back counts, since a raise past it can undo it again (a
  // thing frightened past its nerve pushes the pen open). The signatures are the one step's, as the trial compares: a
  // count whose work lands later (core CountDef.lands) shares no job with another by what its follows read.
  const sigs = new Map(refs.map((c) => [c.key, tally.get(c.key)!.oneStep]));
  for (const k of kept) {
    const c = refs.find((x) => x.key === k.count)!;
    const t = tally.get(c.key)!;
    const b = takeAway(game, k.before, k.action, c);
    // Its own moves: another count moving or a play refused follow from them, and a raise of the stand-in moves itself.
    const own = (ms: readonly Move[]) => ms.filter((m) => m.move !== "count" && m.move !== "play");
    const want = new Set(own(movesOf(game, k.action, k.after, b, refs, c)).map(signature));
    if (want.size === 0) continue;
    const foes = movedFoes(k.after, b);
    const gone = withCount(game, k.before, c, 0);
    for (const o2 of refs) {
      if (o2.key === c.key || ![...sigs.get(c.key)!].some((x) => sigs.get(o2.key)!.has(x))) continue;
      const most = tally.get(o2.key)!.most;
      if (most <= 0) continue;
      let gave = false;
      for (const by of ladder(most)) {
        const up = withCount(game, gone, o2, raised(game, gone, o2, by, foes));
        gave = sameResult(game, k.after, takeStep(game, up, k.action));
        if (gave) break;
      }
      const row = t.standIns.get(o2.key) ?? { gave: 0, of: 0 };
      row.of++;
      if (gave) row.gave++;
      t.standIns.set(o2.key, row);
    }
    // The others that share a signature with it, raised together by one rung at a time: a count that does the job of
    // two others at once (the third game's pot brought a thing in, which is Fright's job, and lowered what it pushes
    // with, which the bars meet) is given back by neither alone.
    const peers = refs.filter((o2) => o2.key !== c.key && tally.get(o2.key)!.most > 0 && [...sigs.get(c.key)!].some((x) => sigs.get(o2.key)!.has(x)));
    if (peers.length >= 2) {
      const key = peers.map((p) => p.key).join("+");
      const top = Math.max(...peers.map((p) => tally.get(p.key)!.most));
      let gave = false;
      for (const by of ladder(top)) {
        let up = gone;
        for (const p of peers) up = withCount(game, up, p, raised(game, up, p, Math.min(by, tally.get(p.key)!.most), foes));
        gave = sameResult(game, k.after, takeStep(game, up, k.action));
        if (gave) break;
      }
      const row = t.standIns.get(key) ?? { gave: 0, of: 0 };
      row.of++;
      if (gave) row.gave++;
      t.standIns.set(key, row);
    }
  }

  const counts: CountSeen[] = refs.map((c) => {
    const t = tally.get(c.key)!;
    return {
      key: c.key,
      name: c.def.name,
      on: c.def.on,
      says: c.def.says,
      mechanic: c.def.mechanic ?? null,
      claims: c.def.claims,
      stood: t.stood.size,
      most: t.most,
      raised: { card: t.raisedCard.size, turn: t.raisedTurn.size, cards: Object.fromEntries([...t.cards].map(([k, s]) => [k, s.size])) },
      lowered: { card: t.loweredCard.size, turn: t.loweredTurn.size },
      moves: [...t.moves.values()].map((m) => ({ move: m.move, when: m.when, on: m.on, steps: m.steps, fights: m.fights.size })).sort((x, y) => y.steps - x.steps),
      tried: t.tried,
      moved: t.moved.size,
      standIns: Object.fromEntries(t.standIns),
      ...(c.def.standsIn === undefined ? {} : { standsIn: c.def.standsIn }),
      ...(c.def.lands === undefined ? {} : { lands: c.def.lands }),
    };
  });
  return { tool: "counts", contentHash: contentHash(game.content), arm, runs: o.seeds.length, fights, counts };
}

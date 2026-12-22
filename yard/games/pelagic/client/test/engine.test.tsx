// Pelagic's client engine (../engine.tsx): what the shell, the sim's players and the readers of runs lean on. The sim's
// players play whole runs through the bridge and every key they are given is one the page offers and the engine takes;
// every key the page offers steps; END TURN is the pack's own end of the draft and the only end of the turn offered; an
// order the player set stays through a play of the turn and a new turn starts from the fall's proposal; undo takes an
// order back; a run with orders, ink and the spend step is recorded by the shell and replays from its record to
// the same final state; the pack's own turn, routed, lands where the pack's step lands; a change of the draft replays
// nothing and is told in the log (the T7 engine unit, round 1, 2026-12-20).
//
// Every card, foe and number here is read from the pack: the probes tune and add cards beside this stage (LN381).

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalAction, step } from "../../../../packages/core/src/index.ts";
import { readRunLog, refusalText } from "../../../../packages/protocol/src/index.ts";
import type { ActionKey, Log } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import type { Transport } from "../../../../packages/shell/src/session/runlog.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { replayShellRun } from "../../../../packages/shell/node/replay.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { payloadText } from "../../mechanics/types.ts";
import { engine, redraft } from "../engine.tsx";
import type { OrderChoice, PgObs, PgState, Shape } from "../shape.tsx";
import { KEY, readKey } from "../shape.tsx";
import { orderOf, proposalIn, quiet, sameOrder } from "../turn.tsx";
import { seedTaking } from "./runs.ts";

const GAME = { id: "pelagic", engine, ns: namespaceOf("pelagic") };

const start = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

/** One step by key, refused loudly. */
function go(s: PgState, key: string): { readonly state: PgState; readonly log: Log<Shape["event"]> } {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return { state: r.state, log: r.log };
}

const keysOf = (s: PgState): string[] => engine.legal(engine.observe(s)).map((l) => l.key);

/** A follower's order set as the page sets it: its ring opened (unless it is open), then the order. */
const setOrder = (s: PgState, id: number, order: OrderChoice): PgState => [...(s.ring === id ? [] : [KEY.ring(id)]), KEY.order(id, order)].reduce((q, k) => go(q, k).state, s);

/** A run the sim's `bot` plays through the bridge from a new run of `seed`: each state with the key taken from it. */
function playOf(seed: number, bot: BotKind, cap: number): { readonly state: PgState; readonly key: ActionKey }[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: { state: PgState; key: ActionKey }[] = [];
  let s = start(seed);
  while (out.length < cap) {
    for (const key of player.next(s)) {
      out.push({ state: s, key });
      const r = engine.step(s, key);
      if (!r.ok) return out;
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

/** A random player's run that sets an order, inks and opens the spend step. */
const SPENDS = seedTaking("random", ["order", "ink", "spendOpen"]);
const RUNS = [
  { seed: 1, bot: "greedy" as const },
  { seed: 2, bot: "greedy" as const },
  { seed: 1, bot: "random" as const },
  { seed: 3, bot: "random" as const },
  { seed: SPENDS, bot: "random" as const },
];
const played = RUNS.map((r) => playOf(r.seed, r.bot, 300));
const states = played.flat().map((x) => x.state);
const turns = states.filter((s) => engine.observe(s).turn !== null);

/** A ready follower's order the draft does not give it, taken by the module, on a turn with a play that keeps the turn. */
function settable(s: PgState): { readonly id: number; readonly order: OrderChoice; readonly play: string } | null {
  const o = engine.observe(s);
  if (o.turn === null || o.turn.spend?.open === true) return null;
  const play = engine.legal(o).find((l) => l.action.t === "pack" && l.action.action.t === "play" && (() => {
    const r = engine.step(s, l.key);
    return r.ok && engine.observe(r.state).turn !== null;
  })());
  if (play === undefined) return null;
  for (const [id, cs] of Object.entries(o.turn.choices)) {
    const c = cs.find((x) => x.key !== null && x.order.kind !== "w" && !sameOrder(x.order, orderOf(o.turn!.draft, Number(id))));
    if (c !== undefined) return { id: Number(id), order: c.order, play: play.key };
  }
  return null;
}

describe("the sim's players through the bridge", () => {
  it("are given only keys the page offers, and the engine takes each", () => {
    for (const run of played) {
      for (const { state, key } of run) expect(keysOf(state)).toContain(key);
      expect(run.length).toBeGreaterThan(20);
    }
    // The client's own keys were met: orders by their rings, an ink, and the spend step.
    const taken = played.flat().map((x) => readKey(x.key)?.t ?? null);
    for (const t of ["ring", "order", "spendOpen", "ink"] as const) expect(taken).toContain(t);
  });

  it("make the turn the pack's own step makes: the routed keys land the pack's state where the pack's key lands it", () => {
    let checked = 0;
    for (const s of turns.slice(0, 120)) {
      const o = engine.observe(s);
      if (o.turn === null || o.turn.spend?.open === true) continue;
      // Each end of the turn the pack lists, routed from this state, and the pack's own step of it.
      for (const l of o.legal.filter((x) => x.action.t === "endTurn").slice(0, 3)) {
        const routed = engine.pack!.route(s, [l.key]).reduce((q, k) => go(q, k).state, s);
        const g = gameForRun(game, s.inner.run);
        const own = step(g, s.inner, legalAction(g, s.inner, l.key)!.action);
        if (!own.ok) throw new Error(`the pack refused its own ${l.key}`);
        expect(routed.inner).toEqual(own.state);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});

describe("the presented view", () => {
  it("is the next state's own once a step's shown events are folded in, on every step of the runs", () => {
    // Regression (the join, 2026-12-21): a look's cards put at the bottom of the deck, and a spent pile shuffled in under
    // the last cards, left the page's draw pile in another order than the engine's.
    let toBottom = 0;
    const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
    for (const run of played)
      for (const { state: s, key } of run) {
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(r.reason);
        const events = flat(engine.shown(r.log, engine.observe(s), engine.observe(r.state)) as unknown as readonly LogEntry[]);
        const folded = events.reduce((v, ev) => engine.fold(v, ev), engine.present(s));
        expect(engine.differ(folded, engine.present(r.state)), key).toBeNull();
        if (events.some((ev) => ev.e === "cardMoved" && ev.to === "unseen")) toBottom++;
      }
    expect(toBottom).toBeGreaterThan(5);
  });
});

describe("the legal actions", () => {
  it("step, every one, on every fifth state of the runs played", () => {
    let n = 0;
    states.forEach((s, i) => {
      if (i % 5 !== 0) return;
      for (const key of keysOf(s)) {
        const r = engine.step(s, key as ActionKey);
        if (!r.ok) throw new Error(`${key} is offered and refused: ${r.reason}`);
        n++;
      }
    });
    expect(n).toBeGreaterThan(500);
  });

  it("hold one end of the turn on a turn: END TURN, the pack's end of the draft, or the spend step's door", () => {
    for (const s of turns) {
      const o = engine.observe(s);
      const t = o.turn!;
      const ends = engine.legal(o).filter((l) => l.key.startsWith("endTurn:") || l.key === KEY.spendOpen);
      expect(ends.map((l) => l.key)).toEqual([t.end.key]);
      if (t.end.key === KEY.spendOpen) {
        expect(t.spend).toMatchObject({ open: false });
        continue;
      }
      expect(t.end.key).toBe(KEY.endTurn(t.draft));
      expect(ends[0]!.action).toEqual({ t: "pack", action: { t: "endTurn", payload: payloadText(t.draft) } });
    }
  });

  it("refuse on a turn any end of the turn but END TURN's, and a client key off one", () => {
    const s = turns.find((x) => {
      const t = engine.observe(x).turn!;
      return t.end.key !== KEY.spendOpen && t.draft.orders.length > 0;
    })!;
    const t = engine.observe(s).turn!;
    expect(engine.step(s, KEY.endTurn({ ...t.draft, orders: [] })).ok).toBe(false);
    expect(engine.step(s, KEY.order(999, { kind: "s" })).ok).toBe(false);
    const board = start(1);
    expect(engine.observe(board).turn).toBeNull();
    expect(engine.step(board, KEY.ink(true)).ok).toBe(false);
    expect(engine.step(board, KEY.ringOff).ok).toBe(false);
  });
});

describe("the draft", () => {
  it("keeps an order the player set through a play of the turn, and a new turn starts from the fall's proposal", () => {
    let kept = 0;
    for (const s of turns) {
      const x = settable(s);
      if (x === null) continue;
      const set = setOrder(s, x.id, x.order);
      expect(sameOrder(orderOf(set.draft!, x.id), x.order)).toBe(true);
      const after = go(set, x.play).state;
      const stands = engine.observe(after).turn?.choices[x.id];
      // Kept while the follower stands and the module still takes the order (redraft's rule).
      if (stands !== undefined && stands.some((c) => c.key !== null && sameOrder(c.order, x.order))) {
        expect(sameOrder(orderOf(after.draft!, x.id), x.order)).toBe(true);
        kept++;
      }
      // END TURN: the next turn's draft is the fall's proposal, whatever this turn's was.
      const end = engine.observe(set).turn!.end.key;
      if (end === KEY.spendOpen) continue;
      const next = go(set, end).state;
      if (engine.observe(next).turn !== null) expect(next.draft).toEqual(proposalIn(quiet(next.inner)));
      if (kept >= 8) break;
    }
    expect(kept).toBeGreaterThan(0);
  });

  it("is redrafted from the proposal where there was none, and is none off a turn", () => {
    for (const s of turns.slice(0, 40)) expect(redraft(null, s.inner)).toEqual(proposalIn(quiet(s.inner)));
    expect(redraft(turns[0]!.draft, start(2).inner)).toBeNull();
  });
});

describe("a change of the draft", () => {
  const s = turns.find((q) => q.ring === null && settable(q) !== null)!;
  const x = settable(s)!;

  it("replays nothing, keeps the presented view, is undoable, and is told in the log", () => {
    const before = engine.observe(s);
    const r = engine.step(s, KEY.ring(x.id));
    if (!r.ok) throw new Error(r.reason);
    const o = engine.step(r.state, KEY.order(x.id, x.order));
    if (!o.ok) throw new Error(o.reason);
    const mid = engine.observe(r.state);
    const after = engine.observe(o.state);
    expect(engine.shown(o.log, mid, after)).toEqual([]);
    expect(engine.present(o.state)).toEqual(engine.present(s));
    expect(engine.undoable(o.action, o.log)).toBe(true);
    expect(engine.ended(o.log)).toBeNull();
    expect(engine.narrate(r.log, before, mid)).toEqual([]);
    const line = engine.narrate(o.log, mid, after);
    expect(line).toEqual([`${engine.name(mid, KEY.order(x.id, x.order))}.`]);
    expect(line[0]).not.toMatch(/order:|[0-9]+:/);
  });

  it("is taken back by the shell's undo, the ring opened for it with it: one press", () => {
    // Regression (2026-12-21, the owner's undo): the ring and the order were two steps for UNDO, so one press took back
    // the order and left its ring open, and the second shut it.
    const session = new Session(GAME, s, { mode: "fixture", store: null, profile: engine.profiles.fresh });
    const draft = s.draft;
    expect(session.act(KEY.ring(x.id)).ok).toBe(true);
    expect(session.act(KEY.order(x.id, x.order)).ok).toBe(true);
    expect((session.obs() as PgObs).turn!.draft).not.toEqual(draft);
    expect(session.undoKey()).toBe(KEY.order(x.id, x.order));
    expect(session.undo()).toBe(true);
    expect((session.obs() as PgObs).turn!.draft).toEqual(draft);
    expect((session.obs() as PgObs).turn!.ring).toBeNull();
    expect(session.undoDepth()).toBe(0);
  });
});

describe("a run's record", () => {
  it("of orders, inks and the spend step replays from its keys to the run's final state", () => {
    const posted: unknown[] = [];
    const transport: Transport = { post: (_u, body) => (posted.push(JSON.parse(body)), Promise.resolve(200)), beacon: () => true };
    let now = 1_700_000_000_000;
    let ids = 0;
    const box = new RunLogBox({ ns: GAME.ns, storage: memoryStore(), url: "http://play.test/runlog", transport, commit: "test0001", now: () => (now += 700), randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
    const session = Session.newRun(GAME, { seed: SPENDS, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh, runlog: box });
    const player = enginePlayer(engine, game, makeBot(game, { bot: "random" }));
    // The run as the engine alone plays the same keys: the session keeps its state to itself.
    let state = start(SPENDS);
    let undone = 0;
    let orders = 0;
    for (let i = 0; i < 300 && session.obs().screen.view !== "over"; i++) {
      // The keys since the last step the player made: a ring opened for an order goes with it (`undoSpan`).
      let ring = null as { readonly key: string; readonly before: PgState } | null;
      for (const key of player.next(state)) {
        expect(session.act(key).ok).toBe(true);
        session.ready();
        const before = state;
        state = go(state, key).state;
        // Now and then a change of the draft is taken back and made again: with the ring opened for it, one press.
        if (readKey(key)?.t === "order" && orders++ % 2 === 0) {
          expect(session.undo()).toBe(true);
          expect((session.obs() as PgObs).turn).toEqual(engine.observe(ring?.before ?? before).turn);
          undone++;
          if (ring !== null) expect(session.act(ring.key).ok).toBe(true);
          expect(session.act(key).ok).toBe(true);
          session.ready();
        }
        ring = readKey(key)?.t === "ring" ? { key, before: ring?.before ?? before } : null;
      }
    }
    expect(undone).toBeGreaterThan(0);
    const lines = session.recordLines()!;
    const keys = lines.flatMap((l) => (l.t === "act" ? [l.key] : []));
    for (const t of ["order", "spendOpen"] as const) expect(keys.map((k) => readKey(k)?.t)).toContain(t);
    expect(keys.some((k) => k.startsWith("ink:"))).toBe(true);
    const log = readRunLog(lines.map((l) => `${JSON.stringify(l)}\n`).join("")).log;
    const replayed = replayShellRun(GAME, log, null);
    if (!replayed.ok) throw new Error(refusalText(replayed.refusal));
    expect(replayed.run.final).toEqual(state);
    expect(engine.observe(replayed.run.final)).toEqual(session.obs());
  });
});

describe("the bridge's way in", () => {
  it("holds a pack's state with the draft proposed, no ring and no spend step", () => {
    const inner: GameState = turns[0]!.inner;
    const s = engine.pack!.enter!(inner);
    expect(s).toEqual({ inner, draft: proposalIn(quiet(inner)), ring: null, spending: false });
    expect(engine.pack!.state(s)).toBe(inner);
  });
});

// The event player: lays a step's shown log out as cues on the page's one clock, folds each event into the presented
// view as its cue starts, and delivers each cue with its beats to the stage, the overlay and the store. Skip and speed
// change timing only: a skip folds the rest at once, and every replay must end with the presented view equal to the new
// state's (`Engine.differ`), which `settle` checks.
//
// A cue is timed by its beats (timing.ts), never by the game's event kinds: the game's cue table says what each cue
// means on screen, and the shell times that. A cue whose beats are none (an event nothing shows: a number changing with
// the hit before it) starts with the cue before it and takes no time, so a hit's number shows on the blow's frame. An
// attack's cue lasts until its first hit lands, so the stage lands the blow on that frame whatever came between.

import type { Beat, Block, Clock, Cue, CueTable, Delivered, Engine, EventOf, GameShape, Log, MotionSetting, ObsOf, Replay, ReplayProgress, Replayer, ReplayerDeps, Settled, Speed, ViewOf } from "../game.ts";
import { isBlock } from "../game.ts";
import { Strikes } from "./beats.ts";
import { levelOf } from "./level.ts";
import type { TimingCtx } from "./timing.ts";
import { SKIP_RATE, cueTiming, returnMs, speedFactor } from "./timing.ts";

/** A cue placed on the replay's clock, with the presented view once it has landed. Times are ms at the laid speed. */
export type Laid<G extends GameShape> = { readonly cue: Cue<EventOf<G>>; readonly beats: readonly Beat[]; readonly at: number; readonly dur: number; readonly seq: number; readonly view: ViewOf<G> };

type MutLaid<G extends GameShape> = Omit<Laid<G>, "dur"> & { dur: number };

type LayoutState<G extends GameShape> = {
  t: number;
  /** When everything laid so far has finished moving (within the block being laid). */
  busy: number;
  /** Where the last cue that took time started: a cue with no beats starts with it. */
  anchor: number;
  view: ViewOf<G>;
  readonly cues: MutLaid<G>[];
  readonly strikes: Strikes;
  /** Each attacker's attack cue still waiting for its first hit: that hit's start ends the cue. */
  readonly awaiting: Map<string, MutLaid<G>>;
};

export type LayoutDeps<G extends GameShape> = {
  readonly engine: Pick<Engine<G>, "fold">;
  readonly cues: Pick<CueTable<G>, "beats">;
  readonly obs: ObsOf<G> | null;
  /** The step's first observation (Replay.before), or null. */
  readonly before?: ObsOf<G> | null;
  readonly timing: TimingCtx;
};

function lay<G extends GameShape>(s: LayoutState<G>, cue: Cue<EventOf<G>>, d: LayoutDeps<G>): MutLaid<G> {
  // Each hit is the newest attack's with a hit owed to its victim (beats.ts `Strikes`): a hit the game left unweighted
  // takes its attack's weight, so a heavy blow holds its pause whoever wrote the cue table.
  const struck: { readonly who: string; readonly last: boolean }[] = [];
  const beats = d.cues.beats(cue, { view: s.view, obs: d.obs, before: d.before ?? null, level: d.timing.level }).map((b): Beat => {
    if (b.beat === "attack") s.strikes.attack(b);
    if (b.beat !== "hit") return b;
    const by = s.strikes.hit(b.who);
    if (by === null) return b;
    struck.push(by);
    return b.by === null ? { ...b, by: by.weight } : b;
  });
  const tm = cueTiming(beats, d.timing);
  let at: number;
  if (beats.length === 0 && cue.t === "event") at = s.anchor;
  else {
    at = s.t;
    s.anchor = at;
    s.t += tm.gap;
  }
  s.busy = Math.max(s.busy, at + tm.dur);
  const laid: MutLaid<G> = { cue, beats, at, dur: tm.dur, seq: s.cues.length, view: s.view };
  s.cues.push(laid);
  // The attack's cue lasts until its first blow lands; its last blow holds the next cue while its attacker goes home.
  for (const b of struck) {
    const attack = s.awaiting.get(b.who);
    if (attack !== undefined) {
      attack.dur = at - attack.at;
      s.awaiting.delete(b.who);
    }
    if (b.last) s.t = Math.max(s.t, at + tm.gap + returnMs(d.timing.level));
  }
  for (const b of beats) if (b.beat === "attack" && b.hits > 0) s.awaiting.set(b.who, laid);
  return laid;
}

function layLog<G extends GameShape>(log: Log<EventOf<G>>, within: readonly Block<EventOf<G>>[], s: LayoutState<G>, d: LayoutDeps<G>): void {
  for (const x of log) {
    if (isBlock(x)) {
      const outer = s.busy;
      const start = lay(s, { t: "block", block: x, edge: "start", within }, d);
      // The block ends once its start's own motion and every child's has run: nothing before it holds it open.
      s.busy = Math.max(s.t, start.at + start.dur);
      layLog(x.children, [...within, x], s, d);
      s.t = Math.max(s.t, s.busy);
      lay(s, { t: "block", block: x, edge: "end", within }, d);
      s.busy = Math.max(outer, s.busy);
    } else {
      s.view = d.engine.fold(s.view, x);
      lay(s, { t: "event", event: x, within }, d);
    }
  }
}

/**
 * Lays a replay out on its clock: its panels, then its cues depth first in log order, each with its start and length at
 * `speed`, and the presented view after it. Starts never go backwards, so folding at each start folds in log order.
 */
export function layoutReplay<G extends GameShape>(from: ViewOf<G>, replay: Pick<Replay<G>, "shown" | "panels">, d: LayoutDeps<G>, speed: Speed): { readonly cues: readonly Laid<G>[]; readonly total: number } {
  const s: LayoutState<G> = { t: 0, busy: 0, anchor: 0, view: from, cues: [], strikes: new Strikes(), awaiting: new Map() };
  for (const panel of replay.panels) {
    lay(s, { t: "panel", panel, edge: "start" }, d);
    s.t = Math.max(s.t, s.busy);
    lay(s, { t: "panel", panel, edge: "end" }, d);
  }
  layLog(replay.shown, [], s, d);
  const f = speedFactor[speed];
  const total = Math.max(s.t, s.busy) * f;
  return { cues: s.cues.map((c) => ({ ...c, at: c.at * f, dur: c.dur * f })), total };
}

/**
 * The replayer the store drives (game.ts `Replayer`). `view()` before the first `reset` throws: a session starts with
 * one.
 */
export function createReplayer<G extends GameShape>(deps: ReplayerDeps<G>): Replayer<G> {
  const clock: Clock = deps.clock;
  const listeners = new Set<(d: Delivered<EventOf<G>>) => void>();
  const settleListeners = new Set<(s: Settled) => void>();
  const errors: string[] = [];
  let presented: { readonly v: ViewOf<G> } | null = null;
  let cues: readonly Laid<G>[] = [];
  let next = 0;
  let t = 0;
  let total = 0;
  let factor = 1;
  let lastNow = 0;
  let rate = 1;
  let skips = 0;
  let running = false;
  let current: Replay<G> | null = null;
  let id = 0;
  let speed: Speed = "normal";
  let reach: ((who: string, at: string) => number) | null = null;

  const motion = (): MotionSetting => deps.motion();

  function view(): ViewOf<G> {
    if (presented === null) throw new Error("the replayer has no view yet: a session starts with reset(view)");
    return presented.v;
  }

  function deliverUntil(until: number, snap: boolean): void {
    while (next < cues.length && cues[next]!.at <= until) {
      const c = cues[next]!;
      next++;
      presented = { v: c.view };
      const d: Delivered<EventOf<G>> = { cue: c.cue, beats: c.beats, at: c.at, dur: c.dur, seq: c.seq, snap, replay: id };
      for (const fn of listeners) fn(d);
    }
  }

  function settle(): void {
    const replay = current;
    running = false;
    current = null;
    if (replay === null) return;
    const mismatch = deps.engine.differ(view(), replay.expected);
    if (mismatch !== null) {
      const msg = `fold mismatch after replay ${id}: ${mismatch}`;
      errors.push(msg);
      if (deps.strict) throw new Error(msg);
      presented = { v: replay.expected };
    }
    const s: Settled = { replay: id, foldOk: mismatch === null, mismatch };
    for (const fn of settleListeners) fn(s);
  }

  function frame(at: number): boolean {
    if (!running || at !== id) return false;
    const now = clock.now();
    t += (now - lastNow) * rate;
    lastNow = now;
    deliverUntil(t, false);
    if (t >= total) {
      settle();
      return false;
    }
    return true;
  }

  function finish(): void {
    if (!running) return;
    deliverUntil(Number.POSITIVE_INFINITY, true);
    settle();
  }

  return {
    play(replay: Replay<G>): void {
      if (running) finish();
      id++;
      current = replay;
      const level = levelOf(motion());
      const laid = layoutReplay(view(), replay, { engine: deps.engine, cues: deps.cues, obs: deps.obs(), before: replay.before ?? null, timing: { level, reach: (who, at) => (reach === null ? 0 : reach(who, at)) } }, speed);
      cues = laid.cues;
      total = laid.total;
      factor = speedFactor[speed];
      next = 0;
      t = 0;
      rate = 1;
      skips = 0;
      running = true;
      lastNow = clock.now();
      if (total === 0) {
        deliverUntil(Number.POSITIVE_INFINITY, speed === "instant");
        settle();
        return;
      }
      deliverUntil(0, false);
      const mine = id;
      clock.loop(() => frame(mine));
    },
    busy: () => running,
    kind: () => (running ? (current?.kind ?? null) : null),
    skip(): void {
      if (!running) return;
      skips++;
      if (skips === 1) rate = SKIP_RATE;
      else finish();
    },
    finish,
    view,
    reset(v: ViewOf<G>): void {
      if (running) finish();
      presented = { v };
    },
    setSpeed(s: Speed): void {
      speed = s;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    onSettle(fn) {
      settleListeners.add(fn);
      return () => settleListeners.delete(fn);
    },
    progress: (): ReplayProgress | null => (running ? { replay: id, t, factor } : null),
    setReach(fn): void {
      reach = fn;
    },
    errors,
  };
}

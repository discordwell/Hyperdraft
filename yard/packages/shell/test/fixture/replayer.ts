// A stand-in for the stage builder's replayer (game.ts `Replayer`) and a clock that moves only when told: the shell's
// core is tested on them until the stage lands, and after, so its tests prove the core and not the stage. Each cue
// lasts 100 ms a beat at Normal (half at Fast, none at Instant); a hold its own ms. A skip plays the rest at 4 times
// speed, a second skip ends it. Each event is folded as its cue starts, and the replay checks it ended on the view the
// step expects. Its clock is told as the stage's is (stage/timeline.ts): cues laid at the speed's own times, hurried by a
// `rate`.

import type { Clock, Delivered, EventOf, GameShape, Replay, Replayer, ReplayerDeps, ReplayProgress, Settled, Speed, TestClock, ViewOf } from "../../src/game.ts";
import { cuesOf } from "../../src/game.ts";

export class ManualClock implements TestClock {
  private t = 0;
  private readonly loops = new Set<() => boolean>();
  now(): number {
    return this.t;
  }
  loop(frame: () => boolean): void {
    this.loops.add(frame);
  }
  advance(ms: number): void {
    this.t += ms;
    for (const f of [...this.loops]) if (!f()) this.loops.delete(f);
  }
  frozen(): boolean {
    return true;
  }
  freeze(): void {}
  release(): void {}
}

const FACTOR: Readonly<Record<Speed, number>> = { normal: 1, fast: 0.5, instant: 0 };

type Laid<G extends GameShape> = { readonly d: Delivered<EventOf<G>>; readonly end: number };

export function fakeReplayer<G extends GameShape>(deps: ReplayerDeps<G>): Replayer<G> {
  const clock: Clock = deps.clock;
  /** In a box of its own: a game that draws its pages itself has null for its view. */
  let view: { readonly v: ViewOf<G> } | null = null;
  let speed: Speed = "normal";
  let playing: { readonly replay: Replay<G>; readonly cues: Laid<G>[]; next: number; t: number; last: number; readonly factor: number; rate: number; readonly n: number } | null = null;
  let replays = 0;
  let seq = 0;
  const cueFns = new Set<(d: Delivered<EventOf<G>>) => void>();
  const settleFns = new Set<(s: Settled) => void>();
  const errors: string[] = [];

  const deliver = (l: Laid<G>, snap: boolean) => {
    const c = l.d.cue;
    if (c.t === "event" && view !== null) view = { v: deps.engine.fold(view.v, c.event) };
    const d = snap ? { ...l.d, snap: true } : l.d;
    for (const f of [...cueFns]) f(d);
  };

  const end = () => {
    const p = playing;
    if (p === null) return;
    for (; p.next < p.cues.length; p.next++) deliver(p.cues[p.next]!, true);
    playing = null;
    const mismatch = view === null ? "no view" : deps.engine.differ(view.v, p.replay.expected);
    if (mismatch !== null) {
      errors.push(mismatch);
      if (deps.strict) throw new Error(`the replay did not end on the step's view: ${mismatch}`);
    }
    view = { v: p.replay.expected };
    for (const f of [...settleFns]) f({ replay: p.n, foldOk: mismatch === null, mismatch });
  };

  const tick = (): boolean => {
    const p = playing;
    if (p === null) return false;
    const now = clock.now();
    p.t += (now - p.last) * p.rate;
    p.last = now;
    while (p.next < p.cues.length && p.cues[p.next]!.d.at <= p.t) deliver(p.cues[p.next++]!, false);
    const total = p.cues.length === 0 ? 0 : p.cues[p.cues.length - 1]!.end;
    if (p.t >= total) {
      end();
      return false;
    }
    return true;
  };

  return {
    play(replay) {
      if (playing !== null) end();
      const n = ++replays;
      const obsAt = { view: view!.v, obs: deps.obs(), before: replay.before ?? null };
      let at = 0;
      const all = cuesOf(replay.shown), stays = replay.stays, turns = stays === undefined ? -1 : all.findIndex((cue) => (cue.t === "event" && stays(cue.event)) || deps.cues.beats(cue, obsAt).some((b) => b.beat === "cut"));
      const cues = (turns < 0 ? all : all.slice(0, turns)).map((cue) => {
        const beats = deps.cues.beats(cue, obsAt);
        const dur = FACTOR[speed] * beats.reduce((a, b) => a + (b.beat === "hold" ? b.ms : 100), 0);
        const d: Delivered<EventOf<G>> = { cue, beats, at, dur, seq: seq++, snap: false, replay: n };
        at += dur;
        return { d, end: at };
      });
      const kept = cues.reduce<ViewOf<G>>((v, { d }) => (d.cue.t === "event" ? deps.engine.fold(v, d.cue.event) : v), view!.v);
      playing = { replay: turns < 0 ? replay : { ...replay, expected: kept }, cues, next: 0, t: 0, last: clock.now(), factor: FACTOR[speed], rate: 1, n };
      if (FACTOR[speed] === 0 || cues.length === 0) end();
      else {
        tick();
        if (playing !== null) clock.loop(tick);
      }
    },
    busy: () => playing !== null,
    lingers: () => false,
    kind: () => playing?.replay.kind ?? null,
    skip() {
      const p = playing;
      if (p === null) return;
      if (p.rate !== 1) end();
      else p.rate = 4;
    },
    finish: () => end(),
    view: () => {
      if (view === null) throw new Error("no view: no session");
      return view.v;
    },
    reset(v) {
      playing = null;
      view = { v };
    },
    setSpeed(s) {
      speed = s;
    },
    subscribe(fn) {
      cueFns.add(fn);
      return () => cueFns.delete(fn);
    },
    onSettle(fn) {
      settleFns.add(fn);
      return () => settleFns.delete(fn);
    },
    coming: () => playing?.cues.slice(playing.next).map((c) => c.d) ?? [],
    progress: (): ReplayProgress | null => (playing === null ? null : { replay: playing.n, t: playing.t, factor: playing.factor, total: playing.cues.at(-1)?.end ?? 0, ...(playing.rate === 1 ? {} : { rate: playing.rate }) }),
    setReach() {},
    setGoing() {},
    setPlaced() {},
    errors,
  };
}

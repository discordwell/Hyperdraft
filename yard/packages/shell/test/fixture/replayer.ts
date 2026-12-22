// A stand-in for the stage builder's replayer (game.ts `Replayer`) and a clock that moves only when told: the shell's
// core is tested on them until the stage lands, and after, so its tests prove the core and not the stage. Each cue
// lasts 100 ms a beat at Normal (half at Fast, none at Instant); a hold its own ms. A skip plays the rest at 4 times
// speed, a second skip ends it. Each event is folded as its cue starts, and the replay checks it ended on the view the
// step expects.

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
  let view: ViewOf<G> | null = null;
  let speed: Speed = "normal";
  let playing: { readonly replay: Replay<G>; readonly cues: Laid<G>[]; next: number; t: number; last: number; factor: number; skips: number; readonly n: number } | null = null;
  let replays = 0;
  let seq = 0;
  const cueFns = new Set<(d: Delivered<EventOf<G>>) => void>();
  const afterFns = new Set<() => void>();
  const settleFns = new Set<(s: Settled) => void>();
  const errors: string[] = [];

  const deliver = (l: Laid<G>, snap: boolean) => {
    const c = l.d.cue;
    if (c.t === "event" && view !== null) view = deps.engine.fold(view, c.event);
    const d = snap ? { ...l.d, snap: true } : l.d;
    for (const f of [...cueFns]) f(d);
  };

  const end = () => {
    const p = playing;
    if (p === null) return;
    const had = p.next;
    for (; p.next < p.cues.length; p.next++) deliver(p.cues[p.next]!, true);
    if (p.next > had) for (const f of [...afterFns]) f();
    playing = null;
    const mismatch = view === null ? "no view" : deps.engine.differ(view, p.replay.expected);
    if (mismatch !== null) {
      errors.push(mismatch);
      if (deps.strict) throw new Error(`the replay did not end on the step's view: ${mismatch}`);
    }
    view = p.replay.expected;
    for (const f of [...settleFns]) f({ replay: p.n, foldOk: mismatch === null, mismatch });
  };

  const tick = (): boolean => {
    const p = playing;
    if (p === null) return false;
    const now = clock.now();
    p.t += (now - p.last) / Math.max(p.factor, 1e-9);
    p.last = now;
    const had = p.next;
    while (p.next < p.cues.length && p.cues[p.next]!.d.at <= p.t) deliver(p.cues[p.next++]!, false);
    if (p.next > had) for (const f of [...afterFns]) f();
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
      const obsAt = { view: view!, obs: deps.obs(), before: replay.before ?? null };
      let at = 0;
      const cues = cuesOf(replay.shown).map((cue) => {
        const beats = deps.cues.beats(cue, obsAt);
        const dur = beats.reduce((a, b) => a + (b.beat === "hold" ? b.ms : 100), 0);
        const d: Delivered<EventOf<G>> = { cue, beats, at, dur, seq: seq++, snap: false, replay: n };
        at += dur;
        return { d, end: at };
      });
      playing = { replay, cues, next: 0, t: 0, last: clock.now(), factor: FACTOR[speed], skips: 0, n };
      if (FACTOR[speed] === 0 || cues.length === 0) end();
      else {
        tick();
        if (playing !== null) clock.loop(tick);
      }
    },
    busy: () => playing !== null,
    kind: () => playing?.replay.kind ?? null,
    skip() {
      const p = playing;
      if (p === null) return;
      p.skips++;
      if (p.skips >= 2) end();
      else p.factor = p.factor * 0.25;
    },
    finish: () => end(),
    view: () => {
      if (view === null) throw new Error("no view: no session");
      return view;
    },
    reset(v) {
      playing = null;
      view = v;
    },
    setSpeed(s) {
      speed = s;
    },
    subscribe(fn, after = () => {}) {
      cueFns.add(fn);
      afterFns.add(after);
      return () => {
        cueFns.delete(fn);
        afterFns.delete(after);
      };
    },
    onSettle(fn) {
      settleFns.add(fn);
      return () => settleFns.delete(fn);
    },
    progress: (): ReplayProgress | null => (playing === null ? null : { replay: playing.n, t: playing.t, factor: playing.factor, total: playing.cues.at(-1)?.end ?? 0 }),
    setReach() {},
    setGoing() {},
    setPlaced() {},
    errors,
  };
}

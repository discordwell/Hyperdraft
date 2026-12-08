// The stage without Pixi: its clock and its cue dispatch. StageApp draws what
// this drives, and tests run it against the real store and timeline.
//
// Stage time: while a replay runs it is the replay's own clock divided by the
// speed factor, so Fast halves every move and a skip's 4 times speed carries
// the stage with it; between replays it follows the client's clock. No motion
// reads performance.now(), so a frozen clock freezes the stage for a
// screenshot (SPEC §14.2 `clock`).

import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import { runBlockCue, runEventCue, runMarkCue } from "../shared/timeline/cue.ts";
import { speedFactor } from "../shared/timeline/durations.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";
import { stageBlockCues, stageEventCues, stageMarkCues } from "./cues.ts";
import type { DirectorEnv } from "./director.ts";
import { Director } from "./director.ts";
import type { StageScene } from "./scene.ts";

/** Maps the replay's clock onto stage time (see the header). */
export class StageClock {
  private st = 0;
  private lastNow: number;
  private replay = -1;
  private base = 0;
  private readonly clock: Clock;
  private readonly timeline: Timeline;

  constructor(clock: Clock, timeline: Timeline) {
    this.clock = clock;
    this.timeline = timeline;
    this.lastNow = clock.now();
  }

  private factor(): number {
    return speedFactor[this.timeline.speed] || 1;
  }

  /** Stage time now. */
  now(): number {
    const now = this.clock.now();
    if (this.timeline.busy()) {
      const p = this.timeline.progress().t / this.factor();
      if (this.timeline.replayId() !== this.replay) {
        this.replay = this.timeline.replayId();
        this.base = this.st - p;
      }
      this.st = Math.max(this.st, this.base + p);
    } else this.st += Math.max(0, now - this.lastNow);
    this.lastNow = now;
    return this.st;
  }

  /** A delivered cue's start and length in stage time. */
  of(d: Delivered): { readonly t: number; readonly dur: number } {
    this.now();
    if (d.replay !== this.replay) {
      // A replay's first cue arrives from inside `play`, before the timeline reads as busy here.
      this.replay = d.replay;
      this.base = this.st - this.timeline.progress().t / this.factor();
    }
    return { t: this.base + d.at / this.factor(), dur: d.dur / this.factor() };
  }
}

export class StageDriver {
  readonly director: Director;
  readonly time: StageClock;
  private readonly timeline: Timeline;

  constructor(clock: Clock, timeline: Timeline, env: DirectorEnv) {
    this.timeline = timeline;
    this.time = new StageClock(clock, timeline);
    this.director = new Director(env);
  }

  /** A cue from the timeline. A snap (a skip to the end, or Instant) shows the end state with no motion. */
  onCue(d: Delivered): void {
    if (d.snap) {
      this.director.snap();
      return;
    }
    const cue = runEventCue(stageEventCues, d) ?? runBlockCue(stageBlockCues, d) ?? runMarkCue(stageMarkCues, d);
    if (cue === null) return;
    const { t, dur } = this.time.of(d);
    if (d.cue.t === "block" && d.cue.block === "enemyAct" && d.cue.edge === "start") this.director.blowAt = this.firstBlow(d);
    cue(this.director, t, dur);
  }

  /**
   * When an enemy act's first blow lands, in stage time, or null for an act with none: its wind-up ends on it (notes/
   * motion-design.md 4.6), though a status or a word before it, or the enemy turn's cap, moves it from the act's lead.
   */
  private firstBlow(d: Delivered): number | null {
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === "enemyAct" && c.cue.edge === "end") return null;
      if (c.cue.t === "event" && c.cue.event.e === "hit") return this.time.of({ ...c, snap: false, replay: d.replay }).t;
    }
    return null;
  }

  /** The scene from the screen's latest render. */
  place(scene: StageScene): void {
    this.director.reduced = scene.reducedMotion;
    this.director.place(scene, this.time.now());
  }
}

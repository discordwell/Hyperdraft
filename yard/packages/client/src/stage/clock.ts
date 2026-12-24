// The clock the stage and the effects over it run on.
//
// While a replay runs it is the replay's own clock divided by the
// speed factor, so Fast halves every move and a skip's 4 times speed carries
// the stage with it; between replays it follows the client's clock, as fast. Under a drawer it stands still with the
// replay (timeline.ts `waits`). No motion
// reads performance.now(), so a frozen clock freezes the stage for a
// screenshot (SPEC §14.2 `clock`).

import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import { speedFactor } from "../shared/timeline/durations.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";

/** Maps the replay's clock onto stage time. */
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
    } else if (!this.timeline.waits()) this.st += Math.max(0, now - this.lastNow) / this.factor();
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

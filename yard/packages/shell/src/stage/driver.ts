// The stage without Pixi: its clock and its beat dispatch. StageApp draws what this drives, and the tests run it
// against a real replayer.
//
// Stage time: while a replay runs it is the replay's own clock divided by its speed factor, so Fast halves every move
// and a skip's 4 times speed carries the stage with it; between replays it follows the page's clock. No motion reads
// performance.now(), so a frozen clock freezes the stage for a picture.

import type { Clock, FigureId, Replayer, StageCue, StageScene } from "../game.ts";
import type { DirectorEnv, Landing } from "./director.ts";
import { Director } from "./director.ts";

/** The replayer as the stage reads it. */
export type ReplayClock = Pick<Replayer<never>, "progress">;

/** Maps the replay's clock onto stage time (see the header). */
export class StageClock {
  private st = 0;
  private lastNow: number;
  private replay = -1;
  private base = 0;
  private readonly clock: Clock;
  private readonly replayer: ReplayClock;

  constructor(clock: Clock, replayer: ReplayClock) {
    this.clock = clock;
    this.replayer = replayer;
    this.lastNow = clock.now();
  }

  /** Stage time now. */
  now(): number {
    const now = this.clock.now();
    const p = this.replayer.progress();
    // No replay, or one that waits (ReplayerDeps.held): the page's clock carries the stage, and a replay that goes on
    // is laid from where the stage stands then.
    if (p === null) this.replay = -1;
    if (p !== null) {
      const at = p.t / (p.factor || 1);
      if (p.replay !== this.replay) {
        this.replay = p.replay;
        this.base = this.st - at;
      }
      this.st = Math.max(this.st, this.base + at);
    } else this.st += Math.max(0, now - this.lastNow);
    this.lastNow = now;
    return this.st;
  }

  /** A delivered cue's start and length in stage time. */
  of(d: Pick<StageCue, "at" | "dur" | "replay">): { readonly t: number; readonly dur: number } {
    this.now();
    const p = this.replayer.progress();
    const f = (p?.replay === d.replay ? p.factor : 1) || 1;
    if (d.replay !== this.replay) {
      // A replay's first cue lands before the stage has read its clock.
      this.replay = d.replay;
      this.base = this.st - (p?.replay === d.replay ? p.t : d.at) / f;
    }
    return { t: this.base + d.at / f, dur: d.dur / f };
  }
}

export class StageDriver {
  readonly director: Director;
  readonly time: StageClock;
  /** Who is in the first scene stands there already (StageProps.stands). */
  stands = false;
  private under = false;
  private begun = false;
  /** The last page one came back to that stands here (StageProps.jump). */
  private jumped: number | null = null;

  constructor(clock: Clock, replayer: ReplayClock, env: DirectorEnv) {
    this.time = new StageClock(clock, replayer);
    this.director = new Director(env);
  }

  /**
   * A cue from the replay: each of its beats, at its stage time. A snap (a skip to the end, or Instant) shows the end
   * state with no motion: whoever goes down for good in it (Beat "pose" `stays`) lies there.
   */
  onCue(d: StageCue): void {
    if (d.snap) {
      this.director.snap(true);
      const { t } = this.time.of(d);
      for (const b of d.beats) if (b.beat === "pose" && b.stays === true) this.director.beat(b, t - (b.after ?? 0) - (b.ms ?? 0), 0);
      return;
    }
    if (d.beats.length === 0) return;
    const { t, dur } = this.time.of(d);
    const blows = (who: FigureId): readonly Landing[] => (d.blows?.[who] ?? []).map((b) => {
      const lands = this.time.of({ at: b.at, dur: b.dur, replay: d.replay });
      return { who: b.who, t: lands.t, dur: lands.dur, pause: this.time.of({ at: b.at, dur: b.pause, replay: d.replay }).dur };
    });
    for (const b of d.beats) this.director.beat(b, t, dur, b.beat === "pose" ? blows(b.who) : []);
  }

  /**
   * The scene from the page's latest render. `playing`: a replay is under way, and its beats move the light. `under`:
   * the introduction lies over it (StageProps.under), and the fight begins once that is gone.
   * Regression (played, 2026-12-23): a run's first foes came in behind the introduction's pictures and stood there when
   * they closed, in the one fight where nobody has seen a foe come in yet. `clears`: whoever is no longer in the scene
   * runs off it (StageProps.clears). Nobody comes into a first scene that is quiet behind a page, or that `stands`.
   * `jump`: one came back to this page (StageProps.jump): whoever stood there is gone, and everyone the scene names stands
   * in their place in the first picture of it. It says whether nobody comes in now, for the rest of the stage to stand too.
   */
  place(scene: StageScene, reduced: boolean, playing: boolean, under = false, clears = false, jump: number | null = null): boolean {
    const back = jump !== null && jump !== this.jumped;
    this.jumped = jump;
    if (back || (this.under && !under)) this.director.again();
    this.under = under;
    this.director.reduced = reduced;
    this.director.place(scene, this.time.now(), playing, clears);
    const still = back || (!this.begun && (this.stands || scene.quiet !== undefined));
    this.begun = true;
    if (still) this.director.snap(false);
    return still;
  }
}

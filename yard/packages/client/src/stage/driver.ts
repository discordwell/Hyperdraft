// The stage without Pixi: its cue dispatch, on its own clock (clock.ts). StageApp
// draws what this drives, and tests run it against the real store and timeline.

import type { UnitRef } from "@yard/core";
import type { Clock } from "../shared/timeline/clock.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import { runBlockCue, runEventCue, runMarkCue } from "../shared/timeline/cue.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";
import { endsOnStamp } from "../shared/timeline/blows.ts";
import { StageClock } from "./clock.ts";
import { stageBlockCues, stageEventCues, stageMarkCues } from "./cues.ts";
import type { DirectorEnv } from "./director.ts";
import { Director } from "./director.ts";
import type { StageScene } from "./scene.ts";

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
      const e = d.cue.t === "event" ? d.cue.event : null;
      if (e?.e === "defeated" && e.how === "killed" && e.up === undefined) this.director.lies(e.enemy);
      this.director.snap();
      return;
    }
    // A play's start has no beat of its own, but its first blow times Augie's approach (read before the null-cue return).
    const c = d.cue;
    if (c.t === "block" && (c.block === "enemyAct" || c.block === "play") && c.edge === "start") {
      const first = this.firstBlow(d, c.block);
      this.director.blowAt = first?.t ?? null;
      this.director.blowOn = first?.on ?? null;
      this.director.blowPoints = first?.points ?? null;
    }
    if (c.t === "block" && c.block === "enemyAct" && c.edge === "start") this.director.actHits = this.actHits();
    if (c.t === "event" && c.event.e === "stepFilled") this.director.closes = endsOnStamp(this.timeline.pending());
    if (c.t === "event" && c.event.e === "waveIn") this.director.arriving = this.arrivals(d);
    const cue = runEventCue(stageEventCues, d) ?? runBlockCue(stageBlockCues, d) ?? runMarkCue(stageMarkCues, d);
    if (cue === null) return;
    const { t, dur } = this.time.of(d);
    if (c.t === "event" && c.event.e === "hit") {
      this.director.nextOn = this.nextOn(d, c.event.target);
      this.director.nextBlow = c.within.includes("play") && c.event.attack ? this.nextBlow(d) : null;
    }
    cue(this.director, t, dur);
  }

  /**
   * When an enemy act's or a play's first blow lands, in stage time, or null for one with none: its wind-up (Augie's
   * approach) ends on it (notes/motion-design.md 4.6), though a status or a word before it, or the enemy turn's cap,
   * moves it from the act's lead.
   */
  private firstBlow(d: Delivered, block: "enemyAct" | "play"): { readonly t: number; readonly on: number | null; readonly points: number } | null {
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === block && c.cue.edge === "end") return null;
      if (c.cue.t === "event" && c.cue.event.e === "hit") {
        const target = c.cue.event.target;
        return { t: this.time.of({ ...c, snap: false, replay: d.replay }).t, on: target.unit === "enemy" ? target.uid : null, points: c.cue.event.amount };
      }
    }
    return null;
  }

  /** Augie's next blow on an enemy in the play now replaying, after this hit: when it lands, in stage time, and on whom; null for none. */
  private nextBlow(d: Delivered): { readonly t: number; readonly on: number } | null {
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === "play" && c.cue.edge === "end") return null;
      if (c.at > d.at && c.cue.t === "event" && c.cue.event.e === "hit" && c.cue.event.attack && c.cue.event.target.unit === "enemy") return { t: this.time.of({ ...c, snap: false, replay: d.replay }).t, on: c.cue.event.target.uid };
    }
    return null;
  }

  /** How many enemies walk in after this wave's `waveIn` in this replay, before the next wave comes in. */
  private arrivals(d: Delivered): number {
    let n = 0;
    for (const c of this.timeline.pending()) {
      if (c.at < d.at || c.cue.t !== "event") continue;
      if (c.cue.event.e === "waveIn" && c.seq !== d.seq) break;
      if (c.cue.event.e === "arrived") n++;
    }
    return n;
  }

  /** How many of the enemy act now starting's hits strike Augie as an attack: what the act does, its intent shown or not. */
  private actHits(): number {
    let n = 0;
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === "enemyAct" && c.cue.edge === "end") break;
      if (c.cue.t === "event" && c.cue.event.e === "hit" && c.cue.event.attack && c.cue.event.target.unit === "player") n++;
    }
    return n;
  }

  /** When the next hit on `target` after this one lands in this replay, in stage time, or null (a rat's bite after a rat's bite). */
  private nextOn(d: Delivered, target: UnitRef): number | null {
    const same = (u: UnitRef) => u.unit === target.unit && (u.unit === "player" || (target.unit === "enemy" && u.uid === target.uid));
    for (const c of this.timeline.pending()) if (c.cue.t === "event" && c.cue.event.e === "hit" && c.at > d.at && same(c.cue.event.target)) return this.time.of({ ...c, snap: false, replay: d.replay }).t;
    return null;
  }

  /** The scene from the screen's latest render. */
  place(scene: StageScene): void {
    this.director.reduced = scene.reducedMotion;
    this.director.place(scene, this.time.now());
  }
}

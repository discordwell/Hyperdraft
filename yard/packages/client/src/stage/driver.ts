// The stage without Pixi: its cue dispatch, on its own clock (clock.ts). StageApp
// draws what this drives, and tests run it against the real store and timeline.

import type { UnitRef } from "@yard/core";
import type { Clock } from "../shared/timeline/clock.ts";
import type { Cue, Delivered } from "../shared/timeline/cue.ts";
import { runBlockCue, runEventCue, runMarkCue } from "../shared/timeline/cue.ts";
import type { Timeline } from "../shared/timeline/timeline.ts";
import type { Blow } from "../shared/timeline/blows.ts";
import { endsOnStamp } from "../shared/timeline/blows.ts";
import { StageClock } from "./clock.ts";
import { stageBlockCues, stageEventCues, stageMarkCues } from "./cues.ts";
import { OWED_THING } from "../shared/theme/poses.ts";
import type { Coming, DirectorEnv, Who } from "./director.ts";
import { Director } from "./director.ts";
import type { StageScene } from "./scene.ts";

/** Blows closer than this, in ms at Normal, are one moment: he cannot strike two men in it. */
const ONE_MOMENT = 90;

/** Whether a blow is an enemy's own on another of its row. */
const onItsOwn = (c: Cue): boolean => c.t === "event" && c.event.e === "hit" && c.event.target.unit === "enemy" && c.blow?.by === "actor" && c.event.target.uid !== c.actor;

/** Whom a cue strikes, and what the blow comes to: a hit, or what a boss sinks to (blows.ts); null for any other. */
function struckBy(c: Cue): { readonly target: UnitRef; readonly attack: boolean; readonly blow: Blow | undefined } | null {
  if (c.t !== "event") return null;
  if (c.event.e === "hit") return { target: c.event.target, attack: c.event.attack, blow: c.blow };
  return c.event.e === "hp" && c.blow !== undefined ? { target: c.event.unit, attack: false, blow: c.blow } : null;
}

export class StageDriver {
  readonly director: Director;
  readonly time: StageClock;
  private readonly timeline: Timeline;
  private readonly env: DirectorEnv;
  private open: number | null = null;

  constructor(clock: Clock, timeline: Timeline, env: DirectorEnv) {
    this.env = env;
    this.timeline = timeline;
    this.time = new StageClock(clock, timeline);
    this.director = new Director(env);
  }

  /** A cue from the timeline. A snap (a skip to the end, or Instant) shows the end state with no motion. */
  onCue(d: Delivered): void {
    this.follow(d);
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
    if (c.t === "block" && c.block === "sceneAct" && c.edge === "start") this.director.roomHits = this.roomHits(d);
    if (c.t === "event" && c.event.e === "stepFilled") this.director.closes = endsOnStamp(this.timeline.pending());
    if (c.t === "event" && c.event.e === "waveIn") this.director.arriving = this.arrivals(d);
    const cue = runEventCue(stageEventCues, d) ?? runBlockCue(stageBlockCues, d) ?? runMarkCue(stageMarkCues, d);
    const { t, dur } = this.time.of(d);
    const next = this.nextBlow(d);
    this.director.homeBy = next.atHim;
    if (cue !== null) {
      const struck = struckBy(c);
      if (struck !== null) {
        this.director.nextOn = this.nextOn(d, struck.target);
        this.director.nextBlow = next.his;
      }
      if (c.t === "event" && c.event.e === "arrived") this.director.nextOn = this.nextOn(d, { unit: "enemy", uid: c.event.enemy });
      this.director.asks = this.open !== null;
      cue(this.director, t, dur);
    }
    this.director.ahead(next.his, t);
  }

  /** Which card of his is being played or still asks something, by the cards that have moved. */
  private follow(d: Delivered): void {
    if (d.cue.t !== "event" || d.cue.event.e !== "cardMoved") return;
    const { card, from, to } = d.cue.event;
    if (to === "resolving") this.open = card;
    else if (from === "resolving" && card === this.open) this.open = null;
  }

  /**
   * When an enemy act's or a play's first blow lands, in stage time, or null for one with none: its wind-up (Augie's
   * approach) ends on it (notes/motion-design.md 4.6), though a status or a word before it, or the enemy turn's cap,
   * moves it from the act's lead.
   */
  private firstBlow(d: Delivered, block: "enemyAct" | "play"): { readonly t: number; readonly on: number | null; readonly points: number } | null {
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === block && c.cue.edge === "end") return null;
      if (c.cue.t === "event" && c.cue.event.e === "hit" && (c.cue.event.target.unit === "player" || block === "play" || onItsOwn(c.cue))) {
        const target = c.cue.event.target;
        return { t: this.time.of({ ...c, snap: false, replay: d.replay }).t, on: target.unit === "enemy" ? target.uid : null, points: c.cue.event.amount };
      }
    }
    return null;
  }

  /**
   * What is still to come in this replay after `d`: `his` next blow, a card's, a Habit's or a keepsake's, with no blow at him
   * before it, and when the next one `atHim` lands, in stage time; null for none. Of blows on several men in one moment his is
   * the one that ends the fight or a boss, else the first.
   */
  private nextBlow(d: Delivered): { readonly his: Coming | null; readonly atHim: number | null } {
    const now = this.time.of(d).t;
    const at = struckBy(d.cue);
    const struck = at?.target.unit === "enemy" ? at.target.uid : null;
    let his: Coming | null = null;
    for (const c of this.timeline.pending()) {
      const strikes = c.seq <= d.seq ? null : struckBy(c.cue);
      if (strikes === null) continue;
      const { target, attack, blow } = strikes;
      const t = this.time.of({ ...c, snap: false, replay: d.replay }).t;
      if (his !== null && t >= his.t + ONE_MOMENT) break;
      if (target.unit === "player") return { his, atHim: t };
      if (blow?.by !== "you" || (t < now + ONE_MOMENT && target.uid !== struck)) continue;
      const fells = blow.fells === "last" || (blow.fells === "foe" && this.director.rigs.get(target.uid)?.role === "boss");
      if (his !== null && (his.fells === true || !fells)) continue;
      const thing = blow.later === true ? OWED_THING : this.open === null ? null : (this.env.strikesWith?.(this.open) ?? null);
      his = { t, on: target.uid, ...(fells ? { fells } : {}), ...(attack ? { thing } : { extra: true }) };
    }
    return { his, atHim: null };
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

  /** The blows the room's act now starting deals by itself, with nobody seen to strike them. */
  private roomHits(d: Delivered): { readonly on: Who; readonly t: number; readonly points: number }[] {
    const out: { readonly on: Who; readonly t: number; readonly points: number }[] = [];
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === "sceneAct" && c.cue.edge === "end") break;
      if (c.cue.t === "event" && c.cue.event.e === "hit" && c.cue.blow?.by === null) out.push({ on: c.cue.event.target.unit === "player" ? "augie" : c.cue.event.target.uid, t: this.time.of({ ...c, snap: false, replay: d.replay }).t, points: c.cue.event.amount });
    }
    return out;
  }

  /** How many of the enemy act now starting's hits strike Augie as an attack, or one of its own row: what the act does, its intent shown or not. */
  private actHits(): number {
    let n = 0;
    for (const c of this.timeline.pending()) {
      if (c.cue.t === "block" && c.cue.block === "enemyAct" && c.cue.edge === "end") break;
      if (c.cue.t === "event" && c.cue.event.e === "hit" && (c.cue.event.target.unit === "player" ? c.cue.event.attack : onItsOwn(c.cue))) n++;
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

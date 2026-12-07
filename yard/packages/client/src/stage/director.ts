// The stage's choreography (SPEC §8.1-8.5), with no Pixi in it: each figure is
// a Rig of keyframed channels, and each cue the stage reacts to schedules beats
// on them. The Pixi side (app.ts, actors.ts) only reads a rig at a time and
// draws it, so the whole enemy turn can be checked in a test by feeding the
// director a replay's cues.
//
// Times are stage milliseconds at Normal speed; app.ts maps the replay's clock
// onto them, so Fast and a skip speed the stage up with the replay.
//
// owner 2026-12-02, BRIEF §1.6: playing a card shows the character acting;
// enemies have a couple of attack frames.

import type { Mark, Place, StatusId } from "@yard/core";
import type { Stand } from "../shared/layout/stand.ts";
import { standAt } from "../shared/layout/stand.ts";
import { hitStop, skin } from "../shared/theme/skin.ts";
import type { AugiePose } from "../shared/theme/poses.ts";
import { Channel, Steps, ease } from "./motion.ts";
import type { StageScene } from "./scene.ts";

/** A figure on the stage: "augie", an enemy by its uid, or one in the picture but not in the fight, by its scene key ("p:landlady", "w:1:0"). */
export type Who = "augie" | number | `p:${string}` | `w:${string}`;

/** Who a figure is: a fighter (Augie, an enemy), a bystander, or an enemy of a wave still to come (rule 184). */
export type FigureKind = "fighter" | "person" | "waiting";

/**
 * The beats of the rig, in ms at Normal (SPEC §8.4 `enemyAct`: wind-up 100,
 * lunge, hit 80 plus hit-stop, return 150). The strike is fast so the hit lands
 * 30 ms after its cue starts, which S12's frame at 40 ms catches.
 */
export const beat = {
  windUp: 100,
  strike: 30,
  recoil: 90,
  ret: 150,
  /** The victim's hurt or hit pose holds past the hit-stop this long. */
  hurtHold: 120,
  /** A walk onto the stage or off it (§8.5 `arrived` 350, `defeated` fled 350). */
  walk: 350,
  /** A killed figure: holds its hit pose, turns ink, drains into its shadow (§8.5 400). */
  inkAt: 100,
  drainAt: 140,
  gone: 400,
  /** The lamp's pool finding a figure, and leaving it. */
  lampOn: 120,
  lampOff: 160,
  /** A status stamp slams onto the figure (§8.5 `status` 180), holds, and drops toward its plate. */
  stampLand: 120,
  stampHold: 220,
  stampDrop: 120,
  /** §8.5 `hp`: a Bleeding drip 250, a heal 300; §8.5 `block`: a turn's-start drop 180. */
  drip: 250,
  heal: 300,
  /** Reduced motion: every move is a cut with this hold (§8.1). */
  reducedHold: 80,
  /** The ink iris that closes the stage on a loss (§8.5 1,600 ms for the whole beat). */
  irisAt: 300,
  irisMs: 1100,
  /** A slot sliding to its new place when the row changes. */
  slide: 350,
  /**
   * ui-v2 section 9, Augie's walk to a new spot: 200 plus 600 per half screen, at most 900, with a 3 px bob every 280;
   * the pose comes on arrival. A wave walks in at the same pace and brightens to full colour over its first 250.
   */
  walkBase: 200,
  walkPerHalf: 600,
  walkMax: 900,
  walkBob: 3,
  walkBobPeriod: 280,
  brighten: 250,
  /** ui-v2 section 9, the Attack: lunge to a figure's width from the target 160, back 200. */
  approach: 160,
  back: 200,
  /** ui-v2 section 9, the cut when a beat moves the picture: dip 120, hold 60 while the people are restaged, up 120. */
  dipDown: 120,
  dipHold: 60,
  dipUp: 120,
  /** A bystander leaving the picture: slides 30 px to the nearest edge and fades over 600; one coming in fades in over 300. */
  exit: 600,
  exitSlide: 30,
  enter: 300,
  /** A waiting figure's rim lights over 300 when its wave's tell shows (rule 179). */
  rimOn: 300,
  /** A bystander flinches 4 px over 200 when a hit lands within a figure's width. */
  flinch: 200,
  flinchPx: 4,
} as const;

/** ui-v2 section 9: how long a walk of `dx` pixels takes on a stage `width` wide. */
export function walkMs(dx: number, width: number): number {
  return Math.min(beat.walkMax, beat.walkBase + (beat.walkPerHalf * Math.abs(dx)) / Math.max(1, width / 2));
}

/**
 * The lamp's pool on the floor: every figure stands in a little light so an ink
 * figure never sits on an ink floor (packet A rule 4); the one acting gets the
 * whole lamp.
 */
const POOL_REST = 0.55;

/** How far a figure pulls back and how far it lunges, as a share of the stage's width at 1440. */
const PULL = 22;
const REACH = 90;

export type Shake = { readonly t0: number; readonly ms: number; readonly amp: number };
export type Walk = { readonly t0: number; readonly t1: number; readonly period: number; readonly amp: number };

export type Rig = {
  readonly who: Who;
  readonly kind: FigureKind;
  /** The catalog id: "augie", an enemy id, or a person id. */
  id: string;
  role: string;
  /** The pose it stands in at rest: Augie's step's pose (encounter v2 2.6), "idle" for everyone else. */
  rest: string;
  /** A waiting figure's wave. */
  wave: number | null;
  /** The opening a figure is seen through (a way's, the cab's window), on the canvas: it is drawn clipped to it; null for none. */
  clip: readonly { readonly x: number; readonly y: number }[] | null;
  /** Where the face of a figure seen from the chest up through an opening shows, on the canvas; null otherwise. */
  face: { readonly x: number; readonly y: number } | null;
  /** +1 faces right (Augie), -1 faces left (enemies): the way toward the other side. */
  readonly side: 1 | -1;
  /** Breathing phase, so a row of rats does not breathe in step. */
  readonly phase: number;
  height: number;
  feetY: number;
  /** Feet x. */
  readonly slot: Channel;
  /** Toward the other side: pull-back is negative, the lunge positive. */
  readonly lunge: Channel;
  /** Away from the other side. */
  readonly knock: Channel;
  /** Up is negative. */
  readonly lift: Channel;
  /** Positive squashes (shorter, wider), negative stretches. */
  readonly squash: Channel;
  /** Radians, positive leans toward the other side. */
  readonly tilt: Channel;
  readonly pose: Steps<string>;
  /** Solid ink: arriving out of the dark, killed, or leaving into it. */
  readonly ink: Steps<boolean>;
  /** 0 to 1: how much of a killed figure has drained into the floor, from the top. */
  readonly drain: Channel;
  /** The lamp's pool on the floor under it, 0 to 1. */
  readonly pool: Channel;
  /** Pixels added to its feet's y: a walk from a raised spot comes down to the floor as it goes. */
  readonly dy: Channel;
  /** A multiplier on its size: a walk from a raised spot grows as it comes forward. */
  readonly grow: Channel;
  /** Its value, 1 as painted: a bystander a little darker, a waiting figure a fifth, a wave brightening as it walks in. */
  readonly value: Channel;
  /** A waiting figure's rim, 0 unlit to 1 lit (rule 179's tell). */
  readonly rim: Channel;
  /** How much of it shows: a bystander fades in and out of the picture. */
  readonly alpha: Channel;
  shake: Shake | null;
  /** The paper flash's window (§8.1: 48 ms, at most 3 a second). */
  flash: { readonly t0: number; readonly t1: number } | null;
  walk: Walk | null;
  /** When it leaves the stage (killed or fled), or null while it stays. */
  leaveAt: number | null;
  /** Hits thrown in this act, so a boss alternates its two attack frames. */
  hits: number;
  /** How far Augie went toward the enemy his Attack is aimed at (ui-v2 section 9), 0 when he struck from his spot. */
  approach: number;
};

/** Transient marks the stage draws over the figures, as data. */
export type Fx =
  | { readonly kind: "smear"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "stamp"; readonly who: Who; readonly glyph: StatusId; readonly t0: number; readonly t1: number }
  | { readonly kind: "drip"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "iris"; readonly who: Who; readonly t0: number; readonly t1: number };

/** What the director needs to know about the game, read through the store. */
export type DirectorEnv = {
  /** The pose a played card shows (SPEC §8.2). */
  playPose(card: number): AugiePose;
  /** Whether the enemy's shown intent is an attack, read as its act starts; null when unknown. */
  attacks(uid: number): boolean | null;
  /** The enemy the play of `card` now replaying is aimed at, or null (a card that reaches every enemy, or none). */
  playTarget(card: number): number | null;
  /** Whether Augie's pose has its own art, so a stand-in's code tilt is not needed. */
  hasArt(pose: AugiePose): boolean;
};

/** A breathing phase per figure, 0 to 1600 ms for a bystander (ui-v2 section 9), so a row never breathes in step. */
function phaseOf(who: Who): number {
  if (typeof who === "number") return who * 977;
  let h = 0;
  for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) % 1601;
  return h;
}

function newRig(who: Who, side: 1 | -1, kind: FigureKind = "fighter"): Rig {
  return {
    who,
    kind,
    id: "",
    role: "",
    rest: "idle",
    wave: null,
    clip: null,
    face: null,
    side,
    phase: phaseOf(who),
    height: 100,
    feetY: 0,
    slot: new Channel(0),
    lunge: new Channel(0),
    knock: new Channel(0),
    lift: new Channel(0),
    squash: new Channel(0),
    tilt: new Channel(0),
    pose: new Steps<string>("idle"),
    ink: new Steps(false),
    drain: new Channel(0),
    pool: new Channel(0),
    dy: new Channel(0),
    grow: new Channel(1),
    value: new Channel(1),
    rim: new Channel(0),
    alpha: new Channel(1),
    shake: null,
    flash: null,
    walk: null,
    leaveAt: null,
    hits: 0,
    approach: 0,
  };
}

/** The pose a figure shows when a hit gets through: Augie's hurt, an enemy's hit. */
function hurtPose(r: Rig): string {
  return r.who === "augie" ? "hurt" : "hit";
}

export class Director {
  readonly rigs = new Map<Who, Rig>();
  fx: Fx[] = [];
  private readonly env: DirectorEnv;
  private width = 1440;
  private height = 0;
  /** Arrivals whose cue landed before the scene placed the enemy (the cue runs before React renders). */
  private readonly arrivals = new Map<number, { readonly t: number; readonly from: Mark | null }>();
  /** Who holds the lamp: Augie on his turn, each enemy in its act, nobody while the Scene acts. */
  private lamp: Who | null = "augie";
  private readonly flashes: number[] = [];
  /** A snap landed since the scene was last placed, so the next placement lands without sliding. */
  private snapped = false;
  /** Whether a scene has been placed: figures in the first stand there, later ones come in. */
  private placedOnce = false;
  private picture = { x: 0, y: 0, w: 1440, h: 810 };
  /** The picture the last scene stood on: a beat that names it again cuts to nothing. */
  private placeNow: { readonly plate: string; readonly mirror: boolean } = { plate: "", mirror: false };
  /** Waves that have come in (`waveIn`): their waiting figures are the enemies now. */
  private readonly cameIn = new Set<number>();
  /**
   * Where the arrivals of the wave now coming in start from, in order (`waveIn`); empty for the right edge. `height` is
   * the waiting figure's own as it stood there; a way in's spot gives only its perspective's `scale`.
   */
  private entries: (Stand & { readonly height: number | null })[] = [];
  /** The cut under way when a beat moves the picture (ui-v2 section 9), or null. */
  cut: { readonly t0: number; readonly swapAt: number; readonly t1: number } | null = null;
  reduced = false;

  constructor(env: DirectorEnv) {
    this.env = env;
  }

  private scale(): number {
    return this.width / 1440;
  }

  // ---------------------------------------------------------------------------
  // The scene: who stands where

  /**
   * Places every figure the scene names at time `t`. A figure that left the scene stays until its exit ends. Augie
   * walks to a new spot (encounter v2 2.6; ui-v2 D14); bystanders walk, come in and go out as a beat restages them;
   * while a cut is under way (`beatOpened` with a new picture) Augie and the people change place in its hold, unseen.
   */
  place(scene: StageScene, t: number): void {
    if (this.placedOnce && (scene.width !== this.width || scene.height !== this.height)) this.relayout(scene);
    this.width = scene.width;
    this.height = scene.height;
    this.picture = scene.picture;
    this.placeNow = { plate: scene.plateKey, mirror: scene.mirror };
    const live = new Set<Who>(["augie"]);
    this.putAugie(scene, t);
    for (const e of scene.enemies) {
      live.add(e.uid);
      this.put(e.uid, e.id, e.role, e.feet.x, e.feet.y, e.height, -1, t);
    }
    for (const p of scene.people) {
      // Painted into the plate (the trapped sandhog in Section Four): placed for its name, never drawn over the painting.
      if (p.drawn === null) continue;
      const key = p.key as Who;
      live.add(key);
      this.putExtra(key, "person", p.drawn, "person", null, p.feet.x, p.feet.y, p.height, false, t);
      Object.assign(this.rigs.get(key)!, { clip: p.clip, face: p.face });
    }
    for (const w of scene.waiting) {
      if (this.cameIn.has(w.wave)) continue;
      const key = w.key as Who;
      live.add(key);
      this.putExtra(key, "waiting", w.id, w.role, w.wave, w.feet.x, w.feet.y, w.height, w.due, t);
      Object.assign(this.rigs.get(key)!, { clip: w.clip, face: w.face });
    }
    for (const [who, r] of this.rigs) {
      if (live.has(who) || r.leaveAt !== null) continue;
      if (r.kind === "fighter") this.rigs.delete(who);
      else this.exit(r, t);
    }
    this.snapped = false;
    this.placedOnce = true;
  }

  /**
   * A new size is not a restaging (the owner, 2026-12-06, BRIEF 5.13: resizing "just kind of awkwardly pops in"): the
   * picture and every plate on the page move with the window in the frame it changes, and a figure that walked or slid
   * to where the new layout stands it arrived up to 900 ms after them, gliding over the picture. Every figure the
   * scene names now stands at its new place at once, a move under way carried along to the same end; one leaving goes
   * with the picture. Placing the scene after this finds nobody moved.
   */
  private relayout(scene: StageScene): void {
    const was = this.picture;
    const now = scene.picture;
    const kx = now.w / Math.max(1, was.w);
    const ky = now.h / Math.max(1, was.h);
    const at = new Map<Who, { readonly x: number; readonly y: number; readonly height: number }>([["augie", { ...scene.augie.feet, height: scene.augie.height }]]);
    for (const e of scene.enemies) at.set(e.uid, { ...e.feet, height: e.height });
    for (const p of scene.people) if (p.drawn !== null) at.set(p.key as Who, { ...p.feet, height: p.height });
    for (const w of scene.waiting) if (!this.cameIn.has(w.wave)) at.set(w.key as Who, { ...w.feet, height: w.height });
    for (const r of this.rigs.values()) {
      const to = r.leaveAt === null ? at.get(r.who) : undefined;
      const end = r.slot.final();
      const x = to?.x ?? now.x + (end - was.x) * kx;
      r.slot.map((v) => x + (v - end) * kx);
      r.lunge.map((v) => v * kx);
      r.knock.map((v) => v * kx);
      r.dy.map((v) => v * ky);
      r.lift.map((v) => v * ky);
      if (r.walk !== null) r.walk = { ...r.walk, amp: r.walk.amp * ky };
      r.feetY = to?.y ?? now.y + (r.feetY - was.y) * ky;
      r.height = to?.height ?? r.height * ky;
    }
    this.entries = this.entries.map((e) => ({ ...e, x: now.x + (e.x - was.x) * kx, y: now.y + (e.y - was.y) * ky, height: e.height === null ? null : e.height * ky }));
  }

  /** When a cut now under way swaps the picture, or null: what changes place unseen waits for it. */
  private swapAt(t: number): number | null {
    return this.cut !== null && t < this.cut.swapAt ? this.cut.swapAt : null;
  }

  private putAugie(scene: StageScene, t: number): void {
    const { feet, height, pose } = scene.augie;
    let r = this.rigs.get("augie");
    if (r === undefined) {
      r = newRig("augie", 1);
      this.rigs.set("augie", r);
      r.id = "augie";
      r.role = "augie";
      r.slot.place(feet.x);
      r.pool.place(this.lamp === "augie" ? 1 : POOL_REST);
      r.rest = pose;
      r.pose.place(pose);
      r.height = height;
      r.feetY = feet.y;
      return;
    }
    const moved = Math.abs(r.slot.final() - feet.x) > 0.5 || Math.abs(r.feetY - feet.y) > 0.5;
    const wasRest = r.pose.final() === r.rest;
    r.rest = pose;
    const swap = this.swapAt(t);
    if (moved && !this.reduced && !this.snapped && swap === null) {
      // The walk (ui-v2 section 9): ease in and out, a small bob, the step's pose on arrival.
      const ms = walkMs(feet.x - r.slot.final(), this.width);
      const at = Math.max(t, r.walk?.t1 ?? t);
      r.slot.to(at, ms, feet.x, ease.inOut);
      r.dy.set(at, r.feetY + r.dy.at(at) - feet.y).to(at, ms, 0, ease.inOut);
      r.grow.set(at, (r.height * r.grow.at(at)) / Math.max(1, height)).to(at, ms, 1, ease.inOut);
      r.walk = { t0: at, t1: at + ms, period: beat.walkBobPeriod, amp: beat.walkBob * this.scale() };
      if (wasRest) r.pose.cut(at, "idle").cut(at + ms, pose);
    } else if (moved) {
      // Reduced motion, a snap, or a cut's hold: he is simply there.
      if (swap === null) r.slot.place(feet.x);
      else r.slot.set(swap, feet.x);
      r.dy.reset();
      r.grow.reset();
      if (wasRest) r.pose.cut(swap ?? t, pose);
    } else if (wasRest) r.pose.cut(Math.max(t, r.pose.lastAt()), pose);
    r.height = height;
    r.feetY = feet.y;
  }

  private put(who: Who, id: string, role: string, x: number, y: number, height: number, side: 1 | -1, t: number): void {
    let r = this.rigs.get(who);
    if (r === undefined) {
      r = newRig(who, side);
      this.rigs.set(who, r);
      // The figure it is drawn as never changes; the store names it even when the newest observation no longer does
      // (one that dies in the replay that brought it; store.ts `learnArrivals`).
      r.id = id;
      r.role = role;
      r.height = height;
      r.feetY = y;
      r.slot.place(x);
      r.pool.place(who === this.lamp ? 1 : POOL_REST);
      const arrival = typeof who === "number" ? this.arrivals.get(who) : undefined;
      if (arrival !== undefined) {
        this.arrivals.delete(who as number);
        this.walkIn(r, x, arrival.t, arrival.from);
      }
    } else if (r.slot.final() !== x && r.leaveAt === null) {
      // The row changed: slide to the new slot (§8.5 `arrived`: the others slide left to make room); the row's
      // scale follows the slots as they slide (app.ts `rowFit`). After a snap the row is already where it ends. A
      // figure still falling keeps its place until it has drained away.
      if (this.reduced || this.snapped) r.slot.place(x);
      else r.slot.to(Math.max(t, r.walk?.t1 ?? t, this.exitsEnd() - 60), beat.slide, x, ease.inOut);
    }
    r.height = height;
    r.feetY = y;
  }

  /**
   * A figure in the picture but not in the fight (rule 184): a bystander, a little darker than the fighters, or a
   * waiting figure, a fifth of its value with a rim that lights while its tell shows. It comes in by fading, walks when
   * a beat moves it, and is restaged unseen during a cut.
   */
  private putExtra(who: Who, kind: "person" | "waiting", id: string, role: string, wave: number | null, x: number, y: number, height: number, due: boolean, t: number): void {
    const value = kind === "person" ? skin.stage.bystander : skin.stage.waiting;
    const swap = this.swapAt(t);
    let r = this.rigs.get(who);
    if (r !== undefined && r.leaveAt !== null) {
      // Back before its exit ended (a beat put them back): stay.
      r.leaveAt = null;
      r.alpha.to(t, beat.enter, 1, ease.out);
    }
    if (r === undefined) {
      r = newRig(who, 1, kind);
      this.rigs.set(who, r);
      r.id = id;
      r.role = role;
      r.wave = wave;
      r.slot.place(x);
      r.value.place(value);
      r.pool.place(0);
      r.rim.place(due ? 1 : 0);
      r.height = height;
      r.feetY = y;
      // At a case's start it stands there; later it comes into the picture, unseen in a cut's hold or fading in.
      if (!this.reduced && !this.snapped && this.placedOnce) {
        if (swap !== null) r.alpha.set(t, 0).set(swap, 1);
        else r.alpha.set(t, 0).to(t, beat.enter, 1, ease.out);
      }
      return;
    }
    const moved = Math.abs(r.slot.final() - x) > 0.5 || Math.abs(r.feetY - y) > 0.5;
    if (moved && !this.reduced && !this.snapped && swap === null) {
      const ms = walkMs(x - r.slot.final(), this.width);
      r.slot.to(t, ms, x, ease.inOut);
      r.dy.set(t, r.feetY + r.dy.at(t) - y).to(t, ms, 0, ease.inOut);
      r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, height)).to(t, ms, 1, ease.inOut);
      r.walk = { t0: t, t1: t + ms, period: beat.walkBobPeriod, amp: beat.walkBob * this.scale() };
    } else if (moved) {
      if (swap === null) r.slot.place(x);
      else r.slot.set(swap, x);
      r.dy.reset();
      r.grow.reset();
    }
    const lit = due ? 1 : 0;
    if (r.rim.final() !== lit) {
      if (this.reduced || this.snapped) r.rim.place(lit);
      else r.rim.to(t, beat.rimOn, lit, ease.out);
    }
    r.height = height;
    r.feetY = y;
  }

  /** A bystander leaves the picture (ui-v2 section 9): it slides 30 px toward the nearer edge and fades; in a cut it is simply gone. */
  private exit(r: Rig, t: number): void {
    const swap = this.swapAt(t);
    if (this.reduced || this.snapped) {
      this.rigs.delete(r.who);
      return;
    }
    if (swap !== null) {
      r.alpha.set(swap, 0);
      r.leaveAt = swap;
      return;
    }
    const edge = r.slot.final() < this.width / 2 ? -1 : 1;
    r.slot.to(t, beat.exit, r.slot.final() + edge * beat.exitSlide * this.scale(), ease.inOut);
    r.alpha.to(t, beat.exit, 0, ease.in);
    r.leaveAt = t + beat.exit;
  }

  /** When the last figure now leaving is gone. */
  private exitsEnd(): number {
    let end = Number.NEGATIVE_INFINITY;
    for (const r of this.rigs.values()) if (r.leaveAt !== null && r.kind === "fighter" && r.leaveAt > end) end = r.leaveAt;
    return end;
  }

  /**
   * An enemy comes into the fight (§8.5 `arrived`; ui-v2 section 9): from where its wave waited, else where it says it
   * comes in (`arrived.from`: its wave's way in, or the room's own spot for one the Scene brings, the cellar's drain),
   * else the stage's right edge, walking to its slot at Augie's pace and brightening to full colour as it goes.
   */
  private walkIn(r: Rig, x: number, t: number, mark: Mark | null): void {
    if (this.reduced) {
      r.slot.place(x);
      return;
    }
    const swarm = r.role === "swarm";
    const from = this.entries.length > 1 ? this.entries.shift()! : (this.entries[0] ?? (mark === null ? null : { ...standAt(this.picture, mark), height: null }));
    const start = from ?? { x: this.width + r.height * 0.6, y: r.feetY, scale: 1, height: null };
    const ms = from === null ? beat.walk : walkMs(x - start.x, this.width);
    r.slot.place(start.x);
    r.slot.to(t, ms, x, from === null ? ease.out : ease.inOut);
    r.dy.set(t, start.y - r.feetY).to(t, ms, 0, ease.inOut);
    // From where it waited, at the size it stood there; from a way in, as small as that spot's perspective makes it.
    r.grow.set(t, start.height === null ? start.scale : start.height / Math.max(1, r.height)).to(t, ms, 1, ease.inOut);
    r.walk = { t0: t, t1: t + ms, period: swarm ? 70 : 130, amp: swarm ? 3 : 6 };
    // Out of the dark and into the light.
    r.value.set(t, skin.stage.waiting).to(t, beat.brighten, 1, ease.inOut);
    r.pool.set(t, 0).to(t + ms - 60, beat.lampOn, this.lamp === r.who ? 1 : POOL_REST, ease.out);
  }

  // ---------------------------------------------------------------------------
  // The lamp

  private light(who: Who | null, t: number): void {
    this.lamp = who;
    for (const r of this.rigs.values()) {
      if (r.leaveAt !== null || r.kind !== "fighter") continue;
      const on = r.who === who;
      if (this.reduced) r.pool.set(t, on ? 1 : POOL_REST);
      else if (on) r.pool.to(t, beat.lampOn, 1, ease.out);
      else if (r.pool.final() !== POOL_REST) r.pool.to(t, beat.lampOff, POOL_REST, ease.in);
    }
  }

  lampHolder(): Who | null {
    return this.lamp;
  }

  // ---------------------------------------------------------------------------
  // Augie's turn

  /** A card leaves the hand to resolve: Augie takes its pose (§8.2). An attack winds up and waits for its hit. */
  playCard(card: number, t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    this.light("augie", t);
    this.entries = [];
    const pose = this.env.playPose(card);
    if (pose === "boot") {
      // ui-v2 section 9: an Attack at one enemy goes to it, a figure's width short, and comes back after the blow;
      // one that reaches every enemy winds up where he stands.
      const target = this.env.playTarget(card);
      const v = target === null ? undefined : this.rigs.get(target);
      if (v === undefined || this.reduced) this.windUp(a, t);
      else {
        a.approach = Math.max(0, v.slot.final() - a.slot.final() - 0.3 * a.height - (v.role === "swarm" ? 0.5 : 0.3) * v.height);
        a.pose.cut(t, "idle");
        a.lunge.to(t, beat.approach, a.approach, ease.inOut);
        a.walk = { t0: t, t1: t + beat.approach, period: beat.walkBobPeriod / 2, amp: beat.walkBob * this.scale() };
      }
      return;
    }
    a.pose.cut(t, pose);
    if (this.reduced) return;
    // A small beat of doing it: a lean in to talk, a crouch to look, a lift to read, a tilt to drink.
    if (pose === "lips") a.lunge.to(t, 140, 18 * this.scale(), ease.out);
    else if (pose === "lens" || pose === "key") a.squash.to(t, 120, 0.035, ease.out);
    else a.lift.to(t, 90, -8, ease.out).to(t + 90, 160, 0, ease.in);
    // SPEC §8.2: the drink stand-in is idle with a 6 degree tilt.
    if (pose === "drink" && !this.env.hasArt("drink")) a.tilt.to(t, 120, -0.105, ease.out);
  }

  /** The play's block ends: Augie settles back into his step's pose, back at his spot. */
  playEnd(t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined || a.leaveAt !== null) return;
    if (a.pose.final() !== "hurt") a.pose.cut(Math.max(t, a.pose.lastAt()), a.rest);
    this.home(a, t);
  }

  /**
   * The spend (§8.4 `spend`): each spent card lifts from the clip and Augie works his step, a small lift a card, in the
   * step's own pose: encounter v2 2.6 authors the pose per step, not from the symbol spent, so a boot spent on a door
   * never shows a punch (the maintainer's ruling 4). A spend that lands on another step walks him there (`stepWorked`).
   */
  spent(cards: readonly number[], t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    this.light("augie", t);
    const step = Math.min(260, 1100 / Math.max(1, cards.length));
    cards.forEach((_, i) => {
      const at = t + i * step;
      if (!this.reduced) a.lift.to(at, 70, -6, ease.out).to(at + 70, 120, 0, ease.in);
    });
  }

  spendEnd(t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    a.pose.cut(Math.max(t, a.pose.lastAt() + beat.reducedHold), a.rest);
    this.home(a, t);
  }

  turnStart(t: number): void {
    this.light("augie", t);
  }

  // ---------------------------------------------------------------------------
  // The enemy turn

  enemyTurn(t: number): void {
    this.light(null, t);
  }

  /** An enemy's act starts: the lamp finds it, and an attack winds up (§8.4 `enemyAct`). */
  actStart(uid: number, t: number): void {
    this.entries = [];
    const r = this.rigs.get(uid);
    if (r === undefined) return;
    this.light(uid, t);
    r.hits = 0;
    const attacks = this.env.attacks(uid);
    if (attacks === true) this.windUp(r, t);
    else if (!this.reduced) {
      // Anything else (Block, a buff, a Junk card, a call): a step into the light and a brace.
      r.lunge.to(t, beat.windUp, 12 * this.scale(), ease.out);
      r.squash.to(t, beat.windUp, 0.04, ease.out).to(t + beat.windUp, 160, 0, ease.out);
    }
  }

  actEnd(uid: number, t: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined || r.leaveAt !== null) return;
    r.pose.cut(Math.max(t, r.pose.lastAt() + beat.reducedHold), r.rest);
    this.home(r, t);
    if (this.lamp === uid) this.light(null, t);
  }

  sceneAct(t: number): void {
    // The Scene's own arrivals (the drain's pick) are no wave's: they come from where the room acts (`arrived.from`).
    this.entries = [];
    this.light(null, t);
  }

  // ---------------------------------------------------------------------------
  // Shared beats

  /** Anticipation: pull back and crouch, then hold until the hit's cue throws the strike. */
  private windUp(r: Rig, t: number): void {
    if (this.reduced) return;
    const s = this.scale();
    r.lunge.to(t, beat.windUp, -PULL * s, ease.out);
    r.squash.to(t, beat.windUp, 0.06, ease.out);
    r.tilt.to(t, beat.windUp, -0.07, ease.out);
  }

  /** The frame a figure strikes in: Augie keeps the played card's pose (boot for an Attack), a boss alternates its two. */
  private strikePose(a: Rig): string {
    if (a.who === "augie") {
      const now = a.pose.final();
      return now === "idle" || now === "hurt" || now === a.rest ? "boot" : now;
    }
    if (a.role === "boss") return a.hits % 2 === 1 ? "attack1" : "attack2";
    return "attack";
  }

  /** Back to the slot, standing straight: from an Attack's approach over ui-v2's 200, else a step back. */
  private home(r: Rig, t: number): void {
    if (this.reduced) return;
    r.lunge.to(t, r.approach > 0 ? beat.back : beat.ret, 0, r.approach > 0 ? ease.inOut : ease.out);
    r.approach = 0;
    r.squash.to(t, beat.ret, 0, ease.out);
    r.tilt.to(t, beat.ret, 0, ease.out);
    r.lift.to(t, beat.ret, 0, ease.out);
  }

  private flashAt(r: Rig, t: number): void {
    if (this.reduced) return;
    while (this.flashes.length > 0 && this.flashes[0]! <= t - 1000) this.flashes.shift();
    if (this.flashes.length >= skin.motion.flashesPerSecond) return;
    this.flashes.push(t);
    r.flash = { t0: t, t1: t + 48 };
  }

  /**
   * A hit (§8.5): the attacker strikes, both freeze for the hit-stop, then the
   * target flashes paper, shakes and is knocked back 20 px, easing back over
   * 300 ms. Block that takes part of it rings, and cracks when it gives.
   * `dur` is the hit's window, after which the attacker returns.
   */
  hit(target: Who, amount: number, absorbed: number, attacker: Who | null, t: number, dur: number): void {
    const v = this.rigs.get(target);
    const hs = hitStop(amount);
    const impact = t + (this.reduced ? 0 : beat.strike);
    const a = attacker === null || attacker === target ? undefined : this.rigs.get(attacker);
    if (a !== undefined) {
      a.hits++;
      a.pose.cut(t, this.strikePose(a));
      if (!this.reduced) {
        // From an approach, the blow is a short step in; from the slot, the whole lunge.
        const reach = a.approach > 0 ? a.approach + 0.3 * REACH * this.scale() : REACH * this.scale() * (a.role === "swarm" ? 0.6 : 1);
        a.lunge.to(t, beat.strike, reach, ease.in).to(impact + hs, beat.recoil, a.approach > 0 ? a.approach : reach * 0.7, ease.out);
        a.squash.to(t, beat.strike, -0.05, ease.in).to(impact + hs, beat.recoil, 0, ease.out);
        a.tilt.to(t, beat.strike, 0.08, ease.in).to(impact + hs, beat.recoil, 0.03, ease.out);
        this.fx.push({ kind: "smear", who: a.who, t0: t, t1: impact + 70 });
        // From an approach he stays by the target for the card's next blow; the play's end brings him back.
        if (a.approach === 0) this.home(a, t + dur);
      }
      a.pose.cut(t + Math.max(dur, beat.reducedHold), a.rest);
    }
    if (v === undefined) return;
    this.flinch(v, impact);
    const through = amount - absorbed > 0;
    if (through) {
      v.pose.cut(impact, hurtPose(v)).cut(impact + Math.max(beat.reducedHold, hs + beat.hurtHold), v.rest);
      this.flashAt(v, impact);
    }
    if (this.reduced) return;
    const m = skin.motion;
    const kb = through ? m.knockback : 6;
    v.knock.set(impact, kb).to(impact + hs, m.knockbackEase, 0, ease.out);
    v.squash.set(impact, through ? 0.06 : 0.02).to(impact + hs, 220, 0, ease.out);
    v.shake = { t0: impact, ms: hs + 160, amp: through ? m.shake : m.shake / 2 };
  }

  /** An `hp` event: a fall to 0 holds the hurt pose; Bleeding drips; a heal straightens. */
  hp(who: Who, cause: "damage" | "bleeding" | "heal", after: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined) return;
    if (after <= 0 && cause !== "heal") {
      // Hold the hurt pose into the fall (killed) or the loss: this drops the hit's return to idle.
      r.pose.cut(t + (this.reduced || cause !== "damage" ? 0 : beat.strike), hurtPose(r));
      return;
    }
    if (cause === "bleeding") {
      this.fx.push({ kind: "drip", who, t0: t, t1: t + beat.drip });
      if (!this.reduced) r.squash.set(t + 100, 0.03).to(t + 120, 130, 0, ease.out);
      if (after > 0) r.pose.cut(t + 100, hurtPose(r)).cut(t + 100 + Math.max(beat.reducedHold, 140), r.rest);
    } else if (cause === "heal" && !this.reduced) {
      r.squash.to(t, beat.heal * 0.4, -0.04, ease.out).to(t + beat.heal * 0.4, beat.heal * 0.6, 0, ease.inOut);
    }
  }

  /** Block: a gain braces the figure. Block itself is drawn on the plate (ui-v2 D6), never on the stage. */
  block(who: Who, delta: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || delta <= 0 || this.reduced || r.leaveAt !== null) return;
    r.squash.to(t, 90, 0.03, ease.out).to(t + 90, 140, 0, ease.out);
  }

  /** A status lands (§8.5 `status`): its stamp slams onto the figure, which reacts as the status says. */
  status(who: Who, status: StatusId, delta: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || delta <= 0) return;
    this.fx.push({ kind: "stamp", who, glyph: status, t0: t, t1: t + beat.stampLand + beat.stampHold + beat.stampDrop });
    if (this.reduced) return;
    const at = t + beat.stampLand;
    switch (status) {
      case "exposed":
        r.knock.set(at, 8).to(at, 220, 0, ease.out);
        r.tilt.set(at, -0.06).to(at, 260, 0, ease.out);
        break;
      case "shaken":
        r.shake = { t0: at, ms: 280, amp: 2.5 };
        r.squash.set(at, 0.04).to(at, 280, 0, ease.out);
        break;
      case "grit":
        r.squash.to(at, 90, -0.06, ease.out).to(at + 90, 220, 0, ease.inOut);
        break;
      case "bleeding":
        r.knock.set(at, 5).to(at, 200, 0, ease.out);
        this.fx.push({ kind: "drip", who, t0: at, t1: at + beat.drip });
        break;
    }
  }

  /**
   * A wave comes in (rules 176-182): its waiting figures are the enemies now, and its arrivals walk in from where they
   * waited, else from where each says it comes in (`arrived.from`: the wave's way in), else from the right edge (ui-v2
   * section 9). A wave with nobody in it (rule 55's cap; game2-check) leaves nothing behind for a later arrival.
   */
  waveIn(wave: number, t: number): void {
    this.cameIn.add(wave);
    const waited: (Stand & { readonly height: number })[] = [];
    for (const [who, r] of this.rigs)
      if (r.kind === "waiting" && r.wave === wave) {
        waited.push({ x: r.slot.at(t), y: r.feetY + r.dy.at(t), scale: 1, height: r.height * r.grow.at(t) });
        this.rigs.delete(who);
      }
    this.entries = waited;
  }

  /**
   * A beat opens (rule 183). With a new picture, the cut (ui-v2 section 9; encounter v2 2.6): the stage dips to the
   * skin's dip colour, the people are restaged in its hold, and it comes up on the new picture. Play does not stop.
   */
  beatOpened(place: Place | null, t: number): void {
    if (place === null || this.reduced || (place.plate === this.placeNow.plate && place.mirror === this.placeNow.mirror)) return;
    this.cut = { t0: t, swapAt: t + beat.dipDown + beat.dipHold / 2, t1: t + beat.dipDown + beat.dipHold + beat.dipUp };
  }

  /** How dark the cut has the stage at `t`, 0 to 1. */
  dipAt(t: number): number {
    const c = this.cut;
    if (c === null || t < c.t0 || t >= c.t1) return 0;
    if (t < c.t0 + beat.dipDown) return ease.inOut((t - c.t0) / beat.dipDown);
    if (t < c.t0 + beat.dipDown + beat.dipHold) return 1;
    return 1 - ease.inOut((t - c.t0 - beat.dipDown - beat.dipHold) / beat.dipUp);
  }

  /** Whether the picture the stage shows at `t` is still the one before a cut. */
  beforeSwap(t: number): boolean {
    return this.cut !== null && t < this.cut.swapAt;
  }

  /** A bystander flinches when a hit lands within a figure's width of it (ui-v2 section 9). */
  private flinch(v: Rig, t: number): void {
    if (this.reduced) return;
    for (const r of this.rigs.values()) {
      if (r.kind === "fighter" || Math.abs(r.slot.at(t) - v.slot.at(t)) > v.height * 0.45) continue;
      const away = r.slot.at(t) < v.slot.at(t) ? -1 : 1;
      r.knock.set(t, 0).to(t, beat.flinch / 2, away * beat.flinchPx * this.scale(), ease.out).to(t + beat.flinch / 2, beat.flinch / 2, 0, ease.inOut);
    }
  }

  /** An enemy walks in from where it comes in (§8.5 `arrived`, its `from`), else the right edge. The cue lands before the scene places it. */
  arrive(uid: number, from: Mark | null, t: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined) {
      this.arrivals.set(uid, { t, from });
      return;
    }
    this.walkIn(r, r.slot.final(), t, from);
  }

  /**
   * Killed: holds its hit pose, turns solid ink and drains into its shadow. Fled: backs off to the right into the dark
   * (§8.5), still facing the fight: nothing is mirrored (the maintainer's ruling, 2026-12-03).
   */
  defeat(uid: number, how: "killed" | "fled", t: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined) return;
    r.pool.to(t, beat.lampOff, 0, ease.in);
    if (this.lamp === uid) this.lamp = null;
    if (this.reduced) {
      if (how === "killed") r.pose.cut(t, r.role === "boss" ? "defeat" : "hit");
      r.leaveAt = t + beat.reducedHold;
      return;
    }
    if (how === "killed") {
      r.pose.cut(t, r.role === "boss" ? "defeat" : "hit");
      r.ink.cut(t + beat.inkAt, true);
      r.drain.to(t + beat.drainAt, beat.gone - beat.drainAt, 1, ease.inOut);
      r.squash.to(t, beat.drainAt, 0.05, ease.out);
      r.leaveAt = t + beat.gone;
    } else {
      r.pose.cut(t, "idle");
      r.lunge.to(t, 80, 0, ease.out);
      r.slot.to(t + 40, beat.walk - 40, this.width + r.height * 0.6, ease.in);
      r.walk = { t0: t, t1: t + beat.walk, period: r.role === "swarm" ? 70 : 120, amp: r.role === "swarm" ? 3 : 6 };
      r.ink.cut(t + 160, true);
      r.leaveAt = t + beat.walk;
    }
  }

  /** The encounter ends: a victory leaves Augie in the light; a loss holds his hurt pose and closes the stage in ink (§8.5). */
  encounterEnded(result: "victory" | "loss", t: number): void {
    const a = this.rigs.get("augie");
    if (result === "victory") {
      this.light("augie", t);
      return;
    }
    if (a === undefined) return;
    a.pose.cut(t, "hurt");
    a.knock.to(t, 200, 10 * this.scale(), ease.out);
    this.fx.push({ kind: "iris", who: "augie", t0: t + beat.irisAt, t1: t + beat.irisAt + (this.reduced ? 0 : beat.irisMs) });
  }

  /** An enemy's trigger fires (§8.5 `triggered`): its plate flashes; on the stage it twitches. */
  triggered(uid: number, t: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined || this.reduced) return;
    r.squash.to(t, 80, -0.03, ease.out).to(t + 80, 160, 0, ease.out);
  }

  // ---------------------------------------------------------------------------
  // Time

  /** Drops what has ended by `t`: finished marks, figures whose exit is over. */
  prune(t: number): void {
    if (this.fx.length > 0) this.fx = this.fx.filter((f) => f.kind === "iris" || f.t1 > t);
    if (this.cut !== null && t >= this.cut.t1) this.cut = null;
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null && t >= r.leaveAt) this.rigs.delete(who);
      for (const c of [r.slot, r.lunge, r.knock, r.lift, r.squash, r.tilt, r.drain, r.pool, r.dy, r.grow, r.value, r.rim, r.alpha]) c.prune(t);
      r.pose.prune(t);
      r.ink.prune(t);
      if (r.shake !== null && t >= r.shake.t0 + r.shake.ms) r.shake = null;
      if (r.flash !== null && t >= r.flash.t1) r.flash = null;
      if (r.walk !== null && t >= r.walk.t1) r.walk = null;
    }
  }

  /**
   * Whether anything the director runs still moves at or after `t`: a queued or running move, cut, flash, shake, walk,
   * exit, mark or picture cut. The stage draws a frame while it does and none once it is still (stage/app.ts); the
   * idles (breathing, sway) and the rain are not the director's.
   */
  moving(t: number): boolean {
    if (this.cut !== null && t < this.cut.t1) return true;
    if (this.fx.some((f) => t < f.t1)) return true;
    for (const r of this.rigs.values()) {
      if (r.leaveAt !== null || (r.shake !== null && t < r.shake.t0 + r.shake.ms) || (r.flash !== null && t < r.flash.t1) || (r.walk !== null && t < r.walk.t1)) return true;
      if (r.pose.lastAt() > t || r.ink.lastAt() > t) return true;
      for (const c of [r.slot, r.lunge, r.knock, r.lift, r.squash, r.tilt, r.drain, r.pool, r.dy, r.grow, r.value, r.rim, r.alpha]) if (!c.still(t)) return true;
    }
    return false;
  }

  /**
   * A snap (a skip to the end, or Instant): show the end state with no motion.
   * Every figure stands in its slot in its pose at rest, a leaving one is gone,
   * no cut is under way, and the lamp is back on Augie.
   */
  snap(): void {
    this.snapped = true;
    this.arrivals.clear();
    this.entries = [];
    this.cut = null;
    this.fx = this.fx.filter((f) => f.kind === "iris");
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null) {
        this.rigs.delete(who);
        continue;
      }
      r.slot.place(r.slot.final());
      for (const c of [r.lunge, r.knock, r.lift, r.squash, r.tilt, r.drain, r.dy, r.grow]) c.reset();
      r.value.place(r.kind === "person" ? skin.stage.bystander : r.kind === "waiting" ? skin.stage.waiting : 1);
      r.rim.place(r.rim.final());
      r.alpha.place(1);
      r.approach = 0;
      r.pose.place(r.rest);
      r.ink.reset();
      r.shake = null;
      r.flash = null;
      r.walk = null;
      r.hits = 0;
    }
    this.lamp = "augie";
    for (const r of this.rigs.values()) r.pool.place(r.who === "augie" ? 1 : r.kind === "fighter" ? POOL_REST : 0);
  }
}

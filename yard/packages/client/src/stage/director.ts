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

import type { StatusId } from "@yard/core";
import { hitStop, skin } from "../shared/theme/skin-a.ts";
import type { AugiePose } from "../shared/theme/poses.ts";
import { Channel, Steps, ease } from "./motion.ts";
import type { StageScene } from "./scene.ts";

export type Who = "augie" | number;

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
  /** §8.5 `hp`: a Bleeding drip 250, the Stalling clock 300, a heal 300; §8.5 `block`: a turn's-start drop 180. */
  drip: 250,
  clock: 300,
  heal: 300,
  guardDrop: 180,
  /** Reduced motion: every move is a cut with this hold (§8.1). */
  reducedHold: 80,
  /** The ink iris that closes the stage on a loss (§8.5 1,600 ms for the whole beat). */
  irisAt: 300,
  irisMs: 1100,
  /** A slot sliding to its new place when the row changes. */
  slide: 350,
} as const;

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
  /** The catalog id: "augie" or an enemy id. */
  id: string;
  role: string;
  /** +1 faces right (Augie), -1 faces left (enemies): the way toward the other side. */
  readonly side: 1 | -1;
  /** Breathing phase, so a row of rats does not breathe in step. */
  readonly phase: number;
  height: number;
  feetY: number;
  /** The slot's width, which a figure shrinks to fit (SPEC §5.5). */
  readonly fit: Channel;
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
  /** Facing away from the fight (fled). */
  readonly turned: Steps<boolean>;
  /** The lamp's pool on the floor under it, 0 to 1. */
  readonly pool: Channel;
  shake: Shake | null;
  /** The paper flash's window (§8.1: 48 ms, at most 3 a second). */
  flash: { readonly t0: number; readonly t1: number } | null;
  walk: Walk | null;
  /** When its Block last went up, so the guard slams in. */
  guardAt: number;
  /** When it leaves the stage (killed or fled), or null while it stays. */
  leaveAt: number | null;
  /** Hits thrown in this act, so a boss alternates its two attack frames. */
  hits: number;
};

/** Transient marks the stage draws over the figures, as data. */
export type Fx =
  | { readonly kind: "smear"; readonly who: Who; readonly t0: number; readonly t1: number }
  /** Block taking a hit: the guard rings, and cracks apart when the hit gets through or empties it. */
  | { readonly kind: "guard"; readonly who: Who; readonly t0: number; readonly impact: number; readonly t1: number; broke: boolean }
  /** Block emptied at a turn's start: the guard drops away. */
  | { readonly kind: "guardDrop"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "stamp"; readonly who: Who; readonly glyph: StatusId | "clock"; readonly t0: number; readonly t1: number }
  | { readonly kind: "drip"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "iris"; readonly who: Who; readonly t0: number; readonly t1: number };

/** What the director needs to know about the game, read through the store. */
export type DirectorEnv = {
  /** The pose a played card shows (SPEC §8.2). */
  playPose(card: number): AugiePose;
  /** The pose a spent card shows as it lifts from the clip (§8.2). */
  spendPose(card: number): AugiePose;
  /** Whether the enemy's shown intent is an attack, read as its act starts; null when unknown. */
  attacks(uid: number): boolean | null;
  /** Whether Augie's pose has its own art, so a stand-in's code tilt is not needed. */
  hasArt(pose: AugiePose): boolean;
};

function newRig(who: Who, side: 1 | -1): Rig {
  return {
    who,
    id: who === "augie" ? "augie" : "",
    role: "",
    side,
    phase: (typeof who === "number" ? who : 0) * 977,
    height: 100,
    fit: new Channel(100),
    feetY: 0,
    slot: new Channel(0),
    lunge: new Channel(0),
    knock: new Channel(0),
    lift: new Channel(0),
    squash: new Channel(0),
    tilt: new Channel(0),
    pose: new Steps("idle"),
    ink: new Steps(false),
    drain: new Channel(0),
    turned: new Steps(false),
    pool: new Channel(0),
    shake: null,
    flash: null,
    walk: null,
    guardAt: Number.NEGATIVE_INFINITY,
    leaveAt: null,
    hits: 0,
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
  /** Each enemy's kind from its arrival, which outlives the observation that named it. */
  private readonly kinds = new Map<number, string>();
  /** Arrivals whose cue landed before the scene placed the enemy (the cue runs before React renders). */
  private readonly arrivals = new Map<number, number>();
  /** Who holds the lamp: Augie on his turn, each enemy in its act, nobody while the Scene acts. */
  private lamp: Who | null = "augie";
  private readonly flashes: number[] = [];
  /** The last hit's target and start, so the Block loss that comes with it cracks its guard. */
  private lastHit: { readonly who: Who; readonly t: number } | null = null;
  /** A snap landed since the scene was last placed, so the next placement lands without sliding. */
  private snapped = false;
  reduced = false;

  constructor(env: DirectorEnv) {
    this.env = env;
  }

  private scale(): number {
    return this.width / 1440;
  }

  // ---------------------------------------------------------------------------
  // The scene: who stands where

  /** Places every figure the scene names at time `t`. A figure that left the scene stays until its exit ends. */
  place(scene: StageScene, t: number): void {
    this.width = scene.width;
    const live = new Set<Who>(["augie"]);
    this.put("augie", "augie", "augie", scene.augie.feet.x, scene.augie.feet.y, scene.augie.height, scene.augie.height, 1, t);
    for (const e of scene.enemies) {
      live.add(e.uid);
      this.put(e.uid, e.id, e.role, e.feet.x, e.feet.y, e.height, e.slotWidth, -1, t);
    }
    for (const [who, r] of this.rigs) if (!live.has(who) && r.leaveAt === null) this.rigs.delete(who);
    this.snapped = false;
  }

  private put(who: Who, id: string, role: string, x: number, y: number, height: number, slotWidth: number, side: 1 | -1, t: number): void {
    let r = this.rigs.get(who);
    if (r === undefined) {
      r = newRig(who, side);
      this.rigs.set(who, r);
      r.slot.place(x);
      r.pool.place(who === this.lamp ? 1 : POOL_REST);
      const arrival = typeof who === "number" ? this.arrivals.get(who) : undefined;
      if (arrival !== undefined) {
        this.arrivals.delete(who as number);
        r.id = this.kinds.get(who as number) ?? id;
        r.role = role;
        r.height = height;
        this.walkIn(r, x, arrival);
      }
      r.fit.place(slotWidth);
    } else if ((r.slot.final() !== x || r.fit.final() !== slotWidth) && r.leaveAt === null) {
      // The row changed: slide to the new slot, and grow or shrink to fit it, together
      // (§8.5 `arrived`: the others slide left to make room). After a snap the row is
      // already where it ends. A figure still falling keeps its place until it has drained away.
      if (this.reduced || this.snapped) {
        r.slot.place(x);
        r.fit.place(slotWidth);
      } else {
        const at = Math.max(t, r.walk?.t1 ?? t, this.exitsEnd() - 60);
        r.slot.to(at, beat.slide, x, ease.inOut);
        r.fit.to(at, beat.slide, slotWidth, ease.inOut);
      }
    }
    // An enemy's kind never changes. The newest observation may no longer name one
    // that dies in this replay, so the scene's guess for it is not taken.
    if (r.id === "") {
      r.id = this.kinds.get(who as number) ?? id;
      r.role = role;
    }
    r.height = height;
    r.feetY = y;
  }

  /** When the last figure now leaving is gone. */
  private exitsEnd(): number {
    let end = Number.NEGATIVE_INFINITY;
    for (const r of this.rigs.values()) if (r.leaveAt !== null && r.leaveAt > end) end = r.leaveAt;
    return end;
  }

  private walkIn(r: Rig, x: number, t: number): void {
    if (this.reduced) {
      r.slot.place(x);
      return;
    }
    const swarm = r.role === "swarm";
    r.slot.place(this.width + r.height * 0.6);
    r.slot.to(t, beat.walk, x, ease.out);
    r.walk = { t0: t, t1: t + beat.walk, period: swarm ? 70 : 130, amp: swarm ? 3 : 6 };
    // Out of the dark and into the light: a silhouette until it reaches its place.
    r.ink.cut(t, true).cut(t + beat.walk - 60, false);
    r.pool.set(t, 0).to(t + beat.walk - 60, beat.lampOn, this.lamp === r.who ? 1 : POOL_REST, ease.out);
  }

  // ---------------------------------------------------------------------------
  // The lamp

  private light(who: Who | null, t: number): void {
    this.lamp = who;
    for (const r of this.rigs.values()) {
      if (r.leaveAt !== null) continue;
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
    const pose = this.env.playPose(card);
    if (pose === "boot") {
      this.windUp(a, t);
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

  /** The play's block ends: Augie settles back to idle. */
  playEnd(t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined || a.leaveAt !== null) return;
    if (a.pose.final() !== "hurt") a.pose.cut(Math.max(t, a.pose.lastAt()), "idle");
    this.home(a, t);
  }

  /** The spend: each spent card lifts from the clip and Augie takes its symbol's pose (§8.2, §8.4 `spend`). */
  spent(cards: readonly number[], t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    this.light("augie", t);
    const step = Math.min(260, 1100 / Math.max(1, cards.length));
    cards.forEach((c, i) => {
      const at = t + i * step;
      a.pose.cut(at, this.env.spendPose(c));
      if (!this.reduced) a.lift.to(at, 70, -6, ease.out).to(at + 70, 120, 0, ease.in);
    });
  }

  spendEnd(t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    a.pose.cut(Math.max(t, a.pose.lastAt() + beat.reducedHold), "idle");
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
    r.pose.cut(Math.max(t, r.pose.lastAt() + beat.reducedHold), "idle");
    this.home(r, t);
    if (this.lamp === uid) this.light(null, t);
  }

  sceneAct(t: number): void {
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
      return now === "idle" || now === "hurt" ? "boot" : now;
    }
    if (a.role === "boss") return a.hits % 2 === 1 ? "attack1" : "attack2";
    return "attack";
  }

  /** Back to the slot, standing straight. */
  private home(r: Rig, t: number): void {
    if (this.reduced) return;
    r.lunge.to(t, beat.ret, 0, ease.out);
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
    this.lastHit = { who: target, t };
    const hs = hitStop(amount);
    const impact = t + (this.reduced ? 0 : beat.strike);
    const a = attacker === null || attacker === target ? undefined : this.rigs.get(attacker);
    if (a !== undefined) {
      a.hits++;
      a.pose.cut(t, this.strikePose(a));
      if (!this.reduced) {
        const reach = REACH * this.scale() * (a.role === "swarm" ? 0.6 : 1);
        a.lunge.to(t, beat.strike, reach, ease.in).to(impact + hs, beat.recoil, reach * 0.7, ease.out);
        a.squash.to(t, beat.strike, -0.05, ease.in).to(impact + hs, beat.recoil, 0, ease.out);
        a.tilt.to(t, beat.strike, 0.08, ease.in).to(impact + hs, beat.recoil, 0.03, ease.out);
        this.fx.push({ kind: "smear", who: a.who, t0: t, t1: impact + 70 });
        this.home(a, t + dur);
      }
      a.pose.cut(t + Math.max(dur, beat.reducedHold), "idle");
    }
    if (v === undefined) return;
    const through = amount - absorbed > 0;
    if (absorbed > 0) this.fx.push({ kind: "guard", who: target, t0: t, impact, t1: impact + hs + 260, broke: through });
    if (through) {
      v.pose.cut(impact, hurtPose(v)).cut(impact + Math.max(beat.reducedHold, hs + beat.hurtHold), "idle");
      this.flashAt(v, impact);
    }
    if (this.reduced) return;
    const m = skin.motion;
    const kb = through ? m.knockback : 6;
    v.knock.set(impact, kb).to(impact + hs, m.knockbackEase, 0, ease.out);
    v.squash.set(impact, through ? 0.06 : 0.02).to(impact + hs, 220, 0, ease.out);
    v.shake = { t0: impact, ms: hs + 160, amp: through ? m.shake : m.shake / 2 };
  }

  /** An `hp` event: a fall to 0 holds the hurt pose; Bleeding drips; Stalling tolls; a heal straightens. */
  hp(who: Who, cause: "damage" | "bleeding" | "stalling" | "heal", after: number, t: number): void {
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
      if (after > 0) r.pose.cut(t + 100, hurtPose(r)).cut(t + 100 + Math.max(beat.reducedHold, 140), "idle");
    } else if (cause === "stalling") {
      // The clock face lands and tolls: it has no drop, so it is gone when its window ends.
      this.fx.push({ kind: "stamp", who, glyph: "clock", t0: t, t1: t + beat.clock + beat.stampDrop });
      if (after > 0) r.pose.cut(t + beat.stampLand, hurtPose(r)).cut(t + beat.stampLand + Math.max(beat.reducedHold, 160), "idle");
      if (!this.reduced) r.knock.set(t + beat.stampLand, 8).to(t + beat.stampLand, 240, 0, ease.out);
    } else if (cause === "heal" && !this.reduced) {
      r.squash.to(t, beat.heal * 0.4, -0.04, ease.out).to(t + beat.heal * 0.4, beat.heal * 0.6, 0, ease.inOut);
    }
  }

  /** Block: a gain slams the guard in; a loss after a hit cracks it (the hit's guard fx); a loss at a turn's start drops it. */
  block(who: Who, delta: number, after: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined) return;
    const afterHit = this.lastHit !== null && this.lastHit.who === who && this.lastHit.t === t;
    if (delta > 0) {
      r.guardAt = t;
      if (!this.reduced && r.leaveAt === null) r.squash.to(t, 90, 0.03, ease.out).to(t + 90, 140, 0, ease.out);
      return;
    }
    if (afterHit) {
      for (let i = this.fx.length - 1; i >= 0; i--) {
        const f = this.fx[i]!;
        if (f.kind === "guard" && f.who === who) {
          if (after === 0) f.broke = true;
          return;
        }
      }
      return;
    }
    if (after === 0) this.fx.push({ kind: "guardDrop", who, t0: t, t1: t + beat.guardDrop });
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

  /** An enemy walks in from the stage's right edge (§8.5 `arrived`). The cue lands before the scene places it. */
  arrive(uid: number, kind: string, t: number): void {
    this.kinds.set(uid, kind);
    const r = this.rigs.get(uid);
    if (r === undefined) {
      this.arrivals.set(uid, t);
      return;
    }
    this.walkIn(r, r.slot.final(), t);
  }

  /** Killed: holds its hit pose, turns solid ink and drains into its shadow. Fled: turns and leaves to the right (§8.5). */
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
      r.turned.cut(t, true);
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
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null && t >= r.leaveAt) this.rigs.delete(who);
      for (const c of [r.slot, r.fit, r.lunge, r.knock, r.lift, r.squash, r.tilt, r.drain, r.pool]) c.prune(t);
      r.pose.prune(t);
      r.ink.prune(t);
      r.turned.prune(t);
      if (r.shake !== null && t >= r.shake.t0 + r.shake.ms) r.shake = null;
      if (r.flash !== null && t >= r.flash.t1) r.flash = null;
      if (r.walk !== null && t >= r.walk.t1) r.walk = null;
    }
  }

  /**
   * A snap (a skip to the end, or Instant): show the end state with no motion.
   * Every figure stands in its slot in its idle pose, a leaving one is gone,
   * and the lamp is back on Augie.
   */
  snap(): void {
    this.snapped = true;
    this.arrivals.clear();
    this.fx = this.fx.filter((f) => f.kind === "iris");
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null) {
        this.rigs.delete(who);
        continue;
      }
      r.slot.place(r.slot.final());
      r.fit.place(r.fit.final());
      for (const c of [r.lunge, r.knock, r.lift, r.squash, r.tilt, r.drain]) c.reset();
      r.pose.reset();
      r.ink.reset();
      r.turned.reset();
      r.shake = null;
      r.flash = null;
      r.walk = null;
      r.hits = 0;
    }
    this.lamp = "augie";
    for (const r of this.rigs.values()) r.pool.place(r.who === "augie" ? 1 : POOL_REST);
  }
}

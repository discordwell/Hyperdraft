// A rig read at one moment: where the figure's feet are, how it leans, which pose shows, what fills it, and how its
// body breathes. The idles run on the page's clock; every other move runs on stage time. Pure, so a test can read any
// frame.
//
// The owner, 2026-12-07 (BRIEF 5.16): "some light idle animations ... Make it feel a little bit more alive". Every
// fighter and bystander breathes by its weight class: the chest rises over planted feet and the head follows late (the
// body's mesh, actors.ts), the figure sways about its feet, and no two figures in a room breathe in step. A figure with
// one drawing (a stand-in) leans as each pose would, so it still idles, flinches and lunges.

import type { Lies, MotionLevel, Weight } from "../game.ts";
import type { Rig } from "./director.ts";
import { TURNED } from "./light.ts";
import { MOTION } from "./weight.ts";

export type { MotionLevel };

/** A waiting figure's breathing: a vertical scale of 1.2% over 3.2 s. */
export function breath(now: number, phase: number): number {
  return 1 + MOTION.breathScale * 0.5 * (1 + Math.sin(((now + phase) / MOTION.breathPeriod) * Math.PI * 2));
}

/** A shake of `amp` pixels, alternating every `every` ms (30 unless named) and dying away. */
export function shakeAt(t: number, s: { readonly t0: number; readonly ms: number; readonly amp: number; readonly every?: number } | null): number {
  if (s === null) return 0;
  const u = t - s.t0;
  if (u < 0 || u >= s.ms) return 0;
  return (Math.floor(u / (s.every ?? 30)) % 2 === 0 ? 1 : -1) * s.amp * (1 - u / s.ms);
}

/** The step bob of a walk: the feet leave the floor and land, never sink under it. */
export function walkBob(t: number, w: Rig["walk"]): number {
  if (w === null || t < w.t0 || t >= w.t1) return 0;
  return -Math.abs(Math.sin(((t - w.t0) / w.period) * Math.PI)) * w.amp;
}

/** A heavy figure's footfall: a squash as each step lands, gone between steps. */
function footfall(t: number, w: Rig["walk"]): number {
  if (w === null || w.squash === undefined || t < w.t0 || t >= w.t1) return 0;
  const u = ((t - w.t0) / w.period) % 1;
  return w.squash * Math.max(0, 1 - u * 4);
}

/** A waiting figure sways 0.75 px either way over 5 s and breathes at half depth. */
export const IDLE = { swayPx: 1.5, swayPeriod: 5000, waitingShare: 0.5 } as const;

const DEG = Math.PI / 180;

/** How long a figure takes to come back into its rest drawing from the one it left (ms at Normal). */
export const RETURN_MS = 180;

/**
 * Each class's idle at light: the breath's period, the chest's rise and the head's nod as shares of the height (peak to
 * peak, centred on the drawing), the nod's lag as a share of the breath, a heavy figure's waist, and the sway about the
 * feet. Lively is 1.3 times the depth and 1.6 times the sway, with fidgets.
 */
export const IDLES: Readonly<Record<Weight, { readonly period: number; readonly rise: number; readonly nod: number; readonly lag: number; readonly waist: number; readonly sway: number }>> = {
  small: { period: 1050, rise: 0.045, nod: 0, lag: 0.25, waist: 0, sway: 0 },
  medium: { period: 3800, rise: 0.027, nod: 0.008, lag: 0.25, waist: 0, sway: 0.7 * DEG },
  heavy: { period: 5000, rise: 0.022, nod: 0.006, lag: 0.25, waist: 0.014, sway: 0.45 * DEG },
  boss: { period: 5800, rise: 0.024, nod: 0.008, lag: 0.5, waist: 0, sway: 0.55 * DEG },
};

export const LIVELY = { depth: 1.3, sway: 1.6 } as const;

/**
 * How a figure drawn as one stand-in leans in a pose it has no drawing of, radians toward the other side: forward into
 * a blow, back from one, down in a fall. A pose with its own picture draws as it is. Blended over the pose's cut (90 ms
 * unless the cut names a blend), so a stand-in never jumps between poses.
 */
export const STAND_IN_LEAN: Readonly<Record<string, number>> = {
  attack: 3 * DEG,
  attack2: 3 * DEG,
  contact: 6 * DEG,
  hit: -5 * DEG,
  stagger: -6 * DEG,
  recover: -2 * DEG,
  guard: -2 * DEG,
  defeat: -8 * DEG,
};
const STAND_IN_BLEND = 90;

/** A figure's own idle numbers from three hashes of who it is: its rate, its phase and its sway's. */
export type IdleSeed = { readonly period: number; readonly phase: number; readonly swayPeriod: number; readonly swayPhase: number; readonly fidget: number; readonly side: 1 | -1 };

/** A well-mixed hash of who a figure is, 0 to 1, one per `salt`. */
export function hash01(who: string | number, salt: number): number {
  let h = (0x9e3779b9 ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  for (const ch of String(who)) h = Math.imul(h ^ ch.charCodeAt(0), 0xcc9e2d51) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39) >>> 0;
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/**
 * A figure's own breath: its rate within ±10% of its class's and its phase, from when it was first drawn (`born`). The
 * `n`th figure the stage has placed steps along two sequences, so no two in a room breathe in step: the rate by 0.4925
 * and the phase by 0.56, searched to keep the first eight figures' breaths under 0.73 correlated over a fight's first 6
 * s and over 30 s. Its sway and fidgets go by a hash of who it is.
 */
export function idleSeed(who: string, n: number, w: Weight): IdleSeed {
  const a = ((n + 1) * 0.4925) % 1;
  const b = ((n + 1) * 0.56) % 1;
  const period = IDLES[w].period * (0.9 + 0.2 * a);
  const swayPeriod = period * (2.3 + 0.6 * hash01(who, 3));
  return { period, phase: b * period, swayPeriod, swayPhase: hash01(who, 4) * swayPeriod, fidget: hash01(who, 5), side: hash01(who, 6) < 0.5 ? -1 : 1 };
}

/**
 * The body's deformation (actors.ts draws it as a mesh over the drawing): shares of the figure's height, signed, 0 at
 * rest. `rise` lifts the chest and everything above it over planted feet; `nod` moves the head again; `waist` widens a
 * heavy figure's middle; `hem` is how far the lower body lags a lean (radians of lean it has not caught up with).
 */
export type Body = { readonly rise: number; readonly nod: number; readonly waist: number; readonly hem: number };

export const REST_BODY: Body = { rise: 0, nod: 0, waist: 0, hem: 0 };

/**
 * Where a point of the drawing goes under the body's deformation: `x` from the feet's middle, `y` up from the feet
 * (both px), `h` the figure's height.
 */
export function deformAt(x: number, y: number, h: number, b: Body): { readonly x: number; readonly y: number } {
  const up = y / Math.max(1, h);
  // The rise: nothing at the feet, growing through the hips to whole at the chest (55% up) and above.
  const rise = b.rise * smooth(0, 0.55, up);
  // The head: the top quarter moves again.
  const nod = b.nod * smooth(0.7, 0.8, up);
  // A heavy figure's waist, 30% to 60% up, widens on the inhale.
  const waist = b.waist * smooth(0.28, 0.4, up) * smooth(0.62, 0.5, up);
  // The lower body, 8% to 45% up, lags the lean; the feet stay pinned.
  const hem = -b.hem * y * smooth(0.04, 0.12, up) * smooth(0.5, 0.38, up);
  return { x: x * (1 + waist) + hem, y: y + (rise + nod) * h };
}

/** 0 at `a`, 1 at `b`, smooth between (either way round). */
export function smooth(a: number, b: number, x: number): number {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export type Sample = {
  readonly x: number;
  readonly y: number;
  /** Where its feet meet the floor this frame, which a hop or a bob leaves. */
  readonly ground: number;
  /** Radians, clockwise: a small figure's tumble. */
  readonly rotation: number;
  /** It lies where it went over, or is getting up from there: it is turned about its feet, by any stage. */
  readonly low: boolean;
  /**
   * The lean, radians, drawn as a skew about the feet so every straight line stays straight: positive leans right on
   * screen.
   */
  readonly skew: number;
  /** Multipliers on the figure's scale. */
  readonly sx: number;
  readonly sy: number;
  /**
   * The part of them that is its size just now, for a stage that draws a figure from its middle: how far it has come out of
   * a way (director.ts `Rig.whole`), and to a new size. Regression (filmed in one game, 2026-12-24): one small in its cage
   * and larger at its new place hung over the cage as it set out, its middle as high up as it was to be.
   */
  readonly whole: number;
  /** The body's deformation, or null for none (the drawing as it is). */
  readonly body: Body | null;
  /** How high the scenery draws it, about its feet (scenery.ts `Carry.tall`): 1 where absent. */
  readonly tall?: number;
  /** How far its front end goes down in the scenery's own drawing of it (scenery.ts `Carry.bows`): 0 where absent. */
  readonly bows?: number;
  /** The scenery takes it past the stage's edge (scenery.ts `Carry.past`): nothing holds its drawing inside. */
  readonly past?: true;
  /** It is turned round for now, to go the way it does not face: its drawing is seen from its other side. */
  readonly about?: boolean;
  readonly pose: string;
  /**
   * The drawing it just left and how much of the way back it still has to come (`left`, 1 on the cut to 0), or null:
   * the new drawing is drawn leaned and stretched so its head starts where the one it left had its head, and comes home
   * (actors.ts `returning`). A `fall` (into a defeat drawing) comes down the same way, faster and faster, from further.
   */
  readonly from: { readonly pose: string; readonly left: number; readonly fall: boolean } | null;
  /** Solid ink (the ink defeat), and turned to stone (the stone defeat). */
  readonly ink: boolean;
  readonly stone: boolean;
  readonly flash: boolean;
  readonly drain: number;
  /** How far two tinted copies have slipped out of register (the split defeat), 0 to 1. */
  readonly split: number;
  readonly pool: number;
  /** Its value, 1 as drawn (a bystander a little darker, a waiting figure a fifth). */
  readonly value: number;
  /** Its rim (a figure past the light), 0 to 1. */
  readonly rim: number;
  /** How much of it shows, 0 to 1. */
  readonly alpha: number;
  /** How it lies on the ground (StageFigure.lies) and how far over it is, 0 as it stood to 1; none for one that does not. */
  readonly lies?: Lies & { readonly over: number };
  /** Px from its feet's middle to where its shadow lies: none, unless the scenery draws it in another pose (scenery.ts `Carry.pose`). */
  readonly under?: number;
};

export type SampleOpts = {
  /** The page's clock, for the idles. */
  readonly now: number;
  readonly reduced: boolean;
  /** The canvas's scale against 1440 wide, for the idle's pixels. */
  readonly scale?: number;
  /**
   * Whether the idles run. False on a frozen page: every idle at rest, so a picture is the same whenever it is taken.
   */
  readonly idles?: boolean;
  /** Light unless named; off is `reduced`. */
  readonly level?: MotionLevel;
  /** How far the figure it rides on has moved from its place (director.ts `sampleOf`), added to its own. */
  readonly carry?: { readonly dx: number; readonly dy: number };
  /** It is in a move of its own, which goes as high as it goes: how high a drawing of that pose would be hung is not added to it. */
  readonly own?: boolean;
};

/** The idle at the page's clock `now`: the breath, the sway and, at lively, the fidgets. */
export function idleAt(r: Rig, now: number, lively: boolean): { readonly body: Body; readonly sway: number; readonly squash: number; readonly lift: number; readonly grow: number } {
  const c = IDLES[r.weight];
  const depth = lively ? LIVELY.depth : 1;
  const s = r.seed;
  // From when the stage first drew it: the room's phases are spread then, whatever the clock read.
  now -= Number.isNaN(r.born) ? 0 : r.born;
  const turn = (((now + s.phase) / s.period) % 1) * Math.PI * 2;
  // Centred on the drawing, so the pose as drawn is the middle of the breath and a head never rises far into a chip.
  const breathe = -0.5 * Math.cos(turn);
  const nodTurn = turn - c.lag * Math.PI * 2;
  const rise = c.rise * depth * breathe;
  const nod = c.nod * depth * -0.5 * Math.cos(nodTurn);
  const waist = c.waist * (lively ? 1.67 : 1) * (breathe + 0.5);
  let sway = c.sway * (lively ? LIVELY.sway : 1) * Math.sin(((now + s.swayPhase) / s.swayPeriod) * Math.PI * 2);
  let squash = 0;
  let lift = 0;
  let grow = 1;
  // A bystander shifts its weight at light too: it has no fight to stand ready for.
  if (r.kind === "bystander" && !lively) {
    const u = (now + s.phase * 3) % (6000 + 4000 * s.fidget);
    if (u < 1400) sway += s.side * 1.0 * DEG * Math.sin((u / 1400) * Math.PI);
  }
  if (lively && (r.kind === "fighter" || r.kind === "bystander")) {
    // The fidgets, each now and then on its own clock: a small figure's hop, a man's weight shift, a heavy's settle, a
    // boss's loom.
    const every = r.weight === "small" ? 3000 + 4000 * s.fidget : r.weight === "heavy" ? 7000 + 4000 * s.fidget : 6000 + 4000 * s.fidget;
    const u = (now + s.phase * 3) % every;
    if (r.weight === "small" && u < 240) lift = -6 * Math.sin((u / 240) * Math.PI);
    else if (r.weight === "medium" && u < 1200) sway += s.side * 1.2 * DEG * Math.sin((u / 1200) * Math.PI);
    else if (r.weight === "heavy" && u < 800) squash = 0.015 * Math.sin((u / 800) * Math.PI);
    else if (r.weight === "boss") grow = 1 + 0.0075 * Math.sin(((now + s.phase) / (s.period * 4)) * Math.PI * 2);
  }
  return { body: { rise, nod, waist, hem: 0 }, sway, squash, lift, grow };
}

/** A stand-in's lean in `pose` (0 for a pose with its own picture or one with no lean, and for one that is never seen to move: `goes`). */
function standInLean(r: Rig, pose: string): number {
  return r.pictured.has(pose) || r.looks.goes === "at once" ? 0 : (STAND_IN_LEAN[pose] ?? 0);
}

/** A stand-in's lean at `t`, blended from the pose before over the cut's blend. */
function poseLean(r: Rig, t: number, pose: string): number {
  const to = standInLean(r, pose);
  const cut = r.pose.cutAt(t);
  if (cut === null || cut.from === pose) return to;
  const from = standInLean(r, cut.from);
  const ms = cut.blend ?? STAND_IN_BLEND;
  // A thing's change is a cut (`FigureLooks.rigid`), and no share of no time is a number.
  if (from === to || ms === 0) return to;
  return from + (to - from) * smooth(0, 1, (t - cut.t) / ms);
}

/** The light a figure keeps as it lies over: 1 upright, `TURNED.light` all the way. */
const dimmed = (turn: number): number => 1 - (1 - TURNED.light) * turn;

/** The rig at stage time `t`. Reduced motion (off) keeps the cuts (pose, ink, stone) and drops every move. */
export function sample(r: Rig, t: number, o: SampleOpts): Sample {
  const pose = r.pose.at(t);
  // A pose drawn off the ground stands its height above the feet (StageFigure.lifts); the ground, and the shadow on it, stay.
  const raised = o.own === true ? 0 : (r.lifts[pose] ?? 0) * r.height;
  if (o.reduced || o.level === "off") {
    // No idles and no walks: everyone is where they end, as they end; whoever is down, where he came to lie.
    return { x: r.slot.final() - (r.down.final() > 0 ? r.side * r.knock.final() : 0) + (o.carry?.dx ?? 0), y: r.feetY - raised + (o.carry?.dy ?? 0), ground: r.feetY + (o.carry?.dy ?? 0), rotation: r.side * TURNED.lean * r.turn.final(), low: false, skew: 0, sx: 1, sy: 1, whole: 1, body: null, pose, from: null, ink: r.ink.at(t), stone: r.stone.at(t), flash: false, drain: 0, split: 0, pool: r.pool.final(), value: r.value.final() * dimmed(r.turn.final()), rim: r.rim.final(), alpha: r.alpha.final(), ...(r.laid === null ? {} : { lies: { ...r.laid, over: 1 } }) };
  }
  const scale = o.scale ?? 1;
  const lively = o.level === "lively";
  const squash = r.squash.at(t) + footfall(t, r.walk);
  const grow = r.grow.at(t);
  const whole = r.whole.at(t);
  const idles = o.idles !== false;
  const lean = r.side * (r.tilt.at(t) + poseLean(r, t, pose));
  // A falling figure, a leaving one, a waiting one and one gone to ink or stone keep their drawing whole.
  const low = t < r.lowUntil;
  const still = !idles || low || r.kind === "waiting" || r.leaveAt !== null || r.ink.at(t) || r.stone.at(t);
  const idle = still ? null : idleAt(r, o.now, lively);
  // A waiting figure breathes and sways by its scale and a drift, at half depth.
  const waitDrift = idles && r.kind === "waiting" ? IDLE.waitingShare * IDLE.swayPx * scale * Math.sin(((o.now + r.seed.phase) / IDLE.swayPeriod) * Math.PI * 2) : 0;
  const waitBreath = idles && r.kind === "waiting" ? 1 + (breath(o.now, r.seed.phase) - 1) * IDLE.waitingShare : 1;
  const extra = { rise: r.rise.at(t), nod: r.nod.at(t) };
  // The lower body lags a lean by 70 ms at lively.
  const hem = lively && !still ? lean - r.side * (r.tilt.at(t - 70) + poseLean(r, t - 70, r.pose.at(t - 70))) : 0;
  const body: Body = { rise: (idle?.body.rise ?? 0) + extra.rise, nod: (idle?.body.nod ?? 0) + extra.nod, waist: idle?.body.waist ?? 0, hem };
  const quiet = body.rise === 0 && body.nod === 0 && body.waist === 0 && body.hem === 0;
  // A drawing cut back to rest comes back from where the one it left had its head instead of jumping: fast at first,
  // then settling. A cut the director gives a blend (after a blow) comes from the drawing before over the blend's whole
  // length, slow at both ends, so the head moves a few pixels a frame. Cuts into a hit or an attack stay cuts.
  const shown = r.pose.cutAt(t);
  const ms = shown?.blend;
  const since = shown === null ? Number.POSITIVE_INFINITY : t - shown.t;
  const left = shown === null || shown.from === pose ? null : shown.from;
  const from =
    left !== null && r.fall !== null && t >= r.fall.t0 && t < r.fall.t0 + r.fall.ms
      ? { pose: left, left: 1 - ((t - r.fall.t0) / r.fall.ms) ** 2, fall: true }
      : left !== null && ms !== undefined && since < ms
        ? { pose: left, left: 1 - smooth(0, 1, since / ms), fall: false }
        : left !== null && ms === undefined && pose === r.rest && since < RETURN_MS
          ? { pose: left, left: (1 - since / RETURN_MS) ** 3, fall: false }
          : null;
  return {
    x: r.slot.at(t) + r.side * (r.lunge.at(t) - r.knock.at(t)) + shakeAt(t, r.shake) + waitDrift + (o.carry?.dx ?? 0),
    y: r.feetY - raised + r.dy.at(t) + r.lift.at(t) + r.leap.at(t) + walkBob(t, r.walk) + (idle?.lift ?? 0) * scale + (o.carry?.dy ?? 0),
    ground: r.feetY + r.dy.at(t) + (r.looks.leaps === "swerves" ? r.leap.at(t) : 0) + (o.carry?.dy ?? 0),
    rotation: r.side * (r.spin.at(t) + TURNED.lean * r.turn.at(t)),
    low,
    skew: lean + (idle?.sway ?? 0),
    sx: (1 + (squash + (idle?.squash ?? 0)) * 0.6) * grow * whole * (idle?.grow ?? 1),
    sy: (1 - squash - (idle?.squash ?? 0)) * waitBreath * grow * whole * (idle?.grow ?? 1),
    whole: grow * whole,
    body: quiet ? null : body,
    about: r.about.at(t) > 0,
    pose,
    from,
    ink: r.ink.at(t),
    stone: r.stone.at(t),
    flash: r.flash !== null && t >= r.flash.t0 && t < r.flash.t1,
    drain: r.drain.at(t),
    split: r.split.at(t),
    pool: r.pool.at(t),
    value: r.value.at(t) * dimmed(r.turn.at(t)),
    rim: r.rim.at(t),
    alpha: r.alpha.at(t),
    ...(r.laid === null ? {} : { lies: { ...r.laid, over: r.over.at(t) } }),
  };
}

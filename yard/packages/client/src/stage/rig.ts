// A rig read at one moment (SPEC §8.1, §9.6 motion): where the figure's feet
// are, how it leans, which pose shows, what fills it, and how its body breathes.
// The idles run on the client's clock; every other move runs on stage time.
// Pure, so a test can read any frame.
//
// The owner, 2026-12-07 (BRIEF 5.16): "some light idle animations ... Make it feel a little bit more alive". Every
// fighter and bystander breathes by its weight class (notes/motion-design.md 4.5): the chest rises over planted feet
// and the head follows late (the body's mesh, actors.ts), the figure sways about its feet, and no two figures in a room
// breathe in step.

import type { Gesture } from "./gestures.ts";
import type { Holds } from "./things.ts";
import { skin } from "../shared/theme/skin.ts";
import type { Weight } from "../shared/theme/weight.ts";
import { BOSS_LANDS_MS, FALL_LANDS_MS } from "../shared/theme/weight.ts";
import type { Rig } from "./director.ts";
import { mannerOf } from "./manner.ts";
import type { Channel } from "./motion.ts";

/** How much the stage moves: off is reduced motion (rig samples at rest); lively is one step past the default. */
export type MotionLevel = "off" | "light" | "lively";

/** A waiting figure's breathing: a vertical scale of 1.2% over 3.2 s, as before the classes. */
export function breath(now: number, phase: number): number {
  const m = skin.motion;
  return 1 + m.breathScale * 0.5 * (1 + Math.sin(((now + phase) / m.breathPeriod) * Math.PI * 2));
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

/**
 * The things content stands in the picture as bystanders (the words art's people.ts `things`; Her Mark 4b, W13): the
 * strikers' can of coffee on the scabs' wagon, and Act 3's black candle and Hale's draped portrait. They neither breathe
 * nor sway.
 */
export const STILL: ReadonlySet<string> = new Set(["coffee_wagon", "black_candle", "hale_crepe"]);

/** SPEC §8.2: Drunk 3 or more sways Augie's idle by 2 degrees. */
export const SWAY = { from: 3, radians: (2 * Math.PI) / 180, period: 2600 } as const;

/** ui-v2 section 9: a waiting figure sways 0.75 px either way over 5 s and breathes at half depth, as before the classes. */
export const IDLE = { swayPx: 1.5, swayPeriod: 5000, waitingShare: 0.5 } as const;

const DEG = Math.PI / 180;

/** How long a figure takes to come back into its rest painting from the one it left (ms at Normal). */
export const RETURN_MS = 180;

/**
 * Each class's idle at light (notes/motion-design.md 4.5): the breath's period, the chest's rise and the head's nod as
 * shares of the height (peak to peak, centred on the painting), the nod's lag as a share of the breath, a heavy
 * figure's waist, and the sway about the feet. Lively is 1.3 times the depth and 1.6 times the sway, with fidgets.
 * The motion look (2026-12-07) found a man's head travelling 7 px at light, seen when you look at him and missed at a
 * glance: light is now about what lively was (a man's head 10 px, the sway 4 px either way), lively one step past it.
 */
export const IDLES: Readonly<Record<Weight, { readonly period: number; readonly rise: number; readonly nod: number; readonly lag: number; readonly waist: number; readonly sway: number }>> = {
  small: { period: 1050, rise: 0.045, nod: 0, lag: 0.25, waist: 0, sway: 0 },
  medium: { period: 3800, rise: 0.027, nod: 0.008, lag: 0.25, waist: 0, sway: 0.7 * DEG },
  heavy: { period: 5000, rise: 0.022, nod: 0.006, lag: 0.25, waist: 0.014, sway: 0.45 * DEG },
  boss: { period: 5800, rise: 0.024, nod: 0.008, lag: 0.5, waist: 0, sway: 0.55 * DEG },
};

/** A bystander breathes as a man (4.5 had 0.7 of him: the look found Old Tuesday's head moving 4 px, start 3). */
const PERSON_SHARE = 1;
export const LIVELY = { depth: 1.3, sway: 1.6 } as const;

/** A figure's own idle numbers from three hashes of who it is: its rate, its phase and its sway's (4.5). */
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
 * and the phase by 0.56, searched (notes/motion-tools/fix/phase-search.py) to keep the first eight figures' breaths
 * under 0.73 correlated over a fight's first 6 s and over 30 s. Its sway and fidgets go by a hash of who it is.
 */
export function idleSeed(who: string | number, n: number, w: Weight): IdleSeed {
  const a = ((n + 1) * 0.4925) % 1;
  const b = ((n + 1) * 0.56) % 1;
  const period = IDLES[w].period * (0.9 + 0.2 * a);
  const swayPeriod = period * (2.3 + 0.6 * hash01(who, 3));
  return { period, phase: b * period, swayPeriod, swayPhase: hash01(who, 4) * swayPeriod, fidget: hash01(who, 5), side: hash01(who, 6) < 0.5 ? -1 : 1 };
}

/**
 * The body's deformation (actors.ts draws it as a mesh over the painting): shares of the figure's height, signed, 0 at
 * rest. `rise` lifts the chest and everything above it over planted feet; `nod` moves the head again; `waist` widens a
 * heavy figure's middle; `hem` is how far a coat's skirt lags a lean (radians of lean it has not caught up with).
 */
export type Body = { readonly rise: number; readonly nod: number; readonly waist: number; readonly hem: number };

export const REST_BODY: Body = { rise: 0, nod: 0, waist: 0, hem: 0 };

/** Where a point of the painting goes under the body's deformation: `x` from the feet's middle, `y` up from the feet (both px), `h` the figure's height. */
export function deformAt(x: number, y: number, h: number, b: Body): { readonly x: number; readonly y: number } {
  const up = y / Math.max(1, h);
  // The rise: nothing at the feet, growing through the hips to whole at the chest (55% up) and above.
  const rise = b.rise * smooth(0, 0.55, up);
  // The head: the top quarter moves again.
  const nod = b.nod * smooth(0.7, 0.8, up);
  // A heavy figure's waist, 30% to 60% up, widens on the inhale.
  const waist = b.waist * smooth(0.28, 0.4, up) * smooth(0.62, 0.5, up);
  // A coat's skirt, 8% to 45% up, lags the lean; the feet stay pinned.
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
  /** Where its feet meet the floor this frame (a walk from a raised spot comes down), which a hop or a bob leaves. */
  readonly ground: number;
  /** Radians, clockwise: the drunk sway, a small figure's tumble. */
  readonly rotation: number;
  /** The lean, radians, drawn as a skew about the feet so every straight line stays straight: positive leans right on screen. */
  readonly skew: number;
  /** Multipliers on the figure's scale. */
  readonly sx: number;
  readonly sy: number;
  /** The body's deformation, or null for none (the painting as painted). */
  readonly body: Body | null;
  readonly pose: string;
  /**
   * The painting it just left for its rest painting and how much of the way back it still has to come (`left`, 1 on
   * the cut to 0), or null: the rest painting is drawn leaned and stretched so its head starts where the one it left had
   * its head, and comes home (actors.ts `returning`). A `fall` (into a defeat painting, Augie's stagger at a loss) comes
   * down the same way, faster and faster, from further.
   */
  readonly from: { readonly pose: string; readonly left: number; readonly fall: boolean } | null;
  readonly ink: boolean;
  readonly flash: boolean;
  readonly drain: number;
  readonly pool: number;
  /** Its value, 1 as painted (a bystander a little darker, a waiting figure a fifth). */
  readonly value: number;
  /** A waiting figure's rim, 0 to 1. */
  readonly rim: number;
  /** How much of it shows, 0 to 1. */
  readonly alpha: number;
  /** 0 on its feet, 1 flat on the floor. */
  readonly lie: number;
  /** While it walks: how many strides in it is, of how many. */
  readonly stride?: Stride | null;
  /** Turned round, to run or to strike: the way he faces is the other one, and how far he is still turned out of it (radians). */
  readonly mirrored?: boolean;
  readonly yaw?: number;
  /** How deep he crouches, 0 to 1. */
  readonly crouch?: number;
  /** While it winds up for a blow: the pose the blow will land in, and how far into the wind-up it is, 0 to 1. */
  readonly winds?: Wound | null;
  /** The blows it has thrown and those it has taken, so one after another in the same pose is told from the one before. */
  readonly blows?: number;
  readonly taken?: number;
  /** The thing in his hand. */
  readonly holds?: Holds | null;
  /** What his joints do over the body he stands in (gestures.ts), `by` so much of it: under it where that is negative. */
  readonly bends?: Bends | null;
};

/** How long a thing takes to come into his hand and to go out of it, ms at Normal. */
const HAND = { in: 110, out: 140 } as const;

/** What he has in his hand at `t` (`Rig.holds`), or null; nobody sees it come or go who sees no moves. */
function holding(h: Rig["holds"], t: number, cuts: boolean): Holds | null {
  if (h === null || t < h.from || t >= h.until + (cuts || h.breaks ? 0 : HAND.out)) return null;
  return { thing: h.thing, out: cuts ? 1 : smooth(0, HAND.in, t - h.from) * (h.breaks ? 1 : smooth(HAND.out, 0, t - h.until)) };
}

export type Bends = { readonly gesture: Gesture; readonly by: number };

/** A boss's stagger before he goes down: how long it takes, how far back it brings him, and how far down the knee that gives lets him (shares of his height). */
export const REELS = { ms: BOSS_LANDS_MS - FALL_LANDS_MS, back: 0.13, gives: 0.1 } as const;
/** How much of that way back he has gone, `u` of the way into it: the stage moves him by it (director.ts `reel`), and his feet keep to the floor by it (body.ts `reeling`). */
export const goneBack = (u: number): number => smooth(0, 0.85, u);

/** The blow he is drawn back for and how far into that he is; and how far on his way to his man, once he comes at him in the painting of it. */
export type Wound = { readonly pose: string; readonly at: number; readonly comes?: number };

export type Stride = { readonly at: number; readonly of: number; readonly runs?: true };

/** How long one who runs takes to turn round, and how far his body turns before he is seen from the other side (ms, radians). */
export const TURNS = 130;
const HALFWAY = 0.9;

/** Where a figure is in its walk (`Rig.walk`), or null standing. */
export function strideAt(t: number, w: Rig["walk"]): Stride | null {
  return w === null || t < w.t0 || t >= w.t1 ? null : { at: (t - w.t0) / w.period, of: (w.t1 - w.t0) / w.period, ...(w.runs === undefined ? {} : { runs: w.runs }) };
}

/** He turns by the side you see: half the way round as he stands, and the other half as he will run. */
function turned(r: Rig, t: number): { readonly mirrored: boolean; readonly yaw: number } {
  // Not one who runs back through a door that lies before him.
  const from = r.flees === null || (r.kind === "fighter" && (r.slot.final() - r.slot.at(t)) * r.side > 0) ? (r.about?.t0 ?? null) : r.flees;
  if (from === null || mannerOf(r.id) !== null) return { mirrored: false, yaw: 0 };
  const by = Math.max(0, Math.min(1, (t - from) / TURNS));
  const u = r.flees === null && r.about?.away === false ? 1 - by : by;
  return { mirrored: u >= 0.5, yaw: -r.side * HALFWAY * (u < 0.5 ? smooth(0, 0.5, u) : 1 - smooth(0.5, 1, u)) };
}

/** How far into his wind-up he is: one nobody sees moving is only ever at a stop of it. */
const stops = (at: number, cuts: boolean): number => (cuts ? Math.floor(at * 3) / 3 : at);

/** The blow it is drawn back for at `t`: an enemy's coil, the detective's arm. */
function winding(r: Rig, t: number, cuts: boolean): Wound | null {
  const c = r.coil ?? r.arm;
  if (c === null || t < c.from || t >= c.blow) return null;
  const into = (from: number): number => stops((t - from) / (c.blow - from), cuts);
  const comes = r.coil?.comes;
  return { pose: c.pose, at: into(c.from), ...(comes === undefined || t < comes ? {} : { comes: into(comes) }) };
}

export type SampleOpts = {
  /** The client's clock, for the idles. */
  readonly now: number;
  readonly reduced: boolean;
  readonly drunk: number;
  /** The canvas's scale against 1440 wide, for the idle's pixels. */
  readonly scale?: number;
  /**
   * Whether the idles run (breathing, a sway, the drunk sway). False on a frozen page (`?frozen=1`, the graphics loop's
   * photographs): every idle at rest, so a picture is the same whenever it is taken.
   */
  readonly idles?: boolean;
  /** Light unless named; off is `reduced`. */
  readonly level?: MotionLevel;
};

/** The idle at the client's clock `now`: the breath, the sway and, at lively, the fidgets (4.5). */
export function idleAt(r: Rig, now: number, lively: boolean): { readonly body: Body; readonly sway: number; readonly squash: number; readonly lift: number; readonly grow: number } {
  const c = IDLES[r.weight];
  const k = r.kind === "person" ? PERSON_SHARE : 1;
  const depth = (lively ? LIVELY.depth : 1) * k;
  const s = r.seed;
  // From when the stage first drew it: the room's phases are spread then, whatever the clock read (the look found Augie
  // and a Goon breathing in step for a fight's first 6 s).
  now -= Number.isNaN(r.born) ? 0 : r.born;
  const turn = (((now + s.phase) / s.period) % 1) * Math.PI * 2;
  // Centred on the painting, so the painted pose is the middle of the breath and a head never rises far into a chip.
  const breathe = -0.5 * Math.cos(turn);
  const nodTurn = turn - c.lag * Math.PI * 2;
  const rise = c.rise * depth * breathe;
  const nod = c.nod * depth * -0.5 * Math.cos(nodTurn);
  const waist = c.waist * (lively ? 1.67 : 1) * (breathe + 0.5);
  let sway = c.sway * (lively ? LIVELY.sway : 1) * k * Math.sin(((now + s.swayPhase) / s.swayPeriod) * Math.PI * 2);
  let squash = 0;
  let lift = 0;
  let grow = 1;
  // A bystander shifts its weight at light too: it has no fight to stand ready for.
  if (r.kind === "person" && !lively) {
    const u = (now + s.phase * 3) % (6000 + 4000 * s.fidget);
    if (u < 1400) sway += s.side * 1.0 * DEG * Math.sin((u / 1400) * Math.PI);
  }
  if (lively && (r.kind === "fighter" || r.kind === "person")) {
    // The fidgets, each now and then on its own clock: a rat's hop, a man's weight shift, a heavy's settle, a boss's loom.
    const every = r.weight === "small" ? 3000 + 4000 * s.fidget : r.weight === "heavy" ? 7000 + 4000 * s.fidget : 6000 + 4000 * s.fidget;
    const u = (now + s.phase * 3) % every;
    if (r.weight === "small" && u < 240) lift = -6 * Math.sin((u / 240) * Math.PI);
    else if (r.weight === "medium" && u < 1200) sway += s.side * 1.2 * DEG * Math.sin((u / 1200) * Math.PI);
    else if (r.weight === "heavy" && u < 800) squash = 0.015 * Math.sin((u / 800) * Math.PI);
    else if (r.weight === "boss") grow = 1 + 0.0075 * Math.sin(((now + s.phase) / (s.period * 4)) * Math.PI * 2);
  }
  return { body: { rise, nod, waist, hem: 0 }, sway, squash, lift, grow };
}

/** The rig at stage time `t`. Reduced motion (off) keeps the cuts (pose, ink, the lamp) and drops every move. */
export function sample(r: Rig, t: number, o: SampleOpts): Sample {
  const pose = r.pose.at(t);
  if (o.reduced || o.level === "off") {
    // No idles and no walks: everyone is where they end, as they end (ui-v2 section 9).
    return { x: r.slot.final(), y: r.feetY, ground: r.feetY, mirrored: turned(r, t).mirrored, rotation: 0, skew: 0, sx: 1, sy: 1, body: null, pose, from: null, ink: r.ink.at(t), flash: false, drain: 0, pool: r.pool.final(), value: r.value.final(), rim: r.rim.final(), alpha: r.alpha.final(), lie: r.lie.final(), holds: holding(r.holds, t, true) };
  }
  const scale = o.scale ?? 1;
  const lively = o.level === "lively";
  // Who is no living man (manner.ts) goes where he is taken and does nothing else that a man's body does.
  const manner = mannerOf(r.id);
  const cuts = manner?.goes === "cuts";
  const to = (c: Channel): number => (cuts ? c.ahead(t) : c.at(t));
  const squash = manner !== null ? 0 : r.squash.at(t) + footfall(t, r.walk);
  const grow = to(r.grow);
  const idles = o.idles !== false;
  const drunk = idles && r.who === "augie" && o.drunk >= SWAY.from && pose === "idle" ? SWAY.radians * Math.sin((o.now / SWAY.period) * Math.PI * 2) : 0;
  const lean = manner !== null ? 0 : r.side * r.tilt.at(t);
  // A falling figure, a leaving one, a waiting one and one seen through an opening keep their painting whole.
  const still = manner !== null || !idles || r.lie.at(t) > 0 || r.kind === "waiting" || r.leaveAt !== null || r.ink.at(t) || (r.kind === "person" && STILL.has(r.id));
  const idle = still ? null : idleAt(r, o.now, lively);
  // A waiting figure breathes and sways as before the classes: a scale at half depth, a drift at half a bystander's.
  const waitDrift = idles && r.kind === "waiting" ? IDLE.waitingShare * IDLE.swayPx * scale * Math.sin(((o.now + r.seed.phase) / IDLE.swayPeriod) * Math.PI * 2) : 0;
  // One seen through an opening breathes by its scale (its clip is drawn in its frame, so no mesh and no lean).
  const waitBreath = idles && r.kind === "waiting" ? 1 + (breath(o.now, r.seed.phase) - 1) * IDLE.waitingShare : r.clip !== null && idle !== null ? 1 + idle.body.rise : 1;
  const extra = manner !== null ? { rise: 0, nod: 0 } : { rise: r.rise.at(t), nod: r.nod.at(t) };
  // A coat's hem lags a lean by 70 ms at lively; a figure with a long rigid prop keeps its painting straight.
  const hem = lively && !r.rigid && !still ? lean - r.side * r.tilt.at(t - 70) : 0;
  const body: Body | null = r.clip !== null ? null : { rise: (idle?.body.rise ?? 0) + extra.rise, nod: (idle?.body.nod ?? 0) + extra.nod, waist: idle?.body.waist ?? 0, hem };
  const quiet = body !== null && body.rise === 0 && body.nod === 0 && body.waist === 0 && body.hem === 0;
  // A painting cut back to rest comes back from where the one it left had its head instead of jumping: the motion look
  // measured Augie's head 30 px from his hurt painting to his idle in one frame, and a Mugger 80 px taller from attack to
  // idle. Fast at first, then settling. Cuts into a hit or an attack stay cuts.
  // His idle painting counts as rest too: Augie at a step stands in its pose and walks to a blow in his idle, which
  // jumped his head 47 px in a frame (the paintings stage's captures).
  // A cut the director gives a blend (after a blow: the hit painting through its recover painting to rest, a strike back
  // to rest; the owner, 2026-12-07, BRIEF 5.16) comes from the painting before over the blend's whole length, slow at both
  // ends, so the head moves a few pixels a frame where the fast start moved it 20 to 40.
  const shown = r.pose.cutAt(t);
  const ms = shown?.blend;
  const since = shown === null ? Number.POSITIVE_INFINITY : t - shown.t;
  const left = shown === null || shown.from === pose ? null : shown.from;
  const from =
    left !== null && cuts
      ? { pose: left, left: 0, fall: false }
      : left !== null && r.fall !== null && t >= r.fall.t0 && t < r.fall.t0 + r.fall.ms
      ? { pose: left, left: 1 - ((t - r.fall.t0) / r.fall.ms) ** 2, fall: true }
      : left !== null && ms !== undefined && since < ms
        ? { pose: left, left: 1 - smooth(0, 1, since / ms), fall: false }
        : left !== null && ms === undefined && (pose === r.rest || pose === "idle") && since < RETURN_MS
          ? { pose: left, left: (1 - since / RETURN_MS) ** 3, fall: false }
          : null;
  return {
    x: to(r.slot) + r.side * (to(r.lunge) - r.knock.at(t) * (manner?.gives ?? 1)) + (manner !== null ? 0 : shakeAt(t, r.shake)) + waitDrift,
    y: r.feetY + to(r.dy) + (manner !== null ? 0 : r.lift.at(t) + walkBob(t, r.walk)) + (idle?.lift ?? 0) * scale,
    ground: r.feetY + to(r.dy),
    rotation: (manner !== null ? 0 : r.side * r.spin.at(t)) + drunk,
    skew: r.clip !== null ? 0 : lean + (idle?.sway ?? 0),
    sx: (1 + (squash + (idle?.squash ?? 0)) * 0.6) * grow * (idle?.grow ?? 1),
    sy: (1 - squash - (idle?.squash ?? 0)) * waitBreath * grow * (idle?.grow ?? 1),
    body: quiet ? null : body,
    pose,
    from,
    ink: r.ink.at(t),
    flash: r.flash !== null && t >= r.flash.t0 && t < r.flash.t1,
    drain: r.drain.at(t),
    pool: r.pool.at(t),
    value: r.value.at(t),
    rim: r.rim.at(t),
    alpha: r.alpha.at(t),
    // One nobody sees moving falls as a thing falls, and is on his feet again at once.
    lie: cuts && r.lie.final() === 0 ? 0 : r.lie.at(t),
    stride: manner !== null ? null : strideAt(t, r.walk),
    ...turned(r, t),
    crouch: manner !== null ? 0 : r.crouch.at(t),
    winds: winding(r, t, cuts),
    blows: r.blows,
    taken: r.taken,
    holds: holding(r.holds, t, false),
    bends: r.gesture === null || r.bend.at(t) === 0 ? null : { gesture: r.gesture, by: r.bend.at(t) },
  };
}

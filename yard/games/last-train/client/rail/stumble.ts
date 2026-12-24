// A scratch makes a living foe lose a step. The shove along the ground is shared, while each gait has its own
// short answer in the body. The body curves below are damped pushes, so they pass through their way home instead
// of stopping at a row of pose markers.

import type { Gait } from "./ride.ts";

const DEG = Math.PI / 180;
const EVENT_END = 1300;
const MAX_BOUND = 60;
const BOUND_SHARE = 0.2;
/** Three shove shapes a foe can repeat. Body manner is selected separately from this size variation. */
const HIT_SHAPE = [0.94, 1.06, 1] as const;

const fraction = (n: number): number => n - Math.floor(n);
const clamp = (n: number, low: number, high: number): number => Math.max(low, Math.min(high, n));
const smooth = (u: number): number => {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
};

/** The ground push peaks after a short check and dies away like a damped spring. */
function springAt(u: number, distance: number, peak: number): number {
  if (u < 0) return 0;
  const x = u / peak;
  return distance * x * Math.exp(1 - x);
}

/** A second spring that starts after the first part of a see-saw has had time to land. */
function delayedSpring(u: number, after: number, distance: number, peak: number): number {
  return u <= after ? 0 : springAt(u - after, distance, peak);
}

/** A soft limit keeps a train of hits from making a foe stand at a hard clamp. */
function softBound(value: number, bound: number): number {
  if (value <= 0) return 0;
  const q = value / bound;
  return (bound * q) / (1 + q ** 4) ** 0.25;
}

/** A signed soft limit. It approaches the limit without making a hard corner in a long train of hits. */
function softTurn(value: number, positive: number, negative: number): number {
  return value >= 0 ? softBound(value, positive) : -softBound(-value, negative);
}

/** One hit's motion. The distance and body values are at a height of 200 and are scaled at read time. */
export type StumbleEvent = {
  readonly at: number;
  readonly distance: number;
  readonly peak: number;
  readonly gait: Gait;
  readonly depth: number;
  readonly freeze: number;
  /** Which of the three ways this gait answers. It comes from the foe and hit count, never randomness. */
  readonly manner?: 0 | 1 | 2;
  /** A fence is a rigid post on a long sleeper, despite sharing the trolley gait. */
  readonly post?: boolean;
};

/** What scenery adds to the shell's own movement for one frame. */
export type StumbleCarry = {
  readonly dx: number;
  readonly dy: number;
  readonly turn: number;
  readonly tall: number;
  readonly stride: number;
};

type Body = { readonly dy: number; readonly turn: number; readonly tall: number };

/** Bounds and foot span for one gait at height 200. dy up/down are magnitudes in screen pixels. */
type GaitBounds = {
  readonly turnUp: number;
  readonly turnDown: number;
  readonly dyUp: number;
  readonly dyDown: number;
  readonly span: number;
};

const GAIT_BOUNDS: Readonly<Record<Gait, GaitBounds>> = {
  wheels: { turnUp: 1.2, turnDown: 1.6, dyUp: 0, dyDown: 0, span: 0 },
  trolley: { turnUp: 10, turnDown: 10, dyUp: 14, dyDown: 14, span: 0.22 },
  hooves: { turnUp: 10, turnDown: 10, dyUp: 14, dyDown: 14, span: 0.27 },
  paws: { turnUp: 10, turnDown: 10, dyUp: 14, dyDown: 14, span: 0.34 },
  legs: { turnUp: 10, turnDown: 10, dyUp: 14, dyDown: 14, span: 0.34 },
  air: { turnUp: 12, turnDown: 12, dyUp: 18, dyDown: 36, span: 0 },
};

const BOAT_BOUNDS: GaitBounds = { turnUp: 2.5, turnDown: 2.5, dyUp: 5, dyDown: 5, span: 0 };
const FENCE_BOUNDS: GaitBounds = { turnUp: 2, turnDown: 2, dyUp: 0, dyDown: 0, span: 0.88 };

/** A signed soft limit for body height, with the screen's positive direction down. */
function softVertical(value: number, up: number, down: number): number {
  if (value === 0) return 0;
  const bound = value < 0 ? up : down;
  return bound <= 0 ? value : (value < 0 ? -softBound(-value, bound) : softBound(value, bound));
}

/** Whether this hit has a real leap whose dy must stay with the hit instead of following the summed turn. */
function leaps(gait: Gait, manner: 0 | 1 | 2, water: boolean): boolean {
  return water || gait === "air" || ((gait === "hooves" || gait === "paws" || gait === "legs") && manner === 2);
}

/** A machine sinks on its springs, checks nose-down, then rises and settles. Its wheels are corrected in bearing.ts. */
function machineBody(u: number, h: number, back: number, depth: number, manner: 0 | 1 | 2): Body {
  const d = depth;
  if (manner === 1) {
    // A lighter pitch has two small see-saws, front end first and rear end after it.
    const tall = 1 - 0.027 * d * Math.exp(-u / 72);
    const turn = back * (-1.45 * Math.exp(-u / 82) + 1.65 * springAt(u, 1, 145) - 1.35 * delayedSpring(u, 160, 1, 170)) * DEG * d;
    return { dy: 0, turn, tall: Math.max(0.968, tall) };
  }
  if (manner === 2) {
    // The heavy casting sinks deeper and more slowly, then comes back without springing past its height.
    const tall = 1 - 0.035 * d * Math.exp(-u / 145);
    const turn = back * (-1.1 * Math.exp(-u / 125) + 0.95 * springAt(u, 1, 245)) * DEG * d;
    return { dy: 0, turn, tall: Math.max(0.955, tall) };
  }
  const tall = 1 - 0.055 * d * Math.exp(-u / 52) + 0.016 * d * springAt(u, 1, 160);
  const turn = back * (-1.25 * Math.exp(-u / 90) + 1.55 * springAt(u, 1, 170) - 0.42 * delayedSpring(u, 190, 1, 210)) * DEG * d;
  return { dy: 0, turn, tall: Math.max(0.965, tall) };
}

/** A man rocks on his heels or toes while the car rolls under him, then catches his knees. */
function trolleyBody(u: number, h: number, back: number, depth: number, manner: 0 | 1 | 2): Body {
  if (manner === 1) {
    // Small backward check, then a clear pitch over his toes as the car is pulled away.
    const turn = back * (4.2 * Math.exp(-u / 125) - 7.2 * springAt(u, 1, 175) + 1.4 * springAt(u, 1, 430)) * DEG * depth;
    return { dy: 0, turn, tall: 1 };
  }
  if (manner === 2) {
    const tall = 1 - 0.07 * depth * Math.exp(-u / 115);
    // Knees give, then the pole swings once through upright instead of leaving him stiff.
    const turn = back * (6.1 * springAt(u, 1, 120) - 3.8 * delayedSpring(u, 150, 1, 180)) * DEG * depth;
    return { dy: 0, turn, tall: Math.max(0.93, tall) };
  }
  // Heels take the weight, and the long return never swings him over the other way.
  const turn = back * (10.2 * springAt(u, 1, 105) - 0.8 * springAt(u, 1, 410)) * DEG * depth;
  return { dy: 0, turn, tall: 1 };
}

/** The fence is a post on its sleeper. It leans a little and never bends or squashes. */
function fenceBody(u: number, back: number, depth: number): Body {
  const d = Math.min(1, depth);
  return { dy: 0, turn: back * 2 * springAt(u, 1, 150) * DEG * d, tall: 1 };
}

/** A horse answers through its hooves: rearing, ducking, or a short shy hop. */
function horseBody(u: number, h: number, back: number, depth: number, manner: 0 | 1 | 2): Body {
  if (manner === 1) {
    const d = clamp(depth, 0.95, 1);
    const turn = back * (-9.3 * springAt(u, 1, 110) + 1.6 * delayedSpring(u, 110, 1, 240)) * DEG * d;
    return { dy: 0, turn, tall: 1 };
  }
  if (manner === 2) {
    const turn = back * (2.8 * springAt(u, 1, 75) - 0.5 * springAt(u, 1, 260)) * DEG * depth;
    return { dy: -8 * depth * springAt(u, 1, 75), turn, tall: 1 };
  }
  const turn = back * (8.3 * springAt(u, 1, 115) - 1.2 * springAt(u, 1, 360)) * DEG * depth;
  return { dy: 0, turn, tall: 1 };
}

/** A dog or runner loses a forefoot, slips behind, or makes a short skip. */
function runnerBody(u: number, h: number, back: number, depth: number, manner: 0 | 1 | 2): Body {
  if (manner === 1) {
    const turn = back * (5.9 * Math.exp(-u / 125) - 2.4 * springAt(u, 1, 185)) * DEG * depth;
    const tall = 1 - 0.04 * depth * Math.exp(-u / 110);
    return { dy: 0, turn, tall: Math.max(0.96, tall) };
  }
  if (manner === 2) {
    const turn = back * (2.1 * Math.exp(-u / 85) - 0.9 * springAt(u, 1, 180)) * DEG * depth;
    return { dy: -12 * depth * springAt(u, 1, 82), turn, tall: 1 };
  }
  // The forefeet take the row while the chest dips and the rump rises behind them.
  const turn = back * (-8.8 * Math.exp(-u / 145) + 1.5 * springAt(u, 1, 205)) * DEG * depth;
  return { dy: 0, turn, tall: 1 };
}

/** A bird drops and rolls, is tossed up first, or rolls over the other wing. */
function birdBody(u: number, h: number, back: number, depth: number, manner: 0 | 1 | 2): Body {
  // A bird's drop stays within the requested 24–34 px range at a 200 px height.
  const d = clamp(depth, 0.95, 1);
  if (manner === 1) {
    // The middle bird rises first. Its fall starts after the upward beat, so it is above its old row at 60 ms.
    const dy = -0.08 * h * d * springAt(u, 1, 70) + 0.1 * h * d * delayedSpring(u, 100, 1, 220);
    const turn = back * (9.2 * springAt(u, 1, 90) - 8.6 * springAt(u, 1, 260)) * DEG * d;
    return { dy, turn, tall: 1 };
  }
  if (manner === 2) {
    const dy = 0.17 * h * d * springAt(u, 1, 170) - 0.055 * h * d * springAt(u, 1, 800);
    const turn = -back * (11 * springAt(u, 1, 165) - 1.5 * springAt(u, 1, 380)) * DEG * d;
    return { dy, turn, tall: 1 };
  }
  const dy = 0.17 * h * d * springAt(u, 1, 170) - 0.055 * h * d * springAt(u, 1, 800);
  const turn = back * (11 * springAt(u, 1, 165) - 1.5 * springAt(u, 1, 380)) * DEG * d;
  return { dy, turn, tall: 1 };
}

/** The Riverboat Queen heels over and rolls back over her water, with one slow bow dip. */
function boatBody(u: number, h: number, back: number, depth: number, manner: 0 | 1 | 2): Body {
  const sign = manner === 2 ? -1 : 1;
  const d = Math.min(1, depth);
  const q = clamp(u / 900, 0, 1);
  const dy = (manner === 1 ? 0.014 : 0.02) * h * d * Math.sin(Math.PI * q);
  const turn = back * sign * 3.4 * DEG * d * Math.sin(2 * Math.PI * q) * Math.exp(-u / 900);
  return { dy, turn, tall: 1 };
}

const bodyOf = (gait: Gait, water: boolean, post: boolean, u: number, h: number, back: 1 | -1, depth: number, manner: 0 | 1 | 2): Body => {
  if (water) return boatBody(u, h, back, depth, manner);
  if (post) return fenceBody(u, back, depth);
  switch (gait) {
    case "wheels": return machineBody(u, h, back, depth, manner);
    case "trolley": return trolleyBody(u, h, back, depth, manner);
    case "hooves": return horseBody(u, h, back, depth, manner);
    case "paws":
    case "legs": return runnerBody(u, h, back, depth, manner);
    case "air": return birdBody(u, h, back, depth, manner);
  }
};

const isRunner = (gait: Gait): boolean => gait === "paws" || gait === "legs" || gait === "hooves";

/** Hold the legs, then recover the lost 90 ms at one third faster until the ordinary clock catches up. */
function strideShift(u: number, freeze: number): number {
  if (u < 0 || u >= freeze * 4) return 0;
  if (u < freeze) return -u;
  return -freeze + (u - freeze) / 3;
}

/** The per-hit curve, kept pure so a film and a test see the same values. */
export function stumbleFor(events: readonly StumbleEvent[], t: number, baseStride: number, height: number, back: 1 | -1, water = false): StumbleCarry {
  let raw = 0;
  let dy = 0;
  let turn = 0;
  let hasGroundedBody = false;
  let tall = 1;
  let stride = baseStride;
  for (const event of events) {
    const u = t - event.at;
    if (u < 0 || u > EVENT_END) continue;
    raw += springAt(u, event.distance * (height / 200), event.peak);
    const body = bodyOf(event.gait, water, event.post === true, u, height, back, event.depth, event.manner ?? 0);
    dy += body.dy;
    turn += body.turn;
    if (!leaps(event.gait, event.manner ?? 0, water)) hasGroundedBody = true;
    tall += body.tall - 1;
    if (isRunner(event.gait)) stride += strideShift(u, event.freeze);
  }
  const turnRelative = turn * back;
  const bounds = water ? BOAT_BOUNDS : events.some((event) => event.post === true) ? FENCE_BOUNDS : GAIT_BOUNDS[events[0]!.gait];
  const turnBounded = softTurn(turnRelative, bounds.turnUp * DEG, bounds.turnDown * DEG) * back;
  // Grounded bodies share one foot correction. It follows the turn that is actually drawn,
  // so cancelling hits leave an upright foe on his row instead of adding old lifts together.
  if (hasGroundedBody && bounds.span > 0) dy -= Math.abs(Math.sin(turnBounded)) * bounds.span * height;
  dy = softVertical(dy, bounds.dyUp * (height / 200), bounds.dyDown * (height / 200));
  return { dx: softBound(raw, Math.min(MAX_BOUND, BOUND_SHARE * height)), dy, turn: turnBounded, tall: clamp(tall, 0.88, 1.04), stride };
}

/** Stores only short-lived hits. A new turn does not make the first hit smaller than the last turn's first hit. */
export class Stumbles {
  private readonly events = new Map<string, StumbleEvent[]>();
  private readonly count = new Map<string, number>();
  private readonly stopped = new Map<string, number>();

  hit(who: string, gait: Gait, height: number, salt: number, at: number, water = false, post = false): void {
    // A new scratch after a hard move starts from that move's settled body instead of reviving its old stumble.
    if (this.stopped.has(who)) {
      this.events.delete(who);
      this.stopped.delete(who);
    }
    const n = this.count.get(who) ?? 0;
    this.count.set(who, n + 1);
    const phase = n % 3;
    // Body manner is stable for a foe and advances on each hit. Multiplying by 1000 keeps neighbouring foes apart.
    let manner = (Math.floor(salt * 1000) + phase) % 3 as 0 | 1 | 2;
    // Hits that land in the same frame reserve different manners in call order. Salt still picks the first one,
    // and the reservation makes a row of alike foes visibly unlike even when their salts happen to collide.
    const occupied = new Set<number>();
    for (const events of this.events.values()) for (const event of events) if (event.at === at && event.gait === gait) occupied.add(event.manner ?? 0);
    for (let step = 0; step < 3 && occupied.has(manner); step += 1) manner = ((manner + 1) % 3) as 0 | 1 | 2;
    // The shove's size belongs to the foe. Later hits vary their timing and depth, so a run of hits still adds up.
    const variation = 0.8 + 0.4 * fraction(salt * 13.17);
    const timing = 0.82 + 0.36 * fraction(salt * 7.31 + phase * 0.37);
    const depth = 0.84 + 0.32 * fraction(salt * 5.19 + phase * 0.41);
    const pause = gait === "hooves" ? 110 : isRunner(gait) ? 90 : 0;
    const event: StumbleEvent = {
      at,
      distance: 25 * variation * HIT_SHAPE[phase]! * (water ? 0.78 : 1),
      peak: (gait === "trolley" ? 195 : gait === "air" ? 180 : 175) * timing,
      gait,
      depth,
      manner,
      post,
      freeze: pause === 0 ? 0 : pause * (0.8 + 0.4 * fraction(salt * 9.73 + phase * 0.23)),
    };
    const list = this.events.get(who) ?? [];
    list.push(event);
    this.events.set(who, list);
    this.stopped.delete(who);
  }

  at(who: string, t: number, baseStride: number, gait: Gait, height: number, back: 1 | -1, water = false): StumbleCarry {
    const old = this.events.get(who);
    if (old === undefined) return { dx: 0, dy: 0, turn: 0, tall: 1, stride: baseStride };
    // Hits are stored in time order. Drop the expired prefix in place so a frame does not make another array.
    let expired = 0;
    while (expired < old.length && t - old[expired]!.at > EVENT_END) expired += 1;
    if (expired > 0) old.splice(0, expired);
    if (old.length === 0) {
      this.clear(who);
      return { dx: 0, dy: 0, turn: 0, tall: 1, stride: baseStride };
    }
    const motion = stumbleFor(old, t, baseStride, height, back, water);
    const stopped = this.stopped.get(who);
    if (stopped === undefined) return motion;
    const fade = 1 - smooth((t - stopped) / 100);
    if (fade <= 0) {
      this.clear(who);
      return { dx: 0, dy: 0, turn: 0, tall: 1, stride: baseStride };
    }
    return {
      dx: motion.dx * fade,
      dy: motion.dy * fade,
      turn: motion.turn * fade,
      tall: 1 + (motion.tall - 1) * fade,
      stride: baseStride + (motion.stride - baseStride) * fade,
    };
  }

  /** A strike, boarding move or other hard move lets the scratch leave over roughly 100 ms. */
  stop(who: string, at: number): void {
    if (this.events.has(who)) this.stopped.set(who, at);
  }

  clear(who?: string): void {
    if (who === undefined) {
      this.events.clear();
      this.count.clear();
      this.stopped.clear();
      return;
    }
    this.events.delete(who);
    this.count.delete(who);
    this.stopped.delete(who);
  }
}

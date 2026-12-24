// A scratch makes a living foe lose a step. Its ground motion is a damped push. The body motion is named per gait,
// because a machine, a man and a dog do not give way in the same way.

import type { Gait } from "./ride.ts";

const DEG = Math.PI / 180;
const EVENT_END = 1300;
const MAX_BOUND = 60;
const BOUND_SHARE = 0.2;
/** The three small differences a foe repeats in a short run of hits. */
const HIT_SHAPE = [0.94, 1.06, 1] as const;

const fraction = (n: number): number => n - Math.floor(n);
const clamp = (n: number, low: number, high: number): number => Math.max(low, Math.min(high, n));
const smooth = (u: number): number => {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
};

/** A short table between the named moments of one gait's body movement. */
function tableAt(points: readonly (readonly [number, number])[], u: number, after = 0): number {
  if (u < points[0]![0]) return 0;
  if (u > points.at(-1)![0]) return after;
  for (let i = 1; i < points.length; i++) {
    const [to, value] = points[i]!;
    const [from, was] = points[i - 1]!;
    if (u <= to) return was + (value - was) * smooth((u - from) / (to - from));
  }
  return points.at(-1)![1];
}

/** The ground push peaks after a short check and dies away like a damped spring. */
function springAt(u: number, distance: number, peak: number): number {
  if (u < 0) return 0;
  const x = u / peak;
  return distance * x * Math.exp(1 - x);
}

/** A soft limit keeps a train of hits from making a foe stand at a hard clamp. */
function softBound(value: number, bound: number): number {
  if (value <= 0) return 0;
  const q = value / bound;
  return (bound * q) / (1 + q ** 4) ** 0.25;
}

/** One hit's motion. The `distance` and body values are at a height of 200 and are scaled at read time. */
export type StumbleEvent = {
  readonly at: number;
  readonly distance: number;
  readonly peak: number;
  readonly gait: Gait;
  readonly depth: number;
  readonly freeze: number;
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

/** A machine sinks, rises past its height, then settles. Its front wheel stays on the rail in bearing.ts. */
function machineBody(u: number, h: number, sign: number, depth: number): Body {
  const squat = tableAt([[0, 0.94], [45, 0.94], [125, 1.015], [245, 0.985], [410, 1.005], [560, 1]], u, 1);
  const tall = 1 + (squat - 1) * depth;
  const turn = tableAt([[0, 0], [45, 1.2], [130, 0.9], [220, -0.75], [360, 0.4], [540, 0]], u) * DEG * sign * depth;
  return { dy: 0, turn, tall };
}

/** A handcar man rocks first, then the car rolls under him and he catches himself. */
function trolleyBody(u: number, h: number, sign: number, depth: number): Body {
  const turn = tableAt([[0, 0], [80, 7.7], [150, 2], [225, -2.5], [370, 1], [540, 0]], u) * DEG * sign * depth;
  const knees = tableAt([[0, 1], [85, 0.985], [180, 0.96], [300, 0.985], [470, 1]], u, 1);
  const tall = 1 + (knees - 1) * depth;
  return { dy: 0, turn, tall };
}

/** A rider's horse shies up in front and comes down into its gallop. */
function horseBody(u: number, h: number, sign: number, depth: number): Body {
  const turn = tableAt([[0, 0], [55, 8], [120, 8.5], [210, 3], [380, 0]], u) * DEG * sign * depth;
  return { dy: 0, turn, tall: 1 };
}

/** A dog or runner misses with its forefoot. The turn, rather than a foot shift, lowers its chest. */
function runnerBody(u: number, h: number, sign: number, depth: number): Body {
  const turn = tableAt([[0, 0], [80, -8.6], [170, -6.8], [300, 0], [500, 0]], u) * DEG * sign * depth;
  return { dy: 0, turn, tall: 1 };
}

/** A bird drops for two beats, rolls over one wing, then climbs a little above its old height. */
function birdBody(u: number, h: number, sign: number, depth: number): Body {
  const dy = tableAt([[0, 0], [85, 0.145 * h * depth], [190, 0.15 * h * depth], [315, -0.018 * h * depth], [470, 0]], u);
  const turn = tableAt([[0, 0], [80, 10], [175, 9], [300, 0], [470, 0]], u) * DEG * sign * depth;
  return { dy, turn, tall: 1 };
}

/** The Riverboat Queen heels over once and rolls back over the water for about a second. */
function boatBody(u: number, h: number, sign: number, depth: number): Body {
  const dy = tableAt([[0, 0], [180, 0.018 * h * depth], [330, 0], [900, 0]], u);
  const turn = tableAt([[0, 0], [150, 2.5], [390, 1.2], [650, -1.4], [900, 0]], u) * DEG * sign * depth;
  return { dy, turn, tall: 1 };
}

const bodyOf = (gait: Gait, water: boolean, u: number, h: number, sign: number, depth: number): Body => {
  if (water) return boatBody(u, h, sign, depth);
  switch (gait) {
    case "wheels": return machineBody(u, h, sign, depth);
    case "trolley": return trolleyBody(u, h, sign, depth);
    case "hooves": return horseBody(u, h, sign, depth);
    case "paws":
    case "legs": return runnerBody(u, h, sign, depth);
    case "air": return birdBody(u, h, sign, depth);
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
  let tall = 1;
  let stride = baseStride;
  for (const event of events) {
    const u = t - event.at;
    if (u < 0 || u > EVENT_END) continue;
    raw += springAt(u, event.distance * (height / 200), event.peak);
    const body = bodyOf(event.gait, water, u, height, back, event.depth);
    dy += body.dy;
    turn += body.turn;
    tall += body.tall - 1;
    if (isRunner(event.gait)) stride += strideShift(u, event.freeze);
  }
  return { dx: softBound(raw, Math.min(MAX_BOUND, BOUND_SHARE * height)), dy, turn, tall: clamp(tall, 0.88, 1.04), stride };
}

/** Stores only short-lived hits. A new turn does not make the first hit smaller than the last turn's first hit. */
export class Stumbles {
  private readonly events = new Map<string, StumbleEvent[]>();
  private readonly count = new Map<string, number>();
  private readonly stopped = new Map<string, number>();

  hit(who: string, gait: Gait, height: number, salt: number, at: number, water = false): void {
    // A new scratch after a hard move starts from that move's settled body instead of reviving its old stumble.
    if (this.stopped.has(who)) {
      this.events.delete(who);
      this.stopped.delete(who);
    }
    const n = this.count.get(who) ?? 0;
    this.count.set(who, n + 1);
    const phase = n % 3;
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

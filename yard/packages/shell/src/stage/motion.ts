// Keyframed values on the stage's clock (SPEC §8.1): every move on the stage is
// a Channel, a number that tweens from wherever it is to a target, and every
// pose is a Steps value that cuts. Segments may be scheduled ahead of time, so
// a wind-up can queue its lunge to land exactly when the hit's cue starts. A
// new segment replaces every segment that starts at or after it, so the latest
// beat always wins and a skip can clear a whole queue at once.

export type Ease = (u: number) => number;

export const ease = {
  linear: (u: number) => u,
  /** Fast start, soft landing: pull-backs, returns, slides. */
  out: (u: number) => 1 - (1 - u) ** 3,
  /** Fast start, a long gentle landing that keeps moving to its end: a recovery drawn out to the next blow. */
  soft: (u: number) => 1 - (1 - u) ** 2,
  /** Slow start, hard landing: the lunge that ends in a hit. */
  in: (u: number) => u ** 3,
  /** From rest, faster and faster at one rate: down, as a thing falls. */
  gains: (u: number) => u * u,
  /** Gathers pace over its first third and goes on at that pace: a figure the ground carries off. */
  falls: (u: number) => (u < 0.35 ? (u * u) / (0.35 * 1.65) : (2 * u - 0.35) / 1.65),
  inOut: (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  /** Slow at both ends and never faster than 1.5 times its mean: a figure coming home with its drawing's blend. */
  smooth: (u: number) => u * u * (3 - 2 * u),
  /** Along the ground on wheels: off a landing, a push in the first third, and in without a stop. */
  rides: (u: number) => u - 0.06 * Math.sin(2 * Math.PI * u),
  /** A small overshoot for things that slam into place (SPEC §9.6 --ease-snap). */
  snap: (u: number) => {
    const c = 1.7;
    return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2;
  },
} as const satisfies Record<string, Ease>;

/**
 * A walk in `n` strides: each stride starts from a planted foot, is fastest in the air and lands still, so a figure
 * moved by it goes in steps, never at an even glide (the join's look, defect 1: a striker walked home 300 to 520 px at
 * one pace, feet planted, and read as sliding backwards). Pair it with a walk's bob of the same period (rig.ts
 * `walkBob`), which is off the floor mid-stride and down at each landing.
 */
export function strides(n: number): Ease {
  const k = Math.max(1, Math.round(n));
  return (u) => {
    if (u >= 1) return 1;
    const x = Math.max(0, u) * k;
    const i = Math.floor(x);
    return (i + ease.smooth(x - i)) / k;
  };
}

/** From a pace it has already, at one rate from there: `pace` is that pace over its mean, below 0 for one still going the other way. */
const from = (pace: number): Ease => (u) => pace * u + (1 - pace) * u * u;

type Seg = { readonly t0: number; readonly t1: number; readonly from: number; readonly to: number; readonly ease: Ease };

export class Channel {
  private segs: Seg[] = [];
  private readonly rest: number;

  constructor(rest = 0) {
    this.rest = rest;
  }

  /** The value at time `t`. */
  at(t: number): number {
    let v = this.rest;
    for (const s of this.segs) {
      if (s.t0 > t) break;
      if (t >= s.t1) v = s.to;
      else v = s.from + (s.to - s.from) * s.ease((t - s.t0) / (s.t1 - s.t0));
    }
    return v;
  }

  /** Where the channel ends once every queued segment has run. */
  final(): number {
    return this.segs.length === 0 ? this.rest : this.segs[this.segs.length - 1]!.to;
  }

  /** Tweens from the value at `t0` to `to` over `ms`. Drops every segment that starts at or after `t0`. */
  to(t0: number, ms: number, to: number, e: Ease = ease.out): this {
    const from = this.at(t0);
    this.segs = this.segs.filter((s) => s.t0 < t0);
    this.segs.push({ t0, t1: t0 + Math.max(0, ms), from, to, ease: e });
    return this;
  }

  /**
   * On from the move under way, as fast as it goes at `t0` and at one rate from there, to `to` in `ms`: a thing in the
   * air comes down out of the throw it is on. From `at` where it is told, and from rest where it is there already.
   */
  onward(t0: number, ms: number, to: number, at = this.at(t0)): this {
    const pace = this.at(t0) - this.at(t0 - 1), far = to - at;
    return this.set(t0, at).to(t0, ms, to, Math.abs(far) < 1e-3 ? ease.linear : from((pace * ms) / far));
  }

  /**
   * Moves where the move under way ends to `v`, keeping its timing (with nothing under way, lands there): a target that
   * shifts by a hair mid-move goes on to it. Restarting an eased slide on every such shift crept a row along for
   * seconds (motion look, defect 10).
   */
  retarget(v: number): void {
    const last = this.segs[this.segs.length - 1];
    if (last === undefined) this.place(v);
    else this.segs[this.segs.length - 1] = { ...last, to: v };
  }

  /** Forgets segments that no time from `now` on can see: every one before the last that has started. */
  prune(now: number): void {
    let last = -1;
    for (let i = 0; i < this.segs.length && this.segs[i]!.t0 <= now; i++) last = i;
    if (last > 0) this.segs.splice(0, last);
  }

  /** Jumps to `v` at `t0`. */
  set(t0: number, v: number): this {
    return this.to(t0, 0, v);
  }

  /** Whether nothing moves from `t` on. */
  still(t: number): boolean {
    const last = this.segs[this.segs.length - 1];
    return last === undefined || last.t1 <= t;
  }

  /** When its last queued segment ends, or -Infinity with none. */
  endsAt(): number {
    return this.segs[this.segs.length - 1]?.t1 ?? Number.NEGATIVE_INFINITY;
  }

  /** Back to rest with nothing queued: a snap. */
  reset(): void {
    this.segs = [];
  }

  /**
   * Every value it passes through, mapped: a new size carries a move under way with the layout, to the same end in the
   * new picture (director.ts `relayout`). Times are kept.
   */
  map(fn: (v: number) => number): void {
    if (this.segs.length === 0) {
      if (fn(this.rest) !== this.rest) this.place(fn(this.rest));
      return;
    }
    this.segs = this.segs.map((s) => ({ ...s, from: fn(s.from), to: fn(s.to) }));
  }

  /** Moves as another does from here on, at its times, every value of it mapped: what a figure had of its way out is its way to its place. */
  takes(other: Channel, fn: (v: number) => number): void {
    this.segs = other.segs.map((s) => ({ ...s, from: fn(s.from), to: fn(s.to) }));
  }

  /** Lands at `v` with nothing queued (a slot's new place after a snap). */
  place(v: number): void {
    this.segs = [{ t0: Number.NEGATIVE_INFINITY, t1: Number.NEGATIVE_INFINITY, from: v, to: v, ease: ease.linear }];
  }
}

/**
 * A value that cuts from one step to the next: a pose, a fill. A pose's cut may name a blend: how long the new drawing
 * takes to come from where the one before had its head to its own (rig.ts `sample`'s `from`).
 */
export class Steps<T> {
  private steps: { readonly t: number; readonly v: T; readonly blend?: number }[] = [];
  private readonly rest: T;

  constructor(rest: T) {
    this.rest = rest;
  }

  at(t: number): T {
    let v = this.rest;
    for (const s of this.steps) {
      if (s.t > t) break;
      v = s.v;
    }
    return v;
  }

  final(): T {
    return this.steps.length === 0 ? this.rest : this.steps[this.steps.length - 1]!.v;
  }

  /**
   * Cuts to `v` at `t`, blended over `blend` ms when named. Drops every step at or after `t`. A cut to what already
   * shows from `t` on, with nothing after it, changes nothing: an act's end cutting its figure to rest again 80 ms
   * after its blow's return began made the return start over from rest, so the head jumped the rest of the way in a
   * frame.
   */
  cut(t: number, v: T, blend?: number): this {
    const last = this.steps[this.steps.length - 1];
    if (last !== undefined && last.t <= t && last.v === v) return this;
    this.steps = this.steps.filter((s) => s.t < t);
    this.steps.push(blend === undefined ? { t, v } : { t, v, blend });
    return this;
  }

  /** Forgets steps that no time from `now` on can see, keeping the one before the step showing (`cutAt` reads it). */
  prune(now: number): void {
    let last = -1;
    for (let i = 0; i < this.steps.length && this.steps[i]!.t <= now; i++) last = i;
    if (last > 1) this.steps.splice(0, last - 1);
  }

  /** The cut that shows at `t`: when it came, the value before it and its blend; null before the first. */
  cutAt(t: number): { readonly t: number; readonly from: T; readonly blend?: number } | null {
    let i = -1;
    for (let j = 0; j < this.steps.length && this.steps[j]!.t <= t; j++) i = j;
    if (i < 0) return null;
    const s = this.steps[i]!;
    const from = i === 0 ? this.rest : this.steps[i - 1]!.v;
    return s.blend === undefined ? { t: s.t, from } : { t: s.t, from, blend: s.blend };
  }

  /** When the last queued cut's blend ends (its time with none), or -Infinity. */
  settledAt(): number {
    const s = this.steps[this.steps.length - 1];
    return s === undefined ? Number.NEGATIVE_INFINITY : s.t + (s.blend ?? 0);
  }

  /** Stands at `v` with nothing queued: a snap, or a figure placed in a pose. */
  place(v: T): void {
    this.steps = [{ t: Number.NEGATIVE_INFINITY, v }];
  }

  /** The time of the last queued cut, or -Infinity. */
  lastAt(): number {
    return this.steps.length === 0 ? Number.NEGATIVE_INFINITY : this.steps[this.steps.length - 1]!.t;
  }

  reset(): void {
    this.steps = [];
  }
}

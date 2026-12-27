// A round tape: what is written past its end is written at its start, and every noise on it comes round with it, so a loop
// has no seam. Everything here is worked out number by number, in the page as in node, from a seed: the same sound each
// time, no file, no recording.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Rng } from "../../../packages/shell/src/audio/synth.ts";
import { hashString, mulberry32 } from "../../../packages/shell/src/audio/synth.ts";

export const TAU = 2 * Math.PI;
export type Stroke = Float32Array<ArrayBuffer>;
export type Sides = readonly [left: Stroke, right: Stroke];
/** One of a struck thing's own tones: Hz, how long it rings to -60 dB (s), how loud. */
export type Mode = readonly [hz: number, ring: number, amp: number];
/** Points of a line, [when, how much], straight between them. */
export type Line = readonly (readonly [at: number, is: number])[];

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp = (x: number, low = 0, high = 1): number => Math.max(low, Math.min(high, x));
export const smooth = (t: number): number => { const x = clamp(t); return x * x * (3 - 2 * x); };
export const gain = (dB: number): number => 10 ** (dB / 20);
export const note = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Where a line stands at `t`. */
export function on(line: Line, t: number): number {
  let i = 0;
  while (i < line.length && line[i]![0] <= t) i++;
  if (i === 0) return line[0]![1];
  if (i === line.length) return line[i - 1]![1];
  const [[a, x], [b, y]] = [line[i - 1]!, line[i]!];
  return x + ((y - x) * (t - a)) / (b - a);
}

/** Chance, from a name. */
export class Dice {
  readonly rng: Rng;
  constructor(name: string) { this.rng = mulberry32(hashString(name)); }
  between(a: number, b: number): number { return a + this.rng() * (b - a); }
  /** `x` moved by up to `part` of itself either way. */
  vary(x: number, part: number): number { return x * (1 + (this.rng() * 2 - 1) * part); }
  pick<T>(all: readonly T[]): T { return all[Math.floor(this.rng() * all.length)]!; }
  chance(p: number): boolean { return this.rng() < p; }
}

/** A filter with two poles that may move at every sample (trapezoidal state variable). `low`, `band` and `high` are what the last sample gave. */
export class Filter {
  low = 0; band = 0; high = 0;
  private a = 0; private b = 0; private g = 0; private k = 1; private m = 0;
  readonly rate: number;
  constructor(rate: number, hz = 1000, q = 0.707) { this.rate = rate; this.to(hz, q); }
  to(hz: number, q?: number): this {
    this.g = Math.tan((Math.PI * Math.min(this.rate * 0.46, Math.max(8, hz))) / this.rate);
    if (q !== undefined) this.k = 1 / q;
    this.m = 1 / (1 + this.g * (this.g + this.k));
    return this;
  }
  put(x: number): this {
    const v = (this.a + this.g * (x - this.b)) * this.m, u = this.b + this.g * v;
    this.a = 2 * v - this.a; this.b = 2 * u - this.b;
    // `band` peaks at 1 whatever its q.
    this.band = v * this.k; this.low = u; this.high = x - this.k * v - u;
    return this;
  }
}

/** White noise that comes round after `n` samples: whoever reads it at `i` reads the same at `i + n`. */
export function hissing(n: number, name: string): Stroke {
  const out = new Float32Array(n);
  let x = hashString(name) | 1;
  for (let i = 0; i < n; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; out[i] = x / 2147483648; }
  return out;
}

/** A wander between 0 and 1 that comes round whole in `round` seconds; `period`: about how long one sway of it is. */
export function wander(d: Dice, period: number, round: number): (t: number) => number {
  const p = [d.rng(), d.rng(), d.rng(), d.rng()], each = [1, 1.618, 2.618, 0.44].map((k) => Math.max(1, Math.round((k * round) / period)) / round), amp = [0.45, 0.25, 0.12, 0.18];
  return (t) => { let s = 0; for (let i = 0; i < 4; i++) s += amp[i]! * Math.sin(TAU * (t * each[i]! + p[i]!)); return 0.5 + 0.5 * s; };
}

/** Short sounds, in one channel, written once and laid down many times. */
export class Hand extends Dice {
  readonly rate: number;
  constructor(name: string, rate: number) { super(name); this.rate = rate; }
  stroke(seconds: number): Stroke { return new Float32Array(Math.ceil(seconds * this.rate)); }

  /** Something struck: its tones start at once and die each in its own time. */
  struck(s: Stroke, at: number, modes: readonly Mode[], soft = 0.0008): Stroke {
    const from = Math.round(at * this.rate), rise = Math.max(1, Math.round(soft * this.rate));
    for (const [hz, ring, amp] of modes) {
      if (hz > this.rate * 0.46) continue;
      const a = Math.exp(-6.908 / (ring * this.rate)), w = (TAU * hz) / this.rate, c = 2 * a * Math.cos(w), d = a * a;
      let y1 = 0, y2 = -Math.sin(w) / a;
      const end = Math.min(s.length, from + Math.ceil(ring * this.rate * 1.15));
      for (let i = Math.max(0, from); i < end; i++) {
        s[i]! += amp * y1 * Math.min(1, (i - from) / rise);
        const y = c * y1 - d * y2; y2 = y1; y1 = y;
      }
    }
    return s;
  }

  /** A breath of noise in a band that may move: up in `rise` seconds, gone in `fall` to -60 dB. `kind`: which side of the filter. */
  burst(s: Stroke, o: { readonly at: number; readonly rise: number; readonly fall: number; readonly hz: number; readonly to?: number; readonly q: number; readonly amp: number; readonly kind?: "low" | "band" | "high" }): Stroke {
    const from = Math.round(o.at * this.rate), end = Math.min(s.length, from + Math.ceil((o.rise + o.fall) * this.rate));
    const rise = Math.max(1, o.rise * this.rate), die = Math.exp(-6.908 / (o.fall * this.rate)), f = new Filter(this.rate, o.hz, o.q), kind = o.kind ?? "band";
    const lift = kind === "band" ? Math.sqrt((this.rate / 2 / o.hz) * o.q) * 0.7 : 1;
    let env = 1;
    for (let i = from; i < end; i++) {
      if (o.to !== undefined && ((i - from) & 31) === 0) f.to(o.hz * (o.to / o.hz) ** ((i - from) / (end - from)));
      const v = f.put(this.rng() * 2 - 1)[kind], up = i - from < rise ? (i - from) / rise : (env *= die);
      if (i >= 0) s[i]! += v * lift * o.amp * up;
    }
    return s;
  }

  /** Noise in a band that follows lines: where the band is, how loud. */
  breath(s: Stroke, from: number, to: number, hz: (t: number) => number, q: number, amp: (t: number) => number, kind: "low" | "band" | "high" = "band"): Stroke {
    const f = new Filter(this.rate, 1000, q), a = Math.max(0, Math.round(from * this.rate)), b = Math.min(s.length, Math.round(to * this.rate));
    let lift = 1, g = 0;
    for (let i = a; i < b; i++) {
      if (((i - a) & 31) === 0) { const t = i / this.rate, h = hz(t); f.to(h); lift = kind === "band" ? Math.sqrt((this.rate / 2 / h) * q) * 0.7 : 1; g = amp(t); }
      s[i]! += f.put(this.rng() * 2 - 1)[kind] * lift * g;
    }
    return s;
  }

  /** A tone whose pitch and loudness are asked for as it goes. `shape` bends the sine: 0 is one, more is brighter. */
  tone(s: Stroke, from: number, to: number, hz: (t: number) => number, amp: (t: number) => number, shape = 0): Stroke {
    const a = Math.max(0, Math.round(from * this.rate)), b = Math.min(s.length, Math.round(to * this.rate));
    let p = 0, w = 0, g = 0, step = 0;
    for (let i = a; i < b; i++) {
      if (((i - a) & 15) === 0) { const t = i / this.rate; w = hz(t) / this.rate; const next = amp(t + 16 / this.rate); if (i === a) g = amp(t); step = (next - g) / 16; }
      p += w; g += step;
      const x = Math.sin(TAU * p);
      s[i]! += g * (shape === 0 ? x : Math.sin(TAU * p + shape * x));
    }
    return s;
  }

  /** Pressed together until it thickens: what a small speaker still plays of something low. */
  press(s: Stroke, drive: number): Stroke {
    const top = Math.tanh(drive);
    for (let i = 0; i < s.length; i++) s[i] = Math.tanh(s[i]! * drive) / top;
    return s;
  }
  /** Through a filter, all of it. */
  through(s: Stroke, kind: "low" | "band" | "high", hz: number, q = 0.707): Stroke {
    const f = new Filter(this.rate, hz, q);
    for (let i = 0; i < s.length; i++) s[i] = f.put(s[i]!)[kind];
    return s;
  }
}

/** The round tape itself, two channels of it. */
export class Loop extends Hand {
  readonly n: number;
  readonly seconds: number;
  readonly l: Stroke;
  readonly r: Stroke;
  constructor(name: string, seconds: number, rate: number) {
    super(name, rate);
    this.n = Math.round(seconds * rate);
    this.seconds = this.n / rate;
    this.l = new Float32Array(this.n); this.r = new Float32Array(this.n);
  }
  get sides(): Sides { return [this.l, this.r]; }

  /** Lays a stroke down at `at` seconds, at `loud`, from `pan` (-1 left, 1 right), played `speed` times as fast; round the end if it must. */
  lay(s: Stroke, at: number, loud: number, pan = 0, speed = 1): void {
    const from = Math.round(at * this.rate), long = Math.floor((s.length - 1) / speed), angle = ((pan + 1) * Math.PI) / 4;
    const [a, b] = [Math.cos(angle) * Math.SQRT2 * loud, Math.sin(angle) * Math.SQRT2 * loud], { l, r, n } = this;
    let j = ((from % n) + n) % n;
    for (let i = 0; i < long; i++) {
      const x = i * speed, k = x | 0, v = s[k]! + (s[k + 1]! - s[k]!) * (x - k);
      l[j]! += v * a; r[j]! += v * b;
      if (++j === n) j = 0;
    }
  }

  /** Air all the way round: noise in a band round `hz(t)`, `amp(t)` loud. Each side has its own, `wide` of it. A breath after each second, so a page can draw between two. */
  *air(o: { readonly name: string; readonly hz: (t: number) => number; readonly q: number; readonly amp: (t: number) => number; readonly wide: number; readonly kind?: "low" | "band" | "high" }): Generator<void> {
    const { l, r, n, rate } = this, kind = o.kind ?? "band", x = hissing(n, o.name), y = hissing(n, `${o.name}.r`), f = new Filter(rate, 1000, o.q), g = new Filter(rate, 1000, o.q), pre = Math.round(0.25 * rate), STEP = 64;
    let was = o.amp(((n - pre) % n) / rate);
    for (let i = -pre; i < n; i += STEP) {
      const t = ((i + n) % n) / rate, hz = Math.min(rate * 0.45, Math.max(20, o.hz(t))), next = o.amp((((i + STEP + n) % n) / rate)), lift = kind === "band" ? Math.sqrt((rate / 2 / hz) * o.q) * 0.7 : 1;
      f.to(hz); g.to(hz);
      const stop = Math.min(n, i + STEP);
      for (let j = i; j < stop; j++) {
        const at = j < 0 ? j + n : j, loud = (was + ((next - was) * (j - i)) / STEP) * lift, a = x[at]!, b = a + (y[at]! - a) * o.wide;
        const u = f.put(a)[kind], v = g.put(b)[kind];
        if (j >= 0) { l[j]! += u * loud; r[j]! += v * loud; }
      }
      was = next;
      if (((i + pre) / STEP) % 400 === 0) yield;
    }
  }
}

/** What a place gives back: eight echoes that feed each other, darker each time round. `sides` in, the room alone out; round, for a loop. */
export function* room(from: Sides, rate: number, o: { readonly long: number; readonly bright: number; readonly size?: number; readonly round?: boolean }): Generator<void, Sides> {
  const [x, y] = from, n = x.length, size = o.size ?? 1, lines = [0.0297, 0.0371, 0.0411, 0.0437, 0.0503, 0.0571, 0.0617, 0.0689].map((s) => new Float32Array(Math.max(2, Math.round(s * size * rate))));
  const lose = lines.map((z) => 0.001 ** (z.length / rate / o.long)), dark = 1 - Math.exp((-TAU * o.bright) / rate), kept = new Float64Array(8), out = new Float64Array(8), at = new Int32Array(8), L = new Float32Array(n), R = new Float32Array(n);
  const pre = o.round === true ? Math.min(n, Math.round(o.long * rate)) : 0;
  for (let i = -pre; i < n; i++) {
    let sum = 0;
    for (let k = 0; k < 8; k++) { out[k] = lines[k]![at[k]!]!; sum += out[k]!; }
    const j = i < 0 ? i + n : i, a = x[j]!, b = y[j]!;
    for (let k = 0; k < 8; k++) {
      const back = (out[k]! - sum * 0.25) * lose[k]!;
      kept[k]! += dark * (back - kept[k]!);
      lines[k]![at[k]!] = kept[k]! + (k % 2 === 0 ? a : b) * 0.5;
      at[k] = (at[k]! + 1) % lines[k]!.length;
    }
    if (i >= 0) { L[i] = (out[0]! - out[2]! + out[4]! - out[6]!) * 0.7; R[i] = (out[1]! - out[3]! + out[5]! - out[7]!) * 0.7; }
    if ((i & 32767) === 0) yield;
  }
  return [L, R];
}

/** All of a drawing at once: for node, and for what is short. */
export function whole<T>(g: Generator<void, T>): T { let s = g.next(); while (s.done !== true) s = g.next(); return s.value; }

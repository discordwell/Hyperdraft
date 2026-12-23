// The instrument the beds are written on (beds.ts is the list, scores.ts the music): two channels of tape at 24 kHz and a
// few voices that write on them, each sample worked out here. Nothing is recorded and nothing is fetched. Only the build
// runs it (build.ts), so it may take its time: a minute of tape in a few seconds.
//
// Everything written can also be sent to `room`, the sea's own echo: seven seconds long, its highs gone in one. What is
// near is dry; what is far is heard by its echo alone. Seeded by the bed's name, a bed comes out the same every time.

import type { Rng } from "../../../packages/client/tools/audio/synth.ts";
import { hashString, mulberry32 } from "../../../packages/client/tools/audio/synth.ts";
import { TAPE_RATE } from "./beds.ts";

/** Gains, pitches and filters move every this many samples; a gain goes in a line between. */
const STEP = 32;
const TAU = 2 * Math.PI;

const TABLE = 4096;
const SINE = Float32Array.from({ length: TABLE + 1 }, (_, i) => Math.sin((TAU * i) / TABLE));
/** The sine of a phase in turns. */
function sin1(phase: number): number {
  const x = (phase - Math.floor(phase)) * TABLE;
  const i = x | 0;
  return SINE[i]! + (SINE[i + 1]! - SINE[i]!) * (x - i);
}

export type Place = {
  /** -1 left to 1 right. */
  readonly pan?: number;
  /** How much is heard as it is, and how much goes to the room. */
  readonly dry?: number;
  readonly send?: number;
};
type Span = { readonly at: number; readonly dur: number; readonly amp: number };
/** A partial: its multiple of the note, and its part of the sound. */
export type Partial1 = readonly [number, number];

/** From 0 up to 1 in `rise` seconds and back to 0 in the last `fall`, both rounded. */
const shape = (t: number, dur: number, rise: number, fall: number): number => {
  const a = t < rise ? 0.5 - 0.5 * Math.cos((Math.PI * t) / rise) : 1;
  const b = t > dur - fall ? 0.5 - 0.5 * Math.cos((Math.PI * Math.max(0, dur - t)) / fall) : 1;
  return a * b;
};

export class Tape {
  readonly seconds: number;
  /** How long it runs on past them for what still rings, s. */
  readonly rings: number;
  readonly rng: Rng;
  private readonly n: number;
  private readonly l: Float32Array;
  private readonly r: Float32Array;
  private readonly sl: Float32Array;
  private readonly sr: Float32Array;
  private white = 0x9e3779b9;

  constructor(name: string, seconds: number, rings = 0) {
    this.seconds = seconds;
    this.rings = rings;
    this.n = Math.round((seconds + rings) * TAPE_RATE);
    this.rng = mulberry32(hashString(name));
    [this.l, this.r, this.sl, this.sr] = [0, 1, 2, 3].map(() => new Float32Array(this.n)) as [Float32Array, Float32Array, Float32Array, Float32Array];
    this.white ^= hashString(name);
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }
  pick<T>(xs: readonly T[]): T {
    return xs[Math.floor(this.rng() * xs.length)]!;
  }

  /** A slow wander between 0 and 1 that does not come round within a bed: three sines of unlike length. */
  wander(period: number): (t: number) => number {
    const p = [this.rng(), this.rng(), this.rng()];
    return (t) => 0.5 + (Math.sin(TAU * (t / period + p[0]!)) * 0.5 + Math.sin(TAU * ((t * 1.618) / period + p[1]!)) * 0.3 + Math.sin(TAU * ((t * 0.383) / period + p[2]!)) * 0.2) * 0.5;
  }

  /** Writes `sample()` over a span, its gain set every step by `gain(t)`, `step(t)` called before each for what else moves. */
  private write(at: number, dur: number, place: Place, gain: (t: number) => number, step: (t: number) => void, sample: () => number): void {
    const first = Math.max(0, Math.round(at * TAPE_RATE));
    const end = Math.min(this.n, Math.round((at + dur) * TAPE_RATE));
    const angle = ((Math.max(-1, Math.min(1, place.pan ?? 0)) + 1) * Math.PI) / 4;
    const left = Math.cos(angle) * Math.SQRT2;
    const right = Math.sin(angle) * Math.SQRT2;
    const dry = place.dry ?? 1;
    const send = place.send ?? 0.4;
    let g = gain(0);
    for (let i = first; i < end; i += STEP) {
      const t = i / TAPE_RATE - at;
      step(t);
      const g1 = gain(t + STEP / TAPE_RATE);
      const d = (g1 - g) / STEP;
      const to = Math.min(end, i + STEP);
      for (let j = i; j < to; j++) {
        const v = sample() * g;
        g += d;
        this.l[j]! += v * left * dry;
        this.r[j]! += v * right * dry;
        this.sl[j]! += v * left * send;
        this.sr[j]! += v * right * send;
      }
      g = g1;
    }
  }

  private noise1(): number {
    let x = this.white;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.white = x;
    return x / 2147483648;
  }

  /**
   * A held note. `to`: where it glides. `cut`: a soft ceiling in Hz over its partials, which may move with the part of the
   * note that has passed. `sway`: a vibrato. `alive`: how far each partial comes and goes by itself, 0 to 1. `shake`: a
   * tremolo.
   */
  tone(o: Span & Place & {
    readonly f: number; readonly to?: number; readonly rise: number; readonly fall: number; readonly partials: readonly Partial1[];
    readonly cut?: (u: number) => number; readonly sway?: { readonly rate: number; readonly cents: number }; readonly alive?: number; readonly shake?: { readonly rate: number; readonly depth: number };
  }): void {
    const n = o.partials.length;
    const phase = Float64Array.from({ length: n }, () => this.rng());
    const inc = new Float64Array(n);
    const amp = new Float64Array(n);
    const life = o.partials.map(() => [this.between(0.03, 0.12), this.rng()] as const);
    const alive = o.alive ?? 0;
    const start = this.rng();
    this.write(o.at, o.dur, o, (t) => o.amp * shape(t, o.dur, o.rise, o.fall) * (o.shake === undefined ? 1 : 1 - o.shake.depth * (0.5 + 0.5 * sin1(o.shake.rate * t + start))), (t) => {
      const u = Math.min(1, Math.max(0, t / o.dur));
      const bend = o.sway === undefined ? 0 : (o.sway.cents / 1200) * sin1(o.sway.rate * t + start);
      const f = o.f * (o.to === undefined ? 1 : (o.to / o.f) ** u) * 2 ** bend;
      const cut = o.cut?.(u);
      for (let k = 0; k < n; k++) {
        const [m, a] = o.partials[k]!;
        const hz = f * m;
        inc[k] = hz / TAPE_RATE;
        amp[k] = hz > 10_500 ? 0 : a * (cut === undefined ? 1 : 1 / (1 + (hz / cut) ** 4)) * (1 - alive * (0.5 + 0.5 * sin1(life[k]![0] * t + life[k]![1])));
      }
    }, () => {
      let v = 0;
      for (let k = 0; k < n; k++) {
        phase[k]! += inc[k]!;
        v += amp[k]! * sin1(phase[k]!);
      }
      return v;
    });
  }

  /** Water: noise in a band round `centre(t)`, as wide as `q` is small and dark above it, its gain `amp` shaped by `swell(t)`. */
  water(o: Span & Place & { readonly rise: number; readonly fall: number; readonly q: number; readonly centre: (t: number) => number; readonly swell?: (t: number) => number }): void {
    let a = 0;
    let b = 0;
    let c = 0;
    let d = 0;
    let g = 0;
    let dark = 0;
    let lift = 1;
    const k = 1 / o.q;
    this.write(o.at, o.dur, o, (t) => o.amp * shape(t, o.dur, o.rise, o.fall) * (o.swell?.(t) ?? 1), (t) => {
      const f = Math.min(9000, Math.max(20, o.centre(t)));
      g = Math.tan((Math.PI * f) / TAPE_RATE);
      dark = 1 - Math.exp((-TAU * Math.min(9000, f * 2.2)) / TAPE_RATE);
      lift = Math.min(40, Math.sqrt((TAPE_RATE / 2 / f) * o.q));
    }, () => {
      const v = this.noise1();
      const v1 = (a + g * (v - b)) / (1 + g * (g + k));
      const v2 = b + g * v1;
      a = 2 * v1 - a;
      b = 2 * v2 - b;
      c += dark * (v1 * k * lift - c);
      d += dark * (c - d);
      return d;
    });
  }

  /** Something struck or a bubble's ring: partials that start at once and die, each in its own time; `bend`: where the pitch ends, by the time it is gone. */
  struck(o: { readonly at: number; readonly amp: number; readonly f: number; readonly ring: number; readonly partials: readonly (readonly [number, number, number])[]; readonly bend?: number; readonly soft?: number } & Place): void {
    for (const [m, a, part] of o.partials) {
      const ring = o.ring * part;
      const f = o.f * m;
      if (f > 10_500) continue;
      let phase = 0;
      let inc = 0;
      const soft = o.soft ?? 0.002;
      this.write(o.at, ring * 1.15, o, (t) => (t <= 0 ? 0 : o.amp * a * Math.min(1, t / soft) * Math.exp((-6.9 * t) / ring) * Math.min(1, Math.max(0, (ring * 1.15 - t) / 0.01))), (t) => (inc = (f * (o.bend === undefined ? 1 : o.bend ** Math.min(1, t / ring))) / TAPE_RATE), () => sin1((phase += inc)));
    }
  }

  /** The finished tape, interleaved: the dry and the room's answer, the bottom nobody can play cut, and both ends brought to nothing. */
  finish(o: { readonly wet: number; readonly open: number; readonly close: number }): Float32Array {
    const wet = this.room();
    const out = new Float32Array(this.n * 2);
    for (const [c, dry, back] of [[0, this.l, wet[0]], [1, this.r, wet[1]]] as const) {
      let x1 = 0;
      let y1 = 0;
      let y2 = 0;
      let x2 = 0;
      const a = Math.exp((-TAU * 32) / TAPE_RATE);
      for (let i = 0; i < this.n; i++) {
        const x = dry[i]! + back[i]! * o.wet;
        const y = a * (y1 + x - x1);
        x1 = x;
        y1 = y;
        const z = a * (y2 + y - x2);
        x2 = y;
        y2 = z;
        out[i * 2 + c] = z * shape(i / TAPE_RATE, this.seconds + this.rings, o.open, o.close);
      }
    }
    return out;
  }

  /** What went to the room, as the room gives it back: each side's send heard on both, sooner and louder on its own. */
  private room(): readonly [Float32Array, Float32Array] {
    const secs = 7;
    const m = Math.round(secs * TAPE_RATE);
    const near = new Float32Array(m);
    const far = new Float32Array(m);
    for (const [ir, late, level] of [[near, 0.018, 1], [far, 0.041, 0.62]] as const) {
      const bands: readonly (readonly [number, number, number])[] = [[180, 7.2, 0.9], [520, 5.2, 0.7], [1400, 2.6, 0.5], [3800, 1.1, 0.35]];
      for (const [f, t60, gain] of bands) {
        let lo = 0;
        let hi = 0;
        const a = 1 - Math.exp((-TAU * f * 1.6) / TAPE_RATE);
        const b = 1 - Math.exp((-TAU * f * 0.55) / TAPE_RATE);
        const lift = Math.sqrt(TAPE_RATE / 2 / f);
        for (let i = Math.round(late * TAPE_RATE); i < m; i++) {
          const v = this.rng() * 2 - 1;
          lo += a * (v - lo);
          hi += b * (lo - hi);
          const t = i / TAPE_RATE;
          ir[i]! += (lo - hi) * lift * gain * level * Math.exp((-6.9 * t) / t60) * Math.min(1, (t - late) / 0.05);
        }
      }
      let power = 0;
      for (const v of ir) power += v * v;
      const g = level / Math.sqrt(power);
      for (let i = 0; i < m; i++) ir[i]! *= g;
    }
    const left = new Float32Array(this.n);
    const right = new Float32Array(this.n);
    convolve(this.sl, near, far, left, right);
    convolve(this.sr, far, near, left, right);
    return [left, right];
  }
}

/** Adds `x` through two echoes at once, `a` into `la` and `b` into `lb`: one complex transform holds the pair. */
function convolve(x: Float32Array, a: Float32Array, b: Float32Array, la: Float32Array, lb: Float32Array): void {
  let size = 1;
  while (size < a.length * 2) size <<= 1;
  const hop = size - a.length;
  const hr = new Float64Array(size);
  const hi = new Float64Array(size);
  hr.set(a);
  hi.set(b);
  const turn = twiddles(size);
  fft(hr, hi, turn, false);
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  for (let from = 0; from < x.length; from += hop) {
    re.fill(0);
    im.fill(0);
    re.set(x.subarray(from, Math.min(x.length, from + hop)));
    fft(re, im, turn, false);
    for (let i = 0; i < size; i++) {
      const r = re[i]! * hr[i]! - im[i]! * hi[i]!;
      im[i] = re[i]! * hi[i]! + im[i]! * hr[i]!;
      re[i] = r;
    }
    fft(re, im, turn, true);
    const n = Math.min(size, x.length - from);
    for (let i = 0; i < n; i++) {
      la[from + i]! += re[i]!;
      lb[from + i]! += im[i]!;
    }
  }
}

function twiddles(n: number): readonly [Float64Array, Float64Array] {
  const c = new Float64Array(n / 2);
  const s = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i++) {
    c[i] = Math.cos((TAU * i) / n);
    s[i] = Math.sin((TAU * i) / n);
  }
  return [c, s];
}

/** The Fourier transform of a power of two of samples, in place; `back`, its inverse. */
function fft(re: Float64Array, im: Float64Array, [c, s]: readonly [Float64Array, Float64Array], back: boolean): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  const sign = back ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const skip = n / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < half; k++) {
        const wr = c[k * skip]!;
        const wi = sign * s[k * skip]!;
        const p = i + k;
        const q = p + half;
        const xr = re[q]! * wr - im[q]! * wi;
        const xi = re[q]! * wi + im[q]! * wr;
        re[q] = re[p]! - xr;
        im[q] = im[p]! - xi;
        re[p]! += xr;
        im[p]! += xi;
      }
  }
  if (back)
    for (let i = 0; i < n; i++) {
      re[i]! /= n;
      im[i]! /= n;
    }
}

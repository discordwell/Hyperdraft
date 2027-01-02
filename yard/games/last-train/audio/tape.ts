// Two channels of tape, and what can be written on them sample by sample: things struck, breath and steam, air. The page
// writes the train's own rolling on it (roll.ts), a slice at a time. Nothing here needs the browser's audio, so it comes
// out the same everywhere.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Rng } from "../../../packages/shell/src/audio/synth.ts";
import { hashString, mulberry32 } from "../../../packages/shell/src/audio/synth.ts";

const TAU = 2 * Math.PI;

/** Where a thing stands: -1 left to 1 right. */
export type Place = { readonly pan?: number };

/** One of a struck thing's modes: Hz, how long it rings to -60 dB (s), how loud. */
export type Mode = readonly [hz: number, ring: number, amp: number];

/** A short sound in one channel, written once and laid down many times. */
export type Stroke = Float32Array;

export class Tape {
  readonly rate: number;
  readonly rng: Rng;
  readonly l: Float32Array;
  readonly r: Float32Array;

  constructor(name: string, seconds: number, rate: number) {
    this.rate = rate;
    this.rng = mulberry32(hashString(name));
    const n = Math.ceil(seconds * rate);
    this.l = new Float32Array(n);
    this.r = new Float32Array(n);
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }

  /** `x` moved by up to `part` of itself either way. */
  vary(x: number, part: number): number {
    return x * (1 + (this.rng() * 2 - 1) * part);
  }

  /** Lays a stroke down at `at` seconds, at `gain`, played `speed` times as fast. */
  lay(s: Stroke, at: number, gain: number, place: Place = {}, speed = 1): void {
    const from = Math.round(at * this.rate);
    const long = Math.min(Math.floor((s.length - 1) / speed), this.l.length - from);
    const angle = (((place.pan ?? 0) + 1) * Math.PI) / 4;
    const [left, right] = [Math.cos(angle) * Math.SQRT2 * gain, Math.sin(angle) * Math.SQRT2 * gain];
    for (let i = Math.max(0, -from); i < long; i++) {
      const x = i * speed;
      const k = x | 0;
      const v = s[k]! + (s[k + 1]! - s[k]!) * (x - k);
      const j = from + i;
      this.l[j]! += v * left;
      this.r[j]! += v * right;
    }
  }

  // ---- strokes --------------------------------------------------------------------------------------------------------

  stroke(seconds: number): Stroke {
    return new Float32Array(Math.ceil(seconds * this.rate));
  }

  /** Something struck, into a stroke: its modes start at once and die each in its own time. */
  struck(s: Stroke, at: number, modes: readonly Mode[], soft = 0.0008): Stroke {
    const from = Math.round(at * this.rate);
    for (const [hz, ring, amp] of modes) {
      if (hz > this.rate * 0.46) continue;
      const a = Math.exp(-6.908 / (ring * this.rate));
      const [c, d] = [2 * a * Math.cos((TAU * hz) / this.rate), a * a];
      // A damped sine by its own recurrence: two multiplications a sample.
      let y1 = 0;
      let y2 = -Math.sin((TAU * hz) / this.rate) / a;
      const rise = Math.max(1, Math.round(soft * this.rate));
      const end = Math.min(s.length, from + Math.ceil(ring * this.rate * 1.1));
      for (let i = from; i < end; i++) {
        s[i]! += amp * y1 * Math.min(1, (i - from) / rise);
        const y = c * y1 - d * y2;
        y2 = y1;
        y1 = y;
      }
    }
    return s;
  }

  /** A burst of noise in a band that may move: up in `rise` seconds, then gone in `fall` to -60 dB. */
  burst(s: Stroke, o: { readonly at: number; readonly rise: number; readonly fall: number; readonly hz: number; readonly to?: number; readonly q: number; readonly amp: number }): Stroke {
    const from = Math.round(o.at * this.rate);
    const end = Math.min(s.length, from + Math.ceil((o.rise + o.fall) * this.rate));
    const [rise, die] = [Math.max(1, o.rise * this.rate), Math.exp(-6.908 / (o.fall * this.rate))];
    let [a, b, g, env] = [0, 0, 0, 1];
    const lift = Math.sqrt((this.rate / 2 / o.hz) * o.q) * 0.5;
    const k = 1 / o.q;
    for (let i = from; i < end; i++) {
      if ((i - from) % 32 === 0) g = Math.tan((Math.PI * Math.min(this.rate * 0.45, o.hz * ((o.to ?? o.hz) / o.hz) ** ((i - from) / (end - from)))) / this.rate);
      const v = this.rng() * 2 - 1;
      const v1 = (a + g * (v - b)) / (1 + g * (g + k));
      const v2 = b + g * v1;
      a = 2 * v1 - a;
      b = 2 * v2 - b;
      const up = i - from < rise ? (i - from) / rise : (env *= die);
      s[i]! += v1 * k * lift * o.amp * up;
    }
    return s;
  }

  /** The strokes pressed together until they thicken: what a small speaker still plays of something low. */
  press(s: Stroke, drive: number): Stroke {
    const top = Math.tanh(drive);
    for (let i = 0; i < s.length; i++) s[i] = Math.tanh(s[i]! * drive) / top;
    return s;
  }

  // ---- what goes on and on ----------------------------------------------------------------------------------------------

  /**
   * Air all the way through, from `from` to `to` (s): noise in a band round `hz(t)`, `amp(t)` loud. Each side has its own
   * noise, `wide` of it (0: the same in both). Asked every 1/100 s for where the band and the level are. It stops for
   * breath after each second written, so a page can draw between two of them.
   */
  *air(o: { readonly from: number; readonly to: number; readonly hz: (t: number) => number; readonly q: number; readonly amp: (t: number) => number; readonly wide: number }): Generator<void> {
    const { l, r, rate } = this;
    const [first, end] = [Math.round(o.from * rate), Math.min(l.length, Math.round(o.to * rate))];
    const step = Math.round(rate / 100);
    const k = 1 / o.q;
    let [a1, a2, b1, b2] = [0, 0, 0, 0];
    let x = (this.rng() * 4294967295) | 1;
    let level = o.amp(o.from);
    for (let i = first; i < end; i += step) {
      const t = i / rate;
      const hz = Math.min(rate * 0.45, Math.max(20, o.hz(t)));
      const g = Math.tan((Math.PI * hz) / rate);
      const m = 1 / (1 + g * (g + k));
      const lift = Math.sqrt((rate / 2 / hz) * o.q) * 0.5 * k;
      const next = o.amp(t + step / rate);
      const stop = Math.min(end, i + step);
      const slope = (next - level) / step;
      for (let j = i; j < stop; j++) {
        // xorshift: two million numbers a minute, so the seeded stream above only starts it.
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        const a = x / 2147483648;
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        const b = a + (x / 2147483648 - a) * o.wide;
        const v = (a1 + g * (a - a2)) * m;
        const u = a2 + g * v;
        a1 = 2 * v - a1;
        a2 = 2 * u - a2;
        const w = (b1 + g * (b - b2)) * m;
        const z = b2 + g * w;
        b1 = 2 * w - b1;
        b2 = 2 * z - b2;
        l[j]! += v * lift * level;
        r[j]! += w * lift * level;
        level += slope;
      }
      level = next;
      if ((i - first) % (step * 100) === 0) yield;
    }
  }

  /** A slow wander between 0 and 1 that comes round only after a very long time. `round`: it comes round whole in so many seconds, for a loop. */
  wander(period: number, round?: number): (t: number) => number {
    const p = [this.rng(), this.rng(), this.rng(), this.rng()];
    const each = [1, 0.618, 0.382, 2.3].map((k) => (round === undefined ? k / period : Math.max(1, Math.round((k * round) / period)) / round));
    return (t) => 0.5 + 0.5 * (0.45 * Math.sin(TAU * (t * each[0]! + p[0]!)) + 0.25 * Math.sin(TAU * (t * each[1]! + p[1]!)) + 0.18 * Math.sin(TAU * (t * each[2]! + p[2]!)) + 0.12 * Math.sin(TAU * (t * each[3]! + p[3]!)));
  }
}

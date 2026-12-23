// Two channels of tape, and what can be written on them sample by sample: things struck, breath and steam, a bowed string,
// a plucked one, an old piano, a bell. The page writes the train's own rolling on it (roll.ts), a slice at a time; the
// build writes the music (score.ts, build.ts). Nothing here needs the browser's audio, so both come out the same everywhere.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Rng } from "../../../packages/shell/src/audio/synth.ts";
import { hashString, mulberry32 } from "../../../packages/shell/src/audio/synth.ts";

const TAU = 2 * Math.PI;

/** Where a thing stands: -1 left to 1 right, and how much of it goes to the room (Tape.room). */
export type Place = { readonly pan?: number; readonly send?: number };

/** One of a struck thing's modes: Hz, how long it rings to -60 dB (s), how loud. */
export type Mode = readonly [hz: number, ring: number, amp: number];

/** A short sound in one channel, written once and laid down many times. */
export type Stroke = Float32Array;

export class Tape {
  readonly rate: number;
  readonly rng: Rng;
  readonly l: Float32Array;
  readonly r: Float32Array;
  /** What is sent to the room. */
  readonly sl: Float32Array;
  readonly sr: Float32Array;

  constructor(name: string, seconds: number, rate: number, room = true) {
    this.rate = rate;
    this.rng = mulberry32(hashString(name));
    const n = Math.ceil(seconds * rate);
    this.l = new Float32Array(n);
    this.r = new Float32Array(n);
    this.sl = new Float32Array(room ? n : 0);
    this.sr = new Float32Array(room ? n : 0);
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
    const [left, right, send] = [Math.cos(angle) * Math.SQRT2 * gain, Math.sin(angle) * Math.SQRT2 * gain, this.sl.length === 0 ? 0 : (place.send ?? 0)];
    for (let i = Math.max(0, -from); i < long; i++) {
      const x = i * speed;
      const k = x | 0;
      const v = s[k]! + (s[k + 1]! - s[k]!) * (x - k);
      const j = from + i;
      this.l[j]! += v * left;
      this.r[j]! += v * right;
      if (send === 0) continue;
      this.sl[j]! += v * left * send;
      this.sr[j]! += v * right * send;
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

  // ---- instruments, for the music --------------------------------------------------------------------------------------

  /**
   * One bowed string, into a stroke: a saw wave through the box of the instrument, whose bow bites (`bite`, s), leans in
   * and lets go (`off`, s), brighter the harder it leans. `shake`: a tremolo so many times a second.
   */
  bowed(o: { readonly hz: number; readonly long: number; readonly bite: number; readonly off: number; readonly bright: number; readonly shake?: number; readonly dies?: number; readonly to?: number }): Stroke {
    const s = this.stroke(o.long + o.off + 0.05);
    const { rate } = this;
    let phase = this.rng();
    const [sway, start] = [this.between(4.6, 5.8), this.rng()];
    let low = 0;
    let lower = 0;
    let grit = 0;
    // The box: what a cello's belly gives back, each a resonance of its own.
    const box = ([[118, 5, 0.5], [232, 6, 0.8], [415, 5, 0.75], [690, 4, 0.5], [1180, 3, 0.42], [2350, 2.2, 0.3]] as const).map(([hz, q, amp]) => ({ g: Math.tan((Math.PI * this.vary(hz, 0.03)) / rate), k: 1 / q, amp, a: 0, b: 0 }));
    for (let i = 0; i < s.length; i++) {
      const t = i / rate;
      const up = Math.min(1, t / o.bite);
      const down = t < o.long ? 1 : Math.max(0, 1 - (t - o.long) / o.off);
      let lean = up * up * (3 - 2 * up) * down * down * (o.dies === undefined ? 1 : Math.exp(-t / o.dies));
      if (o.shake !== undefined) lean *= 0.62 + 0.38 * Math.sin(TAU * (o.shake * t + start)) ** 2;
      const hz = o.hz * (o.to === undefined ? 1 : (o.to / o.hz) ** Math.min(1, t / o.long)) * (1 + 0.0032 * Math.min(1, t / 0.5) * Math.sin(TAU * (sway * t + start)));
      const d = hz / rate;
      phase += d;
      if (phase >= 1) phase -= 1;
      // A saw with its corner rounded off (polyBLEP): nothing folds back.
      let saw = 2 * phase - 1;
      if (phase < d) saw -= 2 * (phase / d) - (phase / d) ** 2 - 1;
      else if (phase > 1 - d) saw -= ((phase - 1) / d) ** 2 + 2 * ((phase - 1) / d) + 1;
      grit += 0.3 * (this.rng() * 2 - 1 - grit);
      const x = saw + grit * 0.16;
      const cut = 1 - Math.exp((-TAU * Math.min(rate * 0.4, hz * 2 + o.bright * (0.25 + 0.75 * lean))) / rate);
      low += cut * (x - low);
      lower += cut * (low - lower);
      let v = lower * 0.34;
      for (const b of box) {
        const w = (b.a + b.g * (lower - b.b)) / (1 + b.g * (b.g + b.k));
        const z = b.b + b.g * w;
        b.a = 2 * w - b.a;
        b.b = 2 * z - b.b;
        v += w * b.k * b.amp;
      }
      s[i] = v * lean;
    }
    return s;
  }

  /** Several of them on one note, none quite in tune with the next. */
  section(players: number, o: Parameters<Tape["bowed"]>[0]): Stroke {
    let all: Stroke | null = null;
    for (let i = 0; i < players; i++) {
      const cents = (i - (players - 1) / 2) * (11 / players) + this.between(-2.5, 2.5);
      const k = 2 ** (cents / 1200);
      const one = this.bowed({ ...o, hz: o.hz * k, ...(o.to === undefined ? {} : { to: o.to * k }), bite: o.bite * this.between(0.8, 1.3) });
      if (all === null) all = one;
      else for (let j = 0, late = Math.round(this.between(0, 0.012) * this.rate); j + late < one.length && j + late < all.length; j++) all[j + late]! += one[j]!;
    }
    for (let i = 0; i < all!.length; i++) all![i]! /= Math.sqrt(players);
    return all!;
  }

  /** A gut string of an upright bass, plucked: a burst that goes round and round the string, duller each time. */
  plucked(hz: number, long: number, dull: number): Stroke {
    const s = this.stroke(long);
    const n = this.rate / hz - 0.5;
    const size = Math.ceil(n) + 2;
    const line = new Float32Array(size);
    let soft = 0;
    for (let i = 0; i < size; i++) line[i] = soft += dull * (this.rng() * 2 - 1 - soft);
    const lose = 0.001 ** (1 / (hz * long * 0.8));
    let [at, was] = [0, 0];
    for (let i = 0; i < s.length; i++) {
      const back = (at - n + 2 * size) % size;
      const k = Math.floor(back);
      const v = line[k]! + (line[(k + 1) % size]! - line[k]!) * (back - k);
      line[at] = lose * 0.5 * (v + was);
      was = v;
      s[i] = v * Math.min(1, (s.length - i) / (0.03 * this.rate));
      at = (at + 1) % size;
    }
    return s;
  }

  /** The saloon's piano, long untuned: two strings a note that beat against each other, the high partials sharp and soon gone. */
  piano(hz: number, long: number, bright: number): Stroke {
    const s = this.stroke(long);
    const modes: Mode[] = [];
    for (const off of [1, 2 ** (this.between(5, 9) / 1200)])
      for (let k = 1; k <= 14 && hz * k < this.rate * 0.42; k++) modes.push([hz * off * k * Math.sqrt(1 + 0.00055 * k * k), long * k ** -0.65, 0.3 * k ** -(1.9 - bright)]);
    this.struck(s, 0, modes, 0.0015);
    this.burst(s, { at: 0, rise: 0.001, fall: 0.05, hz: 900, to: 300, q: 0.9, amp: 0.1 });
    return s;
  }

  /** A bell hung over a yard: its hum an octave under the note, a minor third in it. */
  bell(hz: number, long: number): Stroke {
    const s = this.struck(this.stroke(long), 0, ([[0.5, 1, 0.5], [1, 0.8, 0.7], [1.19, 0.62, 0.5], [1.5, 0.5, 0.26], [2, 0.42, 0.5], [2.52, 0.24, 0.22], [2.99, 0.2, 0.2], [4.1, 0.12, 0.16], [5.4, 0.08, 0.1]] as const).map(([k, ring, amp]) => [hz * k * this.vary(1, 0.0015), long * ring, amp] as const), 0.003);
    return this.burst(s, { at: 0, rise: 0.0008, fall: 0.03, hz: 2300, q: 0.9, amp: 0.25 });
  }

  /**
   * What was sent to the room, as it gives it back: eight echoes that feed each other, darker each time round, gone in
   * `long` seconds.
   */
  room(o: { readonly long: number; readonly bright: number; readonly wet: number }): void {
    const lines = [0.0297, 0.0371, 0.0411, 0.0437, 0.0503, 0.0571, 0.0617, 0.0689].map((s) => new Float32Array(Math.round(s * this.rate)));
    const lose = lines.map((x) => 0.001 ** (x.length / this.rate / o.long));
    const dark = 1 - Math.exp((-TAU * o.bright) / this.rate);
    const kept = new Float64Array(8);
    const out = new Float64Array(8);
    const at = new Int32Array(8);
    const near = Math.round(0.021 * this.rate);
    for (let i = 0; i < this.l.length; i++) {
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        out[k] = lines[k]![at[k]!]!;
        sum += out[k]!;
      }
      const [a, b] = [i < near ? 0 : this.sl[i - near]!, i < near ? 0 : this.sr[i - near]!];
      for (let k = 0; k < 8; k++) {
        // Each hears all the others (Householder): the echoes thicken at once.
        const back = (out[k]! - sum * 0.25) * lose[k]!;
        kept[k]! += dark * (back - kept[k]!);
        lines[k]![at[k]!] = kept[k]! + (k % 2 === 0 ? a : b) * 0.5;
        at[k] = (at[k]! + 1) % lines[k]!.length;
      }
      this.l[i]! += o.wet * (out[0]! - out[2]! + out[4]! - out[6]!) * 0.7;
      this.r[i]! += o.wet * (out[1]! - out[3]! + out[5]! - out[7]!) * 0.7;
    }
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

// What the sounds are made of: plate, horn, chitin, wet flesh, chalk, leaf litter, wings. A sound is worked out sample
// by sample from a seed, so the page and render.ts make the same one. No recording, no file, and nothing here rings: a
// thing struck is a few parts that die in hundredths of a second, as horn and shell do.

import type { Rng } from "../../../../packages/shell/src/audio/synth.ts";
import { mulberry32, takeSeed } from "../../../../packages/shell/src/audio/synth.ts";
import type { AudioSound, SoundBus } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "./mix.ts";

export const RATE = 48_000;
const TAU = 2 * Math.PI;
export const db = (x: number): number => 10 ** (x / 20);

/** One way a thing shakes: its pitch, how long until it is gone (60 dB), how loud. */
export type Mode = { readonly f: number; readonly t: number; readonly a: number };
export type Body = readonly Mode[];

const made = (f: number, parts: readonly number[], t: number, damp: number, tilt: number): Body => parts.map((r) => ({ f: f * r, t: t * r ** -damp, a: r ** -tilt }));
/** Grown plate over a body: many parts that belong to no chord, gone at once. */
export const plate = (f: number, t = 0.06): Body => made(f, [1, 1.58, 2.24, 2.87, 3.76, 4.9, 6.3], t, 0.8, 0.5);
/** A solid piece of horn, a claw's tip, a jaw. */
export const horn = (f: number, t = 0.035): Body => made(f, [1, 2.71, 5.15, 7.9], t, 0.6, 0.7);
/** A carapace with nobody in it: the air inside answers under the plate. */
export const hollow = (f: number, t = 0.17): Body => [{ f, t, a: 1 }, { f: f * 1.87, t: t * 0.65, a: 0.85 }, { f: f * 2.9, t: t * 0.45, a: 0.7 }, ...plate(f * 4.3, t * 0.32).map((m) => ({ ...m, a: m.a * 0.7 }))];
/** Beech, a pole, a door. */
export const timber = (f: number, t = 0.1): Body => made(f, [1, 2.05, 2.91, 4.3, 5.8], t, 0.9, 0.8);
/** Packed chalk and earth. */
export const ground = (f = 95): Body => [{ f, t: 0.09, a: 1 }, { f: f * 1.7, t: 0.05, a: 0.5 }, { f: f * 3.1, t: 0.025, a: 0.25 }];

/** A filter whose pitch may move at every sample (Zavalishin's). */
export class Filter {
  low = 0;
  band = 0;
  high = 0;
  private a = 0;
  private b = 0;
  private readonly rate: number;
  constructor(rate: number) {
    this.rate = rate;
  }
  step(x: number, f: number, q: number): void {
    const g = Math.tan((Math.PI * Math.min(f, this.rate * 0.45)) / this.rate);
    const k = 1 / q;
    const a1 = 1 / (1 + g * (g + k));
    const v3 = x - this.b;
    const v1 = a1 * this.a + g * a1 * v3;
    const v2 = this.b + g * a1 * this.a + g * g * a1 * v3;
    this.a = 2 * v1 - this.a;
    this.b = 2 * v2 - this.b;
    this.low = v2;
    this.band = v1 * k;
    this.high = x - k * v1 - v2;
  }
}

/** From `a` to `b` as `u` goes from 0 to 1, by equal ratios. */
export const glide = (a: number, b: number, u: number): number => a * (b / a) ** Math.min(1, Math.max(0, u));
/** Up over the first `rise` of it, down over the last `fall` of it, both rounded. */
export const swell = (u: number, rise: number, fall: number): number => {
  if (u <= 0 || u >= 1) return 0;
  const g = Math.min(1, u / rise, (1 - u) / fall);
  return g * g * (3 - 2 * g);
};

type Span = readonly [number, number];

export class Take {
  readonly x: Float32Array;
  readonly rng: Rng;
  readonly rate: number;

  constructor(seconds: number, seed: number, rate = RATE) {
    this.x = new Float32Array(Math.ceil(seconds * rate));
    this.rng = mulberry32(seed);
    this.rate = rate;
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }
  vary(x: number, frac: number): number {
    return x * (1 + (this.rng() * 2 - 1) * frac);
  }
  private noise(): number {
    return this.rng() * 2 - 1;
  }
  private at(seconds: number): number {
    return Math.max(0, Math.round(seconds * this.rate));
  }

  /** Pushes `e` into a body from `at` on, and lets it shake out. */
  ring(e: Float32Array, at: number, body: Body, peak = 1): void {
    const { x, rate } = this;
    const from = this.at(at);
    for (const { f, t, a } of body) {
      if (f > rate * 0.42) continue;
      const w = (TAU * f) / rate;
      const r = Math.exp(-6.9 / (t * rate));
      const k = 2 * r * Math.cos(w);
      const rr = r * r;
      const g = a * peak * Math.sin(w);
      const n = Math.min(x.length - from, e.length + Math.ceil(t * rate));
      let y1 = 0;
      let y2 = 0;
      for (let i = 0; i < n; i++) {
        const y = k * y1 - rr * y2 + (i < e.length ? e[i]! : 0);
        y2 = y1;
        y1 = y;
        x[from + i]! += g * y;
      }
    }
  }

  /** One thing meets another. `soft`: how long they touch, s: a point 0.0002, a fist 0.004. `rough`: how uneven it is. */
  strike(at: number, body: Body, peak = 1, soft = 0.0006, rough = 0.3): void {
    const n = Math.max(2, Math.ceil(soft * this.rate));
    const e = new Float32Array(n);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const s = Math.sin((Math.PI * (i + 0.5)) / n);
      e[i] = s * (1 - rough + rough * 1.6 * this.noise());
      sum += s;
    }
    for (let i = 0; i < n; i++) e[i]! /= sum;
    this.ring(e, at, body.map((m) => ({ f: this.vary(m.f, 0.025), t: m.t, a: this.vary(m.a, 0.2) })), peak);
  }

  /**
   * Shell giving way: one sharp break, the small breaks it sets off running out over `spread`, and what is under it
   * giving. `f`: the size of the piece, the lower the bigger. `bits`: how many small ones. `give`: how much body it has.
   */
  crack(at: number, o: { readonly f: number; readonly bits?: number; readonly spread?: number; readonly peak?: number; readonly give?: number }): void {
    const { f, bits = 6, spread = 0.09, peak = 1, give = 0.5 } = o;
    const parts: Mode[] = Array.from({ length: 8 }, (_, i) => ({ f: f * (0.8 + i * this.between(0.45, 0.75)), t: this.between(0.012, 0.03) * (900 / f) ** 0.4, a: this.between(0.5, 1) / (1 + i * 0.28) }));
    this.strike(at, parts, peak, 0.00025, 0.6);
    this.strike(at + 0.0011, parts, 0.5 * peak, 0.0004, 0.8);
    if (give > 0) this.strike(at, [{ f: f * 0.24, t: 0.055, a: 1 }, { f: f * 0.43, t: 0.035, a: 0.6 }], peak * give, 0.002, 0.2);
    for (let i = 0; i < bits; i++) {
      const u = ((i + this.rng()) / bits) ** 1.7;
      const small = f * this.between(1.3, 3.4);
      this.strike(at + 0.004 + spread * u, [{ f: small, t: 0.011, a: 1 }, { f: small * 1.71, t: 0.008, a: 0.7 }, { f: small * 2.6, t: 0.005, a: 0.4 }], peak * 0.55 * (1 - 0.75 * u) * this.between(0.35, 1), 0.0002, 0.7);
    }
  }

  /**
   * Two dry things that stick and slip: a joint, a plate under load, a claw opening. `slips`: how many a second, first
   * and last: at forty it is a creak, at two hundred a groan.
   */
  creak(at: number, dur: number, o: { readonly slips: Span; readonly body: Body; readonly peak?: number; readonly rise?: number; readonly fall?: number; readonly loose?: number }): void {
    const { slips, body, peak = 1, rise = 0.25, fall = 0.35, loose = 0.14 } = o;
    const e = new Float32Array(Math.ceil(dur * this.rate));
    for (let t = 0; t < dur; ) {
      const u = t / dur;
      const i = Math.floor(t * this.rate);
      const a = swell(Math.max(0.002, u), rise, fall) * this.between(0.45, 1);
      for (let k = 0; k < 9 && i + k < e.length; k++) e[i + k]! += a * Math.exp(-k / 2.5) * (k === 0 ? 1 : 0.6 * this.noise());
      t += this.vary(1 / glide(slips[0], slips[1], u), loose);
    }
    this.ring(e, at, body, peak);
  }

  /** Air or a rubbed surface: noise in a band that may move, `shape` over its length (0 to 1). */
  band(at: number, dur: number, o: { readonly f: Span; readonly q?: number; readonly peak?: number; readonly shape?: (u: number) => number; readonly type?: "low" | "band" | "high"; readonly rough?: number }): void {
    const { f, q = 1, peak = 1, shape = (u) => swell(u, 0.15, 0.6), type = "band", rough = 0 } = o;
    const filter = new Filter(this.rate);
    const from = this.at(at);
    const n = Math.min(this.x.length - from, Math.ceil(dur * this.rate));
    let shake = 1;
    let to = 1;
    for (let i = 0; i < n; i++) {
      if (rough > 0) {
        if (i % 160 === 0) to = 1 - rough * this.rng();
        shake += (to - shake) * 0.012;
      }
      filter.step(this.noise(), glide(f[0], f[1], i / n), q);
      this.x[from + i]! += filter[type] * shape(i / n) * peak * shake;
    }
  }

  /** One bubble: a small round note that rises as it closes. The big ones are low and last. */
  bubble(at: number, f: number, peak: number, rise = 1.6): void {
    const from = this.at(at);
    const t = Math.min(0.09, 14 / f);
    const n = Math.min(this.x.length - from, Math.ceil(t * 1.6 * this.rate));
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / this.rate;
      ph += (TAU * f * (1 + ((rise - 1) * s) / t)) / this.rate;
      this.x[from + i]! += peak * Math.sin(ph) * Math.exp((-5 * s) / t) * Math.min(1, s / 0.0012);
    }
  }

  /** Flesh out of a tight place, or a foot of it across something: suction in a mouth that moves, and bubbles. */
  wet(at: number, dur: number, o: { readonly f: Span; readonly peak?: number; readonly bubbles?: number; readonly shape?: (u: number) => number }): void {
    const { f, peak = 1, bubbles = 10, shape = (u) => swell(u, 0.2, 0.3) } = o;
    const [one, two] = [new Filter(this.rate), new Filter(this.rate)];
    const from = this.at(at);
    const n = Math.min(this.x.length - from, Math.ceil(dur * this.rate));
    let hold = 0.5;
    let grip = 0.5;
    let left = 0;
    for (let i = 0; i < n; i++) {
      // It lets go in small uneven slips, some tens a second.
      if (left-- <= 0) {
        hold = this.rng() ** 1.6;
        left = this.between(0.006, 0.03) * this.rate;
      }
      grip += (hold - grip) * 0.006;
      const u = i / n;
      const mid = glide(f[0], f[1], u) * (0.8 + 0.5 * grip);
      const x = this.noise();
      one.step(x, mid, 3.2);
      two.step(x, mid * 2.7, 2.4);
      this.x[from + i]! += (one.band + 0.4 * two.band) * shape(u) * (0.15 + 1.5 * grip) * peak;
    }
    for (let i = 0; i < bubbles; i++) {
      const u = this.between(0.08, 0.95);
      this.bubble(at + dur * u, glide(f[0], f[1], u) * this.between(0.5, 1.5), peak * 0.5 * shape(u) * this.between(0.2, 1), this.between(1.2, 2));
    }
  }

  /** A breath, close to: `into` is drawn in, and is higher and thinner. */
  breath(at: number, dur: number, o: { readonly into?: boolean; readonly peak?: number; readonly voice?: number } = {}): void {
    const { into = false, peak = 1, voice = 0 } = o;
    const shape = into ? (u: number) => swell(u, 0.55, 0.18) : (u: number) => swell(u, 0.12, 0.8);
    const parts: readonly (readonly [number, number, number])[] = into ? [[760, 1.6, 0.5], [1850, 1.8, 0.8], [3300, 1.4, 0.35]] : [[430, 1.5, 0.9], [1180, 1.7, 0.6], [2350, 1.4, 0.25]];
    for (const [f, q, a] of parts) this.band(at, dur, { f: into ? [f * 0.92, f * 1.1] : [f * 1.06, f * 0.86], q, peak: peak * a, shape, rough: 0.35 });
    if (voice > 0) this.throat(at + dur * 0.04, dur * 0.5, { f: [118, 84], mouth: 480, peak: voice });
  }

  /** A person's throat, shut lips or nearly: the glottis's buzz through a mouth. */
  throat(at: number, dur: number, o: { readonly f: Span; readonly mouth: number; readonly peak?: number }): void {
    const { f, mouth, peak = 1 } = o;
    const [one, two] = [new Filter(this.rate), new Filter(this.rate)];
    const from = this.at(at);
    const n = Math.min(this.x.length - from, Math.ceil(dur * this.rate));
    let ph = 0;
    let wob = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      if (i % 240 === 0) wob = this.noise() * 0.02;
      ph += (glide(f[0], f[1], u) * (1 + wob)) / this.rate;
      const p = ph % 1;
      const flow = p < 0.6 ? Math.sin((Math.PI * p) / 0.6) ** 2 : 0;
      const x = flow - 0.3 + 0.12 * this.noise() * flow;
      one.step(x, mouth, 4);
      two.step(x, mouth * 2.6, 5);
      this.x[from + i]! += (one.band + 0.35 * two.band + 0.25 * one.low) * swell(u, 0.15, 0.6) * peak * 2;
    }
  }

  /** Many small dry things: sand, litter, chaff. `rate`: how many a second at most; `rare`: how much louder the few loud ones are. */
  grains(at: number, dur: number, o: { readonly rate: number; readonly f: Span; readonly q?: number; readonly peak?: number; readonly shape?: (u: number) => number; readonly size?: number; readonly rare?: number }): void {
    const { rate, f, q = 1.2, peak = 1, shape = (u) => swell(u, 0.15, 0.5), size = 0.0004, rare = 2.2 } = o;
    const from = this.at(at);
    const n = Math.min(this.x.length - from, Math.ceil(dur * this.rate));
    const [one, two] = [new Filter(this.rate), new Filter(this.rate)];
    const die = Math.exp(-1 / (size * this.rate));
    let e = 0;
    let mid = f[0];
    for (let i = 0; i < n; i++) {
      const level = shape(i / n);
      if (this.rng() < (rate * level) / this.rate) {
        e += Math.min(6, (1 - this.rng()) ** (-1 / rare) - 0.7) * (0.4 + 0.6 * level);
        mid = this.between(f[0], f[1]);
      }
      const x = e * this.noise();
      e *= die;
      one.step(x, mid, q);
      two.step(x, mid * 1.9, q);
      this.x[from + i]! += (one.band + 0.22 * two.band) * peak;
    }
  }

  /**
   * Weight: a low push that falls, driven until its overtones say it on a small speaker too, and the knuckle at its front.
   * Most speakers have nothing under 150 Hz, so what is felt there is told again an octave and more above.
   */
  thump(at: number, f: number, dur: number, peak = 1): void {
    const from = this.at(at);
    const n = Math.min(this.x.length - from, Math.ceil(dur * this.rate));
    const front = new Filter(this.rate);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / this.rate;
      ph += (TAU * f * (0.62 + 0.8 * Math.exp(-s / 0.024))) / this.rate;
      const die = Math.exp((-6 * s) / dur);
      const rise = Math.min(1, s / 0.0012);
      const low = Math.tanh(2.6 * Math.sin(ph) * die) * 0.5;
      const over = (Math.sin(2.31 * ph) * 0.55 + Math.sin(3.87 * ph) * 0.42 + Math.sin(5.6 * ph) * 0.22) * Math.exp(-s / (dur * 0.13));
      front.step(this.noise(), 430 + 2.2 * f, 0.8);
      this.x[from + i]! += rise * peak * (low + over + 1.5 * front.band * Math.exp(-s / 0.016));
    }
  }

  /**
   * Wings, or anything that goes round that fast: a beat with its down stroke and its weaker up stroke, a body they
   * shake (`mouth`), and air at each stroke.
   */
  wings(at: number, dur: number, o: { readonly f: Span; readonly mouth?: number; readonly peak?: number; readonly shape?: (u: number) => number; readonly air?: number; readonly bend?: (u: number) => number }): void {
    const { f, mouth = 520, peak = 1, shape = (u) => swell(u, 0.2, 0.3), air = 0.35, bend = () => 1 } = o;
    const from = this.at(at);
    const n = Math.min(this.x.length - from, Math.ceil(dur * this.rate));
    const [one, two] = [new Filter(this.rate), new Filter(this.rate)];
    let ph = 0;
    let wob = 0;
    let to = 0;
    let up = 0.6;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      if (i % 700 === 0) to = 0.018 * this.noise();
      wob += (to - wob) * 0.002;
      const before = ph;
      ph += (glide(f[0], f[1], u) * bend(u) * (1 + wob)) / this.rate;
      if (Math.floor(ph) !== Math.floor(before)) up = this.between(0.45, 0.75);
      const p = ph % 1;
      const beat = p < 0.42 ? Math.sin((Math.PI * p) / 0.42) : -up * Math.sin((Math.PI * (p - 0.42)) / 0.58);
      const edge = Math.tanh(3.2 * beat);
      const x = edge + air * this.noise() * Math.abs(beat);
      one.step(x, mouth, 1.6);
      two.step(x, mouth * 2.8, 1.8);
      this.x[from + i]! += (0.13 * one.low + 1.1 * one.band + 0.9 * two.band) * shape(u) * peak;
    }
  }

  /**
   * A file and a scraper, which is how a beetle or an ant speaks: chirps of so many teeth a second over a small hard
   * body. `chirps`: when each begins and how long it is, s.
   */
  file(at: number, chirps: readonly Span[], o: { readonly teeth: Span; readonly body: Body; readonly peak?: number }): void {
    for (const [t, dur] of chirps) this.creak(at + t, dur, { slips: o.teeth, body: o.body, peak: o.peak ?? 1, rise: 0.3, fall: 0.45, loose: 0.05 });
  }

  /** What stands about hears it: the trunks give a little back, darker and later. */
  trunks(gain = -15): void {
    const { x, rate } = this;
    const dry = Float32Array.from(x);
    let low = 0;
    for (let i = 0; i < dry.length; i++) dry[i] = low += (dry[i]! - low) * 0.24;
    for (const [ms, g] of [[23, 1], [41, 0.8], [58, 0.62], [83, 0.5], [127, 0.32]] as const) {
      const d = Math.round((ms / 1000) * rate);
      const a = g * db(gain);
      for (let i = d; i < x.length; i++) x[i]! += a * dry[i - d]!;
    }
  }

  /** Rounds the tallest points off, so that what is heard is the thing and not its first thousandth of a second. */
  press(drive = 2): void {
    const { x } = this;
    let peak = 0;
    let last = 0;
    let out = 0;
    for (let i = 0; i < x.length; i++) {
      // Nothing under 25 Hz: it is not heard, and it takes the room of what is.
      out = 0.9967 * (out + x[i]! - last);
      last = x[i]!;
      x[i] = out;
      peak = Math.max(peak, Math.abs(out));
    }
    if (peak === 0) return;
    for (let i = 0; i < x.length; i++) x[i] = Math.tanh((drive * x[i]!) / peak);
  }
}

/** How a sound is made: its length, its level under its bus's, how many takes, and what is in it. */
export type Made = { readonly ms: number; readonly level: number; readonly takes: number; readonly bus: SoundBus; readonly draw: (t: Take) => void };
export const fx = (ms: number, level: number, takes: number, draw: (t: Take) => void, bus: SoundBus = "effects"): Made => ({ ms, level, takes, bus, draw });

/** The shell's sounds from ours: each take is seeded by the sound's own name, and its last tenth fades. */
export function sounds<K extends string>(all: Readonly<Record<K, Made>>): Readonly<Record<K, AudioSound>> {
  const one = (id: string, m: Made): AudioSound => ({
    bus: m.bus, variants: m.takes, ms: m.ms, level: levelOf(m.level),
    draw(ctx, variant) {
      const take = new Take(m.ms / 1000, takeSeed(`moult/${id}`, variant), ctx.sampleRate);
      m.draw(take);
      take.press();
      const { x } = take;
      const fade = Math.ceil(x.length / 10);
      for (let i = 0; i < fade; i++) x[x.length - 1 - i]! *= i / fade;
      const buffer = ctx.createBuffer(1, x.length, ctx.sampleRate);
      buffer.getChannelData(0).set(x);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    },
  });
  return Object.fromEntries(Object.entries(all).map(([id, m]) => [id, one(id, m as Made)])) as Record<K, AudioSound>;
}

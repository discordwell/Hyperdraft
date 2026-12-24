// What the sounds are made of: notes, a room, struck glass and bells, a flame, water, a paper card, and the desk the long
// loops are mixed on. Everything is drawn into a Web Audio context from a seed, so the browser and render.ts make the
// same sound; there is no recording and no file.

import { Synth, mulberry32 } from "../../../../packages/shell/src/audio/synth.ts";
import type { Rng } from "../../../../packages/shell/src/audio/synth.ts";
import type { AudioSound, SoundBus } from "../../../../packages/shell/src/game.ts";

export { Synth };
export type { Rng };

const LETTER: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** A note's frequency by its name ("A4", "F#5", "Bb3"). The whole game sounds in D. */
export function hz(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (m === null) throw new Error(`no note ${name}`);
  const midi = 12 * (Number(m[3]) + 1) + LETTER[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * 2 ** ((midi - 69) / 12);
}

/** How much faster a sound is played to be `n` semitones higher. */
export const semitones = (n: number): number => 2 ** (n / 12);
export const db = (x: number): number => 10 ** (x / 20);

/**
 * A sound of the table: `ms` long, `level` dB under its bus's peak, drawn by the shared synth, each take seeded. Its last
 * quarter fades, so a room still ringing when it ends is let go and not cut. `air`: how much what lies over 1 kHz is
 * lifted, dB; blows, seas and tunes all live under it, and what is to stand out of them has to reach past it.
 */
export const fx = (bus: SoundBus, ms: number, level: number, variants: number, draw: (s: Synth) => void, air = 0): AudioSound => ({
  bus,
  ms,
  level,
  variants,
  draw: (ctx, variant) => {
    const out = ctx.createGain();
    out.gain.setValueAtTime(1, 0);
    out.gain.setValueAtTime(1, (0.75 * ms) / 1000);
    out.gain.linearRampToValueAtTime(0, ms / 1000);
    if (air === 0) out.connect(ctx.destination);
    else {
      const lift = ctx.createBiquadFilter();
      lift.type = "highshelf";
      lift.frequency.value = 1000;
      lift.gain.value = air;
      out.connect(lift).connect(ctx.destination);
    }
    draw(into(new Synth(ctx, 0x6d6f7468 ^ (ms * 131 + variant * 7919)), out));
  },
});

/** The same synth, drawing into `node` in place of the output. */
export function into(s: Synth, node: AudioNode): Synth {
  return Object.create(s, { out: { value: node } }) as Synth;
}

/** Noise that dies away as a room's echo does: `seconds` to silence, its highs gone first. */
export function echoes(ctx: BaseAudioContext, rng: Rng, seconds: number, dark: number, channels: number): AudioBuffer {
  const rate = ctx.sampleRate;
  const n = Math.ceil(seconds * rate);
  const out = ctx.createBuffer(channels, n, rate);
  for (let c = 0; c < channels; c++) {
    const d = out.getChannelData(c);
    let low = 0;
    let energy = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      // The room closes from `dark` to a fifth of it as it dies.
      const a = 1 - Math.exp((-2 * Math.PI * dark * (1 - 0.8 * t)) / rate);
      low += a * (rng() * 2 - 1 - low);
      const v = low * Math.exp(-6.9 * t) * Math.min(1, i / (0.012 * rate));
      d[i] = v;
      energy += v * v;
    }
    const g = 1 / Math.sqrt(energy);
    for (let i = 0; i < n; i++) d[i]! *= g;
  }
  return out;
}

/** A sound's own room: what `draw` makes is heard dry, and `wet` dB of it from a room `seconds` long. */
export function room(s: Synth, seconds: number, dark: number, wet: number, draw: (s: Synth) => void): void {
  const bus = s.ctx.createGain();
  const conv = s.ctx.createConvolver();
  conv.normalize = false;
  conv.buffer = echoes(s.ctx, s.rng, seconds, dark, 1);
  const send = s.ctx.createGain();
  send.gain.value = db(wet);
  bus.connect(s.out);
  bus.connect(conv).connect(send).connect(s.out);
  draw(into(s, bus));
}

// ---- What things are made of ----------------------------------------------------------------------------------------

/** Glass touched by a felt hammer: a round note with a little of its octave and a glint that is gone at once. */
export function glass(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  s.modal(at, [
    { f, decay: dur, amp: 0.8 * peak },
    { f: f * 2.003, decay: dur * 0.55, amp: 0.2 * peak },
    { f: f * 3.01, decay: dur * 0.3, amp: 0.09 * peak },
    { f: f * 5.43, decay: Math.min(0.06, dur * 0.1), amp: 0.08 * peak },
  ]);
  s.burst({ at, dur: 0.012, type: "bandpass", freq: Math.min(5200, f * 4), q: 0.9, attack: 0.001, peak: 0.1 * peak });
}

/**
 * A lamp's glass struck with a nail: the note and its near twin beating slowly against it, and over them the parts that
 * belong to no chord, which say glass and not a tone, gone before the note is.
 */
export function lampglass(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  s.modal(at, [
    { f, decay: dur, amp: 0.52 * peak },
    { f: f + 2.6, decay: dur * 0.9, amp: 0.3 * peak },
    { f: f * 2.32, decay: dur * 0.42, amp: 0.26 * peak },
    { f: f * 4.25, decay: dur * 0.2, amp: 0.17 * peak },
    { f: Math.min(9000, f * 6.63), decay: dur * 0.09, amp: 0.12 * peak },
  ]);
  s.burst({ at, dur: 0.009, type: "bandpass", freq: 3400, q: 0.8, attack: 0.0006, peak: 0.4 * peak });
}

/** A warm note that swells and goes: a few quiet partials under a closing filter, and a slow flicker. */
export function warmth(s: Synth, at: number, f: number, attack: number, dur: number, peak = 1, flicker = 0): void {
  const lp = s.filter("lowpass", f * 5, 0.5, { to: f * 2, at: at + attack, until: at + dur });
  const g = s.swell(at, attack, 0, dur - attack, peak * 0.5);
  for (const cents of [-5, 4]) s.osc("triangle", f * 2 ** (cents / 1200), at, dur).connect(lp);
  if (flicker > 0) {
    const trem = s.ctx.createGain();
    const depth = s.ctx.createGain();
    depth.gain.value = 0.22;
    trem.gain.value = 0.78;
    s.osc("sine", flicker, at, dur).connect(depth).connect(trem.gain);
    s.chain(lp, trem, g);
  } else s.chain(lp, g);
}

/** A flame taking: a breath drawn in, a soft thud of air, and the flutter that settles after it. */
export function flame(s: Synth, at: number, dur: number, body: number, peak = 1): void {
  s.burst({ at, dur: dur * 0.9, type: "bandpass", freq: 330, to: 1000, q: 0.7, attack: dur * 0.18, peak: 1.1 * peak });
  s.tone({ type: "sine", freq: body * 1.25, to: body * 0.7, at: at + dur * 0.06, dur: dur * 0.55, attack: 0.018, peak: 0.4 * peak });
  const n = s.noise(at + dur * 0.12, dur * 0.88);
  const lp = s.filter("lowpass", 1500, 0.7, { to: 420, at: at + dur * 0.12, until: at + dur });
  const trem = s.ctx.createGain();
  const depth = s.ctx.createGain();
  depth.gain.value = 0.4;
  trem.gain.value = 0.6;
  s.osc("triangle", s.vary(15, 0.15), at, dur, 8).connect(depth).connect(trem.gain);
  s.chain(n, lp, trem, s.env(at + dur * 0.12, dur * 0.1, dur * 0.85, 0.5 * peak));
}

/** Water: a dull slap whose band falls, and a few bubbles closing over it. */
export function slosh(s: Synth, at: number, dur: number, from: number, to: number, peak = 1, bubbles = 4): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.08), to: s.vary(to, 0.08), q: 0.9, attack: Math.min(0.03, dur * 0.12), peak });
  s.burst({ at, dur: dur * 0.7, type: "lowpass", freq: to * 1.1, q: 0.6, attack: 0.006, peak: peak * 0.6 });
  for (let i = 0; i < bubbles; i++) bubble(s, at + dur * s.between(0.2, 0.85), s.between(320, 1100), peak * s.between(0.08, 0.2));
}

/** One bubble: a small round note that rises as it closes. */
export function bubble(s: Synth, at: number, f: number, peak: number): void {
  s.tone({ type: "sine", freq: f, to: f * s.between(1.3, 1.9), at, dur: s.between(0.03, 0.07), attack: 0.004, peak });
}

/** A curve that rounds a loud wave's top: its low note gains the overtones a small speaker can play. */
const ROUND = (() => {
  const c = new Float32Array(1025);
  for (let i = 0; i < c.length; i++) c[i] = Math.tanh(2.6 * (i / 512 - 1)) / Math.tanh(2.6);
  return c;
})();

/** Weight: a low note that falls, driven till its overtones say it on a phone too, with a knuckle of noise at its front. */
export function thud(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  const drive = s.ctx.createWaveShaper();
  drive.curve = ROUND;
  const out = s.ctx.createGain();
  out.gain.value = 0.55 * peak;
  drive.connect(out).connect(s.out);
  const low = into(s, drive);
  low.tone({ type: "sine", freq: s.vary(f, 0.04), to: f * 0.55, at, dur, attack: 0.002, peak: 0.6 });
  low.tone({ type: "triangle", freq: f * 2.6, to: f * 1.7, at, dur: dur * 0.75, attack: 0.002, peak: 0.42 });
  low.tone({ type: "triangle", freq: f * 4.7, to: f * 3.1, at, dur: dur * 0.6, attack: 0.002, peak: 0.36 });
  s.burst({ at, dur: Math.min(0.07, dur * 0.4), type: "bandpass", freq: Math.max(380, f * 4.4), q: 0.6, attack: 0.001, peak: 1.3 * peak });
}

/** Paper: a card's edge through the air, its band moving `from` to `to`. */
export function paper(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.07), to: s.vary(to, 0.07), q: 0.9, attack: dur * 0.3, peak });
}

/** Embers: small dry cracks over `span`, bunched at the start. */
export function embers(s: Synth, at: number, span: number, count: number, peak = 1): void {
  const loud = 20 * Math.log10(peak);
  s.grains({ at, span, count, dur: [0.002, 0.009], freq: [900, 3400], q: 1.3, db: [loud - 16, loud - 3], accel: 1.5 });
}

/** The parts of a church bell, against its strike note: hum, prime, the minor third, fifth, nominal and above. */
const BELL = [
  { m: 0.5, d: 1, a: 0.5 },
  { m: 1, d: 0.72, a: 0.75 },
  { m: 1.189, d: 0.55, a: 0.5 },
  { m: 1.5, d: 0.35, a: 0.22 },
  { m: 2, d: 0.42, a: 0.55 },
  { m: 2.52, d: 0.2, a: 0.16 },
  { m: 3.01, d: 0.16, a: 0.14 },
  { m: 4.1, d: 0.08, a: 0.1 },
] as const;

/** A bell struck: `dark` over 0 takes its upper parts down, as distance and water do. */
export function bell(s: Synth, at: number, f: number, dur: number, peak = 1, dark = 0): void {
  s.modal(at, BELL.map((p) => ({ f: f * p.m, decay: dur * p.d, amp: p.a * peak * db(-dark * Math.max(0, Math.log2(p.m))) })));
  s.burst({ at, dur: 0.02, type: "bandpass", freq: f * 3, q: 0.8, attack: 0.001, peak: peak * 0.18 * db(-dark) });
}

/** A string plucked: noise going round a tuned line that dulls it (Karplus and Strong), `bright` 0 to 1. */
export function plucked(ctx: BaseAudioContext, rng: Rng, f: number, seconds: number, bright: number, rate = ctx.sampleRate): AudioBuffer {
  const n = Math.ceil(seconds * rate);
  const buf = ctx.createBuffer(1, n, rate);
  const d = buf.getChannelData(0);
  const period = rate / f - 0.5;
  const len = Math.floor(period);
  const frac = period - len;
  const line = new Float32Array(len);
  let soft = 0;
  for (let i = 0; i < len; i++) {
    soft += (0.15 + 0.8 * bright) * (rng() * 2 - 1 - soft);
    line[i] = soft;
  }
  let mean = 0;
  for (const x of line) mean += x / line.length;
  for (let i = 0; i < len; i++) line[i]! -= mean;
  const keep = Math.exp(-6.9 / (seconds * 0.9 * f));
  let p = 0;
  let last = 0;
  let ap = 0;
  let apIn = 0;
  // A one-pole allpass carries the part of a sample the line cannot, so the string is in tune.
  const c = (1 - frac) / (1 + frac);
  for (let i = 0; i < n; i++) {
    const x = line[p]!;
    d[i] = x;
    const y = keep * (0.5 * x + 0.5 * last);
    last = x;
    const out = c * y + apIn - c * ap;
    apIn = y;
    ap = out;
    line[p] = out;
    p = p >= len - 1 ? 0 : p + 1;
  }
  let peak = 0;
  for (const x of d) peak = Math.max(peak, Math.abs(x));
  const fade = 0.06 * rate;
  for (let i = 0; i < n; i++) d[i]! *= Math.min(1, (n - i) / fade) / peak;
  return buf;
}

// ---- The long loops -------------------------------------------------------------------------------------------------

/** A loop's size: `seconds` round, and the `tail` drawn past it that the shell lays over its start. */
export type Round = { readonly seconds: number; readonly tail: number };

export type Place = { readonly gain?: number; readonly pan?: number; readonly wet?: number };

/**
 * The desk a loop is mixed on: a dry side, a room, and what keeps the join unheard. Everything slow turns a whole number
 * of times a round, and what never stops fades in over the tail's length as the round before fades out.
 */
export class Desk {
  readonly ctx: BaseAudioContext;
  readonly rng: Rng;
  readonly seconds: number;
  readonly tail: number;
  readonly end: number;
  readonly dry: GainNode;
  readonly wet: GainNode;

  constructor(ctx: BaseAudioContext, seed: number, round: Round, o: { readonly gain: number; readonly room: number; readonly dark: number; readonly top?: number }) {
    this.ctx = ctx;
    this.rng = mulberry32(seed);
    this.seconds = round.seconds;
    this.tail = round.tail;
    this.end = round.seconds + round.tail;
    const out = ctx.createGain();
    out.gain.value = db(o.gain);
    const top = ctx.createBiquadFilter();
    top.type = "lowpass";
    top.Q.value = 0.5;
    top.frequency.value = o.top ?? 7000;
    const low = ctx.createBiquadFilter();
    low.type = "highpass";
    low.Q.value = 0.5;
    low.frequency.value = 28;
    top.connect(low).connect(out).connect(ctx.destination);
    this.dry = ctx.createGain();
    this.dry.connect(top);
    const conv = ctx.createConvolver();
    conv.normalize = false;
    conv.buffer = echoes(ctx, this.rng, o.room, o.dark, 2);
    this.wet = ctx.createGain();
    this.wet.connect(conv).connect(top);
  }

  /** Lets the page have a frame: a loop takes some tens of ms to lay, on the thread the game is drawn on. */
  rest(): Promise<void> {
    return new Promise((go) => setTimeout(go, 0));
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }

  pick<T>(of: readonly T[]): T {
    return of[Math.floor(this.rng() * of.length)]!;
  }

  /** The nearest pitch to `f` that turns a whole number of times a round, so a drone meets itself at the join. */
  whole(f: number): number {
    return Math.round(f * this.seconds) / this.seconds;
  }

  /** A place on the desk: a level (dB), a side (-1 to 1), and how much of it the room hears (dB, absent for none). */
  place(o: Place = {}): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = db(o.gain ?? 0);
    let to: AudioNode = g;
    if (o.pan !== undefined && o.pan !== 0) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = o.pan;
      g.connect(p);
      to = p;
    }
    to.connect(this.dry);
    if (o.wet !== undefined) {
      const send = this.ctx.createGain();
      send.gain.value = db(o.wet);
      to.connect(send).connect(this.wet);
    }
    return g;
  }

  /** `f` over the round, on a parameter: a slow curve, `f` taking the time in rounds. */
  curve(p: AudioParam, f: (round: number) => number, points = 400): void {
    const v = new Float32Array(points);
    for (let i = 0; i < points; i++) v[i] = f(((i / (points - 1)) * this.end) / this.seconds);
    p.setValueCurveAtTime(v, 0, this.end);
  }

  /** A slow wander between 0 and 1 that meets itself after a round: a few sines, `turns` the fastest. */
  wander(turns: number): (round: number) => number {
    const parts = [turns, Math.max(1, Math.round(turns * 0.6)), Math.max(1, Math.round(turns * 0.35))].map((k, i) => ({ k, a: [0.55, 0.3, 0.15][i]!, ph: this.rng() * 2 * Math.PI }));
    return (r) => 0.5 + 0.5 * parts.reduce((x, p) => x + p.a * Math.sin(2 * Math.PI * p.k * r + p.ph), 0);
  }

  /** What never stops: in over the tail's length, out over it past the round's end. `alike` for a tone that meets itself. */
  hold(to: AudioNode, alike = false): GainNode {
    const g = this.ctx.createGain();
    const n = 64;
    const up = new Float32Array(n);
    const down = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = i / (n - 1);
      up[i] = alike ? x : Math.sin((x * Math.PI) / 2);
      down[i] = alike ? 1 - x : Math.cos((x * Math.PI) / 2);
    }
    g.gain.setValueCurveAtTime(up, 0, this.tail);
    g.gain.setValueCurveAtTime(down, this.seconds, this.tail);
    g.connect(to);
    return g;
  }

  /** Noise with less and less of the high: `seconds` of it, long enough that nobody hears it come round. */
  hiss(seconds: number, brown = false): AudioBufferSourceNode {
    const rate = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, Math.floor(seconds * rate), rate);
    const d = buf.getChannelData(0);
    let a = 0;
    let b = 0;
    let c = 0;
    let deep = 0;
    // A lead-in run through the filters and left out, so the noise is settled at its first sample.
    for (let i = -2000; i < d.length; i++) {
      const w = this.rng() * 2 - 1;
      a = 0.99765 * a + w * 0.099046;
      b = 0.963 * b + w * 0.2965164;
      c = 0.57 * c + w * 1.0526913;
      const pink = (a + b + c + w * 0.1848) * 0.12;
      deep = 0.995 * deep + pink * 0.1;
      if (i >= 0) d[i] = brown ? deep * 2.2 : pink;
    }
    // Its own join, crossfaded: the last tenth into the first.
    const f = Math.floor(d.length / 10);
    const out = this.ctx.createBuffer(1, d.length - f, rate);
    const o = out.getChannelData(0);
    o.set(d.subarray(0, d.length - f));
    for (let i = 0; i < f; i++) {
      const x = ((i / f) * Math.PI) / 2;
      o[i] = d[i]! * Math.sin(x) + d[d.length - f + i]! * Math.cos(x);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = out;
    src.loop = true;
    src.start(0, this.rng() * out.duration);
    src.stop(this.end);
    return src;
  }

  filter(type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  /** The shared synth drawing at a place on the desk. */
  synth(to: AudioNode): Synth {
    return into(new Synth(this.ctx, Math.floor(this.rng() * 2 ** 31)), to);
  }

  /** A note kept as samples and played as often as it is wanted: damped partials, struck at once. */
  struck(parts: readonly { readonly f: number; readonly decay: number; readonly amp: number }[], seconds: number, tick = 0): AudioBuffer {
    const rate = this.ctx.sampleRate;
    const n = Math.ceil(seconds * rate);
    const buf = this.ctx.createBuffer(1, n, rate);
    const d = buf.getChannelData(0);
    for (const p of parts) {
      if (p.f > rate * 0.45) continue;
      const w = (2 * Math.PI * p.f) / rate;
      const r = Math.exp(-6.9 / (p.decay * rate));
      const k = 2 * r * Math.cos(w);
      let y1 = 0;
      let y0 = p.amp * Math.sin(w);
      for (let i = 1; i < n; i++) {
        d[i]! += y0;
        const y = k * y0 - r * r * y1;
        y1 = y0;
        y0 = y;
      }
    }
    if (tick > 0) for (let i = 0; i < 0.008 * rate; i++) d[i]! += (this.rng() * 2 - 1) * tick * Math.exp(-i / (0.002 * rate));
    const soft = 0.003 * rate;
    for (let i = 0; i < soft; i++) d[i]! *= i / soft;
    const fade = Math.min(n, 0.05 * rate);
    for (let i = 0; i < fade; i++) d[n - 1 - i]! *= i / fade;
    return buf;
  }

  plucked(f: number, seconds: number, bright: number): AudioBuffer {
    return plucked(this.ctx, this.rng, f, seconds, bright);
  }

  /** Plays a kept note at `at`: `gain` dB, at a place on the desk. */
  play(buf: AudioBuffer, at: number, to: AudioNode, gain = 0, rate = 1): void {
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    if (rate !== 1) src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = db(gain);
    src.connect(g).connect(to);
    src.start(at);
  }
}

/** A bell's partials for `Desk.struck`. */
export const bellParts = (f: number, seconds: number, dark = 0) => BELL.map((p) => ({ f: f * p.m, decay: seconds * p.d, amp: 0.4 * p.a * db(-dark * Math.max(0, Math.log2(p.m))) }));

/** A glass note's. */
export const glassParts = (f: number, seconds: number) => [
  { f, decay: seconds, amp: 0.5 },
  { f: f * 2.003, decay: seconds * 0.5, amp: 0.13 },
  { f: f * 3.01, decay: seconds * 0.28, amp: 0.05 },
  { f: f * 5.43, decay: 0.08, amp: 0.05 },
];

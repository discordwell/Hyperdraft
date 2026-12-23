// What every sound here is made with: seeded chance, lines for a parameter to follow, noise, struck metal, the way in
// through her body, and the rooms a sound goes off in. All of it draws into whatever context the shell hands over, and the same seed draws the
// same sound.

import type { Ask } from "./records.ts";

export type Rng = () => number;

/** mulberry32: a small seeded generator. */
export function dice(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedOf(name: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** A note's pitch by its number on a keyboard: 69 is the A at 440. */
export const hz = (note: number): number => 440 * 2 ** ((note - 69) / 12);
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export type Points = readonly (readonly [at: number, value: number])[];

/** Where a line of points is at a moment. */
export function along(p: Points, t: number): number {
  const i = p.findIndex(([x]) => x >= t);
  return i <= 0 ? p[i === 0 ? 0 : p.length - 1]![1] : mix(p[i - 1]![1], p[i]![1], (t - p[i - 1]![0]) / (p[i]![0] - p[i - 1]![0]));
}
/** Straight lines from point to point. What lies before the context's start is cut where it crosses it. */
export function line(p: AudioParam, points: Points): void {
  let set = false;
  points.forEach(([t, v], i) => {
    if (t < 0) return;
    if (!set) {
      set = true;
      const before = points[i - 1];
      if (before === undefined) return void p.setValueAtTime(v, t);
      p.setValueAtTime(mix(before[1], v, (0 - before[0]) / (t - before[0])), 0);
    }
    p.linearRampToValueAtTime(v, t);
  });
}

/** Down (or up) from one value toward another, fast first. */
export function fall(p: AudioParam, at: number, from: number, to: number, tau: number): void {
  p.setValueAtTime(from, at);
  p.setTargetAtTime(to, at, tau);
}

/** A wave by how loud each of its overtones is. */
export function wave(ctx: BaseAudioContext, overtones: number, loud: (k: number) => number, rng?: Rng): PeriodicWave {
  const re = new Float32Array(overtones + 1);
  const im = new Float32Array(overtones + 1);
  for (let k = 1; k <= overtones; k++) {
    const turn = rng === undefined ? 0 : (rng() - 0.5) * 1.6;
    re[k] = loud(k) * Math.sin(turn);
    im[k] = loud(k) * Math.cos(turn);
  }
  return ctx.createPeriodicWave(re, im);
}

/** Where a sound goes so that it is over when its time is: whole for the first `whole` of it, then away. */
export function away(ctx: BaseAudioContext, ms: number, whole = 0.5): GainNode {
  const g = ctx.createGain();
  g.connect(ctx.destination);
  const end = ms / 1000;
  const from = end * whole;
  line(g.gain, [[from, 1], [mix(from, end, 0.35), 0.55], [mix(from, end, 0.7), 0.16], [end, 0]]);
  return g;
}

/** One sound being drawn: the context, its own chance, and where it goes. */
export class Bench {
  readonly ctx: BaseAudioContext;
  readonly rng: Rng;
  readonly out: AudioNode;
  private hiss: AudioBuffer | null = null;
  /** Records this sound waits for, and what is done with each once it is made (index.ts). */
  readonly wants: { readonly ask: Ask; made: readonly AudioBuffer[]; readonly use: (made: readonly AudioBuffer[]) => void }[] = [];

  constructor(ctx: BaseAudioContext, seed: number, out: AudioNode = ctx.destination) {
    this.ctx = ctx;
    this.rng = dice(seed);
    this.out = out;
  }

  later(ask: Ask, use: (made: readonly AudioBuffer[]) => void): void {
    this.wants.push({ ask, made: [], use });
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }
  /** `x`, up to `share` of itself more or less. */
  vary(x: number, share: number): number {
    return x * (1 + (this.rng() * 2 - 1) * share);
  }

  chance(p: number): boolean {
    return this.rng() < p;
  }

  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rng() * list.length)]!;
  }

  /** `to` has no default: what only moves a number (`into`) was once heard as well. */
  gain(v: number, to: AudioNode | null): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = v;
    if (to !== null) g.connect(to);
    return g;
  }
  /** Something that moves a number and is not heard: so much of it, into that number. */
  into(v: number, p: AudioParam): GainNode {
    const g = this.gain(v, null);
    g.connect(p);
    return g;
  }

  filter(type: BiquadFilterType, freq: number, q: number, to: AudioNode = this.out, db = 0): BiquadFilterNode {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.gain.value = db;
    f.connect(to);
    return f;
  }

  osc(shape: OscillatorType | PeriodicWave, freq: number, from: number, until: number, to: AudioNode): OscillatorNode {
    const o = this.ctx.createOscillator();
    if (shape instanceof PeriodicWave) o.setPeriodicWave(shape);
    else o.type = shape;
    o.frequency.value = freq;
    o.connect(to);
    o.start(Math.max(0, from));
    o.stop(until);
    return o;
  }

  /** Noise, a different stretch of it each time. */
  noise(from: number, until: number, to: AudioNode, rate = 1): AudioBufferSourceNode {
    if (this.hiss === null) {
      const n = Math.round(this.ctx.sampleRate * 2);
      this.hiss = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = this.hiss.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = this.rng() * 2 - 1;
    }
    const s = this.ctx.createBufferSource();
    s.buffer = this.hiss;
    s.loop = true;
    s.playbackRate.value = rate;
    s.connect(to);
    s.start(Math.max(0, from), this.rng() * 1.9);
    s.stop(until);
    return s;
  }

  play(buffer: AudioBuffer, at: number, to: AudioNode, rate = 1): AudioBufferSourceNode {
    const s = this.ctx.createBufferSource();
    s.buffer = buffer;
    s.playbackRate.value = rate;
    s.connect(to);
    s.start(Math.max(0, at));
    return s;
  }

  /** Soft clipping: what a thing does that is louder than it was made for. `lean` makes it do so on one side first. */
  strain(drive: number, to: AudioNode = this.out, lean = 0): WaveShaperNode {
    const s = this.ctx.createWaveShaper();
    const n = 2049;
    const c = new Float32Array(n);
    const rest = Math.tanh(lean);
    for (let i = 0; i < n; i++) c[i] = (Math.tanh((i / (n - 1) * 2 - 1) * drive + lean) - rest) / Math.tanh(drive);
    s.curve = c;
    s.oversample = "2x";
    s.connect(to);
    return s;
  }

  /** What is sent here is heard again off the walls. */
  room(kind: keyof typeof ROOMS, wet: number, to: AudioNode = this.out): ConvolverNode {
    const c = this.ctx.createConvolver(), whole = roomOf(this.ctx, kind, 1);
    // The browser prepares an echo on the page's own thread, a long one for many milliseconds: what would come after the
    // sound is over is left out. It would then scale it by its new length, so that is done here.
    c.normalize = false;
    c.buffer = until(this.ctx, whole);
    c.connect(this.gain(wet * scaleOf(whole), to));
    return c;
  }
}

/**
 * The one way in. There is nothing outside to carry a sound, so whatever is heard was felt first, and comes to the ear
 * through her: bone carries the middle, loses the top, and answers at once and briefly. Then it is black again.
 */
export function body(b: Bench, to: AudioNode): AudioNode {
  // Nothing here weighs less than a street: without the shelf the levelling would hear only the bottom of it, which a
  // laptop cannot play.
  const out = b.filter("highpass", 34, 0.7, b.filter("lowshelf", 105, 0.7, b.filter("peaking", 230, 0.8, b.filter("lowpass", 4200, 0.6, to), 2.5), -6));
  const at = b.gain(1, out);
  at.connect(b.room("bone", 0.25, out));
  return at;
}
/** And the radio, which is a part of her as well: a narrow band, a little overdriven. */
export function radio(b: Bench, to: AudioNode): AudioNode {
  return b.strain(1.6, b.filter("highpass", 430, 0.8, b.filter("highpass", 430, 0.6, b.filter("lowpass", 2500, 0.7, b.filter("lowpass", 2700, 0.6, to)))));
}

type Room = {
  readonly secs: number;
  /** How long its low and its high notes take to die, in seconds to a thousandth. */
  readonly low: number;
  readonly high: number;
  /** Walls that answer: when, and how loud. */
  readonly walls: Points;
  /** How much there is between the walls' answers. */
  readonly air: number;
};

export const ROOMS = {
  /** Inside her: ribs and wet walls, a long way apart. Long, dark, no edge to it. */
  ribs: { secs: 5.5, low: 6, high: 1.1, walls: [], air: 1 },
  /** Bone, from where she was touched to where it is heard: it answers at once, and is done. */
  bone: { secs: 0.7, low: 0.8, high: 0.18, walls: [[0.004, 0.5], [0.009, 0.35], [0.017, 0.25]], air: 0.6 },
  /** The last ship: ninety shutters in a rank, each as far from the next, and nobody behind them. */
  ranks: { secs: 5.5, low: 5, high: 1.4, walls: [[0.21, 0.5], [0.42, 0.42], [0.63, 0.35], [0.84, 0.28], [1.05, 0.22], [1.26, 0.17], [1.47, 0.13]], air: 0.7 },
  /** A warm low room in a dock with a great many people in it, who take the top off everything. */
  dock: { secs: 1.6, low: 1.3, high: 0.6, walls: [[0.013, 0.4], [0.029, 0.3], [0.047, 0.2]], air: 0.8 },
} as const satisfies Record<string, Room>;

const rooms = new Map<string, AudioBuffer>();

/** So much of it as is over when the context is. */
function until(ctx: BaseAudioContext, whole: AudioBuffer): AudioBuffer {
  const n = "length" in ctx ? (ctx as OfflineAudioContext).length : whole.length;
  if (n >= whole.length) return whole;
  const part = ctx.createBuffer(1, n, whole.sampleRate);
  part.copyToChannel(whole.getChannelData(0).subarray(0, n) as Float32Array<ArrayBuffer>, 0);
  return part;
}
const scales = new Map<AudioBuffer, number>();
/** What a convolver that normalizes makes of an echo of one channel (Web Audio, ConvolverNode `normalize`). */
function scaleOf(b: AudioBuffer): number {
  const had = scales.get(b);
  if (had !== undefined) return had;
  let sum = 0;
  for (const v of b.getChannelData(0)) sum += v * v;
  const scale = (0.00125 / Math.max(0.000125, Math.sqrt(sum / b.length))) * (44100 / b.sampleRate);
  scales.set(b, scale);
  return scale;
}

/** A room's answer to one clap, made once: noise whose top dies before its bottom does. */
export function roomOf(ctx: BaseAudioContext, kind: keyof typeof ROOMS, channels: 1 | 2): AudioBuffer {
  const id = `${kind}${channels}${ctx.sampleRate}`;
  const had = rooms.get(id);
  if (had !== undefined) return had;
  const room: Room = ROOMS[kind];
  const rate = ctx.sampleRate;
  const n = Math.round(room.secs * rate);
  const buf = ctx.createBuffer(channels, n, rate);
  for (let ch = 0; ch < channels; ch++) {
    const rng = dice(seedOf(kind) + ch * 977);
    const d = buf.getChannelData(ch);
    // Three bands of noise, each with its own time to die.
    let lowest = 0;
    let lower = 0;
    const cut = 1 - Math.exp((-2 * Math.PI * 320) / rate);
    const cut2 = 1 - Math.exp((-2 * Math.PI * 2400) / rate);
    const k = 6.9 / rate;
    for (let i = 0; i < n; i++) {
      const w = rng() * 2 - 1;
      lowest += cut * (w - lowest);
      lower += cut2 * (w - lower);
      const mid = (room.low + room.high) / 2;
      const swell = Math.min(1, i / (0.03 * rate));
      d[i] = room.air * swell * (lowest * 5 * Math.exp((-i * k) / room.low) + (lower - lowest) * 1.4 * Math.exp((-i * k) / mid) + (w - lower) * 0.5 * Math.exp((-i * k) / room.high));
    }
    // A wall answers with a smear a few hundredths long, and the later it answers the less top it has left.
    for (const [at, loud] of room.walls) {
      const start = Math.round((at * (1 + (rng() - 0.5) * 0.06)) * rate);
      const smear = Math.round((0.008 + at * 0.05) * rate);
      const dull = 1 - Math.exp((-2 * Math.PI * (700 + 5200 * Math.exp(-at * 4))) / rate);
      let y = 0;
      for (let i = 0; i < smear * 4 && start + i < n; i++) {
        y += dull * ((rng() * 2 - 1) - y);
        d[start + i]! += y * loud * 6 * Math.exp(-i / smear);
      }
    }
    const end = Math.round(0.25 * n);
    for (let i = 0; i < end; i++) d[n - 1 - i]! *= i / end;
  }
  rooms.set(id, buf);
  return buf;
}

export type Struck = {
  /** Its lowest note, and the others by how many times higher they are. */
  readonly freq: number;
  readonly ratios: readonly number[];
  /** Seconds its lowest note rings. */
  readonly ring: number;
  readonly secs: number;
  /** 0: struck with a mattress; 1: with a hammer. */
  readonly hard: number;
};

/** The notes of a steel plate, of a long bar, of a dish: none of them in tune with itself, which is why it is steel. */
export const PLATE = [1, 1.48, 1.94, 2.31, 2.89, 3.43, 4.12, 4.77, 5.66, 6.9, 8.3, 10.1] as const;
export const BAR = [1, 2.756, 5.404, 8.933, 13.34] as const;
export const DISH = [1, 1.21, 2.33, 2.41, 3.88, 4.02, 5.7, 7.9, 9.6] as const;

/** Metal struck once, as numbers. */
export function metal(s: Struck, rng: Rng, rate: number): Float32Array {
  const n = Math.round(s.secs * rate);
  const d = new Float32Array(n);
  s.ratios.forEach((r, i) => {
    const f = s.freq * r * (1 + (rng() - 0.5) * 0.03);
    if (f > rate * 0.45) return;
    const loud = (0.5 + rng() * 0.5) * (i === 0 ? 1 : mix(0.12, 0.95, s.hard) ** (Math.log2(r) * 1.3));
    const die = Math.exp(-6.9 / (rate * (s.ring / r ** 0.75)));
    const w = (2 * Math.PI * f) / rate;
    const c = 2 * die * Math.cos(w);
    const c2 = die * die;
    let y1 = 0;
    let y2 = (-loud * Math.sin(w)) / die;
    for (let j = 0; j < n; j++) {
      const y = c * y1 - c2 * y2;
      y2 = y1;
      y1 = y;
      d[j]! += y;
    }
  });
  // The blow itself.
  let y = 0;
  const dull = mix(0.08, 0.8, s.hard);
  const tap = Math.round(mix(0.02, 0.006, s.hard) * rate);
  for (let j = 0; j < tap * 5 && j < n; j++) {
    y += dull * (rng() * 2 - 1 - y);
    d[j]! += y * 1.6 * Math.exp(-j / tap);
  }
  const end = Math.min(n, Math.round(0.02 * rate));
  for (let j = 0; j < end; j++) d[n - 1 - j]! *= j / end;
  let peak = 1e-9;
  for (let j = 0; j < n; j++) peak = Math.max(peak, Math.abs(d[j]!));
  for (let j = 0; j < n; j++) d[j]! /= peak;
  return d;
}

/** The same, ready to play: for the small things. A long one is asked for (`Bench.later`). */
export function struck(b: Bench, s: Struck): AudioBuffer {
  const d = metal(s, b.rng, b.ctx.sampleRate);
  const buf = b.ctx.createBuffer(1, d.length, b.ctx.sampleRate);
  buf.getChannelData(0).set(d);
  return buf;
}

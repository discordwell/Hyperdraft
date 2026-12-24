// What the music is played on: a horn with no valves, two gut strings that are not quite one note, a short bow, a
// plucked gut, and the wood round them that gives the horn back. Laid out as nodes of an offline context, which the
// browser draws away from the page's own thread; only the short dry things are worked out sample by sample (matter.ts).
//
// Everything is on one low note, E flat, and the horn has only the notes that a tube of that length has: `harmonic`.
// The seventh is flat and the eleventh lies between two notes of a piano. Nobody has corrected them.

import type { Rng } from "../../../../packages/shell/src/audio/synth.ts";
import { mulberry32 } from "../../../../packages/shell/src/audio/synth.ts";
import type { AudioBed } from "../../../../packages/shell/src/game.ts";
import type { Body } from "./matter.ts";
import { Take, db } from "./matter.ts";

/** The horn's own low note, which it never plays. */
const LOW = 38.89;
export const harmonic = (n: number): number => LOW * n;
/** A beat, s. Everything that has one is in step with everything else. */
export const BEAT = 0.9;

/** `enters`: the kit's own field once its patch is in (a layer that begins at its beginning, on the ground's next multiple of so many s). */
export type Drawn = Extract<AudioBed, { readonly draw: unknown }> & { readonly enters?: number };

/** A place among the others: level dB, side -1 to 1, and how much of it the wood hears, dB. */
export type Place = { readonly gain?: number; readonly pan?: number; readonly far?: number };

/** Where it is played: the wood; a house of thick walls and long corridors; the hall over the King. */
export type Room = "wood" | "house" | "hall";
const LONG: Readonly<Record<Room, number>> = { wood: 2.4, house: 0.9, hall: 2.1 };

/** Walls: many close answers and a floor that goes at once, boxy; or a hall with people and hangings in it, which goes on a little and gets darker. */
function walls(ctx: BaseAudioContext, rng: Rng, hall: boolean): Float32Array {
  const rate = ctx.sampleRate;
  const x = new Float32Array(Math.ceil(LONG[hall ? "hall" : "house"] * rate));
  let low = 0;
  let boxy = 0;
  let last = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / rate;
    const u = t / (hall ? 1.9 : 0.62);
    low += (rng() * 2 - 1 - low) * (hall ? 0.5 * Math.exp(-1.9 * t) + 0.03 : 0.34 * Math.exp(-3 * t) + 0.05);
    // What a small room keeps: a little of 190 Hz.
    boxy += low * 0.12 - boxy * 0.02 - last * 0.0007;
    last += boxy;
    x[i] = (low + (hall ? 0 : 0.25 * boxy)) * Math.exp(-6.9 * u) * Math.min(1, t / (hall ? 0.03 : 0.004));
  }
  const sum = Math.sqrt(x.reduce((s, v) => s + v * v, 0));
  return x.map((v) => v / sum);
}

/** What the wood gives back: the near trunks one by one, a short dark floor, and the slope across, once from each side. */
function wood(ctx: BaseAudioContext, rng: Rng, side: 0 | 1): Float32Array {
  const rate = ctx.sampleRate;
  const x = new Float32Array(Math.ceil(2.4 * rate));
  const noise = (): number => rng() * 2 - 1;
  for (let k = 0; k < 70; k++) {
    const t = 0.009 + 0.34 * rng() ** 1.7;
    const i = Math.round(t * rate);
    const a = noise() * Math.exp(-t * 9);
    for (let j = 0; j < 5; j++) x[i + j]! += a * [0.3, 0.7, 1, 0.6, 0.25][j]!;
  }
  let low = 0;
  let slope = 0;
  const back = side === 0 ? 0.63 : 0.87;
  for (let i = 0; i < x.length; i++) {
    const t = i / rate;
    low += (noise() - low) * (0.32 * Math.exp(-t * 1.6) + 0.03);
    slope += (noise() - slope) * 0.13;
    const hill = Math.exp(-(((t - back) / 0.045) ** 2)) + 0.45 * Math.exp(-(((t - back * 1.72) / 0.08) ** 2));
    x[i]! += 0.5 * low * Math.exp(-t * 4.2) * Math.min(1, t / 0.02) + 1.1 * slope * hill;
  }
  const sum = Math.sqrt(x.reduce((s, v) => s + v * v, 0));
  return x.map((v) => v / sum);
}

/** A desk for one loop: `seconds` round, with `tail` more that is laid over the beginning. */
export class Desk {
  readonly ctx: BaseAudioContext;
  readonly rng: Rng;
  readonly seconds: number;
  readonly tail: number;
  readonly near: GainNode;
  /** A loop of many beats goes through what it has more than once, and never twice alike: which time this is, and when it begins, s. */
  pass = 0;
  from = 0;
  private readonly far: GainNode;

  constructor(ctx: BaseAudioContext, id: string, seconds: number, tail: number, gain: number, where: Room = "wood") {
    this.ctx = ctx;
    this.rng = mulberry32([...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5));
    this.seconds = seconds;
    this.tail = tail;
    const out = ctx.createGain();
    out.gain.value = db(gain);
    out.connect(ctx.destination);
    const low = this.filter("highpass", 34, 0.6);
    low.connect(out);
    this.near = ctx.createGain();
    this.near.connect(low);
    const room = ctx.createConvolver();
    room.normalize = false;
    const buffer = ctx.createBuffer(2, Math.ceil(LONG[where] * ctx.sampleRate), ctx.sampleRate);
    for (const side of [0, 1] as const) buffer.getChannelData(side).set(where === "wood" ? wood(ctx, this.rng, side) : walls(ctx, this.rng, where === "hall"));
    room.buffer = buffer;
    this.far = ctx.createGain();
    this.far.connect(room).connect(low);
  }

  /** Lets the page draw a frame: a loop takes some tens of ms to lay out. */
  rest(): Promise<void> {
    return new Promise((go) => setTimeout(go, 0));
  }
  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }
  /** The bars as they are written, and then again and again in another order till the loop is full; the first stays the first of each round, since that is what the rest is heard against. */
  private rounds(bars: readonly string[]): readonly string[] {
    const many = Math.round(this.seconds / ((bars[0]!.length / 2) * BEAT)), order = bars.map((_, i) => i);
    while (order.length < many) {
      const k = order.length % bars.length === 0 ? 0 : Math.floor(this.rng() * bars.length);
      order.push(k === order.at(-1) ? (k + 1) % bars.length : k);
    }
    return order.slice(0, many).map((k) => bars[k]!);
  }
  /** Marks (`marks`) for the whole loop; past the first time through, a soft one is left out here and put in there. */
  marks(bars: readonly string[]): ReturnType<typeof marks> {
    return marks(this.rounds(bars).map((bar, b) => (b < bars.length ? bar : [...bar].map((c, i) => (c === "o" && this.rng() < 0.4 ? "." : c === "." && i % 2 === 1 && this.rng() < 0.05 ? "o" : c)).join(""))));
  }
  /** A line of plucked notes for the whole loop, a letter each. */
  line(bars: readonly string[]): string {
    return this.rounds(bars).join("");
  }
  /** The nearest pitch that goes round a whole number of times in the loop, so what never stops meets itself. */
  whole(f: number): number {
    return Math.round(f * this.seconds) / this.seconds;
  }
  filter(type: BiquadFilterType, f: number, q = 0.7, gain = 0): BiquadFilterNode {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = Math.min(f, this.ctx.sampleRate * 0.45);
    b.Q.value = q;
    b.gain.value = gain;
    return b;
  }
  gain(g: number): GainNode {
    const n = this.ctx.createGain();
    n.gain.value = g;
    return n;
  }

  place(o: Place = {}): GainNode {
    const g = this.gain(db(o.gain ?? 0));
    const side = this.ctx.createStereoPanner();
    side.pan.value = o.pan ?? 0;
    g.connect(side).connect(this.near);
    if (o.far !== undefined) side.connect(this.gain(db(o.far))).connect(this.far);
    return g;
  }
  /** Heard only as the wood gives it back. */
  away(gain: number): GainNode {
    const g = this.gain(db(gain));
    g.connect(this.far);
    return g;
  }

  /** A way past her: what is played into it from `at` on, s, goes from one side to the other in so many seconds. */
  across(at: number, seconds: number, from: number, to: number, o: { readonly gain: number; readonly far: number }): GainNode {
    const g = this.gain(db(o.gain)), side = this.ctx.createStereoPanner();
    side.pan.setValueAtTime(from, this.from + at);
    side.pan.linearRampToValueAtTime(to, this.from + at + seconds);
    g.connect(side).connect(this.near);
    side.connect(this.away(o.far));
    return g;
  }

  /** `f` over the round (0 to 1), on a parameter, for the whole loop and its tail. */
  curve(p: AudioParam, f: (round: number) => number, points = 500): void {
    const end = this.seconds + this.tail;
    p.setValueCurveAtTime(Float32Array.from({ length: points }, (_, i) => f(((i / (points - 1)) * end) / this.seconds)), 0, end);
  }
  /** A slow wander between 0 and 1 that meets itself after a round. */
  wander(turns: number): (round: number) => number {
    const parts = [[turns, 0.5], [Math.max(1, Math.round(turns * 0.6)), 0.32], [Math.max(1, Math.round(turns * 1.7)), 0.18]].map(([k, a]) => ({ k: k!, a: a!, ph: this.rng() * 2 * Math.PI }));
    return (r) => 0.5 + 0.5 * parts.reduce((x, p) => x + p.a * Math.sin(2 * Math.PI * p.k * r + p.ph), 0);
  }
  /** What never stops: in over the tail's length, and out over it past the end, so the round before runs into this one. */
  hold(to: AudioNode, alike: boolean): GainNode {
    const g = this.ctx.createGain();
    const curve = (up: boolean): Float32Array<ArrayBuffer> => Float32Array.from({ length: 64 }, (_, i) => {
      const x = up ? i / 63 : 1 - i / 63;
      return alike ? x : Math.sin((x * Math.PI) / 2);
    });
    g.gain.setValueCurveAtTime(curve(true), 0, this.tail);
    g.gain.setValueCurveAtTime(curve(false), this.seconds, this.tail);
    g.connect(to);
    return g;
  }
  /** Soft noise, `seconds` of it, its own join crossfaded. */
  air(seconds: number): AudioBufferSourceNode {
    const { sampleRate: rate } = this.ctx;
    const n = Math.floor(seconds * rate);
    const f = Math.floor(n / 10);
    const x = new Float32Array(n + f);
    let [a, b, c] = [0, 0, 0];
    for (let i = -2000; i < x.length; i++) {
      const w = this.rng() * 2 - 1;
      a = 0.99765 * a + w * 0.099046;
      b = 0.963 * b + w * 0.2965164;
      c = 0.57 * c + w * 1.0526913;
      if (i >= 0) x[i] = (a + b + c + w * 0.1848) * 0.12;
    }
    const buffer = this.ctx.createBuffer(1, n, rate);
    const o = buffer.getChannelData(0);
    o.set(x.subarray(0, n));
    for (let i = 0; i < f; i++) {
      const u = ((i / f) * Math.PI) / 2;
      o[i] = x[i]! * Math.sin(u) + x[n + i]! * Math.cos(u);
    }
    const s = this.ctx.createBufferSource();
    s.buffer = buffer;
    s.loop = true;
    s.start(0);
    s.stop(this.seconds + this.tail);
    return s;
  }

  /** A short dry thing worked out by `draw`, to be played as often as wanted. */
  thing(seconds: number, draw: (t: Take) => void): AudioBuffer {
    const t = new Take(seconds, Math.floor(this.rng() * 2 ** 31), this.ctx.sampleRate);
    draw(t);
    const n = Math.ceil(t.x.length / 12);
    for (let i = 0; i < n; i++) t.x[t.x.length - 1 - i]! *= i / n;
    const b = this.ctx.createBuffer(1, t.x.length, this.ctx.sampleRate);
    b.getChannelData(0).set(t.x);
    return b;
  }
  play(b: AudioBuffer, to: AudioNode, at: number, gain = 1, rate = 1): void {
    const s = this.ctx.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = rate;
    s.connect(this.gain(gain * (this.pass === 0 ? 1 : this.between(0.8, 1.08)))).connect(to);
    s.start(this.from + at);
  }

  private readonly shapes = new Map<string, PeriodicWave>();
  private wave(id: string, parts: number, a: (n: number) => number): PeriodicWave {
    const had = this.shapes.get(id);
    if (had !== undefined) return had;
    const im = Float32Array.from({ length: parts + 1 }, (_, n) => (n === 0 ? 0 : a(n)));
    const w = this.ctx.createPeriodicWave(new Float32Array(parts + 1), im);
    this.shapes.set(id, w);
    return w;
  }

  /**
   * A horn with no valves, on one of its own notes. `loud` 0 to 1: how hard it is blown, which is mostly how bright it
   * is. The lip finds the note from under it and lets it sag as it goes.
   */
  horn(to: AudioNode, n: number, at: number, dur: number, loud = 0.4, o: { readonly rise?: number; readonly swell?: boolean } = {}): void {
    const { ctx } = this;
    at += this.from;
    const f = harmonic(n);
    const rise = Math.min(o.rise ?? 0.11, dur * 0.4);
    const end = at + dur;
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(this.wave("horn", 24, (k) => (k <= 5 ? 1 : (5 / k) ** 1.3) * (k === 1 ? 0.75 : 1)));
    osc.frequency.value = f;
    const c = osc.detune;
    c.setValueAtTime(-this.between(35, 80), at);
    c.linearRampToValueAtTime(this.between(-6, 6), at + rise * 0.9);
    c.linearRampToValueAtTime(this.between(-7, 5), at + dur * 0.7);
    c.linearRampToValueAtTime(-this.between(14, 34), end + 0.14);
    const lip = this.filter("lowpass", f * 1.4, 0.9);
    const top = Math.min(ctx.sampleRate * 0.42, f * (1.7 + 6.5 * loud) + 260 * loud);
    lip.frequency.setValueAtTime(f * 1.1, at);
    lip.frequency.linearRampToValueAtTime(top, at + rise * 1.5);
    lip.frequency.linearRampToValueAtTime(o.swell === true ? top * 1.25 : top * 0.72, end - dur * 0.15);
    lip.frequency.linearRampToValueAtTime(f, end + 0.16);
    const g = ctx.createGain();
    const a = 0.16 + 0.22 * loud;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(a * (o.swell === true ? 0.55 : 1), at + rise);
    g.gain.linearRampToValueAtTime(a * (o.swell === true ? 1.1 : 0.78), end - dur * 0.12);
    g.gain.linearRampToValueAtTime(0, end + 0.17);
    const bell = this.filter("peaking", 520, 0.8, 4);
    osc.connect(lip).connect(bell).connect(g).connect(to);
    osc.start(at);
    osc.stop(end + 0.2);
  }

  /** The box a string stands on. */
  box(to: AudioNode): AudioNode {
    const into = this.filter("peaking", 225, 3.2, 6);
    into.connect(this.filter("peaking", 430, 3.5, 5)).connect(this.filter("peaking", 1050, 2.2, 4)).connect(this.filter("highshelf", 2600, 0.7, -9)).connect(to);
    return into;
  }

  /**
   * One gut string under a wheel or an endless bow, for the whole loop. `press`: how hard, over the round (0 to 1): it
   * grows brighter, and past the half the loose foot of its bridge begins to rattle on the belly.
   */
  gut(to: AudioNode, f: number, press: (round: number) => number, o: { readonly rattle?: number; readonly level?: number } = {}): void {
    const { ctx } = this;
    const tone = this.whole(f);
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = tone;
    const bow = this.filter("lowpass", f * 5, 0.8);
    this.curve(bow.frequency, (r) => f * (2.6 + 9 * press(r)));
    const g = this.gain(1);
    this.curve(g.gain, (r) => (o.level ?? 0.2) * (0.45 + 0.55 * press(r)));
    osc.connect(bow).connect(g).connect(this.hold(this.box(to), true));
    osc.start(0);
    osc.stop(this.seconds + this.tail);
    if (o.rattle === undefined) return;
    // The foot leaves the wood once a turn of the string, when it is driven hard enough, and comes down again.
    const drive = ctx.createOscillator();
    drive.frequency.value = tone;
    const hard = this.gain(0);
    this.curve(hard.gain, (r) => 0.25 + 0.8 * press(r));
    const foot = ctx.createWaveShaper();
    foot.curve = Float32Array.from({ length: 2049 }, (_, i) => {
      const x = i / 1024 - 1;
      return x < 0.62 ? 0 : ((x - 0.62) / 0.38) ** 0.6;
    });
    const wood = this.filter("bandpass", 1350, 1.1);
    drive.connect(hard).connect(foot).connect(this.filter("highpass", 520, 0.7)).connect(wood).connect(this.hold(this.gainTo(to, o.rattle), true));
    drive.start(0);
    drive.stop(this.seconds + this.tail);
  }
  gainTo(to: AudioNode, g: number): GainNode {
    const n = this.gain(g);
    n.connect(to);
    return n;
  }

  /** One short stroke of a bow, all bite and no song; or a longer one that slides from `f` to `to`. */
  stroke(out: AudioNode, f: number, at: number, dur: number, hard: number, slide = f): void {
    const { ctx } = this;
    at += this.from;
    const end = at + dur;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(f * 1.012, at);
    osc.frequency.exponentialRampToValueAtTime(f, at + 0.05);
    if (slide !== f) osc.frequency.exponentialRampToValueAtTime(slide, end);
    const lp = this.filter("lowpass", f * 3, 1.1);
    lp.frequency.setValueAtTime(f * (3 + 12 * hard), at);
    lp.frequency.exponentialRampToValueAtTime(f * (2.2 + 3 * hard), at + Math.min(0.3, dur * 0.7));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.3 * (0.4 + 0.6 * hard), at + 0.022);
    g.gain.linearRampToValueAtTime(0.17 * (0.4 + 0.6 * hard), at + dur * 0.5);
    g.gain.linearRampToValueAtTime(0, end + 0.06);
    osc.connect(lp).connect(g).connect(out);
    osc.start(at);
    osc.stop(end + 0.08);
  }
}

/** Marks in bars: x a stroke, X a hard one, o a soft one; each with where it falls, in eighths. */
export const marks = (bars: readonly string[]): readonly { readonly i: number; readonly at: number; readonly how: number }[] =>
  [...bars.join("")].flatMap((c, i) => (c === "." ? [] : [{ i, at: (i * BEAT) / 2, how: c === "X" ? 1 : c === "x" ? 0.62 : 0.34 }]));

/** A gut string plucked near its middle: the parts of a string, the high ones gone first. */
export const plucked = (f: number, t = 0.9): Body => Array.from({ length: 11 }, (_, i) => i + 1).map((k) => ({ f: f * k * (1 + 0.0004 * k * k), t: t * k ** -1.15, a: Math.abs(Math.sin(k * 1.35)) * k ** (k < 4 ? 0.25 : -0.35) }));

/** A loop of so many beats, gone through `passes` times (`Desk.pass`). `rate`: a dark one needs less. */
export function loop(id: string, beats: number, tail: number, rate: number, gain: number, lay: (d: Desk) => void | Promise<void>, layerOf?: string, where: Room = "wood", passes = 1): Drawn {
  const once = beats * BEAT, seconds = once * passes;
  const draw = async (ctx: BaseAudioContext): Promise<void> => {
    const d = new Desk(ctx, id, seconds, tail, gain, where);
    for (; d.pass < passes; d.pass++, d.from += once) await lay(d);
  };
  return { seconds, tail, rate, ...(layerOf === undefined ? {} : { layerOf }), draw };
}

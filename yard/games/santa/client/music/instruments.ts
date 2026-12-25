// What the music is played on, each drawn a note at a time in the page: things that stand in a house at night. No recording and no file.
// A drawn note serves the two keys on either side of it as well, a little faster or slower.

import { mulberry32 } from "../../../../packages/shell/src/audio/synth.ts";

export type Name = "box" | "celesta" | "bell" | "spring" | "bass" | "piano" | "tick" | "tock" | "floor" | "far" | "machine" | "relay" | "chain" | "pluck" | "fan" | "pager" | "pulse" | "drone" | "works";

/** A partial: how many times the note, how loud, and how long to a thousandth, s. */
type Partial3 = readonly [ratio: number, amp: number, falls: number];
type Kind = {
  readonly rate: number;
  /** How long a note is drawn, s. */
  readonly seconds: number;
  /** Keys between two drawn ones. */
  readonly every: number;
  /** Beside the others, dB, for a note struck with all force. */
  readonly loud: number;
  /** Where it stands, -1 to 1, and how much of it goes into the room. */
  readonly side: number;
  readonly room: number;
  /** How fast it dies once it is let go, s. Absent: nobody stops it. */
  readonly damps?: number;
  readonly draw: (x: Float32Array, rate: number, f: number, rng: () => number) => void;
};

const TAU = 2 * Math.PI;
export const hertz = (key: number): number => 440 * 2 ** ((key - 69) / 12);

/** Struck once, everything it has rings and dies away, each part in its own time. */
function rings(x: Float32Array, rate: number, f: number, parts: readonly Partial3[], from = 0): void {
  for (const [ratio, amp, falls] of parts) {
    const w = (TAU * f * ratio) / rate;
    if (w > 2.7) continue;
    const r = 10 ** (-3 / (falls * rate)), c = 2 * r * Math.cos(w), rr = r * r, n = Math.min(x.length, from + Math.ceil(falls * 1.2 * rate));
    let y1 = 0, y2 = (-amp * Math.sin(w)) / r;
    for (let i = from; i < n; i++) {
      const y = c * y1 - rr * y2;
      x[i]! += y1;
      y2 = y1;
      y1 = y;
    }
  }
}
/** A knock of noise: under `to` Hz and over `over`, gone in `falls` s. */
function knocks(x: Float32Array, rate: number, rng: () => number, amp: number, to: number, falls: number, over = 0, from = 0): void {
  const a = 1 - Math.exp((-TAU * to) / rate), b = 1 - Math.exp((-TAU * over) / rate), n = Math.min(x.length, from + Math.ceil(falls * 5 * rate));
  let low = 0, deep = 0;
  for (let i = from; i < n; i++) {
    low += a * (rng() * 2 - 1 - low);
    deep += b * (low - deep);
    x[i]! += amp * (low - deep) * Math.exp(-(i - from) / (falls * rate));
  }
}

const KINDS: Readonly<Record<Name, Kind>> = {
  // A comb of steel teeth in a small box, plucked by a pin.
  box: { rate: 32_000, seconds: 2.6, every: 3, loud: -13, side: 0.22, room: 0.5, damps: 0.35, draw: (x, rate, f, rng) => {
    rings(x, rate, f, [[1, 0.8, 2.3], [1.0016, 0.22, 2], [2.004, 0.1, 0.9], [3.01, 0.05, 0.5], [6.27, 0.13, 0.34], [9.1, 0.03, 0.12]]);
    knocks(x, rate, rng, 0.16, 7000, 0.003, 1800);
  } },
  // Plates of steel over boxes of wood, struck by felt.
  celesta: { rate: 32_000, seconds: 1.8, every: 3, loud: -16, side: -0.3, room: 0.7, draw: (x, rate, f, rng) => {
    rings(x, rate, f, [[1, 0.9, 1.6], [2.0, 0.08, 0.8], [4.02, 0.16, 0.5], [6.9, 0.05, 0.16]]);
    knocks(x, rate, rng, 0.1, 2600, 0.005, 300);
    softly(x, rate, 0.002);
  } },
  // Bronze, low: what it hums, what it is called by, and the small third that makes a bell sad.
  bell: { rate: 24_000, seconds: 6.5, every: 5, loud: -9, side: -0.12, room: 0.6, draw: (x, rate, f, rng) => {
    rings(x, rate, f, [[0.5, 0.42, 7], [0.5012, 0.2, 6], [1, 0.55, 4.6], [1.002, 0.24, 4], [1.189, 0.36, 3.4], [1.5, 0.16, 2.2], [2, 0.5, 2.6], [2.007, 0.2, 2.2], [2.52, 0.18, 1.2], [3.01, 0.2, 1], [4.16, 0.17, 0.7], [5.43, 0.1, 0.4], [6.79, 0.07, 0.25], [8.2, 0.04, 0.14]]);
    knocks(x, rate, rng, 0.25, 1800, 0.012, 120);
  } },
  // The coiled wire in a clock that the hammer strikes: none of what it has fits together.
  spring: { rate: 32_000, seconds: 4, every: 5, loud: -14, side: 0.4, room: 0.5, draw: (x, rate, f, rng) => {
    rings(x, rate, f, [[1, 0.5, 3.6], [1.004, 0.3, 3.2], [2.76, 0.4, 2.2], [2.773, 0.22, 2], [5.4, 0.26, 1.1], [5.43, 0.14, 1], [8.93, 0.12, 0.5], [13.3, 0.05, 0.2]]);
    knocks(x, rate, rng, 0.3, 5200, 0.004, 500);
  } },
  // A thick string, pulled with a finger.
  bass: { rate: 24_000, seconds: 2.4, every: 3, loud: -7, side: -0.05, room: 0.18, damps: 0.16, draw: (x, rate, f, rng) => {
    const parts: Partial3[] = [];
    for (let k = 1; k * f < 2600 && k <= 26; k++) parts.push([k * Math.sqrt(1 + 0.00012 * k * k), (Math.abs(Math.sin(Math.PI * k * 0.17)) + 0.08) / k ** 0.92 * (0.8 + 0.4 * rng()), 2.6 / (1 + 0.24 * (k - 1))]);
    rings(x, rate, f, parts);
    knocks(x, rate, rng, 0.3, 900, 0.009, 90);
    softly(x, rate, 0.003);
  } },
  // An upright with the felt let down between hammer and string, for the sake of the neighbours.
  piano: { rate: 24_000, seconds: 3, every: 3, loud: -9, side: -0.18, room: 0.3, damps: 0.12, draw: (x, rate, f, rng) => {
    const edge = 620 + f * 1.25, stiff = Math.max(0.00008, 10 ** ((69 + 12 * Math.log2(f / 440) - 60) / 26 - 3.5)), parts: Partial3[] = [];
    for (let k = 1; k <= 16; k++) {
      const at = k * Math.sqrt(1 + stiff * k * k), hz = at * f;
      if (hz > 5200) break;
      const amp = ((0.25 + Math.abs(Math.sin(Math.PI * k * 0.121))) / k ** 0.55 / (1 + (hz / edge) ** 2) ** 0.9) * (0.75 + 0.5 * rng()), falls = 0.5 + 0.0009 * hz;
      parts.push([at * 0.9998, amp * 0.62, 2.4 / falls], [at * 1.0004, amp * 0.38, 6 / falls]);
    }
    rings(x, rate, f, parts);
    knocks(x, rate, rng, 0.42, 700, 0.012, 60);
    softly(x, rate, 0.004);
  } },
  tick: { rate: 32_000, seconds: 0.12, every: 99, loud: -21, side: 0.45, room: 0.25, draw: (x, rate, _, rng) => {
    rings(x, rate, 2350, [[1, 0.7, 0.035], [1.71, 0.4, 0.022], [2.9, 0.2, 0.012], [0.31, 0.5, 0.05]]);
    knocks(x, rate, rng, 0.7, 9000, 0.0014, 1500);
  } },
  tock: { rate: 32_000, seconds: 0.14, every: 99, loud: -23, side: 0.45, room: 0.25, draw: (x, rate, _, rng) => {
    rings(x, rate, 1640, [[1, 0.7, 0.04], [1.83, 0.36, 0.024], [2.7, 0.2, 0.012], [0.33, 0.6, 0.06]]);
    knocks(x, rate, rng, 0.6, 7000, 0.0016, 1000);
  } },
  // The clock he sits on: as high as a house, and one hears its wheels.
  works: { rate: 24_000, seconds: 0.5, every: 99, loud: -10, side: 0, room: 0.6, draw: (x, rate, _, rng) => {
    rings(x, rate, 196, [[1, 1, 0.13], [1.63, 0.5, 0.08], [2.42, 0.4, 0.1], [5.9, 0.26, 0.05], [9.3, 0.16, 0.03]]);
    knocks(x, rate, rng, 0.7, 2600, 0.004, 300);
    rings(x, rate, 1130, [[1, 0.12, 0.04], [1.9, 0.07, 0.02]], Math.round(0.07 * rate));
  } },
  // A board that gives under a heavy foot, and comes back.
  floor: { rate: 24_000, seconds: 0.5, every: 99, loud: -13, side: 0.1, room: 0.35, draw: (x, rate, _, rng) => {
    rings(x, rate, 74, [[1, 1, 0.16], [1.52, 0.4, 0.1]]);
    knocks(x, rate, rng, 0.5, 420, 0.02, 40);
    for (let i = 0; i < 9; i++) rings(x, rate, 250 + 170 * Math.sin((i / 9) * Math.PI) + 40 * rng(), [[1, 0.1, 0.05], [2.32, 0.06, 0.03], [3.9, 0.03, 0.02]], Math.round((0.09 + 0.027 * i + 0.012 * rng()) * rate));
  } },
  // The same bronze across a valley: only what the wind lets through, and it has no stroke.
  far: { rate: 16_000, seconds: 6, every: 5, loud: -17, side: 0.35, room: 1.5, draw: (x, rate, f) => {
    rings(x, rate, f, [[0.5, 0.4, 6.5], [1, 0.6, 5], [1.003, 0.3, 4.6], [1.189, 0.34, 3.6], [1.5, 0.12, 2.4], [2, 0.3, 2.4], [2.52, 0.06, 1]]);
    softly(x, rate, 0.05);
  } },
  // A small bad loudspeaker behind a sheet of tin.
  machine: { rate: 24_000, seconds: 1, every: 4, loud: -19, side: 0, room: 0.12, damps: 0.03, draw: (x, rate, f) => {
    for (let i = 0; i < x.length; i++) {
      const t = i / rate, w = 0.004 * Math.sin(TAU * 5.3 * t);
      let y = 0;
      for (let k = 1; k * f < 4200; k += 2) y += Math.sin(TAU * k * f * t + k * w * 30) / k * (k * f < 500 ? (k * f) / 500 : 1);
      x[i] = y * Math.exp(-t / 0.5) * Math.min(1, t / 0.004);
    }
  } },
  relay: { rate: 32_000, seconds: 0.2, every: 99, loud: -22, side: 0.15, room: 0.2, draw: (x, rate, _, rng) => {
    rings(x, rate, 610, [[1, 0.8, 0.06], [2.37, 0.5, 0.04], [4.9, 0.3, 0.02]]);
    knocks(x, rate, rng, 0.8, 5000, 0.002, 700);
    knocks(x, rate, rng, 0.4, 5000, 0.002, 700, Math.round(0.034 * rate));
  } },
  // A string of gut on a small box of thin wood, and a thumb.
  pluck: { rate: 24_000, seconds: 2, every: 3, loud: -9, side: 0.14, room: 0.3, damps: 0.14, draw: (x, rate, f, rng) => {
    const parts: Partial3[] = [], long = 1.9 * (196 / f) ** 0.4;
    for (let k = 1; k * f < 5200 && k <= 18; k++) parts.push([k * Math.sqrt(1 + 0.00006 * k * k), ((Math.abs(Math.sin(Math.PI * k * 0.23)) + 0.05) / k ** 1.05) * (0.8 + 0.4 * rng()), long / (1 + 0.34 * (k - 1))]);
    rings(x, rate, f, parts);
    knocks(x, rate, rng, 0.34, 1500, 0.006, 140);
    softly(x, rate, 0.002);
  } },
  // One blade after the other under a ceiling, and the hook it all hangs on.
  fan: { rate: 16_000, seconds: 0.42, every: 99, loud: -15, side: 0.3, room: 0.4, draw: (x, rate, _, rng) => {
    let low = 0, deep = 0;
    for (let i = 0; i < x.length; i++) {
      low += 0.2 * (rng() * 2 - 1 - low);
      deep += 0.045 * (low - deep);
      x[i] = (low - deep) * Math.sin(Math.PI * Math.min(1, i / (0.36 * rate))) ** 3;
    }
    rings(x, rate, 830, [[1, 0.05, 0.05], [2.1, 0.03, 0.03]], Math.round(0.17 * rate));
  } },
  // What a thing on a belt has for a voice, heard through a coat.
  pager: { rate: 24_000, seconds: 1.4, every: 4, loud: -20, side: 0.24, room: 0.35, damps: 0.03, draw: (x, rate, f) => {
    for (let i = 0; i < x.length; i++) { const t = i / rate, w = TAU * f * t; x[i] = (Math.sin(w) + 0.24 * Math.sin(3 * w) + 0.07 * Math.sin(5 * w)) * Math.exp(-t / 0.8); }
    softly(x, rate, 0.004);
  } },
  // A motor in a wall that starts and is stopped at once.
  pulse: { rate: 24_000, seconds: 0.7, every: 3, loud: -11, side: -0.16, room: 0.2, damps: 0.05, draw: (x, rate, f) => {
    rings(x, rate, f, Array.from({ length: 14 }, (_, i): Partial3 => [i + 1, 1 / (i + 1) ** 1.15 / (1 + ((i + 1) * f / 1500) ** 2), 0.75 / (1 + 0.42 * i)]).filter(([k]) => k * f < 4000));
    softly(x, rate, 0.005);
  } },
  // The hum of a hall full of cabinets, that has found a note.
  drone: { rate: 16_000, seconds: 3.4, every: 3, loud: -14, side: 0, room: 0.5, damps: 0.24, draw: (x, rate, f) => {
    for (let k = 1; k * f < 1500 && k <= 12; k++) { const amp = 1 / k ** 0.8 / (1 + (k * f / 520) ** 2), beats = 0.3 + 0.11 * k; for (let i = 0; i < x.length; i++) { const t = i / rate; x[i]! += amp * Math.sin(TAU * k * f * t + k) * (1 - 0.3 * Math.sin(TAU * beats * t)); } }
    softly(x, rate, 0.13);
  } },
  // One link after the other over the edge of a roof, a good way off.
  chain: { rate: 24_000, seconds: 2.2, every: 99, loud: -20, side: -0.5, room: 0.9, draw: (x, rate, _, rng) => {
    for (let i = 0; i < 17; i++) {
      const at = Math.round((0.05 + 1.5 * (i / 17) ** 0.85 + 0.05 * rng()) * rate), f = 330 + 260 * rng(), a = Math.sin(((i + 1) / 18) * Math.PI) * (0.5 + 0.5 * rng());
      rings(x, rate, f, [[1, 0.22 * a, 0.12], [2.71, 0.2 * a, 0.16], [4.3, 0.12 * a, 0.1], [6.1, 0.06 * a, 0.06]], at);
      knocks(x, rate, rng, 0.5 * a, 900, 0.045, 110, at);
    }
  } },
};
/** Nothing begins with a click. */
function softly(x: Float32Array, rate: number, seconds: number): void {
  for (let i = 0; i < seconds * rate; i++) x[i]! *= Math.sin(((Math.PI / 2) * i) / (seconds * rate)) ** 2;
}

export type Sounding = { readonly buffer: AudioBuffer; /** How much faster than drawn. */ readonly rate: number };
export const kindOf = (name: Name): Kind => KINDS[name];

const drawn = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();
/** The note of an instrument by its key, drawn the first time it is wanted. */
export function noteOf(ctx: BaseAudioContext, name: Name, key: number): Sounding {
  const k = KINDS[name], at = k.every > 90 ? 60 : Math.round(key / k.every) * k.every, id = `${name} ${at}`;
  let had = drawn.get(ctx);
  if (had === undefined) drawn.set(ctx, (had = new Map()));
  let buffer = had.get(id);
  if (buffer === undefined) {
    buffer = ctx.createBuffer(1, Math.ceil(k.seconds * k.rate), k.rate);
    const x = buffer.getChannelData(0);
    k.draw(x, k.rate, hertz(at), mulberry32(at * 977 + name.length * 31 + name.charCodeAt(0)));
    let most = 0;
    for (const v of x) most = Math.max(most, Math.abs(v));
    const out = 0.03 * k.rate;
    for (let i = 0; i < x.length; i++) x[i]! *= Math.min(1, (x.length - i) / out) / most;
    had.set(id, buffer);
  }
  return { buffer, rate: k.every > 90 ? 2 ** ((key - 60) / 12) : 2 ** ((key - at) / 12) };
}

const rooms = new WeakMap<BaseAudioContext, Map<number, AudioBuffer>>();
/** A room by how long it answers, s: noise that dies away, what is bright in it first, and the two sides not alike. */
export function roomOf(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  let had = rooms.get(ctx);
  if (had === undefined) rooms.set(ctx, (had = new Map()));
  const is = had.get(seconds);
  if (is !== undefined) return is;
  const rate = ctx.sampleRate, n = Math.ceil(seconds * rate), late = 0.012 * rate, buf = ctx.createBuffer(2, n, rate), rng = mulberry32(2512), deepens = 1 - Math.exp((-TAU * 170) / rate);
  for (const c of [0, 1]) {
    const d = buf.getChannelData(c);
    let low = 0, deep = 0, sum = 0, opens = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      if (i % 64 === 0) opens = 1 - Math.exp((-TAU * 3000 * (1 - 0.75 * u)) / rate);
      low += opens * (rng() * 2 - 1 - low);
      deep += deepens * (low - deep);
      const v = i < late ? 0 : (low - deep) * Math.exp(-6.9 * u) * Math.min(1, (i - late) / (0.006 * rate));
      d[i] = v;
      sum += v * v;
    }
    for (let i = 0; i < n; i++) d[i]! /= Math.sqrt(sum);
  }
  had.set(seconds, buf);
  return buf;
}

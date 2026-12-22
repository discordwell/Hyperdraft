// Her voice: several hundred people who hum a little apart. Two ways of making it. `mass` is all of them at once, one
// held note that goes round without a seam (each overtone is a band of noise as wide as a crowd is out of tune).
// `hum` is some of them near by, each sung through on their own: late or early, sliding between notes, breathing when
// they must. Growing makes their mouths bigger, puts more of them low, and roughens the lowest.

import type { Rng } from "./kit.ts";
import { dice, hz, mix } from "./kit.ts";

/** Half the shell's rate: nothing in a bed goes above 11,000. */
export const RATE = 24_000;

export type Vowel = "mm" | "oo" | "oh" | "ah";
/** Where a mouth rings: how high, how wide, how loud. */
const MOUTHS: Readonly<Record<Vowel, readonly (readonly [f: number, wide: number, loud: number])[]>> = {
  mm: [[250, 110, 1], [1050, 200, 0.055], [2250, 300, 0.04], [3300, 400, 0.016]],
  oo: [[320, 110, 1], [780, 140, 0.26], [2300, 260, 0.045], [3200, 320, 0.025]],
  oh: [[440, 130, 1], [830, 150, 0.5], [2500, 260, 0.075], [3300, 320, 0.05]],
  ah: [[680, 160, 1], [1120, 180, 0.6], [2600, 260, 0.15], [3400, 340, 0.09]],
};
/** How loud a mouth lets a pitch out. `size`: 1 a person's, more a bigger thing's. */
function out(f: number, vowel: Vowel, size: number): number {
  let l = 0;
  for (const [at, wide, loud] of MOUTHS[vowel]) l += loud / Math.sqrt(1 + ((f - at / size) / (wide / size / 2)) ** 2);
  return l;
}
/** What a throat gives before the mouth shapes it. */
const throat = (k: number, soft: number): number => k ** -soft;

// ---------------------------------------------------------------------------
// All of them.

/** Inverse FFT in place, of a power of two. */
function unfold(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const a = re[i]!;
      re[i] = re[j]!;
      re[j] = a;
      const b = im[i]!;
      im[i] = im[j]!;
      im[j] = b;
    }
  }
  const cos = new Float64Array(n / 2);
  const sin = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i++) {
    cos[i] = Math.cos((2 * Math.PI * i) / n);
    sin[i] = Math.sin((2 * Math.PI * i) / n);
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len / 2;
    const step = n / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0, w = 0; k < half; k++, w += step) {
        const p = i + k;
        const q = p + half;
        const xr = re[q]! * cos[w]! - im[q]! * sin[w]!;
        const xi = re[q]! * sin[w]! + im[q]! * cos[w]!;
        re[q] = re[p]! - xr;
        im[q] = im[p]! - xi;
        re[p] = re[p]! + xr;
        im[p] = im[p]! + xi;
      }
  }
}

export type Mass = {
  readonly vowel: Vowel;
  /** 1: people. 1.4: something that has eaten people. */
  readonly size: number;
  /** How far apart they are, in cents. */
  readonly apart: number;
  /** How much of it is breath, 0 to 1. */
  readonly air: number;
  /** How much of a growl there is in the low ones, 0 to 1. */
  readonly rough?: number;
};
export const TURN = 2 ** 17;
/** Five and a half seconds of a crowd on one note, whose end is its beginning. */
export function mass(note: number, how: Mass, seed: number): Float32Array {
  const rng = dice(seed);
  const f = hz(note);
  const bin = RATE / TURN;
  const loud = new Float64Array(TURN / 2);
  for (let k = 1; f * k < 7000; k++) {
    const at = f * k;
    const wide = Math.max(0.35, at * (2 ** (how.apart / 1200) - 1));
    const l = (throat(k, 0.9) * out(at, how.vowel, how.size)) / Math.sqrt(wide);
    // A growl is a note shaken some thirty times a second: the same note again, a little above itself and below.
    const shake = note < 58 ? (how.rough ?? 0) : 0;
    for (const [by, much] of shake > 0 ? ([[0, 1], [-29, 0.42 * shake], [29, 0.42 * shake], [-58, 0.16 * shake], [58, 0.16 * shake]] as const) : ([[0, 1]] as const)) {
      const mid = at + by;
      const from = Math.max(2, Math.floor((mid - wide * 3) / bin));
      const to = Math.min(TURN / 2 - 1, Math.ceil((mid + wide * 3) / bin));
      for (let i = from; i <= to; i++) loud[i]! += l * much * Math.exp(-(((i * bin - mid) / wide) ** 2));
    }
  }
  if (how.air > 0) {
    const some = 32;
    for (let i = Math.ceil(300 / bin); i * bin < 7000; i += some) {
      const l = how.air * 0.012 * out(i * bin * 0.8, "ah", how.size);
      for (let k = 0; k < some; k++) loud[i + k]! += l;
    }
  }
  const re = new Float64Array(TURN);
  const im = new Float64Array(TURN);
  let all = 0;
  for (let i = 1; i < TURN / 2; i++) {
    const l = loud[i]!;
    if (l === 0) continue;
    const turn = rng() * 2 * Math.PI;
    re[i] = l * Math.cos(turn);
    im[i] = l * Math.sin(turn);
    all += (l * l) / 2;
  }
  unfold(re, im);
  const g = 0.2 / Math.sqrt(all);
  const d = new Float32Array(TURN);
  for (let i = 0; i < TURN; i++) d[i] = re[i]! * g;
  return d;
}

// ---------------------------------------------------------------------------
// Some of them.

/** A line of a song: when, which note, how long, in the bed's own beat. */
export type Sung = readonly (readonly [at: number, note: number, long: number])[];
export type Hum = {
  /** Seconds to a beat of the line. */
  readonly unit: number;
  readonly singers: number;
  readonly vowel: Vowel;
  /** How far apart they come in, in seconds: 0.03 is a choir, 0.2 a crowd that hums to itself. */
  readonly loose: number;
  readonly size?: number;
  /** The share that sings an octave under, and the share a fourth under (which nobody taught them). */
  readonly low?: number;
  readonly fourth?: number;
  /** How rough the low ones are, 0 to 1. */
  readonly rough?: number;
  /** How much of their breath is heard. */
  readonly breath?: number;
  /** Cents a second they sink on a note held past four seconds. */
  readonly tired?: number;
  /** How far round they stand: 0 in one place, 1 all about. */
  readonly wide?: number;
};
/** A line's record begins this long before its first note: they breathe in, and some are early. */
export const BEFORE = 0.9;
const AFTER = 1.1;

const TABLE = 1024;
const tables = new Map<string, Float32Array>();
/** One turn of a voice at a pitch, all of the same power. */
function turnOf(note: number, vowel: Vowel, size: number, soft: number): Float32Array {
  const id = `${note}${vowel}${size.toFixed(2)}${soft}`;
  const had = tables.get(id);
  if (had !== undefined) return had;
  const t = new Float32Array(TABLE + 1);
  const f = hz(note);
  let power = 0;
  for (let k = 1; k <= 48 && f * k < 8000; k++) {
    const l = throat(k, soft) * out(f * k, vowel, size);
    power += (l * l) / 2;
    const w = (2 * Math.PI * k) / TABLE;
    const turn = (k * k * 0.7) % 6.28;
    const c = 2 * Math.cos(w);
    let y1 = l * Math.sin(turn - w);
    let y2 = l * Math.sin(turn - 2 * w);
    for (let i = 0; i <= TABLE; i++) {
      const y = c * y1 - y2;
      y2 = y1;
      y1 = y;
      t[i]! += y;
    }
  }
  const g = 1 / Math.sqrt(power);
  for (let i = 0; i <= TABLE; i++) t[i]! *= g;
  if (tables.size > 700) tables.clear();
  tables.set(id, t);
  return t;
}

const smooth = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const bell = (rng: Rng): number => (rng() + rng() + rng() - 1.5) / 1.5;

export const humSecs = (line: Sung, how: Hum): number => BEFORE + (Math.max(...line.map(([at, , long]) => at + long)) - line[0]![0]) * how.unit + AFTER;

/** A line hummed by a number of people, on two channels. */
export function hum(seed: number, line: Sung, how: Hum): readonly [Float32Array, Float32Array] {
  const rng = dice(seed);
  const { unit, singers, vowel, loose } = how;
  const first = line[0]![0] * unit;
  const n = Math.round(humSecs(line, how) * RATE);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const STEP = 48;
  const crowd = new Float32Array(Math.ceil(n / STEP) + 1);
  for (let s = 0; s < singers; s++) {
    // Who this is: how deep, how big, how late, how sure of the note.
    const kind = s === 0 ? 1 : rng();
    const down = kind < (how.low ?? 0) ? 12 : kind < (how.low ?? 0) + (how.fourth ?? 0) ? 5 : 0;
    const size = (how.size ?? 1) * (down === 12 ? 1.16 : 1) * (0.92 + 0.08 * Math.floor(rng() * 3));
    const off = bell(rng) * 13;
    const late = bell(rng) * loose;
    const rate = 4.4 + rng() * 1.5;
    const shake = 6 + rng() * 15;
    const d1 = 0.13 + rng() * 0.2;
    const d2 = rng() * 6.28;
    const wander = 5 + rng() * 8;
    const loud = (0.55 + rng() * 0.45) * (down === 5 ? 0.62 : 1);
    const pan = (rng() * 2 - 1) * (how.wide ?? 0.8);
    const gl = Math.cos((pan + 1) * 0.785) * loud;
    const gr = Math.sin((pan + 1) * 0.785) * loud;
    const rough = down === 12 ? (how.rough ?? 0) * (0.3 + 0.4 * rng()) : 0;
    const roughAt = 23 + rng() * 14;
    const soft = 1 + 0.17 * Math.floor(rng() * 3);
    const tire = 0.4 + rng() * 1.2;
    const notes = line.map(([at, note, long], i) => {
      const from = BEFORE + at * unit - first + late + bell(rng) * loose * 0.45;
      const joined = i > 0 && at - (line[i - 1]![0] + line[i - 1]![2]) < 0.2;
      return { from, to: BEFORE + (at + long) * unit - first + late, joined, note: note - down, slide: 0.07 + rng() * 0.12, scoop: 40 + rng() * 130, breath: long * unit > 2.4 && rng() < 0.6 ? 0.9 + rng() * (long * unit - 1.7) : -9, turn: turnOf(note - down, vowel, size, soft) };
    });
    let phase = rng() * TABLE;
    let i = -1;
    let start = 0;
    let level = 0;
    for (let at = 0; at < n; at += STEP) {
      const t = at / RATE;
      while (i + 1 < notes.length && t >= notes[i + 1]!.from) {
        i++;
        if (!notes[i]!.joined) start = notes[i]!.from;
      }
      if (i < 0) continue;
      const now = notes[i]!;
      const next = notes[i + 1];
      const prev = now.joined ? notes[i - 1]! : null;
      const into = t - now.from;
      const across = prev === null ? 1 : smooth(into / now.slide);
      const bend = (prev === null ? -now.scoop * Math.exp(-into / 0.08) : (prev.note - now.note) * 100 * (1 - across)) + off - Math.min(45, (how.tired ?? 0) * tire * Math.max(0, into - 4)) + wander * Math.sin(6.28 * d1 * t + d2) + shake * smooth((into - 0.35) / 0.8) * Math.sin(6.28 * rate * t + d2);
      const long = now.to - now.from;
      let l = smooth((t - start) / 0.24) * (0.74 + 0.26 * Math.sin(Math.min(1, into / Math.max(0.3, long)) * Math.PI));
      if (now.joined) l *= 1 - 0.28 * Math.exp(-((into / 0.07) ** 2));
      if (next === undefined || !next.joined) l *= 1 - smooth((t - now.to + 0.12) / 0.6);
      if (now.breath > 0) l *= 1 - 0.95 * Math.exp(-(((into - now.breath) / 0.17) ** 2));
      if (rough > 0) l *= 1 - rough * (0.5 + 0.5 * Math.sin(6.28 * roughAt * t + 2 * Math.sin(3.1 * t)));
      crowd[at / STEP]! += l / singers;
      const inc = (hz(now.note) * 2 ** (bend / 1200) * TABLE) / RATE;
      const a = now.turn;
      const b = prev === null || across >= 1 ? null : prev.turn;
      for (let k = 0; k < STEP && at + k < n; k++) {
        const j = phase | 0;
        const y = phase - j;
        let v = a[j]! + (a[j + 1]! - a[j]!) * y;
        if (b !== null) v = v * across + (b[j]! + (b[j + 1]! - b[j]!) * y) * (1 - across);
        v *= level + ((l - level) * k) / STEP;
        left[at + k]! += v * gl;
        right[at + k]! += v * gr;
        phase += inc;
        if (phase >= TABLE) phase -= TABLE;
      }
      level = l;
    }
  }
  const g = 0.27 / Math.sqrt(singers);
  for (let i = 0; i < n; i++) {
    left[i]! *= g;
    right[i]! *= g;
  }
  if ((how.breath ?? 1) > 0) air(rng, line, how, first, crowd, STEP, left, right);
  return [left, right];
}

/** Their breath: some of it in the note, and a drawing in before each time they start. */
function air(rng: Rng, line: Sung, how: Hum, first: number, crowd: Float32Array, step: number, left: Float32Array, right: Float32Array): void {
  const much = how.breath ?? 1;
  const starts = line.filter(([at], i) => i === 0 || at - (line[i - 1]![0] + line[i - 1]![2]) >= 0.2).map(([at]) => BEFORE + at * how.unit - first);
  for (const d of [left, right]) {
    const late = rng() * 0.09;
    // Two rings of noise, a throat's.
    const ring = [820, 2100].map((f) => {
      const r = Math.exp((-Math.PI * (f * 0.42)) / RATE);
      return { a: 2 * r * Math.cos((2 * Math.PI * f) / RATE), b: r * r, g: 1 - r, y1: 0, y2: 0 };
    });
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE;
      let l = crowd[(i / step) | 0]! * 0.05;
      for (const s of starts) {
        const x = (t - (s - 0.72 + late)) / 0.62;
        if (x > 0 && x < 1) l += 0.075 * x ** 1.4 * smooth((1 - x) / 0.18);
      }
      const w = (rng() * 2 - 1) * l * much;
      let sum = 0;
      for (const r of ring) {
        const y = w * r.g * 6 + r.a * r.y1 - r.b * r.y2;
        r.y2 = r.y1;
        r.y1 = y;
        sum += y;
      }
      d[i]! += sum * 0.5;
    }
  }
}

/** What `grown` does to her voice, 0 to 1: how many near by, how many low, how big, how rough. */
export const voiceOf = (grown: number) => ({
  singers: Math.round(mix(16, 40, grown)),
  low: mix(0.22, 0.56, grown),
  fourth: grown < 0.3 ? 0 : mix(0.06, 0.2, grown),
  size: mix(1, 1.26, grown),
  rough: grown * 0.9,
  apart: mix(16, 40, grown),
});

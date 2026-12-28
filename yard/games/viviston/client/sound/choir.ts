// Her voice: several hundred people who hum a little apart. Everybody near enough to be told from the rest is sung through
// alone (`person`): a throat that gives a note, and a mouth whose rings stay where they are while the note moves, opens
// after the note has begun and shuts before it ends. They draw breath each for themselves, drift, come in late; three or
// four of any dozen are a little wrong. `mass` is a held note of such people, each stopping for breath in their own time,
// in front of a crowd too far off to be told apart; it goes round without a seam. `hum` is some of them on a line.
// Growing makes their mouths bigger, puts more of them low, and roughens the lowest.

import type { Rng } from "./kit.ts";
import { dice, hz, mix } from "./kit.ts";

/** Half the shell's rate: nothing in a bed goes above 11,000. */
export const RATE = 24_000;

export type Vowel = "mm" | "oo" | "oh" | "uh" | "ah";
/** From shut to open: a mouth is somewhere along this, and never leaps. */
const OPEN: readonly Vowel[] = ["mm", "oo", "oh", "uh", "ah"];
/** Where a mouth rings: how high, how wide, how loud. */
const MOUTHS: Readonly<Record<Vowel, readonly (readonly [f: number, wide: number, loud: number])[]>> = {
  mm: [[260, 90, 1], [1000, 170, 0.2], [2200, 240, 0.24], [3050, 320, 0.12]],
  oo: [[335, 90, 1], [800, 120, 0.5], [2250, 210, 0.26], [3050, 300, 0.18]],
  oh: [[460, 100, 1], [880, 120, 0.8], [2450, 210, 0.4], [3150, 300, 0.28]],
  uh: [[570, 110, 1], [1180, 140, 0.75], [2420, 210, 0.5], [3250, 300, 0.3]],
  ah: [[700, 130, 1], [1160, 150, 0.95], [2620, 220, 0.6], [3400, 330, 0.36]],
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
// One of them.

const STEP = 64;
const TABLE = 1024;
const most = (f: number): number => Math.min(72, Math.max(1, Math.floor(7600 / f)));
const throats = new Map<string, Float32Array>();
/** One turn of a throat with so many overtones. */
function throatOf(many: number, soft: number): Float32Array {
  const id = `${many}/${soft}`;
  const had = throats.get(id);
  if (had !== undefined) return had;
  const t = new Float32Array(TABLE + 1);
  for (let k = 1; k <= many; k++) for (let i = 0; i <= TABLE; i++) t[i]! += throat(k, soft) * Math.sin((2 * Math.PI * k * i) / TABLE);
  throats.set(id, t);
  return t;
}
const powers = new Map<string, readonly number[]>();
/** What to multiply a note by for it to be as loud in every mouth. */
function evenOf(note: number, size: number, soft: number): readonly number[] {
  const id = `${Math.round(note)}/${size.toFixed(1)}/${soft}`;
  const had = powers.get(id);
  if (had !== undefined) return had;
  const f = hz(Math.round(note));
  const all = OPEN.map((v) => {
    let p = 0;
    for (let k = 1; k <= most(f); k++) p += (throat(k, soft) * out(f * k, v, size)) ** 2 / 2;
    return 1 / Math.sqrt(p);
  });
  powers.set(id, all);
  return all;
}
const HISS = Float32Array.from({ length: 2 ** 16 }, ((rng) => () => rng() * 2 - 1)(dice(77)));

/** A person, step by step: the note in half steps, how loud, how much breath is heard, how open the mouth is (0 to 4). */
type Life = { readonly note: Float32Array; readonly loud: Float32Array; readonly air: Float32Array; readonly open: Float32Array };
const life = (n: number): Life => ({ note: new Float32Array(n), loud: new Float32Array(n), air: new Float32Array(n), open: new Float32Array(n) });
/** Who it is: how big, how soft a throat, how their mouth differs from the next one's. */
type Who = { readonly size: number; readonly soft: number; readonly mouth: readonly number[] };
const someone = (rng: Rng, size: number): Who => ({ size: size * (0.9 + 0.22 * rng()), soft: 0.75 + 0.1 * Math.floor(rng() * 4), mouth: [0, 1, 2, 3].map(() => 0.95 + 0.1 * rng()) });

/** Sings them into both ears. `round`: the last step is followed by the first. */
function person(rng: Rng, who: Who, l: Life, gl: number, gr: number, left: Float32Array, right: Float32Array, round: boolean): void {
  const steps = l.note.length;
  const mid = l.note[steps >> 1]!;
  let top = 0;
  for (const n of l.note) top = Math.max(top, n);
  const t = throatOf(most(hz(top)), who.soft);
  const even = evenOf(mid, who.size, who.soft);
  // Going round, a whole number of turns: the tuning gives way by a hair.
  let turns = 0;
  for (let i = 0; i < steps; i++) turns += (hz(l.note[i]!) * STEP) / RATE;
  const fit = round ? Math.round(turns) / turns : 1;
  let phase = rng() * TABLE;
  let hiss = Math.floor(rng() * HISS.length);
  const A = new Float64Array(4), B = new Float64Array(4), G = new Float64Array(4), y1 = new Float64Array(4), y2 = new Float64Array(4);
  const lead = round ? 60 : 0;
  if (round) for (let i = steps - lead; i < steps; i++) phase -= ((hz(l.note[i]!) * STEP) / RATE) * TABLE * fit;
  phase = ((phase % TABLE) + TABLE) % TABLE;
  let was = round ? l.loud[steps - lead - 1]! : 0;
  let wasAir = 0;
  let still = 0;
  for (let s = -lead; s < steps; s++) {
    const i = (s + steps) % steps;
    const loud = l.loud[i]!, air = l.air[i]!;
    const inc = (hz(l.note[i]!) * TABLE * fit) / RATE;
    // Nobody rings for long after they have stopped.
    still = loud === 0 && was === 0 && air === 0 && wasAir === 0 ? still + 1 : 0;
    if (still > 12) {
      phase = (phase + inc * STEP) % TABLE;
      continue;
    }
    const o = Math.max(0, Math.min(3.999, l.open[i]!)), v = Math.floor(o), x = o - v;
    const one = MOUTHS[OPEN[v]!], two = MOUTHS[OPEN[v + 1]!];
    const e = even[v]! + (even[v + 1]! - even[v]!) * x;
    for (let k = 0; k < 4; k++) {
      const p = one[k]!, q = two[k]!;
      const f = ((p[0] + (q[0] - p[0]) * x) / who.size) * who.mouth[k]!;
      const r = Math.exp((-Math.PI * (p[1] + (q[1] - p[1]) * x)) / who.size / RATE);
      const w = (2 * Math.PI * f) / RATE;
      A[k] = 2 * r * Math.cos(w);
      B[k] = r * r;
      G[k] = (k % 2 === 0 ? 1 : -1) * (p[2] + (q[2] - p[2]) * x) * (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * w) + r * r) * e;
    }
    const a0 = A[0]!, a1 = A[1]!, a2 = A[2]!, a3 = A[3]!, b0 = B[0]!, b1 = B[1]!, b2 = B[2]!, b3 = B[3]!, g0 = G[0]!, g1 = G[1]!, g2 = G[2]!, g3 = G[3]!;
    let p0 = y1[0]!, p1 = y1[1]!, p2 = y1[2]!, p3 = y1[3]!, q0 = y2[0]!, q1 = y2[1]!, q2 = y2[2]!, q3 = y2[3]!;
    const at = s * STEP;
    for (let k = 0; k < STEP; k++) {
      const j = phase | 0;
      const w = (t[j]! + (t[j + 1]! - t[j]!) * (phase - j)) * (was + ((loud - was) * k) / STEP) + HISS[hiss]! * (wasAir + ((air - wasAir) * k) / STEP);
      hiss = (hiss + 1) & 65535;
      const z0 = g0 * w + a0 * p0 - b0 * q0, z1 = g1 * w + a1 * p1 - b1 * q1, z2 = g2 * w + a2 * p2 - b2 * q2, z3 = g3 * w + a3 * p3 - b3 * q3;
      q0 = p0; p0 = z0; q1 = p1; p1 = z1; q2 = p2; p2 = z2; q3 = p3; p3 = z3;
      if (at >= 0) {
        const z = z0 + z1 + z2 + z3;
        left[at + k]! += z * gl;
        right[at + k]! += z * gr;
      }
      phase += inc;
      if (phase >= TABLE) phase -= TABLE;
    }
    y1[0] = p0; y1[1] = p1; y1[2] = p2; y1[3] = p3; y2[0] = q0; y2[1] = q1; y2[2] = q2; y2[3] = q3;
    was = loud;
    wasAir = air;
  }
}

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
const FAR = 2 ** 17;
export const TURN = 2 * FAR;
/** Five and a half seconds of a crowd on one note, too far off to be told apart, whose end is its beginning. */
function crowd(note: number, how: Mass, rng: Rng): Float32Array {
  const f = hz(note);
  const bin = RATE / FAR;
  const loud = new Float64Array(FAR / 2);
  for (let k = 1; f * k < 7000; k++) {
    const at = f * k;
    const wide = Math.max(0.35, at * (2 ** (how.apart / 1200) - 1));
    const l = (throat(k, 0.9) * out(at, how.vowel, how.size)) / Math.sqrt(wide);
    // A growl is a note shaken some thirty times a second: the same note again, a little above itself and below.
    const shake = note < 58 ? (how.rough ?? 0) : 0;
    for (const [by, much] of shake > 0 ? ([[0, 1], [-29, 0.42 * shake], [29, 0.42 * shake], [-58, 0.16 * shake], [58, 0.16 * shake]] as const) : ([[0, 1]] as const)) {
      const mid = at + by;
      const from = Math.max(2, Math.floor((mid - wide * 3) / bin));
      const to = Math.min(FAR / 2 - 1, Math.ceil((mid + wide * 3) / bin));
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
  const re = new Float64Array(FAR);
  const im = new Float64Array(FAR);
  let all = 0;
  for (let i = 1; i < FAR / 2; i++) {
    const l = loud[i]!;
    if (l === 0) continue;
    const turn = rng() * 2 * Math.PI;
    re[i] = l * Math.cos(turn);
    im[i] = l * Math.sin(turn);
    all += (l * l) / 2;
  }
  unfold(re, im);
  const g = 0.2 / Math.sqrt(all);
  const d = new Float32Array(FAR);
  for (let i = 0; i < FAR; i++) d[i] = re[i]! * g;
  return d;
}

/** Eleven seconds of people on one note, eight of them near, whose end is its beginning. */
export function mass(note: number, how: Mass, seed: number): Float32Array {
  const rng = dice(seed);
  const d = new Float32Array(TURN);
  const steps = TURN / STEP;
  const round = (2 * Math.PI) / steps;
  const base = OPEN.indexOf(how.vowel);
  const rough = note < 58 ? (how.rough ?? 0) : 0;
  const near = 8;
  for (let s = 0; s < near; s++) {
    const who = someone(rng, how.size);
    const l = life(steps);
    // Two of the eight are not quite on it.
    const off = (bell(rng) * how.apart * 0.8 + (s % 4 === 3 ? (rng() < 0.7 ? -1 : 0.7) * (24 + 14 * rng()) : 0)) / 100;
    const drift = [1, 2, 3, 5].map((n) => [n, rng() * 6.28, (0.03 + 0.05 * rng()) / Math.sqrt(n)] as const);
    const rate = Math.round((4.3 + 1.6 * rng()) * (TURN / RATE)), deep = rng() < 0.25 ? 0.01 : 0.05 + 0.13 * rng(), p1 = rng() * 6.28, p2 = rng() * 6.28, p3 = rng() * 6.28;
    const shake = Math.round((23 + 14 * rng()) * (TURN / RATE)), growl = rough * (0.35 + 0.4 * rng());
    const mouth = base + (rng() - 0.35) * 0.8, moves = 0.25 + 0.45 * rng(), slow = 1 + Math.floor(rng() * 3);
    const loud = 0.6 + 0.4 * rng();
    // When they stop for breath, once or twice in the time it takes to go round.
    const stops = [rng(), ...(rng() < 0.5 ? [rng()] : [])].map((x) => ({ at: x * steps, out: (0.16 + 0.2 * rng()) * (RATE / STEP), rest: (0.3 + 0.3 * rng()) * (RATE / STEP), back: (0.3 + 0.6 * rng()) * (RATE / STEP), air: 0.7 + 1.1 * rng() }));
    for (let i = 0; i < steps; i++) {
      const w = i * round;
      let n = off;
      for (const [k, p, m] of drift) n += m * Math.sin(k * w + p);
      n += deep * (0.6 + 0.4 * Math.sin(2 * w + p2)) * Math.sin(rate * w + p1 + 1.5 * Math.sin(3 * w + p3));
      let v = loud * (0.86 + 0.14 * Math.sin(slow * w + p2));
      let o = mouth + moves * Math.sin(slow * w + p3) + 0.2 * Math.sin(4 * w + p1);
      let air = how.air * 0.25;
      for (const b of stops) {
        const x = (i - b.at + steps) % steps;
        if (x < b.out) {
          v *= 1 - smooth(x / b.out);
          o -= 0.8 * smooth(x / b.out);
        } else if (x < b.out + b.rest) {
          v = 0;
          const y = (x - b.out) / b.rest;
          air = b.air * y * smooth((1 - y) / 0.2);
          o = 3.3;
        } else if (x < b.out + b.rest + b.back) {
          const y = (x - b.out - b.rest) / b.back;
          v *= smooth(y);
          o -= (1 - smooth(y * 1.6)) * (base + 0.4);
          n -= 0.7 * Math.exp(-y * 6);
        }
      }
      if (growl > 0) v *= 1 - growl * (0.5 + 0.5 * Math.sin(shake * w + 2 * Math.sin(3 * w + p1)));
      l.note[i] = note + n;
      l.loud[i] = v;
      l.air[i] = air;
      l.open[i] = o;
    }
    person(rng, who, l, 1, 0, d, EAR, true);
  }
  let all = 0;
  for (const x of d) all += x * x;
  const g = 0.19 / Math.sqrt(all / TURN);
  const far = crowd(note, how, rng);
  for (let i = 0; i < TURN; i++) d[i] = d[i]! * g + far[i % FAR]! * 0.28;
  return d;
}
/** An ear nobody listens with. */
const EAR = new Float32Array(TURN);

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

const smooth = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const bell = (rng: Rng): number => (rng() + rng() + rng() - 1.5) / 1.5;

export const humSecs = (line: Sung, how: Hum): number => BEFORE + (Math.max(...line.map(([at, , long]) => at + long)) - line[0]![0]) * how.unit + AFTER;

/** What is a little wrong with some of them. The first is always sure of it: it is the one the others listen to. */
const WRONG = [null, "flat", null, "late", "lost", null, "sharp", null, null] as const;

/** A line hummed by a number of people, on two channels. */
export function hum(seed: number, line: Sung, how: Hum): readonly [Float32Array, Float32Array] {
  const rng = dice(seed);
  const { unit, singers, loose } = how;
  const first = line[0]![0] * unit;
  const steps = Math.ceil((humSecs(line, how) * RATE) / STEP);
  const left = new Float32Array(steps * STEP);
  const right = new Float32Array(steps * STEP);
  const base = OPEN.indexOf(how.vowel);
  const alone = singers === 1;
  for (let s = 0; s < singers; s++) {
    // Who this is: how deep, how big, how late, how sure of the note.
    const kind = s === 0 ? 1 : rng();
    const down = kind < (how.low ?? 0) ? 12 : kind < (how.low ?? 0) + (how.fourth ?? 0) ? 5 : 0;
    const who = someone(rng, (how.size ?? 1) * (down === 12 ? 1.12 : 1));
    const wrong = singers < 5 ? null : WRONG[s % WRONG.length]!;
    const off = bell(rng) * 0.14 + (wrong === "flat" ? -0.34 : wrong === "sharp" ? 0.24 : 0);
    // Most are nearly together and a few are never.
    const late = alone ? 0 : bell(rng) * loose + rng() ** 4 * 2.2 * loose + (wrong === "late" ? 0.14 + 0.16 * rng() : 0);
    const rate = 4.3 + rng() * 1.7;
    const shake = rng() < 0.25 ? 0.02 : 0.07 + rng() * 0.17;
    // Three or four of them stand nearer than the rest.
    const loud = (s === 0 ? 1 : 0.34 + 0.8 * rng() ** 2) * (down === 5 ? 0.62 : 1) * (wrong === null ? 1 : 0.8);
    const pan = (rng() * 2 - 1) * (how.wide ?? 0.8);
    const rough = down === 12 ? (how.rough ?? 0) * (0.3 + 0.4 * rng()) : 0;
    const roughAt = 23 + rng() * 14;
    const tire = 0.4 + rng() * 1.2;
    const mouth = base + (alone ? 0.2 : 0.15 + rng() * 0.75), moves = 0.2 + 0.5 * rng(), opens = 0.09 + 0.3 * rng();
    const lost = wrong === "lost" ? 1 + Math.floor(rng() * Math.max(1, line.length - 2)) : -1;
    const astray = rng() < 0.6 ? 2 : -2;
    const notes = line.map(([at, note, long], i) => {
      const joined = i > 0 && at - (line[i - 1]![0] + line[i - 1]![2]) < 0.2;
      const from = BEFORE + at * unit - first + Math.min(0.5, late + bell(rng) * loose * 0.45) + (joined ? 0 : alone ? 0 : rng() ** 3 * 0.12);
      const air = 0.3 + 0.28 * rng();
      return { from, to: BEFORE + (at + long) * unit - first + late, joined, note: note - down, slide: 0.06 + rng() * 0.15, scoop: 0.3 + rng() * 1.5, over: 0.1 + 0.35 * rng(), mouth: (rng() - 0.5) * 0.7, air, before: 0.05 + 0.08 * rng(), breath: long * unit > 2.4 && rng() < 0.6 ? 0.9 + rng() * (long * unit - 1.7) : -9 };
    });
    const l = life(steps);
    // Two hands that are never still: a slow one and a quick one.
    let slow = 0, slowTo = 0, quick = 0;
    let i = -1;
    let start = 0;
    const much = (how.breath ?? 1) * (0.8 + 1.5 * rng() ** 2);
    for (let at = 0; at < steps; at++) {
      const t = (at * STEP) / RATE;
      if (at % 130 === 0) slowTo = bell(rng) * 0.14;
      slow += (slowTo - slow) * 0.014;
      quick += (bell(rng) * 0.16 - quick) * 0.2;
      while (i + 1 < notes.length && t >= notes[i + 1]!.from) {
        i++;
        if (!notes[i]!.joined) start = notes[i]!.from;
      }
      const next = notes[i + 1];
      // In, before a line, each for themselves.
      let air = 0;
      if (next !== undefined && !next.joined) {
        const x = (t - (next.from - next.before - next.air)) / next.air;
        if (x > 0 && x < 1) air = much * x ** 1.3 * smooth((1 - x) / 0.2);
      }
      const now = notes[Math.max(0, i)]!;
      let v = 0;
      let o = 3.2;
      let n = now.note + off;
      if (i >= 0) {
        const prev = now.joined ? notes[i - 1]! : null;
        const into = t - now.from;
        const long = now.to - now.from;
        const across = prev === null ? 1 : smooth(into / now.slide);
        // From below at first, and past the note a little when it comes from another.
        n += prev === null ? -now.scoop * Math.exp(-into / 0.09) : (prev.note - now.note) * (1 - across) + Math.sign(now.note - prev.note) * now.over * Math.exp(-(((into - now.slide * 1.3) / 0.07) ** 2));
        if (i === lost) n += astray * (1 - smooth((into - 0.3) / 0.22));
        n += slow + quick * 0.35 - Math.min(0.6, ((how.tired ?? 0) / 100) * tire * Math.max(0, into - 4));
        n += shake * smooth((into - 0.3) / 0.9) * Math.sin(6.28 * rate * t + 2.2 * Math.sin(0.7 * t + s));
        v = smooth((t - start) / 0.2) * (0.72 + 0.28 * Math.sin(Math.min(1, into / Math.max(0.3, long)) * Math.PI)) * (1 + quick);
        if (now.joined) v *= 1 - 0.34 * Math.exp(-((into / 0.06) ** 2));
        const ends = next === undefined || !next.joined;
        if (ends) v *= 1 - smooth((t - now.to + 0.14) / 0.5);
        // The mouth opens once the note has begun, wanders, and shuts before it ends.
        o = mouth + now.mouth + moves * Math.sin(0.9 * into + s) - (mouth + 0.2) * Math.exp(-into / opens) * (now.joined ? 0.55 : 1);
        if (ends) o -= (mouth + 0.3) * smooth((t - now.to + 0.5) / 0.5);
        if (now.breath > 0) {
          const x = into - now.breath;
          v *= 1 - smooth((x + 0.3) / 0.14) * (1 - smooth((x - 0.1) / 0.3));
          if (x > -0.16 && x < 0.12) {
            air = Math.max(air, much * ((x + 0.16) / 0.28) * smooth((0.12 - x) / 0.06));
            o = 3;
          }
        }
        if (rough > 0) v *= 1 - rough * (0.5 + 0.5 * Math.sin(6.28 * roughAt * t + 2 * Math.sin(3.1 * t)));
        if (v < 1e-4) v = 0;
        else air += v * 0.2 * (how.breath ?? 1);
      }
      l.note[at] = n;
      l.loud[at] = v * loud;
      l.air[at] = air;
      l.open[at] = o;
    }
    person(rng, who, l, Math.cos((pan + 1) * 0.785), Math.sin((pan + 1) * 0.785), left, right, false);
  }
  const g = 0.27 / Math.sqrt(singers);
  for (let i = 0; i < left.length; i++) {
    left[i]! *= g;
    right[i]! *= g;
  }
  return [left, right];
}

// ---------------------------------------------------------------------------
// Somebody talking.

export type Talk = {
  /** Where their voice lies, how big they are, how fast they go on (1: as most people do), how much it goes up and down (0 to 1), and the share of the time they say anything. */
  readonly note: number;
  readonly size: number;
  readonly quick: number;
  readonly lively: number;
  readonly much: number;
};
/** One person saying things nobody can make out: a mouth that opens and shuts some five times a second, a voice that comes down with each thing said, and waits. */
export function talk(seed: number, secs: number, how: Talk): Float32Array {
  const rng = dice(seed);
  const steps = Math.floor((secs * RATE) / STEP);
  const l = life(steps);
  const who = someone(rng, how.size);
  l.note.fill(how.note);
  l.open.fill(0.3);
  const span = (from: number, long: number, does: (i: number, x: number) => void): void => {
    const a = Math.round((from * RATE) / STEP), n = Math.max(1, Math.round((long * RATE) / STEP));
    for (let i = 0; i < n && a + i < steps - 40; i++) does(a + i, i / n);
  };
  let t = 0.1 + rng() * 0.8;
  while (t < secs - 1) {
    const many = 4 + Math.floor(rng() * 10), asks = rng() < 0.2, top = how.note + 2 + how.lively * rng() * 3;
    for (let w = 0; w < many && t < secs - 0.5; w++) {
      const x = w / many, last = w === many - 1;
      const shut = (rng() < 0.55 ? 0.035 + 0.05 * rng() : 0.014) / how.quick, long = (0.09 + 0.1 * rng() + (last ? 0.13 : 0)) / how.quick;
      const stress = rng() < 0.35 ? 1 : 0;
      const from = top - 4.5 * x + stress * (1 + how.lively * rng() * 2) + (asks && x > 0.7 ? 4.5 : 0), falls = 0.6 + rng() * 1.2;
      const mouth = 0.6 + 3.1 * rng(), hiss = rng() < 0.3 ? 0.5 + 0.5 * rng() : 0.1, loud = (0.6 + 0.4 * stress) * (1 - 0.35 * x);
      span(t, shut, (i, y) => { l.note[i] = from; l.loud[i] = 0.05; l.air[i] = hiss * Math.sin(y * Math.PI); l.open[i] = 0.4 + 0.5 * mouth * y; });
      span(t + shut, long, (i, y) => { l.note[i] = from - falls * y; l.loud[i] = loud * smooth(y / 0.25) * (1 - 0.92 * smooth((y - 0.6) / 0.4)); l.air[i] = 0.05 * loud; l.open[i] = mouth * (0.5 + 0.5 * Math.sin(Math.min(1, y * 1.2) * Math.PI)); });
      t += shut + long;
    }
    t += 0.3 + rng() * rng() * mix(5, 0.8, how.much);
  }
  const d = new Float32Array(steps * STEP);
  person(rng, who, l, 1, 0, d, new Float32Array(d.length), false);
  let all = 0, said = 0;
  for (let i = 0; i < steps; i++) if (l.loud[i]! > 0.1) { said++; for (let k = 0; k < STEP; k++) all += d[i * STEP + k]! ** 2; }
  const g = 0.13 / Math.sqrt(all / Math.max(1, said * STEP));
  for (let i = 0; i < d.length; i++) d[i]! *= g;
  return d;
}

/** What `grown` does to her voice, 0 to 1: how many near by, how many low, how big, how rough. */
export const voiceOf = (grown: number) => ({
  singers: Math.round(mix(10, 27, grown)),
  low: mix(0.22, 0.56, grown),
  fourth: grown < 0.3 ? 0 : mix(0.06, 0.2, grown),
  size: mix(1, 1.26, grown),
  rough: grown * 0.9,
  apart: mix(16, 40, grown),
});

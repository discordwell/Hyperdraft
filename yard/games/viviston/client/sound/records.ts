// What the beds are played on, besides her choir (choir.ts): her own guts and hull, the city's lamps, the port's
// squeeze-box, and the Orders' clockwork. Each note is worked out once as numbers (`make`) and then played like a record.

import type { Hum, Mass, Sung } from "./choir.ts";
import { RATE, TURN, hum, humSecs, mass } from "./choir.ts";
import type { Points, Rng, Struck } from "./kit.ts";
import { dice, hz, metal, seedOf } from "./kit.ts";

/** One pure tone added in, dying to a thousandth in `die` seconds (Infinity: it does not). */
export function ring(d: Float32Array, f: number, loud: number, die: number, turn = 0): void {
  if (f > RATE * 0.46) return;
  const r = Math.exp(-6.9 / (RATE * die));
  const w = (2 * Math.PI * f) / RATE;
  const c = 2 * r * Math.cos(w);
  const c2 = r * r;
  let y1 = (loud * Math.sin(turn - w)) / r;
  let y2 = (loud * Math.sin(turn - 2 * w)) / c2;
  for (let i = 0; i < d.length; i++) {
    const y = c * y1 - c2 * y2;
    y2 = y1;
    y1 = y;
    d[i]! += y;
  }
}
/** A puff of noise. */
export function puff(d: Float32Array, rng: Rng, loud: number, secs: number, top: number, at = 0): void {
  const a = 1 - Math.exp((-2 * Math.PI * top) / RATE);
  const from = Math.round(at * RATE);
  const n = Math.min(d.length - from, Math.round(secs * 6 * RATE));
  let y = 0;
  for (let i = 0; i < n; i++) {
    y += a * (rng() * 2 - 1 - y);
    d[from + i]! += y * loud * Math.exp(-i / (secs * RATE));
  }
}
export function ease(d: Float32Array, up: number, down: number): void {
  const a = Math.round(up * RATE);
  const z = Math.min(d.length, Math.round(down * RATE));
  for (let i = 0; i < a; i++) d[i]! *= i / a;
  for (let i = 0; i < z; i++) d[d.length - 1 - i]! *= (i / z) ** 1.5;
}
const ramp = (t: number, up: number, secs: number, down: number): number => Math.max(0, Math.min(1, t / up, (secs - t) / down));

/** A steady wave sung along a path: its overtones, and its bend (cents) and loudness by the second. */
function drawn(d: Float32Array, f: number, overtones: readonly number[], bend: (t: number) => number, loud: (t: number) => number): void {
  const turn = new Float32Array(2049);
  overtones.forEach((l, i) => {
    if (f * (i + 1) < RATE * 0.42) for (let k = 0; k <= 2048; k++) turn[k]! += l * Math.sin((2 * Math.PI * (i + 1) * k) / 2048 + i * i * 0.6);
  });
  let phase = 0;
  let l0 = loud(0);
  for (let i = 0; i < d.length; i += 32) {
    const t = (i + 32) / RATE;
    const inc = (f * 2 ** (bend(t) / 1200) * 2048) / RATE;
    const l1 = loud(t);
    for (let k = 0; k < 32 && i + k < d.length; k++) {
      const at = phase | 0;
      d[i + k]! += (turn[at]! + (turn[at + 1]! - turn[at]!) * (phase - at)) * (l0 + ((l1 - l0) * k) / 32);
      phase += inc;
      if (phase >= 2048) phase -= 2048;
    }
    l0 = l1;
  }
}

// ---------------------------------------------------------------------------
// The instruments: how long each rings, and what it is.

type Made = { readonly secs: number; fill(d: Float32Array, rng: Rng, note: number, take: number): void };
const INSTRUMENTS = {
  // The city. A lamp: struck glass with something behind it.
  lamp: {
    secs: 5.5,
    fill: (d, rng, n) => {
      const f = hz(n);
      ring(d, f, 0.42, 5);
      ring(d, f * 1.0022, 0.2, 4.2, 1);
      ring(d, f * 2.005, 0.1, 2.6, 0.4);
      ring(d, f * 2.76, 0.045, 1.1);
      ring(d, f * 5.43, 0.02, 0.35);
      puff(d, rng, 0.05, 0.004, 1800);
      ease(d, 0.006, 1.5);
    },
  },
  // A buoy, or a bell on a wall over the water.
  buoy: {
    secs: 6,
    fill: (d, rng, n) => {
      const f = hz(n);
      for (const [r, l, s] of [[0.5, 0.3, 6], [1, 0.36, 4.5], [1.19, 0.17, 3.2], [1.504, 0.1, 2.4], [2.01, 0.16, 2], [2.66, 0.06, 1], [3.02, 0.04, 0.8]] as const) ring(d, f * r * (1 + (rng() - 0.5) * 0.002), l, s, rng() * 6);
      puff(d, rng, 0.1, 0.008, 1400);
      ease(d, 0.004, 1.5);
    },
  },
  // Her own sinew, plucked with a thumb.
  gut: {
    secs: 2.2,
    fill: (d, rng, n) => {
      const f = hz(n);
      for (let k = 1; k <= 9; k++) ring(d, f * k * (1 + 0.0003 * k * k), ((k > 1 && k < 6 && f < 130 ? 1.7 : 1) * 0.95 * Math.sin(k * 0.68)) / k ** 1.2, 2.2 / k ** 0.8, k === 1 ? 0 : 0.3 * k);
      puff(d, rng, 0.3, 0.01, 500);
      ease(d, 0.007, 0.7);
    },
  },
  // Everybody's feet on a deck that is alive.
  stomp: {
    secs: 1.1,
    fill: (d, rng) => {
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE;
        p += (2 * Math.PI * (47 + 48 * Math.exp(-t / 0.03))) / RATE;
        d[i] = Math.sin(p) * Math.exp(-t / 0.12) * 0.55;
      }
      ring(d, 98, 0.18, 0.5);
      // Its octave, and the fifth over that: the feet of whoever listens on a laptop.
      ring(d, 196, 0.24, 0.3);
      ring(d, 294, 0.17, 0.22);
      ring(d, 392, 0.07, 0.15);
      for (let i = 0; i < 14; i++) puff(d, rng, 0.42 * (0.4 + rng()), 0.013, 500 + rng() * 700, rng() * 0.04);
      ease(d, 0.002, 0.3);
    },
  },
  // Her heart, from inside.
  heart: {
    secs: 1.5,
    fill: (d, rng) => {
      for (const [at, f, l] of [[0, 43, 0.85], [0.31, 52, 0.55]] as const) {
        let p = 0;
        const from = Math.round(at * RATE);
        for (let i = from; i < d.length; i++) {
          const t = (i - from) / RATE;
          p += (2 * Math.PI * (f + 26 * Math.exp(-t / 0.035))) / RATE;
          d[i]! += Math.sin(p) * l * Math.min(1, t / 0.018) * Math.exp(-t / 0.13);
          const e = l * Math.min(1, t / 0.018) * Math.exp(-t / 0.1);
          d[i]! += e * (0.3 * Math.sin(p * 2) + 0.3 * Math.sin(p * 3) + 0.26 * Math.sin(p * 4) + 0.14 * Math.sin(p * 6));
        }
        puff(d, rng, l * 0.2, 0.03, 260, at);
      }
      ease(d, 0.01, 0.4);
    },
  },
  // A chain taken up a link.
  chain: {
    secs: 0.7,
    fill: (d, rng) => {
      for (let i = 0; i < 6; i++) {
        const one = new Float32Array(Math.round(0.28 * RATE));
        for (const f of [610, 1130, 1720, 2350]) ring(one, f * (0.94 + rng() * 0.12), 0.11 * rng(), 0.16);
        puff(one, rng, 0.12, 0.004, 1800);
        const at = Math.round((i * 0.055 + rng() * 0.02) * RATE);
        for (let k = 0; k < one.length && at + k < d.length; k++) d[at + k]! += one[k]!;
      }
      ease(d, 0.002, 0.2);
    },
  },
  // The Orders. Clicks: black, exact, always the same.
  click: {
    secs: 0.09,
    fill: (d, rng) => {
      ring(d, 1240, 0.3, 0.03);
      ring(d, 2130, 0.16, 0.02);
      puff(d, rng, 0.42, 0.0016, 4200);
      ease(d, 0.0005, 0.03);
    },
  },
  clack: {
    secs: 0.12,
    fill: (d, rng) => {
      ring(d, 760, 0.36, 0.045);
      ring(d, 1490, 0.14, 0.03);
      puff(d, rng, 0.42, 0.0024, 2600);
      ease(d, 0.0006, 0.04);
    },
  },
  // Their spinet, felted: what one plays while the guest is searched.
  spinet: {
    secs: 1.8,
    fill: (d, rng, n) => {
      const f = hz(n);
      for (let k = 1; k <= 14; k++) ring(d, f * k * (1 + 0.00015 * k * k), (0.42 * Math.abs(Math.sin(k * 0.45 + 0.3))) / k ** 0.85 / (1 + (k * f) / 2600), 2.1 / k ** 0.55, 0.4 * k);
      puff(d, rng, 0.12, 0.0025, 2400);
      ease(d, 0.0015, 0.5);
    },
  },
  // A bell on a small table.
  table: {
    secs: 3.2,
    fill: (d, _rng, n) => {
      const f = hz(n);
      for (const [r, l, s] of [[1, 0.4, 3], [2.71, 0.12, 1.2], [5.2, 0.035, 0.5]] as const) ring(d, f * r, l, s);
      ring(d, f * 1.004, 0.2, 2.6, 2);
      ease(d, 0.002, 1);
    },
  },
  // A gun a long way over the water.
  far: {
    secs: 4.5,
    fill: (d, rng) => {
      puff(d, rng, 2.6, 0.09, 85);
      puff(d, rng, 1.7, 0.35, 60, 0.06);
      puff(d, rng, 0.9, 0.5, 55, 0.75);
      puff(d, rng, 0.9, 0.11, 330);
      puff(d, rng, 0.36, 0.4, 240, 0.08);
      puff(d, rng, 0.25, 0.02, 500);
      ease(d, 0.004, 1.5);
    },
  },
  // Rope and rib taking a load: many small slips, closer together the harder it pulls.
  creak: {
    secs: 1.8,
    fill: (d, rng) => {
      const f = 170 + rng() * 160;
      const top = 30 + rng() * 26;
      for (let t = 0; t < 1.45; ) {
        const x = t / 1.45;
        const pull = Math.sin(Math.PI * x ** 0.7);
        const from = Math.round(t * RATE);
        const n = Math.round(0.05 * RATE);
        const l = pull * (0.1 + 0.12 * rng());
        for (let i = 0; i < n && from + i < d.length; i++) {
          const s = i / RATE;
          d[from + i]! += l * Math.exp(-s / 0.011) * (Math.sin(6.28 * f * (1 + 0.5 * pull) * s) + 0.5 * Math.sin(6.28 * f * 2.72 * s) + 0.25 * Math.sin(6.28 * f * 5.1 * s));
        }
        t += 1 / (6 + top * pull) * (0.8 + rng() * 0.4);
      }
      ease(d, 0.004, 0.2);
    },
  },
  // A drop into still water, inside something.
  drip: {
    secs: 0.5,
    fill: (d, rng, n) => {
      const f = hz(n);
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE;
        p += (6.283 * f * (1 + 0.5 * Math.min(1, t / 0.09))) / RATE;
        d[i] = Math.sin(p) * 0.4 * Math.min(1, t / 0.004) * Math.exp(-t / 0.045);
      }
      puff(d, rng, 0.05, 0.003, 3000);
      ease(d, 0.001, 0.1);
    },
  },
} as const satisfies Record<string, Made>;
export type Instrument = keyof typeof INSTRUMENTS;

/** Held notes: how loud each overtone is, and how the hand on it moves. */
const HELD = {
  /** The port's squeeze-box: two reeds that never quite agreed. */
  squeeze: { up: 0.09, down: 0.16, reeds: [-5, 4], over: (k: number, f: number) => k ** -0.75 / (1 + ((k * f) / 1500) ** 2), sway: 0.12 },
  /** The Orders' own organ: one reed, no feeling. */
  regal: { up: 0.05, down: 0.12, reeds: [0], over: (k: number, f: number) => (k % 2 === 1 ? 1 : 0.35) * k ** -0.8 / (1 + ((k * f) / 1100) ** 2), sway: 0 },
  /** Gut under a bow the size of an oar. */
  bowed: { up: 0.7, down: 0.9, reeds: [-7, 0, 6], over: (k: number, f: number) => k ** -0.9 / (1 + ((k * f) / 900) ** 2), sway: 0.1 },
} as const;

/** What a record is of: everything needed to make it, as plain data, so that it can be made off the page's thread. */
export type Ask =
  | { readonly of: "struck"; readonly kind: Instrument; readonly note: number; readonly take: number }
  | { readonly of: "held"; readonly kind: keyof typeof HELD; readonly note: number; readonly secs: number }
  /** Something very big, a long way down, saying one thing: `path` in half steps by the second. */
  | { readonly of: "whale"; readonly note: number; readonly path: Points; readonly secs: number }
  | { readonly of: "mass"; readonly note: number; readonly how: Mass }
  | { readonly of: "hum"; readonly song: Sung; readonly how: Hum; readonly take: number }
  /** Metal struck once. */
  | { readonly of: "metal"; readonly s: Struck; readonly seed: number }
  /** The dreadnought's note: two seconds of it that go round for ever, exact to the last overtone. */
  | { readonly of: "steady"; readonly hz: number; readonly secs: 2 }
  /** Noise that goes round without a seam: `deep` is water against a hull heard from within, `open` the surface. */
  | { readonly of: "wash"; readonly kind: "deep" | "open"; readonly secs: number; readonly take: number };

/** How long a record lasts, known before it is made. */
export function lasts(a: Ask): number {
  switch (a.of) {
    case "struck":
      return INSTRUMENTS[a.kind].secs;
    case "held":
      return a.secs + HELD[a.kind].down;
    case "mass":
      return TURN / RATE;
    case "hum":
      return humSecs(a.song, a.how);
    case "metal":
      return a.s.secs;
    default:
      return a.secs;
  }
}

/** Makes a record: one channel, or two for a hummed line. */
export function make(a: Ask): readonly Float32Array[] {
  const seed = seedOf(JSON.stringify(a));
  if (a.of === "mass") return [mass(a.note, a.how, seed)];
  if (a.of === "hum") return hum(seed, a.song, a.how);
  if (a.of === "metal") return [metal(a.s, dice(a.seed), RATE)];
  const d = new Float32Array(Math.round(lasts(a) * RATE));
  if (a.of === "struck") (INSTRUMENTS[a.kind] as Made).fill(d, dice(seed), a.note, a.take);
  else if (a.of === "held") held(d, a.kind, a.note);
  else if (a.of === "steady") for (const [k, l] of [[1, 0.44], [2, 0.36], [3, 0.34], [4, 0.2], [6, 0.13], [5, 0.05], [8, 0.04], [9, 0.02]] as const) ring(d, a.hz * k, l * 0.6, Number.POSITIVE_INFINITY, k);
  else if (a.of === "whale") whale(d, a.note, a.path, a.secs);
  else wash(d, a.kind, dice(seed));
  return [d];
}

function held(d: Float32Array, kind: keyof typeof HELD, note: number): void {
  const how = HELD[kind];
  const f = hz(note);
  const all = d.length / RATE;
  const over = Array.from({ length: 24 }, (_, i) => (how.over(i + 1, f) * 0.3) / Math.sqrt(how.reeds.length));
  for (const off of how.reeds)
    drawn(d, f, over, (t) => off + (how.sway > 0 ? 2.5 * Math.sin(t * 5 + off) : 0), (t) => ramp(t, how.up, all, how.down) * (1 - how.sway + how.sway * Math.sin(Math.min(1, t / all) * Math.PI)));
}

function whale(d: Float32Array, note: number, path: Points, secs: number): void {
  const at = (t: number): number => {
    const i = path.findIndex(([x]) => x > t);
    if (i <= 0) return path[i === 0 ? 0 : path.length - 1]![1];
    const [a, u] = path[i - 1]!;
    const [z, v] = path[i]!;
    const x = (t - a) / (z - a);
    return u + (v - u) * x * x * (3 - 2 * x);
  };
  for (const off of [-9, 8]) drawn(d, hz(note), [0.4, 0.42, 0.4, 0.3, 0.18, 0.16, 0.08, 0.05, 0.03], (t) => at(t) * 100 + off + 14 * Math.sin(t * 2.3 + off), (t) => 0.3 * Math.sin(Math.min(1, t / secs) * Math.PI) ** 1.4 * (0.8 + 0.2 * Math.sin(t * 9)));
}

function wash(d: Float32Array, kind: "deep" | "open", rng: Rng): void {
  const low = 1 - Math.exp((-2 * Math.PI * (kind === "deep" ? 90 : 420)) / RATE);
  const mid = 1 - Math.exp((-2 * Math.PI * (kind === "deep" ? 380 : 2600)) / RATE);
  const white = Float32Array.from(d, () => rng() * 2 - 1);
  let a = 0;
  let c = 0;
  // Twice round: the second time it begins as it ended.
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < d.length; i++) {
      a += low * (white[i]! - a);
      c += mid * (white[i]! - c);
      d[i] = kind === "deep" ? a * 2.6 + c * 0.4 : a * 0.8 + c * 0.35;
    }
}

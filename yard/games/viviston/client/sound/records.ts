// What the beds are played on, besides her choir (choir.ts): her own tendon and bone, long lines under tension, a great
// weight that rings, cold things that tick, and the radio. Each note is worked out once as numbers (`make`) and then played like a record.

import type { Hum, Mass, Sung, Talk } from "./choir.ts";
import { RATE, TURN, hum, humSecs, mass, talk } from "./choir.ts";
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
  // A line a long way off that is as long as a street and very tight, plucked once. Its high notes run along it faster
  // than its low ones, so every pluck arrives as a small fall.
  wire: {
    secs: 6,
    fill: (d, rng, n) => {
      const f = hz(n);
      for (let k = 1; k <= 46; k++) {
        const at = f * k * Math.sqrt(1 + 0.0009 * k * k);
        if (at > 3800) break;
        ring(d, at * (1 + (rng() - 0.5) * 0.0008), (0.3 * Math.sin(k * 0.41 + 0.25)) / k ** 0.55, 6.5 / (1 + 0.17 * k), 0);
      }
      ease(d, 0.003, 1.8);
    },
  },
  // Something cold that has shrunk by a hair.
  tick: {
    secs: 0.3,
    fill: (d, rng) => {
      const f = 760 * 2 ** (rng() * 1.5);
      ring(d, f, 0.34, 0.05);
      ring(d, f * 1.63, 0.16, 0.03);
      ring(d, 205, 0.12, 0.07);
      puff(d, rng, 0.3, 0.0015, 2600);
      ease(d, 0.0008, 0.1);
    },
  },
  // A breath of hers as it is felt from within: in, held, and out.
  air: {
    secs: 7.5,
    fill: (d, rng) => {
      let a = 0, c = 0, e = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE, x = t < 2.7 ? t / 2.7 : 0, y = t > 3.1 ? (t - 3.1) / 4.3 : 0;
        const loud = x > 0 && x < 1 ? Math.sin(Math.PI * x ** 1.5) : y > 0 && y < 1 ? 1.25 * Math.sin(Math.PI * y ** 0.55) ** 1.3 : 0;
        const top = x > 0 ? 260 + 380 * x : 430 - 250 * y, w = rng() * 2 - 1;
        a += (1 - Math.exp((-6.283 * top) / RATE)) * (w - a);
        c += (1 - Math.exp((-6.283 * top) / RATE)) * (a - c);
        e += (1 - Math.exp((-6.283 * 95) / RATE)) * (c - e);
        d[i] = (c - e) * loud * 2.6;
      }
      ease(d, 0.05, 0.3);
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
  // The large muscles of her back, drawing together once. No edge to it: it is felt before it is heard.
  pull: {
    secs: 1.1,
    fill: (d, rng) => {
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE;
        p += (2 * Math.PI * (48 + 22 * Math.exp(-t / 0.05))) / RATE;
        const e = Math.min(1, t / 0.022) ** 1.5;
        d[i] = e * (0.5 * Math.sin(p) * Math.exp(-t / 0.15) + (0.3 * Math.sin(p * 2) + 0.22 * Math.sin(p * 3) + 0.17 * Math.sin(p * 4) + 0.07 * Math.sin(p * 6)) * Math.exp(-t / 0.1));
      }
      puff(d, rng, 0.8, 0.05, 210, 0.01);
      ease(d, 0.004, 0.4);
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
  // The Melk. A chain that takes up its slack, iron link by iron link.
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
  // An engine far too large for what it is bolted to, felt through her flank: it knocks, overruns itself, misses, and catches.
  engine: {
    secs: 6,
    fill: (d, rng) => {
      const f = 47 + rng() * 9;
      for (let t = 0.02, x = 0; t < 5.6; ) {
        const loud = Math.sin((Math.PI * t) / 5.7) ** 0.7;
        const one = new Float32Array(Math.round(0.2 * RATE)), l = loud * (0.55 + 0.45 * rng());
        for (const [r, m, s] of [[1, 0.42, 0.14], [2.1, 0.34, 0.1], [3.3, 0.26, 0.07], [5.9, 0.12, 0.05], [9.7, 0.05, 0.03]] as const) ring(one, f * r * (1 + rng() * 0.03), m * l, s);
        puff(one, rng, 0.5 * l, 0.008, 420);
        const at = Math.round(t * RATE);
        for (let k = 0; k < one.length && at + k < d.length; k++) d[at + k]! += one[k]!;
        // Some eight to the second; it runs away with itself, and then leaves one or two out.
        x += rng() * 0.5;
        t += rng() < 0.09 ? 0.3 + rng() * 0.12 : (0.128 - 0.034 * Math.sin(x)) * (0.93 + 0.14 * rng());
      }
      ease(d, 0.01, 0.5);
    },
  },
  // Iron under more of a load than it was made for: it gives by hundreds of small slips, and each of them rings a little.
  iron: {
    secs: 4.5,
    fill: (d, rng, n) => {
      const f = hz(n), modes = [1, 1.48, 2.31, 3.43, 4.77, 6.9].map((r) => r * f * (1 + (rng() - 0.5) * 0.03));
      const y1 = new Float64Array(6), y2 = new Float64Array(6);
      let next = 0, blow = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE, load = Math.sin((Math.PI * t) / 4.5) ** 0.8;
        if (i >= next) { blow = load * (0.4 + 0.6 * rng()); next = i + (RATE / (22 + 46 * load)) * (0.6 + 0.8 * rng()); }
        const w = blow * (rng() * 2 - 1);
        blow *= 0.985;
        for (let k = 0; k < 6; k++) {
          // Struck alike they ring alike, whatever their note: hence the sine.
          const r = 1 - (5 + 5 * k) / RATE, turn = (6.283 * modes[k]! * (1 - 0.06 * load)) / RATE;
          const y = 2 * r * Math.cos(turn) * y1[k]! - r * r * y2[k]! + (w * 0.05 * Math.sin(turn)) / (1 + 0.5 * k);
          y2[k] = y1[k]!;
          y1[k] = y;
          d[i]! += y;
        }
      }
      ease(d, 0.1, 0.8);
    },
  },
  // The Bitaxi. A hollow bone, tapped: round, light, and over at once.
  bone: {
    secs: 1,
    fill: (d, rng, n) => {
      const f = hz(n);
      ring(d, f, 0.5, 0.8);
      ring(d, f * 1.004, 0.16, 0.6, 1);
      ring(d, f * 3.93, 0.13, 0.16);
      ring(d, f * 9.1, 0.04, 0.05);
      puff(d, rng, 0.16, 0.003, 1500);
      ease(d, 0.002, 0.3);
    },
  },
  // Many small quick touches, there and gone.
  touch: {
    secs: 1.1,
    fill: (d, rng) => {
      let t = 0.01;
      for (let i = 0, many = 7 + Math.floor(rng() * 7); i < many && t < 0.9; i++) {
        const one = new Float32Array(Math.round(0.09 * RATE)), f = 380 * 2 ** (rng() * 1.3), l = 0.25 + 0.5 * rng();
        ring(one, f, 0.4 * l, 0.06);
        ring(one, f * 2.7, 0.14 * l, 0.025);
        puff(one, rng, 0.3 * l, 0.002, 1900);
        const at = Math.round(t * RATE);
        for (let k = 0; k < one.length && at + k < d.length; k++) d[at + k]! += one[k]!;
        t += 0.028 + 0.07 * rng() ** 2 + (rng() < 0.16 ? 0.14 : 0);
      }
      ease(d, 0.001, 0.1);
    },
  },
  // A long thin spar that sings by itself: nearly a whistle, with some breath in it, and never quite still.
  spar: {
    secs: 6,
    fill: (d, rng, n) => {
      const f = hz(n), w1 = 0.6 + rng() * 0.4, turn = rng() * 6;
      let p = 0, a = 0, c = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE, x = t / 6, loud = Math.sin(Math.PI * Math.min(1, x) ** 0.8) ** 1.6 * (0.82 + 0.18 * Math.sin(6.283 * w1 * t + turn));
        const at = f * (1 + 0.0035 * Math.sin(6.283 * 4.1 * t + turn) * x + 0.006 * Math.sin(6.283 * 0.31 * t + turn));
        p += (6.283 * at) / RATE;
        // Its breath: noise that has gone round the same spar.
        const r = 1 - 60 / RATE, w = (rng() * 2 - 1) * Math.sin((6.283 * at) / RATE), y = 2 * r * Math.cos((6.283 * at) / RATE) * a - r * r * c + w * 0.078;
        c = a;
        a = y;
        d[i] = loud * (0.3 * Math.sin(p) + 0.045 * Math.sin(2 * p + 0.5) + 0.02 * Math.sin(3 * p) + y * 0.5);
      }
      ease(d, 0.05, 0.5);
    },
  },
  // A drop that falls on a leaf, behind glass.
  drip: {
    secs: 0.5,
    fill: (d, rng, n) => {
      const f = hz(n);
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / RATE;
        p += (6.283 * f * (1 + 0.4 * Math.min(1, t / 0.09))) / RATE;
        d[i] = Math.sin(p) * 0.4 * Math.min(1, t / 0.004) * Math.exp(-t / 0.05);
      }
      puff(d, rng, 0.12, 0.004, 2600);
      ease(d, 0.001, 0.1);
    },
  },
  // Leaves, when something has gone by under them.
  leaves: {
    secs: 4,
    fill: (d, rng) => {
      let a = 0, c = 0, l = 0, to = 0;
      for (let i = 0; i < d.length; i++) {
        const x = i / d.length;
        if (i % 260 === 0) to = Math.sin(Math.PI * x ** 0.7) ** 1.5 * rng() ** 2;
        l += (to - l) * 0.006;
        const w = rng() * 2 - 1;
        a += 0.42 * (w - a);
        c += 0.16 * (a - c);
        d[i] = (a - c) * l * 0.9;
      }
      ease(d, 0.1, 0.6);
    },
  },
  // A hollow place: only the air in it, on its own note, and nobody.
  hollow: {
    secs: 7,
    fill: (d, rng, n) => {
      const f = hz(n);
      for (const [r, l, wide] of [[1, 1, 5], [2.004, 0.5, 9], [3.01, 0.3, 14], [4.02, 0.12, 20]] as const) {
        const q = Math.exp((-Math.PI * wide) / RATE), k = 2 * q * Math.cos((6.283 * f * r) / RATE), g = l * 0.6 * Math.sqrt(1 - q);
        let y1 = 0, y2 = 0;
        for (let i = 0; i < d.length; i++) {
          const y = k * y1 - q * q * y2 + (rng() * 2 - 1) * Math.sin((6.283 * f * r) / RATE);
          y2 = y1;
          y1 = y;
          d[i]! += y * g * Math.sin((Math.PI * i) / d.length) ** 1.5;
        }
      }
      ease(d, 0.2, 0.8);
    },
  },
  // The Court. Shutters, all of them at once: one tick, dry, exact, always the same.
  click: {
    secs: 0.09,
    fill: (d, rng) => {
      ring(d, 1240, 0.3, 0.03);
      ring(d, 2130, 0.16, 0.02);
      puff(d, rng, 0.42, 0.0016, 4200);
      ease(d, 0.0005, 0.03);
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
} as const satisfies Record<string, Made>;
export type Instrument = keyof typeof INSTRUMENTS;

/** What a record is of: everything needed to make it, as plain data, so that it can be made off the page's thread. */
export type Ask =
  | { readonly of: "struck"; readonly kind: Instrument; readonly note: number; readonly take: number }
  /** A note that goes somewhere, `path` in half steps by the second: `turn` is her own weight shifting, `line` something long and tight under a bow. */
  | { readonly of: "bend"; readonly kind: keyof typeof BENDS; readonly note: number; readonly path: Points; readonly secs: number }
  | { readonly of: "mass"; readonly note: number; readonly how: Mass }
  | { readonly of: "hum"; readonly song: Sung; readonly how: Hum; readonly take: number }
  /** Somebody talking, too far off for the words. */
  | { readonly of: "talk"; readonly how: Talk; readonly secs: number; readonly take: number }
  /** Metal struck once. */
  | { readonly of: "metal"; readonly s: Struck; readonly seed: number }
  /** The Court's one tone: two seconds of it that go round for ever, exact to the last overtone. */
  | { readonly of: "steady"; readonly hz: number; readonly secs: 2 }
  /** What is on the radio when nobody is: noise that goes round without a seam. */
  | { readonly of: "static"; readonly secs: number };

/** How long a record lasts, known before it is made. */
export function lasts(a: Ask): number {
  switch (a.of) {
    case "struck":
      return INSTRUMENTS[a.kind].secs;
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
  if (a.of === "talk") return [talk(seed, a.secs, a.how)];
  if (a.of === "metal") return [metal(a.s, dice(a.seed), RATE)];
  const d = new Float32Array(Math.round(lasts(a) * RATE));
  if (a.of === "struck") (INSTRUMENTS[a.kind] as Made).fill(d, dice(seed), a.note, a.take);
  else if (a.of === "steady") for (const [k, l] of [[1, 0.44], [2, 0.36], [3, 0.34], [4, 0.2], [6, 0.13], [5, 0.05], [8, 0.04], [9, 0.02]] as const) ring(d, a.hz * k, l * 0.6, Number.POSITIVE_INFINITY, k);
  else if (a.of === "bend") bend(d, a.kind, a.note, a.path, a.secs);
  else idle(d, dice(seed));
  return [d];
}

const BENDS = {
  turn: { over: [0.4, 0.42, 0.4, 0.3, 0.18, 0.16, 0.08, 0.05, 0.03], reeds: [-9, 8], sway: 14, loud: (x: number) => Math.sin(x * Math.PI) ** 1.4 },
  line: { over: Array.from({ length: 16 }, (_, i) => (0.62 * Math.abs(Math.sin((i + 1) * 0.62 + 0.4))) / (i + 1) ** 0.7), reeds: [-4, 3], sway: 2.5, loud: (x: number) => Math.min(1, x / 0.3) ** 1.5 * Math.min(1, (1 - x) / 0.42) ** 1.6 },
} as const;
function bend(d: Float32Array, kind: keyof typeof BENDS, note: number, path: Points, secs: number): void {
  const how = BENDS[kind];
  const at = (t: number): number => {
    const i = path.findIndex(([x]) => x > t);
    if (i <= 0) return path[i === 0 ? 0 : path.length - 1]![1];
    const [a, u] = path[i - 1]!;
    const [z, v] = path[i]!;
    const x = (t - a) / (z - a);
    return u + (v - u) * x * x * (3 - 2 * x);
  };
  for (const off of how.reeds) drawn(d, hz(note), how.over, (t) => at(t) * 100 + off + how.sway * Math.sin(t * 2.3 + off), (t) => 0.3 * how.loud(Math.max(0, Math.min(1, t / secs))) * (0.85 + 0.15 * Math.sin(t * (kind === "turn" ? 9 : 1.7) + off)));
}

function idle(d: Float32Array, rng: Rng): void {
  const low = 1 - Math.exp((-2 * Math.PI * 600) / RATE);
  const mid = 1 - Math.exp((-2 * Math.PI * 2300) / RATE);
  const white = Float32Array.from(d, () => rng() * 2 - 1);
  let a = 0;
  let c = 0;
  // Twice round: the second time it begins as it ended.
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < d.length; i++) {
      a += low * (white[i]! - a);
      c += mid * (white[i]! - c);
      // It comes and goes a little.
      d[i] = (c - a) * (0.7 + 0.3 * Math.sin((2 * Math.PI * 3 * i) / d.length) * Math.sin((2 * Math.PI * 7 * i) / d.length + 1));
    }
}

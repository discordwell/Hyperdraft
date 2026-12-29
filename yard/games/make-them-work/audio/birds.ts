// Birds, each as it sings where the game goes: what one whistles, how fast, how high. They are heard whenever a noise has
// stopped, so they are the reward of every fight. All of them are lines of a pitch, nothing recorded.

import { Hand, type Sides, type Stroke, TAU, room, whole } from "./tape.ts";

const RATE = 32_000;
/** One syllable: when, how long (s), the pitch at its beginning, middle and end (Hz), how loud. `trill`: it shakes so many times a second, by this part. `edge`: how much of the tones above it. */
type Syllable = { readonly at: number; readonly long: number; readonly hz: readonly [number, number, number]; readonly loud: number; readonly trill?: readonly [number, number]; readonly edge?: number };

function sings(h: Hand, s: Stroke, all: readonly Syllable[]): Stroke {
  for (const y of all) {
    const from = Math.round(y.at * h.rate), n = Math.round(y.long * h.rate), [a, b, c] = y.hz, edge = y.edge ?? 0.06; let p = h.rng();
    for (let i = 0; i < n && from + i < s.length; i++) {
      const u = i / n, hz = (1 - u) * (1 - u) * a + 2 * u * (1 - u) * (2 * b - (a + c) / 2) + u * u * c, sway = y.trill === undefined ? 0 : Math.sin((TAU * y.trill[0] * i) / h.rate);
      p += (hz * (1 + (y.trill?.[1] ?? 0) * sway)) / h.rate;
      const up = Math.min(1, u * y.long * 90, (1 - u) * y.long * 55), env = up * up * (3 - 2 * up) * (0.75 + 0.25 * Math.sin(Math.PI * u)), x = Math.sin(TAU * p);
      s[from + i]! += y.loud * env * (x + edge * Math.sin(2 * TAU * p) + edge * 0.5 * Math.sin(3 * TAU * p));
    }
  }
  return s;
}
const make = (name: string, take: number, seconds: number, write: (h: Hand, k: number) => readonly Syllable[]): Stroke => { const h = new Hand(`bird.${name}.${take}`, RATE); return sings(h, h.stroke(seconds), write(h, 1 + 0.035 * (h.rng() - 0.5))); };

export type Bird = { readonly takes: number; readonly draw: (take: number) => Stroke; /** dB beside the others: a dove is under the rest. */ readonly loud: number; /** How far off it usually sits, 0 to 1. */ readonly far: number };
const bird = (name: string, seconds: number, loud: number, far: number, write: (h: Hand, k: number, take: number) => readonly Syllable[], takes = 3): Bird => ({ takes, loud, far, draw: (take) => make(name, take, seconds, (h, k) => write(h, k, take)) });

export const BIRDS = {
  /** Cheerily, cheer up: the first one awake on every lawn. */
  robin: bird("robin", 3.6, 0, 0.35, (h, k, take) => {
    const out: Syllable[] = []; let at = 0.02;
    for (let i = 0; i < 5 + take; i++) {
      const two = h.chance(0.6), low = h.between(1950, 2300) * k, high = h.between(2550, 3050) * k;
      for (const [a, b, c, long] of two ? [[low, high, high * 0.9, 0.17], [high * 0.82, low, low * 1.12, 0.19]] as const : [[low, high, low * 1.1, 0.13], [high, low * 1.05, high * 0.92, 0.13], [low * 1.1, high, low, 0.17]] as const) { out.push({ at, long, hz: [a, b, c], loud: h.between(0.35, 0.6), trill: [38, 0.012] }); at += long + 0.035; }
      at += h.between(0.12, 0.26);
      if (at > 3.1) break;
    }
    return out;
  }),
  /** Two whistles, the second a whole tone lower and with a dent in it. */
  chickadee: bird("chickadee", 1.5, -2, 0.45, (_, k) => [{ at: 0.02, long: 0.4, hz: [3980 * k, 3940 * k, 3900 * k], loud: 0.5, edge: 0.01 }, { at: 0.5, long: 0.22, hz: [3480 * k, 3470 * k, 3460 * k], loud: 0.5, edge: 0.01 }, { at: 0.74, long: 0.26, hz: [3470 * k, 3460 * k, 3430 * k], loud: 0.42, edge: 0.01 }]),
  /** Cheer, cheer, cheer, and then faster than one can count. */
  cardinal: bird("cardinal", 3, -1, 0.5, (h, k, take) => [
    ...Array.from({ length: 2 + (take % 2) }, (_, i): Syllable => ({ at: 0.02 + i * 0.52, long: 0.4, hz: [4300 * k, 2700 * k, 1900 * k], loud: 0.5 })),
    ...Array.from({ length: 6 + take }, (_, i): Syllable => ({ at: 1.1 + (take % 2) * 0.52 + i * 0.145, long: 0.11, hz: [1800 * k, 2350 * k, 3300 * k], loud: 0.42 - i * 0.02 * h.between(0.6, 1.2) })),
  ]),
  /** Chirp. Chirp. On every gutter in the world. */
  sparrow: bird("sparrow", 2.2, -5, 0.3, (h, k) => { const out: Syllable[] = []; for (let at = 0.02; at < 1.9; at += h.between(0.24, 0.62)) { const f = h.between(3000, 3900) * k; out.push({ at, long: h.between(0.055, 0.09), hz: [f * 0.8, f * 1.25, f * 0.72], loud: h.between(0.3, 0.55), edge: 0.35 }); } return out; }, 4),
  /** Hoo, OO, hoo, hoo: grey, and in no hurry. */
  dove: bird("dove", 4.4, -3, 0.7, (_, k) => [{ at: 0.03, long: 0.42, hz: [455 * k, 470 * k, 480 * k], loud: 0.3, edge: 0.03 }, { at: 0.44, long: 0.62, hz: [500 * k, 610 * k, 480 * k], loud: 0.55, edge: 0.03 }, ...[1.45, 2.25, 3.05].map((at): Syllable => ({ at, long: 0.56, hz: [470 * k, 478 * k, 455 * k], loud: 0.46, edge: 0.03 }))], 2),
  /** Three notes, over and over, much louder than it is large (Raleigh). */
  wren: bird("wren", 2.3, -1, 0.4, (_, k, take) => Array.from({ length: 4 + (take % 2) }, (_, i): readonly Syllable[] => { const at = 0.02 + i * 0.4; return [{ at, long: 0.09, hz: [2900 * k, 3500 * k, 3100 * k], loud: 0.5 }, { at: at + 0.115, long: 0.08, hz: [2100 * k, 2000 * k, 2300 * k], loud: 0.45 }, { at: at + 0.22, long: 0.11, hz: [3000 * k, 2600 * k, 2000 * k], loud: 0.5 }]; }).flat()),
  /** Somebody practises the flute at the edge of a wood, two voices at once (Washington). */
  thrush: bird("thrush", 2.4, -1, 0.65, (_, k, take) => { const f = [2050, 2300, 1840][take]! * k; return [{ at: 0.02, long: 0.1, hz: [f * 0.72, f * 0.7, f * 0.72], loud: 0.22, edge: 0.02 }, { at: 0.17, long: 0.24, hz: [f * 1.5, f * 1.5, f * 1.48], loud: 0.5, edge: 0.02 }, { at: 0.44, long: 0.3, hz: [f, f * 1.01, f], loud: 0.55, edge: 0.02 }, { at: 0.78, long: 0.5, hz: [f * 1.99, f * 2, f * 1.98], loud: 0.24, trill: [92, 0.03], edge: 0.1 }, { at: 0.78, long: 0.44, hz: [f * 1.26, f * 1.26, f * 1.25], loud: 0.2, trill: [71, 0.02], edge: 0.05 }]; }),
  /** The one that sings in minor, high up in the north (Duluth). */
  whitethroat: bird("whitethroat", 3.6, -3, 0.6, (_, k) => [{ at: 0.02, long: 0.42, hz: [2900 * k, 2900 * k, 2900 * k], loud: 0.4, edge: 0.01 }, { at: 0.55, long: 0.6, hz: [3870 * k, 3870 * k, 3860 * k], loud: 0.5, edge: 0.01 }, ...[1.25, 1.95, 2.65].flatMap((at) => [0, 0.2, 0.4].map((x): Syllable => ({ at: at + x, long: 0.17, hz: [3860 * k, 3850 * k, 3840 * k], loud: 0.42, edge: 0.01 })))], 2),
  /** It falls down its own stairs (the plains). */
  meadowlark: bird("meadowlark", 2.2, -1, 0.5, (h, k) => [{ at: 0.02, long: 0.26, hz: [2350 * k, 2360 * k, 2340 * k], loud: 0.5 }, { at: 0.36, long: 0.2, hz: [2950 * k, 2900 * k, 2800 * k], loud: 0.5 }, ...[3400, 2900, 3150, 2500, 2700, 2050, 1800].map((f, i): Syllable => ({ at: 0.64 + i * 0.1, long: 0.095, hz: [f * k, f * k * h.between(0.86, 1.1), f * k * 0.84], loud: 0.46 - i * 0.03 }))]),
  /** Kyow, kyow: whoever wakes to that is near water. */
  gull: bird("gull", 2.6, -8, 0.75, (h, k, take) => Array.from({ length: 3 + take }, (_, i): Syllable => ({ at: 0.03 + i * h.between(0.36, 0.44), long: 0.32, hz: [1050 * k, 1420 * k * (1 - i * 0.03), 880 * k], loud: 0.42 - i * 0.05, edge: 0.75, trill: [31, 0.02] }))),
  /** A gate that wants oil, and is proud of it (Austin). */
  grackle: bird("grackle", 1.9, -7, 0.4, (h, k) => [...Array.from({ length: 5 }, (_, i): Syllable => ({ at: 0.02 + i * 0.07, long: 0.035, hz: [1500 * k, 1900 * k, 1300 * k], loud: 0.3, edge: 0.8 })), { at: 0.55, long: 0.42, hz: [1900 * k, 3400 * k, 5200 * k], loud: 0.36, edge: 0.3, trill: [57, 0.05] }, { at: 1.15, long: 0.3, hz: [4700 * k, 5400 * k, 3600 * k], loud: h.between(0.2, 0.34), edge: 0.3 }]),
  /** On a windowsill (New York). */
  pigeon: bird("pigeon", 2.6, -4, 0.35, (_, k) => [[0.03, 0.55, 300, 390, 280], [0.72, 0.62, 290, 410, 270], [1.5, 0.7, 285, 380, 255]].map(([at, long, a, b, c]): Syllable => ({ at: at!, long: long!, hz: [a! * k, b! * k, c! * k], loud: 0.55, trill: [24, 0.05], edge: 0.22 }))),
} as const satisfies Readonly<Record<string, Bird>>;
export type BirdName = keyof typeof BIRDS;

/** A bird where it sits: what of its song comes straight, and what the houses and trees give back. */
export function perched(name: BirdName, take: number): Sides {
  const b: Bird = BIRDS[name], x = b.draw(take), n = x.length + Math.round(0.9 * RATE), one = new Float32Array(n), two = new Float32Array(n);
  one.set(x); two.set(x);
  const back = whole(room([one, two], RATE, { long: 0.9 + b.far * 0.5, bright: 4200 - 1800 * b.far, size: 1.6 }));
  for (const y of back) for (let i = 0; i < n; i++) y[i] = y[i]! * (0.1 + 0.32 * b.far) + one[i]! * (1 - 0.45 * b.far);
  return back;
}
export const BIRD_RATE = RATE;

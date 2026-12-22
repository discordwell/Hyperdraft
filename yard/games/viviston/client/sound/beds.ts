// The beds. There is one song. She knows half of it, six notes that go up, hold, and stop on the wrong one, and hums it
// to herself; the city knows the other half. In the Lanes it is a lullaby for a freighter. In the Ring she holds each
// note too long and goes flat on it. In the Roads the lamps of Viviston answer, and it turns out to be one tune.
//
// Her part keeps the time of breath; the Orders' part keeps time. Everything is in D: with the bright third in the Lanes
// and at the end, with the dark one in between. The tune itself has no third in it, so it is the same tune in both.

import { Band, TAIL } from "./band.ts";
import type { Pair, Record_ } from "./band.ts";
import type { Hum, Mass, Sung } from "./choir.ts";
import { voiceOf } from "./choir.ts";
import { mix } from "./kit.ts";

export { TAIL };

// ---------------------------------------------------------------------------
// The song. Six eighths to a bar; a line starts one eighth before its first bar.

/** Her half: A, D, E, A held, G, E. It stops on the second, which is not where a tune stops. */
const HALF: Sung = [[-1, 57, 1], [0, 62, 2], [2, 64, 1], [3, 69, 5], [8, 67, 1], [9, 64, 5.5]];
/** The city's half: A, B, A, F sharp held, E, D. Home. */
const OTHER: Sung = [[-1, 69, 1], [0, 71, 2], [2, 69, 1], [3, 66, 5], [8, 64, 1], [9, 62, 6.5]];
/** What she sings in its place when nobody is listening: back down to where she began. */
const MAKESHIFT: Sung = [[-1, 64, 1], [0, 69, 2], [2, 67, 1], [3, 64, 3], [6, 62, 2], [8, 60, 1], [9, 57, 5.5]];
/** She reaches for the rest and has lost it. */
const LOST_IT: Sung = [[-1, 69, 1], [0, 71, 2], [2, 69, 1], [3, 67, 2.4], [8, 64, 1], [9, 67, 4]];
/** Somebody always goes up there. */
const HIGHER: Sung = [[-1, 57, 1], [0, 62, 2], [2, 64, 1], [3, 71, 3], [6, 69, 2], [8, 64, 1], [9, 67, 2], [11, 64, 4]];
/** Under her half: a third voice that goes nowhere much, and the bottom. */
const ALTO: Sung = [[-1, 57, 1], [0, 57, 2], [2, 59, 1], [3, 62, 5], [8, 62, 1], [9, 60, 5.5]];
const BASS: Sung = [[0, 50, 3], [3, 47, 3], [6, 43, 3], [9, 48, 5.5]];

const up = (song: Sung, by: number): Sung => song.map(([at, n, long]) => [at, n + by, long]);
const slow = (song: Sung, by: number): Sung => song.map(([at, n, long]) => [at * by, n, long * by]);

type Chord = readonly number[];
const D: Chord = [38, 57, 62, 66];
const DF: Chord = [42, 57, 62, 69];
const G: Chord = [43, 59, 62, 69];
const GB: Chord = [35, 55, 62, 67];
const C: Chord = [36, 55, 62, 64];
const Em: Chord = [40, 55, 62, 67];
const A4: Chord = [45, 57, 62, 64];
const A: Chord = [45, 57, 61, 64];
const Bm: Chord = [35, 54, 62, 66];
const Fmaj: Chord = [41, 57, 60, 64];
const Dm: Chord = [38, 57, 62, 65];
const DmF: Chord = [41, 57, 62, 69];
const Bb: Chord = [34, 53, 62, 69];
const Gm: Chord = [43, 58, 62, 69];
const Eb: Chord = [39, 55, 62, 69];
const Am: Chord = [45, 55, 60, 64];
const Edim: Chord = [40, 58, 62, 67];
const A9: Chord = [45, 55, 61, 70];
const D5: Chord = [38, 50, 57, 62];

/** Chords by the eighth they come in on. */
type Prog = readonly (readonly [at: number, chord: Chord])[];
const P1: Prog = [[0, D], [6, G], [9, C], [18, GB]];
const P2: Prog = [[0, DF], [3, D], [6, Em], [9, C], [15, A4], [21, A]];
const P3: Prog = [[0, Bm], [6, G], [9, Em], [15, C], [21, D]];
const P4: Prog = [[0, G], [3, Em], [6, [36, 55, 60, 67]], [9, Fmaj], [18, GB]];
const I1: Prog = [[0, G], [6, D], [12, C], [18, G]];
const I2: Prog = [[0, Bm], [9, G], [15, DF]];
const I3: Prog = [[0, Em], [8, C], [16, A4]];
const HOME: Prog = [[0, G], [3, DF], [6, A4], [9, D], [18, D]];

function pads(b: Band, prog: Prog, from: number, unit: number, bars: number, loud: number, seats: Pair, how: Mass, up = 1.8, down = 2.4): void {
  prog.forEach(([at, notes], i) => b.chord(notes, from + at * unit, ((prog[i + 1]?.[0] ?? bars * 6) - at) * unit, loud, seats, how, up, down));
}

/** Her crowd at a size: the far ones (a mass) and the near ones (each a person). */
function her(grown: number): { readonly far: Mass; readonly near: (more?: Partial<Hum>) => Omit<Hum, "unit"> } {
  const v = voiceOf(grown);
  return {
    far: { vowel: grown > 0.6 ? "oh" : "oo", size: v.size, apart: v.apart, air: 0.3 },
    near: (more = {}) => ({ singers: v.singers, vowel: "mm", loose: 0.13, size: v.size, low: v.low, fourth: v.fourth, rough: v.rough, breath: 1, wide: 0.85, ...more }),
  };
}

/** The hull round her: water, a rib that takes the load now and then, and somebody very large turning over. */
function hull(b: Band, grown: number, much: number, every: readonly [number, number]): void {
  b.water("deep", 0.1 * much, 0.34 * much, 7, b.pair(0.8, 1, 0));
  b.water("open", 0.02 * much, 0.085 * much, 5, b.pair(0.95, 1, 0.1));
  const ribs = [b.seat(-0.6, 0.35, 0.7), b.seat(0.5, 0.35, 0.7)] as const;
  for (let t = b.between(4, 9); t < b.secs; t += b.between(...every)) b.note(b.record({ of: "struck", kind: "creak", note: 0, take: Math.floor(b.rng() * 4) }), t, b.between(0.12, 0.3) * much, b.pick(ribs), b.between(0.55, 0.9));
  const deep = b.seat(0.15, 0.25, 0.8);
  for (let t = b.between(18, 30); t < b.secs - 6; t += b.between(26, 44) * mix(1, 0.55, grown)) b.note(whale(b), t, mix(0.1, 0.3, grown) * much, deep, mix(1, 0.75, grown));
}
function whale(b: Band): Record_ {
  const kinds = [
    [33, [[0, 0], [1.6, 3], [3.4, -2], [5, -3]], 5],
    [38, [[0, -4], [2.4, 1], [3.2, 0.5], [5.5, -6]], 5.5],
    [31, [[0, 0], [1, 5], [2.4, 4], [4.6, 0]], 4.6],
  ] as const;
  const [note, path, secs] = b.pick(kinds);
  return b.record({ of: "whale", note, path, secs });
}

// ---------------------------------------------------------------------------
// The title: her in the dark, and one lamp.

const TU = 0.6;
export const TITLE = 52 * 6 * TU;
export function title(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "title", TITLE, 1, "ribs", 0.55);
  const { far, near } = her(grown);
  const crowd = b.pair(0.75, 0.45, 0.5);
  const breath = b.breath(9.2, 0.5);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.5, 0.65);
  const at = (group: number): number => group * 24 * TU;
  const plan: readonly Prog[] = [[[0, D5]], P1, I1, P2, I2, [[0, D], [12, G]], P3, HOME, [[0, D], [14, C]], I3, P1, [[0, G], [12, D]], [[0, D5]]];
  plan.forEach((p, i) => pads(b, p, at(i), TU, 4, i === 0 || i === 12 ? 0.2 : 0.29, all, far, 2.4, 3));
  b.hum(HALF, at(1), 0.62, few, { ...near({ singers: 5, low: 0.1, loose: 0.08, wide: 0.5 }), unit: TU });
  b.hum(HALF, at(3), 0.72, few, { ...near(), unit: TU });
  b.hum(ALTO, at(3), 0.4, few, { ...near({ singers: 9 }), unit: TU });
  b.hum(LOST_IT, at(4), 0.4, few, { ...near({ singers: 6 }), unit: TU });
  b.hum(HALF, at(6), 0.78, few, { ...near({ vowel: "oo", singers: 24 }), unit: TU });
  b.hum(BASS, at(6), 0.5, few, { ...near({ singers: 8, low: 0.4 }), unit: TU });
  b.hum(ALTO, at(6), 0.42, few, { ...near({ singers: 9 }), unit: TU });
  // The one time it is answered: a long way off, and she stops to listen.
  const city = b.seat(0.45, 0.12, 0.8);
  OTHER.forEach(([t, n]) => b.hit("lamp", n + 12, at(7) + t * TU, 0.5, city));
  b.hum(up(MAKESHIFT, 0), at(8), 0.42, few, { ...near({ singers: 7 }), unit: TU });
  b.hum(HALF, at(10), 0.55, few, { ...near({ singers: 12, low: 0.5 }), unit: TU });
  for (const [t, n] of [[0, 81], [3, 78]] as const) b.hit("lamp", n, at(11) + (t + 5) * TU, 0.22, city);
  const chest = b.seat(0, 0.9, 0.12);
  for (let t = 1.2; t < b.secs - 1; t += TITLE / 38) b.hit("heart", 0, t, 0.3, chest);
  hull(b, grown, 1, [9, 19]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Lanes: slow and kindly, half a sea shanty that she hums to herself.

const LU = 0.5;
export const LANES = 64 * 6 * LU;
export function lanes(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "lanes", LANES, 1, "water", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.7, 0.5, 0.45);
  const breath = b.breath(8, 0.55);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.62, 0.5);
  const at = (group: number): number => group * 24 * LU;
  const plan: readonly Prog[] = [[[0, D], [12, G]], P1, I1, P2, I2, P3, I1, I3, P1, P2, [[0, C], [12, G]], P4, [[0, Fmaj], [9, C], [16, G]], P2, I2, [[0, C], [10, G], [18, A4]]];
  plan.forEach((p, i) => pads(b, p, at(i), LU, 4, 0.24, all, far, 1.6, 2.2));
  const sing = (song: Sung, group: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at(group), loud, few, { ...near({ loose: 0.17, ...more }), unit: LU });
  sing(HALF, 1, 0.6, { singers: 7, low: 0.15 });
  sing(HALF, 3, 0.7);
  sing(ALTO, 3, 0.4, { singers: 9 });
  sing(HIGHER, 5, 0.66, { singers: 13 });
  sing(BASS, 5, 0.36, { singers: 6, low: 0.5 });
  sing(LOST_IT, 6, 0.46, { singers: 6 });
  sing(up(HALF, -12), 8, 0.66, { singers: 11, low: 0 });
  sing(HALF, 9, 0.62, { singers: 12 });
  sing(slow(up(HALF.slice(1, 4), -12), 1), 9.5, 0.4, { singers: 8, low: 0 });
  // Up into G for once, as one does on the fourth verse.
  sing(up(HALF, 5), 11, 0.6, { singers: 15, vowel: "oo", low: 0.45 });
  sing(up(ALTO, 5), 11, 0.4, { singers: 10 });
  sing(MAKESHIFT, 12, 0.5, { singers: 8 });
  sing(HALF, 13, 0.68);
  sing(ALTO, 13, 0.42, { singers: 10 });
  sing(BASS, 13, 0.36, { singers: 6, low: 0.5 });
  sing([[8, 67, 1], [9, 64, 4]], 14, 0.36, { singers: 4 });
  // Home water: a bell buoy that has nothing to do with the time, and a thumb on a sinew.
  const buoys = [b.seat(-0.7, 0.08, 0.6), b.seat(0.75, 0.05, 0.5)] as const;
  for (let t = 5; t < b.secs; t += b.between(7, 15)) {
    const which = b.chance(0.65) ? 0 : 1;
    b.hit("buoy", which === 0 ? 62 : 57, t, b.between(0.16, 0.34), buoys[which]!);
    if (b.chance(0.4)) b.hit("buoy", which === 0 ? 62 : 57, t + b.between(1.1, 1.7), b.between(0.08, 0.18), buoys[which]!);
  }
  const gut = b.seat(-0.15, 0.55, 0.25);
  plan.forEach((p, i) => {
    if (i % 4 === 0) return;
    p.forEach(([t, c], k) => {
      const end = p[k + 1]?.[0] ?? 24;
      for (let x = t; x < end; x += 6) b.hit("gut", c[0]! + (c[0]! < 38 ? 12 : 0), at(i) + x * LU + b.between(0, 0.03), b.between(0.3, 0.42), gut);
      if (end - t >= 6 && b.chance(0.7)) b.hit("gut", c[1]!, at(i) + (t + 3) * LU + b.between(0, 0.05), b.between(0.14, 0.26), gut);
      if (end - t >= 6 && b.chance(0.45)) b.hit("gut", c[2]!, at(i) + (t + 5) * LU + b.between(0, 0.05), b.between(0.1, 0.2), gut);
    });
  });
  hull(b, grown, 1, [7, 15]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Ring: the same thing held too long.

export const RING = 192;
export function theRing(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "ring", RING, 1, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.45, 0.5);
  const breath = b.breath(11, 0.6);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  // What is under her moves, slowly, and never to where the held note wants it.
  const under: readonly (readonly [secs: number, chord: Chord])[] = [[8, D5], [9, Dm], [8, Bb], [9, Eb], [8, DmF], [7, Gm], [9, Edim], [10, Am], [8, Bb], [8, C], [9, Gm], [9, Eb], [8, Dm], [8, A9], [9, DmF], [10, Bb], [8, Gm], [8, Edim], [9, A9], [9, Dm], [9, Am], [12, D5]];
  const total = under.reduce((a, [s]) => a + s, 0);
  let t = 0;
  for (const [secs, chord] of under) {
    const long = (secs * RING) / total;
    b.chord(chord, t, long, 0.26, all, far, 3.2, 3.6);
    t += long;
  }
  const few = b.pair(1, 0.55, 0.6);
  // One eighth lasts as long as a bar should. She goes flat.
  const long = { loose: 0.32, tired: 3.2, breath: 1.3 } as const;
  const HELD: Sung = [[-1, 57, 1], [0, 62, 2], [2, 64, 1], [3, 69, 7], [10, 67, 1], [11, 64, 7]];
  b.hum(HELD, 12, 0.62, few, { ...near({ ...long, singers: 16 }), unit: 2 });
  b.hum(up(HELD, -12), 70, 0.62, few, { ...near({ ...long, singers: 18, low: 0 }), unit: 2.05 });
  b.hum([[3, 62, 7], [10, 61, 1], [11, 57, 6]], 70, 0.42, few, { ...near({ ...long, singers: 9 }), unit: 2.05 });
  b.hum(HELD, 131, 0.7, few, { ...near({ ...long, vowel: "oo" }), unit: 2.1 });
  b.hum([[3, 65, 8], [11, 60, 7]], 131, 0.42, few, { ...near({ ...long, singers: 10 }), unit: 2.1 });
  // A few of them give up on it and hum it at the proper speed, under their breath.
  b.hum(HALF, 56, 0.24, few, { ...near({ singers: 3, low: 0 }), unit: 0.42 });
  b.hum(HALF.slice(0, 4), 118, 0.22, few, { ...near({ singers: 2, low: 0 }), unit: 0.42 });
  // The pickets: a click a second and a half apart, from one side and then the other, for ever. Now and then a reed goes by.
  const sides = [b.seat(-0.85, 0.35, 0.35), b.seat(0.85, 0.35, 0.35)] as const;
  for (let i = 0; i < RING / 1.5; i++) b.hit(i % 8 === 7 ? "clack" : "click", 0, i * 1.5, 0.12 + 0.07 * Math.sin((i / 128) * 6.28 * 3), sides[i % 2]!);
  for (const [when, side] of [[33, 0], [96, 1], [161, 0]] as const) {
    b.held("regal", 45, when, 9, 0.13, sides[side]!);
    b.hit("table", 81, when, 0.12, sides[side]!);
  }
  hull(b, Math.max(0.35, grown), 1.05, [6, 12]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Roads: she hums her half, and the city's lamps have the rest of it.

const RU = 0.47;
export const ROADS = 68 * 6 * RU;
export function roads(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "roads", ROADS, 1, "water", 0.65);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.5, 0.45);
  const breath = b.breath(8.5, 0.55);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.6, 0.5);
  const at = (group: number): number => group * 24 * RU;
  const M1: Prog = [[0, Dm], [6, Bb], [9, C], [18, C]];
  const M2: Prog = [[0, Bb], [6, Gm], [9, Am], [18, A4]];
  const M3: Prog = [[0, DmF], [6, Eb], [9, C], [15, A9]];
  const S1: Prog = [[0, Bb], [8, C], [16, Dm]];
  const S2: Prog = [[0, Gm], [9, Bb], [18, A4]];
  const plan: readonly Prog[] = [[[0, D5]], M1, HOME, S1, M2, HOME, S2, [[0, Dm], [12, Bb]], M3, [[0, Dm], [10, C], [18, Bb]], M1, HOME, I1, S2, M2, HOME, [[0, D], [12, D5]]];
  plan.forEach((p, i) => pads(b, p, at(i), RU, 4, 0.25, all, far, 1.6, 2.2));
  const sing = (song: Sung, group: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at(group), loud, few, { ...near({ loose: 0.11, ...more }), unit: RU });
  const city = [b.seat(0.35, 0.3, 0.6), b.seat(0.7, 0.2, 0.7), b.seat(0.05, 0.2, 0.7)] as const;
  /** The lamps: some of the notes come from one quarter and some from another. */
  const lamps = (group: number, loud: number, only = 6, by = 12): void => OTHER.slice(0, only).forEach(([t, n, long], i) => {
    b.hit("lamp", n + by, at(group) + t * RU, loud * (long > 2 ? 1 : 0.75), city[i % 3]!);
    if (long > 4) b.hit("lamp", n + by - (i > 4 ? 5 : 4), at(group) + (t + 2) * RU, loud * 0.4, city[(i + 1) % 3]!);
  });
  sing(HALF, 1, 0.72);
  lamps(2, 0.42);
  sing(HALF, 4, 0.72, { vowel: "oo" });
  sing(up(ALTO, -12), 4, 0.36, { singers: 9, low: 0 });
  lamps(5, 0.52);
  sing([[3, 66, 5], [8, 64, 1], [9, 62, 6]], 5, 0.4, { singers: 6 });
  sing(up(HALF, -12), 8, 0.7, { low: 0 });
  // This time nobody answers for a while.
  lamps(9, 0.3, 2);
  sing(HALF, 10, 0.66, { singers: 12 });
  lamps(11, 0.5);
  sing(OTHER, 11, 0.42, { singers: 9 });
  lamps(12, 0.2, 4, 24);
  sing(HALF, 14, 0.78, { vowel: "oh", singers: 34 });
  sing(ALTO, 14, 0.42, { singers: 10 });
  lamps(15, 0.55);
  sing(OTHER, 15, 0.62, { vowel: "oo" });
  sing(up(OTHER, -12), 15, 0.36, { singers: 10, low: 0 });
  // The siege: guns a long way over, and under everything the one low note of somebody who has all the time there is.
  const guns = [b.seat(-0.8, 0.5, 0.5), b.seat(-0.35, 0.4, 0.6), b.seat(0.9, 0.3, 0.6)] as const;
  for (let t = 9; t < b.secs - 3; t += b.between(9, 21)) for (let i = 0, n = b.chance(0.5) ? 2 : 1; i < n; i++) b.hit("far", 0, t + i * 0.75, b.between(0.2, 0.42), guns[(i + Math.floor(t)) % 3]!, 3);
  const low = b.seat(-0.2, 0.5, 0.2);
  for (const [from, secs] of [[20, 17], [62, 22], [104, 15], [146, 19]] as const) for (const n of [33, 45]) b.held("regal", n, from, secs, n === 33 ? 0.2 : 0.07, low);
  hull(b, grown, 0.9, [8, 17]);
  b.go();
}

// ---------------------------------------------------------------------------
// The fights: the same song at work. Feet on the deck, everybody pulls on one, and across it the Orders' four to her three.

type Part = {
  /** A chord a bar, eight bars. */
  readonly ch: readonly Chord[];
  /** The plucked sinews: none, the lilt, every eighth. */
  readonly gut: 0 | 1 | 2;
  /** Feet: none, on one, on one and four, and the chain with them. */
  readonly feet: 0 | 1 | 2 | 3;
  /** The clicks: none, two a bar, four a bar. */
  readonly clicks: 0 | 1 | 2;
  readonly heave?: boolean;
  /** The spinet's manners over it. */
  readonly spinet?: boolean;
  readonly pad?: number;
  readonly sing?: readonly (readonly [song: Sung, bar: number, loud: number, more?: Partial<Hum>])[];
  readonly lamps?: boolean;
};
type Haul = { readonly name: string; readonly unit: number; readonly parts: readonly Part[]; readonly grown: number; readonly weight: number };

function haul(ctx: BaseAudioContext, how: Haul): Band {
  const { unit, parts, grown } = how;
  const bar = unit * 6;
  const b = new Band(ctx, how.name, parts.length * 8 * bar, 1, "ribs", 0.42);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.5, 0.4);
  const few = b.pair(0.9, 0.72, 0.4);
  const gut = [b.seat(-0.3, 0.8, 0.14), b.seat(0.3, 0.75, 0.16)] as const;
  const deck = b.seat(0, 0.95, 0.16);
  const chain = b.seat(0.45, 0.4, 0.3);
  const them = b.seat(0.6, 0.7, 0.18);
  const room = b.seat(-0.55, 0.55, 0.4);
  const city = b.seat(0.5, 0.35, 0.7);
  parts.forEach((p, k) => {
    const from = k * 8 * bar;
    p.ch.forEach((c, i) => {
      const t0 = from + i * bar;
      const next = p.ch[i + 1] ?? parts[(k + 1) % parts.length]!.ch[0]!;
      if (p.ch[i - 1] !== c) {
        let long = 1;
        while (p.ch[i + long] === c) long++;
        b.chord(c, t0, long * bar, (p.pad ?? 0.22) * how.weight, crowd, far, 0.7, 1.1);
      }
      if (p.gut > 0) {
        const root = c[0]! + (c[0]! < 36 ? 12 : 0);
        const lilt = [root, root + 7, root + 12, c[1]!, c[2]!] as const;
        const line: readonly (readonly [number, number, number])[] = p.gut === 1 ? [[0, 0, 1], [2, 1, 0.55], [3, 2, 0.8], [5, i % 2 === 0 ? 1 : 3, 0.5]] : [[0, 0, 1], [1, 2, 0.4], [2, 1, 0.55], [3, i % 4 === 3 ? 4 : 2, 0.85], [4, 1, 0.4], [5, 3, 0.55]];
        for (const [x, n, l] of line) b.hit("gut", lilt[n]!, t0 + x * unit + b.between(0, 0.014), 0.52 * l * b.between(0.88, 1.06), gut[x % 2]!);
        if (i === 7) b.hit("gut", next[0]! + (next[0]! < 36 ? 12 : 0) + 2, t0 + 5.5 * unit, 0.2, gut[1]);
      }
      if (p.feet > 0) {
        b.hit("stomp", 0, t0 + b.between(0, 0.008), 0.68, deck, 4);
        if (p.feet > 1) b.hit("stomp", 0, t0 + 3 * unit + b.between(0, 0.01), 0.4, deck, 4);
        if (p.feet > 1 && i % 4 === 3) b.hit("stomp", 0, t0 + 5 * unit, 0.34, deck, 4);
        if (p.feet > 2 && i % 2 === 1) b.hit("chain", 0, t0 + 3 * unit, b.between(0.2, 0.34), chain, 4);
      }
      if (p.heave === true && i % 2 === 0) for (const n of [c[1]! - 12, c[2]! - 12]) b.hum([[0, n, 0.9]], t0 - 0.03, 0.62, few, { ...near({ vowel: "oh", singers: 9, loose: 0.035, breath: 0.6, low: 0.2 }), unit });
      // Four to the bar and not a hair out.
      const n = p.clicks * 2;
      for (let x = 0; x < n; x++) b.hit(x === 0 ? "clack" : "click", 0, t0 + (x * bar) / n, x === 0 ? 0.25 : 0.17, them);
      if (p.spinet === true) for (const [x, m] of i % 2 === 0 ? ([[0, 2], [1, 1], [2, 2], [3, 3]] as const) : ([[0, 3], [2, 1]] as const)) b.hit("spinet", c[m]! + 12, t0 + (x * bar) / 4, x === 0 ? 0.3 : 0.2, room);
    });
    for (const [song, at, loud, more] of p.sing ?? []) b.hum(song, from + at * bar, loud, few, { ...near({ vowel: "oo", loose: 0.055, breath: 0.7, ...more }), unit });
    if (p.lamps === true) for (const [t, n, long] of OTHER) b.hit("lamp", n + 12, from + 4 * bar + t * unit, long > 2 ? 0.62 : 0.46, city);
  });
  b.water("deep", 0.1, 0.26, 6, b.pair(0.8, 1, 0));
  const deep = b.seat(0.2, 0.3, 0.6);
  for (let t = b.between(15, 25); t < b.secs - 6; t += b.between(24, 40) * mix(1, 0.6, grown)) b.note(whale(b), t, mix(0.12, 0.34, grown), deep, mix(1, 0.75, grown));
  return b;
}

const F1U = 0.34;
export const FIGHT1 = 96 * 6 * F1U;
export function fight1(ctx: BaseAudioContext, grown: number): void {
  const a = [D, D, C, C, G, G, C, A4];
  const t = [D, G, C, GB, A4, C, G, A4];
  const v = [Bm, G, Em, C, Am, C, G, A];
  haul(ctx, {
    name: "fight1", unit: F1U, grown, weight: 1, parts: [
      { ch: [D5, D5, D5, D5, D5, D5, C, C], gut: 1, feet: 1, clicks: 1 },
      { ch: t, gut: 1, feet: 2, clicks: 0, sing: [[HALF, 0, 0.7], [MAKESHIFT, 4, 0.66]] },
      { ch: a, gut: 2, feet: 3, clicks: 2, heave: true },
      { ch: v, gut: 2, feet: 2, clicks: 0, sing: [[HIGHER, 0, 0.7], [ALTO, 0, 0.45, { singers: 10 }], [MAKESHIFT, 4, 0.7]] },
      { ch: [D5, D5, Dm, Dm, Bb, Bb, C, C], gut: 0, feet: 1, clicks: 2, spinet: true, pad: 0.17 },
      { ch: [Dm, Bb, C, C, Gm, Bb, A4, A], gut: 1, feet: 2, clicks: 2, sing: [[up(HALF, -12), 0, 0.75, { low: 0 }], [up(HALF, -7), 4, 0.7, { low: 0.3 }]] },
      { ch: [G, D, G, D, Em, C, A4, A], gut: 2, feet: 3, clicks: 0, heave: true, pad: 0.27 },
      // Two watches, two bars apart.
      { ch: t, gut: 1, feet: 2, clicks: 0, sing: [[HALF, 0, 0.66, { wide: 0.3 }], [up(HALF, -12), 2, 0.6, { low: 0 }], [MAKESHIFT, 4, 0.66], [up(MAKESHIFT, -12), 6, 0.5, { low: 0 }]] },
      { ch: [D5, D5, C, C, D5, D5, Bb, C], gut: 0, feet: 1, clicks: 1, pad: 0.14, sing: [[[[0, 57, 5], [6, 60, 5], [12, 62, 8]], 2, 0.4, { vowel: "mm", singers: 8 }]] },
      { ch: [Bb, C, Dm, Dm, Bb, C, A4, A], gut: 2, feet: 3, clicks: 2, heave: true, pad: 0.26 },
      { ch: t, gut: 2, feet: 3, clicks: 0, pad: 0.27, sing: [[HALF, 0, 0.8, { vowel: "oh" }], [ALTO, 0, 0.5, { singers: 12 }], [BASS, 0, 0.45, { singers: 8, low: 0.5 }], [MAKESHIFT, 4, 0.78, { vowel: "oh" }]] },
      { ch: [G, G, D, D, C, C, D5, D5], gut: 1, feet: 1, clicks: 1, sing: [[[[8, 67, 1], [9, 64, 6]], 1, 0.4, { singers: 6 }]] },
    ],
  }).go();
}

const F2U = 0.385;
export const FIGHT2 = 88 * 6 * F2U;
export function fight2(ctx: BaseAudioContext, grown: number): void {
  const t = [Dm, Bb, C, Am, Gm, Bb, A4, A9];
  const HELD: Sung = [[-1, 57, 1], [0, 62, 2], [2, 64, 1], [3, 69, 20], [23, 67, 1], [24, 64, 14]];
  const b = haul(ctx, {
    name: "fight2", unit: F2U, grown, weight: 1.12, parts: [
      { ch: [D5, D5, D5, D5, Bb, Bb, D5, D5], gut: 0, feet: 1, clicks: 2 },
      { ch: [Dm, Dm, Bb, Bb, Eb, Eb, Dm, Dm], gut: 1, feet: 1, clicks: 2, sing: [[up(HELD, -12), 0, 0.72, { low: 0, tired: 3 }]] },
      { ch: [Gm, Gm, Dm, Dm, Edim, Edim, A4, A9], gut: 2, feet: 3, clicks: 1, heave: true, pad: 0.26 },
      { ch: t, gut: 1, feet: 2, clicks: 2, sing: [[HALF, 0, 0.7], [up(MAKESHIFT, -12), 4, 0.66, { low: 0 }]] },
      { ch: [Eb, Eb, Eb, Eb, Dm, Dm, Dm, Dm], gut: 0, feet: 1, clicks: 2, spinet: true, pad: 0.2 },
      { ch: [Dm, Bb, Eb, Dm, Bb, Gm, Edim, A9], gut: 2, feet: 3, clicks: 2, heave: true, sing: [[HELD, 0, 0.6, { tired: 3 }]] },
      { ch: [DmF, DmF, Gm, Gm, Bb, Bb, C, C], gut: 1, feet: 2, clicks: 0, pad: 0.28, sing: [[up(HIGHER, -12), 0, 0.68, { low: 0 }], [HALF, 4, 0.6]] },
      { ch: [D5, D5, D5, D5, D5, D5, D5, D5], gut: 0, feet: 1, clicks: 2, pad: 0.12, sing: [[[[0, 62, 11], [12, 61, 11], [24, 62, 14]], 1, 0.36, { vowel: "mm", singers: 9 }]] },
      { ch: [Bb, Bb, Gm, Gm, Eb, Eb, A4, A9], gut: 2, feet: 3, clicks: 1, heave: true, pad: 0.28 },
      { ch: t, gut: 2, feet: 3, clicks: 2, pad: 0.28, sing: [[HALF, 0, 0.8, { vowel: "oh" }], [up(ALTO, -12), 0, 0.5, { low: 0 }], [MAKESHIFT, 4, 0.76, { vowel: "oh" }]] },
      { ch: [Dm, Dm, Bb, Bb, Gm, Gm, D5, D5], gut: 1, feet: 1, clicks: 2, sing: [[[[3, 69, 14], [17, 67, 1], [18, 64, 8]], 1, 0.4, { singers: 8, tired: 4 }]] },
    ],
  });
  b.go();
}

const F3U = 0.3;
export const FIGHT3 = 104 * 6 * F3U;
export function fight3(ctx: BaseAudioContext, grown: number): void {
  const t = [Dm, Bb, C, C, G, DF, A4, D];
  const b = haul(ctx, {
    name: "fight3", unit: F3U, grown, weight: 1.05, parts: [
      { ch: [D5, D5, Bb, Bb, C, C, D5, D5], gut: 1, feet: 2, clicks: 1 },
      { ch: t, gut: 2, feet: 2, clicks: 0, lamps: true, sing: [[HALF, 0, 0.74]] },
      { ch: [Bb, C, Dm, Dm, Bb, C, Fmaj, A4], gut: 2, feet: 3, clicks: 2, heave: true, pad: 0.26 },
      { ch: [Gm, Bb, C, Am, Gm, Bb, A4, A], gut: 1, feet: 2, clicks: 2, sing: [[up(HALF, -12), 0, 0.74, { low: 0 }], [MAKESHIFT, 4, 0.66]] },
      { ch: [Dm, Dm, C, C, Bb, Bb, A4, A4], gut: 0, feet: 1, clicks: 2, spinet: true, pad: 0.18 },
      { ch: t, gut: 2, feet: 3, clicks: 0, lamps: true, pad: 0.27, sing: [[HALF, 0, 0.78, { vowel: "oh" }], [ALTO, 0, 0.46, { singers: 11 }], [OTHER, 4, 0.5, { singers: 14 }]] },
      { ch: [Bb, Bb, C, C, Dm, Dm, C, C], gut: 2, feet: 3, clicks: 1, heave: true, pad: 0.27 },
      { ch: [Gm, Gm, Dm, Dm, Eb, Eb, A4, A9], gut: 1, feet: 2, clicks: 2, sing: [[up(HIGHER, -12), 0, 0.72, { low: 0 }], [HALF, 4, 0.66]] },
      { ch: [D5, D5, D5, D5, Bb, Bb, C, C], gut: 0, feet: 1, clicks: 1, pad: 0.13, sing: [[[[0, 69, 11], [12, 67, 11], [24, 69, 12]], 1, 0.36, { vowel: "mm", singers: 9 }]] },
      { ch: [Bb, C, Dm, G, Bb, C, D, D], gut: 2, feet: 2, clicks: 0, pad: 0.28, sing: [[up(HALF, 5), 0, 0.56, { low: 0.5 }], [HIGHER, 4, 0.66]] },
      { ch: [Gm, Gm, Bb, Bb, C, C, A4, A], gut: 2, feet: 3, clicks: 2, heave: true, pad: 0.28 },
      { ch: t, gut: 2, feet: 3, clicks: 0, lamps: true, pad: 0.29, sing: [[HALF, 0, 0.82, { vowel: "ah" }], [up(ALTO, -12), 0, 0.5, { low: 0 }], [OTHER, 4, 0.76, { vowel: "ah" }], [up(OTHER, -12), 4, 0.5, { low: 0 }]] },
      { ch: [G, G, D, D, Bb, C, D5, D5], gut: 1, feet: 1, clicks: 1 },
    ],
  });
  const guns = [b.seat(-0.8, 0.5, 0.5), b.seat(0.85, 0.4, 0.5)] as const;
  for (let x = 6; x < b.secs - 3; x += b.between(8, 17)) b.hit("far", 0, x, b.between(0.22, 0.4), b.pick(guns), 3);
  b.go();
}

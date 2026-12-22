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

/** Each bed's own gain, so that all of them are heard as equally loud: measured, 20 LUFS under full scale; the quiet places 2 less. */
const LEVEL = { title: 1, lanes: 1.08, ring: 0.87, roads: 1.16, hard: 1.01, boss1: 0.95, boss2: 0.87, boss3: 0.78, quiet: 0.69, port: 1.41, won: 1, lost: 0.78, fight1: 0.88, fight2: 0.86, fight3: 0.83 } as const;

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
    far: { vowel: grown > 0.6 ? "oh" : "oo", size: v.size, apart: v.apart, air: 0.3, rough: grown < 0.3 ? 0 : grown },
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

/** Somebody on deck with nothing to do, whistling. */
function whistle(b: Band, song: Sung, at: number, unit: number, loud: number, pan: number): void {
  const seat = b.seat(pan, 0.12, 0.75);
  b.hum(up(song, 24), at, loud, [seat, seat], { unit, singers: 1, vowel: "oo", loose: 0.01, low: 0, breath: 2.2, wide: 0 });
}

// ---------------------------------------------------------------------------
// The title: her in the dark, and one lamp.

const TU = 0.6;
export const TITLE = 52 * 6 * TU;
export function title(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "title", TITLE, LEVEL.title, "ribs", 0.55);
  const { far, near } = her(grown);
  const crowd = b.pair(0.75, 0.45, 0.5);
  const breath = b.breath(9.2, 0.5);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.5, 0.65);
  const at = (group: number): number => group * 24 * TU;
  const plan: readonly Prog[] = [[[0, D5]], P1, I1, P2, I3, [[0, D], [12, G]], P3, HOME, [[0, D], [14, C]], I2, P1, [[0, G], [12, D]], [[0, D5]]];
  plan.forEach((p, i) => pads(b, p, at(i), TU, 4, i === 0 || i === 12 ? 0.2 : 0.29, all, far, 2.4, 3));
  // Soon, since a title is not looked at for long: five of them, and then the rest breathe in.
  b.hum(HALF, 4.4, 0.72, few, { ...near({ singers: 5, low: 0.1, loose: 0.08, wide: 0.5 }), unit: TU });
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
  const b = new Band(ctx, "lanes", LANES, LEVEL.lanes, "water", 0.6);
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
  whistle(b, HALF, at(10), LU, 0.17, -0.5);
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
  const b = new Band(ctx, "ring", RING, LEVEL.ring, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.45, 0.5);
  const breath = b.breath(11, 0.6);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  // What is under her moves, slowly, and never to where the held note wants it.
  const under: readonly (readonly [secs: number, chord: Chord])[] = [[8, D5], [9, Dm], [8, Bb], [9, Eb], [8, DmF], [7, Gm], [9, Edim], [10, Am], [8, Bb], [8, C], [9, Gm], [9, Am], [8, Dm], [8, A9], [9, DmF], [10, Bb], [8, Gm], [8, Edim], [9, A9], [9, Dm], [9, Am], [12, D5]];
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
  b.hum([[3, 62, 8], [11, 61, 3.6]], 131, 0.42, few, { ...near({ ...long, singers: 10 }), unit: 2.1 });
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
  const b = new Band(ctx, "roads", ROADS, LEVEL.roads, "water", 0.65);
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
type Haul = { readonly name: "fight1" | "fight2" | "fight3"; readonly unit: number; readonly parts: readonly Part[]; readonly grown: number; readonly weight: number };

function haul(ctx: BaseAudioContext, how: Haul): Band {
  const { unit, parts, grown } = how;
  const bar = unit * 6;
  const b = new Band(ctx, how.name, parts.length * 8 * bar, LEVEL[how.name], "ribs", 0.42);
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
      { ch: [Dm, Dm, Bb, Bb, C, C, Dm, Dm], gut: 1, feet: 1, clicks: 2, sing: [[up(HELD, -12), 0, 0.72, { low: 0, tired: 3 }]] },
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
      { ch: [G, C, Am, Am, Bb, C, A4, A9], gut: 1, feet: 2, clicks: 2, sing: [[up(HIGHER, -12), 0, 0.72, { low: 0 }], [HALF, 4, 0.66]] },
      { ch: [D5, D5, D5, D5, Bb, Bb, C, C], gut: 0, feet: 1, clicks: 1, pad: 0.13, sing: [[[[0, 69, 11], [12, 67, 11], [24, 69, 12]], 1, 0.36, { vowel: "mm", singers: 9 }]] },
      { ch: [Bb, C, Dm, G, G, C, D, D], gut: 2, feet: 2, clicks: 0, pad: 0.28, sing: [[up(HALF, 5), 0, 0.56, { low: 0.5 }], [HIGHER, 4, 0.66]] },
      { ch: [Gm, Gm, Bb, Bb, C, C, A4, A], gut: 2, feet: 3, clicks: 2, heave: true, pad: 0.28 },
      { ch: t, gut: 2, feet: 3, clicks: 0, lamps: true, pad: 0.29, sing: [[HALF, 0, 0.82, { vowel: "ah" }], [up(ALTO, -12), 0, 0.5, { low: 0 }], [OTHER, 4, 0.76, { vowel: "ah" }], [up(OTHER, -12), 4, 0.5, { low: 0 }]] },
      { ch: [G, G, D, D, Bb, C, D5, D5], gut: 1, feet: 1, clicks: 1 },
    ],
  });
  const guns = [b.seat(-0.8, 0.5, 0.5), b.seat(0.85, 0.4, 0.5)] as const;
  for (let x = 6; x < b.secs - 3; x += b.between(8, 17)) b.hit("far", 0, x, b.between(0.22, 0.4), b.pick(guns), 3);
  b.go();
}

// ---------------------------------------------------------------------------
// The hard one: a named ship with somebody locked up in it. The clock on its wall, somebody practising the spinet, and
// through a bulkhead one voice humming what she hums. It gets a note further each time. The last time she is under it.

export const HARD = 192;
export function hard(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "hard", HARD, LEVEL.hard, "ribs", 0.5);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.5, 0.45);
  const office = b.seat(0.45, 0.6, 0.1);
  const spinet = b.seat(-0.35, 0.55, 0.3);
  // A chord a bar of four seconds, eight to a round.
  const rounds: readonly (readonly Chord[])[] = [
    [D5, D5, Dm, Dm, Bb, Bb, D5, D5],
    [Dm, C, Bb, A4, Gm, Dm, Edim, A9],
    [Dm, Dm, Eb, Eb, Bb, Bb, A4, A9],
    [Dm, C, Bb, A4, Gm, DmF, Eb, A9],
    [DmF, Gm, Bb, C, Dm, Bb, A4, A],
    [Dm, G, C, Bb, Gm, Bb, A4, D5],
  ];
  rounds.forEach((ch, r) => {
    ch.forEach((c, i) => {
      const t = (r * 8 + i) * 4;
      if (ch[i - 1] !== c) b.chord(c, t, ch[i + 1] === c ? 8 : 4, [0.17, 0.21, 0.23, 0.22, 0.27, 0.27][r]!, crowd, far, 1.2, 1.6);
      // Four seconds, four clicks. On the half too, once there are things to be put in order.
      for (let x = 0; x < 4; x++) b.hit(x === 0 ? "clack" : "click", 0, t + x, x === 0 ? 0.24 : 0.17, office);
      if (r === 2 || r === 4) for (let x = 0; x < 4; x++) b.hit("click", 0, t + x + 0.5, 0.09, office);
      if (r === 0 ? i > 3 : r !== 5) {
        // The exercise: up the chord and down it, correctly.
        const n = [c[1]!, c[2]!, c[3]!, c[2]! + 12];
        const order = i % 4 === 3 ? [3, 2, 1, 0] : i % 2 === 0 ? [0, 1, 2, 3] : [1, 2, 3, 2];
        order.forEach((k, x) => b.hit("spinet", n[k]! + (n[k]! < 60 ? 12 : 0), t + x, 0.26, spinet));
        if (i % 2 === 0) b.hit("spinet", c[0]! + 12, t, 0.24, spinet);
        if (i % 4 === 3) b.hit("spinet", n[1]! + 12, t + 3.5, 0.14, spinet);
      }
      if (r > 2 && i % 2 === 0) b.hit("stomp", 0, t, 0.42, crowd[i % 4 === 0 ? 0 : 1]!, 4);
    });
    b.hit("table", 81, r * 32 + 31, 0.16, office);
  });
  // Behind a bulkhead: no top, no bottom, and not much of a room.
  const cell = b.seat(0.3, 0.75, 0.22, (to) => b.filter("lowpass", 620, 1, b.filter("highpass", 190, 0.7, to)));
  const one = { singers: 1, low: 0, fourth: 0, size: 1, rough: 0, loose: 0.02, wide: 0, breath: 1.6 } as const;
  for (const [n, at] of [[3, 34], [4, 66], [5, 102], [6, 132]] as const) b.hum(HALF.slice(0, n), at, 0.56, [cell, cell], { ...near(one), unit: 0.62 });
  b.hum(HALF, 162, 0.56, [cell, cell], { ...near(one), unit: 0.62 });
  const few = b.pair(1, 0.62, 0.5);
  b.hum(up(HALF, -12), 118, 0.45, few, { ...near({ low: 0, singers: 14 }), unit: 0.62 });
  b.hum(up(HALF, -12), 162, 0.72, few, { ...near({ low: 0 }), unit: 0.62 });
  b.hum(up(ALTO, -12), 162, 0.42, few, { ...near({ low: 0, singers: 10 }), unit: 0.62 });
  hull(b, Math.max(0.3, grown), 0.85, [9, 17]);
  b.go();
}

// ---------------------------------------------------------------------------
// The first boss: a slow dance of the Orders', eight bars of bass that come round and round, correct in every step. She
// does not dance. She hums across it, two to its three, until it is her floor.

const Q1 = 0.64;
export const BOSS1 = 96 * 3 * Q1;
export function boss1(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "boss1", BOSS1, LEVEL.boss1, "ribs", 0.45);
  const { far, near } = her(mix(0.12, 1, grown));
  const crowd = b.pair(0.8, 0.5, 0.4);
  const few = b.pair(0.9, 0.7, 0.42);
  const spinet = b.seat(0.35, 0.7, 0.24);
  const organ = b.seat(0.15, 0.5, 0.3);
  const deck = b.seat(-0.1, 0.9, 0.2);
  const clock = b.seat(0.6, 0.6, 0.15);
  const bar = 3 * Q1;
  /** Their march; a bar left out of it, and two; what it is answered with; and hers, which is slower and pulls it down. */
  const march: readonly Chord[] = [Dm, C, Bb, A4, Gm, DmF, Eb, A];
  const less: readonly Chord[] = [Dm, C, Bb, A4, Gm, DmF, A];
  const least: readonly Chord[] = [Dm, C, Bb, Gm, Eb, A];
  const answer: readonly Chord[] = [DmF, Dm, C, C, Am, Gm, Bb, A9, Dm];
  const pull: readonly Chord[] = [Dm, Dm, Bb, Bb, C, C, Am, Gm, A4, A];
  // `step`: how the spinet goes (0 not at all, 1 long, short-long, 2 running, 3 only between the beats, 4 the other way up).
  // `wrong`: how much goes wrong with it, 0 to 1. It is very sorry each time.
  type Turn = { readonly ch: readonly Chord[]; readonly step: 0 | 1 | 2 | 3 | 4; readonly organ?: 1 | 2; readonly feet: 0 | 1 | 2; readonly tick: 0 | 1 | 2; readonly pad: number; readonly wrong: number };
  const plan: readonly Turn[] = [
    { ch: march, step: 1, feet: 0, tick: 1, pad: 0.08, wrong: 0 },
    { ch: less, step: 1, organ: 1, feet: 1, tick: 1, pad: 0.12, wrong: 0 },
    { ch: answer, step: 0, organ: 2, feet: 1, tick: 0, pad: 0.18, wrong: 0 },
    { ch: least, step: 2, feet: 1, tick: 1, pad: 0.16, wrong: 0.15 },
    { ch: pull, step: 0, feet: 1, tick: 0, pad: 0.25, wrong: 0 },
    // They begin again, higher, as one repeats a thing to somebody hard of hearing.
    { ch: [Gm, DmF, Eb, Dm, C, Bb, A4, A], step: 4, organ: 1, feet: 2, tick: 1, pad: 0.2, wrong: 0.35 },
    { ch: [Dm, Dm, Bb, Bb, Gm, Gm, A4, A4], step: 0, feet: 0, tick: 2, pad: 0.12, wrong: 0.4 },
    // A bar is played twice. Nobody mentions it.
    { ch: [Dm, C, C, Bb, A4, Gm, DmF, A], step: 1, feet: 2, tick: 1, pad: 0.22, wrong: 0.6 },
    { ch: answer, step: 3, organ: 2, feet: 2, tick: 1, pad: 0.24, wrong: 0.6 },
    { ch: [Dm, Bb, C, Am, G, DF, A4, D], step: 0, organ: 1, feet: 2, tick: 0, pad: 0.29, wrong: 0 },
    { ch: least, step: 4, feet: 1, tick: 1, pad: 0.18, wrong: 1 },
    { ch: [Dm, C, Bb, Bb, Gm, Eb, A4, A4, A], step: 3, feet: 0, tick: 1, pad: 0.13, wrong: 0.9 },
  ];
  const starts: number[] = [];
  let n0 = 0;
  for (const { ch, step, organ: org = 0, feet, tick, pad, wrong } of plan) {
    starts.push(n0);
    /** A note of the spinet: now and then its neighbour first, and then, a little too soon after, itself. */
    const play = (n: number, t: number, l: number): void => {
      const luck = b.rng();
      const at = t + wrong * b.between(0, 0.045);
      if (luck < wrong * 0.17) {
        b.hit("spinet", n + 1, at, l, spinet);
        b.hit("spinet", n, at + 0.27, l * 0.7, spinet);
      } else if (luck > 1 - wrong * 0.16) return;
      else b.hit("spinet", n, at, l, spinet);
    };
    ch.forEach((c, i) => {
      const t = (n0 + i) * bar;
      const root = c[0]! + (c[0]! < 36 ? 12 : 0);
      b.chord(c, t, bar, pad, crowd, far, 0.6, 0.9);
      b.hit("gut", root, t, 0.5, deck);
      if (feet > 1) b.hit("gut", root + 7, t + 2 * Q1, 0.28, deck);
      const [lo, mid, hi] = [c[1]!, c[2]!, c[3]!];
      if (step === 1) {
        // Long, short-long: one steps, and one waits.
        play(hi + 12, t, 0.34);
        play(mid + 12, t + Q1, 0.3);
        play(lo + 12, t + Q1, 0.2);
        if (i % 2 === 1) play(hi + 14, t + 2.5 * Q1, 0.18);
      } else if (step === 2) for (let x = 0; x < 6; x++) play([lo, mid, hi, mid + 12, hi, mid][(x + i) % 6]!, t + (x * Q1) / 2, 0.17);
      else if (step === 3) for (const [x, n] of [[0.5, lo + 12], [1.5, mid + 12], [2.5, i % 2 === 0 ? hi + 12 : mid + 12]] as const) play(n, t + x * Q1, 0.24);
      else if (step === 4) for (const [x, n] of [[0, lo + 12], [1, mid + 12], [1.5, hi + 12], [2, mid + 24]] as const) play(n, t + x * Q1, x === 0 ? 0.32 : 0.22);
      if (org === 1) for (const n of [lo, mid, hi]) b.held("regal", n, t + Q1, Q1 * 1.8, 0.09, organ);
      // The answer: the organ has a tune of its own, in steps, over the bar.
      if (org === 2) for (const [x, n] of [[0, hi + 12], [1, hi + 10], [2, mid + 12]] as const) b.held("regal", x === 1 && (n % 12 === 8 || n % 12 === 1 || n % 12 === 3) ? n - 1 : n, t + x * Q1, Q1 * 0.9, 0.13, organ);
      if (feet > 0) b.hit("stomp", 0, t + Q1, 0.5, deck, 4);
      if (feet > 1) b.hit("stomp", 0, t, 0.34, deck, 4);
      // The clock loses one, and has it back at once so that nobody need know.
      const loses = wrong > 0.3 && i % 3 === 2 ? 1 + (i % 2) : -1;
      for (let x = 0; x < 3 * tick; x++) if (x !== loses) b.hit(x === 0 ? "clack" : "click", 0, t + (x * Q1) / tick, x === 0 ? 0.2 : 0.14, clock);
      if (loses > 0 && tick > 0) for (const late of [0.36, 0.5]) b.hit("click", 0, t + ((loses + late) * Q1) / tick, 0.15, clock);
    });
    n0 += ch.length;
    if (n0 % 2 === 0) b.hit("table", wrong > 0.5 ? 85 : 86, n0 * bar - Q1, 0.14, clock);
  }
  const sing = (song: Sung, turn: number, loud: number, more: Partial<Hum> = {}, late = 0): void => b.hum(song, (starts[turn]! + late) * bar, loud, few, { ...near({ vowel: "oo", loose: 0.07, ...more }), unit: (bar * 2) / 6 });
  sing(HALF, 2, 0.6, { singers: 9 });
  sing(up(HALF, -12), 4, 0.78, { low: 0 });
  sing([[0, 62, 11], [12, 58, 11]], 6, 0.5, { singers: 12, vowel: "oo" });
  sing(HALF, 6, 0.55, { singers: 10 }, 2);
  sing(up(HALF, -12), 8, 0.7, { low: 0.2 });
  sing(HALF, 9, 0.84, { vowel: "ah", singers: 26 });
  sing(up(ALTO, -12), 9, 0.46, { singers: 12, low: 0 });
  sing([[0, 57, 5], [6, 60, 5], [12, 62, 5]], 11, 0.45, { singers: 7 }, 3);
  b.water("deep", 0.1, 0.26, 6, b.pair(0.8, 1, 0));
  b.go();
}

// ---------------------------------------------------------------------------
// The second boss: what holds her. Five to a bar, a chain on every bar, and one note over it that nobody will let go.

const Q2 = 0.62;
export const BOSS2 = 60 * 5 * Q2;
export function boss2(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "boss2", BOSS2, LEVEL.boss2, "ribs", 0.5);
  const { far, near } = her(Math.max(0.4, grown));
  const crowd = b.pair(0.8, 0.5, 0.42);
  const few = b.pair(1, 0.66, 0.45);
  const low = [b.seat(-0.35, 0.8, 0.2), b.seat(0.35, 0.8, 0.2)] as const;
  const deck = b.seat(0, 0.9, 0.2);
  const chain = b.seat(-0.5, 0.5, 0.35);
  const clock = b.seat(0.6, 0.6, 0.15);
  const bar = 5 * Q2;
  const rounds: readonly (readonly Chord[])[] = [
    [D5, D5, D5, D5, Eb, Eb], [Dm, Dm, Bb, Bb, Dm, Dm], [Bb, Bb, Gm, Gm, Edim, A9], [Dm, Dm, C, C, Bb, A4], [D5, D5, D5, D5, D5, D5],
    [Gm, Gm, Eb, Eb, Edim, A9], [DmF, DmF, Bb, Bb, Eb, Eb], [Dm, Eb, Dm, Bb, Edim, A9], [Bb, C, Dm, Bb, Gm, A9], [Dm, Dm, Eb, Eb, D5, D5],
  ];
  const how = [[0, 1, 1], [1, 1, 0], [2, 2, 1], [1, 1, 2], [0, 0, 2], [2, 2, 1], [1, 2, 0], [2, 2, 2], [2, 2, 0], [1, 1, 1]] as const;
  rounds.forEach((ch, r) => {
    const [grind, feet, tick] = how[r]!;
    ch.forEach((c, i) => {
      const t = (r * 6 + i) * bar;
      if (ch[i - 1] !== c) b.chord(c, t, (ch[i + 1] === c ? 2 : 1) * bar, r === 4 ? 0.12 : 0.24, crowd, far, 1, 1.4);
      const root = c[0]! + (c[0]! < 36 ? 12 : 0);
      // A bow the size of an oar, leaning on the half step.
      if (grind > 0) for (const [x, n, long] of i % 2 === 0 ? ([[0, 0, 1.8], [2, 0, 0.8], [3, 1, 1.8]] as const) : ([[0, 0, 0.8], [1, 0, 0.8], [2, 7, 0.9], [3, 1, 0.9], [4, 0, 0.9]] as const)) b.held("bowed", root + n, t + x * Q2, long * Q2 + 0.2, grind === 2 ? 0.44 : 0.32, low[x % 2]!);
      if (grind === 2) for (let x = 0; x < 10; x++) b.hit("gut", root + (x % 5 === 3 ? 13 : x % 2 === 0 ? 12 : 0), t + (x * Q2) / 2, x % 5 === 0 ? 0.34 : 0.2, low[x % 2]!);
      b.hit("chain", 0, t, 0.3, chain, 4);
      if (feet > 0) b.hit("stomp", 0, t, 0.6, deck, 4);
      if (feet > 0) b.hit("stomp", 0, t + 3 * Q2, 0.42, deck, 4);
      if (feet > 1 && i % 2 === 1) b.hit("stomp", 0, t + 4 * Q2, 0.34, deck, 4);
      for (let x = 0; x < 5 * tick; x++) b.hit(x === 0 ? "clack" : "click", 0, t + (x * Q2) / tick, x === 0 ? 0.22 : 0.13, clock);
    });
  });
  // The note: A, from one watch to the next, and flat by the end of each.
  const held = (from: number, bars: number, n: number, loud: number, more: Partial<Hum> = {}): void => b.hum([[0, n, bars]], from * bar, loud, few, { ...near({ vowel: "oo", loose: 0.3, tired: 3, singers: 12, low: 0.2, ...more }), unit: bar });
  held(2, 3.7, 69, 0.44);
  held(12, 5.4, 69, 0.5);
  held(24, 5.6, 57, 0.44, { low: 0 });
  held(36, 5.4, 69, 0.46);
  held(54, 4.5, 69, 0.4);
  const sing = (song: Sung, from: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, from * bar, loud, few, { ...near({ vowel: "oo", loose: 0.09, ...more }), unit: Q2 });
  sing(up(HALF, -12), 7, 0.72, { low: 0 });
  sing(HALF, 19, 0.66, { singers: 16 });
  sing(up(MAKESHIFT, -12), 31, 0.7, { low: 0, vowel: "oh" });
  sing(HALF, 43, 0.76, { vowel: "oh" });
  sing(up(ALTO, -12), 43, 0.44, { low: 0, singers: 12 });
  sing(up(HALF, 5), 48, 0.5, { low: 0.6, singers: 20 });
  sing(HALF, 51, 0.72, { vowel: "ah" });
  b.water("deep", 0.12, 0.3, 6, b.pair(0.8, 1, 0));
  const deep = b.seat(0.2, 0.3, 0.7);
  for (let t = 17; t < b.secs - 6; t += b.between(20, 33)) b.note(whale(b), t, 0.3, deep, 0.75);
  b.go();
}

// ---------------------------------------------------------------------------
// The dreadnought: one very low, very steady note from the first second to the last, and a clock. She does everything she
// can think of over it, and so, each time it comes round, does the city.

export const BOSS3 = 188;
export function boss3(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "boss3", BOSS3, LEVEL.boss3, "ribs", 0.5);
  // She is never small here; how large she can still get is heard.
  const { far, near } = her(mix(0.35, 1, grown));
  const big: Mass = { ...far, vowel: grown > 0.3 ? "ah" : "oh" };
  const crowd = b.pair(0.85, 0.5, 0.45);
  const few = b.pair(1, 0.66, 0.45);
  const city = [b.seat(0.35, 0.35, 0.65), b.seat(0.7, 0.3, 0.7)] as const;
  const deck = b.seat(0, 0.9, 0.2);
  const clock = b.seat(0.55, 0.6, 0.15);
  const spinet = b.seat(-0.4, 0.5, 0.4);
  const one = b.seat(0, 1, 0.1);
  b.hold(b.record({ of: "steady", hz: 55, secs: 2 }), [[0, 0.34], [b.secs, 0.34]], one);
  for (let t = 0; t < b.secs; t++) b.hit(t % 4 === 0 ? "clack" : "click", 0, t, t % 4 === 0 ? 0.2 : 0.13, clock);
  // Its bass is always the A, so none of these stands on its own feet until the last.
  const on = (c: Chord): Chord => c.slice(1);
  const F: Chord = [41, 57, 60, 65];
  const bars: readonly Chord[] = [
    D5, D5, D5, Dm, Bb, Bb, C, C, Dm, Bb, C, A4, Gm, Dm, Eb, Eb, A9, A9, Dm, Bb, C, C, G, DF, A4, D, D,
    Eb, Eb, Bb, Gm, Dm, Dm, F, C, Bb, A9, Dm, Bb, C, A4, G, DF, A4, D, D5, D5,
  ];
  bars.forEach((c, i) => {
    const t = i * 4;
    const much = i < 3 || i > 44 ? 0.15 : i < 12 ? 0.24 : i > 26 && i < 31 ? 0.2 : 0.3;
    if (bars[i - 1] !== c) b.chord(on(c), t, bars[i + 1] === c ? 8 : 4, much, crowd, i > 11 ? big : far, 0.8, 1.3);
    if (i > 2 && i < 45) {
      b.hit("stomp", 0, t, 0.62, deck, 4);
      b.hit("stomp", 0, t + 2, 0.44, deck, 4);
      if (i > 11 && i % 2 === 1) for (const x of [2.667, 3.333]) b.hit("stomp", 0, t + x, 0.3, deck, 4);
      if (i > 17) b.hit("chain", 0, t + 2, 0.22, deck, 4);
      const g = [c[1]! - 12, c[2]! - 12, c[1]!, c[2]!, c[1]!, c[2]! - 12];
      if (i > 7) g.forEach((n, x) => b.hit("gut", n, t + (x * 4) / 6, x % 3 === 0 ? 0.42 : 0.25, deck));
    }
    if (i % 8 === 2) for (const [x, n] of [[0, 69], [0, 74], [1, 69], [1, 73], [2, 66], [2, 74]] as const) b.hit("spinet", n, t + x, 0.2, spinet);
  });
  const sing = (song: Sung, bar: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, bar * 4, loud, few, { ...near({ vowel: "oh", loose: 0.09, ...more }), unit: 4 / 6 });
  const answer = (bar: number, loud: number, only = 6): void => OTHER.slice(0, only).forEach(([t, n, long], i) => {
    for (const by of long > 2 ? [0, 12] : [12]) b.hit("lamp", n + by, bar * 4 + (t * 4) / 6, loud * (long > 2 ? 1 : 0.75), city[(i + by) % 2]!);
  });
  /** The city's guns, by the clock: as many as it has. */
  const fires = (bar: number, n: number): void => {
    for (let i = 0; i < n; i++) b.hit("far", 0, bar * 4 + i * 0.5, 0.42, city[i % 2]!, 3);
  };
  sing(up(HALF, -12), 4, 0.7, { low: 0 });
  answer(9, 0.36, 2);
  sing(HALF, 9, 0.72);
  fires(12, 4);
  sing([[0, 62, 5], [6, 62, 5], [12, 63, 11]], 12, 0.5, { singers: 14 });
  sing(HALF, 18, 0.82, { vowel: "ah" });
  sing(up(ALTO, -12), 18, 0.5, { low: 0, singers: 14 });
  answer(22, 0.5);
  sing(OTHER, 22, 0.5, { singers: 16 });
  fires(27, 6);
  sing([[0, 67, 10], [12, 65, 5], [18, 62, 11]], 27, 0.46, { singers: 12, vowel: "oo" });
  sing(up(HALF, -12), 32, 0.72, { low: 0 });
  sing(HALF, 37, 0.86, { vowel: "ah" });
  sing(HIGHER, 37, 0.5, { vowel: "ah", singers: 16 });
  sing(up(BASS, 0), 37, 0.5, { low: 0.6, singers: 12 });
  answer(41, 0.62);
  sing(OTHER, 41, 0.84, { vowel: "ah" });
  sing(up(OTHER, -12), 41, 0.52, { low: 0, singers: 14 });
  fires(45, 5);
  // What she has grown into: a second her under the first, then a third, and a heart that will not keep the clock's time.
  if (grown > 0.3) for (const at of [9, 18, 37]) sing(up(HALF, -12), at, 0.56, { low: 0.6 });
  if (grown > 0.6) for (const at of [22, 41]) sing(up(OTHER, -12), at, 0.5, { low: 0.7 });
  if (grown > 0.9) for (const at of [13, 28, 33]) sing([[0, 45, 11], [12, 46, 5], [18, 45, 8]], at, 0.66, { low: 0.8, vowel: "ah" });
  const chest = b.seat(-0.1, 0.9, 0.15);
  if (grown > 0.3) for (let t = 13; t < b.secs - 2; t += mix(3.7, 2.3, grown)) b.hit("heart", 0, t, mix(0.1, 0.42, grown), chest);
  b.water("deep", 0.1, 0.26, 6, b.pair(0.8, 1, 0));
  const deep = b.seat(0.2, 0.3, 0.7);
  for (let t = 14; t < b.secs - 6; t += b.between(18, 30) * mix(1.3, 0.7, grown)) b.note(whale(b), t, mix(0.18, 0.4, grown), deep, mix(0.9, 0.66, grown));
  b.go();
}

// ---------------------------------------------------------------------------
// Quiet water: she lies still. No time at all in it but her heart's.

export const QUIET = 196;
export function quiet(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "quiet", QUIET, LEVEL.quiet, "ribs", 0.75);
  const { far, near } = her(grown);
  const crowd = b.pair(0.85, 0.38, 0.6);
  const breath = b.breath(10.5, 0.42);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const wide: readonly (readonly [secs: number, chord: Chord])[] = [[14, [43, 57, 59, 62, 66]], [13, [38, 57, 62, 64]], [12, [40, 55, 59, 66]], [15, [36, 55, 59, 62, 64]], [12, [43, 59, 62, 69]], [13, [42, 57, 62, 64]], [14, [35, 57, 62, 66]], [13, [40, 59, 62, 67]], [12, [36, 57, 60, 64]], [15, [43, 57, 59, 62]], [13, [38, 54, 57, 64]], [12, [45, 57, 62, 64]], [14, [36, 55, 59, 66]], [12, [43, 57, 62, 71]], [12, [38, 57, 62, 66]]];
  const total = wide.reduce((a, [s]) => a + s, 0);
  let t = 0;
  for (const [secs, chord] of wide) {
    const long = (secs * QUIET) / total;
    b.chord(chord, t, long, 0.25, all, far, 4, 4.5);
    t += long;
  }
  const few = b.pair(0.9, 0.42, 0.75);
  const sleepy = { loose: 0.1, breath: 1.4 } as const;
  b.hum(HALF, 20, 0.5, few, { ...near({ ...sleepy, singers: 2, low: 0, fourth: 0 }), unit: 0.92 });
  b.hum([[-1, 57, 1], [0, 62, 2], [2, 64, 1], [3, 69, 6]], 62, 0.42, few, { ...near({ ...sleepy, singers: 3, low: 0.3 }), unit: 0.96 });
  b.hum(up(HALF, -12), 98, 0.6, few, { ...near({ ...sleepy, singers: 9, low: 0 }), unit: 0.98 });
  b.hum([[0, 66, 6], [6, 64, 3], [9, 62, 7]], 142, 0.42, few, { ...near({ ...sleepy, singers: 4, low: 0.2 }), unit: 0.9 });
  b.hum([[8, 67, 1], [9, 64, 6]], 164, 0.36, few, { ...near({ ...sleepy, singers: 2, low: 0 }), unit: 0.98 });
  const drops = [b.seat(-0.7, 0.3, 0.8), b.seat(0.65, 0.3, 0.8), b.seat(0.1, 0.2, 0.9)] as const;
  for (let x = 2; x < b.secs; x += b.between(1.6, 7.5)) {
    const n = b.pick([74, 76, 79, 81, 83, 69]);
    b.hit("drip", n, x, b.between(0.08, 0.26), b.pick(drops));
    if (b.chance(0.25)) b.hit("drip", n + 5, x + b.between(0.14, 0.3), 0.08, b.pick(drops));
  }
  const chest = b.seat(0, 0.9, 0.12);
  for (let i = 0; i < 37; i++) b.hit("heart", 0, 0.8 + (i * b.secs) / 37, 0.36, chest);
  const deep = b.seat(-0.2, 0.2, 0.95);
  for (let x = 11; x < b.secs - 6; x += b.between(15, 27)) b.note(whale(b), x, mix(0.18, 0.32, grown), deep, b.pick([1, 1.122, 0.89]));
  hull(b, 0, 0.8, [14, 26]);
  b.go();
}

// ---------------------------------------------------------------------------
// A port: somebody on the quay has her tune on a squeeze-box. Everybody ashore knows it, and no two of them agree on how
// it ends.

const PU = 0.29;
export const PORT = 112 * 6 * PU;
export function port(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "port", PORT, LEVEL.port * mix(1, 0.76, grown), "quay", 0.5);
  const across = (to: AudioNode): AudioNode => b.filter("lowpass", 2300, 0.5, b.filter("highpass", 150, 0.5, to));
  const right = b.seat(0.3, 0.75, 0.6, across);
  const left = b.seat(0.12, 0.7, 0.55, across);
  const gut = b.seat(-0.35, 0.7, 0.3);
  const bar = 6 * PU;
  const ends: readonly Sung[] = [
    [[-1, 69, 1], [0, 67, 2], [2, 66, 1], [3, 64, 2], [5, 62, 1], [6, 64, 2], [8, 61, 1], [9, 62, 6]],
    [[-1, 64, 1], [0, 69, 2], [2, 67, 1], [3, 66, 3], [6, 64, 2], [8, 60, 1], [9, 57, 6]],
    [[-1, 64, 1], [0, 62, 2], [2, 59, 1], [3, 57, 2], [5, 59, 1], [6, 62, 2], [8, 64, 1], [9, 66, 5]],
  ];
  const B_: Sung = [[0, 71, 2], [2, 71, 1], [3, 69, 2], [5, 67, 1], [6, 66, 2], [8, 67, 1], [9, 69, 3], [12, 67, 2], [14, 66, 1], [15, 64, 2], [17, 66, 1], [18, 67, 2], [20, 64, 1], [21, 61, 2]];
  const va: readonly Chord[] = [D, G, C, C];
  const vb: readonly Chord[] = [Em, A4, D, D];
  const vc: readonly Chord[] = [G, DF, Em, A];
  /** The left hand: a low note and two short ones, twice a bar, and it breathes with the bellows. */
  const vamp = (c: Chord, t: number, loud: number): void => {
    for (const half of [0, 3]) {
      b.held("squeeze", c[0]! + (c[0]! < 41 ? 12 : 0) + (half === 3 ? 7 : 0), t + half * PU, PU * 0.9, 0.24 * loud, left);
      for (const x of [1, 2]) for (const n of [c[1]!, c[2]!, c[3]!]) b.held("squeeze", n, t + (half + x) * PU + b.between(0, 0.012), PU * 0.45, 0.115 * loud * (x === 1 ? 1 : 0.75), left);
    }
  };
  const tune = (song: Sung, from: number, loud: number, third: boolean): void => {
    for (const [at, n, long] of song) {
      const t = from + at * PU + b.between(-0.012, 0.022);
      // Now and then a finger on the note above, first.
      if (long >= 2 && b.chance(0.28)) b.held("squeeze", n + 2, t - 0.07, 0.07, loud * 0.6, right);
      b.held("squeeze", n, t, long * PU * 0.94, loud, right);
      if (third) b.held("squeeze", n - (n % 12 === 9 || n % 12 === 4 ? 5 : 4), t + 0.01, long * PU * 0.9, loud * 0.5, right);
    }
  };
  // Eight bars at a time, and between the verses somebody buys them a drink.
  const plan = ["-", "a0", "v", "a1", "b", "a2", "-", "u", "a1", "b", "a0", "v", "a2", "-"] as const;
  plan.forEach((p, k) => {
    const from = k * 8 * bar;
    const loud = [1, 0.85, 1.05][k % 3]!;
    const ch = p === "b" ? [...vc, ...vc] : p === "v" ? [...va, ...va] : [...va, ...vb];
    if (p !== "-" && p !== "u") ch.forEach((c, i) => vamp(c, from + i * bar, loud * (i % 4 === 3 ? 0.8 : 1)));
    if (p === "u") ch.forEach((c, i) => [0, 3].forEach((x) => b.hit("gut", c[0]! + (c[0]! < 38 ? 12 : 0) + (x === 3 ? 7 : 0), from + (i * 6 + x) * PU, 0.34, gut)));
    if (p[0] === "a" || p === "u") {
      const by = p === "u" ? 0 : 12;
      tune(up(HALF, by), from, 0.33 * loud, k > 4 && p !== "u");
      tune(up(ends[p === "u" ? 0 : Number(p[1])]!, by), from + 4 * bar, 0.33 * loud, k > 4 && p !== "u");
    }
    if (p === "b") {
      tune(B_, from, 0.33 * loud, false);
      tune(B_, from + 4 * bar, 0.28 * loud, true);
    }
  });
  // The people on the quay, who hum the bit they are sure of.
  const crowd = b.pair(0.9, 0.35, 0.6);
  const { near } = her(0);
  // Fewer of them, the more there is of her at the quay; and by then nobody whistles.
  const brave = mix(1, 0.4, grown);
  for (const k of [3, 8, 12]) b.hum(HALF, k * 8 * bar, 0.42 * brave, crowd, { ...near({ singers: Math.round(9 * brave), loose: 0.07, low: 0.5 }), unit: PU });
  for (const k of [5, 10]) b.hum(up(HALF, -12), k * 8 * bar, 0.42, crowd, { ...near({ singers: 6, loose: 0.09, low: 0, vowel: "oh" }), unit: PU });
  if (grown < 0.9) whistle(b, HALF, 2 * 8 * bar, PU, 0.15 * brave, -0.6);
  if (grown < 0.6) whistle(b, MAKESHIFT, 2 * 8 * bar + 4 * bar, PU, 0.15, -0.6);
  // She, alongside, who has heard the tune often enough by now to join in, an octave down, and more of her each time.
  if (grown > 0.3) {
    const hers = her(grown);
    const side = b.pair(0.7, 0.55, 0.5);
    for (const k of grown > 0.6 ? [1, 5, 8, 10, 12] : [5, 10]) b.hum(up(HALF, -12), k * 8 * bar, mix(0.3, 0.62, grown), side, { ...hers.near({ vowel: "oo", loose: 0.1, low: mix(0.2, 0.6, grown) }), unit: PU });
    for (const [k, c] of [[0, D], [2, G], [6, Em], [7, G], [11, C], [13, D]] as const) b.chord(c, k * 8 * bar, 7 * bar, mix(0.08, 0.2, grown), side, hers.far, 3, 3);
  }
  b.chord([38, 50, 57], 0, 7 * bar, 0.16, crowd, { vowel: "mm", size: 1, apart: 18, air: 0.5 }, 3, 3);
  b.chord([43, 55, 62], 6 * 8 * bar, 8 * bar, 0.16, crowd, { vowel: "mm", size: 1, apart: 18, air: 0.5 }, 3, 3);
  b.chord([38, 57, 62], 13 * 8 * bar, 7.6 * bar, 0.16, crowd, { vowel: "mm", size: 1, apart: 18, air: 0.5 }, 3, 3);
  const quayside = [b.seat(-0.75, 0.3, 0.5), b.seat(0.8, 0.25, 0.5)] as const;
  for (let t = 3; t < b.secs; t += b.between(3.5, 11)) {
    const x = b.rng();
    if (x < 0.4) b.hit("chain", 0, t, b.between(0.06, 0.16), b.pick(quayside), 4);
    else if (x < 0.7) b.hit("buoy", b.pick([74, 69]), t, b.between(0.05, 0.12), b.pick(quayside));
    else b.note(b.record({ of: "struck", kind: "creak", note: 0, take: b.chance(0.5) ? 1 : 2 }), t, b.between(0.1, 0.22), b.pick(quayside), b.between(0.9, 1.3));
  }
  b.water("open", 0.03, 0.09, 4, b.pair(0.9, 1, 0.1));
  b.water("deep", 0.05, 0.13, 7, b.pair(0.7, 1, 0));
  if (grown > 0.3) {
    const chest = b.seat(0, 0.9, 0.15);
    for (let t = 5; t < b.secs - 2; t += mix(5.2, 3.6, grown)) b.hit("heart", 0, t, mix(0.1, 0.34, grown), chest);
    hull(b, grown, mix(0.2, 0.6, grown), [9, 17]);
  }
  b.go();
}

// ---------------------------------------------------------------------------
// The end, won. It opens on the end of the song, all of her and all of it, and then goes on into the morning.

const WU = 0.5;
export const WON = 64 * 6 * WU;
export function won(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "won", WON, LEVEL.won, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.85, 0.5, 0.5);
  const breath = b.breath(8.4, 0.62);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.6, 0.55);
  const at = (group: number): number => group * 24 * WU;
  const big: Mass = { ...far, vowel: "oh" };
  const A1: Prog = [[0, D], [6, G], [9, C], [15, GB]];
  const Hm: Prog = [[0, G], [3, DF], [8, A4], [9, D]];
  const Hw: Prog = [[0, Bm], [3, DF], [6, G], [8, A], [9, D]];
  const plan: readonly Prog[] = [HOME, I1, A1, Hm, I2, P2, HOME, [[0, G], [12, D]], P4, [[0, G], [9, DF], [15, D]], I3, A1, Hw, I1, [[0, Bm], [12, G]], P2];
  plan.forEach((p, i) => pads(b, p, at(i), WU, 4, [0, 2, 3, 11, 12, 15].includes(i) ? 0.29 : 0.23, all, i === 0 || i === 12 ? big : far, 1.4, 2.2));
  const sing = (song: Sung, group: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at(group), loud, few, { ...near({ loose: 0.09, rough: 0, ...more }), unit: WU });
  const city = [b.seat(0.35, 0.35, 0.65), b.seat(0.75, 0.25, 0.7), b.seat(-0.2, 0.25, 0.7), b.seat(-0.7, 0.2, 0.7)] as const;
  const lamps = (song: Sung, group: number, loud: number, by = 12): void => song.forEach(([t, n, long], i) => {
    b.hit("lamp", n + by, at(group) + t * WU + b.between(0, 0.02), loud * (long > 2 ? 1 : 0.75), city[i % 4]!);
    if (long > 4) for (const [k, up_] of [[1, 7], [2, 12]] as const) b.hit("lamp", n + by + (n % 12 === 6 ? up_ + 1 - (up_ === 7 ? 0 : 1) : up_), at(group) + (t + k * 1.5) * WU, loud * 0.3, city[(i + k) % 4]!);
  });
  // The end of the song first.
  sing(OTHER.slice(1), 0, 0.8, { vowel: "ah" });
  sing(up(OTHER.slice(1), -12), 0, 0.5, { low: 0, singers: 16 });
  lamps(OTHER.slice(1), 0, 0.5);
  sing(HALF, 2, 0.66);
  sing(ALTO, 2, 0.4, { singers: 10 });
  sing(OTHER, 3, 0.7, { vowel: "oo" });
  lamps(OTHER, 3, 0.4);
  sing(HALF, 5, 0.52, { singers: 5, low: 0 });
  lamps(OTHER, 6, 0.42);
  sing(OTHER.slice(3), 6, 0.36, { singers: 6 });
  sing(up(HALF, 5), 8, 0.58, { vowel: "oo", low: 0.5 });
  lamps(up(OTHER, 5), 9, 0.36, 7);
  sing(HALF, 11, 0.76, { vowel: "oo" });
  sing(BASS, 11, 0.42, { low: 0.5, singers: 9 });
  sing(OTHER, 12, 0.82, { vowel: "ah" });
  sing(up(OTHER, -12), 12, 0.5, { low: 0, singers: 14 });
  sing([[0, 62, 3], [3, 62, 5], [8, 61, 1], [9, 57, 6]], 12, 0.44, { singers: 12 });
  lamps(OTHER, 12, 0.5);
  sing(HALF, 15, 0.6, { singers: 14 });
  // And in the morning somebody has the whole of it.
  whistle(b, HALF, at(13), WU, 0.17, 0.4);
  whistle(b, OTHER, at(14), WU, 0.17, 0.4);
  // Every bell that is still hung.
  for (let t = 0.2; t < b.secs; t += t < 14 ? b.between(1, 2.4) : b.between(5, 12)) b.hit("buoy", b.pick([62, 57, 66, 69]), t, b.between(0.1, 0.24), b.pick(city));
  const chest = b.seat(0, 0.9, 0.12);
  for (let i = 0; i < 48; i++) b.hit("heart", 0, 0.5 + i * 4, 0.24, chest);
  hull(b, 0, 0.85, [10, 20]);
  b.go();
}

// ---------------------------------------------------------------------------
// The end, lost. Her half, by as many as are left, and fewer each time; and then only the water, and somebody who starts it
// again.

export const LOST = 190;
export function lost(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "lost", LOST, LEVEL.lost, "water", 0.8);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.45, 0.55);
  const breath = b.breath(12, 0.45);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(0.8, 0.55, 0.65);
  for (const [t, secs, c, l] of [[0, 9, D5, 0.27], [9, 10, Bb, 0.26], [19, 11, Gm, 0.25], [30, 11, Dm, 0.24], [41, 12, Bb, 0.21], [53, 12, Am, 0.19], [65, 14, [38, 57, 62], 0.17], [92, 14, [43, 58, 62], 0.15], [106, 12, [38, 57], 0.14], [140, 14, [43, 59, 62], 0.17], [154, 13, [36, 55, 64], 0.2], [167, 12, [43, 59, 62, 69], 0.23], [179, 11, D5, 0.25]] as const) b.chord(c, t, secs, l, all, far, 3, 4);
  const u = 0.66;
  const sing = (song: Sung, at: number, singers: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at, loud, few, { ...near({ singers, loose: 0.09, rough: 0, breath: 1.4, ...more }), unit: u });
  sing(HALF, 6, 14, 0.62);
  sing(up(HALF, -12), 32, 7, 0.6, { low: 0 });
  sing(HALF, 58, 3, 0.52, { low: 0 });
  sing(HALF, 84, 1, 0.5, { low: 0, fourth: 0, wide: 0.2 });
  sing(HALF.slice(0, 4), 110, 1, 0.42, { low: 0, fourth: 0, wide: 0.2 });
  sing(HALF, 146, 2, 0.46, { low: 0, fourth: 0 });
  sing(HALF, 170, 6, 0.55);
  // The lamps: one, now and then, and it does not have the tune.
  const city = b.seat(0.55, 0.15, 0.8);
  for (const [t, n] of [[25, 81], [51, 78], [77, 81], [101, 76], [128, 69], [133, 81]] as const) b.hit("lamp", n, t, 0.3, city);
  for (const t of [14, 39, 70]) b.hit("far", 0, t, 0.26, b.seat(-0.6, 0.4, 0.6), 3);
  const chest = b.seat(0, 0.9, 0.12);
  for (let t = 1; t < b.secs; t += mix(4.2, 7, Math.sin((t / b.secs) * Math.PI))) b.hit("heart", 0, t, mix(0.34, 0.16, Math.sin((t / b.secs) * Math.PI)), chest);
  b.water("open", 0.06, 0.16, 6, b.pair(0.95, 1, 0.1));
  hull(b, 0.2, 0.85, [11, 21]);
  b.go();
}

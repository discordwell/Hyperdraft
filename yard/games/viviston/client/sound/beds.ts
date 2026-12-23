// The beds. There is one song. She knows half of it, six notes that go up, hold, and stop on the wrong one, and hums it
// to herself as slowly as she breathes; the city knows the other half, and says it over the radio. In the Approach she
// hums it falling. In the Cordon she holds each note too long and goes flat on it. In the Shadow one of her is left
// humming, the city answers a little further each time, and it turns out to be one tune.
//
// Nothing outside makes a sound. What is under the humming is what her body picks up: her heart, her tendons, long lines
// under tension, a weight that rings, cold things that tick. Everything is in D: with the bright third in the Approach
// and at the end, with the dark one in between. The tune itself has no third in it, so it is the same tune in both.

import { Band, TAIL } from "./band.ts";
import type { Pair, Record_, Seat } from "./band.ts";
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

/** Her half as she hums it when nothing hurries her: the same six notes, as long as a breath lets them be. Twenty-two beats. */
const HERS: Sung = [[0, 57, 2], [2, 62, 3], [5, 64, 2], [7, 69, 6], [13, 67, 2], [15, 64, 7]];
/** And the city's. */
const CITYS: Sung = [[0, 69, 2], [2, 71, 3], [5, 69, 2], [7, 66, 6], [13, 64, 2], [15, 62, 8]];
/** Back down to where she began. */
const WANDERS: Sung = [[0, 64, 2], [2, 69, 3], [5, 67, 2], [7, 64, 4], [11, 62, 2], [13, 60, 2], [15, 57, 7]];
/** She reaches for the rest and has lost it. */
const REACHES: Sung = [[0, 69, 2], [2, 71, 3], [5, 69, 2], [7, 67, 4], [13, 64, 2], [15, 67, 5]];
/** Under her half: a third voice that goes nowhere much, and the bottom. */
const UNDER: Sung = [[0, 57, 2], [2, 57, 3], [5, 59, 2], [7, 62, 6], [13, 62, 2], [15, 60, 7]];
const FLOOR: Sung = [[0, 50, 6], [7, 43, 5], [13, 48, 8]];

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

/** Chords laid out by the second each begins at; the last goes on until the first comes round again. */
type Laid = readonly (readonly [at: number, chord: Chord])[];
function lay(b: Band, laid: Laid, loud: number, seats: Pair, how: Mass, up = 2.6, down = 3.2): void {
  laid.forEach(([at, chord], i) => b.chord(chord, at, (laid[i + 1]?.[0] ?? b.secs + laid[0]![0]) - at, loud, seats, how, up, down));
}
/** The chords her half stands on, and the city's, as far as a line of that length goes. */
const hers = (at: number, unit: number): Laid => [[at, D], [at + 7 * unit, G], [at + 13 * unit, C], [at + 22 * unit, GB]];
const citys = (at: number, unit: number): Laid => [[at, G], [at + 7 * unit, DF], [at + 13 * unit, A4], [at + 15 * unit, D]];

/** Her body round it: a tendon that takes the load now and then, and all of her weight shifting. */
function frame(b: Band, grown: number, much: number, every: readonly [number, number]): void {
  const ribs = [b.seat(-0.6, 0.35, 0.7), b.seat(0.5, 0.35, 0.7)] as const;
  for (let t = b.between(4, 9); t < b.secs; t += b.between(...every)) b.note(b.record({ of: "struck", kind: "creak", note: 0, take: Math.floor(b.rng() * 4) }), t, b.between(0.12, 0.3) * much, b.pick(ribs), b.between(0.55, 0.9));
  const deep = b.seat(0.15, 0.25, 0.8);
  for (let t = b.between(18, 30); t < b.secs - 6; t += b.between(26, 44) * mix(1, 0.55, grown)) b.note(weight(b), t, mix(0.1, 0.3, grown) * much, deep, mix(1, 0.75, grown));
}
function weight(b: Band): Record_ {
  const kinds = [
    [33, [[0, 0], [1.8, 1.4], [3.6, -0.6], [5, -1]], 5],
    [38, [[0, -1.6], [2.4, 0.4], [3.4, 0], [5.5, -2]], 5.5],
    [31, [[0, 0], [1.4, 1.8], [2.6, 1.4], [4.6, 0]], 4.6],
  ] as const;
  const [note, path, secs] = b.pick(kinds);
  return b.record({ of: "bend", kind: "turn", note, path, secs });
}
/** Her heart, `n` times in the whole of a bed, so that it goes on over the seam. */
function heart(b: Band, n: number, loud: number | ((x: number) => number), seat = b.seat(0, 0.9, 0.12)): void {
  for (let i = 0; i < n; i++) b.hit("heart", 0, 0.8 + (i * b.secs) / n, typeof loud === "number" ? loud : loud(i / n), seat);
}
/** Somebody in the city, over the radio: the band opens, they have their part of the tune, and it shuts. */
function answers(b: Band, song: Sung, at: number, unit: number, loud: number, seat: Seat, singers = 1): void {
  const long = Math.max(...song.map(([t, , l]) => t + l)) * unit;
  b.open(seat, at - 0.9, long + 1.5, loud * 0.05);
  b.hum(song, at, loud, [seat, seat], { unit, singers, vowel: "oo", loose: 0.07, low: 0, breath: 1.2, wide: 0 });
}

// ---------------------------------------------------------------------------
// The title: her in the dark, humming, and once somebody on the radio.

export const TITLE = 188;
export function title(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "title", TITLE, LEVEL.title, "ribs", 0.55);
  const { far, near } = her(grown);
  const crowd = b.pair(0.75, 0.45, 0.5);
  const breath = b.breath(9.2, 0.5);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.5, 0.65);
  const u = 0.95;
  lay(b, [[0, D5], [11, G], [16.8, C], [25, GB], [35, D5], ...hers(44, u), [73, G], [82, DF], [89, Em], [95.5, C], ...hers(104, u), ...citys(133, u), [160, Em], [166.7, C], [175, G], [182, D5]], 0.28, all, far);
  // Soon, since a title is not looked at for long: five of them, and then the rest breathe in.
  b.hum(HERS, 4.4, 0.72, few, { ...near({ singers: 5, low: 0.1, loose: 0.08, wide: 0.5 }), unit: u });
  b.hum(HERS, 44, 0.72, few, { ...near(), unit: u });
  b.hum(UNDER, 44, 0.4, few, { ...near({ singers: 9 }), unit: u });
  b.hum(REACHES, 73, 0.42, few, { ...near({ singers: 6 }), unit: u });
  b.hum(HERS, 104, 0.78, few, { ...near({ vowel: "oo", singers: 24 }), unit: u });
  b.hum(FLOOR, 104, 0.5, few, { ...near({ singers: 8, low: 0.4 }), unit: u });
  b.hum(UNDER, 104, 0.42, few, { ...near({ singers: 9 }), unit: u });
  // The one time it is answered: a long way off, and she stops to listen.
  answers(b, CITYS, 133, u, 0.62, b.radio(0.3));
  b.hum(WANDERS, 160, 0.42, few, { ...near({ singers: 7 }), unit: u });
  heart(b, 38, 0.3);
  frame(b, grown, 1, [11, 23]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Approach: everything falls. Lines a long way off that sink onto their note, and long wires, plucked, that come to
// her through the ribs. She hums under it, not in a hurry.

export const LANES = 192;
export function lanes(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "lanes", LANES, LEVEL.lanes, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.7, 0.5, 0.45);
  const breath = b.breath(8.7, 0.45);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.62, 0.5);
  const u = 0.9;
  const laid: Laid = [[0, D5], ...hers(13, u), [43, Em], ...hers(54, u), [83, Em], [92, G], [98.3, C], [103.7, Bm], [112, D5], ...hers(122, u), [151, G], ...hers(161, u), [186, D5]];
  lay(b, laid, 0.2, all, far);
  const sing = (song: Sung, at: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at, loud, few, { ...near({ loose: 0.17, ...more }), unit: u });
  sing(HERS, 13, 0.62, { singers: 7, low: 0.15 });
  sing(HERS, 54, 0.7);
  sing(UNDER, 54, 0.4, { singers: 9 });
  sing(WANDERS, 91, 0.5, { singers: 8 });
  sing(up(HERS, -12), 122, 0.66, { singers: 11, low: 0 });
  sing(HERS, 161, 0.68);
  sing(UNDER, 161, 0.42, { singers: 10 });
  sing(FLOOR, 161, 0.36, { singers: 6, low: 0.5 });
  // The falls: one is always on its way down as the next begins above it.
  const away = [b.seat(-0.75, 0.1, 0.8), b.seat(0.7, 0.1, 0.8), b.seat(-0.2, 0.08, 0.7), b.seat(0.3, 0.08, 0.7)] as const;
  const under = (t: number): Chord => laid.findLast(([at]) => at <= t)?.[1] ?? D5;
  let which = 0;
  for (let t = 1.5; t < b.secs - 1; t += b.between(6.2, 9.4)) {
    const long = b.between(11, 15), c = under(Math.min(b.secs - 1, t + long * 0.6)), to = c[1 + (which % 3)]!;
    b.sinks(which % 4 === 3 ? to - 12 : to, b.pick([2, 3, 5]), t, long, b.between(0.2, 0.32), away[which % 4]!);
    which++;
  }
  // The wires: one, two or three, passed along from one side to the other, and then nothing for a while.
  for (let t = 6; t < b.secs - 6; t += b.between(9, 17)) {
    const c = under(t), root = c[0]! < 38 ? c[0]! + 12 : c[0]!, back = b.chance(0.5), many = 1 + Math.floor(b.rng() * 3);
    let at = t;
    for (let i = 0; i < many; i++) {
      b.hit("wire", [root, root + 7, root + 12][i]!, at, b.between(0.3, 0.5) * 0.85 ** i, away[[0, 2, 3, 1][back ? 3 - i : i]!]!, 2);
      at += b.between(1.3, 2.9);
    }
  }
  // Near, a tendon of her own gives the ground as it changes.
  const gut = b.seat(-0.15, 0.55, 0.25);
  laid.forEach(([t, c], i) => {
    if (i % 5 === 0) return;
    const root = c[0]! + (c[0]! < 38 ? 12 : 0);
    b.hit("gut", root, t + b.between(0, 0.05), b.between(0.34, 0.46), gut);
    if (b.chance(0.5)) b.hit("gut", root + 7, t + b.between(2.6, 3.6), b.between(0.14, 0.24), gut);
  });
  frame(b, grown, 1, [13, 26]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Cordon: the same thing held too long, and under it something of a very great weight, which rings low and slowly.

export const RING = 192;
export function theRing(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "ring", RING, LEVEL.ring, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.45, 0.5);
  const breath = b.breath(11, 0.5);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  // What is under her moves, slowly, and never to where the held note wants it.
  const under: readonly (readonly [secs: number, chord: Chord])[] = [[8, D5], [9, Dm], [8, Bb], [9, Eb], [8, DmF], [7, Gm], [9, Edim], [10, Am], [8, Bb], [8, C], [9, Gm], [9, Am], [8, Dm], [8, A9], [9, DmF], [10, Bb], [8, Gm], [8, Edim], [9, A9], [9, Dm], [9, Am], [12, D5]];
  const total = under.reduce((a, [s]) => a + s, 0);
  const deep = [b.seat(-0.25, 0.35, 0.6), b.seat(0.3, 0.3, 0.65)] as const;
  let t = 0;
  under.forEach(([secs, chord], i) => {
    const long = (secs * RING) / total;
    b.chord(chord, t, long, 0.22, all, far, 3.2, 3.6);
    // It rings as the ground changes, and now and then once more, a fifth over it, before that has died.
    b.hit("slab", chord[0]!, t + 0.4, b.between(0.42, 0.56), deep[i % 2]!);
    if (i % 3 === 1) b.hit("slab", chord[0]! + 7, t + long * 0.52, b.between(0.18, 0.28), deep[(i + 1) % 2]!);
    t += long;
  });
  const few = b.pair(1, 0.55, 0.6);
  // One note lasts as long as a breath should. She goes flat.
  const long = { loose: 0.32, tired: 3.2, breath: 1.3 } as const;
  const HELD: Sung = [[-1, 57, 1], [0, 62, 2], [2, 64, 1], [3, 69, 7], [10, 67, 1], [11, 64, 7]];
  b.hum(HELD, 12, 0.62, few, { ...near({ ...long, singers: 16 }), unit: 2 });
  b.hum(up(HELD, -12), 70, 0.62, few, { ...near({ ...long, singers: 18, low: 0 }), unit: 2.05 });
  b.hum([[3, 62, 7], [10, 61, 1], [11, 57, 6]], 70, 0.42, few, { ...near({ ...long, singers: 9 }), unit: 2.05 });
  b.hum(HELD, 131, 0.7, few, { ...near({ ...long, vowel: "oo" }), unit: 2.1 });
  b.hum([[3, 62, 8], [11, 61, 3.6]], 131, 0.42, few, { ...near({ ...long, singers: 10 }), unit: 2.1 });
  frame(b, Math.max(0.35, grown), 1.2, [6, 12]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Shadow: cold. Nearly nothing. One of her goes on humming, low and close; things shrink, and tick as they do; and
// a long way off the city has the rest of the tune, and is let say a little more of it each time.

export const ROADS = 192;
export function roads(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "roads", ROADS, LEVEL.roads, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.4, 0.55);
  const warm = b.pair(0.12, 0.85, 0.22);
  const one = { singers: 1, low: 0, fourth: 0, loose: 0.02, wide: 0.1, breath: 1.7, size: 1.08, rough: 0 } as const;
  const u = 1.02;
  const alone = (song: Sung, at: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at, loud, warm, { ...near({ ...one, ...more }), unit: u });
  alone(up(HERS, -12), 7, 0.78);
  alone(up(WANDERS, -12), 58, 0.72, { vowel: "oo" });
  alone(up(HERS, -12), 106, 0.8, { vowel: "oh" });
  // The last time a few more wake up and are under it.
  alone(up(HERS, -12), 163, 0.76);
  b.hum(up(UNDER, -12), 163, 0.3, crowd, { ...near({ singers: 6, low: 0, rough: 0 }), unit: u });
  // What is left of all the others: a breath of a chord, and long times without one.
  for (const [at, long, c, l] of [[0, 15, [38, 50, 57], 0.13], [31, 17, [43, 55, 62], 0.12], [74, 12, [41, 53, 60], 0.11], [106, 23, [38, 50, 57, 62], 0.15], [133, 23, [43, 57, 62], 0.14], [163, 25, [38, 50, 57], 0.17]] as const) b.chord(c, at, long, l * mix(1, 1.5, grown), crowd, far, 5, 5);
  // Something shrinks: quickly at first, then a tick at a time, and lower.
  const cold = [b.seat(-0.8, 0.35, 0.5), b.seat(0.75, 0.35, 0.5), b.seat(-0.35, 0.2, 0.7), b.seat(0.4, 0.2, 0.7)] as const;
  let k = 0;
  for (let t = 3; t < b.secs - 2; t += b.between(11, 19)) {
    const seat = cold[k++ % 4]!, many = 5 + Math.floor(b.rng() * 6), high = b.between(0.85, 1.25);
    let wait = b.between(0.16, 0.3), at = t;
    for (let i = 0; i < many; i++) {
      b.note(b.record({ of: "struck", kind: "tick", note: 0, take: Math.floor(b.rng() * 5) }), at, b.between(0.12, 0.34) * 0.93 ** i, seat, high * 0.965 ** i);
      at += wait * b.between(0.8, 1.2);
      wait *= 1.36;
    }
  }
  const city = b.radio(0.35);
  answers(b, CITYS.slice(0, 2), 36, 0.95, 0.42, city);
  answers(b, CITYS.slice(0, 4), 86, 0.95, 0.48, city);
  answers(b, CITYS, 134, 0.95, 0.56, city, 3);
  heart(b, 28, 0.2);
  frame(b, grown, 0.8, [17, 31]);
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
  b.blood(0.1, 0.26, 6, b.pair(0.8, 1, 0));
  const deep = b.seat(0.2, 0.3, 0.6);
  for (let t = b.between(15, 25); t < b.secs - 6; t += b.between(24, 40) * mix(1, 0.6, grown)) b.note(weight(b), t, mix(0.12, 0.34, grown), deep, mix(1, 0.75, grown));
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
  frame(b, Math.max(0.3, grown), 0.85, [9, 17]);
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
  b.blood(0.1, 0.26, 6, b.pair(0.8, 1, 0));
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
  b.blood(0.12, 0.3, 6, b.pair(0.8, 1, 0));
  const deep = b.seat(0.2, 0.3, 0.7);
  for (let t = 17; t < b.secs - 6; t += b.between(20, 33)) b.note(weight(b), t, 0.3, deep, 0.75);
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
  b.blood(0.1, 0.26, 6, b.pair(0.8, 1, 0));
  const deep = b.seat(0.2, 0.3, 0.7);
  for (let t = 14; t < b.secs - 6; t += b.between(18, 30) * mix(1.3, 0.7, grown)) b.note(weight(b), t, mix(0.18, 0.4, grown), deep, mix(0.9, 0.66, grown));
  b.go();
}

// ---------------------------------------------------------------------------
// The drift: everything off. Her heart, slowly, and her breath. Two of them hum once, because they can't sleep.

export const QUIET = 196;
export function quiet(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "quiet", QUIET, LEVEL.quiet, "ribs", 0.7);
  const { far, near } = her(grown);
  const beats = 34;
  heart(b, beats, (x) => 0.62 + 0.06 * Math.sin(x * 6.28 * 2), b.seat(0, 0.9, 0.3));
  // In over one beat of it and out over the next, and never quite with it.
  const chest = [b.seat(-0.3, 0.5, 0.45), b.seat(0.3, 0.5, 0.45)] as const;
  for (let i = 0; i < beats / 2; i++) for (const [ear, seat] of chest.entries()) b.note(b.record({ of: "struck", kind: "air", note: 0, take: (i + ear) % 3 }), 1.6 + ((i + 0.03 * Math.sin(i * 2.4)) * b.secs * 2) / beats, 0.3, seat, i % 5 === 4 ? 0.9 : 1);
  const crowd = b.pair(0.85, 0.3, 0.7);
  // The warmth of the rest of them, twice, as somebody turns over in their sleep.
  b.chord([38, 50, 57, 62], 62, 24, 0.17, crowd, far, 8, 9);
  b.chord([43, 50, 59, 62], 150, 26, 0.17, crowd, far, 8, 9);
  const few = b.pair(0.5, 0.5, 0.6);
  const sleepy = { loose: 0.1, breath: 1.4, fourth: 0, rough: 0 } as const;
  b.hum(HERS, 34, 0.44, few, { ...near({ ...sleepy, singers: 2, low: 0 }), unit: 1.12 });
  b.hum(up(HERS, -12).slice(0, 4), 116, 0.5, few, { ...near({ ...sleepy, singers: 3, low: 0 }), unit: 1.16 });
  b.hum([[0, 67, 2], [2, 64, 8]], 168, 0.32, few, { ...near({ ...sleepy, singers: 2, low: 0 }), unit: 1.1 });
  const deep = b.seat(-0.2, 0.2, 0.95);
  for (const at of [21, 98, 140]) b.note(weight(b), at, mix(0.13, 0.26, grown), deep, b.pick([1, 0.89]));
  b.go();
}

// ---------------------------------------------------------------------------
// A dock: a warm room, and more people in it than there are chairs. They talk, near and further off; here and there some
// of them hum the bit they are sure of. She is let in and, the more there is of her, the more she hums along.

export const PORT = 194;
export function port(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "port", PORT, LEVEL.port, "dock", 0.55);
  // Who is there: a voice each, some at her side, most across the room.
  const voices: readonly (readonly [note: number, size: number, quick: number, lively: number])[] = [[45, 1.12, 0.92, 0.5], [56, 0.94, 1.08, 1], [49, 1.04, 1, 0.7], [58, 0.92, 1.12, 0.8], [43, 1.16, 0.86, 0.4], [53, 0.98, 1.02, 0.9], [47, 1.08, 1.1, 0.6], [60, 0.9, 1, 1], [50, 1.02, 0.95, 0.5], [55, 0.95, 1.05, 0.7]];
  const near4 = [b.seat(-0.55, 0.42, 0.35), b.seat(0.5, 0.42, 0.35), b.seat(-0.15, 0.36, 0.4), b.seat(0.8, 0.34, 0.4)] as const;
  const room = [-0.9, -0.5, -0.1, 0.25, 0.6, 0.95].map((pan) => b.seat(pan, 0.12, 0.6, (to) => b.filter("lowpass", 1700, 0.6, to)));
  const secs = 27;
  voices.forEach(([note, size, quick, lively], i) => {
    const by = i < 4, rec = b.record({ of: "talk", how: { note, size, quick, lively, much: by ? 0.45 : 0.8 }, secs, take: i });
    const seat = by ? near4[i]! : room[i - 4]!;
    // Those at her side come and go; the room is always full.
    if (by) for (let t = 3 + i * 11; t < b.secs - 4; t += b.between(38, 62)) b.note(rec, t, b.between(0.5, 0.72), seat, b.between(0.96, 1.04));
    else for (const by_ of [0, 0.37]) for (let k = 0; k < 7; k++) b.note(rec, by_ * b.secs + i * 1.7 + (k * b.secs) / 7, 0.62, by_ === 0 ? seat : room[(i + 1) % 6]!, by_ === 0 ? 0.98 : 1.03);
  });
  const { near } = her(0);
  const table = b.pair(0.5, 0.55, 0.5), others = b.pair(0.9, 0.3, 0.7);
  // Fewer of them, the more there is of her in the room.
  const brave = mix(1, 0.5, grown), u = 0.72;
  b.hum(HERS, 24, 0.5 * brave, table, { ...near({ singers: Math.round(7 * brave), loose: 0.09, low: 0.4 }), unit: u });
  b.hum(CITYS, 41, 0.42, others, { ...near({ singers: 6, loose: 0.12, low: 0.3, vowel: "oo" }), unit: u });
  b.hum(HERS, 92, 0.46 * brave, others, { ...near({ singers: Math.round(9 * brave), loose: 0.12, low: 0.5 }), unit: u });
  b.hum(WANDERS, 109, 0.44, table, { ...near({ singers: 4, loose: 0.07, low: 0.2 }), unit: u });
  b.hum(CITYS, 150, 0.5, table, { ...near({ singers: 8, loose: 0.1, low: 0.4, vowel: "oo" }), unit: u });
  // Mrs. Adeyemi, who speaks to every ship in the dock at once.
  const berthing = b.radio(-0.35, 0.5, 0.2);
  for (const [at, long] of [[74, 7.5], [134, 9]] as const) {
    b.open(berthing, at, long, 0.03);
    b.note(b.record({ of: "talk", how: { note: 57, size: 0.94, quick: 1.04, lively: 0.6, much: 1 }, secs: long, take: 99 }), at + 0.15, 0.62, berthing);
  }
  const warm: Mass = { vowel: "mm", size: 1, apart: 18, air: 0.5 };
  for (const [c, at, long] of [[[38, 50, 57], 0, 26], [[43, 55, 62], 28, 22], [[38, 57, 62], 54, 30], [[40, 55, 59], 92, 20], [[36, 55, 60], 116, 20], [[43, 55, 62], 140, 16], [[38, 50, 57], 160, 28]] as const) b.chord(c, at, long, 0.15, others, warm, 4, 4);
  if (grown > 0.3) {
    const mine = her(grown), side = b.pair(0.7, 0.55, 0.5);
    for (const at of grown > 0.6 ? [24, 66, 109, 150] : [66, 150]) b.hum(up(HERS, -12), at, mix(0.3, 0.6, grown), side, { ...mine.near({ vowel: "oo", loose: 0.1, low: mix(0.2, 0.6, grown) }), unit: u });
    b.chord([38, 45, 57], 60, 40, mix(0.07, 0.17, grown), side, mine.far, 4, 4);
  }
  heart(b, 40, mix(0.12, 0.34, grown));
  b.go();
}

// ---------------------------------------------------------------------------
// The end, won. It opens on the end of the song, all of her and all of it; the radio has it, and then there is no radio
// any more, because she is there; and then it goes on into the morning.

export const WON = 192;
export function won(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "won", WON, LEVEL.won, "ribs", 0.6);
  const { far, near } = her(grown);
  const crowd = b.pair(0.85, 0.5, 0.5);
  const breath = b.breath(8.4, 0.6);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(1, 0.6, 0.55);
  const u = 0.94;
  lay(b, [...citys(0, u), [25, Em], ...hers(32, u), ...citys(56, u), [82, Bm], [89, G], [95, DF], [100, D], ...hers(104, u), ...citys(125, u), [152, Bm], [159, G], ...hers(164, u), [187, A4]], 0.27, all, far);
  const sing = (song: Sung, at: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at, loud, few, { ...near({ loose: 0.09, rough: 0, ...more }), unit: u });
  // The end of the song first.
  sing(CITYS, 0, 0.8, { vowel: "ah" });
  sing(up(CITYS, -12), 0, 0.5, { low: 0, singers: 16 });
  sing(HERS, 32, 0.64, { singers: 14 });
  answers(b, CITYS, 56, u, 0.7, b.radio(0.3), 3);
  sing(REACHES.slice(3), 76, 0.36, { singers: 6 });
  sing(HERS, 104, 0.74, { vowel: "oo" });
  sing(FLOOR, 104, 0.42, { low: 0.5, singers: 9 });
  // The same voices, and they are standing next to her.
  const here = b.pair(0.6, 0.8, 0.3);
  b.hum(CITYS, 125, 0.7, here, { ...her(0).near({ vowel: "ah", singers: 7, loose: 0.08, low: 0.2 }), unit: u });
  sing(CITYS, 125, 0.62, { vowel: "oh" });
  sing([[0, 62, 5], [5, 62, 2], [7, 62, 6], [13, 61, 2], [15, 57, 7]], 125, 0.44, { singers: 12 });
  sing(HERS, 164, 0.56, { singers: 6, low: 0.1 });
  heart(b, 48, 0.24);
  frame(b, 0, 0.7, [14, 27]);
  b.go();
}

// ---------------------------------------------------------------------------
// The end, lost. Her half, by as many as are left, and fewer each time; then her heart, further and further apart; and
// then somebody who starts it again.

export const LOST = 190;
export function lost(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "lost", LOST, LEVEL.lost, "ribs", 0.75);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.45, 0.55);
  const breath = b.breath(12, 0.45);
  const all: Pair = [b.led(crowd[0], breath), b.led(crowd[1], breath)];
  const few = b.pair(0.8, 0.55, 0.65);
  for (const [t, secs, c, l] of [[0, 9, D5, 0.27], [9, 10, Bb, 0.26], [19, 11, Gm, 0.25], [30, 11, Dm, 0.24], [41, 12, Bb, 0.21], [53, 12, Am, 0.19], [65, 14, [38, 57, 62], 0.17], [140, 14, [43, 59, 62], 0.17], [154, 13, [36, 55, 64], 0.2], [167, 12, [43, 59, 62, 69], 0.23], [179, 11, D5, 0.25]] as const) b.chord(c, t, secs, l, all, far, 3, 4);
  const u = 0.94;
  const sing = (song: Sung, at: number, singers: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, at, loud, few, { ...near({ singers, loose: 0.09, rough: 0, breath: 1.4, ...more }), unit: u });
  sing(HERS, 5, 14, 0.62);
  sing(up(HERS, -12), 31, 7, 0.6, { low: 0 });
  sing(HERS, 57, 3, 0.52, { low: 0 });
  sing(HERS, 84, 1, 0.52, { low: 0, fourth: 0, wide: 0.2 });
  sing(HERS.slice(0, 4), 112, 1, 0.42, { low: 0, fourth: 0, wide: 0.2 });
  sing(HERS, 142, 2, 0.46, { low: 0, fourth: 0 });
  sing(HERS, 166, 6, 0.55);
  // The city: somebody begins their half of it, and the radio shuts.
  answers(b, CITYS.slice(0, 2), 51, u, 0.36, b.radio(0.4));
  const chest = b.seat(0, 0.9, 0.2);
  const slows = (t: number): number => Math.sin((t / b.secs) * Math.PI);
  for (let t = 1; t < b.secs - 1; t += mix(4.2, 8.5, slows(t))) b.hit("heart", 0, t, mix(0.36, 0.26, slows(t)), chest);
  frame(b, 0.2, 0.75, [15, 29]);
  b.go();
}

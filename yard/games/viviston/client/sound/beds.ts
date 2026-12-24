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

/** Each bed's own gain, measured: in a fight 20 LUFS under full scale, for the blows come on top of it; where nobody strikes, and it is all there is, 16.5; the quiet places 2 less. So every page is heard as equally loud. The title is no louder than a first fight with its blows, second by second (asked for so, 2026-12-24). */
const LEVEL = { title: 1.1, lanes: 1.59, ring: 1.3, roads: 1.7, hard: 0.99, boss1: 1.07, boss2: 1.26, boss3: 0.73, quiet: 1.23, port: 1.48, won: 1.39, lost: 1, fight1: 1.16, fight2: 1.29, fight3: 1.51 } as const;

// ---------------------------------------------------------------------------
// The song. Six eighths to a bar; a line starts one eighth before its first bar.

/** Her half: A, D, E, A held, G, E. It stops on the second, which is not where a tune stops. Twenty-two beats, and as slow as whoever hums it is breathing. */
const HERS: Sung = [[0, 57, 2], [2, 62, 2], [4, 64, 2], [6, 69, 6], [12, 67, 2], [14, 64, 8]];
/** The city's half: A, B, A, F sharp held, E, D. Home. */
const CITYS: Sung = [[0, 69, 2], [2, 71, 2], [4, 69, 2], [6, 66, 6], [12, 64, 2], [14, 62, 8]];
/** What she hums in its place when nobody is listening: back down to where she began. */
const WANDERS: Sung = [[0, 64, 2], [2, 69, 2], [4, 67, 2], [6, 64, 4], [10, 62, 2], [12, 60, 2], [14, 57, 8]];
/** She reaches for the rest and has lost it. */
const REACHES: Sung = [[0, 69, 2], [2, 71, 2], [4, 69, 2], [6, 67, 4], [12, 64, 2], [14, 67, 6]];
/** Under her half: a third voice that goes nowhere much, and the bottom. */
const UNDER: Sung = [[0, 57, 2], [2, 57, 2], [4, 59, 2], [6, 62, 6], [12, 62, 2], [14, 60, 8]];
const FLOOR: Sung = [[0, 50, 6], [6, 43, 6], [12, 48, 10]];

const up = (song: Sung, by: number): Sung => song.map(([at, n, long]) => [at, n + by, long]);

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
const hers = (at: number, unit: number): Laid => [[at, D], [at + 6 * unit, G], [at + 12 * unit, C], [at + 22 * unit, GB]];
const citys = (at: number, unit: number): Laid => [[at, G], [at + 6 * unit, DF], [at + 12 * unit, A4], [at + 14 * unit, D]];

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
/** How far ahead of a clock her heart is at `x` of the bed, in beats: quicker for the first half of it, slower for the other. */
const ahead = (x: number): number => 0.9 * Math.sin(x * 2 * Math.PI);
/** Her heart, `n` times in the whole of a bed, so that it goes on over the seam. It goes by her breath, as hearts do: closer together, further apart, never by a clock. */
function heart(b: Band, n: number, loud: number | ((x: number) => number), seat = b.seat(0, 0.9, 0.12)): void {
  for (let i = 0; i < n; i++) {
    const at = i + ahead(i / n) + 0.15 * Math.sin(i * 1.37) + 0.12 * Math.sin(i * 0.53 + 1);
    b.note(b.record({ of: "struck", kind: "heart", note: 0, take: i % 3 }), 0.8 + (at * b.secs) / n, (typeof loud === "number" ? loud : loud(i / n)) * b.between(0.75, 1.15), seat, b.between(0.93, 1.06));
  }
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
/** Its first part, which is all that is played: up to where she begins her tune again, on the chord it began with. The whole is four times as long in the making, and until it is made the title is silent (reported 2026-12-24). */
export const TITLE_FIRST = 44;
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
/** Its first part: up to where it changes to E minor for the first time. From there D follows as well. */
export const LANES_FIRST = 43;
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
  // The Melk hold it: now and then, through her flank, an engine a long way off that runs away with itself.
  const flank = [b.seat(-0.8, 0.3, 0.4, (to) => b.filter("lowpass", 380, 0.6, to)), b.seat(0.8, 0.3, 0.4, (to) => b.filter("lowpass", 380, 0.6, to))] as const;
  for (const [i, at] of [27, 76, 106, 148, 183].entries()) b.hit("engine", 0, at, b.between(0.3, 0.44), flank[i % 2]!, 4);
  for (const at of [39, 115]) b.hit("iron", 33, at, 0.3, flank[at === 39 ? 1 : 0]);
  frame(b, grown, 1, [13, 26]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Cordon: the same thing held too long. The Bitaxi hold it, and are heard a long way off: air in hollow spars, one
// that sings, a few quick touches, and twice a garden goes by, behind glass.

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
  const spars = [b.seat(-0.7, 0.2, 0.7), b.seat(0.7, 0.2, 0.7), b.seat(-0.2, 0.2, 0.7), b.seat(0.35, 0.2, 0.7)] as const;
  let t = 0;
  under.forEach(([secs, chord], i) => {
    const long = (secs * RING) / total;
    b.chord(chord, t, long, 0.22, all, far, 3.2, 3.6);
    b.hit("hollow", chord[0]! + 12, t + b.between(0, 1.5), b.between(0.5, 0.75), spars[i % 4]!, 2);
    if (i % 3 === 1) b.hit("spar", chord[1]! + 24, t + long * 0.4, b.between(0.1, 0.17), spars[(i + 1) % 4]!, 2);
    if (i % 4 === 2) b.hit("touch", 0, t + long * b.between(0.3, 0.8), b.between(0.12, 0.22), spars[(i + 2) % 4]!, 6);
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
  // The garden: it comes nearer, drips, and is gone.
  for (const [from, long, pan] of [[48, 20, -0.45], [110, 24, 0.5]] as const) {
    const glass = b.led(b.seat(pan, 0.22, 0.6, (to) => b.filter("highpass", 420, 0.6, b.filter("lowpass", 3200, 0.6, to))), [[0, 0], [from, 0], [from + long * 0.45, 1], [from + long * 0.6, 1], [from + long, 0], [RING, 0]]);
    for (let x = from; x < from + long; x += b.between(0.7, 2.6)) b.hit("drip", b.pick([74, 77, 79, 81, 84]), x, b.between(0.16, 0.34), glass, 2);
    for (let x = from + 2; x < from + long - 4; x += b.between(4, 7)) b.hit("leaves", 0, x, b.between(0.4, 0.6), glass, 4);
  }
  frame(b, Math.max(0.35, grown), 1.1, [8, 15]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Shadow: cold. Nearly nothing. One of her goes on humming, low and close; things shrink, and tick as they do; the
// city has the rest of the tune, and is let say a little more of it each time. Now and then there is the Court:
// one tick, one tone, exactly as long as the last one was, and no telling when.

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
  // She has the first three notes of it, and thinks, and has the rest.
  alone(up(HERS.slice(0, 3), -12), 104, 0.74, { vowel: "oh" });
  alone([[0, 57, 5], [5, 55, 1.5], [6.5, 52, 7]], 118, 0.8, { vowel: "oh" });
  // The last time a few more wake up and are under it, and she goes slower for them.
  b.hum(up(HERS, -12), 160, 0.76, warm, { ...near(one), unit: 1.24 });
  b.hum(up(UNDER, -12), 160, 0.32, crowd, { ...near({ singers: 6, low: 0, rough: 0 }), unit: 1.24 });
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
  const still = b.seat(0, 0.9, 0.06);
  for (const t of [30, 71, 126, 153]) {
    b.hit("click", 0, t, 0.24, still);
    b.tone(t, 4, 0.2, still);
  }
  const city = b.radio(0.35);
  answers(b, CITYS.slice(0, 2), 38, 0.95, 0.42, city);
  answers(b, CITYS.slice(0, 4), 86, 0.95, 0.48, city);
  answers(b, CITYS, 134, 0.95, 0.56, city, 3);
  heart(b, 28, 0.2);
  frame(b, grown, 0.8, [17, 31]);
  b.go();
}

// ---------------------------------------------------------------------------
// The fights. Quiet enough to think under. She works: a tendon that is plucked, the muscles of her back drawing together
// on the first of eight, unevenly after that (three, three and two), and she hums. Across it, through her flank, whoever
// is alongside. One knows who it is before one has looked.

/** What she does again and again has no edge to it: it comes through a metre of her. */
const dull = (b: Band, up = 3200) => (to: AudioNode): AudioNode => b.filter("lowpass", up, 0.6, to);

type Bar = { /** Where it begins, its eighth part, and which of eight it is. */ readonly at: number; readonly unit: number; readonly i: number; readonly chord: Chord; /** How near they are: 1, 2. */ readonly near: 1 | 2 };
/** Says whether they are to be heard alone in that bar: then she keeps still. */
type Them = (b: Band) => (bar: Bar) => boolean;

/** The Melk: engines that knock and overrun, iron under load, a chain. They keep no time at all. */
const melk = (heavy = 1): Them => (b) => {
  const flank = [b.seat(-0.55, 0.6, 0.3, (to) => b.filter("lowpass", 700, 0.6, to)), b.seat(0.6, 0.6, 0.3, (to) => b.filter("lowpass", 700, 0.6, to))] as const;
  const load = b.seat(-0.2, 0.45, 0.45), chain = b.seat(0.4, 0.3, 0.35, (to) => b.filter("lowpass", 1500, 0.6, to));
  return ({ at, unit, i, chord, near }) => {
    const side = (i >> 1) % 2;
    if (i % (near === 2 ? 2 : 4) === 0) b.hit("engine", 0, at + b.between(0, 3) * unit, b.between(0.3, 0.42) * near * 0.8 * heavy, flank[side]!, 4);
    if (i % 4 === 2) b.hit("iron", chord[0]! + (chord[0]! < 38 ? 12 : 0) - (heavy > 1 ? 5 : 0), at + b.between(1, 4) * unit, b.between(0.3, 0.42) * near * heavy, load, 3);
    if (near === 2 && i % 4 === 3) b.hit("chain", 0, at + b.between(4, 7) * unit, b.between(0.16, 0.26), chain, 4);
    return false;
  };
};
/** The Bitaxi: hollow bone, tapped in quick pairs, now here and now there; small touches; and high over it a spar that sings. */
const bitaxi: Them = (b) => {
  const round = ([[-0.75, 0.45, 0.3], [0.7, 0.45, 0.3], [-0.25, 0.4, 0.35], [0.3, 0.4, 0.35]] as const).map(([pan, dry, wet]) => b.seat(pan, dry, wet, dull(b)));
  const high = [b.seat(-0.5, 0.12, 0.6), b.seat(0.55, 0.12, 0.6)] as const;
  let k = 0;
  return ({ at, unit, i, chord, near }) => {
    const pairs = near === 2 ? ([[2, 2, 3], [5, 3, 1], [6.5, 1, 2]] as const) : ([[i % 2 === 0 ? 3 : 5, 2, 3]] as const);
    for (const [x, m, n] of pairs) {
      const seat = round[k++ % 4]!;
      b.hit("bone", chord[m]! + 12, at + x * unit, b.between(0.3, 0.42), seat);
      b.hit("bone", (chord[n] ?? chord[1]!) + 12, at + (x + 0.42) * unit, b.between(0.2, 0.3), seat);
    }
    if (i % (near === 2 ? 2 : 4) === 1) b.hit("touch", 0, at + b.between(0, 6) * unit, b.between(0.22, 0.36), b.pick(round), 6);
    if (i % 4 === 0) b.hit("spar", chord[near === 2 && i > 3 ? 2 : 1]! + 24, at + b.between(0, 2) * unit, 0.16 * near, high[(i >> 2) % 2]!, 2);
    return false;
  };
};
/** The Court: one dry tick, and one low tone, a bar long, every time the same. Then nothing. When it comes again is what nobody can tell: a clock would be a comfort. */
const court: Them = (b) => {
  const still = b.seat(0, 0.9, 0.06);
  const when = [[3], [6], [4], [], [2], [1, 6], [5]] as const;
  let part = -1;
  return ({ at, unit, i }) => {
    if (i === 0) part++;
    if (!(when[part % when.length] as readonly number[]).includes(i)) return false;
    b.hit("click", 0, at, 0.24, still);
    b.tone(at, 8 * unit, 0.21, still);
    return true;
  };
};

/** How a tendon is plucked in a bar of eight: at which eighth, which note (1, 5, 8: of the chord's lowest; 3, 6: its second and third), how hard. */
type Figure = readonly (readonly [x: number, which: 1 | 5 | 8 | 3 | 6, loud: number])[];
const FEW: readonly Figure[] = [[[0, 1, 1], [3, 5, 0.55], [6, 8, 0.5]], [[0, 1, 1], [4, 8, 0.5]], [[0, 1, 0.9], [3, 8, 0.5], [5, 5, 0.42]], [[0, 1, 1]], [[2, 5, 0.6], [6, 8, 0.45]], [[0, 1, 0.9], [6, 5, 0.5], [7, 8, 0.4]]];
const MANY: readonly Figure[] = [[[0, 1, 1], [3, 5, 0.6], [4, 3, 0.4], [6, 8, 0.6], [7, 5, 0.36]], [[0, 1, 1], [2, 8, 0.45], [3, 5, 0.6], [6, 3, 0.55]], [[0, 1, 1], [3, 8, 0.6], [5, 6, 0.42], [6, 3, 0.5]], [[0, 1, 1], [3, 5, 0.6], [6, 8, 0.55]], [[0, 1, 0.9], [1, 5, 0.36], [4, 8, 0.55], [6, 3, 0.4], [7, 6, 0.45]]];
/** Another figure for every bar, and now and then she lets one go by. */
function plucks(b: Band): (much: 1 | 2, chord: Chord) => readonly (readonly [x: number, note: number, loud: number])[] {
  let last = -1;
  return (much, chord) => {
    const all = much === 1 ? FEW : MANY;
    let k = Math.floor(b.rng() * all.length);
    if (k === last) k = (k + 1) % all.length;
    last = k;
    if (b.chance(much === 1 ? 0.2 : 0.1)) return [];
    const root = chord[0]! + (chord[0]! < 36 ? 12 : 0);
    const note = { 1: root, 5: root + 7, 8: root + 12, 3: chord[1]!, 6: chord[2]! } as const;
    return all[k]!.map(([x, which, loud]) => [x, note[which], loud] as const);
  };
}

type Part = {
  /** A chord a bar, eight bars. */
  readonly ch: readonly Chord[];
  /** The tendon: none, three to the bar, five. */
  readonly gut: 0 | 1 | 2;
  /** Her back: none, every second bar, every bar. */
  readonly pull: 0 | 1 | 2;
  readonly them: 0 | 1 | 2;
  readonly pad?: number;
  readonly sing?: readonly (readonly [song: Sung, bar: number, loud: number, more?: Partial<Hum>])[];
  /** The city, over the radio, from this bar on. */
  readonly city?: number;
};
type Work = {
  readonly name: "fight1" | "fight2" | "fight3" | "boss1" | "boss2"; readonly unit: number; readonly parts: readonly Part[]; readonly grown: number; readonly weight: number; readonly them: Them;
  /** Whatever she does comes back out of them two bars later, dull and slow. */
  readonly late?: boolean;
};

function work(ctx: BaseAudioContext, how: Work): Band {
  const { unit, parts, grown } = how;
  const bar = unit * 8;
  const b = new Band(ctx, how.name, parts.length * 8 * bar, LEVEL[how.name], "ribs", 0.42);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.5, 0.4);
  const few = b.pair(0.9, 0.68, 0.42);
  const gut = [b.seat(-0.25, 0.8, 0.14), b.seat(0.25, 0.75, 0.16)] as const;
  const back = b.seat(0, 0.95, 0.16, dull(b, 2400));
  const tar = b.pair(0.45, 0.6, 0.6, (to) => b.filter("lowpass", 420, 0.8, to));
  const they = how.them(b), pluck = plucks(b);
  parts.forEach((p, k) => {
    const from = k * 8 * bar;
    p.ch.forEach((c, i) => {
      const at = from + i * bar;
      if (p.ch[i - 1] !== c) {
        let long = 1;
        while (p.ch[i + long] === c) long++;
        b.chord(how.them === court ? c.slice(1) : c, at, long * bar, (p.pad ?? 0.2) * how.weight, crowd, far, 1.2, 1.8);
      }
      const heard = p.them > 0 && they({ at, unit, i, chord: c, near: p.them as 1 | 2 });
      if (p.gut !== 0 && !heard) {
        for (const [x, n, l] of pluck(p.gut, c)) {
          const t = at + x * unit + b.between(0, 0.05), loud = 0.38 * l * b.between(0.88, 1.06);
          b.hit("gut", n, t, loud, gut[x % 2]!);
          if (how.late === true && x % 3 === 0) b.hit("wire", n - 12, t + 2 * bar, loud * 0.8, tar[x === 3 ? 0 : 1]!);
        }
      }
      if (p.pull > 0 && !heard && (p.pull === 2 || i % 2 === 0) && !b.chance(0.16)) {
        b.hit("pull", 0, at + b.between(0, 0.012), 0.46, back, 3);
        if (p.pull === 2 && b.chance(0.5)) b.hit("pull", 0, at + b.pick([3, 5, 6]) * unit, 0.24, back, 3);
      }
    });
    for (const [song, at, loud, more] of p.sing ?? []) {
      const how_ = { ...near({ vowel: "oo" as const, loose: 0.09, breath: 0.8, ...more }), unit: 2 * unit };
      b.hum(song, from + at * bar, loud, few, how_);
      if (how.late === true) b.hum(up(song, -12), from + (at + 2) * bar, loud * 0.75, tar, { ...how_, singers: Math.min(8, how_.singers), low: 0, fourth: 0 });
    }
    if (p.city !== undefined) answers(b, CITYS, from + p.city * bar, 2 * unit, 0.5, b.radio(0.4));
  });
  const deep = b.seat(0.2, 0.3, 0.6);
  for (let t = b.between(15, 25); t < b.secs - 6; t += b.between(24, 40) * mix(1, 0.6, grown)) b.note(weight(b), t, mix(0.12, 0.32, grown), deep, mix(1, 0.75, grown));
  return b;
}
/** The chords her half stands on, a bar each, and the city's; bright and dark. */
const MINE = [D, A4, G, C, C, GB] as const, DARK = [Dm, Am, Bb, C, C, Gm] as const, THEIRS = [G, DF, DF, A4, D, D] as const;

const F1U = 0.42;
export const FIGHT1 = 448 * F1U;
export function fight1(ctx: BaseAudioContext, grown: number): void {
  work(ctx, {
    name: "fight1", unit: F1U, grown, weight: 1, them: melk(), parts: [
      { ch: [D5, D5, D5, D5, C, C, D5, D5], gut: 1, pull: 1, them: 1 },
      { ch: [...MINE, D5, D5], gut: 1, pull: 1, them: 1, sing: [[HERS, 0, 0.66, { singers: 9 }]] },
      { ch: [Dm, Dm, Bb, Bb, C, C, A4, A4], gut: 2, pull: 2, them: 2 },
      { ch: [Em, D, C, Am, Am, G, D5, D5], gut: 1, pull: 2, them: 1, sing: [[WANDERS, 0, 0.62, { singers: 11 }]] },
      { ch: [D5, D5, D5, D5, Bb, Bb, C, C], gut: 0, pull: 1, them: 2, pad: 0.15 },
      { ch: [...MINE, C, A4], gut: 2, pull: 2, them: 1, pad: 0.24, sing: [[HERS, 0, 0.74], [UNDER, 0, 0.42, { singers: 10 }]] },
      { ch: [G, G, D, D, C, C, D5, D5], gut: 1, pull: 1, them: 1, sing: [[[[0, 67, 4], [4, 66, 4], [8, 64, 10]], 0, 0.36, { singers: 5 }]] },
    ],
  }).go();
}

const F2U = 0.43;
export const FIGHT2 = 448 * F2U;
export function fight2(ctx: BaseAudioContext, grown: number): void {
  work(ctx, {
    name: "fight2", unit: F2U, grown, weight: 1, them: bitaxi, parts: [
      { ch: [Dm, Dm, Dm, Dm, Bb, Bb, C, C], gut: 0, pull: 1, them: 1 },
      { ch: [...DARK, D5, D5], gut: 1, pull: 1, them: 1, sing: [[up(HERS, -12), 0, 0.7, { low: 0, tired: 3 }]] },
      { ch: [Gm, Gm, Dm, Dm, Edim, Edim, A4, A9], gut: 2, pull: 2, them: 2 },
      { ch: [DmF, DmF, Gm, Gm, C, C, Dm, Dm], gut: 1, pull: 1, them: 1, sing: [[[[0, 69, 14], [14, 67, 2], [16, 64, 12]], 0, 0.42, { singers: 10, tired: 3 }]] },
      { ch: [Eb, Eb, Eb, Eb, Dm, Dm, Dm, Dm], gut: 0, pull: 1, them: 2, pad: 0.17 },
      { ch: [...DARK, A4, A9], gut: 2, pull: 2, them: 2, pad: 0.23, sing: [[HERS, 0, 0.72], [up(UNDER, -12), 0, 0.42, { singers: 10, low: 0 }]] },
      { ch: [Bb, Bb, Gm, Gm, Dm, Dm, D5, D5], gut: 1, pull: 1, them: 1, sing: [[up(WANDERS, -12), 0, 0.5, { singers: 6, low: 0 }]] },
    ],
  }).go();
}

const F3U = 0.415;
export const FIGHT3 = 448 * F3U;
export function fight3(ctx: BaseAudioContext, grown: number): void {
  work(ctx, {
    name: "fight3", unit: F3U, grown, weight: 0.95, them: court, parts: [
      { ch: [D5, D5, D5, D5, D5, D5, D5, D5], gut: 1, pull: 1, them: 1, pad: 0.13 },
      { ch: [...DARK, D5, D5], gut: 1, pull: 1, them: 1, sing: [[up(HERS, -12), 0, 0.74, { singers: 1, low: 0, fourth: 0, wide: 0.1 }]] },
      { ch: [Dm, Dm, Bb, Bb, C, C, A4, A4], gut: 2, pull: 2, them: 2 },
      { ch: [...THEIRS, D5, D5], gut: 0, pull: 1, them: 1, pad: 0.17, city: 0 },
      { ch: [Dm, Dm, Gm, Gm, Eb, Eb, A9, A9], gut: 1, pull: 1, them: 2, pad: 0.17 },
      { ch: [...DARK, A4, A], gut: 2, pull: 2, them: 2, pad: 0.24, sing: [[HERS, 0, 0.74, { vowel: "oh" }], [up(UNDER, -12), 0, 0.46, { singers: 10, low: 0 }]] },
      { ch: [G, DF, DF, A4, D5, D5, D5, D5], gut: 1, pull: 1, them: 1, sing: [[CITYS, 0, 0.44, { singers: 7 }]] },
    ],
  }).go();
}

// ---------------------------------------------------------------------------
// The hard one: a ship with a name and somebody locked up in it. Through its hull, and through her hand on it, one voice
// hums what she hums, and gets a note further each time. The last time she is under it. Most of these are the Court's.

export const HARD = 192;
export function hard(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "hard", HARD, LEVEL.hard, "ribs", 0.5);
  const { far, near } = her(grown);
  const crowd = b.pair(0.8, 0.5, 0.45);
  const still = b.seat(0, 0.9, 0.06);
  const back = b.seat(0, 0.9, 0.16, dull(b, 2400));
  const gut = b.seat(-0.2, 0.7, 0.2);
  // A chord a bar of four seconds, eight to a round.
  const rounds: readonly (readonly Chord[])[] = [
    [D5, D5, D5, D5, Bb, Bb, D5, D5],
    [Dm, Dm, Bb, Bb, Gm, Gm, Edim, A9],
    [Dm, Dm, Eb, Eb, Bb, Bb, A4, A9],
    [Dm, C, Bb, Bb, Gm, DmF, Eb, A9],
    [DmF, Gm, Bb, C, Dm, Bb, A4, A],
    [Dm, Am, Bb, C, C, Gm, D5, D5],
  ];
  // One tick, four seconds of the tone, and then not again for half a minute, or for three quarters of one.
  const tones: ReadonlySet<number> = new Set([0, 12, 19, 31, 43]);
  const pluck = plucks(b);
  rounds.forEach((ch, r) => ch.forEach((c, i) => {
    const bar = r * 8 + i, t = bar * 4;
    if (ch[i - 1] !== c) b.chord(c.slice(1), t, ch[i + 1] === c ? 8 : 4, [0.13, 0.17, 0.19, 0.2, 0.24, 0.24][r]!, crowd, far, 1.6, 2);
    if (tones.has(bar)) {
      b.hit("click", 0, t, 0.24, still);
      b.tone(t, 4, 0.24, still);
    } else if (r > 1) {
      if (b.chance(0.72)) b.hit("pull", 0, t + b.between(0, 0.2), r > 3 ? 0.5 : 0.36, back, 3);
      for (const [x, n, l] of pluck(1, c)) b.hit("gut", n, t + (x * 4) / 8 + b.between(0, 0.12), l * 0.44, gut);
    }
  }));
  // Behind a bulkhead: no top, no bottom, and not much of a room.
  const cell = b.seat(0.3, 0.75, 0.22, (to) => b.filter("lowpass", 620, 1, b.filter("highpass", 190, 0.7, to)));
  const one = { singers: 1, low: 0, fourth: 0, size: 1, rough: 0, loose: 0.02, wide: 0, breath: 1.6 } as const;
  const u = 0.86;
  for (const [n, at] of [[3, 21], [4, 54], [5, 86], [6, 118]] as const) b.hum(HERS.slice(0, n), at, 0.6, [cell, cell], { ...near(one), unit: u });
  b.hum(HERS, 160, 0.6, [cell, cell], { ...near(one), unit: u });
  const few = b.pair(1, 0.62, 0.5);
  b.hum(up(HERS, -12), 160, 0.68, few, { ...near({ low: 0 }), unit: u });
  b.hum(up(UNDER, -12), 160, 0.42, few, { ...near({ low: 0, singers: 10 }), unit: u });
  heart(b, 48, 0.2);
  frame(b, Math.max(0.3, grown), 0.85, [11, 21]);
  b.go();
}

// ---------------------------------------------------------------------------
// The Harrow, two kilometres of the Melk. Its shield is as thick as tar: what she does goes in, and comes back out of it two
// bars later, dull and slow. Under it the engines of forty ships, none with another.

const B1U = 0.48;
export const BOSS1 = 384 * B1U;
export function boss1(ctx: BaseAudioContext, grown: number): void {
  const b = work(ctx, {
    name: "boss1", unit: B1U, grown: mix(0.12, 1, grown), weight: 1, them: melk(1.35), late: true, parts: [
      { ch: [D5, D5, D5, D5, Bb, Bb, D5, D5], gut: 1, pull: 1, them: 2, pad: 0.14 },
      { ch: [...DARK, D5, D5], gut: 1, pull: 1, them: 1, sing: [[up(HERS, -12), 0, 0.72, { low: 0 }]] },
      { ch: [Dm, Dm, Eb, Eb, Bb, Bb, A4, A9], gut: 2, pull: 2, them: 2 },
      { ch: [Gm, Dm, C, Am, Am, Bb, C, C], gut: 1, pull: 1, them: 1, pad: 0.17, sing: [[WANDERS, 0, 0.56, { singers: 10 }]] },
      { ch: [...DARK, A4, A], gut: 2, pull: 2, them: 2, pad: 0.24, sing: [[HERS, 0, 0.76, { vowel: "oh" }], [up(UNDER, -12), 0, 0.42, { singers: 10, low: 0 }]] },
      { ch: [Bb, Bb, C, C, D5, D5, D5, D5], gut: 1, pull: 1, them: 1, pad: 0.16 },
    ],
  });
  const under = b.seat(0, 0.5, 0.4);
  for (let t = 3; t < b.secs; t += b.between(13, 21)) b.hit("iron", b.pick([26, 29, 31]), t, b.between(0.4, 0.6), under, 2);
  b.go();
}

// ---------------------------------------------------------------------------
// The Winter Garden: three keels of the Bitaxi with forests behind glass. Water drips on leaves, two spars sing to each
// other, and it is lovely; and there is a line between it and her that she hauls in, and it is as tight as it will go.

const B2U = 0.5;
export const BOSS2 = 384 * B2U;
export function boss2(ctx: BaseAudioContext, grown: number): void {
  const b = work(ctx, {
    name: "boss2", unit: B2U, grown: mix(0.2, 1, grown), weight: 1, them: bitaxi, parts: [
      { ch: [G, G, D, D, C, C, D5, D5], gut: 0, pull: 1, them: 1, pad: 0.16 },
      { ch: [...MINE, D, D], gut: 1, pull: 1, them: 1, sing: [[HERS, 0, 0.62, { singers: 10 }]] },
      { ch: [Em, Em, Bm, Bm, G, G, A4, A4], gut: 2, pull: 2, them: 2 },
      { ch: [DmF, DmF, Bb, Bb, Gm, Gm, C, C], gut: 1, pull: 2, them: 1, sing: [[up(WANDERS, -12), 0, 0.6, { low: 0 }]] },
      { ch: [...MINE, A4, A], gut: 2, pull: 2, them: 2, pad: 0.24, sing: [[HERS, 0, 0.72, { vowel: "oh" }], [UNDER, 0, 0.42, { singers: 10 }]] },
      { ch: [G, G, DF, DF, C, C, D5, D5], gut: 0, pull: 1, them: 1, pad: 0.16 },
    ],
  });
  // Behind the glass, which keeps the bottom of it to itself.
  const glass = [-0.6, 0.15, 0.65].map((pan) => b.seat(pan, 0.3, 0.55, (to) => b.filter("highpass", 420, 0.6, b.filter("lowpass", 3200, 0.6, to))));
  for (let t = 1.5; t < b.secs; t += b.between(1.1, 4.6)) {
    const n = b.pick([74, 76, 78, 81, 83, 86]);
    b.hit("drip", n, t, b.between(0.12, 0.3), b.pick(glass), 2);
    if (b.chance(0.3)) b.hit("drip", n + b.pick([-5, 3]), t + b.between(0.13, 0.32), 0.12, b.pick(glass), 2);
  }
  for (let t = 5; t < b.secs; t += b.between(7, 13)) b.hit("leaves", 0, t, b.between(0.3, 0.55), b.pick(glass), 4);
  // The two that sing: one asks, and the other has the third under it.
  const spars = [b.seat(-0.45, 0.16, 0.6), b.seat(0.45, 0.16, 0.6)] as const;
  for (const [bar, one, two] of [[4, 86, 83], [13, 81, 78], [22, 83, 79], [29, 81, 77], [39, 88, 81], [45, 79, 74]] as const) {
    b.hit("spar", one, bar * 8 * B2U, 0.34, spars[0]);
    b.hit("spar", two, bar * 8 * B2U + 2.6, 0.3, spars[1]);
  }
  // The line: it is brought in by a length, whenever she has the breath for one.
  const line = b.seat(-0.1, 0.4, 0.5);
  for (const [at, note, secs] of [[1, 38, 13], [21, 40, 9], [36, 45, 14], [58, 43, 10], [75, 38, 15], [97, 41, 11], [112, 45, 8], [127, 40, 14], [149, 43, 12], [168, 36, 15]] as const) b.sinks(note, -1, at, secs, b.between(0.28, 0.4), line);
  b.go();
}

// ---------------------------------------------------------------------------
// The last ship, Absolute: built for nine hundred, and one is left. One low tone that goes from shutter to shutter, a
// tick as each of them opens, and round it the air in all the places where nobody is. When half of her is gone he is in
// three at once, and it is tearing him. She does everything she can think of over it; and so, over the radio, does the city.

export const BOSS3 = 188;
export function boss3(ctx: BaseAudioContext, grown: number): void {
  const b = new Band(ctx, "boss3", BOSS3, LEVEL.boss3, "ranks", 0.5);
  // She is never small here; how large she can still get is heard.
  const { far, near } = her(mix(0.35, 1, grown));
  const big: Mass = { ...far, vowel: grown > 0.3 ? "ah" : "oh" };
  const crowd = b.pair(0.85, 0.5, 0.45);
  const few = b.pair(1, 0.66, 0.45);
  const back = b.seat(0, 0.9, 0.2, dull(b, 2400));
  // Its bass is always the A, so none of these stands on its own feet until the last.
  const bars: readonly Chord[] = [
    D5, D5, D5, ...DARK, Gm, Dm, Eb, Eb, A9, A9, Dm, Am, Bb, C, C, A4, ...THEIRS,
    Eb, Eb, Bb, Gm, A9, ...DARK, ...THEIRS, D5, D5, D5,
  ];
  const half = 24;
  // He goes along the rank, and past nobody.
  const shutters = [-0.85, -0.42, 0, 0.42, 0.85].map((pan) => b.seat(pan, 1, 0.14));
  const pluck = plucks(b);
  const tick = shutters.map((_, i) => b.seat(-0.85 + i * 0.425, 0.6, 0.3));
  bars.forEach((c, i) => {
    const t = i * 4;
    const more = i >= half && i < 44;
    // He goes along it, and stops, and listens whether anybody is there; how long, is up to him.
    if (![5, 6, 11, 17, 18, 19, 27, 31, 32, 37, 42].includes(i)) for (const [k, step] of (more ? [0, 2, 3] : [0]).entries()) {
      const at = (i * (more ? 3 : 2) + step) % 5;
      b.tone(t, 4, more ? 0.2 : 0.34, shutters[at]!, [1, 1.013, 0.985][k]!);
      b.hit("click", 0, t, more ? 0.15 : 0.22, tick[at]!);
    }
    // The empty places.
    if (i % 2 === 0) for (const k of [1, 2]) b.hit("hollow", c[k]! + (i % 4 === 0 ? 0 : 12), t + b.between(0, 2), i < 3 || i > 43 ? 0.6 : 0.36, shutters[(i + k * 2) % 5]!, 2);
    const much = i < 3 || i > 43 ? 0.08 : i < 9 ? 0.2 : i >= 27 && i < 32 ? 0.16 : 0.26;
    if (bars[i - 1] !== c) {
      let long = 1;
      while (bars[i + long] === c) long++;
      b.chord(c.slice(1), t, long * 4, much, crowd, i > 14 ? big : far, 1.2, 1.8);
    }
    if (i > 2 && i < 44) {
      if (b.chance(0.85)) b.hit("pull", 0, t, 0.58, back, 3);
      if (i > 14 && b.chance(0.5)) b.hit("pull", 0, t + b.pick([1.5, 2.5, 3]), 0.34, back, 3);
      if (i > 8) for (const [x, n, l] of pluck(i > 14 ? 2 : 1, c)) b.hit("gut", n, t + x / 2, l * 0.42, back);
    }
  });
  const sing = (song: Sung, bar: number, loud: number, more: Partial<Hum> = {}): void => b.hum(song, bar * 4, loud, few, { ...near({ vowel: "oh", loose: 0.09, ...more }), unit: 1 });
  const city = b.radio(0.35);
  sing(up(HERS, -12), 3, 0.7, { low: 0 });
  answers(b, CITYS.slice(0, 2), 37, 1, 0.5, city);
  sing([[0, 62, 8], [8, 63, 8], [16, 61, 7]], 9, 0.42, { singers: 12, vowel: "oo" });
  sing(HERS, 15, 0.8, { vowel: "ah" });
  sing(up(UNDER, -12), 15, 0.5, { low: 0, singers: 14 });
  answers(b, CITYS, 84, 1, 0.62, city, 3);
  sing([[0, 67, 8], [8, 65, 4], [12, 62, 7]], 27, 0.42, { singers: 12, vowel: "oo" });
  sing(HERS, 32, 0.84, { vowel: "ah" });
  sing(up(HERS, -12), 32, 0.56, { low: 0 });
  sing(CITYS, 38, 0.82, { vowel: "ah" });
  sing(up(CITYS, -12), 38, 0.52, { low: 0, singers: 14 });
  answers(b, CITYS, 152, 1, 0.5, city, 4);
  // What she has grown into: a second her under the first, then a third, and a heart that will not keep anybody's time.
  if (grown > 0.3) for (const at of [15, 32]) sing(up(HERS, -12), at, 0.5, { low: 0.6 });
  if (grown > 0.6) for (const at of [21, 38]) sing(up(CITYS, -12), at, 0.46, { low: 0.7 });
  if (grown > 0.9) for (const at of [9, 27]) sing([[0, 45, 8], [8, 46, 5], [13, 45, 6]], at, 0.6, { low: 0.8, vowel: "ah" });
  const chest = b.seat(-0.1, 0.9, 0.15);
  if (grown > 0.3) for (let t = 13; t < b.secs - 2; t += mix(3.7, 2.3, grown)) b.hit("heart", 0, t, mix(0.1, 0.4, grown), chest);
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
  for (let i = 0; i < beats / 2; i++) {
    // Now and then she forgets one, and the next is deeper for it.
    if (i % 7 === 4) continue;
    const deep = i % 7 === 5;
    for (const [ear, seat] of chest.entries()) b.note(b.record({ of: "struck", kind: "air", note: 0, take: (i + ear) % 5 }), 1.6 + ((i * 2 + ahead((i * 2) / beats) + 0.34 * Math.sin(i * 2.4)) * b.secs) / beats, (deep ? 0.42 : 0.28) * b.between(0.8, 1.15), seat, deep ? 0.8 : b.between(0.9, 1.08));
  }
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
  sing([[0, 62, 4], [4, 62, 2], [6, 62, 6], [12, 61, 2], [14, 57, 8]], 125, 0.44, { singers: 12 });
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
  const sing = (song: Sung, at: number, singers: number, loud: number, more: Partial<Hum> = {}, unit = u): void => b.hum(song, at, loud, few, { ...near({ singers, loose: 0.09, rough: 0, breath: 1.4, ...more }), unit });
  const alone = { low: 0, fourth: 0, wide: 0.2 } as const;
  sing(HERS, 5, 14, 0.62);
  sing(up(HERS, -12), 30, 7, 0.6, { low: 0 }, 1.04);
  // Three of them, who have not the breath for the held one; then one, who stops in the middle, and thinks, and has the rest.
  sing([[0, 57, 2], [2, 62, 2], [4, 64, 2], [6, 69, 3], [11, 67, 2], [13, 64, 5]], 58, 3, 0.52, { low: 0, vowel: "oo" });
  sing(HERS.slice(0, 3), 82, 1, 0.52, alone, 1.1);
  sing([[0, 69, 5], [5, 67, 2], [7, 64, 5]], 95, 1, 0.46, alone, 1.1);
  sing(up(HERS.slice(0, 3), -12), 121, 1, 0.42, alone, 1.2);
  sing([[0, 57, 3], [3, 62, 8]], 145, 2, 0.46, { low: 0, fourth: 0, vowel: "oo" });
  sing(HERS, 166, 6, 0.55);
  // The city: somebody begins their half of it, and the radio shuts.
  answers(b, CITYS.slice(0, 2), 51, u, 0.36, b.radio(0.4));
  const chest = b.seat(0, 0.9, 0.2);
  const slows = (t: number): number => Math.sin((t / b.secs) * Math.PI);
  for (let t = 1; t < b.secs - 1; t += mix(4.2, 8.5, slows(t)) * b.between(0.86, 1.14)) b.hit("heart", 0, t, mix(0.36, 0.26, slows(t)) * b.between(0.8, 1.15), chest, 3);
  frame(b, 0.2, 0.75, [15, 29]);
  b.go();
}

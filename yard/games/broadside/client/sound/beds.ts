// The beds: one tune for each road, and the places in between. They are all in F, as the horns are, and none of them
// uses an E where a horn could lie across it, so a honk is always one more brass section and never a wrong note.
//
// A bed is a few minutes long and is made of parts with lengths of their own: the tune comes back changed, the birds,
// the lamps, the sea and the traffic keep no time with it or with each other.

import type { Seat, Stage } from "./band.ts";
import { Band, beat, bird, celesta, far, growl, held, pluck, pulse, star, upright, vibe, wash } from "./band.ts";
import type { Points } from "./kit.ts";

type Chord = { readonly bass: number; readonly up: readonly number[] };
const F: Chord = { bass: 41, up: [57, 60, 62, 67] };
const Dm: Chord = { bass: 38, up: [57, 60, 65, 67] };
const Gm: Chord = { bass: 43, up: [58, 62, 65, 69] };
const C: Chord = { bass: 36, up: [58, 62, 65, 67] };
const Bb: Chord = { bass: 34, up: [57, 60, 62, 65] };
const FA: Chord = { bass: 45, up: [60, 65, 67, 72] };
const Eb: Chord = { bass: 39, up: [57, 62, 65, 67] };

/** Notes of a tune: bar, beat, note, how long in beats. */
type Line = readonly (readonly [bar: number, beat: number, note: number, beats?: number])[];

// ---------------------------------------------------------------------------
// Side Streets, at dawn.

const BPM = 72;
const BAR = (60 / BPM) * 4;
/** Eighths that lean: the second one comes late. */
const lean = (x: number): number => Math.floor(x) + (x % 1 === 0.5 ? 0.64 : x % 1);

/** The tune begins with a beep-beep. */
const HEAD: Line = [
  [0, 0, 69], [0, 0.5, 69], [0, 1, 72], [1, 0, 74], [1, 0.5, 72], [1, 1, 69], [1, 3, 65],
  [2, 0, 67], [2, 0.5, 67], [2, 1, 70], [3, 0, 69], [3, 0.5, 67], [3, 1, 62],
  [4, 0, 69], [4, 0.5, 69], [4, 1, 72], [4, 2.5, 74], [5, 0, 77], [5, 1, 74], [5, 1.5, 72], [5, 2, 69],
  [6, 0, 70], [6, 1, 69], [6, 1.5, 67], [6, 2, 74], [7, 0, 72],
];
const TURN: Line = [
  [0, 0, 74], [0, 1.5, 77], [0, 2, 81], [1, 0, 79], [1, 1.5, 77], [1, 2, 72],
  [2, 0, 77], [2, 1.5, 74], [2, 2, 70], [3, 0, 69], [3, 2, 67],
  [4, 0, 74], [4, 1.5, 77], [4, 2, 81], [5, 0, 84], [5, 1.5, 81], [5, 2, 77],
  [6, 0, 79], [6, 1.5, 77], [6, 2, 74], [7, 0, 72],
];
const ROUND_A = [F, Dm, Gm, C, F, Dm, Gm, C] as const;
const ROUND_B = [Bb, FA, Gm, C, Bb, FA, Eb, C] as const;

/** A tune once, by hand: never twice in the same time, and now and then a note is let go or thought better of. */
function tell(b: Band, tune: Line, bar: number, seat: Seat, loud: number, how: { readonly drop?: number; readonly up?: number; readonly only?: (bar: number) => boolean; readonly third?: boolean }): void {
  for (const [at, x, n] of tune) {
    if (how.only !== undefined && !how.only(at)) continue;
    if (x !== 0 && b.chance(how.drop ?? 0.08)) continue;
    const t = (bar + at) * BAR + lean(x) * (BAR / 4) + b.between(-0.008, 0.022);
    const l = loud * (x % 1 === 0 ? 1 : 0.74) * b.between(0.82, 1.06);
    const note = n + (how.up ?? 0);
    if (x === 1 && b.chance(0.22)) b.note(vibe(b.ctx, note - 2), t - 0.07, l * 0.4, seat);
    b.note(vibe(b.ctx, note), t, l, seat);
    if (how.third === true && x !== 0.5) b.note(vibe(b.ctx, under(note)), t + 0.02, l * 0.5, seat);
  }
}

type Speaker = { readonly tune: Seat; readonly chord: Seat; readonly bass: Seat };

/** The band of the first road: vibraphone, its own soft left hand, and an upright bass. */
function streetsBand(b: Band, s: Speaker, bars: 48 | 32): void {
  const rounds = bars === 48 ? [ROUND_A, ROUND_A, ROUND_B, ROUND_A, ROUND_B, ROUND_A] : [ROUND_A, ROUND_B, ROUND_A, ROUND_A];
  rounds.forEach((round, r) => {
    round.forEach((c, i) => {
      const bar = r * 8 + i;
      const t0 = bar * BAR;
      const q = BAR / 4;
      // The left hand: rolled, on the one or just before the three, sometimes both, sometimes neither.
      const plan = b.rng() + (r === 1 || r === 4 ? 0.12 : 0);
      const at = plan < 0.5 ? [0.02] : plan < 0.8 ? [0.02, lean(1.5) * q] : plan < 0.92 ? [lean(1.5) * q] : [];
      for (const t of at) c.up.forEach((n, k) => (k === 3 && b.chance(0.4) ? undefined : b.note(vibe(b.ctx, n), t0 + t + k * b.between(0.022, 0.05), 0.2 * b.between(0.7, 1.1), s.chord)));
      // The bass walks when it feels like it.
      const next = (round[i + 1] ?? ROUND_A[0]).bass;
      b.note(upright(b.ctx, c.bass), t0 + b.between(0, 0.018), b.between(0.72, 0.95), s.bass);
      if (b.chance(0.72)) b.note(upright(b.ctx, c.bass + (c.bass > 40 ? -5 : 7)), t0 + 2 * q + b.between(-0.005, 0.015), 0.7, s.bass);
      if (b.chance(0.45)) b.note(upright(b.ctx, next + (b.chance(0.5) ? 2 : -2) + (next === 41 || next === 36 ? 0 : 0)), t0 + lean(3.5) * q, 0.45, s.bass);
    });
  });
  if (bars === 48) {
    tell(b, HEAD, 0, s.tune, 0.72, {});
    tell(b, HEAD, 8, s.tune, 0.62, { drop: 0.2, only: (x) => x >= 4 });
    tell(b, TURN, 16, s.tune, 0.74, {});
    tell(b, HEAD, 24, s.tune, 0.78, { drop: 0.04, third: true });
    tell(b, TURN, 32, s.tune, 0.5, { drop: 0.35, only: (x) => x === 1 || x === 2 || x === 6 });
    tell(b, HEAD, 40, s.tune, 0.55, { drop: 0.15, up: 12, only: (x) => x < 2 || x === 4 });
  } else {
    tell(b, HEAD, 0, s.tune, 0.74, {});
    tell(b, TURN, 8, s.tune, 0.74, {});
    tell(b, HEAD, 16, s.tune, 0.78, { third: true });
    tell(b, HEAD, 24, s.tune, 0.5, { drop: 0.25, only: (x) => x < 2 || x > 5 });
  }
}

/** The morning: air, lamps that hum in and out, birds, and a horn somewhere that is nobody's fault. */
function dawn(b: Band, much: number): void {
  const s = b.secs;
  const l = b.seat(-0.8, 1, 0);
  const r = b.seat(0.8, 1, 0);
  for (const [seat, parts] of [[l, 7], [r, 5]] as const) {
    const air = wash(b.ctx, "air", s / (parts * 2));
    const swell: [number, number][] = [];
    for (let i = 0; i <= parts * 3; i++) swell.push([(i * s) / (parts * 3), much * (i % (parts * 3) === 0 ? 0.1 : b.between(0.06, 0.15))]);
    b.hold(air, swell, seat);
  }
  const lamps = [b.seat(-0.5, 0.5, 0.7), b.seat(0.55, 0.5, 0.7)] as const;
  for (let t = 3; t < s; t += b.between(11, 19)) {
    const long = b.between(9, 16);
    b.hold(held(b.ctx, b.chance(0.5) ? 53 : 60, "lamp"), [[t, 0], [t + long * 0.4, 0.075 * much], [t + long * 0.7, 0.06 * much], [t + long, 0]], lamps[b.chance(0.5) ? 0 : 1]);
  }
  const trees = [b.seat(-0.75, 0.6, 0.9), b.seat(0.2, 0.35, 1.1), b.seat(0.8, 0.6, 0.9)] as const;
  for (let t = b.between(1, 3); t < s; t += b.between(1.2, 6)) {
    const x = b.rng();
    const kind = x < 0.36 ? 0 : x < 0.6 ? 1 : x < 0.82 ? 2 : 3;
    const tree = trees[Math.floor(b.rng() * 3)]!;
    b.note(bird(b.ctx, kind), t, b.between(0.25, 0.85) * much, tree, [1, 1.1225, 0.8909][Math.floor(b.rng() * 3)]!);
  }
  const away = b.seat(0.4, 0, 1);
  for (const [at, chord, secs] of [[0.31, [65, 69], 0.16], [0.313, [65, 69], 0.3], [0.62, [57], 0.5], [0.87, [72], 0.12]] as const) b.note(far(b.ctx, chord, secs), at * s + (at === 0.313 ? 0.1 : 0), 0.2 * much, away);
}

/** Two streets away: no low bottom, no bright top, and more street than radio. */
const fromCar = (b: Band) => (to: AudioNode): AudioNode => b.filter("highpass", 95, 0.6, b.filter("lowpass", 3300, 0.5, b.filter("peaking", 750, 0.8, to, 2.5)));

export const STREETS_SECS = 48 * BAR;
export function streets(on: Stage, boss: boolean): void {
  const { ctx } = on;
  const b = new Band(on, 11, STREETS_SECS, boss ? 0.5 : 0.52, { kind: "hall", wet: 0.5 });
  const radio = fromCar(b);
  const tune = b.sway(b.seat(0.12, 0.8, 0.75, radio), 720, 0.12);
  streetsBand(b, { tune, chord: b.sway(b.seat(-0.22, 0.8, 0.75, radio), 640, 0.12), bass: b.seat(0, 0.5, 0.1) }, 48);
  dawn(b, 1);
  if (boss) {
    // The bus: its turn signal, a hull for a drum, a low flat double honk, and the children's own instrument.
    const q = BAR / 4;
    const blink = b.seat(0.45, 0.5, 0.25);
    const drum = b.seat(-0.1, 0.95, 0.3);
    const brass = b.seat(-0.3, 0.75, 0.4);
    const toy = b.seat(0.5, 0.5, 0.5);
    for (let bar = 0; bar < 48; bar++) {
      const round = [ROUND_A, ROUND_A, ROUND_B, ROUND_A, ROUND_B, ROUND_A][Math.floor(bar / 8)]!;
      const c = round[bar % 8]!;
      for (let x = 0; x < 4; x += 0.5) b.note(beat(ctx, x % 1 === 0 ? "tick" : "tock"), (bar * 4 + lean(x)) * q, x % 2 === 0 ? 0.26 : 0.17, blink);
      for (const x of bar % 4 === 3 ? [0, 1.5, 2, 3, 3.5] : [0, 2.5]) b.note(beat(ctx, "hull"), (bar * 4 + lean(x)) * q, x === 0 ? 0.62 : 0.4, drum);
      if ([1, 3, 6, 9, 11, 13].includes(bar % 16) || (bar % 16 === 15 && bar > 20)) for (const x of bar % 3 === 0 ? [1, 1.5] : [2, 2.5]) for (const n of [c.bass + 12, c.bass + 19]) b.note(growl(ctx, n, x % 1 === 0 ? 0.2 : 0.5), (bar * 4 + lean(x)) * q, 0.34, brass);
      if (bar % 8 >= 4) for (let k = 0; k < 6; k++) if (b.chance(0.75)) b.note(celesta(ctx, [77, 81, 84, 86][(k * 3 + bar) % 4]!), (bar + k / 6) * BAR, 0.2, toy);
    }
  }
  b.go();
}

// ---------------------------------------------------------------------------
// The Freeway, at noon.

const FAST = 2;
const ROAD = [F, F, Dm, Bb, F, Gm, Bb, C, Dm, Bb] as const;

export const FREEWAY_SECS = 80 * FAST;
function freewayBand(b: Band, dress: (to: AudioNode) => AudioNode): void {
  const ctx = b.ctx;
  const e = FAST / 8;
  const bass = b.seat(0, 0.56, 0.04, dress);
  const kit = b.seat(0.05, 0.6, 0.06, dress);
  const left = b.seat(-0.55, 1.05, 0.5, dress);
  const right = b.seat(0.55, 1.05, 0.5, dress);
  const top = b.sway(b.seat(0.1, 0.9, 1, dress), 560, 0.1);
  const chord = [b.seat(-0.7, 0.8, 0.7, dress), b.seat(0.7, 0.8, 0.7, dress)] as const;
  const five = [65, 69, 72, 67, 74] as const;
  const seven = [72, 77, 74, 79, 72, 81, 74] as const;
  for (let bar = 0; bar < 80; bar++) {
    const block = Math.floor(bar / 8);
    const c = ROAD[block]!;
    const t0 = bar * FAST;
    // The road under the wheels: eighths that never stop, and never hurry.
    for (let i = 0; i < 8; i++) {
      const n = i === 7 && bar % 2 === 1 ? c.bass + 7 : i === 3 && bar % 4 === 2 ? c.bass + 12 : c.bass;
      b.note(pulse(ctx, n < 38 ? n + 12 : n), t0 + i * e, (i % 4 === 0 ? 0.62 : i % 2 === 0 ? 0.46 : 0.36) * b.between(0.92, 1.05), bass);
      b.note(beat(ctx, "hat"), t0 + i * e + (i % 2 === 1 ? 0.004 : 0), (i % 2 === 1 ? 0.22 : 0.13) * b.between(0.7, 1.1), kit);
    }
    for (const i of [0, 3, 4, 7]) if (i !== 7 || bar % 2 === 1) b.note(beat(ctx, "kick"), t0 + i * e, i % 4 === 0 ? 0.6 : 0.36, kit);
    for (const i of [2, 6]) b.note(beat(ctx, "brush"), t0 + i * e, 0.34 * b.between(0.85, 1.1), kit);
    if (bar % 16 === 15) for (const i of [5, 5.5, 6.5, 7, 7.5]) b.note(beat(ctx, "brush"), t0 + i * e, 0.22, kit);
  }
  // Two patterns, of five and of seven, over a road of eight: they meet again after more than a minute.
  for (let i = 0; i < 640; i++) {
    const t = i * e;
    const bar = i / 8;
    const l5 = 0.36 * window(bar, [[0, 0.6], [14, 1], [22, 0.2], [30, 0.9], [44, 1], [50, 0], [58, 0.7], [72, 1], [80, 0.6]]);
    const l7 = 0.3 * window(bar, [[0, 0.25], [8, 0], [17, 0], [24, 1], [38, 0.8], [46, 0.3], [54, 1], [66, 0.9], [74, 0.4], [80, 0.25]]);
    if (l5 > 0.04) b.note(pluck(ctx, five[i % 5]!), t + b.between(0, 0.006), l5 * (i % 5 === 0 ? 1.15 : 0.85), left);
    if (l7 > 0.04 && i % 7 !== 5) b.note(pluck(ctx, seven[i % 7]!), t + 0.003, l7 * (i % 7 === 0 ? 1.15 : 0.8), right);
  }
  ROAD.forEach((c, k) => {
    const t = k * 8 * FAST;
    c.up.slice(0, 3).forEach((n, i) => b.hold(held(ctx, n, "string"), [[t - 1.5 + i * 0.7, 0], [t + 4 + i, 0.16], [t + 12, 0.13], [t + 16 + i * 0.5, 0]], chord[i % 2]!));
  });
  // The tune of the side streets, at the speed of a cloud.
  for (const [bar, n, l] of [[16, 69, 0.5], [17.5, 69, 0.4], [18, 72, 0.6], [22, 74, 0.5], [24, 77, 0.55], [26, 74, 0.4], [28, 72, 0.5], [40, 69, 0.5], [41.5, 69, 0.4], [42, 74, 0.6], [46, 72, 0.5], [48, 70, 0.5], [50, 69, 0.45], [52, 74, 0.5], [56, 72, 0.5], [64, 81, 0.45], [65.5, 81, 0.35], [66, 77, 0.5], [70, 74, 0.45], [73, 72, 0.4]] as const) {
    b.note(vibe(ctx, n), bar * FAST, l, top);
    b.note(vibe(ctx, n - 12), bar * FAST + 0.01, l * 0.5, top);
  }
}
/** A line of loudness read at one place. */
function window(x: number, points: Points): number {
  const i = Math.max(1, points.findIndex(([at]) => at > x));
  const [a, u] = points[i - 1]!;
  const [z, v] = points[i] ?? points.at(-1)!;
  return u + (v - u) * Math.min(1, (x - a) / Math.max(0.001, z - a));
}

/** A thousand ships going the other way, one after another, and each is lower once it is past. */
function traffic(b: Band, much: number): void {
  const s = b.secs;
  for (const [pan, parts] of [[-0.9, 9], [0.9, 7]] as const) b.hold(wash(b.ctx, "air", s / (parts * 2)), [[0, 0.17 * much], [s * 0.3, 0.22 * much], [s * 0.62, 0.15 * much], [s, 0.17 * much]], b.seat(pan, 1, 0.1));
  for (let t = 1; t < s; t += b.between(2.6, 7.5)) {
    const long = b.between(2.8, 6.5);
    const l = b.between(0.12, 0.42) * much;
    const way = b.chance(0.7) ? 1 : -1;
    const by = b.passing([[t, -0.9 * way], [t + long * 0.35, -0.55 * way], [t + long * 0.6, 0.55 * way], [t + long, 0.9 * way]], 1, 0.25);
    const mid = t + long * 0.48;
    b.hold(wash(b.ctx, "foam", s / 23), [[t, 0], [mid - long * 0.14, l * 0.4], [mid, l], [mid + long * 0.12, l * 0.5], [t + long, 0]], by, 1, { type: "bandpass", q: 0.8, points: [[t, 500], [mid, b.between(1300, 2100)], [t + long, 340]] });
    const n = [41, 43, 48, 50][Math.floor(b.rng() * 4)]!;
    b.hold(held(b.ctx, n, "brass"), [[t + long * 0.15, 0], [mid, l * 0.55], [t + long * 0.8, 0]], by, 1.03);
    b.hold(held(b.ctx, n, "brass"), [[mid, 0], [mid + long * 0.08, l * 0.45], [t + long, 0]], by, 0.97);
  }
  const away = [b.seat(-0.6, 0.1, 0.8), b.seat(0.6, 0.1, 0.8)] as const;
  for (const [at, chord, secs, side] of [[0.08, [65, 69], 0.18, 0], [0.245, [58, 62], 0.35, 1], [0.41, [72], 0.1, 0], [0.413, [72], 0.1, 0], [0.57, [53, 57], 0.6, 1], [0.79, [65, 69], 0.5, 0], [0.93, [69, 72], 0.14, 1]] as const) b.note(far(b.ctx, chord, secs), at * s, 0.24 * much, away[side]);
}

export function freeway(on: Stage, boss: boolean): void {
  const { ctx } = on;
  const b = new Band(on, 23, FREEWAY_SECS, boss ? 0.6 : 0.66, { kind: "hall", wet: 0.32 });
  freewayBand(b, (to) => b.filter("lowpass", 5200, 0.5, to));
  traffic(b, 1);
  if (boss) {
    // The house on its truck: the hull drum on the off beats, brass in threes across the four, and the doorbell.
    const drum = b.seat(-0.15, 1, 0.25);
    const brass = [b.seat(-0.4, 0.7, 0.35), b.seat(0.4, 0.7, 0.35)] as const;
    const bell = b.seat(0.3, 0.4, 0.8);
    const e = FAST / 8;
    for (let bar = 0; bar < 80; bar++) {
      const c = ROAD[Math.floor(bar / 8)]!;
      const t0 = bar * FAST;
      for (const i of bar % 4 === 3 ? [0, 3, 5, 6, 7] : bar % 2 === 1 ? [0, 3, 6] : [0, 3]) b.note(beat(ctx, "hull"), t0 + i * e, i === 0 ? 0.6 : 0.42, drum);
      if (bar % 8 !== 7) b.note(beat(ctx, "snare"), t0 + 6.5 * e, 0.16, drum);
      if (bar % 8 === 7) for (let i = 0; i < 8; i++) b.note(beat(ctx, "snare"), t0 + i * e, 0.12 + i * 0.03, drum);
      if (bar % 8 < 6 && bar % 4 !== 3) b.note(growl(ctx, c.bass < 38 ? c.bass + 12 : c.bass, 0.34), t0, 0.5, brass[0]);
    }
    for (let i = 0; i < 640; i += 3) if (window(i / 8, [[0, 0], [6, 0], [12, 1], [28, 1], [33, 0], [40, 0], [44, 1], [60, 1], [66, 0.3], [76, 0], [80, 0]]) > b.rng()) b.note(growl(ctx, ROAD[Math.floor(i / 64)]!.up[(i / 3) % 3]!, 0.13), i * e, 0.23, brass[1]);
    for (const bar of [7, 23, 39, 63]) for (const [x, n] of [[0, 81], [1, 77]] as const) b.note(celesta(ctx, n), (bar + x * 0.375) * FAST, 0.5, bell);
  }
  b.go();
}

// ---------------------------------------------------------------------------
// The Coast Road, at sunset.

const WALTZ = (60 / 84) * 3;
export const COAST_SECS = 72 * WALTZ;
/** Gloria's. It begins with her horn: C, F, A, and the A is held. */
const HERS: Line = [
  [-1, 2, 60, 0.5], [-1, 2.5, 65, 0.5], [0, 0, 69, 4], [1, 1, 67, 1], [1, 2, 65, 1], [2, 0, 74, 4], [3, 1, 72, 1], [3, 2, 69, 1],
  [4, 0, 70, 4], [5, 1, 69, 1], [5, 2, 67, 1], [6, 0, 72, 5],
  [7, 2, 60, 0.5], [7, 2.5, 65, 0.5], [8, 0, 69, 3], [9, 0, 72, 2], [9, 2, 77, 1], [10, 0, 81, 4], [11, 1, 79, 1], [11, 2, 77, 1],
  [12, 0, 74, 3], [13, 0, 77, 2], [13, 2, 74, 1], [14, 0, 72, 3], [15, 0, 69, 2], [15, 2, 67, 1], [16, 0, 65, 5],
];
/** And the second time, when she has remembered who is watching: the same three notes, and then up. */
const AGAIN: Line = [
  [-1, 2, 60, 0.5], [-1, 2.5, 65, 0.5], [0, 0, 69, 2], [0, 2, 72, 1], [1, 0, 77, 3], [2, 0, 74, 2], [2, 2, 70, 1], [3, 0, 69, 1.5], [3, 1.5, 67, 1.5],
  [4, 0, 65, 1], [4, 1, 70, 1], [4, 2, 74, 1], [5, 0, 79, 3], [6, 0, 77, 1.5], [6, 1.5, 74, 1.5], [7, 0, 72, 3],
  [8, 0, 81, 5], [9, 2, 79, 1], [10, 0, 77, 2], [10, 2, 74, 1], [11, 0, 81, 3],
  [12, 0, 82, 1.5], [12, 1.5, 81, 1.5], [13, 0, 77, 1.5], [13, 1.5, 74, 1.5], [14, 0, 72, 2], [14, 2, 69, 1], [15, 0, 67, 2], [15, 2, 62, 1], [16, 0, 65, 6],
];
const SEA = [F, F, Bb, Bb, Gm, Gm, C, C, F, Dm, Eb, Eb, Bb, Gm, FA, C] as const;
const HUM = [Dm, Dm, Bb, Bb, Gm, FA, Eb, C] as const;
const RISE = [F, Dm, Bb, F, Bb, Gm, Eb, C, FA, Dm, Bb, Eb, Bb, Gm, FA, C] as const;
/** The chords of the whole evening. The last two of its bars have none: they are the sea's. */
const EVENING: readonly Chord[] = [F, Eb, F, Eb, ...SEA, F, F, ...HUM, Dm, Bb, Eb, Eb, Gm, C, ...RISE, F, F, Dm, Dm, Eb, Eb, Bb, FA, Gm, Gm, C, C, F, Eb, F, Eb, F, C];

function hers(b: Band, tune: Line, bar: number, seat: Seat, loud: number, off = 0, only?: (bar: number) => boolean): void {
  const q = WALTZ / 3;
  let last = 60;
  for (const [at, x, n, long = 1] of tune) {
    if (only !== undefined && !only(at)) continue;
    const slow = at === 15 ? 0.05 * x : 0;
    const note = off === 0 ? n : under(n);
    b.note(star(b.ctx, note, last, Math.round((long * q + 0.06) * 100) / 100), (bar + at) * WALTZ + x * q + slow + b.between(0, 0.02), loud * (long > 2 ? 1 : 0.8), seat);
    last = note;
  }
}
/** The note a third or so under it, in the scale. */
function under(n: number): number {
  const scale = [0, 2, 5, 7, 9, 10];
  let k = n - 3;
  while (!scale.includes(((k % 12) + 12) % 12) || ((k % 12) + 12) % 12 === 10) k--;
  return k;
}

/** The same chords for strings: further apart, and with inner notes that move when the chord does. */
const WIDE = new Map<Chord, readonly number[]>([[F, [53, 60, 69, 72]], [Dm, [53, 57, 62, 69]], [Gm, [55, 58, 65, 70]], [C, [55, 58, 62, 65]], [Bb, [53, 58, 62, 69]], [FA, [57, 60, 65, 72]], [Eb, [55, 58, 65, 74]]]);

function coastBand(b: Band, dress: (to: AudioNode) => AudioNode): void {
  const ctx = b.ctx;
  const q = WALTZ / 3;
  const star1 = b.seat(0.08, 0.72, 0.75, dress);
  const star2 = b.seat(-0.3, 0.5, 0.75, dress);
  const harp = [b.seat(-0.45, 0.5, 0.6, dress), b.seat(0.4, 0.5, 0.6, dress)] as const;
  const strings = [b.seat(-0.75, 0.55, 0.6, dress), b.seat(0.75, 0.55, 0.6, dress)] as const;
  const bass = b.seat(0.05, 0.9, 0.15, dress);
  EVENING.forEach((c, bar) => {
    const t0 = bar * WALTZ;
    b.note(upright(ctx, c.bass), t0, 0.72, bass);
    if (b.chance(0.4)) b.note(upright(ctx, c.bass + (c.bass > 40 ? -5 : 7)), t0 + 2 * q, 0.42, bass);
    // The harp goes up like a wave and does not always come down.
    const steps = [c.bass + 12, ...c.up, c.up[1]! + 12, c.up[2]! + 12];
    const shape = b.pick([[0, 1, 2, 3, 4, 5], [0, 2, 4, 5, 4, 2], [1, 3, 5, 6, 5, 3], [0, 1, 3, 4]] as const);
    shape.forEach((k, i) => b.note(celesta(ctx, steps[k]!), t0 + (i * q) / 2 + b.between(0, 0.015), (i === 0 ? 0.3 : 0.2) * b.between(0.7, 1.1), harp[i % 2]!));
    const same = EVENING[bar - 1] === c;
    if (!same) {
      let long = 1;
      while (EVENING[bar + long] === c) long++;
      const end = t0 + long * WALTZ;
      [c.bass + 12, ...WIDE.get(c)!].forEach((n, i) => b.hold(held(ctx, n, "string"), [[t0 - 0.35, 0], [t0 + 0.9, 0.2], [mixTo(t0, end, 0.6), 0.26], [end - 0.2, 0.2], [end + 0.7, 0]], strings[i % 2]!));
    }
  });
  hers(b, HERS, 4, star1, 0.6);
  hers(b, AGAIN, 36, star1, 0.7);
  hers(b, AGAIN, 36, star2, 0.32, 1, (x) => x >= 4);
  // On the way out she only hums the head of it.
  hers(b, HERS, 60, star2, 0.36, 0, (x) => x < 2);
  const high = b.seat(0.35, 0.3, 0.9, dress);
  for (const [bar, x, n] of [[22, 0, 81], [22, 2, 84], [24, 0, 86], [26, 0, 82], [26, 2, 81], [28, 0, 81], [29, 1, 84], [31, 0, 86], [33, 0, 82], [56, 0, 81], [58, 1, 79], [64, 0, 86], [66, 0, 81], [68, 1, 84]] as const) b.note(celesta(ctx, n), bar * WALTZ + x * q, 0.34, high);
}
const mixTo = (a: number, z: number, t: number): number => a + (z - a) * t;

/** The sea: one wave after another, no two as far apart, each drawing back before the next. */
function sea(b: Band, much: number): void {
  const s = b.secs;
  b.hold(wash(b.ctx, "air", s / 12), [[0, 0.11 * much], [s * 0.4, 0.15 * much], [s, 0.11 * much]], b.seat(-0.5, 1, 0));
  b.hold(wash(b.ctx, "air", s / 10), [[0, 0.11 * much], [s * 0.7, 0.14 * much], [s, 0.11 * much]], b.seat(0.5, 1, 0));
  const shore = [b.seat(-0.65, 0.9, 0.2), b.seat(0, 0.9, 0.2), b.seat(0.65, 0.9, 0.2)] as const;
  for (let t = 0.5; t < s; t += b.between(3.4, 7.4)) {
    const rise = b.between(1.6, 3.2);
    const back = b.between(3.2, 5.4);
    const l = b.between(0.16, 0.42) * much;
    b.hold(wash(b.ctx, "foam", s / 19), [[t, 0], [t + rise * 0.7, l * 0.35], [t + rise, l], [t + rise + back * 0.3, l * 0.42], [t + rise + back, 0]], shore[Math.floor(b.rng() * 3)]!, 1, { type: "lowpass", q: 0.5, points: [[t, 260], [t + rise, b.between(1700, 3400)], [t + rise + back, 420]] });
  }
}

export function coast(on: Stage, boss: boolean): void {
  const { ctx } = on;
  const b = new Band(on, 37, COAST_SECS, boss ? 0.44 : 0.48, { kind: "hall", wet: 0.55 });
  coastBand(b, (to) => b.filter("lowpass", 6000, 0.5, to));
  sea(b, 1);
  if (boss) {
    // She has an orchestra now: a side drum that has heard of Ravel, kettles, and low brass on the turn of each phrase.
    const q = WALTZ / 3;
    const side = b.seat(0.25, 0.75, 0.35);
    const kettle = b.seat(-0.2, 0.9, 0.4);
    const brass = [b.seat(-0.4, 0.7, 0.5), b.seat(0.4, 0.7, 0.5)] as const;
    const TRIP = 1 / 3;
    for (let bar = 0; bar < 72; bar++) {
      const c = EVENING[bar] ?? F;
      const t0 = bar * WALTZ;
      const l = 0.16 + 0.16 * window(bar, [[0, 0.1], [20, 0.5], [36, 0.3], [40, 0.7], [56, 1], [62, 0.4], [72, 0.1]]);
      const taps = bar % 2 === 0 ? [0, 0.5, 0.5 + TRIP / 2, 0.5 + TRIP, 1, 1.5, 1.5 + TRIP / 2, 1.5 + TRIP, 2, 2.5] : [0, 0.5, 0.5 + TRIP / 2, 0.5 + TRIP, 1, 1.5, 1.5 + TRIP / 2, 1.5 + TRIP, 2, 2 + TRIP / 2, 2 + TRIP, 2.5, 2.5 + TRIP / 2, 2.5 + TRIP];
      for (const x of taps) b.note(beat(ctx, "snare"), t0 + x * q, l * (x % 1 === 0 ? 1.1 : 0.72) * b.between(0.85, 1.1), side);
      b.note(beat(ctx, "kettle"), t0, bar % 4 === 0 ? 0.62 : 0.4, kettle, 2 ** ((c.bass - 41) / 12));
      if (bar % 4 === 3) for (const x of [1, 1.5, 2, 2.5]) b.note(beat(ctx, "kettle"), t0 + x * q, 0.26 + x * 0.09, kettle, 2 ** ((C.bass - 41) / 12));
      if (bar % 4 === 0 || bar % 8 === 6) [c.bass, c.bass + 12, c.up[1]!].forEach((n, i) => b.note(growl(ctx, n, 1.1), t0, 0.32, brass[i % 2]!));
    }
  }
  b.go();
}

// ---------------------------------------------------------------------------
// The places in between.

/** The map, spread on somebody's knees: a chord, a wait, a few notes going up a road. */
const SLOW = 4;
export const MAP_SECS = 28 * SLOW;
export function map(on: Stage): void {
  const { ctx } = on;
  const b = new Band(on, 53, MAP_SECS, 0.72, { kind: "hall", wet: 0.75 });
  const pad = [b.seat(-0.6, 0.5, 0.6), b.seat(0.6, 0.5, 0.6)] as const;
  const bell = [b.seat(-0.3, 0.5, 0.8), b.seat(0.35, 0.5, 0.8)] as const;
  const low = b.seat(0, 0.9, 0.2);
  const vibes = b.sway(b.seat(0.05, 0.6, 0.7), 448, 0.12);
  const roads = [F, Bb, Dm, C, F, Eb, Gm, C, FA, Bb, Dm, Eb, Bb, C] as const;
  roads.forEach((c, k) => {
    const t = k * 2 * SLOW;
    c.up.forEach((n, i) => b.hold(held(ctx, n, "string"), [[t - 1 + i * 0.4, 0], [t + 2.5 + i * 0.5, 0.17], [t + 6, 0.13], [t + 9 + i * 0.3, 0]], pad[i % 2]!));
    b.note(upright(ctx, c.bass), t + b.between(0, 0.03), 0.5, low);
    if (b.chance(0.5)) b.note(upright(ctx, c.bass + (c.bass > 40 ? -5 : 7)), t + SLOW * 1.5, 0.3, low);
    // Three to five notes that go up by whatever steps the chord has, at a walk.
    const steps = [...c.up, ...c.up.map((n) => n + 12)];
    let at = t + b.between(0.4, 2.2);
    let i = Math.floor(b.between(1, 4));
    for (let left = Math.floor(b.between(3, 6)); left > 0 && i < steps.length; left--) {
      b.note(celesta(ctx, steps[i]!), at, b.between(0.28, 0.45), bell[left % 2]!);
      at += b.pick([0.5, 0.5, 1, 0.75]);
      i += b.chance(0.75) ? 1 : 2;
    }
  });
  for (const [bar, x, n] of [[3, 0, 69], [3, 0.7, 69], [3, 1.4, 72], [11, 0, 67], [11, 0.7, 67], [11, 1.4, 70], [19, 0, 69], [19, 0.7, 69], [19, 1.4, 77], [25, 0, 72]] as const) b.note(vibe(ctx, n), bar * SLOW + x, 0.5, vibes);
  for (const [pan, parts] of [[-0.7, 5], [0.7, 6]] as const) b.hold(wash(ctx, "air", MAP_SECS / (parts * 2)), [[0, 0.05], [MAP_SECS / 2, 0.08], [MAP_SECS, 0.05]], b.seat(pan, 1, 0));
  b.go();
}

/** The title: the same morning before anybody is awake, and a choir of ships' horns breathing under the tune. */
export const TITLE_SECS = 32 * BAR;
export function title(on: Stage): void {
  const { ctx } = on;
  const b = new Band(on, 71, TITLE_SECS, 0.5, { kind: "hall", wet: 0.62 });
  streetsBand(b, { tune: b.sway(b.seat(0.1, 0.85, 0.7), 480, 0.12), chord: b.sway(b.seat(-0.25, 0.75, 0.7), 400, 0.12), bass: b.seat(0, 0.5, 0.1) }, 32);
  const horns = [b.seat(-0.55, 0.5, 0.75), b.seat(0.55, 0.5, 0.75)] as const;
  [...ROUND_A, ...ROUND_B, ...ROUND_A, ...ROUND_A].forEach((c, bar) => {
    if (bar % 8 === 7 || (bar > 3 && bar < 8)) return;
    const t = bar * BAR;
    [c.bass + 12, c.up[0]! - (c.up[0]! > 57 ? 12 : 0), c.up[1]!].forEach((n, i) => b.hold(held(ctx, n, "brass"), [[t - 0.2, 0], [t + 1.5, 0.3], [t + 2.6, 0.2], [t + BAR + 0.5, 0]], horns[i % 2]!));
  });
  dawn(b, 0.8);
  b.go();
}

/** The gas station: the road's own tune, through one tiny speaker in the ceiling, and a drinks fridge. */
export const gasSecs = (act: 1 | 2 | 3): number => (act === 1 ? 32 * BAR : act === 2 ? FREEWAY_SECS : COAST_SECS);
export function gas(on: Stage, act: 1 | 2 | 3): void {
  const { ctx } = on;
  const secs = gasSecs(act);
  const b = new Band(on, 90 + act, secs, act === 2 ? 0.62 : 0.38, { kind: "tiles", wet: 0.35 });
  const cone = b.ctx.createWaveShaper();
  cone.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2.4 + 0.15) - Math.tanh(0.15));
  const after = b.filter("bandpass", 1150, 0.55, b.filter("highpass", 380, 0.7, b.filter("lowpass", 3000, 0.9, b.gain(0.62, b.out, b.hall))));
  cone.connect(after);
  const into = b.gain(0.8, b.filter("highpass", 260, 0.7, cone));
  const seat = (l: number): Seat => ({ to: b.gain(l, into), loud: new Map() });
  if (act === 1) streetsBand(b, { tune: b.sway(seat(1), 480, 0.12), chord: seat(0.9), bass: seat(0.8) }, 32);
  else (act === 2 ? freewayBand : coastBand)(b, () => b.gain(0.8, into));
  // The fridge hums the B flat below, which is the nearest it can get, and shudders when it stops.
  const fridge = b.seat(-0.45, 0.8, 0.3);
  for (let t = 2; t < secs - 12; t += b.between(21, 34)) {
    const long = b.between(13, 20);
    b.hold(held(ctx, 46, "lamp"), [[t, 0], [t + 0.4, 0.16], [t + long - 0.3, 0.14], [t + long, 0]], fridge);
    b.hold(held(ctx, 34, "lamp"), [[t, 0], [t + 0.5, 0.22], [t + long - 0.2, 0.2], [t + long, 0]], fridge);
    b.note(beat(ctx, "hull"), t + long - 0.05, 0.12, fridge, 1.6);
  }
  b.hold(held(ctx, 82, "lamp"), [[0, 0.012], [secs / 2, 0.016], [secs, 0.012]], b.seat(0.5, 1, 0));
  b.hold(wash(ctx, "air", secs / 12), [[0, 0.05], [secs, 0.05]], b.seat(0, 1, 0.3));
  const door = b.seat(0.6, 0.4, 0.9);
  for (const at of [0.17, 0.58]) for (const [x, n] of [[0, 81], [0.42, 77]] as const) b.note(celesta(ctx, n), at * secs + x, 0.32, door);
  b.go();
}

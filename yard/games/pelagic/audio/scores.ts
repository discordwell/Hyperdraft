// The beds' music, one score a bed, written on the tape (tape.ts) by the build.
//
// It is a place before it is a tune. Under every bed lies the water of its depth: the pressure, which grows as she goes
// down, and what moves in it. The Blue has the last of the sun in it, a reef crackling far above, and a whale calling for
// one that does not answer. The Sparks is black and alive, small lights that ring and are answered. The Bottom is wide
// and nearly empty, a wind through ribs, bones that knock, a chimney breathing somewhere off to one side.
//
// A hunt's bed is the same water with a pulse in it, and it goes round with no end; the hunter is in it as voices of its own,
// one as it begins to hunt and one as it frenzies, and Maren while the turn would be her last. A boss's is his own: Broadbill all speed and blade, Gloves a
// slow waltz that goes round and round her with three quick ones behind it, Auntie Glim a lullaby over an open mouth, Mother Holdfast eight voices that come in one after another and none of them ever lets go,
// Carmine a slow court dance with his pack flashing round it.
//
// All of it stands on D and keeps to D F G A C where a tune can be heard, the notes the sounds of the fight climb by
// (patches.ts), so nothing she does is out of tune with the sea. A calm bed holds its tune back for its first 45 seconds:
// the map comes back every few minutes and starts the bed again, and what is heard so often must be water alone.

import type { Bed, Hunted, Piece, Voice } from "./beds.ts";
import { MEASURE } from "./beds.ts";
import type { Partial1, Place, Tape } from "./tape.ts";

/** The note `st` semitones over the D below middle C. */
const D = (st: number): number => 146.83 * 2 ** (st / 12);
const FIVE = [0, 3, 5, 7, 10] as const;
/** The `i`-th of the five notes over that D, on through the octaves. */
const five = (i: number): number => D(12 * Math.floor(i / 5) + FIVE[((i % 5) + 5) % 5]!);

/** `st`, or the half step over it where D minor has no such note. */
const inKey = (st: number): number => ([1, 4, 6, 9, 11].includes(((st % 12) + 12) % 12) ? st + 1 : st);

const SOFT: readonly Partial1[] = [[1, 1], [2, 0.42], [3, 0.2], [4, 0.1], [5, 0.05]];
const DARK: readonly Partial1[] = [[1, 1], [2, 0.55], [3, 0.3], [4, 0.14]];
const REED: readonly Partial1[] = Array.from({ length: 14 }, (_, k) => [k + 1, 1 / (k + 1)] as const);
const GLASS = [[1, 1, 1], [2.76, 0.3, 0.45], [5.4, 0.1, 0.2]] as const;
const BONE = [[1, 1, 1], [2.32, 0.5, 0.55], [4.25, 0.28, 0.3], [6.6, 0.12, 0.18]] as const;
const DRUM = [[1, 1, 1], [1.52, 0.35, 0.6], [3.6, 0.22, 0.25]] as const;
const BOX = [[1, 1, 1], [2, 0.3, 0.6], [3.01, 0.13, 0.4], [5.2, 0.06, 0.2]] as const;

// ---- what the beds share -------------------------------------------------------------------------------------------------

/** The water of a depth: its weight, two currents that never move together, and how far up the light in it goes. */
function sea(t: Tape, o: { readonly weight: number; readonly current: number; readonly low: number; readonly light?: number }): void {
  // One that goes round gives way to itself.
  const lap = t.rings > 0 ? 2 : 0;
  for (const pan of [-0.85, 0.85]) {
    const w = t.wander(37);
    const c = t.wander(53);
    const g = t.wander(19);
    t.water({ at: 0, dur: t.seconds + lap, amp: o.weight, rise: 0.1 + lap, fall: 0.1 + lap, q: 0.6, centre: () => 88, swell: (s) => 0.55 + 0.45 * w(s), pan, send: 0 });
    t.water({ at: 0, dur: t.seconds + lap, amp: o.current, rise: 0.1 + lap, fall: 0.1 + lap, q: 0.75, centre: (s) => o.low * (0.7 + 1.1 * c(s)), swell: (s) => 0.3 + 0.7 * g(s) ** 1.5, pan, send: 0.25 });
    if (o.light !== undefined) {
      const h = t.wander(11);
      t.water({ at: 0, dur: t.seconds + lap, amp: o.light, rise: 0.1 + lap, fall: 0.1 + lap, q: 0.9, centre: (s) => 1100 + 1500 * h(s), swell: (s) => 0.15 + 0.85 * h(s) ** 2, pan: pan * 0.6, send: 0.3 });
    }
  }
}

/** A held chord: each note two voices a hair apart, one each side, its partials coming and going by themselves. */
function chord(t: Tape, at: number, dur: number, notes: readonly number[], amp: number, o: { readonly partials?: readonly Partial1[]; readonly cut?: number; readonly send?: number; readonly rise?: number } = {}): void {
  for (const st of notes)
    for (const [pan, cents] of [[-0.55, -3.5], [0.55, 3.5]] as const) {
      const f = D(st) * 2 ** ((cents + t.between(-1, 1)) / 1200);
      const cut = o.cut;
      t.tone({ at: at + t.between(0, dur * 0.06), dur, amp: (amp * 0.6) / Math.sqrt(1 + Math.max(0, st) / 12), f, rise: dur * (o.rise ?? 0.42), fall: dur * 0.48, partials: o.partials ?? SOFT, alive: 0.6, pan, send: o.send ?? 0.5, dry: 0.7, ...(cut === undefined ? {} : { cut: (u: number) => cut * (0.6 + 0.8 * Math.sin(Math.PI * u)) }) });
    }
}

/**
 * What was already sounding as a bed begins, and dies away under what comes: so the page before gives way to music and not
 * to a few seconds of bare water. A boss's bed has none, whose quiet is meant.
 */
const already = (t: Tape, notes: readonly number[], amp: number, partials: readonly Partial1[] = SOFT): void => chord(t, -8, 18, notes, amp, { rise: 0.38, partials });

/** A great animal, far off: a breath whose pitch goes through `path` ([part of the breath, semitones over D]), heard by its echo. */
function call(t: Tape, at: number, dur: number, path: readonly (readonly [number, number])[], amp: number, o: { readonly partials?: readonly Partial1[]; readonly dry?: number; readonly pan?: number } = {}): void {
  // Each stretch of the path is its own glide, laid over the next so the breath is one.
  for (let i = 0; i < path.length - 1; i++) {
    const [a, from] = path[i]!;
    const [b, to] = path[i + 1]!;
    const lap = 0.05 * dur;
    const span = (b - a) * dur + 2 * lap;
    t.tone({ at: at + a * dur - lap, dur: span, amp: amp * (i === 0 ? 0.8 : 1), f: D(from), to: D(to), rise: i === 0 ? span * 0.5 : 2 * lap, fall: i === path.length - 2 ? span * 0.7 : 2 * lap, partials: o.partials ?? [[1, 1], [2, 0.5], [3, 0.28], [4, 0.1]], sway: { rate: 4.6, cents: 14 }, pan: o.pan ?? 0, dry: o.dry ?? 0.05, send: 1 });
  }
}

/** Bubbles let go somewhere: a few drops going up. */
function bubbles(t: Tape, at: number, n: number, from: number, amp: number, pan: number): void {
  for (let i = 0; i < n; i++) t.struck({ at: at + i * t.between(0.05, 0.16), amp: amp * t.between(0.4, 1) * (1 - (0.5 * i) / n), f: from * (1 + (1.1 * i) / n) * t.between(0.9, 1.12), ring: t.between(0.05, 0.1), partials: [[1, 1, 1], [2.02, 0.2, 0.5]], bend: 1.35, pan: pan + t.between(-0.12, 0.12), send: 0.7 });
}

/** A low beat, its weight and the body a small speaker plays. */
function beat(t: Tape, at: number, f: number, amp: number, pan = 0, send = 0.25): void {
  t.struck({ at, amp, f, ring: 0.42, partials: DRUM, bend: 0.62, soft: 0.004, pan, send });
  t.struck({ at, amp: amp * 0.5, f: Math.max(150, f * 2.7), ring: 0.2, partials: [[1, 1, 1]], bend: 0.7, soft: 0.004, pan, send });
}

/** A heart: two beats, the second the softer. */
function heart(t: Tape, at: number, amp: number, gap = 0.26): void {
  beat(t, at, 58, amp);
  beat(t, at + gap, 52, amp * 0.6);
}

/** A plucked low string under water. */
function pluck(t: Tape, at: number, f: number, amp: number, o: Place & { readonly ring?: number } = {}): void {
  t.struck({ at, amp, f, ring: o.ring ?? 0.7, partials: [[1, 1, 1], [2, 0.6, 0.6], [3, 0.36, 0.4], [4, 0.16, 0.25], [5.02, 0.08, 0.15]], soft: 0.005, pan: o.pan ?? 0, send: o.send ?? 0.4, dry: o.dry ?? 1 });
}

/** Wind through ribs: the current finding a note in a bone. */
function rib(t: Tape, at: number, dur: number, f: number, amp: number, pan: number): void {
  const w = t.wander(3.1);
  t.water({ at, dur, amp, rise: dur * 0.45, fall: dur * 0.5, q: 42, centre: () => f, swell: (s) => 0.45 + 0.55 * w(s), pan, dry: 0.35, send: 0.9 });
  t.water({ at, dur, amp: amp * 0.3, rise: dur * 0.5, fall: dur * 0.45, q: 30, centre: () => f * 2.01, swell: (s) => 0.3 + 0.7 * w(s + 1.3), pan, dry: 0.2, send: 0.8 });
}

/** The lights of the Sparks: one rings, and somewhere else another answers. */
function spark(t: Tape, at: number, amp: number, high = 10): void {
  const i = high + Math.floor(t.rng() * 7);
  const pan = t.between(-0.9, 0.9);
  t.struck({ at, amp, f: five(i), ring: t.between(1, 2.2), partials: GLASS, soft: 0.006, pan, dry: 0.45, send: 0.8 });
  if (t.rng() < 0.7) t.struck({ at: at + t.between(0.45, 1.3), amp: amp * 0.6, f: five(i + t.pick([-2, -1, 1, 2, 3])), ring: t.between(1, 2.4), partials: GLASS, soft: 0.01, pan: -pan, dry: 0.25, send: 0.9 });
}

/** Colours running down a comb jelly: a quick quiet ripple of glass, crossing. */
function ripple(t: Tape, at: number, amp: number): void {
  const n = 11 + Math.floor(t.rng() * 7);
  const first = 9 + Math.floor(t.rng() * 4);
  const side = t.rng() < 0.5 ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    t.struck({ at: at + 1.5 * u + t.between(0, 0.02), amp: amp * Math.sin(Math.PI * (0.1 + 0.8 * u)), f: five(first + Math.round(7 * Math.sin(Math.PI * u))), ring: 0.9, partials: GLASS, soft: 0.004, pan: side * (1.7 * u - 0.85), dry: 0.4, send: 0.7 });
  }
}

/** Every `gap` seconds or so from `from` to `to`, at no even pace. */
function nowAndThen(t: Tape, from: number, to: number, gap: readonly [number, number], then: (at: number) => void): void {
  for (let at = from + t.between(0, gap[0]); at < to; at += t.between(gap[0], gap[1])) then(at);
}

// ---- Act 1, The Blue -----------------------------------------------------------------------------------------------------

/** The reef far up: shrimp snapping, thousands of them, each a click. */
function crackle(t: Tape, rate: number, amp: number, until: number): void {
  const w = t.wander(16);
  for (let at = 0.2; at < until; at += -Math.log(1 - t.rng()) / (rate * (0.35 + w(at)))) t.struck({ at, amp: amp * 10 ** (-1.3 * t.rng()) * (1 - 0.6 * (at / until)), f: t.between(2300, 5600), ring: t.between(0.004, 0.012), partials: [[1, 1, 1], [1.7, 0.6, 0.7]], soft: 0.0004, pan: t.between(-1, 1), dry: 0.5, send: 0.35 });
}

/** The sun, what is left of it: a high soft chord with a shimmer in it. */
function glint(t: Tape, at: number, amp: number): void {
  const i = 13 + Math.floor(t.rng() * 6);
  const dur = t.between(5, 9);
  for (const k of [0, 2, 4]) t.tone({ at: at + k * 0.3, dur, amp: amp * (1 - k * 0.15), f: five(i + k), rise: dur * 0.4, fall: dur * 0.5, partials: [[1, 1], [2, 0.12]], shake: { rate: t.between(2.5, 6), depth: 0.6 }, pan: t.between(-0.8, 0.8), dry: 0.4, send: 0.7 });
}

function blue(t: Tape): void {
  sea(t, { weight: 0.0179, current: 0.0127, low: 330, light: 0.0042 });
  crackle(t, 13, 0.09, t.seconds);
  const chords: readonly (readonly number[])[] = [[-12, -5, 0, 7], [-12, -5, 0, 10, 14], [-16, -9, -5, 0, 7], [-9, -2, 3, 7, 14], [-19, -7, 0, 8, 7], [-12, -5, 3, 14], [-16, -9, 3, 10], [-14, -7, 0, 5, 14], [-12, -5, 0, 7, 14]];
  const each = (t.seconds - 8) / chords.length;
  for (const [i, c] of chords.entries()) chord(t, i * each - 2, each * 1.75, c, 0.018 + (i > 1 ? 0.004 : 0));
  nowAndThen(t, 5, t.seconds - 8, [9, 17], (at) => bubbles(t, at, 3 + Math.floor(t.rng() * 6), t.between(420, 900), 0.034, t.between(-0.8, 0.8)));
  nowAndThen(t, 46, t.seconds - 12, [6, 12], (at) => glint(t, at, 0.012));
  // One whale calls, twice, and waits. Nothing answers.
  for (const [at, amp] of [[58, 0.02], [126, 0.018]] as const) {
    call(t, at, 5.2, [[0, 0], [0.35, 10], [0.62, 7], [1, -5]], amp, { pan: -0.5 });
    call(t, at + 7.5, 4, [[0, 7], [0.4, 12], [1, 3]], amp * 0.8, { pan: -0.4 });
  }
  already(t, [-12, -5, 0, 7], 0.02);
}

function blueFight(t: Tape): void {
  sea(t, { weight: 0.015, current: 0.0097, low: 270, light: 0.0018 });
  crackle(t, 5, 0.03, t.seconds);
  const { at: first, bar } = MEASURE["blue-fight"];
  const beat1 = bar / 4;
  const bars = Math.round(t.seconds / bar);
  const roots = [0, 0, -4, -2, 0, 0, 3, 1];
  const figures: readonly (readonly (number | null)[])[] = [[0, null, 7, 10, null, 7, 12, null], [0, null, 7, null, 10, null, 5, 7], [0, 7, null, 10, null, 12, null, 7], [0, null, null, 7, 10, null, 7, null]];
  for (let b = 0; b < bars; b++) {
    const at = first + b * bar;
    const root = roots[Math.floor(b / 4) % roots.length]!;
    // How much is awake: it opens thin, fills, falls back to the pulse alone, and fills further.
    const on = b < 4 ? 0 : b < 16 ? 1 : b < 20 ? 0.3 : 1.25;
    heart(t, at, 0.1 + 0.02 * on);
    if (b >= 20 || b % 4 === 3) heart(t, at + 2 * beat1, 0.07);
    const fig = figures[(b + Math.floor(b / 7)) % figures.length]!;
    if (on > 0.5) for (const [i, st] of fig.entries()) if (st !== null && t.rng() > 0.16) pluck(t, at + i * (beat1 / 2) + t.between(-0.008, 0.008), D(root === 1 ? st + 1 : inKey(root + st)), 0.05 * on * (i === 0 ? 1.25 : t.between(0.7, 1)), { pan: i % 2 === 0 ? -0.3 : 0.35 });
    // A stroke of something big, every other bar: the water shoved past.
    if (b % 2 === 1) t.water({ at: at + 2.6 * beat1, dur: bar * 0.55, amp: 0.02, rise: bar * 0.36, fall: bar * 0.16, q: 1, centre: (s) => 230 + 260 * s, pan: b % 4 === 1 ? -0.7 : 0.7, send: 0.5 });
    if (b % 4 === 0) chord(t, at, bar * 5, root === 1 ? [-11, 1, 7] : [root - 12, root - 5, root + 3], 0.022, { partials: DARK, rise: 0.3 });
  }
  // Two notes a step apart, leaning on each other.
  for (const [at, dur] of [[30, 16], [62, 14], [88, 20], [116, 20]] as const) for (const st of [12, 13]) t.tone({ at, dur, amp: 0.012, f: D(st), rise: dur * 0.6, fall: dur * 0.3, partials: SOFT, shake: { rate: 7.3, depth: 0.55 }, pan: st === 12 ? -0.5 : 0.5, send: 0.6, dry: 0.5 });
  already(t, [-12, -5, 3], 0.022, DARK);
}

function broadbill(t: Tape): void {
  sea(t, { weight: 0.0123, current: 0.0091, low: 380, light: 0.0032 });
  const { at: first, bar } = MEASURE.broadbill;
  const eighth = bar / 6;
  const bars = Math.round(t.seconds / bar);
  const roots = [0, 0, -4, -2, 0, 3, 5, -5];
  for (let b = 0; b < bars; b++) {
    const at = first + b * bar;
    const root = roots[Math.floor(b / 4) % roots.length]!;
    const part = Math.floor(b / 16);
    const level = [0.55, 0.9, 1, 0, 0.85, 1.1, 0.9][part] ?? 0.7;
    // The run: he never stops swimming, so it never quite rests, but it breathes.
    if (level > 0) for (let i = 0; i < 6; i++) if (i % 3 === 0 || t.rng() > 0.14) pluck(t, at + i * eighth, D(inKey(root + [0, 12, 7, 0, 10, 7][(i + (b % 2) * 2) % 6]!) - (i % 3 === 0 ? 12 : 0)), 0.05 * level * (i % 3 === 0 ? 1.35 : t.between(0.6, 0.95)), { ring: 0.34, pan: -0.5 + (i / 5) * 1, send: 0.28 });
    if (part !== 0) {
      beat(t, at, 76, 0.085);
      if (b % 2 === 1) beat(t, at + 3 * eighth, 96, 0.055, 0.3);
      if (b % 4 === 3) for (const k of [4, 5]) beat(t, at + k * eighth, 112, 0.045, -0.3);
    } else if (b % 2 === 0) beat(t, at, 70, 0.06);
    if (b % 4 === 0) chord(t, at, bar * 5.5, [root - 12, root - 5, root, root + 7], 0.017, { partials: DARK, rise: 0.25 });
    // The bill goes past: a thin edge of water from one side to the other.
    if (b % 8 === 6 || (part >= 4 && b % 16 === 2)) blade(t, at + eighth * 2, b % 16 < 8 ? 1 : -1, 0.024);
  }
}

/** Something heavy goes round her once in `dur`: past in front from left to right, near and bright, and back behind her, dull. */
function round(t: Tape, at: number, dur: number, amp: number): void {
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    const near = 0.5 + 0.5 * Math.sin(a);
    t.water({ at: at + (i / n) * dur, dur: (dur / n) * 2.1, amp: amp * (0.25 + 0.75 * near), rise: dur / n, fall: dur / n, q: 1.1, centre: () => 210 + 420 * near ** 2, pan: -0.95 * Math.cos(a), dry: 0.3 + 0.7 * near, send: 0.7 - 0.4 * near });
  }
}

function gloves(t: Tape): void {
  sea(t, { weight: 0.0138, current: 0.0098, low: 290, light: 0.0022 });
  const { at: first, bar } = MEASURE.gloves;
  const beat1 = bar / 3;
  const B = (n: number): number => first + n * bar;
  const bars = Math.round(t.seconds / bar);
  /** Where there is blood in the water, and where they have done with it. */
  const [red, done] = [36, 56];
  const roots = [0, 0, -4, -4, -2, -2, 0, 0, 3, 3, -4, -4, -7, -5, 0, 0];
  // His tune, in good manners: up to a note, a small bow over it, and down. Eight bars of it, [semitones over D, beats].
  const tune: readonly (readonly [number, number])[] = [[0, 2], [3, 1], [7, 2], [5, 1], [8, 2], [7, 1], [3, 3], [5, 2], [7, 1], [10, 2], [7, 1], [5, 2], [1, 1], [0, 3]];
  const plays = (from: number, amp: number, o: { readonly up?: number; readonly near: number; readonly pan: number; readonly till?: number }): void => {
    let at = B(from);
    for (const [i, [st, beats]] of tune.entries()) {
      if (i >= (o.till ?? tune.length)) return;
      const dur = beats * beat1;
      const f = D(st + (o.up ?? 0));
      // Reeds, the odd partials alone: a hollow, courteous voice. A small grace from under each long note.
      t.tone({ at: at - 0.03, dur: dur + 0.24, amp, f: beats > 1 ? f * 2 ** (-1 / 12) : f, to: f, rise: 0.09, fall: 0.3, partials: [[1, 1], [3, 0.42], [5, 0.2], [7, 0.09]], cut: () => 500 + 900 * o.near, sway: { rate: 4.8, cents: 9 }, pan: o.pan, dry: 0.25 + 0.6 * o.near, send: 0.75 - 0.3 * o.near });
      at += dur;
    }
  };
  // Three times round, each time nearer; in the red it is too near, and at the end it is one a long way down.
  plays(4, 0.019, { near: 0.15, pan: -0.55 });
  plays(14, 0.022, { near: 0.5, pan: 0.45 });
  plays(26, 0.026, { near: 0.9, pan: -0.1 });
  plays(red + 4, 0.024, { near: 1, pan: -0.25 });
  plays(red + 4, 0.016, { near: 1, pan: 0.4, up: 13 });
  plays(red + 12, 0.026, { near: 1, pan: 0, up: 12 });
  plays(done + 1, 0.024, { near: 0.1, pan: 0.3, up: -12, till: 7 });
  // The three behind him, each a quick figure of its own that turns on itself. One more has come each time he is round.
  const pack = [{ from: 8, notes: [12, 15, 14], side: -0.75, off: 0.5 }, { from: 18, notes: [15, 19, 17], side: 0.8, off: 1.5 }, { from: 28, notes: [19, 22, 20], side: 0.15, off: 2.5 }] as const;
  const flick = (at: number, notes: readonly number[], amp: number, side: number, quick: number): void => {
    for (const [i, st] of notes.entries()) t.struck({ at: at + i * quick, amp: amp * [0.75, 1, 0.8][i % 3]!, f: D(st), ring: 0.16, partials: [[1, 1, 1], [2.02, 0.4, 0.5], [3.1, 0.18, 0.3]], bend: i % 3 === 2 ? 0.94 : 1.03, soft: 0.002, pan: side * (0.6 + 0.2 * i), send: 0.4 });
  };
  for (let b = 0; b < bars; b++) {
    const at = B(b);
    const root = roots[b % roots.length]!;
    const mad = b >= red && b < done;
    const over = b >= done;
    if (b >= 1 && !over) {
      // One, two, three: a low step of his, and two light ones after it.
      pluck(t, at, D(root - 12), mad ? 0.092 : 0.078, { ring: 0.95, pan: -0.1 });
      for (const k of [1, 2]) for (const st of [7, 12]) pluck(t, at + k * beat1 + t.between(-0.006, 0.006), D(inKey(root + st)), (mad ? 0.032 : 0.026) * (k === 1 ? 1 : 0.8), { ring: 0.3, pan: k === 1 ? 0.4 : -0.4 });
    }
    // He begins again: one low step to a bar, and nothing on it yet.
    if (b >= done + 4) pluck(t, at, D(root - 12), 0.06, { ring: 0.95, pan: -0.1 });
    if (b % 4 === 0) round(t, at, bar * 4, mad ? 0.03 : over ? 0.014 : 0.014 + 0.0004 * b);
    if (b % 4 === 0) chord(t, at, bar * 5.2, over ? [-12, -5] : mad ? [root - 12, root - 5, root + 1] : [root - 12, root - 5, root + 3], over ? 0.014 : 0.018, { partials: DARK, rise: 0.3 });
    if (!mad) {
      if (b % 2 === 0) heart(t, at, 0.085);
      if (!over) for (const [k, p] of pack.entries()) if (b >= p.from && (b + k) % 2 === 0) flick(at + p.off * beat1, p.notes, 0.024, p.side, beat1 / 6);
      continue;
    }
    // Blood: the same waltz with everything in it at once. A heart on every step, the three all the time and never together,
    // and teeth that shut on one side and on the other.
    heart(t, at, 0.13, 0.2);
    for (const k of [1, 2]) beat(t, at + k * beat1, 84, 0.07, k === 1 ? 0.35 : -0.35);
    for (const p of pack) for (const k of [0, 1, 2]) if (t.rng() < 0.55 + 0.02 * (b - red)) flick(at + (k + (p.off % 1) * 0.66) * beat1, k % 2 === 0 ? p.notes : [...p.notes].reverse(), 0.026, k === 1 ? -p.side : p.side, beat1 / 7);
    for (const k of [0, 1.5]) if ((b + k * 2) % 2 === 0 || b > red + 11) {
      const side = t.between(-0.8, 0.8);
      t.water({ at: at + k * beat1 + 0.28, dur: 0.3, amp: 0.03, rise: 0.2, fall: 0.08, q: 1.3, centre: (s) => 500 + 5200 * s, pan: side, send: 0.3 });
      for (const [i, f] of [610, 760, 540, 830].entries()) t.struck({ at: at + k * beat1 + 0.55 + i * 0.019, amp: 0.034 * (1 - 0.13 * i), f, ring: 0.05, partials: BONE, soft: 0.0008, pan: side, send: 0.35 });
    }
  }
  // It turns in one bar, and it is over in one breath: the water shut on him.
  t.water({ at: B(red) - 1.9, dur: 3.6, amp: 0.05, rise: 1.8, fall: 1.7, q: 0.8, centre: (s) => 180 + 1100 * Math.sin((Math.PI * Math.min(s, 3.4)) / 3.4), pan: 0, send: 0.6 });
  t.water({ at: B(done) - 0.5, dur: 8, amp: 0.034, rise: 0.5, fall: 7.2, q: 0.8, centre: (s) => 1200 - 125 * s, pan: 0, send: 0.7 });
  bubbles(t, B(done) + 0.4, 18, 280, 0.05, 0.1);
}

/** A blade through water, from one side to the other, and the ring it leaves. */
function blade(t: Tape, at: number, side: number, amp: number): void {
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    t.water({ at: at + u * 0.75, dur: 0.42, amp: amp * Math.sin(Math.PI * (0.12 + 0.76 * u)), rise: 0.18, fall: 0.22, q: 7, centre: () => 900 + 2300 * Math.sin(Math.PI * (0.1 + 0.7 * u)), pan: side * (2 * u - 1), send: 0.5 });
  }
  t.tone({ at: at + 0.35, dur: 2.6, amp: amp * 0.13, f: D(36), to: D(37), rise: 0.3, fall: 2.1, partials: [[1, 1], [2.76, 0.2]], pan: side * 0.6, dry: 0.3, send: 1 });
}

// ---- Act 2, The Sparks -----------------------------------------------------------------------------------------------------

/** The dark holding one low fifth that is never still. */
function drone(t: Tape, amp: number, notes: readonly number[] = [-12, -5]): void {
  const each = 34;
  for (let at = -4; at < t.seconds; at += each * 0.62) for (const st of notes) for (const [pan, cents] of [[-0.6, -5], [0.6, 6]] as const) t.tone({ at, dur: each, amp: amp * (st === notes[0] ? 1 : 0.7), f: D(st) * 2 ** (cents / 1200), rise: each * 0.4, fall: each * 0.42, partials: DARK, alive: 0.8, pan, send: 0.35 });
}

function sparks(t: Tape): void {
  sea(t, { weight: 0.0236, current: 0.0097, low: 215 });
  drone(t, 0.017);
  const pairs: readonly (readonly number[])[] = [[0, 7], [3, 10], [-4, 3, 13], [-2, 5, 12], [0, 6, 10], [-5, 3, 7], [0, 7, 14]];
  const each = (t.seconds - 24) / pairs.length;
  for (const [i, c] of pairs.entries()) chord(t, 16 + i * each, each * 1.35, c, 0.014, { cut: 900, send: 0.7 });
  // The lights: a few at first, and later whole slopes of them.
  nowAndThen(t, 7, 46, [4.5, 9], (at) => spark(t, at, 0.024, 11));
  nowAndThen(t, 46, 92, [1.6, 4.6], (at) => spark(t, at, 0.036));
  nowAndThen(t, 92, 112, [5, 9], (at) => spark(t, at, 0.026, 8));
  nowAndThen(t, 112, t.seconds - 10, [1.3, 4], (at) => spark(t, at, 0.036));
  for (const at of [51, 71, 88, 117, 131, 149]) ripple(t, at + t.between(-1.5, 1.5), 0.018);
  // Under them something very large turns over.
  for (const [at, pan] of [[62, 0.7], [104, -0.6], [140, 0.2]] as const) call(t, at, 6.5, [[0, -17], [0.4, -12], [1, -22]], 0.024, { partials: REED.slice(0, 7), pan });
  already(t, [-12, -5, 0], 0.02);
}

function sparksFight(t: Tape): void {
  sea(t, { weight: 0.0205, current: 0.0091, low: 200 });
  drone(t, 0.014, [-12, -5, 1]);
  const { at: first, bar } = MEASURE["sparks-fight"];
  const eighth = bar / 10;
  const bars = Math.round(t.seconds / bar);
  const lines: readonly (readonly number[])[] = [[5, 8, 7, 6], [5, 8, 9, 7], [5, 7, 6, 8], [6, 9, 8, 7]];
  for (let b = 0; b < bars; b++) {
    const at = first + b * bar;
    const hush = b % 12 >= 10;
    beat(t, at, 54, 0.15);
    beat(t, at + 5 * eighth, 58, 0.1);
    if (b % 2 === 1) beat(t, at + 8 * eighth, 64, 0.05);
    // Five beats, felt as three, two, three, two: it never lands where it is waited for.
    if (!hush && b >= 2) {
      const line = lines[Math.floor(b / 2) % lines.length]!;
      for (const [k, pos] of [0, 3, 5, 8].entries()) {
        t.struck({ at: at + pos * eighth, amp: 0.052 * (k === 0 ? 1.2 : 0.9), f: five(line[k]!), ring: 0.55, partials: GLASS, soft: 0.004, pan: k % 2 === 0 ? -0.45 : 0.45, send: 0.45 });
        if (b % 12 >= 6) t.struck({ at: at + (pos + 1) * eighth, amp: 0.0192, f: five(line[(k + 1) % 4]! + 5), ring: 0.35, partials: GLASS, soft: 0.004, pan: k % 2 === 0 ? 0.6 : -0.6, send: 0.5 });
      }
      for (let i = 0; i < 10; i++) if (t.rng() < 0.3) t.struck({ at: at + i * eighth, amp: 0.012 * t.between(0.4, 1), f: five(17 + Math.floor(t.rng() * 5)), ring: 0.16, partials: GLASS, pan: t.between(-0.9, 0.9), send: 0.5 });
    }
    if (hush && b % 12 === 10) ripple(t, at + eighth * 4, 0.012);
  }
  // Voices that slide against each other and will not settle.
  for (let at = 14; at < t.seconds - 16; at += 21) for (const [st, to] of [[12, 13], [15, 13], [19, 20]] as const) t.tone({ at: at + t.between(0, 2), dur: 15, amp: 0.0085, f: D(st), to: D(to), rise: 7, fall: 6, partials: SOFT, sway: { rate: 0.23, cents: 22 }, pan: t.between(-0.7, 0.7), dry: 0.4, send: 0.8 });
  already(t, [-12, -5, 1], 0.018, DARK);
}

function glim(t: Tape): void {
  sea(t, { weight: 0.0221, current: 0.0075, low: 190 });
  const { at: first, bar } = MEASURE.glim;
  const beat1 = bar / 3;
  // Her song, in the bright key that shares its notes with the dark one: [semitones over D, beats]. Its B is a step too high.
  const song: readonly (readonly [number, number])[] = [[19, 2], [22, 1], [24, 2], [22, 1], [19, 1], [17, 1], [15, 1], [17, 3], [19, 2], [22, 1], [27, 2], [24, 1], [22, 1], [21, 1], [17, 1], [15, 3]];
  const sing = (at0: number, amp: number, o: { readonly slow?: number; readonly sour?: number } = {}): void => {
    let at = at0;
    for (const [i, [st, beats]] of song.entries()) {
      const last = i === 7 || i === 15;
      t.struck({ at: at + t.between(0, 0.03), amp: amp * (last ? 0.85 : 1), f: D(st - (last ? (o.sour ?? 0) : 0)), ring: 1.7, partials: BOX, soft: 0.004, bend: last ? 0.985 : 0.998, pan: 0.15, dry: 0.7, send: 0.55 });
      at += beats * beat1 * (o.slow ?? 1);
    }
  };
  const B = (n: number): number => first + n * bar;
  sing(B(3), 0.054);
  sing(B(15), 0.06);
  sing(B(27), 0.054, { sour: 1 });
  sing(B(43), 0.056, { slow: 1.06, sour: 1 });
  // Her light: a warm chord that sways, always there, and once it goes out.
  for (const [at, dur] of [[0, 34], [24, 36], [52, 32], [100, 34], [124, 32]] as const) for (const [st, a] of [[3, 1], [7, 0.8], [10, 0.7], [15, 0.4]] as const) t.tone({ at, dur, amp: 0.0102 * a, f: D(st), rise: dur * 0.35, fall: dur * 0.4, partials: SOFT, shake: { rate: 0.21, depth: 0.5 }, alive: 0.4, pan: 0.2 * (st % 2 === 0 ? 1 : -1), send: 0.5 });
  // The mouth round it, breathing in and out, a breath every four bars.
  for (let b = 0; b * bar < t.seconds; b += 4) {
    const near = b >= 28 && b < 42 ? 1.5 : 1;
    t.water({ at: B(b), dur: 4.6, amp: 0.028 * near, rise: 3.6, fall: 0.9, q: 1.6, centre: (s) => 170 + 75 * s, pan: -0.35, send: 0.5 });
    t.water({ at: B(b) + 5, dur: 5, amp: 0.024 * near, rise: 0.9, fall: 3.9, q: 1.3, centre: (s) => 470 - 66 * s, pan: 0.35, send: 0.5 });
    for (const st of [-24, -23]) t.tone({ at: B(b) + 4.2, dur: 6.2, amp: 0.018 * near, f: D(st), rise: 1.6, fall: 4, partials: REED, cut: (u) => 130 + 330 * Math.sin(Math.PI * u), pan: st === -24 ? -0.3 : 0.3, send: 0.35 });
    heart(t, B(b), 0.13, 0.3);
    heart(t, B(b + 2), 0.13, 0.3);
  }
  // Teeth, when she has finished a verse.
  for (const n of [11, 23, 35, 38, 51]) for (let i = 0; i < 8; i++) t.struck({ at: B(n) + 0.4 + i * t.between(0.05, 0.13), amp: 0.06 * t.between(0.4, 1), f: t.between(1100, 2100), ring: 0.05, partials: BONE, soft: 0.0008, pan: t.between(-0.7, 0.7), send: 0.6 });
  // The dance under it, from the second verse on: one low, two light.
  for (let n = 13; n < 53; n++) {
    if (n >= 36 && n < 41) continue;
    const root = [0, 0, -4, -2, 0, -5, -2, 0][n % 8]!;
    pluck(t, B(n), D(root - 12), 0.06, { ring: 0.8, pan: -0.25 });
    for (const k of [1, 2]) for (const st of [7, 12]) pluck(t, B(n) + k * beat1, D(root + st), 0.024, { ring: 0.3, pan: 0.3 });
  }
  // The light is out, and what is left is the dark leaning in.
  for (const st of [0, 1, 6]) t.tone({ at: B(33), dur: 26, amp: 0.017, f: D(st), rise: 14, fall: 9, partials: REED, cut: (u) => 300 + 900 * u, shake: { rate: 6.1, depth: 0.5 }, pan: st === 0 ? -0.5 : st === 1 ? 0.5 : 0, send: 0.6 });
}

function holdfast(t: Tape): void {
  sea(t, { weight: 0.0235, current: 0.0068, low: 180 });
  const { at: first, bar } = MEASURE.holdfast;
  const beat1 = bar / 4;
  const B = (n: number): number => first + n * bar;
  const bars = Math.round(t.seconds / bar);
  /** Where her arms are all round, she squeezes, and where she has let go of all but one. */
  const [shut, open] = [22, 31];
  // Eight arms, a voice each. One more comes in every few bars from a step below its note, and stays: what stands at the
  // end is all of them at once, two of them rubbing. Each is a little to one side of the last, so they come from all round.
  const arms = [[-12, 0], [-5, 2], [0, 5], [3, 8], [7, 11], [8, 15], [12, 18], [13, 21]] as const;
  for (const [i, [st, from]] of arms.entries()) {
    const pan = 0.85 * Math.sin(i * 2.4);
    // A breath of six bars, laid over the next by two, so no voice is heard to stop.
    for (let b = from; b < (i === 0 ? bars : open); b += 4) {
      const last = b + 4 >= (i === 0 ? bars : open);
      const near = b >= shut && b < open ? 1.45 : 1;
      t.tone({ at: B(b), dur: bar * (last ? 4.4 : 6), amp: 0.0135 * near * (st > 6 ? 0.62 : 1), f: D(b === from ? st - 1 : st), to: D(st), rise: bar * 1.9, fall: bar * 2, partials: REED.slice(0, 10), cut: (u) => (230 + 26 * i) * near + 260 * near * Math.sin(Math.PI * u), sway: { rate: 3.1 + 0.23 * i, cents: 7 }, alive: 0.5, pan, send: 0.55 });
    }
    // It takes hold sucker after sucker, up from the deep of it to its note.
    for (let k = 0; k < 9; k++) t.struck({ at: B(from) - 0.75 + 0.6 * (k / 9) ** 0.8, amp: 0.03 * (0.5 + k / 14), f: D(st + 12) * (0.62 + 0.38 * (k / 8)), ring: 0.09, partials: [[1, 1, 1], [2.02, 0.25, 0.5]], bend: 0.72, soft: 0.001, pan: pan * (0.3 + 0.7 * (k / 8)), send: 0.45 });
  }
  // What she croons to whom she holds: it rocks between two notes, and each time it ends on the one she will not leave.
  const croon: readonly (readonly [number, number])[] = [[12, 1.5], [15, 0.5], [12, 1.5], [10, 0.5], [12, 1.5], [15, 0.5], [17, 2], [15, 1.5], [12, 0.5], [10, 1.5], [7, 0.5], [12, 4]];
  for (const [n, amp, slow] of [[4, 0.021, 1], [12, 0.024, 1], [34, 0.021, 1.08]] as const) {
    let at = B(n);
    for (const [i, [st, beats]] of croon.entries()) {
      const dur = beats * beat1 * slow;
      const from = croon[Math.max(0, i - 1)]![0];
      // It slides from note to note: she never lifts off one before she has the next.
      t.tone({ at: at - 0.12, dur: dur + 0.42, amp, f: D(from + (st - from) * 0.55), to: D(st), rise: 0.24, fall: 0.4, partials: DARK, cut: () => 950, sway: { rate: 4.3, cents: 13 }, pan: -0.12, dry: 0.75, send: 0.6 });
      at += dur;
    }
  }
  // The yellow light in her arms: a warm bell, now and then, until she lets it go.
  for (const [i, n] of [1, 7, 10, 17, 20].entries()) for (const [k, st] of [15, 22, 24].entries()) t.struck({ at: B(n) + k * beat1 * 0.75, amp: 0.034 * (1 - 0.18 * k), f: D(st + (i === 4 ? 2 : 0)), ring: 2.6, partials: BOX, soft: 0.006, pan: 0.35 - 0.2 * k, dry: 0.6, send: 0.75 });
  for (let b = 0; b < bars; b++) {
    const tight = b >= shut && b < open;
    const at = B(b);
    // The rock of it, one low and one light, as one rocks a child; it leans in the second time round.
    if (b >= 1 && !tight) {
      pluck(t, at, D([-12, -12, -17, -14][b % 4]!), 0.082, { ring: 1.1, pan: -0.2 });
      pluck(t, at + 1.5 * beat1, D([-5, -5, -9, -7][b % 4]!), 0.045, { ring: 0.7, pan: 0.2 });
      pluck(t, at + 2 * beat1, D([0, 3, -5, -2][b % 4]!), 0.058, { ring: 0.8, pan: 0.05 });
      if (b >= 11) pluck(t, at + 3.5 * beat1, D([-5, 0, -9, -7][b % 4]!), 0.04, { ring: 0.5, pan: 0.3 });
    }
    // Hers is a slow heart, and under it his, small and quick, who is in one of her arms.
    heart(t, at, tight ? 0.21 : 0.13, 0.34);
    if (tight) {
      heart(t, at + 2 * beat1, 0.17, 0.3);
      // All of them at once: a pull on every beat, and what it pulls on creaks.
      for (let k = 0; k < 4; k++) t.water({ at: at + k * beat1 - 0.3, dur: 0.6, amp: 0.03 * (0.7 + 0.05 * (b - shut)), rise: 0.42, fall: 0.17, q: 1.3, centre: (s) => 260 + 900 * s, pan: k % 2 === 0 ? -0.6 : 0.6, send: 0.35 });
      if (b % 2 === 0) groan(t, at + beat1, 0.034 + 0.002 * (b - shut), b % 4 === 0 ? 0.5 : -0.5);
    } else if (b >= 2 && b < shut) for (let k = 0; k < 8; k++) if (k % 4 !== 3) t.struck({ at: at + k * beat1 * 0.5, amp: 0.013, f: 330 * (k % 2 === 0 ? 1 : 0.86), ring: 0.05, partials: DRUM, soft: 0.002, pan: 0.6, send: 0.4 });
  }
  // They open, and it all goes out of the water but the one she keeps.
  t.water({ at: B(open) - 0.4, dur: 7, amp: 0.034, rise: 0.5, fall: 6.2, q: 0.8, centre: (s) => 1500 - 170 * s, pan: 0, send: 0.7 });
  bubbles(t, B(open) + 0.2, 16, 300, 0.05, 0.1);
}

// ---- Act 3, The Bottom ---------------------------------------------------------------------------------------------------------

/** Bones knocking, some way off: one, or a few falling against each other. */
function bones(t: Tape, at: number, amp: number, pan: number): void {
  const n = t.pick([1, 1, 2, 3, 4]);
  let when = at;
  for (let i = 0; i < n; i++) {
    t.struck({ at: when, amp: amp * (1 - i * 0.18), f: D(t.pick([-5, 0, 3, 7, 10])) * t.between(0.985, 1.015), ring: t.between(0.4, 0.8), partials: BONE, soft: 0.002, pan, dry: 0.35, send: 0.95 });
    when += t.between(0.14, 0.42);
  }
}

/** A chimney breathing on one side of the plain: a low roar that boils. */
function chimney(t: Tape, at: number, dur: number, amp: number, pan: number): void {
  const w = t.wander(7);
  t.water({ at, dur, amp: amp * 1.6, rise: dur * 0.35, fall: dur * 0.45, q: 0.8, centre: (s) => 130 + 90 * w(s), swell: (s) => 0.5 + 0.5 * w(s + 2), pan, send: 0.4 });
  for (let s = 1; s < dur - 1; s += -Math.log(1 - t.rng()) / 8) t.struck({ at: at + s, amp: amp * 0.8 * Math.sin((Math.PI * s) / dur) * t.between(0.25, 1), f: t.between(110, 340), ring: t.between(0.05, 0.13), partials: [[1, 1, 1], [2.1, 0.3, 0.6]], bend: 1.5, pan: pan + t.between(-0.1, 0.1), send: 0.45 });
}

function bottom(t: Tape): void {
  sea(t, { weight: 0.0242, current: 0.0072, low: 165 });
  drone(t, 0.016);
  // The current over the plain: a hush that crosses from one side to the other.
  for (let at = 0, side = -1; at < t.seconds - 10; at += 19, side = -side)
    for (const [k, pan] of [-0.8, 0, 0.8].entries()) t.water({ at: at + k * 5, dur: 15, amp: 0.011, rise: 7, fall: 7.5, q: 1.1, centre: (s) => 620 + 40 * s, pan: pan * -side, send: 0.5 });
  nowAndThen(t, 10, t.seconds - 14, [7, 13], (at) => rib(t, at, t.between(6, 10), five(t.pick([5, 6, 7, 8, 10])), 0.017, t.between(-0.8, 0.8)));
  nowAndThen(t, 24, t.seconds - 8, [8, 17], (at) => bones(t, at, 0.075, t.between(-0.7, 0.7)));
  chimney(t, 52, 36, 0.02, 0.75);
  chimney(t, 128, 34, 0.018, -0.75);
  // Half way over it opens: the garden in the bones. The one warm place in the three depths, and then the plain again.
  const garden: readonly (readonly [number, number, readonly number[]])[] = [[88, 21, [-16, -4, 3, 7, 12]], [101, 20, [-9, 3, 7, 10, 15]], [113, 22, [-14, -2, 5, 10, 14]], [127, 24, [-12, 0, 7, 10, 15]]];
  for (const [at, dur, notes] of garden) chord(t, at, dur, notes, 0.0165, { send: 0.75, cut: 1500 });
  for (const [i, st] of [19, 22, 24, 22, 27, 24, 19, 17].entries()) t.struck({ at: 98 + i * 3.1 + t.between(-0.2, 0.2), amp: 0.02, f: D(st), ring: 2.6, partials: GLASS, soft: 0.02, pan: t.between(-0.5, 0.5), dry: 0.3, send: 0.9 });
  // The whale's call as the bones would have it: lower, slower, and from everywhere.
  call(t, 116, 8, [[0, -12], [0.35, -2], [0.62, -5], [1, -17]], 0.016, { partials: REED.slice(0, 6) });
  already(t, [-12, -5, 0], 0.017);
}

function bottomFight(t: Tape): void {
  sea(t, { weight: 0.0218, current: 0.0084, low: 175 });
  drone(t, 0.013, [-12, -5, -11]);
  const { at: first, bar } = MEASURE["bottom-fight"];
  const beat1 = bar / 4;
  const bars = Math.round(t.seconds / bar);
  for (let b = 0; b < bars; b++) {
    const at = first + b * bar;
    const full = b >= 4 && b % 9 < 7;
    beat(t, at, 50, 0.14);
    if (b % 2 === 1) beat(t, at + 3.5 * beat1, 56, 0.075);
    // Three, three, two, on bone.
    if (full) for (const [k, pos] of [0, 3, 6].entries()) t.struck({ at: at + pos * (beat1 / 2) + t.between(0, 0.012), amp: 0.09 * [1, 0.7, 0.85][k]!, f: D([0, -5, [3, 1, 7, 5][b % 4]!][k]!), ring: 0.5, partials: BONE, soft: 0.0015, pan: [-0.5, 0.45, 0.05][k]!, send: 0.55 });
    if (full && b >= 14) for (const pos of [1, 4, 5, 7]) if (t.rng() < 0.7) t.struck({ at: at + pos * (beat1 / 2), amp: 0.036, f: D(12 + t.pick([0, 3, 7])), ring: 0.22, partials: BONE, soft: 0.001, pan: t.between(-0.8, 0.8), send: 0.5 });
    if (b % 4 === 2) groan(t, at + beat1, 0.026, b % 8 === 2 ? 0.6 : -0.6);
    if (b % 3 === 0) for (const [st, pan] of [[12, -0.6], [13, 0.6]] as const) rib(t, at + t.between(0, 1), 9, D(st), 0.013, pan);
    if (b % 6 === 4) chord(t, at, bar * 3, [-12, -11, 0, 7], 0.02, { partials: REED, cut: 420, rise: 0.55 });
  }
  already(t, [-12, -11, 0], 0.018, DARK);
}

/** Something old bends: a low note that sticks and slips. */
function groan(t: Tape, at: number, amp: number, pan: number): void {
  for (const [k, st] of [-12, -10.6].entries()) t.tone({ at: at + k * 0.5, dur: 2.6, amp: amp * (1 - k * 0.3), f: D(st), to: D(st - 1.8), rise: 0.7, fall: 1.4, partials: REED, cut: (u) => 260 + 420 * Math.sin(Math.PI * u), shake: { rate: 13 + k * 3, depth: 0.75 }, pan, dry: 0.4, send: 0.8 });
}

function carmine(t: Tape): void {
  sea(t, { weight: 0.0269, current: 0.0096, low: 180 });
  const { at: first, bar } = MEASURE.carmine;
  const beat1 = bar / 4;
  const B = (n: number): number => first + n * bar;
  const bars = Math.round(t.seconds / bar);
  const round = (at: number): number => Math.sin((2 * Math.PI * at) / 14.6);
  for (let b = 0; b < bars; b++) {
    const at = B(b);
    const alone = b >= 21 && b < 25;
    const late = b >= 29;
    // The step of the dance.
    if (!alone) {
      beat(t, at, 46, 0.19);
      beat(t, at + 2 * beat1, 60, 0.085);
      if (b % 2 === 1) beat(t, at + 3.5 * beat1, 66, 0.06);
      if (late) beat(t, at + 1.5 * beat1, 72, 0.05, 0.3);
    } else beat(t, at, 46, 0.09);
    // His pack in its ring, flashing red and white: two halves that answer each other, going round and round her.
    if (b >= 2)
      for (let i = 0; i < 16; i++) {
        const red = "x..x..x...x..x..".charAt(i) === "x";
        const white = "..x..x..x...x..x".charAt(i) === "x";
        if (!red && !white) continue;
        const when = at + (i * beat1) / 4 + t.between(0, 0.012);
        const pan = Math.max(-0.95, Math.min(0.95, round(when) * (red ? 1 : -1)));
        t.struck({ at: when, amp: (alone ? 0.075 : 0.052) * t.between(0.6, 1) * (0.7 + 0.3 * Math.sin(at)), f: (red ? 560 : 880) * t.between(0.96, 1.04), ring: 0.06, partials: BONE, soft: 0.001, pan, send: 0.4 });
      }
  }
  // His horn: a step up from home, a step below, and home.
  for (let b = 4; b < bars - 2; b += 8) {
    if (b === 20) continue;
    for (const [k, st] of [0, 1, -2, 0].entries()) for (const [m, a] of [[-12, 1], [-5, 0.55], [0, 0.4]] as const) t.tone({ at: B(b + k) - 0.15, dur: bar * 1.12, amp: 0.023 * a, f: D(st + m), rise: 0.8, fall: 1.7, partials: REED, cut: (u) => 240 + 520 * Math.sin(Math.PI * Math.min(1, u * 1.3)), sway: { rate: 4.8, cents: 9 }, pan: m === 0 ? 0.3 : -0.15, send: 0.45 });
  }
  // The court answers, hundreds of throats: open vowels, high and far.
  for (const b of [8, 16, 25, 32, 36]) for (const [k, st] of [12, 13, 10, 12].entries()) for (const [d, pan] of [[0, -0.6], [0.05, 0.6], [7, 0]] as const) if (b + k < bars) t.tone({ at: B(b + k) + t.between(0, 0.12), dur: bar * 1.15, amp: 0.015 * (d === 7 ? 0.6 : 1), f: D(st + d), rise: 1.1, fall: 1.8, partials: VOWEL(D(st + d)), sway: { rate: t.between(4.4, 5.6), cents: 17 }, pan, dry: 0.35, send: 0.9 });
  // The king, over them.
  for (const [b, amp] of [[12.5, 0.017], [24, 0.021], [40, 0.016]] as const) call(t, B(b), 5.4, [[0, -5], [0.25, 8], [0.5, 6], [1, -14]], amp, { partials: REED.slice(0, 10), dry: 0.2 });
  for (const b of [0, 21, 23]) t.water({ at: B(b), dur: bar * 2, amp: 0.022, rise: bar * 1.5, fall: bar * 0.45, q: 1.1, centre: (s) => 160 + 70 * s, pan: b === 21 ? -0.5 : 0.5, send: 0.5 });
}

/** The partials of an open throat singing `f`: loud where an "ah" is. */
const VOWEL = (f: number): readonly Partial1[] => REED.slice(0, 12).map(([m, a]) => [m, a * (0.25 + Math.exp(-(((f * m - 640) / 170) ** 2)) * 1.6 + Math.exp(-(((f * m - 1080) / 200) ** 2)) * 1.1)] as const);

// ---- the places ------------------------------------------------------------------------------------------------------------

/** The tune of the whole game, grown out of the whale's call: up to a note out of reach, and back to one under it, four times. [semitones over D, beats]. */
const TUNE: readonly (readonly [number, number])[] = [[0, 1], [10, 2], [7, 3], [7, 1], [12, 2], [3, 3], [3, 1], [10, 2], [12, 1], [15, 2], [12, 1], [10, 1], [7, 4]];

/** One voice with a tune, each note handed on to the next: soft, a little unsteady, and as `far` as its echo says. */
function sung(t: Tape, at: number, beat1: number, notes: readonly (readonly [number, number])[], amp: number, o: { readonly up?: number; readonly partials?: readonly Partial1[]; readonly far?: number; readonly pan?: number } = {}): void {
  const far = o.far ?? 0.4;
  let when = at;
  for (const [i, [st, beats]] of notes.entries()) {
    const dur = beats * beat1;
    const from = notes[i - 1]?.[0] ?? st - 2;
    const f = D(st + (o.up ?? 0));
    // It slides the last part of the way up to its note, as a throat does.
    t.tone({ at: when - 0.1, dur: dur + 0.7, amp, f: f * 2 ** (Math.max(-2, Math.min(2, from - st)) * 0.02), to: f, rise: 0.32, fall: 0.75, partials: o.partials ?? SOFT, cut: () => 1500, sway: { rate: 4.1, cents: 9 }, pan: o.pan ?? 0, dry: 1 - far, send: 0.35 + 0.6 * far });
    when += dur;
  }
}

/** Before a run: the sun still in the water, and the game's tune, sung once, called back from far off, and sung again with light on it. */
function title(t: Tape): void {
  sea(t, { weight: 0.0165, current: 0.0118, low: 330, light: 0.0046 });
  crackle(t, 9, 0.06, t.seconds);
  const beat1 = 0.92;
  const phrase = beat1 * 6;
  const under = [[-12, -5, 0, 7], [-16, -9, -5, 0, 7], [-9, -2, 3, 7, 14], [-14, -7, 0, 5, 14]] as const;
  const [first, second] = [3.2, 3.2 + phrase * 8];
  for (let i = 0; i * phrase < t.seconds - 14; i++) chord(t, first + i * phrase - 1.2, phrase * 1.7, under[i % 4]!, 0.021, { rise: 0.3 });
  sung(t, first, beat1, TUNE, 0.046, { up: 12, pan: -0.1 });
  call(t, first + phrase * 4.6, 5.2, [[0, 0], [0.35, 10], [0.62, 7], [1, -5]], 0.026, { pan: 0.5 });
  sung(t, second, beat1, TUNE, 0.044, { up: 12, pan: 0.1 });
  let at = second;
  for (const [st, beats] of TUNE) {
    if (beats > 1) t.struck({ at: at + 0.02, amp: 0.021, f: D(st + 24), ring: 2.2, partials: GLASS, soft: 0.01, pan: 0.35, dry: 0.4, send: 0.8 });
    at += beats * beat1;
  }
  nowAndThen(t, 9, t.seconds - 12, [8, 14], (when) => glint(t, when, 0.011));
  already(t, [-12, -5, 0, 7], 0.024);
}

/** The cleaners at their work: a quick step in two, claws clicking on either side of it, and the game's tune in small dry notes. */
function shop(t: Tape): void {
  sea(t, { weight: 0.0085, current: 0.0065, low: 360, light: 0.0026 });
  const beat1 = 60 / 104;
  const six = beat1 / 4;
  const bar = beat1 * 4;
  const bars = Math.floor((t.seconds - 3) / bar);
  const roots = [0, 0, -4, -4, 3, 3, -2, -2];
  // One picks, the other answers in the holes it leaves; each has a tooth of its own and so a pitch of its own.
  const claws = [{ steps: "x.xx..x.x.xx.x..", f: 1180, pan: -0.65 }, { steps: ".x..xx.x.x..x.xx", f: 1560, pan: 0.65 }] as const;
  // The tune's first half, then its second, as quick as they are: [which sixteenth of two bars, semitones over D].
  const half = [[[0, 0], [3, 10], [6, 7], [10, 7], [12, 7], [15, 12], [18, 3], [22, 3]], [[0, 3], [3, 10], [6, 12], [8, 15], [12, 12], [14, 10], [16, 7], [22, 7]]] as const;
  for (let b = 0; b < bars; b++) {
    const at = 0.25 + b * bar;
    const root = roots[b % 8]!;
    // Every eighth bar they stop to look, and one goes on alone.
    const look = b % 8 === 7;
    const amp = b < 2 ? 0.6 : 1;
    pluck(t, at, D(root - 12), 0.062 * amp, { ring: 0.45, pan: -0.15 });
    pluck(t, at + beat1 * 1.5, D(root), 0.03 * amp, { ring: 0.25, pan: 0.2 });
    if (!look) pluck(t, at + beat1 * 2, D(inKey(root - 5)), 0.05 * amp, { ring: 0.4, pan: -0.15 });
    if (!look) pluck(t, at + beat1 * 3.5, D(inKey(root + 7)), 0.026 * amp, { ring: 0.22, pan: 0.2 });
    for (const [k, c] of claws.entries()) for (let i = 0; i < 16; i++) {
      if (c.steps.charAt(i) !== "x" || (look && (k === 1 || i > 9))) continue;
      t.struck({ at: at + i * six + t.between(-0.006, 0.006), amp: 0.075 * amp * (i % 4 === 0 ? 1.2 : t.between(0.5, 0.9)), f: c.f * t.between(0.94, 1.06), ring: 0.03, partials: BONE, soft: 0.0012, pan: c.pan + t.between(-0.1, 0.1), dry: 0.9, send: 0.2 });
    }
    if (b % 2 === 0 && b % 16 < 14) for (const [i, st] of half[(b / 2) % 2]!) t.struck({ at: at + i * six, amp: 0.07 * (i % 8 === 0 ? 1.15 : 0.9), f: D(st + 12), ring: 0.24, partials: DRUM, soft: 0.002, pan: 0.05, dry: 0.9, send: 0.3 });
    if (look) bubbles(t, at + beat1 * 2.2, 5, t.between(520, 760), 0.03, t.between(-0.5, 0.5));
    if (b % 4 === 0) chord(t, at, bar * 4.6, [root - 12, inKey(root - 5), root], 0.011, { rise: 0.3 });
  }
}

/** The den: a small hollow with the sea outside it, and in it nothing but her, asleep or nearly, breathing. */
function den(t: Tape): void {
  sea(t, { weight: 0.009, current: 0.0022, low: 150 });
  for (let at = 0.8, i = 0; at < t.seconds - 9; i++) {
    const [drawn, rest, let1] = [t.between(2.7, 3.2), t.between(0.3, 0.6), t.between(3.5, 4.2)];
    // In, a little brighter as she fills; out, longer and lower, with the weight of her in it.
    t.water({ at, dur: drawn, amp: 0.021, rise: drawn * 0.7, fall: drawn * 0.28, q: 1.1, centre: (s) => 250 + 105 * s, pan: -0.12, send: 0.16 });
    t.water({ at: at + drawn + rest, dur: let1, amp: 0.027, rise: let1 * 0.2, fall: let1 * 0.75, q: 0.95, centre: (s) => 430 - 62 * s, pan: 0.12, send: 0.2 });
    t.tone({ at: at + drawn + rest, dur: let1 * 0.8, amp: 0.007, f: D(-12), to: D(-13.5), rise: 0.7, fall: let1 * 0.5, partials: DARK, pan: 0, send: 0.2 });
    if (i % 3 === 1) bubbles(t, at + drawn + rest + let1 * 0.55, 2, t.between(290, 360), 0.02, 0.15);
    at += drawn + rest + let1 + t.between(1.1, 1.7);
  }
  // Outside, once in a long while, two notes: a chord that has nearly gone.
  for (const at of [14, 50]) chord(t, at, 20, [-12, -5], 0.006, { send: 0.9 });
}

/** An Unknown: dark water that has two minds about itself, and the first two notes of the tune, from here and from there, and never the third. */
function unknown(t: Tape): void {
  sea(t, { weight: 0.0205, current: 0.0095, low: 200 });
  drone(t, 0.013, [-12, -6]);
  for (let at = 3.5, i = 0; at < t.seconds - 9; i++, at += t.between(8, 11)) {
    const pan = i % 2 === 0 ? -0.7 : 0.7;
    const up = [0, 7, 12, 5][i % 4]!;
    for (const [k, st] of [0, 10].entries()) t.struck({ at: at + k * 0.95, amp: 0.05 - 0.012 * k, f: D(st + up + 12), ring: 2.8, partials: GLASS, soft: 0.012, pan: pan * (1 - 0.6 * k), dry: 0.35, send: 0.85 });
    call(t, at + 3.4, 3.6, [[0, -12], [0.6, -8], [1, -14]], 0.016, { pan: -pan, dry: 0.1 });
  }
  already(t, [-12, -6, 0], 0.018);
}

/** A run lost: the tune of the depth she fell at, once, slow, one voice with nothing under it. Then the water alone. */
function lost(t: Tape, tune: readonly (readonly [number, number])[], beat1: number, voice: (at: number, st: number, dur: number, last: boolean) => void, water: { readonly weight: number; readonly low: number }): void {
  sea(t, { weight: water.weight, current: 0.0085, low: water.low });
  let at = 2.4;
  for (const [i, [st, beats]] of tune.entries()) {
    voice(at, st, beats * beat1, i === tune.length - 1);
    at += beats * beat1;
  }
  bubbles(t, at + 4, 4, 320, 0.02, 0.2);
}

/** The Blue's: the whale's own call, the one that nothing answered, by one voice from close by. */
const blueLost = (t: Tape): void => lost(t, [[0, 1], [10, 2], [7, 2], [-5, 3], [7, 1], [12, 2], [3, 5]], 1.75, (at, st, dur) => sung(t, at, 1, [[st, dur]], 0.05, { up: 12, far: 0.35 }), { weight: 0.0205, low: 230 });

/** The Sparks': the line its lights ring in a hunt, one light at a time, and none of them answered. */
const sparksLost = (t: Tape): void => lost(t, [[0, 2], [7, 1], [5, 2], [3, 3], [0, 2], [7, 1], [10, 2], [5, 3], [3, 2], [0, 4]], 1.3, (at, st) => t.struck({ at, amp: 0.085, f: D(st + 12), ring: 3.4, partials: GLASS, soft: 0.012, pan: 0, dry: 0.5, send: 0.7 }), { weight: 0.022, low: 190 });

/** The Bottom's: what the garden rang with, an octave down and on bone. */
const bottomLost = (t: Tape): void => lost(t, [[7, 2], [10, 1], [12, 3], [10, 2], [15, 1], [12, 3], [7, 2], [5, 2], [0, 4]], 1.45, (at, st, dur, last) => {
  t.struck({ at, amp: 0.07, f: D(st), ring: 1.7, partials: BONE, soft: 0.004, pan: 0, dry: 0.6, send: 0.8 });
  rib(t, at, dur + (last ? 5 : 1.5), D(st), 0.02, 0);
}, { weight: 0.024, low: 160 });

/** A run won: up from all of it into the light. The tune once more, and this time what it calls to answers, line by line. */
function won(t: Tape): void {
  sea(t, { weight: 0.012, current: 0.0118, low: 420, light: 0.0062 });
  crackle(t, 12, 0.06, t.seconds);
  const beat1 = 0.84;
  const phrase = beat1 * 6;
  // The bright key that shares its notes with the dark one, and home to it.
  const under = [[-9, -2, 3, 7, 15], [-14, -7, -2, 5, 14], [-12, -5, 3, 7, 14], [-16, -9, 0, 3, 7], [-9, -2, 3, 10, 14]] as const;
  for (let i = 0; i * phrase < t.seconds - 10; i++) {
    chord(t, 0.6 + i * phrase, phrase * 1.6, under[i % 5]!, 0.023, { rise: 0.28 });
    pluck(t, 1.2 + i * phrase, D(under[i % 5]![0]), 0.05, { ring: 1.3 });
    pluck(t, 1.2 + i * phrase + beat1 * 3, D(under[i % 5]![1]), 0.034, { ring: 1, pan: 0.2 });
  }
  const bright = TUNE.map(([st, beats]): readonly [number, number] => [inKey(st + 3), beats]);
  // Its four lines, each sung on the left and given back on the right an octave down.
  const lines = [bright.slice(0, 3), bright.slice(3, 6), bright.slice(6, 9), bright.slice(9)];
  for (const [i, line] of lines.entries()) {
    sung(t, 1.2 + 2 * i * phrase, beat1, line, 0.046, { up: 12, pan: -0.4, far: 0.3 });
    sung(t, 1.2 + (2 * i + 1) * phrase, beat1, line, 0.05, { pan: 0.45, far: 0.55, partials: DARK });
  }
  // And both together.
  sung(t, 1.2 + 9 * phrase, beat1, bright, 0.04, { up: 12, pan: -0.3, far: 0.3 });
  sung(t, 1.2 + 9 * phrase, beat1, bright, 0.04, { pan: 0.3, far: 0.4, partials: DARK });
  nowAndThen(t, 5, t.seconds - 9, [4.5, 8], (at) => glint(t, at, 0.013));
  for (const at of [6 * phrase, 12.5 * phrase]) ripple(t, at, 0.02);
  already(t, [-9, -2, 3], 0.024);
}

// ---- the hunter in a hunt's piece -----------------------------------------------------------------------------------------

/**
 * What each piece leaves room for, two bars at a time, "x" the heavier: where the hunter's tail beats as it comes on
 * (`nears`), and where its teeth are as it frenzies (`mad`, twice as fine). `teeth`: what they are made of there.
 */
const ROOM: { readonly [K in Hunted]: { readonly nears: string; readonly mad: string; readonly teeth: typeof BONE | typeof GLASS } } = {
  "blue-fight": { nears: "..o.x..o..o.x.oo", mad: "..x.o.x...x.oo....x.o.x.o.x.oox.", teeth: BONE },
  broadbill: { nears: "..x..o..x.oo", mad: "x.oo.ox.o.o.x.oo.ox.oo.o", teeth: BONE },
  gloves: { nears: "...x.o...x.o", mad: ".xo.....xo.o.xo.....xo.o", teeth: BONE },
  "sparks-fight": { nears: ".o..x..o.x.o..x..oox", mad: "..x..o....x..o.o....x..o..x.o..x..o.o...", teeth: GLASS },
  glim: { nears: "...o.x...oxo", mad: "..x.o...x.o...x.o.x.x.o.", teeth: GLASS },
  holdfast: { nears: "...o..x....o.x.o", mad: "....x.o.....x.oo....x.o...x.o.o.", teeth: BONE },
  "bottom-fight": { nears: "..o....x..o..o.x", mad: "...x..o....x.oo....x..o..x.o..oo", teeth: BONE },
  carmine: { nears: "..x...ox..x.o.ox", mad: "..x..o....x..oo...x..o..x.x.o.o.", teeth: BONE },
};

/** The steps of `line`, laid over every two bars of a round: when each is, and whether it is a heavy one. */
function* steps(id: Hunted, line: string): Generator<{ readonly at: number; readonly heavy: boolean; readonly i: number }> {
  const { at, bar, bars } = MEASURE[id];
  for (let b = 0; b < bars; b += 2)
    for (let i = 0; i < line.length; i++) if (line.charAt(i) !== ".") yield { at: at + (b + (2 * i) / line.length) * bar, heavy: line.charAt(i) === "x", i: i + b * line.length };
}

/**
 * It hunts: its tail beating under the piece, going round her as it comes. Only the home note and the fifth, which lie in
 * every chord the pieces have.
 */
function nears(t: Tape, id: Hunted): void {
  const { at, bar, bars } = MEASURE[id];
  const whole = bar * bars;
  for (const s of steps(id, ROOM[id].nears)) {
    const pan = 0.7 * Math.sin((2 * Math.PI * s.at) / whole);
    pluck(t, s.at, D(s.heavy ? -12 : -5), s.heavy ? 0.07 : 0.05, { ring: 0.5, pan, send: 0.3 });
    pluck(t, s.at, D(s.heavy ? 0 : 7), s.heavy ? 0.04 : 0.026, { ring: 0.3, pan, send: 0.3 });
  }
  for (let b = 0; b < bars; b += 2) t.water({ at: at + (b + 0.8) * bar, dur: bar * 1.1, amp: 0.03, rise: bar * 0.7, fall: bar * 0.35, q: 1, centre: (s) => 240 + (300 * s) / bar, pan: b % 4 === 0 ? -0.7 : 0.7, send: 0.4 });
}

/** It frenzies: its teeth, quick and dry on one side and the other, and a growl that swells with every half of a bar. No faster than the piece. */
function frenzies(t: Tape, id: Hunted): void {
  const { at, bar, bars } = MEASURE[id];
  const { mad, teeth } = ROOM[id];
  for (const s of steps(id, mad)) {
    const side = s.i % 4 < 2 ? -0.6 : 0.6;
    t.struck({ at: s.at, amp: s.heavy ? 0.075 : 0.045, f: D(s.heavy ? 24 : s.i % 3 === 0 ? 31 : 27), ring: teeth === GLASS ? 0.3 : 0.11, partials: teeth, soft: 0.0015, pan: side, dry: 0.9, send: 0.3 });
  }
  for (let h = 0; h < bars * 2; h++) for (const [st, pan] of [[0, -0.3], [1, 0.3]] as const)
    t.tone({ at: at + (h * bar) / 2, dur: bar * 0.55, amp: h % 2 === 0 ? 0.022 : 0.016, f: D(st - 12), rise: bar * 0.2, fall: bar * 0.3, partials: REED.slice(0, 10), cut: (u) => 260 + 620 * Math.sin(Math.PI * u), pan, send: 0.3 });
}

/**
 * The turn as it stands is her last: her own heart, close by where all else is far off, slow as the piece is, and over it
 * two notes a half step apart that lean on each other. It says how it stands and does not hurry her.
 */
function dies(t: Tape, id: Hunted): void {
  const { at, bar, bars } = MEASURE[id];
  // Never quicker than a beat every two seconds or so.
  const every = bar < 2 ? bar * 2 : bar < 3 ? bar : bar / 2;
  for (let when = at; when < at + bar * bars - 0.01; when += every) {
    for (const [late, amp] of [[0, 1], [0.27, 0.62]] as const) {
      t.struck({ at: when + late, amp: 0.2 * amp, f: 74, ring: 0.4, partials: DRUM, bend: 0.7, soft: 0.006, pan: 0, dry: 1, send: 0.05 });
      t.struck({ at: when + late, amp: 0.16 * amp, f: 196, ring: 0.2, partials: [[1, 1, 1], [1.5, 0.4, 0.6]], bend: 0.74, soft: 0.006, pan: 0, dry: 1, send: 0.05 });
    }
    for (const [st, pan] of [[12, -0.35], [13, 0.35]] as const) t.tone({ at: when, dur: every * 1.5, amp: 0.032, f: D(st), rise: every * 0.55, fall: every * 0.8, partials: DARK, cut: () => 1100, sway: { rate: 4.6, cents: 6 }, pan, dry: 0.8, send: 0.4 });
  }
}

const SUNG: { readonly [K in Voice]: (t: Tape, id: Hunted) => void } = { hunts: nears, frenzies, dies };

/** Writes a bed on its tape. */
export const score = (b: Bed, t: Tape): void => (b.over === undefined ? PIECES[b.id](t) : SUNG[b.voice](t, b.over));

const PIECES: { readonly [K in Piece]: (t: Tape) => void } = { blue, "blue-fight": blueFight, broadbill, gloves, sparks, "sparks-fight": sparksFight, glim, holdfast, bottom, "bottom-fight": bottomFight, carmine, title, shop, den, unknown, "blue-lost": blueLost, "sparks-lost": sparksLost, "bottom-lost": bottomLost, won };

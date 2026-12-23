// The music of a fight, a boss and what each grows by, written in code and played onto tape (tape.ts) by the build
// (build.ts). Everything else keeps the track: title, chart and stops.
//
// It is the track's own kin ("Drunken Saloon", audio/track.ts; CC0). That one's bass walks up four and down four, two bars
// a chord: B7 on its third, G sharp, F sharp minor with a D in it, E with a C; over it F sharp and C sharp fall to E and
// the flat C. A fight takes that walk in low strings, a step each half joint of the rail, with hammers on the joints. A
// boss takes it an octave lower and half as fast, under a bell. So a fight is the saloon's tune at a run, and he who holds
// the act is the same tune at a walk behind her.
//
// Every piece is so many joints long (roll.ts `BEAT`), in fours, so each lies on the wheels under it and each layer on the
// piece under that, wherever one comes in.

import { BEAT, FALLS_IN } from "./roll.ts";
import type { Score } from "./score-list.ts";
import { SCORE_RATE, secondsOf } from "./score-list.ts";
import type { Place, Stroke } from "./tape.ts";
import { Tape } from "./tape.ts";

/** What rings on past a piece's end, s, laid over its start. */
export const RINGS = 4;

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** The walk, two of the track's bars a chord: up four and down four from the chord's foot. MIDI notes. */
const WALK = [
  [39, 42, 45, 47, 51, 47, 45, 42],
  [44, 48, 51, 53, 56, 53, 51, 48],
  [42, 45, 49, 50, 54, 50, 49, 45],
  [40, 44, 47, 48, 52, 48, 47, 44],
] as const;
/** The chords over it, close and in the middle, where a small speaker plays. */
const CHORD = [
  [57, 63, 66],
  [54, 60, 63],
  [57, 61, 66],
  [56, 59, 64],
] as const;
/** What the celli sing over it: [note, how many half joints], eight a chord. The third and the last hold the track's fall from C sharp to the flat C. */
const LINE = [
  [[54, 3], [52, 1], [54, 2], [57, 2]],
  [[56, 3], [54, 1], [51, 4]],
  [[61, 2], [60, 1], [57, 1], [54, 4]],
  [[59, 2], [60, 1], [59, 1], [56, 4]],
] as const;
/** The piano's few notes a chord: [half joint, the two notes]. The track's right hand, as somebody remembers it. */
const PIANO = [
  [[1, 66, 61], [3, 64, 60], [5, 66, 61]],
  [[1, 66, 63], [3, 64, 60], [6, 63, 60]],
  [[1, 66, 61], [2.5, 66, 61], [5, 64, 60]],
  [[1, 64, 59], [3, 68, 64], [6, 64, 60]],
] as const;

/** Written once a take, laid down many times. */
function kept(make: (key: number, take: number) => Stroke, takes: number): (key: number) => Stroke {
  const had = new Map<number, Stroke[]>();
  let n = 0;
  return (key) => {
    const row = had.get(key) ?? [];
    had.set(key, row);
    const i = n++ % takes;
    return (row[i] ??= make(key, i));
  };
}

type Band = {
  /** Celli and basses, a short bow; `long` a held one. */
  readonly short: (midi: number) => Stroke;
  readonly walk: (midi: number) => Stroke;
  readonly pluck: (midi: number) => Stroke;
  readonly stab: (midi: number) => Stroke;
  readonly piano: (midi: number) => Stroke;
  /** A hammer on a rail, 0 the sledge to 2 the small one; and the drum under it. */
  readonly hammer: (size: number) => Stroke;
  readonly drum: (midi: number) => Stroke;
  readonly brush: (kind: number) => Stroke;
};

function band(t: Tape): Band {
  return {
    short: kept((m) => t.section(3, { hz: hz(m), long: 0.1, bite: 0.012, off: 0.12, bright: 1500, dies: 0.16 }), 4),
    walk: kept((m) => t.section(4, { hz: hz(m), long: 0.3, bite: 0.03, off: 0.16, bright: 1250, dies: 0.6 }), 3),
    pluck: kept((m) => t.plucked(hz(m), 1.1, 0.35), 3),
    stab: kept((m) => t.section(3, { hz: hz(m), long: 0.075, bite: 0.01, off: 0.09, bright: 2100, dies: 0.12 }), 3),
    piano: kept((m) => t.piano(hz(m), 1.9, 0.45), 2),
    hammer: kept((size) => {
      const [f, ring, weight] = ([[415, 0.5, 1], [622, 0.36, 0.7], [932, 0.22, 0.45]] as const)[size]!;
      const k = t.vary(1, 0.008);
      const s = t.struck(t.stroke(ring * 1.2 + 0.1), 0, ([[1, 1, 0.5], [1.52, 0.8, 0.45], [2.17, 0.9, 0.5], [2.83, 0.6, 0.32], [3.94, 0.5, 0.24], [5.3, 0.35, 0.14]] as const).map(([r, long, amp]) => [f * r * k, ring * long, amp * t.between(0.75, 1.05)] as const));
      t.burst(s, { at: 0, rise: 0.0006, fall: 0.024, hz: 2400, q: 0.8, amp: 0.8 });
      if (size === 0) t.struck(s, 0, [[98, 0.2, 0.9], [171, 0.13, 0.6]], 0.002);
      t.press(s, 1.2);
      for (let i = 0; i < s.length; i++) s[i]! *= weight;
      return s;
    }, 4),
    drum: kept((m) => t.press(t.burst(t.struck(t.stroke(0.9), 0, [[hz(m), 0.75, 1], [hz(m) * 1.5, 0.4, 0.5], [hz(m) * 1.98, 0.35, 0.4], [hz(m) * 2.9, 0.16, 0.24]], 0.003), { at: 0, rise: 0.002, fall: 0.06, hz: 520, to: 240, q: 0.8, amp: 0.7 }), 1.6), 3),
    brush: kept((kind) => t.burst(t.stroke(0.16), { at: 0, rise: kind === 0 ? 0.004 : 0.018, fall: kind === 0 ? 0.07 : 0.12, hz: t.vary(kind === 0 ? 3400 : 2500, 0.08), q: 0.7, amp: kind === 0 ? 1 : 0.7 }), 5),
  };
}

const HALF = BEAT / 2;
/** A chord of the fight is eight half joints. */
const CHORDS = 4;

/** How much of each part there is, a phrase of sixteen joints after another. Nothing stays for more than three, and the fourth is nearly only hammers. */
type Parts = { readonly walk: number; readonly low: number; readonly pedal: number; readonly stabs: number; readonly line: number; readonly piano: number; readonly brush: number; readonly hammers: number; readonly shiver: number };
const FIGHT: readonly Parts[] = [
  { walk: 1, low: 0.8, pedal: 0, stabs: 0, line: 0, piano: 0, brush: 0.4, hammers: 1, shiver: 0 },
  { walk: 1, low: 0.9, pedal: 0, stabs: 0.75, line: 0, piano: 0, brush: 0.8, hammers: 0.9, shiver: 0 },
  { walk: 0.85, low: 0.9, pedal: 0, stabs: 0.5, line: 0, piano: 0.8, brush: 0.8, hammers: 0.8, shiver: 0 },
  { walk: 0, low: 0, pedal: 1, stabs: 0, line: 0, piano: 0, brush: 0.3, hammers: 1, shiver: 0.8 },
  { walk: 0, low: 1, pedal: 0.45, stabs: 0, line: 0.95, piano: 0, brush: 0.7, hammers: 0.75, shiver: 0 },
  { walk: 1, low: 1, pedal: 0, stabs: 0.8, line: 0.8, piano: 0.35, brush: 1, hammers: 1, shiver: 0 },
  { walk: 0.8, low: 0.7, pedal: 0, stabs: 0, line: 0, piano: 0.65, brush: 0.4, hammers: 0.7, shiver: 0.4 },
];

/** What a hammer does over four joints: [half joint, size, how hard]. Two of these take turns, and a small one falls in where it likes. */
const HAMMERS = [
  [[0, 0, 1], [2, 1, 0.55], [4, 0, 0.85], [6, 1, 0.6], [7, 2, 0.5]],
  [[0, 0, 1], [2, 1, 0.6], [3, 2, 0.35], [4, 0, 0.85], [6, 1, 0.55]],
  [[0, 0, 1], [2, 1, 0.5], [4, 0, 0.9], [5, 2, 0.45], [6, 1, 0.6], [6.5, 2, 0.35]],
] as const;

function fight(t: Tape): void {
  const b = band(t);
  const at = (half: number): number => half * HALF;
  const human = (): number => t.between(-0.006, 0.006);
  FIGHT.forEach((p, phrase) => {
    for (let c = 0; c < CHORDS; c++) {
      const from = phrase * 32 + c * 8;
      const lay = (s: Stroke, half: number, gain: number, place: Place, speed = 1): void => (gain <= 0 ? undefined : t.lay(s, Math.max(0, at(from + half) + human()), gain, place, speed));
      WALK[c]!.forEach((m, i) => {
        const lean = (i % 4 === 0 ? 1 : i % 2 === 0 ? 0.82 : 0.7) * t.between(0.92, 1.06);
        lay(b.walk(m + 12), i, 0.34 * p.walk * lean, { pan: 0.28, send: 0.35 });
        lay(b.walk(m), i, 0.36 * p.walk * lean, { pan: 0.42, send: 0.25 });
        lay(b.pluck(m), i, 0.5 * p.low * lean, { pan: 0.05, send: 0.12 });
        // The bow bounces between two steps in the fuller phrases.
        if (p.walk > 0.9 && i % 2 === 1) lay(b.short(m + 12), i + 0.5, 0.17 * p.walk, { pan: 0.28, send: 0.3 });
      });
      for (let e = 0; e < 16; e++) lay(b.short(e % 8 === 6 ? 43 : 42), e / 2, 0.42 * p.pedal * (e % 4 === 0 ? 1 : 0.55 + 0.1 * (e % 3)), { pan: 0.3, send: 0.3 });
      for (const i of [1, 3, 5, 7]) for (const m of CHORD[c]!) lay(b.stab(m), i, 0.12 * p.stabs * (i === 3 || i === 7 ? 1 : 0.75), { pan: -0.35, send: 0.4 });
      let half = 0;
      for (const [m, long] of LINE[c]!) {
        if (p.line > 0) lay(t.section(4, { hz: hz(m), long: long * HALF - 0.05, bite: 0.09, off: 0.24, bright: 1700 }), half, 0.3 * p.line, { pan: 0.12, send: 0.55 });
        half += long;
      }
      for (const [when, a, o] of PIANO[c]!) for (const m of [a, o]) lay(b.piano(m), when, 0.17 * p.piano * t.between(0.8, 1), { pan: -0.18, send: 0.75 });
      for (let i = 0; i < 32; i++) {
        // Brushes on the sleeper beat: four to a half joint, leaning on the one between.
        const lean = i % 4 === 2 ? 1 : i % 4 === 0 ? 0.45 : 0.24;
        lay(b.brush(i % 4 === 2 ? 0 : 1), i / 4, 0.055 * p.brush * lean * t.between(0.75, 1.1), { pan: -0.12, send: 0.15 });
      }
      for (const [when, size, hard] of HAMMERS[(phrase * 4 + c * 2 + (c === 3 ? 1 : 0)) % 3]!) {
        lay(b.hammer(size), when, 0.21 * p.hammers * hard * t.between(0.85, 1.05), { pan: size === 0 ? -0.1 : -0.45, send: 0.6 });
        if (size === 0) lay(b.drum(when === 0 ? 30 : 37), when, 0.3 * p.hammers * hard, { pan: 0, send: 0.25 });
      }
      if (p.shiver > 0) for (const [m, k] of [[66, 0.7], [c % 2 === 0 ? 61 : 60, 1]] as const) t.lay(t.section(4, { hz: hz(m), long: 8 * HALF - 0.15, bite: 1.4, off: 0.7, bright: 1500, shake: 8.75 }), at(from), 0.17 * p.shiver * k, { pan: -0.3, send: 0.6 });
    }
  });
}

/** The train on fire: high strings that shiver on the one note all the chords share, in waves, and brushes at a gallop. It lies on a fight's music or a boss's. */
function fire(t: Tape): void {
  const b = band(t);
  for (let four = 0; four < 12; four++) {
    const at = four * 4 * BEAT;
    const wave = [0.75, 1, 0.85, 1.1][four % 4]!;
    t.lay(t.section(5, { hz: hz(78), long: 4 * BEAT - 0.4, bite: 1.5, off: 0.9, bright: 3200, shake: 17.5 / 2 }), at, 0.12 * wave, { pan: -0.4, send: 0.6 });
    t.lay(t.section(4, { hz: hz(66), long: 4 * BEAT - 0.4, bite: 1.1, off: 0.9, bright: 2600, shake: 17.5 / 2 }), at, 0.15 * wave, { pan: 0.35, send: 0.5 });
    // A run up to the note, at the end of every other wave.
    if (four % 2 === 1) [61, 63, 64, 66].forEach((m, i) => t.lay(b.stab(m + 12), at + 4 * BEAT - (4 - i) * (HALF / 2), 0.17 + 0.03 * i, { pan: -0.25, send: 0.5 }));
    for (let i = 0; i < 32; i++) t.lay(b.brush(i % 2), at + (i * HALF) / 4, 0.075 * (i % 4 === 0 ? 1 : 0.55) * wave * t.between(0.7, 1.1), { pan: 0.25, send: 0.15 });
    for (let i = 0; i < 16; i++) t.lay(b.short(i % 8 === 5 ? 55 : 54), at + (i * HALF) / 2, 0.15 * (i % 4 === 0 ? 1 : 0.6), { pan: 0.4, send: 0.3 });
  }
}

/** He who holds the act: the walk at a walk, an octave lower, the bell of his yard over it. */
function boss(t: Tape): void {
  const b = band(t);
  const bells = kept((m) => t.bell(hz(m), 6.5), 2);
  for (let round = 0; round < 3; round++)
    for (let c = 0; c < 4; c++) {
      const from = (round * 32 + c * 8) * BEAT;
      // He is heard coming first (roll.ts `comes`): only the low voices swell under that, and bell and tread fall as he is in step.
      const opens = round === 0 && c === 0 ? FALLS_IN : 0;
      WALK[c]!.forEach((m, i) => {
        if (i < opens) return;
        const at = from + i * BEAT;
        const lean = (i % 4 === 0 ? 1 : 0.78) * t.between(0.94, 1.05);
        for (const [up, gain, pan] of [[0, 0.5, 0.3], [-12, 0.42, 0.1], [12, round === 1 ? 0.2 : 0.11, 0.4]] as const) t.lay(t.section(up === 12 ? 3 : 4, { hz: hz(m + up), long: BEAT * 0.72, bite: 0.07, off: 0.3, bright: 950, dies: 1.6 }), at, gain * lean, { pan, send: 0.45 });
        t.lay(b.pluck(m), at, 0.32 * lean, { pan: 0, send: 0.2 });
        if (i % 4 === 0) t.lay(b.drum(i === 0 ? 30 : 32), at, 0.72, { send: 0.45 });
        if (i % 4 === 3) t.lay(b.drum(32), at + HALF, 0.36, { send: 0.45 });
      });
      // The bell, on the first of every four, and now and then a smaller one that answers it late.
      for (const four of [0, 4]) if (four >= opens) t.lay(bells(54), from + four * BEAT, four === opens ? 0.3 : 0.23, { pan: -0.35, send: 0.8 });
      if ((round + c) % 3 === 1) t.lay(bells(61), from + 6.5 * BEAT, 0.12, { pan: -0.6, send: 1 });
      // Low voices of the chord, that swell and stop short; the half step in them is the track's own, C against C sharp.
      const chord = CHORD[c]!;
      [...chord.map((m) => m - 12), ...(round === 2 || c === 2 ? [chord[1]! - 13] : [])].forEach((m, i) => t.lay(t.section(4, { hz: hz(m), long: 7.3 * BEAT, bite: 4.6, off: 0.35, bright: 900 + 260 * round }), from, 0.15, { pan: -0.4 + 0.25 * i, send: 0.6 }));
      if (round > 0) for (const m of [78, c % 2 === 0 ? 73 : 72]) t.lay(t.section(3, { hz: hz(m), long: 7 * BEAT, bite: 3, off: 1.2, bright: 1700, shake: 8.75 }), from, 0.03 * round, { pan: -0.5, send: 0.9 });
      if (round === 1) for (const [when, a, o] of PIANO[c]!) for (const m of [a, o]) t.lay(b.piano(m - 12), from + when * BEAT, 0.13, { pan: 0.55, send: 0.9 });
      // One hammer, far off, on the joints between.
      for (const i of [2, 6]) if (i >= opens) t.lay(b.hammer(1), from + i * BEAT, 0.09, { pan: 0.6, send: 0.9 });
    }
}

/** His last third: the fight's own hammers come back over him, and the bow bounces at a run on one note. */
function late(t: Tape): void {
  const b = band(t);
  const bells = kept((m) => t.bell(hz(m), 4), 2);
  for (let four = 0; four < 12; four++) {
    const at = (half: number): number => (four * 8 + half) * HALF + t.between(0, 0.007);
    for (let e = 0; e < 16; e++) for (const [up, gain] of [[0, 0.36], [12, 0.24]] as const) t.lay(b.short((e % 8 === 6 ? 43 : e % 8 === 3 ? 45 : 42) + up), at(e / 2), gain * (e % 4 === 0 ? 1 : 0.6), { pan: 0.35, send: 0.3 });
    for (const [when, size, hard] of HAMMERS[four % 3]!) t.lay(b.hammer(size), at(when), 0.3 * hard, { pan: size === 0 ? -0.1 : -0.45, send: 0.6 });
    for (let i = 0; i < 32; i++) t.lay(b.brush(i % 4 === 2 ? 0 : 1), at(i / 4), 0.07 * (i % 4 === 2 ? 1 : 0.35), { pan: -0.12, send: 0.15 });
    t.lay(bells(66), at(four % 2 === 0 ? 2 : 6), 0.12, { pan: -0.5, send: 0.9 });
    if (four % 4 === 3) t.lay(t.section(5, { hz: hz(54), to: hz(66), long: 3.6 * BEAT, bite: 2.4, off: 0.2, bright: 2200, shake: 8.75 }), at(0), 0.2, { pan: 0.1, send: 0.5 });
  }
}

const PLAY: Readonly<Record<string, readonly [play: (t: Tape) => void, room: { readonly long: number; readonly bright: number; readonly wet: number }]>> = {
  fight: [fight, { long: 1.5, bright: 3000, wet: 0.5 }],
  fire: [fire, { long: 1.6, bright: 3600, wet: 0.5 }],
  boss: [boss, { long: 3.1, bright: 2100, wet: 0.6 }],
  "boss-late": [late, { long: 1.8, bright: 2800, wet: 0.5 }],
};

/** A piece on tape, its last sounds ringing on past its end (`RINGS`). */
export function played(s: Score): Tape {
  const t = new Tape(`score.${s.file}`, secondsOf(s) + RINGS, SCORE_RATE);
  const [play, room] = PLAY[s.file]!;
  play(t);
  t.room(room);
  return t;
}

/**
 * The music of Draft: a small band in the dining car of a night train. The wheels are its drummer's right hand (da-dum over a joint, just before
 * the beat and on it), brushes, a double bass that is plucked, a vibraphone; and behind the wall of the next compartment somebody has an
 * accordion. B flat major with its sevenths, 96 beats a minute, the offbeats a little late (a light swing).
 *
 * It is written as harmony and phrases, not as a recording: eight bars are a section, thirteen sections a round of more than four minutes, and the bass, the
 * chords and the answers are found anew each time. One phrase is its own, a bar long: a long note, a short one, a fall, a step up (C A D F). It
 * goes down through the harmony, the bass takes it over, and in the tunnel it is half as fast. What the sounds of the game say fits in: your turn
 * is D and A, theirs is G. So the tunnel is G minor, the same notes over another floor, and not B flat minor. Won, the phrase stands in D
 * major, as the horn of the engine does there; lost, in D minor and an octave lower.
 */
import type { Music, Note } from '../../audio';
import { knock, MODES, struck } from '../../audio/stuff';
import { seeded, type Synth } from '../../audio/synth';
import { rubs } from '../../audio/written';
import type { MagicBoard } from '../../magic';

const SCENES = ['door', 'cards', 'whole', 'costs', 'you', 'them', 'both'] as const;
export type Scene = (typeof SCENES)[number];
const BEAT = 60 / 96;
/** Where the second half of a beat falls: 0.5 is straight, 0.67 the full swing. */
const OFF = 0.63;

// What it is played on.

/** A bar of the vibraphone under a soft mallet. `motor`: the lids of its pipes turn, and it breathes. */
function mallet(s: Synth, f: number, ring: number, motor: number): void {
  const pipes = s.ctx.createGain();
  pipes.gain.value = 1 - motor;
  if (motor) {
    const depth = s.ctx.createGain();
    depth.gain.value = motor;
    s.osc('sine', s.vary(4.6, 0.04), 0, s.seconds).connect(depth).connect(pipes.gain);
  }
  s.through([pipes, s.filter('lowpass', 2100, 0.5)], () => {
    for (const [over, decay, peak] of [[1, ring, 0.8], [4, ring * 0.3, 0.13], [9.9, 0.05, 0.03]] as const) s.tone({ type: 'sine', freq: f * over, at: 0, dur: decay, attack: 0.005, peak });
    s.tone({ type: 'triangle', freq: f, at: 0, dur: ring * 0.5, attack: 0.008, peak: 0.16 });
    knock(s, 0, 480, 0.3, 0.022);
  });
}
/** Two wheels go over a joint one after the other; this is one of them, from inside the car. */
function joint(s: Synth): void {
  s.burst({ at: 0, dur: 0.1, type: 'lowpass', freq: s.vary(380, 0.08), q: 0.9, attack: 0.005, peak: 0.9 });
  s.tone({ type: 'triangle', freq: s.vary(104, 0.03), to: 78, at: 0, dur: 0.13, attack: 0.004, peak: 0.55 });
  struck(s, { at: 0, f: s.vary(265, 0.04), ring: 0.06, peak: 0.12, modes: MODES.bar, dull: 1.5 });
}

const instruments: Music['instruments'] = {
  vibes: { drawn: [53, 58, 63, 68, 73], takes: 2, seconds: 3, lets: 0.3, draw: (s, f) => s.hall(0.8, 1900, -13, () => mallet(s, f, 3.4, 0.2)) },
  /** The same in the tunnel: its motor stands still, and the walls give every note back. */
  echo: { drawn: [55, 61, 67, 73], seconds: 4.6, lets: 0.9, draw: (s, f) => s.hall(3.4, 950, -4, () => mallet(s, f, 2.6, 0)) },
  /** The double bass, plucked. Its overtones say it where a phone has no bass. */
  bass: { drawn: [38, 43, 48, 53], takes: 2, seconds: 1.9, lets: 0.09, draw(s, f) {
    s.through([s.filter('lowpass', 1700, 0.6, { to: 430, at: 0, until: 0.5 })], () => {
      s.tone({ type: 'sine', freq: f * 1.008, to: f, at: 0, dur: 1.8, attack: 0.009, hold: 0.05, peak: 0.5 });
      s.tone({ type: 'triangle', freq: 2 * f * 1.006, to: 2 * f, at: 0, dur: 1.2, attack: 0.007, hold: 0.04, peak: 0.42 });
      s.tone({ type: 'sawtooth', freq: f * 1.008, to: f, at: 0, dur: 1, attack: 0.006, peak: 0.4 });
      s.tone({ type: 'sine', freq: 3 * f, at: 0, dur: 0.5, attack: 0.005, peak: 0.16 });
      s.burst({ at: 0, dur: 0.045, type: 'bandpass', freq: s.vary(620, 0.1), q: 0.9, attack: 0.004, peak: 0.34 }); // the finger leaves the string
    });
  } },
  /** The same under the bow. */
  bow: { drawn: [39, 44], seconds: 7, lets: 0.7, draw(s, f) {
    const out = s.swell(0, 0.6, 4.6, 1.6), body = s.filter('lowpass', 430, 0.8), waver = s.ctx.createGain();
    waver.gain.value = 5; // cents
    s.osc('sine', 4.1, 0, 7).connect(waver);
    for (const [cents, peak] of [[-3, 0.4], [3, 0.4]] as const) {
      const o = s.osc('sawtooth', f * 2 ** (cents / 1200), 0, 7), g = s.ctx.createGain();
      waver.connect(o.detune);
      g.gain.value = peak;
      o.connect(g).connect(body);
    }
    s.osc('sine', f, 0, 7).connect(out);
    s.chain(body, out);
    s.burst({ at: 0, dur: 5.6, type: 'bandpass', freq: 700, q: 0.8, attack: 0.7, peak: 0.05 });
  } },
  /** An accordion in the next compartment: three reeds a hair apart, and a wall before them. */
  accordion: { drawn: [62, 67, 72], seconds: 4.4, lets: 0.22, draw: (s, f) => s.hall(1.1, 1100, -7, () => {
    const out = s.swell(0, 0.1, 3, 0.4), wall = s.filter('lowpass', 1050, 0.6), box = s.filter('peaking', 620, 0.9), breath = s.ctx.createGain();
    box.gain.value = 5;
    breath.gain.setValueAtTime(0.72, 0);
    breath.gain.linearRampToValueAtTime(1, 0.9);
    breath.gain.linearRampToValueAtTime(0.8, 3.4);
    for (const [type, cents, peak] of [['sawtooth', -8, 0.26], ['square', 0, 0.2], ['sawtooth', 9, 0.24]] as const) {
      const o = s.osc(type, f * 2 ** (cents / 1200), 0, 3.6), g = s.ctx.createGain();
      g.gain.value = peak;
      o.connect(g).connect(box);
    }
    s.chain(box, wall, breath, out);
  }) },
  /** A brush goes round on the skin. */
  stir: { takes: 3, seconds: 0.85, draw(s) {
    s.burst({ at: 0, dur: 0.75, type: 'bandpass', freq: s.vary(1150, 0.08), to: 1650, q: 0.8, attack: 0.2, peak: 0.7 });
    s.burst({ at: 0, dur: 0.6, type: 'bandpass', freq: 640, q: 0.7, attack: 0.16, peak: 0.45 });
  } },
  /** And falls on it: softer at its front than any card on the linen. */
  tap: { takes: 3, seconds: 0.26, draw(s) {
    s.burst({ at: 0, dur: 0.15, type: 'bandpass', freq: s.vary(1100, 0.07), to: 760, q: 0.8, attack: 0.012, peak: 0.8 });
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: 330, q: 0.8, attack: 0.01, peak: 0.5 });
  } },
  wheel: { takes: 3, seconds: 0.34, draw: joint },
  /** The wheels, between walls. */
  rail: { takes: 3, seconds: 1.5, draw: (s) => s.hall(1.4, 800, -5, () => joint(s)) },
  /** A niche in the wall of the tunnel goes by. */
  niche: { takes: 2, seconds: 1.5, draw(s) {
    s.burst({ at: 0, dur: 1.4, type: 'bandpass', freq: s.vary(620, 0.08), to: 300, q: 0.9, attack: 0.5, peak: 0.8 });
  } },
};
/** How they stand to each other, dB. */
const MIX = { vibes: -6, echo: -3.5, bass: -6, bow: -7.5, accordion: -9.5, stir: -21.5, tap: -18.5, wheel: -11.5, rail: -9.5, niche: -19 } as const;
type On = keyof typeof MIX;

// Harmony.

/** `tones`: what the vibraphone needs to say it, the most telling first; `has`: what may be sung over it. Both as pitch classes, C is 0. */
interface Chord { bass: number; tones: readonly number[]; has: readonly number[] }
const chord = (bass: number, tones: readonly number[], ...has: number[]): Chord => ({ bass, tones, has });
const Bb = chord(46, [2, 9, 0, 5], 2, 5, 7, 9, 0), Eb = chord(39, [7, 2, 5, 10], 7, 10, 0, 2, 5), Ebm = chord(39, [6, 0, 5, 10], 6, 10, 0, 5), Eb9 = chord(39, [7, 1, 5, 10], 7, 10, 1, 5);
const Dm = chord(38, [5, 0, 4, 9], 2, 5, 7, 9, 0), Db = chord(37, [5, 11, 3, 8], 5, 8, 11, 3), Cm = chord(36, [3, 10, 2, 7], 3, 5, 7, 10, 0), C9 = chord(36, [4, 10, 2, 9], 4, 7, 9, 0, 2);
const Fs = chord(41, [3, 7, 10, 0], 10, 0, 2, 5, 7), F13 = chord(41, [9, 3, 2, 7], 9, 0, 2, 7), F = chord(41, [9, 4, 7, 0], 9, 0, 2, 7), G9 = chord(43, [11, 5, 9, 2], 11, 2, 5, 7, 9);
const Gm = chord(43, [10, 5, 9, 2], 7, 10, 0, 2, 5), A_ = chord(45, [0, 7, 3], 0, 3, 7, 9), D7 = chord(38, [6, 0, 10], 6, 9, 0, 2);
const EbG = chord(43, [3, 10, 7], 3, 7, 10, 0), CG = chord(43, [4, 10, 2], 4, 7, 10, 0, 2), DF = chord(42, [0, 9, 2], 9, 0, 2);

// Phrases: beats from the beginning of their section, pitch, beats.

type Sung = readonly (readonly [at: number, pitch: number, long: number])[];
/** Its own, down through the harmony: over B♭ B♭ E♭ E♭m Dm D♭7 Cm F. */
const OWN: Sung = [
  [0, 72, 1.6], [1.63, 69, 0.37], [2, 62, 1], [3, 65, 2.8], [7, 65, 0.6], [7.63, 67, 0.37], [8, 74, 1.6], [9.63, 70, 0.37], [10, 65, 1], [11, 67, 1.5], [12.63, 66, 2.2], [15, 65, 0.9],
  [16, 69, 1.6], [17.63, 65, 0.37], [18, 60, 1], [19, 62, 1], [20, 68, 1.6], [21.63, 65, 0.37], [22, 59, 1], [23, 63, 1], [24, 67, 1.6], [25.63, 63, 0.37], [26, 58, 1], [27, 62, 1], [28, 60, 3],
];
/** It looks out of the window, and climbs: over Gm C9 F Dm Gm C9 Cm F. */
const RISES: Sung = [
  [1, 62, 0.6], [1.63, 65, 0.37], [2, 69, 2.8], [5, 64, 0.6], [5.63, 67, 0.37], [6, 70, 2.6], [9, 67, 0.6], [9.63, 69, 0.37], [10, 72, 1.6], [12, 69, 1.6], [13.63, 67, 0.37], [14, 65, 1.6],
  [17, 62, 0.6], [17.63, 65, 0.37], [18, 72, 2.6], [21, 70, 0.6], [21.63, 69, 0.37], [22, 67, 1.6], [24, 67, 0.6], [24.63, 65, 0.37], [25, 63, 0.9], [26, 62, 2.6], [29, 60, 0.6], [29.63, 62, 0.37], [30, 65, 1.6],
];
/** What the accordion has, a tune from somewhere else: over Gm Gm E♭ E♭ Cm D7 Gm F. */
const AFAR: Sung = [
  [0, 67, 2.5], [2.63, 69, 0.37], [3, 70, 0.95], [4, 69, 1.5], [5.63, 67, 0.37], [6, 62, 1.9], [8, 67, 2.5], [10.63, 70, 0.37], [11, 72, 0.95], [12, 70, 3.2],
  [16, 75, 1.5], [17.63, 74, 0.37], [18, 72, 0.95], [19, 70, 0.95], [20, 69, 1.5], [21.63, 70, 0.37], [22, 66, 1.9], [24, 67, 5],
];
/** The bass alone, the phrase stood on its head: over E♭ E♭ Dm Dm Cm Cm F F. */
const BELOW: Sung = [
  [0, 39, 1.5], [1.63, 46, 0.37], [2, 50, 0.95], [3, 53, 0.95], [4, 50, 2.4], [6.63, 46, 0.37], [7, 43, 0.95], [8, 38, 1.5], [9.63, 45, 0.37], [10, 48, 0.95], [11, 53, 0.95], [12, 48, 2.4], [14.63, 45, 0.37], [15, 41, 0.95],
  [16, 36, 1.5], [17.63, 43, 0.37], [18, 46, 0.95], [19, 51, 0.95], [20, 46, 2.4], [22.63, 43, 0.37], [23, 39, 0.95], [24, 41, 1.5], [25.63, 48, 0.37], [26, 51, 0.95], [27, 53, 0.95], [28, 51, 0.95], [29, 48, 0.95], [30, 45, 1.6],
];
/** Short, low, and it asks for an answer: over Gm Gm Cm Cm Am7♭5 D7 Gm Gm. */
const PUSHES: Sung = [
  [0.63, 62, 0.37], [1, 65, 0.6], [1.63, 67, 1.3], [4.63, 70, 0.37], [5, 67, 0.6], [5.63, 65, 0.37], [6, 67, 1.4], [8.63, 63, 0.37], [9, 67, 0.6], [9.63, 70, 1.3], [12.63, 72, 0.37], [13, 70, 0.6], [13.63, 67, 0.37], [14, 65, 1.4],
  [16.63, 63, 0.37], [17, 67, 0.6], [17.63, 72, 1.3], [20.63, 70, 0.37], [21, 69, 0.6], [21.63, 66, 0.37], [22, 62, 1.4], [24.63, 62, 0.37], [25, 65, 0.6], [25.63, 67, 2.2],
];
/** Out in the open: up first, then its own three times: over B♭ C9 E♭ F, twice. */
const OPENS_UP: Sung = [
  [0, 65, 0.6], [0.63, 69, 0.37], [1, 72, 1.6], [2.63, 74, 0.37], [3, 72, 0.95], [4, 70, 0.6], [4.63, 72, 0.37], [5, 74, 1.6], [6.63, 72, 0.37], [7, 69, 0.95], [8, 67, 0.6], [8.63, 70, 0.37], [9, 74, 1.6], [10.63, 72, 0.37], [11, 70, 0.95], [12, 72, 1.9], [14, 67, 0.95],
  [16, 72, 1.6], [17.63, 69, 0.37], [18, 62, 0.95], [19, 65, 0.95], [20, 74, 1.6], [21.63, 70, 0.37], [22, 64, 0.95], [23, 67, 0.95], [24, 74, 1.6], [25.63, 70, 0.37], [26, 65, 0.95], [27, 67, 0.95], [28, 72, 2.6],
];
/** Its own in the tunnel, half as fast: over Gm E♭ Am7♭5 D7, two bars each. */
const IN_THE_DARK: Sung = [[0, 72, 2.8], [3, 69, 0.9], [4, 62, 1.8], [6, 65, 1.8], [8, 74, 2.8], [11, 70, 0.9], [12, 65, 1.8], [14, 67, 1.8], [16, 72, 2.8], [19, 67, 0.9], [20, 63, 1.8], [22, 60, 1.8], [24, 70, 2.8], [27, 69, 0.9], [28, 66, 3.4]];

/** Eight bars, a chord each. `by`: who sings; `answers`: the vibraphone says something every other bar; `rolls`: it runs along in broken chords;
 * `rests`: it is silent. */
interface Section { chords: readonly Chord[]; sung?: Sung; by?: 'accordion' | 'bass'; vibes?: 'answers' | 'rolls' | 'rests' }
const LAMP = [Bb, Bb, Eb, Ebm, Dm, Db, Cm, Fs], WINDOW = [Gm, C9, F, Dm, Gm, C9, Cm, Fs], GLIDE = [Bb, Eb, Bb, Eb, Bb, Eb, Cm, Fs], ROUND = [Bb, G9, Cm, F13, Dm, G9, Cm, Fs];
const WALL = [Gm, Gm, Eb, Eb, Cm, D7, Gm, Fs], NIGHT = [Eb, Eb, Dm, Dm, Cm, Cm, Fs, F13], GRADE = [Gm, Gm, Cm, Cm, A_, D7, Gm, Gm], SLIDE = [Eb9, D7, Gm, C9, Eb9, D7, Cm, F13], OPEN = [Bb, C9, Eb, Fs, Bb, C9, Eb, Fs];
const DARK = [Gm, Gm, Eb, Eb, A_, A_, D7, D7], FLOOR = [Gm, Gm, EbG, EbG, CG, CG, DF, DF];
const FORM: Record<'car' | 'grade' | 'open' | 'tunnel', readonly Section[]> = {
  car: [
    { chords: GLIDE, vibes: 'rolls' },
    { chords: LAMP, sung: OWN },
    { chords: ROUND, vibes: 'answers' },
    { chords: WINDOW, sung: RISES },
    { chords: LAMP, sung: OWN },
    { chords: NIGHT, sung: BELOW, by: 'bass', vibes: 'rests' },
    { chords: WALL, sung: AFAR, by: 'accordion' },
    { chords: GLIDE, vibes: 'answers' },
    { chords: LAMP, sung: OWN, by: 'bass' },
    { chords: ROUND, vibes: 'rolls' },
    { chords: NIGHT, vibes: 'rests' },
    { chords: WINDOW, sung: RISES, by: 'accordion' },
    { chords: NIGHT, vibes: 'answers' },
  ],
  grade: [{ chords: GRADE, sung: PUSHES }, { chords: SLIDE, vibes: 'answers' }, { chords: LAMP, sung: OWN }, { chords: GRADE, vibes: 'rests' }, { chords: GRADE, sung: PUSHES, by: 'bass' }, { chords: WINDOW, sung: RISES }, { chords: SLIDE, vibes: 'rolls' }],
  open: [{ chords: OPEN, sung: OPENS_UP }, { chords: WINDOW, vibes: 'rolls' }, { chords: OPEN, sung: OPENS_UP, by: 'accordion' }, { chords: WINDOW, sung: RISES }],
  tunnel: [{ chords: DARK, sung: IN_THE_DARK }, { chords: FLOOR, vibes: 'answers' }, { chords: WALL, sung: AFAR, by: 'accordion', vibes: 'rests' }, { chords: FLOOR, vibes: 'rests' }],
};
type World = keyof typeof FORM;
/** Where it may begin: with nobody singing yet. */
const BEGINS = [0, 2, 7] as const;
const BARS = 8, LONG = 4 * BARS;
/** A section comes up and draws back a little, bar by bar, dB. */
const ARC = [-0.8, -0.4, 0, 0.3, 0.5, 0.5, 0.1, -0.7] as const;

// How each scene plays it.

type Beats = readonly (readonly [at: number, db: number])[];
/** Where chords are struck, how long they stand, dB. */
type Strikes = readonly (readonly [at: number, long: number, db: number])[];
/** `bass`: it rests; two notes a bar; it walks, four; it is held with the bow; it drives, in broken eighths. */
interface Dress { world: World; bass: 'rests' | 'two' | 'walks' | 'bowed' | 'drives'; wheels: readonly Beats[]; brushes: readonly Beats[]; taps: readonly Beats[]; strikes: readonly Strikes[]; on: 'vibes' | 'echo'; tones: number }

const SLOWLY: readonly Beats[] = [[[3.63, -6], [4, -2]], [[3.63, -6], [4, -2]], [[1.63, -8], [2, -5], [3.63, -6], [4, -2]], [[1.63, -7], [2, -3]]];
const GLIDES: readonly Beats[] = [[[3.63, -7], [4, -3]], [[1.63, -9], [2, -5]], []];
const RIDES: readonly Beats[] = [[[1.63, -6], [2, -2], [3.63, -5], [4, -1]], [[1.63, -6], [2, -2], [3.63, -5], [4, -1]], [[1, -8], [1.63, -6], [2, -2], [3.63, -5], [4, -1]], [[3.63, -5], [4, -1]]];
const CLIMBS: readonly Beats[] = [[[1, -5], [1.63, -5], [2, -1], [3, -5], [3.63, -5], [4, 0]], [[1, -5], [1.63, -5], [2, -1], [2.63, -7], [3, -5], [3.63, -5], [4, 0]]];
const RUNS: readonly Beats[] = [[0, 1, 2, 3].flatMap((b): Beats => [[b + OFF, -4], [b + 1, b % 2 ? 0 : -2]]), [[0.63, -4], [1, -2], [1.63, -4], [2, -1], [3, -2], [3.63, -4], [4, 0]]];
const WALLS: readonly Beats[] = [[[0, 0], [0.26, -3], [2, -1], [2.26, -4]], [[0, 0], [0.26, -3], [2, -1], [2.26, -4]], [[0, 0], [0.26, -3], [2, -1], [2.26, -4], [3.4, -8]], [[0, 0], [0.26, -3], [1, -8], [2, -1], [2.26, -4]], [[0, 0], [0.26, -3], [2.5, -4], [2.76, -6]]];
const RACES: readonly Beats[] = [[[0, 0], [0.26, -4], [1, -5], [2, -1], [2.26, -5], [3, -5]], [[0, 0], [0.26, -4], [1, -4], [1.26, -7], [2, -1], [2.26, -5], [3, -4], [3.63, -5]], [[0, 0], [0.26, -4], [1, -5], [2, -1], [2.26, -5], [3, -4], [3.26, -7]]];
const NONE: readonly Beats[] = [[]];
const ROUNDS: readonly Beats[] = [[[0, -1], [2, 0]], [[0, 0], [1, -5], [2, -1]], [[0, -1], [2, 0], [3, -5]]], CIRCLES: readonly Beats[] = [[[0, -1], [1, 0], [2, -1], [3, 0]], [[0, -1], [1, 0], [2, -1], [2.63, -6], [3, 0]]];
const BACK: readonly Beats[] = [[[1, -2], [3, 0]], [[1, -2], [3, 0]], [[1, -2], [2.63, -8], [3, 0]], [[1, -2], [3, 0], [3.63, -7]]];
/** Over into the next section. */
const TURNS: readonly Beats[] = [[[1, -2], [2.63, -5], [3, -1], [3.33, -4], [3.67, -2]], [[1, -2], [2, -5], [2.33, -6], [2.67, -4], [3, 0], [3.63, -4]]];
const SHUFFLE: readonly Beats[] = [[[0.63, -7], [1, -1], [1.63, -7], [2.63, -7], [3, 0], [3.63, -6]], [[1, -1], [1.63, -7], [2, -8], [2.63, -7], [3, 0]], [[0.63, -8], [1, -1], [2.63, -6], [3, 0], [3.63, -6]]];
const CALM: readonly Strikes[] = [[[0, 3.3, 0]], [[0, 3.3, 0]], [[1, 2.4, -1]], [[0, 1.4, 0], [2.63, 1.2, -3]], []];
const ALONE: readonly Strikes[] = [[[0, 3.9, 0]], [[0, 3.9, 0]], [[0.63, 3.2, 0]], [[1, 2.9, 0]], [[2, 1.9, -1]]];
const HARDLY: readonly Strikes[] = [[[0, 3.8, -4]], [[0, 3.8, -4]], [[2, 1.8, -5]], [[1, 2.8, -5]], []];
const LIGHT: readonly Strikes[] = [[[0, 1.4, 0], [1.63, 2, -2]], [[1.63, 2, -1]], [[0, 1.4, 0], [2.63, 1.2, -2]], [[1, 0.9, -1], [2.63, 1.2, -1]], [[0, 3.3, 0]], [[0.63, 1, -1], [3, 0.8, -2]]];
const STABS: readonly Strikes[] = [[[0.63, 0.5, 0], [2.63, 0.6, -1]], [[1.63, 0.5, 0], [3.63, 0.34, -2]], [[0, 0.5, 0], [1.63, 1.3, -1]], [[0.63, 0.5, 0], [2, 0.4, -2], [3.63, 0.34, -1]], [[1.63, 0.5, 0]]];
const DRESS: Record<Scene, Dress> = {
  door: { world: 'car', bass: 'rests', wheels: SLOWLY, brushes: NONE, taps: NONE, strikes: ALONE, on: 'vibes', tones: 4 },
  cards: { world: 'car', bass: 'two', wheels: SLOWLY, brushes: ROUNDS, taps: NONE, strikes: CALM, on: 'vibes', tones: 3 },
  whole: { world: 'car', bass: 'two', wheels: RIDES, brushes: CIRCLES, taps: BACK, strikes: LIGHT, on: 'vibes', tones: 3 },
  costs: { world: 'grade', bass: 'walks', wheels: CLIMBS, brushes: CIRCLES, taps: SHUFFLE, strikes: STABS, on: 'vibes', tones: 3 },
  them: { world: 'open', bass: 'walks', wheels: RUNS, brushes: CIRCLES, taps: SHUFFLE, strikes: LIGHT, on: 'vibes', tones: 4 },
  you: { world: 'tunnel', bass: 'bowed', wheels: WALLS, brushes: NONE, taps: NONE, strikes: HARDLY, on: 'echo', tones: 2 },
  both: { world: 'tunnel', bass: 'drives', wheels: RACES, brushes: NONE, taps: SHUFFLE, strikes: STABS, on: 'vibes', tones: 3 },
};

/** What the vibraphone answers: when, how high (a step is about a third), how long. Some are the phrase itself. */
type Figure = readonly (readonly [at: number, step: number, long: number])[];
const ANSWERS: readonly Figure[] = [
  [[0, 4, 1.6], [1.63, 3, 0.37], [2, 1, 0.95], [3, 2, 0.95]], [[1, 0, 0.6], [1.63, 1, 0.37], [2, 3, 1.8]], [[0.63, 3, 0.37], [1, 2, 0.95], [2.63, 0, 0.37], [3, 1, 0.95]],
  [[1.63, 0, 0.37], [2, 1, 0.6], [2.63, 2, 0.37], [3, 4, 0.95]], [[1, 4, 0.6], [1.63, 3, 0.37], [2, 1, 1.8]], [[2, 1, 0.6], [2.63, 2, 0.37], [3, 0, 0.95]],
];
const ROLLS: readonly Figure[] = [
  [[0, 0, 0.6], [0.63, 1, 0.37], [1, 2, 0.6], [1.63, 3, 1.3], [3, 2, 0.95]], [[0, 3, 0.6], [0.63, 2, 0.37], [1, 1, 1.6], [2.63, 2, 0.37], [3, 0, 0.95]], [[0.63, 1, 0.37], [1, 2, 0.6], [1.63, 4, 0.37], [2, 3, 0.95], [3, 1, 0.95]],
  [[0, 0, 0.95], [1, 2, 0.6], [1.63, 1, 0.37], [2, 3, 0.6], [2.63, 2, 1.3]], [[0, 2, 1.6], [1.63, 0, 0.37], [2, 1, 0.95], [3, 3, 0.95]],
];
/** In the dark one note is much. */
const DROPS: readonly Figure[] = [[[0, 3, 3]], [[1, 2, 0.9], [2, 0, 1.8]], [[2, 4, 1.8]], [[0, 1, 1.8], [3, 2, 0.9]]];

const LOWEST = 36, HIGHEST = 52;
/** The G that says "their turn": in the tunnel, where a note is heard alone, nobody strikes it but in the phrase. */
const THEIRS = 67;
const octaves = (pc: number, low: number, high: number): number[] => Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((p) => p % 12 === pc % 12);
/** How far a bass likes to go from one note to the next: a step best, never to stand. */
const far = (d: number): number => { const n = Math.abs(d); return n === 0 ? 5 : n <= 2 ? 0 : n <= 4 ? 0.7 : n <= 7 ? 1.5 : 4; };

/** The bars from `seed` on. */
export function begin(seed: number): { bar(scene: Scene): Note[] } {
  const rng = seeded(seed), chance = (p: number) => rng() < p, one = <T>(of: readonly T[]): T => of[Math.floor(rng() * of.length)];
  const nth: Record<World, number> = { car: one(BEGINS) - 1, grade: -1, open: -1, tunnel: -1 };
  const heard = new Map<Sung, number>();
  let world: World = 'car', now: Section = FORM.car[0], k = BARS, sung: Sung = [], figure: Figure = ANSWERS[0], lay: readonly number[] = [57, 62, 65], low = 46;
  /** What sounds, with a pitch: beats of this section. Whatever comes to it is asked whether it rubs. */
  let sounds: { pitch: number; from: number; to: number }[] = [];

  const at = (beat: number): Chord => now.chords[Math.min(BARS - 1, Math.max(0, Math.floor(beat / 4)))];
  const after = (): Chord => (k < BARS - 1 ? now.chords[k + 1] : FORM[world][(nth[world] + 1) % FORM[world].length].chords[0]);
  const clear = (pitch: number, from: number, to: number): boolean => !sounds.some((s) => s.from < to && s.to > from && rubs(s.pitch, pitch));

  /** What has been sung comes back changed: a note early or late, a short one left out, one more at the end of a long one. The fourth time it is plain again. */
  const varied = (phrase: Sung): Sung => {
    const times = heard.get(phrase) ?? 0, notes = phrase.map((n) => [...n] as [number, number, number]);
    heard.set(phrase, times + 1);
    for (let turn = 0; turn < 2 * (times % 4); turn++) {
      const i = 1 + Math.floor(rng() * (notes.length - 2)), [b, p, long] = notes[i], before = notes[i - 1], early = 1 - OFF;
      if (long < 0.5) {
        before[2] = Math.max(before[2], b + long - before[0]);
        notes.splice(i, 1);
      } else if (long > 2.2) {
        const ends = b + Math.floor(long - 0.2), next = [2, -2, 3, -3, 1, -1].map((d) => p + d).find((q) => at(ends).has.includes(q % 12));
        if (next !== undefined && ends < LONG - 1) notes.splice(i, 1, [b, p, ends - b - early], [ends - early, next, early], [ends, p, 0.9]);
      } else if (b % 1 === 0 && before[0] + before[2] > b - 0.5 && before[2] > 0.9 && b % 4 && chance(0.6)) {
        before[2] = b - early - before[0];
        notes[i] = [b - early, p, long + early];
      } else if (b % 1 === 0 && long > 0.8 && notes[i + 1][0] > b + 0.9) notes[i] = [b + OFF, p, long - OFF];
    }
    return notes.filter(([b], i) => !notes[i + 1] || notes[i + 1][0] - b > 0.2);
  };

  const open = (scene: Scene): void => {
    ({ world } = DRESS[scene]);
    nth[world] += 1;
    now = FORM[world][nth[world] % FORM[world].length];
    sounds = sounds.map((s) => ({ ...s, from: s.from - 4 * k, to: s.to - 4 * k }));
    k = 0;
    sung = now.sung ? varied(now.sung) : [];
    figure = one(now.vibes === 'rolls' ? ROLLS : ANSWERS);
  };

  /** `tones` of a chord, laid as near as can be to where the mallets were; what would rub is left out. */
  const laid = ({ tones }: Chord, many: number, from: number, to: number): readonly number[] => {
    let ways: number[][] = [[]];
    for (const tone of tones.slice(0, many)) {
      const more = ways.flatMap((way) => octaves(tone, 53, 68).filter((p) => clear(p, from, to) && !sounds.some((s) => s.pitch === p && Math.abs(s.from - from) < 0.5) && way.every((q) => Math.abs(p - q) > 1 && !rubs(p, q))).map((p) => [...way, p]));
      if (more.length) ways = more;
    }
    const cost = (way: number[]) => way.reduce((sum, p) => sum + Math.min(...lay.map((q) => Math.abs(p - q))), 0) + 0.3 * Math.abs(way.reduce((a, b) => a + b, 0) / way.length - 60) + 2 * rng();
    const [best] = ways.filter((way) => way.length).map((way) => ({ way, cost: cost(way) })).sort((a, b) => a.cost - b.cost);
    return (lay = best ? best.way.sort((a, b) => a - b) : lay) && (best?.way ?? []);
  };

  /** A way for the bass through this bar to the root of the next: all are weighed, and one of the best is gone. */
  const walks = (from: number): number[] => {
    const here = at(from), next = after(), [goal] = octaves(next.bass, LOWEST, HIGHEST).sort((a, b) => Math.abs(a - low) - Math.abs(b - low));
    const able = (beat: number, pitches: number[]) => pitches.filter((p) => p >= LOWEST && p <= HIGHEST && clear(p, from + beat, from + beat + 0.95));
    const all = Array.from({ length: HIGHEST - LOWEST + 1 }, (_, i) => LOWEST + i), fifth = here.bass + 7;
    const first = able(0, from % LONG && here === at(from - 1) ? [...octaves(fifth, LOWEST, HIGHEST), ...octaves(here.tones[0], LOWEST, HIGHEST)] : octaves(here.bass, LOWEST, HIGHEST));
    const between = all.filter((p) => here.has.includes(p % 12) || p % 12 === here.bass % 12), [second, third] = [able(1, between), able(2, between)];
    const last = able(3, [goal - 1, goal + 1, goal - 2, goal + 2, goal + 7, goal - 5]);
    let best = { cost: Infinity, way: [low] };
    for (const a of first) for (const b of second) for (const c of third) for (const d of last) {
      const cost = 0.6 * far(a - low) + far(b - a) + far(c - b) + far(d - c) + 0.5 * far(goal - d) + (c === a ? 1.5 : 0) + 1.6 * rng();
      if (cost < best.cost) best = { cost, way: [a, b, c, d] };
    }
    return best.way;
  };

  return { bar(scene) {
    const dress = DRESS[scene];
    if (k >= BARS || (dress.world !== world && k % 2 === 0)) open(scene);
    const from = 4 * k, here = at(from), notes: Note[] = [], { on } = dress;
    sounds = sounds.filter((s) => s.to > from);
    const say = (by: On, beat: number, more: Omit<Note, 'on' | 'at'> = {}) => {
      const { pitch, long = 0 } = more;
      notes.push({ on: by, at: beat, ...more, db: MIX[by] + ARC[k] + (more.db ?? 0) });
      if (pitch !== undefined) sounds.push({ pitch, from: from + beat, to: from + beat + long });
    };
    const sings = sung.length > 0 && now.vibes !== 'rests' && !now.by, thin = scene === 'door' || scene === 'cards';
    /** Twenty seconds in which the train only glides. */
    const glides = thin && now.vibes === 'rests' && (scene === 'door' || !now.sung);

    // The phrase. All else gives way to it.
    const singer: On = now.by ?? on;
    for (const [beat, pitch, long] of sung) {
      if (beat < from || beat >= from + 4 || (singer === 'bass' && dress.bass === 'rests')) continue;
      const lower = now.by === 'bass' && pitch > 57 ? 24 : 0, p = pitch - lower < LOWEST ? pitch - lower + 12 : pitch - lower;
      const free = Math.min(long, ...sung.filter(([b]) => b > beat).map(([b]) => b - beat)) - 0.03;
      say(singer, beat - from + (singer === 'vibes' ? 0.015 * rng() : 0), { pitch: p, long: free, db: (long >= 1.4 ? 1 : long < 0.5 ? -2 : 0) + rng() - 0.5 + (singer === 'accordion' && scene === 'them' ? 3.5 : 0) + (singer === 'bass' ? 1 : 0), pan: singer === 'accordion' ? 0.65 : singer === 'bass' ? -0.1 : 0.15 });
      if (singer === 'bass') low = p;
    }

    // The chords, softer under a phrase.
    if (now.vibes !== 'rests') {
      const many = sings ? 2 : dress.tones, strikes = sings && !thin ? one([...dress.strikes, ...CALM]) : one(dress.strikes);
      if (scene === 'door' && strikes.length) { // one after the other, upwards
        const start = strikes[0][0], wide = Math.min(one([0.12, 0.25, 0.37, 0.5, 0.63]), (3.9 - start) / 6);
        laid(here, many, from, from + 3.95).forEach((pitch, i) => say(on, start + i * wide, { pitch, long: 3.9 - start - i * wide, db: -3 + i * 0.6 + rng(), pan: -0.15 + i * 0.12 }));
      } else for (const [beat, long, db] of strikes) {
        if (now.vibes === 'rolls' && beat > 0) continue;
        laid(here, many, from + beat, from + beat + long).forEach((pitch, i) => say(on, beat + i * 0.012, { pitch, long: long - i * 0.012, db: db - (sings ? 6 : 4) + rng() - i * 0.5, pan: -0.1 + i * 0.1 }));
      }
    }

    // The bass.
    if (now.by !== 'bass' && !glides) {
      const { bass } = dress;
      const pluck = (beat: number, pitch: number, long: number, db = 0) => { say('bass', beat, { pitch, long, db: db + rng() - 0.5, pan: -0.1 }); low = pitch; };
      if (bass === 'walks' || (bass === 'two' && scene === 'whole' && now.vibes === 'answers' && k % 4 === 3)) walks(from).forEach((pitch, i) => pluck(i, pitch, 0.93, i ? -1 : 0));
      else if (bass === 'two') {
        const [a, , c, d] = walks(from), hold = (pitches: number[], beat: number, long: number) => pitches.find((p) => p >= LOWEST && p <= HIGHEST && clear(p, from + beat, from + beat + long));
        const root = hold([a, here.bass, here.bass + 12], 0, 1.85), fifth = octaves(here.bass + 7, LOWEST, HIGHEST).sort((p, q) => Math.abs(p - low) - Math.abs(q - low)), other = hold(chance(0.7) ? [...fifth, c] : [c, ...fifth], 2, 1.5);
        const waits = thin && k % 2 === 1 && here === at(from - 1) && chance(0.5), stands = !waits && thin && chance(0.3) && root !== undefined && clear(root, from, from + 3.4); // it lets a beat go by; it lets one note stand
        if (root !== undefined && !waits) pluck(0, root, stands ? 3.4 : 1.85);
        if (other !== undefined && !stands) pluck(2, other, 1.5, -1.5);
        if (d !== undefined && !stands && chance(thin ? 0.2 : 0.45) && clear(d, from + 3.63, from + 3.97)) pluck(3.63, d, 0.33, -3);
      } else if (bass === 'drives') {
        const deep = here.bass, fifth = [deep + 7, deep - 5, deep + 12].find((p) => p >= LOWEST && p <= HIGHEST && clear(p, from + 1, from + 3.95)) ?? deep;
        for (const [beat, high, db] of one([[[0, 0, 0], [0.63, 0, -4], [1, 1, -2], [2, 0, -1], [2.63, 0, -4], [3, 1, -2]], [[0, 0, 0], [0.63, 0, -4], [1.63, 1, -2], [2, 0, -1], [3, 1, -2], [3.63, 0, -4]]] as const)) if (clear(high ? fifth : deep, from + beat, from + beat + 0.33)) pluck(beat, high ? fifth : deep, 0.33, db);
      } else if (bass === 'bowed' && (k === 0 || here !== at(from - 1) || k % 2 === 0)) {
        const long = k + 1 < BARS && at(from + 4) === here ? 6.4 : 3.3; // the bow is lifted before it turns
        if (clear(here.bass, from, from + long)) say('bow', 0, { pitch: here.bass, long, db: rng() - 0.5, pan: -0.1 });
      }
    }

    // What the vibraphone says between.
    const says = now.vibes === 'rolls' ? !(thin && k % 2 && chance(0.6)) : now.vibes === 'answers' && k % 2 === 1 && !(thin && chance(0.3));
    if (says) {
      if (chance(now.vibes === 'rolls' ? 0.5 : 0.45)) figure = one(now.vibes === 'rolls' ? ROLLS : ANSWERS);
      let was = 0;
      for (const [beat, step, long] of on === 'echo' ? one(DROPS) : figure) {
        if (now.vibes === 'rolls' && beat && chance(0.12)) continue;
        const height = 61 + 3 * step, [pitch] = Array.from({ length: 20 }, (_, i) => 57 + i).filter((p) => p !== was && !(on === 'echo' && p === THEIRS) && here.has.includes(p % 12) && clear(p, from + beat, from + beat + long)).sort((p, q) => Math.abs(p - height) - Math.abs(q - height));
        if (pitch === undefined) continue;
        was = pitch;
        say(on, beat + 0.015 * rng(), { pitch, long: long - 0.03, db: (now.vibes === 'rolls' ? -2.5 : -0.5) + (long < 0.5 ? -2 : 0) + rng() - 0.5, pan: 0.15 });
      }
    }

    // The wheels, and the brushes.
    const tunnel = dress.world === 'tunnel', bare = glides || (now.sung === BELOW && scene === 'cards');
    for (const [beat, db] of one(glides ? GLIDES : dress.wheels)) say(tunnel ? 'rail' : 'wheel', beat + 0.01 * rng(), { db: db + rng() - 0.5, pan: beat % 1 ? -0.3 : 0.3 });
    if (!bare) for (const [beat, db] of one(dress.brushes)) say('stir', Math.max(0, beat - 0.1), { db: db + rng() - 0.5, pan: -0.25 });
    for (const [beat, db] of one(k === BARS - 1 && dress.taps !== NONE && chance(0.6) ? TURNS : dress.taps)) say('tap', beat + 0.01 * rng(), { db: db + rng() - 0.5, pan: -0.2 });
    if (tunnel && chance(0.3)) say('niche', one([0.5, 1.5, 2.5]), { pan: one([-0.6, 0.6]) });
    k += 1;
    return notes;
  } };
}

/** Of twenty lives so many are left, and it goes into the tunnel, or out into the open: the last three of a match's thirteen turns, in 56 of 60
 * matches that the computer played against itself. With five, as the wind in `rooms` has it, it was not heard in 17 of them. */
const NEAR = 7;
/** So many are left to one of them, or so many creatures lie in the graveyards, and it has begun to cost: from the eighth turn or so. */
const COSTS = 14, FALLEN = 3;
const s = (seconds: number): number => seconds / BEAT;
const ends = (on: On, seconds: number, pitch: number, long: number, db = 0, pan = 0): Note => ({ on, at: s(seconds), pitch, long: s(long), db: MIX[on] + db, pan });
const rolled = (on: On, seconds: number, apart: number, pitches: readonly number[], long: number, db = 0): Note[] => pitches.map((pitch, i) => ends(on, seconds + i * apart, pitch, long, db, -0.15 + 0.12 * i));

export default {
  beat: BEAT, beats: 4, gain: -1,
  instruments, scenes: SCENES,
  scene(at): Scene {
    if (at.page !== 'match') return at.page === 'door' ? 'door' : 'cards';
    const { you, foe, cards } = at.board, [mine, theirs] = [you.life <= NEAR, foe.life <= NEAR];
    if (mine || theirs) return mine && theirs ? 'both' : mine ? 'you' : 'them';
    const fallen = [...you.graveyard, ...foe.graveyard].filter((id) => cards[id]?.types?.includes('Creature')).length;
    return Math.min(you.life, foe.life) <= COSTS || fallen >= FALLEN ? 'costs' : 'whole';
  },
  begin,
  ends: {
    // An A under the bow and nothing decided over it: it can go to D major and to D minor.
    holds: [ends('bow', 0.25, 45, 5), ends('bow', 5.6, 45, 5, -1), ...rolled('echo', 0.4, 0.35, [57, 62, 64], 3, -2)], // the last page comes 1.1 to 1.5 s after the blow
    // The horn stands at 0.55 s, in D major: the band falls in with it, and then has its phrase there.
    win: [
      ends('bass', 0.32, 45, 0.2, -1), ends('bass', 0.55, 38, 2.4, 1), ...rolled('vibes', 0.55, 0.03, [54, 57, 59, 64], 2.6, -2),
      ends('vibes', 1.6, 76, 0.95, 1, 0.15), ends('vibes', 2.6, 73, 0.22, -1, 0.15), ends('vibes', 2.85, 66, 0.6, 0, 0.15), ends('vibes', 3.48, 69, 3, 1, 0.15), ends('bass', 3.48, 38, 3), ...rolled('vibes', 3.5, 0.06, [54, 59, 64], 3, -4),
    ],
    // It has come to a stand at 0.4 s, in D minor. Once more its phrase, low, and slower and slower.
    loss: [
      ends('bow', 0.42, 43, 1.4, 0), ...rolled('echo', 0.42, 0.05, [58, 62, 65], 1.4, -3),
      ends('bow', 1.95, 38, 5), ends('echo', 1.95, 64, 0.9, 1, 0.1), ends('echo', 2.95, 60, 0.35, -1, 0.1), ends('echo', 3.4, 53, 0.75, 0, 0.1), ends('echo', 4.25, 57, 3, 1, 0.1),
    ],
  },
} satisfies Music<MagicBoard, Scene>;

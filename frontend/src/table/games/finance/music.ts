/**
 * The music of Finance: a small street band behind the parade. A tuba walks on the one, a banjo or an old piano answers it, brushes keep the
 * step, a clarinet has the tune; now and then somebody in an office types along. F major, two beats to a measure, 108 of them a minute, swung.
 *
 * The tune is the pump (`PUMP`): down on a low C, up on a note above it, down again, up a half step higher; and when the balloon is full it lets
 * go. The second strain is the same air going out, C♯ C B B♭ A (`LEAK`). Both come back changed (`varied`), by somebody else, over another step.
 * The Rate and the Debt make them hurry, and that is meant word for word: the piece has a clock of its own (`PACE`) that runs faster bar by bar.
 * When you are nearly gone the band has left: a tuba tries the pump alone and a drum is a heart. When they are, it is the whole parade.
 * No bell in it, for bells tell the turn, an order and the great danger; and no drum with sticks: that is somebody who steps forward to attack.
 */
import type { Music, Note } from '../../audio';
import { knock, note, thud } from '../../audio/stuff';
import { seeded, type Synth } from '../../audio/synth';
import { rubs } from '../../audio/written';
import type { FinanceBoard } from './types';

const SCENES = ['door', 'whole', 'costs', 'hurry', 'you', 'them', 'both'] as const;
export type Scene = (typeof SCENES)[number];
/** Half a measure. The music is written in quarters, two of them a beat, four a measure; a bar of the player is two measures long. */
const BEAT = 60 / 108, Q = 2, MEASURE = 4, BARS = 4;

// What it is played on.

/** A string, plucked `where` of its length from its end: what is in the loop goes round and loses a little of its highs each time. It is reckoned
 * here and not wired up, because a loop of nodes cannot be as short as a string. */
function string(s: Synth, f: number, seconds: number, ring: number, dull: number, where: number): AudioNode {
  const rate = s.ctx.sampleRate, n = Math.round(rate / f), buffer = s.ctx.createBuffer(1, Math.ceil(rate * seconds), rate), x = buffer.getChannelData(0);
  const up = Math.max(1, Math.round(n * where)), keeps = 10 ** ((-3 * n) / (rate * ring));
  for (let i = 0; i < n; i++) x[i] = (i < up ? 1 - up / n : -up / n) * s.between(0.85, 1.15);
  for (let i = n; i < x.length; i++) x[i] = keeps * ((1 - dull) * x[i - n] + (dull / 2) * ((x[i - n - 1] ?? 0) + x[i - n + 1]));
  const source = s.ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = (f * n) / rate;
  source.start(0);
  return source;
}
const lifts = (s: Synth, freq: number, q: number, db: number): BiquadFilterNode => {
  const f = s.filter('peaking', freq, q);
  f.gain.value = db;
  return f;
};

/** A tone by its overtones, from none on: how much there is of each. */
function waves(s: Synth, f: number, seconds: number, much: readonly number[]): OscillatorNode {
  const tone = s.osc('sine', f, 0, seconds);
  tone.setPeriodicWave(s.ctx.createPeriodicWave(new Float32Array(much.length), Float32Array.from(much)));
  return tone;
}
const BRASS = [0, 0.75, 1, 0.8, 0.55, 0.36, 0.22, 0.13, 0.07, 0.04];
/** The overtones of a reed, low on the instrument (hollow: every other one is missing) and high on it. */
const HOLLOW = [0, 1, 0.03, 0.5, 0.05, 0.24, 0.05, 0.12, 0.05, 0.06, 0.03, 0.03], CLEAR = [0, 1, 0.17, 0.16, 0.06, 0.04, 0.02, 0.02, 0.01, 0.01, 0, 0];
/** `from`: so many cents under its note it begins, and is there after `glides`. */
function reed(s: Synth, f: number, seconds: number, from: number, glides: number): void {
  const high = Math.min(1, Math.max(0, Math.log2(f / 262))), tone = waves(s, f, seconds, HOLLOW.map((a, i) => a + (CLEAR[i] - a) * high)), breath = s.env(0, 0.03, 0.4, 0.05, 0.02);
  tone.detune.setValueAtTime(-from, 0);
  tone.detune.setTargetAtTime(0, 0.01, glides / 3);
  const waver = s.ctx.createGain();
  waver.gain.setValueAtTime(0, 0.22);
  waver.gain.linearRampToValueAtTime(9, 0.6); // cents
  s.osc('sine', s.vary(5.4, 0.04), 0, seconds).connect(waver).connect(tone.detune);
  const loud = s.ctx.createGain(), open = s.filter('lowpass', f * 1.5, 0.6);
  loud.gain.setValueAtTime(0, 0);
  loud.gain.linearRampToValueAtTime(1, 0.028);
  loud.gain.setTargetAtTime(0.74, 0.05, 0.12);
  loud.gain.setTargetAtTime(0, seconds - 0.4, 0.09);
  open.frequency.setValueAtTime(f * 1.5, 0);
  open.frequency.linearRampToValueAtTime(Math.min(1900, f * 4.5), 0.05);
  open.frequency.setTargetAtTime(Math.min(1550, f * 3), 0.06, 0.15);
  s.hall(0.55, 1700, -13, () => { // the houses
    s.chain(tone, open, loud);
    s.chain(s.noise(0, 0.5), s.filter('bandpass', f * 2.4, 0.9), breath);
  });
}
const FALLS = 0.3;
/** A tuba: "oom". `far`: the street is empty, and it comes back from the houses. */
function horn(s: Synth, f: number, stays: number, far = false): void {
  const draw = () => {
    const loud = s.env(0, 0.024, far ? 1.5 : 0.9, 1, stays), open = s.filter('lowpass', f * 2, 0.9);
    open.frequency.setValueAtTime(f * 2, 0);
    open.frequency.linearRampToValueAtTime(560 + f * 4, 0.05);
    open.frequency.setTargetAtTime(340 + f * 2.4, 0.06, 0.12);
    const tone = waves(s, f, stays + 1.6, BRASS);
    tone.detune.setValueAtTime(-55, 0);
    tone.detune.linearRampToValueAtTime(0, 0.055);
    s.chain(tone, open, loud);
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: 310, q: 0.9, attack: 0.01, peak: 0.2 }); // the lips
  };
  if (far) s.hall(1.5, 800, -10, draw);
  else draw();
}

const instruments: Music['instruments'] = {
  tuba: { drawn: [38, 43, 48, 53], seconds: 1.5, lets: 0.08, draw: (s, f) => horn(s, f, 0.35) },
  /** The same one, alone in the street. */
  lone: { drawn: [38, 44, 50], seconds: 3.6, lets: 0.7, draw: (s, f) => horn(s, f, 0.9, true) },
  banjo: { drawn: [57, 61, 65], takes: 2, seconds: 0.9, lets: 0.07, draw(s, f) {
    s.through([s.filter('highpass', 170), lifts(s, 520, 1, 5), lifts(s, 1150, 1.2, 4), s.filter('lowpass', 1750, 0.6)], () => {
      s.chain(string(s, f, 0.9, 0.8, 0.32, s.between(0.12, 0.16)));
      knock(s, 0, 430, 0.35, 0.03); // its skin
    });
  } },
  /** An old upright, its strings no longer quite together. */
  piano: { drawn: [57, 62, 67, 72, 77, 82, 87], seconds: 1.7, lets: 0.1, draw: (s, f) => s.hall(0.4, 1800, -14, () => {
    for (const [off, much] of [[1, 0.5], [1.003, 0.2]]) s.modal(0.001, [1, 0.6, 0.36, 0.2, 0.1, 0.06].map((amp, i) => ({ f: f * off * (i + 1) * Math.sqrt(1 + 0.0004 * (i + 1) ** 2), decay: 2.2 * (i + 1) ** -0.5 * (440 / f) ** 0.4, amp: much * amp * Math.min(1, 300 / f) ** (0.35 * i) })));
    knock(s, 0, 700, 0.22, 0.016);
    knock(s, 0, 190, 0.2, 0.04);
  }) },
  clarinet: { drawn: [51, 55, 59, 63, 67, 71, 75, 79, 83], seconds: 1.8, lets: 0.07, draw: (s, f) => reed(s, f, 1.8, 26, 0.04) },
  /** It slides up into its note. */
  scoop: { drawn: [69, 73, 77], seconds: 1.8, lets: 0.07, draw: (s, f) => reed(s, f, 1.8, 210, 0.13) },
  /** Somebody in the crowd who knows the tune. */
  whistle: { drawn: [75, 81, 87], seconds: 1.9, lets: 0.09, draw: (s, f) => s.hall(0.9, 2200, -8, () => {
    const loud = s.swell(0, 0.06, 1.3, 0.4), tone = s.osc('sine', f, 0, 1.8), waver = s.ctx.createGain();
    tone.detune.setValueAtTime(-90, 0);
    tone.detune.linearRampToValueAtTime(0, 0.08);
    waver.gain.setValueAtTime(0, 0.12);
    waver.gain.linearRampToValueAtTime(20, 0.5);
    s.osc('sine', s.vary(5.6, 0.04), 0, 1.8).connect(waver).connect(tone.detune);
    s.chain(tone, loud);
    s.chain(s.noise(0, 1.8), s.filter('bandpass', f, 9), s.swell(0, 0.05, 1.2, 0.4, 0.2));
  }) },
  /** Brushes: one goes round on the skin, the other touches it. */
  sweep: { takes: 2, seconds: 0.42, draw: (s) => s.chain(s.noise(0, 0.4), s.filter('bandpass', s.vary(1050, 0.08), 0.6), s.swell(0, 0.13, 0.03, 0.22)) },
  tap: { takes: 3, seconds: 0.2, draw(s) {
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: s.vary(1250, 0.08), q: 0.7, attack: 0.003, peak: 0.7 });
    s.burst({ at: 0, dur: 0.05, type: 'lowpass', freq: 520, attack: 0.002, peak: 0.6 });
  } },
  /** The big drum, struck with felt. Alone it is a heart. */
  drum: { takes: 2, seconds: 0.9, draw: (s) => s.through([s.filter('lowpass', 460, 0.5)], () => thud(s, 0, 72, 0.3)) },
  /** A typewriter: the lever, and the letter on the paper. */
  key: { takes: 3, seconds: 0.14, draw(s) {
    s.burst({ at: 0, dur: 0.014, type: 'bandpass', freq: s.vary(1150, 0.1), q: 1.4, attack: 0.001, peak: 0.4 });
    s.burst({ at: 0.016, dur: 0.03, type: 'bandpass', freq: s.vary(1700, 0.08), q: 1.1, attack: 0.001, peak: 0.9 });
    s.modal(0.016, [{ f: s.vary(610, 0.05), decay: 0.06, amp: 0.4 }]);
  } },
  /** An adding machine: its handle runs over the teeth, and the sum falls (on the beat). */
  sum: { takes: 2, seconds: 0.6, draw(s) {
    for (let i = 0; i < 7; i++) s.burst({ at: i * 0.036, dur: 0.012, type: 'bandpass', freq: 900 + 70 * i, q: 1.6, attack: 0.001, peak: 0.5 });
    s.burst({ at: FALLS, dur: 0.05, type: 'lowpass', freq: 900, attack: 0.001, peak: 1 });
    s.modal(FALLS, [{ f: s.vary(235, 0.03), decay: 0.16, amp: 0.7 }, { f: s.vary(540, 0.03), decay: 0.09, amp: 0.4 }]);
  } },
};
/** How they stand to each other, dB. */
const MIX = { tuba: -6.5, lone: -2, banjo: -11, piano: -6, clarinet: -2.5, scoop: -2.5, whistle: -9, sweep: -26, tap: -24, drum: -8, key: -21.5, sum: -18.5 } as const;
type On = keyof typeof MIX;
type Lead = 'clarinet' | 'piano' | 'tuba' | 'whistle' | 'lone';

// Harmony: a chord for each beat, `.` the same once more; what stands behind a stroke is its bass.

/** Its root, third and fifth, and what else is in it. */
const CHORDS: Readonly<Record<string, readonly number[]>> = {
  F: [5, 9, 0, 2], F7: [5, 9, 0, 3], C: [0, 4, 7], C7: [0, 4, 7, 10], D7: [2, 6, 9, 0], G7: [7, 11, 2, 5], A7: [9, 1, 4, 7],
  Gm: [7, 10, 2, 5], Bb: [10, 2, 5], Bb7: [10, 2, 5, 8], Bbm: [10, 1, 5, 7], Bo: [11, 2, 5, 8], 'F#o': [6, 9, 0, 3], 'G#o': [8, 11, 2, 5], Fm: [5, 8, 0], Db: [1, 5, 8],
};
interface Chord { has: readonly number[]; bass: number; fifth: number }
const LOWEST = 36;
function chords(text: string): Chord[] {
  const all: Chord[] = [];
  for (const word of text.split(' ')) {
    const [name, under] = word.split('/'), has = CHORDS[name], root = has?.[0];
    all.push(word === '.' ? all[all.length - 1] : { has, bass: LOWEST + (under ? CHORDS[under][0] : root), fifth: LOWEST + (under ? root : has[2]) });
  }
  return all;
}

// Tunes: a note and how many quarters it stands; `-` a rest.

type Sung = readonly (readonly [at: number, pitch: number, long: number])[];
function tune(...lines: string[]): Sung {
  const words = lines.join(' ').split(' '), all: [number, number, number][] = [];
  for (let i = 0, at = 0; i < words.length; at += Number(words[i + 1]), i += 2) if (words[i] !== '-') all.push([at, Math.round(69 + 12 * Math.log2(note(words[i]) / 440)), Number(words[i + 1])]);
  return all;
}

const FULL = 'F C F Bbm Bb Bo F/C D7 G7 . C7 . F Bb F C7';
const PUMP = {
  chords: chords(`F C F . Gm . C7 . F C F7 . Bb Bbm F/C D7 ${FULL}`),
  sung: tune(
    'C4 .5 A4 1 C4 .5 Bb4 1 C4 .5 B4 1 C4 .5 C5 1.5 A4 .5 F4 1', 'D5 1.5 C5 .5 Bb4 1 G4 1 E4 1 G4 .5 A4 1.5 - 1',
    'C4 .5 A4 1 C4 .5 Bb4 1 C4 .5 B4 1 C4 .5 Eb5 1.5 C5 .5 A4 1', 'D5 1.5 Bb4 .5 Db5 1 Bb4 1 C5 1.5 A4 .5 F#4 1.5 - .5',
    'C4 .5 A4 1 C4 .5 Bb4 1 C4 .5 B4 1 C4 .5 C5 1 C4 .5 Db5 1 C4 .5 D5 1 C4 .5 F5 2 - .5', 'C5 1 A4 .5 C5 1.5 A4 1',
    'B4 1 D5 .5 F5 1.5 D5 1 C5 1 Bb4 .5 G4 1.5 E4 1', 'F4 2.5 - 5.5',
  ),
};
const LEAK = {
  chords: chords('A7 . . . D7 . . . G7 . . . C7 . . . A7 . D7 . G7 . C7 . F7 . Bb Bbm F/C D7 G7 C7'),
  sung: tune(
    'E4 .5 A4 .5 C#5 3 E5 1.5 C#5 .5 A4 1.5 - .5', 'F#4 .5 A4 .5 C5 3 D5 1.5 C5 .5 A4 1.5 - .5', 'D4 .5 G4 .5 B4 3 D5 1.5 B4 .5 G4 1.5 - .5', 'E4 .5 G4 .5 Bb4 3 C5 1.5 Bb4 .5 G4 1 - 1',
    'C#5 1.5 A4 .5 G4 1 A4 1 C5 1.5 A4 .5 F#4 1 A4 1', 'B4 1.5 G4 .5 F4 1 G4 1 Bb4 1.5 G4 .5 E4 1 G4 1', 'A4 1 C5 .5 Eb5 2.5 D5 2 Db5 1.5 - .5', 'C5 1.5 A4 .5 F#4 2 B4 1 D5 1 C5 1 E4 1',
  ),
};
/** The whole street, and in its second half the pump goes up to the top again. */
const PARADE = {
  chords: chords(`F . F7 . Bb . Bo . F/C . D7 . G7 . C7 . ${FULL}`),
  sung: [
    ...tune(
      'C5 .5 F5 1 D5 .5 C5 1 A4 1 C5 .5 Eb5 1 C5 .5 A4 1.5 - .5', 'Bb4 .5 D5 1 F5 .5 D5 1 Bb4 1 B4 .5 D5 1 F5 2 - .5',
      'C5 .5 F5 1 D5 .5 C5 1 A4 1 F#4 .5 A4 1 C5 .5 D5 1.5 - .5', 'B4 .5 D5 1 B4 .5 G4 1 D5 1 C5 1 Bb4 .5 G4 .5 E4 .5 G4 .5 C5 1',
    ),
    ...PUMP.sung.filter(([at]) => at >= 32),
  ],
};
const STROLL = { chords: chords('F . D7 . Gm . C7 . F F7 Bb Bbm F/C C7 F C7') };
const OFFICE = { chords: chords('F . . . F7 . . . Bb7 . . . F . . . Bb7 . Bo . F/C . D7 . G7 . C7 . F D7 G7 C7') };
const CLIMB = { chords: chords('F . F#o . Gm . G#o . F/C . D7 . G7 . C7 .') };
/** The tuba tries the pump by itself, and does not get far; then it goes the other way, and under the high note the low one sinks. */
const TRIES = {
  chords: chords('Fm . . . . . . . Db . . . . . . . Bbm . Fm . C7 . . . Fm . . . Fm . . .'),
  sung: tune(
    'C2 .5 Ab2 1 C2 .5 A2 1 C2 .5 Bb2 1 - .5 Ab2 1 F2 1.5 - .5', '- 8', 'Db2 .5 Ab2 1 Db2 .5 Bb2 1 Db2 .5 Db3 2.5 C3 1.5 - .5', '- 8',
    'Db3 .5 Bb2 1 Db3 .5 F2 1 - 1', 'C3 .5 Ab2 1 C3 .5 F2 1 - 1', 'C3 .5 G2 1 C3 .5 E2 1 C3 .5 C2 2.5 - 2', 'C2 .5 A2 1 C2 .5 Bb2 1 C2 .5 C3 2.5 - 2', 'Ab2 1 G2 1 F2 2 - 4',
  ),
};
const SIGHS = {
  chords: chords('Fm . . . Bbm . Fm . Fm . . . Db . . . Bbm . . . C7 . . . Fm . . . Fm . . .'),
  sung: tune(
    'Ab2 1.5 G2 .5 F2 2 - 4', 'Bb2 1.5 Ab2 .5 F2 2 - 4', 'C2 .5 Ab2 1 C2 .5 B2 1 C2 .5 C3 2 - 2.5', 'Eb3 1.5 C3 .5 Ab2 2 - 4',
    'Db3 1.5 Bb2 .5 G2 2 - 4', 'C3 1 Bb2 .5 G2 .5 E2 2 - 4', 'C2 .5 F2 1 C2 .5 Ab2 1 C2 .5 A2 2.5 - 2', 'F2 3 - 5',
  ),
};

/** Who does what for 8 or 16 measures. `fills`: what the clarinet or the piano does where nobody sings: it runs about, or it pumps. `stops`: the band
 * strikes once in two measures and leaves the rest open. `types`: the office has it to itself. */
interface Section { chords: readonly Chord[]; sung?: Sung; by?: Lead; low?: true; step?: 'banjo' | 'picks' | 'piano'; walks?: true; stops?: true; types?: true; fills?: 'runs' | 'pumps'; on?: 'clarinet' | 'piano' }
type World = 'corner' | 'street' | 'parade' | 'rush' | 'empty';
const FORM: Record<World, readonly Section[]> = {
  corner: [
    { ...STROLL, step: 'picks' }, { ...PUMP, by: 'clarinet', step: 'picks' }, { ...LEAK, by: 'whistle', step: 'picks' }, { ...OFFICE, step: 'picks', fills: 'runs', on: 'piano' }, { ...PUMP, by: 'piano' }, { ...LEAK, by: 'clarinet', low: true, step: 'picks' },
  ],
  street: [
    { ...STROLL, step: 'picks' },
    { ...PUMP, by: 'clarinet', step: 'banjo' },
    { ...LEAK, by: 'piano' },
    { ...OFFICE, step: 'banjo', stops: true, fills: 'runs', on: 'clarinet' },
    { ...PUMP, by: 'tuba', step: 'piano' },
    { ...OFFICE, types: true, walks: true },
    { ...LEAK, by: 'clarinet', low: true, step: 'picks' },
    { ...STROLL, step: 'banjo', fills: 'pumps', on: 'piano' },
    { ...PUMP, by: 'piano', step: 'banjo', fills: 'runs', on: 'clarinet' },
    { ...STROLL, step: 'picks', walks: true },
    { ...PUMP, by: 'clarinet', step: 'piano', walks: true },
    { ...LEAK, by: 'whistle', step: 'picks' },
  ],
  parade: [{ ...PARADE, by: 'clarinet', step: 'banjo', fills: 'runs', on: 'piano' }, { ...CLIMB, step: 'piano', walks: true, fills: 'pumps', on: 'clarinet' }, { ...PUMP, by: 'piano', step: 'banjo', fills: 'runs', on: 'clarinet' }, { ...PARADE, by: 'tuba', step: 'piano', fills: 'pumps', on: 'clarinet' }],
  rush: [{ ...CLIMB, walks: true, fills: 'pumps', on: 'clarinet' }, { ...PUMP, by: 'tuba', fills: 'runs', on: 'clarinet' }, { ...CLIMB, step: 'piano', walks: true, types: true }],
  empty: [{ ...TRIES, by: 'lone' }, { ...SIGHS, by: 'lone' }, { ...LEAK, by: 'clarinet', low: true }],
};
const WORLD: Record<Scene, World> = { door: 'corner', whole: 'street', costs: 'street', hurry: 'street', you: 'empty', them: 'parade', both: 'rush' };
/** How fast it goes, beside 108. It gets there by `STEP` a bar; another band begins with its own. */
const PACE: Record<Scene, number> = { door: 0.94, whole: 1, costs: 1.03, hurry: 1.17, you: 0.87, them: 1.07, both: 1.14 }, STEP = 0.025;
/** Where in its quarter the second eighth falls: later than half. */
const SWING = 0.61;
const swung = (q: number): number => (q % 1 === 0.5 ? q - 0.5 + SWING : q);

// Steps.

/** Brushes in a measure: the quarter, and dB. */
type Strokes = readonly (readonly [at: number, db: number])[];
const TAPS: readonly Strokes[] = [[[1, 0], [3, -1]], [[1, 0], [2.5, -8], [3, -1]], [[1, -1], [3, 0], [3.5, -7]], [[1, 0], [1.5, -8], [3, -1], [3.5, -9]]];
/** What one hears of a letter as it is typed. */
const WORDS: readonly Strokes[] = [
  [[0, 0], [0.5, -3], [1, -1], [1.5, -3], [2.5, -1], [3, 0]], [[0.5, -2], [1, 0], [1.5, -3], [2, -1], [3, 0], [3.5, -3]], [[0, 0], [0.5, -3], [1.5, 0], [2, -2], [2.5, -3], [3.5, 0]], [[0, 0], [1, -2], [1.5, 0], [2, -3], [2.5, -1], [3, -3], [3.5, 0]], [[0.5, 0], [1, -3], [1.5, -1], [3, 0]],
];
/** Which string of the three, one at a time. */
const PICKS: readonly (readonly (readonly [at: number, string: number])[])[] = [
  [[0.5, 0], [1, 2], [2, 1], [3, 2]], [[1, 1], [1.5, 2], [2.5, 0], [3, 1], [3.5, 2]], [[0, 0], [1, 2], [1.5, 1], [3, 2], [3.5, 0]], [[1, 0], [1.5, 1], [2, 2], [3, 1]], [[0.5, 2], [1, 1], [2.5, 0], [3, 2]],
];
/** Where an old piano puts its chords. */
const COMPS: readonly Strokes[] = [[[1, 0], [3, -1]], [[1, 0], [2.5, -1]], [[0.5, 0], [2, -2], [3, 0]], [[1, -1], [1.5, 0], [3, -1]], [[1.5, 0], [3, -2]]];
const RUNS: readonly (readonly number[])[] = [[0, 0.5, 1, 1.5, 2, 3], [0.5, 1, 1.5, 2, 2.5, 3], [1, 1.5, 2, 2.5, 3, 3.5], [0, 1, 1.5, 2.5, 3], [0.5, 1.5, 2, 2.5], [1.5, 2, 2.5, 3, 3.5]];
const SCALE = [5, 7, 9, 10, 0, 2, 4];

/** The bars from `seed` on. */
export function begin(seed: number): { bar(scene: Scene): Note[] } {
  const rng = seeded(seed), chance = (p: number) => rng() < p, one = <T>(of: readonly T[]): T => of[Math.floor(rng() * of.length)];
  const nth: Record<World, number> = { corner: -1, street: -1, parade: -1, rush: -1, empty: -1 }, heard = new Map<Sung, number>();
  /** What is written and not yet given out, and what of it has a pitch and may still sound; in quarters from the first on. */
  let ahead: { q: number; long?: number; note: Omit<Note, 'at' | 'long'> }[] = [], sounds: { pitch: number; from: number; to: number }[] = [];
  let given = 0, written = 0, pace = 0;
  let world: World | null = null, now: Section, sung: Sung = [], m = 0, size = 0, close: 'breaks' | 'runs' | 'types' | 'on' = 'on', line = { pitch: 72, up: 1 }, pump = { at: 0, top: 0 }, hand: readonly number[] = [57, 60, 65], word: Strokes = WORDS[0];

  const chordAt = (q: number): Chord => now.chords[Math.min(now.chords.length - 1, Math.max(0, Math.floor(q / Q)))];
  const inside = (pitch: number, { has }: Chord): boolean => has.includes(pitch % 12);
  /** It may sound over this chord: it is no half step over a note of it. */
  const over = (pitch: number, { has }: Chord): boolean => !has.includes((pitch + 11) % 12);
  const near = (pitch: number, may: (p: number) => boolean, from = pitch - 6, to = pitch + 6): number | undefined =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i).filter(may).sort((a, b) => Math.abs(a - pitch) - Math.abs(b - pitch))[0];

  /** A tune that has been heard comes back changed: the hand leaves the pump alone once, a long note turns round, a short one is two. */
  const varied = (of: Sung): Sung => {
    const times = heard.get(of) ?? 0, notes = of.map((n) => [...n] as [number, number, number]);
    heard.set(of, times + 1);
    for (let turn = 0; turn < Math.min(7, 2 * times); turn++) {
      const i = 1 + Math.floor(rng() * (notes.length - 2)), [b, p, long] = notes[i], here = chordAt(b);
      if (long < 1) {
        if (chance(0.6)) notes.splice(i, 1);
      } else if (long >= 1.5) {
        const next = near(p + 2, (x) => x > p && (SCALE.includes(x % 12) || inside(x, here)) && over(x, here), p + 1, p + 2);
        if (next !== undefined) notes.splice(i, 1, [b, p, 0.5], [b + 0.5, next, 0.5], [b + 1, p, long - 1]);
      } else {
        const other = near(p + (chance(0.5) ? 3 : -3), (x) => x !== p && x >= (now.by === 'lone' ? LOWEST : 60) && inside(x, chordAt(b + 0.5)), p - 5, p + 5);
        if (other !== undefined && b % 1 === 0) notes.splice(i, 1, [b, p, 0.5], [b + 0.5, other, 0.5]);
      }
    }
    return notes;
  };

  const open = (scene: Scene): void => {
    world = WORLD[scene];
    nth[world] += 1;
    now = FORM[world][nth[world] % FORM[world].length];
    [m, size] = [0, (now.chords.length * Q) / MEASURE];
    sung = now.sung ? varied(now.sung) : [];
    close = world === 'empty' ? 'on' : one(['breaks', 'runs', 'types', 'on', 'runs']);
    pump = { at: 0, top: 68 };
  };

  /** One measure. */
  const measure = (scene: Scene): void => {
    if (m >= size || WORLD[scene] !== world) open(scene);
    const from = m * MEASURE, base = written - from, quiet = scene === 'door', hot = scene === 'hurry' || scene === 'them';
    const by = now.by ?? 'clarinet', shift = by === 'tuba' ? -24 : by === 'whistle' ? 12 : now.low ? -12 : 0;
    const swell = [-1, -0.5, 0, 0.6][m % 4] + (2 * m) / size - 1;
    const free = (pitch: number, a: number, b: number) => !sounds.some((x) => x.from < b - 0.05 && x.to > a + 0.05 && rubs(x.pitch, pitch));
    const say = (on: On, q: number, db: number, more: { pitch?: number; long?: number; pan?: number; late?: number } = {}): void => {
      const { pitch, long, pan, late = 0 } = more, at = base + swung(q) + late, to = long === undefined ? undefined : base + swung(q + long) - 0.07;
      if (pitch !== undefined && to !== undefined) sounds.push({ pitch, from: at, to });
      ahead.push({ q: at, ...(to !== undefined && { long: to - at }), note: { on, db: MIX[on] + swell + db + rng() * 1.6 - 0.8 - (quiet ? 1.5 : 0), ...(pitch !== undefined && { pitch }), ...(pan !== undefined && { pan }) } });
    };
    /** Under the tune: what would rub is left out. */
    const under = (on: On, q: number, db: number, pitch: number, long: number, pan: number, late = 0) => {
      if (free(pitch, base + swung(q) + late, base + swung(q + long) - 0.07) && !sung.some(([b, p, stands]) => b < q + long && b + stands > q && rubs(p + shift, pitch))) say(on, q, db, { pitch, long, pan, late });
    };
    sounds = sounds.filter((x) => x.to > written);
    const last = m === size - 1, stopped = close === 'breaks' && m >= size - 2; // the band leaves the last two measures open
    const steps = (list: Strokes): Strokes => (stopped ? list.filter(([q]) => m === size - 2 && q < 1) : list);

    // The tune.
    const busy = (q: number) => sung.some(([b, , long]) => q > b - 1 && q < b + Math.max(1, long));
    for (const [q, p, long] of sung) {
      if (q < from || q >= from + MEASURE) continue;
      const pitch = p + shift, db = (long < 1 ? -3 : long >= 2 ? 0.5 : 0) + (q % 1 ? 0.5 : 0), late = by === 'clarinet' ? 0.03 + rng() * 0.05 : rng() * 0.03;
      const slides = by === 'clarinet' && !now.low && long >= 1.5 && pitch >= 69 && pitch <= 78 && chance(0.45);
      say(slides ? 'scoop' : by, q, db, { pitch, long: by === 'lone' || by === 'whistle' ? long : Math.max(0.42, long - 0.1), pan: { clarinet: -0.2, piano: 0.3, tuba: 0, lone: 0, whistle: -0.7 }[by], late });
      if (by === 'piano' && long >= 1) say('piano', q, db - 8, { pitch: pitch + 12, long: long - 0.1, pan: 0.4, late: 0.02 });
      if (scene === 'them' && by === 'clarinet' && long >= 1) say('piano', q, db - 5, { pitch, long: long - 0.1, pan: 0.35, late: 0.02 });
    }

    if (world === 'empty' || world === 'rush') { // a heart; once in a while it waits
      if (world === 'rush' || m % 4 !== 3 || chance(0.5)) for (const [q, db] of [[0, 0], [0.75, -4]] as const) say('drum', from + q, db + (world === 'rush' ? -2 : 0));
    }
    if (world === 'empty') {
      if (by !== 'lone' && m % 2 === 0) under('lone', from, -3, chordAt(from).bass, 1.6, 0);
      m += 1;
      return;
    }

    // The tuba.
    if (by !== 'tuba' || !now.sung) {
      const here = chordAt(from), then = chordAt(from + 2), next = chordAt(from + 4), same = here === then;
      const to = last ? 41 : next.bass, lead = [to - 1, to + 1, to - 2, to + 2].find((p) => p >= LOWEST && p !== then.bass && SCALE.includes(p % 12) && over(p, then));
      if (now.stops) {
        if (m % 2 === 0) under('tuba', from, 0, here.bass, 0.8, 0);
        else if (last) for (const [q, p] of [[1, 36], [2, 38], [3, 40]] as const) under('tuba', from + q, -1, p, 0.8, 0);
      } else if (stopped) {
        if (m === size - 2) under('tuba', from, 0, here.bass, 0.8, 0);
        else if (chance(0.6)) for (const [q, p] of [[2, 36], [3, 40]] as const) under('tuba', from + q, -2, p, 0.8, 0);
      } else if (last && close === 'runs') for (const [q, p] of [[0, here.bass], [1, 36], [2, 38], [3, 40]] as const) under('tuba', from + q, q ? -1 : 0, p, 0.85, 0);
      else {
        const goes = [LOWEST + here.has[1], here.fifth, here.fifth, here.bass, LOWEST + here.has[here.has.length - 1]];
        under('tuba', from, 0, here.bass, now.walks ? 0.9 : 1.3, 0);
        if (now.walks) under('tuba', from + 1, -2, one(goes), 0.85, 0);
        under('tuba', from + 2, -1, same ? (chance(0.8) ? here.fifth : one(goes)) : then.bass, now.walks || quiet ? 0.9 : 1.1, 0);
        if (lead !== undefined && (now.walks || chance(scene === 'whole' ? 0.2 : 0.35))) under('tuba', from + 3, -2.5, lead, 0.8, 0);
      }
    }

    // What answers it. The three strings go to the next chord by the shortest way.
    const grip = (q: number): readonly number[] => {
      const { has } = chordAt(q), can = Array.from({ length: 14 }, (_, i) => 55 + i).filter((p) => has.includes(p % 12));
      let best = hand, least = Infinity;
      for (const a of can) for (const b of can) for (const c of can) {
        if (b < a + 3 || c < b + 3 || c > a + 12) continue;
        const pcs = [a, b, c].map((p) => p % 12), far = Math.abs(a - hand[0]) + Math.abs(b - hand[1]) + Math.abs(c - hand[2]) + (pcs.includes(has[1]) ? 0 : 5) + (has.length < 4 || pcs.includes(has[3]) ? 0 : 3) + (a % 12 === c % 12 ? 4 : 0);
        if (far < least) [best, least] = [[a, b, c], far];
      }
      return (hand = best);
    };
    if (now.step === 'banjo') {
      const strokes: Strokes = now.stops ? (m % 2 ? [] : [[0, 1]]) : hot ? [[0, -5], [1, 0], [2, -5], [3, 0], ...(chance(0.4) ? [[chance(0.5) ? 1.5 : 3.5, -4] as const] : [])] : [[1, 0], [3, -0.5], ...(chance(0.25) ? [[chance(0.5) ? 2.5 : 3.5, -4] as const] : [])];
      for (const [q, db] of steps(strokes)) (q % 1 ? grip(from + q).slice(1) : grip(from + q)).forEach((p, i) => under('banjo', from + q, db, p, q % 1 ? 0.35 : 0.6, 0.35, (q % 1 ? 2 - i : i) * 0.035));
    } else if (now.step === 'piano') {
      for (const [q, db] of steps(one(COMPS))) for (const p of grip(from + q)) under('piano', from + q, db - 6, p, q % 1 ? 0.45 : 0.8, 0.4, rng() * 0.02);
    } else if (now.step === 'picks' && !(quiet && m % 4 === 3)) {
      for (const [q, nr] of one(PICKS)) if (!stopped || (m === size - 2 && q < 2)) under('banjo', from + q, q % 1 ? -1 : 1, grip(from + q)[nr], 0.9, 0.35, rng() * 0.03);
    }

    // Brushes, and the big drum.
    const beaten = world !== 'rush' && !(quiet && now.by === 'piano');
    if (beaten && !(now.stops && !last)) {
      for (const [q, db] of steps([[0, 0], [2, -1]])) say('sweep', from + q, db, { pan: 0.1 });
      if (!quiet) for (const [q, db] of steps(hot && chance(0.5) ? [[0, -6], [1, 0], [2, -6], [2.5, -8], [3, 0], [3.5, -6]] : one(TAPS))) say('tap', from + q, db, { pan: 0.15 });
    }
    if (world !== 'rush' && !stopped) for (const [q, db] of scene === 'them' ? [[0, 0], [2, -2]] as const : scene === 'hurry' ? [[0, -1], [2, -4]] as const : scene === 'costs' ? [[0, -3]] as const : m === 0 && scene === 'whole' ? [[0, -4]] as const : []) say('drum', from + q, db);

    // The office: it has a section of its own, and joins when money presses.
    const pressed = scene === 'hurry' || scene === 'both', office = now.types || pressed;
    if (chance(0.4)) word = one(WORDS);
    if (!quiet && ((office && m % 4 !== 3) || (scene === 'costs' && m % 4 === 1) || (last && close === 'types'))) for (const [q, db] of word) if (!chance(0.08)) say('key', from + q, db + (office ? 0 : -2), { pan: 0.6 });
    if (!quiet && ((office && m % 4 === 3) || (last && close === 'types'))) say('sum', from + 3, 0, { pan: 0.6, late: (-FALLS * pace) / (BEAT / Q) });

    // Whoever has no tune just now.
    const fills = now.fills ?? (pressed && !now.sung ? 'pumps' : undefined), on = now.on ?? 'clarinet', side = on === 'piano' ? 0.35 : -0.35, soft = now.sung ? -4.5 : -2;
    if (fills === 'runs' && !last && (now.stops ? m % 2 === 1 || chance(0.5) : m % 4 > 1 || chance(0.3))) {
      for (const beat of one(RUNS)) {
        const q = from + beat, here = chordAt(q);
        if (busy(q)) continue;
        if (chance(0.3) || line.pitch > 78 || line.pitch < 66) line.up = line.pitch > 75 ? -1 : line.pitch < 69 ? 1 : -line.up;
        const may = (p: number) => p !== line.pitch && over(p, here) && free(p, base + q, base + q + 0.5) && (inside(p, here) || (beat % 1 > 0 && SCALE.includes(p % 12)));
        const pitch = near(line.pitch + 3 * line.up, may, 64, 81);
        if (pitch === undefined) continue;
        line.pitch = pitch;
        say(on, q, soft + (beat % 1 ? -1 : 0), { pitch, long: 0.45, pan: side, late: 0.03 });
      }
    } else if (fills === 'pumps') {
      for (pump.at = Math.max(pump.at, from); pump.at < from + MEASURE; pump.at += 1.5) {
        const q = pump.at, top = near(pump.top + 1, (p) => inside(p, chordAt(q + 0.5)) && free(p, base + q, base + q + 1.5), pump.top + 1, pump.top + 5), low = near(61, (p) => inside(p, chordAt(q)) && free(p, base + q, base + q + 0.5), 57, 65);
        if (top === undefined || top > 79) { // full: it lets go, and one waits a little before one begins again
          for (const [i, h] of [0, 4, 7].entries()) {
            const p = near(pump.top - h, (x) => inside(x, chordAt(q + i / 2)) && free(x, base + q + i / 2, base + q + i / 2 + 0.5));
            if (p !== undefined) say(on, q + i / 2, soft - i, { pitch: p, long: 0.45, pan: side });
          }
          pump = { at: Math.ceil(q / MEASURE + 0.5) * MEASURE - 1.5, top: 66 + Math.floor(rng() * 4) };
          continue;
        }
        if (busy(q) || busy(q + 0.5)) continue;
        if (low !== undefined) say(on, q, soft - 2.5, { pitch: low, long: 0.42, pan: side });
        say(on, q + 0.5, soft, { pitch: top, long: 0.85, pan: side });
        pump.top = top;
      }
    }
    m += 1;
  };

  return { bar(scene) {
    const to = PACE[scene];
    pace = world === null || WORLD[scene] !== world ? to : pace + Math.max(-STEP, Math.min(STEP, to - pace));
    const until = given + BARS * Q * pace;
    for (; written < until; written += MEASURE) measure(scene);
    const out = ahead.filter(({ q }) => q < until).map(({ q, long, note: what }) => ({ ...what, at: Math.max(0, q - given) / Q / pace, ...(long !== undefined && { long: long / Q / pace }) }));
    ahead = ahead.filter(({ q }) => q >= until);
    given = until;
    return out;
  } };
}

/** So much Capital, and one is near the end. */
const LOW = 12, COSTS = 30;
/** What this evening's bills take of both, and half of all their Debt: from here on it presses, also where today is free. */
const PRESSES = 6;
const s = (seconds: number): number => seconds / BEAT;
const ends = (on: On, seconds: number, pitch: number | undefined, long: number, db = 0, pan = 0): Note => ({ on, at: s(seconds), ...(pitch !== undefined && { pitch, long: s(long) }), db: MIX[on] + db, pan });

export default {
  beat: BEAT, beats: BARS, gain: -3.5,
  instruments, scenes: SCENES,
  scene(at): Scene {
    if (!('board' in at)) return 'door';
    const { you, foe } = at.board, mine = you.capital <= LOW, theirs = foe.capital <= LOW;
    if (mine || theirs) return mine && theirs ? 'both' : mine ? 'you' : 'them';
    if (you.bill + foe.bill + (you.debt + foe.debt) / 2 >= PRESSES) return 'hurry';
    return Math.min(you.capital, foe.capital) <= COSTS ? 'costs' : 'whole';
  },
  begin,
  ends: {
    // A low C that asks, and somebody types it out, letter by letter.
    holds: [ends('lone', 0.9, 36, 2.4), ends('clarinet', 1.7, 52, 1.5, -5, -0.3), ...[2.6, 2.95, 3.3, 4.1, 4.45, 5.6, 6, 6.35, 7.6, 8.8].map((t, i) => ends('key', t, undefined, 0, -(i % 3), 0.6)), ends('lone', 4.6, 43, 2.2, -4)],
    // The letters bounce up to D F♯ A: the band takes that for its D7, goes with the three strokes of the bell round to F, and pumps once more to the top.
    win: [
      ...([[0.46, 0.28, 38, 57, 60, 66], [0.81, 0.2, 43, 58, 62, 65], [1.05, 0.18, 36, 58, 64, 67], [1.27, 0.7, 41, 57, 60, 65]] as const).flatMap(([at, long, low, ...three]) => [ends('tuba', at, low, long, 1), ...three.map((p, i) => ends('banjo', at + i * 0.012, p, long, 1, 0.35))]),
      ends('clarinet', 0.46, 72, 0.3, -1, -0.2), ends('clarinet', 0.81, 74, 0.21, 0, -0.2), ends('clarinet', 1.05, 76, 0.19, 0, -0.2), ends('scoop', 1.27, 77, 0.75, 1, -0.2), ends('drum', 1.27, undefined, 0),
      ...[69, 70, 71, 72].flatMap((p, i) => [ends('clarinet', 2.1 + i * 0.417, 60, 0.12, -3, -0.2), ends('clarinet', 2.27 + i * 0.417, p, 0.23, i - 1, -0.2)]), ends('tuba', 2.1, 41, 0.4), ends('tuba', 2.66, 36, 0.4), ends('tuba', 3.21, 41, 0.4),
      ends('scoop', 4.04, 77, 1.5, 1, -0.2), ends('tuba', 4.04, 41, 1), ends('drum', 4.04, undefined, 0, 1), ...[57, 60, 65, 69].map((p, i) => ends('piano', 4.04 + i * 0.015, p, 1.5, -2, 0.35)),
    ],
    // The balloons come down to the bell's G: a minor chord on it, and what was C C♯ D goes down, D D♭ C, A♭, F.
    loss: [
      ends('lone', 0.81, 43, 0.8, -1), ...[58, 62].map((p) => ends('piano', 0.81, p, 0.85, -4, 0.35)), ends('clarinet', 1.2, 74, 0.5, -3, -0.2),
      ends('lone', 1.75, 46, 0.75, -1), ...[58, 61].map((p) => ends('piano', 1.75, p, 0.8, -4, 0.35)), ends('clarinet', 1.78, 73, 0.75, -3, -0.2),
      ends('lone', 2.6, 36, 0.7, -2), ends('clarinet', 2.62, 72, 0.7, -4, -0.2), ends('clarinet', 3.42, 68, 0.48, -4, -0.2), ends('clarinet', 3.95, 65, 1.5, -5, -0.2),
      ends('lone', 3.4, 41, 2), ...[3.4, 3.65, 4.7, 4.95].map((t, i) => ends('drum', t, undefined, 0, i % 2 ? -5 : -1)),
    ],
  },
} satisfies Music<FinanceBoard, Scene>;

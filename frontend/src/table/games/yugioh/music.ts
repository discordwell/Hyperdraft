/**
 * The music of the duel: a court of warm stone by a canal, and an old game that is played there for high stakes. A frame drum under the
 * fingers, hands that clap, two long-necked lutes, a reed flute from somewhere behind the wall, low pipes at dusk. Seven to the bar, 3 and 2
 * and 2, on E with its low second and its high third (E F G♯ A B C D), 92 beats a minute.
 *
 * It is written as phrases over chords and not as a recording: twelve sections are a round of more than three minutes, and what comes
 * back comes back changed (`varied`, and the drum by chance). One phrase is the court's own: E B C, B A, G♯ A F, G♯; its answer goes up to D
 * and all the way home. When they have the upper hand the sun goes down in it: one note of the seven sinks, G♯ to G (`shaded`), and the same
 * phrase is another. Close to the end it hurries (`PACE`): with claps and the phrase when they are nearly beaten, the drum alone when you are.
 * The match ends on the flute's high E and fingers that run out: won, it is home in D major, where the bowls of the last page are; lost, the flute sinks, to G minor.
 */
import type { Music, Note } from '../../audio';
import { knock } from '../../audio/stuff';
import { seeded, type Synth } from '../../audio/synth';
import { rubs } from '../../audio/written';
import type { DuelBoard } from './types';

const SCENES = ['gate', 'whole', 'costs', 'dusk', 'you', 'them', 'both'] as const;
export type Scene = (typeof SCENES)[number];
/** An eighth, s, and how many are a bar. */
const PULSE = 60 / 184, SEVEN = 7;

// What it is played on.

/** A course of two strings, plucked: what the plectrum gives them runs round and round in each and loses its highs on the way. `at`: where
 * along the string; `soft`: 0 a quill, 1 a thumb; `dull`: 0.2 wire, 0.5 gut; `ring`: s. */
function plucked(s: Synth, f: number, { at, soft, dull, ring }: { at: number; soft: number; dull: number; ring: number }): void {
  const { sampleRate: rate } = s.ctx, buffer = s.ctx.createBuffer(1, Math.ceil(rate * s.seconds), rate), out = buffer.getChannelData(0);
  for (const [off, late, loud] of [[0.9994, 0, 1], [1.0012, Math.round(0.006 * f) / f, 0.6]] as const) { // the second a few whole turns after the first, or the two take away each other's lowest
    const round = rate / (f * off) - dull, n = Math.floor(round - 0.2), part = round - n, pass = (1 - part) / (1 + part), keeps = 10 ** (-3 / (f * ring));
    const string = Float32Array.from({ length: n }, (_, i) => (i < n * at ? 1 - at : -at) + (s.rng() - 0.5) * 0.12);
    for (let turn = 0; turn < 1 + 4 * soft; turn++) for (let i = 0, last = string[n - 1]; i < n; i++) last = string[i] = (string[i] + last) / 2;
    let was = 0, lost = 0, tuned = 0;
    for (let i = Math.round(late * rate), k = 0; i < out.length; i++, k = (k + 1) % n) {
      const x = string[k], less = keeps * ((1 - dull) * x + dull * was);
      tuned = pass * (less - tuned) + lost; // the part of a sample by which the string is longer than n
      [was, lost] = [x, less];
      string[k] = tuned;
      out[i] += x * loud;
    }
  }
  const source = s.ctx.createBufferSource();
  source.buffer = buffer;
  source.start(0);
  s.chain(source, s.env(0, 0.0015, 60));
}

/** The skin of a drum struck with the hand: `f` its lowest, the others lie as those of a skin do and not as those of a string. */
function skin(s: Synth, f: number, ring: number, peak = 1): void {
  for (const [m, amp, part] of [[1, 0.5, 1], [1.593, 0.46, 0.85], [2.136, 0.44, 0.7], [2.653, 0.3, 0.5], [3.156, 0.2, 0.36], [3.6, 0.14, 0.28]] as const) {
    const g = f * m * s.between(0.995, 1.005);
    s.tone({ type: 'sine', freq: g * 1.05, to: g * 0.97, at: 0, dur: ring * part, attack: 0.003, peak: amp * peak });
  }
  s.burst({ at: 0, dur: 0.03, type: 'bandpass', freq: s.vary(420, 0.08), q: 0.8, attack: 0.002, peak: 0.5 * peak });
}

/** A reed flute: more breath than tone at first, then the tone, and late a slow shake. `on`: it goes on from the note before it, without a new breath. */
const flute = (s: Synth, f: number, on: boolean): void => s.hall(2, 2300, -7, () => {
  const out = s.swell(0, on ? 0.05 : 0.1, 3.9, 0.5), tone = s.filter('lowpass', 2100, 0.5), shake = s.ctx.createGain(), sways = s.ctx.createGain();
  shake.gain.setValueAtTime(0, 0.8);
  shake.gain.linearRampToValueAtTime(13, 2); // cents
  sways.gain.setValueAtTime(0, 0.8);
  sways.gain.linearRampToValueAtTime(0.13, 2);
  const slow = s.osc('sine', s.vary(4.9, 0.05), 0, 4.8), breath = s.ctx.createGain();
  slow.connect(shake);
  slow.connect(sways).connect(breath.gain);
  for (const [m, amp] of [[1, 0.6], [2, 0.2], [3, 0.13], [4, 0.035], [5, 0.02]] as const) {
    const o = s.osc('sine', f * m, 0, 4.8), g = s.ctx.createGain();
    g.gain.value = amp;
    if (!on) {
      o.detune.setValueAtTime(-75, 0);
      o.detune.setTargetAtTime(0, 0.04, 0.05);
    }
    shake.connect(o.detune);
    o.connect(g).connect(tone);
  }
  s.chain(tone, breath, out);
  s.through([out], () => { // the air in the pipe, and beside it
    s.burst({ at: 0, dur: 4.8, type: 'bandpass', freq: f, q: 5, attack: 0.05, peak: 0.24 });
    s.burst({ at: 0, dur: 4.8, type: 'bandpass', freq: f * 2.6, q: 1.4, attack: 0.05, peak: 0.035 });
  });
  if (!on) s.burst({ at: 0, dur: 0.11, type: 'bandpass', freq: f * 1.9, q: 1.1, attack: 0.03, peak: 0.2 });
});

const instruments: Music['instruments'] = {
  /** The first lute, a quill on wire: the phrases, and what rolls under them. */
  lute: { drawn: [53, 57, 61, 65, 69, 73, 77], takes: 2, seconds: 2.4, lets: 0.16, draw: (s, f) => s.hall(0.9, 2000, -15, () => {
    s.through([s.filter('lowpass', 2700, 0.6), s.filter('highpass', 130, 0.6)], () => {
      plucked(s, f, { at: s.between(0.17, 0.21), soft: 0.35, dull: 0.38, ring: 3.4 });
      knock(s, 0, 900, 0.1, 0.012);
    });
  }) },
  /** The second, large and low, and played with the thumb: the floor of the chords. */
  low: { drawn: [41, 45, 49], takes: 2, seconds: 2.6, lets: 0.2, draw(s, f) {
    s.through([s.filter('lowpass', 1300, 0.6)], () => plucked(s, f, { at: 0.24, soft: 0.9, dull: 0.5, ring: 3.2 }));
    s.tone({ type: 'sine', freq: f, at: 0, dur: 1.1, attack: 0.006, peak: 0.16 });
  } },
  ney: { drawn: [65, 69, 73, 77], seconds: 5.6, lets: 0.34, draw: (s, f) => flute(s, f, false) },
  /** The same flute, as it goes from one note to the next. */
  neyon: { drawn: [65, 69, 73, 77], seconds: 5.6, lets: 0.34, draw: (s, f) => flute(s, f, true) },
  /** Two low pipes with broad soft reeds. */
  pipes: { drawn: [46, 53, 58, 63], seconds: 7.4, lets: 1.1, draw: (s, f) => s.hall(1.6, 900, -9, () => {
    const out = s.swell(0, 0.9, 4.9, 1.4), dark = s.filter('lowpass', f * 2.2, 0.6, { to: f * 3.4, at: 0, until: 2.6 });
    for (const [type, off, amp] of [['square', -4, 0.3], ['square', 3, 0.26], ['sawtooth', 0.5, 0.2]] as const) {
      const o = s.osc(type, f * 2 ** (off / 1200), 0, 7.3), g = s.ctx.createGain();
      g.gain.value = amp;
      o.connect(g).connect(dark);
    }
    s.chain(dark, out);
    s.burst({ at: 0, dur: 5, type: 'bandpass', freq: f * 3, q: 1.2, attack: 1.2, peak: 0.05 });
  }) },
  /** The frame drum: the hand in the middle of it, a finger at its rim, and the fingers that never quite rest. */
  dum: { takes: 3, seconds: 1.1, draw: (s) => s.hall(0.8, 900, -15, () => skin(s, 82.4, 0.8)) },
  tek: { takes: 3, seconds: 0.5, draw: (s) => s.hall(0.45, 1700, -13, () => {
    s.modal(0, [[392, 0.12, 0.5], [623, 0.1, 0.45], [838, 0.07, 0.34], [1130, 0.05, 0.2]].map(([f, decay, amp]) => ({ f: s.vary(f, 0.02), decay, amp })));
    knock(s, 0, 1300, 0.6, 0.012);
  }) },
  ka: { takes: 3, seconds: 0.2, draw(s) {
    s.modal(0, [[247, 0.07, 0.5], [396, 0.06, 0.4], [640, 0.04, 0.3]].map(([f, decay, amp]) => ({ f: s.vary(f, 0.05), decay, amp })));
    knock(s, 0, 820, 0.7, 0.014);
  } },
  /** A second one, larger, across the court. */
  deep: { takes: 2, seconds: 1.4, draw: (s) => s.hall(1.1, 700, -9, () => skin(s, 61.7, 1)) },
  /** Three or four people clap with hollow hands, and the wall across the canal gives it back. */
  clap: { takes: 3, seconds: 0.7, draw: (s) => s.hall(0.6, 1500, -9, () => {
    for (let i = 0, at = 0; i < 4; i++, at += s.between(0.004, 0.011)) {
      s.burst({ at, dur: 0.05, type: 'bandpass', freq: s.between(680, 1150), q: 1.6, attack: 0.0015, peak: s.between(0.6, 1) });
      s.burst({ at, dur: 0.03, type: 'lowpass', freq: 480, q: 0.7, attack: 0.0015, peak: 0.5 });
    }
  }) },
};
/** How they stand to each other, dB. */
const MIX = { lute: -6, low: -7, ney: -8, neyon: -8, pipes: -12.5, dum: -7.5, tek: -14, ka: -19.5, deep: -9, clap: -16 } as const;
type On = keyof typeof MIX;

// Harmony, as it is by day.

/** `bass`, and the string beside it that goes with it; `pipes`: the lower of the two; `has`: what may be struck over it, as pitch classes. */
interface Chord { bass: number; beside: number; pipe: number; has: readonly number[] }
const chord = (bass: number, beside: number, pipe: number, ...has: number[]): Chord => ({ bass, beside, pipe, has });
const E = chord(40, 47, 52, 4, 8, 11), E7 = chord(44, 40, 52, 4, 8, 11, 2), F = chord(41, 48, 53, 5, 9, 0), Am = chord(45, 40, 52, 9, 0, 4), Dm = chord(50, 45, 53, 2, 5, 9);
const G = chord(43, 50, 55, 7, 11, 2), C = chord(48, 43, 55, 0, 4, 7);
/** From which pulse of the section on. */
type Over = readonly (readonly [at: number, chord: Chord])[];
const SUN: Over = [[0, E], [19, F], [21, E], [35, Am], [42, Dm], [49, E]], LIFT: Over = [[0, Am], [7, Dm], [14, Am], [21, E], [28, F], [35, Dm], [42, E7], [49, E]];
const WIDE: Over = [[0, E], [14, F], [28, Dm], [42, E]], GOES: Over = [[0, Am], [14, Dm], [28, F], [42, E]], STAYS: Over = [[0, E]];
const FALL: Over = [[0, Am], [14, G], [28, F], [42, E]], NIGHT: Over = [[0, E], [14, C], [28, Dm], [42, F], [49, E]], BROODS: Over = [[0, E], [28, F], [42, E]];

/** The sun is down: one note of the seven sinks by a half step. */
const shaded = (pitch: number): number => (pitch % 12 === 8 ? pitch - 1 : pitch);
const MODE = [4, 5, 8, 9, 11, 0, 2] as const;
/** The next note of the mode, up or down. */
const stepped = (pitch: number, by: 1 | -1): number => {
  for (let p = pitch + by; ; p += by) if ((MODE as readonly number[]).includes(p % 12)) return p;
};

// Phrases: pulses from the beginning of their section, pitch, pulses.

type Sung = readonly (readonly [at: number, pitch: number, long: number])[];
/** The court's own, over `SUN`: it is asked, and answered. */
const OWN: Sung = [
  [0, 64, 3], [3, 71, 2], [5, 72, 2], [7, 71, 5], [12, 69, 2], [14, 68, 3], [17, 69, 2], [19, 65, 2], [21, 68, 6],
  [28, 64, 3], [31, 71, 2], [33, 74, 2], [35, 72, 3], [38, 71, 2], [40, 69, 2], [42, 71, 1], [43, 69, 2], [45, 68, 2], [47, 65, 2], [49, 64, 6],
];
/** What is said to that, over `LIFT`: it skips up, one step more each time, and comes down on its toes. */
const REPLY: Sung = [
  [0, 72, 2], [2, 71, 1], [3, 72, 4], [7, 74, 2], [9, 72, 1], [10, 74, 4], [14, 76, 5], [19, 74, 1], [20, 72, 1], [21, 71, 6],
  [28, 69, 2], [30, 71, 1], [31, 72, 4], [35, 69, 2], [37, 68, 1], [38, 69, 2], [40, 65, 2], [42, 68, 3], [45, 71, 2], [47, 74, 2], [49, 71, 5],
];
/** The flute behind the wall, over `WIDE`: it has time. */
const FAR: Sung = [[1, 76, 8], [9, 77, 1], [10, 76, 2], [12, 74, 2], [14, 72, 9], [23, 74, 1], [24, 72, 2], [26, 71, 2], [28, 69, 8], [36, 71, 1], [37, 72, 3], [40, 71, 2], [42, 71, 8]];
/** The flute at dusk, over `FALL`: the same three steps down from E, from D, from C, and home. */
const DOWN: Sung = [[0, 76, 7], [7, 74, 2], [9, 72, 5], [14, 74, 7], [21, 72, 2], [23, 71, 5], [28, 72, 7], [35, 71, 2], [37, 69, 5], [42, 71, 4], [46, 69, 1], [47, 67, 2], [49, 64, 6]];
/** The lute by itself, low, over `NIGHT`. */
const ALONE: Sung = [[0, 59, 5], [5, 57, 2], [7, 55, 3], [10, 57, 2], [12, 59, 2], [14, 60, 5], [19, 59, 2], [21, 55, 6], [28, 57, 5], [33, 59, 1], [34, 57, 1], [35, 53, 6], [42, 57, 3], [45, 55, 2], [47, 53, 2], [49, 52, 6]];
/** Its own, begun and not gone on with. */
const BEGUN: Sung = [[0, 64, 3], [3, 71, 2], [5, 72, 2], [7, 71, 7]];
/** The same from far off, late, while the drum runs. */
const CALLS: Sung = [[14, 64, 3], [17, 71, 2], [19, 72, 2], [21, 71, 7], [35, 72, 3], [38, 69, 2], [40, 65, 2], [42, 64, 7]];
const NONE: Sung = [];

/**
 * `by`: the lute, the flute, or both, the flute only where the phrase stays (`two`); `up`: an octave lower, say. `rolls`: what the second hand
 * plays, single strokes or a figure. `drum`: it walks, only marks the bar, or rests. `claps`: on the fourth and sixth pulse, or only on the
 * last. `low`: the large lute rests. `hush`: from this bar on nobody plays but the fingers that lead over to what comes.
 */
interface Section { bars: 4 | 8; over: Over; sung: Sung; by?: 'lute' | 'ney' | 'two'; up?: -12; rolls?: 'drops' | 'rolls'; strums?: true; drum: 'walks' | 'marks' | 'rests'; claps?: 'two' | 'one'; low?: 'rests'; pipes?: true; hush?: number }
const STILL: Section = { bars: 4, over: STAYS, sung: BEGUN, drum: 'rests', low: 'rests', hush: 2 };
const FORM: Record<'day' | 'dusk' | 'them' | 'you' | 'both', readonly Section[]> = {
  day: [
    { bars: 8, over: SUN, sung: NONE, rolls: 'rolls', drum: 'walks' },
    { bars: 8, over: SUN, sung: OWN, rolls: 'drops', drum: 'walks' },
    { bars: 8, over: WIDE, sung: FAR, by: 'ney', rolls: 'rolls', drum: 'marks' },
    { bars: 8, over: SUN, sung: OWN, by: 'two', drum: 'walks', claps: 'two' },
    STILL,
    { bars: 8, over: LIFT, sung: REPLY, rolls: 'drops', drum: 'walks', claps: 'one' },
    { bars: 8, over: GOES, sung: NONE, strums: true, rolls: 'rolls', drum: 'walks', claps: 'two', hush: 7 },
    { bars: 8, over: SUN, sung: OWN, up: -12, drum: 'marks', pipes: true },
    { bars: 8, over: WIDE, sung: NONE, rolls: 'rolls', drum: 'walks', low: 'rests' },
    { bars: 8, over: LIFT, sung: REPLY, by: 'two', rolls: 'drops', drum: 'walks', claps: 'two' },
    { ...STILL, over: [[0, Am], [14, E]], sung: NONE, rolls: 'drops' },
    { bars: 8, over: WIDE, sung: FAR, by: 'ney', drum: 'walks', claps: 'one', low: 'rests' },
  ],
  dusk: [
    { bars: 8, over: SUN, sung: OWN, up: -12, drum: 'marks', pipes: true },
    { bars: 8, over: FALL, sung: DOWN, by: 'ney', rolls: 'rolls', drum: 'marks' },
    { bars: 8, over: NIGHT, sung: NONE, rolls: 'drops', drum: 'walks', pipes: true },
    { bars: 8, over: NIGHT, sung: ALONE, drum: 'marks', hush: 7 },
    { bars: 8, over: SUN, sung: OWN, by: 'ney', rolls: 'drops', drum: 'walks' },
    { bars: 8, over: FALL, sung: NONE, rolls: 'rolls', drum: 'walks', claps: 'one', pipes: true },
  ],
  them: [
    { bars: 8, over: SUN, sung: OWN, strums: true, drum: 'walks', claps: 'two' },
    { bars: 8, over: GOES, sung: NONE, strums: true, rolls: 'rolls', drum: 'walks', claps: 'two' },
    { bars: 8, over: LIFT, sung: REPLY, by: 'two', drum: 'walks', claps: 'two' },
  ],
  you: [
    { bars: 8, over: BROODS, sung: NONE, drum: 'walks', pipes: true },
    { bars: 8, over: STAYS, sung: NONE, drum: 'walks', low: 'rests' },
    { bars: 8, over: BROODS, sung: CALLS, by: 'ney', drum: 'walks' },
  ],
  both: [
    { bars: 8, over: STAYS, sung: NONE, drum: 'walks', low: 'rests' },
    { bars: 8, over: BROODS, sung: NONE, drum: 'walks', claps: 'two' },
  ],
};
type World = keyof typeof FORM;
const WORLD: Record<Scene, World> = { gate: 'day', whole: 'day', costs: 'day', dusk: 'dusk', you: 'you', them: 'them', both: 'both' };
/** Where it may begin: half through one of these, so that nobody waits long for the phrase. */
const OPENS = [0, 0, 8] as const;
/** How long a pulse is beside `PULSE`: it hurries as the end comes near. By so much a bar it changes. */
const PACE: Record<World, number> = { day: 1, dusk: 1, them: 0.82, you: 0.8, both: 0.7 }, FASTER = 0.05, SLOWER = 0.04;
/** With these a match is new: nothing of the last one runs on. */
const AT_EASE: readonly Scene[] = ['gate', 'whole'];
/** So many bars it still runs once a life is out of danger again: what one card has turned another turns back. */
const RUNS_ON = 3;
/** A section comes up and draws back a little, bar by bar, dB. */
const ARC = [-1.2, -0.6, 0, 0.3, 0.6, 0.9, 0.6, -0.4] as const;
/** Where so many play at once each of them holds back, and one who plays alone does not, dB. */
const HOLDS: Record<World, number> = { day: 0, dusk: 0, them: -2.5, you: 1, both: 1 };

// The drum: [pulse, stroke, dB].

type Beats = readonly (readonly [at: number, on: 'dum' | 'tek' | 'ka' | 'deep', db: number])[];
const WALKS: readonly Beats[] = [
  [[0, 'dum', 0], [2, 'ka', -1], [3, 'tek', 0], [5, 'tek', -2], [6, 'ka', -3]],
  [[0, 'dum', 0], [2, 'dum', -7], [3, 'tek', 0], [4, 'ka', -2], [5, 'tek', -2]],
  [[0, 'dum', 0], [3, 'tek', 0], [4, 'ka', -3], [5, 'dum', -4], [6, 'ka', -2]],
  [[0, 'dum', 0], [1, 'ka', -3], [2, 'ka', -1], [3, 'tek', 0], [5, 'dum', -5], [6, 'tek', -5]],
];
const MARKS: readonly Beats[] = [[[0, 'dum', -3], [5, 'ka', -2]], [[0, 'dum', -3], [3, 'ka', -1]], [[0, 'dum', -3], [3, 'ka', -3], [5, 'tek', -6]], [[0, 'dum', -4]]];
/** Once it has begun to cost the fingers fill what was empty. */
const FILLS: readonly Beats[] = [
  [[0, 'dum', 0], [1, 'ka', -2], [1.5, 'ka', -4], [2, 'tek', -5], [3, 'dum', -4], [4, 'ka', -1], [5, 'tek', 0], [6, 'ka', -1], [6.5, 'ka', -4]],
  [[0, 'dum', 0], [1, 'ka', -3], [2, 'ka', -1], [2.5, 'ka', -4], [3, 'tek', 0], [4, 'ka', -2], [4.5, 'ka', -4], [5, 'dum', -3], [6, 'tek', -4]],
  [[0, 'dum', 0], [1, 'tek', -6], [2, 'dum', -6], [3, 'tek', 0], [3.5, 'ka', -4], [4, 'ka', -1], [5, 'tek', -1], [5.5, 'ka', -4], [6, 'ka', -1]],
];
const DRIVES: readonly Beats[] = [
  [[0, 'dum', 1], [1, 'ka', 0], [2, 'tek', -4], [3, 'dum', -2], [4, 'ka', 0], [5, 'dum', -3], [6, 'tek', -3]],
  [[0, 'dum', 1], [1, 'ka', 0], [1.5, 'ka', -3], [2, 'ka', 0], [3, 'tek', 0], [4, 'dum', -5], [5, 'tek', -1], [6, 'ka', 0], [6.5, 'ka', -2]],
];
/** By itself: a murmur of the fingers, and out of it the hand. */
const MURMURS: readonly Beats[] = [
  [[0, 'dum', 1], [3, 'dum', -4], [5, 'tek', -4]], [[0, 'dum', 1], [2, 'dum', -6], [3, 'tek', -3]], [[0, 'dum', 1], [5, 'dum', -3]], [[0, 'dum', 1], [3, 'tek', -3], [5, 'dum', -5], [6, 'dum', -7]],
];
/** Two of them, one on each bank: what this one says that one answers. */
const ASKS: readonly Beats[] = [
  [[0, 'dum', 1], [1, 'ka', 0], [1.5, 'ka', -3], [2, 'tek', -2], [3, 'deep', 0], [5, 'deep', -3], [6, 'ka', -1], [6.5, 'ka', -3]],
  [[0, 'dum', 1], [0.5, 'ka', -3], [1, 'ka', 0], [2, 'dum', -5], [3, 'tek', 0], [4, 'ka', -1], [4.5, 'ka', -3], [5, 'deep', 0], [6, 'deep', -5]],
  [[0, 'deep', 1], [2, 'deep', -5], [3, 'dum', -1], [3.5, 'ka', -3], [4, 'ka', 0], [5, 'tek', 0], [5.5, 'ka', -3], [6, 'tek', -4]],
];
/** Both at once, and then nothing: one holds one's breath. */
const BREAKS: Beats = [[0, 'dum', 1], [0, 'deep', 0], [3, 'dum', 0], [5, 'deep', 0], [5, 'dum', -1]];

/** Where the second hand strikes, and how high in the chord. */
type Figure = readonly (readonly [at: number, step: number])[];
const DROPS: readonly Figure[] = [[[0, 1], [3, 3]], [[3, 3], [5, 1]], [[2, 2], [5, 0]], [[1, 1], [3, 2], [6, 3]], [[0, 3], [5, 2]], [[2, 0], [3, 3]]];
const ROLLS: readonly Figure[] = [
  [[0, 0], [2, 1], [3, 2], [5, 1], [6, 2]], [[0, 0], [1, 1], [2, 2], [3, 3], [5, 2], [6, 1]], [[0, 2], [2, 1], [3, 0], [4, 1], [5, 3]],
  [[1, 1], [2, 2], [3, 3], [5, 1], [6, 0]], [[0, 1], [1, 3], [3, 2], [4, 0], [5, 2], [6, 3]], [[0, 0], [3, 2], [4, 3], [5, 1]],
];

/** The bars from `seed` on. */
export function begin(seed: number): { bar(scene: Scene): Note[] } {
  const rng = seeded(seed), chance = (p: number) => rng() < p, one = <T>(of: readonly T[]): T => of[Math.floor(rng() * of.length)];
  const nth: Record<World, number> = { day: one(OPENS) - 1, dusk: -1, them: -1, you: -1, both: -1 };
  const heard = new Map<Sung, number>();
  let rings: { pitch: number; from: number; to: number }[] = []; // what sounds, by its pulse in this section
  let world: World | null = null, still = 0, now: Section = STILL, k = 0, sung: Sung = NONE, beats: Beats = WALKS[0], figure: Figure = DROPS[0];

  const dark = () => world === 'dusk' || world === 'you' || world === 'both';
  const at = (pulse: number): Chord => now.over.filter(([from]) => from <= pulse).at(-1)![1];
  const until = (pulse: number): number => now.over.find(([from]) => from > pulse)?.[0] ?? SEVEN * now.bars;
  const clash = (p: number, q: number): boolean => rubs(p, q) || (p !== q && Math.max(p, q) < 52 && Math.abs(p - q) < 5);
  const free = (pitch: number, from: number, to: number): boolean => !rings.some((r) => r.from < to - 0.05 && r.to > from + 0.05 && clash(r.pitch, pitch)) && !sung.some(([b, p, long]) => b < to - 0.05 && b + long > from + 0.05 && clash(p, pitch));
  /** The note of the chord that lies nearest to a height, and rubs against nothing. */
  const near = (from: number, to: number, height: number): number | undefined => {
    const has = at(from).has.map((p) => (dark() ? shaded(p) : p));
    return Array.from({ length: 20 }, (_, i) => 52 + i).filter((p) => has.includes(p % 12) && free(p, from, to)).sort((p, q) => Math.abs(p - height) - Math.abs(q - height))[0];
  };

  /** A phrase that has been heard comes back changed in a few places: a neighbour is touched on the way, a gap is run through, a note comes late, is said twice, or is left out. */
  const varied = (phrase: Sung): Sung => {
    const times = heard.get(phrase) ?? 0, notes = phrase.map((n) => [...n] as [number, number, number]);
    heard.set(phrase, times + 1);
    for (let turn = 0; turn < Math.min(4, times + (world === 'day' ? 0 : 1)) && notes.length > 4; turn++) {
      const i = 1 + Math.floor(rng() * (notes.length - 2)), [b, p, long] = notes[i], gap = notes[i + 1][1] - p;
      if (long >= 3 && Math.abs(gap) >= 4 && chance(0.7)) { // it walks there
        const way = gap > 0 ? 1 : -1, first = stepped(p, way), second = stepped(first, way);
        notes.splice(i, 1, [b, p, long - 1], [b + long - 1, first, 0.5], [b + long - 0.5, second === notes[i + 1][1] ? p : second, 0.5]);
      } else if (long >= 2 && chance(0.5)) notes.splice(i, 1, [b, stepped(p, 1), 0.5], [b + 0.5, p, long - 0.5]);
      else if (long >= 4) notes.splice(i, 1, [b, p, long - 2], [b + long - 2, p, 1], [b + long - 1, p, 1]);
      else if (long >= 2 && b % SEVEN && chance(0.5)) [notes[i][0], notes[i][2]] = [b + 0.5, long - 0.5];
      else if (long <= 1 && notes[i - 1][0] + notes[i - 1][2] === b) {
        notes[i - 1][2] += long;
        notes.splice(i, 1);
      }
    }
    return notes;
  };

  const open = (scene: Scene): void => {
    rings = rings.map((r) => ({ ...r, from: r.from - SEVEN * k, to: r.to - SEVEN * k }));
    const first = world === null;
    world = WORLD[scene];
    nth[world] += 1;
    now = FORM[world][nth[world] % FORM[world].length];
    [k, sung] = [first && world === 'day' ? 4 : 0, NONE];
    sung = varied(now.sung).map(([b, p, long]) => [b, (dark() ? shaded(p) : p) + (now.up ?? 0), long]);
  };

  /** One bar, in pulses from its beginning. */
  const bar = (scene: Scene): Note[] => {
    if (!world || k >= now.bars || (WORLD[scene] !== world && (k % 2 === 0 || AT_EASE.includes(scene)))) open(scene);
    const from = SEVEN * k, notes: Note[] = [], runs = world === 'them' || world === 'you' || world === 'both', last = k === now.bars - 1, hush = k >= (now.hush ?? now.bars);
    rings = rings.filter((r) => r.to > from - 1);
    const say = (on: On, beat: number, more: Omit<Note, 'on' | 'at'> = {}) => {
      notes.push({ on, at: beat, ...more, db: MIX[on] + HOLDS[world!] + ARC[k + (now.bars === 4 ? 2 : 0)] + (more.db ?? 0) });
      if (more.pitch !== undefined) rings.push({ pitch: more.pitch, from: from + beat, to: from + beat + more.long! });
    };
    const human = () => rng() * 0.03;

    // The phrase. A short note may rub: it is on its way.
    for (const [i, [b, pitch, long]] of sung.entries()) {
      if (b < from || b >= from + SEVEN) continue;
      const meant = long <= 1 && { meant: true as const }, by = now.by ?? 'lute', here = b - from;
      if (!meant && rings.some((r) => r.to > b + 0.05 && rubs(r.pitch, pitch))) continue; // the scene has just changed, and something of the last one still sounds
      const loud = (long >= 2 ? 0 : -2) + (here === 0 ? 0.6 : 0) + rng() * 1.2 - 0.6 - (scene === 'gate' ? 1 : 0);
      if (by !== 'ney') say('lute', here + human(), { pitch, long, db: loud, pan: -0.2, ...meant });
      if (by === 'ney' || (by === 'two' && long >= 2)) {
        const slurs = i > 0 && sung[i - 1][0] + sung[i - 1][2] === b && (by === 'ney' || sung[i - 1][2] >= 2);
        say(slurs ? 'neyon' : 'ney', here + (by === 'two' ? 0.12 : 0) + human(), { pitch, long: long - (by === 'two' ? 0.15 : 0), db: loud - (by === 'two' ? 4 : 0) - (long <= 1 ? 1 : 0), pan: 0.5, ...meant });
      }
      if (by === 'lute' && long >= 5 && !hush) { // a string dies away: it is touched again, an octave lower or softly where it was
        const [low, late] = [pitch - 12, chance(0.5) ? 3 : 2];
        if (chance(0.6) && low >= 52 && free(low, b + late, b + long)) say('lute', here + late, { pitch: low, long: long - late, db: -5, pan: -0.2 });
        else if (runs || chance(0.4)) for (let t = 2; t < long - 0.4; t += 0.5) say('lute', here + t, { pitch, long: 0.5, db: -11 + 3 * Math.sin((Math.PI * (t - 1.5)) / (long - 1.5)), pan: -0.2 });
      }
    }

    // The large lute: the floor, and the string beside it.
    if (now.low !== 'rests' && !hush) {
      const strokes = scene === 'gate' || now.drum === 'marks' ? [0, ...(chance(0.5) ? [5] : [])] : runs && dark() ? [0] : chance(0.6) ? [0, 3, 5] : one([[0, 3], [0, 2, 5], [0, 5]]);
      const all = [...new Set([...strokes, ...now.over.map(([b]) => b - from).filter((b) => b > 0 && b < SEVEN)])].sort((a, b) => a - b);
      all.forEach((beat, i) => {
        const here = at(from + beat), to = Math.min(all[i + 1] ?? SEVEN, until(from + beat) - from), pitch = [beat && chance(0.6) && here === at(from) ? here.beside : here.bass, here.bass].map((p) => (dark() ? shaded(p) : p)).find((p) => free(p, from + beat, from + to));
        if (pitch !== undefined) say('low', beat + human(), { pitch, long: to - beat - 0.05, db: (beat ? -3 : 0) + rng() - 0.5, pan: 0.05 });
      });
    }

    // The pipes, two of them, and the second takes what the phrase leaves it.
    if (now.pipes) for (const [b, { pipe }] of now.over) {
      if (b < from || b >= from + SEVEN) continue;
      const to = Math.min(until(b), b + 14);
      if (to - b < 5) continue;
      if (free(pipe, b, to)) say('pipes', b - from, { pitch: pipe, long: to - b - 0.4, db: rng() - 0.5, pan: -0.4 });
      const other = near(b + 0.8, to, pipe + 7);
      if (other !== undefined && other !== pipe) say('pipes', b - from + 0.8, { pitch: other, long: to - b - 1.2, db: rng() - 1.5, pan: 0.35 });
    }

    // The second hand.
    if (now.rolls && !(hush && now.hush! < 4) && !(scene === 'gate' && now.rolls === 'rolls' && k % 2 && chance(0.5))) {
      if (k === 0 || chance(k % 2 ? 0.55 : 0.3)) figure = one(now.rolls === 'rolls' ? ROLLS : DROPS);
      const lies = 54 + ((nth[world!] * 2) % 5);
      figure.forEach(([beat, step], i) => {
        if (chance(0.1)) return;
        const to = from + Math.min(SEVEN, Math.max(figure[i + 1]?.[0] ?? SEVEN, beat + 2)), pitch = near(from + beat, to, lies + step * 3.4);
        if (pitch !== undefined) say('lute', beat + human(), { pitch, long: to - from - beat, db: -5.5 + (beat === 0 || beat === 3 ? 0.8 : 0) + rng() * 2 - (now.sung === NONE ? 0 : 2.5), pan: 0.35 });
      });
    }
    if (now.strums && !hush && (scene === 'costs' || scene === 'them')) for (const beat of chance(0.7) ? [3, 5] : [3]) {
      [53, 57, 62].reduce<number[]>((struck, height, i) => {
        const pitch = near(from + beat, from + beat + 1.5, height);
        if (pitch === undefined || struck.includes(pitch)) return struck;
        say('lute', beat + i * 0.05, { pitch, long: 1.5, db: -8 - (beat === 5 ? 2 : 0) + rng(), pan: 0.35 });
        return [...struck, pitch];
      }, []);
    }

    // The drum. At the end of a section the fingers lead over to the next.
    const full = world === 'both' ? ASKS : world === 'you' ? MURMURS : world === 'them' ? DRIVES : scene === 'costs' ? FILLS : now.drum === 'marks' || scene === 'gate' ? MARKS : WALKS;
    if (k === 0 || chance(world === 'both' ? 0.7 : 0.3)) beats = one(full);
    else if (!full.includes(beats)) beats = one(full);
    const breaks = world === 'both' && k % 4 === 3, leads = last && !breaks && (hush || now.drum === 'walks' || runs) && scene !== 'gate';
    if (now.drum !== 'rests' && !hush) for (const [beat, on, db] of breaks ? BREAKS : beats) {
      if ((leads && beat >= 5) || (beat && on === 'ka' && chance(0.15))) continue;
      say(on, beat + (beat ? human() : 0), { db: db + rng() - 0.5, pan: on === 'deep' ? 0.55 : on === 'dum' ? -0.05 : world === 'both' ? -0.45 : 0.1 });
    }
    if (world === 'you' && !leads) for (let i = 0; i < 14; i++) { // the fingers run on underneath, nearer and farther
      if (beats.some(([beat]) => beat === i / 2) || chance(0.12)) continue;
      say('ka', i / 2 + human(), { db: -5 + 3.5 * Math.sin((2 * Math.PI * (from + i / 2)) / 28) + (i % 2 ? -2 : 0), pan: 0.15 });
    }
    if (leads) for (let i = 0; i < 4; i++) say(i === 3 && chance(0.4) ? 'tek' : 'ka', 5 + i / 2 + human(), { db: -4 + 1.5 * i, pan: 0.1 });

    // The hands.
    if (now.claps && !hush && scene !== 'gate' && k > 0 && !breaks) for (const [beat, pan] of [[3, -0.6], [5, 0.6], [6, 0.6]] as const) {
      if (beat === 6 ? !(scene !== 'whole' && k % 4 === 3) : beat === 3 ? now.claps === 'one' : false) continue;
      if (!chance(0.08)) say('clap', beat + human(), { db: (beat === 6 ? -2 : 0) + rng() * 1.5 - (runs ? 0 : 1.5), pan });
    }
    k += 1;
    return notes;
  };

  // It has a time of its own: its bars are not those it is laid in once it hurries.
  let pace = 1, next = 0, waits: Note[] = [];
  return { bar(asked) {
    while (next < SEVEN - 1e-6) {
      const eased = AT_EASE.includes(asked), calm = WORLD[asked] === 'day' || WORLD[asked] === 'dusk', ran = world === 'them' || world === 'you' || world === 'both';
      still = calm && ran && !eased ? still + 1 : 0;
      const scene: Scene = still && still <= RUNS_ON ? (world as 'them' | 'you' | 'both') : asked, to = PACE[WORLD[scene]];
      pace = eased ? to : pace > to ? Math.max(to, pace - FASTER) : Math.min(to, pace + SLOWER);
      for (const note of bar(scene)) waits.push({ ...note, at: next + note.at * pace, ...(note.long && { long: note.long * pace }) });
      next += SEVEN * pace;
    }
    next -= SEVEN;
    const notes = waits.filter((note) => note.at < SEVEN);
    waits = waits.filter((note) => note.at >= SEVEN).map((note) => ({ ...note, at: note.at - SEVEN }));
    return notes;
  } };
}

/** So little life is near the end (the room under it beats from there on too); so much less than theirs, and they have the upper hand; so much gone of either, and it has begun to cost. */
const NEAR = 2000, UPPER = 2000, COSTS = 6000;
const s = (seconds: number): number => seconds / PULSE;
const ends = (on: On, seconds: number, db = 0, pan = 0, pitch?: number, long = 1): Note => ({ on, at: s(seconds), db: MIX[on] + db, pan, ...(pitch && { pitch, long: s(long) }) });

export default {
  beat: PULSE, beats: SEVEN, gain: -0.6,
  instruments, scenes: SCENES,
  scene(at): Scene {
    if (!('board' in at)) return 'gate';
    const { you, foe } = at.board, near = (side: typeof you) => side.life <= NEAR || (side.can_lose ?? 0) >= side.life, [mine, theirs] = [near(you), near(foe)];
    if (mine || theirs) return mine && theirs ? 'both' : mine ? 'you' : 'them';
    if (foe.life - you.life >= UPPER) return 'dusk';
    return Math.min(you.life, foe.life) <= COSTS ? 'costs' : 'whole';
  },
  begin,
  ends: {
    // The flute behind the wall holds one note, and the fingers run slower and slower: whose court is it? (Not the open fifth A E: Depths holds that.)
    holds: [
      ends('ney', 0.8, 2, 0.5, 76, 4.6), ends('ney', 6.2, -1, 0.5, 76, 4.4),
      ...[1.2, 1.42, 1.65, 1.89, 2.14, 2.42, 2.73, 3.08, 3.48, 3.95, 4.5, 5.15, 5.9, 6.8, 7.9].map((at, i) => ends('ka', at, 3 - i * 0.6, 0.15)), ends('dum', 1.2, -3), ends('dum', 3.48, -6),
    ],
    // With the first bowl it is home, and in the sun: its own phrase on D, and the hands.
    win: [
      ends('dum', 0.24, 1), ends('low', 0.24, 1, 0.05, 50, 1.6), ends('pipes', 0.24, 2, -0.4, 54, 5.4), ends('pipes', 0.5, 1, 0.35, 57, 5.2),
      ends('lute', 0.24, 0, -0.2, 62, 0.8), ends('lute', 1.05, 1, -0.2, 69, 0.5), ends('lute', 1.6, 0, -0.2, 71, 0.5), ends('lute', 2.15, 1, -0.2, 69, 0.8), { ...ends('lute', 2.96, 0, -0.2, 67, 0.25), meant: true }, ends('lute', 3.23, 0, -0.2, 66, 0.5),
      ends('clap', 1.05, 1, -0.6), ends('clap', 1.6, 0, 0.6), ends('low', 2.15, 0, 0.05, 45, 1.5), ends('dum', 2.15, 0), ends('clap', 2.96, 1, -0.6), ends('clap', 3.23, -2, -0.6), ends('clap', 3.5, 0, 0.6),
      ends('dum', 3.77, 2), ends('low', 3.77, 1, 0.05, 50, 2.4), ends('lute', 3.77, 1, -0.2, 74, 2.4), ends('lute', 3.8, -3, 0.35, 66, 2.4), ends('lute', 3.83, -4, 0.35, 62, 2.4),
    ],
    // The flute alone goes down with the bowls, D and B♭ and G, and stays there.
    loss: [
      ends('ney', 0.3, 2, 0.5, 74, 1.1), ends('neyon', 1.4, 1, 0.5, 72, 0.3), ends('neyon', 1.7, 1, 0.5, 70, 1), ends('neyon', 2.7, 0, 0.5, 69, 0.4), ends('neyon', 3.1, 1, 0.5, 67, 3.4),
      ends('deep', 1.1, 0), ends('low', 1.1, 0, 0.05, 43, 2), ends('pipes', 1.1, 2, -0.4, 55, 5.4), ends('pipes', 1.4, 0, 0.35, 62, 5), ends('deep', 3.1, -3), ends('low', 3.1, -2, 0.05, 43, 2.4),
    ],
  },
} satisfies Music<DuelBoard, Scene>;

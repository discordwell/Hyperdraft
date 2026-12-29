/**
 * The music of Minecraft: a land of blocks between morning and night. Wooden bars, a thumb piano, a soft low pipe, water that drops in a
 * cave. In three, 80 beats a minute, with much air.
 *
 * Every tune is written in steps and not in notes: G A B D E by day, G B♭ C D F by night. So the sky of the match turns the same tune over
 * into its cousin, with a chord of its own under each bar. By day the bars lead, by night the pipe. Neither ladder has a half step in it, so
 * tunes can follow one another like an echo; what moves the harmony is the bass alone.
 * The land's own tune goes up three times and comes down once: 1 2 5 3, 2 3 6 5, 8 6 5 3 2, 1.
 * It follows the life of the two as well: when it costs, the thumb piano runs and the big bars push; when they are nearly gone it dances in
 * two; when you are, it is down in a hole: the floor is gone, one tongue of the thumb piano says the same low G over and over, and the pipe climbs
 * out a rung at a time and slides back (no heart beats in it: Depths and Finance have that). While a monster stands somewhere, something knocks on hollow
 * wood far off, and never in time. The match ends on an open fifth over G: won, that leads home to C, where the last page's notes are; lost, to
 * G minor, where its other notes are.
 */
import type { Music, Note } from '../../audio';
import { knock } from '../../audio/stuff';
import { seeded } from '../../audio/synth';
import { MOBS, wakes, type McBoard, type Side } from './board';

type Sky = 'day' | 'night';
type Life = 'whole' | 'costs' | 'you' | 'them' | 'both';
interface Now { sky: Sky; life: Life; monsters?: boolean; door?: boolean }
const nameOf = ({ sky, life, monsters }: Now): string => `${sky}${life === 'whole' ? '' : ` ${life}`}${monsters ? ' + monsters' : ''}`;
const SCENES = new Map<string, Now>([['door', { sky: 'day', life: 'whole', door: true }]]);
for (const life of ['whole', 'costs', 'you', 'them', 'both'] as const) for (const monsters of [false, true]) for (const sky of ['day', 'night'] as const) SCENES.set(nameOf({ sky, life, monsters }), { sky, life, monsters });

const BEAT = 60 / 80, BEATS = 3, BARS = 8;

// What it is played on.

const instruments: Music['instruments'] = {
  /** Wooden bars under a soft mallet, each with a tube under it that answers a moment later. Wood is soon silent: what rings on is a vibraphone, and the draft has that. */
  bars: { drawn: [62, 67, 72, 77, 82], takes: 2, seconds: 1.6, rings: 0.5, draw: (s, f) => s.hall(0.9, 1700, -15, () => {
    const p = s.vary(f, 0.0015), ring = 0.85 * (392 / f) ** 0.6;
    s.tone({ type: 'sine', freq: p, at: 0, dur: ring, attack: 0.004, peak: 0.66 });
    s.tone({ type: 'sine', freq: p * 1.0015, at: 0, dur: ring * 0.7, attack: 0.045, peak: 0.24 });
    s.tone({ type: 'sine', freq: p * 3.97, at: 0, dur: 0.16, attack: 0.002, peak: s.between(0.14, 0.2) });
    knock(s, 0, f * 2.1, 0.42, 0.02);
    knock(s, 0, 430, 0.3, 0.03);
  }) },
  /** The big ones, that carry it. The octaves over it say it where a phone has no bass. */
  low: { drawn: [40, 45, 50], seconds: 1.9, lets: 0.16, rings: 0.4, draw(s, f) {
    s.through([s.filter('lowpass', 950, 0.6)], () => {
      s.tone({ type: 'sine', freq: f, at: 0, dur: 1.7, attack: 0.007, hold: 0.06, peak: 0.6 });
      s.tone({ type: 'triangle', freq: 2 * f, at: 0, dur: 1, attack: 0.006, peak: 0.34 });
      s.tone({ type: 'sine', freq: 3.98 * f, at: 0, dur: 0.42, attack: 0.003, peak: 0.2 });
      knock(s, 0, 330, 0.3, 0.03);
    });
  } },
  /** Tongues of iron on a wooden box, under two thumbs. */
  thumb: { drawn: [55, 60, 65, 70, 75, 80], takes: 2, seconds: 2.3, rings: 0.75, draw: (s, f) => s.hall(1.1, 1900, -14, () => {
    const p = s.vary(f, 0.002);
    s.tone({ type: 'sine', freq: p, at: 0, dur: 1.8 * (262 / f) ** 0.4, attack: 0.0025, peak: 0.7 });
    s.tone({ type: 'triangle', freq: p * 2.004, at: 0, dur: 0.5, attack: 0.002, peak: 0.1 });
    s.tone({ type: 'sine', freq: Math.min(5200, p * 5.43), at: 0, dur: 0.13, attack: 0.001, peak: s.between(0.05, 0.1) });
    s.tone({ type: 'sine', freq: 205, to: 170, at: 0, dur: 0.07, attack: 0.002, peak: 0.2 });
    knock(s, 0, 820, 0.16, 0.012);
  }) },
  /** The low pipe that has the tunes at night: a round tone with the breath in it. */
  pipe: { drawn: [52, 57, 62, 67, 71], seconds: 6, lets: 0.3, draw: (s, f) => s.hall(2, 1500, -8, () => {
    const out = s.env(0, 0.075, 1, 1, 4), waver = s.ctx.createGain();
    waver.gain.setValueAtTime(0, 0.5);
    waver.gain.linearRampToValueAtTime(8, 1.4); // cents
    s.osc('sine', s.vary(4.3, 0.04), 0, 5.6).connect(waver);
    for (const [nth, peak] of [[1, 0.7], [2, 0.17], [3, 0.075], [4, 0.02]] as const) {
      const o = s.osc('sine', f * nth, 0, 5.6), g = s.ctx.createGain();
      o.detune.setValueAtTime(-32, 0);
      o.detune.linearRampToValueAtTime(0, 0.09);
      waver.connect(o.detune);
      g.gain.value = peak;
      o.connect(g).connect(out);
    }
    s.chain(out);
    s.chain(s.noise(0, 5.6), s.filter('bandpass', f * 2, 1.6), s.env(0, 0.05, 1, 0.07, 4));
    s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: f * 3, q: 1, attack: 0.02, peak: 0.16 });
  }) },
  /** Two or three of them far off, only breathing: the floor of a chord. */
  breath: { drawn: [40, 46, 56, 61, 66], seconds: 8.4, lets: 1.3, draw: (s, f) => s.hall(2.2, 1000, -8, () => {
    const out = s.swell(0, 1.1, 4.4, 1.8);
    for (const [nth, peak] of [[1, 0.6], [1.0024, 0.4], [2, f < 120 ? 0.34 : 0.12], [3, f < 120 ? 0.16 : 0.04]] as const) {
      const g = s.ctx.createGain();
      g.gain.value = peak;
      s.osc('sine', f * nth, 0, 7.4).connect(g).connect(out);
    }
    s.chain(out);
    s.chain(s.noise(0, 7.4), s.filter('bandpass', f * 2, 1.2), s.swell(0, 1.4, 3.6, 2.2, 0.11));
  }) },
  /** A drop falls into still water, in a cave: it closes with a round note. High, and one at a time: the oil that drips on somebody is low, and two. */
  drop: { drawn: [81, 86], takes: 2, seconds: 2.7, rings: 0.4, draw: (s, f) => s.hall(2.4, 2100, -3, () => {
    s.tone({ type: 'sine', freq: f * 0.8, to: f, at: 0, dur: 0.05, attack: 0.003, peak: 0.4 });
    s.tone({ type: 'sine', freq: f, at: 0.035, dur: 0.34, attack: 0.012, peak: 0.6 });
  }) },
  /** Something at a hollow trunk, far off in the dark. Lower than whatever is struck on the board, and without its slap. */
  trunk: { takes: 3, seconds: 2, draw: (s) => s.hall(1.7, 750, -3, () => {
    const p = s.vary(122, 0.07);
    for (const [m, dur, peak] of [[1, 0.3, 0.8], [2.31, 0.16, 0.5], [4.1, 0.07, 0.2]] as const) s.tone({ type: 'sine', freq: p * m, at: 0, dur, attack: 0.005, peak });
    s.burst({ at: 0, dur: 0.05, type: 'lowpass', freq: 460, attack: 0.004, peak: 0.4 });
  }) },
  /** A hand over the mouth of a clay pot: a soft low note that goes up. What falls is a heart (Depths) or a block that is set down here. */
  pot: { takes: 2, seconds: 0.8, draw(s) {
    s.through([s.filter('lowpass', 620, 0.5)], () => {
      const f = s.vary(98, 0.03);
      s.tone({ type: 'sine', freq: f, to: f * 1.45, at: 0, dur: 0.42, attack: 0.022, hold: 0.04, peak: 0.7 });
      s.tone({ type: 'triangle', freq: 2 * f, to: 2.9 * f, at: 0, dur: 0.3, attack: 0.026, peak: 0.3 });
      s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 420, q: 1.2, attack: 0.03, peak: 0.12 });
    });
  } },
  /** Seeds in a gourd. */
  seeds: { takes: 3, seconds: 0.2, draw(s) {
    s.through([s.filter('lowpass', 2100, 0.6)], () => s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: s.vary(1450, 0.08), q: 0.9, attack: 0.024, peak: 0.8 }));
  } },
};
/** How they stand to each other, dB. */
const MIX = { bars: -3.5, low: -4, thumb: -8, pipe: -4.5, breath: -11.5, drop: -12, trunk: -9, pot: -8.5, seeds: -21 } as const;
type On = keyof typeof MIX;

// The two ladders, and the harmony under them.

/** From G up to the next: both have five steps, and a tune climbs either. */
const LADDER: Record<Sky, readonly number[]> = { day: [0, 2, 4, 7, 9], night: [0, 3, 5, 7, 10] };
const BARS_AT = 67, PIPE_AT = 55; // G4 and G3
const pitchOf = (sky: Sky, step: number, from: number): number => from + 12 * Math.floor(step / 5) + LADDER[sky][((step % 5) + 5) % 5];

/** `has`: what is struck over it, as pitch classes, all of its ladder; `not`: the one step of the ladder that would rub against its bass. */
interface Chord { bass: number; has: readonly number[]; not?: number }
const chord = (bass: number, ...has: number[]): Chord => ({ bass, has });
const G = chord(43, 7, 11, 2), Em = chord(40, 4, 7, 11), C = chord(48, 4, 7, 2), D = chord(38, 2, 9, 4), Am = chord(45, 9, 4, 7), Bm = chord(47, 2, 11, 9), Fs: Chord = { ...chord(42, 2, 9, 4), not: 7 };
const Gm = chord(43, 7, 10, 2), Eb = chord(39, 7, 10, 5), F = chord(41, 5, 0, 7), Bb = chord(46, 10, 2, 5), Cm = chord(48, 0, 7, 10), Dm = chord(38, 2, 5, 0), Ab = chord(44, 0, 7, 10);
const over = (bass: number, chords: readonly Chord[]): Chord[] => chords.map(({ has }) => ({ bass, has }));
const twice = (chords: readonly Chord[]): Chord[] => chords.flatMap((c) => [c, c]);
/** A chord a bar, eight bars, under either sky. */
type Harmony = Record<Sky, readonly Chord[]>;
const HOME: Harmony = { day: [G, Em, Am, Bm, C, D, G, G], night: [Gm, F, Bb, Dm, Eb, F, Gm, Gm] };
/** The same tune over other chords: it does not come home. */
const AWAY: Harmony = { day: [Em, C, Am, G, C, Bm, Am, D], night: [Eb, F, Cm, Gm, Bb, F, Eb, Dm] };
const DOWN: Harmony = { day: [G, Fs, Em, D, C, Bm, Am, D], night: [Gm, F, Eb, Dm, Cm, Bb, Ab, Dm] };
const WIDE: Harmony = { day: twice([C, G, Am, D]), night: twice([Eb, Gm, Cm, F]) };
const STILL: Harmony = { day: twice([Em, Em, C, C]), night: twice([Gm, Gm, Eb, Eb]) };
const HILLS: Harmony = { day: [C, Bm, Am, Am, Em, C, D, D], night: [Bb, Dm, Eb, Eb, Cm, Eb, F, Gm] };
const SKIPS: Harmony = { day: [G, G, Am, Em, C, Bm, D, G], night: [Gm, Gm, Bb, Eb, Bb, F, Cm, Gm] };
const CAVE: Harmony = { day: [C, Bm, Em, Am, G, C, D, G], night: [Eb, Bb, Cm, Gm, Eb, Bb, F, Gm] };
const DANCE: Harmony = { day: [G, Am, C, G, C, Em, D, D], night: [Gm, Bb, Eb, Gm, Bb, Eb, F, F] };
const CLIMB: Harmony = { day: [C, D, Em, G, C, D, Em, D], night: [Eb, F, Gm, Bb, Eb, F, Gm, F] };
const BROAD: Harmony = { day: [G, Bm, C, G, Em, C, G, D], night: [F, Gm, Bb, Gm, Eb, Bb, Gm, F] };
/** To and fro between two chords, and nowhere. */
const ROCKS: Harmony = { day: twice([C, Em, Am, Em]), night: twice([Eb, Gm, Cm, Gm]) };
const ASKS: Harmony = { day: twice([Em, C, Am, D]), night: twice([Gm, Eb, Cm, Ab]) };
/** The bass does not move any more. */
const STAYS: Harmony = { day: over(38, [D, G, Em, Am, D, G, Am, D]), night: over(38, [Dm, Gm, F, Bb, Dm, Bb, Gm, Dm]) };

// Tunes: beats from the beginning of their section, step on the ladder (0 is G), beats.

type Tune = readonly (readonly [at: number, step: number, long: number])[];
/** The land's own. */
const OWN: Tune = [[0, 0, 1.5], [1.5, 1, 0.5], [2, 3, 1], [3, 2, 2], [6, 1, 1.5], [7.5, 2, 0.5], [8, 4, 1], [9, 3, 2], [12, 5, 1.5], [13.5, 4, 0.5], [14, 3, 1], [15, 2, 2], [17, 1, 1], [18, 0, 3.5]];
/** Over the hills: it begins high, and is broad. */
const FAR: Tune = [[0, 4, 3], [3, 3, 2], [5, 2, 1], [6, 1, 4], [12, 2, 2], [14, 3, 1], [15, 5, 3], [18, 4, 2], [20, 3, 1], [21, 1, 2.5]];
/** Somebody small who skips, stops and looks. */
const PLAY: Tune = [[0.5, 3, 0.5], [1, 4, 0.5], [1.5, 3, 1], [3.5, 2, 0.5], [4, 3, 1.5], [6.5, 1, 0.5], [7, 2, 0.5], [7.5, 1, 1], [9.5, 0, 0.5], [10, 1, 1.5], [12.5, 3, 0.5], [13, 4, 0.5], [13.5, 5, 1], [15.5, 4, 0.5], [16, 3, 1.5], [18.5, 2, 0.5], [19, 1, 0.5], [19.5, 0, 2]];
/** Into a cave, and it waits for what comes back. */
const CALLS: Tune = [[0, 5, 2], [2, 4, 1], [3, 3, 3], [7, 2, 1], [8, 3, 1], [9, 1, 3], [12, 2, 2], [14, 3, 1], [15, 4, 2], [17, 3, 1], [18, 0, 4]];
/** Its own in half the time, and up at the end. */
const RUNS: Tune = [
  [0, 0, 0.75], [0.75, 1, 0.25], [1, 3, 0.5], [1.5, 2, 1.5], [3, 1, 0.75], [3.75, 2, 0.25], [4, 4, 0.5], [4.5, 3, 1.5], [6, 5, 0.75], [6.75, 4, 0.25], [7, 3, 0.5], [7.5, 2, 1], [8.5, 1, 0.5], [9, 0, 2],
  [12, 1, 0.75], [12.75, 2, 0.25], [13, 4, 0.5], [13.5, 3, 1.5], [15, 2, 0.75], [15.75, 3, 0.25], [16, 5, 0.5], [16.5, 4, 1.5], [18, 5, 0.5], [18.5, 6, 0.5], [19, 5, 0.5], [19.5, 4, 1], [20.5, 3, 0.5], [21, 5, 2.5],
];
const SHINES: Tune = [[0, 2, 3], [3, 3, 3], [6, 4, 3], [9, 3, 2], [11, 4, 1], [12, 5, 4], [17, 4, 1], [18, 3, 3], [21, 1, 2.5]];
/** From the ground up to the first rung, to the second, to the third, and back. */
const RUNGS: Tune = [[1, -2, 1], [2, 0, 3.5], [7, -2, 1], [8, 1, 3.5], [13, -2, 1], [14, 2, 2], [16, 3, 1.5], [17.5, 1, 0.5], [18, 0, 4.5]];
/** Its head, and no more of it. */
const TRIES: Tune = [[0, 0, 1.5], [1.5, 1, 0.5], [2, 2, 3], [12, 0, 1.5], [13.5, 1, 0.5], [14, 2, 1], [15, 1, 3]];
/** Its head again and again, a step higher each time, and it never comes down. */
const HEADS: Tune = [[0, 0, 0.5], [0.5, 1, 0.5], [1, 3, 1.5], [6, 1, 0.5], [6.5, 2, 0.5], [7, 4, 1.5], [12, 2, 0.5], [12.5, 3, 0.5], [13, 5, 1.5], [18, 3, 0.5], [18.5, 4, 0.5], [19, 6, 2.5]];

/** Eight bars. `by` has the tune, `echo` has it once more, a bar later. `thumb`: a few drops of notes, or it flows; `low`: one stroke a bar, or a
 * lilt; `pad`: pipes breathe; `chop`: the bars, two at a time, off the beat; `stray`: here and there one bar alone; `drops`: how many bars have one. */
interface Section {
  chords: Harmony; tune?: Tune; by?: 'bars' | 'pipe' | 'thumb'; echo?: 'bars' | 'pipe'; thumb?: 'airy' | 'flows'; low?: 'one' | 'lilt'; pad?: boolean; chop?: boolean; stray?: boolean; drops?: number;
}
type World = Sky | 'dance' | 'hole' | 'edge';
/** The last of each day and night leads to its first, which has the land's own tune: with that a match begins. */
const FORM: Record<World, readonly Section[]> = {
  day: [
    { chords: HOME, tune: OWN, by: 'bars', thumb: 'airy', low: 'lilt' },
    { chords: DOWN, thumb: 'flows', low: 'one' },
    { chords: HILLS, tune: FAR, by: 'pipe', chop: true, low: 'lilt' },
    { chords: STILL, pad: true, stray: true, drops: 4 },
    { chords: AWAY, tune: OWN, by: 'bars', echo: 'pipe', low: 'lilt', drops: 1 },
    { chords: SKIPS, tune: PLAY, by: 'bars', low: 'lilt', drops: 1 },
    { chords: WIDE, thumb: 'flows', pad: true, drops: 2 },
    { chords: HILLS, tune: FAR, by: 'bars', thumb: 'airy', pad: true, low: 'one' },
    { chords: HOME, tune: OWN, by: 'thumb', chop: true, low: 'lilt' },
    { chords: STILL, pad: true, drops: 5 },
    { chords: SKIPS, tune: PLAY, by: 'thumb', echo: 'bars', low: 'one' },
    { chords: DOWN, chop: true, thumb: 'airy', drops: 2, low: 'lilt' },
    { chords: AWAY, tune: OWN, by: 'pipe', thumb: 'flows', low: 'one' },
    { chords: WIDE, thumb: 'airy', pad: true, stray: true, drops: 2 },
  ],
  night: [
    { chords: HOME, tune: OWN, by: 'pipe', thumb: 'airy', low: 'one', drops: 1 },
    { chords: WIDE, pad: true, drops: 5 },
    { chords: CAVE, tune: CALLS, by: 'pipe', echo: 'bars', low: 'lilt', drops: 2 },
    { chords: DOWN, thumb: 'airy', low: 'lilt', drops: 2 },
    { chords: STILL, pad: true, stray: true, drops: 3 },
    { chords: AWAY, tune: OWN, by: 'thumb', pad: true, low: 'one' },
    { chords: HILLS, tune: FAR, by: 'pipe', chop: true, low: 'one', drops: 1 },
    { chords: WIDE, thumb: 'flows', low: 'one' },
    { chords: CAVE, tune: CALLS, by: 'bars', pad: true, drops: 3 },
    { chords: AWAY, tune: OWN, by: 'pipe', thumb: 'flows', low: 'one' },
    { chords: STILL, pad: true, drops: 5 },
    { chords: SKIPS, tune: PLAY, by: 'thumb', low: 'one', drops: 2 },
    { chords: DOWN, pad: true, thumb: 'airy', stray: true },
  ],
  dance: [
    { chords: DANCE, tune: RUNS, by: 'bars', thumb: 'flows' },
    { chords: CLIMB, thumb: 'flows', chop: true },
    { chords: BROAD, tune: SHINES, by: 'pipe', thumb: 'flows', chop: true },
    { chords: DANCE, tune: RUNS, by: 'thumb', chop: true },
    { chords: CLIMB, tune: HEADS, by: 'bars', echo: 'pipe', thumb: 'airy' },
  ],
  hole: [
    { chords: ROCKS, tune: RUNGS, by: 'pipe', drops: 2 },
    { chords: ASKS, pad: true, stray: true, drops: 3 },
    { chords: ASKS, tune: TRIES, by: 'bars', pad: true, drops: 1 },
    { chords: ROCKS, thumb: 'airy', drops: 4 },
  ],
  edge: [{ chords: STAYS, tune: HEADS, by: 'bars', thumb: 'flows' }, { chords: STAYS, thumb: 'flows', chop: true, drops: 2 }, { chords: STAYS, tune: HEADS, by: 'pipe', echo: 'bars', thumb: 'flows' }, { chords: STAYS, thumb: 'airy', stray: true, drops: 2 }],
};
const worldOf = ({ sky, life }: Now): World => (life === 'you' ? 'hole' : life === 'them' ? 'dance' : life === 'both' ? 'edge' : sky);
/** A section comes up and draws back a little, bar by bar, dB. */
const ARC = [-1, -0.6, -0.2, 0.3, 0.7, 0.9, 0.5, -0.6] as const;

/** Two bars of the thumb piano: the beat, and how high in the chord, 0 to 6; 0 to 2 the left thumb has. */
type Figure = readonly (readonly [at: number, high: number])[];
const FIGURES: Record<'airy' | 'flows', readonly Figure[]> = {
  airy: [
    [[0, 0], [1, 3], [1.5, 4], [2.5, 2], [3, 1], [4.5, 5], [5, 4]], [[0, 0], [1.5, 2], [2, 4], [3.5, 3], [4, 5], [5, 2]], [[0.5, 3], [1, 5], [2, 4], [3, 0], [4.5, 3], [5.5, 1]],
    [[0, 1], [0.5, 3], [2, 5], [3, 0], [4, 4], [4.5, 3]], [[0, 0], [2, 3], [2.5, 5], [3.5, 4], [5, 1]], [[0, 2], [1, 4], [2.5, 6], [3, 5], [4, 3]],
  ],
  flows: [ // in twos against the three, or in threes
    [[0, 0], [0.5, 3], [1, 1], [1.5, 4], [2, 2], [2.5, 5], [3, 1], [3.5, 4], [4, 0], [4.5, 3], [5, 2], [5.5, 4]], [[0, 0], [0.5, 2], [1, 4], [1.5, 1], [2, 3], [2.5, 5], [3, 0], [3.5, 3], [4, 5], [4.5, 2], [5, 4], [5.5, 3]],
    [[0, 0], [0.5, 3], [1.5, 1], [2, 4], [2.5, 3], [3, 1], [3.5, 5], [4, 4], [4.5, 0], [5.5, 3]], [[0, 0], [0.5, 4], [1, 3], [1.5, 1], [2, 5], [2.5, 4], [3, 2], [3.5, 6], [4, 4], [4.5, 1], [5, 3], [5.5, 5]],
    [[0, 1], [0.5, 4], [1, 5], [2, 3], [2.5, 4], [3, 0], [3.5, 3], [4, 5], [5, 4], [5.5, 2]],
  ],
};
/** The big bars: the beat, 1 the root or 5 its fifth, dB, beats. */
type Strokes = readonly (readonly [at: number, which: 1 | 5, db: number, long: number])[];
const STROKES: Record<'one' | 'lilt' | 'push' | 'dance' | 'stays', readonly Strokes[]> = {
  one: [[[0, 1, 0, 2.6]]],
  lilt: [[[0, 1, 0, 1.4], [1.5, 5, -5, 1.2]], [[0, 1, 0, 1.9], [2, 5, -5, 0.8]], [[0, 1, 0, 2.6]]],
  push: [[[0, 1, 0, 0.9], [1, 1, -6, 0.4], [1.5, 5, -3, 0.9], [2.5, 1, -6, 0.4]], [[0, 1, 0, 1.4], [1.5, 5, -3, 0.9], [2.5, 1, -5, 0.4]], [[0, 1, 0, 0.9], [1, 5, -4, 0.9], [2, 1, -3, 0.8]]],
  dance: [[[0, 1, 0, 0.8], [1, 1, -5, 0.4], [1.5, 5, -2, 0.8], [2.5, 5, -5, 0.4]], [[0, 1, 0, 0.8], [1, 5, -5, 0.4], [1.5, 1, -2, 0.8], [2.25, 1, -7, 0.2], [2.5, 5, -4, 0.4]]],
  stays: [[[0, 1, 0, 0.4], [0.5, 1, -6, 0.4], [1.5, 1, -2, 0.4], [2, 1, -6, 0.4]], [[0, 1, 0, 0.4], [1, 1, -3, 0.4], [2, 1, -3, 0.4], [2.5, 1, -7, 0.4]]],
};
/** The hand on the pot: the beat and dB. */
const HANDS: Record<'costs' | 'them' | 'both', readonly (readonly [at: number, db: number])[]> = {
  costs: [[0, -3], [1.5, -7]], them: [[0, -2], [1.5, -3], [2.5, -8]], both: [[0, 0], [1, -3], [2, -3]],
};
/** Down in the hole one tongue goes on by itself, G under either sky, every other beat: so it falls on the bar only every other time. */
const TONGUE = 55, EVERY = 2;
/** One D alone on wood is "their turn" (`sound.ts`): a bar that is struck by itself is never that. */
const THEIRS = 62;

/** The bars from `seed` on. */
export function begin(seed: number): { bar(scene: string): Note[] } {
  const rng = seeded(seed), chance = (p: number) => rng() < p, one = <T>(of: readonly T[]): T => of[Math.floor(rng() * of.length)], between = (a: number, b: number) => a + rng() * (b - a);
  const nth: Record<World, number> = { day: FORM.day.length - 2, night: FORM.night.length - 2, dance: -1, hole: -1, edge: -1 }; // by day and by night it begins with the last
  const heard = { day: new Map<Tune, number>(), night: new Map<Tune, number>() }; // under a new sky it is first told as it is
  let sky: Sky | null = null, world: World, now: Section, tune: Tune, figure: Figure, plays: 'airy' | 'flows' | undefined, lies = 0, wet = new Set<number>(), k = BARS;
  let before: { pitch?: number; at: number }[] = []; // what the bar before this one struck on wood and iron, by the beats of this one

  const chordAt = (beat: number): Chord => now.chords[sky!][Math.min(BARS - 1, Math.max(0, Math.floor(beat / BEATS)))];
  /** The root, or its fifth over it or under it, if that is on the ladder. */
  const fifth = (bass: number): number => (LADDER[sky!].includes((bass + 12) % 12) ? bass + (bass > 45 ? -5 : 7) : bass);
  const fits = (pitch: number, from: number, to: number): boolean => [from, to].every((beat) => chordAt(beat).not !== pitch % 12);

  /** A tune that has been heard comes back changed in a few places: a note is said twice, looks at its neighbour, comes late, or stays away. */
  const varied = (tune: Tune): Tune => {
    const times = heard[sky!].get(tune) ?? 0, notes = tune.map((n) => [...n] as [number, number, number]);
    heard[sky!].set(tune, times + 1);
    for (let turn = 0; turn < (times && Math.min(3, times + 1)); turn++) {
      const i = 1 + Math.floor(rng() * (notes.length - 1)), [at, step, long] = notes[i];
      if (long >= 1.5) notes.splice(i, 1, [at, step, long - 0.5], [at + long - 0.5, Math.max(-2, step + one([-1, 0, 1])), 0.5]);
      else if (long >= 1 && chance(0.6)) [notes[i][0], notes[i][2]] = [at + 0.5, long - 0.5];
      else if (long <= 0.5 && notes[i - 1][0] + notes[i - 1][2] === at) {
        notes[i - 1][2] += long;
        notes.splice(i, 1);
      }
    }
    return notes;
  };

  const open = (turned: boolean): void => {
    const form = FORM[world];
    do nth[world] = (nth[world] + 1) % form.length; while (turned && (world === 'day' || world === 'night') && form[nth[world]].tune !== OWN); // a new sky begins with the tune one knows
    now = form[nth[world]];
    k = 0;
    tune = now.tune ? varied(now.tune) : [];
    plays = undefined;
    lies = now.by === 'bars' ? PIPE_AT : one([55, 55, 57, 60]);
    wet = new Set([0, 1, 2, 3, 4, 5, 6].sort(() => rng() - 0.5).slice(0, now.drops ?? 0));
  };

  return { bar(scene) {
    const is = SCENES.get(scene)!, { life, door } = is, notes: Note[] = [];
    let arc = 0;
    const say = (on: On, at: number, more: Omit<Note, 'on' | 'at'> = {}) => {
      const lilts = Math.abs((at % 1) - 0.5) < 0.01 ? 0.035 : 0; // the half beat comes a little late
      notes.push({ on, at: at + lilts, ...more, db: MIX[on] + arc + (more.db ?? 0) });
    };
    /** C and the G over it, one soon after the other on wood, are "your turn" (`sound.ts`): the G stays away. */
    const done = (): Note[] => {
      const struck = (n: { on?: string }) => n.on === 'bars' || n.on === 'thumb', soon = [...before, ...notes.filter(struck)].filter((n) => n.pitch === 72);
      const left = notes.filter((n) => !(struck(n) && n.pitch === 79 && soon.some((m) => n.at > m.at && n.at - m.at < 0.7)));
      before = left.filter(struck).map(({ pitch, at }) => ({ pitch, at: at - BEATS }));
      return left;
    };

    // The sky turns: a bar that belongs to both, only G and D. It goes down into the night and up into the day, and the pipe holds on.
    const turned = sky !== null && sky !== is.sky;
    sky = is.sky;
    if (turned) {
      const run = [79, 74, 67, 62, 55];
      (sky === 'night' ? run : run.reverse()).forEach((pitch, i) => say('thumb', i / 2, { pitch, db: 1 - i * 0.6, pan: 0.3 - i * 0.15 }));
      say('pipe', 0, { pitch: 62, long: 2.9, db: -2, pan: -0.1 });
      if (life !== 'whole' && life !== 'you') HANDS[life].forEach(([at, db]) => say('pot', at, { db }));
      world = worldOf(is);
      open(true);
      return done();
    }
    if (k >= BARS || (worldOf(is) !== world! && k % 2 === 0)) {
      world = worldOf(is);
      open(false);
    }
    arc = ARC[k];
    const from = BEATS * k, here = chordAt(from), { bass } = here, tight = life !== 'whole', run = life === 'them' || life === 'both';
    const up = (from: number) => Array.from({ length: 83 - from }, (_, i) => from + i).filter((p) => here.has.includes(p % 12)), tones = up(lies), high = (n: number) => tones[Math.min(tones.length - 1, Math.max(0, n))];
    const ends = k === BARS - 1 && !run; // it takes breath

    // The floor: pipes that breathe, one after another, for two bars.
    if (now.pad && k % 2 === 0 && !(life === 'costs' && now.tune)) {
      const long = here === chordAt(from + BEATS) ? 5.8 : 2.9, low = now.low || life === 'costs' ? [] : [bass];
      if (low.length) say('breath', 0, { pitch: bass, long, db: 0.5 });
      const held = up(PIPE_AT).slice(k % 4 ? 1 : 0).filter((p) => p < 70);
      for (const [i, pitch] of [held[0], held[2] ?? held[1]].entries()) if (fits(pitch, from, from + long)) say('breath', 0.2 + i * between(0.2, 0.5), { pitch, long: long - 0.8, db: i ? -1.5 : 0, pan: i ? 0.45 : -0.45 });
    }

    // The big bars and the pot.
    const low = life === 'you' ? null : life === 'both' ? 'stays' : life === 'them' ? 'dance' : life === 'costs' ? (now.low === 'lilt' ? 'push' : 'lilt') : door ? now.low && 'one' : now.low;
    if (low) for (const [at, which, db, long] of one(STROKES[low])) say('low', at, { pitch: which === 5 ? fifth(bass) : bass, long, db: db + between(-0.5, 0.5) });
    if (life === 'you') for (let at = (EVERY - (from % EVERY)) % EVERY; at < BEATS; at += EVERY) if (!chance(0.06)) say('thumb', at, { pitch: TONGUE, db: (at ? -1.5 : 0) + between(-1, 0.5), pan: -0.1 });
    if (life !== 'whole' && life !== 'you') for (const [at, db] of HANDS[life]) if (life !== 'costs' || at === 0 || chance(0.7)) say('pot', at, { db: db + between(-0.5, 0.5) });
    if (run) for (let i = 0; i < 6; i++) say('seeds', i / 2, { db: [0, -6, -3][i % 3] + between(-1, 1), pan: 0.35 });
    else if (life === 'costs') for (const at of [0.5, 2]) say('seeds', at, { db: between(-5, -2), pan: 0.35 });

    // The thumb piano. Where it has the tune, only the left thumb goes on beside it.
    const own = now.by === 'thumb', how = life === 'costs' ? (now.thumb ? 'flows' : 'airy') : door && now.thumb ? 'airy' : own && run ? 'airy' : now.thumb;
    if (how || own) {
      if (plays !== (how ?? 'airy') || (k % 2 === 0 && chance(0.4))) figure = one(FIGURES[(plays = how ?? 'airy')]);
      const half = (k % 2) * BEATS;
      for (const [beat, n] of figure) {
        const at = beat - half;
        if (at < 0 || at >= BEATS || (own && n > 2) || (ends && at > 1) || chance(at === 0 ? 0.04 : 0.13)) continue;
        const pitch = high((now.by === 'bars' && n > 4 ? n - 2 : n) + (n > 2 && chance(0.16) ? one([-1, 1]) : 0)); // it stays under a tune of the bars
        if (fits(pitch, from + at, from + at + 1.1)) say('thumb', at, { pitch, db: (at === 0 ? 0 : at % 1 ? -3.5 : -2) + between(-1, 1) - (now.tune ? 2.5 : 0) - (sky === 'night' && !tight ? 1 : 0), pan: n > 2 ? 0.3 : -0.3 });
      }
    }

    // The tune, and whoever says it after.
    const { by, echo } = now, starts = { bars: BARS_AT, thumb: BARS_AT, pipe: PIPE_AT };
    const sing = (on: 'bars' | 'pipe' | 'thumb', late: number, softer: number) => {
      for (const [beat, step, long] of tune) {
        const at = beat + late - from, pitch = pitchOf(sky!, step, starts[on]);
        if (at < 0 || at >= BEATS || !fits(pitch, from + at, from + at + (on === 'pipe' ? long * 0.95 : 1.1))) continue;
        say(on, at, { pitch, db: (long >= 1 ? 0 : -2) + between(-0.7, 0.7) - softer + (on === 'thumb' ? 4 : 0), pan: on === 'pipe' ? -0.15 : (pitch - 72) / 26, ...(on === 'pipe' && { long: long * 0.95 }) });
        if (on === 'bars' && long >= 3 && sky === 'day' && life === 'whole' && chance(0.5)) say('bars', at + 1.5, { pitch, db: -9, pan: (pitch - 72) / 26 }); // it is touched once more
      }
    };
    if (by) sing(by, 0, door ? 1 : 0);
    if (echo) sing(echo, BEATS, 5);

    // The bars, when they have no tune.
    if (now.chop && !ends) {
      const n = one([3, 4]), where = run ? one([[0.5, 2], [0.5, 1, 2]]) : one([[1, 2], [1, 2.5], [1.5], [0.5, 2]]);
      for (const at of where) for (const pitch of [high(n), high(n + 2)]) if (pitch >= 60 && fits(pitch, from + at, from + at + 1.2)) say('bars', at, { pitch, db: -8 + between(-1, 1), pan: (pitch - 72) / 26 });
    }
    if (now.stray && !ends && chance(k % 2 ? 0.7 : 0.45)) {
      const first = one([0, 0.5, 1, 1.5]), n = one([3, 4, 5]);
      for (const [i, at] of [first, first + one([1, 1.5])].entries()) {
        const pitch = high(n - 2 * i + (chance(0.4) ? 3 * i : 0));
        if (at < BEATS && pitch >= 60 && pitch !== THEIRS && !(i && chance(0.35)) && fits(pitch, from + at, from + at + 1.2)) say('bars', at, { pitch, db: -4 - 3 * i, pan: (pitch - 72) / 26 });
      }
    }

    // Water, where it falls.
    if (wet.has(k)) {
      const at = between(0.2, 2.8), pitch = one([79, 81, 82, 83, 84, 86, 88].filter((p) => LADDER[sky!].includes((p + 5) % 12) && fits(p, from + at, from + at + 0.6)));
      say('drop', at, { pitch, db: between(-3, 1), pan: one([-0.7, -0.4, 0.4, 0.7]) });
    }

    // Whatever goes about, by night nearer than by day. It knocks out of time: never on a beat, nor half way between two.
    if (is.monsters && chance(sky === 'night' ? 0.42 : 0.24)) {
      const half = Math.floor(rng() * 5) / 2, pan = one([-0.8, -0.6, 0.6, 0.8]), db = between(-3, 1) - (tight ? 1.5 : 0) - (sky === 'night' ? 0 : 2);
      say('trunk', half + between(0.14, 0.36), { db, pan });
      if (chance(0.5)) say('trunk', half + 0.5 + between(0.14, 0.36), { db: db - between(2, 5), pan });
    }
    k += 1;
    return done();
  } };
}

/** Nobody would wake in a Bed any more, and so much health is left; or so much oil is in somebody, of eight. */
const LOW = 8, OILY = 6;
/** So much health, a Bed gone, or so much oil, and it has begun to cost. */
const HURT = 11, OILED = 4;
const near = (side: Side): boolean => (!wakes(side) && side.health <= LOW) || side.oil >= OILY;
const costs = (side: Side): boolean => side.bed === null || side.health <= HURT || side.oil >= OILED;

const beats = (seconds: number): number => seconds / BEAT;
const ends = (on: On, seconds: number, pitch: number, long: number, db = 0, pan = 0): Note => ({ on, at: beats(seconds), pitch, long: beats(long), db: MIX[on] + db, pan });

export default {
  // 2.5 dB over what the other games' music has: between two blows, 20 dB over it, it was hardly there (the second look, 29 December 2026)
  beat: BEAT, beats: BEATS, gain: 0,
  instruments, scenes: [...SCENES.keys()],
  scene(at): string {
    if (!('board' in at)) return 'door';
    const { clock, you, foe, cards } = at.board, [mine, theirs] = [near(you), near(foe)];
    return nameOf({
      sky: clock.now === 'night' || clock.fog ? 'night' : 'day',
      life: mine && theirs ? 'both' : mine ? 'you' : theirs ? 'them' : costs(you) || costs(foe) ? 'costs' : 'whole',
      monsters: Object.values(cards).some((card) => card.side && MOBS.has(card.kind) && card.kind === 'monster'),
    });
  },
  begin,
  ends: {
    // An open fifth on G: neither day nor night, and it asks.
    holds: [ends('breath', 0.2, 43, 5.4, 3), ends('breath', 0.3, 55, 5.4, 2, -0.4), ends('breath', 0.5, 62, 5.4, 2, 0.4), ends('drop', 1.7, 86, 1, 2, 0.5)],
    // The page's own notes climb C E G C and stand at 0.78. Under them it comes home to C, and then the land's tune says its head once more, there.
    win: [
      ends('low', 0.56, 48, 2, 1), ends('breath', 0.56, 48, 5, 1), ends('breath', 0.6, 55, 5, 1, -0.4), ends('breath', 0.7, 64, 5, 1, 0.4),
      ...[60, 64, 67, 72, 76].map((p, i) => ends('thumb', 1.31 + i * 0.1875, p, 2, -1 - i * 0.5, (i - 2) / 5)),
      ends('bars', 2.44, 72, 2, 0, 0), ends('bars', 3.56, 74, 1, -2, 0.1), ends('bars', 3.94, 79, 1.5, 0, 0.3), ends('bars', 4.69, 76, 2, 0, 0.2), ends('low', 4.69, 48, 2, -1), ends('drop', 5.4, 84, 1, 0, -0.5),
    ],
    // The page's own notes sink D B♭ G D. The pipe goes with them, and the tune comes only as far as its fourth note, and down.
    loss: [
      ends('low', 0.56, 43, 2, 0), ends('breath', 0.56, 43, 5, 1), ends('breath', 0.7, 58, 4.8, 1, -0.4), ends('breath', 0.8, 62, 4.7, 0, 0.4),
      ends('pipe', 2.4, 55, 1, 0, -0.1), ends('pipe', 3.5, 58, 0.36, -1, -0.1), ends('pipe', 3.9, 62, 0.7, 0, -0.1), ends('pipe', 4.65, 60, 1.05, -1, -0.1), ends('pipe', 5.75, 55, 2, -1, -0.1),
    ],
  },
} satisfies Music<McBoard, string>;

/**
 * The music of Magic: a loom keeps the time (the treadle, the shuttle from one side to the other and back, the reed), and over it threads are
 * laid: a viol, a second one that goes under it, a small harp, a low choir of strings. A Dorian, six eighths, 66 to the minute.
 *
 * It is built as an old dance is: a verse is a head and a tail, said twice, the first time with an open end and then with a closed one, and
 * four heads share two tails. The head goes long, short, short, the tail short, short, long. What comes back has more threads in it (`varied`).
 * The hinge of it all is one note, F sharp. They near the end: the same seven notes rest on D, and that is major. You near the end: F sharp pales
 * to F, and the threads drop out one after the other. Won, it rises to F sharp under the strings of the last page; lost, it sinks to D minor with them.
 */
import type { Music, Note } from '../../audio';
import { knock, thud, wood } from '../../audio/stuff';
import { seeded, type Synth } from '../../audio/synth';
import { rubs } from '../../audio/written';
import { fightOf, type MagicBoard, type Side } from '../../magic/shape';

const SCENES = ['door', 'whole', 'costs', 'battle', 'you', 'them', 'both'] as const;
export type Scene = (typeof SCENES)[number];
/** An eighth. A bar of the player is the shuttle there and back: two measures of six. */
const BEAT = 60 / 66 / 3, MEASURE = 6, BAR = 2 * MEASURE;

// What it is played on.

const bowed = (s: Synth, to: AudioNode, f: number, dur: number, cents: readonly number[], peak: number): OscillatorNode[] => cents.map((off) => {
  const o = s.osc('sawtooth', f * 2 ** (off / 1200), 0, dur), g = s.ctx.createGain();
  g.gain.value = peak;
  o.connect(g).connect(to);
  return o;
});
/** The body of a viol: what it is made of sounds with every string. */
const body = (s: Synth, ...at: readonly (readonly [f: number, db: number])[]): BiquadFilterNode[] => at.map(([f, db]) => {
  const peak = s.filter('peaking', f, 1.3);
  peak.gain.value = db;
  return peak;
});

const instruments: Music['instruments'] = {
  /** Foot on the treadle: the shed opens. Felt and beam, no edge. */
  treadle: { takes: 2, seconds: 0.7, draw(s) {
    s.through([s.filter('lowpass', 360, 0.5)], () => {
      thud(s, 0, s.vary(74, 0.03), 0.2);
      s.burst({ at: 0.02, dur: 0.12, type: 'lowpass', freq: 300, q: 0.6, attack: 0.03, peak: 0.5 });
    });
  } },
  /** The shuttle on its way through the warp. */
  shuttle: { takes: 3, seconds: 0.5, draw(s) {
    s.through([s.filter('lowpass', 1300, 0.5)], () => s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: s.vary(560, 0.08), to: s.vary(1050, 0.08), q: 1.3, attack: 0.13, peak: 1 }));
  } },
  /** It is caught on the other side. */
  caught: { takes: 2, seconds: 0.2, draw(s) {
    s.through([s.filter('lowpass', 900, 0.5)], () => wood(s, 0.002, s.vary(265, 0.04), 0.6, 0.07));
  } },
  /** The reed beats the thread in: a comb on wool. */
  reed: { takes: 3, seconds: 0.35, draw(s) {
    s.through([s.filter('lowpass', 1300, 0.5)], () => {
      s.burst({ at: 0, dur: 0.13, type: 'lowpass', freq: s.vary(820, 0.08), to: 240, q: 0.6, attack: 0.007, peak: 1 });
      s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: s.vary(430, 0.06), q: 1.4, attack: 0.004, peak: 0.7 });
    });
  } },
  /** The low string under a short bow that leaves it again. Not plucked: the draft and Yu-Gi-Oh! have the plucked ones. */
  bass: { drawn: [40, 45, 50], seconds: 2.6, lets: 0.2, draw(s, f) {
    const bow = s.filter('lowpass', 420, 0.7);
    bow.frequency.setValueAtTime(420, 0);
    bow.frequency.linearRampToValueAtTime(950, 0.07);
    bow.frequency.setTargetAtTime(560, 0.1, 0.25);
    bowed(s, bow, f, 2.6, [0, 4], 0.4);
    s.chain(bow, ...body(s, [210, 4], [430, 5], [900, 4]), s.env(0, 0.045, 0.9, 1, 1.1));
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 780, q: 0.8, attack: 0.02, peak: 0.1 });
  } },
  /** The viol, which has the verses: a bow that takes hold, swells and lets go, and hardly trembles. */
  viol: { drawn: [55, 60, 65, 70, 75], seconds: 4, lets: 0.5, draw: (s, f) => s.hall(1.9, 1700, -8, () => {
    const out = s.ctx.createGain(), bow = s.filter('lowpass', f * 1.6, 0.6);
    out.gain.setValueAtTime(0, 0);
    out.gain.linearRampToValueAtTime(0.62, 0.075);
    out.gain.linearRampToValueAtTime(1, 0.55);
    out.gain.linearRampToValueAtTime(0.72, 1.9);
    out.gain.setTargetAtTime(0, 2, 0.28);
    bow.frequency.setValueAtTime(f * 1.6, 0);
    bow.frequency.linearRampToValueAtTime(Math.min(1550, f * 4.6), 0.12);
    bow.frequency.linearRampToValueAtTime(Math.min(1700, f * 5), 0.6);
    bow.frequency.linearRampToValueAtTime(Math.min(1300, f * 3), 2);
    const waver = s.ctx.createGain();
    waver.gain.setValueAtTime(0, 0.5);
    waver.gain.linearRampToValueAtTime(5, 1.2); // cents
    s.osc('sine', s.vary(5.1, 0.04), 0, 3.2).connect(waver);
    for (const o of [...bowed(s, bow, f, 3.2, [0], 0.55), ...bowed(s, bow, f, 3.2, [4.5], 0.2)]) waver.connect(o.detune);
    s.chain(bow, ...body(s, [f, -6], [480, 3], [950, 6]), s.filter('highpass', 190, 0.6), s.filter('lowpass', 1750, 0.6), out); // thin below and full in the middle, as a string is and a horn is not
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: f * 3, q: 0.9, attack: 0.03, peak: 0.07 }); // the hair on the string
    s.burst({ at: 0.05, dur: 1.9, type: 'bandpass', freq: 1400, q: 0.8, attack: 0.5, peak: 0.03 });
  }) },
  /** Low strings, many: each comes in under the others. */
  strings: { drawn: [40, 45, 51, 57, 63], seconds: 6.4, lets: 1.5, draw: (s, f) => s.hall(2.2, 1000, -8, () => {
    const out = s.swell(0, 0.5, 4, 1.7);
    bowed(s, out, f, 6.3, [-7.5, -1.2, 6.8], 0.3);
    s.chain(out, s.filter('lowpass', Math.max(700, f * 3.6), 0.5, { to: Math.min(1250, Math.max(950, f * 5)), at: 0, until: 1.6 }), ...body(s, [f, -4], [250, 2], [560, 4], [900, 4]));
  }) },
  /** A small harp: round, no edge, longer than a string of the game's own and without its knock. */
  harp: { drawn: [58, 63, 68, 73, 78, 83], takes: 2, seconds: 3, lets: 0.4, rings: 0.85, draw: (s, f) => s.hall(2, 2000, -9, () => {
    s.through([s.filter('lowpass', Math.min(1900, f * 5), 0.5)], () => {
      for (const [i, amp] of [1, 0.4, 0.17, 0.09, 0.03].entries()) s.tone({ type: 'sine', freq: f * (i + 1) * (1 + 0.0003 * i * i), at: 0, dur: 1.7 * (i + 1) ** -0.8, attack: 0.005, peak: amp * s.vary(0.6, i ? 0.2 : 0) });
      knock(s, 0, f * 2.6, 0.05, 0.02);
    });
  }) },
};
/** How they stand to each other, dB. */
const MIX = { treadle: -8, shuttle: -15, caught: -18, reed: -13, bass: -8.5, viol: -3, strings: -11, harp: -8 } as const;
type On = keyof typeof MIX;

// Harmony: a chord a measure.

/** `strings`: how the choir takes it; `has`: what the harp may strike over it, as pitch classes. */
interface Chord { bass: number; /** What the low string goes to from there. */ over: number; strings: readonly number[]; has: readonly number[] }
const chord = (bass: number, strings: readonly number[], ...has: number[]): Chord => ({ bass, strings, has, over: [bass + 7, bass - 5, bass + 12].find((p) => p >= 38 && p <= 52 && has.includes(p % 12) && !strings.some((q) => rubs(p, q))) ?? bass });
const Am = chord(45, [52, 57, 60], 9, 0, 4, 7), A5 = chord(45, [52, 57, 64], 9, 4, 2), D = chord(38, [54, 57, 62], 2, 6, 9, 4), D5 = chord(38, [50, 57, 62], 2, 9, 4), G = chord(43, [55, 59, 62], 7, 11, 2), G5 = chord(43, [50, 55, 62], 7, 2, 9);
const C = chord(48, [55, 60, 64], 0, 4, 7), CE = chord(40, [52, 55, 60], 0, 4, 7), Em = chord(40, [52, 55, 59], 4, 7, 11, 2), Bm = chord(47, [54, 59, 62], 11, 2, 6);
/** With the pale third. */
const Dm = chord(38, [53, 57, 62], 2, 5, 9), Dm7 = chord(38, [53, 57, 60], 2, 5, 9, 0), F = chord(41, [53, 57, 60], 5, 9, 0), C5 = chord(48, [55, 60], 0, 7, 2);
/** The strings have the tune, and nothing moves under it. */
const STANDS = chord(45, [], 9, 4);

// The verses: eighths from the beginning of the part, pitch, eighths.

type Sung = readonly (readonly [at: number, pitch: number, long: number])[];
/** `weft`: what the second viol lays under it. */
interface Part { chords: readonly Chord[]; sung: Sung; weft: Sung }
const part = (chords: readonly Chord[], sung: Sung = [], weft: Sung = []): Part => ({ chords, sung, weft });
function join(...parts: readonly Part[]): Part {
  let at = 0;
  const all = { chords: [] as Chord[], sung: [] as [number, number, number][], weft: [] as [number, number, number][] };
  for (const { chords, sung, weft } of parts) {
    all.chords.push(...chords);
    all.sung.push(...sung.map(([b, p, long]): [number, number, number] => [b + at, p, long]));
    all.weft.push(...weft.map(([b, p, long]): [number, number, number] => [b + at, p, long]));
    at += chords.length * MEASURE;
  }
  return all;
}

/** Its own: A, E G, F sharp, D E, G, E D, E. */
const OWN = part([Am, D, C, Em], [[0, 69, 3], [3, 64, 2], [5, 67, 1], [6, 66, 3], [9, 62, 2], [11, 64, 1], [12, 67, 3], [15, 64, 2], [17, 62, 1], [18, 64, 5]],
  [[0, 60, 2], [2, 62, 1], [3, 60, 3], [6, 57, 2], [8, 59, 1], [9, 57, 3], [12, 55, 2], [14, 57, 1], [15, 60, 3], [18, 59, 2], [20, 57, 1], [21, 55, 3]]);
/** From above, step under step. */
const FALLS = part([C, G, D5, Am], [[0, 72, 3], [3, 71, 2], [5, 69, 1], [6, 71, 3], [9, 67, 2], [11, 69, 1], [12, 69, 3], [15, 66, 2], [17, 67, 1], [18, 69, 5]],
  [[0, 64, 2], [2, 62, 1], [3, 64, 3], [6, 62, 2], [8, 64, 1], [9, 62, 3], [12, 62, 3], [15, 62, 2], [17, 64, 1], [18, 60, 2], [20, 62, 1], [21, 64, 3]]);
/** The highest of them; its second measure goes in twos. */
const HIGH = part([Am, Em, D, G], [[0, 76, 2], [2, 74, 1], [3, 72, 3], [6, 71, 2], [8, 74, 2], [10, 71, 2], [12, 69, 3], [15, 66, 2], [17, 69, 1], [18, 67, 5]],
  [[0, 64, 3], [3, 67, 3], [6, 64, 3], [9, 59, 3], [12, 62, 2], [14, 64, 1], [15, 62, 3], [18, 59, 2], [20, 62, 1], [21, 62, 3]]);
/** From the low string, broad; the second viol lies above it. */
const LOW = part([A5, C, D, Am], [[0, 57, 4], [4, 59, 1], [5, 60, 1], [6, 64, 4], [10, 62, 1], [11, 60, 1], [12, 62, 4], [16, 64, 1], [17, 66, 1], [18, 64, 5]],
  [[0, 64, 6], [6, 67, 6], [12, 66, 3], [15, 69, 3], [18, 67, 3], [21, 71, 3]]);
/** The tail that belongs to it, open: B, A, G, F sharp, G, A, C, B, A, G, B. */
const OPEN = part([G, D5, Am, Em], [[0, 71, 2], [2, 69, 1], [3, 67, 3], [6, 66, 2], [8, 67, 1], [9, 69, 3], [12, 72, 2], [14, 71, 1], [15, 69, 2], [17, 67, 1], [18, 71, 5]],
  [[0, 62, 3], [3, 59, 2], [5, 57, 1], [6, 62, 3], [9, 62, 2], [11, 64, 1], [12, 64, 3], [15, 60, 3], [18, 59, 2], [20, 62, 1], [21, 64, 3]]);
/** And closed: it goes home. */
const CLOSED = part([G, D5, Em, Am], [[0, 71, 2], [2, 69, 1], [3, 67, 3], [6, 66, 2], [8, 67, 1], [9, 69, 3], [12, 64, 2], [14, 66, 1], [15, 67, 2], [17, 67, 1], [18, 69, 5]],
  [[0, 62, 3], [3, 59, 2], [5, 57, 1], [6, 62, 3], [9, 62, 2], [11, 64, 1], [12, 59, 3], [15, 59, 2], [17, 62, 1], [18, 60, 3], [21, 57, 3]]);
/** The other tail, for the low head and the high one: E, F sharp, G, A, G, E, D, E, F sharp, E; and home by way of D. */
const UNDER = part([Em, Am, D, Em], [[0, 64, 2], [2, 66, 1], [3, 67, 3], [6, 69, 2], [8, 67, 1], [9, 64, 3], [12, 62, 2], [14, 64, 1], [15, 66, 3], [18, 64, 5]],
  [[0, 55, 3], [3, 59, 3], [6, 60, 6], [12, 57, 3], [15, 62, 3], [18, 59, 2], [20, 57, 1], [21, 55, 3]]);
const UNDER_CLOSED = part([Em, C, D, Am], [[0, 64, 2], [2, 66, 1], [3, 67, 3], [6, 69, 2], [8, 67, 1], [9, 64, 3], [12, 62, 2], [14, 66, 1], [15, 64, 2], [17, 62, 1], [18, 57, 5]],
  [[0, 55, 3], [3, 59, 3], [6, 60, 3], [9, 55, 3], [12, 57, 3], [15, 57, 3], [18, 64, 3], [21, 60, 3]]);
/** Head and tail, and again: open, closed. */
const verse = (head: Part, open = OPEN, closed = CLOSED): Part => join(head, open, head, closed);
/** Twice as slow, for the choir, which sings it in fourths. */
const BROAD: Part = part(Array.from({ length: 16 }, () => STANDS), join(OWN, CLOSED).sung.map(([at, p, long]) => [2 * at, p, 2 * long]));

/** The same notes with D for a home: its own, a fourth higher. */
const HOME = part([D, G, Am, D], [[0, 74, 3], [3, 69, 2], [5, 72, 1], [6, 71, 3], [9, 67, 2], [11, 69, 1], [12, 72, 3], [15, 69, 2], [17, 67, 1], [18, 69, 5]],
  [[0, 66, 6], [6, 62, 2], [8, 64, 1], [9, 62, 3], [12, 64, 6], [18, 66, 2], [20, 64, 1], [21, 62, 3]]);
const HOME_TAIL = part([C, G5, Am, D], [[0, 76, 2], [2, 74, 1], [3, 72, 3], [6, 71, 2], [8, 72, 1], [9, 74, 3], [12, 69, 2], [14, 71, 1], [15, 72, 2], [17, 72, 1], [18, 74, 5]],
  [[0, 67, 3], [3, 64, 3], [6, 62, 3], [9, 67, 3], [12, 64, 3], [15, 64, 3], [18, 66, 3], [21, 62, 3]]);
/** Each measure a step higher. */
const RISES = part([G, Am, G5, A5], [[0, 71, 3], [3, 67, 2], [5, 69, 1], [6, 72, 3], [9, 69, 2], [11, 71, 1], [12, 74, 3], [15, 71, 2], [17, 72, 1], [18, 76, 5]],
  [[0, 62, 3], [3, 62, 3], [6, 64, 3], [9, 64, 3], [12, 62, 3], [15, 67, 3], [18, 69, 5]]);

/** Its own with the pale third; its tail goes the same way; and what is left of it. */
const PALE = part([Am, Dm, C, Am], [[0, 69, 3], [3, 64, 2], [5, 67, 1], [6, 65, 3], [9, 62, 2], [11, 64, 1], [12, 67, 3], [15, 64, 2], [17, 62, 1], [18, 64, 5]]);
const PALE_TAIL = part([G5, Dm, C5, Am], [[0, 71, 2], [2, 69, 1], [3, 67, 3], [6, 65, 2], [8, 67, 1], [9, 69, 3], [12, 64, 2], [14, 65, 1], [15, 67, 2], [17, 67, 1], [18, 69, 5]]);
const LEFT = part([Am, Dm, Am, Am, A5, A5, A5, A5], [[0, 69, 3], [3, 64, 2], [5, 67, 1], [6, 65, 5], [18, 64, 5]]);
/** Low, and it does not get away from A. */
const SINKS = part([Dm7, F, Am, Am, Dm7, F, C5, Am], [[0, 62, 3], [3, 57, 2], [5, 60, 1], [6, 57, 5], [15, 60, 2], [17, 62, 1], [18, 64, 5], [24, 65, 3], [27, 62, 2], [29, 64, 1], [30, 60, 5], [39, 60, 2], [41, 59, 1], [42, 57, 5]]);
const LEFT_LOW = part([Dm7, Dm7, Am, Am, A5, A5, A5, A5], [[0, 62, 3], [3, 57, 2], [5, 60, 1], [6, 57, 5], [15, 57, 2], [17, 60, 1], [18, 57, 5]]);

/** One thread, now with F sharp and now with F; the second viol answers. */
const TORN = part([Am, D, Am, Dm, Am, D, Dm, A5], [[0, 69, 3], [3, 64, 2], [5, 67, 1], [6, 66, 5], [12, 69, 3], [15, 64, 2], [17, 67, 1], [18, 65, 5], [24, 72, 3], [27, 69, 2], [29, 71, 1], [30, 69, 5], [36, 65, 3], [39, 62, 2], [41, 64, 1], [42, 64, 5]],
  [[9, 62, 2], [11, 64, 1], [21, 62, 2], [23, 64, 1], [33, 66, 2], [35, 64, 1]]);
const PULLED = part([Dm7, F, Am, D, Dm7, F, C5, A5], [[6, 65, 3], [9, 60, 2], [11, 62, 1], [12, 64, 5], [18, 66, 5], [30, 65, 3], [33, 60, 2], [35, 62, 1], [36, 67, 3], [39, 62, 2], [41, 60, 1], [42, 64, 5]],
  [[0, 57, 3], [3, 62, 3], [15, 57, 2], [17, 60, 1], [24, 57, 3], [27, 62, 3]]);

/** Some bars, and who has a part in them. `both`: the second viol too; `bare`: it takes breath, in a battle as well; `leaves`: with which bar a thread is gone. */
interface Section extends Part { by?: 'viol' | 'harp' | 'strings'; harp?: 'drops' | 'rolls'; strings?: 'held' | 'late'; loom?: 'marks' | 'rests'; both?: boolean; bare?: boolean; leaves?: Partial<Record<'harp' | 'strings' | 'viol' | 'bass', number>> }
const FORM: Record<'cloth' | 'home' | 'pale' | 'torn', readonly Section[]> = {
  cloth: [
    { ...part([Am, D, Am, D, Am, D, CE, Em]), harp: 'rolls' },
    { ...verse(OWN), harp: 'drops', strings: 'late' },
    { ...part([C, G, D, Am, C, G, Em, Am]), harp: 'rolls', strings: 'held' },
    { ...verse(FALLS), harp: 'drops', both: true },
    { ...part([Am, D5, Am, Em, Am, D5, G, A5]), harp: 'drops', loom: 'marks', bare: true },
    { ...join(OWN, CLOSED), by: 'harp', strings: 'held', loom: 'rests' },
    { ...verse(LOW, UNDER, UNDER_CLOSED), harp: 'rolls' },
    { ...part([Em, G, D, Am, Em, CE, D5, A5]), strings: 'held', loom: 'rests' },
    { ...verse(HIGH, UNDER, UNDER_CLOSED), harp: 'drops', strings: 'held' },
    { ...part([G, D, Em, Bm, G, D, Em, Am]), harp: 'rolls', strings: 'late' },
    { ...BROAD, by: 'strings', harp: 'drops' },
    { ...part([A5, A5, D5, A5]), bare: true },
    { ...join(FALLS, CLOSED), by: 'harp', strings: 'held', loom: 'marks' },
    { ...verse(OWN), harp: 'rolls', strings: 'late', both: true },
  ],
  home: [
    { ...join(HOME, HOME_TAIL), harp: 'drops' },
    { ...part([D, C, G, D, D, C, G, A5]), harp: 'rolls' },
    { ...join(RISES, HOME_TAIL), harp: 'drops' },
    { ...part([G, D, C, G5, Em, G, Am, D]), harp: 'rolls' },
    { ...join(HOME, RISES, HOME, HOME_TAIL), harp: 'rolls' },
  ],
  pale: [ // each time with one thread less, and then the choir comes back
    { ...join(PALE, PALE_TAIL, LEFT), harp: 'drops', leaves: { harp: 3, strings: 4, viol: 6, bass: 7 } },
    { ...join(SINKS, LEFT_LOW), leaves: { strings: 3, bass: 6, viol: 7 } },
    { ...join(PALE, LEFT), leaves: { strings: 0, bass: 4, viol: 5 } },
    { ...LEFT_LOW, chords: LEFT_LOW.chords.slice(0, 6), leaves: { strings: 0, bass: 0 } },
    { ...part([Dm7, F, C5, Am, Dm7, F, Am, Am]), harp: 'drops' },
  ],
  torn: [{ ...TORN, both: true }, { ...part([Dm7, F, Am, D, Dm7, F, C5, A5]) }, { ...PULLED, both: true }, { ...part([A5, A5, Dm, A5]) }],
};
type World = keyof typeof FORM;
const WORLD: Record<Scene, World> = { door: 'cloth', whole: 'cloth', costs: 'cloth', battle: 'cloth', them: 'home', you: 'pale', both: 'torn' };
/** Where it may begin: with nobody singing yet, and a verse of the viol next. */
const OPENS = [0, 2, 7] as const;

// The loom: [eighth of a measure, what, dB].

type Strokes = readonly (readonly [at: number, what: 'treadle' | 'shuttle' | 'reed', db: number])[];
const WORKS: readonly Strokes[] = [
  [[0, 'treadle', 0], [1, 'shuttle', 0], [3, 'reed', 0]], [[0, 'treadle', 0], [1, 'shuttle', 0], [3, 'reed', 0], [4, 'reed', -6]], [[0, 'treadle', 0], [1, 'shuttle', 0], [3, 'reed', 0], [5, 'treadle', -7]],
  [[0, 'treadle', 0], [1.5, 'shuttle', 0], [4, 'reed', -1]],
];
const DOUBLE: readonly Strokes[] = [
  [[0, 'treadle', 0], [1, 'shuttle', 0], [2, 'reed', -6], [3, 'reed', 0], [4, 'shuttle', 0], [5, 'reed', -5]], [[0, 'treadle', 0], [1, 'shuttle', 0], [3, 'reed', 0], [3, 'treadle', -5], [4, 'shuttle', 0], [5, 'reed', -4]],
];
/** Two against three: the loom counts in twos under a tune in threes. */
const RUNS: readonly Strokes[] = [
  [[0, 'treadle', 1], [1, 'shuttle', 1], [2, 'reed', 1], [3, 'shuttle', 0], [4, 'reed', 1], [5, 'reed', -5]], [[0, 'treadle', 1], [1, 'reed', -6], [2, 'reed', 1], [3, 'shuttle', 1], [4, 'treadle', -3], [4, 'reed', 1], [5, 'shuttle', 0]],
];
const RACES: readonly Strokes[] = [
  [[0, 'treadle', 2], [1, 'reed', -4], [2, 'reed', 1], [3, 'treadle', 0], [4, 'reed', -4], [5, 'reed', 1]], [[0, 'treadle', 2], [1, 'shuttle', 2], [2, 'reed', 1], [2.5, 'reed', -4], [3, 'treadle', 0], [4, 'shuttle', 2], [5, 'reed', 1]],
];
/** It begins to miss. */
const MISSES: readonly Strokes[] = [[[0, 'treadle', 1], [1, 'shuttle', 0], [3, 'reed', 0]], [[0, 'treadle', 1], [3, 'reed', -2]], [[0, 'treadle', 0], [2.5, 'shuttle', 0]], [[0, 'treadle', 0]], [[0, 'treadle', -2]]];

/** The low string: [eighth of a measure, dB, how long]; with a `5` it goes over. */
type Plucks = readonly (readonly [at: number, db: number, long: number, fifth?: 5])[];
const PLUCKS: Record<'whole' | 'costs' | 'battle' | 'them' | 'both', readonly Plucks[]> = {
  whole: [[[0, 0, 5]], [[0, 0, 2.9], [3, -5, 2.6]], [[0, 0, 2.9], [3, -5, 2.6, 5]], [[0, 0, 5]]],
  costs: [[[0, 0, 2.9], [3, -3, 2], [5, -6, 0.9, 5]], [[0, 0, 2.9], [3, -3, 2.7, 5]], [[0, 0, 1.9], [2, -6, 0.9], [3, -3, 2.7, 5]]],
  battle: [[[0, 0, 1.9], [2, -5, 0.9, 5], [3, -1, 1.9], [5, -5, 0.9, 5]], [[0, 0, 2.6], [3, -1, 1.9, 5], [5, -5, 0.9]]],
  them: [[[0, 0, 1.8], [2, -3, 1.8, 5], [4, -2, 1.8]], [[0, 0, 1.8], [2, -3, 1.8], [4, -2, 1.8, 5]]],
  both: [[[0, 1, 0.9], [2, -3, 0.9], [3, 0, 0.9], [5, -3, 0.9]], [[0, 1, 0.9], [2, -3, 0.9, 5], [3, 0, 0.9], [4, -4, 0.9], [5, -3, 0.9, 5]]],
};

/** Where the harp is struck, and how high in the chord: over one, under one. */
type Figure = readonly (readonly [at: number, step: number])[];
const DROPS: readonly Figure[] = [[[0, 0], [2, 2]], [[1, 3], [3, 1]], [[0, 2], [4, 0]], [[2, 1], [3, 3], [5, 2]], [[0, 1], [3, 2]], [[1, 0], [2, 2], [4, 1]], [[3, 3], [5, 1]], [[1, 2], [4, 3]], [[2, 0]]];
const ROLLS: readonly Figure[] = [
  [[0, 0], [1, 2], [2, 1], [3, 3], [4, 2], [5, 4]], [[0, 4], [1, 2], [2, 3], [3, 1], [4, 2], [5, 0]], [[0, 0], [1, 3], [2, 1], [3, 4], [4, 2], [5, 3]], [[0, 2], [2, 3], [3, 1], [5, 0]], [[0, 0], [1, 2], [2, 3], [4, 1], [5, 2]],
  [[0, 1], [1, 3], [3, 2], [4, 4], [5, 3]], [[0, 3], [1, 1], [2, 2], [3, 0], [5, 2]], [[1, 0], [2, 2], [3, 4], [4, 3], [5, 1]],
];

/** What the game's own strings say as something happens ("your turn", "theirs", a creature grows, lands open and close), as semitones: the harp never does. */
export const SAID: readonly (readonly number[])[] = [[62, 69, 74], [53, 50], [62, 66, 69, 74], [62, 65, 69, 74], [67, 65, 62], [62, 69]];

/** The bars from `seed` on. */
export function begin(seed: number): { bar(scene: Scene): Note[] } {
  const rng = seeded(seed), chance = (p: number) => rng() < p, one = <T>(of: readonly T[]): T => of[Math.floor(rng() * of.length)];
  const nth: Record<World, number> = { cloth: one(OPENS) - 1, home: -1, pale: -1, torn: -1 };
  const heard = new Map<Section, number>();
  let sounding: { pitch: number; from: number; to: number }[] = []; // by the eighths of this section
  let world: World = 'cloth', now = FORM.cloth[0], sung: Sung = [], k = 0, bars = 0, side = 1, lies = 60, last = 0;
  /** A pattern stays for a while: what each thread did in this half of the bar before, by the list it was taken from. */
  const kept = new Map<unknown, unknown[]>();
  const stays = <T>(of: readonly T[], half: number, changes: number): T => {
    const was = kept.get(of) ?? [];
    if (was[half] === undefined || chance(changes)) was[half] = one(of);
    kept.set(of, was);
    return was[half] as T;
  };

  const chordAt = (at: number): Chord => now.chords[Math.min(now.chords.length - 1, Math.floor(at / MEASURE))];
  const scale = (): readonly number[] => (world === 'pale' ? [9, 11, 0, 2, 4, 5, 7] : [9, 11, 0, 2, 4, 6, 7]);
  /** The next note of the scale. */
  const step = (pitch: number, up: boolean): number => {
    for (let p = pitch; ;) if (scale().includes((p += up ? 1 : -1) % 12)) return p;
  };
  const rubsIn = (of: Sung, pitch: number, from: number, to: number): boolean => of.some(([at, p, long]) => at < to && at + long > from && rubs(p, pitch));
  /** Nothing that sounds with it, or is about to, rubs against it. */
  const clear = (pitch: number, from: number, to: number): boolean => {
    if (sounding.some((n) => n.from < to && n.to > from && rubs(n.pitch, pitch)) || rubsIn(now.weft, pitch, from, to)) return false;
    for (let at = from; at < to; at += MEASURE / 2) {
      const { bass, over, strings } = chordAt(at);
      if ([bass, over, ...strings].some((p) => rubs(p, pitch))) return false;
    }
    const { bass, over, strings } = chordAt(to - 0.1);
    return ![bass, over, ...strings].some((p) => rubs(p, pitch));
  };

  /** The harp may let it ring; else its finger comes back to the string. */
  const RINGS = instruments.harp.rings! / BEAT;
  const ringsOn = (pitch: number, at: number): boolean => clear(pitch, at, at + RINGS) && !rubsIn(sung, pitch, at, at + RINGS);

  /** The second time a verse has more thread in it: a long note goes on by a step, or turns round the one beside it; two short ones become one. */
  const varied = (of: Section): Sung => {
    const times = heard.get(of) ?? 0, notes = of.sung.map((n) => [...n] as [number, number, number]);
    heard.set(of, times + 1);
    if (of.by === 'strings' || notes.length < 4) return notes;
    const half = times ? 0 : Math.floor(notes.length / 2);
    for (let turn = 0; turn < Math.min(6, 2 + 2 * times); turn++) {
      const i = half + Math.floor(rng() * (notes.length - half - 1)), [at, p, long] = notes[i], next = notes[i + 1][1], can = (q: number, from: number, to: number) => clear(q, at + from, at + to);
      if (long >= 3 && Math.abs(next - p) >= 3 && chance(0.6)) {
        const q = step(p, next > p);
        if (can(q, long - 1, long)) notes.splice(i, 1, [at, p, long - 1], [at + long - 1, q, 1]);
      } else if (long === 3) {
        const q = step(p, chance(0.6));
        if (can(q, 1, 2)) notes.splice(i, 1, [at, p, 1], [at + 1, q, 1], [at + 2, p, 1]);
      } else if (long === 1 && i > 0 && notes[i - 1][0] + notes[i - 1][2] === at && clear(notes[i - 1][1], at, at + 1)) {
        notes[i - 1][2] += 1;
        notes.splice(i, 1);
      } else if (long >= 5 && can(next, long, long + 1) && chance(0.5)) notes.splice(i + 1, 0, [at + long, step(next, p > next), 1]);
    }
    return notes.filter(([at, p, long], i) => !rubsIn(notes.slice(i + 1), p, at, at + long) && (i === notes.length - 1 || at + long <= notes[i + 1][0] + 0.01) && clear(p, at, at + long));
  };

  const open = (to: World): void => {
    world = to;
    nth[world] += 1;
    now = FORM[world][nth[world] % FORM[world].length];
    bars = now.chords.length / 2;
    sounding = sounding.map((n) => ({ ...n, from: n.from - BAR * k, to: n.to - BAR * k }));
    k = 0;
    kept.clear();
    sung = varied(now);
    lies = [60, 64, 57, 62][nth[world] % 4] + (world === 'home' ? 5 : 0);
  };

  return { bar(scene) {
    if (k >= bars || WORLD[scene] !== world) open(WORLD[scene]);
    const from = BAR * k, notes: Note[] = [], many = scene === 'battle' || scene === 'them', thick = many || scene === 'costs';
    const there = (thread: 'harp' | 'strings' | 'viol' | 'bass'): boolean => k < (now.leaves?.[thread] ?? bars);
    const arc = 1.8 * Math.sin((Math.PI * (k + 0.5)) / bars) - 1.2;
    sounding = sounding.filter((n) => n.to > from);
    const say = (on: On, at: number, more: Omit<Note, 'on' | 'at'> = {}): void => {
      notes.push({ on, at, ...more, db: MIX[on] + arc + (more.db ?? 0) });
      if (more.pitch !== undefined) sounding.push({ pitch: more.pitch, from: from + at, to: from + at + (more.long ?? (instruments[on].rings ?? 0) / BEAT) });
    };

    // The strings: each a breath after the other. What still rings of another part goes first.
    const held = now.by !== 'strings' && there('strings') && (scene === 'both' ? now.sung.length > 0 && k % 2 === 1 : now.bare ? false : world === 'pale' || many || now.strings === 'held' || ((now.strings === 'late' || scene === 'costs' || scene === 'door') && k >= bars / 2));
    const bowsBass = there('bass') && (scene === 'door' || scene === 'you' || now.loom === 'rests' || (now.by === 'strings' && !many));
    for (const half of [0, MEASURE]) {
      const here = chordAt(from + half);
      if (half && here === chordAt(from)) continue; // it has been held over
      const long = !half && here === chordAt(from + MEASURE) ? BAR : MEASURE;
      if (held) here.strings.forEach((pitch, i) => {
        const late = i * rng() * 0.5;
        if (!sounding.some((n) => n.to > from + half + late && rubs(n.pitch, pitch))) say('strings', half + late, { pitch, long: long - late - 0.05, db: rng() * 2 - 1 + (many ? 1 : 0), pan: [-0.5, 0.45, 0.1][i] });
      });
      if (bowsBass) say('strings', half, { pitch: here.bass, long: long - 0.05, db: scene === 'you' ? 2 : 0, pan: -0.1 });
    }

    // The tune, and what goes under it.
    const by = now.by ?? 'viol';
    if (by !== 'viol' || there('viol')) for (const [at, pitch, long] of sung) {
      if (at < from || at >= from + BAR) continue;
      const on = at - from, db = (long >= 3 ? 0 : -1.2) + rng() * 1.2 - 0.6 + (pitch - 67) * 0.12 - (scene === 'door' ? 1.5 : 0);
      if (by === 'viol') {
        say('viol', on + rng() * 0.03, { pitch, long: long * 0.97, db: db + (scene === 'you' ? k * -0.6 : 0), pan: -0.15 });
        if (many && long >= 3 && at % MEASURE === 0 && pitch >= 64 && pitch <= 74 && clear(pitch + 12, at, at + RINGS)) say('harp', on, { pitch: pitch + 12, db: -7, pan: 0.45 });
      } else if (by === 'harp') say('harp', on, { pitch: pitch + 12, db: db + 2, pan: 0.2, ...(!ringsOn(pitch, at) && { long }) });
      else for (const down of [12, 7]) say('strings', on, { pitch: pitch - down, long: long * 0.97, db: db + (down === 7 ? 1.5 : 3), pan: down === 7 ? 0.35 : -0.35 });
    }
    if ((thick || now.both) && scene !== 'door') for (const [at, pitch, long] of now.weft) {
      if (at >= from && at < from + BAR) say('viol', at - from + rng() * 0.04, { pitch, long: long * 0.95, db: -5 + rng(), pan: 0.4 });
    }

    // The loom.
    const loom = scene === 'door' ? 'marks' : scene === 'whole' ? now.loom : undefined;
    for (const half of [0, MEASURE]) {
      if (loom === 'rests' || (loom === 'marks' && half) || (scene === 'you' && half && k === bars - 1) || (scene === 'whole' && k === bars - 1 && half && chance(0.4))) continue; // the thread is cut
      const strokes = scene === 'you' ? MISSES[Math.min(MISSES.length - 1, Math.floor(((2 * k + half / MEASURE) / (2 * bars)) * 5 + rng() * 0.8))] : scene === 'both' ? stays(RACES, half, 0.25) : scene === 'them' ? stays(RUNS, half, 0.25) : thick ? stays(DOUBLE, half, 0.25) : loom === 'marks' ? WORKS[0].slice(0, 2) : chance(0.55) ? WORKS[0] : one(WORKS);
      for (const [at, what, db] of strokes) {
        const slow = half + at + (at % 3 === 2 ? 0.06 : 0) + rng() * 0.03;
        if (what === 'shuttle') {
          side = -side;
          say('shuttle', slow, { db, pan: -0.5 * side });
          say('caught', slow + 1.15, { db, pan: 0.6 * side });
        } else say(what, slow, { db: db + rng() - 0.5 - (loom === 'marks' ? 3 : 0), pan: what === 'reed' ? 0.1 : 0 });
      }
    }

    // The low string.
    if (!bowsBass && there('bass') && scene !== 'door' && scene !== 'you') for (const half of [0, MEASURE]) {
      const { bass, over } = chordAt(from + half);
      if (loom === 'marks' && half) continue;
      for (const [at, db, long, other] of stays(PLUCKS[scene], half, 0.2)) say('bass', half + at + rng() * 0.02, { pitch: other ? over : bass, long, db: db + rng() - 0.5 });
    }

    // The harp: it takes what is free between the others.
    const rolls = (many && !now.bare) || now.harp === 'rolls', busy = by === 'viol' && sung.length > 0;
    if ((now.harp || ((many || scene === 'costs') && !now.bare)) && by !== 'harp' && there('harp') && scene !== 'both') for (const half of [0, MEASURE]) {
      if (scene === 'door' && rolls && half && chance(0.5)) continue;
      const figure = stays(rolls && !(busy && !many && half) ? ROLLS : DROPS, half, 0.35), base = lies + (many ? 5 : 0), { has } = chordAt(from + half);
      const ladder = Array.from({ length: 32 }, (_, i) => base + i).filter((p) => has.includes(p % 12) && p <= 85);
      for (const [at, high] of figure) {
        if (chance(0.09)) continue;
        const beat = half + at, free = (p: number | undefined): boolean => p !== undefined && p !== last && ringsOn(p, from + beat) && !SAID.some((said) => said.some((q, i) => q === last && said[i + 1] === p));
        const pitch = [high, high + 1, high - 1].map((i) => ladder[i]).find(free);
        if (pitch === undefined) continue;
        say('harp', beat + (at % 3 === 2 ? 0.07 : 0) + rng() * 0.03, { pitch, db: (at % 3 ? -3 : 0) + rng() * 2 - 1 - (busy ? 2.5 : 0), pan: 0.15 + (pitch - 70) / 30, ...(k === bars - 1 && beat + RINGS > BAR && { long: BAR - beat - 0.1 }) }); // what comes after the last bar is not known yet
        last = pitch;
      }
    }
    k += 1;
    return notes.sort((a, b) => a.at - b.at);
  } };
}

/** As the board and its room have it (`data-low`, `sound.ts`); and so few cards in a library that the next draws lose. */
const LAST = 5, DRAWN = 3;
/** So much life is gone, or so many creatures stand on the table, and it has begun to cost; so many of them, or so many in one attack, are a battle. */
const COSTS = 13, STAND = 5, MANY = 8, LANES = 3;
const s = (seconds: number): number => seconds / BEAT;
const ends = (on: On, seconds: number, pitch: number, long: number, db = 0, pan = 0): Note => ({ on, at: s(seconds), pitch, long: s(long), db: MIX[on] + db, pan });

export default {
  beat: BEAT, beats: BAR, gain: -4,
  instruments, scenes: SCENES,
  scene(at): Scene {
    if (!('board' in at)) return 'door';
    const { you, foe } = at.board, near = (who: Side) => who.life <= LAST || who.library <= DRAWN;
    if (near(you) || near(foe)) return near(you) && near(foe) ? 'both' : near(you) ? 'you' : 'them';
    const stand = you.creatures.length + foe.creatures.length;
    if (stand >= MANY || (fightOf(at.board)?.lanes.length ?? 0) >= LANES) return 'battle';
    return stand >= STAND || Math.min(you.life, foe.life) <= COSTS ? 'costs' : 'whole';
  },
  begin,
  ends: {
    // One thread is left, on E, and nothing under it: the bow turns on it, each time softer. It may go up or down from there.
    holds: [0.6, 2.9, 5.2, 7.5, 9.8].map((at, i) => ends('viol', at, 64, 2.4, 1 - 2 * i, -0.15)),
    // It goes up. The band is beaten in at 0.5 (`win` in `sound.ts`), in D major; then the tail of the verses, home.
    win: [
      ends('strings', 0.5, 38, 5.8, 2), ...[54, 57, 62].map((p, i) => ends('strings', 0.5, p, 5.8, 3, [-0.5, 0.45, 0.1][i])), ends('viol', 0.52, 66, 0.85, -1, -0.15),
      ends('viol', 1.4, 69, 0.58, 0, -0.15), ends('viol', 2, 71, 0.29, -1, -0.15), ends('viol', 2.3, 73, 0.58, 0, -0.15), ends('viol', 2.9, 73, 0.29, -1, -0.15), ends('viol', 3.2, 74, 3.4, 0.5, -0.15),
      ends('bass', 0.5, 38, 2.4, -1), ends('bass', 3.2, 38, 2.4, 0), ends('viol', 3.2, 66, 3.2, -5, 0.4), ...[74, 78, 81].map((p, i) => ends('harp', 3.5 + i * 0.3, p, 3, -2 - i, 0.3)),
    ],
    // It sinks. The cloth falls at 0.5, and its threads come out, D minor.
    loss: [
      ends('strings', 0.5, 38, 5.6, 2), ...[53, 57, 60].map((p, i) => ends('strings', 0.5 + i * 0.1, p, 5 - i * 0.9, 2, [-0.5, 0.45, 0.1][i])),
      ends('viol', 1.9, 65, 0.88, -1, -0.15), ends('viol', 2.8, 64, 0.58, -2, -0.15), ends('viol', 3.4, 62, 3, -1, -0.15), ends('harp', 4.6, 69, 3, -5, 0.4), ends('harp', 5.5, 62, 3, -7, 0.4),
    ],
  },
} satisfies Music<MagicBoard, Scene>;

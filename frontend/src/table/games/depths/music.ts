/**
 * The music of Depths: a boat under way at night. A far engine (three strokes in a bar), horns under water, a hull that is touched, a Sonar
 * and its echo from the other side. D minor, as everything else here is (the ship's bell, the Sonar, the bells of a win), 72 beats a minute.
 *
 * It is written as harmony and phrases, not as a recording: eight bars are a section, twelve sections are a round of more than five
 * minutes, and what comes back comes back changed (`varied`, and the strokes by chance). One phrase is the boat's own: A D E F E, D.
 * A match that costs doubles the engine; when they are nearly gone the harmony brightens (B natural) and it runs; when you are, the bass goes
 * down D C B♭ A and the hull is a heart. The match ends on the dominant: won, it goes home to D major under the bells; lost, to B♭, as the bell there does.
 */
import type { Music, Note } from '../../audio';
import { knock, thud } from '../../audio/stuff';
import { seeded, type Synth } from '../../audio/synth';
import type { DepthsBoard } from './board-state';

const SCENES = ['quay', 'whole', 'costs', 'you', 'them', 'both'] as const;
export type Scene = (typeof SCENES)[number];
const BEAT = 60 / 72;

// What it is played on.

const saws = (s: Synth, to: AudioNode, f: number, dur: number, cents: readonly number[], peak: number): OscillatorNode[] => cents.map((off) => {
  const o = s.osc('sawtooth', f * 2 ** (off / 1200), 0, dur), g = s.ctx.createGain();
  g.gain.value = peak;
  o.connect(g).connect(to);
  return o;
});

const instruments: Music['instruments'] = {
  /** The engine: one stroke of it, a low note with the screw's breath in it. Its overtones say it where a phone has no bass. */
  engine: { drawn: [38, 43, 48], seconds: 1.4, lets: 0.14, draw(s, f) {
    s.through([s.filter('lowpass', 640, 0.6)], () => {
      s.tone({ type: 'sine', freq: f, at: 0, dur: 0.95, attack: 0.016, hold: 0.1, peak: 0.6 });
      s.tone({ type: 'triangle', freq: 2 * f, at: 0, dur: 0.7, attack: 0.012, hold: 0.05, peak: 0.42 });
      s.tone({ type: 'sawtooth', freq: 2 * f, at: 0, dur: 0.4, attack: 0.02, peak: 0.14 });
      s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 250, q: 0.8, attack: 0.014, peak: 0.34 });
    });
  } },
  /** The same, held: the floor of a chord. */
  deep: { drawn: [40, 46], seconds: 9, lets: 1.2, draw(s, f) {
    const out = s.swell(0, 0.9, 5.6, 2.3);
    s.osc('sine', f, 0, 9).connect(out);
    const over = s.ctx.createGain();
    over.gain.value = 0.42;
    s.osc('triangle', 2 * f * 1.0012, 0, 9).connect(over).connect(out);
    saws(s, out, f, 9, [-4, 5], 0.16);
    s.chain(out, s.filter('lowpass', 420, 0.6));
  } },
  /** Horns under water, three of them a chord: they swell and draw back like a sea. */
  horns: { drawn: [52, 56, 60, 64], seconds: 9.8, lets: 1.7, draw: (s, f) => s.hall(2.3, 1100, -9, () => {
    const out = s.swell(0, 0.8, 5.2, 1.5);
    saws(s, out, f, 7.6, [-6.5, 0.9, 7.2], 0.3);
    s.chain(out, s.filter('lowpass', f * 2, 0.5, { to: f * 3.6, at: 0, until: 3 }));
    s.burst({ at: 0, dur: 6, type: 'bandpass', freq: f * 2, q: 1.4, attack: 2, peak: 0.05 });
  }) },
  /** One horn alone, which has the phrases. */
  horn: { drawn: [57, 61, 65, 69], seconds: 6.6, lets: 0.4, draw: (s, f) => s.hall(2, 1400, -5, () => {
    const out = s.env(0, 0.085, 1.2, 1, 4.2), open = s.filter('lowpass', f * 1.4, 0.8);
    open.frequency.setValueAtTime(f * 1.4, 0);
    open.frequency.linearRampToValueAtTime(f * 4.6, 0.11);
    open.frequency.setTargetAtTime(f * 2.8, 0.11, 0.35);
    const waver = s.ctx.createGain();
    waver.gain.setValueAtTime(0, 0.45);
    waver.gain.linearRampToValueAtTime(6, 1.3); // cents
    s.osc('sine', s.vary(4.7, 0.04), 0, 6).connect(waver);
    for (const o of saws(s, open, f, 6, [-2.5, 2.5], 0.4)) waver.connect(o.detune);
    s.chain(open, out);
    s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: f * 2.5, q: 1, attack: 0.025, peak: 0.12 });
  }) },
  /** The hull, touched with something soft. */
  hull: { drawn: [63, 68, 73, 78], takes: 2, seconds: 2.7, lets: 0.3, draw: (s, f) => s.hall(1.9, 1800, -11, () => {
    s.through([s.filter('lowpass', 2300, 0.6)], () => {
      s.modal(0.001, [{ f, decay: 1.5, amp: 0.7 }, { f: f * 2.003, decay: 0.8, amp: 0.13 }, { f: f * 2.756, decay: 0.13, amp: s.between(0.06, 0.12) }, { f: f * 4, decay: 0.3, amp: 0.08 }]);
      knock(s, 0, f * 2.2, 0.12, 0.014);
    });
  }) },
  /** The Sonar, an octave under the one that finds somebody, and without its edge: it is not to be taken for that. */
  sonar: { drawn: [67, 72, 77], seconds: 4.4, lets: 0.5, draw: (s, f) => s.hall(3.1, 1700, -3, () => {
    s.tone({ type: 'sine', freq: f, to: f * 0.997, at: 0, dur: 1.2, attack: 0.02, peak: 0.7 });
    s.tone({ type: 'sine', freq: 2 * f, at: 0, dur: 0.4, attack: 0.014, peak: 0.05 });
  }) },
  /** Water against the hull, or a heart. */
  thump: { takes: 2, seconds: 1.1, draw(s) {
    s.through([s.filter('lowpass', 420, 0.5)], () => thud(s, 0, 84, 0.3));
  } },
  /** A valve, a clock, somebody's hand on the telegraph. */
  valve: { takes: 3, seconds: 0.16, draw(s) {
    s.burst({ at: 0, dur: 0.035, type: 'bandpass', freq: s.vary(1250, 0.08), q: 1.6, attack: 0.002, peak: 0.8 });
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: 520, q: 1.2, attack: 0.002, peak: 0.6 });
  } },
  /** A wave goes over: one bar up to its height, and it runs off. */
  wave: { seconds: 7, takes: 2, draw(s) {
    const band = s.filter('bandpass', 280, 0.7);
    band.frequency.setValueAtTime(280, 0);
    band.frequency.exponentialRampToValueAtTime(s.vary(820, 0.1), 3.3);
    band.frequency.exponentialRampToValueAtTime(240, 6.9);
    const out = s.ctx.createGain();
    out.gain.setValueAtTime(0.001, 0);
    out.gain.exponentialRampToValueAtTime(1, 3.3);
    out.gain.setTargetAtTime(0, 3.35, 0.9);
    s.chain(s.noise(0, 7), band, out);
  } },
};
/** How they stand to each other, dB. */
const MIX = { engine: -3, deep: -7.5, horns: -9, horn: -2.5, hull: -5, sonar: -7, thump: -6, valve: -17, wave: -13 } as const;
type On = keyof typeof MIX;

// Harmony.

/** `has`: what may be struck over it, as pitch classes. */
interface Chord { bass: number; horns: readonly number[]; has: readonly number[] }
const chord = (bass: number, horns: readonly number[], ...has: number[]): Chord => ({ bass, horns, has });
const Dm = chord(38, [53, 57, 60], 2, 5, 9, 0), Dm_ = chord(38, [53, 57, 62], 2, 5, 9), D2 = chord(38, [57, 62, 64], 2, 4, 9);
const Bb = chord(46, [53, 57, 62], 10, 2, 5, 9), BbD = chord(38, [53, 58, 62], 10, 2, 5), Bb_ = chord(46, [53, 58, 62], 10, 2, 5);
const Gm = chord(43, [53, 58, 62], 7, 10, 2, 5), GmD = chord(38, [55, 58, 62], 7, 10, 2);
const Am = chord(45, [52, 55, 60], 9, 0, 4, 7), F = chord(41, [53, 57, 60], 5, 9, 0, 7), FC = chord(48, [53, 57, 60], 5, 9, 0);
const C = chord(48, [52, 55, 60], 0, 4, 7, 2), CE = chord(40, [55, 60, 64], 0, 4, 7), G = chord(43, [55, 59, 62], 7, 11, 2), GD = chord(38, [55, 59, 62], 7, 11, 2);
const EbG = chord(43, [55, 58, 62], 7, 10, 2), A4 = chord(45, [52, 57, 62], 9, 2, 4), A = chord(45, [52, 57, 61], 9, 1, 4);

// Phrases: beats from the beginning of their section, pitch, beats.

type Sung = readonly (readonly [at: number, pitch: number, long: number])[];
/** The boat's own, over Dm B♭ Gm Am. */
const OWN: Sung = [[0, 57, 3], [3, 62, 1], [4, 64, 2], [6, 65, 1], [7, 64, 1], [8, 62, 5], [14, 60, 1], [15, 62, 1], [16, 58, 3], [19, 62, 1], [20, 65, 2], [22, 67, 1], [23, 65, 1], [24, 64, 3], [27, 60, 1], [28, 57, 3]];
/** What answers it, higher, over F C G Dm. */
const LIFTS: Sung = [[1, 60, 1], [2, 65, 2], [4, 69, 3], [7, 67, 1], [8, 67, 2], [10, 64, 2], [12, 60, 3], [15, 62, 1], [16, 62, 3], [19, 64, 1], [20, 67, 2], [22, 69, 1], [23, 67, 1], [24, 65, 2], [26, 64, 1], [27, 62, 1], [28, 57, 3]];
/** Its head turned over, low, over Gm Dm E♭ A. */
const SINKS: Sung = [[0, 62, 3], [3, 60, 1], [4, 58, 3], [7, 55, 1], [8, 57, 4], [14, 57, 1], [15, 60, 1], [16, 62, 3], [19, 60, 1], [20, 58, 2], [22, 55, 2], [24, 57, 3], [27, 62, 1], [28, 61, 3]];
/** One step higher each time, over B♭ C Am Dm. */
const CLIMBS: Sung = [[0, 62, 2.5], [2.5, 60, 0.5], [3, 62, 1], [4, 65, 3], [8, 64, 2.5], [10.5, 62, 0.5], [11, 64, 1], [12, 67, 3], [16, 64, 2.5], [18.5, 67, 0.5], [19, 64, 1], [20, 60, 3], [24, 62, 5]];
/** Its own, at the run: over Dm F C G, a bar each. */
const RUNS: Sung = [[0, 57, 1], [1, 62, 1], [2, 64, 1.5], [3.5, 62, 0.5], [4, 65, 2], [6, 60, 2], [8, 64, 1], [9, 67, 1], [10, 64, 2], [12, 62, 3], [16, 57, 1], [17, 62, 1], [18, 65, 2], [20, 69, 2], [22, 67, 1], [23, 65, 1], [24, 67, 1.5], [25.5, 64, 0.5], [26, 60, 2], [28, 59, 1], [29, 62, 3]];
/** Broad, over the same four, two bars each. */
const BROAD: Sung = [[0, 57, 3], [3, 62, 1], [4, 64, 2], [6, 65, 1], [7, 64, 1], [8, 60, 3], [11, 65, 1], [12, 69, 2], [14, 67, 1], [15, 65, 1], [16, 67, 3], [19, 64, 1], [20, 60, 2], [22, 62, 1], [23, 64, 1], [24, 62, 3], [27, 59, 1], [28, 62, 3]];
/** Down with the bass: over D C B♭ A. */
const FALLS: Sung = [[0, 62, 3], [3, 60, 1], [4, 57, 3], [8, 57, 2], [10, 60, 2], [12, 57, 3], [16, 62, 3], [19, 60, 1], [20, 58, 3], [24, 57, 2], [26, 61, 2], [28, 64, 3]];
/** It tries once more, over a floor that does not move. */
const TRIES: Sung = [[1, 57, 1], [2, 62, 2], [4, 65, 3], [8, 62, 3], [11, 58, 1], [12, 62, 3], [17, 58, 1], [18, 62, 2], [20, 67, 2], [22, 65, 1], [23, 62, 1], [24, 64, 3], [28, 61, 3]];
const NONE: Sung = [];

/** Eight bars. `hull`: single drops, or a figure that rolls; `sonar`: how many calls; `horns`: they rest, or come in half way (at the
 * door, where no engine carries it, they do not); `still`: the engine only marks the bar. */
interface Section { chords: readonly Chord[]; sung: Sung; by?: On; hull?: 'drops' | 'rolls'; sonar?: number; horns?: 'rest' | 'late'; still?: boolean }
const WAKE = [Dm, Bb, Gm, Am], LIFT = [F, CE, GD, Dm], SEA = [D2, GmD, D2, Dm_], DEEP = [Gm, Dm_, EbG, A4, A], RISE = [Bb, C, Am, Dm], HUNT = [Dm, F, C, G], LAMENT = [Dm_, FC, Bb_, A], FLOOR = [Dm_, BbD, GmD, A];
const FORM: Record<'sea' | 'hunt' | 'peril', readonly Section[]> = {
  sea: [
    { chords: WAKE, sung: NONE, hull: 'drops', sonar: 1 },
    { chords: WAKE, sung: OWN },
    { chords: LIFT, sung: NONE, hull: 'rolls', horns: 'late' },
    { chords: SEA, sung: NONE, sonar: 3, still: true },
    { chords: DEEP, sung: SINKS, hull: 'drops' },
    { chords: RISE, sung: NONE, hull: 'rolls', sonar: 1, horns: 'rest' },
    { chords: LIFT, sung: LIFTS, hull: 'drops' },
    { chords: WAKE, sung: OWN, by: 'sonar', hull: 'rolls', horns: 'late' },
    { chords: SEA, sung: NONE, hull: 'drops', sonar: 2, still: true },
    { chords: RISE, sung: CLIMBS },
    { chords: DEEP, sung: NONE, hull: 'rolls', sonar: 1, horns: 'rest' },
    { chords: LIFT, sung: LIFTS, by: 'hull', sonar: 1 },
  ],
  hunt: [{ chords: HUNT, sung: RUNS }, { chords: [Dm, Am, F, G], sung: NONE, hull: 'rolls', sonar: 2 }, { chords: HUNT, sung: BROAD, hull: 'rolls' }],
  peril: [{ chords: LAMENT, sung: FALLS }, { chords: FLOOR, sung: NONE, hull: 'drops', sonar: 1 }, { chords: FLOOR, sung: TRIES }, { chords: LAMENT, sung: NONE, hull: 'drops' }],
};
type World = keyof typeof FORM;
const WORLD: Record<Scene, World> = { quay: 'sea', whole: 'sea', costs: 'sea', them: 'hunt', you: 'peril', both: 'peril' };
/** Where a match may begin: with nobody singing yet. */
const OPENS = [0, 3, 8] as const;
const BARS = 8;
/** A section comes up and draws back a little, bar by bar, dB. */
const ARC = [-1.2, -0.8, -0.3, 0.2, 0.7, 1, 0.8, -0.2] as const;
const LONG = 4 * BARS;

// The engine and what beats with it: [beat, dB, beats it is held].

type Beats = readonly (readonly [at: number, db: number, long?: number])[];
const STROKES: readonly Beats[] = [[[0, 0], [1.5, -5], [3, -3, 0.45]], [[0, 0], [1.5, -4], [2.5, -6]], [[0, 0], [2, -4], [3.5, -7, 0.4]], [[0, 0], [1.5, -5], [3, -3, 0.45], [3.5, -8, 0.4]]];
const DOUBLE: readonly Beats[] = [
  [[0, 0, 0.4], [0.5, -7, 0.3], [1, -6, 0.3], [1.5, -2, 0.4], [2, -7, 0.3], [2.5, -6, 0.3], [3, -2, 0.4], [3.5, -6, 0.3]],
  [[0, 0, 0.4], [0.5, -7, 0.3], [1.5, -2, 0.4], [2, -7, 0.3], [3, -2, 0.4], [3.5, -5, 0.3]],
];
const GALLOP: readonly Beats[] = [0, 1].map((nth) => [0, 1, 2, 3].flatMap((b): Beats => (nth && b === 3 ? [[b, -1, 0.4], [b + 0.5, -4, 0.3]] : [[b, b % 2 ? -2 : 0, 0.35], [b + 0.5, -6, 0.2], [b + 0.75, -5, 0.2]])));
const HEART: readonly Beats[] = [[[0, 0], [0.5, -4], [2, -2], [2.5, -6]], [[0, 0], [0.5, -4], [2, -3]], [[0, 0], [0.5, -5], [2, -2], [2.5, -6], [3.5, -9]]];

/** Where the hull is touched, and how high in the chord. */
type Figure = readonly (readonly [at: number, step: number])[];
const DROPS: readonly Figure[] = [[[0.5, 2], [2, 1]], [[1, 3], [2.5, 2], [3, 0]], [[1.5, 1], [3, 2]], [[0, 3], [2.5, 1]], [[1, 0], [1.5, 2]], [[2, 3], [3.5, 1]]];
const ROLLS: readonly Figure[] = [
  [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2.5, 2], [3, 1]], [[0, 2], [1, 3], [1.5, 1], [2, 2], [3, 0], [3.5, 1]], [[0.5, 0], [1, 2], [1.5, 3], [2.5, 1], [3, 2], [3.5, 3]],
  [[0, 3], [0.5, 2], [1.5, 1], [2, 2], [3, 0]], [[0, 1], [0.5, 3], [1.5, 2], [2, 0], [2.5, 1], [3.5, 2]], [[0, 0], [1, 1], [1.5, 2], [2.5, 3], [3.5, 1]],
];

/** A half step, whatever octaves lie between: the one interval that rubs here. A seventh (11, 23) is the colour of the horns, and may be. */
export const rubs = (p: number, q: number): boolean => p !== q && Math.abs(p - q) % 12 === 1;

/** The bars from `seed` on. */
export function begin(seed: number): { bar(scene: Scene): Note[] } {
  const rng = seeded(seed), chance = (p: number) => rng() < p, one = <T>(of: readonly T[]): T => of[Math.floor(rng() * of.length)];
  const nth: Record<World, number> = { sea: one(OPENS) - 1, hunt: -1, peril: -1 };
  const heard = new Map<Sung, number>();
  let rings: { pitch: number; from: number }[] = []; // what was struck last, by its beat in this section
  let world: World = 'sea', fast = false, now: Section, sung: Sung, up = 0, stroke: Beats, figure: Figure, calls: Set<number>, k = BARS;

  const at = (beat: number): Chord => { // the harmony of a section, two bars a chord; at the run one, and round again
    const { chords } = now, step = Math.min(LONG - 1, Math.max(0, beat)) / (fast ? 4 : 8);
    if (chords.length > 4) return chords[fast ? [0, 1, 2, 4][Math.floor(step) % 4] : step >= 3.5 ? 4 : Math.floor(step)];
    return chords[Math.floor(step) % 4];
  };
  /** What sounds with a stroke, and would be heard to rub. */
  const clear = (pitch: number, from: number, to: number, own = false): boolean => {
    const chords = [at(from), at(to)];
    return !rings.some((r) => Math.abs(r.from - from) < 1 && rubs(r.pitch, pitch)) && !chords.some((c) => rubs(pitch, c.bass) || c.horns.some((h) => rubs(pitch, h))) && (own || !sung.some(([b, p, long]) => b < to && b + long > from && rubs(pitch, p + up)));
  };
  const near = (from: number, to: number, height: number, not?: number): number | undefined => { // the pitch of the chord that lies nearest to a height
    const can = Array.from({ length: 19 }, (_, i) => 62 + i).filter((p) => p % 12 !== not && at(from).has.includes(p % 12) && clear(p, from, to));
    return can.sort((p, q) => Math.abs(p - height) - Math.abs(q - height))[0];
  };

  /** A phrase that has been heard comes back changed in two places: a note comes late, is said twice, looks at its neighbour, or is left out. */
  const varied = (phrase: Sung): Sung => {
    const times = heard.get(phrase) ?? 0, notes = phrase.map((n) => [...n] as [number, number, number]);
    heard.set(phrase, times + 1);
    for (let turn = 0; turn < Math.min(3, times + 1) && notes.length; turn++) {
      const i = 1 + Math.floor(rng() * (notes.length - 2)), [b, p, long] = notes[i];
      if (long >= 2 && chance(0.4)) notes.splice(i, 1, [b, p, long - 1], [b + long - 1, p, 1]);
      else if (long >= 3) {
        const step = [2, 1, -2, -1].map((d) => p + d).find((q) => at(b).has.includes(q % 12) || (at(b + long - 1).has.includes(q % 12) && clear(q, b + long - 1, b + long, true)));
        if (step !== undefined && clear(step, b + long - 1, b + long, true)) notes.splice(i, 1, [b, p, long - 1], [b + long - 1, step, 1]);
      } else if (long >= 1 && long < 2 && !now.by && chance(0.6)) [notes[i][0], notes[i][2]] = [b + long / 2, long / 2];
      else if (long <= 1 && notes[i - 1][0] + notes[i - 1][2] === b && clear(notes[i - 1][1], b, b + long, true)) {
        notes[i - 1][2] += long;
        notes.splice(i, 1);
      }
    }
    return notes;
  };

  const open = (scene: Scene): void => {
    world = WORLD[scene];
    nth[world] += 1;
    now = FORM[world][nth[world] % FORM[world].length];
    fast = scene === 'costs' ? now.sung === NONE : scene === 'both' ? now.sung === NONE : world === 'hunt' && now.sung !== BROAD;
    rings = rings.map((r) => ({ ...r, from: r.from - 4 * k }));
    k = 0;
    sung = NONE;
    sung = varied(now.sung);
    up = now.by ? 12 : 0;
    stroke = one(STROKES);
    figure = one(now.hull === 'rolls' ? ROLLS : DROPS);
    calls = new Set([1, 2, 4, 5].sort(() => rng() - 0.5).slice(0, now.sonar ?? 0));
  };

  return { bar(scene) {
    if (k >= BARS || (WORLD[scene] !== world && k % 2 === 0)) open(scene);
    const from = 4 * k, here = at(from), notes: Note[] = [];
    const say = (on: On, beat: number, more: Omit<Note, 'on' | 'at'> = {}) => {
      notes.push({ on, at: beat, ...more, db: MIX[on] + ARC[k] + (more.db ?? 0) });
      if (on === 'hull' || on === 'sonar') rings.push({ pitch: more.pitch!, from: from + beat });
    };
    rings = rings.filter((r) => r.from > from - 2);
    const quiet = scene === 'quay', run = scene === 'them' || scene === 'both';

    // The harmony. Each horn comes in a breath after the other, and none as loud as the last time.
    if (k === 0 || (fast ? 4 : 8) * Math.floor(from / (fast ? 4 : 8)) === from || here !== at(from - 1)) {
      const long = !fast && k % 2 === 0 && here === at(from + 7) ? 8 : 4;
      const rest = !quiet && (now.horns === 'rest' || (now.horns === 'late' && k < BARS / 2));
      if (!rest) here.horns.forEach((pitch, i) => {
        const late = i * rng() * 0.25;
        say('horns', late, { pitch, long: long - late - 0.05, db: rng() * 2.5 - 1.5 + (run ? 1 : 0), pan: [-0.5, 0.1, 0.5][i] });
      });
      if ((quiet || now.still || scene === 'you') && (k === 0 || k === 4 || here.bass !== at(from - 1).bass)) say('deep', 0, { pitch: here.bass, long: long - 0.1, db: scene === 'you' ? 1 : -1 });
    }

    // The engine, and what beats with it.
    const beats = quiet || scene === 'you' ? [] : run ? one(GALLOP) : scene === 'costs' ? DOUBLE[chance(0.7) ? 0 : 1] : now.still ? [[0, -3] as const] : stroke;
    for (const [beat, db, long] of beats) say('engine', beat, { pitch: at(from + beat).bass, db: db + rng() - 0.5, ...(long && { long }) });
    if (!quiet && !now.still && scene !== 'you' && k % 2 === 1 && chance(0.5)) { // it leads over to the next chord
      const next = at(from + 4).bass, step = [next - 2, next + 2, next - 1, next + 1, 45, 50].find((p) => p >= 38 && p <= 50 && [0, 2, 4, 5, 7, 9, 10].includes(p % 12) && clear(p, from + 3.5, from + 3.9));
      if (step !== undefined && !beats.some(([beat]) => beat === 3.5)) say('engine', 3.5, { pitch: step, long: 0.4, db: -5 });
    }
    if (scene === 'you') for (const [beat, db] of one(HEART)) say('thump', beat, { db });
    else if (run) for (const beat of [0, 1, 2, 3]) say('thump', beat, { db: beat % 2 ? -4 : -2 });
    else if (scene === 'costs') for (const beat of [0, 2.5]) say('thump', beat, { db: beat ? -6 : -3 });
    else if (scene === 'whole' && k === 0 && !now.still) say('thump', 0, { db: -5 });
    if (scene === 'costs') for (const beat of [0.5, 1.5, 2.5, 3.5]) say('valve', beat, { db: beat === 1.5 || beat === 3.5 ? 0 : -4, pan: 0.4 });
    if (run) for (let i = 0; i < 8; i++) say('valve', i / 2 + (i % 2 ? 0 : 0.25), { db: i % 2 ? 0 : -5, pan: i % 4 === 3 ? -0.4 : 0.4 });

    // The phrase.
    const by = now.by ?? 'horn';
    for (const [beat, pitch, long] of sung) {
      if (beat < from || beat >= from + 4) continue;
      say(by, beat - from + (by === 'horn' ? rng() * 0.02 : 0), { pitch: pitch + up, db: (long >= 2 ? 0 : -1.5) + rng() - (quiet ? 1.5 : 0), pan: by === 'horn' ? -0.1 : 0.2, ...(by === 'horn' && { long: long * 0.96 }) });
      if (by !== 'horn' && long >= 3 && clear(pitch + up, beat + 1.5, beat + 2.4)) say(by, beat - from + 1.5, { pitch: pitch + up, db: -8, pan: -0.5 });
    }

    // The hull.
    if (now.hull && !(quiet && now.hull === 'rolls' && k % 2) && scene !== 'you') {
      if (chance(k % 2 ? 0.45 : 0.25)) figure = one(now.hull === 'rolls' ? ROLLS : DROPS);
      const lies = run ? 70 : 63 + (nth[world] % 3) * 2;
      for (const [beat, step] of figure) {
        if (chance(k % 2 ? 0.18 : 0.08) || (k === BARS - 1 && beat > 3)) continue; // what comes after a section is not known yet
        const pitch = near(from + beat, from + beat + 0.9, lies + step * 3.5);
        if (pitch !== undefined) say('hull', beat + rng() * 0.012, { pitch, db: (beat % 1 ? -3 : 0) + rng() * 2 - 1 - (now.sung === NONE ? 0 : 3), pan: (pitch - 70) / 18 });
      }
    } else if (scene === 'you' && k % 2 === 1 && now.hull) {
      const pitch = near(from + 1, from + 3, 63);
      if (pitch !== undefined) say('hull', 1, { pitch, db: -1, pan: 0.3 });
    }

    // The Sonar: a fourth or so upwards, and it comes back from the other side.
    if (calls.has(k)) {
      const first = chance(0.5) ? 0 : 1, low = near(from + first, from + first + 2, 69, 10), high = near(from + first + 1, from + first + 2, 74, 10); // no B♭: the next chord may have an A
      const called = [[first, low], [first + 1, high]] as const;
      for (const [beat, pitch] of called) {
        if (pitch === undefined) continue;
        for (const [after, db, pan] of [[0, 0, -0.4], [1.5, -7, 0.6], [3, -13, -0.1]] as const) {
          if (clear(pitch, from + beat + after, from + beat + after + 0.9)) say('sonar', beat + after, { pitch, db, pan });
        }
      }
    }
    if (k === BARS - 1 && chance(0.55)) say('wave', 0, { pan: chance(0.5) ? -0.3 : 0.3 });
    k += 1;
    return notes;
  } };
}

const LOW = 0.4;
/** Of a Flagship's hull so much is gone, or so many boats have been lost, and the fight has begun to cost. */
const COSTS = 0.75, LOST = 3;
const s = (seconds: number): number => seconds / BEAT;
const ends = (on: On, seconds: number, pitch: number, long: number, db = 0, pan = 0): Note => ({ on, at: s(seconds), pitch, long: s(long), db: MIX[on] + db, pan });

export default {
  beat: BEAT, beats: 4, gain: -4.5,
  instruments, scenes: SCENES,
  scene(at): Scene {
    if (!('board' in at)) return 'quay';
    const { you, foe } = at.board, left = (side: typeof you) => side.hull / side.hull_max, [mine, theirs] = [left(you) <= LOW, left(foe) <= LOW];
    if (mine || theirs) return mine && theirs ? 'both' : mine ? 'you' : 'them';
    return Math.min(left(you), left(foe)) <= COSTS || you.wreck.length + foe.wreck.length >= LOST ? 'costs' : 'whole';
  },
  begin,
  ends: {
    // An open fifth on A, far under the wreck: it asks.
    holds: [ends('deep', 0.9, 45, 9, 1), ends('horns', 0.9, 57, 9, 0, -0.4), ends('horns', 1.1, 64, 9, 0, 0.4)],
    // The boat breaks the surface at 0.52, with the first bell: home, in major.
    win: [
      ends('horn', 0.1, 57, 0.4, -2, -0.1), ends('horn', 0.52, 62, 1.1, 0, -0.1), ends('horn', 1.7, 64, 0.5, -1, -0.1), ends('horn', 2.25, 66, 3.6, 0, -0.1),
      ends('deep', 0.52, 38, 6), ...[54, 57, 62].map((p, i) => ends('horns', 0.52, p, 6, 2, [-0.5, 0.1, 0.5][i])), ends('sonar', 2.9, 69, 4, -2, -0.4), ends('sonar', 3.6, 74, 4, -1, 0.4), ends('sonar', 4.85, 74, 4, -8, -0.3),
    ],
    // She touches the ground at 0.43: not home, but B♭, where the bell is; and it sinks to D minor.
    loss: [
      ends('deep', 0.43, 46, 3), ...[53, 58, 62].map((p, i) => ends('horns', 0.43, p, 3, 1, [-0.5, 0.1, 0.5][i])), ends('horn', 0.95, 62, 1.5, -1, 0.1), ends('horn', 2.5, 60, 0.8, -2, 0.1),
      ends('horn', 3.4, 57, 3.6, -2, 0.1), ends('deep', 3.4, 38, 5), ...[53, 57, 62].map((p, i) => ends('horns', 3.4, p, 5, -1, [-0.5, 0.1, 0.5][i])),
    ],
  },
} satisfies Music<DepthsBoard, Scene>;

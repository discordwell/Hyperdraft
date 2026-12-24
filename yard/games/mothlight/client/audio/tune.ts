// The tunes of the fights, one for each act, and the chord that ends each. They are made to be forgotten while one thinks:
// a note every two or three seconds, struck on glass, rubbed from a glass's rim, plucked on a mooring rope or dropped into
// water, over an open D and A, and none of them the third of the chord (light.ts says why). What says a fight, within the
// first seconds and wherever the round stands, is a line under strain: one damped string, plucked low, over and over. The
// sea lies under them, and a hard fight adds a pulse and nothing else.
//
// The owner, 2026-12-23: ambient sound in every game. A round is 96 seconds, and a fight enters it at its beginning or at
// its middle, by which fight it is, so two fights in a row seldom open alike.

import type { AudioBed, AudioSound } from "../../../../packages/shell/src/game.ts";
import { Desk, bell, db, fx, glass, hz, into, plucked, room, slosh } from "./kit.ts";
import type { Round, Synth } from "./kit.ts";
import { RATE, bed, voices } from "./sea.ts";

/** A slow beat, felt only in a hard fight. */
const BEAT = 1.5;
const BEATS = 64;
export const TUNE: Round = { seconds: BEATS * BEAT, tail: 8 };
/** The pulse's round: eight of it to the tune's one. */
export const PULSE: Round = { seconds: 8 * BEAT, tail: 1.5 };

/** A note struck or plucked: when, in beats, which, and how much softer than the rest, dB. */
type Struck = readonly [beat: number, note: string, gain?: number];
/** A note held: how many beats it takes to come and go again. */
type Held = readonly [beat: number, note: string, beats: number, gain?: number];
export type Score = {
  /** Glass struck with felt: the voice of the tune. */
  readonly glass: readonly Struck[];
  /** A glass's rim under a wet finger. */
  readonly rim: readonly Held[];
  /** A mooring rope, plucked low. */
  readonly rope: readonly Struck[];
  /** Drops that fall on a note. */
  readonly drops: readonly Struck[];
};

/** Eight phrases of eight beats. The night ferry's first notes are in all three, slower and further apart. */
export const SCORES: Readonly<Record<1 | 2 | 3, Score>> = {
  // Glass Harbour: the glass asks, the rope answers.
  1: {
    glass: [
      [1, "A4"], [2.5, "D5"], [6, "E5", -2], [9.5, "D5", -1], [12.5, "A4", -3],
      [17, "E5"], [19, "D5", -1], [22, "A4", -3],
      [33, "G4", -2], [35, "D5"], [38, "E5", -2], [41.5, "D5", -1], [44.5, "G4", -3],
      [49, "A4", -1], [50.5, "D5"], [52.5, "E5"], [55, "A5", -3], [59, "D5", -5],
    ],
    rim: [[0.5, "A3", 7], [8.5, "G3", 6.5], [16.5, "A3", 6.5], [24.5, "D4", 7], [32.5, "C4", 6.5], [40.5, "D4", 6.5], [48.5, "A3", 6.5], [56.5, "D4", 6.5]],
    rope: [[0, "D2"], [4, "A2", -4], [8, "D3", -3], [11, "G3", -5], [16, "A2", -1], [24, "D2", -1], [28, "A3", -6], [32, "D3", -2], [36, "G3", -5], [40, "A2", -2], [46, "D3", -5], [48, "A2", -1], [56, "D2"]],
    drops: [[14.75, "A5"], [26, "D6"], [26.75, "A5", -3], [30.5, "E5", -2], [47, "D6", -3], [61.25, "A5"], [62, "D5", -3]],
  },
  // The Drowned Choir: a glass heard from under the water, and the people down there on one open chord, now and then.
  2: {
    glass: [
      [1, "D5", -1], [3.5, "E5"], [10.5, "G5", -3], [13, "E5", -1], [18, "D5"], [21.5, "G4", -1], [23.5, "A4", -2], [29, "E5", -3],
      [33, "G4", -1], [35.5, "D5"], [42, "E5"], [45.5, "A4", -2], [49, "A5", -4], [51.5, "E5", -1], [54, "D5"], [61, "A4", -3],
    ],
    rim: [[5.5, "D5", 4.5], [24.5, "D5", 4], [38, "A4", 5], [56, "A4", 5]],
    rope: [[0, "D2"], [8, "A2", -4], [16, "D2", -2], [26, "A2", -3], [32, "D2"], [40, "A2", -4], [48, "D2", -2], [58, "A2", -3]],
    drops: [[7, "D6", -2], [14.5, "A5"], [25, "E6", -3], [26.25, "A5"], [31.5, "D5", -1], [46.75, "A5", -1], [57, "E6", -3], [59.5, "A5"], [60, "D5", -3]],
  },
  // Midnight Sound: two notes falling, and a great deal of dark round them.
  3: {
    glass: [[2, "D5"], [4.5, "A4", -2], [10.5, "C5", -2], [13.5, "G4", -3], [19, "D4", -1], [29, "A4", -4], [34, "D5", -1], [36.5, "C5", -2], [39.5, "A4", -3], [45, "G4", -3], [51, "C5", -3], [54, "D5", -1], [60, "A4", -5]],
    rim: [[0.5, "D4", 7], [9, "C4", 6.5, -1], [17, "A3", 7], [25, "D4", 7.5], [33, "A3", 7], [41, "C4", 6.5, -1], [49, "G3", 7], [57, "D4", 6.5]],
    rope: [[0, "D2"], [8, "A2", -4], [16, "D2", -2], [23, "A1", -1], [32, "D2"], [40, "A2", -4], [48, "D2", -2], [55, "A1", -1]],
    drops: [[22.5, "A5", -4], [47.5, "D6", -5]],
  },
};
/** The line under strain, six seconds of it: a beat, a note, and how much softer than the first, dB. */
const TAUT: Readonly<Record<1 | 2 | 3, readonly Struck[]>> = {
  1: [[0, "D3"], [0.5, "D3", -5], [1.5, "A2", -2], [2, "D3", -1], [2.5, "D3", -6], [3.25, "A2", -3]],
  2: [[0, "D3"], [1, "D3", -5], [1.5, "A2", -2], [3, "G2", -2]],
  // Midnight's falls behind, and catches itself.
  3: [[0, "D2"], [0.75, "D2", -4], [1.5, "D2", -7], [2.5, "A1", -1]],
};
type Place = {
  /** The loudness of each of the five, dB: what is far up is heard sooner than what is low. */
  readonly glass: number; readonly rim: number; readonly rope: number; readonly drops: number; readonly taut: number;
  /** How long struck glass rings, s. */
  readonly ring: number;
  /** The room: how long, how dark, how much of it is heard; and what the whole is let through, Hz. */
  readonly room: number; readonly dark: number; readonly wet: number; readonly top: number;
};
/** Each act's tune further off, wetter and darker than the last. */
export const PLACES: Readonly<Record<1 | 2 | 3, Place>> = {
  1: { glass: -8, rim: -29, rope: -11, drops: -20, taut: -4.5, ring: 3.6, room: 3.4, dark: 2400, wet: -9, top: 5200 },
  2: { glass: -10, rim: -25, rope: -11, drops: -20, taut: -3.5, ring: 4.2, room: 5, dark: 1500, wet: -3, top: 3000 },
  3: { glass: -9, rim: -28, rope: -8, drops: -21, taut: -4.5, ring: 5, room: 5.5, dark: 1600, wet: -5, top: 3800 },
};

/** Struck glass with nothing in it that beats: its parts are the note's own octave and twelfth, and the felt takes the edge off. */
const glassOf = (f: number, seconds: number) => [
  { f, decay: seconds, amp: 0.5 },
  { f: f * 2, decay: seconds * 0.5, amp: 0.07 },
  { f: f * 3, decay: seconds * 0.25, amp: 0.035 },
  { f: f * 5.43, decay: 0.06, amp: 0.03 },
];
/** A struck note as felt or a thumb gives it: its first `seconds` come up out of nothing. */
function soft(b: AudioBuffer, seconds: number): AudioBuffer {
  const x = b.getChannelData(0), n = seconds * b.sampleRate;
  for (let i = 0; i < n; i++) x[i]! *= Math.sin(((Math.PI / 2) * i) / n) ** 2;
  return b;
}

/** A finger round the rim: the note comes out of nothing over `rise` of its length, shivers a little, and goes back. */
export function rim(ctx: BaseAudioContext, to: AudioNode, f: number, at: number, dur: number, peak: number, rise = 0.38): void {
  const shape = new Float32Array(Math.ceil(dur * 40));
  for (let i = 0; i < shape.length; i++) {
    const x = i / (shape.length - 1), t = x * dur;
    const up = Math.sin((Math.PI / 2) * Math.min(1, x / rise)) ** 2, down = Math.sin((Math.PI / 2) * Math.min(1, (1 - x) / (0.88 - rise))) ** 2;
    shape[i] = peak * up * down * (1 - 0.07 * Math.min(1, t / 1.5) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 4.3 * t)));
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, 0);
  g.gain.setValueCurveAtTime(shape, at, dur);
  g.connect(to);
  for (const [part, amp] of [[1, 1], [2, 0.06], [3, 0.02]] as const) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.frequency.value = f * part;
    a.gain.value = amp;
    o.connect(a).connect(g);
    o.start(at);
    o.stop(at + dur + 0.02);
  }
}

/** A round of an act's tune, begun `from` beats into it. */
async function tune(ctx: BaseAudioContext, act: 1 | 2 | 3, from: number): Promise<void> {
  const place = PLACES[act], { wet, ring } = place, score = SCORES[act];
  const d = new Desk(ctx, 100 + act, TUNE, { gain: 0.6, room: place.room, dark: place.dark, top: place.top });
  await d.rest();
  /** When beat `b` of the score comes, s; no hand lands twice alike. */
  const when = (b: number, by: number): number => ((b - from + BEATS) % BEATS) * BEAT + 0.04 + d.between(0, by);
  const kept = new Map<string, AudioBuffer>();
  /** A note's own samples, made once, the page let go on after each. */
  const once = async (key: string, make: () => AudioBuffer): Promise<AudioBuffer> => {
    let b = kept.get(key);
    if (b === undefined) {
      kept.set(key, (b = make()));
      await d.rest();
    }
    return b;
  };
  const table = d.place({ gain: place.glass, pan: 0.16, wet });
  for (const [b, n, g = 0] of score.glass) {
    const note = await once(`glass ${n}`, () => soft(d.struck(glassOf(hz(n), ring), ring + 0.1, 0.012), 0.014));
    d.play(note, when(b, 0.05), table, g);
  }
  const quay = d.filter("lowpass", 1100, 0.5);
  quay.connect(d.place({ gain: place.rope, pan: -0.2, wet: wet - 5 }));
  for (const [b, n, g = 0] of score.rope) d.play(await once(`rope ${n}`, () => soft(plucked(ctx, d.rng, hz(n), 4.2, 0.1), 0.012)), when(b, 0.04), quay, g);
  const line = d.filter("lowpass", 900, 0.6);
  line.connect(d.place({ gain: place.taut, pan: 0.06, wet: wet - 6 }));
  for (let b = 0; b < BEATS; b += 4) for (const [k, n, g = 0] of TAUT[act]) d.play(await once(`taut ${n}`, () => soft(plucked(ctx, d.rng, hz(n), 0.62, 0.32), 0.004)), when(b + k, 0.015), line, g + [0, -1.5, -3, -5][(b / 4) % 4]!);
  if (act === 2) {
    const nave = d.place({ gain: -27, pan: -0.2, wet: 0 });
    for (const [b, n] of [[3, "D3"], [3.3, "A3"], [19, "D3"], [19.3, "A3"], [35, "D3"], [35.3, "A3"], [51, "D3"], [51.3, "A3"]] as const) voices(d, nave, hz(n), when(b, 0.05), 10, 0, 0.2);
  }
  const sides = [-0.45, 0.45].map((pan) => d.place({ gain: place.rim, pan, wet: wet + 2 }));
  for (const [i, [b, n, beats, g = 0]] of score.rim.entries()) rim(ctx, sides[i % 2]!, hz(n), when(b, 0.06), beats * BEAT, db(g));
  await d.rest();
  for (const [i, [b, n, g = 0]] of score.drops.entries()) {
    const f = hz(n), at = when(b, 0.12), s = d.synth(d.place({ gain: place.drops + g, pan: [-0.7, 0.55, -0.35, 0.75][i % 4]!, wet: wet + 6 }));
    // It closes over the note from under it, and the note is what is left.
    s.tone({ type: "sine", freq: f * 0.72, to: f, at, dur: 0.05, attack: 0.004, peak: 0.6 });
    s.tone({ type: "sine", freq: f, at: at + 0.035, dur: 0.5, attack: 0.006, peak: 0.8 });
  }
}

/** What a hard fight has over an ordinary one: a soft stroke from far down, on the tune's own beat. */
const STROKES: Readonly<Record<1 | 2 | 3, readonly (readonly [beat: number, gain: number])[]>> = {
  // An oar: long, short.
  1: [[0, 0], [1, -6], [2, -1], [3, -7], [4, 0], [5, -6], [6, -1], [7, -7]],
  // A bell's tongue moving in the current.
  2: [[0, 0], [1.5, -7], [4, -1], [5.5, -8]],
  // Something large, shouldering by.
  3: [[0, 0], [0.75, -7], [3, -2], [4, -1], [4.75, -8], [7, -3]],
};

/** A hull met by the swell: D, falling to its place, and enough of the parts over it that a telephone has something of it too. */
function stroke(d: Desk): AudioBuffer {
  const rate = d.ctx.sampleRate, n = Math.ceil(0.9 * rate), buf = d.ctx.createBuffer(1, n, rate), x = buf.getChannelData(0);
  const parts = [[1, 0.6, 0.16], [2, 0.32, 0.12], [3, 0.2, 0.09], [4, 0.16, 0.07], [5, 0.13, 0.055], [6, 0.08, 0.045]] as const;
  let turned = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    turned += (2 * Math.PI * (hz("D2") + 24 * Math.exp(-t / 0.04))) / rate;
    const v = parts.reduce((sum, [k, amp, fall]) => sum + amp * Math.sin(k * turned) * Math.exp(-t / fall), 0);
    x[i] = Math.sin((Math.PI / 2) * Math.min(1, t / 0.012)) ** 2 * v * Math.min(1, (n - i) / (0.05 * rate));
  }
  return buf;
}

async function pulse(ctx: BaseAudioContext, act: 1 | 2 | 3): Promise<void> {
  const d = new Desk(ctx, 110 + act, PULSE, { gain: 0, room: 1.4, dark: 900, top: 1400 });
  await d.rest();
  const hull = stroke(d), floor = d.place({ gain: -14, wet: -12 });
  for (const [b, g] of STROKES[act]) d.play(hull, b * BEAT + 0.04, floor, g);
}

// ---- The chord --------------------------------------------------------------------------------------------------------

/** The rope for a sound of the table, at the tunes' own rate: a third of the work, and it goes through a low filter. */
function rope(s: Synth, at: number, f: number, seconds: number, peak: number): void {
  const src = s.ctx.createBufferSource(), g = s.ctx.createGain();
  src.buffer = soft(plucked(s.ctx, s.rng, f, seconds, 0.16, RATE), 0.006);
  g.gain.value = peak;
  src.connect(s.filter("lowpass", 1300, 0.5)).connect(g).connect(s.out);
  src.start(at);
}

/** How a fight begins, by act: the tune's first three notes at once, over the same open strings its last chord is on. They end on a step over the D, and the chord a won fight ends with comes down on it (2026-12-24: a splash alone, and then the first plucks, as soft as the chart's). */
const asks = (level: number, seconds: number, dark: number, draw: (d: Synth) => void): AudioSound => fx("effects", 3000, level, 1, (s) => room(s, seconds, dark, -7, (d) => { slosh(d, 0, 1, 420, 1100, 0.7, 7); draw(d); }));

/** One strum over an open D and A, that the lantern's own notes come down on (light.ts): it says which third it is, or neither. */
const chord = (level: number, seconds: number, dark: number, draw: (d: Synth) => void): AudioSound => fx("effects", 3700, level, 1, (s) => room(s, seconds, dark, -6, draw));

export const CHORDS = {
  // A mooring rope struck twice, and the glass over it.
  "fight.1": asks(-2, 1.6, 2400, (d) => {
    for (const [n, at, peak] of [["D2", 0, 0.62], ["A2", 0.06, 0.5], ["D3", 0.12, 0.42], ["D3", 0.5, 0.34], ["A2", 0.86, 0.44], ["D3", 0.92, 0.36]] as const) rope(d, at, hz(n), 1.5, peak);
    for (const [n, at, peak] of [["A4", 0.24, 0.3], ["D5", 0.5, 0.32], ["E5", 0.86, 0.36]] as const) glass(d, at, hz(n), 2, peak);
  }),
  // The bell of the drowned church, and the glass under the water with it.
  "fight.2": asks(-2, 2.4, 1600, (d) => {
    rope(d, 0, hz("D2"), 2, 0.5);
    bell(d, 0.02, hz("D3"), 2.4, 0.3, 5);
    bell(d, 0.9, hz("A2"), 2.1, 0.26, 6);
    for (const [n, at, peak] of [["D5", 0.3, 0.26], ["A4", 0.6, 0.26], ["E5", 0.92, 0.34]] as const) glass(d, at, hz(n), 1.9, peak);
  }),
  // Two notes falling, and the deepest string twice.
  "fight.3": asks(-1.5, 2.6, 1700, (d) => {
    for (const [n, at, peak] of [["D2", 0, 0.7], ["A1", 0.1, 0.5], ["D2", 0.62, 0.4], ["A1", 1, 0.62]] as const) rope(d, at, hz(n), 1.9, peak);
    for (const [n, at, peak] of [["D5", 0.3, 0.32], ["A4", 0.62, 0.3], ["G4", 1, 0.34]] as const) glass(d, at, hz(n), 1.9, peak);
  }),
  "won.1": chord(2.5, 2.2, 2600, (d) => {
    for (const [n, at, peak] of [["D2", 0, 0.6], ["A2", 0.05, 0.5], ["D3", 0.11, 0.42]] as const) rope(d, at, hz(n), 3, peak);
    for (const [n, at, peak] of [["A3", 0.17, 0.4], ["D4", 0.24, 0.42], ["A4", 0.32, 0.26], ["D5", 0.42, 0.2]] as const) glass(d, at, hz(n), 2.6, peak);
    for (const [n, at, peak] of [["D3", 0.02, 0.1], ["A3", 0.1, 0.1], ["D4", 0.18, 0.09]] as const) rim(d.ctx, d.out, hz(n), at, 3.4 - at, peak, 0.12);
    slosh(d, 0.05, 1, 800, 300, 0.12, 5);
  }),
  "won.2": chord(2, 2.6, 1700, (d) => {
    rope(d, 0, hz("D2"), 3, 0.5);
    bell(d, 0.03, hz("D3"), 3, 0.3, 5);
    for (const [n, at, peak] of [["A3", 0.06, 0.34], ["D4", 0.14, 0.4], ["A4", 0.24, 0.24], ["D5", 0.36, 0.14]] as const) rim(d.ctx, d.out, hz(n), at, 3.4 - at, peak, 0.14);
    for (const [n, at, peak] of [["D4", 0.05, 0.26], ["A4", 0.2, 0.2]] as const) glass(d, at, hz(n), 2.2, peak);
    slosh(d, 0, 1.2, 420, 900, 0.14, 7);
  }),
  "won.3": chord(2.5, 3, 1900, (d) => {
    for (const [n, at, peak] of [["D2", 0, 0.7], ["A2", 0.09, 0.42]] as const) rope(d, at, hz(n), 3.2, peak);
    for (const [n, at, peak] of [["D3", 0.05, 0.3], ["A3", 0.12, 0.3], ["D4", 0.3, 0.24]] as const) rim(d.ctx, d.out, hz(n), at, 3.4 - at, peak, 0.14);
    for (const [n, at, peak] of [["D4", 0.18, 0.34], ["A4", 0.36, 0.24], ["D5", 0.6, 0.18]] as const) glass(d, at, hz(n), 2.8, peak);
  }),
} satisfies Record<string, AudioSound>;

type Drawn = Extract<AudioBed, { readonly seconds: number }>;
const round = (act: 1 | 2 | 3, from: number): Drawn => bed(TUNE, (ctx) => tune(ctx, act, from));
const hard = (act: 1 | 2 | 3): Drawn => bed(PULSE, (ctx) => pulse(ctx, act), `tune.${act}`);

export const TUNES = {
  "tune.1": round(1, 0),
  "tune.2": round(2, 0),
  "tune.3": round(3, 0),
  "tune.1.half": round(1, BEATS / 2),
  "tune.2.half": round(2, BEATS / 2),
  "tune.3.half": round(3, BEATS / 2),
  "hard.1": hard(1),
  "hard.2": hard(2),
  "hard.3": hard(3),
};

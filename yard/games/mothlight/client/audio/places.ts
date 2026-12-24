// The tunes of the places between the fights, and of the two ends. One melody goes through all of them, the night ferry's
// (A, D, E and one up): hummed by struck glass on the title, rowed over the chart, a squeezebox's waltz in the shop, a
// lullaby in a cove, and in the dark water only the breath before it. A place is to be known within five seconds, from
// wherever its loop stands, for one comes back to it (2026-12-23: map, shop and end sounded alike):
// so each has a thing that never pauses, the oars, the waltz's three, the cradle, the breath held, the bell.
//
// All but the title and the ends are layers of their act's sea: they go on where they were when one comes back.

import type { AudioBed } from "../../../../packages/shell/src/game.ts";
import { BOW, BOX, THROAT, bow, drum, glasses, human, notes, plays, sing, strings } from "./band.ts";
import type { Line } from "./band.ts";
import { Desk, bellParts, bubble, hz } from "./kit.ts";
import type { Round } from "./kit.ts";
import { bed, voices } from "./sea.ts";
import { creak } from "./things.ts";
import { rim } from "./tune.ts";

type Act = 1 | 2 | 3;
type Drawn = Extract<AudioBed, { readonly seconds: number }>;
/** Every place's round. */
export const LONG: Round = { seconds: 96, tail: 8 };

// ---- The night ferry: the title, by itself on struck glass.

const FERRY_BEAT = 0.78;
export const FERRY: Round = { seconds: FERRY_BEAT * 3 * 42, tail: 7 };

/** The melody, in beats of a slow three. */
const FERRY_TUNE: Line = [
  ["A4", 1], ["D5", 2], ["E5", 1], ["F5", 2], ["E5", 1], ["C5", 1], ["A4", 1], ["G4", 3],
  ["A4", 1], ["D5", 2], ["F5", 1], ["G5", 2], ["A5", 1.5], ["G5", 0.5], ["E5", 1], ["D5", 3],
  ["F5", 2], ["E5", 1], ["D5", 2], ["C5", 1], ["Bb4", 1], ["D5", 1], ["F5", 1], ["E5", 3],
  ["A5", 2], ["G5", 1], ["F5", 1], ["E5", 1], ["D5", 1], ["E5", 2], ["C#5", 1], ["D5", 3],
];
/** The figure alone, further and further off. */
const FERRY_FAR: Line = [[null, 3], ["A5", 1], ["D6", 2], [null, 3], ["A5", 1], ["F#5", 2], [null, 3], ["E5", 1], ["A5", 2], [null, 3], [null, 3], [null, 3], [null, 3]];
/** Under it, a bar each: the bass, and two notes above it. */
const FERRY_CHORDS = [
  ["D3", "A3", "F4"], ["C3", "A3", "F4"], ["A2", "E3", "C4"], ["G2", "D3", "B3"], ["Bb2", "F3", "D4"], ["G2", "F3", "Bb3"], ["A2", "E3", "D4"], ["D3", "F3", "A3"],
  ["F2", "C4", "A3"], ["C3", "G3", "E4"], ["Bb2", "F3", "D4"], ["A2", "E3", "C#4"], ["D3", "A3", "F4"], ["G2", "Bb3", "D4"], ["A2", "G3", "C#4"], ["D2", "A3", "F#4"],
] as const;
const FERRY_REST = [["D3", "A3", "F#4"], ["D3", "B3", "G4"], ["D3", "A3", "F#4"], ["D3", "B3", "G4"], ["D3", "A3", "E4"], ["G2", "B3", "D4"], ["Bb2", "F3", "D4"], ["A2", "G3", "D4"], ["D3", "A3", "E4"], ["A2", "E3", "D4"]] as const;

async function ferry(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 61, FERRY, { gain: -2, room: 4.5, dark: 2600, top: 5200 });
  await d.rest();
  const beat = FERRY_BEAT, bar = 3 * beat;
  const bell = glasses(d, 2.6), harp = strings(d, 2.4, 0.22);
  const tune = d.place({ gain: -7, pan: 0.08, wet: -8 }), under = d.place({ gain: -15, pan: -0.18, wet: -9 }), pad = d.place({ gain: -21, wet: -6 }), low = d.place({ gain: -14, pan: -0.12, wet: -8 });
  // Once round on glass; then the strings have it, an octave down, and the glass comes in on its second half.
  sing(FERRY_TUNE, 0, beat, (n, at) => d.play(bell(n), human(d, at + 0.02), tune));
  plays(d, low, { ...BOW, attack: 0.16, bright: 4 }, notes(FERRY_TUNE, 16 * bar, beat, { by: 0.5 }));
  await d.rest();
  sing(FERRY_TUNE, 16 * bar, beat, (n, at) => at >= 24 * bar && d.play(bell(n), human(d, at + 0.02), tune, -4));
  sing(FERRY_FAR, 32 * bar, beat, (n, at) => d.play(bell(n), human(d, at + 0.02), tune, -6));
  for (const [i, [bass, a, b]] of [...FERRY_CHORDS, ...FERRY_CHORDS, ...FERRY_REST].entries()) {
    if (i % 8 === 7) await d.rest();
    const at = i * bar + 0.02;
    d.play(harp(bass), human(d, at), under, 1);
    d.play(harp(a), human(d, at + beat), under, -4);
    d.play(harp(b), human(d, at + 2 * beat), under, -4);
    if (i >= 8 && i < 16) for (const n of [bass, a, b]) bow(d, pad, hz(n), i * bar, bar, { gain: i < 12 ? -3 : 0, attack: 0.7, bright: 3, release: 0.7 });
  }
}

// ---- The chart: she is rowed. Strings go round and round over the oars, one stroke a bar, and the tune is carried over them.

/** A chord as the strings go through it, from the lowest note up. */
type Chord = readonly [string, string, string, string];
const MODAL: Readonly<Record<string, Chord>> = {
  D: ["D3", "A3", "D4", "E4"], C: ["C3", "G3", "C4", "E4"], G: ["G2", "G3", "B3", "D4"], Am: ["A2", "E3", "A3", "C4"], Em: ["E3", "G3", "B3", "E4"], A: ["A2", "E3", "A3", "E4"],
  // Midnight's: the water has gone black under the same tune.
  Dx: ["D2", "A2", "D3", "E3"], Bb: ["Bb2", "D3", "Bb3", "D4"], Gm: ["G2", "D3", "Bb3", "D4"], As: ["A2", "E3", "A3", "D4"], Cx: ["C3", "G3", "D4", "E4"],
};
type Row = {
  /** How long one stroke of the oars is, s. */
  readonly bar: number;
  /** Which of the chord's notes the strings go through in it, six or twice six. */
  readonly round: readonly (0 | 1 | 2 | 3)[];
  /** The chord of each bar. */
  readonly chords: readonly string[];
  readonly room: number; readonly dark: number; readonly top: number; readonly gain: number;
  /** The oar's water, Hz: how high it starts and ends. */
  readonly oar: readonly [from: number, to: number];
};
const eight = (names: string): string[] => names.split(" ");
const OUT = "D D C G Am G D D", OVER = "C G D Am C G Em A";
/** What the drowned choir sings, twelve seconds a chord, and the rowing goes with it. No F in it, sharp or natural: light.ts says why. */
const HYMN = [["D3", "A3", "D4", "E4"], ["C3", "G3", "C4", "E4"], ["G2", "G3", "B3", "D4"], ["A2", "E3", "A3", "E4"], ["E3", "G3", "B3", "E4"], ["C3", "G3", "C4", "G4"], ["G2", "D3", "B3", "D4"], ["A2", "E3", "A3", "C4"]] as const;
const ROWS: Readonly<Record<Act, Row>> = {
  1: { bar: 2.4, round: [0, 1, 2, 3, 2, 1], chords: eight(`${OUT} ${OUT} ${OVER} ${OUT} ${OUT}`), room: 2.2, dark: 2600, top: 5600, gain: -1.8, oar: [420, 1500] },
  2: { bar: 2.4, round: [0, 2, 3, 1, 3, 2], chords: [], room: 4.4, dark: 1500, top: 3000, gain: -4, oar: [240, 760] },
  3: { bar: 3.2, round: [0, 2, 1, 2, 3, 2, 0, 2, 1, 3, 2, 1], chords: eight("Dx Dx Bb D Gm D As A Cx G Bb A D Cx Bb A Dx Dx Bb D Gm D As A Dx Dx Cx Bb As A"), room: 4.8, dark: 1700, top: 4200, gain: -1.8, oar: [300, 950] },
};
/** The tune over it, six to a bar: out, and over the top. */
const ROWED: Line = [["A4", 2], ["D5", 3], ["E5", 1], ["E5", 2], ["D5", 1], ["A4", 3], ["C5", 2], ["D5", 1], ["E5", 2], ["G5", 1], ["D5", 3], ["B4", 3], ["A4", 2], ["C5", 1], ["E5", 2], ["D5", 1], ["B4", 2], ["A4", 1], ["G4", 3], ["A4", 2], ["D5", 1], ["E5", 2], ["C5", 1], ["D5", 5], [null, 1]];
const ROWED_OVER: Line = [["G5", 3], ["E5", 3], ["D5", 2], ["E5", 1], ["D5", 1], ["B4", 2], ["A4", 3], ["D5", 3], ["E5", 4], [null, 2], ["E5", 1], ["G5", 2], ["A5", 2], ["G5", 1], ["D5", 3], ["B4", 2], ["D5", 1], ["E5", 2], ["D5", 1], ["B4", 2], ["G4", 1], ["A4", 5], [null, 1]];
const MIDNIGHT: Line = [["A3", 3], ["D4", 3], ["C4", 4], ["A3", 2], ["Bb3", 6], ["A3", 5], [null, 1], ["G3", 3], ["Bb3", 3], ["A3", 4], ["D3", 2], ["D4", 2], ["E4", 4], ["A3", 4], [null, 2]];

async function chart(ctx: BaseAudioContext, act: Act): Promise<void> {
  const row = ROWS[act], { bar } = row, eighth = bar / 6;
  const d = new Desk(ctx, 200 + act, LONG, { gain: row.gain, room: row.room, dark: row.dark, top: row.top });
  await d.rest();
  const chords: readonly Chord[] = act === 2 ? HYMN.flatMap((c) => Array.from({ length: 5 }, () => c)) : row.chords.map((c) => MODAL[c]!);
  const rope = strings(d, 1.9, act === 3 ? 0.26 : 0.3), glass = glasses(d, 1.7);
  const round = d.place({ gain: act === 2 ? -7 : -10, pan: -0.14, wet: -12 }), over = d.place({ gain: act === 2 ? -11 : -14, pan: 0.2, wet: -10 }), water = d.place({ gain: [-27, -25, -19][act - 1]!, pan: -0.3, wet: -12 });
  /** The note an octave up. */
  const up = (n: string): string => n.replace(/\d/, (o) => String(Number(o) + 1));
  for (const [i, chord] of chords.entries()) {
    if (i % 5 === 4) await d.rest();
    const at = i * bar + 0.03;
    const n = row.round.length, step = bar / n;
    row.round.forEach((k, j) => {
      const sixth = (6 * j) / n, gain = Number.isInteger(sixth) ? [0, -5, -3, -1.5, -5, -4][sixth]! : -6;
      // Under water the strings are struck glass, and only the oar's own note is still a rope's.
      if (act === 2 && k > 0) d.play(glass(up(chord[k])), human(d, at + j * step, 0.01), j % 2 === 0 ? round : over, gain);
      else d.play(rope(chord[k]), human(d, at + j * step, 0.008), j % 2 === 0 ? round : over, gain + (j % 2 === 0 ? 0 : 3));
    });
    // The oar: in, drawn, and what runs off the blade.
    const s = d.synth(water);
    s.burst({ at: at + 0.05, dur: bar * 0.42, type: "bandpass", freq: row.oar[0], to: row.oar[1], q: 0.8, attack: bar * 0.2, peak: d.between(0.8, 1) });
    if (i % 2 === 1) for (let k = 0; k < 3; k++) bubble(s, at + bar * (0.56 + 0.07 * k) * d.between(0.96, 1.04), d.between(520, 980), 0.16);
    if (i % 4 === 2) creak(s, at + bar * 0.02, 0.4, d.between(84, 98), 0.45);
  }
  await d.rest();
  if (act === 1) {
    // Low, then as it is, then over the top, then only its first notes far off, and both together home.
    const fiddle = d.place({ gain: -11.5, pan: 0.1, wet: -8 }), far = d.place({ gain: -9, pan: 0.34, wet: -3 });
    const bowed = (line: Line, part: number, by: number, gain: number) => plays(d, fiddle, { ...BOW, bright: by < 1 ? 5 : 3.4 }, notes(line, part * 8 * bar + 0.05, eighth, { by, gain, d }));
    bowed(ROWED, 0, 0.5, -5);
    bowed(ROWED, 1, 1, -1);
    await d.rest();
    bowed(ROWED_OVER, 2, 1, -1);
    for (const [k, n] of [[0, "A4"], [2, "D5"], [5, "E5"], [12, "G5"], [15, "E5"], [24, "A4"], [26, "D5"], [29, "E5"], [36, "D5"], [39, "B4"], [42, "A4"]] as const) d.play(glass(n), (3 * 8 * 6 + k) * eighth + 0.03, far);
    bowed(ROWED, 4, 0.5, -6);
    bowed(ROWED, 4, 1, -4);
  } else if (act === 2) {
    // The people singing under them: the surface lies between, lets the low through, and moves.
    const surface = d.filter("lowpass", 700, 0.6), moves = d.wander(12), part = d.seconds / HYMN.length;
    d.curve(surface.frequency, (r) => 560 + 420 * moves(r));
    surface.connect(d.place({ gain: -20, wet: -2 }));
    for (const [i, chord] of HYMN.entries()) {
      await d.rest();
      chord.forEach((n, k) => voices(d, surface, hz(n), i * part + k * 0.35 + 0.2, part * 1.1, [0, -2, -4, -5][k]!, k === 3 ? 0.75 : i % 2 === 0 ? 0.15 : 0.4));
    }
    const sides = [-0.35, 0.35].map((pan) => d.place({ gain: -23, pan, wet: -1 }));
    for (const [i, [n, m]] of ([["A4", "D5"], ["E5", "G5"], ["D5", "B4"], ["C5", "A4"], ["B4", "E5"], ["G5", "E5"], ["D5", "B4"], ["A4", "E5"]] as const).entries()) {
      rim(ctx, sides[0]!, hz(n), i * part + 1.2, 5.4, 1);
      rim(ctx, sides[1]!, hz(m), i * part + 6, 5.6, 0.9);
    }
  } else {
    const cello = d.place({ gain: -14, pan: 0.08, wet: -7 }), stars = d.place({ gain: -9, pan: -0.3, wet: -1 }), horn = d.place({ gain: -13, pan: 0.4, wet: -2 });
    const bowed = (part: number, by: number, gain: number) => plays(d, cello, { ...BOW, bright: 5, attack: 0.24, release: 0.4 }, notes(MIDNIGHT, part * 8 * bar + 0.05, eighth, { by, gain, d }));
    bowed(0, 1, 0);
    for (const [k, n] of [[0, "E5"], [4, "D5"], [12, "D5"], [16, "A4"], [26, "D5"], [30, "E5"], [33, "D5"], [40, "A4"]] as const) d.play(glass(n), (8 * 6 + k) * eighth + 0.03, stars);
    await d.rest();
    bowed(2, 1, -1);
    bowed(2, 2, -6);
    for (const [n, at, dur] of [["A2", 0, 2.4], ["D3", 2.8, 4.4], ["A2", 10, 2.4], ["C3", 12.8, 4]] as const) bow(d, horn, hz(n) * 2, 24 * bar + at, dur, { gain: -3, attack: 0.5, bright: 2.6, release: 0.9 });
  }
}

// ---- The shop: a squeezebox in a small boat, and somebody plucking the time. The ferry's tune, in the sun for once.

const WALTZ = 4 / 7;
const SOLD: Line = [["A4", 1], ["D5", 2], ["E5", 1], ["F#5", 2], ["E5", 1], ["D5", 1], ["B4", 1], ["A4", 3], ["B4", 1], ["D5", 2], ["E5", 1], ["G5", 1], ["F#5", 1], ["F#5", 1], ["E5", 1], ["C#5", 1], ["D5", 3]];
const SOLD_LOW: Line = [["F#4", 1], ["A4", 2], ["A4", 1], ["D5", 2], ["B4", 1], ["B4", 1], ["G4", 1], ["F#4", 3], ["G4", 1], ["B4", 2], ["C#5", 1], ["E5", 1], ["D5", 1], ["D5", 1], ["C#5", 1], ["G4", 1], ["F#4", 3]];
const HAGGLED: Line = [["F#5", 1.5], ["G5", 0.5], ["A5", 1], ["A5", 1], ["F#5", 1], ["D5", 1], ["B5", 2], ["A5", 1], ["G5", 2], ["E5", 1], ["F#5", 1.5], ["G5", 0.5], ["F#5", 1], ["E5", 1], ["D5", 1], ["B4", 1], ["E5", 2], ["F#5", 0.5], ["E5", 0.5], ["A4", 3]];
const HAGGLED_LOW: Line = [["D5", 1.5], ["E5", 0.5], ["F#5", 1], ["F#5", 1], ["D5", 1], ["A4", 1], ["G5", 2], ["D5", 1], ["B4", 2], ["G4", 1], ["D5", 1.5], ["E5", 0.5], ["D5", 1], ["B4", 1], ["B4", 1], ["G4", 1], ["C#5", 2], ["D5", 0.5], ["C#5", 0.5], ["E4", 3]];
/** What the plucked string has to itself while the box draws breath. */
const COUNTED: Line = [["B4", 1], ["D5", 1], ["G5", 1], ["F#5", 2], ["D5", 1], ["C#5", 1], ["E5", 1], ["A5", 1], ["F#5", 3], ["G5", 1], ["E5", 1], ["B4", 1], ["A4", 1], ["D5", 1], ["F#5", 1], ["E5", 2], ["C#5", 1], ["A4", 2], [null, 1]];
/** The bass of a bar, the one of the next, and what is plucked twice after it. */
const PAH: Readonly<Record<string, readonly [string, string, readonly string[]]>> = {
  D: ["D3", "A2", ["A3", "D4", "F#4"]], G: ["G2", "D3", ["B3", "D4", "G4"]], A: ["A2", "E3", ["C#4", "E4", "G4"]], E: ["E3", "B2", ["B3", "E4", "G4"]],
};
const SOLD_BARS = [..."DDGDGAAD"], HAGGLED_BARS = [..."DDGEDGAA"], COUNTED_BARS = [..."GDADEDAA"];
const SHOP = [SOLD_BARS, SOLD_BARS, HAGGLED_BARS, SOLD_BARS, COUNTED_BARS, HAGGLED_BARS, SOLD_BARS];

async function shop(ctx: BaseAudioContext, act: Act): Promise<void> {
  // The same boat in every act; the further out, the darker the water it is heard over.
  const d = new Desk(ctx, 220, LONG, { gain: -0.8, room: [0.9, 1.6, 1.4][act - 1]!, dark: [2800, 1900, 1700][act - 1]!, top: [5600, 4000, 4400][act - 1]! });
  await d.rest();
  const pluck = strings(d, 1.2, 0.2), lute = strings(d, 1.5, 0.5);
  const low = d.place({ gain: -10, pan: -0.2, wet: -14 }), pah = d.place({ gain: -17, pan: -0.28, wet: -13 }), box = d.place({ gain: -9, pan: 0.16, wet: -11 }), second = d.place({ gain: -15, pan: 0.3, wet: -11 }), solo = d.place({ gain: -10, pan: -0.1, wet: -10 });
  for (const [part, bars] of SHOP.entries()) {
    await d.rest();
    bars.forEach((name, i) => {
      const at = (part * 8 + i) * 3 * WALTZ + 0.03, [one, other, three] = PAH[name]!, turn = i > 0 && bars[i - 1] === name;
      d.play(pluck(turn ? other : one), human(d, at, 0.008), low);
      // The second beat leans forward, as in every waltz played by hand; the last bar of a part leaves the third out.
      for (const [beat, gain] of [[0.96, 0], [2, -2.5]] as const) if (beat < 2 || i < 7) three.forEach((n, k) => d.play(pluck(n), human(d, at + beat * WALTZ + k * 0.012, 0.006), pah, gain));
    });
  }
  const played = (line: Line, part: number, to: AudioNode, gain: number) => plays(d, to, BOX, notes(line, part * 24 * WALTZ + 0.05, WALTZ, { gain, held: 0.9, early: 0.012, d }));
  for (const [part, line, under] of [[0, SOLD, null], [1, SOLD, SOLD_LOW], [2, HAGGLED, null], [3, SOLD, SOLD_LOW], [5, HAGGLED, HAGGLED_LOW], [6, SOLD, SOLD_LOW]] as const) {
    await d.rest();
    played(line, part, box, 0);
    if (under !== null) played(under, part, second, 0);
  }
  sing(COUNTED, 4 * 24 * WALTZ + 0.03, WALTZ, (n, at) => d.play(lute(n), human(d, at, 0.01), solo));
  // It draws breath on two long chords meanwhile.
  for (const line of [[["D4", 6], ["C#4", 6], ["B3", 6], ["C#4", 6]], [["G4", 6], ["E4", 6], ["E4", 6], ["G4", 6]]] as const) plays(d, second, BOX, notes(line, 32 * 3 * WALTZ + 0.05, WALTZ, { gain: -7 }));
}

// ---- A cove: a small fire, a cradle rocked, and somebody humming over it.

const COVE_BEAT = 0.8;
const HUMMED: Line = [["A3", 1], ["D4", 2], ["E4", 1], ["F#4", 2], ["E4", 1], ["D4", 1], ["B3", 1], ["A3", 2.6], [null, 0.4], ["B3", 1], ["D4", 2], ["E4", 1], ["G4", 2], ["F#4", 1], ["E4", 2], ["D4", 2.6], [null, 0.4]];
const HUMMED_LOW: Line = [["F#3", 1], ["A3", 2], ["A3", 1], ["D4", 2], ["B3", 1], ["B3", 1], ["G3", 1], ["F#3", 2.6], [null, 0.4], ["F#3", 1], ["B3", 2], ["B3", 1], ["E4", 2], ["D4", 1], ["C#4", 2], ["A3", 2.6], [null, 0.4]];
/** The cradle, a bar each: down and up. */
const CRADLE = [["D3", "A3"], ["D3", "A3"], ["G2", "D3"], ["D3", "A3"], ["B2", "F#3"], ["G2", "D3"], ["A2", "E3"], ["D3", "A3"]] as const;

/** Dry wood in a small fire: its breath, single cracks, and now and then a run of them. */
function fire(d: Desk, gain: number): void {
  const breath = d.ctx.createGain(), w = d.wander(44);
  d.curve(breath.gain, (r) => 0.5 + 0.5 * w(r), 800);
  d.hiss(7).connect(d.filter("bandpass", 260, 0.5)).connect(breath).connect(d.hold(d.place({ gain: gain - 3 })));
  const s = d.synth(d.place({ gain: gain - 8, pan: -0.15, wet: -12 }));
  for (let t = 0.3; t < d.seconds; t += d.between(0.18, 0.95)) {
    s.burst({ at: t, dur: d.between(0.004, 0.016), type: "bandpass", freq: d.between(900, 2900), q: 1.1, attack: 0.0008, peak: d.between(0.15, 0.8) });
    if (d.rng() < 0.08) s.grains({ at: t, span: 0.25, count: 9, dur: [0.003, 0.01], freq: [1100, 3000], q: 1.3, db: [-16, -3], accel: 1.4 });
  }
}

async function cove(ctx: BaseAudioContext, act: Act): Promise<void> {
  const d = new Desk(ctx, 230, LONG, { gain: -2.2, room: [1.2, 2, 1.8][act - 1]!, dark: [2400, 1800, 1600][act - 1]!, top: 5200 });
  await d.rest();
  fire(d, -21);
  await d.rest();
  const bar = 3 * COVE_BEAT, rope = strings(d, 2.6, 0.1), voice = d.place({ gain: -15, pan: 0.06, wet: -11 }), other = d.place({ gain: -19, pan: -0.25, wet: -9 }), cradle = d.place({ gain: -8, pan: -0.1, wet: -11 }), comb = d.place({ gain: -10, pan: 0.32, wet: -8 });
  for (let i = 0; i < 40; i++) {
    const at = i * bar + 0.03, [down, up] = CRADLE[i % 8]!;
    d.play(rope(down), human(d, at, 0.012), cradle);
    d.play(rope(up), human(d, at + 2 * COVE_BEAT, 0.012), cradle, -4);
  }
  await d.rest();
  const hums = (line: Line, verse: number, to: AudioNode, gain: number) => plays(d, to, THROAT, notes(line, verse * 8 * bar + 0.08, COVE_BEAT, { gain, held: 0.97, early: 0.02, d }));
  /** A comb of steel tines, wound up: the same tune, two octaves up. */
  const tines = new Map<string, AudioBuffer>();
  const box = (verse: number, gain: number, from = 0, to = 99): void =>
    sing(HUMMED, verse * 8 * bar + 0.03, COVE_BEAT, (n, at, _dur, i) => {
      if (i < from || i >= to) return;
      let b = tines.get(n);
      if (b === undefined) tines.set(n, (b = d.struck([{ f: hz(n) * 4, decay: 1.5, amp: 0.5 }, { f: hz(n) * 8.01, decay: 0.5, amp: 0.07 }, { f: hz(n) * 2, decay: 0.9, amp: 0.16 }], 1.6, 0.03)));
      d.play(b, human(d, at, 0.012), comb, gain);
    });
  hums(HUMMED, 0, voice, 0);
  hums(HUMMED, 1, voice, 0);
  box(1, -4, 9);
  await d.rest();
  box(2, 0);
  hums(HUMMED, 3, voice, 0);
  hums(HUMMED_LOW, 3, other, 0);
  await d.rest();
  box(4, -2, 0, 8);
  hums(HUMMED, 4, voice, -5);
}

// ---- The dark water: a breath drawn in and not let go. Then a drop, and nothing.

/** What each breath is drawn on: two notes that lean on each other, over one that does not move. */
const BREATHS = [["D4", "A4", "Bb4"], ["D4", "G4", "A4"], ["D4", "Eb4", "A4"], ["D4", "A4", "E5"]] as const;

async function water(ctx: BaseAudioContext, act: Act): Promise<void> {
  const d = new Desk(ctx, 240, LONG, { gain: [-2.5, -3.2, -3.7][act - 1]!, room: [2.4, 3.6, 3.4][act - 1]!, dark: [2600, 1700, 1500][act - 1]!, top: [5600, 3600, 4200][act - 1]! });
  await d.rest();
  const each = 8, drawn = 4.6;
  const air = d.place({ gain: -18, wet: -12 }), glass = [-0.4, 0.4, 0].map((pan) => d.place({ gain: -17, pan, wet: -6 })), low = d.place({ gain: -13, wet: -10 });
  for (let i = 0; i < d.seconds / each; i++) {
    if (i % 3 === 2) await d.rest();
    const at = i * each + 0.1, held = at + drawn;
    // It grows, faster and faster, and stops at once.
    const n = 48, grows = Float32Array.from({ length: n }, (_, k) => (k === n - 1 ? 0 : 0.03 + 0.97 * (k / (n - 2)) ** 2.2) * (k === 0 ? 0 : 1));
    const lungs = (to: AudioNode): GainNode => {
      const g = d.ctx.createGain();
      g.gain.setValueAtTime(0, 0);
      g.gain.setValueCurveAtTime(grows, at, drawn);
      g.connect(to);
      return g;
    };
    BREATHS[i % BREATHS.length]!.forEach((note, k) => {
      const to = lungs(glass[k]!);
      for (const [part, amp] of [[1, 0.8], [2, 0.12], [3, 0.05]] as const) {
        const o = d.ctx.createOscillator(), a = d.ctx.createGain();
        o.frequency.value = hz(note) * part;
        a.gain.value = amp * (k === 0 ? 0.9 : 0.6);
        o.connect(a).connect(to);
        o.start(at);
        o.stop(held + 0.02);
      }
    });
    const f = d.filter("bandpass", 300, 0.9);
    f.frequency.setValueAtTime(260, 0);
    f.frequency.setValueAtTime(260, at);
    f.frequency.exponentialRampToValueAtTime(1300, held);
    d.synth(f).burst({ at, dur: drawn, type: "lowpass", freq: 3000, q: 0.5, attack: drawn - 0.02, peak: 1 });
    f.connect(lungs(air));
    bow(d, lungs(low), hz("D2"), at, drawn, { gain: -4, attack: 0.3, bright: 7, release: 0.05 });
    // What is near enough to touch, in the quiet: a drop, a rope that takes the strain, a plank.
    const s = d.synth(d.place({ gain: -17, pan: d.between(-0.6, 0.6), wet: -4 })), t = held + d.between(0.7, 1.1);
    if (i % 4 === 3) creak(s, t, d.between(0.6, 0.85), d.between(76, 96), 0.9);
    else {
      const p = d.between(620, 940);
      for (const [after, peak] of i % 2 === 0 ? ([[0, 1], [d.between(0.8, 1.3), 0.45]] as const) : ([[0, 1]] as const)) {
        s.tone({ type: "sine", freq: p, to: p * 1.9, at: t + after, dur: 0.075, attack: 0.004, peak });
        s.tone({ type: "sine", freq: p * 0.52, to: p * 0.8, at: t + after + 0.01, dur: 0.05, attack: 0.004, peak: 0.35 * peak });
      }
    }
  }
}

// ---- A run lost: one bow, alone, on the ferry's tune going down, a bell that counts, and the tune never finished.

const LOST_BEAT = 1.2;
const SINKS: Line = [["A3", 1], ["D4", 2], ["C4", 1], ["A3", 2], ["Bb3", 1], ["A3", 1], ["G3", 1], ["F3", 3], ["E3", 1], ["G3", 2], ["F3", 1], ["E3", 1], ["C#3", 1], ["D3", 4], [null, 2]];

async function lost(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 250, LONG, { gain: -5.8, room: 5, dark: 1800, top: 4400 });
  await d.rest();
  const cello = d.place({ gain: -9, pan: -0.06, wet: -6 }), floor = d.place({ gain: -21, wet: -7 }), tower = d.place({ gain: -8, pan: 0.3, wet: -2 }), glass = glasses(d, 3.4), far = d.place({ gain: -8, pan: 0.2, wet: -1 });
  const bell = d.struck(bellParts(hz("D3"), 6, 2.4), 6.4);
  for (let i = 0; i < 8; i++) d.play(bell, i * 10 * LOST_BEAT + 0.05, tower, i % 2 === 0 ? 0 : -3);
  const alone = (from: number, by: number, gain: number) => plays(d, cello, { ...BOW, bright: 5, attack: 0.26, release: 0.5 }, notes(SINKS, from * LOST_BEAT + 0.1, LOST_BEAT, { by, gain, held: 0.97, early: 0.03, d }));
  alone(0, 1, 0);
  await d.rest();
  alone(40, 1, -1);
  // Twice somebody else begins it, and stops.
  for (const [beat, n] of [[27, "A4"], [28, "D5"], [30, "E5"], [67, "A4"], [68, "D5"], [70, "E5"], [71, "F5"]] as const) d.play(glass(n), beat * LOST_BEAT + 0.1, far, beat > 60 ? -3 : 0);
  for (const [i, n] of ["D2", "D2", "Bb1", "A1", "D2", "D2", "Bb1", "A1"].entries()) bow(d, floor, hz(n) * 2, i * 10 * LOST_BEAT + 0.1, 9.6 * LOST_BEAT, { gain: -4, attack: 1.6, bright: 2.4, release: 1.6 });
}

// ---- A run won: all of them, and three bells for three beacons.

const HOME_BEAT = 2 / 3;
/** Under it, a bar each. */
const HOME_BARS = [..."DDGDGAAD"], HOME_OVER = [..."DDGEDGAA"];
const HOME: Readonly<Record<string, readonly [string, string, string, string]>> = { D: ["D3", "A3", "D4", "F#4"], G: ["G2", "G3", "B3", "D4"], A: ["A2", "A3", "C#4", "E4"], E: ["E3", "G3", "B3", "E4"] };

async function home(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 260, LONG, { gain: -5, room: 3, dark: 2800, top: 6000 });
  await d.rest();
  const bar = 3 * HOME_BEAT, harp = strings(d, 1.8, 0.34), bells = d.place({ gain: -17, pan: 0.36, wet: -5 }), hall = d.place({ gain: -21, wet: -6 }), under = d.place({ gain: -12, pan: -0.24, wet: -11 }), high = d.place({ gain: -10, pan: 0.08, wet: -8 }), box = d.place({ gain: -15, pan: -0.2, wet: -10 }), glass = glasses(d, 2), top = d.place({ gain: -14, pan: 0.2, wet: -7 });
  const three = ["A5", "F#5", "D5"].map((n) => d.struck(bellParts(hz(n), 2.6, 0.5), 2.8)), foot = drum(d, 96, 58, 0.7, 0.3);
  const parts = [HOME_BARS, HOME_BARS, HOME_OVER, HOME_BARS, HOME_OVER, HOME_BARS];
  for (const [part, bars] of parts.entries()) {
    await d.rest();
    bars.forEach((name, i) => {
      const at = (part * 8 + i) * bar + 0.03, chord = HOME[name]!;
      [0, 1, 2, 3, 2, 1].forEach((k, j) => d.play(harp(chord[k]!), human(d, at + (j * HOME_BEAT) / 2, 0.008), under, [0, -4, -3, -2, -4, -5][j]!));
      if (part > 0) d.play(foot, at, under, -4);
      // One for each beacon, down the chord, and then a bar to ring.
      if (i % 2 === 0) three.forEach((b, k) => d.play(b, human(d, at + k * HOME_BEAT, 0.008), bells, part === 0 ? -4 : 0));
    });
  }
  for (const k of [0, 1, 2, 3]) plays(d, hall, { ...BOW, bright: 3.6, attack: 0.3, release: 0.4 }, parts.slice(1).flat().map((name, i) => ({ f: hz(HOME[name]![k]!), at: (8 + i) * bar + 0.05, dur: bar * 0.98, gain: -1 })));
  const strung = (line: Line, part: number, by: number, gain: number) => plays(d, high, { ...BOW, bright: by < 1 ? 6 : 4, attack: 0.09, release: 0.2 }, notes(line, part * 8 * bar + 0.05, HOME_BEAT, { by, gain }));
  const boxed = (line: Line, part: number) => plays(d, box, BOX, notes(line, part * 8 * bar + 0.05, HOME_BEAT, { held: 0.9, d }));
  const rung = (line: Line, part: number) => sing(line, part * 8 * bar + 0.03, HOME_BEAT, (n, at) => d.play(glass(n), human(d, at), top));
  for (const [part, line, low] of [[0, SOLD, null], [1, SOLD, null], [2, HAGGLED, HAGGLED_LOW], [3, SOLD, SOLD_LOW], [4, HAGGLED, HAGGLED_LOW], [5, SOLD, SOLD_LOW]] as const) {
    await d.rest();
    strung(line, part, part === 0 ? 0.5 : 1, part === 0 ? 1 : -2);
    if (part > 1) strung(line, part, 0.5, -4);
    if (low !== null) boxed(low, part);
    if (part % 2 === 1) rung(line, part);
  }
}

const drawn = (round: Round, draw: (ctx: BaseAudioContext) => Promise<void>, over?: Act): Drawn => bed(round, draw, over === undefined ? undefined : `sea.${over}`);
/** A place's tune in each act. */
const acts = <N extends string>(name: N, draw: (ctx: BaseAudioContext, act: Act) => Promise<void>) =>
  Object.fromEntries(([1, 2, 3] as const).map((act) => [`${name}.${act}`, drawn(LONG, (ctx) => draw(ctx, act), act)])) as Record<`${N}.${Act}`, Drawn>;

export const SONGS = {
  ferry: drawn(FERRY, ferry),
  ...acts("chart", chart),
  ...acts("shop", shop),
  ...acts("cove", cove),
  ...acts("water", water),
  lost: drawn(LONG, lost),
  home: drawn(LONG, home),
};

// What each foe has to say before he strikes, how each falls, and what becomes of the train: client/heard.ts says who has
// which. A voice begins with the light on him and his blow falls `SPEAKS_MS` into it, so the ear has him by his kind before
// the hand has him by his picture; what is left of it goes on, softer, behind the blow.
//
// A beast's or a man's is a throat: a buzz of a pitch that moves, through two or three hollows of a size (`throat`). A
// large one has low hollows, a small one high ones, and a growl is the buzz let go and taken again forty times a second.

import type { Patch } from "../../../packages/shell/src/audio/patches.ts";
import { fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { pressed } from "./blows.ts";
import { BAR, along, iron, knock, push, struck, wavering } from "./patches.ts";
import { BEAT } from "./roll.ts";

/** How far into a foe's voice his blow falls, ms: long enough to be known by, and to turn to. */
export const SPEAKS_MS = 240;

type Points = readonly (readonly [t: number, v: number])[];
type Hollow = readonly [freq: number, q: number, peak: number];

type Throat = {
  readonly at: number;
  /** Its pitch, Hz, and how loud, over time from `at`: both over the same span. */
  readonly pitch: Points;
  readonly loud: Points;
  readonly hollows: readonly Hollow[];
  /** How wide the mouth stands over time, as a factor on its hollows. */
  readonly mouth?: Points;
  /** How much breath there is in it, 0 to 1. */
  readonly breath?: number;
  /** How often a second it lets go, and how far. */
  readonly growl?: readonly [hz: number, depth: number];
  readonly buzz?: OscillatorType;
};

function throat(s: Synth, o: Throat): void {
  const { ctx } = s;
  const shift = (points: Points, k = 1): Points => points.map(([t, v]) => [o.at + t, v * k] as const);
  const end = o.at + o.pitch.at(-1)![0];
  const into = ctx.createGain();
  const osc = ctx.createOscillator();
  osc.type = o.buzz ?? "sawtooth";
  const off = s.vary(1, 0.04);
  along(osc.frequency, shift(o.pitch, off));
  osc.start(o.at);
  osc.stop(end);
  osc.connect(into);
  if ((o.breath ?? 0) > 0) {
    const g = ctx.createGain();
    g.gain.value = o.breath!;
    s.noise(o.at, end - o.at).connect(g).connect(into);
  }
  const loud = ctx.createGain();
  along(loud.gain, shift(o.loud));
  let from: AudioNode = into;
  if (o.growl !== undefined) {
    const [hz, depth] = o.growl;
    const g = ctx.createGain();
    g.gain.value = 1 - depth / 2;
    const lfo = ctx.createOscillator();
    lfo.type = "triangle";
    lfo.frequency.value = s.vary(hz, 0.08);
    const much = ctx.createGain();
    much.gain.value = depth / 2;
    lfo.connect(much).connect(g.gain);
    lfo.start(0);
    lfo.stop(end);
    into.connect(g);
    from = g;
  }
  for (const [freq, q, peak] of o.hollows) {
    const f = s.filter("bandpass", freq, q);
    if (o.mouth !== undefined) along(f.frequency, shift(o.mouth, freq));
    const g = ctx.createGain();
    g.gain.value = peak;
    from.connect(f).connect(g).connect(loud);
  }
  s.chain(loud);
}

const DOG: readonly Hollow[] = [[760, 3, 1], [1500, 4, 0.8], [2900, 4, 0.3]];
const BEAST: readonly Hollow[] = [[310, 2.6, 1], [640, 3, 0.9], [1250, 4, 0.4]];
const MAN: readonly Hollow[] = [[560, 4, 1], [1050, 6, 0.7], [2500, 7, 0.25]];
const HORSE: readonly Hollow[] = [[880, 2.4, 0.9], [1750, 3, 1], [3100, 4, 0.5]];

/** One bark. */
const bark = (s: Synth, at: number, k: number, peak: number): void =>
  throat(s, { at, pitch: [[0, 300 * k], [0.03, 520 * k], [0.13, 240 * k]], loud: [[0, 0], [0.012, peak], [0.07, 0.7 * peak], [0.13, 0]], hollows: DOG, mouth: [[0, 0.7], [0.04, 1.15], [0.13, 0.75]], breath: 0.5, growl: [58, 0.6] });

/** Hooves on ballast: `beats` their times from `at`. */
function hooves(s: Synth, at: number, beats: readonly number[], peak: number, f = 235): void {
  beats.forEach((t, i) => {
    const on = s.vary(at + t, 0.02);
    push(s, on, 175, 92, 0.05, 0.6 * peak);
    s.modal(on, [{ f: s.vary(f * (i % 2 === 0 ? 1.15 : 1) * 1.6, 0.05), decay: 0.035, amp: 0.55 * peak }]);
    s.burst({ at: on, dur: 0.018, type: "bandpass", freq: s.vary(1250, 0.15), q: 1, attack: 0.001, peak: 0.6 * peak });
  });
}

/** One beat of an engine's exhaust. */
function chuff(s: Synth, at: number, dur: number, peak: number, dark = 1): void {
  s.chain(s.noise(at, dur + 0.02), s.filter("bandpass", 620 * dark, 0.8, { to: 280 * dark, at, until: at + dur }), s.env(at, 0.008, dur, 1.6 * peak));
  push(s, at, 122, 62, 0.1, 0.4 * peak);
}

/** A steam whistle of another line: `pipes` blown together, over `loud`. */
function hoot(s: Synth, at: number, pipes: readonly number[], bend: Points, loud: Points, air: number): void {
  const end = loud.at(-1)![0];
  for (const f of pipes) throat(s, { at, pitch: bend.map(([t, v]) => [t, f * v]), loud, hollows: [[f, 1.2, 0.5], [f * 2, 2, 0.5], [f * 3, 3, 0.16]], buzz: "triangle" });
  s.chain(s.noise(at, end), s.filter("bandpass", 2600, 0.7), s.swell(at, 0.03, end * 0.5, end * 0.4, air));
}

/** Cogs, one after another. */
const cogs = (s: Synth, at: number, span: number, n: number, f: number, peak: number): void => {
  for (let i = 0; i < n; i++) {
    const on = at + (span * i) / n;
    knock(s, on, 2100, 0.4 * peak, 0.006);
    struck(s, { at: on, f: s.vary(f * (i % 2 === 0 ? 1 : 1.12), 0.02), peak: 0.5 * peak, ring: 0.03, modes: BAR });
  }
};

/** A man of theirs: small, and not a nice one. */
const says = (s: Synth, points: { readonly pitch: Points; readonly loud: Points; readonly mouth: Points }, k = 1): void => throat(s, { at: 0, ...points, pitch: points.pitch.map(([t, v]) => [t, v * k]), hollows: MAN, breath: 0.18, growl: [34, 0.35] });

export const VOICES = {
  // Beasts. A cattle dog: twice, short.
  "voice.dog": fx(420, -4, (s) => {
    bark(s, 0, s.vary(1, 0.06), 0.8);
    bark(s, s.between(0.17, 0.185), s.vary(1.08, 0.06), 1);
  }),
  // A hound of the Devil's: it is a howl, and the blow comes out of the top of it.
  "voice.hound": fx(1050, -7, (s) => throat(s, { at: 0, pitch: [[0, 210], [0.16, 345], [0.3, 440], [0.62, 425], [1, 260]], loud: [[0, 0], [0.05, 0.7], [0.24, 1], [0.4, 0.45], [1, 0]], hollows: [[430, 3, 1], [900, 4, 0.7], [2200, 5, 0.12]], mouth: [[0, 0.8], [0.3, 1.05], [1, 0.85]], breath: 0.12 })),
  // A coyote: three yips up, and a laugh in them.
  "voice.coyote": fx(560, -8.5, (s) => {
    [0, 0.115, 0.215].forEach((at, i) => throat(s, { at, pitch: [[0, 620 + 90 * i], [0.03, 980 + 120 * i], [0.095, 700]], loud: [[0, 0], [0.01, 0.8 + 0.1 * i], [0.05, 0.7], [0.095, 0]], hollows: [[1150, 3, 1], [2300, 4, 0.6]], breath: 0.25 }));
    throat(s, { at: 0.32, pitch: [[0, 860], [0.08, 1050], [0.22, 620]], loud: [[0, 0], [0.03, 0.5], [0.22, 0]], hollows: [[1150, 3, 1], [2300, 4, 0.5]], breath: 0.25 });
  }),
  // A bull on his hind legs: a snort through both holes of his nose, and a bellow behind it. (Regression, measured on film,
  // 2026-12-23: he bellowed loudest under his own club, and at Fast, where half his snort is gone, only there.)
  "voice.bull": fx(700, -3, (s) => {
    s.chain(s.noise(0, 0.11), s.filter("bandpass", 540, 1.1, { to: 1150, at: 0, until: 0.1 }), s.swell(0, 0.02, 0.03, 0.06, 1.3));
    throat(s, { at: 0.075, pitch: [[0, 92], [0.07, 138], [0.35, 116], [0.6, 82]], loud: [[0, 0], [0.045, 1], [0.12, 0.9], [0.18, 0.42], [0.32, 0.26], [0.6, 0]], hollows: BEAST, mouth: [[0, 0.75], [0.12, 1.2], [0.6, 0.8]], breath: 0.3, growl: [27, 0.65] });
  }),
  // A great ram: his foot, and a blare.
  "voice.ram": fx(620, -4, (s) => {
    hooves(s, 0, [0, 0.07], 0.9, 210);
    throat(s, { at: 0.08, pitch: [[0, 190], [0.06, 236], [0.45, 185]], loud: [[0, 0], [0.04, 1], [0.16, 0.8], [0.45, 0]], hollows: [[620, 3, 1], [1450, 4, 0.8], [2500, 5, 0.3]], breath: 0.25, growl: [13, 0.85] });
  }),
  // A rider: the horse says it, and its feet.
  "voice.horse": fx(760, -5, (s) => {
    throat(s, { at: 0, pitch: [[0, 620], [0.07, 1020], [0.24, 860], [0.6, 380]], loud: [[0, 0], [0.03, 0.9], [0.2, 0.7], [0.32, 0.35], [0.6, 0]], hollows: HORSE, breath: 0.35, growl: [15, 0.75] });
    hooves(s, 0.03, [0, 0.085, 0.17, 0.33, 0.41, 0.5], 0.5);
  }),
  // A rider who would not wake anybody: hooves in four pillows, and the horse breathes out.
  "voice.hush": fx(620, -8, (s) => {
    for (const at of [0, 0.09, 0.18, 0.36, 0.45]) s.burst({ at: s.vary(at, 0.03), dur: 0.06, type: "lowpass", freq: 620, q: 0.8, attack: 0.008, peak: 1 });
    s.chain(s.noise(0.02, 0.5), s.filter("bandpass", 760, 0.9, { to: 420, at: 0.02, until: 0.5 }), s.swell(0.02, 0.12, 0.06, 0.28, 0.5));
  }),
  // Cows, asleep and walking.
  "voice.herd": fx(1000, -5, (s) => {
    hooves(s, 0, [0, 0.06, 0.13, 0.19, 0.27, 0.36, 0.44], 0.6, 190);
    for (const [at, k] of [[0.02, 1], [0.12, 0.84]] as const) throat(s, { at, pitch: [[0, 104 * k], [0.2, 152 * k], [0.5, 138 * k], [0.85, 90 * k]], loud: [[0, 0], [0.14, 0.7], [0.4, 0.5], [0.85, 0]], hollows: BEAST, mouth: [[0, 0.6], [0.25, 1.05], [0.85, 0.7]], breath: 0.1 });
  }, 2),
  // A vulture: a rasp, and the wings.
  "voice.bird": fx(640, -5, (s) => {
    throat(s, { at: 0, pitch: [[0, 520], [0.05, 760], [0.21, 540]], loud: [[0, 0], [0.015, 1], [0.12, 0.7], [0.21, 0]], hollows: [[1500, 3, 1], [2700, 4, 0.9]], breath: 1, growl: [43, 0.9] });
    for (const at of [0.06, 0.24, 0.42]) s.burst({ at: s.vary(at, 0.05), dur: 0.12, type: "bandpass", freq: 520, to: 260, q: 0.8, attack: 0.04, peak: 0.9 });
  }),
  // A beaver of the gang with a saw: out, and in.
  "voice.saw": fx(560, -5, (s) => {
    for (const [at, from, to] of [[0, 1500, 2300], [0.13, 2300, 1400], [0.27, 1500, 2300]] as const) {
      const teeth = wavering(s, at, 0.13, 0, 90, 0);
      const lfo = s.osc("square", s.vary(92, 0.04), at, 0.13);
      const much = s.ctx.createGain();
      much.gain.value = 0.5;
      teeth.gain.value = 0.5;
      lfo.connect(much).connect(teeth.gain);
      s.noise(at, 0.13).connect(s.filter("bandpass", from, 2.2, { to, at, until: at + 0.12 })).connect(teeth);
      s.chain(teeth, s.swell(at, 0.025, 0.06, 0.04, at > 0.2 ? 0.5 : 1));
    }
  }),

  // Men, or nearly. He puts his shoulder in it.
  "voice.man": fx(400, -6, (s) => says(s, { pitch: [[0, 128], [0.12, 190], [0.2, 176], [0.37, 104]], loud: [[0, 0], [0.04, 0.6], [0.17, 1], [0.25, 0.5], [0.37, 0]], mouth: [[0, 0.7], [0.18, 1.25], [0.37, 0.8]] })),
  // One who would rather it were in writing: a cough.
  "voice.clerk": fx(380, -6, (s) => {
    for (const [at, k] of [[0, 0.7], [0.115, 1]] as const) throat(s, { at, pitch: [[0, 215], [0.08, 150]], loud: [[0, 0], [0.006, k], [0.03, 0.5 * k], [0.08, 0]], hollows: [[690, 4, 1], [1500, 5, 0.7], [2900, 6, 0.3]], breath: 0.8 });
    s.burst({ at: 0.22, dur: 0.12, type: "bandpass", freq: 2300, to: 3300, q: 0.8, attack: 0.05, peak: 0.2 });
  }),
  // A clown: his horn, twice.
  "voice.clown": fx(430, -8, (s) => {
    for (const [at, k] of [[0, 1], [0.15, 0.84]] as const) throat(s, { at, pitch: [[0, 300 * k], [0.02, 372 * k], [0.11, 340 * k]], loud: [[0, 0], [0.01, 1], [0.08, 0.8], [0.11, 0]], hollows: [[720, 4, 1], [1480, 5, 0.9], [2600, 5, 0.3]], buzz: "square" });
  }),
  // The Ice Car: a breath with the winter in it.
  "voice.cold": fx(900, -6, (s) => {
    for (const [f, q] of [[640, 7], [1290, 10], [2350, 9]] as const) s.chain(s.noise(0, 0.85), s.filter("bandpass", f, q, { to: f * 1.35, at: 0, until: 0.3 }), s.swell(0, 0.18, 0.08, 0.55, 2.4));
    s.grains({ at: 0.16, span: 0.3, count: 7, dur: [0.01, 0.03], freq: [3200, 5600], q: 18, db: [-14, -6] });
  }),
  // The Devil says nothing: somebody breathes in, and that is all there is (client/heard.ts takes the rest away).
  "voice.devil": fx(560, -13, (s) => {
    s.chain(s.noise(0, 0.5), s.filter("bandpass", 420, 2.2, { to: 980, at: 0, until: 0.42 }), s.swell(0, 0.36, 0.02, 0.06, 1));
    push(s, 0, 62, 58, 0.4, 0.5);
  }),

  // Engines. A rival's: his whistle, low and off, and a beat of steam.
  "voice.engine": fx(900, -5.5, (s) => {
    chuff(s, 0, 0.16, 0.9);
    hoot(s, 0.02, [196, 233.1, 277.2], [[0, 0.94], [0.08, 1], [0.5, 1], [0.75, 0.93]], [[0, 0], [0.04, 0.8], [0.22, 0.85], [0.42, 0.4], [0.75, 0]], 0.25);
    chuff(s, 0.22, 0.2, 0.6);
    chuff(s, 0.44, 0.2, 0.35);
  }),
  // The milk's: a churn, higher and in a hurry.
  "voice.milk": fx(760, -6.5, (s) => {
    chuff(s, 0, 0.1, 0.7, 1.3);
    hoot(s, 0.02, [392, 494, 587], [[0, 0.95], [0.05, 1], [0.6, 0.97]], [[0, 0], [0.03, 0.8], [0.2, 0.8], [0.34, 0.35], [0.6, 0]], 0.3);
    for (const at of [0.11, 0.2, 0.3]) chuff(s, at, 0.1, 0.5, 1.3);
    s.modal(0.13, [{ f: s.vary(912, 0.02), decay: 0.18, amp: 0.2 }, { f: s.vary(1390, 0.02), decay: 0.12, amp: 0.14 }]);
  }),
  // A crane: the pawl on its wheel, and the chain let out.
  "voice.crane": fx(620, -5, (s) => {
    cogs(s, 0, 0.23, 5, 640, 1);
    s.grains({ at: 0.03, span: 0.34, count: 20, dur: [0.008, 0.02], freq: [1500, 3000], q: 7, db: [-15, -7] });
    s.chain(s.osc("sawtooth", s.vary(148, 0.04), 0, 0.42, 205), s.filter("bandpass", 900, 6, { to: 1500, at: 0, until: 0.4 }), s.swell(0, 0.08, 0.14, 0.2, 0.55));
  }),
  // A machine of the works: it winds itself up on a rack of cogs, and lets go.
  "voice.machine": fx(560, -5, (s) => {
    for (let i = 0, at = 0; i < 7; i++, at += 0.052 - 0.0042 * i) struck(s, { at, f: 520 * 1.07 ** i, peak: 0.55, ring: 0.028, modes: BAR, dull: 0.9 });
    s.chain(s.noise(0, 0.5), s.filter("bandpass", 1900, 0.8, { to: 3400, at: 0, until: 0.24 }), s.swell(0, 0.22, 0, 0.26, 0.4));
    chuff(s, 0.24, 0.22, 0.6);
  }),
  // The small one off the end of the line: a rubber horn, and an engine that will not.
  "voice.motor": fx(420, -5, (s) => {
    throat(s, { at: 0, pitch: [[0, 210], [0.02, 262], [0.12, 236]], loud: [[0, 0], [0.012, 1], [0.08, 0.7], [0.12, 0]], hollows: [[560, 4, 1], [1150, 5, 0.7]], buzz: "square" });
    for (let i = 0; i < 6; i++) s.burst({ at: s.vary(0.13 + 0.042 * i, 0.03), dur: 0.026, type: "bandpass", freq: s.between(420, 700), q: 1, attack: 0.001, peak: 0.8 });
  }),
  // The ladle: it tips, and what is in it runs.
  "voice.ladle": fx(800, -5, (s) => {
    s.chain(s.osc("sawtooth", s.vary(118, 0.04), 0, 0.26, 158), s.filter("bandpass", 1100, 8, { to: 760, at: 0, until: 0.25 }), s.swell(0, 0.05, 0.1, 0.1, 0.8));
    const pour = wavering(s, 0.1, 0.66, 1, 22, 0.8);
    s.noise(0.1, 0.66).connect(s.filter("bandpass", 900, 0.7, { to: 520, at: 0.1, until: 0.7 })).connect(pour);
    s.chain(pour, s.swell(0.1, 0.13, 0.12, 0.4, 0.9));
  }),
  // The band. The tuba: two notes, and not good ones.
  "voice.tuba": fx(620, -3, (s) => {
    throat(s, { at: 0, pitch: [[0, 84], [0.02, 87.3], [0.12, 87.3]], loud: [[0, 0], [0.02, 1], [0.09, 0.8], [0.12, 0]], hollows: [[270, 1.6, 1], [560, 2.4, 0.9], [1050, 3, 0.4]] });
    throat(s, { at: 0.135, pitch: [[0, 62], [0.03, 65.4], [0.4, 63]], loud: [[0, 0], [0.03, 1], [0.16, 0.7], [0.4, 0]], hollows: [[250, 1.6, 1], [520, 2.4, 0.9], [980, 3, 0.4]], growl: [24, 0.35] });
  }),
  // The drum: a roll that comes to its point.
  "voice.drum": fx(520, -4, (s) => {
    const p = pressed(s, 1);
    for (let i = 0; i < 8; i++) {
      const at = i === 0 ? 0 : s.vary(0.03 * i, 0.03);
      push(p, at, 190, 118, 0.05, 0.28 + 0.07 * i);
      s.burst({ at, dur: 0.03, type: "bandpass", freq: 900, q: 0.8, attack: 0.001, peak: 0.16 + 0.05 * i });
    }
  }),
  // The turntable is a gramophone: its spring, its needle, its horn.
  "voice.horn": fx(820, -5, (s) => {
    s.chain(s.noise(0, 0.75), s.filter("bandpass", 2600, 1.4), s.swell(0, 0.02, 0.4, 0.3, 0.16));
    for (const at of [0.03, 0.11, 0.2]) knock(s, s.vary(at, 0.1), 3000, 0.4, 0.004);
    for (const f of [277.2, 349.2]) throat(s, { at: 0.03, pitch: [[0, f * 0.55], [0.17, f], [0.42, f * 1.02], [0.72, f * 0.62]], loud: [[0, 0], [0.12, 0.7], [0.3, 0.55], [0.72, 0]], hollows: [[820, 4, 1], [1500, 5, 0.8]] });
  }),
  // Wire run off its reel, singing.
  "voice.wire": fx(620, -6, (s) => {
    cogs(s, 0, 0.2, 6, 820, 0.7);
    for (const f of [1460, 2210]) s.chain(s.osc("sawtooth", s.vary(f * 0.7, 0.02), 0.02, 0.5, f), s.filter("bandpass", f * 0.85, 12, { to: f, at: 0.02, until: 0.24 }), s.swell(0.02, 0.18, 0.04, 0.26, 0.5));
  }),
} as const satisfies Readonly<Record<string, Patch>>;
export type Voice = keyof typeof VOICES;

// ---- how each falls ---------------------------------------------------------------------------------------------------

/** Someone rolling off the ballast, `n` times over, each softer and further behind. */
function rolls(s: Synth, at: number, n: number, every: number, f: number, peak: number): void {
  for (let i = 0; i < n; i++) {
    const on = s.vary(at + every * i * (1 + 0.12 * i), 0.03);
    const k = peak * 0.72 ** i;
    push(s, on, f, f * 0.5, 0.09, 0.9 * k);
    s.burst({ at: on, dur: 0.06, type: "lowpass", freq: 1100, to: 500, q: 0.8, attack: 0.002, peak: 0.8 * k });
    s.grains({ at: on + 0.01, span: 0.09, count: 5, dur: [0.006, 0.02], freq: [1400, 3400], q: 2, db: [-20 - 3 * i, -11 - 3 * i] });
  }
}

/** What each cries as it goes over, before the ground has it: the same whether the train leaves it behind or stops beside it. */
const CRIES = {
  dog: (s: Synth): void => throat(s, { at: 0, pitch: [[0, 640], [0.05, 1080], [0.3, 460]], loud: [[0, 0], [0.012, 1], [0.12, 0.6], [0.3, 0]], hollows: DOG, breath: 0.2 }),
  beast: (s: Synth): void => throat(s, { at: 0, pitch: [[0, 210], [0.08, 176], [0.6, 66]], loud: [[0, 0], [0.04, 1], [0.24, 0.6], [0.6, 0]], hollows: BEAST, mouth: [[0, 1.2], [0.6, 0.7]], breath: 0.4, growl: [22, 0.5] }),
  horse: (s: Synth): void => {
    throat(s, { at: 0, pitch: [[0, 700], [0.09, 1240], [0.3, 980], [0.62, 420]], loud: [[0, 0], [0.03, 1], [0.24, 0.7], [0.62, 0]], hollows: HORSE, breath: 0.4, growl: [17, 0.6] });
    hooves(s, 0.12, [0, 0.05, 0.13, 0.17], 0.7);
  },
  man: (s: Synth): void => throat(s, { at: 0, pitch: [[0, 190], [0.05, 265], [0.45, 118]], loud: [[0, 0], [0.02, 1], [0.16, 0.7], [0.45, 0]], hollows: MAN, mouth: [[0, 1.2], [0.45, 0.75]], breath: 0.25 }),
  bird: (s: Synth): void => {
    throat(s, { at: 0, pitch: [[0, 760], [0.04, 980], [0.22, 520]], loud: [[0, 0], [0.012, 1], [0.1, 0.6], [0.22, 0]], hollows: [[1500, 3, 1], [2700, 4, 0.9]], breath: 1, growl: [47, 0.9] });
    for (let i = 0, at = 0.1; i < 6; at += 0.085 + 0.02 * i, i++) s.burst({ at, dur: 0.1, type: "bandpass", freq: 640, to: 300, q: 0.8, attack: 0.03, peak: 0.9 * 0.78 ** i });
  },
  /** `p`: what it goes through (`pressed`). */
  machine: (s: Synth, p: Synth): void => {
    knock(p, 0, 1300, 1, 0.02);
    struck(p, { at: 0, f: 330, peak: 0.7, ring: 0.26, dull: 0.8 });
    s.chain(s.osc("sawtooth", 1500, 0.03, 0.4, 260), s.filter("bandpass", 1900, 5, { to: 620, at: 0.03, until: 0.43 }), s.env(0.03, 0.004, 0.4, 0.55));
  },
} as const;

export const FALLS = {
  // Left behind: he goes off to the rear, and the train does not stop. A small beast: it cries out once.
  "falls.dog": fx(900, -4, (s) => {
    CRIES.dog(s);
    rolls(s, 0.2, 4, 0.13, 170, 0.8);
  }, 2),
  // A large one: the breath goes out of it, then the ground takes its weight.
  "falls.beast": fx(1250, -1, (s) => {
    CRIES.beast(s);
    const p = pressed(s, 1.5);
    rolls(p, 0.34, 3, 0.2, 140, 1);
  }, 2),
  // A rider and his horse: it screams, its feet lose the ground, and they are gone.
  "falls.horse": fx(1300, -3, (s) => {
    CRIES.horse(s);
    rolls(s, 0.36, 4, 0.17, 150, 1);
  }, 2),
  // A man: he says what he thinks of it, going away.
  "falls.man": fx(1000, -4, (s) => {
    CRIES.man(s);
    rolls(s, 0.24, 4, 0.15, 160, 0.9);
  }),
  // A bird: feathers.
  "falls.bird": fx(1000, -5, (s) => {
    CRIES.bird(s);
    rolls(s, 0.55, 2, 0.12, 190, 0.5);
  }, 2),
  // A machine: a spring goes, and its cogs run about on the ballast.
  "falls.machine": fx(1500, -2, (s) => {
    const p = pressed(s, 1.5);
    CRIES.machine(s, p);
    for (let i = 0, at = 0.16; i < 9; at += 0.075 + 0.016 * i, i++) struck(s, { at: s.vary(at, 0.05), f: s.between(560, 1500), peak: 0.5 * 0.87 ** i, ring: 0.09, modes: BAR, dull: 0.9 });
    rolls(p, 0.3, 3, 0.24, 130, 0.7);
  }, 2),
  // An engine: her plates go, her steam goes, and she is off the road, over and over.
  "falls.engine": fx(2900, 0, (s) => {
    const p = pressed(s, 1.8);
    push(p, 0, 170, 40, 0.5, 1.1);
    knock(p, 0, 1100, 1, 0.03);
    struck(p, { at: 0, f: 248, peak: 0.8, ring: 0.5, dull: 0.75 });
    iron(s, 0, [980, 1470, 2190, 3260], 1.1, 0.2);
    const out = wavering(s, 0.06, 2.6, 0.5, 26, 0.6);
    s.noise(0.06, 2.6).connect(s.filter("bandpass", 2900, 0.6, { to: 900, at: 0.06, until: 2.4 })).connect(out);
    s.chain(out, s.swell(0.06, 0.1, 0.5, 1.9, 0.8));
    for (const [at, k] of [[0.42, 1], [0.8, 0.85], [1.24, 0.6], [1.76, 0.36]] as const) {
      const on = s.vary(at, 0.04);
      push(p, on, 138, 44, 0.3, k);
      struck(p, { at: on, f: s.between(230, 360), peak: 0.6 * k, ring: 0.3, dull: 0.8 });
      s.grains({ at: on, span: 0.24, count: 10, dur: [0.01, 0.05], freq: [900, 3600], q: 3, db: [-15, -5] });
    }
    // The whistle, as the last of it goes: nobody's hand is on it.
    hoot(s, 0.3, [196, 233.1], [[0, 1], [0.7, 0.94], [2.1, 0.56]], [[0, 0], [0.2, 0.32], [0.8, 0.26], [2.1, 0]], 0);
  }, 1),
  // The Devil: the breath goes out of him, and his knees.
  "falls.devil": fx(1300, -1, (s) => {
    throat(s, { at: 0, pitch: [[0, 196], [0.2, 236], [1.2, 48]], loud: [[0, 0], [0.1, 0.8], [0.5, 0.6], [1.2, 0]], hollows: MAN, mouth: [[0, 1.25], [1.2, 0.6]], breath: 0.5, growl: [21, 0.6] });
    push(pressed(s, 1.6), 0.3, 170, 74, 0.14, 0.7);
  }, 1),
} as const satisfies Readonly<Record<string, Patch>>;
export type Fall = keyof typeof FALLS;

/**
 * The same of the last of them, whom she stops beside: his cry, and then no more of him until he lands. An engine is off
 * the road over and over wherever she goes.
 */
export const THROWN = {
  "thrown.dog": fx(420, -4, CRIES.dog, 2),
  "thrown.beast": fx(700, -1, CRIES.beast, 2),
  "thrown.horse": fx(760, -3, CRIES.horse, 2),
  "thrown.man": fx(560, -4, CRIES.man),
  "thrown.bird": fx(860, -5, CRIES.bird, 2),
  "thrown.machine": fx(620, -2, (s) => CRIES.machine(s, pressed(s, 1.5)), 2),
} as const satisfies Readonly<Record<string, Patch>>;
/** What he is heard by as he is thrown for good, by how he falls. */
export const thrownBy = (falls: Fall): Fall | keyof typeof THROWN => {
  const its = falls.replace("falls", "thrown");
  return its in THROWN ? (its as keyof typeof THROWN) : falls;
};

/** The ground has him, or what comes down after him. He gives once as he lands, and is heard to (packages/shell/src/stage/director.ts `LAID`). */
export const LANDS_ON = {
  // A body in the grass, all of it at once.
  "lands.body": fx(440, -2, (s) => {
    const p = pressed(s, 1.7);
    push(p, 0, 190, 56, 0.17, 1.1);
    crunch(p, 0, 0.12, 1500, 260, 1);
    s.grains({ at: 0.01, span: 0.16, count: 9, dur: [0.008, 0.026], freq: [1300, 3400], q: 2, db: [-19, -9] });
    push(p, 0.18, 150, 70, 0.09, 0.42);
    crunch(p, 0.18, 0.08, 900, 260, 0.4);
    // The turf he goes on through (client/rail/skid.ts).
    crunch(s, 0.05, 0.36, 760, 220, 0.34);
  }),
  // A machine on its roof: her plates, and what is loose in her.
  "lands.iron": fx(900, -2, (s) => {
    const p = pressed(s, 1.7);
    push(p, 0, 170, 48, 0.22, 1.1);
    crunch(p, 0, 0.18, 1700, 280, 0.8);
    struck(p, { at: 0, f: 244, peak: 0.7, ring: 0.3, dull: 0.85 });
    iron(s, 0, [1090, 1660, 2380], 0.4, 0.16);
    push(p, 0.18, 140, 66, 0.1, 0.45);
    struck(p, { at: 0.18, f: 318, peak: 0.42, ring: 0.16, dull: 0.9 });
    for (let i = 0, at = 0.3; i < 4; at += 0.075 + 0.03 * i, i++) struck(s, { at: s.vary(at, 0.05), f: s.between(560, 1300), peak: 0.26 * 0.75 ** i, ring: 0.07, modes: BAR, dull: 0.9 });
  }, 2),
  // A fence post falls on its foot and then all its length: two knocks of green wood, and it rocks once.
  "lands.post": fx(460, -6, (s) => {
    for (const [at, f, k] of [[0, 246, 1], [0.085, 318, 0.8], [0.23, 290, 0.3]] as const) {
      push(s, at, 190, 96, 0.06, 0.6 * k);
      knock(s, at, 620, 0.8 * k, 0.014);
      s.modal(at, [{ f: s.vary(f, 0.03), decay: 0.07, amp: 0.8 * k }, { f: s.vary(f * 2.7, 0.03), decay: 0.035, amp: 0.36 * k }]);
    }
  }, 2),
  // A boot on its heel, and the wheel of its spur runs on.
  "lands.boot": fx(560, -6, (s) => {
    push(s, 0, 210, 104, 0.07, 0.8);
    knock(s, 0, 760, 0.9, 0.016);
    s.modal(0, [{ f: s.vary(286, 0.03), decay: 0.05, amp: 0.7 }, { f: s.vary(655, 0.03), decay: 0.03, amp: 0.35 }]);
    knock(s, 0.17, 900, 0.45, 0.012);
    s.modal(0.17, [{ f: s.vary(330, 0.03), decay: 0.04, amp: 0.36 }]);
    [0.004, 0.066, 0.12, 0.178, 0.25, 0.34].forEach((at, i) => s.modal(s.vary(at, 0.05), [3140, 4270, 5380].map((f, j) => ({ f: s.vary(f, 0.02), decay: 0.1 - 0.02 * j, amp: (0.2 * 0.8 ** i) / (1 + 0.5 * j) }))));
  }, 2),
} as const satisfies Readonly<Record<string, Patch>>;
export type LandsOn = keyof typeof LANDS_ON;

/** What an act's boss goes by, part by part: client/heard.ts puts each where the picture has it (client/rail/falls.ts). */
export const GOES = {
  // His bell, struck once by what struck him, and nothing else.
  "goes.bell": fx(1500, -5, (s) => {
    knock(s, 0, 2300, 0.5, 0.008);
    s.modal(0.002, [622, 1244, 1492, 1868, 2490, 3360].map((f, i) => ({ f: s.vary(f, 0.004), decay: 1.25 / (1 + 0.5 * i), amp: 0.5 / (1 + 0.6 * i) })));
  }, 1),
  // A wheel's flange held against the rail by all that is behind it.
  "goes.screams": fx(620, -5, (s) => {
    const out = wavering(s, 0, 0.6, 0.6, 38, 0.7);
    for (const [f, k] of [[2140, 1], [2870, 0.7], [3420, 0.45]] as const) {
      const osc = s.ctx.createOscillator();
      osc.type = "sawtooth";
      along(osc.frequency, [[0, f * 0.82], [0.1, f], [0.24, f * 1.06], [0.6, f * 0.6]]);
      osc.start(0);
      osc.stop(0.6);
      const g = s.ctx.createGain();
      g.gain.value = 0.3 * k;
      osc.connect(s.filter("bandpass", f, 5)).connect(g).connect(out);
    }
    s.noise(0, 0.6).connect(s.filter("bandpass", 3000, 3)).connect(out);
    s.chain(out, s.swell(0, 0.05, 0.22, 0.32, 0.9));
  }, 1),
  // Iron goes into the ground and on through it: it lands, and earth and stones go over it for half a second.
  "goes.ploughs": fx(1150, -1, (s) => {
    const p = pressed(s, 1.6);
    push(p, 0, 170, 52, 0.26, 1);
    crunch(p, 0, 0.3, 1900, 300, 0.8);
    struck(p, { at: 0, f: 236, peak: 0.55, ring: 0.3, dull: 0.85 });
    const drags = wavering(p, 0.05, 0.85, 0.5, 30, 0.9);
    s.noise(0.05, 0.85).connect(s.filter("bandpass", 640, 0.7, { to: 300, at: 0.05, until: 0.85 })).connect(drags);
    p.chain(drags, s.swell(0.05, 0.06, 0.3, 0.44, 1.1));
    s.grains({ at: 0.06, span: 0.75, count: 34, dur: [0.008, 0.04], freq: [900, 4200], q: 3, db: [-20, -8] });
    for (let i = 0, at = 0.12; i < 5; at += 0.1 + 0.02 * i, i++) struck(p, { at: s.vary(at, 0.08), f: s.between(260, 520), peak: 0.32 * 0.85 ** i, ring: 0.16, dull: 0.9 });
  }, 1),
  // A boiler gives way: one deep blow that takes most of a second to go, its plates coming down, and the steam after it.
  "goes.bursts": fx(3000, 2, (s) => {
    const p = pressed(s, 1.9);
    push(p, 0, 132, 27, 0.9, 1.35);
    crunch(p, 0, 0.75, 2600, 110, 1);
    struck(p, { at: 0, f: 172, peak: 0.7, ring: 0.8, dull: 0.7 });
    iron(s, 0.004, [910, 1390, 2080, 3110], 0.8, 0.14);
    for (const [at, k] of [[0.34, 0.6], [0.52, 0.42], [0.83, 0.3]] as const) {
      const on = s.vary(at, 0.05);
      struck(p, { at: on, f: s.between(300, 560), peak: 0.6 * k, ring: 0.24, dull: 0.8 });
      push(p, on, 150, 60, 0.12, 0.6 * k);
    }
    const out = wavering(s, 0.1, 2.7, 0.5, 24, 0.5);
    s.noise(0.1, 2.7).connect(s.filter("bandpass", 3100, 0.6, { to: 1100, at: 0.1, until: 2.7 })).connect(out);
    s.chain(out, s.swell(0.1, 0.12, 0.5, 2, 0.62));
  }, 1),
  // A house comes down off a car: its boards, and what stood on its shelves.
  "goes.house": fx(900, -2, (s) => {
    const p = pressed(s, 1.6);
    push(p, 0, 190, 68, 0.2, 0.9);
    crunch(p, 0, 0.32, 2300, 380, 0.9);
    for (let i = 0, at = 0; i < 8; at += 0.035 + 0.014 * i, i++) {
      const on = s.vary(at, 0.1);
      knock(p, on, s.between(700, 1300), 0.7 * 0.84 ** i, 0.02);
      struck(p, { at: on, f: s.between(280, 470), peak: 0.5 * 0.84 ** i, ring: 0.06, modes: BAR, dull: 1 });
    }
    s.grains({ at: 0.05, span: 0.6, count: 16, dur: [0.02, 0.07], freq: [2600, 6200], q: 14, db: [-19, -9], accel: 1.6 });
  }, 2),
  // The Devil is down: the ground he stood on closes, a bell, and it is quiet.
  "goes.devil": fx(2900, 0, (s) => {
    const p = pressed(s, 1.8);
    push(p, 0, 150, 34, 1.1, 1.2);
    crunch(p, 0, 0.9, 1100, 120, 0.8);
    s.chain(s.noise(0, 1.5), s.filter("bandpass", 1900, 0.8, { to: 180, at: 0, until: 1.4 }), s.swell(0, 0.05, 0.2, 1.2, 0.9));
    for (const [at, k] of [[0.25, 1], [0.27, 0.5]] as const) s.modal(at, [138.6, 277.6, 331, 415, 556, 831].map((f, i) => ({ f: s.vary(f, 0.003), decay: 2.4 / (1 + 0.3 * i), amp: (0.5 * k) / (1 + 0.5 * i) })));
  }, 1),
  // A horse that has nobody on it any more, going.
  "goes.horse": fx(1500, -3, (s) => {
    throat(s, { at: 0, pitch: [[0, 700], [0.09, 1240], [0.3, 980], [0.62, 420]], loud: [[0, 0], [0.03, 1], [0.24, 0.7], [0.62, 0]], hollows: HORSE, breath: 0.4, growl: [17, 0.6] });
    for (let i = 0; i < 5; i++) hooves(s, 0.44 + 0.21 * i, [0, 0.055, 0.12], 0.75 * 0.7 ** i);
  }, 1),
  // A man on his back in the grass, and over.
  "goes.thrown": fx(620, -3, (s) => {
    const p = pressed(s, 1.5);
    push(p, 0, 200, 80, 0.12, 0.9);
    crunch(p, 0, 0.12, 1200, 320, 0.7);
    rolls(p, 0.1, 3, 0.09, 170, 0.7);
  }, 1),
  // He brushes his coat, twice, and his hat is on.
  "goes.hat": fx(420, -9, (s) => {
    for (const at of [0, 0.1]) s.burst({ at, dur: 0.08, type: "bandpass", freq: 2100, to: 3400, q: 0.8, attack: 0.03, peak: 0.7 });
    s.burst({ at: 0.25, dur: 0.07, type: "lowpass", freq: 900, to: 380, q: 0.9, attack: 0.002, peak: 1.1 });
  }, 1),
} as const satisfies Readonly<Record<string, Patch>>;
export type Goes = keyof typeof GOES;

const crunch = (s: Synth, at: number, dur: number, from: number, to: number, peak: number): void => s.burst({ at, dur, type: "lowpass", freq: from, to, q: 0.8, attack: 0.002, peak });

// ---- the train --------------------------------------------------------------------------------------------------------

/** One joint under a carriage's two axles, near. */
function joint(s: Synth, at: number, peak: number, k: number): void {
  for (const [on, much] of [[at, 1], [at + 0.045 / k, 0.75]] as const) {
    push(s, on, 190, 96, 0.04, 0.7 * peak * much);
    knock(s, on, 1050, 0.55 * peak * much, 0.012);
    s.modal(on, [{ f: s.vary(520, 0.04), decay: 0.03, amp: 0.45 * peak * much }, { f: s.vary(1240, 0.04), decay: 0.02, amp: 0.2 * peak * much }]);
  }
}

/** How many times her cruise she goes as her carriages fire, and at a Highball's height: the picture's own (rail/parts.ts `RUN`, `HARD`). */
export const PACES = { run: 1.7, hard: 3.6 } as const;

/** She runs: her joints as quick as the picture's, up to a Highball's height over `gather`, held, and let go of; exhaust between them, the wind over it. */
function run(s: Synth, o: { readonly ms: number; readonly gather: number; readonly hold: number; readonly wind: number }): void {
  const p = pressed(s, 1);
  const end = o.ms / 1000;
  const [from, to] = [PACES.run / BEAT, PACES.hard / BEAT];
  const speed = (t: number): number => (t < o.gather ? from + (to - from) * (t / o.gather) : t < o.gather + o.hold ? to : Math.max(from, to - ((to - from) * (t - o.gather - o.hold)) / (end - o.gather - o.hold - 0.25)));
  const loud = (t: number): number => Math.min(1, 0.35 + (t / o.gather) * 0.65) * Math.min(1, Math.max(0, (end - t) / 0.7));
  for (let t = 0; t < end - 0.06; t += 1 / speed(t)) {
    // Her own wheels, and a carriage's behind them.
    joint(p, t, 0.62 * loud(t), speed(t) / 2.5);
    joint(p, t + 0.44 / speed(t), 0.42 * loud(t), speed(t) / 2.5);
    chuff(s, t + 0.7 / speed(t), Math.min(0.16, 0.7 / speed(t)), 0.45 * loud(t), 1.1);
  }
  s.chain(s.noise(0, end), s.filter("bandpass", 420, 0.6, { to: 900, at: 0, until: o.gather }), s.swell(0, o.gather, o.hold, end - o.gather - o.hold, o.wind));
}

/** How long she is in coming to a stand once her brakes are on, ms: the picture's own (client/rail/travel.ts `HALT`). */
export const STOPS_MS = 900;
/** How long after the blow a carriage torn off comes down, ms: the picture's own (client/rail/lost.ts). */
export const CRASHES_MS = 400;

export const TRAIN = {
  // A Highball: she gathers speed on her joints, runs, and lets go of it (rail/travel.ts).
  "train.clatter": fx(3200, -4, (s) => run(s, { ms: 3200, gather: 0.5, hold: 1.1, wind: 0.5 }), 2),
  // Wide open: the same, on fire.
  "train.roar": fx(4600, -1, (s) => {
    run(s, { ms: 4600, gather: 0.6, hold: 2.2, wind: 1 });
    const draught = wavering(s, 0, 4.5, 0.6, 9, 0.7);
    s.noise(0, 4.5).connect(s.filter("lowpass", 520, 0.7)).connect(draught);
    s.chain(draught, s.swell(0, 0.8, 1.6, 2.1, 1));
  }, 1),
  // A carriage lost: the coupling snaps, she shrieks as she goes over, and where she comes down (client/rail/lost.ts) she
  // is wood and iron once, and then only what is left of her, going away behind.
  "train.torn": fx(1150, 0, (s) => {
    const p = pressed(s, 1.9);
    // The coupling.
    knock(p, 0, 2000, 0.9, 0.014);
    struck(p, { at: 0, f: 390, peak: 0.6, ring: 0.14, dull: 0.7 });
    iron(s, 0, [1230, 1910, 2740, 3890], 0.4, 0.2);
    push(p, 0.004, 165, 50, 0.2, 0.75);
    for (const f of [1720, 2310]) s.chain(s.osc("sawtooth", s.vary(f, 0.03), 0.04, 0.4, f * 0.66), s.filter("bandpass", f, 9, { to: f * 0.66, at: 0.04, until: 0.42 }), s.swell(0.04, 0.05, 0.12, 0.2, 0.4));
    const on = CRASHES_MS / 1000;
    push(p, on, 150, 48, 0.24, 1.1);
    s.modal(on, [1, 2.21, 3.74].map((r) => ({ f: s.between(230, 300) * r, decay: 0.12, amp: 0.6 })));
    knock(p, on, 1500, 0.8, 0.02);
    s.grains({ at: on, span: 0.3, count: 20, dur: [0.006, 0.03], freq: [1100, 4200], q: 2.4, db: [-12, -2], accel: 1.2 });
    struck(s, { at: on + 0.05, f: s.between(560, 1100), peak: 0.34, ring: 0.12, modes: BAR });
    s.grains({ at: on + 0.32, span: 0.34, count: 11, dur: [0.006, 0.026], freq: [1300, 4400], q: 3, db: [-2, 5] });
  }, 3),
  // One taken off whole, by a hook: the chain comes taut, the pin is drawn, and she swings.
  "train.hooked": fx(900, -2, (s) => {
    s.grains({ at: 0, span: 0.12, count: 9, dur: [0.008, 0.02], freq: [1500, 3000], q: 7, db: [-12, -4], accel: 0.8 });
    const p = pressed(s, 1.3);
    knock(p, 0.12, 1500, 0.9, 0.014);
    struck(p, { at: 0.12, f: 430, peak: 0.8, ring: 0.18, dull: 0.8 });
    push(p, 0.12, 150, 70, 0.12, 0.7);
    s.chain(s.osc("sawtooth", s.vary(132, 0.04), 0.2, 0.6, 180), s.filter("bandpass", 1050, 9, { to: 1600, at: 0.2, until: 0.8 }), s.swell(0.2, 0.15, 0.15, 0.3, 0.7));
  }, 2),
  // She has pulled her last for a fight that is won, and her brakes go on: the shoes sing on the wheels, lower as they slow,
  // her joints come later and softer each, the carriages run up on her as she stands (client/rail/travel.ts `HALT`, 900 ms on),
  // and what steam is in the cylinders goes out of her.
  "train.halts": fx(2300, -6, (s) => {
    const p = pressed(s, 1.2);
    for (const [at, k] of [[0.05, 1], [0.14, 0.86], [0.26, 0.72], [0.41, 0.56], [0.62, 0.42]] as const) joint(p, s.vary(at, 0.04), 0.62 * k, 1.5 - at);
    const long = STOPS_MS / 1000 + 0.02;
    const sings = s.ctx.createGain();
    along(sings.gain, [[0, 0], [0.12, 0.5], [0.45, 0.8], [0.78, 1], [long, 0]]);
    s.chain(sings);
    for (const [f, level] of [[1390, 1.2], [2080, 1.4], [2840, 0.7]] as const)
      s.noise(0, long).connect(s.filter("bandpass", s.vary(f, 0.02), 24, { to: f * 0.66, at: 0.1, until: long })).connect(wavering(s, 0, long, level * 4.6, 20, 0.6)).connect(sings);
    // The last of it groans.
    s.chain(s.osc("sawtooth", s.vary(236, 0.03), long - 0.36, 0.36, 128), s.filter("bandpass", 820, 7, { to: 470, at: long - 0.36, until: long }), s.swell(long - 0.36, 0.16, 0.08, 0.12, 0.34));
    s.burst({ at: 0, dur: long, type: "bandpass", freq: 560, to: 240, q: 0.8, attack: 0.1, peak: 0.4 });
    push(p, long, 128, 58, 0.16, 0.55);
    for (const [after, k] of [[0, 1], [0.062, 0.66], [0.118, 0.42]] as const) struck(p, { at: long + s.vary(after, 0.08), f: s.vary(420, 0.12), peak: 0.34 * k, ring: 0.06, modes: BAR, dull: 0.95 });
    const steam = wavering(s, long + 0.05, 1.2, 0.6, 22, 0.5);
    s.noise(long + 0.05, 1.2).connect(s.filter("bandpass", 3000, 0.6, { to: 1300, at: long + 0.05, until: long + 1.2 })).connect(steam);
    s.chain(steam, s.swell(long + 0.05, 0.06, 0.22, 0.9, 0.42));
  }, 2),
  // What a fight paid is rolled in on a flatcar, on small wheels, quicker than it goes on.
  "flatcar.comes": fx(560, -5, (s) => {
    const p = pressed(s, 1);
    const rolling = wavering(s, 0, 0.5, 0.8, 34, 0.7);
    s.noise(0, 0.5).connect(s.filter("bandpass", 640, 0.8, { to: 300, at: 0, until: 0.46 })).connect(rolling);
    s.chain(rolling, s.swell(0, 0.03, 0.14, 0.32, 0.9));
    for (const [at, k] of [[0.01, 0.9], [0.06, 1], [0.12, 0.86], [0.19, 0.7], [0.28, 0.5]] as const) {
      const on = s.vary(at, 0.05);
      knock(p, on, 1500, 0.5 * k, 0.009);
      struck(p, { at: on, f: s.between(610, 700), peak: 0.4 * k, ring: 0.03, modes: BAR, dull: 1 });
      push(p, on, 176, 112, 0.035, 0.45 * k);
    }
  }, 2),
  // It is there: its buffers meet the stop.
  "flatcar.stands": fx(520, -7, (s) => {
    const p = pressed(s, 1.4);
    push(p, 0, 156, 62, 0.13, 0.9);
    knock(p, 0, 1150, 0.7, 0.014);
    struck(p, { at: 0, f: 298, peak: 0.7, ring: 0.13, dull: 0.9 });
    iron(s, 0, [1240, 1870, 2640], 0.24, 0.16);
    for (const [at, k] of [[0.074, 1], [0.13, 0.6]] as const) struck(s, { at: s.vary(at, 0.08), f: s.vary(540, 0.1), peak: 0.22 * k, ring: 0.035, modes: BAR });
  }, 2),
  // The run lost: she stops. The last beats of her steam, each later than it should be, the rods, and what is left goes out of her.
  "train.dies": fx(3300, 0, (s) => {
    const p = pressed(s, 1.5);
    push(p, 0, 160, 38, 0.6, 1.1);
    struck(p, { at: 0, f: 214, peak: 0.7, ring: 0.6, dull: 0.75 });
    crunch(p, 0, 0.35, 1300, 260, 0.6);
    // The last falls as the rods come to their stand (client/rail/travel.ts).
    for (const [at, k] of [[0.2, 0.8], [0.44, 0.68], [0.76, 0.54], [1.18, 0.38]] as const) {
      chuff(s, at, 0.3, k, 0.8);
      joint(s, at + 0.16, 0.5 * k, 1);
    }
    for (const f of [820, 1240]) s.chain(s.osc("sawtooth", f, 0.25, 1, f * 0.55), s.filter("bandpass", f, 14, { to: f * 0.55, at: 0.25, until: 1.25 }), s.swell(0.25, 0.4, 0.2, 0.4, 0.12));
    s.chain(s.noise(1.24, 1.9), s.filter("bandpass", 2400, 0.6, { to: 700, at: 1.24, until: 3 }), s.swell(1.24, 0.12, 0.2, 1.4, 0.42));
    knock(s, 1.3, 900, 0.35, 0.03);
  }, 1),
} as const satisfies Readonly<Record<string, Patch>>;
export type TrainRuns = keyof typeof TRAIN;

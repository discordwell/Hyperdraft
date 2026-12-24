// Last Train's own sounds, each a seeded patch drawn by the shell's synth: the lever and its whistle, the fire, the train
// at work, the cows and a Cinder, money and the act's chart. A card in play, a plain blow and Block keep the shell's
// (packages/shell/src/audio/patches.ts), and the player's own hand has its own (hand.ts). client/beats.tsx and
// client/audio.ts say when each is heard; `node games/last-train/audio/listen.ts` writes each as a file, and whole turns
// of them over the music.
//
// A phone's speaker plays nothing under about 200 Hz, so each is told from the others by what lies above that, and has its
// weight below. The whistle is tuned to the track, "Drunken Saloon": A at 440 Hz, C sharp minor, half of it over G#7 and a
// third over F#m. Its four pipes, D sharp, F sharp, G sharp and B, are the chord of the American train horn, and of the
// chords a whistle has they lie best on those two. An engine has one whistle, so the long pull blows the same four.
//
// A sound's name seeds its takes: renamed, it is another sound.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { Patch } from "../../../packages/shell/src/audio/patches.ts";
import { SHARED_PATCHES, fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";

// ---- strokes ----------------------------------------------------------------------------------------------------------

/** The modes of a free bar (a latch, a pin, a plank) and of a heavy casting (the quadrant, a coupler), as ratios to the lowest. */
export const BAR = [1, 2.756, 5.404] as const;
const CASTING = [1, 1.52, 2.17, 2.83, 3.94, 5.3] as const;

type Struck = {
  readonly at: number;
  readonly f: number;
  readonly peak: number;
  /** How long the lowest mode rings, s; the higher ones die sooner. */
  readonly ring: number;
  readonly modes?: readonly number[];
  /** How much of the higher modes there is: near 1 bright, near 2 dull. */
  readonly dull?: number;
};

/** Something struck: its modes, each a little off from one take to the next. */
export function struck(s: Synth, o: Struck): void {
  s.modal(
    o.at,
    (o.modes ?? CASTING).map((r) => ({ f: s.vary(o.f * r, 0.025), decay: o.ring * r ** -0.55, amp: o.peak * r ** -(o.dull ?? 1.1) })),
  );
}

/** What says iron: high partials that belong to no chord, thin over the body and ringing on after it. A plank has none. */
export const iron = (s: Synth, at: number, partials: readonly number[], ring: number, peak: number): void =>
  s.modal(
    at,
    partials.map((f, i) => ({ f: s.vary(f, 0.02), decay: ring * (1 - 0.13 * i), amp: peak * (1 - 0.15 * i) })),
  );

/** The knock of the contact itself. */
export const knock = (s: Synth, at: number, freq: number, peak: number, dur = 0.012): void => s.burst({ at, dur, type: "bandpass", freq: s.vary(freq, 0.06), q: 0.9, attack: 0.0005, peak });

/** Weight: a low push that falls. */
export const push = (s: Synth, at: number, from: number, to: number, dur: number, peak: number): void => s.tone({ type: "sine", freq: s.vary(from, 0.04), to, at, dur, peak, attack: 0.002 });

/** A gain that wavers about `level` by `depth` of it, as fast as `hz`: the unsteadiness of steam and of fire. */
export function wavering(s: Synth, at: number, dur: number, level: number, hz: number, depth: number): GainNode {
  const g = s.ctx.createGain();
  g.gain.value = level;
  const n = s.noise(at, dur);
  const slow = s.filter("lowpass", hz, 0.5);
  const amount = s.ctx.createGain();
  // White noise through so low a filter is left with a share of its power that goes as the filter's width.
  amount.gain.value = level * depth * 0.9 * Math.sqrt(s.ctx.sampleRate / 2 / hz) * 0.577;
  n.connect(slow).connect(amount).connect(g.gain);
  return g;
}

type Points = readonly (readonly [t: number, v: number])[];

/** A value over time, from its first point on: eased from each to the next, as a voice, a hand and steam go. */
export function along(p: AudioParam, points: Points): void {
  const from = points[0]![0];
  const long = points.at(-1)![0] - from;
  const n = Math.max(2, Math.ceil(long / 0.004));
  const curve = new Float32Array(n);
  let i = 1;
  for (let k = 0; k < n; k++) {
    const t = from + (long * k) / (n - 1);
    while (i < points.length - 1 && t > points[i]![0]) i++;
    const [t0, a] = points[i - 1]!;
    const [t1, b] = points[i]!;
    const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    curve[k] = a + (b - a) * u * u * (3 - 2 * u);
  }
  p.value = curve[0]!;
  if (from > 0) p.setValueAtTime(curve[0]!, 0);
  p.setValueCurveAtTime(curve, from, long);
}

/** One leaf of a station's board falls onto the next. */
function leaf(s: Synth, at: number, peak: number): void {
  knock(s, at, 2100, 0.7 * peak, 0.007);
  struck(s, { at, f: s.between(680, 860), peak: 0.5 * peak, ring: 0.018, modes: BAR, dull: 1.2 });
}

// ---- the whistle ------------------------------------------------------------------------------------------------------

const D4S = 311.13;
const F4S = 369.99;
const G4S = 415.3;
const B4 = 493.88;

/** The one whistle she has, its pipes from the longest. */
const PIPES = [D4S, F4S, G4S, B4] as const;
/** An overblown pipe's partials: the second and third are nearly as strong as its note, which a mouth organ's are not. */
const PIPE = [0, 1, 0.34, 0.5, 0.13, 0.17, 0.05, 0.06] as const;

type Blast = {
  readonly at: number;
  /** How loud, over time from `at`, and how far off its pitch, in semitones: steam let in slowly speaks low. */
  readonly loud: Points;
  readonly bend: Points;
};

/**
 * A chime whistle blown: each pipe speaks a moment after the last, through its own breath; steam hisses before the pipes
 * speak and after they stop; the night gives it back twice.
 */
function whistle(s: Synth, blasts: readonly Blast[]): void {
  const ctx = s.ctx;
  const wave = ctx.createPeriodicWave(new Float32Array(PIPE.length), new Float32Array(PIPE));
  // The pipes share one bell and one jet of steam: pushed together they roughen each other a little.
  const bell = ctx.createWaveShaper();
  bell.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(((i - 512) / 512) * 1.6));
  const near = ctx.createGain();
  near.gain.value = 1;
  bell.connect(near);
  s.chain(near);
  for (const [late, dark, level] of [
    [0.13, 1500, 0.2],
    [0.29, 900, 0.11],
  ] as const) {
    const d = ctx.createDelay(1);
    d.delayTime.value = late;
    const g = ctx.createGain();
    g.gain.value = level;
    near.connect(d);
    s.chain(d, s.filter("lowpass", dark, 0.5), g);
  }
  for (const b of blasts) {
    const end = b.at + b.loud.at(-1)![0];
    const dur = end - b.at;
    PIPES.forEach((f, i) => {
      const speaks = s.between(0.004, 0.022);
      const level = 0.3 * (PIPES[0] / f) ** 0.35;
      const o = ctx.createOscillator();
      o.setPeriodicWave(wave);
      o.frequency.value = f;
      along(o.detune, b.bend.map(([t, v]) => [b.at + speaks + t, v * 100 + s.between(-5, 5) * (i + 1)] as const));
      o.start(b.at);
      o.stop(end + 0.05);
      const loud = ctx.createGain();
      along(loud.gain, [[b.at + speaks, 0] as const, ...b.loud.map(([t, v]) => [b.at + speaks + t, v * level] as const)]);
      o.connect(wavering(s, b.at, dur + 0.1, 1, 16, 0.1)).connect(loud).connect(bell);
      // The pipe's own breath: noise that rings at its pitch and at its third partial, most of it before the note settles.
      const breath = s.ctx.createGain();
      along(breath.gain, [[b.at, 2.4], [b.at + 0.05, 2.4], [b.at + 0.16, 1], [end, 1]]);
      s.noise(b.at, dur + 0.1).connect(breath);
      for (const [r, q, k] of [
        [1, 7, 2],
        [3, 6, 0.8],
      ] as const) {
        const g = ctx.createGain();
        g.gain.value = k;
        breath.connect(s.filter("bandpass", f * r, q)).connect(g).connect(loud);
      }
    });
    // Steam: there first, loudest as the valve opens, and last to go.
    const steam = ctx.createGain();
    along(steam.gain, [[b.at, 0.05], [b.at + 0.012, 1.1], [b.at + 0.1, 0.3], ...b.loud.slice(1, -1).map(([t, v]) => [b.at + 0.1 + t, 0.17 * v] as const), [end + 0.11, 0]]);
    s.chain(s.noise(b.at, dur + 0.12), s.filter("bandpass", 2600, 0.6), steam);
  }
}

// ---- fire -------------------------------------------------------------------------------------------------------------

/** Planks breaking up: `n` of them over `span`, each a splintering through its own length of wood. A broken plank doesn't ring: rung, a run of them is a marimba. */
function planks(s: Synth, at: number, span: number, n: number, low: number, high: number, peak: number): void {
  for (let i = 0; i < n; i++) {
    const t = at + span * ((i + s.rng() * 0.7) / n) ** 1.25;
    const k = peak * (1 - (0.5 * i) / n);
    const f = s.between(low, high);
    const dur = s.between(0.045, 0.085);
    s.burst({ at: t, dur, type: "bandpass", freq: f, q: 4.5, attack: 0.001, peak: k * 7 });
    s.burst({ at: t, dur: dur * 0.6, type: "bandpass", freq: f * 2.6, q: 3, attack: 0.001, peak: k * 2.6 });
    knock(s, t, s.between(1300, 2300), k * 1.8, 0.01);
  }
}

/** What falls on the track, and hisses there. */
function hiss(s: Synth, at: number, dur: number, peak: number): void {
  s.burst({ at, dur, type: "bandpass", freq: 3600, to: 2100, q: 0.7, attack: dur * 0.18, peak });
  s.grains({ at, span: dur * 0.7, count: Math.round(dur * 26), dur: [0.003, 0.009], freq: [1300, 3000], q: 2, db: [-20, -10] });
}

/** A blast: a crack, then the push of it. */
function blast(s: Synth, at: number, weight: number, long: number): void {
  s.burst({ at, dur: 0.018, type: "bandpass", freq: s.vary(1700, 0.08), q: 0.7, attack: 0.0005, peak: 2.6 });
  s.burst({ at: at + 0.004, dur: 0.13 * long, type: "bandpass", freq: 760, to: 260, q: 0.7, attack: 0.003, peak: 1.9 * weight });
  push(s, at, 128, 42, 0.17 * long, 0.8 * weight);
}

// ---- cows -------------------------------------------------------------------------------------------------------------

/** A cow's voice: a buzz in the throat through the three resonances of a long muzzle, which opens and half shuts again. */
function moo(s: Synth, pitch: Points, dur: number): void {
  const ctx = s.ctx;
  const throat = ctx.createOscillator();
  throat.type = "sawtooth";
  along(throat.frequency, pitch);
  // The voice shakes, and catches.
  const shake = ctx.createGain();
  shake.gain.value = 260;
  s.noise(0, dur).connect(s.filter("lowpass", 28, 0.5)).connect(shake).connect(throat.detune);
  throat.start(0);
  throat.stop(dur);
  const voice = ctx.createGain();
  throat.connect(voice);
  const air = ctx.createGain();
  air.gain.value = 0.16;
  s.noise(0, dur).connect(air).connect(voice);
  const mouth = ctx.createGain();
  along(mouth.gain, [[0, 0.02], [0.03, 0.5], [dur * 0.3, 0.8], [dur * 0.5, 1], [dur * 0.78, 0.75], [dur, 0]]);
  s.chain(mouth);
  for (const { path, q, level } of [
    { path: [[0, 270], [dur * 0.2, 320], [dur * 0.45, 590], [dur, 390]], q: 5, level: 1 },
    { path: [[0, 690], [dur * 0.2, 740], [dur * 0.45, 960], [dur, 760]], q: 7, level: 0.6 },
    { path: [[0, 2100], [dur, 2300]], q: 8, level: 0.16 },
  ] as const) {
    const f = s.filter("bandpass", path[0][1], q);
    along(f.frequency, path);
    const g = ctx.createGain();
    g.gain.value = level;
    voice.connect(f).connect(g).connect(mouth);
  }
}

// -----------------------------------------------------------------------------------------------------------------------

/** One of the shell's, played `by` dB under where every other game has it. */
const under = (p: Patch, by: number): Patch => ({ ...p, level: p.level - by });

export const PATCHES = {
  // The shell's two card swishes, each heard up to five times a turn and louder to a phone than any blow: under the train.
  "card.draw": under(SHARED_PATCHES["card.draw"], 6),
  "card.slide": under(SHARED_PATCHES["card.slide"], 6),

  // The lever. The latch rides up a tooth of the quadrant and drops behind it, and its spring sings under it.
  "lever.notch": fx(190, -5, (s) => {
    const drop = s.between(0.017, 0.023);
    knock(s, 0, 2300, 0.4, 0.006);
    struck(s, { at: 0, f: 1320, peak: 0.22, ring: 0.025, modes: BAR });
    knock(s, drop, 1900, 0.75);
    struck(s, { at: drop, f: 1040, peak: 0.62, ring: 0.075, modes: BAR, dull: 0.9 });
    struck(s, { at: drop, f: 385, peak: 0.6, ring: 0.06 });
    for (const f of [236, 271]) s.tone({ type: "triangle", freq: s.vary(f, 0.01), to: f * 0.9, at: drop, dur: 0.15, peak: 0.2, attack: 0.004 });
  }),
  // End turn: the latch falls into its cut and the arm sits down on it. Every turn has one, so it is short and dull.
  "lever.drop": fx(230, -1, (s) => {
    knock(s, 0, 1450, 0.9, 0.016);
    struck(s, { at: 0, f: 292, peak: 0.8, ring: 0.1, dull: 0.8 });
    push(s, 0, 128, 72, 0.09, 0.6);
    iron(s, 0, [1240, 1910, 2730], 0.12, 0.12);
    const sits = s.between(0.062, 0.076);
    knock(s, sits, 900, 0.3);
    struck(s, { at: sits, f: 436, peak: 0.42, ring: 0.075, dull: 1.1 });
    iron(s, sits, [1430, 2210, 3150], 0.12, 0.09);
  }),
  // Wide open: the whole arm on its last stop, which rings; it comes back off it and touches again.
  "lever.stop": fx(1050, 0, (s) => {
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: s.vary(1500, 0.05), q: 0.7, attack: 0.0005, peak: 1 });
    s.burst({ at: 0, dur: 0.07, type: "lowpass", freq: 650, q: 0.8, attack: 0.001, peak: 0.8 });
    struck(s, { at: 0, f: 218, peak: 0.95, ring: 0.95, dull: 0.8 });
    struck(s, { at: 0, f: 743, peak: 0.34, ring: 0.7, modes: BAR, dull: 1 });
    iron(s, 0, [1130, 1690, 2470, 3390], 0.9, 0.3);
    push(s, 0, 92, 38, 0.24, 1);
    const again = 0.12;
    knock(s, again, 1300, 0.3);
    struck(s, { at: again, f: 232, peak: 0.36, ring: 0.5, dull: 0.85 });
  }, 2),

  // A station's board: tin leaves that fall over each other. A name that comes on it, its letters turning till each is
  // there, the last ones by themselves; and one row that changes.
  "board.flap": fx(440, -8, (s) => {
    for (let i = 0; i < 17; i++) leaf(s, i < 14 ? 0.0225 * i + s.between(0, 0.009) : [0.322, 0.352, 0.396][i - 14]!, i === 0 ? 1.1 : i > 13 ? 0.95 : s.between(0.4, 0.75));
  }),
  "board.row": fx(90, -10, (s) => {
    leaf(s, 0, 1);
    leaf(s, s.between(0.026, 0.032), 0.4);
  }),

  // The whistle. Highball: two short hoots, the second let fall.
  "whistle.short": fx(980, -5.5, (s) => {
    whistle(s, [
      { at: 0, loud: [[0.03, 1], [0.1, 0.95], [0.15, 0]], bend: [[0, -1.6], [0.045, 0], [0.1, 0], [0.15, -0.8]] },
      { at: 0.225, loud: [[0.03, 1], [0.17, 0.95], [0.32, 0]], bend: [[0, -1.6], [0.05, 0.1], [0.17, 0], [0.32, -2.2]] },
    ]);
  }, 2),
  // The same cord pulled near her end: more steam than note, and what note there is sinks.
  "whistle.spent": fx(820, -9, (s) => {
    whistle(s, [{ at: 0.02, loud: [[0.07, 0.42], [0.16, 0.3], [0.24, 0.34], [0.46, 0]], bend: [[0, -4], [0.1, -1.7], [0.2, -2.4], [0.46, -8]] }]);
    const out = s.ctx.createGain();
    along(out.gain, [[0, 0], [0.03, 1], [0.12, 0.6], [0.3, 0.45], [0.62, 0]]);
    s.chain(s.noise(0, 0.64), s.filter("bandpass", 1900, 0.7, { to: 900, at: 0.1, until: 0.6 }), out);
  }, 2),
  // Wide open: the same whistle long: let in slowly and leaned on. The first third of a second is the loudest; then she eases
  // the cord, and the fire and the train that sets off are heard under it.
  "whistle.long": fx(2250, 0, (s) => {
    whistle(s, [
      {
        at: 0,
        loud: [[0.05, 0.75], [0.18, 1], [0.34, 1], [0.56, 0.2], [1.05, 0.22], [1.35, 0.16], [1.75, 0]],
        bend: [[0, -5], [0.08, -2.6], [0.2, 0], [0.5, 0], [0.8, -1.7], [1.06, 0.1], [1.3, -0.4], [1.75, -6]],
      },
    ]);
  }, 1),
  // The firebox under it: the door thrown back on its hinge, the draught through it, and the roar, which swells as the
  // whistle over it eases. The two upper bands are the roar a phone plays; there is little of it over 1 kHz, where the blows
  // of the pass under it are heard.
  "firebox.open": fx(2700, 0, (s) => {
    knock(s, 0, 1150, 0.55, 0.016);
    struck(s, { at: 0, f: 318, peak: 0.5, ring: 0.2, dull: 0.9 });
    knock(s, 0.085, 800, 0.35, 0.016);
    struck(s, { at: 0.085, f: 262, peak: 0.42, ring: 0.26, dull: 1 });
    const at = 0.05;
    const long = 2.6;
    const roar = s.ctx.createGain();
    along(roar.gain, [[at, 0], [at + 0.2, 0.5], [at + 0.6, 0.55], [at + 0.95, 1], [at + 1.3, 0.75], [at + long, 0]]);
    s.chain(roar, s.filter("lowpass", 900, 0.6));
    for (const { type, freq, q, level, hz, depth } of [
      { type: "lowpass", freq: 105, q: 1.2, level: 1.7, hz: 9, depth: 0.45 },
      { type: "bandpass", freq: 330, q: 0.8, level: 0.95, hz: 13, depth: 0.5 },
      { type: "bandpass", freq: 820, q: 0.7, level: 0.26, hz: 17, depth: 0.6 },
    ] as const)
      s.noise(at, long).connect(s.filter(type, freq, q)).connect(wavering(s, at, long, level, hz, depth)).connect(roar);
    s.burst({ at, dur: 0.42, type: "bandpass", freq: 240, to: 900, q: 0.8, attack: 0.16, peak: 0.35 });
  }, 1),

  // Fire. A carriage catches: a breath drawn in, and then what it is known by, the fire taking hold: it flutters, and wood
  // snaps in it, never evenly. The breath alone is a card's swish to a phone.
  "fire.catch": fx(620, -8, (s) => {
    const takes = s.vary(0.1, 0.08);
    s.burst({ at: 0, dur: 0.006, type: "bandpass", freq: 1400, q: 1, attack: 0.001, peak: 0.5 });
    const drawn = s.ctx.createGain();
    along(drawn.gain, [[0, 0.03], [takes * 0.5, 0.25], [takes * 0.96, 0.85], [takes + 0.03, 0.1], [takes + 0.05, 0]]);
    s.noise(0, takes + 0.06).connect(s.filter("bandpass", 320, 1.1, { to: s.vary(1300, 0.08), at: 0, until: takes })).connect(drawn);
    s.chain(drawn);
    push(s, takes, 175, 66, 0.12, 0.7);
    // The flame: it leaps up, and is blown about.
    const flame = s.ctx.createGain();
    along(flame.gain, [[takes * 0.7, 0], [takes + 0.03, 1], [takes + 0.14, 0.62], [takes + 0.24, 0.8], [takes + 0.5, 0]]);
    s.chain(flame);
    for (const { freq, q, level, hz } of [
      { freq: 520, q: 1, level: 1.5, hz: 15 },
      { freq: 980, q: 1.2, level: 0.9, hz: 22 },
    ])
      s.noise(0, takes + 0.52).connect(s.filter("bandpass", s.vary(freq, 0.08), q)).connect(wavering(s, 0, takes + 0.52, level, hz, 0.8)).connect(flame);
    let at = takes + s.between(0.01, 0.03);
    while (at < takes + 0.46) {
      const k = s.between(0.4, 1) * (1.1 - (at - takes) * 1.2);
      s.burst({ at, dur: s.between(0.008, 0.024), type: "bandpass", freq: s.between(560, 1250), q: 3.2, attack: 0.0012, peak: 4 * k });
      at += s.between(0.016, 0.085);
    }
  }),
  // One burns up: the crack, its planks going, and what falls hissing on the track.
  "fire.burst": fx(560, -1, (s) => {
    blast(s, 0, 0.9, 1);
    planks(s, 0.028, 0.2, 5, 310, 640, 0.5);
    hiss(s, 0.12, 0.4, 0.3);
  }),
  // The last of a train: all of that, larger, and it comes down for longer.
  "fire.last": fx(1500, 0, (s) => {
    blast(s, 0, 1, 2.3);
    push(s, 0.02, 70, 31, 0.6, 0.55);
    s.burst({ at: 0.01, dur: 0.75, type: "lowpass", freq: 620, to: 130, q: 0.7, attack: 0.02, peak: 0.9 });
    s.burst({ at: 0.01, dur: 0.6, type: "bandpass", freq: 850, to: 330, q: 0.8, attack: 0.015, peak: 1.3 });
    planks(s, 0.035, 0.62, 11, 230, 560, 0.55);
    struck(s, { at: 0.47, f: 610, peak: 0.12, ring: 0.2, modes: BAR });
    hiss(s, 0.25, 1.15, 0.4);
  }, 2),

  // The lesson's ticket. Drawn from the roll: a slip of stiff paper, its edge flicked at the end.
  "lesson.ticket": fx(240, -10, (s) => {
    s.burst({ at: 0, dur: 0.17, type: "bandpass", freq: s.vary(2100, 0.06), to: 3400, q: 0.8, attack: 0.07, peak: 0.5 });
    s.grains({ at: 0.02, span: 0.13, count: 9, dur: [0.004, 0.009], freq: [2600, 5200], q: 2, db: [-20, -13] });
    const flick = s.between(0.165, 0.18);
    knock(s, flick, 2900, 0.5, 0.008);
    struck(s, { at: flick, f: 940, peak: 0.16, ring: 0.022, modes: BAR });
  }),
  // The conductor's punch: the jaws close through the card, and spring open.
  "lesson.punch": fx(190, -6, (s) => {
    knock(s, 0, 2100, 0.7, 0.007);
    struck(s, { at: 0, f: 1180, peak: 0.34, ring: 0.03, modes: BAR });
    push(s, 0, 240, 150, 0.03, 0.4);
    const opens = s.between(0.068, 0.08);
    knock(s, opens, 3100, 0.34, 0.006);
    struck(s, { at: opens, f: 1660, peak: 0.24, ring: 0.05, modes: BAR, dull: 0.9 });
  }),

  // The train at work. A card laid on a carriage: the pin dropped in the coupler, and the deck takes the weight.
  "train.lay": fx(210, -5, (s) => {
    knock(s, 0, 1500, 0.6, 0.011);
    struck(s, { at: 0, f: 505, peak: 0.6, ring: 0.06, modes: BAR, dull: 1 });
    s.modal(0, [{ f: s.vary(372, 0.04), decay: 0.07, amp: 0.55 }, { f: s.vary(822, 0.04), decay: 0.04, amp: 0.3 }]);
    push(s, 0, 190, 96, 0.08, 0.55);
    struck(s, { at: s.between(0.046, 0.058), f: 830, peak: 0.34, ring: 0.05, modes: BAR });
  }),
  // A machine's springs answer after its wheels check: two low iron strokes, the second softer, over 200 ms.
  "train.springs": fx(200, -3, (s) => {
    struck(s, { at: 0, f: 238, peak: 0.62, ring: 0.055, modes: BAR, dull: 1.25 });
    iron(s, 0.002, [720, 1080], 0.045, 0.16);
    struck(s, { at: 0.07, f: 318, peak: 0.34, ring: 0.04, modes: BAR, dull: 1.35 });
    iron(s, 0.072, [840, 1260], 0.03, 0.08);
  }),
  // An empty carriage knocks as the turn ends with nothing on the train: planks over nothing, and no iron rings with them.
  "train.hollow": fx(190, -4, (s) => {
    knock(s, 0, 820, 0.55, 0.012);
    struck(s, { at: 0, f: 236, peak: 0.8, ring: 0.055, modes: [1, 2.32, 3.9], dull: 1.5 });
    push(s, 0, 150, 92, 0.09, 0.5);
  }),
  // It couples: she is down on her flatcar and the knuckle has her, both at once, and that is the front of the sound; then
  // the slack runs out down the train. (The clank was 100 ms into it, and the carriage stood five frames before it was heard.)
  "train.couple": fx(420, -1.5, (s) => {
    knock(s, 0, 1050, 0.8, 0.018);
    knock(s, 0, 1900, 0.4, 0.008);
    struck(s, { at: 0, f: 204, peak: 0.9, ring: 0.17, dull: 0.85 });
    struck(s, { at: 0, f: 560, peak: 0.4, ring: 0.07, modes: BAR });
    iron(s, 0, [1180, 1770, 2590, 3480], 0.42, 0.2);
    push(s, 0, 150, 58, 0.14, 0.8);
    for (const [at, k] of [[0.085, 1], [0.142, 0.7], [0.195, 0.45]] as const) struck(s, { at: s.vary(at, 0.08), f: s.vary(560, 0.12), peak: 0.24 * k, ring: 0.035, modes: BAR });
  }),
  // A pass sets off: one beat of the exhaust, steep at its front and wet behind.
  "train.chuff": fx(330, -7, (s) => {
    const stack = s.filter("lowpass", 1500, 0.6);
    s.chain(stack);
    for (const { at, dur, from, to, attack, peak } of [
      { at: 0, dur: 0.24, from: 690, to: 300, attack: 0.01, peak: 1.7 },
      { at: 0.07, dur: 0.24, from: 1200, to: 560, attack: 0.05, peak: 0.24 },
    ]) {
      s.noise(at, dur + 0.02).connect(s.filter("bandpass", s.vary(from, 0.06), 0.9, { to, at, until: at + dur })).connect(s.env(at, attack, dur, peak)).connect(stack);
    }
    push(s, 0, 118, 62, 0.13, 0.35);
  }),

  // Money taken in: notes flicked onto the till's plate and its little pawl falling after them.
  "scrip.in": fx(170, -10, (s) => {
    for (const [at, peak] of [[0, 0.7], [s.between(0.038, 0.05), 0.55]] as const) s.burst({ at, dur: 0.03, type: "bandpass", freq: s.vary(2900, 0.08), to: 1900, q: 0.9, attack: 0.002, peak });
    const falls = s.between(0.074, 0.084);
    knock(s, falls, 2100, 0.4, 0.006);
    struck(s, { at: falls, f: 1480, peak: 0.42, ring: 0.05, modes: BAR, dull: 1 });
    struck(s, { at: falls, f: 470, peak: 0.3, ring: 0.04, modes: BAR });
  }),
  // She comes in to a stop: the shoes bite and sing on the wheels, lower as they slow, and what steam is left is let go.
  "train.brake": fx(700, -9, (s) => {
    const long = 0.4;
    const sings = s.ctx.createGain();
    along(sings.gain, [[0, 0], [0.05, 0.75], [0.27, 1], [long, 0]]);
    s.chain(sings);
    for (const [f, level] of [[1480, 1.1], [2230, 1.5], [3010, 0.8]] as const)
      s.noise(0, long).connect(s.filter("bandpass", s.vary(f, 0.03), 22, { to: f * 0.84, at: 0, until: long })).connect(wavering(s, 0, long, level * 3, 24, 0.6)).connect(sings);
    s.burst({ at: 0, dur: long, type: "bandpass", freq: 520, to: 260, q: 0.8, attack: 0.08, peak: 0.5 });
    push(s, long - 0.05, 104, 58, 0.12, 0.5);
    hiss(s, long - 0.03, 0.28, 0.55);
  }, 2),
  // The act's chart is unrolled: stiff paper drawn out in one go, and its edge let down.
  "chart.open": fx(480, -12, (s) => {
    s.burst({ at: 0, dur: 0.36, type: "bandpass", freq: s.vary(850, 0.06), to: s.vary(2300, 0.06), q: 0.7, attack: 0.09, peak: 0.8 });
    s.burst({ at: 0.03, dur: 0.3, type: "highpass", freq: 3600, q: 0.6, attack: 0.12, peak: 0.16 });
    const down = s.between(0.35, 0.37);
    s.burst({ at: down, dur: 0.05, type: "lowpass", freq: s.vary(1500, 0.08), q: 0.8, attack: 0.002, peak: 0.6 });
    push(s, down, 180, 120, 0.06, 0.3);
  }),

  // Cows. Hooves climbing onto planks: before and behind, in a hurry.
  "cow.hooves": fx(420, -6, (s) => {
    [0, 0.075, 0.18, 0.238].forEach((t, i) => {
      const at = i === 0 ? 0 : s.vary(t, 0.09);
      const k = [0.8, 1, 0.65, 0.85][i]!;
      const f = s.between(262, 330) * (i % 2 === 0 ? 1.16 : 1);
      struck(s, { at, f, peak: 0.8 * k, ring: 0.055, modes: [1, 2.3, 3.7], dull: 1.4 });
      s.burst({ at, dur: 0.014, type: "bandpass", freq: s.vary(980, 0.1), q: 1.4, attack: 0.0008, peak: 0.6 * k });
      push(s, at, 122, 82, 0.05, 0.5 * k);
    });
  }),
  // One thrown: she says so, once.
  "cow.moo": fx(900, -11, (s) => {
    const k = s.vary(1, 0.07);
    moo(s, [[0, 108 * k], [0.12, 114 * k], [0.3, 162 * k], [0.42, 158 * k], [0.66, 128 * k], [0.87, 96 * k]], 0.87);
  }),
  // Cows cashed: a bell of folded iron on a neck that is never still: a dull clank first, then two notes that don't agree;
  // shaken twice, the second time by half.
  "cow.bell": fx(620, -4, (s) => {
    for (const [at, peak] of [
      [0, 1],
      [s.between(0.15, 0.2), 0.5],
    ] as const) {
      s.modal(at, [
        { f: s.vary(378, 0.015), decay: 0.3, amp: 0.7 * peak },
        { f: s.vary(391, 0.015), decay: 0.22, amp: 0.4 * peak },
        { f: s.vary(641, 0.015), decay: 0.24, amp: 0.5 * peak },
        { f: s.vary(1093, 0.015), decay: 0.14, amp: 0.34 * peak },
      ]);
      iron(s, at, [1610, 2140, 2870], 0.07, 0.3 * peak);
      s.burst({ at, dur: 0.022, type: "bandpass", freq: s.vary(2100, 0.08), q: 0.8, attack: 0.0006, peak: 1.5 * peak });
      // The clapper is loose: it touches again at once.
      knock(s, at + s.between(0.014, 0.024), 1700, 0.7 * peak, 0.012);
    }
  }, 2),

  // Cinders into the ash pan: a clinker, and the heat going out of it.
  "ash.cinder": fx(430, -9, (s) => {
    const f = s.vary(1720, 0.05);
    for (const [at, k] of [
      [0, 1],
      [s.between(0.05, 0.066), 0.38],
    ] as const) {
      s.modal(at, [
        { f: f * (k < 1 ? 1.07 : 1), decay: 0.085, amp: 0.7 * k },
        { f: f * 1.83, decay: 0.05, amp: 0.36 * k },
        { f: f * 0.47, decay: 0.04, amp: 0.5 * k },
      ]);
      knock(s, at, 2300, 0.4 * k, 0.005);
    }
    s.burst({ at: 0.02, dur: 0.38, type: "bandpass", freq: 3300, to: 1700, q: 1, attack: 0.03, peak: 0.32 });
    s.grains({ at: 0.09, span: 0.24, count: 5, dur: [0.002, 0.005], freq: [1900, 3300], q: 2, db: [-19, -12] });
  }),
} as const satisfies Readonly<Record<string, Patch>>;


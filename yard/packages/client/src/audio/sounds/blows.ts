// Blows, by what does them (core's `HowDone`, and what his own cards throw), each in three weights: what is swung comes
// first and is at its loudest as it lands (`SWINGS`), the contact is the thing's own, and what it lands on answers, Block
// hard and dry, a body dull, and he with his breath. How loud a blow is within its weight, and past the heaviest, is
// audio/blows.ts's, from its number.

import type { Synth } from "../../../../shell/src/audio/synth.ts";
import { GLASS, at, band, breath, chips, cloth, edge, flesh, into, iron, knock, laid, metal, paper, pressed, push, room, stone, struck, wood } from "../strokes.ts";
import type { Patch } from "./patch.ts";
import { fx } from "./patch.ts";

/** How much of the heaviest each weight is. */
const HEFT = { 1: 0.5, 2: 0.74, 3: 1 } as const;
export type Heft = keyof typeof HEFT;

type Blow = (s: Synth, w: number) => void;

/** A growl in a small throat: a rasp whose flutter is the beast's. */
function growl(s: Synth, t: number, dur: number, f: number, peak: number): void {
  const o = s.osc("sawtooth", f, t, dur, f * 0.72), lp = s.filter("bandpass", f * 6.5, 1.1), g = s.swell(t, dur * 0.35, dur * 0.2, dur * 0.4, peak), am = s.ctx.createGain(), lfo = s.osc("square", s.vary(31, 0.1), t, dur), deep = s.ctx.createGain();
  am.gain.value = 0.55;
  deep.gain.value = 0.45;
  lfo.connect(deep).connect(am.gain);
  s.chain(o, lp, am, g);
}

/** Glass going to pieces: the break, and the pieces landing. */
function shatter(s: Synth, t: number, peak: number, span: number): void {
  s.burst({ at: t, dur: 0.03, type: "highpass", freq: 3200, attack: 0.0004, peak: peak * 0.8 });
  for (let i = 0; i < 5; i++) struck(s, { at: t + s.between(0, 0.014), f: s.between(1300, 3100), peak: peak * 0.4, ring: s.between(0.05, 0.13), modes: GLASS, dull: 0.7 });
  for (let i = 0; i < 9; i++) struck(s, { at: t + 0.05 + span * s.rng() ** 1.4, f: s.between(2300, 5600), peak: peak * s.between(0.06, 0.2), ring: s.between(0.03, 0.08), modes: GLASS, dull: 0.9 });
}

/** A pistol fired in a street: the crack, which is all of it for a moment; the powder behind it; and then the walls. */
function shot(s: Synth, w: number): void {
  const hot = pressed(s, 4);
  hot.burst({ at: 0, dur: 0.012, type: "highpass", freq: 1500, attack: 0.0002, peak: 2.2 });
  hot.burst({ at: 0, dur: 0.045 + 0.03 * w, type: "bandpass", freq: s.vary(1350, 0.08), q: 0.5, attack: 0.0003, peak: 2.4 });
  hot.burst({ at: 0.001, dur: 0.09 + 0.05 * w, type: "bandpass", freq: s.vary(430, 0.08), q: 0.6, attack: 0.0006, peak: 1.8 * w });
  push(hot, 0, 165, 52, 0.09 + 0.06 * w, 0.7 * w);
  const street = room(at(s, 0.12 + 0.05 * w), { long: 0.8 + 0.8 * w, wet: 1.6, bright: 3400, near: 0.05, thin: 420 });
  street.burst({ at: 0, dur: 0.06, type: "bandpass", freq: 1300, q: 0.4, attack: 0.0004, peak: 1.6 });
  // And the next street's.
  street.burst({ at: 0.19 + 0.04 * w, dur: 0.05, type: "bandpass", freq: 800, q: 0.6, attack: 0.004, peak: 0.45 });
}

const BLOWS = {
  fist: (s, w) => {
    flesh(s, 0, w);
    knock(s, 0, 2100, 0.9 * w, 0.01);
    cloth(s, 0.012, 0.09, 0.35);
  },
  // A sap, a stick, a bat, the butt of something: wood or lead with a man's arm behind it.
  club: (s, w) => {
    wood(s, 0, s.vary(262 - 60 * w, 0.05), 1.15, 0.045);
    knock(s, 0, 1150, 1.5, 0.014, 1.1);
    flesh(s, 0.002, w * 0.85);
  },
  // Steel, thin: it is the cloth one hears.
  knife: (s, w) => {
    band(s, { at: 0, dur: 0.09 + 0.05 * w, freq: [[0, 5600], [0.09 + 0.05 * w, 2300]], q: 1.6, loud: [[0, 0.2], [0.012, 1.5], [0.09 + 0.05 * w, 0]] });
    metal(s, 0, s.vary(3300, 0.03), 0.12, 0.35);
    s.grains({ at: 0.008, span: 0.06 + 0.04 * w, count: 10, dur: [0.003, 0.01], freq: [1300, 3000], q: 1.6, db: [-9, 0] });
    s.burst({ at: 0.004, dur: 0.05 + 0.04 * w, type: "bandpass", freq: s.vary(520, 0.08), q: 0.9, attack: 0.002, peak: 1.3 * w });
    push(s, 0.003, 128, 60, 0.07, 0.4 * w);
  },
  // Iron with a point to it: it bites, and pulls.
  hook: (s, w) => {
    struck(s, { at: 0, f: s.vary(590, 0.03), peak: 0.5, ring: 0.2, dull: 0.8 });
    knock(s, 0, 2600, 1.1, 0.008);
    flesh(s, 0.002, w * 0.8);
    s.grains({ at: 0.05, span: 0.1 + 0.06 * w, count: 16, dur: [0.004, 0.012], freq: [900, 2700], q: 1.8, db: [-9, 0], accel: 0.8 });
  },
  hatchet: (s, w) => {
    wood(s, 0, s.vary(176, 0.05), 1.2, 0.06);
    struck(s, { at: 0, f: s.vary(1240, 0.03), peak: 0.35, ring: 0.14, dull: 0.8 });
    flesh(s, 0.001, w * 0.9);
    chips(s, 0.03, 0.12, 6, [-16, -7], [700, 2200]);
  },
  // Teeth.
  bite: (s, w) => {
    for (const t of [0, 0.017]) {
      knock(s, t, 2300, 1.1, 0.008, 1.3);
      struck(s, { at: t, f: s.vary(1420, 0.05), peak: 0.28, ring: 0.025 });
    }
    s.grains({ at: 0.015, span: 0.07 + 0.04 * w, count: 12, dur: [0.005, 0.016], freq: [450, 1500], q: 1.4, db: [-8, 0] });
    flesh(s, 0.012, w * 0.6);
    growl(s, 0.03, 0.2 + 0.1 * w, 128 - 40 * w, 0.8);
  },
  bottle: (s, w) => {
    knock(s, 0, 1500, 1.2, 0.012);
    flesh(s, 0, w * 0.75);
    shatter(s, 0.004, 1.1, 0.16 + 0.12 * w);
  },
  gun: shot,
  flame: (s, w) => {
    const long = 0.32 + 0.22 * w;
    band(s, { at: 0, dur: long, freq: [[0, 260], [0.07, 760], [long, 330]], q: 0.5, loud: [[0, 0.3], [0.045, 2.4], [long * 0.5, 1.2], [long, 0]], shake: { hz: 26, depth: 0.55 } });
    band(s, { at: 0, dur: long * 0.7, freq: [[0, 1500], [long * 0.7, 3200]], q: 0.6, loud: [[0, 0.1], [0.04, 0.6], [long * 0.7, 0]] });
    push(s, 0, 96, 42, 0.16 + 0.1 * w, 0.8 * w);
    s.grains({ at: 0.05, span: long, count: 16, dur: [0.002, 0.008], freq: [1400, 5200], q: 1.3, db: [-15, -3] });
  },
  water: (s, w) => {
    const long = 0.3 + 0.2 * w;
    s.burst({ at: 0, dur: 0.09 + 0.05 * w, type: "bandpass", freq: s.vary(640, 0.08), q: 0.5, attack: 0.002, peak: 2 });
    band(s, { at: 0.02, dur: long, freq: [[0.02, 1900], [0.02 + long, 700]], q: 0.7, loud: [[0.02, 0.2], [0.06, 1], [0.02 + long, 0]], shake: { hz: 44, depth: 0.85 } });
    push(s, 0, 108, 46, 0.14, 0.8 * w);
    for (let i = 0; i < 9; i++) {
      const t = 0.1 + long * s.rng(), f = s.between(500, 1300);
      s.tone({ type: "sine", freq: f, to: f * 1.7, at: t, dur: 0.045, peak: s.between(0.06, 0.18), attack: 0.0015 });
    }
  },
  earth: (s, w) => {
    stone(s, 0, w, 118, 44);
    s.burst({ at: 0.004, dur: 0.16, type: "lowpass", freq: 520, q: 0.6, attack: 0.012, peak: 0.9 });
    chips(s, 0.03, 0.26 + 0.16 * w, 14, [-17, -5], [500, 2400]);
  },
  // A hand that is not warm: it takes hold of the coat, and the breath goes in.
  reach: (s, w) => {
    push(s, 0, 74, 38, 0.24 + 0.1 * w, 1);
    s.burst({ at: 0, dur: 0.06, type: "bandpass", freq: s.vary(380, 0.08), q: 0.8, attack: 0.002, peak: 1.6 * w });
    cloth(s, 0, 0.16, 1.1, 900);
    breath(s, 0.05, 0.26 + 0.1 * w, 560, 1250, 0.4);
    for (const f of [1244, 1318]) s.tone({ type: "sine", freq: s.vary(f, 0.004), at: 0.01, dur: 0.4, peak: 0.07, attack: 0.05 });
  },
  // What he throws: a ledger, a bundle of files.
  book: (s, w) => {
    laid(s, 0, 0.7 + 0.8 * w, 1500);
    flesh(s, 0, w * 0.6);
    paper(s, 0.02, 0.17, 2500, 1100, 0.9);
    for (let i = 0; i < 4; i++) edge(s, 0.05 + 0.045 * i + s.between(0, 0.015), 1900, 0.4);
  },
  // Dynamite.
  blast: (s, w) => {
    const hot = pressed(s, 4), street = room(at(s, 0.2), { long: 1.4 + 0.8 * w, wet: 1.6, bright: 1900, near: 0.04, thin: 260 });
    hot.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 1100, q: 0.4, attack: 0.0004, peak: 2.4 });
    hot.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 330, q: 0.5, attack: 0.0015, peak: 2.4 });
    push(hot, 0, 112, 30, 0.42, 1);
    street.burst({ at: 0, dur: 0.12, type: "bandpass", freq: 700, q: 0.4, attack: 0.0006, peak: 1.8 });
    chips(s, 0.18, 0.9, 26, [-21, -9], [400, 2600]);
  },
} as const satisfies Readonly<Record<string, Blow>>;

/** What does a blow, as it is heard. */
export type Doer = keyof typeof BLOWS;
export const DOERS = Object.keys(BLOWS) as readonly Doer[];

/** How long each is drawn, by weight, ms. */
const LONG: Readonly<Record<Doer, readonly [number, number, number]>> = {
  fist: [260, 320, 440],
  club: [270, 330, 450],
  knife: [260, 320, 420],
  hook: [300, 380, 480],
  hatchet: [290, 350, 460],
  bite: [320, 360, 420],
  bottle: [380, 440, 520],
  gun: [820, 1050, 1350],
  flame: [520, 640, 760],
  water: [480, 580, 700],
  earth: [420, 520, 640],
  reach: [460, 520, 600],
  book: [300, 340, 400],
  blast: [1500, 1700, 2000],
};

/** The Block it lands on, by what lands: a fist on forearms and leather, steel on something harder, a slug in a door. */
const GUARDS = {
  blunt: (s, w) => {
    wood(s, 0, s.vary(330 - 70 * w, 0.05), 1.2, 0.05);
    knock(s, 0, 1900, 2, 0.011, 0.9);
    push(s, 0, 170, 100, 0.05 + 0.04 * w, 0.4 * w);
    cloth(s, 0.01, 0.07, 0.3, 800);
  },
  edge: (s, w) => {
    metal(s, 0, s.vary(1720, 0.03), 0.16 + 0.08 * w, 1);
    iron(s, 0, [2480, 3910, 5230], 0.2, 0.2);
    wood(s, 0.001, 240, 0.9, 0.05);
    band(s, { at: 0.015, dur: 0.11, freq: [[0.015, 3800], [0.125, 5400]], q: 3, loud: [[0.015, 0], [0.04, 0.5], [0.125, 0]], shake: { hz: 120, depth: 0.8 } });
  },
  shot: (s, w) => {
    shot(s, w * 0.6);
    wood(s, 0.03, 290, 1, 0.05);
    chips(s, 0.035, 0.16, 9, [-12, -2], [900, 3000]);
    // The slug going on somewhere else.
    s.tone({ type: "sine", freq: s.vary(3000, 0.08), to: 1500, at: 0.05, dur: 0.24, peak: 0.16, attack: 0.012 });
  },
} as const satisfies Readonly<Record<string, Blow>>;
export type Guard = keyof typeof GUARDS;

/** What a man lets out when it gets through to him, `w` of it. */
function hurt(s: Synth, w: number): void {
  const long = 0.13 + 0.2 * w, f = s.vary(112, 0.06);
  breath(s, 0, long, 980 - 160 * w, 420, 1.1);
  // The voice in it: hardly more than the throat closing.
  const o = s.osc("sawtooth", f * 1.18, 0, long * 0.8, f * 0.76), g = s.env(0.004, 0.012, long * 0.8, 0.6 * w), a = s.filter("bandpass", 540, 3), b = s.filter("bandpass", 1080, 4);
  o.connect(a);
  o.connect(b);
  a.connect(g);
  b.connect(g);
  g.connect(s.out);
  cloth(s, 0.05, 0.12, 0.25);
}

/** What is swung, thrown or drawn before a blow, and when it is at its loudest, in ms: that moment is laid on the contact. */
export const SWINGS = { arm: 130, heavy: 200, blade: 105, cock: 210, snarl: 190, draw: 230, fuse: 260, throw: 170 } as const;
export type Swing = keyof typeof SWINGS;

const whoosh = (s: Synth, peakS: number, freq: readonly [number, number, number], q: number, loud: number): void =>
  band(s, { at: 0, dur: peakS + 0.03, freq: [[0, freq[0]], [peakS, freq[1]], [peakS + 0.03, freq[2]]], q, loud: [[0, 0], [peakS * 0.55, loud * 0.35], [peakS, loud], [peakS + 0.03, 0]] });

const swings: Readonly<Record<Swing, (s: Synth, peakS: number) => void>> = {
  arm: (s, p) => {
    whoosh(s, p, [260, s.vary(820, 0.1), 600], 1.1, 1);
    cloth(s, 0, p, 0.4, 900);
  },
  heavy: (s, p) => {
    whoosh(s, p, [170, s.vary(540, 0.1), 380], 1.2, 1.2);
    whoosh(s, p, [600, 1500, 1100], 1, 0.25);
    cloth(s, 0, p * 0.8, 0.45, 750);
  },
  blade: (s, p) => whoosh(s, p, [1300, s.vary(3900, 0.1), 3000], 2.2, 1),
  // The hammer drawn back, well before it falls.
  cock: (s) => {
    metal(s, 0, s.vary(2300, 0.04), 0.025, 0.7);
    metal(s, 0.052, s.vary(1500, 0.04), 0.045, 1);
    knock(s, 0.052, 900, 0.6, 0.012);
  },
  snarl: (s, p) => {
    growl(s, 0, p + 0.03, s.vary(150, 0.1), 1);
    whoosh(s, p, [500, 1200, 900], 1.3, 0.4);
  },
  // Air going in: before fire, before a cold hand.
  draw: (s, p) => breath(s, 0, p + 0.02, 420, s.vary(1050, 0.1), 1),
  fuse: (s, p) => {
    s.grains({ at: 0, span: p, count: 34, dur: [0.003, 0.012], freq: [3000, 7000], q: 1.2, db: [-9, 0], accel: 0.9 });
    band(s, { at: 0, dur: p + 0.02, freq: [[0, 4200], [p + 0.02, 5200]], q: 0.9, loud: [[0, 0.2], [p, 0.8], [p + 0.02, 0]], shake: { hz: 60, depth: 0.6 } });
  },
  throw: (s, p) => {
    cloth(s, 0, 0.08, 0.6, 950);
    paper(s, 0.03, p, 900, 2200, 0.9);
  },
};

const HEFTS = [1, 2, 3] as const;
type BlowName = `blow.${Doer}.${Heft}`;
type GuardName = `guard.${Guard}.${Heft}`;
type HurtName = `hurt.${Heft}`;
type SwingName = `swing.${Swing}`;

const table = <K extends string>(rows: readonly (readonly [K, Patch])[]): Readonly<Record<K, Patch>> => Object.fromEntries(rows) as unknown as Readonly<Record<K, Patch>>;

/** What goes off by itself is pressed where it is made. */
const FIRED: ReadonlySet<Doer> = new Set<Doer>(["gun", "blast"]);
/** The strokes of a blow made one, and the wall behind them, nearer the harder it is. */
const thick = (s: Synth, w: number): Synth => pressed(room(s, { long: 0.16 + 0.16 * w, wet: 0.1 + 0.16 * w, bright: 2200, near: 0.006 }), 1.4 + 1.6 * w);

/** What a lighter blow stands under the heaviest by itself, before its number has its say; and a shot over any. */
const UNDER = { 1: -2, 2: -1, 3: 0 } as const;
const OVER: Partial<Readonly<Record<Doer, number>>> = { gun: 2.5, blast: 2.5 };

export const BLOW_SOUNDS: Readonly<Record<BlowName | GuardName | HurtName | SwingName | "blow.deep", Patch>> = {
  // The floor under a heavy one, whatever struck it (`deepOf`).
  "blow.deep": fx(640, -1, (s) => {
    push(s, 0.004, 78, 34, 0.5, 1.2);
    push(s, 0.004, 156, 68, 0.2, 0.5);
    s.burst({ at: 0.004, dur: 0.16, type: "lowpass", freq: 210, q: 0.6, attack: 0.004, peak: 0.8 });
  }),
  ...table(DOERS.flatMap((how) => HEFTS.map((h) => [`blow.${how}.${h}`, fx(LONG[how][h - 1]!, UNDER[h] + (OVER[how] ?? 0), (s) => BLOWS[how](FIRED.has(how) ? s : thick(s, HEFT[h]), HEFT[h]))] as const))),
  ...table((Object.keys(GUARDS) as Guard[]).flatMap((g) => HEFTS.map((h) => [`guard.${g}.${h}`, fx(g === "shot" ? 700 : 260 + 60 * h, UNDER[h] - 2.5, (s) => GUARDS[g](g === "shot" ? s : thick(s, HEFT[h]), HEFT[h]))] as const))),
  ...table(HEFTS.map((h) => [`hurt.${h}`, fx(200 + 90 * h, -12 + 2 * h, (s) => hurt(s, HEFT[h]))] as const)),
  ...table((Object.keys(SWINGS) as Swing[]).map((k) => [`swing.${k}`, fx(SWINGS[k] + (k === "cock" ? 0 : 40), k === "cock" ? -11 : -14, (s) => swings[k](s, SWINGS[k] / 1000))] as const)),
};

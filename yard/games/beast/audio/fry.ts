// The voices of the small fry (2026-12-24; mechanics/cage/foes): ten small numbers of the first hallways, each heard as the
// one odd thing it is, so that with his eyes shut he knows which of them it was: as it comes for him, and as its rule works.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import { PREFIX } from "../content/keys.ts";

export const FRY_SOUNDS = [
  "fry.rub", "fry.scream", "fry.shutters", "fry.band", "fry.plush", "fry.rolls", "fry.pins", "fry.jar", "fry.whoomp", "fry.coo", "fry.wasps", "fry.gulls", "fry.cat", "fry.driver",
  "fry.flame", "fry.sprinkle",
] as const;
export type FrySound = (typeof FRY_SOUNDS)[number];

/** What each comes for him with, by its enemy id: its own voice, where the rest have their kind of body's (cues.ts `COMES_SOUND`). */
export const FRY_COMES: Readonly<Record<string, FrySound>> = {
  [`${PREFIX}balloons`]: "fry.rub",
  [`${PREFIX}hut`]: "fry.shutters",
  [`${PREFIX}gorilla`]: "fry.band",
  [`${PREFIX}king`]: "fry.rolls",
  [`${PREFIX}pin`]: "fry.pins",
  [`${PREFIX}lizard`]: "fry.jar",
  [`${PREFIX}penguin`]: "fry.whoomp",
  [`${PREFIX}scout`]: "fry.wasps",
  [`${PREFIX}a2_gull`]: "fry.gulls",
  [`${PREFIX}a2_suit`]: "fry.cat",
  [`${PREFIX}a3_scrap`]: "fry.driver",
  // The two the Doorman lets in at the front gate (2026-12-26).
  [`${PREFIX}a3_scp_457`]: "fry.flame",
  [`${PREFIX}a3_celebrant`]: "fry.sprinkle",
};

const fx = (ms: number, level: number, draw: (s: Synth) => void): Patch => ({ ms, variants: 3, level, draw });

/** A pin of old maple, struck: a dry knock with a hollow under it. */
const pin = (s: Synth, at: number, f: number, amp: number): void => {
  s.modal(at, [{ f: s.vary(f, 0.05), decay: 0.07, amp }, { f: s.vary(f * 2.3, 0.05), decay: 0.035, amp: amp * 0.7 }, { f: s.vary(f * 4.1, 0.05), decay: 0.015, amp: amp * 0.5 }]);
};
/** One cry of a gull: up, over and down again. */
const gull = (s: Synth, at: number, f: number, dur: number, peak: number): void => {
  const up = s.osc("sawtooth", f * 0.8, at, dur * 0.35, f * 1.18), down = s.osc("sawtooth", f * 1.18, at + dur * 0.35, dur * 0.65, f * 0.7);
  for (const [o, from, long] of [[up, at, dur * 0.35], [down, at + dur * 0.35, dur * 0.65]] as const) s.chain(o, s.filter("bandpass", f * 2.1, 1.8), s.swell(from, 0.012, long * 0.6, long * 0.35, peak));
};

export const FRY_PATCHES: { readonly [K in FrySound]: Patch } = {
  // A thumb rubbed over a balloon: it sticks, squeaks and sticks again, twice.
  "fry.rub": fx(420, -8, (s) => {
    for (const [at, f, to] of [[0, 620, 980], [0.2, 760, 1320]] as const) {
      const o = s.osc("sawtooth", s.vary(f, 0.05), at, 0.17, to);
      s.chain(o, s.filter("bandpass", to * 1.4, 3), s.swell(at, 0.012, 0.11, 0.05, 0.7));
      for (let t = 0; t < 0.16; t += s.vary(0.011, 0.2)) s.burst({ at: at + t, dur: 0.005, type: "bandpass", freq: s.vary(2300, 0.1), q: 3, attack: 0.0005, peak: 0.5 });
    }
  }),
  // They pop, one after another as they are seen to (client/skin/fodder/balloons.ts), and what comes out of them is one scream of a person: a high voice that breaks and falls.
  "fry.scream": fx(900, -5, (s) => {
    for (const [i, at] of [0, 0.035, 0.068, 0.12, 0.155, 0.21, 0.265].entries()) {
      s.burst({ at, dur: 0.018, type: "highpass", freq: s.vary(900, 0.15), attack: 0.0003, peak: i === 0 ? 1 : 0.62 });
      s.modal(at, [{ f: s.vary(i === 0 ? 420 : 520, 0.12), decay: 0.03, amp: i === 0 ? 0.6 : 0.4 }]);
    }
    const f = s.vary(1020, 0.06), throat = s.ctx.createGain();
    throat.gain.value = 1;
    for (const m of [1, 1.013]) s.osc("sawtooth", f * m, 0.03, 0.78, f * m * 0.62).connect(throat);
    const shakes = s.ctx.createGain();
    shakes.gain.value = 0.35;
    s.osc("sine", s.vary(31, 0.1), 0.03, 0.78).connect(shakes).connect(throat.gain);
    for (const [band, q, amp] of [[1250, 4, 0.7], [2700, 6, 0.45], [3600, 7, 0.25]] as const) s.chain(throat, s.filter("bandpass", band, q), s.swell(0.03, 0.02, 0.42, 0.34, amp));
    s.burst({ at: 0.03, dur: 0.6, type: "bandpass", freq: 3100, to: 1900, q: 1.4, attack: 0.03, peak: 0.25 });
  }),
  // Wooden shutters that bang as a hen clucks: three quick and a long one.
  "fry.shutters": fx(480, -4, (s) => {
    for (const [at, f, amp] of [[0, 330, 0.6], [0.09, 300, 0.6], [0.18, 350, 0.65], [0.31, 240, 1]] as const) {
      s.modal(at, [{ f: s.vary(f, 0.04), decay: 0.06, amp }, { f: s.vary(f * 1.9, 0.05), decay: 0.04, amp: amp * 0.7 }, { f: s.vary(f * 3.7, 0.05), decay: 0.02, amp: amp * 0.4 }]);
      s.burst({ at, dur: 0.02, type: "bandpass", freq: 1500, q: 0.9, attack: 0.0006, peak: amp * 0.6 });
    }
    s.tone({ type: "triangle", freq: 900, to: 1250, at: 0.4, dur: 0.07, attack: 0.01, peak: 0.2 });
  }),
  // A rubber band let go: a twang that wobbles down, and the slap at its end.
  "fry.band": fx(380, -7, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "highpass", freq: 2400, attack: 0.0004, peak: 0.7 });
    for (const [m, amp] of [[1, 0.8], [2.02, 0.5], [3.05, 0.3]] as const) s.tone({ type: "triangle", freq: s.vary(310, 0.05) * m, to: 190 * m, at: 0, dur: 0.24 / m ** 0.3, attack: 0.001, peak: amp });
    s.burst({ at: 0.2, dur: 0.05, type: "bandpass", freq: 1100, q: 1, attack: 0.0008, peak: 0.6 });
  }),
  // A stuffed toy that drops its gear and flops down on a carpet, and one squeak left in it.
  "fry.plush": fx(560, -8, (s) => {
    s.modal(0, [{ f: s.vary(1500, 0.04), decay: 0.06, amp: 0.35 }, { f: s.vary(2350, 0.04), decay: 0.04, amp: 0.25 }]);
    s.burst({ at: 0.14, dur: 0.13, type: "lowpass", freq: 900, attack: 0.006, peak: 1 });
    s.burst({ at: 0.15, dur: 0.1, type: "bandpass", freq: 420, q: 0.8, attack: 0.004, peak: 0.7 });
    s.tone({ type: "triangle", freq: 780, to: 520, at: 0.32, dur: 0.2, attack: 0.03, peak: 0.4 });
  }),
  // A ball on a wooden lane: a rumble that comes nearer, board by board.
  "fry.rolls": fx(620, -4, (s) => {
    s.burst({ at: 0, dur: 0.56, type: "bandpass", freq: 210, to: 520, q: 1.1, attack: 0.3, peak: 0.9 });
    for (let i = 0; i < 11; i++) s.modal(0.03 + i * 0.05, [{ f: s.vary(250 + i * 16, 0.04), decay: 0.03, amp: 0.2 + i * 0.05 }, { f: s.vary(900 + i * 30, 0.05), decay: 0.012, amp: 0.1 + i * 0.03 }]);
  }),
  // Pins go down: three knocks into each other, and one that rocks before it lies.
  "fry.pins": fx(460, -5, (s) => {
    for (const [at, f, amp] of [[0, 760, 1], [0.045, 900, 0.8], [0.1, 690, 0.8], [0.22, 820, 0.45], [0.29, 800, 0.3], [0.34, 810, 0.2]] as const) pin(s, at + s.between(0, 0.008), f, amp);
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: 2600, q: 1, attack: 0.0005, peak: 0.5 });
  }),
  // A jar of coins, shaken twice.
  "fry.jar": fx(430, -7, (s) => {
    for (const from of [0, 0.19]) for (let i = 0; i < 13; i++) {
      const at = from + i * 0.011 + s.between(0, 0.006), f = s.vary(3900, 0.28);
      s.modal(at, [{ f, decay: 0.035, amp: 0.4 }, { f: f * 1.62, decay: 0.02, amp: 0.25 }]);
    }
    for (const at of [0.01, 0.2]) s.modal(at, [{ f: s.vary(1180, 0.03), decay: 0.05, amp: 0.5 }]);
  }),
  // A gas ring that lights a second too late: a hiss, a click, and all of it at once.
  "fry.whoomp": fx(820, -3, (s) => {
    s.burst({ at: 0, dur: 0.17, type: "highpass", freq: 3200, attack: 0.05, peak: 0.2 });
    s.burst({ at: 0.16, dur: 0.008, type: "bandpass", freq: 2600, q: 2, attack: 0.0004, peak: 0.6 });
    s.burst({ at: 0.18, dur: 0.55, type: "lowpass", freq: 1900, to: 240, attack: 0.012, peak: 1 });
    s.tone({ type: "sine", freq: 150, to: 58, at: 0.18, dur: 0.42, attack: 0.006, peak: 0.9 });
    s.tone({ type: "triangle", freq: 330, to: 130, at: 0.18, dur: 0.24, attack: 0.006, peak: 0.7 });
  }),
  // One short coo, polite, that goes up at its end: it has asked, and it will wait.
  "fry.coo": fx(400, -9, (s) => {
    for (const [at, f, to, dur] of [[0, 330, 300, 0.13], [0.17, 320, 480, 0.17]] as const) {
      s.tone({ type: "triangle", freq: s.vary(f, 0.03), to, at, dur, attack: 0.02, peak: 0.9 });
      s.tone({ type: "sine", freq: f * 2.01, to: to * 2.01, at, dur, attack: 0.02, peak: 0.35 });
      s.burst({ at, dur: dur * 0.7, type: "bandpass", freq: 900, q: 2, attack: 0.02, peak: 0.15 });
    }
  }),
  // Wasps in a cardboard box: a volley of very small guns.
  "fry.wasps": fx(440, -7, (s) => {
    const o = s.osc("sawtooth", s.vary(255, 0.05), 0, 0.4, 330);
    s.chain(o, s.filter("bandpass", 1500, 2.2), s.swell(0, 0.02, 0.28, 0.1, 0.35));
    for (let i = 0; i < 15; i++) {
      const at = i * 0.025 + s.between(0, 0.006);
      s.burst({ at, dur: 0.009, type: "bandpass", freq: s.vary(2500, 0.12), q: 1.6, attack: 0.0004, peak: 0.8 });
      s.modal(at, [{ f: s.vary(480, 0.06), decay: 0.012, amp: 0.35 }]);
    }
  }),
  // Gulls over a chip stall: one, and another that wants it.
  "fry.gulls": fx(640, -7, (s) => {
    gull(s, 0, s.vary(980, 0.04), 0.24, 0.8);
    gull(s, 0.22, s.vary(1180, 0.04), 0.17, 0.6);
    gull(s, 0.38, s.vary(1090, 0.04), 0.22, 0.75);
    for (let i = 0; i < 4; i++) s.burst({ at: 0.04 + i * 0.11, dur: 0.06, type: "bandpass", freq: 520, q: 0.9, attack: 0.02, peak: 0.25 });
  }),
  // Four soft paws off a cupboard, and a short hiss; the man makes no sound at all.
  "fry.cat": fx(400, -8, (s) => {
    for (const [i, at] of [0, 0.045, 0.11, 0.15].entries()) {
      s.burst({ at, dur: 0.03, type: "lowpass", freq: 700, attack: 0.002, peak: 0.9 - 0.1 * i });
      s.modal(at, [{ f: s.vary(190, 0.05), decay: 0.04, amp: 0.6 - 0.06 * i }]);
    }
    s.burst({ at: 0.2, dur: 0.18, type: "highpass", freq: 3800, attack: 0.03, peak: 0.45 });
  }),
  // An electric screwdriver: up to speed, a screw that bites, and its clutch.
  "fry.driver": fx(520, -7, (s) => {
    const o = s.osc("sawtooth", 190, 0, 0.38, 640);
    s.chain(o, s.filter("bandpass", 1500, 1.3), s.swell(0, 0.03, 0.27, 0.08, 0.6));
    s.burst({ at: 0, dur: 0.36, type: "bandpass", freq: 2900, to: 4200, q: 3, attack: 0.05, peak: 0.3 });
    for (let i = 0; i < 6; i++) s.modal(0.36 + i * 0.022, [{ f: s.vary(1750, 0.03), decay: 0.018, amp: 0.7 - 0.07 * i }, { f: s.vary(3300, 0.03), decay: 0.01, amp: 0.4 }]);
  }),
  // A handful of its own fire, pulled loose and thrown: one soft flap, and it flutters over, brighter as it comes.
  "fry.flame": fx(340, -10, (s) => {
    s.burst({ at: 0, dur: 0.07, type: "lowpass", freq: 700, to: 260, attack: 0.006, peak: 0.8 });
    s.chain(s.noise(0.04, 0.29), s.filter("bandpass", 480, 0.9, { to: 1900, at: 0.04, until: 0.3 }), s.swell(0.04, 0.2, 0.02, 0.06, 0.8));
    for (let i = 0; i < 6; i++) s.burst({ at: 0.06 + i * 0.038, dur: 0.03, type: "bandpass", freq: s.vary(560 + 90 * i, 0.08), q: 1.1, attack: 0.008, peak: 0.5 });
    s.grains({ at: 0.08, span: 0.22, count: 12, dur: [0.002, 0.005], freq: [2200, 5600], q: 3, db: [-20, -8] });
  }),
  // The silver ball knocks twice on the rim of the pail, and what it took up goes over in one wet flick.
  "fry.sprinkle": fx(360, -6, (s) => {
    for (const [at, amp] of [[0, 0.6], [0.06, 0.4]] as const) s.modal(at, [{ f: s.vary(2650, 0.02), decay: 0.09, amp }, { f: s.vary(4180, 0.02), decay: 0.05, amp: amp * 0.6 }, { f: s.vary(6900, 0.02), decay: 0.025, amp: amp * 0.3 }]);
    s.burst({ at: 0.15, dur: 0.16, type: "bandpass", freq: 1500, to: 4200, q: 0.9, attack: 0.07, peak: 0.55 });
    s.grains({ at: 0.2, span: 0.14, count: 26, dur: [0.002, 0.006], freq: [2600, 6800], q: 4, db: [-16, -5] });
  }),
};

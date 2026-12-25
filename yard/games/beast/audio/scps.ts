// The voices of fourteen more numbers (2026-12-24; mechanics/cage/foes), each heard as the one odd thing it is, so that with his eyes
// shut he knows which of them it was: as it comes for him, and as its rule works (cues.ts `SIGN_SOUND`).

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import { PREFIX } from "../content/keys.ts";

export const SCPS_SOUNDS = [
  "scps.squonk", "scps.robot", "scps.brass", "scps.ink", "scps.grub", "scps.hawk", "scps.hider", "scps.snake", "scps.squid", "scps.corgi", "scps.goat", "scps.gator", "scps.truck", "scps.crab",
  "scps.bows", "scps.thunder", "scps.fine", "scps.paper", "scps.lock", "scps.puddle", "scps.hinges", "scps.fetches", "scps.smash", "scps.claw",
] as const;
export type ScpsSound = (typeof SCPS_SOUNDS)[number];

/** What each comes for him with, by its enemy id, as the small fry's (fry.ts `FRY_COMES`). */
export const SCPS_COMES: Readonly<Record<string, ScpsSound>> = {
  [`${PREFIX}squonk`]: "scps.squonk",
  [`${PREFIX}a2_robot`]: "scps.robot",
  [`${PREFIX}a2_brass`]: "scps.brass",
  [`${PREFIX}a2_ink`]: "scps.ink",
  [`${PREFIX}a2_grub`]: "scps.grub",
  [`${PREFIX}a2_hawk`]: "scps.hawk",
  [`${PREFIX}a2_hider`]: "scps.hider",
  [`${PREFIX}a2_snake`]: "scps.snake",
  [`${PREFIX}a3_squid`]: "scps.squid",
  [`${PREFIX}a3_corgi`]: "scps.corgi",
  [`${PREFIX}a3_goat`]: "scps.goat",
  [`${PREFIX}a3_gator`]: "scps.gator",
  [`${PREFIX}a3_truck`]: "scps.truck",
  [`${PREFIX}a3_crab`]: "scps.crab",
};

const fx = (ms: number, level: number, draw: (s: Synth) => void): Patch => ({ ms, variants: 3, level, draw });
/** A knock on something hollow. */
const knock = (s: Synth, at: number, f: number, amp: number, decay = 0.06): void =>
  s.modal(at, [{ f: s.vary(f, 0.04), decay, amp }, { f: s.vary(f * 2.4, 0.05), decay: decay * 0.6, amp: amp * 0.6 }, { f: s.vary(f * 4.3, 0.05), decay: decay * 0.3, amp: amp * 0.35 }]);

export const SCPS_PATCHES: { readonly [K in ScpsSound]: Patch } = {
  // ---- as their rules work
  // SCP-1370 is somebody else: a clatter as it goes over, and two proud notes out of a bad little speaker.
  "scps.bows": fx(760, -7, (s) => {
    for (const [k, f] of [1310, 870, 1990].entries()) knock(s, k * 0.05, f, 0.6, 0.04);
    for (const [at, f, dur] of [[0.3, 392, 0.13], [0.45, 587, 0.26]] as const) {
      const o = s.osc("square", s.vary(f, 0.01), at, dur, f);
      s.chain(o, s.filter("bandpass", 1500, 1.4), s.swell(at, 0.008, dur * 0.6, dur * 0.35, 0.55));
    }
  }),
  // His own noise comes back out of SCP-4384: it draws breath, and there is thunder in a small room.
  "scps.thunder": fx(980, -5, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 500, to: 2600, q: 1.1, attack: 0.17, peak: 0.35 });
    s.burst({ at: 0.2, dur: 0.06, type: "highpass", freq: 1400, attack: 0.0008, peak: 0.8 });
    s.burst({ at: 0.21, dur: 0.72, type: "lowpass", freq: 520, to: 110, attack: 0.01, peak: 1 });
    for (const at of [0.34, 0.5, 0.63]) s.burst({ at: s.vary(at, 0.05), dur: 0.16, type: "lowpass", freq: 260, attack: 0.02, peak: 0.6 });
  }),
  // SCP-7416 turns a thick page and brings a stamp down on it.
  "scps.fine": fx(520, -5, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 900, to: 3000, q: 0.8, attack: 0.09, peak: 0.55 });
    s.modal(0.29, [{ f: s.vary(170, 0.04), decay: 0.07, amp: 1 }, { f: 410, decay: 0.03, amp: 0.5 }]);
    s.burst({ at: 0.29, dur: 0.03, type: "lowpass", freq: 1600, attack: 0.0008, peak: 0.8 });
  }),
  // A blank sheet held up to SCP-2303, snapped straight, and it draws back.
  "scps.paper": fx(520, -8, (s) => {
    for (const [at, peak] of [[0, 0.9], [0.075, 0.6]] as const) s.burst({ at, dur: 0.045, type: "highpass", freq: s.vary(2100, 0.08), attack: 0.0006, peak });
    s.burst({ at: 0.16, dur: 0.32, type: "bandpass", freq: 1700, to: 420, q: 1.8, attack: 0.03, peak: 0.6 });
  }),
  // The padlock springs open and falls on the floor, and the door of the cell swings.
  "scps.lock": fx(820, -5, (s) => {
    knock(s, 0, 2300, 0.8, 0.02);
    for (const [at, amp] of [[0.17, 1], [0.27, 0.5], [0.33, 0.28]] as const) knock(s, at, 760, amp, 0.05);
    const o = s.osc("sawtooth", s.vary(240, 0.05), 0.4, 0.38, 330);
    s.chain(o, s.filter("bandpass", 1250, 7), s.swell(0.4, 0.05, 0.2, 0.12, 0.5));
  }),
  // SCP-9192 goes down into itself: a bucket emptied on tiles, and drips.
  "scps.puddle": fx(700, -6, (s) => {
    s.burst({ at: 0, dur: 0.34, type: "bandpass", freq: 2100, to: 480, q: 0.6, attack: 0.006, peak: 1 });
    for (const [at, f] of [[0.42, 1150], [0.53, 1480], [0.61, 1290]] as const) s.tone({ type: "sine", freq: s.vary(f, 0.06), to: f * 1.7, at, dur: 0.05, attack: 0.002, peak: 0.45 });
  }),
  // SCP-7566 lifts your door off its two hinges and walks off in it.
  "scps.hinges": fx(820, -5, (s) => {
    for (const at of [0, 0.13]) knock(s, at, 1180, 0.8, 0.035);
    const o = s.osc("sawtooth", s.vary(170, 0.05), 0.22, 0.22, 250);
    s.chain(o, s.filter("bandpass", 900, 6), s.swell(0.22, 0.03, 0.1, 0.09, 0.5));
    for (const at of [0.5, 0.64]) knock(s, at, 130, 1, 0.08);
  }),
  // SCP-3097 is off after what he threw: four paws the weight of furniture, and something heavy put down at his feet.
  "scps.fetches": fx(740, -4, (s) => {
    for (const [i, at] of [0, 0.09, 0.16, 0.25, 0.32].entries()) knock(s, at, 105 + 8 * (i % 2), 0.55 + 0.08 * i, 0.06);
    s.modal(0.5, [{ f: s.vary(92, 0.03), decay: 0.13, amp: 1 }, { f: 205, decay: 0.06, amp: 0.5 }]);
    s.burst({ at: 0.5, dur: 0.09, type: "lowpass", freq: 700, attack: 0.002, peak: 0.6 });
  }),
  // SCP-1175 brings its weapon down on the newest bar, and the pieces ring.
  "scps.smash": fx(620, -4, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 1500, q: 0.7, attack: 0.0006, peak: 1 });
    s.modal(0, [{ f: s.vary(230, 0.03), decay: 0.16, amp: 1 }, { f: 611, decay: 0.1, amp: 0.6 }, { f: 1430, decay: 0.05, amp: 0.4 }]);
    for (const at of [0.16, 0.24, 0.35]) knock(s, s.vary(at, 0.05), 1650, 0.4, 0.045);
  }),
  // A claw of SCP-1568 scrapes in between the bars, shuts, and draws somebody out.
  "scps.claw": fx(760, -6, (s) => {
    s.burst({ at: 0, dur: 0.24, type: "bandpass", freq: 3300, to: 2300, q: 6, attack: 0.05, peak: 0.6 });
    for (const at of [0.28, 0.33]) knock(s, at, 540, 1, 0.03);
    s.burst({ at: 0.4, dur: 0.3, type: "bandpass", freq: 900, to: 340, q: 1.3, attack: 0.05, peak: 0.6 });
  }),
  // ---- as they come for him
  // Two sniffs of a wet nose, and a splash on tiles.
  "scps.squonk": fx(520, -7, (s) => {
    for (const at of [0, 0.13]) s.burst({ at, dur: 0.08, type: "bandpass", freq: 1500, to: 2300, q: 2, attack: 0.02, peak: 0.5 });
    s.burst({ at: 0.27, dur: 0.22, type: "bandpass", freq: 1700, to: 600, q: 0.7, attack: 0.004, peak: 1 });
  }),
  // A toolbox falls down two steps.
  "scps.robot": fx(480, -6, (s) => {
    for (const [at, amp] of [[0, 0.8], [0.18, 1]] as const) for (const [k, f] of [610, 980, 1730].entries()) knock(s, at + k * 0.022, f, amp * 0.6, 0.05);
  }),
  // One dull stroke on a brass bell.
  "scps.brass": fx(760, -8, (s) => {
    s.modal(0, [{ f: s.vary(310, 0.02), decay: 0.5, amp: 0.9 }, { f: 742, decay: 0.32, amp: 0.45 }, { f: 1260, decay: 0.16, amp: 0.3 }]);
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 900, attack: 0.001, peak: 0.6 });
  }),
  // A wet roller peeled off paper.
  "scps.ink": fx(460, -7, (s) => {
    s.burst({ at: 0, dur: 0.42, type: "bandpass", freq: 500, to: 2100, q: 1.6, attack: 0.05, peak: 0.6 });
    for (let i = 0; i < 16; i++) s.burst({ at: 0.03 + i * 0.024, dur: 0.008, type: "bandpass", freq: s.vary(900 + i * 70, 0.1), q: 3, attack: 0.0006, peak: 0.6 });
  }),
  // A hoarse gabble with no pause for breath.
  "scps.grub": fx(560, -7, (s) => {
    for (let i = 0; i < 8; i++) {
      const at = i * 0.066, o = s.osc("sawtooth", s.vary(118, 0.08), at, 0.06, s.vary(104, 0.08));
      s.chain(o, s.filter("bandpass", s.vary(i % 2 === 0 ? 780 : 1180, 0.1), 3), s.swell(at, 0.01, 0.03, 0.02, 0.9));
    }
  }),
  // A hawk's one long cry, down and rough.
  "scps.hawk": fx(620, -8, (s) => {
    const o = s.osc("sawtooth", s.vary(2100, 0.03), 0, 0.56, 1250);
    s.chain(o, s.filter("bandpass", 2600, 1.6), s.swell(0, 0.02, 0.28, 0.26, 0.6));
    s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 3000, to: 1900, q: 2, attack: 0.02, peak: 0.35 });
  }),
  // Teeth that clack three times.
  "scps.hider": fx(420, -6, (s) => {
    for (const at of [0, 0.09, 0.2]) knock(s, at, 1450, 0.8, 0.022);
    s.burst({ at: 0.24, dur: 0.16, type: "bandpass", freq: 700, to: 420, q: 1.2, attack: 0.05, peak: 0.5 });
  }),
  // Doors that slam one after another, nearer each time.
  "scps.snake": fx(560, -4, (s) => {
    for (const [i, at] of [0, 0.12, 0.23, 0.33].entries()) {
      knock(s, at, 150 + i * 18, 0.35 + i * 0.2, 0.09);
      s.burst({ at, dur: 0.05, type: "lowpass", freq: 700 + i * 260, attack: 0.001, peak: 0.3 + i * 0.2 });
    }
  }),
  // Three polite knocks on wood.
  "scps.squid": fx(480, -5, (s) => {
    for (const at of [0, 0.15, 0.3]) knock(s, at, 290, 0.9, 0.05);
  }),
  // One bark, as deep as a ship's horn.
  "scps.corgi": fx(520, -3, (s) => {
    const o = s.osc("sawtooth", s.vary(98, 0.04), 0, 0.4, 62);
    s.chain(o, s.filter("lowpass", 620, 0.8), s.swell(0, 0.012, 0.14, 0.24, 1));
    s.burst({ at: 0, dur: 0.12, type: "bandpass", freq: 520, to: 260, q: 0.9, attack: 0.004, peak: 0.7 });
  }),
  // Sheet metal torn.
  "scps.goat": fx(520, -8, (s) => {
    s.burst({ at: 0, dur: 0.46, type: "bandpass", freq: 1300, to: 3600, q: 4, attack: 0.03, peak: 0.7 });
    for (const m of [1, 1.47, 2.31]) s.tone({ type: "sawtooth", freq: s.vary(640, 0.04) * m, to: 910 * m, at: 0, dur: 0.4, attack: 0.02, peak: 0.16 });
  }),
  // Something large comes out of shallow water, and its jaws shut.
  "scps.gator": fx(540, -5, (s) => {
    s.burst({ at: 0, dur: 0.34, type: "bandpass", freq: 420, to: 1300, q: 0.7, attack: 0.09, peak: 0.8 });
    knock(s, 0.38, 210, 1, 0.05);
    s.burst({ at: 0.38, dur: 0.03, type: "bandpass", freq: 1800, q: 1, attack: 0.0006, peak: 0.7 });
  }),
  // An air horn, two notes at once.
  "scps.truck": fx(620, -6, (s) => {
    for (const f of [233, 294]) {
      const o = s.osc("sawtooth", s.vary(f, 0.01), 0, 0.56, f);
      s.chain(o, s.filter("lowpass", 1500, 0.7), s.swell(0, 0.03, 0.36, 0.14, 0.5));
    }
  }),
  // A boat's timber creaks, and shell scrapes on steel.
  "scps.crab": fx(560, -7, (s) => {
    for (let i = 0; i < 12; i++) knock(s, i * 0.026 + s.between(0, 0.006), 380 + i * 14, 0.45, 0.018);
    s.burst({ at: 0.3, dur: 0.22, type: "bandpass", freq: 2700, to: 3500, q: 5, attack: 0.04, peak: 0.6 });
  }),
};

// The voices of fourteen more numbers (2026-12-24; mechanics/cage/foes), stand-ins yet: each comes for him with one plain
// sound of its own, near enough to what it is that no two are taken for each other. What a rule does is heard by its sign
// (cues.ts `SIGN_SOUND`), once the rule is there.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import { PREFIX } from "../content/keys.ts";

export const SCPS_SOUNDS = [
  "scps.squonk", "scps.robot", "scps.brass", "scps.ink", "scps.grub", "scps.hawk", "scps.hider", "scps.snake", "scps.squid", "scps.corgi", "scps.goat", "scps.gator", "scps.truck", "scps.crab",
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

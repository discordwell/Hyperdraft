// What a thing's blow lands on him with, by the kind of body it has (client/skin/foe-bodies.ts): with his eyes shut he
// knows who hit him (2026-12-23, as asked: "Each kind has its voice"). Each lies on the blow's own sound (`hit.beast`),
// some 8 dB under it, and above its thump or after it, so that how hard a blow is stays the first thing heard. A boss
// has none, and what only stands on two feet lands as ever.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import type { BodyKind } from "../client/skin/foe-bodies.ts";
import { PREFIX } from "../content/keys.ts";

export const KIND_LANDS = ["lands.paws", "lands.flock", "lands.stone", "lands.person", "lands.flame", "lands.drops"] as const;
export type LandsSound = (typeof KIND_LANDS)[number];

/**
 * And what it is heard as when it walks into the room, one voice with its lunge's (`comes.*`, patches.ts), slower and
 * softer: he is walked in on, not attacked (2026-12-23, as asked: "eyes shut, one tells who came"). Each is as long as a
 * walk in from the room's edge, about 0.6 s, and ends as it stands.
 */
export const KIND_ENTERS = ["enters.paws", "enters.flock", "enters.stone", "enters.person"] as const;
export type EntersSound = (typeof KIND_ENTERS)[number];

export const ENTERS_SOUND: Readonly<Partial<Record<BodyKind, EntersSound>>> = {
  paws: "enters.paws", flock: "enters.flock", stone: "enters.stone", trained: "enters.person",
};

export const LANDS_SOUND: Readonly<Partial<Record<BodyKind, LandsSound>>> = {
  paws: "lands.paws", flock: "lands.flock", stone: "lands.stone", trained: "lands.person",
};

/** And who throws something at him, by its enemy id: it lands as what it is, and not as whoever threw it (2026-12-26). */
export const THROWN_LANDS: Readonly<Record<string, LandsSound>> = { [`${PREFIX}a3_scp_457`]: "lands.flame", [`${PREFIX}a3_celebrant`]: "lands.drops" };

const on = (ms: number, level: number, draw: (s: Synth) => void): Patch => ({ ms, variants: 3, level, draw });

/** Its weight on the floor. */
const foot = (s: Synth, at: number, f: number, peak: number): void => {
  s.tone({ type: "triangle", freq: s.vary(f * 1.6, 0.05), to: f, at, dur: 0.07, attack: 0.002, peak: peak * 0.8 });
  s.burst({ at, dur: 0.025, type: "bandpass", freq: f * 7, q: 1, attack: 0.001, peak: peak * 0.5 });
};

export const ENTERS_PATCHES: { readonly [K in EntersSound]: Patch } = {
  // Claws on tiles: a patter, two and two, and the last pair set down.
  "enters.paws": on(660, -3.5, (s) => {
    for (let i = 0; i < 10; i++) s.burst({ at: Math.floor(i / 2) * 0.13 + (i % 2) * 0.05, dur: 0.012, type: "highpass", freq: s.vary(2900, 0.12), attack: 0.0004, peak: 0.7 - 0.03 * i });
    s.burst({ at: 0.57, dur: 0.06, type: "bandpass", freq: 3600, to: 2600, q: 3, attack: 0.004, peak: 0.4 });
  }),
  // Thin steel rods on concrete, many and then fewer, and one hollow body knocking on the next as they stand. They have no voice.
  "enters.flock": on(700, -10.5, (s) => {
    for (let i = 0; i < 20; i++) s.burst({ at: 0.56 * (i / 20) ** 1.25 + s.between(0, 0.012), dur: 0.018, type: "bandpass", freq: s.vary(3000, 0.25), q: 1.6, attack: 0.0008, peak: 0.6 - 0.012 * i });
    for (const [at, f] of [[0.58, 640], [0.64, 520]] as const) s.modal(at, [{ f: s.vary(f, 0.05), decay: 0.035, amp: 0.7 }, { f: f * 2.4, decay: 0.02, amp: 0.35 }]);
  }),
  // Stone over stone, and it stands.
  "enters.stone": on(740, -7, (s) => {
    s.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 190, to: 130, q: 1.2, attack: 0.08, peak: 0.8 });
    s.grains({ at: 0, span: 0.58, count: 80, dur: [0.004, 0.01], freq: [170, 420], q: 3, db: [-14, -5] });
    foot(s, 0.61, 95, 0.8);
  }),
  // Rubber soles on a waxed floor: three steps at a walk, and a squeak as he stops.
  "enters.person": on(700, -10.5, (s) => {
    for (const [i, at] of [0, 0.19, 0.38, 0.6].entries()) s.footfall(at, i === 3 ? 0.45 : 0.6, 3400);
    s.tone({ type: "triangle", freq: 1900, to: 2500, at: 0.5, dur: 0.1, attack: 0.02, peak: 0.6 });
  }),
};

export const LANDS_PATCHES: { readonly [K in LandsSound]: Patch } = {
  // Claws: four of them down his coat, one just behind another.
  "lands.paws": on(240, -13, (s) => {
    for (let i = 0; i < 4; i++) s.burst({ at: i * 0.028, dur: 0.12, type: "bandpass", freq: s.vary(3400 + i * 350, 0.05), to: 1900, q: 3.5, attack: 0.002, peak: 0.9 - i * 0.12 });
  }),
  // Hard beaks: nips all over him, and one hollow knock.
  "lands.flock": on(300, -11, (s) => {
    for (let i = 0; i < 9; i++) s.burst({ at: i * 0.026 + s.between(0, 0.012), dur: 0.01, type: "bandpass", freq: s.vary(4300, 0.2), q: 2.5, attack: 0.0005, peak: 0.9 - i * 0.06 });
    s.modal(0.16, [{ f: s.vary(600, 0.05), decay: 0.04, amp: 0.7 }, { f: 1450, decay: 0.02, amp: 0.35 }]);
  }),
  // Stone: a crack, and the crumbs of it run down.
  "lands.stone": on(460, -8, (s) => {
    s.modal(0, [{ f: s.vary(300, 0.04), decay: 0.09, amp: 1 }, { f: 710, decay: 0.05, amp: 0.4 }]);
    s.grains({ at: 0.06, span: 0.36, count: 24, dur: [0.003, 0.01], freq: [700, 1900], q: 3, db: [-15, -6], accel: 0.8 });
  }),
  // A boot, and its rubber sole twisting on him.
  "lands.person": on(260, -12, (s) => {
    s.footfall(0, 0.8, 1500);
    s.tone({ type: "triangle", freq: s.vary(1500, 0.05), to: 2150, at: 0.07, dur: 0.12, attack: 0.012, peak: 0.6 });
  }),
  // A handful of fire breaks open on him: a dull puff, and it crackles out.
  "lands.flame": on(380, -10, (s) => {
    s.burst({ at: 0, dur: 0.24, type: "lowpass", freq: 1300, to: 260, q: 0.8, attack: 0.004, peak: 1 });
    s.grains({ at: 0.02, span: 0.32, count: 16, dur: [0.002, 0.007], freq: [1500, 4800], q: 3, db: [-18, -6] });
  }),
  // Cold drops: five of them on him, and no two at once.
  "lands.drops": on(200, -13, (s) => {
    for (let i = 0; i < 5; i++) {
      const at = i * 0.024 + s.between(0, 0.014), f = s.vary(1500 + 260 * i, 0.15);
      s.tone({ type: "sine", freq: f, to: f * 1.7, at, dur: 0.03, attack: 0.001, peak: 0.7 - 0.08 * i });
      s.burst({ at, dur: 0.008, type: "highpass", freq: 3200, attack: 0.0004, peak: 0.4 });
    }
  }),
};

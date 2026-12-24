// What a thing's blow lands on him with, by the kind of body it has (client/skin/foe-bodies.ts): with his eyes shut he
// knows who hit him (2026-12-23, as asked: "Each kind has its voice"). Each lies on the blow's own sound (`hit.beast`),
// some 8 dB under it, and above its thump or after it, so that how hard a blow is stays the first thing heard. A boss
// has none, and what only stands on two feet lands as ever.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import type { BodyKind } from "../client/skin/foe-bodies.ts";

export const KIND_LANDS = ["lands.paws", "lands.heap", "lands.stone", "lands.person"] as const;
export type LandsSound = (typeof KIND_LANDS)[number];

/**
 * And what it is heard as when it walks into the room, one voice with its lunge's (`comes.*`, patches.ts), slower and
 * softer: he is walked in on, not attacked (2026-12-23, as asked: "eyes shut, one tells who came"). Each is as long as a
 * walk in from the room's edge, about 0.6 s, and ends as it stands.
 */
export const KIND_ENTERS = ["enters.paws", "enters.heap", "enters.stone", "enters.person"] as const;
export type EntersSound = (typeof KIND_ENTERS)[number];

export const ENTERS_SOUND: Readonly<Partial<Record<BodyKind, EntersSound>>> = {
  paws: "enters.paws", heap: "enters.heap", stone: "enters.stone", person: "enters.person", trained: "enters.person",
};

export const LANDS_SOUND: Readonly<Partial<Record<BodyKind, LandsSound>>> = {
  paws: "lands.paws", heap: "lands.heap", stone: "lands.stone", person: "lands.person", trained: "lands.person",
};

const on = (ms: number, level: number, draw: (s: Synth) => void): Patch => ({ ms, variants: 3, level, draw });

/** Its weight on the floor. */
const foot = (s: Synth, at: number, f: number, peak: number): void => {
  s.tone({ type: "triangle", freq: s.vary(f * 1.6, 0.05), to: f, at, dur: 0.07, attack: 0.002, peak: peak * 0.8 });
  s.burst({ at, dur: 0.025, type: "bandpass", freq: f * 7, q: 1, attack: 0.001, peak: peak * 0.5 });
};

/**
 * Flesh, wet, pressed out and let go (2026-12-24, as asked: SCP-610 is one wet sound of flesh, whatever it does): it gives
 * with a slap, squelches up and down again, and sticks and comes loose in small clicks and pops.
 */
export const squelch = (s: Synth, at: number, dur: number, f: number, peak: number): void => {
  s.burst({ at, dur: Math.min(0.05, dur * 0.4), type: "lowpass", freq: f * 1.5, q: 0.8, attack: 0.003, peak: peak * 0.9 });
  s.burst({ at, dur: dur * 0.55, type: "bandpass", freq: s.vary(f * 0.6, 0.06), to: f * 2.1, q: 5, attack: dur * 0.2, peak });
  s.burst({ at: at + dur * 0.4, dur: dur * 0.6, type: "bandpass", freq: s.vary(f * 1.9, 0.06), to: f * 0.7, q: 6, attack: dur * 0.12, peak: peak * 0.8 });
  s.grains({ at: at + dur * 0.12, span: dur * 0.8, count: 12, dur: [0.003, 0.008], freq: [1700, 4200], q: 4, db: [-17, -7] });
  for (let i = 0; i < 4; i++) {
    const pop = s.vary(f * (0.7 + 0.16 * i), 0.08);
    s.tone({ type: "sine", freq: pop, to: pop * 2.1, at: at + dur * (0.3 + 0.17 * i) + s.between(0, 0.01), dur: 0.022, attack: 0.003, peak: peak * (0.5 - 0.07 * i) });
  }
};

export const ENTERS_PATCHES: { readonly [K in EntersSound]: Patch } = {
  // Claws on tiles: a patter, two and two, and the last pair set down.
  "enters.paws": on(660, -3.5, (s) => {
    for (let i = 0; i < 10; i++) s.burst({ at: Math.floor(i / 2) * 0.13 + (i % 2) * 0.05, dur: 0.012, type: "highpass", freq: s.vary(2900, 0.12), attack: 0.0004, peak: 0.7 - 0.03 * i });
    s.burst({ at: 0.57, dur: 0.06, type: "bandpass", freq: 3600, to: 2600, q: 3, attack: 0.004, peak: 0.4 });
  }),
  // It heaves itself in: three times, each softer, and it settles.
  "enters.heap": on(700, -10.5, (s) => {
    for (const [i, at] of [0, 0.22, 0.44].entries()) squelch(s, at, 0.24, 430 - 50 * i, 0.9 - 0.18 * i);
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
  // It slaps onto him, and comes loose again.
  "lands.heap": on(300, -9.5, (s) => squelch(s, 0.01, 0.28, 760, 0.9)),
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
};

// What a thing's blow lands on him with, by the kind of body it has (client/skin/foe-bodies.ts): with his eyes shut he
// knows who hit him (2026-12-23, as asked: "Each kind has its voice"). Each lies on the blow's own sound (`hit.beast`),
// some 8 dB under it, and above its thump or after it, so that how hard a blow is stays the first thing heard. A boss
// has none, and what only stands on two feet lands as ever.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import type { BodyKind } from "../client/skin/foe-bodies.ts";

export const KIND_LANDS = ["lands.wings", "lands.wheels", "lands.paws", "lands.heap", "lands.arms", "lands.rug", "lands.legs", "lands.stone", "lands.person"] as const;
export type LandsSound = (typeof KIND_LANDS)[number];

/**
 * And what it is heard as when it walks into the room, one voice with its lunge's (`comes.*`, patches.ts), slower and
 * softer: he is walked in on, not attacked (2026-12-23, as asked: "eyes shut, one tells who came"). Each is as long as a
 * walk in from the room's edge, about 0.6 s, and ends as it stands.
 */
export const KIND_ENTERS = ["enters.wings", "enters.wheels", "enters.paws", "enters.heap", "enters.arms", "enters.rug", "enters.legs", "enters.stone", "enters.person"] as const;
export type EntersSound = (typeof KIND_ENTERS)[number];

export const ENTERS_SOUND: Readonly<Partial<Record<BodyKind, EntersSound>>> = {
  wings: "enters.wings", wheels: "enters.wheels", paws: "enters.paws", heap: "enters.heap", arms: "enters.arms", rug: "enters.rug", legs: "enters.legs", stone: "enters.stone", person: "enters.person",
};

export const LANDS_SOUND: Readonly<Partial<Record<BodyKind, LandsSound>>> = {
  wings: "lands.wings", wheels: "lands.wheels", paws: "lands.paws", heap: "lands.heap", arms: "lands.arms", rug: "lands.rug", legs: "lands.legs", stone: "lands.stone", person: "lands.person",
};

const on = (ms: number, level: number, draw: (s: Synth) => void): Patch => ({ ms, variants: 3, level, draw });

/** Its weight on the floor. */
const foot = (s: Synth, at: number, f: number, peak: number): void => {
  s.tone({ type: "triangle", freq: s.vary(f * 1.6, 0.05), to: f, at, dur: 0.07, attack: 0.002, peak: peak * 0.8 });
  s.burst({ at, dur: 0.025, type: "bandpass", freq: f * 7, q: 1, attack: 0.001, peak: peak * 0.5 });
};

export const ENTERS_PATCHES: { readonly [K in EntersSound]: Patch } = {
  // Wings: five beats, slower and slower, and the dry rustle of them as they fold.
  "enters.wings": on(740, -6.5, (s) => {
    for (const [i, at] of [0, 0.11, 0.23, 0.36, 0.5].entries()) {
      s.burst({ at, dur: 0.08, type: "lowpass", freq: 560 - 40 * i, to: 210, q: 1.1, attack: 0.016, peak: 0.95 - 0.08 * i });
      s.burst({ at: at + 0.014, dur: 0.03, type: "bandpass", freq: s.vary(3400, 0.1), q: 1.2, attack: 0.003, peak: 0.2 });
    }
    s.grains({ at: 0.58, span: 0.13, count: 14, dur: [0.002, 0.006], freq: [2600, 5000], q: 2, db: [-20, -11] });
  }),
  // Castors: they roll in and rattle, slower and slower, and one squeaks as it stops.
  "enters.wheels": on(720, -9, (s) => {
    s.burst({ at: 0, dur: 0.56, type: "bandpass", freq: 480, to: 230, q: 2, attack: 0.05, peak: 0.55 });
    let at = 0;
    for (let i = 0; i < 9; i++) {
      s.modal(at, [{ f: s.vary(1800 - 40 * i, 0.06), decay: 0.03, amp: 0.42 }, { f: 4300, decay: 0.02, amp: 0.36 }]);
      at += 0.042 + i * 0.006;
    }
    s.tone({ type: "triangle", freq: 2500, to: 1900, at: 0.55, dur: 0.1, attack: 0.02, peak: 0.3 });
    s.modal(0.64, [{ f: 880, decay: 0.05, amp: 0.45 }]);
  }),
  // Claws on tiles: a patter, two and two, and the last pair set down.
  "enters.paws": on(660, -3.5, (s) => {
    for (let i = 0; i < 10; i++) s.burst({ at: Math.floor(i / 2) * 0.13 + (i % 2) * 0.05, dur: 0.012, type: "highpass", freq: s.vary(2900, 0.12), attack: 0.0004, peak: 0.7 - 0.03 * i });
    s.burst({ at: 0.57, dur: 0.06, type: "bandpass", freq: 3600, to: 2600, q: 3, attack: 0.004, peak: 0.4 });
  }),
  // Many small feet, fewer and fewer, and one squeak once they are all there.
  "enters.heap": on(700, -10.5, (s) => {
    for (let i = 0; i < 20; i++) s.burst({ at: 0.56 * (i / 20) ** 1.25 + s.between(0, 0.012), dur: 0.018, type: "bandpass", freq: s.vary(3000, 0.25), q: 1.6, attack: 0.0008, peak: 0.6 - 0.012 * i });
    s.tone({ type: "triangle", freq: s.vary(3500, 0.05), to: 4300, at: 0.6, dur: 0.06, attack: 0.006, peak: 0.4 });
  }),
  // Wet palms: hand over hand, four of them, and the last stays down.
  "enters.arms": on(700, -11, (s) => {
    for (const [i, at] of [0, 0.18, 0.37, 0.57].entries()) {
      s.burst({ at, dur: 0.05, type: "bandpass", freq: s.vary(690 - 40 * i, 0.06), to: 300, q: 0.9, attack: 0.002, peak: 0.85 });
      if (i < 3) s.tone({ type: "sine", freq: 260, to: 560, at: at + 0.05, dur: 0.08, attack: 0.012, peak: 0.25 });
    }
  }),
  // A carpet drawn in over the floor, and let down.
  "enters.rug": on(700, -12, (s) => {
    s.burst({ at: 0, dur: 0.56, type: "bandpass", freq: 1500, to: 700, q: 0.7, attack: 0.12, peak: 0.7 });
    s.grains({ at: 0.02, span: 0.5, count: 34, dur: [0.004, 0.012], freq: [700, 1800], q: 2, db: [-22, -12] });
    foot(s, 0.58, 130, 0.7);
  }),
  // Dry old legs: a creak and a step, and again, lower, as it stands.
  "enters.legs": on(720, -7.5, (s) => {
    for (const [at, f] of [[0, 380], [0.33, 300]] as const) {
      for (let i = 0; i < 6; i++) s.modal(at + i * 0.034, [{ f: s.vary(f + i * 30, 0.02), decay: 0.03, amp: 0.4 }, { f: (f + i * 30) * 2.4, decay: 0.02, amp: 0.25 }]);
      foot(s, at + 0.25, 110, 0.8);
    }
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
  // A wing's slap: dry paper flat on him, and once more as it folds away.
  "lands.wings": on(240, -6.5, (s) => {
    for (const [at, peak] of [[0, 1], [0.13, 0.6]] as const) {
      s.burst({ at, dur: 0.05, type: "bandpass", freq: s.vary(1450, 0.06), to: 1050, q: 2.4, attack: 0.001, peak });
      s.grains({ at: at + 0.02, span: 0.06, count: 7, dur: [0.002, 0.006], freq: [1500, 2600], q: 2, db: [-20, -12] });
    }
  }),
  // A chair's foot: iron on bone, and one castor left spinning, slower and slower.
  "lands.wheels": on(420, -8.5, (s) => {
    s.modal(0, [{ f: s.vary(880, 0.03), decay: 0.12, amp: 0.8 }, { f: 2430, decay: 0.09, amp: 0.5 }, { f: 4750, decay: 0.05, amp: 0.3 }]);
    let at = 0.09;
    for (let i = 0; i < 6; i++) {
      s.modal(at, [{ f: s.vary(1500, 0.05), decay: 0.025, amp: 0.45 - i * 0.05 }]);
      at += 0.032 + i * 0.011;
    }
  }),
  // Claws: four of them down his coat, one just behind another.
  "lands.paws": on(240, -13, (s) => {
    for (let i = 0; i < 4; i++) s.burst({ at: i * 0.028, dur: 0.12, type: "bandpass", freq: s.vary(3400 + i * 350, 0.05), to: 1900, q: 3.5, attack: 0.002, peak: 0.9 - i * 0.12 });
  }),
  // A crowd of small ones: nips all over him, and one squeak.
  "lands.heap": on(300, -11, (s) => {
    for (let i = 0; i < 9; i++) s.burst({ at: i * 0.026 + s.between(0, 0.012), dur: 0.01, type: "bandpass", freq: s.vary(4300, 0.2), q: 2.5, attack: 0.0005, peak: 0.9 - i * 0.06 });
    s.tone({ type: "triangle", freq: s.vary(3300, 0.05), to: 4300, at: 0.15, dur: 0.07, attack: 0.004, peak: 0.45 });
  }),
  // A wet palm: flat, and it sucks as it lets go.
  "lands.arms": on(260, -13, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(1500, 0.06), to: 700, q: 0.8, attack: 0.0008 });
    s.tone({ type: "sine", freq: 420, to: 1250, at: 0.1, dur: 0.11, attack: 0.02, peak: 0.55 });
  }),
  // The whole length of a carpet, thrown over him: no edge to it at all.
  "lands.rug": on(340, -10, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "lowpass", freq: 900, to: 260, q: 0.6, attack: 0.02 });
    s.grains({ at: 0.03, span: 0.24, count: 22, dur: [0.004, 0.012], freq: [500, 1300], q: 2, db: [-16, -8] });
  }),
  // A pole of dry wood: it knocks, and shivers.
  "lands.legs": on(260, -8.5, (s) => {
    const f = s.vary(420, 0.04);
    s.modal(0, [{ f, decay: 0.12, amp: 0.9 }, { f: f * 2.7, decay: 0.07, amp: 0.45 }]);
    for (let i = 1; i < 5; i++) s.modal(i * 0.038, [{ f: f * 1.5, decay: 0.03, amp: 0.34 - i * 0.06 }]);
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
};

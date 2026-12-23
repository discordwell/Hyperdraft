// What a thing's blow lands on him with, by the kind of body it has (client/skin/foe-bodies.ts): with his eyes shut he
// knows who hit him (2026-12-23, as asked: "Each kind has its voice"). Each lies on the blow's own sound (`hit.beast`),
// some 8 dB under it, and above its thump or after it, so that how hard a blow is stays the first thing heard. A boss
// has none, and what only stands on two feet lands as ever.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import type { BodyKind } from "../client/skin/foe-bodies.ts";

export const KIND_LANDS = ["lands.wings", "lands.wheels", "lands.paws", "lands.heap", "lands.arms", "lands.rug", "lands.legs", "lands.stone", "lands.person"] as const;
export type LandsSound = (typeof KIND_LANDS)[number];

export const LANDS_SOUND: Readonly<Partial<Record<BodyKind, LandsSound>>> = {
  wings: "lands.wings", wheels: "lands.wheels", paws: "lands.paws", heap: "lands.heap", arms: "lands.arms", rug: "lands.rug", legs: "lands.legs", stone: "lands.stone", person: "lands.person",
};

const on = (ms: number, level: number, draw: (s: Synth) => void): Patch => ({ ms, variants: 3, level, draw });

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

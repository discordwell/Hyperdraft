// What a scratch does to the one it lands on, heard (client/rail/stumble.ts shows it): it comes a moment after the blow
// and lies well under it, for two hundred of them land a run. What it says is what he stands on: a handcar's wheels, a
// machine's springs, a horse's feet, a dog's claws, a runner's boots, wings, a hull. The same is heard under one who comes
// down on it again after his own blow (client/heard.ts `comesDownOn`).

import type { Patch } from "../../../packages/shell/src/audio/patches.ts";
import { fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { BAR, iron, knock, push, struck } from "./patches.ts";

/** Ballast kicked away under a foot: a scuff, and the stones that go. */
function scuff(s: Synth, at: number, dur: number, peak: number, stones: number): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(1500, 0.12), to: 820, q: 0.9, attack: dur * 0.2, peak });
  s.grains({ at: at + dur * 0.3, span: dur * 1.6, count: stones, dur: [0.004, 0.012], freq: [1300, 3400], q: 3, db: [-14, -5] });
}

export const GIVES = {
  // A handcar rolls back under him: its wheels knock over the joint, the fore ones and then the hind ones, and it rings.
  "gives.handcar": fx(330, -4, (s) => {
    const hind = s.between(0.085, 0.12);
    for (const [at, k] of [[0, 1], [hind, 0.62]] as const) {
      knock(s, at, 1500, 0.6 * k, 0.01);
      struck(s, { at, f: s.vary(418, 0.06), peak: 0.7 * k, ring: 0.1, dull: 0.9 });
      iron(s, at, [1370, 2050, 2980], 0.2, 0.17 * k);
      push(s, at, 170, 96, 0.06, 0.5 * k);
    }
  }),
  // A handcar rolls over a joint of its rail, a man standing on it: its fore wheels touch it, and its hind ones, far off and small.
  "gives.joint": fx(220, -19, (s) => {
    const hind = s.between(0.088, 0.1);
    for (const [at, k] of [[0, 1], [hind, 0.7]] as const) {
      knock(s, at, 1650, 0.45 * k, 0.008);
      struck(s, { at, f: s.vary(465, 0.03), peak: 0.6 * k, ring: 0.07, dull: 0.9 });
      push(s, at, 170, 100, 0.045, 0.35 * k);
    }
  }),
  // A machine goes down on its springs: they creak as they give, and again as they let it up.
  "gives.springs": fx(420, -8, (s) => {
    const up = s.between(0.17, 0.215);
    for (const [at, dur, from, to, k] of [[0, 0.12, 620, 380, 1], [up, 0.15, 410, 560, 0.55]] as const) {
      const f = s.vary(from, 0.08);
      s.chain(s.osc("sawtooth", f, at, dur, f * (to / from)), s.filter("bandpass", 1250, 3, { to: 1250 * (to / from), at, until: at + dur }), s.swell(at, 0.012, dur * 0.35, dur * 0.55, 0.8 * k));
      struck(s, { at, f: s.vary(690, 0.08), peak: 0.35 * k, ring: 0.05, modes: BAR });
    }
    push(s, 0, 150, 84, 0.08, 0.5);
  }),
  // A horse loses its stride: three feet in a hurry where one was due, and a breath through its nose.
  "gives.hooves": fx(400, -5.5, (s) => {
    [0, s.between(0.05, 0.065), s.between(0.15, 0.18)].forEach((at, i) => {
      const k = [1, 0.75, 0.85][i]!;
      push(s, at, 175, 92, 0.05, 0.6 * k);
      s.modal(at, [{ f: s.vary(400, 0.08), decay: 0.035, amp: 0.55 * k }]);
      s.burst({ at, dur: 0.02, type: "bandpass", freq: s.vary(1300, 0.12), q: 1, attack: 0.001, peak: 0.8 * k });
    });
    const snorts = s.between(0.1, 0.14);
    s.chain(s.noise(snorts, 0.2), s.filter("bandpass", 1250, 1.2, { to: 700, at: snorts, until: snorts + 0.18 }), s.swell(snorts, 0.02, 0.04, 0.12, 0.55));
  }),
  // A dog's feet go from under it: claws over the stones, and it finds them again.
  "gives.claws": fx(300, -7, (s) => {
    scuff(s, 0, 0.09, 0.9, 7);
    for (const at of [s.between(0.13, 0.15), s.between(0.185, 0.21)]) {
      push(s, at, 230, 130, 0.035, 0.45);
      s.burst({ at, dur: 0.016, type: "bandpass", freq: s.vary(1900, 0.12), q: 1.2, attack: 0.001, peak: 0.8 });
    }
  }),
  // A dog comes down off her on its forefeet: one, the other, its hind ones after them, and the stones go.
  "gives.paws": fx(300, -5, (s) => {
    for (const [at, k] of [[0, 1], [s.between(0.022, 0.034), 0.8], [s.between(0.1, 0.125), 0.6]] as const) {
      push(s, at, 185, 84, 0.06, 0.8 * k);
      s.burst({ at, dur: 0.03, type: "lowpass", freq: 1100, to: 420, q: 0.8, attack: 0.001, peak: 0.7 * k });
    }
    scuff(s, 0.015, 0.1, 0.45, 5);
  }),
  // A man on foot: a boot drags, and the other comes down hard.
  "gives.boots": fx(300, -5, (s) => {
    scuff(s, 0, 0.12, 0.8, 5);
    const down = s.between(0.14, 0.175);
    push(s, down, 165, 88, 0.06, 0.4);
    s.burst({ at: down, dur: 0.04, type: "lowpass", freq: 1500, to: 600, q: 0.8, attack: 0.001, peak: 0.8 });
  }),
  // A bird out of the air: it beats twice, hard, to stay up.
  "gives.wings": fx(340, -10, (s) => {
    for (const [at, k] of [[0.02, 0.8], [s.between(0.15, 0.18), 1]] as const) s.burst({ at, dur: 0.11, type: "bandpass", freq: s.vary(760, 0.08), to: 340, q: 0.8, attack: 0.03, peak: 1.2 * k });
  }),
  // A hull heels: its timbers work, and the water slaps it.
  "gives.hull": fx(560, -11, (s) => {
    const f = s.vary(255, 0.05);
    s.chain(s.osc("sawtooth", f, 0, 0.26, f * 0.72), s.filter("bandpass", 760, 4, { to: 520, at: 0, until: 0.25 }), s.swell(0, 0.03, 0.08, 0.14, 0.8));
    const slaps = s.between(0.17, 0.2);
    s.burst({ at: slaps, dur: 0.3, type: "bandpass", freq: 1150, to: 480, q: 0.7, attack: 0.03, peak: 0.6 });
    push(s, slaps, 140, 80, 0.08, 0.4);
  }),
} as const satisfies Readonly<Record<string, Patch>>;
export type Give = keyof typeof GIVES;

// An answer to the dark water, heard as it is seen (road/deed.ts): what is given goes into the sea or the fire, then
// what is got lands where it is kept. Health lost and light won had no sound outside a fight (2026-12-23).

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, embers, flame, fx, glass, hz, room, slosh, thud, warmth } from "./kit.ts";

export const DEEDS = {
  // Health given: the heart is felt twice as it goes.
  "deed.heart": fx("effects", 420, -4, 2, (s) => {
    thud(s, 0, 74, 0.13, 0.7);
    thud(s, 0.15, 62, 0.17, 1);
    s.tone({ type: "sine", freq: 330, to: 196, at: 0.14, dur: 0.24, attack: 0.02, peak: 0.55 });
  }),
  // Most health given: it breaks.
  "deed.breaks": fx("effects", 620, -3, 1, (s) => {
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 1500, q: 0.8, attack: 0.0008, peak: 0.9 });
    s.modal(0.004, [{ f: 415, decay: 0.12, amp: 0.5 }, { f: 1108, decay: 0.07, amp: 0.36 }, { f: 2230, decay: 0.03, amp: 0.2 }]);
    embers(s, 0.02, 0.16, 9, 0.7);
    thud(s, 0.02, 82, 0.2, 0.9);
    warmth(s, 0.06, hz("Ab3"), 0.04, 0.5, 0.4);
  }),
  // Something of yours goes into the sea: it closes over it, and a few bubbles come up.
  "deed.under": fx("effects", 760, -4, 3, (s) => {
    s.tone({ type: "sine", freq: s.vary(540, 0.06), to: 150, at: 0, dur: 0.09, attack: 0.003, peak: 0.6 });
    s.tone({ type: "sine", freq: 210, to: s.vary(620, 0.08), at: 0.075, dur: 0.075, attack: 0.008, peak: 0.55 });
    slosh(s, 0.01, 0.42, 1300, 420, 0.6, 3);
    for (const at of [0.3, 0.41, 0.56]) bubble(s, s.vary(at, 0.06), s.between(380, 760), 0.16);
  }),
  // A light won lands in the lantern. It is drawn on D; the last of several is the F sharp kept for what is won (light.ts).
  "deed.light": fx("effects", 1500, -3, 1, (s) =>
    room(s, 1.3, 3000, -8, (d) => {
      flame(d, 0, 0.36, 118, 0.42);
      glass(d, 0.02, hz("D5"), 1.2, 0.62);
      glass(d, 0.024, hz("D6"), 0.5, 0.12);
      warmth(d, 0.03, hz("D4"), 0.12, 1.2, 0.34, 6.5);
    }),
  ),
  // Something is set to come, some fights ahead: a bell far out, under the horizon.
  "deed.ahead": fx("effects", 1700, -7, 1, (s) =>
    room(s, 2, 1500, -3, (d) => {
      bell(d, 0, hz("D4"), 1.5, 0.5, 5);
      warmth(d, 0, hz("D3"), 0.1, 1.3, 0.4);
      slosh(d, 0.05, 0.7, 620, 260, 0.16, 2);
    }),
  ),
} satisfies Record<string, AudioSound>;

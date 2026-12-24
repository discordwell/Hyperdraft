// The people of a fight: how they come, stand, go down and get away, what is laid on them, and what he has on him.

import type { Synth } from "../../../../shell/src/audio/synth.ts";
import { band, bass, boot, breath, chips, cloth, coin, ding, edge, iron, knock, laid, match, metal, paper, pressed, push, room, stone, struck, vibe, wood } from "../strokes.ts";
import { fx } from "./patch.ts";

/** A shoe on boards: the heel with the floor under it, and the sole. */
export function tread(s: Synth, t: number, weight: number): void {
  wood(s, t, s.vary(128, 0.07), weight, 0.07);
  s.burst({ at: t, dur: 0.012, type: "bandpass", freq: s.vary(1500, 0.1), q: 1, attack: 0.0008, peak: weight * 0.7 });
  const sole = t + s.between(0.06, 0.08);
  s.burst({ at: sole, dur: 0.045, type: "bandpass", freq: s.vary(560, 0.1), q: 0.8, attack: 0.004, peak: weight * 0.6 });
}

/** A man's weight on the floor: hip, shoulder, and a hand after them; the coat, and whatever he had in it. */
function down(s: Synth, floor: "wood" | "stone", weight: number): void {
  const hard = pressed(s, 1.5);
  for (const [t, k] of [[0, 1], [0.075, 0.62], [0.17, 0.26]] as const) {
    if (floor === "wood") wood(hard, t, 84 + 26 * t * 10, k * 1.1 * weight, 0.12);
    else stone(hard, t, k * weight, 112, 46);
    hard.burst({ at: t, dur: 0.08, type: "bandpass", freq: s.vary(360, 0.1), q: 0.7, attack: 0.002, peak: 1.4 * k * weight });
    // The flat of him, which is what a small loudspeaker has of it.
    hard.burst({ at: t, dur: 0.05, type: "bandpass", freq: s.vary(980, 0.1), q: 0.6, attack: 0.0015, peak: 1.5 * k * weight });
  }
  push(hard, 0, 96, 38, 0.2, 0.75 * weight);
  cloth(s, 0.02, 0.24, 0.8, 900);
  if (floor === "stone") chips(s, 0.1, 0.2, 5, [-22, -13]);
  else struck(s, { at: 0.19, f: s.vary(210, 0.08), peak: 0.12, ring: 0.08 });
}

/** The room he loses in, once the tune is gone. */
const NOBODY = { long: 1.8, wet: 0.6, bright: 900, near: 0.03 } as const;

export const PEOPLE = {
  "step.wood": fx(190, -14, (s) => tread(s, 0, 1), 4),
  "step.stone": fx(210, -14, (s) => boot(s, 0, 1), 4),
  // A rat, or something like one.
  "step.scurry": fx(380, -18, (s) => {
    for (let i = 0, t = 0; i < 8; i++, t += s.between(0.026, 0.052)) knock(s, t, 2700, s.vary(0.8, 0.25), 0.007, 1.4);
  }),
  // He runs for it.
  "step.away": fx(980, -13, (s) => {
    for (let i = 0, t = 0, k = 1; i < 5; i++, t += s.between(0.15, 0.18), k *= 0.72) boot(s, t, k);
    cloth(s, 0, 0.2, 0.5);
  }),
  // Taken by the arm.
  "taken": fx(460, -10, (s) => {
    cloth(s, 0, 0.16, 0.8);
    metal(s, 0.13, 2100, 0.05, 0.8);
    for (let i = 0; i < 5; i++) metal(s, 0.17 + i * 0.022, s.vary(3000, 0.04), 0.015, 0.5);
  }),
  // The legs go, and the breath.
  "fall.go": fx(360, -12, (s) => {
    breath(s, 0, 0.26, 800, 330, 1);
    cloth(s, 0.03, 0.3, 0.8, 850);
    boot(s, 0.12, 0.3);
  }),
  "fall.wood": fx(480, -6, (s) => down(s, "wood", 1)),
  "fall.stone": fx(480, -6, (s) => down(s, "stone", 1)),
  // Augie's own, on the frame his knee is down: all of him, in a room with nobody else in it.
  "fall.knee.wood": fx(1500, -3, (s) => down(room(s, NOBODY), "wood", 1.2), 1),
  "fall.knee.stone": fx(1500, -3, (s) => down(room(s, NOBODY), "stone", 1.2), 1),
  // The last of them: the same weight in a street gone quiet.
  "fall.last": fx(1700, -5, (s) => {
    const street = room(s, { long: 1.3, wet: 0.55, bright: 1400, near: 0.03 });
    down(street, "stone", 1.2);
    push(s, 0, 74, 31, 0.42, 0.9);
    coin(s, 0.36, 1500, 0.12);
    coin(s, 0.47, 1430, 0.08);
  }, 2),
  // Somebody the room has been waiting for: three steps in the dark, 260 ms apart, each nearer, and then none.
  "boss.step": fx(1900, -3, (s) => {
    const hall = room(s, { long: 1.3, wet: 0.6, bright: 1300, near: 0.024 });
    for (const [i, loud] of [0.55, 0.8, 1.3].entries()) {
      boot(hall, 0.26 * i, loud);
      push(hall, 0.26 * i, 90, 36, 0.24, 0.75 * loud);
    }
  }, 2),
  // There is light on him.
  "boss.light": fx(1800, -7, (s) => {
    const hall = room(s, { long: 1.3, wet: 0.6, bright: 1300, near: 0.024 });
    bass(hall, 0, 55, 1.5, 0.75);
    bass(hall, 0, 58.3, 1.5, 0.3);
  }, 1),
  "boss.end": fx(2800, -2, (s) => {
    const hall = room(s, { long: 1.8, wet: 0.6, bright: 1300, near: 0.03 });
    down(hall, "wood", 1.45);
    push(s, 0, 66, 27, 0.6, 1);
    iron(s, 0.05, [164, 251, 390], 1, 0.05);
    bass(hall, 0.5, 55, 1.9, 0.5);
    vibe(hall, 0.56, 261.6, 1.6, 0.14);
  }, 1),
  // Block, taken: the collar up, the arms in front of it.
  "block.gain": fx(260, -10, (s) => {
    cloth(s, 0, 0.12, 0.9, 900);
    wood(s, 0.045, s.vary(196, 0.05), 0.9, 0.06);
    knock(s, 0.045, 1250, 0.6, 0.01);
  }, 4),
  "status.grit": fx(200, -12, (s) => {
    for (let i = 0; i < 4; i++) knock(s, i * s.vary(0.024, 0.3), s.vary(2300, 0.2), s.vary(1.5, 0.15), 0.006, 1.2);
    push(s, 0, 150, 98, 0.09, 0.4);
  }),
  // Open: the coat comes away.
  "status.exposed": fx(320, -12, (s) => {
    cloth(s, 0, 0.2, 1, 1300);
    s.grains({ at: 0.02, span: 0.14, count: 18, dur: [0.004, 0.012], freq: [900, 2800], q: 1.5, db: [-9, 0] });
    push(s, 0.12, 190, 110, 0.1, 0.4);
  }),
  // His nerve goes.
  "status.shaken": fx(520, -13, (s) => {
    breath(s, 0, 0.24, 560, 1150, 0.7);
    for (let i = 0; i < 7; i++) knock(s, 0.05 + i * s.vary(0.045, 0.12), 1350, 0.55 * 0.9 ** i, 0.008, 2);
    bass(s, 0, 61.7, 0.4, 0.4);
  }),
  // A drop on the boards, and another.
  "status.bleed": fx(300, -13, (s) => {
    for (const [t, f, k] of [[0, 520, 1], [0.13, 610, 0.5]] as const) {
      s.tone({ type: "sine", freq: s.vary(f, 0.05), to: f * 0.5, at: t, dur: 0.06, attack: 0.001, peak: k });
      s.burst({ at: t, dur: 0.02, type: "bandpass", freq: 1500, q: 0.9, attack: 0.0006, peak: 0.6 * k });
    }
  }),
  // A long breath, and the shoulders down.
  "heal": fx(780, -13, (s) => {
    breath(s, 0, 0.3, 480, 900, 0.7);
    breath(s, 0.34, 0.4, 820, 420, 0.8);
    vibe(s, 0.05, 220, 0.6, 0.16);
    vibe(s, 0.12, 329.6, 0.6, 0.14);
  }),
  // A match held to the next thing.
  "energy.gain": fx(420, -14, (s) => match(s, 0, 1, 0.3)),
  "drink.pour": fx(760, -12, (s) => {
    struck(s, { at: 0, f: 2350, peak: 0.3, ring: 0.14, modes: [1, 2.32, 4.25] });
    band(s, { at: 0.06, dur: 0.46, freq: [[0.06, 480], [0.52, 1250]], q: 3, loud: [[0.06, 0], [0.13, 0.9], [0.4, 0.8], [0.52, 0]], shake: { hz: 23, depth: 0.7 } });
    for (let i = 0; i < 11; i++) {
      const t = 0.08 + i * s.vary(0.038, 0.3), f = s.between(420, 780) * (1 + i * 0.06);
      s.tone({ type: "sine", freq: f, to: f * 1.6, at: t, dur: 0.03, peak: 0.28, attack: 0.001 });
    }
    laid(s, 0.6, 0.5, 1500);
    struck(s, { at: 0.6, f: 2100, peak: 0.25, ring: 0.08, modes: [1, 2.32, 4.25] });
  }),
  // A thing he keeps does its work.
  "relic.tick": fx(260, -15, (s) => {
    metal(s, 0, s.vary(1320, 0.02), 0.12, 0.8);
    vibe(s, 0.004, 880, 0.2, 0.14);
  }),
  // And is set on the shelf.
  "relic.set": fx(900, -9, (s) => {
    laid(s, 0, 0.8, 1600);
    metal(s, 0.006, 980, 0.22, 0.8);
    const hall = room(s, { long: 0.7, wet: 0.35, bright: 2200 });
    vibe(hall, 0.09, 440, 0.7, 0.2);
    vibe(hall, 0.15, 659.3, 0.7, 0.17);
  }, 2),
  // One coin, and a few put down together.
  "coin": fx(260, -15, (s) => coin(s, 0, s.vary(1500, 0.05), 1), 5),
  "coins": fx(520, -11, (s) => {
    for (let i = 0, t = 0; i < 5; i++, t += s.between(0.035, 0.075)) coin(s, t, s.vary(1480, 0.1), s.vary(0.85, 0.15));
    push(s, 0, 190, 130, 0.05, 0.3);
  }),
  // After his knee: what is left in the room.
  "run.lost": fx(2300, -9, (s) => {
    const hall = room(s, NOBODY);
    for (const [t, k] of [[0.32, 0.6], [0.56, 0.42], [1.25, 0.3], [1.5, 0.2]] as const) push(s, t, 62, 40, 0.13, k);
    bass(hall, 0, 55, 1.8, 0.5);
    bass(hall, 0.8, 51.9, 1.4, 0.45);
  }, 1),
  "run.won": fx(3400, -1, (s) => {
    const hall = room(s, { long: 1.9, wet: 0.5, bright: 2200 });
    laid(hall, 0, 1.6, 1800);
    push(s, 0, 100, 40, 0.26, 0.9);
    bass(hall, 0.1, 55, 2.6, 0.5);
    for (const [i, f] of [220, 277.2, 329.6, 415.3, 493.9].entries()) vibe(hall, 0.12 + i * 0.075, f, 2.6, 0.2 - i * 0.015);
    ding(hall, 0.7, 1760, 1.2, 0.07);
  }, 1),
  // A thud: no room for more in the hand, no more to do.
  "ui.thud": fx(200, -13, (s) => {
    wood(s, 0, 132, 1, 0.06);
    edge(s, 0.004, 1300, 0.3);
  }),
  "ui.lock": fx(190, -13, (s) => {
    metal(s, 0, 1500, 0.03, 0.6);
    metal(s, 0.055, 640, 0.06, 1);
    wood(s, 0.055, 210, 0.6, 0.05);
  }),
  // The knock of a stamp on something bettered.
  "ui.stamp": fx(420, -7, (s) => {
    laid(s, 0, 1.2, 1900);
    wood(s, 0, 108, 1, 0.11);
    push(s, 0, 140, 54, 0.14, 0.8);
    vibe(s, 0.03, 440, 0.35, 0.14);
    vibe(s, 0.06, 659.3, 0.35, 0.12);
  }),
} as const;

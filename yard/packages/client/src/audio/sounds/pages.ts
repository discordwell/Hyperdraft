// What one touches that is not a card, and the pages one goes through: the keys of an old typewriter under every button, a
// desk's drawer, a notebook, a map unfolded, a painting laid down, a telephone, somebody at the door. Quiet and dry, and
// none of them over a card.

import type { Synth } from "../../../../shell/src/audio/synth.ts";
import { band, bass, breath, cloth, coin, ding, edge, key, knock, laid, metal, paper, push, room, struck, vibe, wood } from "../strokes.ts";
import { hinge } from "./case.ts";
import { fx } from "./patch.ts";

/** A leaf turned: lifted, over, and down on the others. */
function leaf(s: Synth, t: number, dur: number, peak: number): void {
  paper(s, t, dur * 0.55, 1300, 3000, 0.7 * peak);
  band(s, { at: t + dur * 0.35, dur: dur * 0.45, freq: [[t + dur * 0.35, 1100], [t + dur * 0.8, 520]], q: 0.7, loud: [[t + dur * 0.35, 0], [t + dur * 0.62, 0.9 * peak], [t + dur * 0.8, 0]], shake: { hz: 40, depth: 0.6 } });
  laid(s, t + dur * 0.8, 0.28 * peak, 1700);
}

/** A big sheet: each fold of it opening with a clap of air and a crease giving way. */
function fold(s: Synth, t: number, peak: number): void {
  band(s, { at: t, dur: 0.13, freq: [[t, 480], [t + 0.05, 1050], [t + 0.13, 600]], q: 0.7, loud: [[t, 0], [t + 0.045, peak], [t + 0.13, 0]], shake: { hz: 55, depth: 0.7 } });
  s.grains({ at: t, span: 0.1, count: 9, dur: [0.003, 0.01], freq: [1300, 4200], q: 1.6, db: [-13, -3] });
}

/** Two gongs and the hammer between them, `dur` of it, in a room. */
function rings(s: Synth, t: number, dur: number, peak: number): void {
  let left = true;
  for (let x = t; x < t + dur; x += 0.0425) {
    const f = left ? 1245 : 1480;
    s.modal(x, [{ f, decay: 0.34, amp: 0.16 * peak }, { f: f * 2.71, decay: 0.16, amp: 0.09 * peak }, { f: f * 4.6, decay: 0.07, amp: 0.05 * peak }]);
    s.burst({ at: x, dur: 0.004, type: "bandpass", freq: 3800, q: 0.8, attack: 0.0003, peak: 0.16 * peak });
    left = !left;
  }
}

/** Knuckles on a door with a pane in it. */
function knuckles(s: Synth, t: number, peak: number): void {
  wood(s, t, s.vary(176, 0.04), peak, 0.08);
  knock(s, t, 1050, 1.1 * peak, 0.014, 1);
  struck(s, { at: t + 0.004, f: s.vary(1720, 0.03), peak: 0.09 * peak, ring: 0.06, modes: [1, 2.3, 4.2] });
}

const office = (s: Synth, wet = 0.35): Synth => room(s, { long: 0.55, wet, bright: 2100, near: 0.008 });

export const PAGES = {
  "ui.over": fx(40, -28, (s) => {
    s.burst({ at: 0, dur: 0.016, type: "bandpass", freq: s.vary(1250, 0.1), q: 1.2, attack: 0.0015 });
    push(s, 0, 330, 290, 0.02, 0.3);
  }, 5),
  // A key down, and up again.
  "ui.press": fx(90, -20, (s) => {
    s.burst({ at: 0, dur: 0.014, type: "bandpass", freq: s.vary(1500, 0.08), q: 1, attack: 0.0005, peak: 1.4 });
    metal(s, 0.002, s.vary(910, 0.04), 0.03, 0.35);
    push(s, 0, 260, 170, 0.025, 0.28);
  }, 4),
  "ui.release": fx(60, -25, (s) => {
    s.burst({ at: 0, dur: 0.009, type: "bandpass", freq: s.vary(2500, 0.08), q: 1.5, attack: 0.0006 });
    metal(s, 0.001, s.vary(1350, 0.04), 0.02, 0.25);
  }, 4),
  // It will not go down.
  "ui.no": fx(170, -17, (s) => {
    push(s, 0, 150, 105, 0.07, 0.9);
    wood(s, 0, 160, 0.6, 0.04);
    edge(s, 0.06, 900, 0.4);
  }),
  // A desk's drawer, out on its runners, and in.
  "ui.drawer": fx(460, -14, (s) => {
    metal(s, 0, 1050, 0.05, 0.4);
    band(s, { at: 0.01, dur: 0.3, freq: [[0.01, 330], [0.31, 620]], q: 1.3, loud: [[0.01, 0], [0.09, 1], [0.24, 0.7], [0.31, 0]], shake: { hz: 48, depth: 0.7 } });
    wood(s, 0.31, 142, 0.9, 0.08);
    metal(s, 0.315, 1700, 0.06, 0.25);
  }),
  "ui.drawer.shut": fx(380, -15, (s) => {
    band(s, { at: 0, dur: 0.2, freq: [[0, 600], [0.2, 330]], q: 1.3, loud: [[0, 0], [0.12, 1], [0.2, 0.3]], shake: { hz: 48, depth: 0.7 } });
    wood(s, 0.19, 118, 1.2, 0.09);
    metal(s, 0.2, 940, 0.05, 0.4);
  }),
  // His notebook, the casebook, a file.
  "book.open": fx(420, -14, (s) => {
    laid(s, 0, 0.6, 1300);
    leaf(s, 0.06, 0.3, 1);
  }),
  "book.shut": fx(260, -14, (s) => {
    paper(s, 0, 0.07, 2100, 900, 0.6);
    s.burst({ at: 0.06, dur: 0.06, type: "lowpass", freq: 900, q: 0.8, attack: 0.001, peak: 1.2 });
    push(s, 0.06, 150, 84, 0.1, 0.8);
  }),
  "page.turn": fx(380, -16, (s) => leaf(s, 0, 0.34, 1), 4),
  // The city's map over the desk.
  "map.open": fx(760, -13, (s) => {
    for (const [t, k] of [[0, 0.7], [0.15, 0.9], [0.29, 1]] as const) fold(s, t + s.between(0, 0.015), k);
    laid(s, 0.46, 0.5, 1100);
    paper(s, 0.48, 0.2, 900, 1700, 0.6);
  }),
  "map.shut": fx(560, -15, (s) => {
    for (const [t, k] of [[0, 1], [0.14, 0.8]] as const) fold(s, t + s.between(0, 0.015), k);
    laid(s, 0.3, 0.6, 1300);
  }),
  // A finger on a pin of it.
  "map.pin": fx(140, -24, (s) => {
    metal(s, 0, s.vary(3300, 0.03), 0.05, 0.6);
    push(s, 0, 240, 190, 0.04, 0.5);
  }),
  // Through the streets, there or home: four steps, going off.
  "map.walk": fx(1700, -17, (s) => {
    const street = room(s, { long: 0.9, wet: 0.4, bright: 1500, near: 0.03 });
    for (let i = 0; i < 4; i++) {
      const t = i * 0.39 + s.between(0, 0.02), k = 0.85 ** i;
      wood(street, t, s.vary(140, 0.05), 0.7 * k, 0.05);
      knock(street, t, 1900, 0.7 * k, 0.008, 1.2);
      street.burst({ at: t + 0.07, dur: 0.05, type: "bandpass", freq: 500, q: 0.8, attack: 0.004, peak: 0.5 * k });
    }
  }, 2),
  // A painting laid on the table, a big stiff print.
  "paint.lay": fx(560, -13, (s) => {
    band(s, { at: 0, dur: 0.2, freq: [[0, 380], [0.12, 900], [0.2, 500]], q: 0.7, loud: [[0, 0], [0.12, 0.8], [0.2, 0]], shake: { hz: 35, depth: 0.5 } });
    laid(s, 0.17, 1, 1300);
    push(s, 0.17, 120, 66, 0.12, 0.5);
    paper(s, 0.2, 0.2, 1500, 800, 0.3);
  }),
  // Another act begins.
  // The low note under ACT.
  "act.card": fx(4200, -3, (s) => {
    const hall = room(s, { long: 2.2, wet: 0.7, bright: 1200, near: 0.03 });
    push(hall, 0, 88, 34, 0.5, 1.1);
    laid(hall, 0, 1.3, 1300);
    bass(hall, 0.02, 55, 3, 0.7);
    bass(hall, 0.9, 65.4, 2.4, 0.5);
    for (const [i, f] of [220, 261.6, 329.6, 493.9].entries()) vibe(hall, 0.95 + i * 0.09, f, 2.6, 0.19 - i * 0.02);
  }, 1),
  // The telephone on his desk: 400 ms of it, 600 of nothing, 400 again.
  "phone.ring": fx(1900, -8, (s) => {
    const r = office(s, 0.4);
    rings(r, 0, 0.4, 1);
    rings(r, 1, 0.4, 1);
  }, 2),
  "phone.up": fx(420, -14, (s) => {
    metal(s, 0, 900, 0.08, 0.9);
    wood(s, 0.012, 260, 0.6, 0.05);
    ding(s, 0.01, 1245, 0.3, 0.12);
    cloth(s, 0.05, 0.14, 0.3);
    s.burst({ at: 0.2, dur: 0.012, type: "bandpass", freq: 1500, q: 2, attack: 0.0006, peak: 0.5 });
  }),
  // Somebody.
  "door.knock": fx(1250, -9, (s) => {
    const r = office(s, 0.5);
    for (const [t, k] of [[0, 0.8], [0.21, 0.9], [0.43, 1]] as const) knuckles(r, t + s.between(0, 0.015), k);
  }, 2),
  "door.open": fx(900, -12, (s) => {
    const r = office(s, 0.4);
    metal(r, 0, 780, 0.06, 0.7);
    wood(r, 0.04, 160, 0.7, 0.07);
    hinge(r, 0.09, 0.42, 0.5);
  }),
  "door.shut": fx(700, -11, (s) => {
    const r = office(s, 0.5);
    wood(r, 0, 92, 1.3, 0.14);
    push(r, 0, 118, 52, 0.18, 0.8);
    metal(r, 0.05, 820, 0.06, 0.6);
    struck(r, { at: 0.006, f: 1500, peak: 0.1, ring: 0.12, modes: [1, 2.3, 4.2] });
  }),
  // The bell over a shop's door.
  "shop.bell": fx(1300, -12, (s) => {
    const r = office(s);
    for (const [t, k] of [[0, 1], [0.13, 0.7], [0.29, 0.45], [0.43, 0.25]] as const) ding(r, t + s.between(0, 0.02), 2093, 0.5, 0.5 * k);
    hinge(r, 0.02, 0.24, 0.25);
  }, 2),
  // Sold: the register, and its drawer.
  "shop.sold": fx(900, -9, (s) => {
    const r = office(s, 0.3);
    metal(r, 0, 620, 0.05, 1);
    wood(r, 0.004, 180, 0.6, 0.05);
    ding(r, 0.06, 1760, 0.6, 0.5);
    band(r, { at: 0.08, dur: 0.12, freq: [[0.08, 500], [0.2, 900]], q: 1.2, loud: [[0.08, 0], [0.16, 0.7], [0.2, 0]], shake: { hz: 60, depth: 0.7 } });
    wood(r, 0.2, 150, 0.8, 0.06);
    for (let i = 0; i < 3; i++) coin(r, 0.23 + i * 0.05, s.vary(1500, 0.1), 0.4);
  }),
  // The cot takes him.
  "rest.cot": fx(1500, -13, (s) => {
    for (const [t, f] of [[0, 410], [0.09, 540], [0.2, 370], [0.34, 480]] as const) {
      const o = s.osc("triangle", s.vary(f, 0.05), t, 0.16, f * 1.35);
      s.chain(o, s.filter("bandpass", f * 2, 4), s.env(t, 0.01, 0.16, 0.5));
    }
    cloth(s, 0, 0.42, 0.9, 700);
    push(s, 0.05, 90, 55, 0.2, 0.6);
    breath(s, 0.62, 0.75, 760, 380, 0.7);
  }, 2),
  // A typewriter's key, struck once.
  "type.key": fx(130, -15, (s) => key(s, 0, 1), 6),
  // A press camera: the shutter, and the bulb going.
  "lamp.flash": fx(900, -4, (s) => {
    metal(s, 0, 2600, 0.02, 0.8);
    s.burst({ at: 0.012, dur: 0.05, type: "highpass", freq: 1800, attack: 0.0008, peak: 1.6 });
    push(s, 0.012, 190, 70, 0.09, 0.7);
    band(s, { at: 0.03, dur: 0.6, freq: [[0.03, 5200], [0.63, 2600]], q: 0.8, loud: [[0.03, 0.55], [0.12, 0.2], [0.63, 0]] });
  }, 2),
  // A bulb that comes on at the third try, and hums.
  "lamp.on": fx(1100, -14, (s) => {
    for (const [t, k] of [[0, 0.5], [0.13, 0.7], [0.21, 0.4], [0.42, 1]] as const) {
      metal(s, t, s.vary(3300, 0.05), 0.02, k);
      s.tone({ type: "sawtooth", freq: 120, at: t, dur: k === 1 ? 0.6 : 0.06, peak: 0.09 * k, attack: 0.004 });
    }
  }, 2),
  // A lamp's chain.
  "lamp.off": fx(240, -14, (s) => {
    for (let i = 0; i < 4; i++) metal(s, i * 0.014, s.vary(3600, 0.05), 0.012, 0.25);
    metal(s, 0.07, 1200, 0.03, 1);
    push(s, 0.07, 260, 180, 0.03, 0.5);
  }),
  // A newspaper thrown down.
  "news.down": fx(620, -9, (s) => {
    band(s, { at: 0, dur: 0.17, freq: [[0, 420], [0.17, 1100]], q: 0.7, loud: [[0, 0], [0.15, 0.8], [0.17, 0.3]], shake: { hz: 38, depth: 0.6 } });
    laid(s, 0.16, 1.3, 1400);
    paper(s, 0.2, 0.24, 1500, 900, 0.6);
  }),
} as const;

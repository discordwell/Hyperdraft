// The hand and its cards, heard thousands of times in a run: card and paper, dry and short, each move of the hand its own
// and none of them over a blow. A card is lifted from its neighbours, slapped on the desk, flicked away, dealt; what goes
// to the case goes under a paper clip.

import type { Synth } from "../../../../shell/src/audio/synth.ts";
import { edge, laid, match, metal, paper, push, wood } from "../strokes.ts";
import { fx } from "./patch.ts";

/** A clip pushed over the edge of the sheets: the wire opening along the paper, and closing. */
function clip(s: Synth, t: number, peak: number): void {
  paper(s, t, 0.045, 1900, 3200, 0.7 * peak);
  metal(s, t + 0.036, s.vary(2150, 0.03), 0.045, 0.9 * peak);
  edge(s, t + 0.038, 1700, 0.8 * peak);
  metal(s, t + 0.058, s.vary(2900, 0.03), 0.03, 0.35 * peak);
}

/** A tear: the sheet giving way fibre by fibre, faster as it goes. */
function tear(s: Synth, at: number, dur: number, count: number): void {
  s.grains({ at, span: dur, count, dur: [0.004, 0.014], freq: [900, 3800], q: 2, db: [-9, 0], accel: 0.8 });
  paper(s, at, dur, 1500, 2900, 0.6, 1.2);
  edge(s, at + dur, 2200, 0.5);
}

export const HAND = {
  // The pointer comes over a card: a fingertip along its edge.
  "card.over": fx(45, -26, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(1900, 0.12), q: 1.1, attack: 0.0015 });
    s.burst({ at: 0.001, dur: 0.026, type: "bandpass", freq: s.vary(620, 0.1), q: 1.3, attack: 0.002, peak: 0.6 });
  }, 5),
  // Taken out from between the others.
  "card.lift": fx(130, -18, (s) => {
    paper(s, 0, 0.085, 1100, 2700, 1);
    edge(s, 0.07, s.vary(2600, 0.06), 0.55);
  }, 4),
  // Carried: the air under a stiff card swung across the table.
  "card.carry": fx(170, -21, (s) => paper(s, 0, 0.16, 520, 980, 1, 0.8), 4),
  // Held over something that takes it.
  "card.ready": fx(90, -16, (s) => {
    edge(s, 0, 1500, 0.7);
    push(s, 0, 260, 210, 0.05, 0.4);
    edge(s, 0.036, 1900, 0.4);
  }),
  // Let go over nothing: back among the others.
  "card.back": fx(270, -18, (s) => {
    paper(s, 0, 0.15, 2100, 900, 0.8);
    laid(s, 0.165, 0.3, 1900);
    edge(s, 0.19, 2300, 0.3);
  }, 4),
  "card.clip": fx(150, -14, (s) => clip(s, 0, 1), 4),
  "card.unclip": fx(170, -17, (s) => {
    metal(s, 0, s.vary(2700, 0.03), 0.03, 0.5);
    paper(s, 0.008, 0.08, 3000, 1300, 0.8);
    metal(s, 0.03, s.vary(1650, 0.03), 0.07, 0.35);
  }),
  // Dealt: off the pile, over the cloth, and down.
  "card.draw": fx(170, -16, (s) => {
    paper(s, 0, 0.075, 2700, 1200, 0.9);
    laid(s, 0.07, 0.35, 2500);
  }, 5),
  // Played: slapped on the desk.
  "card.play": fx(170, -12, (s) => {
    paper(s, 0, 0.03, 1500, 3000, 0.5);
    laid(s, 0.022, 0.9, 2700);
    edge(s, 0.024, 3100, 0.6);
  }, 4),
  // Done with: over the edge of the pile.
  "card.discard": fx(180, -18, (s) => {
    paper(s, 0, 0.1, 1700, 800, 1);
    laid(s, 0.09, 0.25, 1500);
  }, 4),
  // The turn given over: the flat of a hand on the desk, and the papers under it.
  "turn.end": fx(320, -10, (s) => {
    laid(s, 0, 0.9, 1500);
    wood(s, 0.002, 116, 0.8, 0.09);
    paper(s, 0.03, 0.12, 1500, 700, 0.5);
  }),
  // The hand that goes at the end of a turn, card after card.
  "card.gather": fx(120, -17, (s) => {
    edge(s, 0, s.vary(2100, 0.08), 0.9);
    paper(s, 0.002, 0.07, 2300, 1000, 0.7);
  }, 5),
  // Burned: a match, and the sheet going up.
  "card.exhaust": fx(560, -13, (s) => {
    match(s, 0, 1, 0.34);
    s.grains({ at: 0.12, span: 0.32, count: 30, dur: [0.003, 0.013], freq: [1100, 4600], q: 1.8, db: [-14, -2], accel: 0.9 });
  }),
  // Pinned to the board.
  "card.pin": fx(150, -13, (s) => {
    paper(s, 0, 0.03, 1600, 2400, 0.5);
    wood(s, 0.028, s.vary(330, 0.04), 0.8, 0.05);
    metal(s, 0.028, s.vary(3100, 0.03), 0.03, 0.35);
  }),
  // Two that belong together.
  "card.pair": fx(230, -15, (s) => {
    clip(s, 0, 0.8);
    clip(s, 0.075, 1);
  }),
  "card.tap": fx(80, -18, (s) => {
    edge(s, 0, 2300, 0.9);
    push(s, 0, 210, 170, 0.03, 0.3);
  }, 4),
  // Turned over.
  "card.flick": fx(120, -17, (s) => {
    paper(s, 0, 0.06, 1500, 3600, 0.8, 1.4);
    edge(s, 0.055, 2800, 0.9);
  }, 4),
  "card.shuffle": fx(720, -14, (s) => {
    // The riffle, its last cards the quickest; the bridge falling in; squared on the desk.
    const n = 30 + Math.floor(s.rng() * 8);
    for (let i = 0; i < n; i++) edge(s, 0.36 * (i / n) ** 0.72 + s.between(0, 0.004), s.vary(2500, 0.18), 0.45 + 0.3 * (i / n));
    paper(s, 0.37, 0.16, 1300, 2600, 0.9);
    laid(s, 0.55, 0.55, 2100);
    edge(s, 0.62, 1900, 0.4);
  }),
  // Something bad laid among his cards.
  "card.slap": fx(260, -9, (s) => {
    laid(s, 0, 1.5, 2000);
    wood(s, 0.001, 118, 0.9, 0.1);
    paper(s, 0.03, 0.09, 1500, 700, 0.4);
  }),
  // A new one, across the desk to him.
  "card.slide": fx(330, -14, (s) => {
    paper(s, 0, 0.23, 900, 1900, 1, 0.8);
    laid(s, 0.22, 0.6, 2300);
  }),
  "card.rip": fx(420, -10, (s) => {
    tear(s, 0, 0.16, 32);
    tear(s, 0.2, 0.14, 28);
  }),
  // It passes them by: air.
  "card.miss": fx(230, -11, (s) => paper(s, 0, 0.2, 700, 1900, 1, 1.1)),
} as const;

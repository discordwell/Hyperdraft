// Cards, buttons, money, the road, and how a fight begins and ends. The page is a leaf of a book, and a card a small one:
// calfskin, scraped thin. It is stiffer than paper and lower, it hardly rustles, and it lies down with a slap. What is
// written on it is written with a quill, and what is taken off it is taken off with a knife.

import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Body, Take } from "./matter.ts";
import { COMES, HARD, LANDS } from "../stage/times.ts";
import { CUTS } from "../pages/times.ts";

/** What a bowed string stands on (desk.ts `box`). */
const gutBox: Body = [{ f: 225, t: 0.03, a: 1 }, { f: 430, t: 0.022, a: 0.8 }, { f: 118, t: 0.05, a: 0.9 }, { f: 1050, t: 0.01, a: 0.35 }];
/** Calfskin, held at one end: a drum with nothing to hold it tight. */
export const skin = (f: number, t = 0.03): Body => [{ f, t, a: 1 }, { f: f * 1.59, t: t * 0.7, a: 0.7 }, { f: f * 2.63, t: t * 0.45, a: 0.5 }, { f: f * 4.1, t: t * 0.3, a: 0.35 }];
/** A small leaf drawn over others: the nap of it, and the end of it let go. */
const slip = (t: Take, at: number, dur: number, from: number, to: number, peak: number): void => {
  t.band(at, dur, { f: [from * 0.8, to * 0.8], q: 0.9, peak: 0.5 * peak, shape: (u) => swell(u, 0.35, 0.4), rough: 0.9 });
  t.strike(at + dur * 0.86, skin(t.vary(620, 0.06), 0.02), 0.4 * peak, 0.0009, 0.5);
};
/** A great leaf goes over: it bends and does not want to, it goes through the air, it lies down at 8 in 10 of its time, as the page's does at 420 ms (pages/leaf.ts). */
export const leaf = (t: Take, at: number, dur: number, peak: number): void => {
  t.creak(at, dur * 0.42, { slips: [46, 150], body: skin(t.vary(520, 0.06), 0.012), peak: 0.35 * peak, rise: 0.5, fall: 0.3, loose: 0.6 });
  t.band(at + dur * 0.2, dur * 0.6, { f: [520, 1500], q: 0.7, peak: 0.42 * peak, rough: 0.7, shape: (u) => swell(u, 0.6, 0.2) });
  t.strike(at + dur * 0.8, skin(t.vary(210, 0.05), 0.06), 0.9 * peak, 0.004, 0.6);
  t.band(at + dur * 0.8, 0.09, { f: [1300, 700], q: 0.6, peak: 0.3 * peak, shape: (u) => (1 - u) ** 2 });
};
/** One stroke of a quill: it catches, runs, and is lifted. */
const quill = (t: Take, at: number, dur: number, peak: number): void => {
  t.creak(at, dur, { slips: [210, t.vary(360, 0.15)], body: [{ f: t.vary(2300, 0.08), t: 0.006, a: 1 }, { f: 3700, t: 0.004, a: 0.6 }, { f: 900, t: 0.01, a: 0.4 }], peak: 0.55 * peak, rise: 0.2, fall: 0.3, loose: 0.5 });
  t.strike(at + dur, skin(900, 0.012), 0.2 * peak, 0.0004);
};
/** One stroke of a knife held upright, that takes the paint off and a little of the skin. */
const scrape = (t: Take, at: number, dur: number, peak: number): void => {
  t.creak(at, dur, { slips: [300, 170], body: [{ f: t.vary(1450, 0.08), t: 0.01, a: 1 }, { f: 2700, t: 0.006, a: 0.7 }, { f: 480, t: 0.018, a: 0.7 }], peak: 0.7 * peak, rise: 0.12, fall: 0.35, loose: 0.55 });
  t.band(at, dur, { f: [2600, 1500], q: 0.8, peak: 0.3 * peak, rough: 1, shape: (u) => swell(u, 0.15, 0.5) });
};
/** A pearl touches something hard: small, round and light, a dry tick that is gone at once. */
const pearl = (t: Take, at: number, peak: number): void => t.strike(at, [{ f: t.vary(3050, 0.1), t: 0.007, a: 1 }, { f: t.vary(5100, 0.1), t: 0.004, a: 0.45 }, { f: t.vary(1280, 0.08), t: 0.009, a: 0.4 }], peak, 0.0003, 0.35);
/** One set down on somebody's board. */
const setDown = (t: Take, at: number, peak: number): void => { pearl(t, at, peak); t.strike(at + 0.001, timber(t.vary(420, 0.06), 0.03), 0.5 * peak, 0.0009, 0.4); };

/** They stand there, s after a fight's page has come. */
const STAND = (COMES.from + COMES.ms) / 1000;
/** And something heavy has its step `k` down. */
const heavy = (k: number): number => (HARD.from + HARD.ms * LANDS(k, 3, HARD.heavy)) / 1000;

export const THINGS = {
  // The three things done most in a fight, and so hardly there (2026-12-23, the lead): a card under the pointer, taken up, put back.
  "card.under": fx(60, -18, 3, (t) => t.band(0, 0.045, { f: [t.vary(1500, 0.1), 2300], q: 1, peak: 1, rough: 0.6, shape: (u) => swell(u, 0.4, 0.4) }), "ui"),
  "card.up": fx(90, -13, 3, (t) => {
    t.band(0, 0.05, { f: [t.vary(1100, 0.08), 2500], q: 0.9, peak: 0.6, rough: 0.7, shape: (u) => swell(u, 0.5, 0.3) });
    t.strike(0.044, skin(t.vary(690, 0.06), 0.016), 0.7, 0.0008, 0.5);
  }, "ui"),
  "card.back": fx(100, -10, 3, (t) => {
    t.band(0, 0.045, { f: [t.vary(1900, 0.08), 900], q: 0.8, peak: 0.5, rough: 0.7, shape: (u) => swell(u, 0.3, 0.5) });
    t.strike(0.042, skin(t.vary(330, 0.06), 0.03), 0.9, 0.002, 0.5);
  }, "ui"),
  /** A stop of the map under the pointer: a fingertip set down on the leaf. */
  "place.under": fx(80, -5, 3, (t) => {
    t.strike(0, skin(t.vary(410, 0.08), 0.024), 0.9, 0.004, 0.6);
    t.band(0, 0.03, { f: [1700, 900], q: 0.8, peak: 0.3, shape: (u) => (1 - u) ** 2 });
  }, "ui"),
  /** The finger goes down on a button, before it lets go and the button is pressed: the ball of it on vellum. The softest thing there is. */
  "down": fx(60, -4, 3, (t) => {
    t.strike(0, skin(t.vary(290, 0.06), 0.02), 1, 0.0032, 0.4);
    t.band(0, 0.03, { f: [1100, 600], q: 0.7, peak: 0.16, shape: (u) => (1 - u) ** 2 });
  }, "ui"),
  /** A button or a way on under the pointer: the edge of a nail on gold. */
  "tick": fx(60, 4, 4, (t) => {
    t.strike(0, [{ f: t.vary(2250, 0.05), t: 0.014, a: 1 }, { f: 3900, t: 0.008, a: 0.4 }, { f: 760, t: 0.012, a: 0.35 }], 0.8, 0.0008, 0.3);
  }, "ui"),
  "press": fx(90, 3, 3, (t) => {
    t.strike(0, skin(t.vary(360, 0.06), 0.03), 1, 0.0018, 0.5);
    t.strike(0.006, timber(300, 0.02), 0.25, 0.0014);
  }, "ui"),
  /** A pin goes into another hole of its strap (pages/board.ts): the leather gives, and brass stands on oak. */
  "pin": fx(150, 2, 3, (t) => {
    t.creak(0, 0.05, { slips: [120, 210], body: [{ f: t.vary(560, 0.06), t: 0.014, a: 1 }, { f: 1240, t: 0.008, a: 0.5 }], peak: 0.35, rise: 0.5, fall: 0.2 });
    t.strike(0.058, [{ f: t.vary(1980, 0.04), t: 0.016, a: 1 }, { f: 3240, t: 0.01, a: 0.5 }], 0.35, 0.0005);
    t.strike(0.06, timber(t.vary(330, 0.05), 0.03), 0.9, 0.0016, 0.4);
  }, "ui"),
  /** It does not go: two short knocks of a knuckle on the desk under the book. */
  "refused": fx(190, 1, 2, (t) => {
    t.strike(0, timber(t.vary(172, 0.04), 0.035), 1, 0.0032, 0.4);
    t.strike(0.082, timber(t.vary(158, 0.04), 0.035), 0.75, 0.0036, 0.4);
  }, "ui"),
  "card.draw": fx(150, -11, 4, (t) => slip(t, 0, t.vary(0.085, 0.12), 2700, 1500, 1)),
  "card.lay": fx(170, -10, 4, (t) => {
    slip(t, 0, 0.05, 1500, 2300, 0.6);
    t.strike(0.05, skin(t.vary(270, 0.05), 0.045), 1, 0.0022, 0.5);
    t.band(0.05, 0.05, { f: [1500, 800], q: 0.6, peak: 0.25, shape: (u) => (1 - u) ** 2 });
  }),
  "card.drop": fx(140, -15, 4, (t) => slip(t, 0, 0.09, 1500, 900, 1)),
  /** Used up: what was written on it is scraped off. */
  "card.gone": fx(300, -10, 3, (t) => {
    scrape(t, 0, 0.11, 0.9);
    scrape(t, 0.14, 0.09, 0.6);
  }),
  /** The knife goes down through a leaf beside its fold in one draw (pages/cut.ts, times.ts CUTS), and it comes away. */
  "card.cut": fx(320, -8, 3, (t) => {
    const long = CUTS.cut / 1000;
    t.creak(0, long, { slips: [260, 420], body: skin(t.vary(880, 0.06), 0.01), peak: 0.8, rise: 0.15, fall: 0.15, loose: 0.5 });
    t.band(0, long, { f: [2300, 3600], q: 0.8, peak: 0.6, rough: 0.6, shape: (u) => swell(u, 0.12, 0.12) });
    t.strike(long, skin(t.vary(430, 0.05), 0.03), 0.8, 0.0014, 0.5);
  }),
  /** A foe is dead: its colour is scraped off the leaf, and then the drawing under it. The stage's own strokes (company.ts SCRAPES_MS). */
  "scraped": fx(1020, -13, 3, (t) => {
    for (const [at, dur, a] of [[0, 0.13, 1], [0.15, 0.12, 0.85], [0.29, 0.13, 0.9], [0.64, 0.11, 0.5], [0.76, 0.09, 0.45], [0.86, 0.1, 0.4]] as const) scrape(t, at + t.between(0, 0.012), dur, a);
  }),
  /** Leaf of gold knocked off its ground: it weighs nothing, and is a moment late. */
  "flakes": fx(520, -17, 3, (t) => {
    t.crack(0.01, { f: 2900, bits: 3, spread: 0.03, peak: 0.4, give: 0.1 });
    for (let i = 0; i < 11; i++) t.strike(0.05 + 0.42 * (i / 11) ** 1.3 + t.between(0, 0.02), [{ f: t.between(3600, 6400), t: 0.008, a: 1 }, { f: t.between(1900, 2600), t: 0.005, a: 0.4 }], 0.55 * (1 - i / 13), 0.0002, 0.6);
  }),
  "card.shuffle": fx(620, -12, 2, (t) => {
    for (let i = 0; i < 17; i++) t.strike(0.43 * (i / 17) ** 0.86, skin(t.between(520, 820), 0.018), 0.55 * t.between(0.5, 1) * swell((i + 1) / 19, 0.3, 0.2), 0.0009, 0.5);
    t.band(0, 0.44, { f: [1300, 2000], q: 0.8, peak: 0.16, rough: 0.9 });
    t.strike(0.49, skin(240, 0.05), 0.8, 0.0026, 0.5);
  }),
  "card.gain": fx(340, -9, 2, (t) => {
    slip(t, 0, 0.13, 1100, 2100, 0.8);
    t.strike(0.15, skin(230, 0.06), 1, 0.0026, 0.5);
    t.band(0.15, 0.07, { f: [1500, 800], q: 0.6, peak: 0.28, shape: (u) => (1 - u) ** 2 });
  }),
  /** Grit, or worse. */
  "card.bad": fx(420, -9, 2, (t) => {
    t.grains(0, 0.3, { rate: 520, f: [900, 2600], peak: 0.8, size: 0.0009 });
    t.creak(0.04, 0.24, { slips: [58, 33], body: horn(610, 0.02), peak: 0.5 });
  }),
  /** A card made better: three strokes of a pen, the last one long. */
  "card.better": fx(620, -10, 2, (t) => {
    quill(t, 0, 0.1, 0.8);
    quill(t, 0.15, 0.09, 0.8);
    quill(t, 0.3, 0.24, 1);
  }),
  // An upgrade made while she looks on (cues.ts REWRITTEN): the old words come off, the new go on, and gold is laid on the frame.
  "knife": fx(310, -8, 2, (t) => { for (const [at, dur, a] of [[0, 0.075, 0.9], [0.085, 0.07, 0.8], [0.165, 0.085, 1]] as const) scrape(t, at, dur, a); }),
  "pen": fx(520, -8, 2, (t) => { for (const [at, dur, a] of [[0, 0.05, 0.7], [0.07, 0.04, 0.6], [0.13, 0.08, 0.8], [0.235, 0.04, 0.6], [0.29, 0.14, 1]] as const) quill(t, at, dur, a); }),
  /** It goes to and fro through an entry that is taken out of the deck (pages/strikes.ts, times.ts CUTS). */
  "pen.strikes": fx(260, -8, 2, (t) => { for (let i = 0; i < 4; i++) quill(t, (i * CUTS.cut) / 4000, CUTS.cut / 4400, 0.8 + 0.07 * i); }),
  /** The run goes by under the quill on the last page (pages/run.tsx, times.ts DRAWS `passes`): three of these, one on another's heels, and a press leaves out what is not begun. */
  "pen.runs": fx(960, -10, 3, (t) => {
    for (let at = 0; at < 0.76;) {
      const long = t.between(0.045, 0.13);
      quill(t, at, long, t.between(0.6, 1));
      at += long + t.between(0.012, 0.04);
    }
  }),
  /** Leaf of gold breathed on, laid down and rubbed once with a tooth. */
  "gilt": fx(330, -8, 2, (t) => {
    t.strike(0, skin(t.vary(300, 0.05), 0.03), 0.7, 0.003, 0.5);
    t.creak(0.03, 0.12, { slips: [520, 900], body: [{ f: 2100, t: 0.012, a: 1 }, { f: 3450, t: 0.009, a: 0.6 }], peak: 0.3, rise: 0.4, fall: 0.4, loose: 0.3 });
    for (let i = 0; i < 5; i++) t.strike(0.13 + 0.026 * i, [{ f: t.between(3300, 5200), t: 0.02, a: 1 }, { f: t.between(1900, 2500), t: 0.012, a: 0.4 }], 0.34 * (1 - i / 6), 0.0003, 0.5);
  }),
  /** A Power: it goes on, and it stays on. */
  "power": fx(520, -5, 2, (t) => {
    t.strike(0, plate(380, 0.06), 0.8, 0.0014);
    t.creak(0.05, 0.16, { slips: [210, 90], body: plate(560, 0.018), peak: 0.5 });
    t.strike(0.23, [{ f: 152, t: 0.13, a: 1 }, ...plate(330, 0.06)], 1, 0.0018);
    t.strike(0.25, horn(1300, 0.02), 0.35, 0.0003);
    t.trunks(-18);
  }),

  "relic": fx(620, -8, 2, (t) => {
    t.band(0, 0.16, { f: [500, 900], q: 0.8, peak: 0.25, rough: 0.8 });
    t.strike(0.17, timber(210, 0.12), 1, 0.0016);
    t.strike(0.175, horn(840, 0.04), 0.5, 0.0008);
    t.strike(0.3, timber(236, 0.08), 0.35, 0.0016);
  }),
  /** What was a chest is an oyster (2026-12-23, the lead): it is pulled open, slowly, and lets go wet. */
  "oyster.opens": fx(1100, -7, 2, (t) => {
    t.creak(0.06, 0.42, { slips: [13, 46], body: plate(300, 0.03), peak: 0.55, rise: 0.7, fall: 0.12, loose: 0.3 });
    t.wet(0.1, 0.4, { f: [240, 760], peak: 0.7, bubbles: 6, shape: (u) => swell(u, 0.82, 0.08) });
    t.strike(0.5, [{ f: 176, t: 0.07, a: 1 }, { f: 390, t: 0.03, a: 0.7 }], 1.1, 0.003, 0.4);
    t.wet(0.51, 0.24, { f: [980, 420], peak: 0.95, bubbles: 5, shape: (u) => (1 - u) ** 1.6 });
    for (const [at, f] of [[0.67, 520], [0.77, 690], [0.86, 610]] as const) t.bubble(t.vary(at, 0.02), t.vary(f, 0.1), 0.3, 1.7);
  }),
  /** And it shuts on the first thing she takes out of it: both shells at once, and the water between them. */
  "oyster.shuts": fx(560, -3, 2, (t) => {
    t.strike(0, [...hollow(138, 0.13), ...plate(540, 0.045)], 1.2, 0.0009, 0.4);
    t.strike(0.013, plate(690, 0.03), 0.6, 0.0004, 0.5);
    t.thump(0, 66, 0.22, 0.8);
    t.wet(0.004, 0.17, { f: [1500, 430], peak: 0.95, bubbles: 6, shape: (u) => (1 - u) ** 1.4 });
    t.wet(0.2, 0.2, { f: [620, 340], peak: 0.3, bubbles: 4 });
    t.trunks(-18);
  }),
  /** A jar goes into its loop on her belt: clay, a cork, and what is in it. */
  "jar.kept": fx(260, -9, 3, (t) => {
    t.strike(0, [{ f: t.vary(1180, 0.05), t: 0.05, a: 1 }, { f: 2740, t: 0.03, a: 0.6 }, { f: 480, t: 0.03, a: 0.5 }], 0.8, 0.0009, 0.3);
    t.strike(0.07, [...plate(620, 0.03)], 0.4, 0.0014);
    t.bubble(0.05, t.vary(420, 0.1), 0.25, 1.4);
  }),
  /** The cork is out of it. */
  "jar.opens": fx(320, -8, 3, (t) => {
    t.creak(0, 0.06, { slips: [180, 420], body: timber(900, 0.012), peak: 0.4, rise: 0.7, fall: 0.1 });
    t.strike(0.065, [{ f: t.vary(520, 0.06), t: 0.03, a: 1 }, { f: 1180, t: 0.018, a: 0.5 }], 1, 0.0012, 0.3);
    for (const [at, f] of [[0.12, 460], [0.18, 610], [0.23, 540]] as const) t.bubble(at, t.vary(f, 0.1), 0.4, 1.6);
  }),
  /** A pearl into her purse: onto the others, in soft leather, where it settles. */
  "pearl.in": fx(110, -4, 6, (t) => {
    pearl(t, 0, 1);
    t.strike(0.003, skin(t.vary(300, 0.06), 0.02), 0.3, 0.003, 0.5);
    pearl(t, t.between(0.017, 0.024), 0.4);
    pearl(t, t.between(0.041, 0.05), 0.16);
  }),
  /** What goes in after the eighth, all at once: dry peas into a pouch. */
  "pearl.handful": fx(420, -11, 3, (t) => {
    for (let i = 0; i < 18; i++) pearl(t, 0.3 * (i / 18) ** 1.2 + t.between(0, 0.016), (0.95 - 0.04 * i) * t.between(0.6, 1));
    t.band(0, 0.28, { f: [620, 380], q: 0.6, peak: 0.22, rough: 0.6, shape: (u) => swell(u, 0.2, 0.6) });
    t.thump(0.05, 130, 0.09, 0.2);
  }),
  /** One of hers on somebody's board: it rolls a finger's width, and lies. */
  "pearl.paid": fx(230, -8, 6, (t) => {
    const rolls = t.between(0.1, 0.14);
    setDown(t, 0, 1);
    t.band(0.018, rolls, { f: [1150, 640], q: 1.1, peak: 0.16, rough: 0.9, shape: (u) => (1 - u) ** 0.7 });
    t.strike(0.018 + rolls, timber(t.vary(610, 0.06), 0.014), 0.16, 0.0008);
  }),

  /** Her purse on his board, and it is not enough: two pearls, and a knuckle where the third should lie. */
  "price.short": fx(330, -9, 2, (t) => {
    setDown(t, 0, 1.2);
    setDown(t, 0.08, 1.05);
    t.strike(0.19, timber(t.vary(168, 0.04), 0.045), 1, 0.003, 0.4);
  }),
  /** Nobody touches the page, and in the wood a leaf comes down: it slides on the air twice, and lies on the others. It is on the ground 1.1 s in. */
  "leaf.falls": fx(1500, -17, 4, (t) => {
    for (const [at, a] of [[0.1, 0.5], [0.55, 0.7]] as const) t.band(at, 0.36, { f: [t.vary(1500, 0.1), 2300], q: 0.8, peak: 0.3 * a, rough: 0.6, shape: (u) => swell(u, 0.5, 0.4) });
    t.grains(1.1, 0.3, { rate: 340, f: [1300, 3600], peak: 0.7, shape: (u) => (1 - u) ** 2 });
    t.strike(1.1, skin(t.vary(760, 0.1), 0.014), 0.5, 0.001, 0.6);
  }),

  // ---- turns, pages, the road ----
  /** Her knuckle on her own breastplate: go on, then. */
  "turn.over": fx(260, -9, 2, (t) => {
    t.strike(0, [{ f: 164, t: 0.09, a: 1 }, ...plate(470, 0.035)], 1, 0.0014);
    t.strike(0.105, [{ f: 157, t: 0.08, a: 1 }, ...plate(450, 0.03)], 0.55, 0.0016);
  }),
  /**
   * It is their turn: under all they do, what the act's music is played on comes up for as long as they take, and goes
   * down again before she has her cards. (E flat, as the loops are.) So her own turn is the quiet one.
   */
  "their.wood": fx(2900, -3, 2, (t) => {
    t.creak(0, 2.7, { slips: [77.8, 77.8], body: gutBox, peak: 0.5, rise: 0.35, fall: 0.45, loose: 0.02 });
    t.creak(0.1, 2.5, { slips: [117.1, 116.4], body: gutBox, peak: 0.26, rise: 0.4, fall: 0.45, loose: 0.02 });
    for (const [at, a] of [[0, 1], [0.9, 0.55], [1.35, 0.35], [1.8, 0.45]] as const) { t.strike(at, hollow(96, 0.3), 0.8 * a, 0.003); t.thump(at, 58, 0.35, 0.5 * a); }
  }),
  "their.house": fx(2900, -3, 2, (t) => {
    t.throat(0, 2.7, { f: [77.8, 77.4], mouth: 520, peak: 0.34 });
    t.throat(0.08, 2.5, { f: [116.7, 115.8], mouth: 700, peak: 0.16 });
    for (const [at, a] of [[0, 1], [1.35, 0.7]] as const) { t.thump(at, 56, 0.32, 0.7 * a); t.strike(at, timber(104, 0.22), 1 * a, 0.004); t.creak(at + 0.14, 0.36, { slips: [18, 44], body: timber(240, 0.07), rise: 0.4, fall: 0.4, loose: 0.2, peak: 0.2 * a }); }
  }),
  "their.king": fx(3300, -3, 2, (t) => {
    for (const [at, a] of [[0, 1], [0.54, 0.6], [1.8, 0.8], [2.34, 0.45]] as const) t.thump(at, 44, 0.9, a);
    t.band(0.05, 2.6, { f: [90, 230], q: 0.8, peak: 0.5, type: "low", rough: 0.5, shape: (u) => swell(u, 0.3, 0.5) });
    t.creak(0, 2.7, { slips: [58.3, 58.3], body: gutBox, peak: 0.45, rise: 0.35, fall: 0.45, loose: 0.02 });
  }),
  "page": fx(560, -10, 3, (t) => leaf(t, 0, t.vary(0.49, 0.04), 1), "ui"),
  /** Something laid over the page, or taken off it: the corner of a leaf. */
  "corner": fx(170, -16, 3, (t) => slip(t, 0, 0.12, 900, 1700, 1), "ui"),
  /** Something in the leaves stops moving, and then it does not. */
  "fight.begins": fx(1150, -5, 2, (t) => {
    t.grains(0.16, 0.5, { rate: 520, f: [1400, 3900], peak: 0.32, shape: (u) => swell(u, 0.5, 0.2) });
    t.strike(STAND, hollow(104, 0.18), 1, 0.0024);
    t.strike(STAND + 0.004, ground(80), 0.6, 0.004);
    t.trunks(-15);
  }),
  /** Something heavy comes on: down with its first step and with its last (stage/told.ts HARD). */
  "fight.hard": fx(1500, 0, 1, (t) => {
    t.creak(0.06, 0.48, { slips: [24, 68], body: hollow(130, 0.07), peak: 0.7, rise: 0.8, fall: 0.1 });
    t.strike(heavy(0), hollow(78, 0.3), 1.2, 0.003);
    t.thump(heavy(0), 52, 0.4, 0.9);
    t.strike(heavy(2), hollow(88, 0.24), 0.7, 0.003);
    t.trunks(-13);
  }),
  /** The boss of an act sets one foot down, and what lies on the ground jumps. */
  "boss.step": fx(900, 1, 2, (t) => {
    t.creak(0, 0.09, { slips: [16, 40], body: hollow(110, 0.06), peak: 0.3, rise: 0.8, fall: 0.1 });
    t.strike(0.09, hollow(t.vary(66, 0.04), 0.3), 1.2, 0.004);
    t.thump(0.09, 44, 0.45, 1);
    t.grains(0.13, 0.34, { rate: 420, f: [700, 2600], peak: 0.3, size: 0.0009, shape: (u) => (1 - u) ** 2 });
    t.trunks(-14);
  }),
  /** His name written large into the upper border, 420 ms, with a reed as broad as a thumb; under it one low string, stopped as the pen is lifted. */
  "boss.named": fx(1150, -1, 1, (t) => {
    for (const [at, dur, a] of [[0, 0.1, 1], [0.12, 0.08, 0.7], [0.22, 0.19, 1]] as const) {
      t.creak(at, dur, { slips: [70, t.vary(150, 0.1)], body: [{ f: t.vary(820, 0.06), t: 0.012, a: 1 }, { f: 1750, t: 0.007, a: 0.6 }, { f: 330, t: 0.02, a: 0.7 }], peak: 0.5 * a, rise: 0.15, fall: 0.35, loose: 0.5 });
      t.band(at, dur, { f: [900, 1700], q: 0.7, peak: 0.16 * a, rough: 0.9, shape: (u) => swell(u, 0.2, 0.4) });
    }
    t.creak(0, 0.42, { slips: [38.9, 38.9], body: gutBox, peak: 0.75, rise: 0.75, fall: 0.06, loose: 0.02 });
    t.creak(0.02, 0.4, { slips: [58.3, 58.1], body: gutBox, peak: 0.4, rise: 0.8, fall: 0.06, loose: 0.02 });
    t.strike(0.43, hollow(78, 0.3), 1.1, 0.003);
    t.thump(0.43, 49, 0.5, 0.9);
    t.trunks(-14);
  }),
  /** It is over: she draws herself up, plate by plate, and lets her breath go. Then the leaf turns. */
  "fight.won": fx(900, -9, 3, (t) => {
    [330, 392, 455, 540].forEach((f, i) => t.strike(0.02 + 0.055 * i, plate(t.vary(f, 0.04), 0.04), 0.5 + 0.12 * i, 0.0011, 0.3));
    t.creak(0, 0.24, { slips: [130, 52], body: plate(610, 0.02), peak: 0.35, rise: 0.3, fall: 0.4 });
    t.breath(0.24, 0.5, { peak: 0.6 });
  }),
  /** She is on her knees, and then down her whole length, and does not get up. */
  "run.lost": fx(3300, -4, 1, (t) => {
    t.creak(0, 0.5, { slips: [70, 26], body: hollow(150, 0.06), peak: 0.5 });
    t.strike(0.19, ground(104), 0.5, 0.005);
    t.strike(0.198, plate(360, 0.05), 0.35, 0.0016, 0.3);
    t.strike(0.52, hollow(84, 0.26), 1, 0.004);
    t.strike(0.524, ground(68), 0.9, 0.006);
    t.grains(0.52, 0.6, { rate: 1300, f: [1300, 3900], peak: 0.5, shape: (u) => (1 - u) ** 2 });
    t.breath(1.1, 0.5, { peak: 0.3 });
    t.breath(1.75, 0.35, { into: true, peak: 0.16 });
    t.breath(2.15, 0.75, { peak: 0.24 });
    t.trunks(-15);
  }),
  "run.won": fx(3000, -2, 1, (t) => {
    [0, 0.42, 0.84].forEach((at, i) => t.strike(at, hollow(92 - 6 * i, 0.3), 0.8 + 0.15 * i, 0.003));
    t.crack(1.3, { f: 430, bits: 20, spread: 0.5, peak: 1, give: 1 });
    t.breath(2.05, 0.8, { peak: 0.3 });
    t.trunks(-14);
  }),
} as const;

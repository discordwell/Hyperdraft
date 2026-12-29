/**
 * What the window sounds like: glass in its lead, stone, and one fire. Every class strikes with something of its own. What
 * things are made of is the frame's (`audio/stuff.ts`, out of the roguelikes' yard); when each is heard stands in `doing.ts`,
 * the same list the pictures go by.
 */
import type { Cue, Moment, Palette, Rung, Voice } from '../../audio';
import { bell, chain, creak, drone, embers, flame, glass, knock, MODES, note, paper, scrape, shatter, slap, struck, thud, wood } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';
import { still } from '../../kit/motion';
import { BLOW, BORN, CAST, HEAVY, SMOKES, heftOf, SWALLOWED, THEIRS_BORN, armedAt, cardIn, doingOf, lookOf, meltedOf, slowness, type Doing } from './doing';
import type { Look } from './paint/blow';
import { known, shining, type Hearthstone } from './types';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** A pane in its frame, struck: it does not ring, the lead holds it. The lower `f`, the larger. */
function pane(s: Synth, at: number, f: number, peak = 1): void {
  struck(s, { at, f: s.vary(f, 0.04), ring: 0.17, peak: 0.9 * peak, modes: MODES.glass, dull: 1.25 });
  knock(s, at, 2500, 0.7 * peak, 0.012);
}
/** The leads a pane sits in: dull, soft, and never one alone. */
function leads(s: Synth, at: number, count: number, span: number, peak = 1): void {
  for (let i = 0; i < count; i++) {
    const t = at + span * (i / Math.max(1, count)) + (i ? s.between(0, 0.012) : 0), k = peak * (1 - (0.6 * i) / count);
    struck(s, { at: t, f: s.between(480, 860), ring: 0.05, peak: 0.45 * k, modes: MODES.casting, dull: 1.5 });
    knock(s, t, 1200, 0.45 * k, 0.012);
  }
}
/** Air that is cut: loudest at `top`. */
const swish = (s: Synth, at: number, top: number, from: number, to: number, peak = 1): void =>
  s.burst({ at, dur: top * 1.25, type: 'bandpass', freq: s.vary(from, 0.08), to, q: 0.8, attack: top * 0.85, peak });
/** Glass that sings under a wet finger. */
function sings(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  for (const [k, amp] of [[1, 0.6], [1.003, 0.4], [2.32, 0.1]] as const) s.chain(s.osc('sine', f * k, at, dur), s.swell(at, dur * 0.45, dur * 0.1, dur * 0.43, amp * peak));
}

/** How long the gold is heard running before it closes, in ms. */
const RUNS = 220;
/** What each class strikes with; 0 is the contact. All of them fall on glass. */
const BLOWS: Record<Exclude<Look, 'heals'>, (s: Synth) => void> = {
  Neutral: (s) => { // a plain blade
    thud(s, 0, 130, 0.16);
    pane(s, 0, 520);
    struck(s, { at: 0.004, f: s.vary(1180, 0.05), ring: 0.14, peak: 0.3, modes: MODES.steel });
    leads(s, 0.03, 3, 0.09, 0.6);
  },
  Warrior: (s) => { // an axe
    thud(s, 0, 104, 0.22);
    struck(s, { at: 0, f: s.vary(236, 0.05), ring: 0.24, peak: 1, modes: MODES.casting });
    s.burst({ at: 0, dur: 0.08, type: 'bandpass', freq: 1300, to: 600, q: 0.7, attack: 0.0006, peak: 1.6 });
    leads(s, 0.04, 4, 0.12, 0.6);
  },
  Paladin: (s) => { // a hammer that rings
    thud(s, 0, 118, 0.18);
    struck(s, { at: 0, f: s.vary(note('D5'), 0.008), ring: 0.4, peak: 0.55, modes: MODES.steel, dull: 1.2 });
    struck(s, { at: 0, f: note('A5'), ring: 0.25, peak: 0.2, modes: MODES.steel, dull: 1.3 });
    pane(s, 0, 440, 0.9);
  },
  Hunter: (s) => { // an arrow, and its shaft that hums
    thud(s, 0, 136, 0.15);
    wood(s, 0, s.vary(330, 0.05), 0.9, 0.1);
    pane(s, 0, 700, 0.8);
    const hums = s.ctx.createGain(), deep = s.ctx.createGain();
    deep.gain.value = 0.5;
    hums.gain.value = 0.5;
    s.osc('sine', 31, 0.006, 0.26).connect(deep).connect(hums.gain);
    s.chain(s.osc('triangle', s.vary(214, 0.04), 0.006, 0.26, 200), hums, s.env(0.006, 0.004, 0.25, 0.7));
  },
  Rogue: (s) => { // two knives
    for (const [at, k] of [[0, 1], [0.058, 0.85]] as const) {
      scrape(s, at, 0.05, 4300, 2500, 0.55 * k);
      struck(s, { at, f: s.vary(1900, 0.06), ring: 0.09, peak: 0.45 * k, modes: MODES.steel });
      thud(s, at, 158, 0.07, 0.6 * k);
    }
    pane(s, 0, 760, 0.6);
  },
  Mage: (s) => { // a moon that bursts
    thud(s, 0, 140, 0.13, 0.8);
    glass(s, 0, s.vary(note('A5'), 0.01), 0.45, 0.8);
    glass(s, 0.028, s.vary(note('E6'), 0.01), 0.3, 0.45);
    shatter(s, 0.03, 0.26, 8, 2300, 0.28);
    s.burst({ at: 0, dur: 0.22, type: 'bandpass', freq: 3400, to: 1400, q: 0.8, attack: 0.001, peak: 0.6 });
  },
  Priest: (s) => { // a light, and a bell in it
    thud(s, 0, 128, 0.14, 0.8);
    bell(s, 0, note('D5'), 0.55, 0.55, 3);
    s.brushed(note('A4'), 0.004, 0.3, 0.5);
    pane(s, 0, 560, 0.6);
  },
  Warlock: (s) => { // fire
    thud(s, 0, 102, 0.2, 0.9);
    s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 900, to: 260, q: 0.6, attack: 0.002, peak: 1.7 });
    embers(s, 0.02, 0.3, 16, 0.7);
    pane(s, 0, 480, 0.6);
  },
  Druid: (s) => { // a branch that whips
    thud(s, 0, 120, 0.15, 0.9);
    wood(s, 0, s.vary(205, 0.05), 1.1, 0.14);
    knock(s, 0.022, 900, 0.8, 0.02);
    creak(s, 0.03, 0.14, 150, 0.5);
    paper(s, 0.01, 0.16, 2600, 1300, 0.45);
  },
  Shaman: (s) => { // lightning
    s.burst({ at: 0, dur: 0.035, type: 'highpass', freq: 1800, attack: 0.0004, peak: 1.4 });
    thud(s, 0, 92, 0.32);
    s.grains({ at: 0.004, span: 0.2, count: 22, dur: [0.003, 0.014], freq: [700, 4200], q: 1.1, db: [-14, -1], accel: 1.6 });
    s.burst({ at: 0.03, dur: 0.4, type: 'lowpass', freq: 420, to: 160, q: 0.7, attack: 0.02, peak: 0.9 });
  },
  Beast: (s) => { // claws
    for (let i = 0; i < 3; i++) scrape(s, i * 0.021, 0.075, s.vary(1900, 0.08), 760, 0.8 - i * 0.12);
    thud(s, 0, 124, 0.17);
    pane(s, 0, 540, 0.8);
  },
  Dragon: (s) => { // a breath
    thud(s, 0, 88, 0.3, 1.1);
    s.burst({ at: 0, dur: 0.5, type: 'bandpass', freq: 520, to: 190, q: 0.7, attack: 0.004, peak: 2 });
    flame(s, 0, 0.5, 92, 0.8);
    embers(s, 0.02, 0.4, 18, 0.6);
  },
};
/** Under a high roof, so that a blow does not stop dead. */
const blows = Object.fromEntries(Object.entries(BLOWS).map(([look, draw]) => [look, v(look === 'Dragon' ? 760 : 560, 'blow', (s) => s.hall(0.45, 1700, -14, () => draw(s)), 2)]));

/** They are drawn in this order: what is heard first and most often comes first. */
const voices: Record<string, Voice> = {
  dealt: v(150, 'drawn', (s) => { // a card of the first hand touches; what is heard first is drawn first
    pane(s, 0, s.vary(600, 0.09), 0.85);
    slap(s, 0, 180, 0.5);
    knock(s, 0.07, 1500, 0.12, 0.012);
  }),
  burn: v(1150, 'shown', (s) => { // it is swallowed at 0.17
    paper(s, 0, 0.16, 800, 2100, 0.35);
    flame(s, 0.15, 0.85, 104, 1.2);
    thud(s, 0.17, 112, 0.16, 0.5);
    embers(s, 0.18, 0.75, 26, 0.6);
    shatter(s, 0.2, 0.24, 6, 1900, 0.16); // it cracks as it melts
  }),
  turned: v(1050, 'shown', (s) => { // off the top of the deck, and held up in the flames until it takes: 0.95
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: 2500, to: 3700, q: 1.6, attack: 0.05, peak: 0.5 });
    glass(s, 0.07, s.vary(note('G5'), 0.02), 0.22, 0.5);
    s.chain(s.noise(0.12, 0.9), s.filter('bandpass', 260, 0.7, { to: 900, at: 0.12, until: 0.85 }), s.swell(0.12, 0.62, 0.06, 0.2, 1.1));
    embers(s, 0.2, 0.2, 5, 0.35);
    s.grains({ at: 0.35, span: 0.6, count: 26, dur: [0.002, 0.009], freq: [900, 3400], q: 1.3, db: [-18, -5], accel: 0.6 }); // thicker and thicker
  }, 2),
  flares: v(440, 'works', (s) => { // the kiln flares up for what is thrown into it
    flame(s, 0, 0.4, 108, 1.1);
    s.burst({ at: 0, dur: 0.14, type: 'lowpass', freq: 700, to: 260, q: 0.6, attack: 0.012, peak: 0.9 });
    embers(s, 0.02, 0.3, 11, 0.6);
  }, 2),
  burnCold: v(900, 'works', (s) => { // theirs, which is blue
    flame(s, 0, 0.6, 128, 0.9);
    embers(s, 0.02, 0.5, 18, 0.55);
    sings(s, 0, note('A4'), 0.6, 0.22);
    shatter(s, 0.03, 0.2, 5, 2400, 0.14);
  }, 2),
  stone: v(440, 'works', (s) => { // it drops into its bed, and hisses
    struck(s, { at: 0, f: s.vary(300, 0.04), ring: 0.1, peak: 1, modes: MODES.casting, dull: 1.4 });
    thud(s, 0, 138, 0.13, 0.9);
    glass(s, 0.004, s.vary(note('E5'), 0.01), 0.36, 0.6);
    s.burst({ at: 0.01, dur: 0.5, type: 'highpass', freq: 4200, to: 2600, q: 0.6, attack: 0.012, peak: 0.28 });
    embers(s, 0.01, 0.3, 8, 0.35);
  }),
  // ---- under your hands
  press: v(110, 'press', (s) => { // the latch of a window
    struck(s, { at: 0, f: s.vary(560, 0.03), ring: 0.05, peak: 0.6, modes: MODES.casting, dull: 1.3 });
    wood(s, 0.002, 300, 0.6, 0.05);
    knock(s, 0.034, 1700, 0.35, 0.01);
  }),
  over: v(90, 'pointer', (s) => { // a fingernail on glass
    s.tone({ type: 'sine', freq: s.vary(1320, 0.07), at: 0, dur: 0.07, attack: 0.001, peak: 0.7 });
    knock(s, 0, 2600, 0.4, 0.006);
  }),
  lift: v(260, 'lifted', (s) => { // out of the rack
    scrape(s, 0, 0.055, 2300, 3300, 0.16);
    glass(s, 0.03, s.vary(note('D6'), 0.02), 0.19, 0.7);
    leads(s, 0.005, 2, 0.04, 0.5);
  }),
  aim: v(110, 'press', (s) => {
    glass(s, 0, s.vary(note('A5'), 0.01), 0.08, 0.7);
    knock(s, 0, 1500, 0.4, 0.01);
  }),
  poor: v(190, 'drawn', (s) => { // the stone that would have to pay shakes in its bed
    for (const [at, k] of [[0, 1], [0.055, 0.55]] as const) {
      struck(s, { at, f: s.vary(224, 0.03), ring: 0.07, peak: k, modes: MODES.casting, dull: 1.8 });
      knock(s, at, 620, 0.9 * k, 0.018);
    }
    thud(s, 0, 142, 0.09, 0.5);
  }, 2),
  drop: v(140, 'lifted', (s) => {
    paper(s, 0, 0.09, 1900, 800, 0.8);
    knock(s, 0, 1400, 0.5, 0.012);
  }),
  back: v(260, 'lifted', (s) => {
    paper(s, 0, 0.1, 2200, 1100, 0.35);
    pane(s, 0.1, 620, 0.5);
    leads(s, 0.104, 2, 0.05, 0.6);
  }),
  refuse: v(240, 'drawn', (s) => { // it does not go in
    for (const [at, f] of [[0, 300], [0.092, 262]] as const) {
      struck(s, { at, f, ring: 0.06, peak: at ? 0.8 : 1, modes: MODES.casting, dull: 1.6 });
      knock(s, at, 900, 0.8, 0.016);
    }
  }, 2),
  // ---- cards
  play: v(220, 'way', (s) => { // out of the rack and away; `down`, `setLight` … are where it is set in
    paper(s, 0, 0.14, 1100, 2600, 0.7);
    glass(s, 0.02, s.vary(note('A5'), 0.02), 0.14, 0.4);
  }),
  down: v(260, 'played', (s) => { // a pane laid into its lead
    pane(s, 0, 560, 0.8);
    thud(s, 0, 150, 0.12, 0.7);
    leads(s, 0.016, 3, 0.09, 0.6);
  }),
  draw: v(230, 'drawn', (s) => { // one pane slides off another
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: s.vary(2500, 0.07), to: 3700, q: 1.6, attack: 0.05, peak: 0.6 });
    glass(s, 0.07, s.vary(note('G6'), 0.04), 0.13, 0.55);
  }),
  held: v(520, 'shown', (s) => { // theirs is held up to the light
    paper(s, 0, 0.16, 700, 1500, 0.5);
    glass(s, 0.05, s.vary(note('D5'), 0.01), 0.4, 0.6);
    glass(s, 0.05, note('A5'), 0.22, 0.2);
  }, 2),
  licks: v(720, 'stirs', (s) => { // while it is read their fire takes hold of it: heard, it lies 20 dB under a common blow
    for (const [at, f, k] of [[0, 330, 0.7], [0.16, 430, 1], [0.34, 370, 0.8]] as const) s.burst({ at: at + s.between(0, 0.03), dur: 0.3, type: 'bandpass', freq: s.vary(f, 0.08), to: f * 1.9, q: 0.8, attack: 0.13, peak: k });
    embers(s, 0.1, 0.45, 5, 0.3);
  }),
  catches: v(820, 'works', (s) => { // on the door: the fire behind a window catches
    s.burst({ at: 0, dur: 0.26, type: 'bandpass', freq: 240, to: 900, q: 0.7, attack: 0.12, peak: 1 });
    flame(s, 0.07, 0.6, 122, 0.8);
    embers(s, 0.1, 0.55, 14, 0.5);
    leads(s, 0.16, 3, 0.2, 0.25); // the lead ticks as it grows warm
  }, 2),
  setLight: v(260, 'works', (s) => {
    pane(s, 0, 680, 0.8);
    thud(s, 0, 158, 0.12, 0.8);
    leads(s, 0.016, 3, 0.07, 0.8);
  }),
  set: v(320, 'light', (s) => {
    thud(s, 0, 126, 0.17);
    pane(s, 0, 440);
    leads(s, 0.014, 5, 0.17, 0.9);
  }),
  setGreat: v(1100, 'great', (s) => s.hall(0.9, 1500, -13, () => { // the whole window takes it up
    thud(s, 0, 90, 0.34);
    pane(s, 0, 262, 1.1);
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 780, to: 340, q: 0.6, attack: 0.001, peak: 1.6 });
    leads(s, 0.02, 11, 0.44, 0.9);
    creak(s, 0.1, 0.3, 120, 0.25);
  }), 2),
  looms: v(560, 'way', (s) => { // it grows dark, and somebody very large hangs over his place: the air is pressed out from under him, and the glass begins to strain
    s.burst({ at: 0, dur: 0.46, type: 'lowpass', freq: 150, to: 620, q: 0.8, attack: 0.36, peak: 1.5 });
    sings(s, 0.05, s.vary(note('D3'), 0.004), 0.4, 0.5);
    creak(s, 0.16, 0.22, 170, 0.3);
  }),
  deep: v(2200, 'great', (s) => s.hall(1.2, 900, -10, () => { // the great ones' own note, under the glass: a bell as large as the window, and the table under it
    for (const [k, amp, dur] of [[1, 0.8, 1.9], [2, 0.6, 1.5], [3.01, 0.42, 1.1], [4.17, 0.3, 0.8], [6.3, 0.16, 0.5]] as const) s.chain(s.osc('sine', note('G1') * k, 0, dur), s.swell(0, 0.006, 0.05, dur - 0.06, 0.6 * amp));
    thud(s, 0, 54, 0.5, 1.1);
    thud(s, 0.17, 72, 0.22, 0.35); // the table knocks once more
  }), 2),
  gather: v(900, 'works', (s) => { // pieces come from all sides and find their places; joined at 0.46
    for (let i = 0; i < 15; i++) glass(s, 0.45 * (1 - (1 - i / 15) ** 1.7), s.between(1500, 3900), 0.05, 0.1 + 0.02 * i);
    s.burst({ at: 0, dur: 0.46, type: 'bandpass', freq: 900, to: 3000, q: 0.9, attack: 0.38, peak: 0.25 });
    pane(s, 0.46, 520);
    thud(s, 0.46, 150, 0.09, 0.7);
    glass(s, 0.462, note('D5'), 0.34, 0.45);
    leads(s, 0.475, 3, 0.09, 0.8);
  }, 2),
  rises: v(900, 'shown', (s) => { // the fire leaps out of a bed and somebody comes together over his place; he lands at 0.46, with a voice of `SETS`
    flame(s, 0, 0.5, 96, 1.1);
    s.burst({ at: 0, dur: 0.5, type: 'lowpass', freq: 260, to: 620, q: 0.6, attack: 0.34, peak: 1.1 });
    for (let i = 0; i < 12; i++) glass(s, 0.3 * (1 - (1 - i / 12) ** 1.6), s.between(1100, 2900), 0.05, 0.08 + 0.02 * i);
    embers(s, 0.05, 0.6, 18, 0.5);
  }, 2),
  cast: v(620, 'works', (s) => { // a round of glass is held to the sun: brightest at 0.13
    swish(s, 0, 0.13, 900, 3400, 0.5);
    glass(s, 0.08, s.vary(note('A4'), 0.006), 0.42, 0.7);
    glass(s, 0.11, note('E5'), 0.4, 0.5);
    glass(s, 0.13, note('A5'), 0.32, 0.45);
  }, 2),
  disc: v(320, 'works', (s) => { // the disc of a power
    struck(s, { at: 0, f: s.vary(note('D5'), 0.008), ring: 0.34, peak: 0.7, modes: MODES.casting, dull: 1.4 });
    pane(s, 0, 480, 0.8);
    thud(s, 0, 160, 0.07, 0.5);
  }),
  arm: v(420, 'works', (s) => {
    scrape(s, 0, 0.17, 1300, 3400, 0.4);
    struck(s, { at: 0.15, f: s.vary(980, 0.03), ring: 0.24, peak: 0.6, modes: MODES.steel });
  }, 2),
  flung: v(420, 'works', (s) => { // a shield is torn off and thrown: there at 0.33
    scrape(s, 0, 0.1, 1200, 3600, 0.5);
    struck(s, { at: 0.02, f: s.vary(720, 0.03), ring: 0.3, peak: 0.6, modes: MODES.steel });
    swish(s, 0.07, 0.24, 420, 2100, 1);
  }, 2),
  // ---- the fire (what goes into it and comes out stands above)
  take: v(360, 'works', (s) => { // out of its bed again
    scrape(s, 0, 0.08, 700, 1300, 0.3);
    glass(s, 0.07, s.vary(note('A5'), 0.01), 0.3, 0.7);
    paper(s, 0.05, 0.22, 700, 1900, 0.5);
  }, 2),
  melt: v(560, 'works', (s) => {
    flame(s, 0, 0.45, 130, 0.8);
    s.tone({ type: 'sine', freq: 520, to: 170, at: 0, dur: 0.3, attack: 0.006, peak: 0.6 });
  }, 2),
  thrown: v(360, 'blow', (s) => { // a stone out of the hearth hits home
    thud(s, 0, 116, 0.18);
    pane(s, 0, 420);
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: 1100, to: 330, q: 0.7, attack: 0.001, peak: 1.3 });
    embers(s, 0.01, 0.3, 12, 0.6);
  }),
  trap: v(300, 'works', (s) => { // an iron grille is let down over it
    chain(s, 0, 0.12, 4, 0.5);
    struck(s, { at: 0.12, f: s.vary(270, 0.03), ring: 0.16, peak: 0.9, modes: MODES.casting });
    knock(s, 0.12, 1100, 0.8, 0.016);
  }, 2),
  springs: v(400, 'great', (s) => {
    struck(s, { at: 0, f: s.vary(410, 0.03), ring: 0.3, peak: 1, modes: MODES.casting, dull: 0.9 });
    scrape(s, 0, 0.07, 2600, 1100, 0.8);
    thud(s, 0, 126, 0.13, 0.8);
    chain(s, 0.05, 0.26, 6, 0.5);
  }, 2),
  dim: v(420, 'works', (s) => {
    s.tone({ type: 'triangle', freq: 440, to: 208, at: 0, dur: 0.3, attack: 0.01, peak: 0.7 });
    s.burst({ at: 0, dur: 0.3, type: 'bandpass', freq: 2200, to: 700, q: 0.8, attack: 0.01, peak: 0.3 });
  }, 2),
  // ---- blows: what comes before one, and what a weight adds to it
  swing: v(360, 'way', (s) => swish(s, 0, 0.22, 380, 1700, 1)), // contact at 0.24 in all of these
  leap: v(380, 'way', (s) => {
    s.chain(s.osc('sawtooth', s.vary(92, 0.06), 0, 0.17, 128), s.filter('bandpass', 420, 1.1), s.swell(0, 0.05, 0.04, 0.07, 0.8)); // it growls
    swish(s, 0.08, 0.14, 500, 1300, 0.8);
  }),
  home: v(460, 'works', (s) => { // smoke, and one who was there is not: a puff, and its glass is drawn away
    s.burst({ at: 0, dur: 0.3, type: 'lowpass', freq: 900, to: 260, q: 0.6, attack: 0.012, peak: 1.5 });
    thud(s, 0, 150, 0.1, 0.5);
    glass(s, 0.13, s.vary(note('E5'), 0.02), 0.2, 0.3);
    swish(s, 0.12, 0.16, 700, 2600, 0.7);
  }, 2),
  homeGreat: v(470, 'light', (s) => { // the same with a giant in it: the frame is empty, and the leads settle
    thud(s, 0, 96, 0.26, 0.9);
    s.burst({ at: 0, dur: 0.46, type: 'lowpass', freq: 620, to: 150, q: 0.6, attack: 0.014, peak: 2 });
    swish(s, 0.12, 0.22, 320, 1500, 0.9);
    creak(s, 0.14, 0.26, 130, 0.35);
    leads(s, 0.17, 6, 0.24, 0.7);
  }, 2),
  vanish: v(320, 'way', (s) => {
    paper(s, 0, 0.13, 3000, 900, 0.7);
    swish(s, 0.14, 0.09, 1500, 4200, 0.7);
  }),
  gathers: v(420, 'way', (s) => {
    s.chain(s.osc('sine', s.vary(note('A3'), 0.01), 0, 0.26, note('A4')), s.swell(0, 0.2, 0.01, 0.05, 0.6));
    s.chain(s.osc('triangle', note('E4'), 0, 0.26, note('E5')), s.swell(0, 0.2, 0.01, 0.05, 0.25));
    swish(s, 0, 0.22, 900, 3000, 0.5);
  }),
  ...blows,
  graze: v(260, 'light', (s) => {
    pane(s, 0, 700, 0.8);
    thud(s, 0, 160, 0.12, 0.8);
    leads(s, 0.02, 2, 0.04, 0.6);
  }),
  hit: blows.Neutral,
  slam: v(1250, 'great', (s) => s.hall(1, 1500, -12, () => { // the weight of a great blow, under what the class strikes with
    thud(s, 0, 84, 0.38, 1.1);
    pane(s, 0, 224, 1.1);
    s.burst({ at: 0, dur: 0.13, type: 'bandpass', freq: 900, to: 360, q: 0.6, attack: 0.0008, peak: 2 });
    leads(s, 0.05, 12, 0.5, 0.8);
  }), 2),
  hurt: v(1250, 'great', (s) => s.hall(0.9, 1050, -11, () => { // your own window: near, and it booms
    thud(s, 0, 92, 0.36);
    struck(s, { at: 0, f: s.vary(196, 0.03), ring: 0.5, peak: 0.8, modes: MODES.glass, dull: 1.5 });
    s.burst({ at: 0, dur: 0.18, type: 'bandpass', freq: 560, to: 300, q: 0.6, attack: 0.001, peak: 1.9 });
    leads(s, 0.04, 9, 0.42, 0.9);
  }), 2),
  blocked: v(380, 'light', (s) => { // a shield of light goes, and what it was over is whole
    bell(s, 0, note('A5'), 0.45, 0.6, 2);
    glass(s, 0, note('D5'), 0.3, 0.6);
    shatter(s, 0.01, 0.22, 9, 2600, 0.4);
    thud(s, 0, 160, 0.08, 0.6);
  }, 2),
  block: v(280, 'works', (s) => {
    struck(s, { at: 0, f: s.vary(247, 0.03), ring: 0.2, peak: 1, modes: MODES.casting });
    knock(s, 0, 1300, 0.8, 0.016);
    struck(s, { at: 0.055, f: 330, ring: 0.12, peak: 0.5, modes: MODES.casting });
  }, 2),
  heal: v(900, 'works', (s) => {
    for (const [i, name] of (['A4', 'D5', 'E5'] as const).entries()) {
      sings(s, i * 0.07, note(name), 0.6, 0.5);
      glass(s, i * 0.07 + 0.02, note(name) * 2, 0.22, 0.12);
    }
  }, 1),
  grows: v(560, 'works', (s) => { // gold runs up the leads, and closes at the top: 0.22
    swish(s, 0, 0.2, 700, 3000, 0.22);
    for (let i = 0; i < 5; i++) glass(s, 0.03 + i * 0.038, note((['D5', 'E5', 'A5', 'B5', 'D6'] as const)[i]), 0.12, 0.16 + i * 0.05);
    pane(s, RUNS / 1000, s.vary(740, 0.04), 0.5);
    glass(s, RUNS / 1000, note('D6'), 0.3, 0.45);
  }, 2),
  growsGreat: v(900, 'prize', (s) => s.hall(0.6, 1700, -14, () => { // the same, and the whole window hears it
    swish(s, 0, 0.2, 420, 2600, 0.4);
    for (let i = 0; i < 6; i++) glass(s, 0.01 + i * 0.036, note((['A4', 'D5', 'E5', 'A5', 'B5', 'D6'] as const)[i]), 0.16, 0.22 + i * 0.05);
    thud(s, RUNS / 1000, 150, 0.1, 0.7);
    pane(s, RUNS / 1000, s.vary(480, 0.04), 0.9);
    for (const name of ['D5', 'A5', 'D6'] as const) glass(s, RUNS / 1000 + 0.004, note(name), 0.5, 0.4);
  }), 2),
  ice: v(520, 'works', (s) => {
    s.grains({ at: 0, span: 0.24, count: 26, dur: [0.002, 0.008], freq: [2200, 5200], q: 2, db: [-14, -3], accel: 0.7 });
    glass(s, 0.2, s.vary(note('E6'), 0.02), 0.26, 0.6);
    glass(s, 0.02, note('B5'), 0.2, 0.3);
  }, 2),
  // ---- glass that breaks; it stands a moment longer than the blow
  fall: v(1000, 'kills', (s) => {
    shatter(s, 0, 0.5, 26, 1250, 1);
    shatter(s, 0.09, 0.34, 16, 2300, 0.6);
    thud(s, 0, 146, 0.1, 0.35);
    s.burst({ at: 0, dur: 0.26, type: 'highpass', freq: 2600, to: 4200, q: 0.6, attack: 0.0008, peak: 0.9 });
    leads(s, 0.16, 4, 0.3, 0.7);
    for (let i = 0; i < 6; i++) glass(s, s.between(0.34, 0.72), s.between(1700, 4200), 0.06, s.between(0.1, 0.25)); // the last of it, on the stone
  }),
  fallGreat: v(1900, 'kills', (s) => s.hall(1.1, 1900, -12, () => {
    shatter(s, 0, 0.8, 38, 760, 1);
    shatter(s, 0.12, 0.6, 24, 1900, 0.6);
    s.burst({ at: 0, dur: 0.4, type: 'highpass', freq: 2200, to: 4000, q: 0.6, attack: 0.001, peak: 0.8 });
    thud(s, 0, 100, 0.26, 0.6);
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 1900, to: 800, q: 0.5, attack: 0.001, peak: 1.6 });
    leads(s, 0.12, 9, 0.6, 0.8);
    for (let i = 0; i < 9; i++) glass(s, s.between(0.5, 1.1), s.between(1300, 3600), 0.08, s.between(0.12, 0.3));
  }), 2),
  cracks: v(560, 'light', (s) => { // it runs through a great window, and it holds
    s.grains({ at: 0, span: 0.36, count: 20, dur: [0.001, 0.006], freq: [1900, 5000], q: 2.4, db: [-14, 0], accel: 1.4 });
    glass(s, 0, s.vary(2500, 0.05), 0.07, 0.5);
    creak(s, 0.05, 0.3, 260, 0.35);
  }, 2),
  bursts: v(2400, 'ends', (s) => s.hall(1.6, 2200, -11, () => { // a hero's window comes down
    thud(s, 0, 80, 0.5, 1.2);
    s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 1500, to: 480, q: 0.5, attack: 0.001, peak: 2.4 });
    s.burst({ at: 0, dur: 0.7, type: 'highpass', freq: 1800, to: 3800, q: 0.6, attack: 0.001, peak: 1 });
    shatter(s, 0, 0.9, 46, 560, 1.1);
    shatter(s, 0.05, 1.2, 40, 1700, 0.6);
    leads(s, 0.1, 12, 0.7, 0.8);
    for (let i = 0; i < 22; i++) glass(s, 0.75 + 0.95 * (i / 22) ** 1.3, s.between(1000, 3900), 0.1, s.between(0.1, 0.34) * (1 - i / 34));
  }), 1),
  // ---- the match
  end: v(620, 'works', (s) => { // the great disc is turned on, and its iron pin falls home
    scrape(s, 0, 0.2, 420, 260, 0.7);
    s.burst({ at: 0, dur: 0.26, type: 'bandpass', freq: 260, to: 330, q: 0.7, attack: 0.09, peak: 1.5 });
    thud(s, 0.22, 116, 0.2, 0.55);
    wood(s, 0.22, 232, 0.7, 0.16);
    struck(s, { at: 0.222, f: 318, ring: 0.26, peak: 0.5, modes: MODES.casting, dull: 1.4 });
    leads(s, 0.25, 3, 0.12, 0.4);
  }, 2),
  theirs: v(1000, 'theirs', (s) => { // the light goes over to them: what `turn` rises by, this falls by
    swish(s, 0, 0.18, 1700, 460, 0.35);
    for (const [name, at, k] of [['D5', 0.03, 0.5], ['A4', 0.11, 0.65], ['D4', 0.2, 0.8]] as const) glass(s, at, note(name), 0.6, k);
    thud(s, 0.2, 128, 0.12, 0.4);
    sings(s, 0.1, note('D4'), 0.8, 0.5);
    s.burst({ at: 0, dur: 0.7, type: 'bandpass', freq: 900, to: 340, q: 0.7, attack: 0.2, peak: 0.35 });
  }, 1),
  turn: v(1100, 'yours', (s) => { // the sun is in your window
    swish(s, 0, 0.16, 500, 2400, 0.35);
    for (const [name, at, k] of [['A4', 0.02, 0.8], ['D5', 0.09, 0.8], ['A5', 0.17, 0.6]] as const) glass(s, at, note(name), 0.7, k);
    thud(s, 0.02, 150, 0.08, 0.35);
  }, 1),
  lit: v(200, 'stirs', (s) => { // one stone after another
    glass(s, 0, s.vary(1480, 0.13), 0.15, 0.6);
    embers(s, 0, 0.05, 3, 0.4);
  }),
  // The same within a turn, quicker and higher: a note for each, going up.
  ...Object.fromEntries(['A6', 'C#7', 'E7', 'F#7', 'A7', 'B7', 'C#8'].map((name, i) => [`shines${i}`, v(300, 'drawn', (s) => {
    glass(s, 0, s.vary(note(name), 0.004), 0.26, 0.75);
    embers(s, 0, 0.05, 3, 0.35);
  }, 1)])),
  deal: v(500, 'stirs', (s) => { // the first hand: the chains it hangs on run, then each touches for itself
    for (let i = 0; i < 11; i++) knock(s, i * 0.038 + s.between(0, 0.012), 1900, 0.5 - i * 0.03, 0.01);
  }, 1),
  begin: v(2200, 'great', (s) => s.hall(1.6, 1300, -11, () => { // a bell in the tower, and the fire is lit
    bell(s, 0, note('D4'), 2.2, 0.9, 5);
    thud(s, 0, 98, 0.24, 0.5);
    flame(s, 0.42, 0.9, 110, 0.9);
    embers(s, 0.5, 0.9, 22, 0.5);
  }), 1),
  // The last page, to its picture: the leaded words come down on their chains and are caught at 0.29 s, the pane under them at 0.66.
  win: v(2800, 'great', (s) => s.hall(1, 2000, -12, () => { // and the light goes through them
    chain(s, 0, 0.26, 6, 0.5);
    thud(s, 0.29, 108, 0.2, 0.7);
    pane(s, 0.29, 330, 0.9);
    leads(s, 0.3, 4, 0.12, 0.7);
    pane(s, 0.66, 495, 0.45);
    for (const [name, at, k] of [['D4', 0.32, 0.7], ['A4', 0.42, 0.6], ['D5', 0.54, 0.6], ['F#5', 0.66, 0.44], ['A5', 0.84, 0.32]] as const) {
      sings(s, at, note(name), 1.7, k);
      glass(s, at + 0.06, note(name), 0.9, k * 0.7);
    }
    bell(s, 0.66, note('D4'), 1.7, 0.5, 4);
  }), 1),
  loss: v(2700, 'great', (s) => s.hall(1, 900, -10, () => { // and only the wind goes through them
    chain(s, 0, 0.26, 6, 0.5);
    thud(s, 0.29, 86, 0.32, 0.8);
    pane(s, 0.29, 233, 0.8);
    leads(s, 0.31, 6, 0.3, 0.6);
    pane(s, 0.66, 311, 0.35);
    s.burst({ at: 0.3, dur: 1.9, type: 'bandpass', freq: 460, to: 250, q: 1.6, attack: 0.5, peak: 0.8 });
    for (const [name, at] of [['F4', 0.4], ['D4', 0.8], ['A3', 1.25]] as const) sings(s, at, note(name), 1.2, 0.45);
    embers(s, 0.5, 1.2, 9, 0.25);
  }), 1),
};

// ---- when they are heard

const GREAT_HOME = 6;
const SETS = ['setLight', 'set', 'setGreat'] as const;
const WINDS: Partial<Record<Look, string>> = { Beast: 'leap', Druid: 'leap', Rogue: 'vanish', Mage: 'gathers', Priest: 'gathers', Warlock: 'gathers', Hunter: 'gathers', Shaman: 'gathers', Dragon: 'gathers' };
const minions = (b: Hearthstone, who: 'you' | 'foe', id: string) => { const { minions: all } = b[who], i = all.indexOf(id); return i < 0 ? null : (i - (all.length - 1) / 2) * 0.13; };
/** From where it is heard: the heroes stand at the sides. */
const side = (d: Pick<Doing, 'before' | 'board'>, id: string | null): number => (id === d.board.you.hero ? -0.45 : id === d.board.foe.hero ? 0.45
  : id === null ? 0 : minions(d.before, 'you', id) ?? minions(d.before, 'foe', id) ?? minions(d.board, 'you', id) ?? minions(d.board, 'foe', id) ?? 0);

/** What a deed sounds like: each part of it when it is seen. */
function cuesOf(d: Doing): Cue[] {
  const all: Cue[] = [], { before, board, slow, by } = d, source = cardIn(d, d.source), at = (ms: number) => Math.max(0, ms) / 1000;
  const put = (voice: string, ms = 0, gain = 0, pan = 0) => all.push({ voice, after: at(ms), gain, pan });
  const mine = board.you.hero, spell = source?.kind === 'spell';

  if (d.threw) put('thrown', 0, 0, by === 'you' ? 0.45 : -0.45); // the one before it is there
  if (d.kind === 'stone') return all;
  if (d.kind === 'trap') put('springs');
  if (d.kind === 'turned') put('turned', 0, 0, 0.4); // the top card slides off the deck, and catches fire
  if (d.born) {
    put(by === 'you' ? 'burn' : 'burnCold', by === 'you' ? (SWALLOWED * slow - 170) + d.farther : 0, 0, by === 'you' ? -0.4 : 0.3);
    if (board[by].face_down.includes(d.born)) put('trap', (by === 'you' ? BORN : THEIRS_BORN) * slow - 120);
    else put('stone', (by === 'you' ? BORN : THEIRS_BORN) * slow + d.farther, 0, -0.2);
  }
  for (const [id, lies] of d.ashes) { put('burnCold', lies - THEIRS_BORN * slow, 0, side(d, id)); put('stone', lies, 0, -0.2); }
  let nthCalled = 0;
  for (const [id, { at: lies, weight, great }] of d.lands) { // out of a hand, or out of the fire: a giant is as heavy
    if (great) { put('looms', lies - 430 * slow, 0, side(d, id)); put('deep', lies, 0, side(d, id) * 0.5); }
    const heavy = weight >= HEAVY;
    if (id !== d.set) put(heavy ? 'rises' : 'gather', lies - 460, nthCalled++ ? -3 : 0, side(d, id));
    if (id === d.set || heavy) put(SETS[heftOf(weight)], lies, 0, side(d, id));
  }
  for (const [id, { at: lost, weight }] of d.home) put(weight >= GREAT_HOME ? 'homeGreat' : 'home', lost, Math.min(0, weight - 4), side(d, id));
  if (d.kind === 'power') put('disc', 70, 0, by === 'you' ? -0.45 : 0.45);
  if (spell && !d.rest && !d.born && d.kind !== 'hit' && d.kind !== 'trap' && !before[by].hearth.includes(d.source!)) put('cast', CAST * slow - 130);

  // The blows, the hardest of those that land together.
  const look = source ? lookOf(source) : 'Neutral', attack = d.kind === 'attack';
  if (attack && source) put((source.kind === 'minion' && WINDS[look] === 'gathers' ? undefined : WINDS[look]) ?? 'swing', (BLOW.back + BLOW.drive) * slow - 240, 0, side(d, d.source));
  const lands = new Map<number, { much: number; id: string; many: number }>();
  let healed = Infinity;
  for (const [id, { much, at: when }] of d.hits) {
    if (d.threw) continue;
    if (much < 0) { healed = Math.min(healed, when); continue; }
    if (attack && id === d.source) continue; // the answer to a blow is one with it
    const t = Math.round(when / 100), was = lands.get(t), weighs = much + (id === mine ? 20 : 0);
    if (!was || weighs > was.much + (was.id === mine ? 20 : 0)) lands.set(t, { much, id, many: (was?.many ?? 0) + 1 });
  }
  for (const { much, id } of lands.values()) {
    const when = d.hits.get(id)!.at, was = before.cards[id], is = board.cards[id], pan = side(d, id);
    if (known(was) && known(is) && was.keywords?.includes('Shield') && !is.keywords?.includes('Shield')) { put('blocked', when, 0, pan); continue; }
    put(look === 'heals' ? 'Neutral' : look, when, Math.min(2, much * 0.6 - 3.5), pan);
    if (id === mine) put('hurt', when, Math.min(0, much * 0.7 - 4.5), pan);
    else if (much >= 6) put('slam', when, Math.min(0, (much - 6) * 0.7 - 2), pan);
    const life = id === mine ? board.you.life : id === board.foe.hero ? board.foe.life : null;
    if (life !== null && life > 0 && life <= 12 && much >= 2) put('cracks', when + 60, 0, pan);
  }
  for (const [id, when] of d.became) { put(look, when, -1, side(d, id)); put('setLight', when + 90, 0, side(d, id)); }
  if (d.flung) put('flung', d.flung.at - 330, 0, d.flung.who === 'you' ? -0.45 : 0.45);
  if (attack && !lands.size && d.targets.length && !d.rest) put('graze', (BLOW.back + BLOW.drive) * slow, 0, side(d, d.targets[0]));
  if (healed < Infinity && !lands.size) put('heal', healed);
  // Gold runs round those that grow: it is heard running, and closes on the moment their numbers change.
  let grows = 0;
  for (const [id, { by: more, at: when }] of d.grown) if (grows < 3) put(more >= 5 ? 'growsGreat' : 'grows', when - RUNS, -3 * grows++, side(d, id));

  // Glass that is gone.
  let nth = 0;
  for (const who of ['you', 'foe'] as const) for (const id of before[who].minions) {
    if (board.you.minions.includes(id) || board.foe.minions.includes(id)) continue;
    const c = cardIn(d, id);
    const great = (c?.cost ?? 0) >= 6;
    if (!d.home.has(id) && nth < 3) put(great ? 'fallGreat' : 'fall', (d.hits.get(id)?.at ?? 100) + 70 + nth * 55, (great ? 0 : -1.5) - 2.5 * nth++, side(d, id));
  }
  for (const [id, c] of Object.entries(board.cards)) if (known(c) && c.frozen && !before.cards[id]?.frozen && before.cards[id]) { put('ice', (d.hits.get(id)?.at ?? 100) + 40); break; }

  // What becomes of the hearths, the hands, the arms.
  for (const who of ['you', 'foe'] as const) {
    const was = before[who], now = board[who], left = was.hearth.filter((id) => !now.hearth.includes(id));
    if (now.armor > was.armor) put('block', d.kind === 'power' ? 90 : 0);
    const armed = armedAt(d, who);
    if (armed) put('arm', armed.at - 150);
    if (left.some((id) => now.hand.includes(id)) || (left.length && who === 'foe' && now.hand_size > was.hand_size)) put('take', 0, 0, -0.2);
    else if (left.length && d.kind !== 'trap' && !d.threw && (!d.rises.size || meltedOf(d, who).length)) put('melt', meltedOf(d, who).length ? d.melts : 0);
    if (now.dim_next > was.dim_next || now.dim_now > was.dim_now) put('dim', 160);
    const back = was.minions.filter((id) => d.home.has(id)), drew = (who === 'you' ? now.hand.filter((id) => !was.hand.includes(id) && !was.hearth.includes(id)).length : Math.max(0, now.hand_size - was.hand_size)) - back.length;
    for (const id of back) put('draw', d.home.get(id)!.at + SMOKES + 260, -3, who === 'you' ? 0.2 : 0.4); // out of the smoke it comes to the hand
    if (before.phase === 'main') for (let i = 0; i < Math.min(3, drew); i++) if (!left.length || who === 'you') put('draw', 60 + i * 85, 0, who === 'you' ? 0.2 : 0.4);
  }

  if (d.kindles) for (const [i, when] of d.kindles.at.entries()) put(`shines${Math.min(6, i)}`, when, i * 0.4, -0.35 + (d.kindles.from + i) * 0.09);

  // The day goes over to the other side, and its stones are lit.
  if (before.active !== board.active && before.phase === 'main') {
    if (board.active === 'foe') put('theirs', 260);
    const lit = shining(board[board.active], true), was = shining(before[board.active], false);
    for (let i = 0; i < Math.min(9, Math.max(lit, was)); i++) put('lit', 300 + i * 55, i * 0.4, -0.35 + i * 0.09);
  }
  return all;
}

/** A move begins: it is only heard where its picture is something else than its outcome. */
function begins({ step, before, theirs }: Moment<Hearthstone>): Cue[] {
  if (step.kind === 'end') return theirs ? [] : [{ voice: 'end', pan: 0.45 }]; // that yours begins is heard in the same moment
  if (step.kind === 'done' && before.phase === 'mulligan') return theirs ? [] : [{ voice: 'back' }];
  return [];
}

export default {
  voices,
  rooms: {
    /** An old church with a hearth in it: the fire near you, the wind at the window, far off a bell. */
    church: {
      seconds: 38, level: -18, draw(s) {
        s.air({ type: 'lowpass', freq: 240, q: 0.5, peak: 0.24, sways: { times: 3, by: 0.25 } });
        s.from(-0.55, () => { // the hearth
          s.air({ type: 'bandpass', freq: 300, q: 0.6, peak: 0.2, sways: { times: 11, by: 0.4 } });
          s.strew(54, (at) => embers(s, at, s.between(0.02, 0.3), 1 + Math.floor(s.rng() * 4), s.between(0.12, 0.5)));
          s.strew(3, (at) => { knock(s, at, 520, 0.4, 0.05); embers(s, at, 0.5, 9, 0.4); }); // a log settles
        });
        s.from(0.35, () => s.air({ type: 'bandpass', freq: 620, q: 3.2, peak: 0.064, sways: { times: 2, by: 0.7, moves: 0.22 } })); // the wind
        s.strew(5, (at, i) => s.from(i % 2 ? 0.5 : -0.3, () => sings(s, at, note((['D4', 'A3', 'E4', 'G3', 'A4'] as const)[i]), 4.2, 0.07))); // a pane that sings with it
        s.strew(2, (at) => s.from(s.between(0, 0.7), () => leads(s, at, 4, 0.3, 0.09)));
        s.strew(1, (at) => s.from(0.7, () => s.through([s.filter('lowpass', 900)], () => { for (let k = 0; k < 3; k++) bell(s, at + k * 2.1, note('D4'), 3, 0.09, 8); })));
      },
    },
    /** Somebody is nearly down: the wind presses on the window, and something beats under it. */
    storm: {
      seconds: 43, level: -22, draw(s) {
        s.from(-0.3, () => s.air({ type: 'bandpass', freq: 480, q: 4, peak: 0.7, sways: { times: 5, by: 0.38, moves: 0.3 } }));
        s.from(0.4, () => s.air({ type: 'bandpass', freq: 860, q: 6, peak: 0.4, sways: { times: 3, by: 0.5, moves: 0.25 } }));
        s.strew(3, (at, i) => drone(s, at, [110, 98, 82.4][i], 5, 0.12));
        s.strew(4, (from, i) => { for (let k = 0, at = from; k < 2 + (i % 2); k++, at += s.between(0.9, 1.3)) thud(s, at, 92, 0.32, k ? 0.16 : 0.24); }); // it beats, and it waits
        s.strew(6, (at) => s.from(s.between(-0.7, 0.7), () => leads(s, at, 6, 0.4, 0.2)));
      },
    },
    /** Outside, before the match: the same fire through the door. */
    porch: {
      seconds: 37, level: -19, draw(s) {
        s.air({ type: 'lowpass', freq: 260, q: 0.5, peak: 0.3, sways: { times: 2, by: 0.3 } });
        s.from(-0.4, () => { s.air({ type: 'bandpass', freq: 320, q: 0.6, peak: 0.24, sways: { times: 9, by: 0.4 } }); s.strew(38, (at) => embers(s, at, 0.2, 1 + Math.floor(s.rng() * 3), s.between(0.1, 0.4))); });
        s.strew(4, (at, i) => sings(s, at, note((['D4', 'G4', 'A3', 'E4'] as const)[i]), 4.6, 0.09));
      },
    },
    /** The sun through the hole where they stood: bells, and sparrows that have got in. */
    dawn: {
      seconds: 38, level: -19, draw(s) {
        s.air({ type: 'lowpass', freq: 420, q: 0.5, peak: 0.35, sways: { times: 3, by: 0.3 } });
        s.strew(5, (at, i) => s.from(i % 2 ? -0.5 : 0.6, () => { for (let k = 0; k < 2 + (i % 3); k++) s.tone({ type: 'sine', freq: s.between(3000, 3700), to: s.between(2300, 4100), at: at + k * s.between(0.12, 0.2), dur: 0.09, attack: 0.02, peak: 0.07 }); }));
        s.strew(5, (at, i) => s.from(0.5, () => s.through([s.filter('lowpass', 1300)], () => bell(s, at, note((['D4', 'A4', 'E4', 'D4', 'G4'] as const)[i]), 3.4, 0.13, 5))));
        s.strew(4, (at, i) => sings(s, at, note((['D4', 'A4', 'F#4', 'A3'] as const)[i]), 5, 0.1));
        s.from(-0.5, () => s.strew(16, (at) => embers(s, at, 0.1, 2, 0.16)));
      },
    },
    /** The wind through your own window, and a fire that is nearly out. */
    cold: {
      seconds: 39, level: -18, draw(s) {
        s.from(-0.4, () => s.air({ type: 'bandpass', freq: 420, q: 3, peak: 0.56, sways: { times: 4, by: 0.6, moves: 0.3 } }));
        s.air({ type: 'lowpass', freq: 220, q: 0.5, peak: 0.42, sways: { times: 2, by: 0.3 } });
        s.strew(7, (at) => s.from(-0.5, () => glass(s, at, s.between(1500, 3200), 0.12, 0.1))); // what is left of it drops
        s.strew(3, (at, i) => sings(s, at, note((['D4', 'C4', 'A3'] as const)[i]), 5, 0.1));
        s.from(-0.6, () => s.strew(14, (at) => embers(s, at, 0.1, 2, 0.2)));
      },
    },
  },
  room(at) {
    if (at.page === 'end') return [at.won ? 'dawn' : 'cold'];
    if (at.page !== 'match') return ['porch'];
    const { you, foe } = at.board;
    return Math.min(you.life + you.armor, foe.life + foe.armor) <= 10 || you.threat >= you.life + you.armor ? ['church', 'storm'] : ['church'];
  },
  hears(m) {
    if (m.is === 'move') return begins(m);
    const { step, beat } = m, nth = beat ? step.beats.indexOf(beat) : step.beats.length, slow = still() ? 0 : slowness(m.theirs);
    const what = beat ? { kind: beat.kind, source: beat.source ?? null, targets: beat.targets ?? [], by: step.by, board: step.board } : step;
    return cuesOf(doingOf(m.before, m.after, what, beat, !beat && nth > 0, step.beats[nth - 1]?.kind === 'stone', slow));
  },
} satisfies Palette<Hearthstone>;

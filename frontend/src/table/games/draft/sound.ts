/**
 * What a dining car sounds like in which four people draft: foil that tears, cards on starched linen, the shutters of the
 * window, a conductor's punch, china and glass that answer every blow on the table, and under it the rails. Drawn by the synth
 * from what is in `audio/stuff.ts`; the rails and the horn were learned from the yard's Last Train
 * (`origin/main:yard/games/last-train/audio`).
 */
import type { MagicBoard } from '../../magic';
import { crack } from '../../magic/crack';
import { hears } from '../../magic/hears';
import type { Palette, Voice } from '../../audio';
import type { Rung } from '../../audio/ladder';
import { creak, drone, embers, flame, glass, knock, MODES, note, paper, shatter, struck, thud, wood } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });
const dB = (peak: number): number => 20 * Math.log10(peak);

/** A card on linen over wood: softer at the edge than on a bare board, the table under it. */
function laid(s: Synth, at: number, peak = 1): void {
  s.burst({ at, dur: 0.035, type: 'lowpass', freq: s.vary(2100, 0.08), q: 0.7, attack: 0.001, peak });
  knock(s, at, 2600, 0.35 * peak, 0.007);
  s.tone({ type: 'triangle', freq: s.vary(196, 0.04), to: 140, at, dur: 0.09, attack: 0.002, peak: 0.55 * peak });
}
/** Glasses, cups and spoons that shake when the table does: `much` 0 to 1. */
function china(s: Synth, at: number, span: number, much: number): void {
  const count = 3 + Math.round(much * 8);
  for (let i = 0; i < count; i++) {
    const t = at + span * (i / count) ** 1.5 + s.between(0, 0.012), fades = (1 - i / count) * much;
    if (i % 3 === 1) struck(s, { at: t, f: s.between(1500, 2300), ring: 0.06, peak: 0.3 * fades, modes: MODES.steel, dull: 1 });
    else glass(s, t, s.between(1250, 2700), 0.12 + 0.12 * much, 0.4 * fades);
  }
}
/** Card or foil that rips: its fibres go one after the other, faster and faster. */
function rips(s: Synth, at: number, dur: number, low: number, high: number, peak = 1): void {
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(low * 1.4, 0.06), to: s.vary(high * 0.8, 0.06), q: 0.8, attack: Math.min(0.02, dur * 0.2), peak: 0.65 * peak });
  s.grains({ at, span: dur, count: Math.round(dur * 130), dur: [0.002, 0.009], freq: [low, high], q: 1, db: [dB(peak) - 12, dB(peak)], accel: 0.9 });
}
/** The horn of the engine: reeds that speak together, and a little air. */
function horn(s: Synth, at: number, dur: number, names: readonly string[], peak = 1): void {
  for (const [i, name] of names.entries()) {
    const f = note(name), rise = at + i * 0.012;
    s.chain(s.osc('sawtooth', s.vary(f, 0.003), rise, dur + 0.25, f * 0.988), s.filter('lowpass', Math.min(2600, f * 5), 0.8), s.swell(rise, 0.05, dur * 0.7, dur * 0.3 + 0.2, (0.34 * peak) / names.length ** 0.5));
    s.chain(s.osc('square', s.vary(f * 1.003, 0.002), rise, dur + 0.25, f * 0.99), s.filter('bandpass', f * 2.6, 1.1), s.swell(rise, 0.07, dur * 0.7, dur * 0.3 + 0.2, (0.2 * peak) / names.length ** 0.5));
  }
  s.burst({ at, dur: dur + 0.2, type: 'bandpass', freq: 1900, to: 1200, q: 0.5, attack: 0.05, peak: 0.12 * peak });
}
/** Steam let go. */
const steam = (s: Synth, at: number, dur: number, peak = 1): void => {
  s.burst({ at, dur, type: 'bandpass', freq: 3400, to: 1300, q: 0.5, attack: dur * 0.12, peak });
  s.burst({ at, dur: dur * 0.8, type: 'lowpass', freq: 600, to: 260, q: 0.6, attack: dur * 0.15, peak: peak * 0.6 });
};
const slats = (s: Synth, at: number, span: number, count: number, peak = 1): void => {
  for (let i = 0; i < count; i++) wood(s, at + (span * i) / count, s.vary(880 - i * 34, 0.05), peak * s.between(0.4, 0.7), 0.03);
};

const voices: Record<string, Voice> = {
  // the hand
  press: v(150, 'press', (s) => { // the conductor's punch goes through a ticket
    struck(s, { at: 0, f: s.vary(1180, 0.03), ring: 0.05, peak: 0.6, modes: MODES.steel, dull: 1 });
    knock(s, 0, 1900, 0.8, 0.01);
    s.burst({ at: 0.004, dur: 0.03, type: 'lowpass', freq: 1500, attack: 0.001, peak: 0.6 });
    struck(s, { at: 0.052, f: s.vary(1560, 0.03), ring: 0.05, peak: 0.35, modes: MODES.steel, dull: 1 });
  }),
  over: v(80, 'pointer', (s) => paper(s, 0, 0.05, s.vary(2100, 0.1), 2900)),
  lift: v(170, 'lifted', (s) => {
    paper(s, 0, 0.12, 1300, 3300);
    knock(s, 0, 2300, 0.5, 0.008);
  }),
  take: v(190, 'lifted', (s) => { // drawn out from between the others with one finger
    paper(s, 0, 0.13, 1100, 3600);
    knock(s, 0.004, 1500, 0.6, 0.01);
    s.tone({ type: 'triangle', freq: 260, to: 390, at: 0, dur: 0.05, peak: 0.25 });
  }),
  aim: v(150, 'press', (s) => glass(s, 0, s.vary(1760, 0.01), 0.1, 0.7)),
  drop: v(120, 'lifted', (s) => { // it leaves the hand; `down` is where it lies
    paper(s, 0, 0.08, 2800, 1200);
    knock(s, 0, 2300, 0.4, 0.008);
  }),
  back: v(220, 'lifted', (s) => {
    paper(s, 0, 0.15, 2600, 1000);
    laid(s, 0.13, 0.5);
  }),
  refuse: v(250, 'drawn', (s) => {
    for (const [at, f] of [[0, 205], [0.09, 172]] as const) wood(s, at, f, at ? 0.8 : 1, 0.07);
  }, 2),
  ready: v(260, 'press', (s) => glass(s, 0, note('E6'), 0.34, 0.8), 1), // a spoon against a glass

  wakes: v(300, 'works', (s) => { // somebody's ability goes off: two glasses touch, the higher one after the lower
    glass(s, 0, note('F5'), 0.12, 0.7);
    glass(s, 0.075, note('C6'), 0.2, 0.8);
  }, 2),

  // the packs
  rip: v(110, 'way', (s) => rips(s, 0, s.between(0.055, 0.085), 1500, 5200)),
  foil: v(300, 'shown', (s) => rips(s, 0, 0.25, 1300, 5600), 3),
  torn: v(330, 'shown', (s) => { // the top is off and the foil springs back
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: 2600, q: 0.6, attack: 0.001, peak: 1 });
    thud(s, 0, 160, 0.09, 0.6);
    s.grains({ at: 0.02, span: 0.24, count: 22, dur: [0.002, 0.007], freq: [2200, 6200], q: 1.6, db: [-20, -7], accel: 1.5 });
    paper(s, 0.05, 0.16, 900, 2200, 0.5);
  }, 3),
  spread: v(560, 'shown', (s) => { // fourteen cards find their places
    for (let i = 0; i < 14; i++) {
      const at = 0.42 * (i / 14) ** 0.9 + s.between(0, 0.008);
      paper(s, at, 0.035, 2300, 1200, 0.45);
      laid(s, at + 0.018, s.between(0.45, 0.75));
    }
  }),
  prize: v(900, 'prize', (s) => s.hall(0.45, 1700, -12, () => { // the card of the one who was beaten is yours: set down on the table, and all glasses are raised to it
    laid(s, 0, 1);
    thud(s, 0, 118, 0.2, 0.8);
    for (const [i, name] of (['D5', 'A5', 'D6', 'F#6'] as const).entries()) glass(s, 0.03 + i * 0.075, note(name), 0.7, 0.62 - i * 0.07);
    s.brushed(note('D4'), 0.02, 0.8, 0.4);
    china(s, 0.05, 0.3, 0.4);
  }), 2),
  rare: v(700, 'drawn', (s) => { // light on it: three small glasses, one after the other
    for (const [i, name] of (['A5', 'E6', 'A6'] as const).entries()) glass(s, i * 0.07, note(name), 0.45, 0.6 - i * 0.1);
  }, 2),
  gather: v(260, 'played', (s) => { // pushed together, and squared on the table
    for (let i = 0; i < 9; i++) knock(s, 0.013 * i, s.between(1500, 2700), 0.4, 0.007);
    paper(s, 0, 0.13, 1000, 2600, 0.7);
    laid(s, 0.15, 0.9);
    wood(s, 0.15, 250, 0.4, 0.05);
  }),
  slide: v(330, 'way', (s) => { // over the linen to the next seat
    s.burst({ at: 0, dur: 0.26, type: 'bandpass', freq: s.vary(620, 0.07), to: 1250, q: 0.7, attack: 0.07, peak: 1 });
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: 2600, to: 3600, q: 0.8, attack: 0.08, peak: 0.25 });
    laid(s, 0.23, 0.45);
  }),
  laid: v(230, 'played', (s) => {
    laid(s, 0);
    thud(s, 0, 142, 0.12, 0.5);
    china(s, 0.03, 0.12, 0.12);
  }),
  down: v(280, 'played', (s) => { // out of the hand onto the table, and the glasses feel it
    laid(s, 0, 1.1);
    thud(s, 0, s.vary(124, 0.04), 0.14, 0.8);
    china(s, 0.025, 0.2, 0.35);
  }),
  arrives: v(1200, 'great', (s) => s.hall(0.7, 1700, -12, () => { // one that may end the match is set down: the whole car gives, and the glasses take their time to be still
    thud(s, 0, 62, 0.42, 1.3);
    wood(s, 0, 155, 1, 0.24);
    laid(s, 0, 1.2);
    s.burst({ at: 0, dur: 0.14, type: 'bandpass', freq: s.vary(720, 0.06), to: 300, q: 0.6, attack: 0.0008, peak: 1.6 });
    creak(s, 0.12, 0.3, 140, 0.35);
    china(s, 0.03, 0.8, 0.9);
  }), 2),
  rises: v(980, 'blow', (s) => s.hall(0.9, 1100, -11, () => { // out of the pile, and from below the floor of the car
    s.burst({ at: 0, dur: 0.46, type: 'bandpass', freq: 130, to: 640, q: 1.1, attack: 0.3, peak: 1.5 });
    drone(s, 0, note('D2'), 0.6, 1, 280);
    creak(s, 0.03, 0.36, 92, 0.6);
    paper(s, 0.24, 0.16, 700, 2600, 0.8);
    for (const [i, name] of (['D4', 'F4', 'A4'] as const).entries()) glass(s, 0.34 + i * 0.07, note(name), 0.42, 0.22);
  }), 2),
  climb: v(320, 'way', (s) => { // one glass after the other is struck, up the row
    glass(s, 0, note('D5'), 0.3, 0.6);
    wood(s, 0, 294, 0.5, 0.05);
    laid(s, 0, 0.3);
  }),
  pane: v(240, 'way', (s) => { // a shutter runs up
    slats(s, 0, 0.11, 6);
    wood(s, 0.125, 330, 0.7, 0.06);
  }),
  stamp: v(270, 'blow', (s) => { // the number is stamped on
    thud(s, 0, 112, 0.18);
    wood(s, 0, 240, 0.7, 0.08);
    knock(s, 0, 1500, 0.9, 0.014);
    china(s, 0.03, 0.22, 0.4);
  }),

  // the matches
  play: v(180, 'way', (s) => {
    paper(s, 0, 0.13, 1300, 3000);
    paper(s, 0.02, 0.09, 520, 900, 0.4);
  }),
  draw: v(170, 'drawn', (s) => {
    paper(s, 0, 0.11, 2700, 900);
    knock(s, 0, 2500, 0.35, 0.006);
  }),
  dealt: v(190, 'drawn', (s) => { // one of the first hand, on the linen
    paper(s, 0, 0.07, 2600, 1100, 0.6);
    laid(s, 0.05, 0.7);
  }),
  open: v(260, 'stirs', (s) => { // all the blinds run up again
    slats(s, 0, 0.15, 8, 0.7);
    wood(s, 0.16, 310, 0.5, 0.05);
  }),
  tap: v(200, 'stirs', (s) => slats(s, 0, 0.13, 7, 0.9)), // the blinds come down
  unfurl: v(300, 'works', (s) => { // cards pushed forward over the cloth
    s.burst({ at: 0, dur: 0.17, type: 'bandpass', freq: 560, to: 1500, q: 0.8, attack: 0.05, peak: 1 });
    laid(s, 0.17, 1);
    thud(s, 0.17, 140, 0.1, 0.5);
  }),
  block: v(200, 'works', (s) => {
    laid(s, 0, 0.9);
    wood(s, 0.004, 262, 0.7, 0.09);
    laid(s, 0.06, 0.6);
  }),
  swing: v(230, 'way', (s) => paper(s, 0, 0.17, 700, 2400)),
  graze: v(260, 'light', (s) => {
    laid(s, 0, 0.8);
    thud(s, 0, 160, 0.12, 0.9);
    china(s, 0.02, 0.1, 0.15);
  }),
  hit: v(420, 'blow', (s) => { // a fist on the table
    thud(s, 0, s.vary(118, 0.04), 0.24, 1.1);
    wood(s, 0, 235, 0.8, 0.14);
    s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1500, 0.08), q: 0.7, attack: 0.0006, peak: 1.2 });
    china(s, 0.02, 0.24, 0.6);
  }),
  slam: v(620, 'great', (s) => s.hall(0.3, 2200, -13, () => {
    thud(s, 0, 88, 0.36, 1.2);
    wood(s, 0, 165, 0.9, 0.16);
    s.burst({ at: 0, dur: 0.11, type: 'bandpass', freq: s.vary(1050, 0.08), to: 420, q: 0.6, attack: 0.0007, peak: 1.8 });
    china(s, 0.02, 0.45, 1);
    if (s.rng() < 0.6) shatter(s, 0.12, 0.3, 8, 2100, 0.4); // a glass does not stand it
  }), 3),
  brink: v(1150, 'works', (s) => s.hall(0.6, 900, -12, () => { // before the last blow the train goes into a tunnel: the wind closes round the car, and every spoon begins to shake
    s.burst({ at: 0, dur: 0.8, type: 'lowpass', freq: 170, to: 620, q: 0.8, attack: 0.7, peak: 1.5 });
    s.burst({ at: 0, dur: 0.78, type: 'bandpass', freq: 520, to: 2100, q: 1.1, attack: 0.7, peak: 1.5 });
    creak(s, 0.12, 0.6, 330, 0.5); // the car itself
    drone(s, 0, note('A2'), 0.85, 0.8, 700);
    for (let i = 0; i < 9; i++) glass(s, 0.2 + 0.6 * (i / 9) ** 0.7, s.between(1500, 2700), 0.07, 0.05 + i * 0.022);
  }), 1),
  breaks: v(900, 'ends', (s) => s.hall(0.7, 2400, -11, () => { // the die goes into its pieces, and they come to lie
    shatter(s, 0, 0.34, 14, 1300, 1);
    knock(s, 0, 1700, 1, 0.014);
    [0.2, 0.31, 0.39, 0.52].forEach((at, i) => { glass(s, at, s.vary(880 - i * 90, 0.05), 0.09, 0.5 - i * 0.09); wood(s, at, 330 - i * 24, 0.3 - i * 0.05, 0.05); });
  }), 2),
  hurt: v(620, 'great', (s) => s.hall(0.5, 1300, -12, () => { // the whole car gives a jolt
    thud(s, 0, 96, 0.34, 1.1);
    s.burst({ at: 0, dur: 0.19, type: 'bandpass', freq: 540, to: 310, q: 0.6, attack: 0.001, peak: 1.9 });
    struck(s, { at: 0.006, f: 174, ring: 0.3, peak: 0.4, modes: MODES.casting, dull: 1.5 });
    china(s, 0.03, 0.4, 0.8);
  }), 2),
  /* What a life feels has three weights that are told apart with closed eyes: until 2026-12-29 a hit for 1 and one for 8 were the same low thud, 3 dB apart. */
  nick: v(170, 'light', (s) => { // a spoon falls over
    thud(s, 0, s.vary(205, 0.05), 0.07, 0.75);
    china(s, 0.004, 0.14, 0.5);
    s.burst({ at: 0, dur: 0.04, type: 'bandpass', freq: s.vary(2300, 0.08), q: 0.9, attack: 0.0006, peak: 0.9 });
  }),
  rush: v(460, 'way', (s) => { // it is felt coming
    s.burst({ at: 0, dur: 0.29, type: 'bandpass', freq: 260, to: 1900, q: 0.7, attack: 0.25, peak: 1.9 });
    s.burst({ at: 0, dur: 0.27, type: 'lowpass', freq: 120, to: 420, q: 0.8, attack: 0.24, peak: 1.2 });
  }, 1),
  sweep: v(1900, 'kills', (s) => s.hall(1.3, 1500, -12, () => { // the engine lets go all its steam, and it rolls through the car
    horn(s, 0, 0.34, ['D3', 'A3', 'C4'], 1);
    steam(s, 0.16, 1.05, 2.1);
    s.burst({ at: 0.2, dur: 0.8, type: 'lowpass', freq: 90, to: 240, q: 0.7, attack: 0.1, peak: 2 });
    thud(s, 0.24, 48, 0.5, 1.2);
    china(s, 0.3, 0.8, 1.3);
    shatter(s, 0.42, 0.6, 14, 1700, 0.6);
  }), 1),
  maim: v(1700, 'kills', (s) => s.hall(1.2, 1100, -12, () => { // the brakes are pulled: the car stands on its nose, and all that stood on the table lies under it
    thud(s, 0, 56, 0.44, 1.25);
    thud(s, 0.13, 46, 0.4, 0.7);
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: s.vary(440, 0.05), to: 170, q: 0.5, attack: 0.0008, peak: 2.4 });
    struck(s, { at: 0.006, f: 112, ring: 0.9, peak: 0.5, modes: MODES.casting, dull: 1.3 });
    creak(s, 0.12, 0.8, 236, 0.5);
    china(s, 0.03, 0.7, 1.3);
    shatter(s, 0.1, 0.55, 15, 1500, 0.8);
    [0.42, 0.6, 0.86].forEach((at, i) => glass(s, at, s.vary(930 - i * 110, 0.05), 0.1, 0.4 - i * 0.1));
  }), 2),
  blocked: v(280, 'light', (s) => { // a tray takes it
    struck(s, { at: 0, f: s.vary(560, 0.03), ring: 0.24, peak: 0.9, modes: MODES.casting, dull: 1.1 });
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: 2100, to: 1300, q: 0.8, attack: 0.0007, peak: 1 });
    thud(s, 0, 140, 0.13, 0.7);
  }),
  heal: v(700, 'works', (s) => {
    for (const [i, name] of (['A5', 'D6', 'F#6'] as const).entries()) glass(s, i * 0.09, note(name), 0.4, 0.55);
    s.brushed(note('D4'), 0, 0.5, 0.35);
  }, 1),
  tear: v(330, 'kills', (s) => { // a card is torn in two
    rips(s, 0, 0.21, 700, 3800);
    paper(s, 0.19, 0.1, 1600, 600, 0.6);
  }),
  burn: v(620, 'blow', (s) => {
    flame(s, 0, 0.5, 126, 1.1);
    s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: 1200, q: 0.6, attack: 0.001, peak: 1.2 });
    embers(s, 0.04, 0.45, 14, 0.6);
    china(s, 0.03, 0.2, 0.3);
  }),
  bolt: v(1100, 'great', (s) => { // lightning in the window, and every glass in the car
    crack(s);
    china(s, 0.07, 0.5, 0.8);
  }),
  kill: v(460, 'kills', (s) => { // a knife goes into the table
    s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: 2600, to: 4800, q: 2, attack: 0.03, peak: 0.6 });
    struck(s, { at: 0.07, f: s.vary(1240, 0.03), ring: 0.3, peak: 0.6, modes: MODES.steel, dull: 1 });
    thud(s, 0.07, 140, 0.12, 0.8);
    knock(s, 0.07, 1700, 0.9, 0.012);
  }),
  stop: v(560, 'light', (s) => { // the brake
    s.burst({ at: 0, dur: 0.36, type: 'bandpass', freq: 2500, to: 1500, q: 7, attack: 0.02, peak: 0.6 });
    struck(s, { at: 0, f: 410, ring: 0.2, peak: 0.7, modes: MODES.casting });
    steam(s, 0.1, 0.4, 0.5);
  }),
  seize: v(620, 'blow', (s) => { // a wave runs over the table, shuts round a card, and drags it back over the linen
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 420, to: 1500, q: 0.8, attack: 0.13, peak: 1.1 });
    s.burst({ at: 0.1, dur: 0.2, type: 'bandpass', freq: 2100, to: 500, q: 0.7, attack: 0.012, peak: 1.2 });
    thud(s, 0.11, 130, 0.16, 0.9);
    china(s, 0.13, 0.12, 0.2);
    s.burst({ at: 0.2, dur: 0.32, type: 'bandpass', freq: 520, to: 1300, q: 1, attack: 0.2, peak: 0.7 });
    creak(s, 0.2, 0.24, 210, 0.35);
  }, 2),
  hold: v(140, 'works', (s) => {
    struck(s, { at: 0, f: s.vary(700, 0.03), ring: 0.12, peak: 0.7, modes: MODES.steel, dull: 1.1 });
    wood(s, 0.05, 220, 0.8, 0.08);
  }),
  grow: v(660, 'works', (s) => {
    for (const [i, name] of (['D5', 'A5', 'D6'] as const).entries()) glass(s, i * 0.06, note(name), 0.4, 0.5);
    s.brushed(note('D4'), 0, 0.45, 0.4);
    s.brushed(note('A4'), 0.05, 0.45, 0.35);
  }),

  // the match
  end: v(420, 'works', (s) => { // the cord of the lamp, and the bell of the kitchen
    knock(s, 0, 1300, 0.9, 0.012);
    wood(s, 0.002, 300, 0.5, 0.05);
    struck(s, { at: 0.05, f: note('A5'), ring: 0.32, peak: 0.35, modes: MODES.steel, dull: 1.2 });
  }, 2),
  turn: v(1200, 'yours', (s) => { // what the loudspeaker plays before it speaks: two notes
    for (const [at, name] of [[0, 'D5'], [0.16, 'A5']] as const) {
      s.modal(at, [{ f: note(name), decay: 0.8, amp: 0.6 }, { f: note(name) * 2.005, decay: 0.4, amp: 0.2 }, { f: note(name) * 4.1, decay: 0.1, amp: 0.08 }]);
      s.modal(at, [{ f: note(name) / 2, decay: 0.6, amp: 0.3 }]);
    }
  }, 1),
  theirs: v(620, 'theirs', (s) => s.modal(0, [{ f: note('G4'), decay: 0.5, amp: 0.6 }, { f: note('G3'), decay: 0.5, amp: 0.4 }]), 1),
  begin: v(2100, 'great', (s) => s.hall(1.3, 1500, -11, () => {
    horn(s, 0, 0.26, ['D4', 'F#4', 'A4'], 0.8);
    horn(s, 0.42, 0.62, ['D4', 'F#4', 'A4', 'C5']);
  }), 1),
  // The last page, to its picture: the blinds run (each says `pane`) until 0.35 s, then the guard's green disc is up.
  win: v(2700, 'great', (s) => s.hall(0.9, 1900, -12, () => { // a short one and a long one, and the wheels take the joints of the rail
    china(s, 0, 0.32, 0.3);
    horn(s, 0.3, 0.12, ['D4', 'A4']);
    horn(s, 0.55, 0.85, ['D4', 'F#4', 'A4', 'D5'], 1.2);
    for (const [i, name] of (['D6', 'F#6', 'A6'] as const).entries()) glass(s, 0.57 + i * 0.07, note(name), 0.7, 0.32);
    thud(s, 0.55, 104, 0.26, 0.6);
    for (const [i, at] of [1.2, 1.32, 1.72, 1.83].entries()) struck(s, { at, f: i % 2 ? 330 : 294, ring: 0.09, peak: 0.34 - i * 0.05, modes: MODES.steel, dull: 1.3 });
  }), 1),
  loss: v(2700, 'great', (s) => s.hall(0.9, 900, -10, () => { // it comes to a stand
    slats(s, 0, 0.34, 7, 0.45);
    thud(s, 0.38, 90, 0.36, 0.8);
    china(s, 0.4, 0.3, 0.35);
    horn(s, 0.42, 0.75, ['D4', 'F4', 'A3'], 0.7);
    steam(s, 0.95, 1.3, 0.75);
    creak(s, 0.8, 0.45, 130, 0.28);
  }), 1),
};

export default {
  voices,
  rooms: {
    // The car runs, hardly heard: now it goes over a few joints, then it glides again. The glasses touch, a door in the next car, a
    // crossing that comes and goes by, a spoon in a cup.
    rails: { seconds: 41, tail: 4, level: -18, draw(s) {
      s.air({ type: 'lowpass', freq: 330, peak: 0.27, sways: { times: 4, by: 0.3, moves: 0.2 } });
      s.from(-0.5, () => s.air({ type: 'bandpass', freq: 900, q: 0.5, peak: 0.045, sways: { times: 7, by: 0.5 } }));
      const joints = [1.4, 2.9, 4.6, 6.1, 13.2, 14.5, 16.1, 17.4, 18.9, 27.6, 29.3, 30.7, 36.9, 38.2];
      for (const [i, joint] of joints.entries()) {
        s.from(-0.35 + 0.7 * (i % 2), () => {
          for (const [late, loud] of [[0, 1], [0.13, 0.75]] as const) {
            const at = joint + late + s.between(0, 0.012);
            s.burst({ at, dur: 0.09, type: 'lowpass', freq: s.vary(420, 0.12), q: 1.1, attack: 0.004, peak: 0.6 * loud }); // softly: the band has wheels of its own, and those keep time
            struck(s, { at, f: s.vary(290, 0.05), ring: 0.06, peak: 0.15 * loud, modes: MODES.bar });
          }
        });
      }
      s.strew(8, (at, i) => s.from(i % 2 ? 0.6 : -0.6, () => china(s, at, 0.2, 0.16)));
      s.strew(3, (at) => creak(s, at, 0.3, 150, 0.13));
      s.through([s.filter('lowpass', 1300)], () => s.from(-0.85, () => { for (let i = 0; i < 7; i++) s.modal(21 + i * 0.44, [{ f: 740 * (i < 3 ? 1 : 0.94), decay: 0.4, amp: 0.09 * [0.3, 0.6, 1, 1, 0.7, 0.4, 0.2][i] }]); }));
      s.from(0.8, () => { thud(s, 10.4, 110, 0.18, 0.2); wood(s, 10.42, 180, 0.16, 0.14); });
      s.from(0.4, () => { for (const at of [33, 33.24, 33.5, 33.72, 34.1]) glass(s, at, s.vary(1880, 0.02), 0.14, 0.09); });
    } },
    // Little life left: a tunnel.
    tunnel: { seconds: 43, tail: 4, level: -21, draw(s) {
      s.air({ type: 'bandpass', freq: 190, q: 0.8, peak: 1, sways: { times: 5, by: 0.4, moves: 0.2 } });
      s.air({ type: 'bandpass', freq: 520, q: 1.6, peak: 0.4, sways: { times: 9, by: 0.5, moves: 0.25 } });
      s.strew(3, (at, i) => drone(s, at, note((['D3', 'C3', 'A2'] as const)[i]), 5, 0.3, 420));
      s.strew(4, (at, i) => s.from(i % 2 ? 0.7 : -0.7, () => s.burst({ at, dur: 0.7, type: 'bandpass', freq: 900, to: 420, q: 0.8, attack: 0.2, peak: 0.5 }))); // a niche goes by
    } },
  },
  room: (at) => (at.page === 'match' && at.board.you.life <= 5 ? ['rails', 'tunnel'] : ['rails']),
  music: () => import('./music'),
  hears,
} satisfies Palette<MagicBoard>;

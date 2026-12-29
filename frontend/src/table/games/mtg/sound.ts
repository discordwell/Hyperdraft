/**
 * What a tapestry sounds like that is woven while one plays: the shuttle through the warp and the beater that sets the thread,
 * wool under strain, shears, a gut string where something is said to the person, and the stone hall it hangs in. Drawn by the
 * synth from what is in `audio/stuff.ts`; the crackle of the fire is that of the yard's Last Train.
 */
import type { MagicBoard } from '../../magic';
import { crack } from '../../magic/crack';
import { hears } from '../../magic/hears';
import type { Palette, Voice } from '../../audio';
import type { Rung } from '../../audio/ladder';
import { bell, creak, drone, embers, flame, knock, MODES, note, paper, struck, thud, wood } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** A gut string, plucked near its middle. */
function gut(s: Synth, at: number, f: number, ring: number, peak = 1): void {
  s.modal(at, [1, 0.5, 0.42, 0.2, 0.15, 0.08, 0.05].map((amp, i) => ({ f: f * (i + 1) * (1 + 0.0005 * (i + 1) ** 2), decay: ring * (i + 1) ** -0.75, amp: amp * peak })));
  knock(s, at, Math.min(3200, f * 6), 0.22 * peak, 0.009);
}
/** Heavy cloth that is beaten or falls on itself: no edge, much air. */
const cloth = (s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void => {
  s.burst({ at, dur, type: 'lowpass', freq: s.vary(from, 0.08), to: s.vary(to, 0.08), q: 0.7, attack: Math.min(0.012, dur * 0.15), peak });
  s.burst({ at, dur: dur * 0.6, type: 'bandpass', freq: from * 1.6, to: to * 1.6, q: 0.6, attack: 0.004, peak: peak * 0.35 });
};
/** Threads that part one after the other. */
const threads = (s: Synth, at: number, span: number, count: number, low: number, high: number, peak = 1, accel = 1): void => {
  const loud = 20 * Math.log10(peak);
  s.grains({ at, span, count, dur: [0.003, 0.011], freq: [low, high], q: 1.1, db: [loud - 11, loud], accel });
};
/** The beater of the loom: a beam of oak that comes down on wool. */
function beam(s: Synth, at: number, f: number, peak = 1): void {
  thud(s, at, f, 0.2, peak);
  wood(s, at + 0.002, f * 2.6, 0.75 * peak, 0.15);
  cloth(s, at, 0.13, 900, 260, 0.9 * peak);
}

const voices: Record<string, Voice> = {
  // the hand
  press: v(110, 'press', (s) => { // a peg in its hole
    wood(s, 0, s.vary(540, 0.04), 0.9, 0.05);
    cloth(s, 0, 0.05, 1500, 500, 0.4);
  }),
  over: v(90, 'pointer', (s) => cloth(s, 0, 0.06, 2600, 1300, 0.7)),
  lift: v(170, 'lifted', (s) => {
    cloth(s, 0, 0.13, 900, 2300, 0.8);
    threads(s, 0.01, 0.08, 4, 1500, 3000, 0.35);
  }),
  aim: v(260, 'press', (s) => gut(s, 0, s.vary(note('A4'), 0.004), 0.2, 0.7)), // a thread drawn tight
  drop: v(150, 'lifted', (s) => cloth(s, 0, 0.11, 1800, 600)),
  back: v(210, 'lifted', (s) => {
    cloth(s, 0, 0.15, 1700, 700, 0.7);
    cloth(s, 0.12, 0.07, 700, 250, 0.6);
  }),
  refuse: v(260, 'drawn', (s) => {
    for (const [at, f] of [[0, 196], [0.095, 165]] as const) wood(s, at, f, at ? 0.8 : 1, 0.08);
  }, 2),

  // a card is played, a picture is woven
  play: v(260, 'way', (s) => { // a cloth thrown open
    cloth(s, 0, 0.14, 700, 2600, 0.8);
    s.burst({ at: 0.09, dur: 0.05, type: 'bandpass', freq: s.vary(1500, 0.08), q: 0.6, attack: 0.004, peak: 0.6 });
    cloth(s, 0.095, 0.12, 1400, 500, 0.6);
  }),
  laid: v(260, 'played', (s) => { // a cloth comes to lie on wool: no edge at all
    thud(s, 0, 128, 0.13, 0.7);
    cloth(s, 0, 0.18, 1100, 240);
  }),
  draw: v(170, 'drawn', (s) => {
    cloth(s, 0, 0.11, 2600, 900, 0.7);
    threads(s, 0, 0.08, 5, 1800, 3600, 0.4);
  }),
  weave: v(400, 'way', (s) => { // the shuttle goes there and back, faster than an eye
    for (let i = 0; i < 5; i++) {
      const at = i * 0.066;
      wood(s, at, s.vary(i % 2 ? 730 : 610, 0.05), 0.55 + i * 0.07, 0.05);
      s.burst({ at: at + 0.006, dur: 0.055, type: 'bandpass', freq: i % 2 ? 2400 : 1500, to: i % 2 ? 1500 : 2400, q: 1.2, attack: 0.012, peak: 0.55 });
    }
  }),
  beater: v(260, 'shown', (s) => beam(s, 0, s.vary(118, 0.05))),
  arrives: v(1500, 'great', (s) => s.hall(1.2, 1300, -11, () => { // one that may end the match sets its foot down: all of the loom takes it, and the warp goes on shaking
    beam(s, 0, 74, 1.3);
    thud(s, 0, 52, 0.42, 1.1);
    wood(s, 0.004, 147, 1, 0.3);
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: s.vary(640, 0.06), to: 260, q: 0.6, attack: 0.001, peak: 1.6 });
    cloth(s, 0.02, 0.5, 1100, 160, 0.8);
    for (const [i, name] of (['D2', 'A2', 'D3', 'F3'] as const).entries()) gut(s, 0.05 + i * 0.03, note(name), 1.1, 0.6 - i * 0.08);
    threads(s, 0.04, 0.4, 16, 700, 2600, 0.45, 1.5);
  }), 2),
  climb: v(330, 'way', (s) => { // a thread is drawn up under one after the other
    gut(s, 0, note('D4'), 0.28, 0.9);
    wood(s, 0, 294, 0.45, 0.06);
    threads(s, 0, 0.05, 4, 1500, 3200, 0.35);
  }),
  bloom: v(620, 'played', (s) => { // a flower opens on the cloth
    threads(s, 0, 0.13, 9, 900, 2600, 0.5, 0.8);
    gut(s, 0.03, note('D4'), 0.5, 0.8);
    gut(s, 0.09, s.vary(note('A4'), 0.003), 0.45, 0.5);
    cloth(s, 0, 0.16, 500, 1500, 0.35);
  }),
  rise: v(620, 'shown', (s) => { // a land gets up: roots let go of the ground, and it sets its foot down (`RISES`)
    creak(s, 0, 0.24, 165, 0.5);
    cloth(s, 0, 0.27, 260, 1000, 0.6);
    threads(s, 0.02, 0.24, 13, 800, 2300, 0.55, 1.4);
    thud(s, 0.29, 100, 0.24, 1);
    wood(s, 0.292, s.vary(196, 0.03), 0.65, 0.13);
    knock(s, 0.29, 900, 0.7, 0.02);
    cloth(s, 0.3, 0.16, 760, 220, 0.8);
  }),
  tap: v(240, 'stirs', (s) => { // blossoms close
    for (let i = 0; i < 3; i++) gut(s, i * 0.035, s.vary([392, 349, 294][i], 0.01), 0.14, 0.6 - i * 0.12);
    threads(s, 0, 0.09, 5, 900, 2000, 0.3);
  }),
  open: v(420, 'stirs', (s) => { // and open again
    for (let i = 0; i < 4; i++) gut(s, i * 0.05, s.vary([294, 349, 440, 587][i], 0.006), 0.24, 0.5);
    threads(s, 0, 0.2, 8, 1200, 3000, 0.3);
  }),
  unfurl: v(420, 'shown', (s) => { // the banners drop from their rods
    creak(s, 0, 0.05, 190, 0.3);
    cloth(s, 0.02, 0.16, 400, 1900, 0.8);
    s.burst({ at: 0.17, dur: 0.06, type: 'bandpass', freq: s.vary(1150, 0.08), q: 0.6, attack: 0.001, peak: 1.2 });
    thud(s, 0.17, 150, 0.1, 0.55);
    cloth(s, 0.18, 0.16, 800, 240, 0.7);
  }),
  block: v(230, 'works', (s) => { // a beam is set across
    wood(s, 0, 233, 0.9, 0.12);
    wood(s, 0.055, 294, 0.75, 0.1);
    cloth(s, 0.05, 0.08, 700, 260, 0.5);
  }),

  // the blow
  swing: v(240, 'way', (s) => {
    s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: s.vary(480, 0.08), to: 1900, q: 1.1, attack: 0.1, peak: 1 });
    cloth(s, 0.01, 0.13, 400, 1200, 0.5);
  }),
  graze: v(240, 'light', (s) => {
    thud(s, 0, 160, 0.12, 0.8);
    cloth(s, 0, 0.12, 1500, 420);
    threads(s, 0.01, 0.06, 4, 1400, 3000, 0.5);
  }),
  hit: v(420, 'blow', (s) => {
    beam(s, 0, s.vary(120, 0.04), 1.1);
    cloth(s, 0.02, 0.36, 620, 170, 0.8);
    s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1400, 0.08), q: 0.7, attack: 0.0006, peak: 0.9 });
    threads(s, 0.015, 0.2, 11, 1100, 3400, 0.6, 1.4);
  }),
  slam: v(820, 'great', (s) => s.hall(0.8, 1500, -13, () => {
    beam(s, 0, 92, 1.2);
    wood(s, 0.004, 175, 0.9, 0.2);
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: s.vary(950, 0.08), to: 380, q: 0.6, attack: 0.0007, peak: 1.7 });
    threads(s, 0.02, 0.28, 18, 800, 3600, 0.75, 1.5);
  }), 2),
  brink: v(1250, 'works', (s) => s.hall(0.7, 1100, -14, () => { // before the last blow the whole cloth is drawn tight on its beams, one string over another
    creak(s, 0, 0.8, 92, 0.9);
    s.burst({ at: 0, dur: 0.82, type: 'bandpass', freq: 220, to: 900, q: 1.1, attack: 0.76, peak: 1 });
    drone(s, 0, note('D2'), 0.88, 1.3, 420);
    for (let i = 0; i < 7; i++) gut(s, 0.12 + 0.66 * (i / 7) ** 0.75, note('D3') * 2 ** (i / 12), 0.14, 0.16 + i * 0.07);
  }), 1),
  breaks: v(1000, 'ends', (s) => s.hall(0.8, 1700, -12, () => { // the pole snaps, and the banner is torn from it and falls
    wood(s, 0, 420, 1, 0.09);
    knock(s, 0.002, 2100, 1, 0.012);
    wood(s, 0.05, 260, 0.7, 0.13);
    threads(s, 0.06, 0.3, 30, 800, 3800, 0.9, 0.85);
    cloth(s, 0.5, 0.22, 900, 220, 0.8);
  }), 2),
  // What a blow takes from the person, by how much it is: a tap, a blow, and one that the whole hall hears (one who came from Hearthstone, 2026-12-29: 1 and 4 were one sound).
  nick: v(150, 'light', (s) => {
    thud(s, 0, s.vary(176, 0.05), 0.09, 0.8);
    cloth(s, 0, 0.09, 1500, 520, 0.8);
    gut(s, 0.004, s.vary(262, 0.01), 0.14, 0.34);
  }),
  maim: v(1800, 'kills', (s) => s.hall(1.4, 1000, -12, () => {
    beam(s, 0, 70, 1.4);
    thud(s, 0, 52, 0.36, 1.2);
    s.burst({ at: 0, dur: 0.2, type: 'bandpass', freq: s.vary(460, 0.05), to: 190, q: 0.5, attack: 0.0008, peak: 2.4 });
    wood(s, 0.004, 110, 1, 0.3); // the beams of the loom give
    threads(s, 0.02, 0.45, 24, 600, 2900, 0.6, 1.4);
    cloth(s, 0.06, 0.55, 800, 140, 0.5);
    creak(s, 0.28, 0.42, 82, 0.22);
    for (const [i, name] of (['D2', 'Eb3', 'D3'] as const).entries()) gut(s, 0.05 + i * 0.04, note(name), 1.2, 0.3 - i * 0.06);
  }), 2),
  hurt: v(820, 'great', (s) => s.hall(0.8, 1000, -11, () => { // it goes through the whole cloth, and the person stands behind it
    thud(s, 0, 98, 0.32, 1.1);
    s.burst({ at: 0, dur: 0.2, type: 'bandpass', freq: 560, to: 300, q: 0.6, attack: 0.001, peak: 1.9 });
    cloth(s, 0.01, 0.24, 1200, 240, 0.9);
    for (const f of [110, 116.5]) gut(s, 0.006, f * 2, 0.4, 0.28); // the warp shakes
  }), 2),
  blocked: v(260, 'light', (s) => { // beam on beam
    wood(s, 0, s.vary(330, 0.04), 1, 0.2);
    wood(s, 0.012, 415, 0.6, 0.16);
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: 2000, to: 1200, q: 0.8, attack: 0.0007, peak: 0.8 });
    thud(s, 0, 138, 0.13, 0.7);
  }),
  heal: v(760, 'works', (s) => {
    for (const [i, name] of (['D4', 'A4', 'D5'] as const).entries()) {
      gut(s, i * 0.085, note(name), 0.55, 0.6);
      s.brushed(note(name), i * 0.085, 0.45, 0.25);
    }
  }, 1),

  // the kill: it is torn, and then its threads run out of the cloth
  tear: v(300, 'light', (s) => {
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: s.vary(950, 0.08), to: 2500, q: 0.8, attack: 0.012, peak: 0.8 });
    threads(s, 0, 0.23, 30, 800, 3800, 1, 0.85);
    thud(s, 0, 150, 0.08, 0.4);
  }),
  unravel: v(760, 'works', (s) => {
    let at = 0;
    for (let i = 0; i < 20; i++, at += 0.042 * 0.93 ** i) { // faster and faster to the last stitch
      s.modal(at, [{ f: s.vary(520 * 1.055 ** i, 0.03), decay: 0.03, amp: 0.5 }, { f: s.vary(1400 * 1.04 ** i, 0.05), decay: 0.014, amp: 0.35 }]);
      knock(s, at, 2300, 0.35, 0.006);
    }
    s.burst({ at: 0, dur: at, type: 'bandpass', freq: 900, to: 3200, q: 1.4, attack: 0.2, peak: 0.35 });
    cloth(s, at + 0.02, 0.18, 800, 220, 0.9); // the end of it falls
    thud(s, at + 0.03, 150, 0.09, 0.4);
  }),

  // spells and abilities
  burn: v(640, 'blow', (s) => {
    flame(s, 0, 0.55, 120, 1.1);
    s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: 1100, q: 0.6, attack: 0.001, peak: 1.2 });
    embers(s, 0.05, 0.5, 16, 0.6);
  }),
  bolt: v(1100, 'great', crack), // out of the sky over the hall
  slay: v(420, 'great', (s) => { // shears, driven in
    struck(s, { at: 0, f: s.vary(1240, 0.03), ring: 0.16, peak: 0.55, modes: MODES.steel, dull: 0.8 });
    beam(s, 0, s.vary(104, 0.04), 1.1);
    s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: s.vary(1700, 0.08), q: 0.7, attack: 0.0006, peak: 0.9 });
    threads(s, 0.02, 0.22, 22, 900, 3600, 0.8, 0.9);
  }),
  rip: v(1300, 'kills', (s) => s.hall(1, 1500, -11, () => { // the whole cloth, from its middle to both sides
    beam(s, 0, 84, 1.3);
    thud(s, 0, 62, 0.4, 1);
    s.burst({ at: 0, dur: 0.1, type: 'bandpass', freq: 900, to: 420, q: 0.6, attack: 0.0007, peak: 1.6 });
    s.burst({ at: 0.02, dur: 0.42, type: 'bandpass', freq: s.vary(700, 0.06), to: 3000, q: 0.7, attack: 0.02, peak: 1.1 });
    threads(s, 0.01, 0.5, 60, 700, 3900, 1, 0.9);
  }), 2),
  grow: v(700, 'works', (s) => {
    for (const [i, name] of (['D4', 'F#4', 'A4', 'D5'] as const).entries()) gut(s, i * 0.045, note(name), 0.5, 0.6);
    creak(s, 0, 0.2, 210, 0.35);
    cloth(s, 0, 0.3, 300, 1400, 0.4);
  }),
  unsew: v(420, 'works', (s) => { // the thread runs back through the cloth, stitch after stitch, and is drawn tight
    for (let i = 0; i < 9; i++) knock(s, i * 0.026, 2500 - i * 150, 0.5 - i * 0.025, 0.006);
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: 2700, to: 750, q: 1.6, attack: 0.02, peak: 0.8 });
    gut(s, 0.22, s.vary(note('A3'), 0.006), 0.18, 0.6);
    cloth(s, 0.22, 0.08, 900, 350, 0.5);
  }),
  pour: v(2200, 'great', (s) => s.hall(0.9, 1300, -13, () => { // a whole library runs off its spool, and the pile that is left falls shut
    for (let i = 0; i < 34; i++) {
      const at = 1.12 * (i / 34) ** 0.72;
      s.burst({ at, dur: 0.045, type: 'bandpass', freq: s.vary(1500 + i * 26, 0.12), to: 900, q: 1, attack: 0.002, peak: 0.45 + i * 0.012 });
      knock(s, at, s.vary(620, 0.1), 0.3, 0.008);
    }
    s.burst({ at: 0, dur: 1.15, type: 'bandpass', freq: 380, to: 1500, q: 0.9, attack: 0.85, peak: 0.7 });
    beam(s, 1.16, 62, 1.3);
    for (const [i, name] of (['D2', 'Eb3'] as const).entries()) gut(s, 1.18 + i * 0.05, note(name), 0.9, 0.5);
  }), 1),
  pull: v(420, 'works', (s) => { // a thread is drawn out of the cloth
    s.burst({ at: 0, dur: 0.3, type: 'bandpass', freq: 700, to: 2900, q: 2.2, attack: 0.05, peak: 1 });
    threads(s, 0, 0.28, 18, 1200, 3200, 0.5, 0.8);
    gut(s, 0.28, s.vary(note('E5'), 0.01), 0.1, 0.5);
  }),
  snip: v(260, 'shown', (s) => { // the shears
    s.burst({ at: 0, dur: 0.085, type: 'bandpass', freq: 3300, to: 5200, q: 2, attack: 0.02, peak: 0.7 });
    struck(s, { at: 0.085, f: s.vary(1650, 0.03), ring: 0.12, peak: 0.8, modes: MODES.steel, dull: 0.9 });
    knock(s, 0.085, 2600, 0.9, 0.012);
    thud(s, 0.088, 190, 0.05, 0.35);
  }),

  // the field between the two halves, while nobody does anything
  rustle: v(420, 'stirs', (s) => { // a rabbit in the grass
    for (const [at, peak] of [[0, 0.7], [0.12, 0.4], [0.27, 0.6]] as const) s.burst({ at, dur: 0.09, type: 'bandpass', freq: s.vary(2300, 0.15), to: s.vary(1500, 0.15), q: 0.8, attack: 0.02, peak });
    thud(s, 0.13, s.vary(150, 0.06), 0.06, 0.3);
  }),
  chirp: v(520, 'stirs', (s) => { // and a bird
    for (const [i, at] of [0, 0.11, 0.3].entries()) {
      const f = s.vary(2650 + i * 190, 0.03);
      s.modal(at, [{ f, decay: 0.05, amp: 0.5 }, { f: f * 1.06, decay: 0.035, amp: 0.35 }]);
      s.modal(at + 0.035, [{ f: f * 1.16, decay: 0.045, amp: 0.4 }]);
    }
  }),

  // the match
  end: v(250, 'works', (s) => { // the loom is stopped
    wood(s, 0, 174, 0.9, 0.14);
    wood(s, 0.07, 147, 0.8, 0.16);
    cloth(s, 0.06, 0.12, 700, 240, 0.6);
  }, 2),
  // The beater comes over the cloth and is heard where it lands (`TurnSign`): on your half with strings that go up, on theirs lower, and they go down.
  turn: v(1200, 'yours', (s) => s.hall(0.8, 1600, -14, () => {
    beam(s, 0, s.vary(112, 0.03), 0.8);
    threads(s, 0.004, 0.09, 9, 1300, 3400, 0.4);
    gut(s, 0.05, note('D4'), 0.7, 0.75);
    gut(s, 0.13, note('A4'), 0.8, 0.85);
    gut(s, 0.21, note('D5'), 0.6, 0.45);
  }), 2),
  theirs: v(900, 'theirs', (s) => s.hall(0.7, 1000, -14, () => {
    beam(s, 0, s.vary(84, 0.03), 0.9);
    gut(s, 0.05, note('F3'), 0.6, 0.6);
    gut(s, 0.14, note('D3'), 0.7, 0.8);
  }), 2),
  // They come at you: the banners have dropped, and somebody beats on the beam, twice.
  alarm: v(620, 'yours', (s) => s.hall(0.5, 900, -14, () => {
    for (const [i, at] of [0, 0.16].entries()) {
      thud(s, at, 82 + i * 8, 0.24, 1.1);
      wood(s, at + 0.002, 165 + i * 20, 0.8, 0.12);
      cloth(s, at, 0.1, 900, 300, 0.6);
    }
    gut(s, 0.17, note('A2'), 0.5, 0.5);
  }), 2),
  dealt: v(230, 'drawn', (s) => { // one of the first hand comes to lie on the wool
    cloth(s, 0, 0.07, 2300, 1200, 0.5);
    threads(s, 0, 0.05, 3, 1600, 3400, 0.3);
    cloth(s, 0.05, 0.1, 1700, 500, 0.9);
    thud(s, 0.05, s.vary(140, 0.05), 0.09, 0.4);
  }),
  begin: v(1900, 'great', (s) => s.hall(1.2, 1500, -12, () => { // the loom is set going
    wood(s, 0, 165, 0.8, 0.14);
    beam(s, 0.13, 100, 1);
    for (const [i, name] of (['D3', 'A3', 'D4', 'E4', 'A4'] as const).entries()) gut(s, 0.3 + i * 0.05, note(name), 1, 0.6);
  }), 1),
  // The last page, to its picture: the words are sewn on in 0.4 s, and the band under them is beaten in at 0.5.
  // It is the fullest sound of a match: it was as loud as one card that is dealt (a filmer, 2026-12-29).
  win: v(4200, 'kills', (s) => s.hall(1.1, 2100, -11, () => {
    for (let i = 0; i < 9; i++) knock(s, i * 0.048, 1900 + i * 70, 0.4, 0.007); // stitch after stitch
    for (const [i, name] of (['D4', 'F#4', 'A4', 'B4'] as const).entries()) gut(s, 0.02 + i * 0.11, note(name), 0.6, 0.6);
    beam(s, 0.5, 104, 1);
    thud(s, 0.5, 73, 0.4, 0.8);
    for (const [i, name] of (['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'] as const).entries()) gut(s, 0.51 + i * 0.026, note(name), 2.2, 0.85);
    bell(s, 0.76, note('D4'), 1.6, 0.34, 4);
    for (const [i, name] of (['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4'] as const).entries()) gut(s, 1.12 + i * 0.022, note(name), 0.9, 0.7);
    for (const [i, name] of (['A2', 'E3', 'A3', 'C#4', 'E4', 'A4', 'C#5'] as const).entries()) gut(s, 1.42 + i * 0.022, note(name), 0.8, 0.75);
    beam(s, 1.78, 104, 1);
    thud(s, 1.78, 73, 0.5, 1);
    for (const [i, name] of (['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'] as const).entries()) gut(s, 1.79 + i * 0.024, note(name), 2.8, 1);
    for (const [at, name] of [[1.86, 'D4'], [2.04, 'A4'], [2.24, 'D5']] as const) bell(s, at, note(name), 1.9, 0.36, 4);
  }), 1),
  loss: v(2700, 'great', (s) => s.hall(0.9, 900, -10, () => { // and begin to come out again
    for (let i = 0; i < 9; i++) knock(s, i * 0.048, 1700 - i * 50, 0.5, 0.007);
    cloth(s, 0.5, 0.45, 700, 160, 0.9);
    thud(s, 0.5, 92, 0.28, 0.7);
    for (const [name, at] of [['D4', 0.04], ['C4', 0.27], ['A3', 0.52], ['F3', 0.86], ['D3', 1.3]] as const) gut(s, at, note(name), 1, 0.62);
    threads(s, 0.9, 1.1, 12, 1100, 2800, 0.3, 0.8);
  }), 1),
};

export default {
  voices,
  rooms: {
    // A hall of stone with a fire on one side; the wind goes over the chimney. A log settles, a door shuts far off, somebody crosses the stones.
    hall: { seconds: 38, tail: 4, level: -18, draw(s) {
      s.air({ type: 'lowpass', freq: 420, peak: 0.2, sways: { times: 3, by: 0.4, moves: 0.3 } });
      s.from(-0.45, () => s.air({ type: 'bandpass', freq: 640, q: 2.4, peak: 0.088, sways: { times: 4, by: 0.7, moves: 0.35 } }));
      s.from(0.55, () => {
        s.air({ type: 'bandpass', freq: 520, q: 0.6, peak: 0.08, sways: { times: 9, by: 0.5 } });
        s.strew(84, (at) => embers(s, at, s.between(0.03, 0.2), 1 + Math.floor(s.between(0, 4)), s.between(0.25, 1)));
        s.strew(3, (at) => knock(s, at, 700, 0.6, 0.02));
        thud(s, 16, 120, 0.2, 0.32); // the log
        for (const at of [2.2, 16.05]) embers(s, at, 0.9, 16, 1.7);
      });
      s.hall(2, 700, -4, () => {
        s.from(-0.8, () => { thud(s, 27.5, 84, 0.4, 0.2); wood(s, 27.52, 150, 0.16, 0.35); });
        s.from(0.2, () => { for (let i = 0; i < 6; i++) knock(s, 4.2 + i * 0.58 + s.between(0, 0.05), s.between(380, 520), 0.6 - 0.07 * i, 0.02); });
      });
      s.strew(3, (at, i) => s.from(i - 1, () => creak(s, at, s.between(0.25, 0.5), s.between(120, 170), 0.12)));
      s.strew(4, (at, i) => s.from(i % 2 ? -0.7 : 0.2, () => paper(s, at, 0.9, 500, 340, 0.12))); // the cloth moves
    } },
    // Little life left: the warp is drawn tight; it sounds of itself without a pause, one string giving way to the next, and creaks.
    warp: { seconds: 43, tail: 12, level: -24, draw(s) {
      (['D3', 'A2', 'F3', 'C3'] as const).forEach((name, i) => drone(s, i * 10.75, note(name), 14, 0.26, 520));
      s.strew(5, (at, i) => s.from(i % 2 ? 0.5 : -0.5, () => creak(s, at, s.between(0.5, 0.9), s.between(80, 110), 0.16)));
      s.air({ type: 'bandpass', freq: 300, q: 1.2, peak: 0.5, sways: { times: 6, by: 0.3, moves: 0.2 } });
    } },
  },
  room: (at) => (at.page === 'match' && at.board.you.life <= 5 ? ['hall', 'warp'] : ['hall']),
  hears,
  music: () => import('./music'),
} satisfies Palette<MagicBoard>;

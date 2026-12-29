/** The frame's own voices, paper on a wooden table: heard where a game has none of that name. The order is the one they are drawn in. */
import { embers, knock, MODES, note, paper, slap, struck, thud, wood } from './stuff';
import type { Rung } from './ladder';
import type { Synth } from './synth';
import type { FrameVoice, Palette, Voice } from './types';

const v = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** A mallet on a wooden bar: the frame's one instrument. */
function mallet(s: Synth, at: number, f: number, ring: number, peak = 1): void {
  s.modal(at, [{ f, decay: ring, amp: 0.8 * peak }, { f: f * 3.93, decay: ring * 0.28, amp: 0.22 * peak }, { f: f * 9.2, decay: ring * 0.08, amp: 0.08 * peak }]);
  knock(s, at, f * 5, 0.18 * peak, 0.01);
}

const voices: Record<FrameVoice, Voice> = {
  press: v(90, 'press', (s) => {
    wood(s, 0, s.vary(620, 0.03), 0.8, 0.05);
    s.burst({ at: 0, dur: 0.02, type: 'lowpass', freq: 1800, attack: 0.0008, peak: 0.5 });
  }),
  over: v(70, 'pointer', (s) => paper(s, 0, 0.045, s.vary(2300, 0.1), 3100)),
  lift: v(150, 'lifted', (s) => {
    paper(s, 0, 0.11, 1500, 3400);
    knock(s, 0, 2100, 0.5, 0.008);
  }),
  aim: v(80, 'press', (s) => mallet(s, 0, s.vary(note('D5'), 0.01), 0.07, 0.7)),
  drop: v(130, 'lifted', (s) => { // it leaves the hand; `down` is where it lands
    paper(s, 0, 0.06, 3000, 1300, 0.6);
    slap(s, 0, 210, 0.6);
  }),
  back: v(190, 'lifted', (s) => {
    paper(s, 0, 0.14, 2600, 1100);
    slap(s, 0.11, 190, 0.35);
  }),
  refuse: v(230, 'drawn', (s) => {
    for (const [at, f] of [[0, 210], [0.09, 178]] as const) wood(s, at, f, at ? 0.8 : 1, 0.08);
  }, 2),
  play: v(170, 'way', (s) => {
    paper(s, 0, 0.1, 1500, 3000);
    knock(s, 0.004, 1900, 0.6, 0.01);
    wood(s, 0.006, 410, 0.35, 0.06);
  }),
  down: v(190, 'played', (s) => {
    slap(s, 0, 135);
    wood(s, 0.002, 205, 0.7, 0.14);
    thud(s, 0, 150, 0.12, 0.45);
  }),
  draw: v(150, 'drawn', (s) => {
    paper(s, 0, 0.1, 2700, 900);
    knock(s, 0, 2600, 0.35, 0.006);
  }),
  graze: v(210, 'light', (s) => {
    thud(s, 0, 165, 0.12, 0.8);
    s.burst({ at: 0, dur: 0.05, type: 'bandpass', freq: s.vary(1700, 0.08), q: 0.8, attack: 0.0006 });
  }),
  hit: v(400, 'blow', (s) => s.hall(0.35, 1400, -15, () => {
    thud(s, 0, 124, 0.2);
    wood(s, 0, 310, 0.8, 0.12);
    s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: s.vary(1300, 0.08), to: 700, q: 0.7, attack: 0.0006, peak: 1.2 });
  })),
  slam: v(720, 'great', (s) => s.hall(0.6, 1500, -13, () => {
    thud(s, 0, 96, 0.36);
    wood(s, 0, 190, 0.9, 0.16);
    s.burst({ at: 0, dur: 0.13, type: 'bandpass', freq: s.vary(900, 0.08), to: 380, q: 0.6, attack: 0.0008, peak: 1.8 });
    s.grains({ at: 0.03, span: 0.26, count: 12, dur: [0.004, 0.014], freq: [500, 2400], q: 1.2, db: [-20, -9], accel: 1.5 });
  }), 2),
  hurt: v(620, 'great', (s) => s.hall(0.45, 1100, -12, () => {
    thud(s, 0, 104, 0.3);
    s.burst({ at: 0, dur: 0.18, type: 'bandpass', freq: 520, to: 330, q: 0.6, attack: 0.001, peak: 2 });
    struck(s, { at: 0.012, f: 233, ring: 0.3, peak: 0.3, dull: 1.6 });
  }), 2),
  blocked: v(260, 'light', (s) => {
    struck(s, { at: 0, f: s.vary(392, 0.03), ring: 0.24, peak: 0.8, modes: MODES.casting, dull: 1.2 });
    s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: 1900, to: 1200, q: 0.8, attack: 0.0008, peak: 0.9 });
    thud(s, 0, 140, 0.13, 0.7);
  }),
  block: v(210, 'works', (s) => {
    wood(s, 0, 262, 0.8, 0.12);
    wood(s, 0.045, 330, 0.7, 0.1);
  }),
  heal: v(620, 'works', (s) => {
    for (const [i, name] of (['A4', 'D5'] as const).entries()) s.brushed(note(name), i * 0.09, 0.4, 0.5 + 0.2 * i);
  }, 1),
  fall: v(560, 'kills', (s) => {
    thud(s, 0, 118, 0.16, 0.7);
    for (let i = 0, at = 0; i < 6; i++, at += s.between(0.045, 0.1)) wood(s, at, s.between(190, 460), 0.8 * 0.78 ** i, 0.09);
    paper(s, 0.02, 0.3, 1200, 500, 0.4);
  }),
  end: v(260, 'works', (s) => {
    slap(s, 0, 110);
    mallet(s, 0.004, note('A3'), 0.22, 0.6);
  }, 2),
  turn: v(620, 'yours', (s) => {
    mallet(s, 0, note('D4'), 0.35, 0.8);
    mallet(s, 0.11, note('A4'), 0.45);
  }, 1),
  theirs: v(420, 'theirs', (s) => mallet(s, 0, note('G3'), 0.35), 1),
  dealt: v(190, 'drawn', (s) => {
    paper(s, 0, 0.07, 2600, 1100, 0.7);
    slap(s, 0.05, 190, 0.6);
  }),
  deal: v(720, 'drawn', (s) => {
    for (let i = 0; i < 5; i++) {
      paper(s, i * 0.11, 0.07, 2600, 1100, 0.7);
      slap(s, i * 0.11 + 0.055, 190, 0.45);
    }
  }, 1),
  begin: v(1300, 'great', (s) => s.hall(0.6, 1400, -12, () => {
    thud(s, 0, 92, 0.36, 0.9);
    for (const [name, at] of [['D3', 0.02], ['A3', 0.1], ['D4', 0.18]] as const) mallet(s, at, note(name), 0.7, 0.55);
    embers(s, 0, 0.2, 6, 0.3);
  }), 1),
  learnt: v(520, 'works', (s) => {
    mallet(s, 0, note('A4'), 0.2, 0.55);
    mallet(s, 0.085, note('E5'), 0.3, 0.6);
  }, 1),
  win: v(1900, 'great', (s) => s.hall(1, 1800, -13, () => {
    for (const [i, name] of (['D4', 'F#4', 'A4', 'D5'] as const).entries()) {
      mallet(s, i * 0.1, note(name), 0.8, 0.6);
      s.brushed(note(name) / 2, 0.3, 1, 0.2);
    }
    thud(s, 0.3, 100, 0.3, 0.7);
  }), 1),
  loss: v(1700, 'great', (s) => s.hall(1, 900, -11, () => {
    thud(s, 0, 88, 0.4, 0.8);
    for (const [name, at] of [['D4', 0], ['Bb3', 0.22], ['G3', 0.44]] as const) {
      mallet(s, at, note(name), 0.8, 0.6);
      s.brushed(note(name) / 2, at, 0.7, 0.35);
    }
  }), 1),
};

export const common = { voices, rooms: {}, room: () => [] } satisfies Palette;

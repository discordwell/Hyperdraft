/**
 * What this game sounds like: a court of cut stone with a channel of water through it, open to the sky. Cards are slabs that are
 * dragged, set down and broken; the turns are told by two bowls. The strokes are the frame's (`audio/stuff.ts`, after the
 * roguelikes' yard), the rest is drawn here.
 */
import type { Cue, Moment, Palette, Voice } from '../../audio';
import { bell, bubble, drone, embers, flame, glass, knock, MODES, note, shatter, splash, struck, thud } from '../../audio/stuff';
import type { Rung } from '../../audio/ladder';
import type { Synth } from '../../audio/synth';
import { causeOf, type Happened } from './beat';
import { FALLS } from './towers';
import { weatherOf } from './weather';
import type { DuelBoard } from './types';

const voice = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** One slab dragged over another: a dry rush with grit in it. */
function drag(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.08), to: s.vary(to, 0.08), q: 1.1, attack: dur * 0.3, peak: 0.8 * peak });
  s.grains({ at, span: dur, count: Math.round(dur * 130), dur: [0.002, 0.007], freq: [from * 0.8, Math.max(from, to) * 2], q: 2.2, db: [-22 + 20 * Math.log10(peak), -9 + 20 * Math.log10(peak)] });
}

/** Stone set on stone: the clack of its edge, the short dull note of its body, the ground under it. `f`: 700 a tile, 180 a block. */
function clack(s: Synth, at: number, f: number, peak = 1, ground = 0): void {
  knock(s, at, f * 4.6, 0.8 * peak, 0.008);
  struck(s, { at, f, peak: 0.62 * peak, ring: 0.035 + 16 / f, modes: [1, 1.71, 2.83, 4.4], dull: 1.35 });
  s.burst({ at, dur: 0.05, type: 'lowpass', freq: f * 2.2, q: 0.6, attack: 0.001, peak: 0.6 * peak });
  if (ground) thud(s, at + 0.002, ground, 0.1 + 14 / ground, 0.75 * peak);
}

/** Rubble that comes to rest: thick at the start, its pieces lower the larger they are. */
function rubble(s: Synth, at: number, span: number, count: number, low: number, peak = 1): void {
  for (let i = 0; i < count; i++) {
    const u = i / count, t = at + span * u ** 1.5, f = s.between(low, low * 5);
    struck(s, { at: t, f, peak: peak * 0.42 * (1 - 0.72 * u) * s.between(0.6, 1), ring: 0.02 + 9 / f, modes: [1, 1.83, 3.1], dull: 1.2 });
    knock(s, t, f * 3.4, 0.4 * peak * (1 - 0.7 * u), 0.006);
  }
  s.burst({ at, dur: span * 0.9, type: 'bandpass', freq: low * 5, to: low * 2, q: 0.6, attack: 0.004, peak: 0.36 * peak });
}

/** A bowl of bronze: a soft mallet, a low round note with a slow beat in it, and one high partial that is soon gone. */
function bowl(s: Synth, at: number, f: number, ring: number, peak = 1): void {
  s.modal(at, [
    { f, decay: ring, amp: 0.5 * peak }, { f: f + 1.3, decay: ring * 0.94, amp: 0.38 * peak }, { f: f * 2.71, decay: ring * 0.46, amp: 0.3 * peak },
    { f: f * 5.15, decay: ring * 0.2, amp: 0.12 * peak }, { f: f * 8.2, decay: ring * 0.08, amp: 0.04 * peak },
  ]);
  s.burst({ at, dur: 0.03, type: 'bandpass', freq: f * 3, q: 0.8, attack: 0.002, peak: 0.24 * peak });
}

/** Air: something large goes through it, or a wing. */
function rush(s: Synth, at: number, dur: number, from: number, to: number, peak = 1, attack = 0.7): void {
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 1.2, attack: dur * attack, peak });
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from * 2.3, 0.06), to: s.vary(to * 2.1, 0.06), q: 1.6, attack: dur * attack, peak: 0.4 * peak });
}

const voices = {
  // ---- the hand
  press: voice(90, 'press', (s) => clack(s, 0, 420, 0.8, 0)),
  over: voice(60, 'pointer', (s) => {
    s.burst({ at: 0, dur: 0.03, type: 'bandpass', freq: s.vary(1500, 0.12), to: 1900, q: 1.2, attack: 0.006, peak: 0.7 });
    knock(s, 0.004, 980, 0.5, 0.008);
  }),
  lift: voice(170, 'lifted', (s) => {
    drag(s, 0, 0.12, 700, 1500, 0.8);
    knock(s, 0.004, 520, 0.7, 0.014);
  }),
  aim: voice(110, 'press', (s) => struck(s, { at: 0, f: s.vary(294, 0.02), peak: 0.8, ring: 0.09, modes: [1, 2.1, 3.4], dull: 1.9 })), // the hollow under it answers
  drop: voice(90, 'lifted', (s) => s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: 1100, to: 500, q: 0.9, attack: 0.03, peak: 0.8 })), // it falls; what one hears is `land`
  back: voice(200, 'lifted', (s) => {
    drag(s, 0, 0.12, 1300, 700, 0.6);
    clack(s, 0.12, 560, 0.5);
  }),
  refuse: voice(240, 'drawn', (s) => {
    clack(s, 0, 236, 0.9);
    clack(s, 0.095, 198, 0.75);
  }, 2),

  // ---- stones on the court
  /** A coin of stone goes up, over and over (coin.ts). */
  coin: voice(1050, 'way', (s) => {
    clack(s, 0, 620, 0.7);
    glass(s, 0, note('A5'), 0.9, 0.3);
    for (let i = 0; i < 9; i++) rush(s, 0.05 + i * 0.1 - i * i * 0.0016, 0.07, 900 + i * 40, 1500 + i * 40, 0.34 - Math.abs(4 - i) * 0.035);
  }, 1),
  /** And lies there. */
  coinlands: voice(620, 'played', (s) => {
    thud(s, 0, 128, 0.2, 0.8);
    clack(s, 0, 330, 1, 140);
    glass(s, 0.01, note('D5'), 0.55, 0.5);
    clack(s, 0.11, 410, 0.35);
    clack(s, 0.17, 440, 0.18);
  }, 1),
  lay: voice(240, 'played', (s) => {
    clack(s, 0, 440, 0.9, 146);
    s.grains({ at: 0.02, span: 0.1, count: 7, dur: [0.002, 0.006], freq: [1200, 3000], q: 1.6, db: [-24, -14] });
  }),
  /** Anything else that is set down: a tile on the slab. */
  down: voice(230, 'played', (s) => {
    clack(s, 0, 520, 0.8, 150);
    drag(s, 0.02, 0.08, 900, 600, 0.2);
  }),
  land: voice(400, 'shown', (s) => {
    clack(s, 0, 262, 1, 122);
    s.grains({ at: 0.03, span: 0.2, count: 12, dur: [0.003, 0.009], freq: [700, 2400], q: 1.4, db: [-24, -12], accel: 1.5 });
  }),
  settles: voice(460, 'blow', (s) => s.hall(0.5, 1300, -14, () => { // the great ones
    thud(s, 0, 92, 0.32, 1);
    clack(s, 0, 176, 1);
    rubble(s, 0.05, 0.32, 9, 260, 0.35);
  }), 2),
  /** One of 2500 and more: the air goes before it, and then the whole court is struck. The contact is at `FALLS`. */
  towers: voice(1250, 'great', (s) => s.hall(0.9, 1000, -11, () => {
    rush(s, 0, FALLS + 0.01, 160, 720, 0.7, 0.95);
    thud(s, FALLS, 62, 0.5, 1);
    thud(s, FALLS, 118, 0.26, 1);
    clack(s, FALLS, 148, 1.3);
    s.burst({ at: FALLS, dur: 0.13, type: 'bandpass', freq: s.vary(920, 0.08), to: 300, q: 0.6, attack: 0.0007, peak: 2.6 });
    rubble(s, FALLS + 0.09, 0.75, 20, 230, 0.36);
  }), 1),
  // What one that costs a tribute is made of comes up out of the cracks round it (element.ts), from the moment it is down.
  blazes: voice(1100, 'way', (s) => {
    flame(s, 0, 0.95, 130, 1.1);
    embers(s, 0.12, 0.8, 22, 0.6);
  }, 2),
  freezes: voice(620, 'way', (s) => {
    s.grains({ at: 0, span: 0.3, count: 30, dur: [0.002, 0.007], freq: [2400, 6800], q: 2.4, db: [-14, -3], accel: 0.6 });
    for (let i = 0; i < 6; i++) glass(s, 0.03 + i * 0.05, 1240 * 1.17 ** i, 0.42, 0.34);
    rush(s, 0, 0.5, 2600, 5200, 0.3, 0.2);
  }, 2),
  gales: voice(1150, 'way', (s) => {
    rush(s, 0, 0.5, 320, 1700, 1.1, 0.4);
    rush(s, 0.32, 0.75, 1700, 420, 0.8, 0.2);
  }, 2),
  glooms: voice(1250, 'way', (s) => {
    s.tone({ type: 'sawtooth', freq: 98, to: 58, at: 0, dur: 1.1, attack: 0.06, peak: 0.26 });
    s.tone({ type: 'triangle', freq: 311, to: 147, at: 0, dur: 0.9, attack: 0.08, peak: 0.3 });
    rush(s, 0, 0.9, 900, 160, 0.7, 0.3);
  }, 2),
  shines: voice(1400, 'way', (s) => s.hall(0.8, 3600, -12, () => {
    for (const [i, name] of (['D5', 'A5', 'D6', 'F#6'] as const).entries()) glass(s, i * 0.045, note(name), 0.95 - i * 0.12, 0.6 - i * 0.09);
    bowl(s, 0, note('D4'), 1.1, 0.7);
  }), 1),
  /** One card burns to nothing. */
  burns: voice(800, 'works', (s) => {
    s.burst({ at: 0, dur: 0.12, type: 'highpass', freq: 1500, q: 0.6, attack: 0.01, peak: 0.8 });
    flame(s, 0.02, 0.7, 210, 0.9);
    embers(s, 0.1, 0.6, 14, 0.7);
  }, 2),
  /** The wind takes one, round and round, and drops it on its deck at 0.64 s. */
  whisked: voice(850, 'works', (s) => {
    for (const [at, to] of [[0, 1500], [0.17, 2100], [0.33, 2700]] as const) rush(s, at, 0.21, 420, to, 0.75, 0.6);
    rush(s, 0.42, 0.22, 2400, 500, 0.6, 0.8);
    clack(s, 0.64, 300, 0.9, 132);
  }, 2),
  /** What was under ice breaks. */
  icebreaks: voice(1000, 'kills', (s) => {
    s.grains({ at: 0, span: 0.2, count: 22, dur: [0.002, 0.006], freq: [2600, 7000], q: 2.2, db: [-16, -5], accel: 0.6 });
    thud(s, 0.23, 132, 0.14, 0.6);
    shatter(s, 0.23, 0.55, 26, 1500, 1);
    shatter(s, 0.26, 0.3, 12, 2600, 0.7);
  }, 2),
  /** Something moves under a stone that lies in its hollow: it grinds along the edge, knocks against it and drops. */
  stirs: voice(520, 'stirs', (s) => {
    drag(s, 0, 0.29, 210, 420, 0.9);
    [0.04, 0.1, 0.17, 0.23].forEach((at, i) => clack(s, at, s.vary(330 - i * 24, 0.05), 0.34));
    clack(s, 0.29, 252, 0.6, 128);
  }),
  /** It lies still again. */
  lies: voice(260, 'lifted', (s) => clack(s, 0, 290, 1, 124)),
  setsout: voice(460, 'shown', (s) => { // one of theirs leaves its hollow and comes over the water: one looks up before it strikes
    clack(s, 0, 240, 0.7, 104);
    drag(s, 0.03, 0.34, 230, 520, 0.95);
    rush(s, 0.1, 0.3, 340, 980, 0.5);
  }),
  turnup: voice(400, 'played', (s) => {
    drag(s, 0, 0.17, 620, 1200, 0.7);
    clack(s, 0.2, 330, 1, 140);
  }),
  give: voice(700, 'works', (s) => { // it goes up in light
    for (const [i, name] of (['D4', 'A4', 'E5'] as const).entries()) glass(s, i * 0.07, note(name), 0.4, 0.5);
    rush(s, 0, 0.4, 500, 2200, 0.4, 0.5);
  }, 1),
  /** A card is flung: what it is flung at is heard by itself. */
  flung: voice(300, 'way', (s) => {
    rush(s, 0, 0.19, 420, 1900, 1, 0.8);
    drag(s, 0, 0.07, 700, 1300, 0.5);
  }),
  play: voice(200, 'way', (s) => {
    drag(s, 0, 0.15, 800, 1700);
    knock(s, 0, 620, 0.4, 0.012);
  }),
  draw: voice(170, 'drawn', (s) => {
    drag(s, 0, 0.1, 1700, 950, 0.7);
    knock(s, 0.1, 1500, 0.45, 0.008);
  }),
  deal: voice(780, 'drawn', (s) => {
    for (let i = 0; i < 5; i++) {
      drag(s, i * 0.115, 0.07, 1600, 950, 0.4);
      clack(s, i * 0.115 + 0.065, s.vary(520 - i * 14, 0.03), 0.6);
    }
  }, 1),

  // ---- cards that do something
  spell: voice(900, 'works', (s) => s.hall(0.6, 3200, -13, () => {
    for (const [i, name] of (['E5', 'B5', 'F#5'] as const).entries()) glass(s, i * 0.06, note(name), 0.5 - i * 0.08, 0.6 - i * 0.12);
    rush(s, 0, 0.3, 900, 2600, 0.3, 0.6);
  }), 2),
  trap: voice(430, 'works', (s) => {
    drag(s, 0, 0.1, 500, 1100, 0.7);
    clack(s, 0.1, 300, 1, 128);
    struck(s, { at: 0.105, f: 185, peak: 0.7, ring: 0.34, modes: MODES.casting, dull: 1.3 });
  }, 2),
  /** One of theirs comes up out of their hand to be read: the air it goes through, and it stands. */
  shown: voice(600, 'shown', (s) => {
    rush(s, 0, 0.24, 500, 1900, 0.8, 0.7);
    drag(s, 0, 0.09, 700, 1300, 0.6);
    clack(s, 0.26, 392, 0.75, 132);
  }),
  /** One is thrown away: through the air, and flat onto those that lie there already. */
  tossed: voice(640, 'played', (s) => {
    drag(s, 0, 0.08, 1100, 700, 0.6);
    rush(s, 0.03, 0.24, 1500, 480, 0.7, 0.5);
    clack(s, 0.29, 236, 0.85, 116);
    s.grains({ at: 0.3, span: 0.12, count: 7, dur: [0.002, 0.007], freq: [500, 1600], q: 1.4, db: [-24, -14] });
  }),
  /** The match waits for your answer: two knuckles on the stone, and a bowl that asks. */
  asked: voice(900, 'yours', (s) => {
    clack(s, 0, 300, 0.8, 140);
    clack(s, 0.12, 330, 0.9, 150);
    bowl(s, 0.13, note('A4'), 0.7, 0.55);
    bowl(s, 0.24, note('B4'), 0.75, 0.6);
  }, 1),
  /** One of theirs is stopped before it has done anything: it rings and is cut off. */
  stopped: voice(700, 'prize', (s) => s.hall(0.4, 3400, -14, () => {
    struck(s, { at: 0, f: 622, peak: 0.9, ring: 0.4, modes: MODES.steel, dull: 0.9 });
    knock(s, 0, 3100, 1, 0.009);
    for (const [i, name] of (['A5', 'D6', 'F#6'] as const).entries()) glass(s, 0.03 + i * 0.055, note(name), 0.42, 0.5);
    shatter(s, 0.02, 0.3, 10, 2200, 0.5);
  }), 2),
  undone: voice(300, 'works', (s) => {
    struck(s, { at: 0, f: 208, peak: 0.8, ring: 0.22, modes: MODES.casting, dull: 1.5 });
    shatter(s, 0.02, 0.24, 9, 1500, 0.4);
  }, 1),

  // ---- a row that is lifted, one stone after the other (Rises.tsx): five steps up, each a stone and a bowl; and down again
  ...Object.fromEntries((['D4', 'F#4', 'A4', 'D5', 'F#5'] as const).flatMap((name, i) => [
    [`rises${i + 1}`, voice(360, 'works', (s) => {
      thud(s, 0, 112 + i * 9, 0.16, 0.6);
      clack(s, 0, 300 + i * 34, 0.55);
      bowl(s, 0.004, note(name), 0.52, 1);
      rush(s, 0, 0.13, 700 + i * 160, 2200 + i * 300, 0.35, 0.6);
    }, 2)],
    [`sinks${i + 1}`, voice(460, 'lifted', (s) => {
      bowl(s, 0, note(name) * 0.75, 0.3, 0.7);
      drag(s, 0, 0.16, 760, 380, 0.7);
      clack(s, 0.1, 230 + i * 14, 0.5, 124);
    }, 2)],
  ])),

  // ---- the blow: what is heard before it, by what strikes
  slash: voice(300, 'way', (s) => rush(s, 0, 0.19, 900, 4200, 1)),
  claws: voice(300, 'way', (s) => [0, 0.045, 0.09].forEach((at, i) => rush(s, at, 0.13, 1300 + i * 200, 3400, 0.7))),
  bite: voice(260, 'way', (s) => {
    rush(s, 0, 0.15, 500, 1500, 0.8);
    knock(s, 0.17, 1700, 0.9, 0.012);
    knock(s, 0.185, 1200, 0.7, 0.012);
  }),
  ram: voice(340, 'way', (s) => {
    rush(s, 0, 0.21, 260, 900, 1);
    drag(s, 0.02, 0.18, 380, 800, 0.6);
  }),
  breath: voice(620, 'way', (s) => flame(s, 0, 0.55, 150), 2),
  star: voice(300, 'way', (s) => {
    s.tone({ type: 'sine', freq: 620, to: 1500, at: 0, dur: 0.24, attack: 0.05, peak: 0.6 });
    s.tone({ type: 'triangle', freq: 933, to: 2240, at: 0, dur: 0.24, attack: 0.05, peak: 0.3 });
    embers(s, 0.02, 0.2, 9, 0.5);
  }),
  bolt: voice(360, 'way', (s) => {
    s.grains({ at: 0, span: 0.24, count: 26, dur: [0.002, 0.008], freq: [1600, 5200], q: 0.9, db: [-14, 0], accel: 0.8 });
    s.burst({ at: 0, dur: 0.24, type: 'bandpass', freq: 420, to: 240, q: 1.4, attack: 0.02, peak: 0.7 });
  }),
  /** What a card burns a life with is on its way: it swells until it lands, 0.42 s on. */
  flies: voice(520, 'way', (s) => {
    rush(s, 0, 0.42, 260, 1500, 0.9, 0.85);
    flame(s, 0.02, 0.46, 180, 0.9);
    embers(s, 0.06, 0.3, 8, 0.5);
  }, 2),
  shot: voice(230, 'way', (s) => {
    thud(s, 0, 140, 0.12, 0.9);
    rush(s, 0.01, 0.2, 2600, 1100, 0.5, 0.2);
  }),
  wave: voice(700, 'way', (s) => {
    rush(s, 0, 0.24, 420, 1100, 0.8);
    splash(s, 0.2, 0.4, 1500, 500, 0.9, 5);
  }, 2),
  gust: voice(520, 'way', (s) => {
    rush(s, 0, 0.26, 420, 1500, 1);
    rush(s, 0.18, 0.28, 1500, 520, 0.6, 0.2);
  }, 2),

  // ---- and where the two meet
  graze: voice(260, 'light', (s) => {
    clack(s, 0, 360, 1, 146);
    s.grains({ at: 0.01, span: 0.1, count: 8, dur: [0.002, 0.007], freq: [900, 3200], q: 1.4, db: [-18, -8], accel: 1.5 });
  }),
  hit: voice(440, 'blow', (s) => {
    thud(s, 0, 112, 0.24, 1.1);
    clack(s, 0, 250, 1);
    s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1500, 0.08), to: 700, q: 0.7, attack: 0.0006, peak: 1.2 });
    rubble(s, 0.03, 0.34, 9, 380, 0.45);
  }),
  slam: voice(950, 'great', (s) => s.hall(0.8, 1500, -12, () => {
    thud(s, 0, 84, 0.42, 1.1);
    clack(s, 0, 158, 1);
    s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: s.vary(1100, 0.08), to: 380, q: 0.6, attack: 0.0007, peak: 2 });
    rubble(s, 0.04, 0.4, 13, 230, 0.5);
  }), 2),
  /** The blow that ends the match: one hears it come, and nothing else strikes so deep or rings so long. */
  nears: voice(900, 'way', (s) => {
    rush(s, 0, 0.62, 110, 1500, 0.9, 0.96);
    s.tone({ type: 'sawtooth', freq: 55, to: 110, at: 0, dur: 0.62, attack: 0.56, peak: 0.22 });
    thud(s, 0.04, 92, 0.2, 0.5);
    thud(s, 0.3, 98, 0.2, 0.7);
  }, 1),
  last: voice(2300, 'ends', (s) => s.hall(1.5, 1100, -8, () => {
    thud(s, 0, 52, 0.9, 1.3);
    thud(s, 0, 104, 0.34, 1);
    clack(s, 0, 132, 1.3);
    s.burst({ at: 0, dur: 0.18, type: 'bandpass', freq: 860, to: 210, q: 0.6, attack: 0.0006, peak: 2.6 });
    bowl(s, 0.01, 73, 1.9, 0.7);
    rubble(s, 0.09, 1.1, 22, 170, 0.42);
  }), 1),
  blocked: voice(280, 'light', (s) => { // it holds: a hard high clack that nothing falls out of
    struck(s, { at: 0, f: s.vary(560, 0.03), peak: 1, ring: 0.24, modes: [1, 1.52, 2.4, 3.7], dull: 0.9 });
    knock(s, 0, 2700, 1.1, 0.01);
    thud(s, 0, 142, 0.13, 0.7);
    embers(s, 0.01, 0.12, 6, 0.4);
  }),
  hurt: voice(760, 'great', (s) => s.hall(0.6, 900, -11, () => { // the ground under you
    thud(s, 0, 88, 0.36, 1.1);
    s.burst({ at: 0, dur: 0.2, type: 'bandpass', freq: 460, to: 260, q: 0.6, attack: 0.001, peak: 1.8 });
    bowl(s, 0.01, 233, 0.5, 0.42);
  }), 2),
  counts: voice(470, 'stirs', (s) => {
    for (let i = 0; i < 9; i++) knock(s, 0.45 * (i / 9) ** 1.25, s.vary(1750 - i * 70, 0.04), 0.9 - i * 0.05, 0.009);
  }, 2),
  fall: voice(900, 'kills', (s) => {
    s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 1700, q: 0.7, attack: 0.0006, peak: 0.7 });
    thud(s, 0, 124, 0.14, 0.6);
    rubble(s, 0.004, 0.62, 19, 240, 0.9);
  }),
  /** Banished: nothing breaks, it is drawn away. The mark in the other sense of `fall`: no ground under it. */
  gone: voice(900, 'kills', (s) => {
    rush(s, 0, 0.42, 2600, 420, 0.7, 0.8);
    s.tone({ type: 'triangle', freq: 622, to: 156, at: 0, dur: 0.5, attack: 0.16, peak: 0.3 });
    for (const [i, name] of (['A5', 'Eb5', 'A4'] as const).entries()) glass(s, 0.3 + i * 0.07, note(name), 0.4, 0.34);
  }, 1),
  heal: voice(900, 'works', (s) => {
    for (const [i, name] of (['A4', 'C#5', 'E5'] as const).entries()) glass(s, i * 0.08, note(name), 0.55, 0.5);
    for (let i = 0; i < 5; i++) bubble(s, 0.05 + i * 0.07, s.between(420, 900), 0.2);
  }, 1),
  block: voice(420, 'works', (s) => {
    drag(s, 0, 0.13, 520, 900, 0.7);
    clack(s, 0.14, 290, 0.9, 138);
  }),

  right: voice(900, 'prize', (s) => {
    clack(s, 0, 260, 0.8, 120);
    bowl(s, 0, note('E5'), 0.7, 0.55);
    bowl(s, 0.08, note('B5'), 0.8, 0.5);
  }, 1),
  wrong: voice(620, 'prize', (s) => {
    clack(s, 0, 170, 1, 96);
    thud(s, 0, 104, 0.2, 0.7);
    bowl(s, 0.01, note('Eb4'), 0.35, 0.5);
    bowl(s, 0.12, note('A3'), 0.45, 0.55);
  }, 1),

  // ---- the turns, and the ends
  begin: voice(1500, 'great', (s) => s.hall(0.8, 1200, -11, () => {
    thud(s, 0, 104, 0.4, 0.6);
    struck(s, { at: 0, f: 156, peak: 0.9, ring: 1.7, modes: [1, 1.48, 2.03, 2.61, 3.4, 4.6], dull: 0.95 });
    s.burst({ at: 0.03, dur: 0.9, type: 'bandpass', freq: 420, to: 900, q: 0.8, attack: 0.25, peak: 0.16 });
  }), 1),
  // One slab falls across the canal, on both banks, and then the bowl says whose turn it is: up for yours, down for theirs (Turns.tsx).
  turn: voice(1100, 'yours', (s) => {
    thud(s, 0.09, 104, 0.2, 0.7);
    clack(s, 0.09, 232, 0.9, 112);
    clack(s, 0.115, 262, 0.5);
    splash(s, 0.11, 0.3, 1500, 600, 0.35, 5);
    bowl(s, 0.13, note('D5'), 1, 0.75);
    bowl(s, 0.26, note('A5'), 0.85, 0.4);
  }, 1),
  theirs: voice(1300, 'theirs', (s) => {
    thud(s, 0.09, 92, 0.22, 0.75);
    clack(s, 0.09, 200, 0.9, 100);
    clack(s, 0.115, 224, 0.5);
    splash(s, 0.11, 0.3, 1200, 460, 0.35, 5);
    bowl(s, 0.13, note('D4'), 1, 0.85);
    bowl(s, 0.27, note('Bb3'), 1, 0.5);
  }, 1),
  end: voice(300, 'works', (s) => {
    drag(s, 0, 0.09, 420, 700, 0.6);
    clack(s, 0.08, 200, 1, 108);
  }, 2),
  // The last page, to its picture: the words are cut in 0.4 s, and at 0.6 the slab with the rest lies before them.
  win: voice(2500, 'great', (s) => s.hall(1, 2200, -12, () => { // the gold runs into them
    for (let i = 0; i < 7; i++) clack(s, i * 0.06, 420 + i * 28, 0.5);
    rush(s, 0.12, 0.8, 400, 1800, 0.3, 0.5);
    drag(s, 0.32, 0.28, 520, 300, 0.4);
    clack(s, 0.6, 165, 0.8, 96);
    for (const [i, name] of (['D4', 'A4', 'D5', 'F#5', 'A5'] as const).entries()) bowl(s, 0.24 + i * 0.11, note(name), 1.8, 0.62 - i * 0.05);
  }), 1),
  loss: voice(2600, 'great', (s) => s.hall(1, 900, -10, () => { // they stay bare, and the floor goes on crumbling
    for (let i = 0; i < 7; i++) clack(s, i * 0.06, 330 - i * 14, 0.55);
    drag(s, 0.32, 0.28, 420, 240, 0.5);
    clack(s, 0.6, 140, 0.9, 82);
    for (const [name, at] of [['D4', 0.3], ['Bb3', 0.68], ['G3', 1.1]] as const) bowl(s, at, note(name), 1.4, 0.6);
    rubble(s, 0.7, 1.3, 9, 210, 0.26);
  }), 1),

  // ---- the great cards, each with its own weather
  mirror: voice(700, 'great', (s) => {
    for (let i = 0; i < 7; i++) glass(s, i * 0.045, 780 * 1.19 ** i, 0.4, 0.4);
    rush(s, 0, 0.5, 700, 4200, 0.6, 0.5);
  }, 1),
  flood: voice(1500, 'great', (s) => {
    rush(s, 0, 0.6, 300, 800, 1.2, 0.35);
    splash(s, 0.36, 0.95, 1300, 330, 1.3, 14);
    thud(s, 0.38, 84, 0.35, 0.7);
  }, 1),
  storm: voice(1200, 'blow', (s) => {
    rush(s, 0, 0.55, 300, 1300, 1, 0.6);
    rush(s, 0.38, 0.7, 1500, 380, 0.9, 0.25);
    s.grains({ at: 0.2, span: 0.7, count: 24, dur: [0.003, 0.01], freq: [500, 2600], q: 1.6, db: [-20, -10] });
  }, 1),
  hole: voice(1500, 'great', (s) => {
    s.tone({ type: 'sawtooth', freq: 196, to: 49, at: 0, dur: 1.15, attack: 0.12, peak: 0.24 });
    s.tone({ type: 'triangle', freq: 392, to: 82, at: 0, dur: 1.05, attack: 0.1, peak: 0.4 });
    rush(s, 0, 1, 1500, 180, 0.8, 0.5);
    thud(s, 1.04, 82, 0.4, 1);
  }, 1),
  /** One is torn out of its hollow and drawn into an eye, which shuts on it at 0.44 s and swallows (maw.ts). */
  swallow: voice(900, 'kills', (s) => {
    clack(s, 0, 210, 0.7, 104);
    drag(s, 0, 0.17, 240, 520, 1);
    rush(s, 0.13, 0.31, 1700, 260, 1, 0.75);
    s.tone({ type: 'triangle', freq: 330, to: 92, at: 0.13, dur: 0.33, attack: 0.1, peak: 0.36 });
    clack(s, 0.44, 300, 0.9);
    thud(s, 0.44, 96, 0.26, 1);
    for (const [at, f] of [[0.53, 250], [0.61, 180]] as const) bubble(s, at, f, 0.55); // and down it goes
    thud(s, 0.62, 78, 0.22, 0.6);
  }, 2),
  bolts: voice(620, 'great', (s) => {
    for (const at of [0, 0.09, 0.2]) {
      s.grains({ at, span: 0.12, count: 16, dur: [0.002, 0.008], freq: [1700, 5600], q: 0.8, db: [-12, 0], accel: 0.8 });
      thud(s, at, 118, 0.2, 0.7);
    }
    s.burst({ at: 0.05, dur: 0.7, type: 'lowpass', freq: 640, to: 220, q: 0.6, attack: 0.02, peak: 0.8 });
  }, 1),
  swords: voice(1300, 'blow', (s) => {
    for (const [i, at] of [0, 0.09, 0.18].entries()) {
      rush(s, at, 0.17, 1200, 4200, 0.4);
      struck(s, { at: at + 0.17, f: 660 * 1.12 ** i, peak: 0.6, ring: 0.7, modes: MODES.steel, dull: 1 });
      clack(s, at + 0.17, 330, 0.6);
    }
  }, 1),
  ring: voice(1300, 'great', (s) => s.hall(0.7, 1500, -12, () => {
    bell(s, 0, 233, 0.9, 0.4);
    flame(s, 0.05, 0.8, 120, 1.1);
    thud(s, 0.05, 80, 0.44, 1.1);
  }), 1),
  quake: voice(900, 'great', (s) => {
    thud(s, 0, 82, 0.4, 1);
    thud(s, 0.12, 98, 0.24, 0.6);
    rubble(s, 0.03, 0.66, 17, 210, 0.8);
  }, 1),
  moon: voice(1300, 'works', (s) => {
    bowl(s, 0, note('A4'), 1, 0.6);
    bowl(s, 0.16, note('E4'), 1, 0.6);
    rush(s, 0, 0.7, 1200, 380, 0.16, 0.4);
  }, 1),
} satisfies Record<string, Voice>;

type Happens = { what?: string; card?: string | null; stands?: string; who?: 'you' | 'foe' };
const MONSTER = 4; // dB more for one of them that breaks

/** The stones are heard where they are seen to do it (Field, Blow, Sides); what is left for here has no moment but its beat. */
function hears({ is, step, beat, after, before, usual }: Moment<DuelBoard>): Cue[] | null | undefined {
  if (is === 'move' && step.by === 'foe' && ['summon', 'call', 'play'].includes(step.kind) && step.source && !after.cards[step.source]?.hidden) return [{ voice: 'shown', pan: 0.45 }];
  if (is === 'move') return ['summon', 'set', 'call', 'attack', 'answer', 'play', 'use', 'pass', 'pick', 'flip', 'turn'].includes(step.kind) ? null : undefined;
  if (!beat) return usual.filter((cue) => !['hit', 'graze', 'slam', 'hurt', 'heal'].includes(cue.voice)); // Life says those
  const b = beat as unknown as Happens, card = b.card ? after.cards[b.card] ?? before.cards[b.card] : undefined;
  const element = () => causeOf(step.beats.slice(0, step.beats.indexOf(beat) + 1) as unknown as Happened[], after.cards)?.attribute;
  switch (b.what) {
    case 'attack': return step.by === 'foe' ? [{ voice: 'setsout' }] : null; // their attackers came in without a sound, and the first one heard of them was the blow (29 December 2026)
    case 'aim': return step.by === 'foe' ? [{ voice: 'aim', gain: 8 }] : undefined;
    case 'clash': case 'hurt': case 'pay': case 'heal': case 'land': case 'lay': case 'burn': return usual.filter((cue) => cue.voice === 'draw');
    case 'destroy': {
      if (step.beats.some((b) => b.what === 'works' && weatherOf(after.cards[(b as Happens).card ?? '']?.name) === 'hole')) return null; // drawn in, not broken: the hole closes on it
      if (element() === 'WATER') return [{ voice: 'icebreaks' }];
      const big = (['you', 'foe'] as const).some((s) => before[s].monsters.some((id) => id !== null && !after[s].monsters.includes(id)));
      const stops = step.beats.some((o) => ['nothing', 'negate'].includes((o as Happens).what ?? '') && (o as Happens).card === b.card) && b.card && after.cards[b.card]?.yours === false;
      return [{ voice: 'fall', gain: big ? 0 : -MONSTER }, ...(stops ? [{ voice: 'stopped' }] : [])];
    }
    case 'banish': return step.beats.some((b) => b.what === 'works' && weatherOf(after.cards[(b as Happens).card ?? '']?.name) === 'hole') ? null : [{ voice: 'gone' }];
    case 'bounce': return [{ voice: 'whisked', gain: element() === 'WIND' ? 0 : -3 }];
    case 'tribute': return [{ voice: 'give' }];
    case 'play': return [{ voice: card?.kind === 'trap' ? 'trap' : 'spell' }];
    case 'answer': return [{ voice: card?.kind === 'spell' ? 'spell' : 'trap' }];
    case 'use': return [{ voice: 'spell', gain: -4 }];
    case 'works': case 'swallow': return null; // heard as it goes off (Blow.tsx, maw.ts)
    case 'negate': case 'nothing': return [{ voice: card?.yours === false ? 'stopped' : 'undone' }];
    case 'discard': return (b as { burns?: boolean }).burns ? null : (b as { lost?: boolean }).lost ? [{ voice: 'shown', gain: 2 }, { voice: 'tossed', after: 0.56, pan: 0.6 }] : [{ voice: 'tossed', pan: 0.3 }];
    case 'mill': return [{ voice: 'shown', gain: 1 }, { voice: 'tossed', after: 0.56, pan: 0.6 }];
    case 'guess': return null; // Guessed says it, with the stamp
    case 'up': case 'bare': return [{ voice: 'turnup' }];
    case 'turn': case 'down': return [{ voice: b.stands === 'atk' ? 'turnup' : 'block' }];
    default: return undefined;
  }
}

export default {
  voices,
  music: () => import('./music'),
  rooms: {
    /** Noon over the court: the channel runs, a warm wind comes and goes, now and then a drop falls into a bowl; high up a bird of prey,
     *  and once a gate far off. */
    court: {
      seconds: 39, level: -18, draw(s) {
        s.from(-0.35, () => s.air({ type: 'bandpass', freq: 760, q: 0.7, peak: 0.153, sways: { times: 5, by: 0.25, moves: 0.12 } }));
        s.from(0.35, () => s.air({ type: 'bandpass', freq: 1240, q: 0.9, peak: 0.09, sways: { times: 7, by: 0.3, moves: 0.1 } }));
        s.air({ type: 'lowpass', freq: 330, q: 0.5, peak: 0.189, sways: { times: 2, by: 0.45, moves: 0.3 } });
        s.strew(62, (at) => s.from(s.between(-0.8, 0.8), () => bubble(s, at, s.between(360, 1050), s.between(0.03, 0.1))));
        s.strew(3, (at, i) => s.from([0.6, -0.55, 0.2][i], () => glass(s, at, [587, 880, 659][i], 1.1, 0.07)));
        s.from(0.7, () => { for (const [at, f] of [[8.6, 2100], [9.5, 1960]] as const) s.tone({ type: 'sine', freq: f, to: f * 0.7, at, dur: 0.7, attack: 0.09, peak: 0.05 }); });
        s.hall(1.6, 900, -5, () => s.from(-0.75, () => { drag(s, 25, 0.8, 260, 420, 0.12); clack(s, 25.8, 190, 0.2, 96); }));
      },
    },
    /** The match is won: evening over the court, bowls are struck far and near, one answers the other. */
    won: {
      seconds: 44, level: -20, draw(s) {
        s.air({ type: 'bandpass', freq: 980, q: 0.6, peak: 0.3, sways: { times: 4, by: 0.4, moves: 0.15 } });
        s.hall(1.8, 2600, -8, () => {
          for (const [at, names] of [[2.6, ['D4', 'A4', 'F#5']], [8.8, ['G4', 'B4', 'D5']], [15.4, ['A4', 'E5', 'C#5']], [21.6, ['D4', 'F#4', 'A5']], [28.4, ['B3', 'F#4', 'D5']], [35, ['G4', 'D5', 'A5']]] as const) {
            names.forEach((name, i) => s.from([-0.4, 0.35, 0.1][i], () => bowl(s, at + i * [0.62, 0.48, 0.7][i], note(name), 2.6, 0.2 - i * 0.03)));
          }
          s.strew(5, (at, i) => s.from([0.6, -0.5, 0.2, -0.7, 0.45][i], () => glass(s, at, note((['D6', 'A5', 'F#6', 'E6', 'B5'] as const)[i]), 0.9, 0.05)));
        });
        for (const [at, f] of [[12.4, 2300], [13.1, 2080], [31.8, 2200]] as const) s.from(0.6, () => s.tone({ type: 'sine', freq: f, to: f * 0.75, at, dur: 0.6, attack: 0.08, peak: 0.04 }));
      },
    },
    /** The match is lost: the wind goes over broken stone, something falls from it now and then, and one deep bowl is struck, slowly. */
    lost: {
      seconds: 47, level: -20, draw(s) {
        s.from(-0.4, () => s.air({ type: 'bandpass', freq: 300, q: 1.4, peak: 0.62, sways: { times: 4, by: 0.42, moves: 0.5 } }));
        s.from(0.4, () => s.air({ type: 'bandpass', freq: 520, q: 2.2, peak: 0.12, sways: { times: 6, by: 0.6, moves: 0.35 } }));
        s.hall(2.2, 800, -5, () => {
          for (const [at, name] of [[3, 'D3'], [13.6, 'Bb2'], [24.8, 'C3'], [36, 'G2']] as const) bowl(s, at, note(name), 4.2, 0.2);
          s.strew(6, (at, i) => s.from([-0.6, 0.5, -0.2, 0.7, 0.1, -0.45][i], () => rubble(s, at, 0.5, 4, 260, 0.045)));
        });
      },
    },
    /** A life runs low: under the water something large and slow beats. */
    tight: {
      seconds: 43, level: -23, draw(s) {
        s.air({ type: 'bandpass', freq: 230, q: 1, peak: 0.6, sways: { times: 5, by: 0.6, moves: 0.3 } });
        s.strew(3, (at, i) => drone(s, at, [147, 131, 110][i], 5, 0.2, 800));
        s.strew(4, (from, i) => {
          for (let k = 0, at = from; k < 2 + (i % 2); k++, at += s.between(1.2, 1.7)) {
            thud(s, at, 118, 0.26, 0.42);
            thud(s, at + 0.32, 132, 0.2, 0.24);
          }
        });
      },
    },
  },
  room(at) {
    if (at.page === 'end' && at.won !== null) return [at.won ? 'won' : 'lost'];
    if (at.page !== 'match') return ['court'];
    const { you, foe } = at.board, close = Math.min(you.life, foe.life) <= 2000 || (you.can_lose ?? 0) >= you.life;
    return close ? ['court', 'tight'] : ['court'];
  },
  hears,
} satisfies Palette<DuelBoard>;

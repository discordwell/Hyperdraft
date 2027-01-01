// Only Skating's own sounds, each a seeded patch of the strokes in strokes.ts. client/heard.ts says when each is asked for;
// `node games/only-skating/audio/listen.ts --out <dir>` measures them and draws what they look like.
//
// One girl on a board among iron and stone: hers are wood, small wheels and cloth, close by and dry; theirs are boots,
// iron and weight, in a stone room. What she lands on them is the only thing here that is wood, iron and stone at once.
//
// A phone plays nothing under about 200 Hz, so each is told from the others by what lies over that and has its weight
// under it. A sound's name seeds its takes: renamed, it is another sound.

import type { Patch } from "../../../packages/shell/src/audio/patches.ts";
import { fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { BAR, DECK, along, at, band, boot, breath, chips, cloth, flesh, into, iron, knock, level, ply, pressed, push, room, stone, struck, truck, wheels } from "./strokes.ts";

/** With nothing left of it over `hz`: what lasts is never bright. */
function dark(s: Synth, hz: number): Synth {
  const f = s.filter("lowpass", hz, 0.6);
  f.connect(s.out);
  return into(s, f);
}

// ---- the four kinds ----------------------------------------------------------------------------------------------------

/** A turn of her body: air going round her, a swell for each time her shoulder comes by, each sooner than the last. */
function whir(s0: Synth, from: number, turns: readonly number[], peak: number): void {
  const s = dark(s0, 3600);
  let t = from;
  for (const [i, dur] of turns.entries()) {
    const top = s.vary(760 + 170 * i, 0.05);
    band(s, { at: t, dur: dur * 1.35, freq: [[t, top * 0.42], [t + dur * 0.62, top], [t + dur * 1.35, top * 0.36]], q: 2.6, loud: [[t, 0], [t + dur * 0.62, peak], [t + dur * 1.35, 0]] });
    band(s, { at: t, dur: dur * 1.2, freq: [[t, 150], [t + dur * 0.6, 250], [t + dur * 1.2, 130]], q: 1.6, loud: [[t, 0], [t + dur * 0.6, peak * 0.9], [t + dur * 1.2, 0]] });
    t += dur;
  }
}

/** Two trucks dragged along an iron edge: the edge sings where it is rubbed, and stutters as they catch and let go, `catches` times a second. */
function grinding(s: Synth, from: number, dur: number, peak: number, catches = 74): void {
  const { ctx } = s, g = level(s, [[from, 0], [from + 0.018, peak], [from + dur * 0.7, peak * 0.8], [from + dur, 0]]);
  g.connect(s.out);
  // They catch and let go this often, and never evenly.
  const stutter = ctx.createGain(), saw = ctx.createOscillator(), depth = ctx.createGain();
  stutter.gain.value = 0.62;
  depth.gain.value = 0.38;
  saw.type = "sawtooth";
  saw.frequency.value = s.vary(catches, 0.05);
  saw.connect(depth).connect(stutter.gain);
  saw.start(from);
  saw.stop(from + dur);
  const wander = ctx.createGain();
  wander.gain.value = 420;
  s.noise(from, dur).connect(s.filter("lowpass", 26, 0.5)).connect(wander).connect(saw.frequency);
  stutter.connect(g);
  const on = into(s, stutter);
  for (const [f, q, k] of [[610, 20, 6], [1130, 24, 5.4], [1840, 26, 3.8], [2710, 26, 2]] as const) {
    const hz = s.vary(f, 0.02);
    band(on, { at: from, dur, freq: [[from, hz], [from + dur, hz * 0.95]], q, loud: [[from, k], [from + dur, k]] });
  }
  band(on, { at: from, dur, freq: [[from, 240], [from + dur, 215]], q: 1.2, loud: [[from, 0.9], [from + dur, 0.9]] });
}

/** The board turning over under her: its edges beat the air and knock the soles, evenly, as a stick along a fence. */
function turning(s: Synth, from: number, count: number, every: number, peak: number): void {
  for (let i = 0; i < count; i++) {
    const t = from + i * every, f = (i % 2 === 0 ? 560 : 690) * (1 + 0.025 * i), k = peak * (0.72 + 0.28 * (i / Math.max(1, count - 1)));
    s.burst({ at: t, dur: 0.02, type: "bandpass", freq: s.vary(f * 2.2, 0.05), q: 1.6, attack: 0.0006, peak: k * 1.1 });
    struck(s, { at: t, f: s.vary(f, 0.02), peak: k * 0.8, ring: 0.03, modes: DECK, dull: 1.3 });
  }
}

/** A hand on the deck, the coat pulled tight, and the breath she takes to hold it. */
function holding(s0: Synth, from: number, dur: number, peak: number): void {
  const s = dark(s0, 3200);
  s.burst({ at: from, dur: 0.05, type: "lowpass", freq: s.vary(520, 0.08), q: 0.9, attack: 0.0015, peak: peak * 1.5 });
  push(s, from, 190, 120, 0.05, peak * 0.7);
  cloth(s, from + 0.012, dur * 0.7, peak * 1.7, s.vary(880, 0.08));
  breath(s, from + dur * 0.28, dur * 0.72, 430, 660, peak * 1.5);
}

// ---- the board ---------------------------------------------------------------------------------------------------------

/** Both trucks coming down, the back pair and then the front, with the deck between them. */
function wheelsDown(s: Synth, t: number, weight: number, apart = 0.026): void {
  ply(s, t, s.vary(300, 0.04), 0.75 * weight);
  truck(s, t, s.vary(655, 0.04), 0.07 + 0.05 * weight, 0.3 * weight);
  stone(s, t, 0.8 * weight);
  ply(s, t + apart, s.vary(345, 0.04), 0.6 * weight);
  truck(s, t + apart, s.vary(745, 0.04), 0.06 + 0.04 * weight, 0.24 * weight);
}

// ---- the line, and what becomes of it ------------------------------------------------------------------------------------

/** The line's note: a length of pipe struck with a knuckle, G4. heard.ts plays it up the scale the track is in as the line grows. */
export const NOTE_HZ = 392;

/**
 * She comes down on them with the whole line under her, `w` of the biggest there is: the deck cracks, the trucks ring, the
 * flagstone takes it, and what was loose comes down after. The bigger, the lower, the longer, and the more of the place
 * that answers.
 */
function landed(s0: Synth, w: number, long: number): void {
  const s = pressed(room(s0, { long, wet: 0.2 + 0.2 * w, bright: 2700, near: 0.012 + 0.012 * w }), 1.7 + 0.9 * w);
  // The contact, over all the rest of it and gone at once.
  s0.burst({ at: 0, dur: 0.014, type: "bandpass", freq: s.vary(2100, 0.06), q: 0.6, attack: 0.0004, peak: 3.4 + 1.4 * w });
  s0.burst({ at: 0.0005, dur: 0.034, type: "bandpass", freq: s.vary(1150, 0.06), q: 0.8, attack: 0.0006, peak: 1.8 + 0.9 * w });
  s.burst({ at: 0, dur: 0.05 + 0.05 * w, type: "bandpass", freq: s.vary(900 - 250 * w, 0.06), q: 0.8, attack: 0.0008, peak: 1.3 + 0.5 * w });
  ply(s, 0, s.vary(330 - 90 * w, 0.03), 0.9);
  truck(s, 0, s.vary(560 - 250 * w, 0.03), 0.11 + 0.6 * w, 0.24);
  // The weight.
  push(s, 0, 150 - 40 * w, 54 - 18 * w, 0.13 + 0.2 * w, 1.2);
  s.burst({ at: 0, dur: 0.08 + 0.07 * w, type: "lowpass", freq: 520 - 160 * w, q: 0.8, attack: 0.001, peak: 1 });
  // The front trucks, a moment behind.
  const front = 0.026 + 0.012 * w;
  ply(s, front, s.vary(390 - 90 * w, 0.03), 0.55);
  truck(s, front, s.vary(690 - 260 * w, 0.03), 0.09 + 0.4 * w, 0.16);
  stone(s, front, 0.5 + 0.2 * w, 128 - 30 * w, 52 - 14 * w);
  chips(s, 0.05, 0.12 + 0.5 * w, Math.round(5 + 22 * w), [-24, -11 + 3 * w]);
  if (w < 0.45) return;
  // The slab gives.
  const gives = 0.085;
  s.burst({ at: gives, dur: 0.12, type: "bandpass", freq: s.vary(430, 0.08), q: 1.4, attack: 0.002, peak: 1.1 * w });
  push(s, gives, 84, 38, 0.16 + 0.16 * w, 0.6 * w);
  iron(s, 0, [287, 431, 668, 985, 1420], 0.5 + 0.8 * w, 0.09 * w);
  if (w < 0.8) return;
  // Pieces of it come down, and somewhere over the roofs it sets a bell going: D, as the track is.
  for (const [t, k] of [[0.34, 0.5], [0.47, 0.34], [0.68, 0.26]] as const) stone(s, s.vary(t, 0.06), k, 150, 70);
  chips(s, 0.4, 0.8, 16, [-26, -15], [700, 2600]);
  const far = at(s, 0.5);
  for (const [r, amp, decay] of [[0.5, 0.2, 1.9], [1, 0.3, 1.7], [1.19, 0.16, 1.2], [1.5, 0.1, 1.1], [2, 0.12, 0.9]] as const) far.tone({ type: "sine", freq: 146.8 * r, at: 0.03, dur: decay, peak: amp, attack: 0.05 });
}

/** The way up to it: the air goes out of the street, faster and higher, and stops: the breath held before she comes down. It ends as she lands. */
function rising(s0: Synth, dur: number, w: number): void {
  const s = dark(s0, 4200), hush = dur - 0.035;
  band(s, { at: 0, dur, freq: [[0, 210], [hush * 0.6, 520], [hush, 1900 + 700 * w]], q: 1.5, loud: [[0, 0], [hush * 0.55, 0.3], [hush * 0.94, 1], [hush, 0.1], [dur, 0]] });
  // The wheels spin up with it.
  const hum = s.osc("sawtooth", 73.4, 0, dur, 293.7), loud = level(s, [[0, 0], [hush * 0.6, 0.1], [hush * 0.93, 0.3], [hush, 0], [dur, 0]]);
  s.chain(hum, s.filter("lowpass", 760, 0.8), loud);
}

/** A trick of the line gone by again as she lands: its kind in a tenth of a second. */
const again = (draw: (s: Synth) => void): Patch => fx(150, -17, draw);

// ---- them ----------------------------------------------------------------------------------------------------------------

/** A foe comes for her, `w` of him: two steps of his boots, the second the harder, and his kit. */
function comes(s: Synth, w: number): void {
  boot(s, 0, 0.35 + 0.5 * w);
  boot(s, s.between(0.105, 0.125), 0.4 + 0.55 * w);
  iron(s, 0.02, [820 - 260 * w, 1310 - 380 * w, 2140 - 500 * w], 0.07 + 0.07 * w, 0.09 + 0.08 * w);
}

/** One foot of his, set down: a man's who runs, with his kit; or one the ground knows of. */
function foot(s: Synth, w: number): void {
  boot(s, 0, 0.35 + 0.65 * w);
  iron(s, 0.014, [820 - 260 * w, 1310 - 380 * w], 0.05 + 0.07 * w, 0.06 + 0.06 * w);
  if (w < 0.6) return;
  stone(s, 0, 0.8 * w, 104, 40);
  push(s, 0.008, 72, 36, 0.2, 0.55 * w);
  chips(s, 0.04, 0.2, 7, [-27, -17]);
}

/** A sole of iron, and the plates over it that come down after it, each looser than the last. */
function plated(s: Synth): void {
  foot(s, 0.5);
  struck(s, { at: 0.012, f: s.vary(455, 0.06), peak: 0.5, ring: 0.08, dull: 0.95 });
  for (const [t, f, peak] of [[0.062, 640, 0.22], [0.118, 540, 0.13]] as const) {
    struck(s, { at: s.vary(t, 0.12), f: s.vary(f, 0.08), peak, ring: 0.05, dull: 0.9 });
    knock(s, t, 2100, peak, 0.006);
  }
}

/** A felt sole drawn over the stones: no knock in it. */
function felt(s0: Synth): void {
  const s = dark(s0, 1500);
  band(s, { at: 0, dur: 0.12, freq: [[0, 300], [0.05, 560], [0.12, 260]], q: 0.8, loud: [[0, 0], [0.035, 0.5], [0.07, 0.38], [0.12, 0]] });
}

/** The moment each size of swing is at its loudest, ms: heard.ts has it fall on the blow (`SoundAsk.lands`). */
export const SWINGS = { 1: 100, 2: 100, 3: 180, 4: 220 } as const;

/** What he swings, `w` of him: it comes up to her, and the blow is its end. */
function swings(s0: Synth, w: number, ms: number): void {
  const s = dark(s0, 2600), lands = ms / 1000, low = 170 - 60 * w, high = 640 - 270 * w;
  band(s, { at: 0, dur: lands + 0.05, freq: [[0, low], [lands, high], [lands + 0.05, low * 1.4]], q: 1.3, loud: [[0, 0], [lands * 0.5, 0.35], [lands - 0.012, 1.1 + 0.7 * w], [lands + 0.05, 0]] });
}

/** It gets through to her, `w` of it: iron, then her, and the wind goes out of her. */
function hurts(s0: Synth, w: number): void {
  const s = pressed(room(s0, { long: 0.25 + 0.35 * w, wet: 0.14 + 0.08 * w, bright: 1500 }), 2.2 + w);
  // The contact, over all the rest of it and gone at once.
  s0.burst({ at: 0, dur: 0.02, type: "bandpass", freq: s.vary(1500 - 350 * w, 0.08), q: 0.6, attack: 0.0004, peak: 2.4 + 1.6 * w });
  flesh(s, 0, 0.65 + 0.35 * w);
  struck(s, { at: 0, f: s.vary(410 - 150 * w, 0.05), peak: 0.4, ring: 0.06 + 0.07 * w, dull: 1.1 });
  if (w > 0.3) push(s, 0.03, 88, 40, 0.1 + 0.14 * w, 0.5 * w);
  // Bone.
  if (w > 0.6) for (const t of [0.006, 0.017]) s.burst({ at: t, dur: 0.012, type: "bandpass", freq: s.vary(1500, 0.12), q: 2, attack: 0.0004, peak: 1.4 });
  breath(at(s0, 0.5 + 0.4 * w), 0.035, 0.17 + 0.14 * w, 720, 390, 0.9);
}

/** It meets her Block, `w` of it: iron on iron and maple, and nothing under it gives. */
function stopped(s0: Synth, w: number): void {
  const s = pressed(room(s0, { long: 0.2 + 0.35 * w, wet: 0.14 + 0.1 * w, bright: 3400 }), 1.5);
  knock(s, 0, 1900, 1.4, 0.01, 0.8);
  ply(s, 0, s.vary(450 - 90 * w, 0.04), 0.7);
  struck(s, { at: 0, f: s.vary(395 - 130 * w, 0.03), peak: 0.62, ring: 0.1 + 0.2 * w, dull: 0.75 });
  iron(s, 0, [1080 - 240 * w, 1720 - 330 * w, 2600 - 420 * w], 0.1 + 0.26 * w, 0.24);
  push(s, 0, 175, 104 - 24 * w, 0.045 + 0.05 * w, 0.8);
}

/** One of them goes down, `w` of him: his knees, then all of him with his kit on the stones. */
function falls(s0: Synth, w: number, iron_: number): void {
  const s = pressed(room(s0, { long: 0.4 + 0.5 * w, wet: 0.2, bright: 1700 }), 1.8);
  stone(s, 0.1, 0.34 + 0.2 * w, 120, 62);
  cloth(s, 0.04, 0.24, 0.5, 700);
  const down = 0.245;
  s0.burst({ at: down, dur: 0.022, type: "bandpass", freq: s.vary(1100 - 300 * w, 0.08), q: 0.7, attack: 0.0005, peak: 1.6 + 1.2 * w });
  flesh(s, down, 0.6 + 0.4 * w);
  stone(s, down, 0.55 + 0.45 * w, 112 - 26 * w, 48 - 12 * w);
  // His kit goes on falling after him.
  let t = down + 0.012, k = iron_;
  for (let i = 0; k > 0.06 && i < 6; i++) {
    struck(s, { at: t, f: s.between(330, 620) * (1.15 - 0.4 * w), peak: 0.42 * k, ring: 0.07 + 0.08 * w, dull: 1 });
    knock(s, t, s.between(1300, 2100), 0.5 * k, 0.008);
    t += s.between(0.05, 0.1) * (1 - 0.08 * i);
    k *= 0.6;
  }
  chips(s, down + 0.03, 0.2, 7, [-28, -18]);
}

// ---- small things ----------------------------------------------------------------------------------------------------------

/** A coin on others. */
function coin(s: Synth, t: number, peak: number): void {
  const f = s.between(2350, 2900);
  s.modal(t, [{ f, decay: 0.09, amp: 0.5 * peak }, { f: f * 1.47, decay: 0.05, amp: 0.3 * peak }, { f: f * 0.41, decay: 0.03, amp: 0.35 * peak }]);
  knock(s, t, 1700, 0.4 * peak, 0.004);
}

/** Paper against paper. */
const paper = (s: Synth, t: number, dur: number, from: number, to: number, peak: number): void =>
  band(dark(s, 4600), { at: t, dur, freq: [[t, from], [t + dur, to]], q: 0.8, loud: [[t, 0], [t + dur * 0.22, peak], [t + dur, 0]], shake: { hz: 70, depth: 0.6 } });

/** When each of the three has landed off the cart, in seconds from the page's coming (client/end.tsx `COMES`). */
const OFF_AT = [0.66, 0.827, 0.994] as const;

export const PATCHES = {
  // ---- The board under her.
  // The tail struck on the stone.
  "board.pop": fx(170, -8, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(2300, 0.07), q: 0.8, attack: 0.0004, peak: 2.6 });
    ply(s, 0, s.vary(505, 0.04), 1);
    push(s, 0, 205, 96, 0.07, 0.7);
    chips(s, 0.01, 0.07, 4, [-24, -16]);
  }),
  // The trucks down, and the deck between them.
  "board.down": fx(260, -9, (s) => {
    wheelsDown(s, 0, 1, s.between(0.021, 0.031));
    chips(s, 0.03, 0.1, 5, [-26, -18]);
  }),
  // Hard wheels on flagstone: there while she rolls. It comes up under what set it going and dies away by itself.
  "board.roll": fx(950, -19, (s) => {
    wheels(s, [[0, 0], [0.09, 1], [0.35, 0.72], [0.95, 0]], [s.between(0.17, 0.23), s.between(0.46, 0.54)]);
  }),
  // Off down the road: a shove of the foot, and the wheels take it up.
  "board.push": fx(1250, -14, (s) => {
    band(s, { at: 0, dur: 0.17, freq: [[0, 420], [0.09, 900], [0.17, 520]], q: 0.9, loud: [[0, 0], [0.06, 1.1], [0.17, 0]], shake: { hz: 60, depth: 0.6 } });
    push(s, 0.01, 120, 80, 0.07, 0.6);
    wheels(s, [[0.05, 0], [0.26, 1.1], [0.6, 0.8], [1.25, 0]], [s.vary(0.33, 0.05), s.vary(0.56, 0.05), s.vary(0.85, 0.05)]);
  }),

  // Along the map's way at one speed, and a dead stop in the ring, which knocks.
  "map.ride": fx(480, -12, (s) => {
    wheels(s, [[0, 0], [0.03, 1], [0.3, 1], [0.32, 0]], [0.08, 0.16, 0.24]);
    ply(s, 0.32, s.vary(300, 0.04), 0.7);
    truck(s, 0.32, s.vary(520, 0.04), 0.09, 0.28);
    push(s, 0.32, 150, 82, 0.08, 0.7);
  }),

  // The way to a boss's gate (client/turns.ts `GATE`). The street's radio loses its song and is gone; one shove, and her
  // wheels run out alone on the stone, a joint later each time, until they stand. Then nothing.
  "gate.quiet": fx(1420, -13, (s) => {
    band(s, { at: 0, dur: 0.42, freq: [[0, 1900], [0.1, 2700], [0.42, 1500]], q: 1.3, loud: [[0, 0], [0.015, 0.5], [0.12, 0.32], [0.42, 0]], shake: { hz: 43, depth: 0.9 } });
    band(s, { at: 0, dur: 0.16, freq: [[0, 430], [0.09, 880], [0.16, 520]], q: 0.9, loud: [[0, 0], [0.06, 1], [0.16, 0]], shake: { hz: 60, depth: 0.6 } });
    push(s, 0.01, 120, 80, 0.07, 0.6);
    wheels(s, [[0.05, 0], [0.16, 1.15], [0.5, 0.85], [0.9, 0.42], [1.2, 0.1], [1.23, 0]], [0.2, 0.33, 0.49, 0.7, 0.99]);
    // The trucks give a little as she stands.
    truck(s, 1.25, s.vary(430, 0.04), 0.07, 0.09);
  }),

  // ---- The four kinds, each a thing of its own: air going round, iron singing, cloth and a breath, wood turning over.
  "trick.spin": fx(470, -13, (s) => whir(s, 0, [0.17, 0.13, 0.1], 1)),
  "trick.grind": fx(460, -14, (s) => {
    truck(s, 0, s.vary(585, 0.04), 0.16, 0.6);
    knock(s, 0, 1500, 0.8);
    grinding(s, 0.004, s.vary(0.42, 0.05), 0.9);
  }),
  "trick.hands": fx(400, -14, (s) => holding(s, 0, 0.38, 1)),
  "trick.flip": fx(330, -11, (s) => {
    turning(s, 0, 5, s.vary(0.047, 0.05), 1);
    // Her feet find it again, one and then the other.
    const feet = 0.247;
    for (const [late, k] of [[0, 1], [s.between(0.014, 0.022), 0.75]] as const) {
      ply(s, feet + late, s.vary(265, 0.05), 0.85 * k);
      push(s, feet + late, 150, 95, 0.045, 0.6 * k);
    }
  }),

  // The wheel that never stopped, pushed on by a trick of its kind: a palm slaps the tread, and the bearing sings and runs
  // down a little, its balls ticking by. client/heard.ts asks for it higher each time.
  "wheel.on": fx(620, -17, (s) => {
    knock(s, 0, 1050, 0.55, 0.012);
    push(s, 0, 210, 140, 0.03, 0.4);
    band(s, { at: 0.004, dur: 0.6, freq: [[0, 1500], [0.05, 2150], [0.6, 1750]], q: 13, loud: [[0, 0], [0.03, 1], [0.22, 0.5], [0.6, 0]], shake: { hz: 34, depth: 0.55 } });
    band(s, { at: 0.004, dur: 0.6, freq: [[0, 700], [0.05, 980], [0.6, 800]], q: 6, loud: [[0, 0], [0.03, 0.7], [0.2, 0.32], [0.6, 0]], shake: { hz: 17, depth: 0.7 } });
    for (let i = 0, t = 0.03; t < 0.5; i++, t += 0.024 + i * 0.0028) knock(s, t, 2500, 0.3 * (1 - t / 0.55), 0.004, 1.6);
  }),

  // She rides round all of them on it: the wheel comes up out of the distance, runs past close by over the joints of the
  // ground, and is gone round behind them. client/heard.ts runs it quicker with each round of a turn.
  "wheel.round": fx(1250, -13, (s) => {
    band(s, { at: 0, dur: 1.2, freq: [[0, 620], [0.42, 1180], [0.62, 760], [1.2, 480]], q: 1.6, loud: [[0, 0], [0.2, 0.25], [0.44, 1], [0.62, 0.42], [1.2, 0]] });
    band(s, { at: 0, dur: 1.2, freq: [[0, 2300], [0.42, 3300], [0.6, 2150], [1.2, 1500]], q: 9, loud: [[0, 0], [0.25, 0.22], [0.44, 0.6], [0.66, 0.2], [1.2, 0]], shake: { hz: 41, depth: 0.5 } });
    for (const [t, loud] of [[0.24, 0.3], [0.36, 0.7], [0.45, 1], [0.55, 0.6], [0.69, 0.3]] as const) knock(s, t, 320, loud, 0.02);
  }),

  // ---- The line.
  // A trick goes on it: one note, dry, warmer than it is bright, for it is heard more than anything else here.
  "line.note": fx(430, -15, (s) => {
    s.modal(0, [{ f: NOTE_HZ, decay: 0.36, amp: 1 }, { f: NOTE_HZ * 1.004, decay: 0.3, amp: 0.3 }, { f: NOTE_HZ * 0.5, decay: 0.17, amp: 0.34 }, { f: NOTE_HZ * BAR[1], decay: s.vary(0.085, 0.15), amp: s.vary(0.2, 0.25) }, { f: NOTE_HZ * BAR[2], decay: 0.03, amp: s.vary(0.07, 0.3) }]);
    knock(s, 0, 1150, s.vary(0.32, 0.2), 0.007);
  }),
  // It loses something: the same pipe let sag, and the wood of it creaks.
  "line.fall": fx(420, -16, (s) => {
    for (const [r, k] of [[1, 0.9], [0.5, 0.45]] as const) s.tone({ type: "sine", freq: 293.7 * r, to: 233 * r, at: 0, dur: 0.38, peak: k, attack: 0.004 });
    s.tone({ type: "sine", freq: 293.7 * BAR[1], to: 233 * BAR[1], at: 0, dur: 0.09, peak: 0.16, attack: 0.001 });
    knock(s, 0, 800, 0.4, 0.01);
    chips(s, 0.09, 0.2, 5, [-26, -18], [500, 1200]);
  }, 2),
  // She comes off: the board goes out from under her, she hits the stones, and it clatters away without her.
  "line.bail": fx(1050, -5, (s0) => {
    const s = pressed(room(s0, { long: 0.6, wet: 0.2, bright: 2000 }), 1.9);
    band(s, { at: 0, dur: 0.15, freq: [[0, 1500], [0.15, 640]], q: 1.1, loud: [[0, 0.2], [0.03, 0.9], [0.15, 0]], shake: { hz: 80, depth: 0.7 } });
    const hits = 0.135;
    flesh(s, hits, 1);
    stone(s, hits, 0.95, 118, 42);
    cloth(s, hits, 0.2, 0.7, 800);
    breath(at(s0, 0.8), hits + 0.03, 0.27, 700, 370, 1);
    for (const [t, f, k] of [[0.27, 330, 0.62], [0.36, 410, 0.5], [0.425, 370, 0.38], [0.51, 440, 0.24], [0.56, 420, 0.15]] as const) {
      ply(s, s.vary(t, 0.03), s.vary(f, 0.05), k);
      truck(s, s.vary(t, 0.03) + 0.006, s.vary(720, 0.08), 0.07, 0.24 * k);
    }
    wheels(at(s, 0.5), [[0.5, 0], [0.6, 0.6], [1, 0]]);
  }, 2),

  // ---- The landing. The breath she takes for it; the line gone by again, each trick its note and a tenth of a second of
  // what it was; the way up; and the blow, by the size of its number.
  "land.breath": fx(360, -13, (s) => {
    breath(dark(s, 3400), 0, 0.3, 360, 640, 1);
    cloth(dark(s, 2400), 0.03, 0.2, 0.55, 620);
    push(s, 0.05, 92, 70, 0.12, 0.35);
  }, 2),
  "again.spin": again((s) => whir(s, 0, [0.1], 1)),
  "again.grind": again((s) => {
    truck(s, 0, s.vary(620, 0.05), 0.05, 0.4);
    grinding(s, 0, 0.13, 0.9);
  }),
  "again.hands": again((s) => {
    s.burst({ at: 0, dur: 0.045, type: "lowpass", freq: s.vary(620, 0.08), q: 0.9, attack: 0.0015, peak: 1.6 });
    cloth(dark(s, 3000), 0.008, 0.12, 1.4, 900);
  }),
  "again.flip": again((s) => {
    turning(s, 0, 3, 0.034, 1);
  }),
  "land.rise.1": fx(290, -12, (s) => rising(s, 0.29, 0.2), 1),
  "land.rise.2": fx(400, -10, (s) => rising(s, 0.4, 0.55), 1),
  "land.rise.3": fx(510, -8, (s) => rising(s, 0.51, 1), 1),
  "land.hit.1": fx(520, -7, (s) => landed(s, 0.08, 0.3)),
  "land.hit.2": fx(900, -4, (s) => landed(s, 0.38, 0.65)),
  "land.hit.3": fx(1500, -3.5, (s) => landed(s, 0.68, 1.2), 2),
  "land.hit.4": fx(2500, -2.5, (s) => landed(s, 1, 2.1), 2),

  // ---- A blow of hers that is no landing: the deck's edge into them.
  "her.strike": fx(260, -8, (s0) => {
    const s = pressed(room(s0, { long: 0.22, wet: 0.16, bright: 2200 }), 1.6);
    ply(s, 0, s.vary(400, 0.05), 0.95);
    knock(s, 0, 1800, 1, 0.01);
    flesh(s, 0, 0.55);
    truck(s, 0.003, s.vary(720, 0.04), 0.06, 0.2);
  }),
  // What it meets where they have Block.
  "foe.block": fx(260, -9, (s) => stopped(s, 0.15)),

  // ---- Them. One comes for her, by the size of him.
  "foe.comes.1": fx(250, -9, (s) => comes(s, 0.15)),
  "foe.comes.2": fx(280, -7, (s) => comes(s, 0.45)),
  "foe.comes.3": fx(340, -6, (s) => comes(s, 0.8)),
  "foe.comes.4": fx(400, -4, (s) => comes(s, 1), 2),
  // One that goes on legs of its own is heard at each foot he sets down (client/skin/goes.ts), and not by the two above.
  "foe.step.man": fx(150, -11, (s) => foot(s, 0.3)),
  "foe.step.heavy": fx(420, -6, (s) => foot(s, 1)),
  "foe.step.felt": fx(130, -13, felt),
  // A hoof worn hollow, dry on the stones; and a bare foot or a wet rag, flat.
  "foe.step.hoof": fx(150, -12, (s) => {
    knock(s, 0, 1500, 0.9, 0.008);
    struck(s, { at: 0, f: s.vary(640, 0.05), peak: 0.5, ring: 0.03, modes: DECK, dull: 1 });
    push(s, 0, 170, 90, 0.04, 0.5);
  }),
  "foe.step.wet": fx(190, -13, (s0) => {
    const s = dark(s0, 2200);
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: s.vary(620, 0.1), q: 0.8, attack: 0.003, peak: 1 });
    band(s, { at: 0.02, dur: 0.11, freq: [[0.02, 500], [0.13, 1300]], q: 2, loud: [[0.02, 0], [0.06, 0.6], [0.13, 0]] });
    push(s, 0, 120, 70, 0.05, 0.4);
  }),
  "foe.step.iron": fx(260, -9, plated),
  // One in iron plate is struck: the plate, under the blow's own sound.
  "foe.plate": fx(420, -10, (s0) => {
    const s = pressed(room(s0, { long: 0.4, wet: 0.16, bright: 2600 }), 1.4);
    struck(s, { at: 0, f: s.vary(286, 0.04), peak: 0.8, ring: 0.2, dull: 0.85 });
    knock(s, 0, 1700, 0.8, 0.008);
    struck(s, { at: s.vary(0.07, 0.1), f: s.vary(520, 0.06), peak: 0.26, ring: 0.09, dull: 0.9 });
  }),
  // And the door he wears goes to under him: its old hinge, and then the door.
  "foe.door": fx(900, -8, (s0) => {
    const s = pressed(room(s0, { long: 0.7, wet: 0.2, bright: 1900 }), 1.6);
    grinding(s, 0, 0.24, 0.3, 27);
    struck(s, { at: 0.3, f: s.vary(168, 0.04), peak: 1, ring: 0.26, dull: 1 });
    knock(s, 0.3, 900, 1.2, 0.016);
    push(s, 0.3, 120, 58, 0.12, 0.8);
    struck(s, { at: 0.385, f: s.vary(360, 0.05), peak: 0.26, ring: 0.08, dull: 0.95 });
  }),
  // The Cook's dinner gong: the flat of a cleaver on the lid of a pot, thick and beaten out of true, so that it warbles.
  "foe.gong": fx(1500, -8, (s0) => {
    const s = pressed(room(s0, { long: 1.1, wet: 0.24, bright: 2600 }), 1.5);
    knock(s, 0, 2100, 1, 0.01);
    s.modal(0.002, [[188, 0.95, 0.8], [191.5, 0.9, 0.6], [407, 0.6, 0.6], [633, 0.42, 0.42], [641, 0.36, 0.3], [1012, 0.22, 0.26], [1490, 0.12, 0.2]].map(([f, decay, amp]) => ({ f: s.vary(f!, 0.01), decay: decay!, amp: amp! })));
  }),
  // The same lid out of his hand and off on its rim, and flat on the stones last of all: it settles, quicker and quicker (the shell's cinema/figure/falls.ts `ROLLED`).
  "foe.lid": fx(1300, -9, (s0) => {
    const s = room(s0, { long: 0.7, wet: 0.2, bright: 2800 });
    grinding(s, 0, 0.36, 0.22, 21);
    for (const [t, k] of [[0.38, 1], [0.5, 0.5], [0.585, 0.36], [0.645, 0.25], [0.69, 0.17], [0.722, 0.11], [0.745, 0.07]] as const) {
      struck(s, { at: t, f: s.vary(262, 0.02), peak: k, ring: 0.16, dull: 0.8 });
      knock(s, t, 1300, 0.7 * k, 0.012);
    }
  }),
  // A long thin rod breaks under his hand: dry, all at once, and its far end on the stones after it.
  "foe.rod": fx(620, -9, (s0) => {
    const s = room(s0, { long: 0.6, wet: 0.2, bright: 3600 });
    knock(s, 0.01, 2900, 1.2, 0.006);
    ply(s, 0.012, s.vary(690, 0.04), 1);
    chips(s, 0.014, 0.08, 7, [-20, -12], [2800, 7600]);
    for (const [t, k] of [[0.13, 0.5], [0.2, 0.24], [0.245, 0.12]] as const) struck(s, { at: s.vary(t, 0.05), f: s.vary(1180, 0.04), peak: k, ring: 0.05, dull: 0.7 });
  }),
  // The Magnet is struck, or pulls: everything loose on him rattles, breastplates, helmets and a tram bell, no two of them alike.
  "foe.scrap": fx(620, -11, (s0) => {
    const s = room(s0, { long: 0.35, wet: 0.14, bright: 3400 });
    for (const [t, f, k] of [[0, 430, 0.8], [0.031, 905, 0.5], [0.068, 640, 0.6], [0.112, 1310, 0.34], [0.149, 780, 0.42], [0.203, 1120, 0.26], [0.262, 560, 0.24], [0.338, 1490, 0.13], [0.42, 870, 0.1]] as const) {
      struck(s, { at: s.vary(t, 0.1), f: s.vary(f, 0.05), peak: k, ring: 0.09, dull: 0.8 });
      knock(s, s.vary(t, 0.1), 2600, 0.4 * k, 0.005);
    }
  }),
  // And as he falls it all lets go of him: iron on the stones, the heavy of it first, and a helmet that rolls (the shell's cinema/figure/falls.ts `WRECK`).
  "foe.heap": fx(1150, -8, (s0) => {
    const s = room(s0, { long: 0.6, wet: 0.2, bright: 3000 });
    for (const [t, f, k] of [[0.29, 246, 0.8], [0.312, 392, 0.7], [0.346, 178, 1], [0.392, 610, 0.5], [0.43, 330, 0.5], [0.49, 870, 0.3], [0.56, 520, 0.28], [0.66, 1090, 0.16], [0.76, 742, 0.12]] as const) {
      struck(s, { at: s.vary(t, 0.02), f: s.vary(f, 0.05), peak: k, ring: 0.14, dull: 0.85 });
      push(s, t, 150, 66, 0.07, 0.45 * k);
    }
    chips(s, 0.33, 0.3, 16, [-22, -12], [1800, 6200]);
    grinding(s, 0.7, 0.3, 0.12, 19);
  }, 2),
  // The Gunner goes over, and his gun, longer than he is, comes down across him: its barrel, the breech, and the barrel once more.
  "foe.gun": fx(1000, -10, (s0) => {
    const s = room(s0, { long: 0.5, wet: 0.18, bright: 2800 });
    for (const [t, f, k] of [[0.45, 214, 1], [0.545, 338, 0.5], [0.63, 214, 0.26]] as const) {
      struck(s, { at: t, f: s.vary(f, 0.03), peak: k, ring: 0.24, dull: 0.9 });
      push(s, t, 140, 62, 0.09, 0.7 * k);
      knock(s, t, 1500, 0.8 * k, 0.01);
    }
  }),
  // A shell goes into one of the six slots along his gun: it slides in, and seats.
  "foe.shell": fx(260, -15, (s0) => {
    const s = room(s0, { long: 0.2, wet: 0.1, bright: 3600 });
    band(s, { at: 0, dur: 0.075, freq: [[0, 1500], [0.075, 2500]], q: 3, loud: [[0, 0], [0.05, 0.7], [0.075, 0]] });
    struck(s, { at: 0.08, f: s.vary(720, 0.02), peak: 0.8, ring: 0.05, dull: 0.8 });
    knock(s, 0.08, 1250, 1, 0.012);
    knock(s, 0.112, 2500, 0.5, 0.006);
  }),
  // The two plates of the Crusher's press meet: each as big as a door and as thick as a kerb, so they ring low, and are held shut.
  "foe.press": fx(560, -7, (s0) => {
    const s = pressed(room(s0, { long: 0.6, wet: 0.2, bright: 2600 }), 1.6);
    knock(s, 0, 1600, 1.1, 0.01);
    s.modal(0.001, [[148, 0.24, 0.5], [266, 0.22, 0.9], [431, 0.18, 0.95], [708, 0.13, 0.7], [1140, 0.09, 0.46], [1770, 0.06, 0.28]].map(([f, decay, amp]) => ({ f: s.vary(f!, 0.015), decay: decay!, amp: amp! })));
    push(s, 0, 130, 50, 0.13, 0.5);
    knock(s, 0.028, 900, 0.5, 0.02);
  }, 2),
  // The Tick's skin, drum-tight over what it has drunk: it creaks as it moves.
  "foe.creaks": fx(680, -14, (s0) => {
    const s = room(s0, { long: 0.25, wet: 0.12, bright: 2400 });
    for (const [t, dur, f, k] of [[0, 0.17, 330, 1], [0.21, 0.11, 410, 0.7], [0.35, 0.13, 290, 0.5]] as const)
      band(s, { at: t, dur, freq: [[t, s.vary(f, 0.05)], [t + dur * 0.7, f * 1.5], [t + dur, f * 1.35]], q: 9, loud: [[t, 0], [t + dur * 0.6, 3.2 * k], [t + dur, 0]], shake: { hz: 46, depth: 0.95 } });
  }),
  // A hammer made of two bells drops out of the hand of one who lies there: its shaft, the one bell on the stones and the other after it, both of them lying on what they would ring with (the shell's cinema/figure/falls.ts `CLANGS`).
  "foe.hammer": fx(1300, -10, (s0) => {
    const s = room(s0, { long: 0.7, wet: 0.2, bright: 3000 });
    for (const [t, k] of [[0.425, 0.5], [0.56, 0.2]] as const) ply(s, t, s.vary(236, 0.04), k);
    for (const [t, f, k] of [[0.44, 440, 1], [0.505, 523.3, 0.5], [0.61, 440, 0.18]] as const) {
      knock(s, t, 1700, 0.8 * k, 0.008);
      s.modal(t + 0.001, [[1, 0.34, 0.8], [2.02, 0.26, 0.55], [2.43, 0.2, 0.4], [3.1, 0.14, 0.26], [4.4, 0.09, 0.16]].map(([by, decay, amp]) => ({ f: s.vary(f * by!, 0.008), decay: decay!, amp: k * amp! })));
    }
  }),
  // Many small hard feet, one run of them for a rush.
  "foe.step.many": fx(150, -15, (s) => {
    for (const [t, k] of [[0, 1], [0.021, 0.7], [0.038, 0.85], [0.061, 0.6], [0.079, 0.75], [0.104, 0.45]] as const) knock(s, s.vary(t, 0.12), s.vary(1500, 0.16), 0.7 * k, 0.006);
    s.burst({ at: 0, dur: 0.12, type: "bandpass", freq: s.vary(760, 0.1), q: 0.8, attack: 0.004, peak: 0.5 });
  }),
  // And swings.
  "foe.swing.1": fx(170, -14, (s) => swings(s, 0.15, SWINGS[1])),
  "foe.swing.2": fx(170, -12, (s) => swings(s, 0.45, SWINGS[2])),
  "foe.swing.3": fx(250, -10, (s) => swings(s, 0.8, SWINGS[3])),
  "foe.swing.4": fx(290, -8, (s) => swings(s, 1, SWINGS[4]), 2),
  // A rifle: the bolt, and the shot, which the street gives back.
  "foe.bolt": fx(120, -15, (s) => {
    struck(s, { at: 0, f: 930, peak: 0.5, ring: 0.035, modes: BAR });
    knock(s, 0, 2200, 0.7, 0.006);
    struck(s, { at: 0.045, f: 720, peak: 0.6, ring: 0.05, modes: BAR });
    knock(s, 0.045, 1700, 0.9, 0.008);
  }),
  "foe.shot": fx(900, -5, (s0) => {
    const s = pressed(room(s0, { long: 0.8, wet: 0.3, bright: 2400, near: 0.03 }), 2.6);
    s0.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(1900, 0.06), q: 0.5, attack: 0.0003, peak: 5 });
    s.burst({ at: 0.001, dur: 0.1, type: "lowpass", freq: s.vary(900, 0.06), q: 0.7, attack: 0.001, peak: 1.8 });
    push(s, 0, 160, 48, 0.1, 0.7);
  }),
  // The Pay Wagon's gun: the breech shut on the shell, and then the street jumps.
  "foe.breech": fx(300, -10, (s) => {
    struck(s, { at: 0, f: s.vary(300, 0.03), peak: 0.7, ring: 0.09, dull: 0.9 });
    knock(s, 0, 1300, 1, 0.012);
    push(s, 0, 130, 74, 0.08, 0.7);
    struck(s, { at: 0.085, f: s.vary(226, 0.03), peak: 0.8, ring: 0.13, dull: 1 });
    knock(s, 0.085, 1000, 1.1, 0.014);
  }, 2),
  "foe.cannon": fx(1900, -2, (s0) => {
    const s = pressed(room(s0, { long: 1.5, wet: 0.34, bright: 1500, near: 0.034 }), 2.8);
    s0.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(1300, 0.06), q: 0.5, attack: 0.0004, peak: 4.4 });
    s.burst({ at: 0.001, dur: 0.24, type: "lowpass", freq: s.vary(620, 0.06), q: 0.7, attack: 0.001, peak: 3.4 });
    push(s, 0, 128, 33, 0.24, 1.5);
    s.burst({ at: 0.05, dur: 0.4, type: "lowpass", freq: 260, q: 0.7, attack: 0.03, peak: 0.6 });
    // It throws the whole of him back on his tracks.
    struck(s, { at: 0.11, f: s.vary(172, 0.03), peak: 0.4, ring: 0.3, dull: 0.95 });
    chips(s, 0.12, 0.6, 16, [-24, -14], [600, 2400]);
  }, 2),
  // Fire thrown at her: the valve, the gas catching, and the roar of it.
  "foe.flame": fx(1100, -6, (s0) => {
    const s = pressed(dark(s0, 4200), 1.7);
    struck(s, { at: 0, f: s.vary(640, 0.03), peak: 0.35, ring: 0.04, dull: 1 });
    band(s, { at: 0, dur: 0.09, freq: [[0, 2300], [0.09, 1500]], q: 0.8, loud: [[0, 0], [0.02, 0.7], [0.09, 0.2]] });
    s.burst({ at: 0.07, dur: 0.16, type: "lowpass", freq: s.vary(620, 0.08), q: 0.8, attack: 0.003, peak: 4 });
    push(s, 0.07, 105, 46, 0.22, 0.9);
    band(s, { at: 0.08, dur: 0.9, freq: [[0.08, 420], [0.22, 780], [0.98, 300]], q: 0.6, loud: [[0.08, 0], [0.16, 1.5], [0.46, 1.1], [0.98, 0]], shake: { hz: 23, depth: 0.7 } });
    band(s, { at: 0.08, dur: 0.8, freq: [[0.08, 130], [0.88, 95]], q: 0.8, loud: [[0.08, 0], [0.18, 2.2], [0.88, 0]], shake: { hz: 13, depth: 0.6 } });
  }, 2),
  // Teeth.
  "foe.bite": fx(260, -8, (s0) => {
    const s = pressed(s0, 1.8);
    for (const [t, f] of [[0, 760], [0.016, 930], [0.05, 690]] as const) {
      struck(s, { at: t, f: s.vary(f, 0.06), peak: 0.6, ring: 0.022, modes: DECK, dull: 1.1 });
      knock(s, t, 1700, 0.9, 0.007, 1.4);
    }
    s.grains({ at: 0.05, span: 0.13, count: 12, dur: [0.006, 0.02], freq: [380, 1300], q: 2.6, db: [-12, -3], type: "bandpass" });
    push(s, 0, 130, 60, 0.1, 0.8);
  }),
  // Plates of horn rubbed over each other, faster and faster: a Crawler calls.
  "foe.rattles": fx(620, -10, (s0) => {
    const s = pressed(s0, 1.5);
    for (let i = 0, t = 0; t < 0.46; i++, t += Math.max(0.017, 0.034 - i * 0.0011)) knock(s, s.vary(t, 0.02), s.vary(2300 + 34 * i, 0.08), 0.55 * Math.sin(Math.PI * Math.min(1, (t + 0.06) / 0.5)), 0.007, 1.7);
    s.grains({ at: 0.02, span: 0.42, count: 26, dur: [0.005, 0.014], freq: [1500, 3600], q: 3, db: [-20, -9], type: "bandpass" });
    band(s, { at: 0.02, dur: 0.46, freq: [[0.02, 420], [0.3, 640], [0.48, 520]], q: 2.2, loud: [[0.02, 0], [0.14, 0.5], [0.36, 0.45], [0.48, 0]], shake: { hz: 31, depth: 0.85 } });
  }),
  // It gets through to her; and it does not.
  "her.hurt.1": fx(320, -7, (s) => hurts(s, 0.1)),
  "her.hurt.2": fx(480, -5, (s) => hurts(s, 0.5)),
  "her.hurt.3": fx(760, -2, (s) => hurts(s, 1)),
  "her.block.1": fx(260, -9, (s) => stopped(s, 0.1)),
  "her.block.2": fx(420, -7, (s) => stopped(s, 0.5)),
  "her.block.3": fx(640, -6, (s) => stopped(s, 1)),
  // The one that ends her: she is on the stones, and her board rolls on without her until it does not.
  "her.falls": fx(1900, -5, (s0) => {
    const s = pressed(room(s0, { long: 1.1, wet: 0.26, bright: 1700, near: 0.024 }), 1.9);
    flesh(s, 0, 1);
    stone(s, 0, 0.9, 112, 40);
    cloth(s, 0.01, 0.26, 0.8, 760);
    ply(s, 0.14, s.vary(270, 0.03), 0.6);
    flesh(s, 0.24, 0.42);
    wheels(at(dark(s0, 2400), 0.62), [[0.16, 0], [0.24, 0.9], [0.62, 0.55], [1.05, 0.24], [1.42, 0.05], [1.5, 0]], [0.42, 0.79, 1.24]);
    breath(at(s0, 0.5), 0.5, 0.62, 520, 260, 1);
  }, 2),
  // One goes down, by the size of him: something small, a man, one in plate.
  "foe.falls.1": fx(760, -10, (s) => falls(s, 0.1, 0.25)),
  "foe.falls.2": fx(1000, -8, (s) => falls(s, 0.45, 0.8)),
  "foe.falls.3": fx(1400, -5, (s) => falls(s, 1, 1.3), 2),
  // As good as nothing: what the music goes away under, for as long as heard.ts asks for it.
  "hush": fx(20, -60, (s) => s.burst({ at: 0, dur: 0.012, type: "lowpass", freq: 300, q: 0.7, attack: 0.004 }), 1),
  // The last of them: he goes down alone, and there is nobody left to cover the sound of it.
  "foe.last": fx(2300, -5, (s0) => {
    const s = pressed(room(s0, { long: 1.9, wet: 0.34, bright: 1700, near: 0.03 }), 1.9);
    stone(s, 0.1, 0.5, 118, 58);
    cloth(s, 0.05, 0.3, 0.6, 680);
    const down = 0.31;
    s0.burst({ at: down, dur: 0.024, type: "bandpass", freq: s.vary(900, 0.06), q: 0.7, attack: 0.0005, peak: 2.8 });
    flesh(s, down, 1);
    stone(s, down, 1, 94, 36);
    push(s, down + 0.02, 58, 31, 0.4, 0.5);
    for (const [t, f, k] of [[0.02, 372, 1], [0.12, 455, 0.6], [0.25, 340, 0.42], [0.47, 410, 0.26], [0.54, 398, 0.16]] as const) {
      struck(s, { at: down + t, f: s.vary(f, 0.04), peak: 0.4 * k, ring: 0.14, dull: 1 });
      knock(s, down + t, 1500, 0.55 * k, 0.009);
    }
    chips(s, down + 0.04, 0.5, 12, [-28, -18]);
  }, 2),
  // One runs for it: his boots, further off each time.
  "foe.runs": fx(1050, -13, (s0) => {
    const s = room(s0, { long: 0.5, wet: 0.25, bright: 1400 });
    [0, 0.14, 0.27, 0.41, 0.54].forEach((t, i) => boot(at(dark(s, 2600 * 0.72 ** i), 0.8 ** i), s.vary(t, 0.05), 0.7));
  }, 2),
  // Their turn: a rank of them takes one step, nearer.
  "foes.boots": fx(900, -13, (s0) => {
    const s = room(s0, { long: 0.6, wet: 0.24, bright: 2100, near: 0.02 });
    for (const [t, k] of [[0, 0.8], [0.26, 1]] as const)
      for (let i = 0; i < 4; i++) {
        const late = t + (i === 0 ? 0 : s.between(0.004, 0.026)), heel = k * s.between(0.35, 0.7);
        boot(s, late, heel);
        // Nails on the stone, and the kit on his back.
        knock(s, late, 1150, heel * 1.6, 0.014);
        iron(s, late + 0.012, [930, 1480], 0.05, heel * 0.12);
      }
  }),
  // A boss sets his foot down, and then the other.
  "boss.step": fx(2100, -1, (s0) => {
    const s = pressed(room(s0, { long: 1.5, wet: 0.32, bright: 1300, near: 0.03 }), 2.4);
    for (const [t, k] of [[0, 0.8], [0.68, 1]] as const) {
      s0.burst({ at: t, dur: 0.03, type: "bandpass", freq: s.vary(760, 0.05), q: 0.6, attack: 0.0006, peak: 3.6 * k });
      stone(s, t, k, 96, 34);
      push(s, t + 0.012, 66, 32, 0.34, 0.6 * k);
      struck(s, { at: t + 0.01, f: s.vary(168, 0.03), peak: 0.32 * k, ring: 0.5, dull: 0.95 });
      chips(s, t + 0.05, 0.4, 14, [-24, -14], [600, 2400]);
    }
  }, 1),
  // One on tracks comes in: links over the stones, nearer, and all of it stops at once.
  "boss.rolls": fx(1900, -3, (s0) => {
    const s = pressed(room(s0, { long: 1.2, wet: 0.3, bright: 1500, near: 0.03 }), 2.1), stops = 0.95;
    const near = level(s, [[0, 0.06], [stops - 0.1, 0.4], [stops, 0.42], [stops + 0.05, 0]]);
    near.connect(s.out);
    const on = into(s, near);
    band(on, { at: 0, dur: stops + 0.05, freq: [[0, 82], [stops, 108]], q: 1.1, loud: [[0, 3], [stops + 0.05, 3]], shake: { hz: 17, depth: 0.7 } });
    band(on, { at: 0, dur: stops + 0.05, freq: [[0, 380], [stops, 520]], q: 0.9, loud: [[0, 0.8], [stops + 0.05, 0.9]], shake: { hz: 34, depth: 0.9 } });
    for (let t = 0.02, i = 0; t < stops - 0.03; t += 0.076 + 0.002 * i, i++) {
      struck(on, { at: t, f: s.vary(i % 2 === 0 ? 262 : 318, 0.04), peak: 0.5, ring: 0.05, dull: 0.95 });
      knock(on, t, 1200, 0.7, 0.01);
    }
    s0.burst({ at: stops, dur: 0.03, type: "bandpass", freq: 760, q: 0.6, attack: 0.0006, peak: 3 });
    stone(s, stops, 0.95, 98, 34);
    push(s, stops + 0.01, 64, 32, 0.32, 0.6);
    struck(s, { at: stops, f: s.vary(176, 0.03), peak: 0.4, ring: 0.45, dull: 0.95 });
    chips(s, stops + 0.04, 0.4, 14, [-24, -14], [600, 2400]);
  }, 1),
  // And goes down: he stands a moment, his iron gives, his knees, and the whole of him; the bell is his.
  "boss.falls": fx(3800, 0, (s0) => {
    const s = pressed(room(s0, { long: 2.2, wet: 0.34, bright: 1500, near: 0.03 }), 2.4);
    grinding(at(dark(s, 1500), 0.34), 0.24, 0.8, 1);
    // His two knocks, as he is seen to sink (docs/yard/only-skating/polish.md, Fight 10).
    const gives = 0.7, down = 1.1;
    stone(s, gives, 0.8, 100, 40);
    struck(s, { at: gives, f: s.vary(208, 0.03), peak: 0.36, ring: 0.4, dull: 0.9 });
    knock(s, gives, 900, 1.2, 0.02);
    stone(s, down, 1, 88, 27);
    push(s, down + 0.015, 62, 30, 0.6, 0.75);
    flesh(s, down, 1);
    s0.burst({ at: down, dur: 0.05, type: "bandpass", freq: 820, q: 0.6, attack: 0.0006, peak: 3.4 });
    s.burst({ at: down, dur: 0.2, type: "bandpass", freq: 420, q: 0.8, attack: 0.002, peak: 1.6 });
    for (const [t, f, k] of [[0, 190, 1], [0.09, 262, 0.7], [0.21, 231, 0.5], [0.38, 318, 0.34], [0.6, 287, 0.2]] as const) struck(s, { at: down + t, f: s.vary(f, 0.03), peak: 0.42 * k, ring: 0.55, dull: 0.9 });
    chips(s, down + 0.05, 1.1, 34, [-24, -12], [600, 2600]);
    for (const [r, amp, decay] of [[0.5, 0.3, 2.4], [1, 0.4, 2.1], [1.19, 0.2, 1.6], [1.5, 0.12, 1.3], [2, 0.16, 1.1]] as const) s.tone({ type: "sine", freq: 146.8 * r, at: down + 0.12, dur: decay, peak: 0.55 * amp, attack: 0.03 });
  }, 1),

  // ---- What is put on somebody. A mark on her closes like a shackle; one on them is a dull tap; Grip is tape pulled tight.
  "mark.her": fx(300, -13, (s) => {
    struck(s, { at: 0, f: s.vary(392, 0.02), peak: 0.7, ring: 0.09, dull: 1 });
    knock(s, 0, 1500, 0.8, 0.01);
    struck(s, { at: 0.06, f: s.vary(311, 0.02), peak: 0.6, ring: 0.13, dull: 1.1 });
    knock(s, 0.06, 1100, 0.8, 0.012);
    push(s, 0.06, 128, 70, 0.08, 0.5);
  }),
  // What some of them do to her has a voice of its own: the Provost's whistle, two reeds that do not agree; a hand that
  // shuts on her coat; a rope thrown, and pulled tight; a shovel of sand over the flagstones.
  "mark.whistled": fx(560, -14, (s0) => {
    const s = room(dark(s0, 5200), { long: 0.7, wet: 0.3, bright: 2600, near: 0.02 }), { ctx } = s;
    const g = level(s, [[0, 0], [0.008, 1], [0.05, 0.62], [0.2, 0.9], [0.27, 0]]);
    g.connect(s.out);
    const top = s.vary(1960, 0.015);
    for (const [r, k] of [[1, 0.3], [1.047, 0.26], [2.01, 0.07]] as const) {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.type = "triangle";
      along(o.frequency, [[0, top * r * 0.82], [0.03, top * r], [0.2, top * r * 1.01], [0.27, top * r * 0.86]]);
      v.gain.value = k;
      o.connect(v).connect(g);
      o.start(0);
      o.stop(0.28);
    }
    band(s, { at: 0, dur: 0.24, freq: [[0, 2300], [0.24, 2100]], q: 1.4, loud: [[0, 0], [0.006, 0.9], [0.05, 0.3], [0.24, 0]] });
  }),
  "mark.grabbed": fx(380, -11, (s) => {
    s.burst({ at: 0, dur: 0.06, type: "lowpass", freq: s.vary(760, 0.08), q: 0.8, attack: 0.001, peak: 2 });
    push(s, 0, 150, 72, 0.11, 0.8);
    cloth(s, 0.012, 0.2, 2.2, s.vary(760, 0.08));
    for (const [t, f] of [[0.004, 640], [0.03, 720], [0.052, 590]] as const) struck(s, { at: t, f: s.vary(f, 0.04), peak: 0.16, ring: 0.035, dull: 1.2 });
    band(dark(s, 2200), { at: 0.13, dur: 0.17, freq: [[0.13, 420], [0.3, 640]], q: 3.4, loud: [[0.13, 0], [0.22, 1.5], [0.3, 0]], shake: { hz: 58, depth: 0.95 } });
  }),
  "mark.roped": fx(460, -11, (s0) => {
    const s = dark(s0, 4200);
    band(s, { at: 0, dur: 0.13, freq: [[0, 420], [0.1, 1500], [0.13, 900]], q: 1.8, loud: [[0, 0], [0.095, 2.2], [0.13, 0]] });
    s.burst({ at: 0.12, dur: 0.05, type: "bandpass", freq: s.vary(880, 0.06), q: 0.9, attack: 0.0008, peak: 2.4 });
    push(s, 0.12, 170, 78, 0.1, 0.85);
    // Hemp under a load: it gives in small jerks, each a little higher.
    for (let i = 0; i < 7; i++) struck(s, { at: 0.17 + i * s.between(0.026, 0.034), f: s.vary(300 + 34 * i, 0.03), peak: 0.34 * 0.86 ** i, ring: 0.024, modes: DECK, dull: 1.1 });
  }),
  "mark.sanded": fx(620, -12, (s0) => {
    const s = dark(s0, 5200);
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(620, 0.08), q: 0.8, attack: 0.0015, peak: 1.7 });
    push(s, 0, 128, 74, 0.08, 0.6);
    band(s, { at: 0.004, dur: 0.5, freq: [[0.004, 2500], [0.12, 1700], [0.5, 900]], q: 0.7, loud: [[0.004, 0], [0.05, 1.7], [0.18, 0.8], [0.5, 0]], shake: { hz: 55, depth: 0.6 } });
    chips(s, 0.05, 0.42, 34, [-18, -7], [900, 3600]);
  }),
  // The Gatehouse Clock's bell, struck: the iron on it, and D with its hum under it, as the track has it.
  "clock.strikes": fx(3400, -3, (s0) => {
    const s = room(s0, { long: 2.2, wet: 0.32, bright: 2400, near: 0.02 });
    knock(s, 0, 1500, 1, 0.012);
    struck(s, { at: 0, f: s.vary(330, 0.02), peak: 0.5, ring: 0.2, dull: 0.8 });
    push(s, 0, 110, 58, 0.18, 0.8);
    s.modal(0, [{ f: 73.4, decay: 2.8, amp: 0.7 }, { f: 146.8, decay: 2.4, amp: 1 }, { f: 174.7, decay: 1.7, amp: 0.55 }, { f: 220, decay: 1.4, amp: 0.3 }, { f: 293.7, decay: 1.2, amp: 0.5 }, { f: 392, decay: 0.7, amp: 0.2 }, { f: 587.3, decay: 0.45, amp: 0.2 }]);
  }, 1),
  "mark.foe": fx(200, -16, (s) => {
    ply(s, 0, s.vary(330, 0.05), 0.7);
    push(s, 0, 140, 84, 0.06, 0.5);
  }),
  "mark.grip": fx(240, -15, (s) => {
    band(dark(s, 3000), { at: 0, dur: 0.15, freq: [[0, 700], [0.15, 1250]], q: 2.4, loud: [[0, 0], [0.09, 1.6], [0.15, 0]], shake: { hz: 95, depth: 0.95 } });
    s.burst({ at: 0.13, dur: 0.045, type: "lowpass", freq: 700, q: 0.9, attack: 0.001, peak: 1.1 });
    push(s, 0.13, 170, 110, 0.04, 0.5);
  }),
  // Block put up: the board stood on its edge between her and them.
  "block.up": fx(230, -12, (s) => {
    ply(s, 0, s.vary(245, 0.04), 0.8);
    truck(s, 0.012, s.vary(520, 0.04), 0.07, 0.3);
    stone(s, 0, 0.45, 140, 78);
  }),
  // The hard block in Her Highness's shoe, on a stage's boards: small, dry and exactly on time.
  "her.toe": fx(110, -15, (s) => {
    ply(s, 0, s.vary(620, 0.02), 0.7);
    knock(s, 0, 1450, 0.9, 0.009, 1.4);
  }),
  // She gets her breath back.
  "her.breath": fx(620, -15, (s) => {
    breath(dark(s, 2600), 0, 0.3, 350, 540, 1);
    breath(dark(s, 2000), 0.3, 0.3, 480, 330, 0.7);
  }, 2),

  // ---- How it ends. The street is hers: the pipe's D and A left to ring, and the wheels going on.
  "fight.won": fx(1900, -10, (s0) => {
    const s = room(s0, { long: 1.3, wet: 0.3, bright: 2200 });
    for (const [t, f, k] of [[0, 146.8, 0.6], [0, 293.7, 0.8], [0.13, 440, 0.55], [0.26, 587.3, 0.4]] as const) s.modal(t, [{ f, decay: 1.3, amp: k }, { f: f * 1.003, decay: 1, amp: 0.3 * k }, { f: f * BAR[1], decay: 0.14, amp: 0.14 * k }]);
    knock(s, 0, 1100, 0.3, 0.008);
    wheels(at(s, 0.16), [[0.2, 0], [0.5, 1], [1.8, 0]], [0.62, 1.05]);
  }, 1),
  // The whole run is: the same, and every bell in the city with it.
  "run.won": fx(3600, -5, (s0) => {
    const s = room(s0, { long: 2.4, wet: 0.36, bright: 2400, near: 0.03 });
    for (const [t, f, k] of [[0, 73.4, 0.6], [0, 146.8, 0.8], [0.16, 220, 0.6], [0.32, 293.7, 0.7], [0.48, 370, 0.5], [0.64, 440, 0.5], [0.9, 587.3, 0.5]] as const)
      s.modal(t, [{ f, decay: 2.4, amp: k }, { f: f * 1.19, decay: 1.1, amp: 0.12 * k }, { f: f * 2, decay: 1.4, amp: 0.3 * k }, { f: f * 2.74, decay: 0.5, amp: 0.16 * k }]);
    stone(s, 0, 0.7);
  }, 1),
  // She goes down and stays down. The board rolls off by itself, and stops.
  "run.lost": fx(2900, -5, (s0) => {
    const s = pressed(room(s0, { long: 1.2, wet: 0.28, bright: 1300, near: 0.02 }), 1.8);
    stone(s, 0, 0.6, 110, 50);
    flesh(s, 0.2, 1);
    stone(s, 0.2, 1, 100, 34);
    push(s, 0.21, 60, 28, 0.5, 0.8);
    wheels(at(s, 0.42), [[0.3, 0], [0.5, 1], [1.2, 0.6], [2.5, 0]], [0.55, 0.86, 1.28, 1.85]);
    ply(at(s, 0.4), 2.42, 300, 0.7);
  }, 1),

  // ---- Paper, coin and tools.
  "card.draw": fx(130, -16, (s) => {
    paper(s, 0, 0.09, 1900, 900, 1);
    knock(s, 0.004, 1500, 0.25, 0.005);
  }),
  "card.play": fx(120, -12, (s) => {
    knock(s, 0, 1650, 0.8, 0.008);
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(620, 0.08), q: 1.1, attack: 0.0008, peak: 0.9 });
    push(s, 0, 170, 120, 0.035, 0.4);
  }),
  // One picked up out of the hand, and put back in it.
  // One coin told out, among others that each go a step higher.
  "coin.tick": fx(110, -15, (s) => coin(s, 0, 1)),
  // A card turned to its face.
  "card.flip": fx(90, -17, (s) => {
    paper(s, 0, 0.05, 1500, 2300, 0.8);
    s.burst({ at: 0.03, dur: 0.018, type: "bandpass", freq: s.vary(1150, 0.07), q: 1, attack: 0.0008, peak: 0.9 });
  }),
  // A point of it lost: the wheel drags and stands.
  "energy.gone": fx(200, -18, (s) => {
    for (const [t, f, k] of [[0, 860, 1], [0.075, 610, 0.75]] as const) {
      struck(s, { at: t, f: s.vary(f, 0.02), peak: 0.7 * k, ring: 0.035, modes: BAR, dull: 1.7 });
      knock(s, t, 1200, 0.4 * k, 0.007, 1.2);
    }
    band(dark(s, 1500), { at: 0.02, dur: 0.14, freq: [[0.02, 620], [0.16, 260]], q: 2.2, loud: [[0.02, 0], [0.05, 0.9], [0.16, 0]], shake: { hz: 48, depth: 0.9 } });
  }, 2),
  // Her breath is back: a wheel flicked, one click of its bearing for each point.
  "energy.back": fx(90, -21, (s) => {
    struck(s, { at: 0, f: s.vary(1180, 0.01), peak: 0.7, ring: 0.03, modes: BAR, dull: 1.3 });
    knock(s, 0, 1900, 0.6, 0.006, 1.4);
    push(s, 0, 260, 190, 0.02, 0.3);
  }),
  // A fingertip comes to a card.
  "card.over": fx(45, -28, (s) => {
    s.burst({ at: 0, dur: 0.022, type: "bandpass", freq: s.vary(1350, 0.1), q: 0.9, attack: 0.002, peak: 0.8 });
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: s.vary(420, 0.1), q: 0.8, attack: 0.002, peak: 0.5 });
  }),
  "card.lift": fx(110, -21, (s) => {
    paper(s, 0, 0.075, 1000, 2100, 0.8);
    s.burst({ at: 0, dur: 0.018, type: "bandpass", freq: s.vary(760, 0.08), q: 1, attack: 0.001, peak: 0.5 });
  }),
  "card.back": fx(130, -22, (s) => {
    paper(s, 0, 0.08, 1700, 800, 0.8);
    s.burst({ at: 0.07, dur: 0.02, type: "lowpass", freq: s.vary(780, 0.08), q: 0.8, attack: 0.001, peak: 0.6 });
  }),
  "card.slide": fx(170, -20, (s) => paper(s, 0, 0.14, 800, 1300, 1)),
  "cards.shuffle": fx(420, -17, (s) => {
    s.grains({ at: 0, span: 0.3, count: 17, dur: [0.006, 0.014], freq: [1100, 2100], q: 1.3, db: [-9, -2], accel: 0.8 });
    paper(s, 0.29, 0.1, 1300, 700, 0.8);
  }, 2),
  // A control pressed: a thumb on wood; and one that will not go down.
  "ui.press": fx(70, -22, (s) => {
    s.burst({ at: 0, dur: 0.016, type: "bandpass", freq: s.vary(980, 0.05), q: 1.1, attack: 0.0008, peak: 1 });
    struck(s, { at: 0, f: s.vary(420, 0.03), peak: 0.4, ring: 0.022, modes: DECK, dull: 1.3 });
  }),
  // Not to be had: it rolls off, the wheels lock and drag over the stones, and the tail knocks down again (client/sheet.ts `yard-refused`).
  "ui.no": fx(270, -19, (s) => {
    wheels(s, [[0, 0], [0.012, 0.7], [0.055, 0.8], [0.066, 0]]);
    s.burst({ at: 0.06, dur: 0.02, type: "bandpass", freq: s.vary(1500, 0.05), q: 1.1, attack: 0.0008, peak: 1.1 });
    band(s, { at: 0.06, dur: 0.145, freq: [[0.06, s.vary(1180, 0.05)], [0.205, 690]], q: 5, loud: [[0.06, 0], [0.068, 2], [0.15, 1.3], [0.205, 0]] });
    band(s, { at: 0.06, dur: 0.145, freq: [[0.06, 420], [0.205, 260]], q: 1.4, loud: [[0.06, 0], [0.07, 1], [0.205, 0]] });
    // They catch as they drag, slower and slower.
    for (const [t, k] of [[0.082, 0.7], [0.102, 0.62], [0.127, 0.5], [0.158, 0.4]] as const) s.burst({ at: t, dur: 0.012, type: "bandpass", freq: s.vary(960, 0.1), q: 1.2, attack: 0.0008, peak: k });
    ply(s, 0.205, s.vary(330, 0.04), 0.55);
    push(s, 0.205, 150, 105, 0.05, 0.4);
  }, 2),
  // A page of the zine goes over.
  "page.turn": fx(330, -18, (s) => {
    paper(s, 0, 0.19, 700, 1700, 0.9);
    paper(s, 0.15, 0.13, 1500, 600, 0.7);
    s.burst({ at: 0.24, dur: 0.03, type: "lowpass", freq: 800, q: 0.7, attack: 0.002, peak: 0.6 });
  }),
  // A card goes in her pocket with the rest: slapped square, and the elastic round them.
  "card.taken": fx(240, -13, (s) => {
    paper(s, 0, 0.07, 1500, 900, 0.8);
    s.burst({ at: 0.06, dur: 0.035, type: "lowpass", freq: s.vary(1500, 0.06), q: 0.8, attack: 0.0008, peak: 1.3 });
    push(s, 0.06, 165, 105, 0.06, 0.8);
    s.tone({ type: "triangle", freq: s.vary(236, 0.03), to: 196, at: 0.105, dur: 0.07, peak: 0.24, attack: 0.001 });
  }),
  // One gone from the deck: torn across.
  "card.gone": fx(300, -15, (s) => {
    band(dark(s, 4200), { at: 0, dur: 0.24, freq: [[0, 950], [0.24, 2100]], q: 0.9, loud: [[0, 0], [0.03, 0.8], [0.2, 1.1], [0.24, 0]], shake: { hz: 85, depth: 0.95 } });
  }, 2),
  // One made better: two strokes of the file, and a knock to try it.
  "card.fixed": fx(480, -14, (s) => {
    for (const t of [0, 0.16]) band(dark(s, 3800), { at: t, dur: 0.13, freq: [[t, 900], [t + 0.13, 1700]], q: 1.4, loud: [[t, 0], [t + 0.08, 1], [t + 0.13, 0]], shake: { hz: 120, depth: 0.8 } });
    ply(s, 0.34, s.vary(480, 0.03), 0.8);
    push(s, 0.34, 170, 110, 0.05, 0.5);
  }, 2),
  // A part bolted on: the ratchet, and the nut home.
  // A god lets a debt of hers go: the link gives, the chain runs off her onto the stones, and it is quiet a moment.
  "debt.goes": fx(2000, -7, (s0) => {
    const s = room(s0, { long: 1.3, wet: 0.3, bright: 2200, near: 0.026 });
    knock(s, 0, 1700, 1.8, 0.012);
    struck(s, { at: 0, f: s.vary(410, 0.02), peak: 0.8, ring: 0.2, dull: 0.9 });
    push(s, 0, 150, 66, 0.12, 0.8);
    for (let i = 0; i < 13; i++) {
      const t = 0.09 + 0.62 * (i / 12) ** 0.8 + s.between(-0.008, 0.008), k = i === 12 ? 0.75 : 0.2 + 0.18 * Math.sin((Math.PI * i) / 12);
      struck(s, { at: t, f: s.vary(520 + 130 * ((i * 5) % 4), 0.05), peak: k * 0.8, ring: 0.05, dull: 1 });
      if (i % 3 === 0 || i === 12) stone(s, t, 0.2 + k * 0.3, 150, 80);
    }
    for (const [r, amp, decay] of [[1, 0.3, 1.5], [1.5, 0.2, 1.3], [2, 0.12, 1.1]] as const) s.tone({ type: "sine", freq: 196 * r, at: 0.1, dur: decay, peak: amp, attack: 0.12 });
  }, 1),
  "part.on": fx(560, -10, (s) => {
    for (let i = 0; i < 5; i++) {
      const t = i * 0.047;
      struck(s, { at: t, f: s.vary(980, 0.03), peak: 0.32, ring: 0.02, modes: BAR });
      knock(s, t, 2100, 0.4, 0.005);
    }
    const home = 0.285;
    struck(s, { at: home, f: 372, peak: 0.7, ring: 0.17, dull: 0.9 });
    knock(s, home, 1300, 0.9, 0.012);
    ply(s, home, 300, 0.5);
    push(s, home, 150, 78, 0.09, 0.7);
  }, 2),
  // Coin told into a palm: a few, and a purse.
  "coin.few": fx(260, -15, (s) => {
    for (const [t, k] of [[0, 1], [s.between(0.05, 0.07), 0.8], [s.between(0.11, 0.14), 0.6]] as const) coin(s, t, k);
  }),
  "coin.many": fx(520, -13, (s) => {
    for (let i = 0; i < 9; i++) coin(s, 0.34 * (i / 8) ** 1.15 + (i === 0 ? 0 : s.between(0, 0.014)), 1 - 0.06 * i);
    s.burst({ at: 0.33, dur: 0.06, type: "lowpass", freq: 900, q: 0.8, attack: 0.003, peak: 0.8 });
    push(s, 0.33, 150, 95, 0.05, 0.5);
  }),
  "coin.spent": fx(220, -15, (s) => {
    s.burst({ at: 0, dur: 0.04, type: "lowpass", freq: 850, q: 0.8, attack: 0.001, peak: 0.9 });
    coin(s, 0.012, 0.7);
    coin(s, s.between(0.05, 0.065), 0.45);
  }),

  // ---- Wheels and her three boards, and whoever comes for a debt.
  // Her cart rolls in, and the three come off it one after the other, each a little smaller.
  "boards.off": fx(1500, -8, (s) => {
    wheels(at(s, 0.9), [[0, 0.1], [0.12, 1], [0.46, 0.6], [0.64, 0]], [0.09, 0.2, 0.36]);
    OFF_AT.forEach((t, i) => {
      ply(s, t, 300 + 55 * i, 1);
      stone(s, t, 0.5, 140, 72);
      // Its wheels, a moment behind the deck.
      truck(s, t + 0.041, 690 + 60 * i, 0.09, 0.5);
      ply(s, t + 0.041, 380 + 55 * i, 0.5);
    });
  }, 1),
  // The one she took, dropped on the ground: back wheels and then front, a foot on it, and away.
  "boards.dropped": fx(1700, -6, (s0) => {
    const s = room(s0, { long: 0.5, wet: 0.2, bright: 2000 });
    wheelsDown(s, 0, 1.1, 0.062);
    chips(s, 0.07, 0.14, 7, [-24, -15]);
    ply(s, 0.3, 280, 0.45);
    wheels(s, [[0.3, 0], [0.5, 1], [0.95, 0.7], [1.65, 0]], [0.56, 0.83, 1.17]);
  }, 1),
  // Whoever a god sends for what she owes (client/sounds.ts `debtSound`), heard before he stands there.
  // The Carver's: a toothed sword dragged along the stones behind him, tooth by tooth, and set down.
  "daemon.skinner": fx(1500, -6, (s0) => {
    const s = pressed(room(s0, { long: 0.7, wet: 0.22, bright: 3000 }), 1.5);
    grinding(s, 0, 0.78, 0.3, 17);
    for (let i = 0; i < 13; i++) knock(s, s.vary(0.03 + 0.056 * i, 0.12), s.vary(2300, 0.14), 0.3 + 0.04 * i, 0.006);
    struck(s, { at: 0.84, f: s.vary(318, 0.02), peak: 0.9, ring: 0.3, modes: BAR, dull: 0.8 });
    stone(s, 0.84, 0.6, 128, 54);
  }, 1),
  // The Scab's: a cracked handbell with no ring left in it, twice, and the flies that come along.
  "daemon.weeper": fx(1700, -7, (s0) => {
    const s = room(s0, { long: 0.8, wet: 0.26, bright: 1700 });
    for (const [t, k] of [[0.02, 1], [0.62, 0.8]] as const) {
      knock(s, t, 900, 0.7 * k, 0.014);
      s.modal(t, [[233, 0.5, 0.8], [247, 0.34, 0.66], [512, 0.22, 0.42], [655, 0.12, 0.3], [701, 0.1, 0.26]].map(([f, decay, amp]) => ({ f: s.vary(f!, 0.01), decay: decay!, amp: amp! * k })));
      // The crack: its two lips rattle against each other.
      for (let i = 0; i < 5; i++) knock(s, s.vary(t + 0.03 + 0.024 * i, 0.1), 1900, 0.3 * k * 0.75 ** i, 0.005);
    }
    // Three flies, each at its own pitch, nearer and past.
    for (const [hz, from, dur, k] of [[196, 0.1, 1.2, 0.2], [221, 0.34, 1.1, 0.16], [172, 0.55, 1.05, 0.14]] as const)
      band(s, { at: from, dur, freq: [[from, hz * 3], [from + dur * 0.5, hz * 3.4], [from + dur, hz * 2.8]], q: 9, loud: [[from, 0], [from + dur * 0.45, k * 9], [from + dur, 0]], shake: { hz, depth: 0.9 } });
  }, 1),
  // The Kick's: small hooves count in, one, two, three, four, each a little nearer, and the claw shuts.
  "daemon.heel": fx(1250, -8, (s0) => {
    const s = room(s0, { long: 0.5, wet: 0.2, bright: 4200 });
    [0, 0.21, 0.42, 0.63].forEach((t, i) => {
      const k = 0.55 + 0.15 * i;
      knock(s, t, s.vary(2600, 0.03), 0.9 * k, 0.006);
      struck(s, { at: t, f: s.vary(i === 3 ? 960 : 860, 0.015), peak: 0.5 * k, ring: 0.035, modes: BAR, dull: 1 });
      knock(s, t + 0.034, 1700, 0.34 * k, 0.005);
    });
    struck(s, { at: 0.88, f: 540, peak: 0.8, ring: 0.05, modes: DECK, dull: 0.8 });
    knock(s, 0.88, 1500, 1.2, 0.01);
  }, 1),
  // The Catch's: far too many hands go through paper and small change at once, and something is slapped down on a table.
  "daemon.two_for_one": fx(1200, -8, (s0) => {
    const s = room(s0, { long: 0.4, wet: 0.16, bright: 3600 });
    for (const [t, dur, a, b, k] of [[0, 0.16, 1500, 3400, 0.5], [0.11, 0.14, 3100, 1700, 0.45], [0.23, 0.2, 1300, 3800, 0.6], [0.4, 0.12, 3600, 2000, 0.45]] as const) paper(s, t, dur, a, b, k);
    for (const [t, k] of [[0.07, 0.5], [0.19, 0.4], [0.33, 0.6], [0.37, 0.35], [0.52, 0.45]] as const) coin(s, s.vary(t, 0.08), k);
    for (const [t, k] of [[0.02, 0.5], [0.16, 0.4], [0.3, 0.5], [0.46, 0.45]] as const) s.burst({ at: s.vary(t, 0.1), dur: 0.03, type: "lowpass", freq: 700, q: 0.8, attack: 0.002, peak: k });
    ply(s, 0.68, 250, 0.9);
    push(s, 0.68, 150, 80, 0.06, 0.6);
  }, 1),

  // ---- What a god hangs over a fight. The axe: its chain runs through a ring, and the blade is in the wood. The blow is .42 s in (client/mark-hangs.tsx `MARK_COMES`).
  "mark.axe": fx(1500, -6, (s0) => {
    const s = pressed(room(s0, { long: 0.6, wet: 0.2, bright: 2600 }), 1.4);
    for (let i = 0; i < 9; i++) struck(s, { at: 0.02 + 0.3 * (i / 9) ** 0.8, f: s.vary(1150, 0.16), peak: 0.16 + 0.02 * i, ring: 0.03, modes: BAR, dull: 1 });
    push(s, 0.4, 150, 46, 0.14, 1);
    knock(s, 0.42, 900, 1.5, 0.016);
    struck(s, { at: 0.42, f: s.vary(212, 0.02), peak: 1, ring: 0.34, modes: BAR, dull: 0.9 });
    stone(s, 0.43, 0.6, 104, 48);
  }, 1),
  // The whip: drawn through the air, and the crack .3 s in.
  "mark.whip": fx(900, -7, (s0) => {
    const s = room(s0, { long: 0.5, wet: 0.24, bright: 5200 });
    band(s, { at: 0, dur: 0.3, freq: [[0, 420], [0.22, 1500], [0.3, 3600]], q: 1.6, loud: [[0, 0], [0.16, 0.18], [0.29, 0.7], [0.3, 0]] });
    s.burst({ at: 0.3, dur: 0.014, type: "highpass", freq: 1800, q: 0.7, attack: 0.0006, peak: 2.2 });
    knock(s, 0.3, 2600, 1.6, 0.006);
    push(s, 0.302, 260, 110, 0.03, 0.6);
  }, 1),
  // The long hand closes on a card, or lets it go: dry skin on paper.
  "mark.hand": fx(420, -12, (s0) => {
    const s = dark(s0, 3800);
    paper(s, 0.01, 0.11, 1500, 800, 0.7);
    for (let i = 0; i < 4; i++) knock(s, s.vary(0.07 + 0.022 * i, 0.15), s.vary(1300, 0.1), 0.5 - 0.06 * i, 0.007);
    push(s, 0.12, 140, 80, 0.05, 0.4);
  }),

  // ---- Something heavy comes to rest on the stones. The cue table asks for it lower and higher (beats.tsx).
  "case.floor": fx(760, -5, (s0) => {
    const s = pressed(room(s0, { long: 0.6, wet: 0.24, bright: 1500 }), 1.9);
    stone(s, 0, 1, 118, 42);
    s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: s.vary(560, 0.06), q: 0.9, attack: 0.001, peak: 1 });
    struck(s, { at: 0.004, f: s.vary(262, 0.03), peak: 0.34, ring: 0.22, dull: 1 });
    chips(s, 0.04, 0.25, 9, [-24, -14]);
  }, 2),
} as const satisfies Readonly<Record<string, Patch>>;

export type SkateSound = keyof typeof PATCHES;

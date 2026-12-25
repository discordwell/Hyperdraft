// The player's own hand on the page, between fights and in them: gloves, leather, wood, a card on a plank, small iron. Each
// is a seeded patch as the others are (patches.ts), and client/touch.ts says which is heard when.
//
// They are felt more than heard: 10 to 16 dB under a common blow, dry, and over before the thing they answer has moved. So
// what is told of a thing is in its first few milliseconds, between 400 and 4000 Hz, where a phone's speaker plays; there is
// a little weight under it for better ones. Only the start of the run is large.
//
// All but a few (`LARGE`) play on the shell's bus for a page's own sounds, which stands 10 dB under the fight's.

import type { Patch } from "../../../packages/shell/src/audio/patches.ts";
import { fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { BAR, along, iron, knock, push, struck, wavering } from "./patches.ts";

/** The modes of a small hollow thing of wood: a peg in its hole, a counter's top. They belong to no chord and die at once. */
const WOOD = [1, 2.21, 3.74] as const;

/**
 * What is drawn on it is pressed flat before it leaves, `hard` times over. A take is levelled by its peak, and a breath of
 * noise has its peak by chance: of two takes alike the one with a spike in it came out 3.6 dB softer (measured 2026-12-23).
 * Pressed, every take has the same peak, and so the same loudness.
 */
function evened(s: Synth, hard: number): Synth {
  const into = s.ctx.createGain();
  into.gain.value = hard / 4;
  const press = s.ctx.createWaveShaper();
  press.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh(((i - 1024) / 1024) * 4));
  into.connect(press).connect(s.out);
  return Object.create(s, { out: { value: into } }) as Synth;
}

/** Leather on something: a soft dull touch with no ring. */
const leather = (s: Synth, at: number, peak: number, freq = 900): void => s.burst({ at, dur: 0.02, type: "bandpass", freq: s.vary(freq, 0.1), q: 0.6, attack: 0.0012, peak });
/** A stiff card's edge let go of by a thumb. */
const flick = (s: Synth, at: number, peak: number, freq = 2700): void => s.burst({ at, dur: 0.012, type: "bandpass", freq: s.vary(freq, 0.08), q: 1, attack: 0.0006, peak });
/** Paper moving: a band of noise that goes from one pitch to another. */
const paper = (s: Synth, at: number, dur: number, from: number, to: number, peak: number, attack = dur * 0.3): void => s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.07), to: s.vary(to, 0.07), q: 0.9, attack, peak });

export const HAND = {
  // The pointer comes to a thing: a fingertip on wood.
  "hand.over": fx(45, -17.5, (s) => {
    const flat = evened(s, 5);
    leather(flat, 0, 0.7, 1500);
    struck(flat, { at: 0, f: 820, peak: 0.3, ring: 0.016, modes: WOOD, dull: 1.3 });
  }),
  // Pressed: a gloved thumb on a wooden key, which goes down onto its bed.
  "hand.press": fx(90, -1.5, (s) => {
    leather(s, 0, 0.6);
    struck(s, { at: 0, f: 590, peak: 0.5, ring: 0.024, modes: WOOD, dull: 1.1 });
    const bed = s.between(0.02, 0.026);
    knock(s, bed, 1900, 0.42, 0.007);
    struck(s, { at: bed, f: 470, peak: 0.62, ring: 0.034, modes: WOOD, dull: 1 });
    push(s, bed, 190, 120, 0.035, 0.35);
  }),
  // Pressed, and the page goes on: a small iron latch lifted and let drop.
  "hand.latch": fx(120, -0.5, (s) => {
    knock(s, 0, 2300, 0.32, 0.006);
    struck(s, { at: 0, f: 1180, peak: 0.24, ring: 0.022, modes: BAR });
    const drop = s.between(0.034, 0.042);
    knock(s, drop, 1600, 0.62, 0.009);
    struck(s, { at: drop, f: 710, peak: 0.55, ring: 0.045, modes: BAR, dull: 0.9 });
    struck(s, { at: drop, f: 420, peak: 0.45, ring: 0.03, modes: WOOD });
    push(s, drop, 180, 112, 0.045, 0.4);
  }),

  // A card of the hand picked up off the plank: its edge leaves the wood under the thumb and it is in the air. It is heard
  // more often than any other: soft, and nothing in it is bright.
  "hand.lift": fx(105, -8, (s) => {
    const flat = evened(s, 5);
    flick(flat, 0, 0.5, 1500);
    paper(flat, 0.004, 0.062, 700, 1500, 0.5);
  }),
  // Put back: flat on the wood, among the others.
  "hand.back": fx(110, -2, (s) => {
    paper(s, 0, 0.026, 2300, 1500, 0.34, 0.004);
    const flat = s.between(0.018, 0.024);
    flick(s, flat, 0.5, 1900);
    struck(s, { at: flat, f: 430, peak: 0.6, ring: 0.026, modes: WOOD, dull: 1.2 });
    push(s, flat, 170, 110, 0.035, 0.35);
  }),
  // It will not go: a knuckle on a barred door, twice, and nothing gives. The knuckle is told by its middle, which a phone
  // plays; the door under it is for better speakers.
  "hand.no": fx(120, 0, (s) => {
    for (const [at, k] of [[0, 1], [s.between(0.056, 0.064), 0.55]] as const) {
      struck(s, { at, f: 262, peak: 0.42 * k, ring: 0.034, modes: [1, 1.93], dull: 0.9 });
      struck(s, { at, f: 880, peak: 0.55 * k, ring: 0.026, modes: [1, 1.62, 2.3], dull: 0.8 });
      s.burst({ at, dur: 0.018, type: "lowpass", freq: 1100, q: 0.7, attack: 0.0008, peak: 0.4 * k });
      knock(s, at, 1500, 0.6 * k, 0.009);
    }
  }),

  // A book of cards or a page of settings taken down and opened: its cover, its leaves, the cover on the table. It is shut
  // with the same, lower.
  "hand.book": fx(210, -0.5, (s) => {
    leather(s, 0, 0.55, 1200);
    paper(s, 0.002, 0.09, 800, 1900, 0.42);
    s.grains({ at: 0.03, span: 0.075, count: 5, dur: [0.004, 0.009], freq: [1900, 3300], q: 1.6, db: [-13, -8] });
    const down = s.between(0.112, 0.124);
    leather(s, down, 0.6, 700);
    struck(s, { at: down, f: 340, peak: 0.5, ring: 0.03, modes: WOOD, dull: 1.2 });
  }),
  // The next picture of the story comes as a boxcar's door does (client/leaf.ts): leaned on until it gives, then run along its
  // rail on two iron rollers, faster and faster.
  "hand.slide": fx(390, -17.5, (o) => {
    const s = evened(o, 2);
    const long = 0.36;
    struck(s, { at: 0, f: 236, peak: 0.55, ring: 0.05, modes: WOOD, dull: 0.9 });
    knock(s, 0, 1250, 0.4, 0.012);
    const runs = s.ctx.createGain();
    along(runs.gain, [[0, 0], [0.07, 0.35], [0.22, 0.8], [long - 0.02, 1], [long, 0]]);
    s.chain(runs, s.filter("lowpass", 1500, 0.6, { to: 2300, at: 0, until: long }));
    for (const { freq, to, q, level, hz } of [
      { freq: 260, to: 460, q: 1.1, level: 0.9, hz: 24 },
      { freq: 900, to: 1500, q: 1.6, level: 0.42, hz: 38 },
    ])
      s.noise(0, long).connect(s.filter("bandpass", s.vary(freq, 0.05), q, { to, at: 0, until: long })).connect(wavering(s, 0, long, level, hz, 0.8)).connect(runs);
    // A flat on one of the rollers comes round, sooner each time.
    let at = s.between(0.05, 0.062);
    for (const gap of [0.088, 0.066, 0.052, 0.042, 0.035]) {
      const k = 0.4 + at * 1.6;
      knock(s, at, 1600, 0.7 * k, 0.008);
      struck(s, { at, f: s.vary(430, 0.05), peak: 0.8 * k, ring: 0.03, modes: BAR, dull: 1 });
      push(s, at, 150, 104, 0.035, 0.6 * k);
      at += s.vary(gap, 0.06);
    }
  }, 2),
  // And it is home: planks and iron against the post, back off it by a finger, and still; its hasp swings on.
  "hand.home": fx(420, -12.5, (o) => {
    const s = evened(o, 1.6);
    push(s, 0, 138, 58, 0.15, 0.8);
    struck(s, { at: 0, f: 206, peak: 0.95, ring: 0.075, modes: WOOD, dull: 0.7 });
    knock(s, 0, 1050, 0.8, 0.018);
    iron(s, 0, [980, 1530, 2290], 0.1, 0.1);
    const again = s.between(0.056, 0.064);
    struck(s, { at: again, f: 232, peak: 0.34, ring: 0.045, modes: WOOD, dull: 1 });
    knock(s, again, 1300, 0.26, 0.01);
    for (const [t, k] of [[0.105, 1], [0.176, 0.6], [0.236, 0.32]] as const) {
      const at = s.vary(t, 0.06);
      struck(s, { at, f: s.vary(1240, 0.05), peak: 0.17 * k, ring: 0.05, modes: BAR, dull: 0.9 });
    }
  }, 2),
  // The rest of the story let go: every slide under the thumb at once, and the lid.
  "hand.skip": fx(270, -1, (s) => {
    flick(s, 0, 0.5, 2400);
    s.grains({ at: 0, span: 0.15, count: 11, dur: [0.005, 0.009], freq: [1500, 2700], q: 1.5, db: [-9, -4], accel: 0.8 });
    const lid = s.between(0.17, 0.185);
    knock(s, lid, 1500, 0.55, 0.01);
    struck(s, { at: lid, f: 390, peak: 0.7, ring: 0.045, modes: WOOD, dull: 1 });
    push(s, lid, 160, 100, 0.05, 0.35);
  }),
  // UNDO: the card is drawn back along the plank to its place, and lies down there as it is seen to (its way home is 170 ms).
  "hand.undo": fx(210, -5.5, (s) => {
    const home = s.between(0.146, 0.154);
    const drawn = wavering(s, 0, home, 0.8, 60, 0.6);
    s.noise(0, home).connect(s.filter("bandpass", s.vary(1250, 0.06), 0.8, { to: 760, at: 0, until: home })).connect(drawn);
    s.chain(drawn, s.swell(0, 0.012, home - 0.05, 0.036, 0.6));
    flick(s, home, 0.3, 1700);
    struck(s, { at: home, f: 410, peak: 0.55, ring: 0.028, modes: WOOD, dull: 1.15 });
    push(s, home, 165, 108, 0.035, 0.3);
  }),

  // A card taken for the deck: the conductor's punch bites through it and opens (going.ts `clipped`), and it is snapped up.
  "hand.card": fx(250, -3.5, (o) => {
    const s = evened(o, 3);
    flick(s, 0, 0.9, 2200);
    struck(s, { at: 0, f: 1180, peak: 0.5, ring: 0.03, modes: BAR });
    struck(s, { at: 0, f: 560, peak: 0.3, ring: 0.02, modes: WOOD, dull: 1.2 });
    const opens = s.between(0.068, 0.08);
    flick(s, opens, 0.45, 3100);
    struck(s, { at: opens, f: 1660, peak: 0.34, ring: 0.05, modes: BAR, dull: 0.9 });
    paper(s, opens + 0.02, 0.085, 1000, 2900, 0.55);
    const snap = opens + s.between(0.1, 0.112);
    flick(s, snap, 0.6, 3100);
    leather(s, snap, 0.45, 1100);
  }),
  // Down on her deck, wherever it was taken: its edge in among the others, and the pack squared under it.
  "hand.deck": fx(170, -4, (o) => {
    const s = evened(o, 3);
    paper(s, 0, 0.04, 2700, 1300, 0.5, 0.006);
    const down = s.between(0.03, 0.036);
    flick(s, down, 0.8, 2300);
    struck(s, { at: down, f: 410, peak: 0.7, ring: 0.032, modes: WOOD, dull: 1 });
    push(s, down, 180, 104, 0.05, 0.5);
    flick(s, down + s.between(0.05, 0.058), 0.34, 3000);
  }),
  // Paid: two notes counted off and the palm over them on the counter.
  "hand.pay": fx(270, -1, (s) => {
    for (const at of [0, s.between(0.056, 0.066)]) {
      flick(s, at, 0.5, 3000);
      paper(s, at + 0.002, 0.036, 2800, 1700, 0.5, 0.005);
    }
    const palm = s.between(0.138, 0.152);
    leather(s, palm, 0.8, 1000);
    struck(s, { at: palm, f: 365, peak: 0.6, ring: 0.045, modes: WOOD, dull: 1.05 });
    // What lies loose on the counter jumps.
    s.modal(palm + 0.012, [{ f: s.vary(2450, 0.03), decay: 0.06, amp: 0.12 }, { f: s.vary(3910, 0.03), decay: 0.04, amp: 0.08 }]);
    push(s, palm, 165, 100, 0.05, 0.4);
  }),
  // A card given up for good: torn across, and the two halves dropped in the stove, whose door falls to.
  "hand.gone": fx(420, -4, (s) => {
    flick(s, 0, 0.5, 2100);
    const torn = s.between(0.13, 0.15);
    const rip = wavering(s, 0, torn, 0.9, 170, 1);
    s.noise(0, torn).connect(s.filter("bandpass", s.vary(1500, 0.06), 0.8, { to: 3300, at: 0, until: torn })).connect(rip);
    s.chain(rip, s.swell(0, 0.02, torn - 0.045, 0.024, 1));
    const door = s.between(0.225, 0.245);
    knock(s, door, 1250, 0.6, 0.012);
    struck(s, { at: door, f: 415, peak: 0.62, ring: 0.085, dull: 0.95 });
    iron(s, door, [1310, 1990, 2840], 0.11, 0.09);
    push(s, door, 150, 90, 0.06, 0.45);
  }, 2),
  // A card made better: a bolt turned with a ratchet, two pulls of the handle, and tight. Nothing is hammered in her shed.
  "hand.better": fx(420, -1, (s) => {
    let at = 0;
    for (const teeth of [4, 3]) {
      for (let i = 0; i < teeth; i++) {
        const k = teeth === 4 ? 0.8 : 1;
        knock(s, at, 2300, 0.45 * k, 0.005);
        struck(s, { at, f: (teeth === 4 ? 980 : 1120) + 45 * i, peak: 0.36 * k, ring: 0.022, modes: BAR });
        struck(s, { at, f: 430, peak: 0.24 * k, ring: 0.018, modes: WOOD });
        at += s.between(0.026, 0.032);
      }
      at += s.between(0.05, 0.062);
    }
    // The last of it bites, and the wrench creaks on it.
    const tight = at - 0.03;
    knock(s, tight, 1700, 0.7, 0.01);
    struck(s, { at: tight, f: 640, peak: 0.6, ring: 0.07, modes: BAR, dull: 0.9 });
    iron(s, tight, [1420, 2110, 3050], 0.13, 0.12);
    push(s, tight, 160, 100, 0.05, 0.45);
  }, 2),
  // A fitting put on: three teeth of a ratchet and the nut home.
  "hand.fitting": fx(400, -1, (s) => {
    let at = 0;
    for (let i = 0; i < 3; i++) {
      knock(s, at, 2400, 0.42, 0.005);
      struck(s, { at, f: 1250 + 70 * i, peak: 0.3, ring: 0.02, modes: BAR });
      at += s.between(0.044, 0.052);
    }
    const home = at + 0.02;
    knock(s, home, 1500, 0.7, 0.012);
    struck(s, { at: home, f: 560, peak: 0.65, ring: 0.075, modes: BAR, dull: 0.9 });
    iron(s, home, [1270, 1880, 2710], 0.12, 0.1);
    push(s, home, 150, 88, 0.06, 0.45);
  }, 2),
  // Her card on a station's reader: two short tones, the second a fourth up, out of a speaker no larger than a coin.
  "hand.tags": fx(210, -9, (s) => {
    for (const [at, f, long] of [[0, 1960, 0.062], [0.082, 2620, 0.088]] as const) {
      const voice = s.swell(at, 0.003, long - 0.018, 0.016, 0.5);
      s.osc("square", f, at, long).connect(s.filter("bandpass", f, 2.2)).connect(voice);
      s.osc("sine", f, at, long).connect(voice);
      s.chain(voice);
    }
  }, 1),
  // The spout pulled down over the tender: its chain, and the water in a gush that falls off.
  "hand.water": fx(760, -3, (s) => {
    for (const [i, t] of [0, 0.031, 0.058].entries()) {
      const at = i === 0 ? 0 : s.vary(t, 0.1);
      knock(s, at, 2500, 0.45, 0.005);
      struck(s, { at, f: s.between(1500, 1900), peak: 0.26, ring: 0.028, modes: BAR });
    }
    const at = 0.075;
    const long = 0.64;
    const falls = s.ctx.createGain();
    along(falls.gain, [[at, 0], [at + 0.06, 1], [at + 0.22, 0.7], [at + 0.4, 0.34], [at + long, 0]]);
    s.chain(falls);
    for (const { freq, to, q, level, hz } of [
      { freq: 700, to: 460, q: 0.9, level: 0.85, hz: 28 },
      { freq: 2100, to: 1500, q: 0.7, level: 0.36, hz: 45 },
    ])
      s.noise(at, long).connect(s.filter("bandpass", s.vary(freq, 0.06), q, { to, at, until: at + long })).connect(wavering(s, at, long, level, hz, 0.7)).connect(falls);
    // Drops, each a small round note that goes up as its hollow closes.
    for (let i = 0; i < 9; i++) {
      const t = at + 0.05 + 0.055 * i + s.between(0, 0.03);
      const f = s.between(480, 1050);
      s.tone({ type: "sine", freq: f, to: f * 1.7, at: t, dur: s.between(0.03, 0.05), peak: 0.3 * (1 - i / 12), attack: 0.004 });
    }
  }, 2),
  // A stop ahead marked on the chart: a grease pencil round it.
  "hand.mark": fx(130, -10.5, (s) => {
    const flat = evened(s, 4);
    leather(flat, 0, 0.35, 1700);
    const drawn = wavering(s, 0, 0.1, 0.7, 90, 0.9);
    s.noise(0, 0.105).connect(s.filter("bandpass", s.vary(1900, 0.06), 1.5, { to: 1350, at: 0, until: 0.1 })).connect(drawn);
    flat.chain(drawn, s.swell(0, 0.012, 0.06, 0.028, 1));
  }),
  // The glove closing on the lever's grip, before anything has moved.
  "hand.grip": fx(110, -1.5, (s) => {
    const hard = evened(s, 2.2);
    leather(hard, 0, 1, 850);
    paper(hard, 0.006, 0.055, 650, 1100, 0.5);
    const play = s.between(0.03, 0.038);
    struck(hard, { at: play, f: 780, peak: 0.42, ring: 0.034, modes: BAR });
    struck(hard, { at: play, f: 330, peak: 0.42, ring: 0.034, modes: WOOD });
  }),

  // START: the brakes come off, the slack runs out down her length, and the last coupling takes the weight. It belongs to
  // the train, and is as large as what she does in a fight.
  "hand.start": fx(1250, -4, (s) => {
    knock(s, 0, 1500, 0.8, 0.014);
    struck(s, { at: 0, f: 330, peak: 0.7, ring: 0.12, dull: 0.85 });
    push(s, 0, 125, 70, 0.1, 0.55);
    const air = s.ctx.createGain();
    along(air.gain, [[0.012, 0], [0.05, 0.5], [0.16, 0.36], [0.62, 0]]);
    s.noise(0.012, 0.61).connect(s.filter("bandpass", s.vary(3100, 0.05), 0.7, { to: 1700, at: 0.012, until: 0.62 })).connect(air);
    s.chain(air);
    let at = 0.27;
    for (const [i, k] of [0.34, 0.42, 0.5, 0.62].entries()) {
      knock(s, at, 1500 - 120 * i, 0.55 * k, 0.01);
      struck(s, { at, f: s.vary(640 - 55 * i, 0.04), peak: 0.8 * k, ring: 0.05, modes: BAR, dull: 1 });
      at += 0.082 - 0.011 * i;
    }
    const taut = at + 0.03;
    knock(s, taut, 1050, 0.85, 0.02);
    struck(s, { at: taut, f: 196, peak: 1, ring: 0.26, dull: 0.9 });
    iron(s, taut, [1130, 1690, 2470, 3390], 0.5, 0.17);
    push(s, taut, 100, 46, 0.2, 0.95);
  }, 1),
} as const satisfies Readonly<Record<string, Patch>>;

export type HandSound = keyof typeof HAND;
/**
 * On the fight's bus: the start, which is the train's and not the hand's; a picture of the story, which is as wide as the
 * page; and what is said once a stop, over the track as it plays there. (Regression, a film of 2026-12-23: a card won was clipped 19 dB under it, and came to her deck 12 under, unheard.)
 */
export const LARGE: ReadonlySet<string> = new Set<HandSound>(["hand.start", "hand.card", "hand.deck", "hand.slide", "hand.home"]);
/** Which of the shell's two buses each of them plays on. */
export const handBus = (id: string): "effects" | "ui" => (LARGE.has(id) ? "effects" : "ui");

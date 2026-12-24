// Delve's effects, each a seeded patch drawn with the shared synth (packages/client/tools/audio/synth.ts) and rendered
// and levelled by the shared renderer (render-sfx.ts `renderPatch`). L47: sound effects are synthesized; no recording.
//
// A card is still a card, so the shared library's paper sounds draw, discard, shuffle and tear one. Everything else is
// the world's own: stone set on stone, a pick in rock, iron that rings, rubble, the glassy light of lampstone, and what
// moves below. Nothing imitates the founder game's sounds (LN7, LN48): no fuse that hisses before a burst, no pop when
// a thing is picked up, no chime for experience.
//
// `variants` is 3 for the sounds that repeat inside a fight, 1 for the stings that work as motifs. `level` is dB under
// the bus's peak, so a frequent tick sits under a heavy blow.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import { PATCHES as SHARED } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import type { DelveSound } from "./cues.ts";
import { strike } from "./miners.ts";

const fx = (ms: number, level: number, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Patch => ({ ms, variants, level, draw });

// ---- the world's materials ---------------------------------------------------------------------------------------

/** Stone struck: a short dark burst and a block's inharmonic partials, short and dull. */
function knock(s: Synth, at: number, f: number, decay: number, peak = 1): void {
  s.burst({ at, dur: 0.02, type: "lowpass", freq: s.vary(f * 6, 0.1), q: 0.8, attack: 0.0006, peak: peak * 0.8 });
  s.modal(at, [
    { f: s.vary(f, 0.05), decay, amp: peak * 0.9 },
    { f: f * 2.31, decay: decay * 0.5, amp: peak * 0.35 },
    { f: f * 3.7, decay: decay * 0.3, amp: peak * 0.15 },
  ]);
}

/** Grit: small stones and dust, a spray of grains. `accel` over 1 bunches them late, as a trickle that gathers. */
function grit(s: Synth, at: number, span: number, count: number, lo: number, hi: number, db: readonly [number, number] = [-14, -4], accel = 1.3): void {
  s.grains({ at, span, count, dur: [0.003, 0.012], freq: [lo, hi], q: 1.6, db, accel });
}

/**
 * Weight: a low sine that falls, with its body two and a half times up and a short knock of noise above it, so that a
 * laptop's or a phone's speaker, which plays little under 150 Hz, still sounds the blow.
 */
function thump(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  s.tone({ type: "sine", freq: s.vary(f, 0.05), to: f * 0.6, at, dur, peak: peak * 0.45, attack: 0.002 });
  s.tone({ type: "triangle", freq: f * 2.5, to: f * 1.6, at, dur: dur * 0.6, peak: peak * 0.6, attack: 0.002 });
  s.burst({ at, dur: Math.min(0.04, dur * 0.4), type: "bandpass", freq: Math.max(600, f * 8), q: 1, attack: 0.001, peak: peak * 0.5 });
}

/** Iron struck: a bar's inharmonic partials and a bright tick, ringing for `decay`. */
function iron(s: Synth, at: number, f: number, decay: number, peak = 1): void {
  const base = s.vary(f, 0.02);
  s.modal(at, [
    { f: base, decay, amp: peak * 0.6 },
    { f: base * 2.76, decay: decay * 0.7, amp: peak * 0.45 },
    { f: base * 5.4, decay: decay * 0.45, amp: peak * 0.3 },
    { f: base * 8.93, decay: decay * 0.25, amp: peak * 0.15 },
  ]);
  s.burst({ at, dur: 0.006, type: "highpass", freq: 4000, attack: 0.0004, peak: peak * 0.5 });
}

/** Lampstone's light: near-harmonic sines that bloom one after another, glassy and soft. */
function glow(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  [1, 2.01, 3.03, 4.2].forEach((m, i) => s.tone({ type: "sine", freq: s.vary(f * m, 0.004), at: at + i * 0.012, dur: dur * (1 - i * 0.15), peak: (peak * 0.6) / (i + 1), attack: 0.004 }));
}

/** Stone dragged on stone: band-passed noise whose band moves from `from` to `to`. */
function scrape(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 2.2, attack: Math.min(0.004, dur * 0.1), peak });
}

/** A low voice from below: a sawtooth through a closing low-pass, gliding from `f` to `to`. */
function rumble(s: Synth, at: number, dur: number, f: number, to: number, peak = 1): void {
  const o = s.osc("sawtooth", s.vary(f, 0.04), at, dur, to);
  s.chain(o, s.filter("lowpass", f * 4, 1.2, { to: to * 3, at, until: at + dur }), s.env(at, 0.006, dur, peak * 0.7));
}

/** A growl: low noise through a resonant band that a fast wobble shakes. */
function growl(s: Synth, at: number, dur: number, f: number, peak = 1): void {
  const n = s.noise(at, dur);
  const bp = s.filter("bandpass", s.vary(f, 0.06), 5);
  const lfo = s.osc("sine", s.vary(23, 0.1), at, dur);
  const depth = s.ctx.createGain();
  depth.gain.value = f * 0.35;
  lfo.connect(depth).connect(bp.frequency);
  s.chain(n, bp, s.swell(at, 0.004, dur * 0.6, dur * 0.4, peak));
}

/** The pointer comes to a thing: a fingernail on stone, `deep` of its pitch. */
const over = (deep: number): Patch => fx(40, -19, (s) => {
  knock(s, 0, 1150 * deep, 0.014, 0.6);
  s.burst({ at: 0, dur: 0.006, type: "bandpass", freq: s.vary(3400 * deep, 0.06), q: 1.6, attack: 0.0005, peak: 0.4 });
});

/** A paper swish: band-passed noise whose band falls (a card in the hand). */
function swish(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 1.1, attack: dur * 0.22, peak });
}

/** Every sound as it is drawn. The page and the tools play `PATCHES`. */
export const DRAWN: { readonly [K in DelveSound]: Patch } = {
  // ---- Cards: the shared library's, and the world's for what is gained and used up
  // A card offered, dealt on the stone before her: it slides, and its edge taps.
  "card.laid": fx(190, -9, (s) => {
    swish(s, 0, 0.09, 3000, 1500, 0.7);
    s.burst({ at: 0.075, dur: 0.012, type: "bandpass", freq: s.vary(1500, 0.06), q: 1, attack: 0.0006, peak: 0.8 });
    knock(s, 0.076, 300, 0.03, 0.35);
  }),
  // A slab in the rock of a won fight's room (client/slabs.tsx): it grates out of its bed by a hand's breadth, and stands with a stone's knock.
  "slab.stands": fx(430, -5, (s) => {
    for (let i = 0; i < 5; i++) scrape(s, i * 0.046, 0.075, 330 + 45 * i, 420 + 50 * i, 0.75 + 0.06 * i);
    grit(s, 0.02, 0.21, 16, 800, 2600, [-14, -5]);
    knock(s, 0.24, 205, 0.09, 0.75);
    s.burst({ at: 0.24, dur: 0.035, type: "bandpass", freq: s.vary(900, 0.06), q: 0.9, attack: 0.0008, peak: 0.6 });
    grit(s, 0.25, 0.13, 7, 900, 2600, [-17, -8]);
  }),
  // The library's three, 5 dB under where it has them, among her own card sounds: a hand dealt was as loud
  // as a heavy blow, and a hand put away louder than her pick on a wolf (2026-12-23, as asked: what
  // stands out from its neighbours). The shuffle, the longest of them, is softer still.
  "card.draw": { ...SHARED["card.draw"], level: -9 },
  "card.discard": { ...SHARED["card.discard"], level: -11 },
  "card.shuffle": { ...SHARED["card.shuffle"], level: -13 },
  "card.remove": SHARED["card.rip"],
  // Under the pointer: a thumb over the card's edge, barely there.
  "card.over": fx(60, -17, (s) => {
    s.burst({ at: 0, dur: 0.016, type: "bandpass", freq: s.vary(3000, 0.08), q: 1.4, attack: 0.002 });
    s.burst({ at: 0.012, dur: 0.02, type: "bandpass", freq: s.vary(1700, 0.08), q: 1.2, attack: 0.003, peak: 0.5 });
  }),
  // Picked up: its paper flexes as it leaves the fan.
  "card.lift": fx(130, -10, (s) => {
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: s.vary(2600, 0.06), q: 1.3, attack: 0.0006, peak: 0.7 });
    swish(s, 0.004, 0.11, 1300, 3600, 0.7);
  }),
  // Back in the hand: it slides in among the others and taps home.
  "card.home": fx(170, -10, (s) => {
    swish(s, 0, 0.12, 3000, 1100, 0.6);
    s.burst({ at: 0.115, dur: 0.014, type: "bandpass", freq: s.vary(1500, 0.06), q: 1.1, attack: 0.0006 });
  }),
  // Passed: what lay there slides away over the stone.
  "card.pass": fx(240, -11, (s) => {
    swish(s, 0, 0.2, 2200, 500, 0.6);
    s.burst({ at: 0.17, dur: 0.03, type: "lowpass", freq: s.vary(420, 0.06), q: 0.8, attack: 0.002, peak: 0.5 });
  }),
  // Taken up off the table: the paper slides, and is drawn away.
  "card.take": fx(220, -8, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(2400, 0.06), q: 1.2, attack: 0.0006, peak: 0.6 });
    swish(s, 0.005, 0.19, 900, 3400, 0.8);
  }),
  "card.gain": fx(340, -8, (s) => {
    swish(s, 0, 0.1, 2600, 900);
    glow(s, 0.03, 1320, 0.26, 0.6);
  }),
  // Used up: the card crumbles to grit.
  "card.spent": fx(320, -5, (s) => {
    s.burst({ at: 0, dur: 0.08, type: "lowpass", freq: 900, q: 0.8, attack: 0.002, peak: 0.7 });
    grit(s, 0, 0.24, 26, 500, 2500);
    thump(s, 0, 140, 0.08, 0.4);
  }),

  // ---- The course
  // A card set down on a block: the card's slap on stone, with the block's low knock under it.
  "row.lay": fx(160, -3, (s) => {
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(2200, 0.06), q: 1.1, attack: 0.0006 });
    s.burst({ at: 0, dur: 0.01, type: "highpass", freq: 3000, attack: 0.0005, peak: 0.4 });
    knock(s, 0, 210, 0.08, 0.7);
  }),
  // Lifted off again: a small note that rises, as the card comes up off the stone, over a breath of its paper.
  "row.lift": fx(170, -7, (s) => {
    const f = s.vary(520, 0.03);
    s.tone({ type: "sine", freq: f, to: f * 1.5, at: 0, dur: 0.09, attack: 0.002 });
    s.tone({ type: "triangle", freq: f * 2, to: f * 3, at: 0, dur: 0.05, peak: 0.25, attack: 0.002 });
    swish(s, 0, 0.1, 1100, 3200, 0.25);
  }),
  // A block fires, in its card's material: wood is a hollow tok, stone a hard clack, metal rings.
  "fire.wood": fx(170, -5, (s) => {
    const f = s.vary(300, 0.04);
    s.modal(0, [
      { f, decay: 0.11, amp: 0.9 },
      { f: f * 2.7, decay: 0.05, amp: 0.35 },
      { f: f * 4.1, decay: 0.03, amp: 0.15 },
    ]);
    s.burst({ at: 0, dur: 0.015, type: "bandpass", freq: 900, q: 1.2, attack: 0.0005, peak: 0.6 });
  }),
  // Under the clack is the block's own weight (2026-12-23): the clack alone was a tick of 12 ms, softer than a card drawn,
  // and it is the sound of the Work.
  "fire.stone": fx(200, -5, (s) => {
    knock(s, 0, 820, 0.05, 0.55);
    knock(s, 0.002, 262, 0.13);
    s.burst({ at: 0, dur: 0.008, type: "bandpass", freq: 3600, q: 1.2, attack: 0.0004, peak: 0.45 });
  }),
  "fire.metal": fx(420, -6, (s) => iron(s, 0, 820, 0.34)),
  // A thing stands on the course: set down, then settling, a few crumbs.
  "course.built": fx(280, -3, (s) => {
    knock(s, 0, 150, 0.1);
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2800, q: 1.4, attack: 0.0005, peak: 0.6 });
    knock(s, 0.09, 190, 0.08, 0.6);
    s.burst({ at: 0.09, dur: 0.01, type: "bandpass", freq: 3100, q: 1.4, attack: 0.0005, peak: 0.4 });
    grit(s, 0.09, 0.12, 8, 800, 2400, [-18, -8]);
  }),
  // The seam dug: the pick's tip, the rock's weight, and stones falling away.
  "course.dug": fx(340, -2, (s) => {
    iron(s, 0, 1250, 0.06, 0.5);
    s.burst({ at: 0, dur: 0.06, type: "lowpass", freq: 600, q: 0.8, attack: 0.0008, peak: 0.8 });
    thump(s, 0, 95, 0.12, 0.8);
    grit(s, 0.02, 0.28, 22, 500, 2800);
  }),
  // Dug under a Muffle: the same dig, wrapped, and far quieter.
  "course.quiet": fx(260, -9, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: 400, q: 0.7, attack: 0.001 });
    thump(s, 0, 90, 0.1, 0.8);
    s.grains({ at: 0.02, span: 0.2, count: 14, dur: [0.004, 0.012], freq: [300, 900], q: 1, db: [-18, -8], type: "lowpass" });
  }),
  // Ore shaken loose: a trickle of small stones that gathers and spills.
  "course.loosed": fx(440, -5, (s) => {
    grit(s, 0, 0.38, 40, 1200, 4200, [-12, -2], 1.6);
    for (const at of [0.12, 0.27]) iron(s, at, s.between(1700, 2300), 0.05, 0.25);
  }),
  // A spike rings: struck iron, a long bright ring.
  "course.rang": fx(720, -4, (s) => {
    iron(s, 0, 440, 0.65);
    iron(s, 0.003, 662, 0.5, 0.35);
  }),
  // A wall takes a hit: a dull blow on stone, crumbs off its face.
  "course.walled": fx(240, -2, (s) => {
    thump(s, 0, 100, 0.16);
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: 500, q: 0.8, attack: 0.0008, peak: 0.8 });
    grit(s, 0.01, 0.15, 12, 400, 1800, [-16, -6]);
  }),
  // A spike-wall lies flat: a slab tips, drags and lands.
  "course.flat": fx(440, -2, (s) => {
    scrape(s, 0, 0.16, 500, 220, 0.6);
    thump(s, 0.15, 95, 0.22);
    s.burst({ at: 0.15, dur: 0.06, type: "lowpass", freq: 700, q: 0.8, attack: 0.001, peak: 0.7 });
  }),
  // A drystone wall breaks: it comes down in pieces.
  "course.broke": fx(640, 0, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "lowpass", freq: 900, q: 0.8, attack: 0.002 });
    thump(s, 0, 85, 0.3);
    grit(s, 0, 0.55, 60, 300, 2600, [-14, -2]);
    knock(s, 0.12, 130, 0.08, 0.5);
    knock(s, 0.25, 170, 0.07, 0.4);
  }),
  // A flat wall stands again: dragged up, set upright.
  "course.stood": fx(320, -4, (s) => {
    scrape(s, 0, 0.18, 220, 700, 0.7);
    knock(s, 0.17, 180, 0.08);
  }),
  // A wall mended: two strokes of a trowel and a stone pressed home.
  "course.mended": fx(300, -6, (s) => {
    scrape(s, 0, 0.08, 1800, 2600, 0.6);
    scrape(s, 0.11, 0.08, 1700, 2500, 0.5);
    knock(s, 0.2, 260, 0.05, 0.5);
  }),
  // Walls thrown down: the biggest fall of stone the course makes.
  "course.toppled": fx(820, 0, (s) => {
    s.burst({ at: 0, dur: 0.5, type: "lowpass", freq: 700, q: 0.8, attack: 0.003 });
    thump(s, 0, 80, 0.5);
    grit(s, 0, 0.72, 90, 250, 2400, [-14, -1]);
    for (const [at, f] of [[0.1, 120], [0.22, 150], [0.38, 110]] as const) knock(s, at, f, 0.09, 0.5);
  }),
  // Her palm on a stone that has stood for her: a soft slap of skin, and the block dull under it.
  "pat.stone": fx(170, -4, (s) => {
    s.burst({ at: 0, dur: 0.026, type: "bandpass", freq: s.vary(820, 0.08), q: 1.2, attack: 0.0018, peak: 0.6 });
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: s.vary(430, 0.08), q: 0.8, attack: 0.002, peak: 0.8 });
    s.tone({ type: "triangle", freq: s.vary(182, 0.05), to: 128, at: 0, dur: 0.09, attack: 0.002, peak: 0.8 });
    s.modal(0.002, [{ f: s.vary(330, 0.04), decay: 0.05, amp: 0.25 }]);
  }),
  // Grease rubbed into the crook of an arm: two thick, wet strokes, the second a little higher, and each lets go with a smack.
  "grease.rubs": fx(250, -10, (s) => {
    for (const [at, f, a] of [[0, 1, 0.85], [0.115, 1.22, 1]] as const) {
      s.chain(s.noise(at, 0.09), s.filter("bandpass", s.vary(420 * f, 0.06), 3.2, { to: 1250 * f, at, until: at + 0.075 }), s.swell(at, 0.05, 0.012, 0.022, a));
      s.chain(s.noise(at, 0.08), s.filter("bandpass", 2100 * f, 1.4, { to: 3300 * f, at, until: at + 0.075 }), s.swell(at, 0.055, 0.004, 0.018, a * 0.16));
      for (let i = 0; i < 5; i++) s.tone({ type: "sine", freq: s.vary(340 * f + 90 * i, 0.12), to: 900 * f + 120 * i, at: at + 0.012 * i + s.between(0, 0.006), dur: 0.024, attack: 0.004, peak: a * 0.3 });
      s.tone({ type: "sine", freq: s.vary(520 * f, 0.05), to: 1500 * f, at: at + 0.07, dur: 0.03, attack: 0.002, peak: a * 0.6 });
    }
  }),
  // Laid over on a full course: tipped, sliding off its block.
  "course.cleared": fx(380, -4, (s) => {
    knock(s, 0, 240, 0.06);
    scrape(s, 0.05, 0.2, 700, 300, 0.5);
    thump(s, 0.22, 110, 0.12, 0.6);
  }),
  // The course gains blocks: two blocks slid into the row.
  "course.widened": fx(400, -5, (s) => {
    scrape(s, 0, 0.14, 300, 500, 0.7);
    knock(s, 0.13, 200, 0.07);
    scrape(s, 0.16, 0.12, 320, 520, 0.5);
    knock(s, 0.27, 220, 0.06, 0.6);
  }),
  // Blocks freeze: a crackle of rime and a cold glint.
  "course.frost": fx(440, -8, (s) => {
    s.grains({ at: 0, span: 0.35, count: 45, dur: [0.002, 0.006], freq: [3500, 9000], q: 4, db: [-14, -2], accel: 0.8 });
    glow(s, 0, 2400, 0.3, 0.3);
  }),
  // A night thing shies from a light: the lamp's glassy shimmer.
  "course.shied": fx(540, -9, (s) => {
    glow(s, 0, 880, 0.45);
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 5000, q: 3, attack: 0.01, peak: 0.15 });
  }),
  // Moved beside the course: a short slide off its block.
  "course.beside": fx(240, -7, (s) => {
    scrape(s, 0, 0.2, 1200, 2400, 1);
    s.burst({ at: 0.18, dur: 0.008, type: "bandpass", freq: 2600, q: 1.4, attack: 0.0005, peak: 0.5 });
  }),
  // A foe turned to stone: a grinding that sets hard, then one clack.
  "course.stoned": fx(580, -2, (s) => {
    s.burst({ at: 0, dur: 0.4, type: "bandpass", freq: 180, to: 700, q: 3, attack: 0.01 });
    grit(s, 0, 0.45, 30, 300, 1500, [-16, -6]);
    knock(s, 0.42, 320, 0.1);
  }),
  // A card found nothing to work on: a dull, short tock.
  "course.nothing": fx(150, -9, (s) => {
    s.tone({ type: "triangle", freq: s.vary(150, 0.04), to: 120, at: 0, dur: 0.09, attack: 0.002 });
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 300, attack: 0.001, peak: 0.4 });
  }),
  // Ore paid: lumps of ore dropped in a pile, heavier than coins.
  "ore.pay": fx(380, -4, (s) => {
    for (const at of [0, s.vary(0.07, 0.15), s.vary(0.15, 0.1)]) {
      s.modal(at, [
        { f: s.between(900, 1300), decay: 0.08, amp: 0.5 },
        { f: s.between(2100, 2700), decay: 0.05, amp: 0.25 },
      ]);
      knock(s, at, s.between(260, 340), 0.05, 0.5);
    }
  }),

  // A piece of gold on the pile: thin metal, small and bright, and gone at once.
  "gold.lands": fx(170, -9, (s) => {
    const f = s.vary(2350, 0.02);
    s.modal(0, [
      { f, decay: 0.07, amp: 0.6 },
      { f: f * 1.51, decay: 0.05, amp: 0.4 },
      { f: f * 2.43, decay: 0.03, amp: 0.2 },
    ]);
    s.burst({ at: 0, dur: 0.005, type: "highpass", freq: 5200, attack: 0.0004, peak: 0.35 });
  }),
  // A lump of ore on the heap: stone with a little iron in it.
  "ore.lands": fx(170, -7, (s) => {
    knock(s, 0, 330, 0.05, 0.8);
    s.modal(0, [
      { f: s.vary(1150, 0.05), decay: 0.07, amp: 0.45 },
      { f: s.vary(2480, 0.05), decay: 0.04, amp: 0.2 },
    ]);
  }),

  // ---- The noise: what hears you below
  // A swing heard: the rock takes it, one hollow knock further in, as its ring lights a mark. Each nearer one is asked for
  // louder and higher (client/heard.ts `knockAt`).
  "noise.heard": fx(300, -5, (s) => {
    thump(s, 0, 84, 0.16, 0.8);
    knock(s, 0, 190, 0.11, 0.9);
    s.burst({ at: 0.004, dur: 0.18, type: "bandpass", freq: 420, q: 1.4, attack: 0.003, peak: 0.3 });
  }),
  // Who sleeps by the seam shakes himself: stones shift, and a breath through his teeth that ends as his eyes open.
  "noise.stirs": fx(260, -5, (s) => {
    grit(s, 0, 0.17, 16, 260, 1200, [-16, -5], 1);
    growl(s, 0, 0.24, 130, 0.9);
  }),
  // A mark passed: two deep knocks from under the floor, as if something knocked back.
  "noise.mark": fx(920, -1, (s) => {
    thump(s, 0, 52, 0.5);
    knock(s, 0, 110, 0.18, 0.8);
    s.burst({ at: 0, dur: 0.6, type: "lowpass", freq: 180, q: 0.9, attack: 0.01, peak: 0.6 });
    thump(s, 0.28, 46, 0.5, 0.7);
    knock(s, 0.28, 98, 0.2, 0.7);
  }, 1),
  // A tell: something stirs past the light, scrabbling and low.
  "noise.tell": fx(820, -4, (s) => {
    grit(s, 0, 0.5, 25, 300, 1400, [-20, -8], 1);
    growl(s, 0.03, 0.6, 140, 0.7);
  }, 2),

  // ---- Bodies
  // Wren's blow lands on a foe: the pick's iron bites in.
  "hit.foe": fx(210, 0, (s) => {
    iron(s, 0, 1500, 0.05, 0.5);
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(1100, 0.08), q: 0.8, attack: 0.0006 });
    thump(s, 0, 110, 0.1, 0.8);
    grit(s, 0.005, 0.08, 8, 700, 2000, [-14, -6]);
  }),
  // A foe's blow lands on Wren: a body hit, low and soft-edged.
  "hit.wren": fx(230, 0, (s) => {
    thump(s, 0, 110, 0.15);
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(1300, 0.08), q: 0.9, attack: 0.0006, peak: 0.9 });
    s.burst({ at: 0, dur: 0.08, type: "bandpass", freq: 600, q: 1, attack: 0.001, peak: 0.6 });
  }),
  // Guard or a wall took all of it: the blow stops on stone.
  "hit.guarded": fx(190, -2, (s) => {
    knock(s, 0, 330, 0.07);
    s.burst({ at: 0, dur: 0.01, type: "highpass", freq: 2500, attack: 0.0005, peak: 0.5 });
  }),
  "guard.up": fx(210, -5, (s) => {
    scrape(s, 0, 0.06, 400, 900, 0.6);
    knock(s, 0.05, 260, 0.07);
  }),
  heal: fx(440, -7, (s) => {
    glow(s, 0, 523.3, 0.35, 0.5);
    glow(s, 0.12, 659.3, 0.3, 0.5);
  }),
  // Her breath with little health left, and the flame of her lamp as it gutters (2026-12-23, as asked: "Near death it is
  // breath and lamp, no heart"). All of it is air: wide bands of noise and no note, for one with a pitch in it groans. Hard
  // in through the open mouth, a catch, and a longer one out that sinks: about 1.1 s with the half second between their starts.
  "hero.breath.in": fx(440, -19, (s) => {
    s.chain(s.noise(0, 0.42), s.filter("bandpass", s.vary(1150, 0.05), 0.8, { to: 2300, at: 0, until: 0.36 }), s.filter("lowpass", 4200, 0.5), s.swell(0, 0.05, 0.22, 0.12));
  }),
  "hero.breath.out": fx(640, -19, (s) => {
    s.chain(s.noise(0.02, 0.6), s.filter("bandpass", s.vary(950, 0.05), 0.7, { to: 450, at: 0.02, until: 0.6 }), s.filter("lowpass", 2600, 0.5), s.swell(0.02, 0.07, 0.12, 0.38));
  }),
  "hero.lamp": fx(520, -24, (s) => {
    for (const [at, dur, peak] of [[0, 0.09, 0.8], [0.11, 0.06, 0.45], [0.2, 0.11, 1], [0.34, 0.07, 0.5], [0.42, 0.08, 0.3]] as const)
      s.chain(s.noise(at, dur), s.filter("bandpass", s.vary(420, 0.15), 0.8, { to: 260, at, until: at + dur }), s.filter("lowpass", 1400, 0.5), s.swell(at, dur * 0.3, dur * 0.1, dur * 0.5, peak));
  }),
  // A foe rises: a growl that climbs.
  "status.rise": fx(440, -5, (s) => {
    s.burst({ at: 0, dur: 0.35, type: "bandpass", freq: 240, to: 700, q: 5, attack: 0.01 });
    rumble(s, 0, 0.35, 110, 175, 0.6);
  }),
  // Ravenous: a hungry gnash of teeth over a growl.
  "status.ravenous": fx(380, -5, (s) => {
    for (let i = 0; i < 5; i++) s.burst({ at: i * s.vary(0.045, 0.2), dur: 0.008, type: "bandpass", freq: s.vary(3000, 0.2), q: 6, attack: 0.0005, peak: s.vary(0.8, 0.15) });
    growl(s, 0, 0.32, 220, 0.6);
  }),
  "status.other": fx(150, -6, (s) => {
    knock(s, 0, 500, 0.05);
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: 2000, q: 1.2, attack: 0.0005, peak: 0.4 });
  }),
  // Something climbs up out of the ground and lands.
  "foe.arrive": fx(540, -3, (s) => {
    grit(s, 0, 0.45, 35, 300, 2200, [-12, -2], 1.4);
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 500, q: 0.9, attack: 0.004, peak: 0.6 });
    thump(s, 0.3, 100, 0.15, 0.7);
    knock(s, 0.3, 160, 0.1, 0.6);
  }),
  // Out of its hollow on its claws, stones going down behind it.
  "foe.climbs": fx(300, -5, (s) => {
    grit(s, 0, 0.24, 30, 400, 2400, [-14, -4], 0.8);
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 520, q: 0.9, attack: 0.004, peak: 0.6 });
  }),
  // It is there: all its weight on its feet, at once.
  "foe.lands": fx(240, -3, (s) => {
    thump(s, 0, 100, 0.15, 0.9);
    knock(s, 0, 160, 0.1, 0.8);
    grit(s, 0.01, 0.1, 10, 500, 1800, [-16, -8]);
  }),
  // A paw comes down with the beast's weight on it: a thud in the turf, and its claws after.
  "foe.paw": fx(190, -2, (s) => {
    thump(s, 0, 105, 0.12, 1);
    s.footfall(0, 0.9, s.vary(420, 0.1));
    grit(s, 0.012, 0.06, 7, 700, 2400, [-18, -9]);
  }),
  // A man's boot on the ground: its heel, with him on it, and its sole after.
  "foe.boot": fx(200, -3, (s) => {
    thump(s, 0, 118, 0.09, 0.9);
    s.footfall(0, 1, s.vary(640, 0.1));
    s.burst({ at: 0.052, dur: 0.03, type: "bandpass", freq: s.vary(1150, 0.1), q: 0.9, attack: 0.002, peak: 0.42 });
    grit(s, 0.05, 0.07, 6, 900, 2600, [-20, -11]);
  }),
  // The Foreman's chalk: a short stroke, and the knock at its end, on a board he holds up.
  "foe.chalk": fx(190, -5, (s) => {
    scrape(s, 0, 0.07, 2300, 3200, 0.4);
    knock(s, 0.085, 560, 0.05, 1);
    s.burst({ at: 0.085, dur: 0.012, type: "bandpass", freq: s.vary(2100, 0.08), q: 1.4, attack: 0.0008, peak: 0.7 });
  }),
  // A boss comes up: the ground itself moves.
  "foe.arrive.boss": fx(1150, 0, (s) => {
    rumble(s, 0, 1.0, 55, 75, 0.8);
    s.burst({ at: 0, dur: 0.8, type: "bandpass", freq: 320, q: 0.8, attack: 0.004, peak: 0.8 });
    grit(s, 0.05, 0.9, 70, 200, 1800, [-16, -4], 1.1);
    knock(s, 0.6, 90, 0.3);
  }, 1),
  // A foe falls: down in a heap.
  "foe.fall": fx(540, -1, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "lowpass", freq: s.vary(600, 0.1), q: 0.8, attack: 0.003 });
    thump(s, 0, 95, 0.3);
    grit(s, 0.02, 0.4, 30, 300, 2000, [-14, -4]);
  }),
  // A foe runs: quick steps going away.
  "foe.flee": fx(440, -6, (s) => {
    for (let i = 0; i < 6; i++) s.footfall(i * s.vary(0.06, 0.15), 0.9 - i * 0.13, s.vary(900, 0.15));
  }),

  // ---- A blow, blow by blow (2026-12-23, as asked: "A blow has a WIND-UP, a CONTACT and a CONSEQUENCE, in picture and in
  // sound"). A wind-up swells and is loudest at its end, where the blow lands (client/blow-sounds.ts sets it so).
  // Each is softer than the plain blow it leads to, as the ear adds it up over an eighth of a second: a wolf's snarl was 3 dB
  // over its bite, and a boss's over his blow (2026-12-23).
  // Wren's pick comes round: air, opening as it speeds up, and its iron singing a little.
  "swing.pick": fx(190, -10, (s) => {
    s.chain(s.noise(0, 0.19), s.filter("bandpass", s.vary(420, 0.08), 1.3, { to: 1900, at: 0, until: 0.165 }), s.swell(0, 0.155, 0.006, 0.024));
    s.chain(s.noise(0.06, 0.13), s.filter("bandpass", 3400, 5, { to: 5200, at: 0.06, until: 0.165 }), s.swell(0.06, 0.1, 0.004, 0.02, 0.22));
  }),
  // Let go of: something small goes by through the air.
  "swing.throw": fx(130, -11, (s) => {
    s.chain(s.noise(0, 0.13), s.filter("bandpass", s.vary(1700, 0.08), 1.6, { to: 800, at: 0, until: 0.12 }), s.swell(0, 0.03, 0.03, 0.06));
  }),
  // A lamp's light gathers before it is cast.
  "swing.light": fx(210, -13, (s) => {
    for (const [f, a] of [[660, 0.5], [1326, 0.35], [1980, 0.2]] as const) s.chain(s.osc("sine", s.vary(f, 0.006), 0, 0.2, f * 1.12), s.swell(0, 0.17, 0.004, 0.026, a));
  }),
  // A beast before it bites: a short snarl, drawn in.
  "wind.snarl": fx(260, -12, (s) => {
    const n = s.noise(0, 0.25), bp = s.filter("bandpass", s.vary(300, 0.08), 4, { to: 760, at: 0, until: 0.22 }), lfo = s.osc("sine", s.vary(31, 0.1), 0, 0.25), depth = s.ctx.createGain();
    depth.gain.value = 110;
    lfo.connect(depth).connect(bp.frequency);
    s.chain(n, bp, s.swell(0, 0.17, 0.03, 0.05));
    s.chain(s.osc("sawtooth", s.vary(118, 0.06), 0, 0.24, 176), s.filter("lowpass", 640, 1.4), s.swell(0, 0.16, 0.03, 0.05, 0.42));
  }),
  // A man draws his arm back and swings: cloth, then air.
  "wind.arm": fx(230, -10, (s) => {
    s.chain(s.noise(0, 0.08), s.filter("bandpass", s.vary(2100, 0.1), 0.9), s.swell(0, 0.03, 0.01, 0.04, 0.35));
    s.chain(s.noise(0.05, 0.18), s.filter("bandpass", s.vary(300, 0.08), 1.2, { to: 1150, at: 0.05, until: 0.2 }), s.swell(0.05, 0.145, 0.006, 0.029));
  }),
  // A stone leans into it: a grind that gathers.
  "wind.stone": fx(260, -10, (s) => {
    s.chain(s.noise(0, 0.25), s.filter("bandpass", s.vary(190, 0.08), 2.4, { to: 420, at: 0, until: 0.22 }), s.swell(0, 0.2, 0.01, 0.04));
    grit(s, 0.01, 0.21, 16, 350, 1500, [-20, -9], 0.6);
  }),
  // A shell's legs before it is on her: clicks, closer and closer.
  "wind.shell": fx(240, -9, (s) => {
    for (const at of [0, 0.062, 0.112, 0.15, 0.178, 0.2]) s.burst({ at, dur: 0.012, type: "bandpass", freq: s.vary(2300, 0.14), q: 4, attack: 0.0005, peak: 0.35 + at * 3 });
    s.chain(s.noise(0, 0.23), s.filter("bandpass", 900, 2, { to: 1700, at: 0, until: 0.21 }), s.swell(0, 0.19, 0.006, 0.03, 0.3));
  }),
  // A boss brings his whole weight up: the floor hums under it, and then the air goes.
  "wind.boss": fx(440, -7, (s) => {
    s.chain(s.osc("sawtooth", s.vary(70, 0.04), 0, 0.42, 112), s.filter("lowpass", 260, 1.3, { to: 720, at: 0, until: 0.38 }), s.swell(0, 0.36, 0.01, 0.05, 0.6));
    s.chain(s.noise(0.12, 0.31), s.filter("bandpass", 210, 1.1, { to: 900, at: 0.12, until: 0.39 }), s.swell(0.12, 0.265, 0.008, 0.04));
  }, 2),
  // Cold drawn in and blown out over the blocks.
  "wind.breath": fx(620, -10, (s) => {
    s.chain(s.noise(0, 0.24), s.filter("bandpass", 1500, 0.9, { to: 2600, at: 0, until: 0.22 }), s.swell(0, 0.2, 0.01, 0.03, 0.4));
    s.chain(s.noise(0.26, 0.36), s.filter("bandpass", 2400, 0.8, { to: 700, at: 0.26, until: 0.6 }), s.swell(0.26, 0.06, 0.08, 0.2));
  }, 1),
  // What it lands with: light, and a stone out of her wall. The pick's iron is `hit.foe`.
  "hit.light": fx(260, -2, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "highpass", freq: s.vary(2600, 0.06), attack: 0.0006, peak: 0.55 });
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 5200, to: 2200, q: 1.4, attack: 0.001, peak: 0.45 });
    glow(s, 0, 990, 0.2, 0.8);
    thump(s, 0, 130, 0.07, 0.45);
  }),
  "hit.flung": fx(200, -1, (s) => {
    knock(s, 0, 480, 0.06);
    knock(s, 0.045, 610, 0.04, 0.35);
    thump(s, 0, 120, 0.08, 0.6);
    grit(s, 0.004, 0.13, 14, 700, 2600, [-14, -5]);
  }),
  // What it lands on, under the other: stone chips, a hide gives, a shell cracks, a man grunts into his coat.
  "body.stone": fx(300, -4, (s) => {
    knock(s, 0, 260, 0.08, 0.8);
    s.grains({ at: 0.01, span: 0.26, count: 20, dur: [0.004, 0.016], freq: [900, 3600], q: 3, db: [-16, -4], accel: 1.7 });
  }),
  "body.hide": fx(210, -4, (s) => {
    s.burst({ at: 0, dur: 0.07, type: "lowpass", freq: s.vary(720, 0.1), q: 0.7, attack: 0.0012 });
    s.tone({ type: "triangle", freq: s.vary(215, 0.06), to: 120, at: 0, dur: 0.09, attack: 0.002, peak: 0.6 });
    s.chain(s.osc("sawtooth", s.vary(330, 0.08), 0.035, 0.13, 205), s.filter("bandpass", 900, 2.2), s.swell(0.035, 0.02, 0.02, 0.07, 0.2));
  }),
  "body.shell": fx(190, -4, (s) => {
    for (const [at, p] of [[0, 1], [0.022, 0.6], [0.05, 0.4]] as const) s.burst({ at, dur: 0.018, type: "bandpass", freq: s.vary(1750, 0.12), q: 3.2, attack: 0.0004, peak: p });
    s.modal(0, [{ f: s.vary(620, 0.05), decay: 0.05, amp: 0.7 }, { f: 1490, decay: 0.03, amp: 0.4 }]);
    s.grains({ at: 0.02, span: 0.13, count: 12, dur: [0.002, 0.006], freq: [2200, 5200], q: 3, db: [-14, -5] });
  }),
  "body.man": fx(230, -4, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(820, 0.1), q: 0.8, attack: 0.001, peak: 0.9 });
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2400, q: 1.4, attack: 0.0005, peak: 0.4 });
    s.chain(s.osc("sawtooth", s.vary(148, 0.07), 0.03, 0.15, 104), s.filter("bandpass", s.vary(610, 0.06), 2.4), s.swell(0.03, 0.02, 0.03, 0.08, 0.3));
  }),
  // A heavy one: the floor takes it too.
  "blow.deep": fx(420, -1, (s) => {
    thump(s, 0, 112, 0.3, 0.85);
    s.burst({ at: 0, dur: 0.18, type: "lowpass", freq: 420, q: 0.8, attack: 0.001, peak: 1.1 });
    grit(s, 0.05, 0.32, 18, 260, 1500, [-22, -11], 1.2);
  }),
  // A Fieldstone rolls down to its block.
  "move.roll": fx(440, -6, (s) => {
    for (let i = 0; i < 7; i++) knock(s, 0.42 * (1 - (1 - i / 7) ** 1.35), s.vary(180, 0.14), 0.05, 0.4 + i * 0.08);
    s.chain(s.noise(0, 0.43), s.filter("lowpass", 480, 0.8), s.swell(0, 0.3, 0.06, 0.06, 0.4));
  }),
  // Things dragged along the course.
  "move.drag": fx(380, -6, (s) => {
    s.chain(s.noise(0, 0.36), s.filter("bandpass", s.vary(330, 0.06), 1.8, { to: 560, at: 0, until: 0.33 }), s.swell(0, 0.07, 0.2, 0.09));
    grit(s, 0.02, 0.3, 20, 500, 2000, [-18, -8], 1);
    knock(s, 0.33, 210, 0.05, 0.6);
  }),
  // Somebody digs himself in, or up: earth and small stones thrown.
  "move.dig": fx(560, -5, (s) => {
    for (const at of [0, 0.17, 0.33]) {
      s.burst({ at, dur: 0.09, type: "lowpass", freq: s.vary(620, 0.1), q: 0.8, attack: 0.004, peak: 0.8 });
      grit(s, at + 0.03, 0.17, 14, 400, 2200, [-15, -5], 1.2);
    }
    thump(s, 0.33, 95, 0.14, 0.6);
  }, 2),
  // Before a boss: grit runs down and small stones with it, slower and slower.
  "move.trickle": fx(520, -12, (s) => {
    grit(s, 0, 0.42, 26, 1400, 5200, [-16, -6], 0.7);
    [0, 0.09, 0.18, 0.32].forEach((at, i) => knock(s, at, s.vary(900, 0.08) * (1 - i * 0.06), 0.03, 0.8 - i * 0.12));
  }),
  // The last of them, alone: it strikes, and twice more, hardly heard.
  "move.pebble": fx(420, -11, (s) => {
    const f = s.vary(760, 0.08);
    [[0, 0.9], [0.13, 0.34], [0.22, 0.12]].forEach(([at, peak], i) => knock(s, at!, f * (1 + i * 0.05), 0.04, peak!));
  }),
  // The King's staff is set on a block: iron and oak on stone, and the crack that runs from it.
  "king.staff": fx(620, -2, (s) => {
    thump(s, 0, 78, 0.24);
    knock(s, 0, 170, 0.12, 0.8);
    iron(s, 0, 262, 0.5, 0.35);
    s.grains({ at: 0.03, span: 0.2, count: 22, dur: [0.002, 0.008], freq: [1200, 4200], q: 3, db: [-16, -5], accel: 0.8 });
  }, 1),
  // His blow under the floor: it runs, nearer and nearer, and breaks up through the block.
  "king.under": fx(700, -4, (s) => {
    s.chain(s.osc("sawtooth", 46, 0, 0.44, 92), s.filter("lowpass", 240, 1.4, { to: 620, at: 0, until: 0.4 }), s.swell(0, 0.38, 0.01, 0.05, 0.42));
    s.chain(s.noise(0, 0.44), s.filter("lowpass", 260, 1, { to: 900, at: 0, until: 0.4 }), s.swell(0, 0.38, 0.01, 0.05, 0.3));
    s.burst({ at: 0.4, dur: 0.2, type: "lowpass", freq: 1100, q: 0.8, attack: 0.001, peak: 0.9 });
    grit(s, 0.4, 0.26, 34, 400, 3000, [-13, -2], 1);
  }, 1),

  // ---- The run
  // What is won and gained lies under a heavy blow and over the hand (2026-12-23): lampstone's high clear notes carry, and
  // the chime of a fight won and a keepsake taken were louder than the heaviest blow of the fight.
  // A fight starts: a low horn over a drum.
  "fight.start": fx(720, -3, (s) => {
    thump(s, 0, 58, 0.45);
    s.burst({ at: 0, dur: 0.5, type: "lowpass", freq: 200, q: 0.9, attack: 0.004, peak: 0.7 });
    s.brushed(146.8, 0, 0.55, 0.6);
    s.brushed(110, 0.02, 0.5, 0.4);
  }, 1),
  // A fight won: two lampstone chimes, rising.
  "fight.won": fx(920, -8, (s) => {
    knock(s, 0, 200, 0.1, 0.5);
    glow(s, 0, 587.3, 0.6, 0.7);
    glow(s, 0.14, 880, 0.6, 0.7);
  }, 1),
  // The forge raises a card: two hammer blows on an anvil.
  "forge.raise": fx(920, -5, (s) => {
    iron(s, 0, 980, 0.7);
    thump(s, 0, 120, 0.08, 0.6);
    iron(s, 0.22, 990, 0.5, 0.6);
  }, 1),
  "keepsake.take": fx(620, -10, (s) => {
    glow(s, 0, 740, 0.5);
    glow(s, 0.08, 1108.7, 0.45, 0.7);
  }, 1),
  // A keepsake wakes: one small glint.
  "keepsake.wake": fx(280, -9, (s) => glow(s, 0, 1480, 0.22, 0.7)),
  // A piece of the kit: set down solidly, and a two-note call.
  "kit.take": fx(620, -5, (s) => {
    knock(s, 0, 160, 0.12);
    s.brushed(196, 0.04, 0.4, 0.5);
    s.brushed(293.7, 0.12, 0.4, 0.45);
  }, 1),
  // A new day: a soft open fifth and a glint of light.
  "day.dawn": fx(1220, -8, (s) => {
    s.brushed(196, 0, 1.0, 0.5);
    s.brushed(293.7, 0.15, 0.9, 0.4);
    glow(s, 0.3, 1174.7, 0.6, 0.2);
  }, 1),
  // She drops into the bunk's bed: her weight on straw, and the quilt after it.
  "night.bed": fx(320, -4, (s) => {
    s.burst({ at: 0, dur: 0.07, type: "lowpass", freq: 620, q: 0.7, attack: 0.002 });
    thump(s, 0, 120, 0.12, 0.7);
    swish(s, 0.04, 0.22, 1700, 700, 0.35);
  }),
  // The lamp blown out: one breath, and its flame gone.
  "night.lamp": fx(240, -11, (s) => {
    swish(s, 0, 0.17, 1500, 480);
    s.burst({ at: 0.12, dur: 0.012, type: "bandpass", freq: 2600, q: 1.2, attack: 0.001, peak: 0.35 });
  }),
  // A card goes on the fire: it catches with a rush, and crackles away.
  "night.burn": fx(680, -5, (s) => {
    swish(s, 0, 0.34, 420, 1500);
    s.burst({ at: 0, dur: 0.22, type: "lowpass", freq: 520, q: 0.7, attack: 0.03, peak: 0.6 });
    grit(s, 0.08, 0.56, 30, 1100, 4600, [-16, -4], 0.8);
  }),
  // An act starts: three notes going down, and the ground.
  "act.deeper": fx(1420, 0, (s) => {
    s.brushed(220, 0, 0.5, 0.6);
    s.brushed(164.8, 0.3, 0.6, 0.6);
    s.brushed(110, 0.6, 0.75, 0.7);
    thump(s, 0.6, 80, 0.6, 0.8);
  }, 1),
  "run.won": fx(1420, 0, (s) => {
    knock(s, 0, 150, 0.15, 0.6);
    s.brushed(261.6, 0, 1.2, 0.5);
    s.brushed(392, 0.08, 1.1, 0.45);
    s.brushed(523.3, 0.16, 1.0, 0.4);
    glow(s, 0.3, 1046.5, 0.8, 0.3);
  }, 1),
  "run.lost": fx(1120, 0, (s) => {
    s.tone({ type: "triangle", freq: 185, to: 110, at: 0, dur: 0.7, attack: 0.01 });
    s.tone({ type: "sine", freq: 92.5, to: 55, at: 0, dur: 0.8, attack: 0.01, peak: 0.35 });
    grit(s, 0.3, 0.6, 30, 200, 1500, [-20, -8], 0.8);
  }, 1),

  // ---- The stall by the road
  // A ware comes up off its board: the wood lets it go, and a breath of air under it. It is heard at every ware the pointer passes, so it is quiet.
  "stall.lift": fx(130, -15, (s) => {
    knock(s, 0, 340, 0.035, 0.7);
    swish(s, 0.008, 0.1, 700, 1900, 0.5);
  }),
  // A ware hung under the cart, set swinging: it knocks on its hook, and once more as it comes back.
  "stall.sways": fx(720, -17.5, (s) => {
    for (const [at, peak] of [[0, 1], [0.54, 0.4]] as const) {
      knock(s, at, 290, 0.07, 0.8 * peak);
      iron(s, at + 0.012, 1050, 0.11, 0.3 * peak);
    }
  }),
  // A gust along the cloth: it fills, its hem flaps, and it hangs again.
  "stall.cloth": fx(1700, -25, (s) => {
    for (const [f, q] of [[430, 0.9], [950, 1.1]] as const) s.chain(s.noise(0, 1.7), s.filter("bandpass", s.vary(f, 0.08), q), s.swell(0, 0.6, 0.15, 0.9, f < 500 ? 0.8 : 0.35));
    for (const at of [0.5, 0.68, 0.83, 1.02]) s.burst({ at: s.vary(at, 0.03), dur: 0.07, type: "lowpass", freq: s.vary(900, 0.12), q: 0.8, attack: 0.008, peak: 0.9 - 0.45 * at });
  }),
  // The carter's dog lifts his head, and the tag at his neck tells of it.
  "dog.tag": fx(300, -23, (s) => {
    for (const [at, f, peak] of [[0, 3900, 0.7], [0.055, 4350, 1], [0.13, 3700, 0.5], [0.2, 4200, 0.25]] as const) s.modal(at, [{ f: s.vary(f, 0.02), decay: 0.07, amp: peak * 0.6 }, { f: s.vary(f * 1.52, 0.02), decay: 0.04, amp: peak * 0.25 }]);
  }),
  // His tail on the ground as he wags, each time it comes down (client/skin/stall-things.ts `mindsAt`: every fourth step), softer and softer.
  "dog.tail": fx(1130, -18, (s) => {
    for (const [i, peak] of [1, 0.75, 0.5, 0.3].entries()) {
      thump(s, i * 0.333, 125, 0.08, 0.9 * peak);
      s.burst({ at: i * 0.333, dur: 0.05, type: "lowpass", freq: s.vary(700, 0.1), q: 0.7, attack: 0.002, peak: 0.5 * peak });
    }
  }),
  // A card pushed through the slot of the honesty box: its paper over the wood, and its edge on the box's floor.
  "stall.slot": fx(240, -5, (s) => {
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: s.vary(1900, 0.06), q: 1.3, attack: 0.0006, peak: 0.6 });
    swish(s, 0, 0.09, 3000, 1300, 0.7);
    knock(s, 0.085, 250, 0.1, 0.9);
    s.tone({ type: "triangle", freq: s.vary(380, 0.04), to: 330, at: 0.085, dur: 0.07, peak: 0.4, attack: 0.002 });
  }),
  // One coin through the slot: it rings on the iron of the lid, and drops on the wood under it.
  "stall.coin": fx(260, -8, (s) => {
    const f = s.vary(3100, 0.03);
    s.modal(0, [
      { f, decay: 0.11, amp: 0.5 },
      { f: f * 1.62, decay: 0.07, amp: 0.3 },
      { f: f * 2.4, decay: 0.04, amp: 0.15 },
    ]);
    s.burst({ at: 0, dur: 0.005, type: "highpass", freq: 5000, attack: 0.0004, peak: 0.35 });
    knock(s, 0.055, 310, 0.06, 0.8);
  }),
  // The crusher's stones go round twice on a card: each turn a heave of stone on stone, the grit under it, and a stop.
  "stall.mill": fx(460, -3, (s) => {
    for (const [at, f] of [[0, 210], [0.15, 250]] as const) {
      scrape(s, at, 0.13, f, f * 2.1, 0.9);
      grit(s, at + 0.02, 0.12, 22, 500, 2600, [-14, -4]);
      knock(s, at + 0.13, f, 0.08, 0.8);
    }
    grit(s, 0.3, 0.14, 9, 1200, 3800, [-20, -10]);
  }),
  // The wind over the meadow, met by who comes up out of the ground: it is there with the grass, bends it, and goes by.
  "climb.wind": fx(2100, -18, (s) => {
    for (const [f, to, peak] of [[260, 420, 1], [720, 1050, 0.45]] as const) s.chain(s.noise(0, 2.1), s.filter("bandpass", f, 0.8, { to, at: 0, until: 0.7 }), s.swell(0, 0.62, 0.3, 1.1, peak));
    s.chain(s.noise(0.3, 1.5), s.filter("bandpass", 3100, 0.7), s.swell(0.3, 0.45, 0.1, 0.9, 0.1));
  }, 1),
  // ---- Going on
  // A boot on turf and stone: its heel, then its sole, and a little grit under it.
  "walk.step": fx(150, -7, (s) => {
    s.footfall(0, 1, s.vary(560, 0.1));
    s.footfall(0.034, 0.5, s.vary(1150, 0.1));
    grit(s, 0.01, 0.07, 6, 900, 2600, [-20, -10]);
  }),
  // Into a place: two steps on a stone floor, the second farther in, and the air of the room.
  "page.in": fx(620, -6, (s) => {
    s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 320, to: 180, q: 0.8, attack: 0.09, peak: 0.35 });
    s.footfall(0.02, 1, s.vary(520, 0.06));
    knock(s, 0.02, 170, 0.09, 0.5);
    s.footfall(0.24, 0.6, s.vary(470, 0.06));
    knock(s, 0.24, 150, 0.1, 0.28);
  }, 2),
  // Back to the map: a breath of air drawn down into the hill, and the place set home in its room as it gets there
  // (client/turns.ts: 380 ms, small by 300).
  "page.out": fx(520, -9, (s) => {
    s.burst({ at: 0, dur: 0.34, type: "bandpass", freq: 760, to: 240, q: 0.9, attack: 0.12, peak: 0.6 });
    knock(s, 0.3, 230, 0.08, 0.6);
    grit(s, 0.31, 0.12, 7, 700, 2200, [-20, -10]);
  }, 2),

  // ---- The interface
  // A control pressed: a small stone pushed home.
  "ui.press": fx(110, -8, (s) => {
    knock(s, 0, 430, 0.045, 0.8);
    s.burst({ at: 0, dur: 0.008, type: "bandpass", freq: 2600, q: 1.3, attack: 0.0005, peak: 0.45 });
  }),
  // The pointer comes to a foe, a stop or a block (2026-12-23, as asked: "with a soft tick, a little lower for a big one").
  "ui.over": over(1),
  "ui.over.big": over(0.62),
  // The night, far off: each low under everything else, with the air between it and her taking the top off.
  // An owl over the meadow: one long note, a breath, then a shaking one that falls.
  "far.owl": fx(2300, -17, (s) => {
    const hoot = (at: number, dur: number, f: number, to: number, peak: number) => {
      s.chain(s.osc("sine", f, at, dur, to), s.swell(at, 0.07, dur * 0.5, dur * 0.4, peak));
      s.chain(s.osc("sine", f * 2, at, dur, to * 2), s.swell(at, 0.09, dur * 0.4, dur * 0.4, peak * 0.12));
      s.burst({ at, dur, type: "bandpass", freq: f * 1.5, q: 2, attack: 0.08, peak: peak * 0.1 });
    };
    const f = s.vary(430, 0.05);
    hoot(0, 0.52, f * 0.97, f, 0.9);
    hoot(0.95, 0.12, f * 0.94, f * 0.96, 0.4);
    for (let i = 0; i < 6; i++) hoot(1.12 + i * 0.105, 0.13, f * (1.03 - i * 0.008), f * (1.02 - i * 0.012), 0.95 - i * 0.1);
  }, 2),
  // A drop falls into standing water: its note goes up as the water shuts over it, and the rock gives it back twice.
  "far.drip": fx(900, -17, (s) => {
    const f = s.vary(880, 0.12);
    [[0, 1], [0.17, 0.3], [0.36, 0.12]].forEach(([at, peak]) => {
      s.tone({ type: "sine", freq: f, to: f * 1.9, at: at!, dur: 0.09, peak: peak!, attack: 0.003 });
      s.tone({ type: "sine", freq: f * 0.5, to: f * 0.62, at: at! + 0.02, dur: 0.16, peak: peak! * 0.35, attack: 0.006 });
    });
  }),
  // A stone comes loose somewhere below: it strikes, strikes again lower down, and rolls out.
  "far.stone": fx(1300, -16, (s) => {
    const f = s.vary(210, 0.12);
    [[0, 1], [0.31, 0.6], [0.52, 0.42], [0.66, 0.25], [0.75, 0.15]].forEach(([at, peak], i) => knock(s, at!, f * (1 - i * 0.04), 0.13, peak! * 0.8));
    grit(s, 0.7, 0.45, 9, 500, 1300, [-30, -20], 0.8);
  }),
  // One of the King's miners strikes the rock below, as under a fight (miners.ts), and the galleries give it back.
  "far.knock": fx(1100, -14, (s) => strike(s, 0, { rock: s.vary(675, 0.1), side: 0, loud: 0.5, cut: 1700, echo: 0.5 })),
  // Her No (client/no.ts): the pick on stone it does not go into, dull, and one chip that lands.
  "ui.no": fx(200, -5, (s) => {
    knock(s, 0.06, 300, 0.05, 1);
    s.burst({ at: 0.06, dur: 0.008, type: "bandpass", freq: s.vary(2400, 0.06), q: 1.4, attack: 0.0006, peak: 0.35 });
    knock(s, 0.17, 1500, 0.015, 0.22);
  }),
  // And her purse's: turned out, a flap of leather, and the one coin in it rolls.
  "ui.purse": fx(340, -8, (s) => {
    const f = s.vary(2350, 0.02);
    s.burst({ at: 0.05, dur: 0.05, type: "lowpass", freq: 620, attack: 0.004, peak: 0.7 });
    [[0.13, 1], [0.19, 0.3], [0.235, 0.24], [0.27, 0.18], [0.297, 0.12]].forEach(([at, amp]) => s.modal(at!, [{ f, decay: 0.05, amp: amp! * 0.6 }, { f: f * 1.51, decay: 0.035, amp: amp! * 0.4 }]));
  }),
  // The hand is full: a dull refusal.
  // Something knocks behind the title's shut gate: a fist on thick oak, its bars jumping in their holes, and the vault behind it
  // giving the blow back.
  "gate.knock": fx(560, 1, (s) => {
    const f = s.vary(126, 0.03);
    s.modal(0, [
      { f, decay: 0.2, amp: 0.8 },
      { f: f * 2.71, decay: 0.12, amp: 0.55 },
      { f: f * 4.6, decay: 0.07, amp: 0.3 },
      { f: f * 7.3, decay: 0.03, amp: 0.15 },
    ]);
    thump(s, 0.002, 96, 0.2, 0.7);
    s.burst({ at: 0, dur: 0.035, type: "bandpass", freq: 880, q: 0.8, attack: 0.0008, peak: 0.6 });
    s.grains({ at: 0.025, span: 0.15, count: 8, dur: [0.003, 0.008], freq: [1300, 3400], q: 5, db: [-24, -14] });
    s.burst({ at: 0.03, dur: 0.48, type: "lowpass", freq: 460, q: 0.7, attack: 0.03, peak: 0.16 });
  }),
  "ui.full": fx(120, -2, (s) => {
    s.tone({ type: "triangle", freq: 220, to: 180, at: 0, dur: 0.07, attack: 0.001 });
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 400, attack: 0.0008, peak: 0.5 });
  }),
};

/**
 * How many throws of its dice a sound leaves out before it is drawn, so that its takes are as loud as each other within
 * 1.5 dB (2026-12-23, as asked; audio.test.ts holds it). Written by `node tools/audio/takes.ts --game delve`: to be run
 * again when a sound here is drawn anew.
 */
const THROWS: { readonly [K in DelveSound]?: number } = {
  "card.shuffle": 1, "card.over": 2, "card.home": 1, "card.spent": 4, "course.quiet": 2, "course.frost": 2, "ore.lands": 1, "noise.stirs": 2, "fire.stone": 16, "noise.tell": 1, "hit.guarded": 5, "hero.lamp": 5, "foe.climbs": 1,
  "foe.chalk": 1, "foe.flee": 1, "swing.light": 2, "wind.arm": 2, "wind.shell": 10, "body.man": 6, "blow.deep": 1, "move.dig": 1, "night.lamp": 4, "night.burn": 2, "stall.sways": 1, "walk.step": 2, "ui.over": 2,
};

export const PATCHES = Object.fromEntries(
  Object.entries<Patch>(DRAWN).map(([id, p]) => [id, { ...p, draw: (s: Synth) => {
    for (let n = THROWS[id as DelveSound] ?? 0; n > 0; n--) s.rng();
    p.draw(s);
  } }]),
) as { readonly [K in DelveSound]: Patch };

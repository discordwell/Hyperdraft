// Every effect sound as a seeded patch (SPEC §8.7's table). The table is
// mapped over audio/cues.ts's SoundId, so a cue with no patch fails the
// typecheck. render-sfx.ts renders each patch's variants; `variants` is 3 for
// the sounds that repeat most and 1 for the stings, which work as motifs.
//
// owner 2026-12-02, BRIEF §5: sound effects are synthesized; no samples are downloaded.

import type { SoundId } from "../../src/audio/cues.ts";
import type { Synth } from "./synth.ts";

export type Patch = {
  /** Render length, tail included. */
  readonly ms: number;
  readonly variants: 1 | 2 | 3;
  /** dB under its bus's peak and loudness ceiling (render-sfx.ts), so a pencil sits under a punch. The bus is `busOf(id)`. */
  readonly level: number;
  readonly draw: (s: Synth) => void;
};

const fx = (ms: number, level: number, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Patch => ({ ms, variants, level, draw });

/** A paper swish: band-passed noise whose band falls. */
function swish(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 1.1, attack: dur * 0.22, peak });
}

/** A paper slap with a low body. */
function slap(s: Synth, at: number, body: number): void {
  s.burst({ at, dur: 0.03, type: "lowpass", freq: s.vary(3200, 0.08), q: 0.8, attack: 0.0008 });
  s.burst({ at, dur: 0.012, type: "highpass", freq: 2500, q: 0.7, attack: 0.0005, peak: 0.5 });
  s.tone({ type: "sine", freq: s.vary(body, 0.05), to: body * 0.75, at, dur: 0.11, peak: 0.9, attack: 0.002 });
}

/** A tear: dense grains through a band that falls. */
function tear(s: Synth, at: number, dur: number, count: number): void {
  s.grains({ at, span: dur, count, dur: [0.004, 0.014], freq: [900, 3600], q: 2.5, db: [-8, 0], accel: 0.85 });
  s.burst({ at, dur, type: "bandpass", freq: 3000, to: 800, q: 3, attack: dur * 0.3, peak: 0.35 });
}

/** A pin or a pair's tab: a short 800 Hz pulse with its 1.6 kHz overtone. */
function pin(s: Synth, at: number): void {
  const f = s.vary(800, 0.02);
  s.tone({ type: "triangle", freq: f, at, dur: 0.055, attack: 0.001 });
  s.tone({ type: "sine", freq: f * 2, at, dur: 0.04, peak: 0.45, attack: 0.001 });
  s.burst({ at, dur: 0.006, type: "highpass", freq: 3000, attack: 0.0005, peak: 0.3 });
}

/** A click: a 36 ms burst with a little body. */
function click(s: Synth, at: number, freq: number): void {
  s.burst({ at, dur: 0.03, type: "bandpass", freq: s.vary(freq, 0.08), q: 1.6, attack: 0.0006 });
  s.tone({ type: "sine", freq: s.vary(210, 0.1), at, dur: 0.03, peak: 0.25, attack: 0.001 });
}

/** A struck mallet note: a sine and its marimba partial. */
function mallet(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  s.modal(at, [
    { f, decay: dur, amp: peak },
    { f: f * 3.93, decay: dur * 0.35, amp: peak * 0.22 },
    { f: f * 2, decay: dur * 0.5, amp: peak * 0.18 },
  ]);
  s.burst({ at, dur: 0.008, type: "bandpass", freq: f * 6, q: 1, attack: 0.0005, peak: peak * 0.2 });
}

/** A stamp: a slap with an 80 Hz sine. */
function stamp(s: Synth, at: number): void {
  slap(s, at, 80);
}

/** Pen pulses: short bands between 700 and 2,200 Hz, with a little nib hiss (`hiss` 0 for a pencil's graphite). */
function scratch(s: Synth, dur: number, count: number, hi: number, hiss: number): void {
  s.grains({ at: 0, span: dur, count, dur: [0.008, 0.02], freq: [700, hi], q: 6, db: [-6, 0], type: "bandpass" });
  if (hiss > 0) s.burst({ at: 0, dur, type: "bandpass", freq: 3000, q: 1.5, attack: dur * 0.3, peak: hiss });
}

export const PATCHES: { readonly [K in SoundId]: Patch } = {
  // Cards
  "card.draw": fx(140, -4, (s) => swish(s, 0, s.vary(0.1, 0.1), 2600, 740)),
  "card.play": fx(90, -3, (s) => {
    s.burst({ at: 0, dur: 0.036, type: "bandpass", freq: s.vary(2400, 0.06), q: 1.2, attack: 0.0006 });
    s.tone({ type: "sine", freq: s.vary(1200, 0.03), at: 0, dur: 0.06, peak: 0.4, attack: 0.001 });
    s.tone({ type: "sine", freq: 160, to: 110, at: 0, dur: 0.05, peak: 0.35, attack: 0.001 });
  }),
  "card.discard": fx(160, -6, (s) => swish(s, 0, 0.12, 1800, 900, 0.9)),
  "card.gather": fx(200, -5, (s) => {
    swish(s, 0, 0.12, 1800, 900, 0.9);
    swish(s, 0.03, 0.12, 1700, 850, 0.8);
  }),
  "card.exhaust": fx(360, -4, (s) => {
    // The match flare, then the paper crumples as the ink eats it.
    s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: s.vary(3000, 0.05), q: 1.8, attack: 0.004 });
    s.burst({ at: 0.01, dur: 0.2, type: "lowpass", freq: 900, q: 0.7, attack: 0.03, peak: 0.35 });
    s.grains({ at: 0.08, span: 0.2, count: 22, dur: [0.003, 0.012], freq: [1200, 4200], q: 2, db: [-10, -1] });
  }),
  "card.pin": fx(90, -6, (s) => pin(s, 0)),
  "card.pair": fx(100, -6, (s) => {
    pin(s, 0);
    pin(s, 0.013);
  }),
  "card.tap": fx(60, -8, (s) => click(s, 0, 3200)),
  "card.flick": fx(110, -8, (s) => {
    s.burst({ at: 0, dur: 0.076, type: "bandpass", freq: s.vary(3400, 0.05), to: 1500, q: 5, attack: 0.008 });
  }),
  "card.shuffle": fx(460, -5, (s) => {
    // A riffle: grains that bunch toward the end, levels within 2 dB.
    const count = 18 + Math.floor(s.rng() * 23);
    s.grains({ at: 0, span: 0.38, count, dur: [0.01, 0.022], freq: [2000, 4000], q: 1.4, db: [-2, 0], accel: 0.8 });
    s.burst({ at: 0.36, dur: 0.05, type: "lowpass", freq: 1800, attack: 0.002, peak: 0.6 });
  }),
  "card.slap": fx(150, -3, (s) => slap(s, 0, 80)),
  "card.slide": fx(200, -7, (s) => {
    s.burst({ at: 0, dur: 0.15, type: "bandpass", freq: s.vary(1200, 0.08), to: 1700, q: 0.7, attack: 0.06 });
  }),
  "card.rip": fx(300, -4, (s) => tear(s, 0, 0.25, 40)),

  // Units
  "hit.attack": fx(180, 0, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.8, attack: 0.0006 });
    s.burst({ at: 0, dur: 0.11, type: "lowpass", freq: 700, q: 0.8, attack: 0.001, peak: 0.6 });
    s.tone({ type: "sine", freq: s.vary(112, 0.05), to: 54, at: 0, dur: 0.11, attack: 0.001 });
  }),
  "hit.other": fx(220, -1, (s) => {
    s.tone({ type: "sine", freq: s.vary(55, 0.05), to: 40, at: 0, dur: 0.144, attack: 0.002 });
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 400, attack: 0.0008, peak: 0.7 });
    s.grains({ at: 0.005, span: 0.12, count: 9, dur: [0.004, 0.01], freq: [300, 900], q: 1, db: [-14, -6], type: "lowpass" });
  }),
  "hit.blocked": fx(130, -2, (s) => {
    s.modal(0, [
      { f: s.vary(1300, 0.04), decay: 0.07, amp: 0.7 },
      { f: s.vary(190, 0.04), decay: 0.06, amp: 0.9 },
      { f: 2730, decay: 0.03, amp: 0.15 },
    ]);
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 2000, q: 1, attack: 0.0005, peak: 0.5 });
  }),
  "block.gain": fx(100, -5, (s) => {
    const f = s.vary(880, 0.03);
    s.modal(0, [
      { f, decay: 0.06, amp: 0.8 },
      { f: f * 2.43, decay: 0.03, amp: 0.3 },
    ]);
    s.burst({ at: 0, dur: 0.008, type: "bandpass", freq: 2500, q: 1, attack: 0.0005, peak: 0.4 });
  }),
  "status.grit": fx(110, -5, (s) => {
    // A knuckle crack: a few bright snaps over a small pop.
    for (let i = 0; i < 3; i++) s.burst({ at: i * s.vary(0.018, 0.3), dur: 0.005, type: "bandpass", freq: s.vary(2600, 0.2), q: 1.2, attack: 0.0004, peak: s.vary(0.9, 0.1) });
    s.tone({ type: "sine", freq: 160, to: 100, at: 0, dur: 0.04, peak: 0.4, attack: 0.001 });
  }),
  "status.exposed": fx(220, -6, (s) => {
    s.grains({ at: 0, span: 0.18, count: 30, dur: [0.004, 0.012], freq: [900, 2600], q: 1.5, db: [-9, 0], accel: 0.9 });
    s.burst({ at: 0, dur: 0.18, type: "bandpass", freq: 1200, to: 2500, q: 1, attack: 0.03, peak: 0.3 });
  }),
  "status.shaken": fx(240, -8, (s) => {
    const o = s.osc("triangle", s.vary(330, 0.03), 0, 0.2);
    const trem = s.ctx.createGain();
    const lfo = s.osc("square", 18, 0, 0.2);
    const depth = s.ctx.createGain();
    depth.gain.value = 0.45;
    trem.gain.value = 0.55;
    lfo.connect(depth).connect(trem.gain);
    s.chain(o, trem, s.swell(0, 0.02, 0.12, 0.06));
  }),
  "status.bleed": fx(130, -6, (s) => {
    s.tone({ type: "sine", freq: s.vary(600, 0.05), to: 190, at: 0, dur: 0.09, attack: 0.001 });
    s.burst({ at: 0, dur: 0.005, type: "highpass", freq: 3000, attack: 0.0004, peak: 0.2 });
  }),
  heal: fx(200, -8, (s) => {
    s.tone({ type: "sine", freq: 330, at: 0, dur: 0.11, attack: 0.02, peak: 0.8 });
    s.tone({ type: "sine", freq: 440, at: 0.05, dur: 0.1, attack: 0.02, peak: 0.8 });
  }),
  "energy.gain": fx(130, -7, (s) => {
    // A match strike: the scratch, then the flare.
    s.burst({ at: 0, dur: 0.02, type: "highpass", freq: s.vary(2500, 0.1), attack: 0.002 });
    s.burst({ at: 0.012, dur: 0.012, type: "highpass", freq: 3200, attack: 0.001, peak: 0.6 });
    s.burst({ at: 0.025, dur: 0.06, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.9, attack: 0.008, peak: 0.55 });
  }),
  "drink.pour": fx(240, -6, (s) => {
    s.burst({ at: 0, dur: 0.18, type: "bandpass", freq: 450, to: 1300, q: 4, attack: 0.03 });
    const bubbles = 5 + Math.floor(s.rng() * 3);
    for (let i = 0; i < bubbles; i++) {
      const at = 0.02 + i * s.vary(0.028, 0.25);
      const f = s.between(400, 900);
      s.tone({ type: "sine", freq: f, to: f * 1.6, at, dur: 0.012, peak: 0.35, attack: 0.001 });
    }
  }),

  // Interface
  "ui.drawer": fx(220, -3, (s) => {
    s.burst({ at: 0, dur: 0.16, type: "lowpass", freq: s.vary(700, 0.08), q: 0.9, attack: 0.04 });
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 300, q: 2, attack: 0.05, peak: 0.6 });
    s.modal(0.15, [{ f: 140, decay: 0.05, amp: 0.7 }]);
  }),
  "ui.lock": fx(120, -3, (s) => {
    for (const [at, f] of [
      [0, 650],
      [0.05, 1200],
    ] as const) {
      const o = s.osc("square", f, at, 0.006);
      s.chain(o, s.filter("bandpass", f, 3), s.env(at, 0.0005, 0.03));
    }
  }),
  "ui.thud": fx(180, 0, (s) => {
    s.tone({ type: "sine", freq: s.vary(90, 0.03), to: 70, at: 0, dur: 0.15, attack: 0.003 });
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 300, attack: 0.001, peak: 0.4 });
  }),
  "ui.stamp": fx(160, 0, (s) => stamp(s, 0)),

  // Bodies
  "step.foot": fx(140, -6, (s) => {
    s.footfall(0, 1, s.vary(650, 0.1));
    s.footfall(0.038, 0.55, s.vary(1300, 0.1));
  }),
  "step.scurry": fx(260, -8, (s) => {
    for (let i = 0; i < 4; i++) s.burst({ at: i * s.vary(0.05, 0.2), dur: 0.01, type: "bandpass", freq: s.vary(2600, 0.2), q: 1.5, attack: 0.0005, peak: s.vary(0.8, 0.15) });
  }),
  "step.away": fx(420, -7, (s) => {
    s.footfall(0, 0.9, 700);
    s.footfall(0.038, 0.5, 1300);
    s.footfall(0.24, 0.45, 600);
    s.footfall(0.278, 0.25, 1100);
  }),
  "body.fall": fx(320, 0, (s) => {
    s.burst({ at: 0, dur: 0.135, type: "lowpass", freq: s.vary(400, 0.1), q: 0.8, attack: 0.003 });
    s.tone({ type: "sine", freq: s.vary(72, 0.04), to: 45, at: 0.01, dur: 0.25, attack: 0.002 });
  }),

  // Relics
  "relic.tick": fx(130, -6, (s) => {
    const n = s.noise(0, 0.004);
    for (const f of [410, 780]) s.chain(n, s.filter("bandpass", s.vary(f, 0.02), 30), s.env(0, 0.0005, 0.09, 6));
    s.burst({ at: 0, dur: 0.004, type: "highpass", freq: 2000, attack: 0.0004, peak: 0.15 });
  }),
  "relic.set": fx(260, -4, (s) => {
    const n = s.noise(0, 0.006);
    for (const f of [410, 780]) s.chain(n, s.filter("bandpass", f, 60), s.env(0, 0.0005, 0.18, 9));
    s.modal(0, [
      { f: 410, decay: 0.18, amp: 0.25 },
      { f: 780, decay: 0.14, amp: 0.15 },
    ]);
  }, 1),

  // Paper
  "paper.flick": fx(80, -9, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(2500, 0.08), to: 4000, q: 3, attack: 0.006 });
  }),
  "paper.tear": fx(360, -4, (s) => tear(s, 0, 0.3, 55)),
  "paper.crumple": fx(300, -5, (s) => {
    s.grains({ at: 0, span: 0.25, count: 45, dur: [0.002, 0.01], freq: [1000, 5000], q: 1.8, db: [-12, 0] });
    s.burst({ at: 0, dur: 0.25, type: "bandpass", freq: 1500, q: 0.8, attack: 0.05, peak: 0.25 });
  }),

  // The case
  "case.open": fx(1000, -2, (s) => {
    // A door: stick-slip friction pulses through 125, 250 and 560 Hz bands, a knock, then a two-note sting.
    const bands = [125, 250, 560].map((f) => s.filter("bandpass", f, 8));
    const sum = s.ctx.createGain();
    sum.gain.value = 1;
    for (const b of bands) b.connect(sum);
    const shaped = s.swell(0, 0.015, 0.26, 0.12);
    sum.connect(shaped).connect(s.out);
    let t = 0;
    while (t < 0.4) {
      const rate = 26 + 30 * Math.sin((Math.PI * t) / 0.4);
      const n = s.noise(t, 0.003);
      for (const b of bands) n.connect(b);
      t += 1 / s.vary(rate, 0.15);
    }
    s.modal(0.42, [
      { f: 72, decay: 0.2, amp: 0.9 },
      { f: 160, decay: 0.08, amp: 0.4 },
    ]);
    s.burst({ at: 0.42, dur: 0.03, type: "lowpass", freq: 600, attack: 0.001, peak: 0.6 });
    s.brushed(196, 0.56, 0.18, 0.5);
    s.brushed(233.1, 0.7, 0.28, 0.5);
  }, 1),
  "case.place": fx(150, -6, (s) => mallet(s, 0, 220, 0.085)),
  "case.hunch": fx(560, -3, (s) => {
    [220, 277.2, 440, 554.4].forEach((f, i) => s.brushed(f, i * 0.07, 0.24, 0.55));
  }, 1),
  "case.floor": fx(520, -3, (s) => {
    s.brushed(146.8, 0, 0.22, 0.7);
    s.brushed(110, 0.16, 0.3, 0.7);
  }, 1),
  "case.lost": fx(160, -6, (s) => {
    s.tone({ type: "triangle", freq: s.vary(180, 0.03), to: 90, at: 0, dur: 0.11, attack: 0.002 });
  }),
  "case.stamp": fx(320, -1, (s) => {
    stamp(s, 0);
    for (const f of [220, 261.6, 329.6]) s.tone({ type: "triangle", freq: f, at: 0.01, dur: 0.22, peak: 0.16, attack: 0.008 });
  }),
  "case.typewriter": fx(700, -6, (s) => {
    const keys = 12 + Math.floor(s.rng() * 9);
    let t = 0;
    for (let i = 0; i < keys && t < 0.6; i++) {
      // A key's clack: a short bright strike, the typebar's body, and the platen's knock.
      s.burst({ at: t, dur: 0.004, type: "bandpass", freq: 3500, q: 1, attack: 0.0003, peak: 0.25 });
      s.burst({ at: t + 0.002, dur: 0.02, type: "bandpass", freq: s.vary(1500, 0.15), q: 3, attack: 0.0005, peak: s.vary(0.9, 0.15) });
      s.tone({ type: "sine", freq: 220, to: 150, at: t, dur: 0.025, peak: 0.45, attack: 0.001 });
      t += s.between(0.026, 0.055);
    }
  }, 2),
  "case.sting": fx(380, 0, (s) => {
    for (const at of [0, 0.044, 0.09]) s.burst({ at, dur: 0.025, type: "bandpass", freq: 1800, q: 1.5, attack: 0.0006, peak: 0.45 });
    s.tone({ type: "triangle", freq: 270, at: 0, dur: 0.3, attack: 0.004, peak: 0.8 });
    s.tone({ type: "sine", freq: 135, at: 0, dur: 0.3, attack: 0.004, peak: 0.5 });
  }, 1),
  "case.closed": fx(620, 0, (s) => {
    stamp(s, 0);
    s.brushed(196, 0.02, 0.45, 0.7);
    s.brushed(293.7, 0.02, 0.45, 0.6);
  }, 1),
  "pen.scratch": fx(150, -9, (s) => scratch(s, 0.11, 8, 2200, 0.05)),
  "pencil.scratch": fx(150, -13, (s) => scratch(s, 0.11, 7, 1600, 0)),
  "clock.tick": fx(70, -8, (s) => {
    const n = s.noise(0, 0.003);
    s.chain(n, s.filter("bandpass", s.vary(1200, 0.02), 9), s.env(0, 0.0004, 0.044, 4));
    s.burst({ at: 0, dur: 0.006, type: "highpass", freq: 3000, attack: 0.0004, peak: 0.25 });
  }),
  "clock.toll": fx(420, -3, (s) => {
    s.modal(0, [
      { f: 123, decay: 0.24, amp: 0.8 },
      { f: 185, decay: 0.22, amp: 0.6 },
      { f: 123 * 2.76, decay: 0.08, amp: 0.15 },
    ]);
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 800, attack: 0.001, peak: 0.4 });
  }),
  "heat.whistle": fx(620, -4, (s) => {
    // A police whistle rising, its pea fluttering.
    const o = s.osc("sine", 1100, 0, 0.5, 1900);
    const flutter = s.ctx.createGain();
    flutter.gain.value = 0.7;
    const lfo = s.osc("sine", 24, 0, 0.5);
    const depth = s.ctx.createGain();
    depth.gain.value = 0.3;
    lfo.connect(depth).connect(flutter.gain);
    s.chain(o, flutter, s.swell(0, 0.06, 0.36, 0.08, 0.7));
    s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 1500, to: 2400, q: 4, attack: 0.06, peak: 0.2 });
  }, 1),
  coins: fx(200, -5, (s) => {
    for (const at of [0, s.vary(0.045, 0.2)]) {
      s.modal(at, [
        { f: s.vary(690, 0.02), decay: 0.12, amp: 0.5 },
        { f: s.vary(1320, 0.02), decay: 0.09, amp: 0.4 },
        { f: s.vary(2190, 0.02), decay: 0.06, amp: 0.3 },
      ]);
      s.burst({ at, dur: 0.004, type: "highpass", freq: 4000, attack: 0.0003, peak: 0.3 });
    }
  }),
  "run.lost": fx(420, 0, (s) => {
    s.tone({ type: "triangle", freq: 185, to: 110, at: 0, dur: 0.3, attack: 0.01 });
    s.tone({ type: "sine", freq: 92.5, to: 55, at: 0, dur: 0.34, attack: 0.01, peak: 0.6 });
  }, 1),
  "run.won": fx(900, 0, (s) => {
    stamp(s, 0);
    s.brushed(392, 0.02, 0.7, 0.6);
    s.brushed(587.3, 0.02, 0.7, 0.5);
  }, 1),
};

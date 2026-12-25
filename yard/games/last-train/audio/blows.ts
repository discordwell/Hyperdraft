// A blow, heard: how large it is, what it lands on, and what struck. client/heard.ts chooses by the cue.
//
// A blow has four sizes (a scratch, a hit, a heavy one, one that crushes) and lands on one of five stuffs: iron, hide,
// wood, a man, and her own boiler. A size is told by three things at once, for one of them alone is only louder: it lasts
// longer, it starts lower, and more happens in it (a crack; then what comes apart; then what falls after).
//
// A phone's speaker plays nothing under about 200 Hz, so the body of each is pressed: a push of 60 to 180 Hz driven into a
// soft ceiling gives the overtones of itself up to 1 kHz, and an ear hears the push in them where the speaker cannot play
// it. That is also what makes it dense enough to stand over the music at the same peak.

import type { Patch } from "../../../packages/shell/src/audio/patches.ts";
import { fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { BAR, along, iron, knock, push, struck, wavering } from "./patches.ts";

/** Where strokes go to be pressed: driven `drive` times into a soft ceiling that is a little higher on one side than the other, `out` of it let through. */
export function pressed(s: Synth, drive: number, out = 1): Synth {
  const into = s.ctx.createGain();
  into.gain.value = drive;
  const ceiling = s.ctx.createWaveShaper();
  const off = Math.tanh(0.4);
  ceiling.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh(((i - 1024) / 1024) * 4 + 0.4) - off);
  ceiling.oversample = "2x";
  into.connect(ceiling);
  // Less of the push itself and more of its overtones: the part of it a small speaker plays.
  const [weight, body] = [s.filter("lowshelf", 210, 0.7), s.filter("peaking", 520, 0.6)];
  weight.gain.value = -6;
  body.gain.value = 5;
  const through = s.ctx.createGain();
  through.gain.value = out;
  s.chain(ceiling, s.filter("highpass", 60, 0.7), weight, body, s.filter("lowpass", 6500, 0.6), through);
  return Object.create(s, { out: { value: into } }) as Synth;
}

/** All of a sound under one soft ceiling: the crack at its front costs the rest of it less. */
export function under(s: Synth, drive: number): Synth {
  const into = s.ctx.createGain();
  into.gain.value = drive / 3;
  const ceiling = s.ctx.createWaveShaper();
  ceiling.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh(((i - 1024) / 1024) * 3));
  ceiling.oversample = "2x";
  into.connect(ceiling);
  s.chain(ceiling);
  return Object.create(s, { out: { value: into } }) as Synth;
}

/** The front of a sound as it is drawn, and `left` of all that comes after it: a long one is then no softer where it lands than a short one. */
function fronted(s: Synth, left: number): Synth {
  const g = s.ctx.createGain();
  g.gain.setValueAtTime(1, 0);
  g.gain.setValueAtTime(1, 0.045);
  g.gain.linearRampToValueAtTime(left, 0.08);
  s.chain(g);
  return Object.create(s, { out: { value: g } }) as Synth;
}

/** Noise under a ceiling that falls: the crunch of a thing giving way. */
const crunch = (s: Synth, at: number, dur: number, from: number, to: number, peak: number, attack = 0.001): void => s.burst({ at, dur, type: "lowpass", freq: s.vary(from, 0.08), to, q: 0.8, attack, peak });
/** Pieces let go of, one after another and further apart. */
const pieces = (s: Synth, at: number, span: number, count: number, freq: readonly [number, number], db: readonly [number, number], q = 5): void => s.grains({ at, span, count, dur: [0.012, 0.04], freq, q, db, accel: 1.5 });

export type Size = 0 | 1 | 2 | 3;
export type Stuff = "iron" | "hide" | "wood" | "flesh" | "boiler";
export const STUFFS = ["iron", "hide", "wood", "flesh", "boiler"] as const satisfies readonly Stuff[];
const SIZES = [0, 1, 2, 3] as const;

/** What every blow of a size has, whatever it lands on: how long it is, how hard it is pressed and held together, and its thump, which drops to its lowest at once and stays there. */
type Weight = { readonly ms: number; readonly level: number; readonly drive: number; readonly from: number; readonly to: number; readonly dur: number; readonly peak: number; readonly glue: number };
const WEIGHT: Readonly<Record<Size, Weight>> = {
  0: { ms: 210, level: -4.5, drive: 1, from: 250, to: 140, dur: 0.14, peak: 0.55, glue: 1.3 },
  1: { ms: 340, level: -2.5, drive: 1.2, from: 240, to: 96, dur: 0.24, peak: 0.8, glue: 1.6 },
  2: { ms: 640, level: -2, drive: 1.7, from: 230, to: 70, dur: 0.42, peak: 1, glue: 2.2 },
  3: { ms: 1150, level: 2, drive: 2.2, from: 220, to: 52, dur: 0.75, peak: 1.15, glue: 2.8 },
};

/** The same number of each size by its place: a scratch, a hit, a heavy one, one that crushes. */
type Four = readonly [number, number, number, number];

/** A weight that lands: its pitch is at its lowest within a twentieth of a second. */
function thump(s: Synth, at: number, from: number, to: number, dur: number, peak: number): void {
  const o = s.osc("sine", s.vary(from, 0.05), at, dur);
  o.frequency.cancelScheduledValues(at);
  o.frequency.setValueAtTime(s.vary(from, 0.05), at);
  o.frequency.exponentialRampToValueAtTime(to, at + 0.05);
  s.chain(o, s.env(at, 0.0015, dur, peak));
}

/** A thing's own hollow sound: `modes` over `f`, each dying `each` as long as the one before. */
const hollow = (s: Synth, at: number, f: number, modes: readonly number[], ring: number, peak: number, each = 0.72): void =>
  s.modal(at, modes.map((r, i) => ({ f: s.vary(f * r, 0.025), decay: ring * each ** i, amp: peak * 0.68 ** i })));

/** How much of a blow is its thump, and what each stuff adds: `p` pressed with it, `s` over it. `level`: how loud, where it is not as loud as its size says; `left`: how much of it there is behind its front. */
const LANDS_ON: Readonly<Record<Stuff, { readonly thump: number; readonly level?: Four; readonly left?: Four; draw(s: Synth, p: Synth, z: Size): void }>> = {
  // A plate, struck: it rings, and longer the harder; the largest bends it, and it rings lower as it does.
  iron: {
    thump: 0.6,
    draw(s, p, z) {
      knock(s, 0, ([2500, 2100, 1700, 1500] as Four)[z], 1, 0.014);
      hollow(s, 0, ([830, 610, 452, 338] as Four)[z], [1, 1.52, 2.17, 2.83, 3.94, 5.3], ([0.1, 0.26, 0.5, 0.95] as Four)[z], 0.6, 0.86);
      crunch(p, 0, ([0.03, 0.08, 0.16, 0.34] as Four)[z], 2600, 700, 0.6);
      if (z === 3) {
        hollow(s, s.between(0.075, 0.09), 251, [1, 1.52, 2.17, 2.83], 0.6, 0.6, 0.86);
        for (const at of [0.26, 0.41, 0.62]) struck(s, { at: s.vary(at, 0.12), f: s.between(620, 1300), peak: 0.4, ring: 0.12, modes: BAR });
      }
    },
  },
  // A beast's side: dull, no ring, and the breath knocked out of it.
  hide: {
    thump: 0.85,
    draw(s, p, z) {
      s.burst({ at: 0, dur: ([0.04, 0.06, 0.08, 0.1] as Four)[z], type: "bandpass", freq: s.vary(640, 0.1), to: 380, q: 0.8, attack: 0.002, peak: 1.6 });
      crunch(p, 0, ([0.06, 0.14, 0.24, 0.42] as Four)[z], 760, 240, 1.2);
      if (z >= 1) s.burst({ at: 0.05, dur: 0.12 + 0.09 * z, type: "bandpass", freq: s.vary(470, 0.08), to: 300, q: 3.4, attack: 0.035, peak: 1.1 + 0.3 * z });
      if (z === 3) thump(p, s.between(0.13, 0.15), 180, 50, 0.4, 0.9);
    },
  },
  // A carriage: planks. A knock, then they split, then they lie about.
  wood: {
    thump: 0.55,
    draw(s, p, z) {
      knock(s, 0, ([1700, 1450, 1200, 1050] as Four)[z], 1.1, 0.014);
      hollow(s, 0, ([640, 455, 330, 262] as Four)[z], [1, 2.21, 3.74], ([0.06, 0.11, 0.16, 0.22] as Four)[z], 1.1);
      crunch(p, 0, ([0.03, 0.07, 0.13, 0.2] as Four)[z], 1900, 600, 0.6);
      // The splitting: a run of dry cracks.
      if (z >= 1) s.grains({ at: 0.012, span: ([0, 0.07, 0.22, 0.46] as Four)[z], count: ([0, 5, 14, 28] as Four)[z], dur: [0.008, 0.028], freq: [1200, 3600], q: 2, db: [-6, 5], accel: 1.3 });
      if (z >= 2) for (const at of z === 2 ? [0.27, 0.4] : [0.36, 0.5, 0.66, 0.84]) hollow(s, s.vary(at, 0.08), s.between(300, 560), [1, 2.21], 0.1, 0.6 - 0.4 * (at - 0.3));
    },
  },
  // A man in a coat: a slap over a thud, and he folds.
  flesh: {
    thump: 0.7,
    draw(s, p, z) {
      s.burst({ at: 0, dur: ([0.024, 0.036, 0.05, 0.065] as Four)[z], type: "bandpass", freq: s.vary(1750, 0.1), to: 1100, q: 0.6, attack: 0.0006, peak: 2 });
      crunch(p, 0, ([0.04, 0.09, 0.15, 0.26] as Four)[z], 1500, 420, 1);
      if (z >= 1) s.burst({ at: 0.035, dur: 0.08 + 0.06 * z, type: "bandpass", freq: s.vary(860, 0.06), to: 560, q: 4, attack: 0.02, peak: 0.8 + 0.4 * z });
      // His buttons, and what he carried.
      if (z >= 2) pieces(s, 0.1, 0.16 * z, 2 + 2 * z, [1700, 3600], [-9, 0]);
      if (z === 3) thump(p, s.between(0.15, 0.17), 190, 58, 0.34, 0.85);
    },
  },
  // Her own boiler: a great hollow of iron, lower than any foe's plate; from a heavy blow on, a plate cracks at its front,
  // which a small speaker plays, and she leaks. (Regression, measured on film, 2026-12-23: long and full of steam, the
  // Devil's 28 was levelled to 2.5 dB under a hit of 10.)
  boiler: {
    thump: 0.75,
    level: [-4.5, -2.5, 0.5, 3],
    left: [1, 1, 0.5, 0.42],
    draw(s, p, z) {
      knock(s, 0, ([1500, 1250, 1000, 860] as Four)[z], 1, 0.018);
      if (z >= 2) {
        s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(1900, 0.06), to: 1100, q: 0.7, attack: 0.0006, peak: 1.5 });
        s.modal(0, [{ f: s.vary(742, 0.02), decay: 0.12, amp: 0.8 }, { f: s.vary(1130, 0.02), decay: 0.09, amp: 0.6 }]);
      }
      hollow(s, 0, ([392, 311, 247, 208] as Four)[z], [1, 1.47, 2.09, 2.56, 3.4], ([0.14, 0.34, 0.7, 1.05] as Four)[z], 0.95, 0.8);
      crunch(p, 0, ([0.04, 0.1, 0.2, 0.36] as Four)[z], 1400, 380, 0.8);
      if (z >= 2) {
        const [from, dur] = [0.06, z === 2 ? 0.5 : 1];
        const leak = wavering(s, from, dur, 1, 30, 0.7);
        s.noise(from, dur).connect(s.filter("bandpass", 3300, 0.8, { to: 2100, at: from, until: from + dur })).connect(leak);
        s.chain(leak, s.env(from, 0.04, dur, 0.55));
      }
      if (z === 3) {
        thump(p, 0.12, 170, 44, 0.6, 1);
        for (const at of [0.26, 0.43]) struck(s, { at: s.vary(at, 0.1), f: s.between(420, 700), peak: 0.5, ring: 0.16, modes: BAR });
      }
    },
  },
};

const blow = (on: Stuff, z: Size): Patch => {
  const w = WEIGHT[z];
  // Two takes of the largest: they are far apart, and long to draw.
  return fx(w.ms, LANDS_ON[on].level?.[z] ?? w.level, (s) => {
    const all = under(fronted(s, LANDS_ON[on].left?.[z] ?? 1), w.glue);
    const p = pressed(all, w.drive, 0.62);
    thump(p, 0, w.from, w.to, w.dur, w.peak * LANDS_ON[on].thump);
    LANDS_ON[on].draw(all, p, z);
  }, z >= 2 ? 2 : 3);
};

type BlowSound = `${Stuff}.${Size}`;
export const BLOWS = Object.fromEntries(STUFFS.flatMap((on) => SIZES.map((z) => [`${on}.${z}`, blow(on, z)]))) as Readonly<Record<BlowSound, Patch>>;

// ---- what strikes -----------------------------------------------------------------------------------------------------

/** Air a heavy thing goes through on its way: it comes nearer up to `at + dur`. */
function swung(s: Synth, at: number, dur: number, from: number, to: number, peak: number): void {
  s.chain(s.noise(at, dur + 0.03), s.filter("bandpass", from, 1.3, { to, at, until: at + dur }), s.swell(at, dur * 0.94, 0, dur * 0.06 + 0.02, peak));
}
/** Steam let out through a hole: `points` its strength over time. */
function steam(s: Synth, at: number, dur: number, freq: number, points: readonly (readonly [number, number])[]): void {
  const g = wavering(s, at, dur, 1, 45, 0.5);
  s.noise(at, dur).connect(s.filter("bandpass", s.vary(freq, 0.06), 0.55)).connect(g);
  const loud = s.ctx.createGain();
  along(loud.gain, points);
  s.chain(g, loud);
}

/** The ms of each at which its blow lands: the sound is laid so that this falls on the blow. */
export const LANDS = { "by.iron": 90, "by.brow": 95, "by.hammer": 120, "by.steam": 110, "by.fire": 110, "by.shot": 95, "by.gun": 80, "by.jaws": 0, "by.club": 110, "by.whip": 120, "by.hook": 150, "by.stamp": 90, "by.crate": 100, "by.splat": 80 } as const;

/** What crosses to the one struck, and touches it: over by the time the body of the blow is. */
export const STRIKES = {
  // A bolt, a rail, a wheel: thrown, it turns over in the air.
  "by.iron": fx(170, -11, (s) => {
    for (const at of [0, 0.032, 0.062]) s.burst({ at, dur: 0.028, type: "bandpass", freq: s.vary(1500 + at * 9000, 0.05), q: 3, attack: 0.012, peak: 0.6 });
    struck(s, { at: 0.09, f: s.vary(1240, 0.06), peak: 0.5, ring: 0.05, modes: BAR });
  }),
  // Daisy's own: she drops her head, a breath, and it is bone.
  "by.brow": fx(230, -7, (s) => {
    s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: s.vary(620, 0.05), to: 900, q: 1.6, attack: 0.06, peak: 0.55 });
    s.modal(0.095, [{ f: s.vary(430, 0.03), decay: 0.06, amp: 0.8 }, { f: s.vary(905, 0.03), decay: 0.035, amp: 0.45 }]);
    knock(s, 0.095, 1500, 0.8, 0.01);
    // Her bell, once.
    s.modal(0.099, [{ f: s.vary(1290, 0.015), decay: 0.09, amp: 0.2 }, { f: s.vary(2010, 0.015), decay: 0.06, amp: 0.13 }]);
  }),
  // A steam hammer: the valve, the drop, the anvil.
  "by.hammer": fx(420, -4, (s) => {
    steam(s, 0, 0.1, 3000, [[0, 0], [0.02, 0.4], [0.09, 0.1], [0.1, 0]]);
    knock(s, 0.12, 1700, 1, 0.012);
    struck(s, { at: 0.12, f: 540, peak: 0.8, ring: 0.16, dull: 0.8 });
    iron(s, 0.12, [1860, 2790, 3970], 0.28, 0.22);
  }),
  // A jet let go across the gap.
  "by.steam": fx(420, -8, (s) => steam(s, 0, 0.4, 2500, [[0, 0], [0.03, 0.8], [0.11, 1], [0.2, 0.4], [0.4, 0]])),
  // A shovelful of fire.
  "by.fire": fx(460, -7, (s) => {
    s.chain(s.noise(0, 0.42), s.filter("bandpass", 480, 0.7, { to: 1300, at: 0, until: 0.12 }), s.swell(0, 0.11, 0.02, 0.28, 0.9));
    s.grains({ at: 0.1, span: 0.3, count: 12, dur: [0.004, 0.012], freq: [2200, 5200], q: 3, db: [-16, -6], accel: 1.4 });
  }),
  // Buckshot: the gun is on the train, so it goes off first, and the handful arrives.
  "by.shot": fx(330, -3, (s) => {
    const p = pressed(s, 1.6);
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(1500, 0.06), q: 0.5, attack: 0.0004, peak: 1 });
    crunch(p, 0, 0.13, 2400, 300, 1);
    s.grains({ at: 0.095, span: 0.09, count: 9, dur: [0.004, 0.014], freq: [1500, 4400], q: 3, db: [-14, -5] });
  }),
  // A foe's: one barrel, further off.
  "by.gun": fx(360, -4, (s) => {
    const p = pressed(s, 1.3);
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: s.vary(2100, 0.06), q: 0.6, attack: 0.0004, peak: 1 });
    crunch(p, 0, 0.09, 1800, 260, 0.9);
    crunch(s, 0.1, 0.22, 900, 300, 0.12, 0.03);
  }),
  // Jaws: teeth meet, and shake what they hold.
  "by.jaws": fx(190, -5, (s) => {
    for (const [at, k] of [[0, 1], [0.012, 0.7]] as const) s.modal(at, [{ f: s.vary(1720, 0.05), decay: 0.018, amp: 0.8 * k }, { f: s.vary(2950, 0.05), decay: 0.012, amp: 0.5 * k }]);
    knock(s, 0, 1100, 0.8, 0.02);
    for (const at of [0.05, 0.095, 0.14]) s.burst({ at: s.vary(at, 0.05), dur: 0.032, type: "bandpass", freq: s.vary(900, 0.15), q: 1.4, attack: 0.008, peak: 0.45 });
  }),
  // A club, a gate, a length of rail: swung.
  "by.club": fx(230, -6, (s) => {
    swung(s, 0, 0.11, 380, 1050, 0.75);
    knock(s, 0.11, 1250, 0.7, 0.014);
    struck(s, { at: 0.11, f: s.vary(690, 0.08), peak: 0.4, ring: 0.06, modes: BAR });
  }),
  // A whip: it runs out, and cracks.
  "by.whip": fx(260, -5, (s) => {
    swung(s, 0, 0.12, 900, 3800, 0.6);
    s.burst({ at: 0.12, dur: 0.012, type: "highpass", freq: 1300, q: 0.7, attack: 0.0003, peak: 1.2 });
    s.burst({ at: 0.128, dur: 0.07, type: "bandpass", freq: 1500, to: 700, q: 0.8, attack: 0.002, peak: 0.35 });
  }),
  // A hook on a chain: the links run, and it takes hold.
  "by.hook": fx(420, -5, (s) => {
    s.grains({ at: 0, span: 0.13, count: 9, dur: [0.008, 0.018], freq: [1900, 3300], q: 6, db: [-13, -5], accel: 0.8 });
    struck(s, { at: 0.15, f: 480, peak: 0.8, ring: 0.14, dull: 0.85 });
    iron(s, 0.15, [1610, 2480, 3350], 0.22, 0.2);
  }),
  // Something official, brought down flat on you: paper, a stamp, a ledger.
  "by.stamp": fx(200, -5, (s) => {
    s.burst({ at: 0, dur: 0.085, type: "bandpass", freq: 1500, to: 2600, q: 0.8, attack: 0.06, peak: 0.4 });
    s.burst({ at: 0.09, dur: 0.03, type: "lowpass", freq: 3200, q: 0.8, attack: 0.0008, peak: 1 });
    s.modal(0.09, [{ f: s.vary(340, 0.03), decay: 0.06, amp: 0.7 }]);
  }),
  // A crate, a barrel, a log: it comes down, hollow, and its boards spring.
  "by.crate": fx(300, -5, (s) => {
    swung(s, 0, 0.1, 300, 780, 0.5);
    knock(s, 0.1, 1350, 1, 0.014);
    hollow(s, 0.1, 405, [1, 2.21, 3.74], 0.12, 0.9);
    s.grains({ at: 0.112, span: 0.16, count: 9, dur: [0.008, 0.026], freq: [1200, 3400], q: 2, db: [-9, 1], accel: 1.4 });
  }),
  // A pie, a pailful: it lets go all at once, and some of it drops off again.
  "by.splat": fx(300, -5, (s) => {
    swung(s, 0, 0.08, 420, 700, 0.35);
    s.burst({ at: 0.08, dur: 0.05, type: "lowpass", freq: s.vary(1900, 0.08), to: 500, q: 0.7, attack: 0.0015, peak: 1.4 });
    s.burst({ at: 0.09, dur: 0.12, type: "bandpass", freq: s.vary(760, 0.1), to: 290, q: 2.2, attack: 0.012, peak: 1.1 });
    for (const [at, f] of [[0.17, 620], [0.215, 830], [0.255, 540]] as const) s.burst({ at: s.vary(at, 0.05), dur: 0.028, type: "bandpass", freq: s.vary(f, 0.12), to: f * 1.7, q: 5, attack: 0.004, peak: 0.6 });
  }),
} as const satisfies Readonly<Record<keyof typeof LANDS, Patch>>;

// ---- Block ------------------------------------------------------------------------------------------------------------

export const BLOCK_SOUNDS = {
  // It holds: the plate rings and nothing gives. The larger the blow, the lower and longer.
  "held.0": fx(240, -6, (s) => rings(s, 1180, 0.12)),
  "held.1": fx(480, -3.5, (s) => rings(s, 830, 0.26)),
  "held.2": fx(900, -1, (s) => {
    rings(s, 590, 0.55);
    push(pressed(s, 1.2), 0, 150, 70, 0.12, 0.7);
  }, 2),
  // It breaks: the plates tear off their rivets, and knock on each other and along the ballast for as long as they are seen
  // to fly (client/rail/plates.ts). What goes on past them is heard between the two (client/heard.ts `TEARS_MS`).
  "held.breaks": fx(640, -4, (o) => {
    const s = under(o, 3.2);
    knock(s, 0, 2300, 0.9, 0.01);
    struck(s, { at: 0, f: 960, peak: 0.5, ring: 0.05, dull: 0.75 });
    // Iron tearing: a shriek that climbs, in jerks.
    const jerks = s.ctx.createGain();
    along(jerks.gain, [[0, 1], [0.014, 0.35], [0.024, 1], [0.038, 0.3], [0.05, 0.95], [0.066, 0.25], [0.08, 0.6], [0.105, 0]]);
    for (const [f, k] of [[1180, 0.5], [1790, 0.4]] as const) s.chain(s.osc("sawtooth", s.vary(f, 0.04), 0, 0.105, f * 1.5), s.filter("bandpass", f * 1.6, 1.6), s.env(0, 0.001, 0.4, k), jerks);
    s.noise(0, 0.105).connect(s.filter("bandpass", 1700, 0.8, { to: 3300, at: 0, until: 0.1 })).connect(s.env(0, 0.001, 0.5, 1.1)).connect(jerks);
    for (const [i, at] of [0.17, 0.25, 0.345, 0.46, 0.56].entries()) struck(s, { at: s.vary(at, 0.05), f: s.between(820, 1500), peak: 0.3 * 0.8 ** i, ring: 0.075, modes: BAR, dull: 0.85 });
    s.grains({ at: 0.15, span: 0.4, count: 9, dur: [0.006, 0.02], freq: [1700, 4600], q: 3, db: [-22, -13] });
  }),
  // Plates go up on her side: one, a few, a wall of them; each a shade higher than the one before.
  "plates.0": fx(190, -2.5, (s) => plates(s, 1)),
  "plates.1": fx(270, -2.5, (s) => plates(s, 3)),
  "plates.2": fx(370, -1.5, (s) => plates(s, 5)),
} as const satisfies Readonly<Record<string, Patch>>;

/** A plate that holds: a hard front, then a bell that is no bell's. */
function rings(s: Synth, f: number, ring: number): void {
  knock(s, 0, 2500, 0.8, 0.008);
  s.modal(0, [1, 1.51, 2.24, 2.93, 4.07].map((r, i) => ({ f: s.vary(f * r, 0.012), decay: ring * (1 - 0.14 * i), amp: 0.6 / (1 + 0.45 * i) })));
}

function plates(s: Synth, n: number): void {
  for (let i = 0; i < n; i++) {
    const at = i === 0 ? 0 : s.vary(0.048 * i, 0.08);
    knock(s, at, 1600 + 160 * i, 0.55, 0.008);
    struck(s, { at, f: 610 * 1.09 ** i, peak: 0.55, ring: i === n - 1 ? 0.09 : 0.045, modes: BAR, dull: 0.9 });
  }
  push(s, 0, 180, 110, 0.05, 0.4);
}

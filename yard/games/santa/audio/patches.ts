// The sounds of the game, each drawn in the page: what the lights, the parcels and the cards do, and the things that strike, by what they are
// made of. `strikes`: it hits him. `struck`: he hits it. Three takes of all that is heard often.

import { type Patch, fx } from "../../../packages/shell/src/audio/patches.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { type Name, noteOf } from "../client/music/instruments.ts";

/** A note of the music's own instruments, let go after `held` s, quickly or over `off` s. */
function note(s: Synth, on: Name, key: number, at: number, hard: number, held?: number, off = 0.03): void {
  const { buffer, rate } = noteOf(s.ctx, on, key), src = s.ctx.createBufferSource(), g = s.ctx.createGain();
  src.buffer = buffer;
  src.playbackRate.value = rate;
  g.gain.setValueAtTime(hard, 0);
  if (held !== undefined) {
    // A ramp and no `setTargetAtTime`: the tools' renderer gets one asked for ahead of time wrong, and then nothing they measure is so.
    g.gain.setValueAtTime(hard, at + held);
    g.gain.exponentialRampToValueAtTime(hard / 1000, at + held + 7 * off);
    g.gain.setValueAtTime(0, at + held + 7 * off);
  }
  s.chain(src, g);
  src.start(at);
}
/** A body that takes a blow: low, and gone. A small speaker gives nothing under 250 Hz, so the blow is above that too. */
const thump = (s: Synth, at: number, from: number, to: number, dur: number, peak = 1): void => {
  s.tone({ type: "sine", freq: s.vary(from, 0.05), to, at, dur, peak, attack: 0.002 });
  s.tone({ type: "triangle", freq: s.vary(from * 3.4, 0.07), to: to * 3.1, at, dur: dur * 0.5, peak: peak * 0.42, attack: 0.001 });
  s.burst({ at, dur: Math.max(0.04, dur * 0.4), type: "bandpass", freq: s.vary(640, 0.1), q: 0.6, attack: 0.001, peak: peak * 1.3 });
};
/** A box of wood, knocked on. */
const wood = (s: Synth, at: number, f: number, peak = 1, dur = 0.12): void => {
  const p = s.vary(f, 0.05);
  s.modal(at, [{ f: p, decay: dur, amp: peak }, { f: p * 1.63, decay: dur * 0.6, amp: peak * 0.5 }, { f: p * 2.71, decay: dur * 0.5, amp: peak * 0.5 }, { f: p * 4.4, decay: dur * 0.3, amp: peak * 0.32 }]);
  s.burst({ at, dur: 0.016, type: "bandpass", freq: p * 6, q: 0.8, attack: 0.0006, peak: peak * 0.45 });
};
/** Wood that sticks and slips. */
const creak = (s: Synth, at: number, dur: number, from: number, to: number, slips: number, peak = 1): void => {
  for (let i = 0; i < slips; i++) {
    const u = i / slips, f = s.vary(from * (to / from) ** u, 0.05);
    s.modal(at + dur * (u + (s.rng() * 0.4) / slips), [{ f, decay: 0.045, amp: peak * (0.4 + 0.6 * Math.sin(u * Math.PI)) }, { f: f * 2.32, decay: 0.03, amp: peak * 0.4 }, { f: f * 3.9, decay: 0.016, amp: peak * 0.2 }]);
  }
};
/** Iron, thick or thin. */
const iron = (s: Synth, at: number, f: number, peak = 1, dur = 0.5): void => {
  const p = s.vary(f, 0.03);
  s.modal(at, ([[1, 1, 1], [1.47, 0.7, 0.8], [2.09, 0.55, 0.62], [2.96, 0.45, 0.45], [4.21, 0.3, 0.3], [5.93, 0.18, 0.2]] as const).map(([r, a, d]) => ({ f: p * r, amp: peak * a * 0.5, decay: dur * d })));
  s.burst({ at, dur: 0.02, type: "bandpass", freq: p * 7, q: 0.7, attack: 0.0006, peak: peak * 0.5 });
};
/** A wire that was wound and is let go: it shivers. */
const sproing = (s: Synth, at: number, f: number, dur: number, peak = 1): void => {
  for (const [r, a] of [[1, 0.6], [2.76, 0.4], [5.4, 0.2]] as const) {
    const o = s.osc("sine", f * r, at, dur, f * r * 0.82), w = s.osc("sine", s.vary(27, 0.1), at, dur), d = s.ctx.createGain();
    d.gain.value = f * r * 0.045;
    w.connect(d).connect(o.frequency);
    s.chain(o, s.env(at, 0.002, dur, peak * a));
  }
};
const paper = (s: Synth, at: number, span: number, count: number, peak = -6, high = 5200): void => s.grains({ at, span, count, dur: [0.006, 0.022], freq: [1400, high], q: 1.6, db: [peak - 11, peak] });
/** Air that is cold: it is drawn in, and is thin. */
const cold = (s: Synth, at: number, dur: number, peak = 1): void => {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(2100, 0.06), to: 640, q: 2.2, attack: dur * 0.3, peak });
  s.burst({ at, dur: dur * 0.8, type: "bandpass", freq: s.vary(4300, 0.05), to: 2300, q: 5, attack: dur * 0.36, peak: peak * 0.4 });
};
const snow = (s: Synth, at: number, peak = 1): void => {
  s.burst({ at, dur: 0.12, type: "lowpass", freq: s.vary(900, 0.1), to: 260, q: 0.8, attack: 0.004, peak });
  s.grains({ at: at + 0.02, span: 0.16, count: 14, dur: [0.008, 0.024], freq: [700, 2600], q: 1.4, db: [-16, -6], accel: 1.3 });
};
const ice = (s: Synth, at: number, peak = 1): void => {
  s.burst({ at, dur: 0.012, type: "highpass", freq: 2600, attack: 0.0004, peak });
  for (let i = 0; i < 9; i++) s.modal(at + (i === 0 ? 0 : s.rng() ** 1.6 * 0.22), [{ f: s.between(1900, 5200), decay: s.between(0.03, 0.12), amp: peak * (0.5 - i * 0.04) }]);
};
/** Something hard and dry: a claw, a jaw, a key. */
const clack = (s: Synth, at: number, f: number, peak = 1): void => {
  const p = s.vary(f, 0.06);
  s.modal(at, [{ f: p, decay: 0.04, amp: peak }, { f: p * 1.9, decay: 0.024, amp: peak * 0.6 }, { f: p * 3.3, decay: 0.012, amp: peak * 0.35 }]);
  s.burst({ at, dur: 0.008, type: "highpass", freq: 2200, attack: 0.0004, peak: peak * 0.4 });
};
/** Leaves, needles, bristles, slats: many small ones, one after another. */
const rustle = (s: Synth, at: number, span: number, count: number, low: number, high: number, peak = -4): void => s.grains({ at, span, count, dur: [0.01, 0.034], freq: [low, high], q: 1.3, db: [peak - 10, peak] });
/** A thing that is swung through the air, loudest as it arrives. */
const swung = (s: Synth, at: number, dur: number, from: number, to: number, peak = 0.6): void => s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.07), to, q: 0.9, attack: dur * 0.6, peak });
/** Drops, each higher as it closes. */
const drops = (s: Synth, at: number, span: number, count: number, peak = 0.25): void => {
  for (let i = 0; i < count; i++) { const f = s.between(520, 1250); s.tone({ type: "sine", freq: f, to: f * 1.7, at: at + ((i + s.rng() * 0.7) * span) / count, dur: 0.035, peak, attack: 0.002 }); }
};
const glass = (s: Synth, at: number, f: number, dur: number, peak = 1): void => {
  const p = s.vary(f, 0.03);
  s.modal(at, [{ f: p, decay: dur, amp: peak * 0.7 }, { f: p * 1.61, decay: dur * 0.7, amp: peak * 0.45 }, { f: p * 2.54, decay: dur * 0.4, amp: peak * 0.25 }]);
};
/** A motor, up to speed or out of it. */
const motor = (s: Synth, at: number, dur: number, f: number, to: number, peak = 0.6, through = 640): void => s.chain(s.osc("sawtooth", s.vary(f, 0.03), at, dur, to), s.filter("bandpass", through, 1.1), s.swell(at, dur * 0.12, dur * 0.55, dur * 0.3, peak));
/** What comes out of a throat: `at` two or three places in it. */
const throat = (s: Synth, at: number, dur: number, f: number, to: number, places: readonly (readonly [hz: number, amp: number])[]): void => {
  const o = s.osc("sawtooth", s.vary(f, 0.04), at, dur, to);
  for (const [hz, amp] of places) s.chain(o, s.filter("bandpass", hz, 6), s.swell(at, 0.012, dur * 0.45, dur * 0.4, amp));
};
/** The small loudspeaker of a thing one carries on a belt. */
const beep = (s: Synth, at: number, f: number, dur: number, peak = 0.5): void => s.chain(s.osc("square", f, at, dur + 0.02), s.filter("lowpass", 2400, 0.8), s.swell(at, 0.003, dur, 0.01, peak));

export const PATCHES = {
  // The limit. One of ten lights goes out: a filament, and its note, shorter than one wants. It comes on: the same note, open. Drawn as the fourth of them.
  "light.off": fx(420, -9, (s) => { note(s, "celesta", 72, 0, 0.8, 0.1); s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(3400, 0.08), q: 1.2, attack: 0.0005, peak: 0.35 }); s.tone({ type: "sine", freq: 523.25, to: 470, at: 0.09, dur: 0.14, peak: 0.16, attack: 0.01 }); }),
  "light.on": fx(900, -8, (s) => { note(s, "box", 72, 0, 0.75, 0.5, 0.12); note(s, "celesta", 84, 0.004, 0.25, 0.3, 0.1); s.burst({ at: 0, dur: 0.006, type: "highpass", freq: 3000, attack: 0.0004, peak: 0.2 }); }, 2),
  // A parcel taken out of the sack, and put back; the big red button, down and up again; and the paper, all of it.
  "parcel.up": fx(330, -8, (s) => { paper(s, 0, 0.16, 16, 2, 3600); thump(s, 0.1, 150, 96, 0.09, 0.3); }),
  "parcel.back": fx(260, -11, (s) => { thump(s, 0, 128, 84, 0.1, 0.4); paper(s, 0.02, 0.1, 9, 0, 3000); }),
  button: fx(300, -1, (s) => {
    s.modal(0, [{ f: s.vary(410, 0.03), decay: 0.05, amp: 0.9 }, { f: 1130, decay: 0.026, amp: 0.6 }, { f: 2740, decay: 0.014, amp: 0.4 }]);
    s.burst({ at: 0, dur: 0.014, type: "bandpass", freq: 2300, q: 0.8, attack: 0.0004, peak: 0.9 });
    s.tone({ type: "sine", freq: 118, to: 74, at: 0, dur: 0.1, peak: 0.9, attack: 0.001 });
    s.modal(0.115, [{ f: s.vary(560, 0.03), decay: 0.035, amp: 0.4 }, { f: 1510, decay: 0.02, amp: 0.3 }]);
    s.burst({ at: 0.115, dur: 0.01, type: "bandpass", freq: 3000, q: 0.8, attack: 0.0004, peak: 0.4 });
  }, 2),
  "paper.opens": fx(900, -4, (s) => { s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 1500, to: 4200, q: 0.9, attack: 0.05, peak: 0.6 }); paper(s, 0, 0.5, 34, -2, 6200); s.burst({ at: 0.12, dur: 0.6, type: "bandpass", freq: 700, to: 2100, q: 0.8, attack: 0.3, peak: 0.3 }); }, 2),
  "clock.hand": fx(240, -9, (s) => { note(s, "tock", 53, 0, 0.9); wood(s, 0.004, 190, 0.5, 0.07); note(s, "tick", 57, 0.09, 0.35); }),

  // The hand on the page. A card is a note off somebody's screen.
  "card.lift": fx(110, -16, (s) => s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: s.vary(2600, 0.08), to: 3700, q: 1, attack: 0.02 })),
  "card.back": fx(110, -18, (s) => s.burst({ at: 0, dur: 0.08, type: "bandpass", freq: s.vary(2000, 0.08), to: 1200, q: 1, attack: 0.02 })),
  "card.draw": fx(150, -10, (s) => { s.burst({ at: 0, dur: 0.09, type: "bandpass", freq: s.vary(3100, 0.07), to: 1500, q: 1.1, attack: 0.02 }); s.tone({ type: "sine", freq: 210, to: 160, at: 0.07, dur: 0.04, peak: 0.25, attack: 0.002 }); }),
  "card.play": fx(190, -7, (s) => { s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(3600, 0.07), to: 5200, q: 1.3, attack: 0.012, peak: 0.6 }); s.burst({ at: 0.05, dur: 0.03, type: "bandpass", freq: s.vary(1500, 0.06), q: 0.9, attack: 0.0008, peak: 0.9 }); s.tone({ type: "sine", freq: s.vary(172, 0.04), to: 120, at: 0.05, dur: 0.07, peak: 0.6, attack: 0.001 }); }),
  "card.away": fx(150, -14, (s) => s.burst({ at: 0, dur: 0.11, type: "bandpass", freq: s.vary(1700, 0.08), to: 900, q: 0.9, attack: 0.03 })),
  over: fx(50, -25, (s) => s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(1900, 0.06), q: 1.4, attack: 0.001 })),
  press: fx(100, -13, (s) => { wood(s, 0, 420, 0.7, 0.045); s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 2600, q: 1, attack: 0.0005, peak: 0.4 }); }),
  refused: fx(150, -13, (s) => { wood(s, 0, 236, 0.7, 0.06); wood(s, 0.07, 212, 0.5, 0.06); }, 2),
  cookies: fx(320, -11, (s) => { s.grains({ at: 0, span: 0.2, count: 11, dur: [0.008, 0.02], freq: [900, 3400], q: 2.2, db: [-12, -2] }); wood(s, 0.02, 880, 0.2, 0.05); }),
  vends: fx(900, -6, (s) => { const f = s.vary(96, 0.02); s.chain(s.osc("sawtooth", f, 0, 0.5, f * 1.05), s.filter("bandpass", 620, 1.2), s.swell(0, 0.04, 0.4, 0.05, 0.5)); thump(s, 0.62, 140, 70, 0.12, 1); iron(s, 0.62, 310, 0.35, 0.12); }, 1),

  // What he does. He is heavy and careful, and what he swings is a sack.
  "he.hits": fx(260, 0, (s) => { thump(s, 0, 142, 58, 0.14, 0.8); s.burst({ at: 0, dur: 0.075, type: "bandpass", freq: s.vary(980, 0.08), q: 0.5, attack: 0.001, peak: 1.5 }); }),
  "door.shuts": fx(330, -3, (s) => { wood(s, 0, 168, 1, 0.11); thump(s, 0, 104, 66, 0.12, 0.45); s.modal(0.075, [{ f: s.vary(1240, 0.04), decay: 0.04, amp: 0.5 }, { f: 2210, decay: 0.022, amp: 0.35 }]); }),
  "door.holds": fx(380, -2, (s) => { wood(s, 0, 138, 1.2, 0.13); thump(s, 0, 98, 52, 0.15, 0.7); s.grains({ at: 0.03, span: 0.18, count: 7, dur: [0.006, 0.014], freq: [1100, 2500], q: 5, db: [-14, -6], accel: 0.8 }); creak(s, 0.1, 0.16, 420, 300, 5, 0.45); }),
  cold: fx(620, -8, (s) => cold(s, 0, s.vary(0.5, 0.08), 1)),
  "night.back": fx(700, -8, (s) => { for (let i = 0; i < 9; i++) note(s, i % 2 === 0 ? "tick" : "tock", 55 + i, i * 0.052, 0.5); note(s, "spring", 74, 0.46, 0.3, 0.14); }, 1),
  mark: fx(240, -11, (s) => { s.tone({ type: "sine", freq: s.vary(392, 0.02), to: 294, at: 0, dur: 0.16, peak: 0.7, attack: 0.004 }); s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 1400, q: 1, attack: 0.002, peak: 0.4 }); }),
  falls: fx(620, -1, (s) => { thump(s, 0, 116, 42, 0.26, 1); wood(s, 0.012, 96, 0.6, 0.16); creak(s, 0.16, 0.3, 430, 250, 8, 0.45); }),

  // Wood and a spring: the cuckoo clock on its cones.
  "flaky.strikes": fx(620, 0, (s) => { wood(s, 0, 285, 1, 0.12); thump(s, 0, 150, 72, 0.1, 0.7); sproing(s, 0.012, s.vary(330, 0.04), 0.5, 0.75); note(s, "tick", 64, 0, 0.6); }),
  "flaky.struck": fx(420, -1, (s) => { wood(s, 0, 340, 1, 0.1); thump(s, 0, 140, 70, 0.1, 0.8); sproing(s, 0.02, s.vary(520, 0.06), 0.28, 0.35); }),
  // The tall clock: a door of oak and everything that hangs behind it.
  "cron.strikes": fx(2200, 2, (s) => { thump(s, 0, 104, 38, 0.3, 1.1); wood(s, 0, 108, 0.9, 0.2); note(s, "spring", 50, 0, 1); note(s, "bell", 43, 0.004, 0.75); }, 2),
  "cron.struck": fx(800, 0, (s) => { wood(s, 0, 146, 1, 0.16); thump(s, 0, 128, 56, 0.14, 0.9); note(s, "spring", 57, 0.015, 0.3); }),
  // Iron and water: the radiator.
  "leak.strikes": fx(720, 0, (s) => { iron(s, 0, 176, 0.9, 0.42); thump(s, 0, 120, 58, 0.12, 0.7); s.burst({ at: 0.03, dur: 0.34, type: "bandpass", freq: 900, to: 2600, q: 0.8, attack: 0.04, peak: 0.5 }); for (let i = 0; i < 5; i++) s.tone({ type: "sine", freq: s.between(620, 1300), to: 1900, at: 0.16 + i * 0.06 + s.rng() * 0.03, dur: 0.035, peak: 0.2, attack: 0.002 }); }),
  "leak.struck": fx(620, -1, (s) => { iron(s, 0, 214, 1, 0.5); thump(s, 0, 136, 66, 0.1, 0.8); for (let i = 0; i < 3; i++) s.tone({ type: "sine", freq: s.between(700, 1100), to: 1700, at: 0.12 + i * 0.09, dur: 0.03, peak: 0.16, attack: 0.002 }); }),
  // Wet snow.
  "zombie.strikes": fx(420, 0, (s) => { snow(s, 0, 1.1); thump(s, 0, 112, 50, 0.16, 1); }),
  "zombie.struck": fx(360, -1, (s) => { snow(s, 0, 1); thump(s, 0, 134, 62, 0.11, 0.8); }),
  // A heavy cloth, wet at the hem.
  "cookie.strikes": fx(420, 0, (s) => { s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 420, to: 1500, q: 0.7, attack: 0.09, peak: 0.6 }); s.burst({ at: 0.13, dur: 0.05, type: "bandpass", freq: s.vary(1250, 0.08), q: 0.6, attack: 0.0008, peak: 1 }); thump(s, 0.13, 128, 64, 0.12, 0.8); }),
  "cookie.struck": fx(300, -2, (s) => { s.burst({ at: 0, dur: 0.14, type: "lowpass", freq: s.vary(1100, 0.08), to: 300, q: 0.7, attack: 0.003, peak: 1 }); thump(s, 0, 118, 66, 0.1, 0.7); }),
  // A goose, which is a thing with a hinge in it.
  "merge.strikes": fx(520, 0, (s) => {
    for (const [at, f, d] of [[0, 392, 0.16], [0.13, 330, 0.2]] as const) { const p = s.vary(f, 0.04), o = s.osc("sawtooth", p, at, d, p * 0.8); for (const [hz, q, a] of [[860, 6, 1.6], [1740, 7, 1.1], [2900, 8, 0.5]] as const) s.chain(o, s.filter("bandpass", hz, q), s.swell(at, 0.012, d * 0.4, d * 0.5, a)); }
    thump(s, 0.02, 160, 80, 0.09, 0.8); s.burst({ at: 0.02, dur: 0.02, type: "bandpass", freq: 2100, q: 0.8, attack: 0.0006, peak: 0.7 });
  }),
  "merge.struck": fx(340, -1, (s) => { thump(s, 0, 150, 74, 0.11, 1); s.burst({ at: 0.01, dur: 0.2, type: "bandpass", freq: 900, to: 2400, q: 0.7, attack: 0.03, peak: 0.45 }); const p = s.vary(470, 0.05); s.chain(s.osc("sawtooth", p, 0.03, 0.09, p * 0.72), s.filter("bandpass", 1100, 5), s.swell(0.03, 0.01, 0.03, 0.05, 0.9)); }),
  // Ice that breaks.
  "timeout.strikes": fx(560, 0, (s) => { ice(s, 0, 1); thump(s, 0, 150, 70, 0.1, 0.8); s.grains({ at: 0.06, span: 0.36, count: 12, dur: [0.006, 0.02], freq: [2600, 7000], q: 6, db: [-18, -6], accel: 0.8 }); }),
  "timeout.struck": fx(420, -2, (s) => { ice(s, 0, 0.9); thump(s, 0, 160, 90, 0.07, 0.6); }),
  // Letters through a slot, and its flap.
  "spam.strikes": fx(480, 0, (s) => { iron(s, 0, 520, 0.7, 0.14); iron(s, 0.055, 480, 0.4, 0.1); thump(s, 0, 140, 72, 0.09, 0.7); paper(s, 0.05, 0.28, 18, -3, 4600); }),
  "spam.struck": fx(360, -1, (s) => { iron(s, 0, 430, 0.8, 0.18); thump(s, 0, 138, 70, 0.1, 0.8); paper(s, 0.04, 0.14, 8, -8); }),
  // A long strip of paper that comes down flat, and the seal on it.
  "terms.strikes": fx(520, 0, (s) => { paper(s, 0, 0.2, 14, -5, 3600); s.burst({ at: 0.13, dur: 0.05, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.6, attack: 0.0008, peak: 1 }); thump(s, 0.13, 132, 66, 0.12, 0.9); paper(s, 0.18, 0.2, 9, -10); }),
  "terms.struck": fx(380, -1, (s) => { thump(s, 0, 126, 66, 0.1, 0.8); paper(s, 0.01, 0.22, 16, -5, 3000); wood(s, 0.02, 420, 0.4, 0.05); }),
  // Eight dry legs.
  "heisenbug.strikes": fx(420, 0, (s) => { for (let i = 0; i < 6; i++) wood(s, i * 0.024 + s.rng() * 0.008, 760 + i * 60, 0.32 + i * 0.05, 0.035); thump(s, 0.15, 150, 66, 0.12, 1); s.burst({ at: 0.15, dur: 0.03, type: "bandpass", freq: 1800, q: 0.7, attack: 0.0008, peak: 0.8 }); }),
  "heisenbug.struck": fx(300, -1, (s) => { wood(s, 0, 610, 0.8, 0.05); wood(s, 0.02, 820, 0.5, 0.04); thump(s, 0, 134, 68, 0.1, 0.8); }),
  // A dog's teeth, and what it says before.
  "watchdog.strikes": fx(480, 0, (s) => { const f = s.vary(88, 0.05), o = s.osc("sawtooth", f, 0, 0.2, f * 1.5); s.chain(o, s.filter("bandpass", 540, 2.2, { to: 980, at: 0, until: 0.11 }), s.swell(0, 0.02, 0.08, 0.08, 1.5)); wood(s, 0.11, 940, 0.8, 0.03); thump(s, 0.11, 138, 64, 0.11, 0.9); }),
  "watchdog.struck": fx(320, -1, (s) => { thump(s, 0, 130, 62, 0.12, 1); s.burst({ at: 0, dur: 0.06, type: "lowpass", freq: 900, attack: 0.002, peak: 0.7 }); iron(s, 0.02, 1900, 0.16, 0.14); }),
  // Soot: something small in the boiler.
  "daemon.strikes": fx(420, 0, (s) => { s.burst({ at: 0, dur: 0.24, type: "lowpass", freq: 500, to: 1600, q: 0.8, attack: 0.05, peak: 1 }); thump(s, 0.05, 104, 52, 0.18, 0.9); }),
  "daemon.struck": fx(320, -2, (s) => { s.burst({ at: 0, dur: 0.15, type: "lowpass", freq: 800, to: 260, attack: 0.004, peak: 0.9 }); iron(s, 0, 250, 0.3, 0.2); }),
  // Iron doors with a fire behind them.
  "firewall.strikes": fx(1100, 1, (s) => { iron(s, 0, 98, 1, 0.7); thump(s, 0, 96, 38, 0.26, 1); s.burst({ at: 0.03, dur: 0.6, type: "lowpass", freq: 300, to: 1300, q: 0.8, attack: 0.14, peak: 0.9 }); s.grains({ at: 0.1, span: 0.6, count: 13, dur: [0.004, 0.012], freq: [1300, 4200], q: 2, db: [-16, -5] }); }),
  "firewall.struck": fx(800, 0, (s) => { iron(s, 0, 122, 1, 0.7); thump(s, 0, 124, 54, 0.14, 0.9); }),
  // Panes in a frame of lead.
  "captcha.strikes": fx(700, 1, (s) => { ice(s, 0, 0.9); wood(s, 0, 176, 0.9, 0.14); thump(s, 0, 112, 48, 0.18, 1); s.modal(0.01, [{ f: s.vary(1480, 0.03), decay: 0.4, amp: 0.3 }, { f: 2330, decay: 0.3, amp: 0.2 }]); }),
  "captcha.struck": fx(460, -1, (s) => { s.modal(0, [{ f: s.vary(1240, 0.05), decay: 0.24, amp: 0.7 }, { f: 1990, decay: 0.16, amp: 0.4 }, { f: 3110, decay: 0.09, amp: 0.25 }]); thump(s, 0, 140, 70, 0.1, 0.8); wood(s, 0, 210, 0.5, 0.08); }),
  // A cupboard as high as the house. Something falls over in it, somewhere else.
  "legacy.strikes": fx(1200, 1, (s) => { thump(s, 0, 88, 34, 0.32, 1.1); wood(s, 0, 92, 1, 0.24); creak(s, 0.12, 0.5, 360, 190, 10, 0.5); wood(s, 0.52, 240, 0.4, 0.1); wood(s, 0.61, 310, 0.28, 0.07); iron(s, 0.7, 900, 0.12, 0.12); }),
  "legacy.struck": fx(760, 0, (s) => { wood(s, 0, 128, 1, 0.18); thump(s, 0, 116, 50, 0.15, 0.9); wood(s, 0.29, 270, 0.32, 0.08); iron(s, 0.37, 760, 0.1, 0.1); }),
  // Act 2. Wet cardboard, and a flap in it.
  "phish.strikes": fx(420, 0, (s) => { swung(s, 0, 0.1, 500, 1500, 0.5); s.burst({ at: 0.09, dur: 0.05, type: "bandpass", freq: s.vary(820, 0.08), q: 0.6, attack: 0.0008, peak: 1.5 }); thump(s, 0.09, 136, 62, 0.13, 1); rustle(s, 0.12, 0.16, 7, 700, 1900, -8); }),
  "phish.struck": fx(320, -1, (s) => { s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: s.vary(560, 0.08), q: 0.7, attack: 0.001, peak: 1.6 }); thump(s, 0, 124, 70, 0.1, 0.8); paper(s, 0.03, 0.12, 6, -10, 2600); }),
  // A root out of wet earth, and what grows on it.
  "creep.strikes": fx(520, 0, (s) => { swung(s, 0, 0.1, 380, 1300); wood(s, 0.09, 158, 1, 0.13); thump(s, 0.09, 118, 48, 0.17, 1); rustle(s, 0.13, 0.2, 9, 300, 1100, -5); }),
  "creep.struck": fx(460, -1, (s) => { wood(s, 0, 196, 0.8, 0.09); thump(s, 0, 126, 58, 0.12, 0.9); creak(s, 0.05, 0.2, 520, 290, 6, 0.5); rustle(s, 0.06, 0.2, 7, 300, 900, -6); }),
  "shoot.strikes": fx(320, -3, (s) => { swung(s, 0, 0.09, 900, 3200, 0.8); s.burst({ at: 0.08, dur: 0.04, type: "bandpass", freq: 1900, q: 0.8, attack: 0.0008, peak: 1 }); thump(s, 0.08, 190, 110, 0.07, 0.6); }),
  "shoot.struck": fx(300, -3, (s) => { clack(s, 0, 620, 0.6); s.burst({ at: 0.004, dur: 0.05, type: "bandpass", freq: 1300, to: 700, q: 1.2, attack: 0.001, peak: 1 }); rustle(s, 0.03, 0.14, 8, 1200, 3600, -4); }),
  // Claws in a bin of tin, and its lid.
  "garbage.strikes": fx(560, 0, (s) => { rustle(s, 0, 0.1, 7, 2200, 5200, -2); iron(s, 0.1, 392, 0.8, 0.26); thump(s, 0.1, 140, 66, 0.11, 0.8); iron(s, 0.23, 460, 0.3, 0.16); }),
  "garbage.struck": fx(560, -1, (s) => { thump(s, 0, 132, 64, 0.11, 0.9); iron(s, 0.02, 318, 0.7, 0.32); for (let i = 0; i < 4; i++) iron(s, 0.17 + 0.07 * i * (1 - i * 0.12), 540, 0.26 - i * 0.05, 0.08); }),
  // A crab: horn on horn.
  "deadlock.strikes": fx(360, 0, (s) => { clack(s, 0, 540, 0.5); clack(s, 0.1, 430, 1.2); wood(s, 0.1, 300, 0.8, 0.06); thump(s, 0.1, 146, 70, 0.1, 0.9); }),
  "deadlock.struck": fx(360, -1, (s) => { wood(s, 0, 380, 1, 0.07); clack(s, 0, 690, 0.6); thump(s, 0, 128, 66, 0.1, 0.7); for (let i = 0; i < 5; i++) clack(s, 0.08 + i * 0.034, 1150 + 90 * i, 0.22); }),
  // Toads, one in the other.
  "recursion.strikes": fx(460, 0, (s) => { throat(s, 0, 0.12, 74, 128, [[330, 1.7], [760, 1.1], [1500, 0.4]]); s.burst({ at: 0.1, dur: 0.06, type: "bandpass", freq: 760, to: 320, q: 1, attack: 0.001, peak: 1.4 }); thump(s, 0.1, 136, 58, 0.13, 1); drops(s, 0.15, 0.12, 2, 0.2); }),
  "recursion.struck": fx(340, -1, (s) => { s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 700, to: 300, q: 0.9, attack: 0.001, peak: 1.4 }); thump(s, 0, 118, 66, 0.13, 0.9); throat(s, 0.05, 0.1, 150, 84, [[420, 1], [900, 0.6]]); }),
  // Sheet steel with air in it, and lead at its foot.
  "rollback.strikes": fx(1100, 1, (s) => { swung(s, 0, 0.1, 240, 700, 0.5); iron(s, 0.09, 134, 1, 0.75); thump(s, 0.09, 98, 40, 0.24, 1); iron(s, 0.11, 640, 0.18, 0.16); drops(s, 0.24, 0.2, 3, 0.12); }),
  "rollback.struck": fx(900, 0, (s) => { iron(s, 0, 168, 1, 0.7); thump(s, 0, 122, 56, 0.13, 0.8); }),
  // One old fork.
  "fork.strikes": fx(420, -2, (s) => { clack(s, 0, 1500, 0.7); iron(s, 0.004, 1240, 0.5, 0.3); thump(s, 0, 176, 96, 0.07, 0.7); }),
  "fork.struck": fx(420, -3, (s) => { iron(s, 0, 980, 0.6, 0.26); thump(s, 0, 164, 92, 0.07, 0.6); iron(s, 0.11, 1320, 0.24, 0.12); }),
  // Wet treads.
  "stairs.strikes": fx(480, 0, (s) => { wood(s, 0, 236, 1, 0.1); wood(s, 0.09, 178, 1.1, 0.13); thump(s, 0.09, 122, 54, 0.14, 0.9); drops(s, 0.14, 0.2, 5); }),
  "stairs.struck": fx(460, -1, (s) => { wood(s, 0, 262, 1, 0.07); s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 1500, q: 0.7, attack: 0.0006, peak: 1 }); thump(s, 0, 130, 62, 0.1, 0.7); creak(s, 0.03, 0.12, 760, 420, 5, 0.5); wood(s, 0.2, 420, 0.3, 0.05); }),
  // Clockwork in tin.
  "loop.strikes": fx(620, 0, (s) => { for (let i = 0; i < 5; i++) clack(s, i * 0.022, 1300, 0.26 + i * 0.03); iron(s, 0.11, 286, 0.9, 0.22); thump(s, 0.11, 126, 56, 0.14, 1); for (let i = 0; i < 4; i++) clack(s, 0.19 + i * 0.05, 1200, 0.22 - i * 0.04); }),
  "loop.struck": fx(620, -1, (s) => { iron(s, 0, 340, 0.9, 0.2); thump(s, 0, 134, 66, 0.1, 0.8); sproing(s, 0.03, 240, 0.4, 0.4); for (let i = 0; i < 7; i++) clack(s, 0.06 + 0.012 * i * (i + 1), 1500 - 60 * i, 0.2); }),
  // A cock, who says that it is morning.
  "zone.strikes": fx(700, 0, (s) => { throat(s, 0.04, 0.09, 520, 690, [[1150, 1.4], [2300, 0.9]]); throat(s, 0.14, 0.24, 760, 560, [[1300, 1.6], [2600, 1]]); clack(s, 0, 880, 1); thump(s, 0, 158, 78, 0.09, 1); }),
  "zone.struck": fx(420, -1, (s) => { throat(s, 0, 0.08, 640, 430, [[1250, 1], [2400, 0.6]]); thump(s, 0, 146, 74, 0.1, 0.9); rustle(s, 0.03, 0.26, 12, 1400, 3800, -4); }),
  // A ball of glass as high as a room, and what it throws.
  "globe.strikes": fx(620, 0, (s) => { swung(s, 0, 0.11, 700, 2600, 0.7); snow(s, 0.1, 1); wood(s, 0.1, 170, 0.7, 0.12); thump(s, 0.1, 114, 48, 0.17, 1); rustle(s, 0.18, 0.24, 8, 1800, 4200, -9); }),
  "globe.struck": fx(1500, -1, (s) => { glass(s, 0, 466, 1.1, 0.9); clack(s, 0, 1700, 0.5); thump(s, 0, 128, 62, 0.11, 0.6); rustle(s, 0.05, 0.4, 9, 2600, 6000, -14); }),
  // Water, all of it at once.
  "cloud.strikes": fx(1500, 1, (s) => { s.burst({ at: 0, dur: 0.03, type: "highpass", freq: 1500, attack: 0.0006, peak: 0.8 }); s.burst({ at: 0, dur: 1.2, type: "lowpass", freq: 620, to: 130, q: 0.7, attack: 0.02, peak: 1.4 }); thump(s, 0.02, 92, 34, 0.4, 0.9); rustle(s, 0.05, 0.7, 60, 1200, 5200, -5); rustle(s, 0.3, 0.9, 40, 2600, 7600, -9); }),
  "cloud.struck": fx(560, -1, (s) => { s.burst({ at: 0, dur: 0.24, type: "bandpass", freq: 1100, to: 360, q: 0.7, attack: 0.006, peak: 1.2 }); thump(s, 0, 112, 60, 0.13, 0.7); rustle(s, 0.05, 0.4, 24, 1800, 6000, -8); }),
  // The front of a house, three cables and their lamps.
  "lights.strikes": fx(900, 0, (s) => { swung(s, 0, 0.1, 600, 2200, 0.5); wood(s, 0.09, 128, 1, 0.18); thump(s, 0.09, 104, 44, 0.2, 1); for (let i = 0; i < 6; i++) glass(s, 0.1 + i * 0.045 + s.rng() * 0.02, s.between(1700, 2900), 0.12, 0.24); }),
  "lights.struck": fx(480, -1, (s) => { s.burst({ at: 0, dur: 0.02, type: "highpass", freq: 2000, attack: 0.0005, peak: 0.6 }); glass(s, 0, 2100, 0.12, 0.5); wood(s, 0, 210, 0.8, 0.1); thump(s, 0, 134, 66, 0.1, 0.7); rustle(s, 0.04, 0.2, 8, 3000, 6400, -8); }),
  // Horn, and hundreds of leaves on it.
  "queen.strikes": fx(620, 0, (s) => { rustle(s, 0, 0.26, 28, 1000, 3200, -2); clack(s, 0.1, 380, 1); thump(s, 0.1, 116, 52, 0.15, 1); }),
  "queen.struck": fx(460, -1, (s) => { wood(s, 0, 262, 0.7, 0.07); thump(s, 0, 120, 60, 0.13, 0.9); rustle(s, 0.02, 0.3, 24, 900, 3000, -2); }),
  "ant.strikes": fx(420, -1, (s) => { for (let i = 0; i < 9; i++) clack(s, i * 0.014 + s.rng() * 0.008, 1500 + 120 * i, 0.3); thump(s, 0.1, 164, 84, 0.08, 0.9); clack(s, 0.1, 940, 0.8); }),
  "ant.struck": fx(220, -5, (s) => { clack(s, 0, 1350, 0.8); thump(s, 0, 190, 110, 0.05, 0.4); rustle(s, 0.02, 0.1, 4, 1200, 2800, -6); }),

  // Act 3. A round thing of plastic with brushes, that wants the socket.
  "race.strikes": fx(520, 0, (s) => { motor(s, 0, 0.14, 70, 190, 0.9, 900); rustle(s, 0, 0.12, 11, 2400, 5200, -8); wood(s, 0.11, 310, 1, 0.06); thump(s, 0.11, 142, 64, 0.11, 1); s.burst({ at: 0.15, dur: 0.03, type: "highpass", freq: 3600, attack: 0.0004, peak: 0.5 }); }),
  "race.struck": fx(460, -1, (s) => { wood(s, 0, 360, 1, 0.05); thump(s, 0, 132, 68, 0.09, 0.8); motor(s, 0.03, 0.32, 180, 60, 0.6, 900); }),
  // A copying machine, and one sheet that does not end.
  "printer.strikes": fx(620, 0, (s) => { motor(s, 0, 0.14, 118, 150, 0.6); s.burst({ at: 0, dur: 0.13, type: "bandpass", freq: 1700, to: 3800, q: 0.9, attack: 0.1, peak: 0.6 }); s.burst({ at: 0.12, dur: 0.05, type: "bandpass", freq: 1450, q: 0.6, attack: 0.0007, peak: 1.4 }); thump(s, 0.12, 134, 60, 0.13, 1); }),
  "printer.struck": fx(420, -1, (s) => { wood(s, 0, 240, 0.8, 0.07); iron(s, 0, 420, 0.3, 0.1); thump(s, 0, 126, 62, 0.1, 0.8); paper(s, 0.05, 0.2, 10, -5, 4200); }),
  // Bars on a head of steel that goes one way.
  "turnstile.strikes": fx(620, 0, (s) => { for (let i = 0; i < 4; i++) clack(s, i * 0.022, 980, 0.4); iron(s, 0.09, 372, 1, 0.34); thump(s, 0.09, 128, 58, 0.13, 0.9); }),
  "turnstile.struck": fx(560, -1, (s) => { iron(s, 0, 448, 1, 0.32); thump(s, 0, 138, 70, 0.09, 0.7); clack(s, 0.12, 900, 0.3); clack(s, 0.19, 900, 0.2); }),
  // A cabinet full of fans.
  "balancer.strikes": fx(720, 0, (s) => { motor(s, 0, 0.16, 98, 210, 0.6, 1100); iron(s, 0.11, 152, 0.9, 0.3); thump(s, 0.11, 110, 46, 0.18, 1); rustle(s, 0.12, 0.16, 8, 2000, 4600, -9); }),
  "balancer.struck": fx(520, -1, (s) => { iron(s, 0, 236, 0.8, 0.2); s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 1900, q: 0.8, attack: 0.0008, peak: 0.7 }); thump(s, 0, 130, 62, 0.1, 0.8); rustle(s, 0.01, 0.22, 16, 1400, 3600, -3); motor(s, 0.02, 0.36, 196, 98, 0.12, 1100); }),
  // A shutter: forty slats.
  "update.strikes": fx(900, 1, (s) => { for (let i = 0; i < 6; i++) iron(s, i * 0.018, 620 - 26 * i, 0.3, 0.05); iron(s, 0.11, 116, 1, 0.42); thump(s, 0.11, 100, 40, 0.22, 1); for (let i = 0; i < 4; i++) iron(s, 0.2 + i * 0.05, 470, 0.2 - i * 0.04, 0.05); }),
  "update.struck": fx(520, -1, (s) => { iron(s, 0, 262, 0.9, 0.18); thump(s, 0, 126, 60, 0.1, 0.8); for (let i = 0; i < 5; i++) iron(s, 0.05 + i * 0.036, 540, 0.24 - i * 0.04, 0.05); }),
  // A chair on castors.
  "meeting.strikes": fx(420, -1, (s) => { s.burst({ at: 0, dur: 0.11, type: "bandpass", freq: 420, to: 700, q: 1.4, attack: 0.07, peak: 0.7 }); for (let i = 0; i < 5; i++) clack(s, i * 0.02, 760, 0.16); s.burst({ at: 0.1, dur: 0.07, type: "bandpass", freq: 700, q: 0.6, attack: 0.002, peak: 1.2 }); thump(s, 0.1, 124, 66, 0.11, 0.9); }),
  "meeting.struck": fx(400, -2, (s) => { s.burst({ at: 0, dur: 0.09, type: "lowpass", freq: 900, to: 320, q: 0.7, attack: 0.002, peak: 1 }); thump(s, 0, 116, 66, 0.1, 0.7); clack(s, 0.1, 700, 0.3); clack(s, 0.17, 820, 0.2); }),
  // A jacket with nobody in it: there is no body in the sound either.
  "pointer.strikes": fx(420, -1, (s) => { swung(s, 0, 0.11, 420, 1900, 0.9); s.burst({ at: 0.1, dur: 0.045, type: "bandpass", freq: s.vary(1600, 0.08), q: 0.6, attack: 0.0006, peak: 1.6 }); s.tone({ type: "triangle", freq: 330, to: 180, at: 0.1, dur: 0.08, peak: 0.6, attack: 0.001 }); }),
  "pointer.struck": fx(360, -3, (s) => { s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: s.vary(720, 0.08), to: 260, q: 0.7, attack: 0.004, peak: 1.2 }); s.burst({ at: 0.06, dur: 0.2, type: "bandpass", freq: 420, to: 900, q: 1, attack: 0.1, peak: 0.3 }); }),
  // The first clock again, with steel in it.
  "regression.strikes": fx(720, 0, (s) => { wood(s, 0, 214, 1, 0.13); iron(s, 0, 330, 0.6, 0.24); thump(s, 0, 126, 56, 0.14, 0.9); sproing(s, 0.012, s.vary(236, 0.04), 0.6, 0.7); note(s, "tick", 60, 0, 0.6); }),
  "regression.struck": fx(520, -1, (s) => { wood(s, 0, 256, 1, 0.1); iron(s, 0, 390, 0.4, 0.16); thump(s, 0, 124, 62, 0.11, 0.8); sproing(s, 0.02, s.vary(390, 0.06), 0.34, 0.35); }),
  // It rings.
  "pager.strikes": fx(620, -3, (s) => { for (const at of [0, 0.09, 0.18]) beep(s, at, 932, 0.055, 0.3); s.burst({ at: 0.3, dur: 0.22, type: "bandpass", freq: 190, q: 3, attack: 0.02, peak: 1 }); clack(s, 0.3, 1050, 0.8); thump(s, 0.3, 150, 80, 0.08, 0.8); }),
  "pager.struck": fx(360, -3, (s) => { clack(s, 0, 760, 1); thump(s, 0, 158, 88, 0.07, 0.7); beep(s, 0.05, 880, 0.03, 0.3); clack(s, 0.15, 1200, 0.3); clack(s, 0.21, 1260, 0.2); }),
  // What a lift hangs on, and what hangs against it.
  "deadline.strikes": fx(1500, 1, (s) => { creak(s, 0, 0.1, 330, 240, 4, 0.5); iron(s, 0.1, 78, 1.1, 0.95); thump(s, 0.1, 84, 32, 0.34, 1.1); wood(s, 0.1, 150, 0.6, 0.16); iron(s, 0.16, 520, 0.16, 0.3); }),
  "deadline.struck": fx(1000, 0, (s) => { iron(s, 0, 104, 1, 0.8); thump(s, 0, 112, 50, 0.16, 0.9); sproing(s, 0.03, 148, 0.5, 0.3); }),
  // Plastic needles, and balls with nothing in them.
  "mock.strikes": fx(700, 0, (s) => { rustle(s, 0, 0.24, 30, 1600, 4600, -3); thump(s, 0.11, 108, 46, 0.18, 1); iron(s, 0.11, 244, 0.4, 0.2); for (let i = 0; i < 4; i++) clack(s, 0.19 + i * 0.07 * (1 - i * 0.1), 1700, 0.24 - i * 0.04); }),
  "mock.struck": fx(460, -1, (s) => { thump(s, 0, 122, 60, 0.11, 0.8); wood(s, 0, 250, 0.4, 0.06); rustle(s, 0, 0.2, 22, 1500, 4400, -3); for (let i = 0; i < 3; i++) clack(s, 0.1 + i * 0.07, 1800, 0.2); }),
  "parcel.struck": fx(260, -3, (s) => { s.modal(0, [{ f: s.vary(300, 0.06), decay: 0.09, amp: 1 }, { f: 470, decay: 0.06, amp: 0.5 }]); s.burst({ at: 0, dur: 0.04, type: "bandpass", freq: 1000, q: 0.7, attack: 0.0008, peak: 0.8 }); paper(s, 0.02, 0.1, 6, -8, 3600); }),
  // A safe with a drawer.
  "debt.strikes": fx(1000, 1, (s) => { s.burst({ at: 0, dur: 0.12, type: "bandpass", freq: 520, to: 1300, q: 1.6, attack: 0.1, peak: 0.8 }); for (let i = 0; i < 6; i++) clack(s, i * 0.018, 900 + 40 * i, 0.2); iron(s, 0.11, 128, 1, 0.5); thump(s, 0.11, 96, 38, 0.26, 1.1); beep(s, 0.38, 1175, 0.05, 0.1); beep(s, 0.46, 1175, 0.05, 0.1); }),
  "debt.struck": fx(660, 0, (s) => { iron(s, 0, 142, 0.9, 0.4); thump(s, 0, 112, 50, 0.15, 1); clack(s, 0.12, 1100, 0.2); clack(s, 0.16, 980, 0.16); }),
  // A barrier across a road, that comes down and does not lie still at once.
  "bottleneck.strikes": fx(1000, 1, (s) => { swung(s, 0, 0.11, 260, 1000, 0.6); iron(s, 0.1, 172, 0.9, 0.4); wood(s, 0.1, 118, 1, 0.18); thump(s, 0.1, 98, 40, 0.24, 1); for (let i = 0; i < 4; i++) wood(s, 0.29 + 0.12 * i * (1 - i * 0.1), 176, 0.34 - i * 0.07, 0.08); }),
  "bottleneck.struck": fx(620, 0, (s) => { iron(s, 0, 206, 0.9, 0.36); thump(s, 0, 116, 52, 0.14, 0.9); glass(s, 0.03, 1300, 0.14, 0.2); }),
  "car.strikes": fx(620, -1, (s) => { motor(s, 0, 0.14, 62, 120, 0.5, 420); for (const f of [349, 440]) s.chain(s.osc("sawtooth", f, 0.02, 0.2), s.filter("bandpass", 1100, 1.2), s.swell(0.02, 0.01, 0.14, 0.04, 0.6)); iron(s, 0.12, 214, 0.8, 0.16); thump(s, 0.12, 118, 50, 0.14, 1); }),
  "car.struck": fx(460, -2, (s) => { iron(s, 0, 290, 0.8, 0.14); thump(s, 0, 128, 62, 0.1, 0.8); glass(s, 0.02, 1900, 0.08, 0.3); rustle(s, 0.04, 0.2, 8, 2600, 5600, -9); }),
  // A lattice as high as a tower, its ropes, and what it sends.
  "consensus.strikes": fx(1100, 1, (s) => { s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 2400, q: 3, attack: 0.02, peak: 0.5 }); beep(s, 0, 587, 0.08, 0.2); iron(s, 0.1, 196, 1, 0.6); thump(s, 0.1, 98, 40, 0.24, 1); sproing(s, 0.12, 98, 0.7, 0.4); }),
  "consensus.struck": fx(760, 0, (s) => { iron(s, 0, 294, 0.9, 0.5); thump(s, 0, 126, 58, 0.11, 0.8); sproing(s, 0.02, 146, 0.4, 0.25); }),
  // Krampus: the chain, and the wood of his mask. His basket: wicker, full of light.
  "krampus.strikes": fx(1300, 1, (s) => { thump(s, 0, 98, 36, 0.3, 1.1); wood(s, 0, 164, 0.7, 0.14); for (let i = 0; i < 8; i++) iron(s, i * 0.036 + s.rng() * 0.012, s.between(420, 760), 0.5 - i * 0.045, 0.14); note(s, "chain", 62, 0.1, 0.5); }),
  "krampus.struck": fx(620, 0, (s) => { thump(s, 0, 122, 52, 0.15, 1); wood(s, 0, 236, 0.9, 0.12); for (let i = 0; i < 4; i++) iron(s, 0.03 + i * 0.04, s.between(520, 900), 0.18, 0.1); }),
  "basket.strikes": fx(420, 0, (s) => { creak(s, 0, 0.2, 520, 300, 9, 0.9); thump(s, 0, 130, 66, 0.1, 0.7); }, 2),
  "basket.struck": fx(420, -1, (s) => { creak(s, 0, 0.16, 620, 420, 8, 0.9); thump(s, 0, 138, 70, 0.1, 0.7); note(s, "celesta", 81, 0.05, 0.16, 0.1); }, 2),

  // Ends. Won: the four notes, and this time home. Lost: the lights are out and it is getting light.
  won: fx(3400, -3, (s) => { for (const [k, at] of [[82, 0], [81, 0.25], [82, 0.375], [79, 0.5], [83, 0.86]] as const) note(s, "box", k, at, at === 0.86 ? 0.95 : 0.8); note(s, "bell", 55, 0.86, 0.5); note(s, "piano", 43, 0.86, 0.6); }, 1),
  lost: fx(3600, -3, (s) => { note(s, "bell", 38, 0, 0.9); cold(s, 0.1, 2.4, 0.6); note(s, "box", 79, 1.5, 0.4); }, 1),
  // A key of the piano at the desk, and what lies under it: the last note of what was played there (client/music/pieces.ts `lastNote`).
  "desk.last.1": fx(3000, -4, (s) => note(s, "piano", 65, 0, 1), 1),
  "desk.low.1": fx(3000, -7, (s) => note(s, "piano", 46, 0, 1), 1),
  "desk.last.2": fx(2000, -4, (s) => note(s, "pluck", 65, 0, 1), 1),
  "desk.low.2": fx(2000, -7, (s) => note(s, "pluck", 46, 0, 1), 1),
  "desk.last.3": fx(1400, -8, (s) => note(s, "pager", 65, 0, 1, 0.9, 0.1), 1),
  "desk.low.3": fx(900, -9, (s) => note(s, "pulse", 46, 0, 1), 1),
  // A window goes dark, and comes on.
  "window.dark": fx(520, -7, (s) => { note(s, "relay", 56, 0, 0.6); s.tone({ type: "sine", freq: 196, to: 98, at: 0.01, dur: 0.4, peak: 0.5, attack: 0.006 }); s.burst({ at: 0.03, dur: 0.34, type: "bandpass", freq: 700, to: 260, q: 1.4, attack: 0.08, peak: 0.3 }); }),
  "window.lit": fx(1500, -7, (s) => { note(s, "relay", 63, 0, 0.5); note(s, "box", 74, 0.03, 0.6); note(s, "celesta", 79, 0.05, 0.5); note(s, "celesta", 83, 0.09, 0.4); }, 1),
  chain: fx(2300, -14, (s) => note(s, "chain", 60 + s.between(-3, 3), 0, 1)),
} as const satisfies Readonly<Record<string, Patch>>;
export type SantaSound = keyof typeof PATCHES;

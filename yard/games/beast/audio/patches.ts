// Beast's effects, each a seeded patch drawn with the shared synth (packages/client/tools/audio/synth.ts) and rendered
// and levelled by the shared renderer (render-sfx.ts `renderPatch`). L47: sound effects are synthesized; no recording.
//
// Two families, as the story splits them (LN12 (4)). The Beast's are a show's: a clown's squeeze horn when he scares,
// a crowd that cheers his Hype, an air horn when he spends it, a drumroll, a fanfare and a sad trombone for his dares, a
// cash register for prize money, a notification bell for each thing he cages, a camera's record beeps as a fight starts
// and a tape stopping when the run is lost. The place's and the things' are horror: steel bars and a cell door, a strip
// light that stutters as a thing comes in, its lunge, a string stab when it is frightened past its nerve, the Counting
// Man's clock. A card is still a card, so the shared library's paper sounds draw, play, discard and shuffle one.
//
// No voice: the Beast's is the game's own and is never recorded or imitated (LN12 (1); research belongs format-3), and
// the crowd is noise and claps. `variants` is 3 for the sounds that repeat inside a fight, 1 or 2 for the stings that
// work as motifs. `level` is dB under the bus's peak, so a frequent tick sits under a heavy blow.

import type { Patch } from "../../../packages/client/tools/audio/patches.ts";
import { PATCHES as SHARED } from "../../../packages/client/tools/audio/patches.ts";
import type { Synth } from "../../../packages/client/tools/audio/synth.ts";
import { FURNACE_OPENS, FURNACE_SHUTS, SPRINGS } from "../client/unlocks.ts";
import { CHAINS } from "../mechanics/cage/foes/scp_2317.ts";
import { type BeastSound, FIRE_LANDS } from "./cues.ts";
import { FRY_PATCHES } from "./fry.ts";
import { SCPS_PATCHES } from "./scps.ts";
import { ENTERS_PATCHES, LANDS_PATCHES } from "./kinds.ts";

const fx = (ms: number, level: number, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Patch => ({ ms, variants, level, draw });

// ---- the place: steel, doors, the light ---------------------------------------------------------------------------

/** Steel struck: a bar's inharmonic partials and a bright tick, ringing for `decay`. */
function steel(s: Synth, at: number, f: number, decay: number, peak = 1): void {
  const base = s.vary(f, 0.02);
  s.modal(at, [
    { f: base, decay, amp: peak * 0.6 },
    { f: base * 2.76, decay: decay * 0.7, amp: peak * 0.45 },
    { f: base * 5.4, decay: decay * 0.45, amp: peak * 0.3 },
    { f: base * 8.93, decay: decay * 0.25, amp: peak * 0.15 },
  ]);
  s.burst({ at, dur: 0.006, type: "highpass", freq: 4000, attack: 0.0004, peak: peak * 0.5 });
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

/** The button of his camera, small and dry, `high` times as high as it is made. */
function camButton(s: Synth, at: number, high: number): void {
  s.burst({ at, dur: 0.012, type: "bandpass", freq: s.vary(1900 * high, 0.04), q: 2, attack: 0.0005, peak: 1 });
  s.modal(at, [{ f: s.vary(1150 * high, 0.03), decay: 0.028, amp: 0.55 }, { f: s.vary(2700 * high, 0.03), decay: 0.014, amp: 0.3 }]);
}

/** His camera with nothing else to hear: the hiss of its tape, its motor turning over, so many seconds, and the button. The hiss is even to the end: a burst of it died away in the middle, and left a lamp's hum (seen drawn, 2026-12-23). */
const camTape = (secs: number): Patch => fx(secs * 1000 + 40, -20, (s) => {
  s.chain(s.noise(0, secs), s.filter("highpass", 3400, 0.5), s.filter("lowpass", 9000, 0.5), s.swell(0, 0.2, secs - 0.21, 0.01, 0.3));
  s.chain(s.osc("sawtooth", 118, 0, secs, 121), s.filter("bandpass", 620, 1.1), s.swell(0, 0.25, secs - 0.26, 0.01, 0.22));
  for (let at = 0.12; at < secs - 0.05; at += 0.095) s.burst({ at, dur: 0.008, type: "bandpass", freq: s.vary(2100, 0.06), q: 3, attack: 0.001, peak: 0.16 });
  s.burst({ at: secs, dur: 0.012, type: "bandpass", freq: 1900, q: 2, attack: 0.0005, peak: 0.4 });
}, 1);

/** A latch or a lock's tongue: two hard clicks a breath apart. */
function latch(s: Synth, at: number, peak = 1): void {
  for (const [dt, f] of [[0, 3200], [0.045, 2400]] as const) {
    s.burst({ at: at + dt, dur: 0.012, type: "bandpass", freq: s.vary(f, 0.05), q: 3, attack: 0.0004, peak });
    s.modal(at + dt, [{ f: s.vary(f * 0.5, 0.05), decay: 0.03, amp: peak * 0.4 }]);
  }
}

/** Metal dragged on metal: band-passed noise whose band moves from `from` to `to`, rough with grains. */
function scrape(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 4, attack: Math.min(0.004, dur * 0.1), peak });
  s.grains({ at, span: dur, count: Math.round(dur * 120), dur: [0.002, 0.006], freq: [from * 1.5, to * 2.5], q: 3, db: [-18, -8] });
}

/** Strands under load slip over one another: ticks in a dull body `f`, `from` to `to` ticks a second over `dur`, each a hair off the last. */
function strands(s: Synth, at: number, dur: number, from: number, to: number, f: number, peak = 1): void {
  for (let t = 0; t < dur; t += s.vary(1 / (from + (to - from) * (t / dur)), 0.12)) {
    const u = t / dur, amp = peak * (1 - 0.5 * u);
    s.modal(at + t, [{ f: s.vary(f * (1 + 0.16 * u), 0.03), decay: 0.016, amp }, { f: s.vary(f * 2.7, 0.04), decay: 0.008, amp: amp * 0.55 }, { f: s.vary(f * 5.1, 0.05), decay: 0.004, amp: amp * 0.3 }]);
  }
}

/** A strip light: a mains buzz through a bright band, on for `dur`. */
function buzz(s: Synth, at: number, dur: number, peak = 1): void {
  const o = s.osc("sawtooth", s.vary(120, 0.01), at, dur);
  s.chain(o, s.filter("bandpass", 1800, 1.4), s.swell(at, 0.002, dur * 0.8, dur * 0.2, peak));
}

/** A low voice of the dark: a sawtooth through a closing low-pass, gliding from `f` to `to`. */
function rumble(s: Synth, at: number, dur: number, f: number, to: number, peak = 1): void {
  const o = s.osc("sawtooth", s.vary(f, 0.04), at, dur, to);
  s.chain(o, s.filter("lowpass", f * 5, 1.2, { to: to * 3, at, until: at + dur }), s.env(at, 0.006, dur, peak * 0.7));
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

/** Flames in a draught: noise through a band that beats some thirty times a second, unevenly, and dies away. */
function flames(s: Synth, at: number, dur: number, f: number, peak = 1): void {
  for (let t = 0; t < dur; t += s.vary(0.034, 0.35)) {
    const u = t / dur;
    s.burst({ at: at + t, dur: s.vary(0.045, 0.3), type: "bandpass", freq: s.vary(f * (1.1 - 0.3 * u), 0.25), q: 1.1, attack: 0.008, peak: peak * (1 - 0.7 * u) });
  }
}

/**
 * A string stab of a horror film: sawtooths a near semitone and a tritone apart, bowed hard with a tremolo, high and
 * thin. What frightens a thing past its nerve, and what the things' fights are scored with.
 */
function stab(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  // The tremolo multiplies: a gain held at 0.65 that a fast sine moves 0.35 either way, before the bow's envelope.
  const trem = s.ctx.createGain();
  trem.gain.value = 0.65;
  const depth = s.ctx.createGain();
  depth.gain.value = 0.35;
  s.osc("sine", s.vary(17, 0.1), at, dur).connect(depth).connect(trem.gain);
  const band = s.filter("bandpass", f * 2.2, 0.8);
  for (const [m, a] of [[1, 0.5], [1.06, 0.45], [1.41, 0.4], [1.89, 0.3]] as const) {
    const voice = s.ctx.createGain();
    voice.gain.value = a;
    s.osc("sawtooth", s.vary(f * m, 0.004), at, dur).connect(voice).connect(band);
  }
  s.chain(band, trem, s.env(at, 0.004, dur, peak));
}

/** A heartbeat: lub-dub, low and close, with a knock above it a small speaker plays. */
function heartbeat(s: Synth, at: number, peak = 1): void {
  thump(s, at, 62, 0.12, peak);
  thump(s, at + 0.16, 55, 0.14, peak * 0.75);
}

// ---- the show: what the Beast's video sounds like ------------------------------------------------------------------

/** A vibrato on an oscillator: `cents` either way at `rate` Hz. */
function vibrato(s: Synth, o: OscillatorNode, f: number, at: number, dur: number, rate: number, cents: number): void {
  const lfo = s.osc("sine", rate, at, dur);
  const depth = s.ctx.createGain();
  depth.gain.value = f * (2 ** (cents / 1200) - 1);
  lfo.connect(depth).connect(o.frequency);
}

/** A brass note: a sawtooth through a low-pass that opens with the breath, `f` for `dur`, with a little vibrato. */
function brass(s: Synth, at: number, f: number, dur: number, peak = 1, open = 6): void {
  const o = s.osc("sawtooth", f, at, dur);
  vibrato(s, o, f, at, dur, 5.5, 12);
  const lp = s.filter("lowpass", f * 1.5, 1.4, { to: f * open, at, until: at + Math.min(0.08, dur * 0.5) });
  s.chain(o, lp, s.swell(at, 0.012, dur * 0.75, dur * 0.25, peak));
}

/** A clown's squeeze horn: a reedy note that sags as the bulb empties, through a nasal band. */
function honk(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  for (const [type, m, a] of [["sawtooth", 1, 0.7], ["square", 1.005, 0.4]] as const) {
    const o = s.osc(type, s.vary(f * m, 0.01), at, dur, f * m * 0.86);
    s.chain(o, s.filter("bandpass", 1150, 2.2), s.env(at, 0.004, dur, peak * a));
  }
  s.burst({ at, dur: dur * 0.6, type: "bandpass", freq: 2600, q: 1.5, attack: 0.002, peak: peak * 0.2 });
}

/** A slide whistle: a sine swooping from `from` to `to`, wobbling. */
function slide(s: Synth, at: number, from: number, to: number, dur: number, peak = 1): void {
  const o = s.osc("sine", s.vary(from, 0.03), at, dur, s.vary(to, 0.03));
  vibrato(s, o, from, at, dur, 9, 25);
  s.chain(o, s.swell(at, 0.004, dur * 0.7, dur * 0.3, peak));
  s.burst({ at, dur, type: "bandpass", freq: to * 1.5, q: 3, attack: 0.004, peak: peak * 0.08 });
}

/** An air horn: three buzzing reeds a third and a fifth apart, all at once, held and then let go. */
function airhorn(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  for (const m of [1, 1.26, 1.5]) {
    const o = s.osc("sawtooth", s.vary(f * m, 0.006), at, dur, f * m * 0.97);
    s.chain(o, s.filter("bandpass", 1600, 0.9), s.swell(at, 0.003, dur * 0.85, dur * 0.15, peak * 0.45));
  }
}

/** Claps: short noise grains, `count` over `span`, the first on `at`. */
function claps(s: Synth, at: number, span: number, count: number, peak = 1): void {
  s.grains({ at, span, count, dur: [0.004, 0.012], freq: [900, 3200], q: 1.1, db: [-12 + 20 * Math.log10(peak), 20 * Math.log10(peak)] });
}

/** A crowd: claps over a cheer, band-passed noise in two bands that swell and fall. */
function crowd(s: Synth, at: number, dur: number, peak = 1): void {
  claps(s, at, dur * 0.9, Math.round(dur * 110), peak);
  for (const [f, a] of [[650, 0.5], [1500, 0.35]] as const)
    s.chain(s.noise(at, dur), s.filter("bandpass", s.vary(f, 0.08), 1.6), s.swell(at, dur * 0.25, dur * 0.35, dur * 0.4, peak * a));
}

/** A bell: a small bright one's partials, `f` struck and ringing for `decay`. */
function bell(s: Synth, at: number, f: number, decay: number, peak = 1): void {
  s.modal(at, [
    { f, decay, amp: peak },
    { f: f * 2.01, decay: decay * 0.55, amp: peak * 0.35 },
    { f: f * 3.02, decay: decay * 0.3, amp: peak * 0.18 },
  ]);
  s.burst({ at, dur: 0.004, type: "highpass", freq: 5000, attack: 0.0004, peak: peak * 0.3 });
}

/** Coins: small bright pings scattered over `span`, each a coin's two partials. */
function coins(s: Synth, at: number, span: number, count: number, peak = 1): void {
  for (let i = 0; i < count; i++) {
    const t = at + (i === 0 ? 0 : s.between(0.1, 1) * span);
    const f = s.between(2400, 4200);
    s.modal(t, [
      { f, decay: s.between(0.06, 0.14), amp: peak * s.between(0.5, 1) },
      { f: f * 1.47, decay: 0.05, amp: peak * 0.3 },
    ]);
  }
}

/** Chalk on a door: one stroke, a run of rasping grains and a squeak. */
function chalk(s: Synth, at: number, dur: number, peak = 1): void {
  s.grains({ at, span: dur, count: Math.round(dur * 260), dur: [0.002, 0.005], freq: [2200, 6200], q: 2.5, db: [-10 + 20 * Math.log10(peak), 20 * Math.log10(peak)] });
  s.tone({ type: "sine", freq: s.vary(3600, 0.1), to: s.vary(4100, 0.1), at: at + dur * 0.3, dur: dur * 0.5, peak: peak * 0.08, attack: 0.004 });
}

/** A snare's roll, `dur` long, swelling, the first stroke on `at`. */
function roll(s: Synth, at: number, dur: number, peak = 1): void {
  const n = Math.round(dur * 34);
  for (let i = 0; i < n; i++) {
    const p = peak * (0.35 + 0.65 * (i / n));
    s.burst({ at: at + (i / n) * dur + s.between(0, 0.004), dur: 0.03, type: "bandpass", freq: s.vary(3800, 0.1), q: 0.8, attack: 0.0006, peak: p });
    s.burst({ at: at + (i / n) * dur, dur: 0.015, type: "bandpass", freq: 260, q: 1.5, attack: 0.0006, peak: p * 0.4 });
  }
}

/** A pop: a sharp crack with a low body. */
function pop(s: Synth, at: number, body: number, peak = 1): void {
  s.burst({ at, dur: 0.02, type: "highpass", freq: 1500, attack: 0.0004, peak });
  s.burst({ at, dur: 0.05, type: "bandpass", freq: 900, q: 0.9, attack: 0.0006, peak: peak * 0.7 });
  thump(s, at, body, 0.08, peak * 0.6);
}

/** A key of the laptop's: the cap's click and its bottom. */
function key(s: Synth, at: number, f: number, peak = 1): void {
  s.burst({ at, dur: 0.012, type: "bandpass", freq: f * 1.9, q: 2, attack: 0.0004, peak });
  s.burst({ at: at + 0.006, dur: 0.026, type: "bandpass", freq: f * 0.5, q: 1.6, attack: 0.0008, peak: peak * 0.8 });
}

/** Paper drifting down: a soft rustle of slow grains. */
function flutter(s: Synth, at: number, span: number, count: number, peak = 1): void {
  s.grains({ at, span, count, dur: [0.008, 0.025], freq: [1800, 5200], q: 1.2, db: [-20 + 20 * Math.log10(peak), -6 + 20 * Math.log10(peak)], accel: 0.8 });
}

/** Something thick and wet that gives way: low noise that wells up and thins out. */
function ooze(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  const n = s.noise(at, dur + 0.02);
  s.chain(n, s.filter("lowpass", s.vary(from, 0.06), 3.2, { to: s.vary(to, 0.06), at, until: at + dur }), s.swell(at, dur * 0.35, dur * 0.1, dur * 0.55, peak));
}

/** Bubbles that come up through it, each higher as it bursts, and smaller than the one before. */
function bubbles(s: Synth, at: number, span: number, count: number, peak = 1): void {
  for (let i = 0; i < count; i++) {
    const f = s.vary(230 + 55 * i, 0.12);
    s.tone({ type: "sine", freq: f, to: f * 1.9, at: at + (span * (i + s.rng() * 0.5)) / count, dur: 0.055, attack: 0.006, peak: peak * 0.86 ** i });
  }
}

/** A camera's record beep: a short pure tone. */
function beep(s: Synth, at: number, f: number, dur: number, peak = 1): void {
  s.tone({ type: "square", freq: f, at, dur, attack: 0.001, peak: peak * 0.35 });
  s.tone({ type: "sine", freq: f, at, dur, attack: 0.001, peak: peak * 0.6 });
}

/** A distortion curve for the megaphone: soft clipping, `k` hard. */
function megaphoneCurve(k: number): Float32Array<ArrayBuffer> {
  const c = new Float32Array(new ArrayBuffer(1024 * 4));
  for (let i = 0; i < c.length; i++) {
    const x = (i / (c.length - 1)) * 2 - 1;
    c[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return c;
}

/** A voice through a megaphone has none here: a squared tone pushed through a cone, nasal and clipped. */
function squawk(s: Synth, at: number, f: number, to: number, dur: number, peak = 1, held = false): void {
  const o = s.osc("square", s.vary(f, 0.02), at, dur, to);
  const w = s.ctx.createWaveShaper();
  w.curve = megaphoneCurve(6);
  s.chain(o, s.filter("highpass", 500, 0.8), w, s.filter("bandpass", 1700, 1.6), held ? s.swell(at, 0.004, dur * 0.8, dur * 0.2, peak) : s.env(at, 0.004, dur, peak));
}

/** Sticky tape off paper: it lets go by small jerks, faster and higher the less of it is left. No tear of the paper (`card.remove`). */
function tape(s: Synth, at: number, dur: number): void {
  for (let t = 0; t < dur; t += 0.0125 - 0.0065 * (t / dur)) {
    const u = t / dur;
    s.burst({ at: at + t, dur: 0.007, type: "bandpass", freq: s.vary(620 + 1500 * u * u, 0.06), q: 4, attack: 0.0005, peak: 0.45 + 0.55 * u });
  }
  s.burst({ at, dur, type: "bandpass", freq: 700, to: 2300, q: 1.6, attack: dur * 0.6, peak: 0.36 });
}

/** A paper swish (a card in the hand): band-passed noise whose band falls. */
function swish(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  s.burst({ at, dur, type: "bandpass", freq: s.vary(from, 0.06), to: s.vary(to, 0.06), q: 1.1, attack: dur * 0.22, peak });
}

/** Every sound as it is drawn. The page and the tools play `PATCHES`. */
export const DRAWN: { readonly [K in BeastSound]: Patch } = {
  // ---- The hand: a card is a card
  // What comes to the hand and leaves it, 5 dB under where the shared library has it: a hand dealt was as loud as a scare
  // (2026-12-23, as asked: "what an act means decides how loud it is").
  "card.draw": { ...SHARED["card.draw"], level: -9 },
  "card.play": SHARED["card.play"],
  "card.discard": { ...SHARED["card.discard"], level: -11 },
  "card.shuffle": { ...SHARED["card.shuffle"], level: -13 },
  // Handled, all under the plays: picked up off the table, its edge touching what it is held over, and laid back in its place.
  "card.lift": fx(100, -12, (s) => {
    s.burst({ at: 0, dur: 0.014, type: "bandpass", freq: s.vary(2600, 0.06), q: 1.4, attack: 0.0006 });
    swish(s, 0.012, s.vary(0.06, 0.1), 2800, 5600, 0.8);
  }),
  "card.over": fx(70, -15, (s) => {
    s.tone({ type: "sine", freq: s.vary(620, 0.03), at: 0, dur: 0.05, attack: 0.002 });
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(1500, 0.06), q: 1.6, attack: 0.0006, peak: 0.5 });
  }),
  "card.back": fx(260, -11, (s) => {
    swish(s, 0, 0.15, 2300, 700, 0.7);
    s.burst({ at: 0.17, dur: 0.03, type: "bandpass", freq: s.vary(1000, 0.06), q: 1, attack: 0.0006 });
    s.tone({ type: "sine", freq: 170, to: 120, at: 0.17, dur: 0.05, peak: 0.5, attack: 0.001 });
  }),
  // Used up: screwed into a ball and tossed over his shoulder.
  "card.spent": fx(420, -6, (s) => {
    s.grains({ at: 0, span: 0.22, count: 40, dur: [0.004, 0.012], freq: [600, 3800], q: 1.4, db: [-14, -2], accel: 0.9 });
    swish(s, 0.24, 0.12, 1400, 3400, 0.5);
    s.burst({ at: 0.36, dur: 0.02, type: "bandpass", freq: 1300, q: 1, attack: 0.0006, peak: 0.4 });
  }),

  // ---- SCP-106 and the hand (client/behind.tsx): wet rot, and what it eats hissing in it
  // He comes up behind a card: the rot seeps out round it, and four fingers come down over its edge.
  "rot.comes": fx(420, -7.5, (s) => {
    ooze(s, 0, 0.3, 240, 420, 0.7);
    for (let i = 0; i < 4; i++) {
      const at = 0.09 + i * 0.042;
      s.burst({ at, dur: 0.02, type: "bandpass", freq: s.vary(1250 - 90 * i, 0.05), q: 1.6, attack: 0.0006, peak: 0.9 });
      s.tone({ type: "sine", freq: s.vary(330 - 22 * i, 0.04), to: 210, at, dur: 0.045, attack: 0.001, peak: 0.6 });
    }
  }),
  // The card goes down into the hole in his chest: drawn in, swallowed as it gets there, and the bubbles after it.
  "rot.takes": fx(820, -7.5, (s) => {
    s.burst({ at: 0, dur: 0.17, type: "bandpass", freq: 1500, to: 300, q: 2.2, attack: 0.11, peak: 0.7 });
    s.tone({ type: "sine", freq: s.vary(290, 0.04), to: 92, at: 0.12, dur: 0.2, attack: 0.012, peak: 1 });
    ooze(s, 0.12, 0.42, 420, 170, 0.8);
    bubbles(s, 0.32, 0.36, 5, 0.6);
    s.grains({ at: 0.26, span: 0.5, count: 30, dur: [0.004, 0.014], freq: [2600, 6200], q: 1, db: [-30, -18], accel: 0.8 });
  }),
  // He runs into the cage and it comes back out of him: bubbles up from below, and it is spat.
  "rot.gives": fx(460, -5.5, (s) => {
    bubbles(s, 0, 0.17, 4, 0.7);
    ooze(s, 0, 0.2, 170, 520, 0.7);
    s.tone({ type: "sine", freq: s.vary(120, 0.04), to: 380, at: 0.19, dur: 0.09, attack: 0.008, peak: 1 });
    s.burst({ at: 0.26, dur: 0.1, type: "bandpass", freq: 700, to: 2200, q: 1.1, attack: 0.002, peak: 0.9 });
    s.grains({ at: 0.28, span: 0.14, count: 9, dur: [0.008, 0.02], freq: [400, 1500], q: 2, db: [-16, -7], accel: 0.8 });
  }),

  // ---- His scare, and what it does to a thing
  // He sets out for it: big feet, and the air going with him up to where he crouches.
  "beast.leaps": fx(300, -8, (s) => {
    s.tone({ type: "sine", freq: s.vary(120, 0.05), to: 62, at: 0, dur: 0.09, attack: 0.002 });
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 700, q: 0.9, attack: 0.001, peak: 0.6 });
    s.burst({ at: 0.04, dur: 0.22, type: "bandpass", freq: s.vary(520, 0.06), to: 1500, q: 0.9, attack: 0.13, peak: 0.8 });
  }),
  // He scares: a clown's squeeze horn, twice, as a host would.
  "beast.honk": fx(360, -3, (s) => {
    const f = s.vary(330, 0.04);
    honk(s, 0, f, 0.13);
    honk(s, 0.17, f * 1.06, 0.16);
  }),
  // Somebody's nose between two fingers: one short honk, higher and more of rubber than his horn, and as it is let go it draws its air again.
  "nose.honk": fx(240, -7, (s) => {
    const f = s.vary(690, 0.05), dur = s.vary(0.11, 0.08);
    for (const [type, m, a] of [["square", 1, 0.6], ["sawtooth", 1.008, 0.5]] as const) {
      const o = s.osc(type, f * m, 0, dur + 0.02, f * m * 0.68);
      s.chain(o, s.filter("bandpass", 2300, 3, { to: 1300, at: 0, until: dur }), s.swell(0, 0.004, dur * 0.55, dur * 0.45, a));
    }
    s.burst({ at: 0, dur: 0.018, type: "bandpass", freq: 2600, q: 1.6, attack: 0.0006, peak: 0.45 });
    s.tone({ type: "sine", freq: f * 1.7, to: f * 2.7, at: dur + 0.03, dur: 0.06, attack: 0.012, peak: 0.2 });
    s.burst({ at: dur + 0.025, dur: 0.07, type: "bandpass", freq: 2600, to: 4200, q: 3, attack: 0.025, peak: 0.16 });
  }),
  // A rope hauled taut: it thrums, its strands creak as the pull goes up, creak higher with a second heave, and give a little.
  "rope.creaks": fx(460, -4, (s) => {
    thump(s, 0, s.vary(104, 0.05), 0.11, 0.8);
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: s.vary(640, 0.08), q: 1.8, attack: 0.001, peak: 0.7 });
    const body = s.vary(430, 0.06);
    strands(s, 0.008, 0.1, 96, 62, body, 1);
    strands(s, 0.13, 0.12, 104, 58, body * 1.22, 0.85);
    strands(s, 0.29, 0.13, 46, 26, body * 0.8, 0.45);
  }),
  // Two who change places in one go: a cork's pop, and one of them up past the other as it comes down.
  "swap.pop": fx(240, -2.5, (s) => {
    const f = s.vary(410, 0.05);
    s.burst({ at: 0, dur: 0.008, type: "bandpass", freq: 2600, q: 1, attack: 0.0004, peak: 0.6 });
    s.tone({ type: "sine", freq: f, to: f * 2.6, at: 0, dur: 0.06, attack: 0.001, peak: 1 });
    thump(s, 0, 150, 0.07, 0.5);
    s.tone({ type: "triangle", freq: f * 1.2, to: f * 3.4, at: 0.03, dur: 0.13, attack: 0.02, peak: 0.24 });
    s.tone({ type: "triangle", freq: f * 3.4, to: f * 1.2, at: 0.03, dur: 0.13, attack: 0.02, peak: 0.24 });
    swish(s, 0.02, 0.14, 900, 3400, 0.22);
  }),
  // An old camera on its stand: the plate drops, the flash powder goes up in one puff, and its lamp ticks as it cools.
  "photo.flash": fx(520, -4, (s) => {
    latch(s, 0, 0.8);
    s.burst({ at: 0.05, dur: 0.05, type: "highpass", freq: 3400, q: 0.7, attack: 0.001, peak: 1 });
    s.burst({ at: 0.055, dur: 0.24, type: "lowpass", freq: s.vary(4200, 0.08), to: 380, q: 0.7, attack: 0.004, peak: 0.9 });
    thump(s, 0.055, 120, 0.12, 0.7);
    for (const [at, f, amp] of [[0.27, 5200, 0.3], [0.36, 4600, 0.2], [0.44, 4900, 0.12]] as const) s.modal(at, [{ f: s.vary(f, 0.05), decay: 0.035, amp }]);
  }),
  // A front door's bell, two notes down, and the keys to it put in somebody's hand.
  "house.won": fx(860, -6, (s) => {
    const f = s.vary(659, 0.02);
    bell(s, 0, f, 0.5, 0.9);
    bell(s, 0.2, f * 0.794, 0.6, 0.9);
    for (let i = 0; i < 6; i++) s.modal(0.44 + (i === 0 ? 0 : s.between(0.01, 0.2)), [{ f: s.between(3200, 6400), decay: s.between(0.04, 0.09), amp: s.between(0.15, 0.4) }]);
  }),
  // A thing takes Fright: it jumps, a slide whistle up and a rattle of its teeth.
  "fright.land": fx(260, -4, (s) => {
    slide(s, 0, 620, 1650, 0.16, 0.8);
    s.grains({ at: 0, span: 0.18, count: 10, dur: [0.003, 0.006], freq: [2600, 4200], q: 6, db: [-10, -2] });
  }),
  // Frightened past its nerve: the strings of a horror film stab, high, and a shudder under them.
  "fright.panic": fx(620, -2, (s) => {
    stab(s, 0, s.vary(880, 0.04), 0.55);
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 300, to: 160, q: 2, attack: 0.002, peak: 0.4 });
  }),
  // It runs into the cage: scampering feet, and the bars rattle as it hits them.
  "thing.runs": fx(460, -4, (s) => {
    for (let i = 0; i < 5; i++) s.footfall(i * s.vary(0.05, 0.12), 0.5 + i * 0.08, s.vary(1600, 0.15));
    steel(s, 0.27, s.vary(640, 0.05), 0.15, 0.6);
    steel(s, 0.3, s.vary(910, 0.05), 0.12, 0.4);
  }),
  // It runs for it, out of the room: a start, and feet that scrabble for a hold and go off, fainter and duller each step.
  "thing.flees": fx(820, -3, (s) => {
    s.tone({ type: "triangle", freq: s.vary(430, 0.06), to: 760, at: 0, dur: 0.1, attack: 0.006, peak: 0.45 });
    s.grains({ at: 0.13, span: 0.1, count: 9, dur: [0.004, 0.01], freq: [900, 2600], q: 3, db: [-18, -8] });
    for (let i = 0; i < 8; i++) s.footfall(0.2 + i * 0.068, 0.95 * 0.76 ** i, s.vary(1900 - i * 170, 0.1));
    s.burst({ at: 0.24, dur: 0.42, type: "bandpass", freq: 1300, to: 420, q: 0.9, attack: 0.04, peak: 0.28 });
  }),
  // It calms back down to its nerve: a breath let out, low, and a soft open fifth.
  "thing.calms": fx(720, -7, (s) => {
    s.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 900, to: 300, q: 0.8, attack: 0.004, peak: 0.6 });
    s.tone({ type: "sine", freq: 196, at: 0, dur: 0.6, attack: 0.004, peak: 0.4 });
    s.tone({ type: "sine", freq: 293.7, at: 0.05, dur: 0.55, attack: 0.02, peak: 0.3 });
  }, 2),
  // A hider found: a work light thrown on with a clunk, and one low brass "dun".
  "thing.found": fx(620, -6, (s) => {
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: 1800, q: 2, attack: 0.0004 });
    thump(s, 0, 140, 0.08, 0.6);
    brass(s, 0.04, 116.5, 0.5, 0.9, 5);
    buzz(s, 0.04, 0.5, 0.15);
  }, 1),
  // It takes the prize nobody asked for: three game-show bells going up.
  "thing.prized": fx(640, -8, (s) => {
    for (const [i, f] of [1046.5, 1318.5, 1568].entries()) bell(s, i * 0.09, f, 0.3, 0.8);
  }, 1),
  // SCP-2006 lets go of its bed sheet: it is dragged up off the horns, snaps once, and flaps away behind it.
  "sheet.off": fx(640, -6, (s) => {
    s.burst({ at: 0, dur: 0.15, type: "bandpass", freq: 700, to: 2300, q: 0.9, attack: 0.09, peak: 0.8 });
    s.burst({ at: 0.13, dur: 0.07, type: "bandpass", freq: 1500, q: 0.8, attack: 0.002, peak: 1 });
    s.modal(0.13, [{ f: s.vary(170, 0.05), decay: 0.09, amp: 0.8 }]);
    for (const [k, at] of [0.26, 0.37, 0.5].entries()) s.burst({ at, dur: 0.09, type: "bandpass", freq: 900 - 120 * k, q: 1, attack: 0.02, peak: 0.42 - 0.1 * k });
  }),
  // It looks into the prize it was given, in place of its move: the ribbon slides off, the lid comes up with a cardboard pop, and paper rustles under its nose.
  "prize.opens": fx(640, -5, (s) => {
    s.burst({ at: 0, dur: 0.1, type: "bandpass", freq: 1500, to: 4200, q: 1.6, attack: 0.03, peak: 0.5 });
    s.modal(0.1, [{ f: s.vary(310, 0.04), decay: 0.07, amp: 0.9 }, { f: 720, decay: 0.04, amp: 0.5 }]);
    s.burst({ at: 0.1, dur: 0.05, type: "bandpass", freq: 900, q: 1.1, attack: 0.001, peak: 0.8 });
    s.grains({ at: 0.2, span: 0.36, count: 34, dur: [0.004, 0.014], freq: [2400, 6200], q: 2, db: [-20, -7] });
  }),
  // A thing winds up its move: a horror whoosh coming at him, and a snarl.
  "thing.lunge": fx(400, -5, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 260, to: 1700, q: 1.8, attack: 0.004 });
    growl(s, 0.02, 0.32, 170, 0.6);
  }),
  // Claws on tiles: eight quick ticks, two and two, a scratch behind each pair, and its breath.
  "comes.paws": fx(420, -3, (s) => {
    for (let i = 0; i < 8; i++) s.burst({ at: i * 0.043 + (i % 2) * 0.012, dur: 0.01, type: "highpass", freq: s.vary(2900, 0.12), attack: 0.0004, peak: 0.55 + 0.04 * i });
    for (const at of [0.03, 0.2]) scrape(s, at, 0.09, 2600, 4200, 0.35);
    growl(s, 0.05, 0.34, 330, 0.4);
  }),
  // Many small feet at once, and a squeak or three among them.
  "comes.heap": fx(460, -6, (s) => {
    for (let i = 0; i < 14; i++) s.burst({ at: i * 0.028 * s.vary(1, 0.2), dur: 0.018, type: "bandpass", freq: s.vary(3300, 0.25), q: 1.4, attack: 0.0008, peak: 0.35 + 0.03 * i });
    for (const [at, f] of [[0.07, 3500], [0.21, 4200], [0.33, 3800]] as const) s.tone({ type: "triangle", freq: s.vary(f, 0.05), to: f * 1.25, at, dur: 0.05, attack: 0.004, peak: 0.3 });
  }),
  // A body dragged flat over the floor: one long swish of cloth, and the flop at its end.
  "comes.rug": fx(460, -7, (s) => {
    s.burst({ at: 0, dur: 0.36, type: "bandpass", freq: 700, to: 2100, q: 0.7, attack: 0.16, peak: 0.7 });
    s.grains({ at: 0.02, span: 0.32, count: 26, dur: [0.004, 0.012], freq: [700, 1800], q: 2, db: [-22, -12] });
    thump(s, 0.36, 130, 0.08, 0.7);
  }),
  // Two great strides on dry old legs: a creak and a step, and again, higher.
  "comes.legs": fx(480, -5.5, (s) => {
    for (const [at, f] of [[0, 300], [0.23, 380]] as const) {
      for (let i = 0; i < 6; i++) s.modal(at + i * 0.022, [{ f: s.vary(f + i * 34, 0.02), decay: 0.03, amp: 0.4 }, { f: (f + i * 34) * 2.4, decay: 0.02, amp: 0.25 }]);
      thump(s, at + 0.16, 105, 0.07, 0.8);
    }
  }),
  // Stone over stone: it is not seen to move, and this is all there is of it.
  "comes.stone": fx(580, -3, (s) => {
    s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 130, to: 190, q: 1.2, attack: 0.02, peak: 0.8 });
    s.grains({ at: 0, span: 0.5, count: 75, dur: [0.004, 0.01], freq: [170, 420], q: 3, db: [-14, -5] });
    thump(s, 0.48, 90, 0.07, 0.7);
  }),
  // Rubber soles on a waxed floor: three running steps, and the squeak as he stops short.
  "comes.person": fx(430, -7, (s) => {
    for (const [i, at] of [0, 0.12, 0.23].entries()) s.footfall(at, 0.45 + 0.1 * i, 2600);
    s.tone({ type: "triangle", freq: 1350, to: 1750, at: 0.05, dur: 0.045, attack: 0.006, peak: 0.25 });
    s.tone({ type: "triangle", freq: 1900, to: 2700, at: 0.28, dur: 0.12, attack: 0.012, peak: 0.6 });
    s.tone({ type: "sine", freq: 3000, to: 4300, at: 0.28, dur: 0.12, attack: 0.012, peak: 0.2 });
  }),
  // It gathers itself for a blow to come: wound up a notch at a time, each higher, over a growl that swells.
  "thing.winds": fx(560, -5, (s) => {
    for (let i = 0; i < 6; i++) {
      s.burst({ at: i * 0.07, dur: 0.012, type: "bandpass", freq: 1500 + i * 260, q: 3, attack: 0.0005, peak: 0.4 + i * 0.08 });
      s.modal(i * 0.07, [{ f: s.vary(300 + i * 55, 0.02), decay: 0.05, amp: 0.35 + i * 0.05 }]);
    }
    growl(s, 0.05, 0.45, 95, 0.45);
  }),
  // Cornered: it got out, and it hisses at him with its back to the wall.
  "status.cornered": fx(460, -7, (s) => {
    s.burst({ at: 0, dur: 0.4, type: "highpass", freq: 2600, q: 0.8, attack: 0.002 });
    growl(s, 0, 0.18, 300, 0.4);
  }, 2),
  // Starstruck: a selfie's flash charging and the shutter, and a twinkle.
  "status.star": fx(560, -10, (s) => {
    s.tone({ type: "sine", freq: 2800, to: 7600, at: 0, dur: 0.22, attack: 0.002, peak: 0.25 });
    latch(s, 0.2, 0.7);
    for (let i = 0; i < 4; i++) bell(s, 0.25 + i * 0.05, s.between(2600, 4200), 0.15, 0.4);
  }, 1),
  // The Counting Man counts: a clock's tock and a low bell tolling.
  "status.counted": fx(900, -8, (s) => {
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: 1400, q: 3, attack: 0.0006 });
    s.modal(0, [{ f: 700, decay: 0.05, amp: 0.6 }]);
    bell(s, 0.02, 196, 0.85, 0.8);
    bell(s, 0.02, 233, 0.7, 0.4);
  }, 1),
  "status.other": fx(160, -4, (s) => {
    s.burst({ at: 0, dur: 0.03, type: "lowpass", freq: s.vary(3200, 0.08), q: 0.8, attack: 0.0008 });
    thump(s, 0, 110, 0.08, 0.7);
  }, 1),

  // ---- The cage's bars
  // One that ran in is up against them: a body's thud, and the whole row rings and chatters in its frame.
  "cage.rattle": fx(520, -4, (s) => {
    thump(s, 0, 88, 0.12, 0.9);
    for (const [i, f] of [310, 437, 372, 506].entries()) steel(s, i * s.vary(0.045, 0.15), s.vary(f, 0.03), 0.3 - 0.05 * i, 0.7 - 0.13 * i);
    s.grains({ at: 0.02, span: 0.24, count: 14, dur: [0.003, 0.007], freq: [900, 2600], q: 4, db: [-20, -8] });
  }),
  // His bars as he trembles, holding on to them: a tick of loose steel for each knock of the shiver, soft (client/skin/fear.ts `KNOCKS`).
  "bars.shiver": fx(480, -17, (s) => {
    for (const [i, at] of [0, 0.07, 0.14, 0.215, 0.3].entries()) {
      steel(s, at, s.vary(i % 2 === 0 ? 1960 : 1620, 0.04), 0.055, 0.8 - 0.12 * i);
      s.burst({ at, dur: 0.01, type: "bandpass", freq: s.vary(4600, 0.1), q: 2.5, attack: 0.0006, peak: 0.6 - 0.08 * i });
    }
  }, 2),
  // A bar up: dropped into its slot, a clank and its ring.
  "bars.up": fx(420, -3, (s) => {
    steel(s, 0, s.vary(520, 0.05), 0.32);
    thump(s, 0, 120, 0.06, 0.4);
  }),
  // One rod of them home in its place: a short clink, heard a tone higher for each (client/door.tsx `CageBars`).
  "bars.rod": fx(150, -11, (s) => {
    steel(s, 0, s.vary(460, 0.02), 0.09);
  }),
  // A bar down: drawn up out of its slot, metal on metal, and set aside.
  "bars.down": fx(360, -6, (s) => {
    scrape(s, 0, 0.2, 900, 2400, 0.7);
    steel(s, 0.2, s.vary(780, 0.05), 0.12, 0.5);
  }, 2),
  // The cell takes the bars: carried off as a bundle, rattling.
  "bars.taken": fx(560, -5, (s) => {
    for (let i = 0; i < 6; i++) steel(s, i * s.vary(0.058, 0.2), s.between(450, 900), 0.1, 0.5);
    scrape(s, 0, 0.37, 600, 900, 0.3);
  }, 2),
  // A burst takes every bar: they go down on the floor, one after another.
  "bars.broken": fx(820, -1, (s) => {
    thump(s, 0, 100, 0.2);
    for (let i = 0; i < 9; i++) steel(s, i * s.vary(0.07, 0.3), s.between(700, 1800), 0.16, s.between(0.4, 0.9));
  }, 1),
  // A thing cuts bars off: bolt cutters bite, and a cut end falls.
  "bars.cut": fx(520, -2, (s) => {
    s.burst({ at: 0, dur: 0.015, type: "highpass", freq: 3500, attack: 0.0003 });
    s.grains({ at: 0, span: 0.05, count: 8, dur: [0.002, 0.005], freq: [1500, 5000], q: 2, db: [-6, 0] });
    steel(s, 0.22, s.vary(1250, 0.05), 0.22, 0.7);
  }, 1),
  // A chain off SCP-2317 (2026-12-24): its lock springs, the links run down over the rail faster and faster, and it lies in
  // a heap, as long as it is seen to fall (client/chained.tsx `FALLS_MS`).
  "chain.falls": fx(760, -4, (s) => {
    latch(s, 0, 0.9);
    let at = 0.1;
    for (let i = 0; i < 13; i++) {
      steel(s, at, s.vary(i % 2 === 0 ? 1180 : 940, 0.06), 0.05, 0.28 + 0.03 * i);
      at += 0.062 - 0.0032 * i;
    }
    thump(s, 0.57, 120, 0.12, 0.5);
    steel(s, 0.57, s.vary(290, 0.04), 0.16, 0.8);
    s.grains({ at: 0.57, span: 0.12, count: 12, dur: [0.003, 0.008], freq: [900, 2800], q: 4, db: [-16, -5] });
  }),
  // SCP-1471's step from the far end of the room: no foot in it, only what the walls give back, twice, and it dies away slowly.
  "follows.room": fx(1500, -16, (s) => {
    for (const [at, a] of [[0, 1], [0.17, 0.65]] as const) {
      s.burst({ at, dur: 0.12, type: "bandpass", freq: s.vary(620, 0.05), q: 1.1, attack: 0.01, peak: a });
      s.tone({ type: "triangle", freq: s.vary(290, 0.04), to: 190, at, dur: 0.14, attack: 0.008, peak: 0.5 * a });
      s.burst({ at: at + 0.02, dur: 2.6, type: "bandpass", freq: 760, to: 330, q: 0.7, attack: 0.04, peak: 0.55 * a });
    }
  }),
  // The same step close by: a hard heel, the flat of the foot after it, and two claws that touch down last. No room round it.
  "follows.step": fx(320, 0.5, (s) => {
    s.footfall(0, 0.9, 1500);
    s.tone({ type: "triangle", freq: s.vary(230, 0.04), to: 150, at: 0, dur: 0.06, attack: 0.001, peak: 0.6 });
    s.footfall(0.17, 0.5, 2100);
    for (const at of [0.215, 0.245]) s.burst({ at, dur: 0.009, type: "bandpass", freq: s.vary(3300, 0.06), q: 3, attack: 0.0004, peak: 0.5 });
  }),
  // It is right behind him: one dry breath let out through bone at his ear, and its teeth meet. No voice in it.
  "follows.behind": fx(900, -8, (s) => {
    const breath = s.noise(0, 0.72);
    s.chain(breath, s.filter("bandpass", 2900, 1.4, { to: 1300, at: 0, until: 0.7 }), s.swell(0, 0.22, 0.12, 0.36, 0.8));
    s.chain(s.noise(0, 0.72), s.filter("bandpass", 5200, 2), s.swell(0.04, 0.2, 0.1, 0.32, 0.22));
    for (const [at, f] of [[0.74, 1650], [0.785, 1320]] as const) s.modal(at, [{ f: s.vary(f, 0.03), decay: 0.03, amp: 0.8 }, { f: s.vary(f * 2.3, 0.03), decay: 0.016, amp: 0.4 }]);
  }),
  // Its blow: both arms come down through the air, and the jaws shut as they land (0.3 s on, with the blow itself), bone on bone over the weight of it.
  "follows.strikes": fx(760, 5, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 300, to: 1300, q: 1.2, attack: 0.2, peak: 0.55 });
    thump(s, 0.3, 58, 0.34, 1);
    s.burst({ at: 0.3, dur: 0.2, type: "lowpass", freq: 900, to: 260, q: 0.8, attack: 0.001, peak: 0.8 });
    for (const [at, f, a] of [[0.3, 760, 0.8], [0.322, 1080, 0.6]] as const) s.modal(at, [{ f: s.vary(f, 0.02), decay: 0.07, amp: a }, { f: f * 2.4, decay: 0.035, amp: a * 0.5 }, { f: f * 4.1, decay: 0.02, amp: a * 0.3 }]);
  }),
  // Somebody's phone has a message: one small round tone and its fifth close behind, over before one looks up (2026-12-24, as asked).
  "follows.message": fx(420, -14, (s) => {
    bell(s, 0, 1175, 0.16, 0.7);
    bell(s, 0.09, 1760, 0.22, 1);
  }, 1),
  // SCP-939 looks for him by ear (2026-12-24, as asked: "a creature that lives by hearing must be heard itself"): both its
  // ears go round three times, thin dry skin through the air, low and then higher, and snap taut where each turn ends (skin/foe-acts.ts `SEARCHES`).
  "hunts.listens": fx(1420, -6.5, (s) => {
    for (const [at, dur, f] of [[0, 0.24, 620], [0.3, 0.42, 860], [0.8, 0.42, 700]] as const) {
      s.chain(s.noise(at, dur), s.filter("bandpass", f, 1.3, { to: f * 1.9, at, until: at + dur }), s.swell(at, dur * 0.55, dur * 0.1, dur * 0.35, 0.7));
      s.grains({ at: at + 0.02, span: dur * 0.85, count: Math.round(dur * 46), dur: [0.004, 0.011], freq: [f * 1.6, f * 3.4], q: 4, db: [-15, -6], accel: 0.7 });
      s.burst({ at: at + dur, dur: 0.05, type: "lowpass", freq: s.vary(1500, 0.06), to: 420, q: 1, attack: 0.001, peak: 0.85 });
      s.tone({ type: "triangle", freq: s.vary(f * 0.42, 0.04), to: f * 0.26, at: at + dur, dur: 0.07, attack: 0.001, peak: 0.6 });
    }
  }),
  // It goes down for its leap: its claws take hold, two and two, a breath is drawn in through all its teeth, and it is off the floor (0.4 s on) and in the air.
  "hunts.leaps": fx(980, -8, (s) => {
    for (const at of [0, 0.024, 0.1, 0.122]) s.burst({ at, dur: 0.011, type: "bandpass", freq: s.vary(3100, 0.1), q: 2.5, attack: 0.0004, peak: 0.8 });
    s.chain(s.noise(0.05, 0.34), s.filter("bandpass", 1500, 1.8, { to: 4200, at: 0.05, until: 0.38 }), s.swell(0.05, 0.27, 0.03, 0.04, 0.6));
    growl(s, 0.08, 0.32, 105, 0.6);
    scrape(s, 0.4, 0.07, 3600, 2300, 0.9);
    thump(s, 0.4, 120, 0.09, 0.8);
    s.burst({ at: 0.44, dur: 0.5, type: "bandpass", freq: 330, to: 980, q: 1.1, attack: 0.2, peak: 0.5 });
  }),
  // It is back: its front feet, its hind feet with its weight on them, its claws sliding to a stop, and it blows out through its nose.
  "hunts.lands": fx(520, -4, (s) => {
    for (const [at, w, f] of [[0, 0.6, 1900], [0.04, 0.5, 2100], [0.13, 0.8, 1500], [0.16, 0.7, 1600]] as const) s.footfall(at, w, f);
    thump(s, 0.13, 82, 0.12, 0.8);
    scrape(s, 0.17, 0.13, 3300, 1900, 0.4);
    s.burst({ at: 0.33, dur: 0.15, type: "bandpass", freq: 780, to: 380, q: 1.4, attack: 0.02, peak: 0.55 });
  }),

  // ---- The door, and a thing caged
  // He slams the door: steel on steel, a boom in the frame, and the latch.
  "door.shut": fx(900, 0, (s) => {
    thump(s, 0, 75, 0.35);
    steel(s, 0, s.vary(150, 0.03), 0.6, 0.9);
    s.burst({ at: 0, dur: 0.08, type: "lowpass", freq: 900, q: 0.8, attack: 0.0008, peak: 0.8 });
    latch(s, 0.14, 0.8);
  }, 2),
  // The door on more than one thing: the floor booms under it, and the cage's bars ring one after another, shaken.
  "door.quake": fx(1500, 0, (s) => {
    thump(s, 0, 56, 0.8);
    rumble(s, 0.02, 1.1, 62, 40, 0.7);
    s.burst({ at: 0, dur: 0.4, type: "lowpass", freq: 480, q: 0.8, attack: 0.001, peak: 0.7 });
    for (let i = 0; i < 6; i++) steel(s, 0.04 + i * s.vary(0.06, 0.1), 230 + i * 45, 0.5 - i * 0.04, 0.42 - i * 0.05);
    s.grains({ at: 0.15, span: 0.8, count: 26, dur: [0.004, 0.012], freq: [500, 2200], q: 4, db: [-26, -12] });
  }, 2),
  // The seven locks of SCP-2317's chains spring open one after another along the rail, as they are seen to
  // (client/chained.tsx `Sprung`), and the last of the chains comes down in a heap.
  "fall.locks": fx(1300, -3, (s) => {
    for (let i = 0; i < CHAINS.of; i++) {
      const at = (i * SPRINGS.next) / 1000;
      latch(s, at, 0.8 - 0.05 * i);
      steel(s, at + 0.012, s.vary(1350 + 100 * i, 0.03), 0.12, 0.7);
    }
    for (let i = 0; i < 9; i++) steel(s, 0.4 + i * 0.045, s.vary(i % 2 === 0 ? 1650 : 1300, 0.06), 0.06, 0.32 + 0.03 * i);
    thump(s, 0.86, 95, 0.2, 0.8);
    steel(s, 0.86, s.vary(240, 0.04), 0.42, 0.9);
    s.grains({ at: 0.86, span: 0.2, count: 16, dur: [0.003, 0.009], freq: [800, 2600], q: 4, db: [-16, -5] });
  }, 1),
  // The furnace's roar sinks to nothing and the iron ticks as it cools; then its door creaks round and falls to
  // (client/unlocks.ts `FURNACE_SHUTS`).
  "fall.fire": fx(2500, -3, (s) => {
    const [out, from, shut] = [FURNACE_SHUTS.out / 1000, FURNACE_SHUTS.after / 1000, (FURNACE_SHUTS.after + FURNACE_SHUTS.ms) / 1000];
    s.chain(s.noise(0, out + 0.35), s.filter("lowpass", 900, 1.1, { to: 80, at: 0, until: out + 0.3 }), s.swell(0, 0.02, 0.1, 0.9, out + 0.2));
    growl(s, 0.02, out + 0.25, 120, 0.5);
    s.burst({ at: from, dur: shut - from, type: "bandpass", freq: 420, to: 900, q: 0.8, attack: (shut - from) * 0.9, peak: 0.3 });
    thump(s, shut, 88, 0.22, 0.8);
    steel(s, shut, s.vary(205, 0.03), 0.5, 0.9);
    for (const [at, f] of [[0.78, 2300], [1.02, 1900], [1.31, 2100]] as const) steel(s, at, s.vary(f, 0.04), 0.05, 0.22);
  }, 1),
  // The furnace's door swings open (client/unlocks.ts `FURNACE_OPENS`): its latch is knocked up, the iron creaks round, the
  // fire's roar comes out with it, and it knocks against its stop.
  "fire.opens": fx(1500, -1, (s) => {
    const wide = FURNACE_OPENS.ms / 1000;
    latch(s, 0, 0.7);
    steel(s, 0.01, s.vary(310, 0.03), 0.16, 0.6);
    strands(s, 0.05, wide - 0.06, 26, 52, 340, 0.6);
    s.chain(s.noise(0.06, 1.36), s.filter("lowpass", 260, 1.1, { to: 1250, at: 0.06, until: wide }), s.swell(0.06, wide, 0.25, 0.72, 1));
    thump(s, wide, 92, 0.2, 0.7);
    steel(s, wide, s.vary(215, 0.03), 0.35, 0.6);
    flames(s, 0.2, 1.1, 480, 0.8);
    growl(s, 0.16, 1.2, 105, 0.5);
  }, 1),
  // He rakes the fire up for the next: the iron goes through the coals three times, rings on the grate, and sparks go up.
  "fire.stoked": fx(760, -5, (s) => {
    for (const [at, f, dur] of [[0, 1500, 0.13], [0.19, 1900, 0.12], [0.36, 2400, 0.1]] as const) {
      scrape(s, at, dur, f, f * 1.7, 0.7);
      steel(s, at + dur, s.vary(f * 0.42, 0.03), 0.16, 0.9);
    }
    flames(s, 0.46, 0.26, 900, 0.4);
    s.grains({ at: 0.44, span: 0.3, count: 40, dur: [0.002, 0.005], freq: [3200, 7800], q: 4, db: [-16, -4] });
  }),
  // The Doorman draws his door open for whoever is next, or for the blow: dry hinges, slower and slower, his cuff buttons
  // along the wood, and the knock as it stands wide.
  "gate.winds": fx(740, -4, (s) => {
    latch(s, 0, 0.55);
    strands(s, 0.05, 0.46, 74, 24, 560, 1);
    s.burst({ at: 0.05, dur: 0.46, type: "bandpass", freq: 620, to: 380, q: 2.2, attack: 0.1, peak: 0.25 });
    for (let i = 0; i < 5; i++) steel(s, 0.12 + i * 0.075, s.vary(2900 + 320 * i, 0.05), 0.07, 0.24);
    thump(s, 0.54, 118, 0.13, 0.9);
    s.modal(0.54, [{ f: s.vary(230, 0.03), decay: 0.09, amp: 0.7 }, { f: 610, decay: 0.05, amp: 0.4 }]);
  }),
  // O5 has her hand on the switch: its cover snaps up, the mains hum climbs, three cameras turn, and high up the shutters take their weight.
  "switch.winds": fx(780, -6, (s) => {
    latch(s, 0, 0.9);
    const hum = s.osc("sawtooth", 58, 0.05, 0.7, 116);
    s.chain(hum, s.filter("lowpass", 420, 1.3, { to: 1300, at: 0.05, until: 0.7 }), s.swell(0.05, 0.45, 0.08, 0.16, 0.8));
    for (const [i, at] of [0.12, 0.24, 0.36].entries()) s.tone({ type: "triangle", freq: s.vary(820 + 170 * i, 0.02), to: 1240 + 210 * i, at, dur: 0.1, attack: 0.012, peak: 0.3 });
    for (let i = 0; i < 6; i++) steel(s, 0.42 + i * 0.045, s.vary(640 + 40 * i, 0.03), 0.05, 0.28 + 0.03 * i);
    thump(s, 0.7, 84, 0.07, 0.6);
  }),
  // A card held up in the furnace catches: a soft puff of flame and the paper crackling away in it.
  "fire.catches": fx(420, -9, (s) => {
    s.chain(s.noise(0, 0.34), s.filter("bandpass", 420, 0.7, { to: 1100, at: 0, until: 0.16 }), s.swell(0, 0.05, 0.05, 0.22, 0.9));
    flames(s, 0.03, 0.32, 700, 0.5);
    s.grains({ at: 0.06, span: 0.3, count: 22, dur: [0.002, 0.006], freq: [1800, 5200], q: 3, db: [-20, -6] });
  }),
  // A fire thrown: it rushes over, brighter as it comes, and breaks open on whom it hits with a dull burst, and crackles out.
  "fire.throws": fx(860, -4, (s) => {
    const lands = FIRE_LANDS / 1000;
    s.chain(s.noise(0, lands + 0.03), s.filter("bandpass", 260, 0.9, { to: 1500, at: 0, until: lands }), s.swell(0, lands * 0.9, 0.01, 0.03, 0.9));
    flames(s, 0, lands, 520, 0.6);
    s.burst({ at: lands, dur: 0.36, type: "lowpass", freq: 1500, to: 240, q: 0.8, attack: 0.004, peak: 1 });
    thump(s, lands, 105, 0.16, 0.45);
    flames(s, lands + 0.03, 0.4, 420, 0.7);
    s.grains({ at: lands + 0.02, span: 0.5, count: 30, dur: [0.002, 0.007], freq: [1500, 4800], q: 3, db: [-18, -5] });
  }),
  // The Grey Man, a photograph that took too long: the shutter falls on it, its two curtains one after the other, the smear
  // of his face runs out to nothing, and an empty suit is down.
  "fall.photograph": fx(900, -5, (s) => {
    for (const [at, f] of [[0, 2100], [0.085, 1650]] as const) {
      s.burst({ at, dur: 0.014, type: "bandpass", freq: s.vary(f, 0.04), q: 2.2, attack: 0.0004, peak: 1 });
      s.modal(at, [{ f: s.vary(f * 0.42, 0.03), decay: 0.05, amp: 0.6 }]);
    }
    const o = s.osc("triangle", s.vary(940, 0.02), 0.1, 0.62, 210);
    s.chain(o, s.filter("bandpass", 900, 0.9, { to: 260, at: 0.1, until: 0.7 }), s.swell(0.1, 0.02, 0.1, 0.5, 0.5));
    s.burst({ at: 0.1, dur: 0.6, type: "bandpass", freq: 3200, to: 500, q: 1.6, attack: 0.03, peak: 0.5 });
    s.burst({ at: 0.2, dur: 0.16, type: "lowpass", freq: 620, to: 240, q: 0.8, attack: 0.02, peak: 0.8 });
  }, 1),
  // SCP-939's ears, as large as its body, fold over the top of it one after the other, dry skin on dry skin; its claws
  // slide from under it, and it blows out through its nose.
  "fall.ears": fx(980, -5, (s) => {
    for (const [at, f] of [[0, 1500], [0.2, 1150]] as const) {
      s.chain(s.noise(at, 0.2), s.filter("bandpass", f, 1.3, { to: f * 0.4, at, until: at + 0.19 }), s.swell(at, 0.03, 0.08, 0.08, 0.8));
      s.grains({ at, span: 0.17, count: 12, dur: [0.004, 0.011], freq: [f * 0.9, f * 2.2], q: 4, db: [-14, -5] });
      s.burst({ at: at + 0.18, dur: 0.06, type: "lowpass", freq: s.vary(f * 0.7, 0.05), to: 260, q: 1, attack: 0.001, peak: 1 });
    }
    scrape(s, 0.44, 0.14, 3300, 1900, 0.35);
    s.burst({ at: 0.64, dur: 0.3, type: "bandpass", freq: 760, to: 330, q: 1.4, attack: 0.03, peak: 0.6 });
  }, 1),
  // SCP-2006: its claws run down the bars, four of them, the big one under the sheet sits down, and the sheet comes down over it.
  "fall.sheet": fx(1100, -3, (s) => {
    for (let i = 0; i < 4; i++) steel(s, i * 0.055, s.vary(860 - 90 * i, 0.03), 0.09, 0.45);
    scrape(s, 0.02, 0.24, 1400, 800, 0.38);
    thump(s, 0.27, 74, 0.24, 1);
    s.burst({ at: 0.27, dur: 0.12, type: "lowpass", freq: 700, to: 240, q: 0.8, attack: 0.002, peak: 0.6 });
    s.chain(s.noise(0.24, 0.8), s.filter("lowpass", 1950, 0.7, { to: 700, at: 0.24, until: 1 }), s.swell(0.24, 0.16, 0.16, 0.44, 0.95));
    s.grains({ at: 0.55, span: 0.44, count: 18, dur: [0.01, 0.03], freq: [300, 900], q: 1.2, db: [-20, -10], accel: 0.8 });
  }, 1),
  // O5's two cameras run down over her shoulders, one after the other, and knock on their stops; the
  // glass of a lens rings on the bars, once and once more.
  "fall.cameras": fx(1000, -5, (s) => {
    for (const [at, f] of [[0, 620], [0.16, 510]] as const) {
      const o = s.osc("sawtooth", s.vary(f, 0.02), at, 0.42, f * 0.2);
      s.chain(o, s.filter("bandpass", f * 2.6, 1.4, { to: f * 0.7, at, until: at + 0.42 }), s.swell(at, 0.012, 0.24, 0.15, 0.8));
      latch(s, at + 0.4, 0.8);
    }
    for (const [at, peak] of [[0.27, 0.8], [0.72, 0.45]] as const) s.modal(at, [{ f: s.vary(1720, 0.03), decay: 0.2, amp: peak }, { f: s.vary(2790, 0.03), decay: 0.14, amp: peak * 0.6 }, { f: s.vary(4300, 0.03), decay: 0.07, amp: peak * 0.3 }]);
  }, 1),
  // SCP-1471 is only there while he films (client/filming.tsx): the button of his camera let go, and its little motor runs down
  // to nothing; then the motor comes up to speed, and the button is pressed home.
  "film.off": fx(210, -4, (s) => {
    camButton(s, 0, 0.75);
    s.chain(s.osc("sawtooth", 118, 0.012, 0.18, 34), s.filter("bandpass", 520, 1.1, { to: 190, at: 0.012, until: 0.19 }), s.swell(0.012, 0.004, 0.05, 0.12, 0.5));
  }, 2),
  "film.on": fx(230, -4, (s) => {
    s.chain(s.osc("sawtooth", 60, 0, 0.17, 236), s.filter("bandpass", 700, 1.1, { to: 1700, at: 0, until: 0.17 }), s.swell(0, 0.13, 0.02, 0.02, 0.5));
    camButton(s, 0.165, 1.5);
  }, 2),
  // SCP-3199: the shell it came out of and still wears goes, crack by crack, its pieces rain on the floor of the cage, and the wet under it settles.
  "fall.shell": fx(980, -1, (s) => {
    for (const [i, at] of [0, 0.07, 0.115, 0.145].entries()) {
      s.burst({ at, dur: 0.01, type: "highpass", freq: 1900, attack: 0.0003, peak: 0.5 + 0.1 * i });
      s.modal(at, [{ f: s.vary(1150 - 90 * i, 0.05), decay: 0.035, amp: 0.8 }]);
    }
    for (let i = 0; i < 13; i++) {
      const at = 0.17 + 0.5 * (i / 13) ** 1.4 + s.between(0, 0.02), f = s.between(2100, 4000), a = 0.72 * 0.92 ** i;
      s.modal(at, [{ f, decay: s.between(0.025, 0.055), amp: a }, { f: f * 1.71, decay: 0.02, amp: a * 0.5 }]);
    }
    ooze(s, 0.18, 0.62, 640, 210, 0.5);
  }, 1),
  // The door on a boss: the heaviest there is. The whole frame goes down into the floor, and two bolts go home after it.
  "door.boss": fx(1500, 3, (s) => {
    // Struck a few ms one after another and not at once: all at once, their one high peak held the rest of it down, and the
    // door that wins was softer than a heavy scare (2026-12-23).
    thump(s, 0, 38, 0.95, 0.8);
    thump(s, 0.014, 62, 0.5, 0.7);
    steel(s, 0.026, s.vary(84, 0.02), 0.85, 0.7);
    steel(s, 0.05, 131, 0.6, 0.6);
    s.burst({ at: 0, dur: 0.4, type: "lowpass", freq: 480, q: 0.8, attack: 0.002, peak: 0.9 });
    rumble(s, 0.03, 0.95, 52, 32, 1.1);
    latch(s, 0.36, 0.8);
    latch(s, 0.56, 1);
  }, 2),
  // He holds the door: the frame groans as he leans on it, and gives.
  "door.held": fx(760, -2, (s) => {
    const o = s.osc("sawtooth", s.vary(95, 0.05), 0, 0.6, 70);
    s.chain(o, s.filter("bandpass", 700, 3, { to: 400, at: 0, until: 0.6 }), s.swell(0, 0.02, 0.45, 0.13, 0.8));
    s.grains({ at: 0, span: 0.55, count: 30, dur: [0.004, 0.01], freq: [600, 1600], q: 5, db: [-12, -3] });
    thump(s, 0.55, 90, 0.18);
  }, 1),
  // The cage bursts: the bars groan as all of them lean on it, the frame gives with a crash as it is drawn to give
  // (client/skin/foe-bodies.ts `GIVES`, 170 ms in), things come out, and the gate that flew off comes down on the floor.
  "door.burst": fx(1800, 3, (s) => {
    const gives = 0.17, lands = gives + 0.54;
    s.chain(s.osc("sawtooth", s.vary(110, 0.05), 0, gives, 190), s.filter("bandpass", 600, 3, { to: 1300, at: 0, until: gives }), s.swell(0, 0.03, gives - 0.05, 0.02, 0.6));
    s.grains({ at: 0, span: gives, count: 18, dur: [0.003, 0.008], freq: [700, 2400], q: 5, db: [-16, -5] });
    s.burst({ at: gives, dur: 0.7, type: "lowpass", freq: 700, q: 0.7, attack: 0.001 });
    thump(s, gives, 70, 0.6);
    steel(s, gives + 0.01, 180, 1.2, 0.7);
    growl(s, gives + 0.1, 1.2, 160, 0.8);
    rumble(s, gives + 0.05, 1.3, 70, 50, 0.6);
    steel(s, lands, 410, 0.45, 0.55);
    steel(s, lands + 0.11, 520, 0.25, 0.3);
  }, 1),
  // A Hundred Days: a padlock snaps shut, and its days go on the door in chalk.
  "door.locked": fx(1000, -2, (s) => {
    latch(s, 0);
    steel(s, 0, 1900, 0.12, 0.5);
    for (let i = 0; i < 4; i++) chalk(s, 0.22 + i * 0.13, 0.08, 0.8);
    chalk(s, 0.8, 0.14, 0.9);
  }, 1),
  // The one who waited at the room's side door comes in: the latch, a dry hinge, the door against the wall, a boot.
  "door.opens": fx(460, -3, (s) => {
    latch(s, 0, 0.4);
    const hinge = s.osc("sawtooth", s.vary(210, 0.04), 0.05, 0.17, 370);
    s.chain(hinge, s.filter("bandpass", 740, 2.5), s.swell(0.05, 0.02, 0.1, 0.05, 0.8));
    thump(s, 0.21, 150, 0.06, 1);
    thump(s, 0.36, 95, 0.08, 1);
  }, 2),
  // The Doorman knocks on the lock of the cell he is in, from inside: his knuckles on steel, and the cell round them.
  "gate.knocks": fx(300, -3, (s) => {
    thump(s, 0, 205, 0.05, 1);
    s.modal(0, [{ f: s.vary(640, 0.02), decay: 0.07, amp: 0.9 }, { f: s.vary(1480, 0.02), decay: 0.05, amp: 0.5 }, { f: 226, decay: 0.12, amp: 0.6 }]);
    steel(s, 0.005, s.vary(910, 0.03), 0.2, 0.35);
  }, 1),
  // The Doorman's cell is opened from inside (client/unlocks.ts): the lock turns right over, and its whole front is thrown
  // back on its hinge and rings.
  "gate.unlocks": fx(1400, -1, (s) => {
    latch(s, 0, 1);
    scrape(s, 0.05, 0.15, 500, 1100, 0.6);
    thump(s, 0.22, 90, 0.2, 0.6);
    steel(s, 0.22, s.vary(480, 0.03), 1, 1);
    steel(s, 0.24, s.vary(1010, 0.03), 0.8, 0.9);
    scrape(s, 0.3, 0.5, 1700, 900, 0.35);
    steel(s, 0.56, s.vary(352, 0.03), 0.8, 0.6);
  }, 1),
  // His line comes up in it. No voice (the top of the file): two low notes, one under the other, as far down as he goes.
  "line.door": fx(620, -5, (s) => {
    for (const [at, f, to] of [[0, 147, 131], [0.17, 110, 98]] as const) {
      const o = s.osc("sawtooth", s.vary(f, 0.02), at, 0.36, to);
      s.chain(o, s.filter("lowpass", 620, 3, { to: 260, at, until: at + 0.36 }), s.swell(at, 0.03, 0.12, 0.2, 0.8));
      s.tone({ type: "sine", freq: f / 2, to: to / 2, at, dur: 0.34, attack: 0.02, peak: 0.6 });
    }
  }, 1),
  // And he changes there: his livery tears, what is under it growls up from below, the cell gives way round it, and the
  // pieces come down.
  "gate.changes": fx(1500, 0, (s) => {
    s.grains({ at: 0, span: 0.3, count: 60, dur: [0.004, 0.012], freq: [1400, 4200], q: 2, db: [-16, -5] });
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 1500, to: 3600, q: 1.4, attack: 0.02, peak: 0.6 });
    const o = s.osc("sawtooth", s.vary(46, 0.03), 0.05, 1.1, 92);
    s.chain(o, s.filter("lowpass", 160, 2, { to: 1100, at: 0.05, until: 0.7 }), s.swell(0.05, 0.5, 0.25, 0.35, 0.9));
    growl(s, 0.2, 0.9, 210, 0.7);
    thump(s, 0.26, 74, 0.3, 1);
    for (const [at, f, peak] of [[0.26, 331, 0.9], [0.33, 248, 0.6], [0.72, 415, 0.45], [0.86, 292, 0.4]] as const) steel(s, at, s.vary(f, 0.04), 0.4, peak);
  }, 1),
  // He goes into its light: four of his steps, further off each time, and the five tones of the room swell till they are all
  // there is.
  "room.takes": fx(1300, -1, (s) => {
    for (const [i, at] of [0.02, 0.2, 0.37, 0.53].entries()) thump(s, at, 78 - 4 * i, 0.12, 0.8 - 0.16 * i);
    for (let i = 0; i < 5; i++) {
      const tone = s.osc("triangle", 311 * 2 ** (i * 0.4) * (1 + 0.004 * i), 0.1, 1.15, 622 * 2 ** (i * 0.4));
      s.chain(tone, s.swell(0.1, 0.75, 0.1, 0.3, 0.3));
    }
    swish(s, 0.25, 0.8, 600, 5200, 0.5);
  }, 1),
  // The Site's front door goes to, two leaves as high as a house pushed by hand (client/film/shots.ts `SHUTS`): dry hinges that
  // groan lower as they come up to speed, the leaves' feet over the wet floor, his soles that slip.
  "front.goes": fx(2050, -5, (s) => {
    for (const [f, to, at, peak] of [[58, 41, 0, 0.8], [87, 66, 0.12, 0.45], [131, 92, 0.3, 0.25]] as const) {
      const o = s.osc("sawtooth", s.vary(f, 0.02), at, 1.95 - at, to);
      s.chain(o, s.filter("bandpass", 480, 3, { to: 300, at, until: 1.9 }), s.swell(at, 0.35, 1.2 - at, 0.35, peak));
    }
    s.burst({ at: 0.1, dur: 1.85, type: "bandpass", freq: 260, to: 620, q: 0.8, attack: 1.3, peak: 0.55 });
    s.grains({ at: 0.2, span: 1.7, count: 90, dur: [0.004, 0.014], freq: [300, 1400], q: 2, db: [-26, -13] });
    for (const at of [0.42, 0.95, 1.4]) s.burst({ at, dur: 0.12, type: "bandpass", freq: s.vary(1500, 0.08), to: 1950, q: 9, attack: 0.02, peak: 0.28 });
  }, 1),
  // They meet: steel as thick as a wall against steel as thick, under it the floor of the hall, and the hall gives it back. Then
  // five bolts go home, one after another.
  "front.meets": fx(3200, 1.8, (s) => {
    thump(s, 0, 44, 0.62, 1);
    thump(s, 0.018, 71, 0.4, 0.9);
    thump(s, 0.034, 118, 0.2, 0.6);
    for (const [at, f, long, peak] of [[0, 98, 2.6, 1], [0.012, 147, 2.1, 0.8], [0.02, 233, 1.5, 0.55], [0.03, 371, 1, 0.35]] as const) steel(s, at, f, long, peak);
    s.burst({ at: 0, dur: 0.05, type: "highpass", freq: 1800, q: 0.7, attack: 0.0004, peak: 0.9 });
    for (const [at, peak] of [[0.19, 0.4], [0.37, 0.24], [0.61, 0.13]] as const) s.burst({ at, dur: 0.5, type: "lowpass", freq: 640, to: 180, q: 0.7, attack: 0.03, peak });
    s.grains({ at: 0.1, span: 0.7, count: 40, dur: [0.003, 0.009], freq: [900, 3800], q: 3, db: [-30, -16] });
    for (let i = 0; i < 5; i++) { latch(s, 0.86 + i * 0.085, 0.34); thump(s, 0.87 + i * 0.085, 92, 0.06, 0.32); }
  }, 1),
  // One lamp of a hundred goes from green to red: its contact, and the board's own buzzer, once and short, with nothing after it.
  "lamp.red": fx(560, -1, (s) => {
    s.burst({ at: 0, dur: 0.008, type: "highpass", freq: 2600, q: 1, attack: 0.0003, peak: 0.9 });
    s.modal(0, [{ f: 1480, decay: 0.03, amp: 0.5 }, { f: 3150, decay: 0.012, amp: 0.3 }]);
    const o = s.osc("square", 233, 0.03, 0.4);
    s.chain(o, s.filter("bandpass", 940, 1.6), s.swell(0.03, 0.004, 0.36, 0.05, 0.6));
    const p = s.osc("square", 247, 0.03, 0.4);
    s.chain(p, s.filter("bandpass", 1240, 2), s.swell(0.03, 0.004, 0.36, 0.05, 0.4));
  }, 1),
  // A torn cable throws sparks: a crack, a sputter that dies, and drops of metal on a wet floor.
  "cable.sparks": fx(820, -9, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "highpass", freq: 2200, q: 0.7, attack: 0.0003, peak: 1 });
    s.grains({ at: 0, span: 0.24, count: 46, dur: [0.001, 0.005], freq: [2400, 9000], q: 1.5, db: [-14, -2] });
    s.chain(s.osc("sawtooth", 100, 0, 0.18, 96), s.filter("highpass", 900, 0.7), s.swell(0, 0.002, 0.1, 0.08, 0.4));
    s.grains({ at: 0.34, span: 0.42, count: 14, dur: [0.004, 0.012], freq: [2600, 6200], q: 7, db: [-26, -15] });
  }),
  // A cell set down in its place: the weight of it on the floor, and its frame settling.
  "cell.sits": fx(420, -5, (s) => {
    thump(s, 0, 62, 0.16);
    steel(s, 0.012, s.vary(236, 0.03), 0.22, 0.6);
    s.grains({ at: 0.05, span: 0.1, count: 6, dur: [0.003, 0.006], freq: [500, 1500], q: 3, db: [-22, -12] });
  }),
  // A drop on the glass of his lens, near and small, and it runs out over it (client/on-lens.tsx).
  "lens.lands": fx(560, -13, (s) => {
    s.tone({ type: "sine", freq: s.vary(520, 0.03), to: 210, at: 0, dur: 0.05, attack: 0.001, peak: 0.8 });
    s.burst({ at: 0, dur: 0.02, type: "bandpass", freq: 900, q: 1.2, attack: 0.0006, peak: 0.7 });
    swish(s, 0.06, 0.42, 420, 1500, 0.4);
    s.grains({ at: 0.1, span: 0.36, count: 9, dur: [0.006, 0.014], freq: [380, 900], q: 5, db: [-24, -14] });
  }, 1),
  // On the title he knocks on his lens to see whether it records: a fingertip on glass, close to the microphone, and the
  // stand under it gives a little.
  "lens.knock": fx(170, -9, (s) => {
    s.tone({ type: "sine", freq: s.vary(148, 0.04), to: 92, at: 0, dur: 0.09, attack: 0.001, peak: 1 });
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: 1700, q: 2.2, attack: 0.0004, peak: 0.55 });
    s.tone({ type: "triangle", freq: s.vary(1240, 0.03), at: 0.002, dur: 0.03, attack: 0.0006, peak: 0.16 });
  }, 1),
  // One more of the prices a cell pays, on its tag: a key of the till, and its small bell.
  "price.counts": fx(260, -5, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2100, q: 1.6, attack: 0.0004, peak: 0.7 });
    bell(s, 0.004, 1318.5, 0.24, 0.8);
    bell(s, 0.004, 2637, 0.12, 0.3);
  }),
  // A thing caged: one more subscribed, the bell rings (style packet 2: the bell's count is the caged).
  "cell.head": fx(620, -9, (s) => {
    const f = s.vary(1568, 0.04);
    bell(s, 0, f, 0.5);
    bell(s, 0.11, f * 1.335, 0.45, 0.8);
  }),

  // ---- The show
  // Hype gained: the crowd cheers.
  "hype.up": fx(560, -4, (s) => crowd(s, 0, 0.5)),
  // Hype spent: an air horn.
  "hype.spent": fx(560, -2, (s) => airhorn(s, 0, s.vary(415, 0.03), 0.5), 2),
  // A power for the rest of the fight: a game show's level-up, four notes going up.
  "show.power": fx(760, -3, (s) => {
    for (const [i, f] of [523.3, 659.3, 784, 1046.5].entries()) s.tone({ type: "square", freq: f, at: i * 0.08, dur: i === 3 ? 0.4 : 0.1, attack: 0.002, peak: 0.45 });
    bell(s, 0.24, 2093, 0.4, 0.4);
  }, 1),
  // The megaphone on: a click and the feedback whine rising.
  "show.megaphone": fx(700, -5, (s) => {
    latch(s, 0, 0.6);
    const f = s.vary(2200, 0.02);
    s.tone({ type: "sine", freq: f, to: f * 1.08, at: 0.02, dur: 0.6, attack: 0.15, peak: 0.6 });
    s.tone({ type: "sine", freq: f * 1.003, to: f * 1.083, at: 0.02, dur: 0.6, attack: 0.15, peak: 0.5 });
  }, 1),
  // A thing takes his Hype through the megaphone: a clipped blast in its face.
  "megaphone.blast": fx(700, -1, (s) => {
    const f = s.vary(280, 0.04);
    squawk(s, 0, f, f * 0.8, 0.6, 1, true);
    thump(s, 0, 110, 0.12, 0.5);
  }, 2),
  // Every Loud number counts twice: a knob cranked up, click by click, into a boom.
  "show.louder": fx(700, -3, (s) => {
    for (let i = 0; i < 6; i++) s.burst({ at: i * 0.05, dur: 0.008, type: "bandpass", freq: 1800 + i * 300, q: 3, attack: 0.0004, peak: 0.4 + i * 0.1 });
    thump(s, 0.32, 70, 0.3);
    s.burst({ at: 0.32, dur: 0.25, type: "lowpass", freq: 500, q: 1, attack: 0.002, peak: 0.6 });
  }, 1),
  // The Bullhorn: its siren's whoop.
  "show.bullhorn": fx(620, -4, (s) => squawk(s, 0, 600, 1500, 0.55, 0.9), 1),
  // Indoor Voice: shh.
  "show.hush": fx(560, -9, (s) => s.burst({ at: 0, dur: 0.5, type: "highpass", freq: 3000, q: 0.7, attack: 0.004 }), 1),
  // Confetti Cannon: a cannon's thump, and paper drifting down.
  "show.confetti": fx(1000, -3, (s) => {
    thump(s, 0, 85, 0.2);
    pop(s, 0, 120, 0.8);
    flutter(s, 0.06, 0.85, 70);
  }, 1),
  // Party Popper: a small pop and a curl of streamers.
  "show.popper": fx(460, -4, (s) => {
    pop(s, 0, 200, 0.9);
    flutter(s, 0.03, 0.35, 24, 0.7);
  }, 2),
  // Earplugs: the noise reaches the cage as a dull thud through wool.
  "show.muffled": fx(460, -8, (s) => {
    s.burst({ at: 0, dur: 0.35, type: "lowpass", freq: 420, q: 0.7, attack: 0.002 });
    thump(s, 0, 130, 0.15, 0.6);
  }, 1),
  // The Crowd Goes Wild: a roar, whistles and an air horn on top.
  "crowd.wild": fx(1500, -2, (s) => {
    crowd(s, 0, 1.4);
    slide(s, 0.15, 1500, 2600, 0.25, 0.25);
    airhorn(s, 0.35, 466, 0.4, 0.6);
  }, 1),
  // Ring Light: switched on, a hum and a bright shimmer.
  "ring.light": fx(560, -6, (s) => {
    latch(s, 0, 0.5);
    const o = s.osc("sawtooth", 120, 0.02, 0.55);
    s.chain(o, s.filter("lowpass", 700, 1), s.swell(0.02, 0.05, 0.4, 0.1, 0.8));
    bell(s, 0.1, 3520, 0.3, 0.3);
  }, 1),
  // Many-Armed Coat: heavy wool pulled open, and its hands laid flat on the door, one after another.
  "coat.palms": fx(560, -6, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 700, to: 1500, q: 0.7, attack: 0.09, peak: 0.45 });
    for (const [k, at] of [0.16, 0.21, 0.24, 0.29, 0.32, 0.36].entries()) {
      s.burst({ at: s.vary(at, 0.04), dur: 0.028, type: "bandpass", freq: s.vary(1100 + (k % 3) * 260, 0.08), q: 1.1, attack: 0.0008, peak: 0.55 + (k % 2) * 0.25 });
      s.modal(s.vary(at, 0.04), [{ f: s.vary(150 + (k % 3) * 34, 0.05), decay: 0.06, amp: 0.6 }]);
    }
    thump(s, 0.37, 92, 0.16, 0.8);
  }),

  // A door opens in the Doorman's coat, a long way in: its latch, and the light behind it humming up.
  "coat.opens": fx(420, -8, (s) => {
    latch(s, 0, 0.7);
    const hum = s.osc("sine", s.vary(392, 0.02), 0.05, 0.32, 523);
    s.chain(hum, s.swell(0.05, 0.08, 0.1, 0.16, 0.35));
  }, 1),

  // He reaches through one: its hinge, and the boom of the corridor behind it.
  "coat.reached": fx(620, -6, (s) => {
    latch(s, 0, 0.8);
    s.burst({ at: 0.04, dur: 0.2, type: "bandpass", freq: 520, to: 340, q: 2.4, attack: 0.05, peak: 0.35 });
    thump(s, 0.24, 84, 0.24, 0.9);
    s.modal(0.24, [{ f: s.vary(168, 0.03), decay: 0.22, amp: 0.8 }, { f: 412, decay: 0.09, amp: 0.3 }]);
  }, 1),

  // The latch of the Doorman's own door, as he strikes with it.
  "door.latch": fx(200, -9, (s) => {
    latch(s, 0, 1);
    steel(s, 0.03, s.vary(1320, 0.03), 0.06, 0.4);
    thump(s, 0.05, 190, 0.05, 0.5);
  }, 1),

  // One lock of the chains, thrown: a small clink, and it settles.
  "lock.clinks": fx(260, -9, (s) => {
    for (const [at, f, amp] of [[0, 4200, 1], [0.07, 3500, 0.45]] as const) s.modal(at, [{ f: s.vary(f, 0.04), decay: 0.09, amp }, { f: s.vary(f * 1.52, 0.04), decay: 0.05, amp: amp * 0.5 }]);
  }, 1),

  // ---- Prize money and dares
  // The cells pay: a cash register's drawer and its bell.
  "cash.register": fx(760, -10, (s) => {
    s.burst({ at: 0, dur: 0.06, type: "bandpass", freq: 1200, q: 0.9, attack: 0.0006 });
    s.burst({ at: 0.03, dur: 0.12, type: "bandpass", freq: 600, to: 300, q: 1.2, attack: 0.002, peak: 0.6 });
    bell(s, 0.08, 2093, 1.1);
    coins(s, 0.2, 0.3, 4, 0.35);
  }, 1),
  // A cell pays double: the register rings twice.
  "cash.double": fx(1100, -8, (s) => {
    s.burst({ at: 0, dur: 0.06, type: "bandpass", freq: 1200, q: 0.9, attack: 0.0006 });
    bell(s, 0.06, 2093, 0.4);
    bell(s, 0.32, 2349.3, 0.55);
    coins(s, 0.4, 0.5, 9, 0.6);
  }, 1),
  // Prize money in: a handful of coins.
  "coins.in": fx(460, -8, (s) => coins(s, 0, 0.3, 6), 2),
  // Prize money out at the Shop: coins counted out, one by one.
  "coins.out": fx(800, -6, (s) => {
    for (let i = 0; i < 3; i++) coins(s, i * 0.22, 0.01, 1, 0.9);
    s.burst({ at: 0.62, dur: 0.06, type: "lowpass", freq: 900, attack: 0.001, peak: 0.4 });
  }, 1),
  // A dare taken: a drumroll that waits for the next door.
  "dare.drumroll": fx(920, -3, (s) => {
    roll(s, 0, 0.75);
    thump(s, 0.76, 100, 0.12, 0.7);
  }, 1),
  // A dare won: ta-da, on brass.
  "dare.won": fx(1000, -6, (s) => {
    brass(s, 0, 392, 0.14);
    for (const f of [523.3, 659.3, 784]) brass(s, 0.16, f, 0.75, 0.6);
  }, 1),
  // A dare lost: a sad trombone, wah wah wah waah.
  "dare.lost": fx(1700, -2, (s) => {
    for (const [i, f] of [233.1, 220, 207.7].entries()) brass(s, i * 0.32, f, 0.28, 0.9, 4);
    const o = s.osc("sawtooth", 196, 0.96, 0.7);
    vibrato(s, o, 196, 0.96, 0.7, 6, 40);
    s.chain(o, s.filter("lowpass", 700, 1.5), s.swell(0.96, 0.02, 0.5, 0.18, 0.9));
  }, 1),
  // A forfeit lands on him: a cartoon bonk on the head.
  "dare.forfeit": fx(420, -2, (s) => {
    s.modal(0, [
      { f: 820, decay: 0.08, amp: 0.8 },
      { f: 1890, decay: 0.04, amp: 0.3 },
    ]);
    s.tone({ type: "sine", freq: 520, to: 260, at: 0, dur: 0.25, attack: 0.001, peak: 0.6 });
    thump(s, 0, 120, 0.1, 0.5);
  }, 1),
  // Before that the lost dare's sign snaps in two (client/cage.tsx `Breaks`): its board cracks through, the paper on it tears after, and both halves drop.
  "dare.snaps": fx(460, -2, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "highpass", freq: 1300, q: 0.7, attack: 0.0004, peak: 0.5 });
    s.burst({ at: 0, dur: 0.07, type: "bandpass", freq: s.vary(1150, 0.05), to: 620, q: 0.9, attack: 0.0006 });
    s.modal(0.001, [
      { f: s.vary(560, 0.04), decay: 0.11, amp: 0.6 },
      { f: s.vary(1370, 0.04), decay: 0.06, amp: 0.4 },
    ]);
    s.grains({ at: 0.03, span: 0.13, count: 30, dur: [0.005, 0.014], freq: [1100, 4200], q: 1.3, db: [-9, -1], accel: 1.2 });
    for (const [at, f, peak] of [[0.24, 390, 0.4], [0.3, 310, 0.3]] as const) {
      s.burst({ at, dur: 0.03, type: "bandpass", freq: s.vary(1300, 0.08), q: 0.9, attack: 0.0008, peak });
      s.tone({ type: "triangle", freq: s.vary(f, 0.05), to: f * 0.8, at: at + 0.001, dur: 0.06, attack: 0.001, peak });
    }
  }),
  // The Stunt Mat takes it: a soft landing and a spring.
  "dare.mat": fx(600, -4, (s) => {
    s.burst({ at: 0, dur: 0.08, type: "lowpass", freq: 600, q: 0.8, attack: 0.002 });
    const o = s.osc("sine", 180, 0.02, 0.5, 260);
    vibrato(s, o, 220, 0.02, 0.5, 14, 200);
    s.chain(o, s.env(0.02, 0.004, 0.5, 0.8));
    s.tone({ type: "triangle", freq: 540, to: 780, at: 0.02, dur: 0.4, attack: 0.004, peak: 0.3 });
  }, 1),

  // ---- His body
  // A thing's blow lands on him: a body hit, low and soft-edged.
  "hit.beast": fx(240, 0, (s) => {
    thump(s, 0, 110, 0.15);
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: s.vary(1300, 0.08), q: 0.9, attack: 0.0006, peak: 0.9 });
    s.burst({ at: 0, dur: 0.08, type: "bandpass", freq: 600, q: 1, attack: 0.001, peak: 0.6 });
  }),
  ...ENTERS_PATCHES,
  ...LANDS_PATCHES,
  ...FRY_PATCHES,
  ...SCPS_PATCHES,
  // Block took all of it: he ducked, and it hits the cushion.
  "hit.blocked": fx(200, -2, (s) => {
    s.burst({ at: 0, dur: 0.06, type: "lowpass", freq: 700, q: 0.7, attack: 0.001 });
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2600, q: 1.4, attack: 0.0005, peak: 0.4 });
  }),
  // Block gives way: it hits the cushion, and the cushion splits, stuffing and all.
  "block.breaks": fx(340, -1, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: 800, q: 0.7, attack: 0.0008 });
    scrape(s, 0.012, 0.16, 1500, 3400, 0.7);
    s.grains({ at: 0.03, span: 0.22, count: 24, dur: [0.004, 0.014], freq: [900, 3000], q: 3, db: [-16, -5] });
    thump(s, 0, 170, 0.07, 0.6);
  }),
  // Under a heavy blow, his or theirs: the floor goes down with it, and the lamps and the pipes of the room ring on.
  "blow.deep": fx(1300, -1, (s) => {
    thump(s, 0, 46, 0.55);
    rumble(s, 0.02, 0.95, 74, 44, 0.6);
    s.burst({ at: 0, dur: 0.3, type: "lowpass", freq: 700, to: 160, q: 0.7, attack: 0.001, peak: 0.6 });
    for (let i = 0; i < 3; i++) steel(s, 0.05 + i * s.vary(0.07, 0.1), 150 + i * 62, 0.7 - i * 0.1, 0.2 - i * 0.04);
  }, 2),
  // All of his own weight on the floor, where he lands or slams: low, soft and short, and nothing rings.
  // At 54 Hz a small speaker played less than a third of it (2026-12-24).
  "floor.thud": fx(420, -5, (s) => {
    thump(s, 0, s.vary(66, 0.05), 0.2, 0.9);
    s.burst({ at: 0, dur: 0.13, type: "lowpass", freq: 260, to: 90, q: 0.7, attack: 0.003, peak: 0.5 });
    rumble(s, 0.03, 0.3, 62, 40, 0.3);
  }, 2),
  // Block up: he ducks, a quick whoosh down.
  "block.up": fx(220, -5, (s) => {
    s.burst({ at: 0, dur: 0.16, type: "bandpass", freq: 2400, to: 500, q: 1.4, attack: 0.004 });
    thump(s, 0.13, 160, 0.06, 0.4);
  }),
  // He feels better: a warm chord that swells and settles.
  heal: fx(1000, -7, (s) => {
    for (const f of [329.6, 415.3, 493.9]) s.tone({ type: "triangle", freq: f, at: 0, dur: 0.9, attack: 0.004, peak: 0.4 });
    bell(s, 0, 1318.5, 0.5, 0.3);
  }, 1),

  // ---- The run
  // A thing comes in: the strip light stutters, and something scuttles.
  "thing.arrive": fx(660, -7, (s) => {
    for (const [at, d] of [[0, 0.04], [0.09, 0.03], [0.15, 0.2]] as const) buzz(s, at, d, 0.6);
    s.grains({ at: 0.2, span: 0.4, count: 26, dur: [0.004, 0.012], freq: [400, 1800], q: 2, db: [-16, -4], accel: 1.3 });
  }, 2),
  // A boss comes in: the lights go out with a thunk, a heart beats, and the dark swells.
  "thing.arrive.boss": fx(1600, 0, (s) => {
    thump(s, 0, 80, 0.2);
    s.burst({ at: 0, dur: 0.03, type: "bandpass", freq: 1800, q: 2, attack: 0.0004, peak: 0.6 });
    buzz(s, 0, 0.12, 0.5);
    heartbeat(s, 0.35, 0.9);
    heartbeat(s, 0.95, 0.9);
    rumble(s, 0.3, 1.2, 55, 45, 0.7);
    stab(s, 0.3, 330, 1.1, 0.3);
  }, 1),
  // A limb of SCP-3125 comes down out of the dark (client/skin/room-acts.ts `comesDown`, on the floor at 0.78 s): somewhere far up
  // something as big as a house shifts, a joint turns over, air is pushed ahead of it, and five hard ends are on the floor one
  // just after another, over a blow the floor gives.
  "limb.comes": fx(1500, 1, (s) => {
    rumble(s, 0, 0.8, 62, 34, 0.55);
    strands(s, 0.06, 0.56, 16, 34, 210, 0.5);
    s.modal(0.3, [{ f: s.vary(340, 0.05), decay: 0.16, amp: 0.7 }, { f: s.vary(905, 0.05), decay: 0.07, amp: 0.5 }, { f: s.vary(2300, 0.05), decay: 0.03, amp: 0.3 }]);
    s.burst({ at: 0.28, dur: 0.5, type: "bandpass", freq: 260, to: 1250, q: 0.9, attack: 0.36, peak: 0.5 });
    for (let i = 0; i < 5; i++) s.modal(0.765 + i * s.vary(0.021, 0.3), [{ f: s.vary(760, 0.16), decay: 0.07, amp: 0.8 }, { f: s.vary(1720, 0.14), decay: 0.035, amp: 0.55 }, { f: s.vary(3900, 0.1), decay: 0.012, amp: 0.4 }]);
    thump(s, 0.785, 74, 0.42, 1.1);
    s.tone({ type: "sine", freq: 46, to: 30, at: 0.79, dur: 0.62, peak: 0.6, attack: 0.004 });
  }),
  // One of them strikes him from up there: the arm is thrown out, long and heavy, and a hand like a fork-lift's fork closes on him.
  "limb.strikes": fx(900, 1, (s) => {
    s.burst({ at: 0, dur: 0.36, type: "bandpass", freq: 190, to: 1500, q: 1.1, attack: 0.3, peak: 0.6 });
    strands(s, 0.02, 0.3, 30, 60, 260, 0.45);
    thump(s, 0.36, 88, 0.36, 1.2);
    for (let i = 0; i < 5; i++) s.modal(0.352 + i * 0.012, [{ f: s.vary(980, 0.16), decay: 0.05, amp: 0.7 }, { f: s.vary(2500, 0.14), decay: 0.02, amp: 0.5 }]);
    s.tone({ type: "sine", freq: 52, to: 31, at: 0.36, dur: 0.46, peak: 0.55, attack: 0.003 });
  }),
  // At the end one of them lets go and is drawn up out of the room: a flutter that thins out upward, and nothing where it ends.
  "limb.gone": fx(520, -7, (s) => {
    s.grains({ at: 0, span: 0.36, count: 20, dur: [0.004, 0.012], freq: [700, 3400], q: 3, db: [-16, -6], accel: 0.6 });
    s.tone({ type: "sine", freq: s.vary(380, 0.03), to: 1300, at: 0, dur: 0.42, attack: 0.004, peak: 0.4 });
    s.burst({ at: 0, dur: 0.4, type: "bandpass", freq: 300, to: 1900, q: 1.4, attack: 0.05, peak: 0.4 });
  }, 2),
  // The room gives way (client/gives-way.tsx): all there was to hear is sucked out of it in a twentieth of a second (the beds sink
  // under it), and what is left is what one hears with nothing there: one slow beat of something enormous, felt more than
  // heard, and a ringing that is one's own.
  "place.gives": fx(900, -15, (s) => {
    s.burst({ at: 0, dur: 0.045, type: "bandpass", freq: 2600, to: 260, q: 0.8, attack: 0.028, peak: 0.5 });
    s.tone({ type: "sine", freq: 43, to: 34, at: 0.05, dur: 0.55, peak: 0.55, attack: 0.06 });
    s.tone({ type: "triangle", freq: 128, to: 96, at: 0.06, dur: 0.42, peak: 0.6, attack: 0.05 });
    for (const [f, peak] of [[5870, 0.09], [5903, 0.09], [7400, 0.04]] as const) s.tone({ type: "sine", freq: f, at: 0.04, dur: 0.8, peak, attack: 0.08 });
  }),
  // The number beside its field's sign shivers, and turns from 1 to 2 (client/last-opens.ts): a dry rattle that runs tight, nothing for a
  // moment, and then a blow one has in the stomach, with something that tears across it and two hard counts: one, two.
  "field.shivers": fx(360, -9, (s) => {
    s.grains({ at: 0, span: 0.33, count: 30, dur: [0.003, 0.008], freq: [1500, 3900], q: 5, db: [-18, -5], accel: 2.2 });
    s.tone({ type: "triangle", freq: 196, to: 262, at: 0, dur: 0.33, peak: 0.25, attack: 0.26 });
  }, 1),
  "field.turns": fx(1700, 2.2, (s) => {
    s.tone({ type: "sine", freq: 98, to: 29, at: 0, dur: 1.3, peak: 0.62, attack: 0.002 });
    s.tone({ type: "triangle", freq: 220, to: 92, at: 0, dur: 0.95, peak: 1.0, attack: 0.002 });
    s.tone({ type: "triangle", freq: 330, to: 138, at: 0.004, dur: 0.6, peak: 0.45, attack: 0.002 });
    thump(s, 0, 66, 0.5, 1.2);
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 4200, to: 380, q: 0.8, attack: 0.001, peak: 0.75 });
    scrape(s, 0.02, 0.2, 2600, 700, 0.5);
    for (const at of [0.0, 0.17]) s.modal(at, [{ f: 415, decay: 0.34, amp: 0.6 }, { f: 1108, decay: 0.2, amp: 0.45 }, { f: 2590, decay: 0.1, amp: 0.3 }]);
    for (const f of [110, 116.5, 164.8]) s.tone({ type: "sawtooth", freq: f, to: f * 0.985, at: 0.05, dur: 1.5, peak: 0.09, attack: 0.02 });
  }, 1),
  // Beast Mode (client/last-opens.ts): his own answer to that. A chest as wide as a car fills, a growl comes up out of it, and
  // breaks open into three horns a step apart, the last of them held, with his crowd under it.
  "beast.mode": fx(1500, 2, (s) => {
    growl(s, 0, 0.62, 170, 0.8);
    rumble(s, 0, 0.6, 58, 96, 0.8);
    thump(s, 0.02, 82, 0.3, 1);
    for (const [i, f] of [220, 277.2, 329.6].entries()) for (const by of [1, 1.004, 0.5]) s.tone({ type: "sawtooth", freq: f * by, at: 0.1 + i * 0.085, dur: i === 2 ? 1.05 : 0.2, peak: by === 0.5 ? 0.16 : 0.2, attack: 0.012 });
    s.tone({ type: "triangle", freq: 440, at: 0.28, dur: 1.1, peak: 0.3, attack: 0.01 });
    s.burst({ at: 0.27, dur: 0.8, type: "highpass", freq: 5200, attack: 0.004, peak: 0.24 });
    claps(s, 0.4, 0.7, 26, 0.35);
  }, 1),
  // Ruth comes in from the side (client/skin/room-acts.ts `RUTH`): a wheel is spun, the hatch lets go and swings, she steps over its
  // edge onto the plates, six quick steps that come nearer, and stops.
  "ruth.comes": fx(2700, -5, (s) => {
    s.burst({ at: 0, dur: 0.3, type: "bandpass", freq: 620, to: 980, q: 9, attack: 0.05, peak: 0.24 });
    steel(s, 0.3, 150, 0.7, 0.9);
    s.burst({ at: 0.3, dur: 0.36, type: "highpass", freq: 2400, attack: 0.01, peak: 0.2 });
    s.burst({ at: 0.36, dur: 0.5, type: "bandpass", freq: 210, to: 330, q: 8, attack: 0.1, peak: 0.3 });
    for (let i = 0; i < 6; i++) s.footfall(0.94 + i * 0.268, 0.36 + i * 0.09, s.vary(1500, 0.12));
  }, 1),
  // And goes to sit down: five steps that turn away and are duller, the stool turning on its post with a squeak, the seat giving
  // under her, and a sleeve over the keys to have the dust off them.
  "ruth.sits": fx(2500, -6, (s) => {
    for (let i = 0; i < 5; i++) s.footfall(0.2 + i * 0.268, 0.26 - i * 0.03, s.vary(560, 0.1));
    const squeak = s.osc("sawtooth", 310, 1.62, 0.34);
    s.chain(squeak, s.filter("bandpass", 620, 6, { to: 940, at: 1.62, until: 1.94 }), s.env(1.62, 0.06, 0.3, 0.3));
    thump(s, 2.02, 96, 0.22, 1);
    s.burst({ at: 2.03, dur: 0.3, type: "bandpass", freq: 520, to: 260, q: 1.2, attack: 0.02, peak: 0.42 });
    s.burst({ at: 2.28, dur: 0.16, type: "bandpass", freq: 1500, q: 0.8, attack: 0.05, peak: 0.1 });
  }, 1),
  // The little window goes exactly into the corner of the sleeping screen: two notes so small that one is not sure.
  "screen.corner": fx(420, -14, (s) => {
    for (const [i, f] of [1318.5, 1975.5].entries()) s.tone({ type: "triangle", freq: f, at: i * 0.09, dur: 0.24, peak: 0.5, attack: 0.002 });
  }, 1),
  // The old monitor wakes: its relay, the coil's bong as the tube clears itself, and a whine that goes up until one does not hear it.
  "screen.wakes": fx(1300, -5, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2100, q: 2, attack: 0.0005, peak: 0.9 });
    const o = s.osc("sawtooth", 100, 0.02, 0.8);
    s.chain(o, s.filter("lowpass", 520, 2, { to: 130, at: 0.02, until: 0.7 }), s.env(0.02, 0.004, 0.75, 0.9));
    s.modal(0.02, [{ f: 187, decay: 0.5, amp: 0.7 }, { f: 412, decay: 0.24, amp: 0.4 }]);
    s.tone({ type: "sine", freq: 3000, to: 13500, at: 0.1, dur: 1.1, peak: 0.05, attack: 0.1 });
  }, 1),
  // A fight starts: the camera's two record beeps, and its motor.
  "fight.start": fx(560, -4, (s) => {
    beep(s, 0, 1760, 0.08);
    beep(s, 0.14, 1760, 0.08);
    s.burst({ at: 0, dur: 0.45, type: "bandpass", freq: 3400, q: 4, attack: 0.004, peak: 0.08 });
  }, 1),
  // A room cleared: the video's outro, three notes up and a clap.
  "fight.won": fx(900, -8, (s) => {
    for (const [i, f] of [523.3, 659.3, 784].entries()) s.tone({ type: "triangle", freq: f, at: i * 0.1, dur: i === 2 ? 0.6 : 0.15, attack: 0.003, peak: 0.6 });
    claps(s, 0.2, 0.5, 30, 0.7);
  }, 1),
  // A card gained: a swish into the deck and a small chime.
  "card.gain": fx(360, -8, (s) => {
    swish(s, 0, 0.1, 2600, 900);
    bell(s, 0.04, 1760, 0.25, 0.5);
  }),
  "card.remove": SHARED["card.rip"],
  // A card made better off Ruth's page: its black bar torn off, the snap of its end, and an "aha" on two mallet notes.
  "card.better": fx(640, -6.5, (s) => {
    tape(s, 0, 0.22);
    s.burst({ at: 0.27, dur: 0.005, type: "highpass", freq: 2600, attack: 0.0003, peak: 1 });
    s.modal(0.28, [{ f: 880, decay: 0.24, amp: 0.6 }, { f: 3458, decay: 0.08, amp: 0.12 }]);
    s.modal(0.36, [{ f: 1318.5, decay: 0.27, amp: 0.55 }, { f: 5180, decay: 0.08, amp: 0.1 }]);
  }, 1),
  // A trophy: it shines.
  "trophy.take": fx(1100, -7, (s) => {
    steel(s, 0, 1320, 0.9, 0.6);
    for (let i = 0; i < 5; i++) bell(s, 0.05 + i * 0.05, 2000 + i * 400, 0.5, 0.4);
  }, 1),
  // A trophy wakes: a glint.
  "trophy.wake": fx(300, -8, (s) => bell(s, 0, s.vary(2637, 0.04), 0.22, 0.8)),
  // A new day on the floor's plan: chalked up.
  "day.chalk": fx(380, -7, (s) => {
    chalk(s, 0, 0.16);
    s.burst({ at: 0.18, dur: 0.012, type: "bandpass", freq: 1800, q: 2, attack: 0.0005, peak: 0.4 });
  }, 1),
  // Up a floor: the lift's motor, and its bell on arrival.
  "act.up": fx(1500, -2, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 2200, q: 2, attack: 0.0004, peak: 0.5 });
    const o = s.osc("sawtooth", 70, 0, 0.75, 95);
    s.chain(o, s.filter("lowpass", 500, 1), s.swell(0, 0.1, 0.45, 0.2, 0.5));
    bell(s, 0.7, 1318.5, 0.7);
    bell(s, 0.95, 1046.5, 0.5);
  }, 1),
  // What he does into the lens for having won, as it is seen (client/last-door.ts `WON_SOUND`): his arm comes down on the cage's top rail.
  "won.rail": fx(420, -5, (s) => {
    thump(s, 0, 120, 0.07, 0.7);
    steel(s, 0.004, s.vary(392, 0.03), 0.3, 0.6);
    steel(s, 0.05, s.vary(505, 0.03), 0.16, 0.25);
  }),
  // His finger, twice at who is in the cell.
  "won.jabs": fx(330, -7, (s) => {
    for (const at of [0, 0.22]) { swish(s, at, 0.06, 900, 2400, 0.8); s.burst({ at: at + 0.055, dur: 0.012, type: "bandpass", freq: s.vary(1300, 0.06), q: 1.4, attack: 0.0006, peak: 0.5 }); }
  }),
  // His cloth across his brow, once.
  "won.wipes": fx(400, -11, (s) => {
    s.burst({ at: 0, dur: 0.34, type: "bandpass", freq: s.vary(640, 0.08), to: 360, q: 0.9, attack: 0.09, peak: 0.8 });
    s.grains({ at: 0.03, span: 0.27, count: 22, dur: [0.004, 0.012], freq: [280, 900], q: 1.6, db: [-16, -7] });
  }),
  // Down on his soles after his hop.
  "won.lands": fx(170, -6, (s) => {
    for (const [at, peak] of [[0, 1], [0.028, 0.6]] as const) { thump(s, at, 98, 0.07, 0.8 * peak); s.burst({ at, dur: 0.03, type: "lowpass", freq: s.vary(1100, 0.08), q: 0.8, attack: 0.001, peak: 0.45 * peak }); }
  }),
  // The run won: the show's big finish, brass and a crowd.
  "run.won": fx(1800, 0, (s) => {
    for (const [i, f] of [392, 523.3, 659.3].entries()) brass(s, i * 0.12, f, 0.12, 0.8);
    for (const f of [523.3, 659.3, 784, 1046.5]) brass(s, 0.4, f, 1.1, 0.5);
    crowd(s, 0.4, 1.3, 0.7);
  }, 1),
  // The run lost: the tape stops.
  "run.lost": fx(1500, 0, (s) => {
    for (const f of [261.6, 329.6, 392]) {
      const o = s.osc("sawtooth", f, 0, 1.2, f * 0.08);
      s.chain(o, s.filter("lowpass", 3000, 0.8, { to: 200, at: 0, until: 1.2 }), s.env(0, 0.004, 1.3, 0.4));
    }
    s.burst({ at: 1.25, dur: 0.01, type: "bandpass", freq: 1500, q: 2, attack: 0.0005, peak: 0.5 });
  }, 1),

  // ---- What is done at a stop (client/stops.ts)
  // One coin into the machine: it rings on the slot's lip, rolls down inside, and a relay takes it.
  "vend.coin": fx(330, -6, (s) => {
    coins(s, 0, 0.01, 1, 1);
    for (const [at, f, amp] of [[0.05, 2700, 0.4], [0.095, 2300, 0.32], [0.13, 1950, 0.26]] as const) s.modal(at, [{ f: s.vary(f, 0.04), decay: 0.04, amp }]);
    latch(s, 0.17, 0.8);
  }, 2),
  // Its coils turn: a small motor pulls, the wire rubs, and stops.
  "vend.coil": fx(300, -8, (s) => {
    const o = s.osc("sawtooth", s.vary(86, 0.04), 0, 0.25, 104);
    s.chain(o, s.filter("bandpass", 980, 1.6), s.swell(0, 0.03, 0.17, 0.05, 0.9));
    s.grains({ at: 0.02, span: 0.2, count: 22, dur: [0.004, 0.009], freq: [1500, 3300], q: 6, db: [-16, -5] });
    s.burst({ at: 0.24, dur: 0.014, type: "bandpass", freq: 1500, q: 2, attack: 0.0005, peak: 0.5 });
  }, 2),
  // What he bought hits the tray: a box on tin, and the flap before it knocked.
  "vend.drops": fx(360, -3, (s) => {
    thump(s, 0, 92, 0.14);
    s.modal(0, [{ f: s.vary(270, 0.04), decay: 0.24, amp: 0.9 }, { f: s.vary(690, 0.04), decay: 0.15, amp: 0.7 }]);
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: 1300, q: 0.8, attack: 0.0008, peak: 0.45 });
    steel(s, 0.07, s.vary(930, 0.05), 0.1, 0.5);
  }),
  // The chute's flap falls shut on a card: sheet steel on its frame, and what went down it, further off.
  "chute.shuts": fx(620, -3, (s) => {
    thump(s, 0, 120, 0.12, 0.55);
    steel(s, 0, s.vary(330, 0.03), 0.4, 1.1);
    steel(s, 0.062, s.vary(345, 0.03), 0.2, 0.7);
    s.chain(s.noise(0.1, 0.4), s.filter("bandpass", 620, 3, { to: 210, at: 0.1, until: 0.5 }), s.swell(0.1, 0.05, 0.15, 0.2, 0.3));
    thump(s, 0.42, 70, 0.12, 0.35);
  }, 1),
  // He goes to a room on the plan: chalk run along its line, squeaking round the corners, and one tap as he is there.
  "plan.walks": fx(470, -8, (s) => {
    chalk(s, 0, 0.14, 0.8);
    chalk(s, 0.13, 0.17, 1);
    chalk(s, 0.29, 0.15, 0.8);
  }),
  "plan.lands": fx(140, -5, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: 1900, q: 2, attack: 0.0005, peak: 0.7 });
    s.tone({ type: "sine", freq: 210, to: 120, at: 0, dur: 0.09, peak: 0.6, attack: 0.001 });
  }),
  // Ruth's marker along a line of the page.
  "read.line": fx(150, -12, (s) => {
    s.burst({ at: 0, dur: 0.12, type: "bandpass", freq: s.vary(2300, 0.05), to: s.vary(3300, 0.05), q: 2.2, attack: 0.012, peak: 0.8 });
    s.tone({ type: "sine", freq: s.vary(1850, 0.05), to: s.vary(2250, 0.05), at: 0.01, dur: 0.1, attack: 0.01, peak: 0.12 });
  }),
  // The black bar off a page (the coordinator, 2026-12-23): its corner picked up, and the tape pulled off the paper.
  "bar.peels": fx(270, -6, (s) => {
    s.burst({ at: 0, dur: 0.008, type: "highpass", freq: 3200, attack: 0.0004, peak: 0.7 });
    tape(s, 0.012, 0.225);
  }),
  // Its last end lets go: a snap, the strip whipping after it, twice shaken; and the "aha" of what stood under it.
  "bar.snaps": fx(600, -4, (s) => {
    s.burst({ at: 0, dur: 0.005, type: "highpass", freq: 2600, attack: 0.0003, peak: 1 });
    s.tone({ type: "triangle", freq: 1250, to: 330, at: 0, dur: 0.05, attack: 0.0006, peak: 0.7 });
    s.modal(0.012, [{ f: 880, decay: 0.26, amp: 0.55 }, { f: 3458, decay: 0.08, amp: 0.12 }]);
    s.modal(0.1, [{ f: 1318.5, decay: 0.34, amp: 0.5 }, { f: 5180, decay: 0.08, amp: 0.1 }]);
    for (const at of [0.075, 0.155, 0.225]) swish(s, at, 0.05, 1500, 2900, 0.22);
  }, 1),
  // A locker's lock lets go as the page comes: its light's two notes, the bolt, and the motor that winds the grille up to its stop.
  "locker.opens": fx(430, -11, (s) => {
    s.tone({ type: "square", freq: 1318.5, at: 0, dur: 0.035, attack: 0.002, peak: 0.15 });
    s.tone({ type: "square", freq: 1760, at: 0.045, dur: 0.05, attack: 0.002, peak: 0.15 });
    thump(s, 0.055, 150, 0.06, 0.7);
    const o = s.osc("sawtooth", s.vary(92, 0.04), 0.07, 0.27, 168);
    s.chain(o, s.filter("lowpass", 420, 0.9, { to: 760, at: 0.07, until: 0.34 }), s.swell(0.07, 0.03, 0.18, 0.05, 0.8));
    thump(s, 0.335, 190, 0.05, 0.5);
  }, 2),
  // Bars round what he leaves that is no ordinary thing (client/stops.ts `cages`): they shoot up their slots, and are home with
  // the clank his cage has, the lock's low note under it.
  "locker.bars": fx(900, -2, (s) => {
    const home = 0.14;
    swish(s, 0, home, 420, s.vary(1500, 0.05), 0.5);
    thump(s, home, 88, 0.16, 1);
    for (const [i, f] of [310, 437, 372, 506].entries()) steel(s, home + i * 0.016, s.vary(f, 0.03), 0.62 - 0.05 * i, 0.9 - 0.13 * i);
    latch(s, home + 0.075, 0.6);
    s.tone({ type: "square", freq: 196, at: home + 0.02, dur: 0.12, attack: 0.004, peak: 0.13 });
  }, 2),
  // The grilles of the lockers he leaves: down on their sills, all together, and their rods after them.
  "locker.shuts": fx(520, -4, (s) => {
    thump(s, 0, 98, 0.16, 0.6);
    steel(s, 0, s.vary(290, 0.03), 0.34, 1);
    steel(s, 0.018, s.vary(352, 0.03), 0.28, 0.75);
    s.grains({ at: 0.01, span: 0.2, count: 20, dur: [0.003, 0.008], freq: [700, 2600], q: 4, db: [-20, -7] });
  }, 1),

  // ---- How one page becomes the next (client/turns.ts): what is heard is his camera
  // It swings round: the air past it, its head turning, and the stop.
  "turn.swing": fx(300, -7, (s) => {
    swish(s, 0, 0.12, 500, s.vary(2300, 0.06), 0.7);
    swish(s, 0.09, 0.13, s.vary(2300, 0.06), 600);
    latch(s, 0.21, 0.4);
  }, 2),
  // The shutter: its leaves meet, and part.
  "turn.shutter": fx(190, -7, (s) => {
    latch(s, 0, 0.7);
    s.burst({ at: 0.012, dur: 0.03, type: "bandpass", freq: s.vary(2900, 0.05), q: 1.4, attack: 0.0006, peak: 0.6 });
    latch(s, 0.092, 1);
    s.burst({ at: 0.1, dur: 0.045, type: "bandpass", freq: s.vary(1900, 0.05), q: 1.1, attack: 0.0006, peak: 0.7 });
  }, 2),
  // The room's strip lights: the switch as they go down, the next room's as they come up, and the hum as they stay on.
  "turn.lights": fx(420, -7, (s) => {
    latch(s, 0, 0.8);
    latch(s, 0.104, 0.6);
    buzz(s, 0.11, 0.25, 0.7);
    bell(s, 0.11, s.vary(2960, 0.02), 0.16, 0.25);
  }, 2),
  // His video is paused: the button goes down, and the hum runs down with the motor and is cut off.
  "turn.stops": fx(230, -11, (s) => {
    latch(s, 0, 1);
    thump(s, 0.004, 150, 0.05, 0.6);
    for (const [f, q, a] of [[240, 1, 0.9], [620, 1.4, 0.5]] as const) s.chain(s.osc("sawtooth", 120, 0, 0.17, 38), s.filter("bandpass", f, q, { to: f * 0.45, at: 0.02, until: 0.17 }), s.swell(0, 0.004, 0.155, 0.008, a));
    s.burst({ at: 0.168, dur: 0.014, type: "bandpass", freq: s.vary(1500, 0.05), q: 1.8, attack: 0.0005, peak: 0.7 });
  }, 1),
  // The tape is wound on past what is not wanted: its squeal goes up, and the button lets go.
  "tape.skips": fx(130, -17, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(2100, 0.05), q: 2, attack: 0.0005, peak: 0.8 });
    s.chain(s.osc("sawtooth", 760, 0.008, 0.095, 2300), s.filter("bandpass", 2400, 1.8, { to: 5200, at: 0.008, until: 0.095 }), s.swell(0.008, 0.012, 0.06, 0.022, 0.8));
    for (let at = 0.014, k = 0; at < 0.09; at += 0.015 - 0.0008 * k, k++) s.burst({ at, dur: 0.006, type: "bandpass", freq: 2200 + 260 * k, q: 3, attack: 0.0005, peak: 0.25 });
    s.burst({ at: 0.105, dur: 0.012, type: "bandpass", freq: s.vary(1700, 0.05), q: 2, attack: 0.0005, peak: 0.6 });
  }),
  // The quiet before a boss (client/quiet.ts): the tape's hiss and the camera's little motor, till it is stopped dead.
  "tape.long": camTape(1.5),
  "tape.short": camTape(1),
  // A lost run's tape on its way back, a stretch at a time, each running into the next (client/rewind.tsx): the reels'
  // motor, and what is on the tape gone by too fast to be known.
  "tape.winds": fx(330, -15, (s) => {
    s.chain(s.osc("sawtooth", 205, 0, 0.31), s.filter("bandpass", 1150, 1.3), s.swell(0, 0.05, 0.19, 0.07, 0.5));
    s.chain(s.osc("triangle", 1240, 0, 0.31), s.swell(0, 0.06, 0.17, 0.08, 0.06));
    for (let at = 0.015; at < 0.27; at += s.vary(0.036, 0.25)) {
      const f = s.vary(1500, 0.4);
      s.tone({ type: "triangle", freq: f, to: f * s.vary(1.5, 0.2), at, dur: 0.03, attack: 0.006, peak: s.vary(0.3, 0.3) });
    }
  }),
  // It halts: the key springs up and the reels stand, and his cell comes down over him, its foot on the floor and its lock shut.
  "tape.halts": fx(620, -6, (s) => {
    latch(s, 0, 0.6);
    thump(s, 0.26, 120, 0.16);
    steel(s, 0.26, 540, 0.26, 0.6);
    latch(s, 0.4, 0.7);
  }, 1),
  // The lamps of the block hum, and stop dead as they go out (client/lamps.tsx); and the one contact of each stutter after.
  "lamps.out": fx(340, -14, (s) => {
    const o = s.osc("sawtooth", 100, 0, 0.3);
    s.chain(o, s.filter("bandpass", 1500, 1.1), s.swell(0, 0.05, 0.245, 0.005, 0.5));
  }, 1),
  "lamps.contact": fx(130, -5, (s) => {
    s.burst({ at: 0, dur: 0.01, type: "bandpass", freq: s.vary(3600, 0.05), q: 2, attack: 0.0004, peak: 1 });
    s.modal(0, [{ f: s.vary(1450, 0.04), decay: 0.03, amp: 0.5 }]);
    buzz(s, 0.004, 0.09, 0.7);
  }, 3),
  // The lens opens: its small motor running up, and the beep that says it is recording.
  "turn.opens": fx(420, -8, (s) => {
    const o = s.osc("sawtooth", 190, 0, 0.24, 430);
    s.chain(o, s.filter("bandpass", 1300, 1.6, { to: 2100, at: 0, until: 0.24 }), s.swell(0, 0.03, 0.17, 0.05, 0.8));
    beep(s, 0.27, 2093, 0.09, 0.7);
  }, 1),
  // He drops it: the air as it goes, the floor, and twice more as it settles.
  "turn.falls": fx(720, -4, (s) => {
    swish(s, 0.02, 0.24, 1900, 500, 0.6);
    thump(s, 0.28, 96, 0.16);
    steel(s, 0.28, 620, 0.2, 0.5);
    latch(s, 0.28, 1);
    latch(s, 0.43, 0.6);
    latch(s, 0.52, 0.35);
  }, 1),
  // The lens shuts: its leaves home, and the motor's last knock.
  "turn.shuts": fx(340, -8, (s) => {
    scrape(s, 0, 0.17, 3000, 900, 0.6);
    thump(s, 0.17, 150, 0.12, 0.9);
    latch(s, 0.17, 0.7);
  }, 1),

  // ---- The last room's lines
  // A line of his comes up: a low bubble that pops. Hers is a small one, higher. Neither is a voice (the top of the file).
  "line.his": fx(170, -8, (s) => {
    s.tone({ type: "triangle", freq: s.vary(190, 0.05), to: 330, at: 0, dur: 0.1, attack: 0.004 });
    s.burst({ at: 0.07, dur: 0.03, type: "bandpass", freq: s.vary(900, 0.08), q: 1.2, attack: 0.001, peak: 0.5 });
  }),
  "line.hers": fx(150, -9, (s) => {
    s.tone({ type: "triangle", freq: s.vary(430, 0.04), to: 700, at: 0, dur: 0.08, attack: 0.003 });
    s.burst({ at: 0.055, dur: 0.02, type: "bandpass", freq: s.vary(2100, 0.08), q: 1.4, attack: 0.001, peak: 0.45 });
  }),
  // The terminal's window comes up out of the lid, two notes up, and goes back in, down.
  "term.opens": fx(300, -10, (s) => {
    swish(s, 0, 0.2, 900, 2600, 0.5);
    for (const [at, f] of [[0.05, 523], [0.13, 784]] as const) s.tone({ type: "square", freq: f, at, dur: 0.07, attack: 0.002, peak: 0.3 });
  }, 1),
  "term.shuts": fx(240, -12, (s) => {
    swish(s, 0, 0.17, 2400, 800, 0.5);
    s.tone({ type: "square", freq: 523, to: 392, at: 0.04, dur: 0.08, attack: 0.002, peak: 0.3 });
  }, 1),
  // Claude types: even, quick and light, a teletype far off. Ruth's own keys are deeper and never even; ENTER is the big one.
  "term.types": fx(460, -13, (s) => {
    for (let i = 0; i < 11; i++) {
      s.burst({ at: i * 0.04, dur: 0.008, type: "bandpass", freq: s.vary(3400, 0.06), q: 3, attack: 0.0004, peak: 0.8 });
      s.tone({ type: "square", freq: s.vary(1180, 0.03), at: i * 0.04, dur: 0.012, attack: 0.001, peak: 0.16 });
    }
  }),
  "term.keys": fx(300, -9, (s) => {
    let at = 0;
    for (let i = 0; i < 5; i++) {
      key(s, at, s.vary(1500, 0.12), s.between(0.55, 1));
      at += s.between(0.032, 0.075);
    }
  }),
  "term.enter": fx(210, -5, (s) => {
    key(s, 0, 850, 1);
    thump(s, 0.004, 120, 0.07, 0.6);
    key(s, 0.085, 1250, 0.35);
  }),
  // The one that ends it: the key goes down hard, and the room under it.
  "term.sends": fx(620, -2, (s) => {
    key(s, 0, 760, 1.3);
    thump(s, 0.004, 175, 0.13, 0.8);
    thump(s, 0.02, 96, 0.28, 0.4);
    key(s, 0.16, 1150, 0.4);
  }),

  // ---- The interface
  // The hand is full: a dull refusal.
  "ui.full": fx(130, -2, (s) => {
    s.tone({ type: "triangle", freq: 220, to: 180, at: 0, dur: 0.07, attack: 0.001 });
    s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 400, attack: 0.0008, peak: 0.5 });
  }),
  // A card word that did nothing: a muted trumpet's flat "bwomp".
  "ui.dud": fx(360, -3, (s) => {
    const o = s.osc("sawtooth", 233, 0, 0.3, 175);
    s.chain(o, s.filter("lowpass", 900, 2, { to: 350, at: 0, until: 0.3 }), s.env(0, 0.008, 0.3, 0.8));
  }, 1),
  // A control's press, small and dry.
  "ui.press": fx(60, -13, (s) => {
    s.burst({ at: 0, dur: 0.016, type: "bandpass", freq: s.vary(1700, 0.05), q: 1.6, attack: 0.0006 });
    s.tone({ type: "sine", freq: s.vary(410, 0.03), to: 320, at: 0, dur: 0.04, attack: 0.001, peak: 0.5 });
  }),
  // The pointer comes to a thing: the end of a fingernail, once.
  "ui.over": fx(34, -23, (s) => {
    s.burst({ at: 0, dur: 0.007, type: "bandpass", freq: s.vary(3100, 0.05), q: 2.2, attack: 0.0004 });
    s.tone({ type: "sine", freq: s.vary(980, 0.03), to: 820, at: 0, dur: 0.02, attack: 0.0006, peak: 0.35 });
  }),
  // His No: his teeth come together, and what he was going to say stays in there.
  "him.no": fx(250, -8, (s) => {
    s.burst({ at: 0, dur: 0.012, type: "bandpass", freq: s.vary(1500, 0.05), q: 2.2, attack: 0.0005, peak: 0.8 });
    const o = s.osc("sawtooth", s.vary(196, 0.03), 0.02, 0.21, 147);
    s.chain(o, s.filter("lowpass", 520, 1.2, { to: 260, at: 0.02, until: 0.22 }), s.env(0.02, 0.012, 0.19, 0.9));
  }),
  // The machine's: it will not have the coin, which falls into the return and rattles there till it lies.
  "vend.back": fx(320, -4, (s) => {
    latch(s, 0, 0.5);
    for (const [at, amp] of [[0.07, 1], [0.15, 0.7], [0.2, 0.5], [0.235, 0.35], [0.258, 0.22]] as const) {
      s.modal(at, [{ f: s.vary(3350, 0.02), decay: 0.05, amp: amp * 0.6 }, { f: s.vary(5900, 0.02), decay: 0.03, amp: amp * 0.4 }, { f: s.vary(610, 0.03), decay: 0.045, amp: amp * 0.7 }]);
    }
  }),
};

/**
 * How many throws of its dice a sound leaves out before it is drawn, so that its takes are as loud as each other within
 * 1.5 dB (2026-12-23, as asked; audio.test.ts holds it). Written by `node tools/audio/takes.ts --game beast`: to be run
 * again when a sound here is drawn anew.
 */
const THROWS: { readonly [K in BeastSound]?: number } = {
  "card.play": 2, "card.shuffle": 1, "card.back": 6, "card.spent": 21, "rot.comes": 2, "sheet.off": 3, "thing.lunge": 5, "comes.paws": 2, "comes.heap": 6, "bars.shiver": 2, "chain.falls": 2, "follows.step": 1, "follows.strikes": 2, "hype.up": 17, "lands.person": 2, "fry.scream": 3, "fry.band": 1, "fry.coo": 1, "scps.fine": 2,
  "hit.blocked": 6, "block.breaks": 2, "fire.throws": 11, "plan.walks": 2, "plan.lands": 1, "tape.winds": 1,
};

export const PATCHES = Object.fromEntries(
  Object.entries<Patch>(DRAWN).map(([id, p]) => [id, { ...p, draw: (s: Synth) => {
    for (let n = THROWS[id as BeastSound] ?? 0; n > 0; n--) s.rng();
    p.draw(s);
  } }]),
) as { readonly [K in BeastSound]: Patch };

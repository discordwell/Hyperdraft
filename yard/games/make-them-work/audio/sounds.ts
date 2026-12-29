// The sounds of a fight, and of a hand on the page. Everything is an office: paper, pens, staplers, a time clock. Each is
// drawn in the page as the shell asks for it (packages/shell/src/game.ts `AudioSound`) and levelled by the shell.
//
// Hours are paper: a sheet, a folder, a stack, a carton (`handed`). A week that fills up is ticked off and ends with a
// stamp. Whoever signs is delighted. A shrug is cloth, a hoodie at first and a coat at the end (`shrugs`).

import type { AudioSound, SoundAsk } from "../../../packages/shell/src/game.ts";
import { takeSeed } from "../../../packages/shell/src/audio/synth.ts";
import { key } from "./noises/keys.ts";
import { thump } from "./noises/kit.ts";
import { buzz } from "./noises/tunes.ts";
import { Hand, type Stroke, clamp, mix, note, smooth } from "./tape.ts";
import { type Person, says } from "./voice.ts";

const RATE = 48_000;
type Draw = (h: Hand, s: Stroke, take: number) => void;
/** One sound: how long, how loud beside the others (dB), in how many takes. */
const made = (id: string, ms: number, level: number, variants: number, draw: Draw, bus: AudioSound["bus"] = "effects"): AudioSound => ({
  bus, variants, ms, level,
  draw(ctx, variant) {
    const h = new Hand(`${id}.${takeSeed(id, variant)}`, RATE), s = h.stroke(ms / 1000); draw(h, s, variant);
    const b = ctx.createBuffer(1, s.length, RATE), src = ctx.createBufferSource(); b.copyToChannel(s, 0); src.buffer = b; src.connect(ctx.destination); src.start(0);
  },
});

// ---- strokes ------------------------------------------------------------------------------------------------------------------

/** A sheet moves: it hisses, and it crackles where it bends. `stiff`: 0 a tissue, 1 a card. */
function sheet(h: Hand, s: Stroke, at: number, long: number, from: number, to: number, amp: number, stiff = 0.5): void {
  h.breath(s, at, at + long, (t) => mix(from, to, clamp((t - at) / long)), 0.7, (t) => amp * 0.55 * Math.sin(Math.PI * clamp((t - at) / long)) ** 0.8);
  const n = Math.round(long * 90 * (0.4 + stiff)); for (let i = 0; i < n; i++) { const u = h.rng(); h.burst(s, { at: at + u * long, rise: 0.0003, fall: h.between(0.002, 0.009), hz: h.between(1500, 6800), q: 1, amp: amp * 0.7 * h.rng() ** 2 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08)) }); }
}
/** It lands flat on a desk. `weight`: 0 one sheet, 1 a carton. */
function lands(h: Hand, s: Stroke, at: number, weight: number, amp: number): void {
  h.burst(s, { at, rise: 0.0006, fall: mix(0.02, 0.06, weight), hz: mix(2600, 900, weight), to: mix(1400, 420, weight), q: 0.5, amp: amp * 0.9 }); h.burst(s, { at, rise: 0.0004, fall: 0.007, hz: 4200, q: 0.6, amp: amp * 0.35 });
  if (weight > 0.12) thump(h, s, at, mix(190, 78, weight), mix(0.07, 0.24, weight), amp * mix(0.25, 0.85, weight));
}
/** A ball pen writes: so many strokes, each a small hiss that turns. */
function pen(h: Hand, s: Stroke, at: number, strokes: number, each: number, amp: number, nib = 0): number {
  for (let i = 0; i < strokes; i++) { const long = each * h.between(0.6, 1.3), f = h.between(2400, 3900) * (nib > 0 ? 1.25 : 1); h.breath(s, at, at + long, (t) => f * (1 + 0.4 * Math.sin(((t - at) / long) * 5)), nib > 0 ? 2.6 : 1.5, (t) => amp * h.between(0.75, 1) * Math.sin(Math.PI * clamp((t - at) / long)) ** 0.7); if (i % 3 === 0) h.burst(s, { at, rise: 0.0004, fall: 0.008, hz: 1500, q: 0.8, amp: amp * 0.7 }); at += long + h.between(0.008, 0.03); } return at;
}
/** A rubber stamp, and the desk under it. */
function stamp(h: Hand, s: Stroke, at: number, amp: number, low = 104): void { thump(h, s, at, low, 0.17, amp * 0.7); h.burst(s, { at, rise: 0.0006, fall: 0.03, hz: 1300, to: 700, q: 0.6, amp: amp * 1.1 }); h.struck(s, at, [[430, 0.045, amp * 0.3], [960, 0.03, amp * 0.24], [2150, 0.016, amp * 0.14]], 0.0005); h.burst(s, { at: at + 0.085, rise: 0.002, fall: 0.02, hz: 2400, q: 0.6, amp: amp * 0.16 }); }
/** Cloth: it slides over itself. `heavy`: 0 a hoodie, 1 a long coat. */
function cloth(h: Hand, s: Stroke, at: number, long: number, heavy: number, amp: number): void {
  const flap = h.between(9, 13); h.breath(s, at, at + long, (t) => mix(2300, 760, heavy) * (1 + 0.35 * Math.sin((t - at) * flap)), 0.55, (t) => amp * Math.sin(Math.PI * clamp((t - at) / long)) ** 1.1 * (0.7 + 0.3 * Math.sin((t - at) * flap * 3.1)));
  h.breath(s, at, at + long, () => mix(5200, 2600, heavy), 0.6, (t) => amp * mix(0.34, 0.14, heavy) * Math.sin(Math.PI * clamp((t - at) / long)) ** 2); if (heavy > 0.4) thump(h, s, at + long * 0.72, 92, 0.13, amp * 0.5 * heavy);
}
const sigh = (h: Hand, s: Stroke, at: number, long: number, amp: number, from = 1500, to = 700): void => { h.breath(s, at, at + long, (t) => mix(from, to, clamp((t - at) / long)), 1.2, (t) => amp * Math.sin(Math.PI * clamp((t - at) / long) ** 0.55) ** 1.4); h.breath(s, at, at + long, () => 3200, 0.8, (t) => amp * 0.25 * Math.sin(Math.PI * clamp((t - at) / long) ** 0.55) ** 2); };
const lamp = (h: Hand, s: Stroke, at: number, amp: number, far: number): void => { h.struck(s, at, [[mix(330, 260, far), 0.09, amp * 0.6], [mix(720, 610, far), 0.06, amp * 0.5], [1650, 0.03, amp * 0.3 * (1 - far)]], 0.0008); thump(h, s, at, mix(120, 92, far), 0.12, amp); h.burst(s, { at, rise: 0.0005, fall: 0.012, hz: mix(2600, 1100, far), q: 0.6, amp: amp * 0.6 * (1 - 0.6 * far) }); };
const clapped = (h: Hand, s: Stroke, at: number, amp: number): void => { const f = h.between(1300, 1900); h.burst(s, { at, rise: 0.0005, fall: 0.018, hz: f, q: 1, amp }); h.burst(s, { at, rise: 0.0004, fall: 0.009, hz: f * 2.3, q: 0.6, amp: amp * 0.5 }); };
const DOUG: Person = { pitch: 118, song: 0.5, head: 1, slow: 1.05, breath: 0.35, press: 0.4 };
const GLAD: readonly Person[] = [{ pitch: 232, song: 1.2, head: 1.17, slow: 0.82, breath: 0.35, press: 0.7 }, { pitch: 152, song: 1.2, head: 1.02, slow: 0.82, breath: 0.25, press: 0.8 }, { pitch: 214, song: 1.3, head: 1.13, slow: 0.8, breath: 0.3, press: 0.75 }];

// ---- the table ---------------------------------------------------------------------------------------------------------------------

export const SOUNDS = {
  // Work is handed over: a sheet, a folder, a stack, a carton that somebody lets go of (`handed`).
  "work.sheet": made("work.sheet", 300, -5, 3, (h, s) => { sheet(h, s, 0, 0.11, 2600, 4200, 0.5); lands(h, s, 0.105, 0, 0.8); }),
  "work.folder": made("work.folder", 380, -3, 3, (h, s) => { sheet(h, s, 0, 0.1, 1900, 3200, 0.5, 0.8); lands(h, s, 0.095, 0.3, 1); sheet(h, s, 0.12, 0.09, 3600, 2200, 0.18); }),
  "work.stack": made("work.stack", 620, -1, 3, (h, s) => { sheet(h, s, 0, 0.09, 1400, 2300, 0.45, 0.9); lands(h, s, 0.085, 0.62, 1.1); for (let i = 0; i < 4; i++) sheet(h, s, 0.14 + i * 0.045, 0.09, 2200 + i * 300, 3300, 0.2 - i * 0.035); }),
  "work.carton": made("work.carton", 1150, 0, 2, (h, s) => { sheet(h, s, 0, 0.08, 900, 1500, 0.4, 1); lands(h, s, 0.075, 1, 1.3); thump(h, s, 0.17, 66, 0.3, 0.6); for (let i = 0; i < 9; i++) sheet(h, s, 0.14 + i * 0.07 + h.between(0, 0.03), h.between(0.09, 0.18), 2500, h.between(1800, 3900), 0.32 * (1 - i * 0.09)); lands(h, s, 0.86, 0, 0.16); }),
  // A week fills: one day after another is ticked, each a little higher (`fills`); and the last is stamped.
  "week.day": made("week.day", 130, -9, 3, (h, s) => { pen(h, s, 0, 2, 0.035, 0.7); h.struck(s, 0.045, [[1240, 0.03, 0.35], [2480, 0.018, 0.16]], 0.0004); }),
  "week.full": made("week.full", 780, -1, 2, (h, s) => { stamp(h, s, 0, 1.1); for (const [at, k, l] of [[0.02, 79, 0.16], [0.02, 74, 0.13], [0.02, 67, 0.12]] as const) h.tone(s, at, 0.76, () => note(k), (t) => l * Math.min(1, (t - at) * 220) * Math.exp(-(t - at) * 7), 0.35); }),
  // Somebody signs. They couldn't be happier.
  "signs": made("signs", 1500, -7, 3, (h, s, k) => { const end = pen(h, s, 0, 6, 0.05, 0.55); h.breath(s, end, end + 0.13, (t) => 1500 + 5200 * (t - end), 1.4, (t) => 0.5 * Math.sin(Math.PI * clamp((t - end) / 0.13)) ** 1.5); const v = says(h, ["L AH1 VV DH AE1 T !", "TH R IH1 L D !", "L EH1 T S G OW1 !"][k % 3]!, GLAD[k % 3]!); for (let i = 0; i < v.length && Math.round((end + 0.14) * RATE) + i < s.length; i++) s[Math.round((end + 0.14) * RATE) + i]! += v[i]! * 0.5; for (let i = 0; i < 5; i++) clapped(h, s, end + 0.62 + i * 0.085, 0.3 - i * 0.03); }),
  // The knee, and the chair under it (knees.ts says when).
  "knee": made("knee", 130, -15, 4, (h, s) => { thump(h, s, 0, 150, 0.05, 0.6); h.burst(s, { at: 0, rise: 0.001, fall: 0.02, hz: 1100, q: 0.6, amp: 0.4 }); h.struck(s, 0.018, [[h.vary(2150, 0.06), 0.022, 0.12], [h.vary(3300, 0.06), 0.014, 0.08]], 0.001); }),
  "chair": made("chair", 420, -13, 3, (h, s) => { const f = h.between(520, 760); h.tone(s, 0.01, 0.3, (t) => f * (1 + 0.5 * t + 0.08 * Math.sin(t * 40)), (t) => 0.3 * Math.sin(Math.PI * clamp(t / 0.3)) * (0.5 + 0.5 * Math.sin(t * 270)), 1.8); thump(h, s, 0, 120, 0.08, 0.5); }),
  // A shrug, on the first day: the hoodie goes up to his ears, and comes down again too fast.
  "shrug.early": made("shrug.early", 520, -10, 3, (h, s) => { cloth(h, s, 0, 0.15, 0, 0.7); cloth(h, s, 0.17, 0.12, 0.1, 0.55); sigh(h, s, 0.14, 0.2, 0.14, 2100, 1500); h.struck(s, 0.31, [[h.vary(3400, 0.05), 0.02, 0.05]]); }),
  // And on the last: one shoulder, a coat, no hurry.
  "shrug.late": made("shrug.late", 620, -8, 3, (h, s) => { cloth(h, s, 0, 0.36, 0.95, 0.9); cloth(h, s, 0.24, 0.2, 0.7, 0.35); }),
  // What a shrug keeps off.
  "shrug.holds": made("shrug.holds", 260, -5, 3, (h, s) => { cloth(h, s, 0, 0.09, 0.4, 0.5); h.burst(s, { at: 0, rise: 0.001, fall: 0.05, hz: 700, to: 420, q: 0.6, amp: 0.8 }); thump(h, s, 0, 170, 0.07, 0.5); }),
  // Patience goes: a nerve, plucked, and it hangs lower than before (`loses`). And a lot of it.
  "patience.goes": made("patience.goes", 520, -3, 3, (h, s) => { h.burst(s, { at: 0, rise: 0.0006, fall: 0.03, hz: 1500, to: 800, q: 0.6, amp: 0.8 }); thump(h, s, 0, 118, 0.12, 0.9); const f = h.vary(233, 0.02); for (const [r, a] of [[1, 0.5], [2.01, 0.3], [3.03, 0.2], [4.08, 0.12]] as const) h.tone(s, 0.004, 0.5, (t) => f * r * (0.8 + 0.2 * Math.exp(-t * 9)) * (1 + 0.012 * Math.sin(t * 60) * Math.exp(-t * 6)), (t) => a * Math.exp(-t * (9 + r * 3)) * Math.min(1, t * 900)); }),
  "patience.much": made("patience.much", 1100, 0, 2, (h, s) => { thump(h, s, 0, 74, 0.34, 1.4); h.burst(s, { at: 0, rise: 0.0006, fall: 0.07, hz: 1100, to: 420, q: 0.5, amp: 1 }); const f = 155.6; for (const [r, a] of [[1, 0.6], [2.01, 0.4], [3.03, 0.28], [4.08, 0.16], [5.2, 0.1]] as const) h.tone(s, 0.004, 1.05, (t) => f * r * (0.74 + 0.26 * Math.exp(-t * 5)) * (1 + 0.016 * Math.sin(t * 52) * Math.exp(-t * 4)), (t) => a * Math.exp(-t * (5 + r * 2)) * Math.min(1, t * 900)); h.tone(s, 0.05, 1.05, () => 3150, (t) => 0.035 * Math.min(1, (t - 0.05) * 8) * Math.exp(-(t - 0.05) * 3.2)); }),
  // He gives in. "Fine."
  "patience.gone": made("patience.gone", 2600, -5, 1, (h, s) => { sigh(h, s, 0, 1.25, 0.55, 1300, 520); const v = says(h, "F AY1 N .", { ...DOUG, pitch: 104, slow: 1.45, song: 0.45 }), from = Math.round(1.35 * RATE); for (let i = 0; i < v.length && from + i < s.length; i++) s[from + i]! += v[i]! * 0.75; }),
  // Somebody has worked two days running: a laptop shuts by itself, a chair rolls back.
  "burned.out": made("burned.out", 1500, -3, 2, (h, s) => { sigh(h, s, 0, 0.75, 0.4, 1700, 600); lands(h, s, 0.72, 0.3, 0.8); h.breath(s, 0.85, 1.45, () => 420, 1.2, (t) => 0.3 * clamp((t - 0.85) * 8) * clamp((1.45 - t) * 2) * (0.7 + 0.3 * Math.sin(t * 90))); }),
  // The end of a turn: a card goes into a time clock.
  "turn.ends": made("turn.ends", 520, -2, 2, (h, s) => { sheet(h, s, 0, 0.07, 3100, 4600, 0.35, 1); h.struck(s, 0.085, [[310, 0.06, 0.6], [690, 0.05, 0.5], [1420, 0.035, 0.4], [2750, 0.02, 0.25]], 0.0005); thump(h, s, 0.085, 110, 0.13, 1); h.burst(s, { at: 0.085, rise: 0.0005, fall: 0.02, hz: 1900, q: 0.6, amp: 0.8 }); h.struck(s, 0.19, [[520, 0.04, 0.3], [1180, 0.03, 0.25], [2300, 0.02, 0.15]], 0.0005); h.struck(s, 0.22, [[2093, 0.26, 0.13], [4190, 0.14, 0.05]], 0.001); }),
  // A card of the hand: a person's, laminated, with a clip.
  "card.draw": made("card.draw", 170, -10, 4, (h, s) => sheet(h, s, 0, 0.085, 3300, 1900, 0.7, 0.4)),
  "card.lift": made("card.lift", 160, -13, 3, (h, s) => { sheet(h, s, 0, 0.055, 2300, 4200, 0.6, 0.5); h.struck(s, 0.03, [[h.vary(3700, 0.05), 0.018, 0.14], [h.vary(5300, 0.05), 0.012, 0.1]], 0.0004); }),
  "card.back": made("card.back", 180, -14, 3, (h, s) => { sheet(h, s, 0, 0.09, 3100, 1500, 0.6, 0.3); lands(h, s, 0.08, 0, 0.3); }),
  "card.lay": made("card.lay", 230, -6, 3, (h, s) => { lands(h, s, 0.004, 0.1, 1); h.struck(s, 0.012, [[h.vary(3300, 0.05), 0.026, 0.2], [h.vary(4900, 0.05), 0.018, 0.14]], 0.0004); h.struck(s, 0.05, [[h.vary(3500, 0.05), 0.016, 0.09]], 0.0004); }),
  "card.no": made("card.no", 260, -10, 1, (h, s) => { for (const at of [0, 0.09]) { h.burst(s, { at, rise: 0.001, fall: 0.03, hz: 620, q: 0.8, amp: 0.8 }); thump(h, s, at, 160, 0.06, 0.6); } }, "ui"),
  // Petty cash: a tin with a lid. In, and out again.
  "cash.in": made("cash.in", 720, -6, 3, (h, s) => {
    // Seven coins, and each hops twice. A coin has a dozen tones, none of which goes with another.
    for (let c = 0; c < 7; c++) { const from = c === 0 ? 0 : 0.36 * h.rng(), f = [1, 1.13, 0.91][c % 3]! * h.vary(1, 0.02), l = c === 0 ? 1 : h.between(0.3, 0.9); for (const [hop, k] of [[0, 1], [0.09, 0.45], [0.15, 0.2]] as const) { const at = from + hop; h.struck(s, at, Array.from({ length: 12 }, (_, i) => [2500 * 5.2 ** (i / 11) * f * h.vary(1, 0.05), 0.065 * h.between(0.4, 1.2), 0.19 * h.between(0.3, 1) * l * k] as const), 0.00015); h.burst(s, { at, rise: 0.0002, fall: 0.004, hz: 5000, q: 0.5, amp: 0.5 * l * k }); } }
  }),
  "cash.out": made("cash.out", 520, -7, 2, (h, s) => { h.struck(s, 0, [[820, 0.05, 0.4], [1730, 0.05, 0.3], [2900, 0.03, 0.2]], 0.0006); for (let i = 0; i < 3; i++) sheet(h, s, 0.09 + i * 0.075, 0.06, 2300, 3900, 0.5, 0.6); }),
  // Something to wear.
  "wear.head": made("wear.head", 480, -7, 2, (h, s) => { cloth(h, s, 0, 0.16, 0.3, 0.6); thump(h, s, 0.17, 210, 0.05, 0.4); h.burst(s, { at: 0.17, rise: 0.002, fall: 0.04, hz: 900, q: 0.6, amp: 0.4 }); }),
  "wear.torso": made("wear.torso", 900, -5, 2, (h, s) => { cloth(h, s, 0, 0.26, 0.5, 0.7); for (let t = 0.32; t < 0.72; t += h.vary(0.0062 - 0.0062 * (t - 0.32), 0.12)) h.burst(s, { at: t, rise: 0.0003, fall: 0.004, hz: h.vary(2300 + 5200 * (t - 0.32), 0.12), q: 0.8, amp: 0.34 * h.between(0.6, 1) }); h.breath(s, 0.32, 0.72, (t) => 2600 + 6000 * (t - 0.32), 0.7, () => 0.1); h.struck(s, 0.74, [[2900, 0.03, 0.2], [4600, 0.02, 0.14]], 0.0004); }),
  "wear.pants": made("wear.pants", 760, -6, 2, (h, s) => { cloth(h, s, 0, 0.2, 0.6, 0.7); cloth(h, s, 0.24, 0.2, 0.6, 0.6); h.struck(s, 0.56, [[1900, 0.06, 0.24], [3150, 0.05, 0.2], [4700, 0.03, 0.12]], 0.0005); sheet(h, s, 0.5, 0.1, 1500, 2400, 0.3, 0.9); }),
  "wear.feet": made("wear.feet", 760, -4, 2, (h, s) => { for (const [at, l] of [[0.02, 1], [0.34, 0.85]] as const) { thump(h, s, at, 96, 0.13, l); h.burst(s, { at, rise: 0.001, fall: 0.03, hz: 1300, to: 700, q: 0.6, amp: 0.6 * l }); h.struck(s, at + 0.004, [[380, 0.04, 0.3 * l], [870, 0.03, 0.2 * l]], 0.0006); } }),
  "wear.gloves": made("wear.gloves", 560, -7, 2, (h, s) => { cloth(h, s, 0, 0.17, 0.2, 0.5); h.burst(s, { at: 0.19, rise: 0.0005, fall: 0.02, hz: 1700, q: 0.8, amp: 0.9 }); cloth(h, s, 0.24, 0.14, 0.2, 0.4); h.burst(s, { at: 0.4, rise: 0.0005, fall: 0.02, hz: 1850, q: 0.8, amp: 0.8 }); }),
  // Tess leans on it. For a moment nobody knows what they were about to do.
  "bus.horn": made("bus.horn", 1500, 0, 1, (h, s) => { // Two discs of tin that beat against a stop, 350 and 437 times a second: an edge at every beat.
    for (const f of [350, 437]) { let p = 0, v = 0; for (let i = 0; i < 1.4 * RATE; i++) { const t = i / RATE, up = Math.min(1, t * 45) * clamp((1.34 - t) * 16); p += (f * (0.94 + 0.06 * smooth(t * 26) - 0.05 * smooth((t - 1.28) * 14))) / RATE; if (p >= 1) p -= 1; const x = p < 0.24 ? Math.sin((Math.PI * p) / 0.24) : -0.18; v += 0.6 * (x - v); s[i]! += v * up * 0.5; } }
    h.through(s, "high", 260, 0.7); const tin = h.stroke(1.5); tin.set(s); h.through(tin, "band", 2300, 1.1); for (let i = 0; i < s.length; i++) s[i]! += tin[i]! * 1.1; }),
  "bus.door": made("bus.door", 1100, -6, 1, (h, s) => { h.breath(s, 0, 0.7, (t) => 3600 - 2300 * t, 0.6, (t) => 0.6 * Math.min(1, t * 50) * Math.exp(-t * 4)); thump(h, s, 0.62, 88, 0.2, 0.9); h.struck(s, 0.62, [[270, 0.08, 0.4], [610, 0.05, 0.3]], 0.001); }),

  // OVERTIME (overtime.ts says when). The lights of the office go out, row by row, and what hummed no longer hums.
  "ot.dark": made("ot.dark", 1700, -1, 1, (h, s) => { for (const [i, at] of [0, 0.23, 0.43, 0.6].entries()) lamp(h, s, at, 1 - i * 0.19, i / 3); h.tone(s, 0.02, 1.6, (t) => 120 * (1 - 0.25 * smooth((t - 0.5) / 1)), (t) => 0.12 * clamp(1 - (t - 0.02) / 1.4) ** 2, 1.2); }),
  "ot.tick": made("ot.tick", 90, -9, 2, (h, s, k) => { const f = k % 2 === 0 ? 1 : 0.86; h.struck(s, 0, [[2350 * f, 0.02, 0.6], [3900 * f, 0.012, 0.4], [980 * f, 0.03, 0.3]], 0.0002); h.burst(s, { at: 0, rise: 0.0002, fall: 0.005, hz: 5200, q: 0.6, amp: 0.4 }); }),
  // The night's work. Each person has one of these, and does it as often as he does it.
  "ot.keys": made("ot.keys", 340, -6, 3, (h, s) => { for (let at = 0; at < 0.22; at += h.between(0.032, 0.06)) { const k = key(h, 0, 0.05), from = Math.round(at * RATE); for (let i = 0; i < k.length && from + i < s.length; i++) s[from + i]! += k[i]! * h.between(0.6, 1); } }),
  "ot.staple": made("ot.staple", 220, -4, 2, (h, s) => { h.struck(s, 0, [[720, 0.03, 0.5], [1650, 0.025, 0.45], [3050, 0.016, 0.3]], 0.0004); thump(h, s, 0, 170, 0.06, 0.8); h.burst(s, { at: 0, rise: 0.0004, fall: 0.014, hz: 2700, q: 0.6, amp: 0.7 }); h.struck(s, 0.075, [[1240, 0.02, 0.24], [2600, 0.015, 0.2]], 0.0004); }),
  "ot.stamp": made("ot.stamp", 330, -2, 2, (h, s) => stamp(h, s, 0.002, 1)),
  "ot.paper": made("ot.paper", 260, -6, 3, (h, s) => { sheet(h, s, 0, 0.1, 2100, 4100, 0.6, 0.7); lands(h, s, 0.1, 0.1, 0.7); }),
  "ot.phone": made("ot.phone", 380, -8, 2, (h, s) => { const b = buzz(h, 0.24, 430); for (let i = 0; i < b.length && i < s.length; i++) s[i]! += b[i]!; }),
  "ot.drawer": made("ot.drawer", 420, -4, 2, (h, s) => { h.breath(s, 0, 0.16, (t) => 500 + 1500 * t, 0.9, (t) => 0.5 * clamp(t / 0.15) ** 1.6); thump(h, s, 0.155, 124, 0.14, 1); h.struck(s, 0.157, [[290, 0.12, 0.4], [640, 0.09, 0.35], [1180, 0.05, 0.22]], 0.0008); }),
  // A round is over: the hour strikes, a step higher each time.
  "ot.hour": made("ot.hour", 1500, -5, 1, (h, s) => { h.struck(s, 0, [[392, 1.3, 0.5], [784, 1, 0.34], [1081, 0.6, 0.2], [1568, 0.5, 0.16], [2380, 0.25, 0.1]], 0.0008); thump(h, s, 0, 130, 0.07, 0.4); }),
  // An executive signs for it: the pen clicks, one quick line, next.
  "ot.executive": made("ot.executive", 620, -3, 2, (h, s) => { h.struck(s, 0, [[2700, 0.018, 0.4], [4300, 0.012, 0.3]], 0.0003); const end = pen(h, s, 0.06, 4, 0.045, 0.7); sheet(h, s, end, 0.08, 2400, 4200, 0.5, 0.8); lands(h, s, end + 0.08, 0.35, 0.9); }),
  // The owner signs: the cap comes off, nobody breathes, one long line with a loop in it, the dot. It is done, and every light goes on.
  "ot.owner": made("ot.owner", 3900, 3, 1, (h, s) => {
    h.struck(s, 0, [[1500, 0.04, 0.2], [2900, 0.03, 0.14]], 0.0006); let at = pen(h, s, 0.34, 3, 0.09, 0.32, 1); h.breath(s, at, at + 0.52, (t) => 2700 + 900 * Math.sin((t - at) * 12), 2.6, (t) => 0.36 * Math.sin(Math.PI * clamp((t - at) / 0.52)) ** 0.6); at += 0.62; h.burst(s, { at, rise: 0.0004, fall: 0.012, hz: 1700, q: 0.8, amp: 0.5 }); at += 0.24;
    stamp(h, s, at, 1.8, 66); thump(h, s, at, 50, 0.5, 0.8); h.burst(s, { at, rise: 0.001, fall: 0.35, hz: 420, to: 160, q: 0.5, amp: 0.7 });
    for (const [k, l] of [[43, 0.3], [55, 0.26], [62, 0.2], [67, 0.2], [71, 0.15], [74, 0.13]] as const) h.tone(s, at + 0.01, 3.88, () => note(k), (t) => l * Math.min(1, (t - at) * 90) * Math.exp(-(t - at) * 1.7), 0.8);
    for (let i = 0; i < 5; i++) lamp(h, s, at + 0.34 + i * 0.1, 0.42 + i * 0.06, 0.9 - i * 0.2);
  }),
} as const satisfies Readonly<Record<string, AudioSound>>;
export type Sound = keyof typeof SOUNDS;
type Ask = SoundAsk & { readonly sound: Sound };

// ---- how much of it -------------------------------------------------------------------------------------------------------------------

/** So many hours are handed to somebody. */
export function handed(hours: number): Ask { const h = Math.max(1, hours), sound = h < 6 ? "work.sheet" : h < 15 ? "work.folder" : h < 35 ? "work.stack" : "work.carton", [from, to] = h < 6 ? [1, 6] : h < 15 ? [6, 15] : h < 35 ? [15, 35] : [35, 120], u = clamp((h - from!) / (to! - from!)); return { sound, gain: mix(-3.5, 1, u), rate: mix(1.06, 0.94, u) }; }
/** Their week fills from one share to the next (0 to 1): a tick for each day of it, higher and closer together, and at the end the stamp. `ms`: how long the page takes over it. */
export function fills(from: number, to: number, ms = 420): readonly Ask[] { const a = Math.floor(clamp(from) * 7), b = Math.floor(clamp(to) * 7 + 1e-6), n = b - a, out: Ask[] = []; for (let i = 0; i < n; i++) out.push({ sound: "week.day", after: n < 2 ? 0 : ms * (1 - (1 - i / n) ** 1.3), rate: 2 ** ([0, 2, 4, 7, 9, 11, 12][a + i]! / 12), gain: (a + i) * 0.5 }); if (to >= 1 && from < 1) out.push({ sound: "week.full", after: ms }); return out; }
/** He shrugs. `far`: how far he is, 0 to 1 (content/far.ts): the hoodie gives way to the coat, and nobody can say when. */
export function shrugs(far: number): readonly Ask[] { const f = clamp(far), out: Ask[] = []; if (f < 0.96) out.push({ sound: "shrug.early", gain: 20 * Math.log10(Math.cos((f * Math.PI) / 2) + 1e-3), rate: mix(1.05, 0.86, f) }); if (f > 0.04) out.push({ sound: "shrug.late", gain: 20 * Math.log10(Math.sin((f * Math.PI) / 2) + 1e-3), rate: mix(1.16, 1, f) }); return out; }
/** Patience is lost: so much of what he has left (0 to 1). */
export function loses(lost: number, left: number): Ask { const share = lost / Math.max(1, lost + left); return share > 0.3 || lost >= 15 ? { sound: "patience.much", gain: mix(-3, 1, clamp(share * 1.6)), rate: mix(1.08, 0.92, clamp(share)) } : { sound: "patience.goes", gain: mix(-4, 1, clamp(share * 3)), rate: mix(1.12, 0.94, clamp(share * 3)) }; }


// Somebody talks: a throat, a mouth that moves from sound to sound, breath and teeth. It says real sentences, written down
// sound by sound, and what stands between it and Doug (a wall, a cheap speaker, a megaphone) takes the words away and leaves
// how they are said. Nobody's voice: a table of vowels out of a textbook.

import { Filter, Hand, type Stroke, TAU, clamp } from "./tape.ts";

export type Person = {
  /** How high, Hz; how far it goes up and down, 0 to 1; how large the head is (1 a man, 1.17 a woman, 1.35 a child). */
  readonly pitch: number; readonly song: number; readonly head: number;
  /** Sounds' length against the usual; how much air is in it, 0 to 1; how pressed, 0 to 1. */
  readonly slow: number; readonly breath: number; readonly press: number;
  /** How much the voice breaks, 0 to 1: a scream. */
  readonly rough?: number;
};
type Sound = { readonly f: readonly [number, number, number]; readonly to?: readonly [number, number, number]; readonly long: number; /** voice, breath through the mouth, noise at the teeth: how loud. */ readonly v: number; readonly h?: number; readonly n?: number; /** Where the noise at the teeth is, Hz, and how narrow. */ readonly at?: number; readonly q?: number; readonly stop?: true; readonly nose?: true };

const V = (f: readonly [number, number, number], long = 0.1, to?: readonly [number, number, number]): Sound => ({ f, long, v: 1, ...(to === undefined ? {} : { to }) });
const SOUNDS: Readonly<Record<string, Sound>> = {
  IY: V([280, 2250, 2900]), IH: V([400, 1920, 2560], 0.075), EH: V([550, 1770, 2490], 0.09), AE: V([690, 1660, 2490], 0.12), AA: V([720, 1100, 2540], 0.12), AO: V([590, 880, 2540], 0.12), UH: V([450, 1030, 2380], 0.075), UW: V([310, 870, 2250]), AH: V([620, 1200, 2550], 0.08), ER: V([470, 1270, 1540], 0.1), AX: V([500, 1400, 2400], 0.05),
  EY: V([500, 1850, 2500], 0.13, [320, 2200, 2750]), AY: V([710, 1150, 2500], 0.15, [380, 1950, 2600]), OW: V([540, 1080, 2400], 0.13, [390, 830, 2350]), AW: V([700, 1250, 2500], 0.16, [420, 880, 2350]), OY: V([540, 860, 2450], 0.17, [360, 1950, 2500]),
  /** What is left of a word when one screams it. */
  AAH: V([980, 1620, 2850], 0.12),
  L: { f: [340, 1050, 2800], long: 0.06, v: 0.55 }, R: { f: [330, 1080, 1420], long: 0.065, v: 0.6 }, W: { f: [300, 620, 2200], long: 0.06, v: 0.55 }, Y: { f: [270, 2250, 3000], long: 0.05, v: 0.55 },
  M: { f: [270, 1000, 2200], long: 0.07, v: 0.42, nose: true }, N: { f: [270, 1600, 2600], long: 0.06, v: 0.42, nose: true }, NG: { f: [270, 2050, 2700], long: 0.07, v: 0.4, nose: true },
  B: { f: [220, 850, 2200], long: 0.065, v: 0.12, n: 0.25, at: 900, q: 0.7, stop: true }, D: { f: [220, 1750, 2650], long: 0.055, v: 0.12, n: 0.3, at: 3600, q: 0.8, stop: true }, G: { f: [220, 1900, 2300], long: 0.06, v: 0.12, n: 0.32, at: 1900, q: 1.5, stop: true },
  P: { f: [300, 850, 2200], long: 0.085, v: 0, h: 0.35, n: 0.3, at: 900, q: 0.6, stop: true }, T: { f: [300, 1750, 2650], long: 0.08, v: 0, h: 0.35, n: 0.6, at: 4300, q: 0.8, stop: true }, K: { f: [300, 1900, 2300], long: 0.085, v: 0, h: 0.35, n: 0.5, at: 1900, q: 1.6, stop: true },
  S: { f: [320, 1700, 2600], long: 0.095, v: 0, n: 0.5, at: 6200, q: 1.1 }, Z: { f: [270, 1700, 2600], long: 0.075, v: 0.28, n: 0.3, at: 6000, q: 1.1 }, SH: { f: [320, 1800, 2500], long: 0.1, v: 0, n: 0.6, at: 3000, q: 1.2 }, ZH: { f: [270, 1800, 2500], long: 0.08, v: 0.28, n: 0.35, at: 2900, q: 1.2 },
  F: { f: [320, 1100, 2300], long: 0.09, v: 0, n: 0.16, at: 5000, q: 0.4 }, VV: { f: [260, 1100, 2300], long: 0.055, v: 0.4, n: 0.08, at: 5000, q: 0.4 }, TH: { f: [320, 1400, 2500], long: 0.08, v: 0, n: 0.13, at: 6000, q: 0.5 }, DH: { f: [270, 1300, 2500], long: 0.045, v: 0.42, n: 0.05, at: 5500, q: 0.5 }, HH: { f: [500, 1400, 2500], long: 0.055, v: 0, h: 0.7 },
};
/** Spelled as one writes them down: CH and JH are two sounds. */
const TWO: Readonly<Record<string, readonly string[]>> = { CH: ["T", "SH"], JH: ["D", "ZH"] };

/**
 * A sentence. Sounds are apart by spaces; a 1 behind a vowel is what is said with weight; `,` is a breath, `_` a longer one, and `.`, `?` and
 * `!` end it as they do. What comes back begins with the first sound.
 */
export function says(h: Hand, what: string, p: Person): Stroke {
  type Step = { s: Sound; long: number; weight: number; quiet?: true };
  const steps: Step[] = [], bends: { at: number; to: number }[] = []; let t = 0;
  const words = what.trim().split(/\s+/).flatMap((w) => { const k = w.replace(/\d/, ""); return TWO[k] ?? [w]; });
  const ends = (from: number): string => { for (let i = from; i < words.length; i++) if (/^[.,?!_]$/.test(words[i]!)) return words[i]!; return "."; };
  let since = 0, phrase = words.slice(0, Math.max(1, words.findIndex((w) => /^[.,?!_]$/.test(w)))).length;
  for (const [i, w] of words.entries()) {
    if (/^[.,?!_]$/.test(w)) { const long = (w === "," ? 0.16 : w === "_" ? 0.5 : 0.34) * p.slow; steps.push({ s: SOUNDS["AX"]!, long, weight: 0, quiet: true }); t += long; since = 0; const next = words.slice(i + 1).findIndex((x) => /^[.,?!_]$/.test(x)); phrase = next < 0 ? words.length - i : Math.max(1, next); continue; }
    const weight = /1$/.test(w) ? 1 : 0, s = SOUNDS[w.replace(/\d/, "")]; if (s === undefined) throw new Error(`no sound ${w}`);
    const last = i + 3 > words.length || /^[.,?!_]$/.test(words[i + 1] ?? ".") || (/^[.,?!_]$/.test(words[i + 2] ?? "") && s.v === 1), vowel = s.v === 1, long = s.long * p.slow * (vowel ? (weight === 1 ? 1.35 : 0.85) : 1) * (last ? 1.5 : 1) * h.vary(1, 0.08);
    if (vowel) { const u = since / phrase, fall = 0.1 - 0.3 * u, end = last ? { ".": -0.34, ",": 0.12, _: 0.05, "?": 0.75, "!": 0.1 }[ends(i)]! : 0; bends.push({ at: t + long * 0.35, to: fall + weight * h.between(0.32, 0.62) + end * 0.5 }); if (last) bends.push({ at: t + long * 0.95, to: fall + end }); }
    steps.push({ s, long, weight }); t += long; since++;
  }
  const out = h.stroke(t + 0.12), { rate } = h, step = Math.round(rate / 200);
  // The throat, the mouth (five hollows one after another), and the teeth.
  const cut = Math.min(5, Math.max(3, Math.floor((rate * 0.45 - 500 * p.head) / (1000 * p.head)) + 1)), hollow = [60, 90, 130, 220, 300].slice(0, cut).map((wide) => ({ wide, a: 0, b: 0, c: 0, y1: 0, y2: 0 })), teeth = new Filter(rate, 5000, 1), soft = new Filter(rate, 5200 - 2600 * (1 - p.press), 0.6);
  const is = [500, 1400, 2400], now = { v: 0, h: 0, n: 0 }; let k = 0, from = 0, phase = 0, jit = 1, bend = 0, b = 0, was = 0, burst = 0, odd = 1;
  for (let i = 0; i < out.length; i++) {
    const at = i / rate;
    while (k < steps.length && at >= from + steps[k]!.long) { from += steps[k]!.long; k++; }
    const q = steps[k], u = q === undefined ? 1 : (at - from) / q.long;
    if (i % step === 0) {
      const s = q?.s, want = s === undefined ? is : s.to === undefined ? s.f : s.f.map((x, j) => x + (s.to![j]! - x) * clamp(u * 1.4 - 0.25)), quick = s?.stop === true || s?.nose === true ? 0.34 : 0.2;
      for (let j = 0; j < 3; j++) is[j]! += (want[j]! * p.head - is[j]!) * quick;
      const shut = s?.stop === true ? (u < 0.62 ? 0 : 1) : 1, still = q === undefined || q.quiet === true;
      const to = still ? { v: 0, h: 0, n: 0 } : { v: s!.v * (0.72 + 0.28 * q!.weight), h: (s!.h ?? 0) * shut + p.breath * 0.35 * s!.v, n: s!.stop === true ? 0 : (s!.n ?? 0) };
      now.v += (to.v - now.v) * 0.3; now.h += (to.h - now.h) * 0.4; now.n += (to.n - now.n) * 0.35;
      if (s?.stop === true && shut === 1 && was === 0) burst = s.n ?? 0; was = s?.stop === true ? shut : 1;
      if (s?.at !== undefined) teeth.to(s.at * (0.6 + 0.4 * p.head), s.q);
      while (b < bends.length - 1 && bends[b + 1]!.at < at) b++;
      const x = bends[b], y = bends[b + 1]; const line = x === undefined ? 0 : at < x.at ? x.to : y === undefined ? x.to : x.to + (y.to - x.to) * clamp((at - x.at) / Math.max(0.03, y.at - x.at));
      bend += (line - bend) * 0.16; jit = h.vary(1, 0.012 + 0.06 * (p.rough ?? 0));
      for (const [j, r] of hollow.entries()) { const f = j < 3 ? is[j]! : (j === 3 ? 3400 : 4400) * p.head, w = r.wide * (s?.nose === true && j > 0 ? 2.6 : 1) * (1 + p.breath * 0.6); r.c = -Math.exp((-TAU * w) / rate); r.b = 2 * Math.exp((-Math.PI * w) / rate) * Math.cos((TAU * Math.min(f, rate * 0.47)) / rate); r.a = 1 - r.b - r.c; }
    }
    phase += (p.pitch * 2 ** (bend * p.song * 0.9) * jit) / rate; if (phase >= 1) { phase -= 1; odd = 1 - (p.rough ?? 0) * h.rng(); }
    // The folds open slowly and shut at once: the shutting is what one hears.
    const open = 0.62 - 0.14 * p.press, g = phase < open ? 3 * (phase / open) ** 2 - 4 * (phase / open) ** 3 + 0.02 : 0, air = h.rng() * 2 - 1;
    let x = soft.put(g * odd * now.v * 2.2 + air * now.h * 0.34 * (0.5 + 0.5 * (phase < open ? 1 : 0))).low;
    for (const r of hollow) { const y = r.a * x + r.b * r.y1 + r.c * r.y2; r.y2 = r.y1; r.y1 = y; x = y; }
    burst *= 1 - 90 / rate;
    out[i] = x * 0.3 + teeth.put(air).band * (now.n + burst * 1.3) * 0.7;
  }
  return out;
}

// ---- what stands between ---------------------------------------------------------------------------------------------------

/** Out of a phone that lies on the table with its speaker on: no bass, no top, and it breaks up a little. */
export function speaker(h: Hand, s: Stroke, drive = 2.2): Stroke {
  h.through(s, "high", 420, 0.8); h.through(s, "low", 3300, 0.9);
  const ring = new Filter(h.rate, 1900, 2.2), low = new Filter(h.rate, 3500, 0.7);
  for (let i = 0; i < s.length; i++) { const x = s[i]! + ring.put(s[i]!).band * 0.9; s[i] = low.put(Math.tanh(x * drive) / drive).low; }
  return s;
}
/** Through a megaphone, over water: a tin horn, shouting. */
export function horn(h: Hand, s: Stroke): Stroke {
  h.through(s, "high", 520, 0.9); const a = new Filter(h.rate, 1150, 2.6), b = new Filter(h.rate, 2300, 2.4), low = new Filter(h.rate, 4200, 0.7);
  for (let i = 0; i < s.length; i++) { const x = s[i]! * 0.5 + a.put(s[i]!).band * 1.5 + b.put(s[i]!).band * 0.9; s[i] = low.put(Math.tanh(x * 5) * 0.35).low; }
  return s;
}
/** Through a wall of a motel: what is low, and the plaster that hums along. */
export function wall(h: Hand, s: Stroke, under = 520): Stroke {
  const a = new Filter(h.rate, under, 0.8), b = new Filter(h.rate, under * 1.5, 0.6), c = new Filter(h.rate, 190, 2.4), d = new Filter(h.rate, 95, 0.7);
  for (let i = 0; i < s.length; i++) { const x = s[i]!; s[i] = d.put(b.put(a.put(x).low).low * 1.2 + c.put(x).band * 0.4).high; }
  return s;
}

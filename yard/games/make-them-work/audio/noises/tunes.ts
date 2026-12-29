// Noises that have notes in them: a hundred phones at three in the morning, a violin lesson for somebody aged four, the
// music one hears while one waits for an answer, six alarms next door, and an app that sells the sea.

import type { Layers, Noise } from "../kinds.ts";
import { Dice, Hand, Loop, type Sides, type Stroke, TAU, clamp, hissing, note, smooth, Filter, wander } from "../tape.ts";
import { type Person, says, speaker, wall } from "../voice.ts";
import { layers, several, standing, thump } from "./kit.ts";

const RATE = 32_000;

// ---- "pls fix" --------------------------------------------------------------------------------------------------------------

const NIGHT = 30;
/** One lies on a table, and goes for a walk. `on`: what it lies on, Hz. */
export function buzz(h: Hand, long: number, on: number): Stroke {
  const s = h.stroke(long + 0.12), f = h.between(158, 182), dance = hissing(s.length, `buzz.${on}.${f}`); const box = new Filter(h.rate, on, 2.2), top = new Filter(h.rate, on * 4.6, 1.4); let p = 0, rattle = 0;
  for (let i = 0; i < s.length; i++) { const t = i / h.rate, up = clamp(Math.min(t / 0.035, (long - t) / 0.06)); p += (f * (0.7 + 0.3 * up)) / h.rate; if (p >= 1) { p -= 1; rattle = 0.5 + 0.5 * Math.abs(dance[i]!); } // The motor is a hum, and one hardly hears it. What one hears is the phone, which is thrown against the table at every turn.
    const hit = p < 0.22 ? rattle * (1 - p / 0.22) ** 2 : 0, x = (Math.sin(TAU * p) + 0.4 * Math.sin(2 * TAU * p)) * 0.16 + hit * (0.5 + 0.9 * dance[i]!); s[i] = (box.put(x).band * 0.7 + top.put(x).band * 0.9 + x * 0.3) * up; }
  return s;
}
/** What a phone says with its mouth: four kinds, none of them anybody's. */
export function ping(h: Hand, kind: number): Stroke {
  const s = h.stroke(0.7), tone = (at: number, key: number, long: number, amp: number, shape: number): void => { h.tone(s, at, at + long, () => note(key), (t) => amp * Math.min(1, (t - at) * 500) * Math.exp(-((t - at) / long) * 4.6), shape); };
  if (kind === 0) { tone(0, 88, 0.35, 0.4, 0.3); tone(0.09, 95, 0.5, 0.36, 0.2); }
  else if (kind === 1) { tone(0, 81, 0.12, 0.4, 1.1); tone(0.1, 81, 0.3, 0.4, 1.1); }
  else if (kind === 2) { tone(0, 74, 0.22, 0.45, 0.5); tone(0.012, 86, 0.5, 0.25, 0); }
  else { h.tone(s, 0, 0.14, (t) => 620 + 5200 * t, (t) => 0.4 * Math.sin(Math.PI * clamp(t / 0.14)), 0.4); }
  return s;
}
function* night(): Generator<void, Layers> {
  const t = new Loop("phones", NIGHT, RATE), c = new Loop("phones.close", NIGHT, RATE), tables = [430, 310, 560, 250, 690].map((on) => [buzz(t, 0.42, on), buzz(t, 0.24, on)] as const), pings = [0, 1, 2, 3].map((k) => ping(t, k)); yield;
  const one = (at: number, who: number, loud: number): void => { const [long, short] = tables[who % 5]!, pan = -0.85 + ((who * 0.37) % 1.7); if (who % 3 === 0) t.lay(long, at, loud, pan); else { t.lay(short, at, loud, pan); t.lay(short, at + 0.36, loud * 0.9, pan); } if (who % 4 === 1) t.lay(pings[(who >> 2) % 4]!, at + 0.02, loud * 0.1, pan); };
  // One mail, "pls fix": it goes to everybody, and it goes through the building.
  for (const [from, many, over, loud] of [[0.3, 5, 1.4, 0.4], [4.6, 1, 0, 0.42], [6.9, 13, 2.6, 0.42], [12.2, 2, 0.8, 0.36], [15.1, 1, 0, 0.42], [17.3, 21, 3, 0.44], [23.2, 3, 1.2, 0.36], [26.7, 4, 1.7, 0.4]] as const) for (let i = 0; i < many; i++) one(from + over * (many === 1 ? 0 : (i / (many - 1)) ** 0.8) + t.between(0, 0.08), Math.floor(t.rng() * 20), loud * t.between(0.35, 1));
  yield; yield* t.air({ name: "office", hz: () => 330, q: 0.5, amp: () => 0.012, wide: 0.8 }); yield* standing(t.sides, RATE, 0.3, { long: 0.6, bright: 3000, size: 1.3 });
  // And everybody answers.
  const thumb = several(c, 8, () => { const s = c.stroke(0.03); return c.burst(s, { at: 0, rise: 0.0006, fall: 0.012, hz: c.between(1500, 2300), q: 1.2, amp: 0.8 }); }); for (const [from, long] of [[1.9, 2.4], [9.8, 2.2], [20.4, 2.6], [28, 1.8]] as const) for (let k = 0; k < 4; k++) for (let at = from + c.rng() * 0.5; at < from + long; at += c.between(0.09, 0.2)) c.lay(thumb.next(), at, 0.4 * c.between(0.4, 1), -0.75 + k * 0.5);
  return yield* layers(t.sides, c.sides, RATE, { under: 750, long: 0.7 });
}
/** One after another they are quiet. The last one begins, and thinks better of it. */
function* quiet(): Generator<void, Sides> {
  const t = new Loop("phones.stops", 4, RATE); for (const [at, on, l, pan] of [[0, 430, 0.4, -0.5], [0.3, 560, 0.36, 0.6], [0.75, 310, 0.34, 0], [1.3, 690, 0.24, -0.8], [2.2, 430, 0.3, 0.35]] as const) t.lay(buzz(t, at > 2 ? 0.17 : 0.4, on), at, l, pan);
  yield* standing(t.sides, RATE, 0.3, { long: 0.6, bright: 3000, size: 1.3, round: false }); return [t.l.slice(0, 2.9 * RATE), t.r.slice(0, 2.9 * RATE)];
}
export const phones: Noise = { seconds: NIGHT, rate: RATE, draw: night, stops: quiet };

// ---- a violin, three quarters of a size too large ----------------------------------------------------------------------------------

/** The body of it: two dozen hollows of the wood, each its own height, none of them asked for; the hill between 2 and 4 kHz is what makes it a violin. */
const WOOD: readonly (readonly [hz: number, q: number, amp: number])[] = ((): readonly (readonly [number, number, number])[] => { const d = new Dice("wood"); return Array.from({ length: 22 }, (_, i) => { const f = 270 * 2 ** ((i / 22) * 4.6) * d.vary(1, 0.06), q = 7 * d.between(0.6, 1.5), side = d.rng() < 0.5 ? -1 : 1; return [f, q, side * d.between(0.3, 1) * (f > 1900 && f < 4200 ? 1.5 : f > 4200 ? 0.5 : 1)] as const; }); })();
/** One stroke of the bow: it bites, slides up to where the note might be, and scratches. `sure`: 0 a beginner, 1 not. */
export function bow(h: Hand, hz: number, long: number, sure: number): Stroke {
  const s = h.stroke(long + 0.12), box = WOOD.map(([f, q, amp]) => ({ f: new Filter(h.rate, f, q), amp })), hair = new Filter(h.rate, 3600, 0.4), low = new Filter(h.rate, 7600, 0.6), miss = (1 - sure) * h.between(-0.05, 0.035), hiss = 0.25 + 0.5 * (1 - sure); let p = h.rng(), w = 0, press = 1, slow = 0;
  for (let i = 0; i < s.length; i++) {
    const t = i / h.rate, up = smooth(t / 0.05) * clamp((long - t) / 0.06), into = Math.exp(-t * 9), n = h.rng() * 2 - 1; slow += 0.002 * (n - slow);
    if ((i & 15) === 0) { w = (hz * (1 + miss * (0.35 + 0.65 * into) + slow * 0.8 * (1 - sure * 0.8) + sure * 0.007 * smooth(t / 0.35) * Math.sin(t * TAU * 5.6))) / h.rate; press = 1 + slow * 14; }
    p += w; if (p >= 1) { p -= 1; if (h.chance((1 - sure) * 0.05 * (0.3 + into * 3))) p += 0.5; }
    let x = 2 * p - 1; if (p < w) x -= 2 * (p / w) - (p / w) ** 2 - 1; else if (p > 1 - w) x -= ((p - 1) / w) ** 2 + 2 * ((p - 1) / w) + 1;
    // The hair hisses most as the string lets go.
    x = x * press + hair.put(n).band * hiss * (p < 0.15 ? 1 : 0.4) * (1 + (1 - sure) * 2 * into); let y = x * 0.08; for (const b of box) y += b.f.put(x).band * b.amp * 0.4; s[i] = low.put(y).low * up;
  }
  return s;
}
/** The tune every child begins with. It is two hundred and fifty years old, and nobody has ever asked for it. [step, beats] */
const FIRST: readonly (readonly [key: number, beats: number])[] = [[69, 1], [69, 1], [76, 1], [76, 1], [78, 1], [78, 1], [76, 2], [74, 1], [74, 1], [73, 1], [73, 1], [71, 1], [71, 1], [69, 2]];
const LESSON = 27, TEACHER: Person = { pitch: 214, song: 0.8, head: 1.17, slow: 1, breath: 0.35, press: 0.4 };
function* lesson(): Generator<void, Layers> {
  const t = new Loop("violin", LESSON, RATE), v = new Hand("violin.teacher", RATE); let at = 1.6;
  t.lay(says(v, "AE1 N D _", TEACHER), 0.7, 0.3, -0.4);
  for (const [i, [key, beats]] of FIRST.entries()) {
    const long = beats * 0.62 * t.between(0.94, 1.12); t.lay(bow(t, note(key + (key === 73 ? -0.45 : 0)), long * 0.93, i === 0 ? 0.1 : t.between(0.15, 0.6)), at, 0.5, 0.1); at += long; yield;
    // Where the third finger goes nobody knows. She tries it three times.
    if (i === 5) { at += 0.5; for (const off of [0.6, -0.5]) { t.lay(bow(t, note(78 + off), 0.4, 0.2), at, 0.5, 0.1); at += 0.55; } t.lay(says(v, "AH1 M OW1 S T !", TEACHER), at - 0.05, 0.3, -0.4); at += 1; }
  }
  // A string by itself, and then from the top.
  const pluck = t.stroke(0.6); t.struck(pluck, 0, [[660, 0.3, 0.4], [1320, 0.2, 0.25], [1985, 0.12, 0.15]]); t.lay(pluck, at + 1, 0.3, 0.1); t.lay(says(v, "W AH1 N S M AO1 R !", TEACHER), at + 1.9, 0.3, -0.4); at += 3.6;
  for (const [key, beats] of FIRST.slice(0, 7)) { const long = beats * 0.6; if (at + long > LESSON - 0.4) break; t.lay(bow(t, note(key), long * 0.93, t.between(0.1, 0.5)), at, 0.5, 0.1); at += long; }
  yield* t.air({ name: "violin.room", hz: () => 420, q: 0.4, amp: () => 0.005, wide: 1 }); yield* standing(t.sides, RATE, 0.4, { long: 0.8, bright: 3600 });
  // Behind the door the next eleven wait, with their mothers. (Close: a clock, and small shoes.)
  const c = new Loop("violin.close", LESSON, RATE), tick = c.stroke(0.05); c.struck(tick, 0, [[1900, 0.012, 0.5], [3300, 0.01, 0.4]], 0.0003); for (let i = 0; i < 27; i++) c.lay(tick, i, 0.3, -0.5, i % 2 === 0 ? 1 : 0.92);
  const foot = several(c, 5, () => thump(c, c.stroke(0.14), 0, 190, 0.05, 0.6)); for (const from of [3, 11, 19.4]) for (let i = 0; i < 9; i++) c.lay(foot.next(), from + i * 0.19 + c.between(0, 0.03), 0.35, -0.8 + i * 0.17);
  return yield* layers(t.sides, c.sides, RATE, { under: 1300, long: 0.8 });
}
/** The last three notes, and the last one is right. */
function* inTune(): Generator<void, Sides> {
  const t = new Loop("violin.stops", 4.6, RATE); t.lay(bow(t, note(71), 0.55, 0.35), 0, 0.5, 0.1); t.lay(bow(t, note(71), 0.6, 0.55), 0.62, 0.5, 0.1); const last = bow(t, note(69), 2.1, 0.97); for (let i = 0; i < last.length; i++) last[i]! *= 1 - 0.65 * smooth((i / last.length - 0.35) / 0.65); t.lay(last, 1.32, 0.46, 0.1);
  yield* standing(t.sides, RATE, 0.45, { long: 1.1, bright: 3600, round: false }); return [t.l.slice(0, 4.2 * RATE), t.r.slice(0, 4.2 * RATE)];
}
export const violin: Noise = { seconds: LESSON, rate: RATE, draw: lesson, stops: inTune };

// ---- while you wait ------------------------------------------------------------------------------------------------------------------

/** Four bars that never end, on the cheapest keyboard there is, in F. */
const HOLD_BAR = 60 / 112 * 4, HOLD = HOLD_BAR * 16;
const CHORDS = [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 58, 62]] as const;
const FLUTE: readonly (readonly [at: number, key: number, long: number])[] = [[0, 72, 1.5], [1.5, 76, 0.5], [2, 77, 1.5], [3.5, 76, 0.5], [4, 74, 1], [5, 72, 1], [6, 69, 2], [8, 70, 1.5], [9.5, 74, 0.5], [10, 77, 1.5], [11.5, 76, 0.5], [12, 74, 3]];
const WAITING: Person = { pitch: 208, song: 0.95, head: 1.16, slow: 0.98, breath: 0.35, press: 0.4 };
function* hold(): Generator<void, Layers> {
  const t = new Loop("holdmusic", HOLD, RATE), beat = HOLD_BAR / 4, v = new Hand("holdmusic.voice", RATE), mono = t.stroke(HOLD + 1);
  const put = (s: Stroke, at: number, loud: number): void => { const from = Math.round(at * RATE); for (let i = 0; i < s.length && from + i < mono.length; i++) mono[from + i]! += s[i]! * loud; };
  const hat = t.burst(t.stroke(0.05), { at: 0, rise: 0.0005, fall: 0.03, hz: 5200, q: 0.6, amp: 0.8 }), rim = t.struck(t.stroke(0.06), 0, [[1650, 0.03, 0.7], [2700, 0.02, 0.4]], 0.0003), kick = t.tone(t.stroke(0.2), 0, 0.16, (x) => 62 + 90 * Math.exp(-x * 40), (x) => Math.exp(-x * 22));
  for (let bar = 0; bar < 16; bar++) {
    const chord = CHORDS[bar % 4]!, from = bar * HOLD_BAR;
    for (const [at, long] of [[0, 1.4], [1.5, 0.9], [2.5, 1.3]] as const) for (const [i, k] of chord.entries()) { const s = t.stroke(long * beat + 0.1), hz = note(k + 12); t.tone(s, 0, long * beat, () => hz, (x) => 0.13 * Math.min(1, x * 300) * Math.exp(-x * 3) * clamp((long * beat - x) * 30), 0.6); put(s, from + at * beat + i * 0.004, 0.8); }
    for (const [at, k] of [[0, 0], [1.5, 2], [2, 0], [3.5, 2]] as const) { const s = t.stroke(beat), hz = note(chord[k]! - 12); t.tone(s, 0, beat * 0.9, () => hz, (x) => 0.4 * Math.min(1, x * 200) * Math.exp(-x * 5), 0.9); put(s, from + at * beat, 0.8); }
    for (let i = 0; i < 8; i++) put(hat, from + i * beat * 0.5, i % 2 === 0 ? 0.08 : 0.13); for (const at of [0, 1.5, 3, 5, 6]) put(rim, from + at * beat * 0.5, 0.16); put(kick, from, 0.4); put(kick, from + 1.5 * beat, 0.3); put(kick, from + 2 * beat, 0.4);
    if (bar % 8 < 4) for (const [at, key, long] of FLUTE) if (Math.floor(at / 4) === bar % 4) { const s = t.stroke(long * beat + 0.1), hz = note(key); t.tone(s, 0, long * beat, (x) => hz * (1 + 0.006 * smooth(x * 3) * Math.sin(x * 33)), (x) => 0.26 * Math.min(1, x * 25) * clamp((long * beat - x) * 18), 0.35); put(s, from + (at % 4) * beat, 0.9); }
    yield;
  }
  // "Your call is important to us." The music goes down for it, and comes back a little too loud.
  const sentences: readonly (readonly [number, string])[] = [[HOLD_BAR * 4 + 0.2, "Y UH R K AO1 L IH Z IH M P AO1 R T AX N T T UW AH1 S ."], [HOLD_BAR * 12 + 0.2, "Y UW AA R N AH1 M B ER , T W EH1 L VV TH AW1 Z AX N D ."]];
  for (const [at, what] of sentences) { const s = says(v, what, WAITING), a = Math.round((at - 0.15) * RATE), b = a + s.length + Math.round(0.5 * RATE); for (let i = a; i < b && i < mono.length; i++) mono[i]! *= 1 - 0.8 * Math.min(1, (i - a) / 4000, (b - i) / 6000); put(s, at, 1.1); }
  speaker(t, mono, 1.6); const n = t.n; for (let i = 0; i < mono.length; i++) { t.l[i % n]! += mono[i]!; t.r[i % n]! += mono[i]!; }
  // The line crackles, and now and then a word of the music is lost.
  yield* t.air({ name: "hold.line", hz: () => 1500, q: 0.4, amp: () => 0.004, wide: 0.1 }); for (const at of [3.31, 10.07, 19.6, 27.84]) { const a = Math.round(at * RATE), long = Math.round(0.085 * RATE); for (let i = 0; i < long; i++) { const k = 1 - Math.min(1, i / 60, (long - i) / 60); t.l[a + i]! *= k; t.r[a + i]! *= k; } }
  yield* standing(t.sides, RATE, 0.25, { long: 0.45, bright: 2600, size: 0.8 });
  // Everybody waits. One drums with his fingers.
  const c = new Loop("holdmusic.close", HOLD, RATE), nail = several(c, 6, () => { const s = c.stroke(0.06); c.struck(s, 0, [[c.vary(720, 0.1), 0.02, 0.5], [c.vary(1800, 0.1), 0.012, 0.35]], 0.0005); return c.burst(s, { at: 0, rise: 0.0005, fall: 0.01, hz: 2200, q: 0.6, amp: 0.5 }); });
  for (let i = 0; i < 17; i++) if (i % 5 !== 3) for (let k = 0; k < 4; k++) c.lay(nail.next(), 0.7 + i * 2.02 + k * 0.075 + c.between(0, 0.008), 0.3 + k * 0.06, 0.4); for (let i = 0; i < 6; i++) { const s = c.stroke(1.3); c.breath(s, 0, 1.2, () => 1400, 0.9, (x) => 0.2 * Math.sin(Math.PI * clamp(x / 1.2)) ** 2); c.lay(s, 2.5 + i * 5.6, 0.8, -0.7 + i * 0.27); }
  return yield* layers(t.sides, c.sides, RATE, { under: 1000, long: 0.6 });
}
/** Somebody has picked up. She says it: no. */
function* no(): Generator<void, Sides> {
  const t = new Loop("holdmusic.stops", 3, RATE), v = new Hand("holdmusic.no", RATE), click = (at: number, l: number): void => { const s = t.stroke(0.06); t.burst(s, { at: 0, rise: 0.0004, fall: 0.02, hz: 1500, q: 0.7, amp: 0.9 }); t.struck(s, 0, [[420, 0.03, 0.5], [980, 0.02, 0.4]]); t.lay(s, at, l); };
  click(0.02, 0.5); click(0.11, 0.3); t.lay(speaker(v, says(v, "N OW1 .", { pitch: 178, song: 0.55, head: 1.13, slow: 1.35, breath: 0.35, press: 0.35 }), 1.5), 1.15, 1.7); click(2.45, 0.35);
  yield* standing(t.sides, RATE, 0.25, { long: 0.45, bright: 2600, size: 0.8, round: false }); return t.sides;
}
export const holdmusic: Noise = { seconds: HOLD, rate: RATE, draw: hold, stops: no };

// ---- six alarms, four minutes apart -----------------------------------------------------------------------------------------------------

const ROOM = 32;
/** Each has its own idea of how one should be woken. None works. */
function alarm(h: Hand, kind: number, long: number): Stroke {
  const s = h.stroke(long + 0.3), tone = (at: number, key: number, d: number, shape: number, amp = 0.4): void => { if (at + d < long) h.tone(s, at, at + d, () => note(key), (t) => amp * Math.min(1, (t - at) * 300, (at + d - t) * 120), shape); };
  if (kind === 0) for (let at = 0; at < long; at += 1) for (let k = 0; k < 4; k++) tone(at + k * 0.12, 93, 0.07, 1.4);
  else if (kind === 1) for (let at = 0; at < long; at += 1.6) for (const [i, k] of [76, 79, 83, 79, 76, 72].entries()) { const u = at + i * 0.16; if (u + 0.4 < long) h.tone(s, u, u + 0.4, () => note(k + 12), (t) => 0.34 * Math.min(1, (t - u) * 300) * Math.exp(-(t - u) * 9), 0.5); }
  else if (kind === 2) for (let at = 0; at < long; at += 0.62) h.tone(s, at, Math.min(long, at + 0.42), (t) => 900 + 330 * ((t - at) / 0.42), (t) => 0.36 * Math.min(1, (t - at) * 200, (at + 0.42 - t) * 60), 1);
  else for (let at = 0; at < long; at += 0.5) tone(at, 88, 0.24, 2, 0.34);
  return s;
}
function* six(): Generator<void, Layers> {
  const t = new Loop("alarms", ROOM, RATE), raw = new Loop("alarms.raw", ROOM, RATE), hand = (at: number, l: number): void => { const s = raw.stroke(0.5); thump(raw, s, 0, 130, 0.14, 1); raw.struck(s, 0.03, [[540, 0.05, 0.3], [1230, 0.04, 0.2]]); thump(raw, s, 0.16, 170, 0.08, 0.4); raw.lay(s, at, l, 0.2); };
  for (const [at, kind, long] of [[0.4, 0, 3.6], [6.4, 1, 4.4], [12.6, 2, 3], [17.4, 0, 2.1], [21.4, 3, 3.5], [27, 1, 2.5]] as const) { raw.lay(alarm(raw, kind, long), at, 0.5, 0.15); hand(at + long + 0.05, 0.8); yield; }
  // In between he is asleep at once.
  for (const at of [4.9, 11.7, 16.3, 20.1, 25.7, 30.3]) { const s = raw.stroke(1.3); raw.breath(s, 0, 1.1, () => 480, 1.1, (x) => 0.6 * Math.sin(Math.PI * clamp(x / 1.1)) ** 1.4 * (0.55 + 0.45 * Math.sin(x * 165))); raw.lay(s, at, 0.5, 0.2); }
  yield* standing(raw.sides, RATE, 0.3, { long: 0.5, bright: 2800 }); const near = new Loop("alarms.close", ROOM, RATE); near.l.set(raw.l); near.r.set(raw.r); near.through(near.l, "high", 900); near.through(near.r, "high", 900); t.l.set(raw.l); t.r.set(raw.r); wall(t, t.l, 1250); wall(t, t.r, 1250);
  yield* t.air({ name: "motel", hz: () => 210, q: 0.5, amp: () => 0.01, wide: 0.7 }); return yield* layers(t.sides, near.sides, RATE, { under: 2300, long: 0.7 });
}
/** The sixth is found, and it goes against the wall. */
function* found(): Generator<void, Sides> {
  const t = new Loop("alarms.stops", 2.8, RATE); t.lay(alarm(t, 0, 0.6), 0, 0.5, 0.15); const s = t.stroke(1); thump(t, s, 0, 120, 0.2, 1); t.struck(s, 0.004, [[610, 0.06, 0.4], [1420, 0.05, 0.35], [2900, 0.03, 0.25]]); for (const [at, l] of [[0.3, 0.4], [0.47, 0.25], [0.56, 0.12]] as const) t.struck(s, at, [[830, 0.03, l], [2100, 0.02, l * 0.7]]); t.lay(s, 0.85, 0.7, -0.1);
  yield; const near = [Float32Array.from(t.l), Float32Array.from(t.r)]; wall(t, t.l, 1250); wall(t, t.r, 1250); for (const [c, x] of t.sides.entries()) for (let i = 0; i < x.length; i++) x[i] = x[i]! * 1.1 + near[c]![i]! * 0.12; return t.sides;
}
export const alarms: Noise = { seconds: ROOM, rate: RATE, draw: six, stops: found };

// ---- the sea, 9.99 a month --------------------------------------------------------------------------------------------------------------------

const SEA = 36;
/** Waves, rain, a whale, crickets, and a bowl: she cannot decide which makes one sleepier, so they are all on. */
function* sea(): Generator<void, Layers> {
  const t = new Loop("sleepapp", SEA, RATE), wave = (x: number): number => { const u = ((x + 0.2) % 9) / 9; return u < 0.38 ? smooth(u / 0.38) : 1 - smooth((u - 0.38) / 0.62); }, fine = wander(t, 3, SEA);
  yield* t.air({ name: "app.sea", hz: (x) => 420 + 1500 * wave(x), q: 0.35, amp: (x) => 0.05 + 0.3 * wave(x) ** 1.7, wide: 0.9 }); yield* t.air({ name: "app.rain", hz: () => 4300, q: 0.5, amp: (x) => 0.045 + 0.02 * fine(x), wide: 1 });
  for (const [at, from, to, long] of [[3.2, 310, 520, 2.4], [6.4, 480, 210, 1.9], [21.5, 260, 470, 2.8], [25.2, 520, 330, 1.5]] as const) { const s = t.stroke(long); t.tone(s, 0, long, (x) => from + (to - from) * smooth(x / long) + 14 * Math.sin(x * 26), (x) => 0.35 * Math.sin(Math.PI * clamp(x / long)) ** 1.2, 0.7); t.lay(s, at, 0.32, at > 10 ? 0.5 : -0.5); }
  const chirr = t.stroke(0.3); for (let k = 0; k < 4; k++) t.tone(chirr, k * 0.055, k * 0.055 + 0.04, () => 4350, (x) => 0.3 * Math.sin(Math.PI * clamp((x - k * 0.055) / 0.04)), 0.1); for (let i = 0; i < 40; i++) if (i % 8 < 6) t.lay(chirr, i * 0.9 + t.between(0, 0.04), 0.1, 0.7);
  const bowl = t.stroke(8); t.struck(bowl, 0, [[261, 7, 0.4], [263, 7.4, 0.35], [709, 4, 0.2], [1310, 2, 0.1]], 0.05); t.lay(bowl, 12, 0.3); t.lay(bowl, 30, 0.3); yield* standing(t.sides, RATE, 0.4, { long: 1.8, bright: 3400, size: 1.6 });
  const c = new Loop("sleepapp.close", SEA, RATE), v = new Hand("sleepapp.voice", RATE), her: Person = { pitch: 192, song: 0.45, head: 1.15, slow: 1.3, breath: 0.9, press: 0.1 };
  for (const [at, what] of [[1.4, "Y UH R AY1 L IH D Z AA R HH EH1 VV IY ."], [10, "Y UH R S UH B S K R IH1 P SH AX N _ IH Z L AY1 T ."], [19, "L EH T G OW1 ."], [27.4, "R EY1 T AH S F AY1 VV S T AA1 R Z ."]] as const) { c.lay(says(v, what, her), at, 1, 0); yield; } yield* standing(c.sides, RATE, 0.4, { long: 1.4, bright: 3400 });
  return yield* layers(t.sides, c.sides, RATE, { under: 900, long: 0.9 });
}
/** The sea is switched off. */
function* ebb(): Generator<void, Sides> {
  const t = new Loop("sleepapp.stops", 2.4, RATE); const s = t.stroke(1); t.breath(s, 0, 0.7, (x) => 1600 - 1400 * x, 0.35, (x) => 0.3 * clamp(1 - x / 0.62) ** 1.5); t.breath(s, 0, 0.5, () => 4300, 0.5, (x) => 0.05 * clamp(1 - x / 0.4)); t.lay(s, 0, 1); const e = t.stroke(0.4); for (const [i, k] of [79, 67].entries()) t.tone(e, i * 0.09, 0.32, () => note(k), (x) => 0.2 * Math.min(1, (x - i * 0.09) * 200) * Math.exp(-(x - i * 0.09) * 13), 0.3); t.lay(e, 0.95, 0.7);
  yield* standing(t.sides, RATE, 0.3, { long: 0.8, bright: 3400, round: false }); return t.sides;
}
export const sleepapp: Noise = { seconds: SEA, rate: RATE, draw: sea, stops: ebb };

// People who talk: a call on speaker, somebody small with a megaphone, a pep talk through a wall, the calm voice in
// everybody's headphones, a doctorate defended before an ice machine, and a man in a tub of ice. They say real sentences;
// what stands between takes most of the words away.

import { motor, turns } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Filter, Hand, Loop, type Sides, type Stroke, TAU, clamp, note, smooth, wander } from "../tape.ts";
import { type Person, horn, says, speaker, wall } from "../voice.ts";
import { ears, layers, over, several, standing, thump } from "./kit.ts";

const RATE = 32_000;
const MAN: Person = { pitch: 112, song: 0.9, head: 1, slow: 0.95, breath: 0.2, press: 0.6 }, WOMAN: Person = { pitch: 205, song: 0.75, head: 1.16, slow: 0.95, breath: 0.3, press: 0.5 }, EAGER: Person = { pitch: 138, song: 1.1, head: 1.04, slow: 0.86, breath: 0.15, press: 0.8 };
const lift = (s: Stroke, by: number): Stroke => { for (let i = 0; i < s.length; i++) s[i]! *= by; return s; };

// ---- "Let's circle back." -------------------------------------------------------------------------------------------------

const CALL = 34;
/** Who says what, and when. Two of them always begin at the same moment. */
const SAID: readonly (readonly [at: number, who: Person, what: string])[] = [
  [0.6, MAN, "L EH1 T S S ER1 K AX L B AE1 K AO N DH AE1 T ."], [3.5, WOMAN, "K AE N EH1 VV R IY B AA D IY S IY1 M AY S K R IY1 N ?"], [6.5, EAGER, "Y UH R AO N M Y UW1 T ."],
  [8.6, MAN, "G R EY1 T K W EH1 S CH AX N ."], [11, WOMAN, "S AA1 R IY , G OW AX HH EH1 D ."], [11.15, EAGER, "S OW1 AY , N OW1 , Y UW1 G OW ."], [14.6, MAN, "Y EH1 AX , N OW1 , T OW1 T AX L IY ."],
  [18, EAGER, "K W IH1 K K W EH1 S CH AX N ."], [20.4, WOMAN, "L EH T S T EY1 K DH AE T AO1 F L AY N ."], [23.6, MAN, "AH1 B S AX L UW1 T L IY ."], [25.4, WOMAN, "IH T S AO1 N M AY P L EY1 T ."], [28.4, EAGER, "AE N D W IY R B AE1 K ."], [30.6, MAN, "L EH1 T S , AH1 , S ER1 K AX L B AE1 K ."],
];
/** Somebody has come in, or gone out: two soft notes, up or down. */
const chime = (h: Hand, up: boolean): Stroke => { const s = h.stroke(0.5); for (const [i, k] of (up ? [71, 76] : [76, 69]).entries()) h.tone(s, i * 0.13, 0.45, () => note(k), (t) => 0.22 * Math.min(1, (t - i * 0.13) * 200) * Math.exp(-(t - i * 0.13) * 9), 0.5); return s; };
function* call(): Generator<void, Layers> {
  const t = new Loop("speaker", CALL, RATE), v = new Hand("speaker.voices", RATE);
  for (const [at, who, what] of SAID) { t.lay(speaker(v, says(v, what, who)), at, 1.5, 0); yield; }
  t.lay(speaker(v, chime(v, true)), 17, 0.9); t.lay(speaker(v, chime(v, false)), 27.6, 0.8);
  // The line itself, and somebody's dog.
  yield* t.air({ name: "speaker.line", hz: () => 1700, q: 0.4, amp: () => 0.006, wide: 0.1 });
  yield* standing(t.sides, RATE, 0.35, { long: 0.45, bright: 2600, size: 0.8 });
  // He walks up and down beside it, and says "Mm-hm" to the phone.
  const c = new Loop("speaker.close", CALL, RATE), step = several(c, 5, () => thump(c, c.stroke(0.16), 0, 110, 0.08, 0.5));
  for (let i = 0; i < 52; i++) if (i % 9 < 7) c.lay(step.next(), i * 0.65 + c.between(0, 0.03), 0.18, Math.sin(i / 3) * 0.7);
  for (const at of [2.7, 10.1, 16.1, 24.6]) c.lay(says(v, "M1 HH M .", { ...MAN, pitch: 124, slow: 1.4 }), at, 0.5, 0.3);
  return yield* layers(t.sides, c.sides, RATE, { under: 900, long: 0.6 });
}
/** "Okay. Bye. Bye! Bye-bye. Bye." And then it has really been hung up. */
function* bye(): Generator<void, Sides> {
  const t = new Loop("speaker.stops", 4, RATE), v = new Hand("speaker.bye", RATE);
  for (const [at, who, what] of [[0.1, MAN, "OW K EY1 , B AY1 ."], [1.05, WOMAN, "B AY1 !"], [1.35, EAGER, "B AY1 , B AY1 ."], [2.15, MAN, "B AY1 ."]] as const) t.lay(speaker(v, says(v, what, who)), at, 1.5);
  t.lay(speaker(v, chime(v, false)), 2.75, 0.9); yield* standing(t.sides, RATE, 0.35, { long: 0.45, bright: 2600, size: 0.8, round: false }); return t.sides;
}
export const speakercall: Noise = { seconds: CALL, rate: RATE, draw: call, stops: bye };

// ---- the river --------------------------------------------------------------------------------------------------------------

const RIVER = 30, PULL = 2.5;
const COX: Person = { pitch: 265, song: 0.9, head: 1.2, slow: 0.95, breath: 0.1, press: 1 };
const CALLS = ["W AH1 N !", "T UW1 !", "TH R IY1 !", "", "L EH1 G Z !", "", "S IH1 K S , Y UH R L EY1 T !", "", "AH1 N D _ S T R OW1 K !", "S T R OW1 K !", "S T R OW1 K !", ""] as const;
function pulls(t: Loop, at: number, loud: number, clunk: () => Stroke): void {
  // Eight blades go in, nearly at once; the boat jumps; they come out and turn flat, and the seats roll back.
  for (let i = 0; i < 8; i++) { t.lay(clunk(), at + t.between(0, 0.05), loud * 0.5 * t.between(0.6, 1), -0.7 + i * 0.2, t.vary(1, 0.05)); t.lay(clunk(), at + 0.86 + t.between(0, 0.06), loud * 0.75 * t.between(0.6, 1), -0.7 + i * 0.2, t.vary(1.12, 0.05)); }
  const s = t.stroke(2.3); t.breath(s, 0.02, 1, (x) => 700 + 900 * x, 0.5, (x) => 0.5 * Math.sin(Math.PI * clamp((x - 0.02) / 0.98)) ** 0.8); t.breath(s, 0, 0.3, () => 1500, 0.5, (x) => 0.4 * Math.exp(-x * 14));
  t.breath(s, 1, 2.25, (x) => 330 + 60 * Math.sin(x * 9), 1.2, (x) => 0.24 * Math.sin(Math.PI * clamp((x - 1) / 1.25))); t.lay(s, at, loud * 0.38, -0.1);
  for (let i = 0; i < 14; i++) { const d = t.stroke(0.05), f = t.between(700, 1900); t.tone(d, 0, 0.04, (x) => f * (1 + 8 * x), (x) => 0.4 * Math.exp(-x * 110) * Math.min(1, x * 900)); t.lay(d, at + 1.05 + t.rng() * 0.9, loud * t.between(0.03, 0.14), t.between(-0.8, 0.8)); }
}
function* row(): Generator<void, Layers> {
  const t = new Loop("megaphone", RIVER, RATE), v = new Hand("megaphone.cox", RATE), clunk = several(t, 7, () => { const s = t.stroke(0.14); t.struck(s, 0, [[t.vary(310, 0.07), 0.05, 0.5], [t.vary(760, 0.07), 0.035, 0.4], [t.vary(1580, 0.07), 0.02, 0.25]], 0.001); return t.burst(s, { at: 0, rise: 0.001, fall: 0.03, hz: 1200, q: 0.6, amp: 0.4 }); }).next;
  const swell = wander(t, 4, RIVER); yield* t.air({ name: "river", hz: (x) => 420 + 300 * swell(x), q: 0.6, amp: (x) => 0.016 + 0.014 * swell(x), wide: 1 });
  for (let i = 0; i < 12; i++) { pulls(t, i * PULL + 0.35, 1, clunk); const w = CALLS[i]!; if (w !== "") t.lay(horn(v, says(v, w, COX)), i * PULL + (w.length > 12 ? 1.35 : 0.2), 1.05, 0.3); yield; }
  // It comes back from the other bank.
  yield* standing(t.sides, RATE, 0.3, { long: 1.3, bright: 2200, size: 2.6 });
  const c = new Loop("megaphone.close", RIVER, RATE), huff = [c.breath(c.stroke(0.5), 0, 0.45, () => 1000, 1.2, (x) => 0.6 * Math.sin(Math.PI * clamp(x / 0.45)) ** 1.5), c.breath(c.stroke(0.5), 0, 0.45, () => 1300, 1.2, (x) => 0.6 * Math.sin(Math.PI * clamp(x / 0.45)) ** 1.5)];
  for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) c.lay(huff[k % 2]!, i * PULL + 0.95 + c.between(0, 0.09), 0.25 * c.between(0.5, 1), -0.7 + k * 0.4, c.vary(1, 0.1));
  return yield* layers(t.sides, c.sides, RATE, { under: 1300, long: 1.6, dry: 0.9 });
}
/** "Weigh enough." It is what one says to a boat so that it stops: eight oars come up, and it runs on by itself, dripping. */
function* enough(): Generator<void, Sides> {
  const t = new Loop("megaphone.stops", 5.2, RATE), v = new Hand("megaphone.enough", RATE);
  t.lay(horn(v, says(v, "W EY1 AX N AH1 F .", { ...COX, slow: 1.25, song: 0.5 })), 0.05, 1, 0.3);
  const s = t.stroke(4.6); t.breath(s, 0.3, 4.4, (x) => 520 - 60 * x, 0.8, (x) => 0.2 * Math.min(1, (x - 0.3) * 3) * Math.exp(-(x - 0.3) * 1.1)); t.lay(s, 0, 1);
  for (let i = 0; i < 26; i++) { const d = t.stroke(0.05), f = t.between(700, 1900); t.tone(d, 0, 0.04, (x) => f * (1 + 8 * x), (x) => 0.4 * Math.exp(-x * 110) * Math.min(1, x * 900)); const u = t.rng() ** 1.7; t.lay(d, 1.1 + u * 3, 0.13 * (1 - u * 0.7), t.between(-0.8, 0.8)); }
  yield* standing(t.sides, RATE, 0.3, { long: 1.3, bright: 2200, size: 2.6, round: false }); return t.sides;
}
export const megaphone: Noise = { seconds: RIVER, rate: RATE, draw: row, stops: enough };

// ---- through a wall ------------------------------------------------------------------------------------------------------------

const PEP = 31;
export const clap = (h: Hand): Stroke => { const s = h.stroke(0.08), f = h.between(850, 1500); h.burst(s, { at: 0, rise: 0.0006, fall: 0.022, hz: f, q: 1.1, amp: 0.9 }); return h.burst(s, { at: 0, rise: 0.0004, fall: 0.012, hz: f * 2.4, q: 0.6, amp: 0.5 }); };
/** All of them at once, and not quite. */
function crowd(t: Loop, v: Hand, at: number, what: string, loud: number, many = 6): void { for (let i = 0; i < many; i++) t.lay(says(v, what, { pitch: [122, 190, 140, 215, 108, 168][i % 6]! * v.vary(1, 0.05), song: 0.8, head: [1, 1.15, 1.04, 1.18, 0.98, 1.1][i % 6]!, slow: v.between(0.92, 1.06), breath: 0.2, press: 0.9 }), at + v.between(0, 0.06), loud, -0.75 + i * 0.3); }
function claps(t: Loop, from: number, long: number, many: number, loud: number, hands: () => Stroke): void { for (let i = 0; i < many; i++) { const each = t.between(0.19, 0.27), pan = t.between(-0.9, 0.9), l = loud * t.between(0.4, 1); for (let at = t.rng() * 0.2; at < long * t.between(0.75, 1); at += each * t.vary(1, 0.05)) t.lay(hands(), from + at, l * clamp((long - at) / 0.7), pan, 1); } }
function* rally(): Generator<void, Layers> {
  const t = new Loop("peptalk", PEP, RATE), v = new Hand("peptalk.voices", RATE), hands = several(t, 12, () => clap(t)).next, boss: Person = { ...EAGER, pitch: 150, press: 1, song: 1.2 };
  const says1 = (at: number, what: string): void => t.lay(says(v, what, boss), at, 0.62, 0);
  says1(0.5, "HH UW1 IH Z R EH1 D IY ?"); crowd(t, v, 2, "W IY1 AA R !", 0.24); yield;
  says1(3.6, "AY K AE1 N T HH IY1 R Y UW !"); crowd(t, v, 5.3, "W IY1 AA1 R !", 0.36); yield;
  for (let i = 0; i < 3; i++) { says1(7.6 + i * 1.1, "Y EH1 S !"); for (let k = 0; k < 6; k++) t.lay(hands(), 8.15 + i * 1.1 + t.between(0, 0.03), 0.4, -0.75 + k * 0.3); }
  claps(t, 11.2, 3.6, 7, 0.34, hands); yield;
  says1(15.9, "W AH1 T D UW W IY S EY1 T UW S L IY1 P ?"); crowd(t, v, 18.2, "L EY1 T ER !", 0.36); yield;
  says1(20.2, "AH1 N D HH UW1 D IH D DH AE T ?"); crowd(t, v, 22, "W IY1 D IH D !", 0.34);
  // There is a gong, for when somebody has sold something.
  const gong = t.stroke(6); t.struck(gong, 0, [[97.5, 5.5, 0.6], [146, 4.6, 0.4], [203, 4, 0.45], [271, 3.2, 0.35], [352, 2.6, 0.3], [467, 2, 0.24], [611, 1.4, 0.18], [823, 0.9, 0.12]], 0.02); t.lay(gong, 24, 0.5); claps(t, 24.5, 3.4, 8, 0.32, hands);
  yield* standing(t.sides, RATE, 0.5, { long: 0.8, bright: 2800, size: 1.2 });
  // The wall: near, there is less of it.
  const w = new Loop("peptalk.wall", PEP, RATE); w.l.set(t.l); w.r.set(t.r); wall(w, w.l, 720); wall(w, w.r, 720); yield;
  const c = new Loop("peptalk.close", PEP, RATE); c.l.set(t.l); c.r.set(t.r); c.through(c.l, "high", 700); c.through(c.r, "high", 700);
  return yield* layers(w.sides, c.sides, RATE, { under: 480, long: 0.7 });
}
/** The clapping comes to an end, one hand after another. One is late. The door. */
function* good(): Generator<void, Sides> {
  const t = new Loop("peptalk.stops", 3.6, RATE), v = new Hand("peptalk.good", RATE), hands = several(t, 8, () => clap(t)).next;
  claps(t, 0, 1.3, 7, 0.4, hands); for (const at of [1.95, 2.2]) t.lay(hands(), at, 0.3, 0.4); t.lay(says(v, "OW K EY1 .", { ...EAGER, pitch: 130 }), 1.4, 0.3);
  const door = t.stroke(0.4); thump(t, door, 0, 92, 0.2, 1); t.struck(door, 0.01, [[640, 0.03, 0.2], [1500, 0.02, 0.15]]); t.lay(door, 2.85, 0.7, -0.4);
  yield; for (const x of t.sides) { const f = new Filter(RATE, 1100, 0.6); for (let i = 0; i < x.length; i++) x[i] = f.put(x[i]!).low * 1.3 + x[i]! * 0.15; } return t.sides;
}
export const peptalk: Noise = { seconds: PEP, rate: RATE, draw: rally, stops: good };

// ---- "Day two thousand one hundred and ninety." ---------------------------------------------------------------------------------

const CALM = 38;
const SLOANE: Person = { pitch: 188, song: 0.42, head: 1.15, slow: 1.28, breath: 0.75, press: 0.2 };
const DAYS: readonly (readonly [number, string])[] = [[1, "D EY1 _ T UW1 TH AW Z AX N D , W AH1 N HH AH N D R AX D , AX N D N AY1 N T IY ."], [8.6, "B R IY1 DH IH1 N ."], [13.6, "Y UW AA R N AA1 T B IH HH AY1 N D ."], [19.4, "B R IY1 DH AW1 T ."], [24.6, "Y UW AA R EH1 N AH F ."], [29.8, "AH1 N D _ B IH G IH1 N AX G EH N ."]];
/** What lies under it: two glass bowls that nearly agree. */
function bowls(t: Loop, loud: number): void { for (const [hz, amp, beat] of [[196, 0.5, 0.21], [293.66, 0.32, 0.13], [392, 0.2, 0.34], [587.33, 0.08, 0.26]] as const) { const k = Math.round(hz * t.seconds) / t.seconds, m = Math.max(1, Math.round(beat * t.seconds)) / t.seconds; for (let i = 0; i < t.n; i++) { const x = i / t.rate, v = loud * amp * (0.55 + 0.45 * Math.sin(TAU * m * x + hz)) * Math.sin(TAU * k * x); t.l[i]! += v * (0.7 + 0.3 * Math.sin(TAU * m * x)); t.r[i]! += v * (0.7 - 0.3 * Math.sin(TAU * m * x)); } } }
function* calm(): Generator<void, Layers> {
  const t = new Loop("calmvoice", CALM, RATE), v = new Hand("calmvoice.voice", RATE);
  for (const [at, what] of DAYS) { t.lay(says(v, what, SLOANE), at, 0.9); yield; }
  bowls(t, 0.05); yield* t.air({ name: "calm.sea", hz: (x) => 700 + 300 * Math.sin((TAU * 4 * x) / CALM), q: 0.4, amp: (x) => 0.018 * (0.5 + 0.5 * Math.sin((TAU * 4 * x) / CALM)), wide: 1 });
  yield* standing(t.sides, RATE, 0.45, { long: 1.6, bright: 3400, size: 1.5 });
  // Out of the phones of forty people it is only its teeth.
  const c = new Loop("calmvoice.close", CALM, RATE); for (let i = 0; i < 5; i++) for (const [at, what] of DAYS) { if ((i + Math.round(at)) % 2 === 0) continue; const s = says(v, what, SLOANE); v.through(s, "high", 2600, 0.8); c.lay(s, at + 0.12 + i * 0.11, 0.6, -0.9 + i * 0.45); yield; }
  return yield* layers(t.sides, c.sides, RATE, { under: 700, long: 0.9 });
}
/** She falls asleep in the middle of a sentence. */
function* asleep(): Generator<void, Sides> {
  const t = new Loop("calmvoice.stops", 7.4, RATE), v = new Hand("calmvoice.asleep", RATE), long = says(v, "D EY1 _ T UW1 TH AW Z AX N D , W AH1 N HH AH N .", { ...SLOANE, slow: 1.45 });
  // The voice sinks and thins out while she speaks.
  for (let i = 0; i < long.length; i++) long[i]! *= 1 - 0.8 * smooth((i / long.length - 0.45) / 0.55); t.lay(long, 0, 0.9, 0, 0.97);
  const from = long.length / RATE + 0.2; for (const [i, at] of [from, from + 1.75].entries()) { const s = t.stroke(1.7), l = 0.5 - i * 0.22; t.breath(s, 0, 0.75, () => 900, 1.3, (x) => 0.16 * l * Math.sin(Math.PI * clamp(x / 0.75))); t.breath(s, 0.85, 1.65, () => 620, 1.1, (x) => 0.2 * l * Math.sin(Math.PI * clamp((x - 0.85) / 0.8)) ** 0.8); t.lay(s, at, 1); }
  yield* standing(t.sides, RATE, 0.4, { long: 1.4, bright: 3000, size: 1.5, round: false }); const end = Math.min(t.n, Math.round((from + 3.4) * RATE)); return [t.l.slice(0, end), t.r.slice(0, end)];
}
export const calmvoice: Noise = { seconds: CALM, rate: RATE, draw: calm, stops: asleep };

// ---- a doctorate ------------------------------------------------------------------------------------------------------------------

const DEFENCE = 32;
const cube = (h: Hand): Stroke => { const s = h.stroke(0.12), f = h.vary(1, 0.15); h.struck(s, 0, [[980 * f, 0.03, 0.5], [2140 * f, 0.03, 0.45], [3700 * f, 0.018, 0.3]], 0.0004); return h.burst(s, { at: 0, rise: 0.0005, fall: 0.016, hz: 2300 * f, q: 0.6, amp: 0.6 }); };
function falls(t: Loop, at: number, many: number, loud: number, next: () => Stroke): void { for (let i = 0; i < many; i++) t.lay(next(), at + 0.45 * t.rng() ** 1.5 + (t.chance(0.2) ? t.rng() * 0.5 : 0), loud * t.between(0.25, 1), t.between(-0.3, 0.3), t.vary(0.9, 0.15)); const b = t.stroke(0.4); thump(t, b, 0, 130, 0.25, 0.7); t.lay(b, at, loud); }
function* defends(): Generator<void, Layers> {
  const t = new Loop("icemachine", DEFENCE, RATE), n = t.n, out = new Float32Array(n), v = new Hand("icemachine.doctor", RATE), next = several(t, 9, () => cube(t)).next, him: Person = { ...EAGER, pitch: 128, song: 0.8, slow: 1 };
  yield* motor(out, RATE, "ice.hum", turns(n, RATE, () => 29.6, true), { lines: [[1, 0.02], [2, 0.06], [4, 0.05], [6, 0.022], [8, 0.014], [12, 0.01]], loud: () => 1, air: [420, 0.5, 0.08], rough: 0.8, round: true }); over(t.sides, ears(out, RATE));
  falls(t, 5.2, 26, 0.6, next); falls(t, 21.4, 30, 0.6, next); yield;
  for (const [at, what] of [[0.6, "AE Z Y UW K AE1 N S IY , AO N S L AY1 D F AO1 R T IY ."], [7.2, "DH AE T IH Z AX N EH1 K S AX L AX N T K W EH1 S CH AX N ."], [11.8, "AY D OW1 N T N OW1 ."], [15, "AH1 , F ER1 DH ER R IY1 S ER CH , IH Z N IY1 D AX D ."], [24.2, "TH AE1 NG K Y UW . Y EH1 S . DH AX M AH SH IY1 N , IH N DH AX B AE1 K ."]] as const) { t.lay(says(v, what, him), at, 0.36, -0.35); yield; }
  yield* standing(t.sides, RATE, 0.6, { long: 0.9, bright: 2600, size: 1.1 });
  const c = new Loop("icemachine.close", DEFENCE, RATE); for (let i = 0; i < 90; i++) { const d = c.stroke(0.05), f = c.between(600, 1500); c.tone(d, 0, 0.04, (x) => f * (1 + 9 * x), (x) => 0.4 * Math.exp(-x * 100) * Math.min(1, x * 900)); c.lay(d, c.rng() * DEFENCE, 0.3 * c.rng(), c.between(-0.4, 0.4)); }
  return yield* layers(t.sides, c.sides, RATE, { under: 700, long: 0.9 });
}
/** It shudders, lets go of all it has, and is off. "Any questions?" */
function* granted(): Generator<void, Sides> {
  const long = 4.2, t = new Loop("icemachine.stops", long, RATE), n = t.n, out = new Float32Array(n), v = new Hand("icemachine.any", RATE), next = several(t, 9, () => cube(t)).next, run = (x: number): number => clamp(1 - (x - 0.25) / 0.5);
  yield* motor(out, RATE, "ice.hum", turns(n, RATE, (x) => 29.6 * (0.3 + 0.7 * run(x)), false), { lines: [[1, 0.02], [2, 0.06], [4, 0.05], [6, 0.022], [8, 0.014], [12, 0.01]], loud: (x) => run(x) * (1 + 0.8 * Math.sin(x * 70) * clamp(x * 4)), air: [420, 0.5, 0.08], rough: 0.8 }); over(t.sides, ears(out, RATE));
  falls(t, 0.75, 34, 0.7, next); t.lay(next(), 2.05, 0.4, 0.2); t.lay(says(v, "EH1 N IY K W EH1 S CH AX N Z ?", { ...EAGER, pitch: 128 }), 2.5, 0.36, -0.35);
  yield* standing(t.sides, RATE, 0.6, { long: 0.9, bright: 2600, size: 1.1, round: false }); return t.sides;
}
export const icemachine: Noise = { seconds: DEFENCE, rate: RATE, draw: defends, stops: granted };

// ---- a man in a tub of ice ---------------------------------------------------------------------------------------------------------

const TUB = 27;
/** He screams: all of the throat at once, and it breaks. */
function screams(v: Hand, pitch: number, slow: number): Stroke { const s = says(v, "AAH1 !", { ...LOUD, pitch, slow, song: 0.7 }); v.through(s, "high", 500, 0.6); for (let i = 0; i < s.length; i++) { const t = i / RATE; s[i] = Math.tanh(s[i]! * 5 * (0.85 + 0.15 * Math.sin(t * 190 + 3 * Math.sin(t * 37)))) * 0.5; } return v.breath(s, 0.05, s.length / RATE - 0.2, () => 2600, 0.6, () => 0.05); }
const LOUD: Person = { pitch: 330, song: 0.9, head: 1.03, slow: 1, breath: 0.35, press: 1, rough: 0.55 };
/** Water that is pushed about, and what swims in it. */
function slosh(t: Loop, at: number, long: number, loud: number, next: () => Stroke): void {
  const s = t.stroke(long); t.breath(s, 0, long, (x) => 480 + 700 * Math.sin(Math.PI * clamp(x / long)), 0.7, (x) => 0.5 * Math.sin(Math.PI * clamp(x / long)) ** 1.4 * (0.7 + 0.3 * Math.sin(x * 23))); t.breath(s, long * 0.3, long, () => 2600, 0.5, (x) => 0.2 * Math.sin(Math.PI * clamp((x - long * 0.3) / (long * 0.7))) ** 2); t.lay(s, at, loud, t.between(-0.3, 0.3));
  for (let i = 0; i < long * 9; i++) { t.lay(next(), at + t.rng() * long, loud * 0.3 * t.between(0.2, 1), t.between(-0.6, 0.6), t.vary(1.2, 0.15)); const d = t.stroke(0.06), f = t.between(380, 1100); t.tone(d, 0, 0.05, (x) => f * (1 + 10 * x), (x) => 0.4 * Math.exp(-x * 70) * Math.min(1, x * 700)); t.lay(d, at + t.rng() * long, loud * 0.4 * t.rng(), t.between(-0.6, 0.6)); }
}
function* tub(): Generator<void, Layers> {
  const t = new Loop("icebath", TUB, RATE), v = new Hand("icebath.man", RATE), next = several(t, 9, () => cube(t)).next;
  slosh(t, 0.2, 1.3, 0.8, next); for (const at of [2.4, 6.1, 9.3, 12.2, 17.6, 20.3, 24.9]) slosh(t, at, t.between(0.6, 1.2), 0.3, next); slosh(t, 14.1, 1.5, 0.85, next); yield;
  // First the breath, short and shorter; then all of it. The second time is for the camera, and longer.
  for (const [from, many] of [[1.1, 6], [15.2, 5]] as const) for (let i = 0; i < many; i++) t.lay(says(v, "HH AH1 !", { ...LOUD, pitch: 190 + i * 16, slow: 0.85, rough: 0.25, breath: 0.8 }), from + i * (0.5 - i * 0.02), 0.34 + i * 0.03);
  t.lay(screams(v, 430, 7.5), 4.15, 0.42); yield; t.lay(screams(v, 480, 10), 17.7, 0.46); yield;
  t.lay(says(v, "L EH1 T S G OW1 !", { ...EAGER, pitch: 175, press: 1 }), 7.4, 0.42); t.lay(says(v, "D IH1 D Y UW G EH T DH AE1 T ?", { ...EAGER, pitch: 150 }), 10.8, 0.34); t.lay(says(v, "W AH1 N M AO1 R !", { ...EAGER, pitch: 165, press: 1 }), 13, 0.42); t.lay(says(v, "AY1 F IY1 L G R EY1 T .", { ...EAGER, pitch: 160, rough: 0.3, slow: 1.1 }), 22.2, 0.36);
  yield* t.air({ name: "tub.air", hz: () => 500, q: 0.4, amp: () => 0.006, wide: 1 }); yield* standing(t.sides, RATE, 0.25, { long: 0.6, bright: 2800, size: 1.4 });
  const c = new Loop("icebath.close", TUB, RATE); for (let i = 0; i < 26; i++) { const s = c.stroke(0.5), into = i % 2 === 0; c.breath(s, 0, 0.4, () => (into ? 2100 : 1300), 1.2, (x) => (0.5 + 0.3 * Math.sin(x * 130)) * Math.sin(Math.PI * clamp(x / 0.4)) ** 1.4); c.lay(s, i * (TUB / 26) + 0.1, into ? 0.5 : 0.7, 0.1); }
  for (let i = 0; i < 50; i++) c.lay(next(), c.rng() * TUB, 0.25 * c.rng(), c.between(-0.5, 0.5), 1.25);
  return yield* layers(t.sides, c.sides, RATE, { under: 1200, long: 0.9 });
}
/** He gets out. It runs off him, and he can't find the towel. */
function* out(): Generator<void, Sides> {
  const t = new Loop("icebath.stops", 4, RATE), v = new Hand("icebath.out", RATE), next = several(t, 9, () => cube(t)).next; slosh(t, 0, 1.1, 0.8, next);
  const s = t.stroke(1.8); t.breath(s, 0, 1.7, () => 3100, 0.5, (x) => 0.3 * Math.min(1, x * 6) * Math.exp(-x * 2.4)); t.lay(s, 0.6, 0.7); for (let i = 0; i < 4; i++) { const f = t.stroke(0.15); t.burst(f, { at: 0, rise: 0.002, fall: 0.03, hz: 900, q: 0.6, amp: 0.9 }); t.burst(f, { at: 0.01, rise: 0.003, fall: 0.05, hz: 2600, q: 0.5, amp: 0.4 }); t.lay(f, 1.3 + i * 0.26, 0.4 - i * 0.06, -0.1 + i * 0.2); }
  t.lay(says(v, "HH UW1 _ HH UW HH UW HH UW .", { ...LOUD, pitch: 170, rough: 0.2, slow: 0.9 }), 1.7, 0.3, 0.3);
  yield* standing(t.sides, RATE, 0.25, { long: 0.6, bright: 2800, size: 1.4, round: false }); return t.sides;
}
export const icebath: Noise = { seconds: TUB, rate: RATE, draw: tub, stops: out };

// What is played where. The fight's piece is Shchedryk as a motor, and the limit is how many play it: with each card fewer do, and at
// nothing the four notes and a clock are left. The dry turn stands on D and wants to go home; the reset is where it does.

import type { Piece, Where } from "./band.ts";
import { type Act, type Part, type Score, type Told, by } from "./hands.ts";
import { mulberry32 } from "../../../../packages/shell/src/audio/synth.ts";
import { FOUR, JINGLE, PLUM, REST_YE, SHCHEDRYK, SILENT, keyOf, played } from "./tunes.ts";

/**
 * What the music follows. `dark`: windows of the first page. `desk`: which one of the night it is, and `act` where. `turn`: full, middle, dry.
 * `foes`: they are at it. `wide`: a present was opened, and the clock has not come round since. In the last fight `gives` is what the clock gave
 * last, and `back` how many have given theirs back. `end`: where a night that is won stands.
 */
export const tonight = { lights: 10, turn: 1 as 1 | 2 | 3, foes: false, wide: false, dark: 0, act: 1 as Act, desk: 0, gives: 10, back: 0, end: "roofs" as "roofs" | "house" | "page" };

const n = (on: Part, at: number, key: string | number, hard: number, held?: number): Told => ({ on, at, key: typeof key === "number" ? key : keyOf(key), hard, ...(held === undefined ? {} : { held }) });
const nth = <T>(of: readonly T[], i: number): T => of[((i % of.length) + of.length) % of.length]!;

// ---- the fight ---------------------------------------------------------------------------------------------------------

/** A chord: what the string has, and three keys for the piano, from below. */
type Chord = readonly [low: string, a: string, b: string, c: string];
const CHORDS = {
  Gm: ["G1", "G3", "Bb3", "D4"], F: ["F1", "A3", "C4", "F4"], Eb: ["Eb2", "G3", "Bb3", "Eb4"], D: ["D2", "F#3", "A3", "D4"], Ds: ["D2", "G3", "A3", "D4"],
  Cm: ["C2", "G3", "C4", "Eb4"], CmD: ["D2", "G3", "C4", "Eb4"], Am: ["A1", "G3", "C4", "Eb4"], Bb: ["Bb1", "F3", "Bb3", "D4"], GmBb: ["Bb1", "G3", "Bb3", "D4"], Dm: ["D2", "F3", "A3", "D4"], GmD: ["D2", "G3", "Bb3", "D4"],
} as const satisfies Record<string, Chord>;
type Has = keyof typeof CHORDS;
type Way = readonly [Has, Has, Has, Has];
/** What lies over the motor for four bars, and what under it by the turn. */
type Form = "goes" | "answers" | "calls" | "runs" | "none";
const UNDER: Readonly<Record<1 | 2 | 3, Readonly<Record<Form, readonly Way[]>>>> = {
  1: { goes: [["Gm", "F", "Eb", "Ds"], ["Gm", "Dm", "Eb", "D"]], answers: [["Gm", "Gm", "Eb", "F"], ["Gm", "Bb", "Eb", "Bb"]], calls: [["Cm", "Gm", "Am", "Gm"]], runs: [["D", "Gm", "D", "Gm"]], none: [["Gm", "Gm", "Eb", "F"], ["Gm", "F", "Eb", "Ds"]] },
  2: { goes: [["Eb", "Dm", "Cm", "Ds"], ["Cm", "GmBb", "Eb", "Ds"]], answers: [["Eb", "Eb", "Cm", "Cm"], ["GmBb", "Cm", "Eb", "Am"]], calls: [["Cm", "GmBb", "Am", "Eb"]], runs: [["D", "Eb", "D", "Cm"]], none: [["Cm", "Cm", "Eb", "Eb"], ["Eb", "Cm", "Am", "Ds"]] },
  3: { goes: [["GmD", "Ds", "CmD", "Ds"]], answers: [["GmD", "GmD", "Ds", "Ds"]], calls: [["CmD", "GmD", "CmD", "Ds"]], runs: [["D", "GmD", "D", "Ds"]], none: [["GmD", "Ds", "GmD", "D"]] },
};
const WIDE: readonly Way[] = [["Eb", "Bb", "F", "Gm"], ["Eb", "F", "Bb", "Bb"]];
/** What a full limit opens with, a different one each time, and what comes after it. */
const OPENS: readonly Form[] = ["goes", "calls", "answers"];
const AFTER: readonly Form[] = ["answers", "runs", "goes", "calls", "none", "answers", "goes", "runs"];
/** How the piano keeps the motor going: which of its three keys on which half beat; `.` none. */
const MOTORS = ["021021", ".1.2.1", "0.12.1", "012.21", "0.20.1"] as const;

/** From how many lights on each of them plays. The box and the clock always do. */
const PLAYS = { bass: 1, motor: 3, floor: 4, tune: 5, celesta: 7, bell: 9 } as const;
/** After so many bars with nothing done he thinks, and it plays for one who thinks: thinner, softer, whole stretches of it with hardly anybody. */
const THINKS = 14;
const THIN = ["soft", "far", "low", "still", "soft", "canon"] as const;

/** The four notes half a bar behind, round the bar. */
const late = (up: number, hard: number): Told[] => played(FOUR, "celesta", { up, hard }).map((t) => ({ ...t, at: (t.at + 1.5) % 3 }));
/** `under`: the chord of this bar where another tune is over it, and then the motor has none of its own. */
function motor({ bar, round, since }: Where, under?: Has): Told[] {
  const { lights, turn, foes, wide } = tonight, four = Math.floor(bar / 4), in4 = bar % 4, rng = mulberry32(bar * 7919 + round * 104_729);
  const opens = wide && bar < 8, thinks = since >= THINKS && !opens, thin = thinks ? nth(THIN, Math.floor((since - THINKS) / 8)) : null;
  const form: Form = under !== undefined ? "none" : opens ? "goes" : bar < 4 ? nth(OPENS, round) : nth(AFTER, four + round * 3);
  const way = opens ? nth(WIDE, four) : nth(UNDER[turn][form], four + round), chord = CHORDS[under ?? way[in4]!], [, a, b, c] = chord, low = under !== undefined && turn === 3 ? "D2" : chord[0];
  const has = (v: keyof typeof PLAYS): boolean => lights >= PLAYS[v], out: Told[] = [], loud = (opens ? 1.12 : 1) * (thinks ? 0.84 : 1) * (0.97 + 0.06 * rng());
  /** Nobody is where a blow falls: while they are at it the tune and what glitters are silent. */
  const sings = !foes && !thinks, nears = foes && turn === 3;

  // The clock: under everything while all play, and what is left when nobody does.
  const ticks = lights === 0 ? 1 : lights <= 3 ? 0.8 : 0.58;
  for (let i = 0; i < 3; i++) out.push(n(i === 0 ? "tick" : "tock", i, 60, ticks * (i === 0 ? 1 : 0.8)));
  if (nears) for (let i = 0; i < 3; i++) out.push(n("tick", i + 0.5, 62, ticks * 0.7));

  // The four notes.
  const rests = lights === 0 ? bar % 2 === 1 : thin === "low" || thin === "far" || (thin === "still" && in4 !== 0);
  // Alone they ring; among the others each is stopped by the next but one, or they would stand in the air for twenty minutes. Now and then the piano has them, lower.
  const lent = lights >= PLAYS.tune && !opens && sings && (form === "none" || form === "answers") && (four + round) % 2 === 1;
  if (!rests && !lent) out.push(...played(FOUR, "box", { up: 12, hard: 0.62 * loud, ...(lights === 0 ? {} : { held: 1.3 }) }));
  if (lent) out.push(...played(FOUR, "voice", { hard: 0.6 * loud, held: 0.9 }));
  if (opens) out.push(...played(FOUR, "celesta", { up: 24, hard: 0.6 }));

  // The string: the ground, and the dry turn's one note that will not go.
  if (nears && since < 6) for (let i = 0; i < 6; i++) out.push(n("bass", i / 2, "D2", Math.min(0.95, 0.4 + since * 0.12 + i * 0.035), 0.4));
  else if (has("bass") && thin !== "canon") {
    out.push(n("bass", 0, low, 0.8 * loud, foes ? 1.4 : 2.2));
    if (opens) out.push(n("bass", 0, keyOf(low) + 12, 0.48, 2.6));
    if (!foes && !thinks && (bar + round) % 2 === 0) out.push(n("bass", 1.5, keyOf(low) + (in4 === 2 ? 12 : 7), 0.5 * loud, 0.7));
    if (!foes && !thinks && in4 === 3) out.push(n("bass", 2.5, keyOf(low) + 7, 0.46 * loud, 0.4));
  }

  // The piano, muted: the motor. With a present its chords stand open.
  const keys = [a, b, c] as const;
  if (has("motor") && opens) for (const [i, k] of keys.entries()) out.push(n("piano", i * 0.02, k, 0.56, 2.8), n("piano", 1.5, keyOf(k) + (i === 0 ? 12 : 0), 0.4, 1.3));
  else if (has("motor") && !["far", "still"].includes(thin ?? ""))
    [...nth(foes ? [".1.2.."] : MOTORS, thin === "low" ? 4 : four + round + turn)].forEach((k, i) => {
      if (k !== ".") out.push(n("piano", i / 2, keyOf(keys[Number(k) as 0 | 1 | 2]) - (thin === "low" ? 12 : 0), (i % 3 === 0 ? 0.56 : 0.42) * loud, 0.32));
    });

  if (has("floor") && !thinks && (bar % 2 === 0 || opens)) out.push(n("floor", 0, 59 + (bar % 5) * 0.6, (foes ? 0.5 : 0.62) * loud));
  if (has("floor") && !thinks && !foes && in4 === 3) out.push(n("floor", 1.5, 63, 0.4 * loud));

  // The tune over it, an octave under the box.
  if (has("tune") && sings) {
    const touch = { hard: 0.66 * loud, held: 0.95 }, at4 = in4 * 3;
    if (form === "goes") for (const t of played(SHCHEDRYK.goes, "voice", { ...touch, from: at4, to: at4 + 3 })) out.push(t, { ...t, key: t.key - 12, hard: t.hard * 0.7 });
    if (form === "answers") out.push(...played(SHCHEDRYK.answers, "voice", touch));
    if (form === "calls") out.push(...played(SHCHEDRYK.calls, "voice", { ...touch, up: -12, from: at4, to: at4 + 3, hard: 0.74 * loud }));
    if (form === "runs") out.push(...played(SHCHEDRYK.runs, "voice", { ...touch, from: at4 % 6, to: (at4 % 6) + 3 }));
  }

  // What glitters: off the beat, or the four notes half a bar late, where none of them rubs against the box, or down the chord.
  if (has("celesta") && sings) {
    const how = opens ? 2 : (four + round * 2) % 3, high = keys.map((k) => keyOf(k) + 24);
    if (how === 0) for (const [i, k] of [2, 1, 2].entries()) out.push(n("celesta", i + 0.5, high[k]!, 0.44 * loud));
    if (how === 1) out.push(...late(24, 0.42 * loud));
    if (how === 2) for (let i = 0; i < (opens ? 12 : 6); i++) out.push(n("celesta", opens ? i / 4 : i / 2, high[2 - (i % 3)]! + (i % 6 < 3 ? 12 : 0) - (opens && i > 5 ? 12 : 0), (opens ? 0.4 : 0.36) * loud));
  }
  if (thin === "canon" && lights > 0) out.push(...late(12, 0.36));
  if (thin === "far" && in4 < 2) out.push(...played(FOUR, "celesta", { slow: 2, up: 12, hard: 0.44, from: in4 * 1.5, to: (in4 + 1) * 1.5 }));

  // The bell: that the limit is whole. It is struck as it becomes so, whatever is left of it afterwards.
  if (bar === 0 && round > 0) out.push(...(wide ? [n("bell", 0, "Eb3", 0.8), n("bell", 0, "Bb3", 0.55)] : [n("bell", 0, "G3", 1), n("bell", 0, "G2", 0.75)]), n("spring", 0, "D4", 0.7));
  else if (opens) out.push(n("bell", 0, nth(["Eb3", "Bb3", "F3", "G3", "Eb4", "F3", "Bb3", "D4"], bar), 0.7), n("bell", 1.5, nth(["G4", "F4", "C4", "Bb3", "Bb3", "C4", "D4", "F4"], bar), 0.45));
  else if ((has("bell") || thin === "still") && in4 === 0) out.push(n("bell", 0, chord === CHORDS.D ? "D4" : "G3", 0.6 * loud));
  else if (has("bell") && in4 === 2 && !thinks) out.push(n("spring", 0, "D4", 0.4 * loud));
  return out;
}
const FIGHT: Score = { bpm: 120, beats: 3, bar: motor, room: 1.5 };

// ---- a boss ------------------------------------------------------------------------------------------------------------

/** Half a bar is a beat of the tune: thirty-eight bars of it, each with its chord, then ten in which only the motor turns. */
const UNDER_IT: readonly Has[] = [
  "Gm", "GmBb", "Eb", "F", "Bb", "Dm", "F", "D", "Gm", "Bb", "Cm", "F", "Bb", "Am", "F", "D",
  "Gm", "Cm", "Eb", "Gm", "Cm", "GmBb", "Bb", "F", "F", "Gm", "GmBb", "Cm", "Am", "Gm", "Cm", "F", "F", "Eb", "Gm", "Cm", "Ds", "Gm",
  "Gm", "Dm", "Eb", "D", "Cm", "Gm", "Am", "Bb", "Cm", "D",
];
function boss(w: Where): Told[] {
  // Each reset takes it up a phrase further on.
  const at = (w.bar + w.round * 8) % UNDER_IT.length, beat = at * 2;
  const all = motor({ ...w, since: Math.min(w.since, THINKS - 1) }, UNDER_IT[at]).filter((t) => t.on !== "bell");
  for (const t of played(REST_YE, "tolls", { from: beat, to: beat + 2, slow: 1.5, up: -12, hard: 0.86 })) all.push(t, ...(t.at === 0 ? [{ ...t, key: t.key - 12, hard: 0.5 }] : []));
  return all;
}
const BOSS: Score = { bpm: 132, beats: 3, bar: boss, room: 1.8 };

// ---- the last fight ----------------------------------------------------------------------------------------------------

/** All of Shchedryk from its first bar to its last, four bars a line: what is sung there, and over what. */
const SONG: readonly (readonly [Form | "ends", Way])[] = [
  ["none", ["Gm", "Gm", "Gm", "Gm"]], ["none", ["Gm", "F", "Eb", "Ds"]], ["goes", ["Gm", "F", "Eb", "Ds"]], ["answers", ["Gm", "Gm", "Eb", "F"]], ["answers", ["Gm", "Bb", "Eb", "Bb"]],
  ["calls", ["Cm", "Gm", "Am", "Gm"]], ["calls", ["Cm", "GmBb", "Am", "Gm"]], ["runs", ["D", "Gm", "D", "Gm"]], ["runs", ["D", "GmD", "D", "Gm"]],
  ["goes", ["Gm", "F", "Eb", "Ds"]], ["answers", ["Gm", "Gm", "Eb", "F"]], ["goes", ["Gm", "Dm", "Eb", "Ds"]], ["ends", ["Gm", "Gm", "Gm", "Gm"]], ["none", ["Gm", "Gm", "Gm", "Gm"]],
];
/** He sits on the clock, so the clock has the four notes first: when they fall, and how they go down. */
const LEADS = [0, 1, 1.5, 2] as const, FALLS = [63, 62, 63, 60] as const;
/**
 * The song is heard once in full, here. The box, a string and a motor are there from the start and go with the limit, as ever; the tune is not.
 * Each present that is given back brings a voice, whoever's it was, and that one stays, whatever is left of the limit. After the last bar the
 * clock is alone for four, and it begins again. The bell strikes as many as the clock gave.
 */
function last({ bar, round, gone }: Where): Told[] {
  const { lights, turn, foes, wide, gives, back } = tonight, at = gone % (SONG.length * 4), [form, way] = SONG[Math.floor(at / 4)]!, in4 = at % 4, chord = CHORDS[way[in4]!], [low, a, b, c] = chord;
  const out: Told[] = [], alone = at >= (SONG.length - 1) * 4, keys = [keyOf(a), keyOf(b), keyOf(c)] as const, soft = foes ? 0.72 : 1, opens = wide && bar < 8, has = (v: number): boolean => back >= v && !alone;

  for (const [i, t] of LEADS.entries()) out.push(n("works", t, FALLS[i]!, (i === 0 ? 0.72 : 0.56) * (alone || back === 0 ? 1.25 : 1)));
  if (foes && turn === 3) for (const t of [0.5, 2.5]) out.push(n("tick", t, 62, 0.7));
  if (!wide) for (let i = 0; i < 3; i++) if (bar * 3 + i < gives) out.push(n("bell", i, "G3", bar + i === 0 ? 0.95 : 0.7), ...(bar + i === 0 ? [n("bell", i, "G2", 0.7)] : []));
  if (alone) return out;

  if (lights > 0 || at % 2 === 0) out.push(...played(FOUR, "box", { up: 12, hard: 0.58, ...(lights === 0 ? {} : { held: 1.3 }) }));
  if (lights >= PLAYS.bass) out.push(n("bass", 0, low, 0.76, 2.4));
  if (lights >= PLAYS.motor) [...nth(MOTORS, Math.floor(at / 4))].forEach((k, i) => { if (k !== ".") out.push(n("piano", i / 2, keys[Number(k) as 0 | 1 | 2], (i % 3 === 0 ? 0.48 : 0.36) * soft, 0.32)); });
  // Out of his own sack: it opens, and it goes again.
  if (opens) for (const [i, k] of keys.entries()) out.push(n("piano", i * 0.02, k, 0.52, 2.8), n("celesta", i / 2, k + 24, 0.4), n("celesta", 1.5 + i / 2, k + 12, 0.34));

  const sung = (on: Part, up: number, hard: number, held?: number): Told[] =>
    form === "none" ? [] : form === "ends" ? (in4 === 0 || in4 === 2 ? played(SHCHEDRYK.ends, on, { up: up + (in4 === 2 ? -12 : 0), hard, to: 3, ...(held === undefined ? {} : { held }) }) : [])
      : played(SHCHEDRYK[form], on, { up: up + (form === "calls" ? -12 : 0), hard, from: form === "answers" ? 0 : form === "runs" ? (at % 2) * 3 : in4 * 3, to: form === "answers" ? 3 : form === "runs" ? (at % 2) * 3 + 3 : (in4 + 1) * 3, ...(held === undefined ? {} : { held }) });
  // What is said again and again keeps off the E flat, which rubs against the tune.
  const top = keys[2] % 12 === 3 ? keys[1] : keys[2];
  if (has(1)) out.push(...sung("voice", 0, 0.74, 0.95));
  if (has(2)) out.push(...late(24, 0.42 * soft));
  if (has(3)) for (const [i, k] of [0, 1, 2, 1, 2, 1].entries()) out.push(n("pluck", i / 2, keys[k as 0 | 1 | 2] + 12, (i === 0 ? 0.46 : 0.36) * soft));
  if (has(4)) out.push(n("drone", 0, keyOf(low) + 12, 0.56, 2.9));
  if (has(5)) for (const t of LEADS) out.push(n("pager", t, top, 0.5 * soft, 0.28));
  if (has(6)) out.push(n("bass", 1.5, keyOf(low) + 12, 0.5, 0.8), n("bass", 2.5, keyOf(low) + 7, 0.44, 0.4));
  if (has(7)) out.push(...sung("celesta", 12, 0.5));
  if (has(8)) out.push(n("floor", 0, 59, 0.6), n("floor", 1.5, 63, 0.42));
  if (has(9)) out.push(...sung("voice", -12, 0.6, 0.95));
  if (has(10)) for (let i = 0; i < 6; i++) out.push(n("pluck", i / 2 + 0.25, top + 12, 0.28 * soft));
  if (has(11) && in4 % 2 === 0) out.push(n("spring", 0, "D4", 0.45));
  if (has(12)) out.push(...played(FOUR, "celesta", { up: 24, hard: 0.36 * soft }));
  // What he has round his neck.
  if (round > 0 && bar === 6 && turn === 3) out.push(n("chain", 0.5, 58, 0.7));
  return out;
}
const LAST: Score = { bpm: 144, beats: 3, bar: last, room: 1.9 };

// ---- the wind, and other things that go on -----------------------------------------------------------------------------

/** Wind round a house: noise through a slot that opens and shuts, slower than one breathes. `f`: how high it sings, Hz. */
const wind = (loud: number, f = 420): NonNullable<Piece["under"]> => (ctx, to, at) => {
  const rate = 16_000, buf = ctx.createBuffer(2, rate * 7, rate), rng = mulberry32(24);
  for (const c of [0, 1]) for (let d = buf.getChannelData(c), i = 0; i < d.length; i++) d[i] = (rng() * 2 - 1) * 0.5;
  const src = ctx.createBufferSource(), all = ctx.createGain(), nodes: AudioScheduledSourceNode[] = [src];
  src.buffer = buf;
  src.loop = true;
  all.gain.value = 10 ** (loud / 20);
  all.connect(to);
  for (const [mid, q, amp, slow, slower] of [[f * 0.5, 0.7, 0.8, 0.061, 0.023], [f, 3.5, 0.6, 0.083, 0.037], [f * 2.3, 7, 0.22, 0.117, 0.049]] as const) {
    const slot = ctx.createBiquadFilter(), g = ctx.createGain();
    slot.type = "bandpass";
    slot.frequency.value = mid;
    slot.Q.value = q;
    g.gain.value = amp * 0.55;
    for (const [hz, into, by] of [[slow, slot.frequency, mid * 0.3], [slower, slot.frequency, mid * 0.2], [slower * 1.7, g.gain, amp * 0.27], [slow * 0.71, g.gain, amp * 0.16]] as const) {
      const o = ctx.createOscillator(), d = ctx.createGain();
      o.frequency.value = hz;
      d.gain.value = by;
      o.connect(d).connect(into);
      nodes.push(o);
    }
    src.connect(slot).connect(g).connect(all);
  }
  for (const s of nodes) s.start(at);
  return (until) => nodes.forEach((s) => s.stop(until));
};
type Under = NonNullable<Piece["under"]>;
/** What a machine hums that cools something nobody buys: the mains, and a motor a hair beside it. `by`: how much higher or lower, `loud`, dB. */
const hum = (by = 1, loud = 0): Under => (ctx, to, at) => {
  const nodes = [[50, 0.05], [100, 0.12], [100.7, 0.07], [150, 0.03], [200, 0.045], [300, 0.02], [401, 0.008]].map(([f, a]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f! * by;
    g.gain.value = (a! / 7) * 10 ** (loud / 20);
    o.connect(g).connect(to);
    o.start(at);
    return o;
  });
  return (until) => nodes.forEach((o) => o.stop(until));
};
/** Warm rain on a roof of tin, with a veranda under it: a rush far off, and near by one drop after another. */
const rain = (loud: number): Under => (ctx, to, at) => {
  const rate = 24_000, s = 9, buf = ctx.createBuffer(2, rate * s, rate), rng = mulberry32(27), src = ctx.createBufferSource(), all = ctx.createGain();
  for (const side of [0, 1]) {
    const d = buf.getChannelData(side);
    let low = 0, deep = 0;
    for (let i = 0; i < d.length; i++) {
      low += 0.42 * (rng() * 2 - 1 - low);
      deep += 0.07 * (low - deep);
      d[i] = (low - deep) * 0.2;
    }
    // Round the loop's end as well, so that nobody hears where it closes.
    for (let k = 0; k < 330; k++) {
      const from = Math.floor(rng() * d.length), w = (2 * Math.PI * (700 + 2300 * rng() ** 2)) / rate, a = 0.5 * rng() ** 4 + 0.05, falls = (0.004 + 0.014 * rng()) * rate;
      for (let i = 0; i < falls * 6; i++) d[(from + i) % d.length]! += a * Math.sin(w * i) * Math.exp(-i / falls);
    }
  }
  src.buffer = buf;
  src.loop = true;
  all.gain.value = 10 ** (loud / 20);
  src.connect(all).connect(to);
  src.start(at);
  return (until) => src.stop(until);
};
/** Two of them at once. */
const both = (a: Under, b: Under): Under => (ctx, to, at) => { const [x, y] = [a(ctx, to, at), b(ctx, to, at)]; return (until) => (x(until), y(until)); };

// ---- the other pages ---------------------------------------------------------------------------------------------------

/** Which of the four notes is gone once a window is dark, one after another. The last of them stays. */
const GONE = [1, 2, 0] as const;
/** The first page: the four notes, far apart, on one box, alone. */
const TITLE: Score = {
  bpm: 60, beats: 11, room: 2.6, under: wind(-20),
  bar: () => FOUR.flatMap((t, i) => (GONE.slice(0, tonight.dark).includes(i as 0 | 1 | 2) ? [] : [n("box", 0.6 + t.at * 1.7, t.key + 12, i === 3 ? 0.86 : 0.95)])),
};

/** Over the roofs. A bar is a long breath: a bell a valley away, now and then a phrase of what will be played again, and he behind you. */
const ROOFS: Score = {
  bpm: 60, beats: 8, room: 2.6, under: wind(-15),
  bar: ({ bar, round }) => {
    const rng = mulberry32(bar * 31 + round + 5), out: Told[] = [], at = bar % 6;
    if (at === 0 || at === 3) out.push(n("far", 1, "G3", 0.8), n("far", 3.5 + rng(), at === 0 ? "D3" : "Bb3", 0.6));
    if (at === 1) out.push(...played(FOUR, "celesta", { at: 2, slow: 1.5, up: 12, hard: 0.62 }));
    if (at === 4) out.push(...played(nth([SHCHEDRYK.answers, SHCHEDRYK.ends, SHCHEDRYK.goes.slice(0, 2).map((t) => ({ ...t, at: t.at / 2 }))], Math.floor(bar / 6)), "celesta", { at: 1.5, slow: 1.5, hard: 0.58 }));
    if (at === 5 || (at === 2 && rng() < 0.4)) out.push(n("chain", 2 + 3 * rng(), 57 + 5 * rng(), 0.75));
    return out;
  },
};

/** The desk: two bars of Silent Night, a different two at each, without their last note, which is there once a present is (`lastNote`). */
const DESK: Score = {
  bpm: 50, beats: 3, room: 2, under: wind(-22, 300),
  bar: ({ bar }) => {
    // It is said again after a long while, for as long as one stands there.
    const { says, low } = nth(SILENT, tonight.desk), at = bar % 16;
    return [...played(says.slice(0, -1), "says", { from: at * 3, to: at * 3 + 3, hard: 0.66, held: 1.05 }), ...(at === 0 ? [n("piano", 0.03, low, 0.4, 5)] : [])];
  },
};

/** The machine that sells things: its tune is half a tone under its hum, and it is not sure whether anybody is there. */
const MACHINE: Score = {
  bpm: 92, beats: 4, room: 0.9, under: hum(),
  bar: ({ bar }) => {
    const at = bar % 28, out: Told[] = at >= 2 && at < 18 ? played(JINGLE, "machine", { from: (at - 2) * 4, to: (at - 1) * 4, up: -1, hard: 0.62, held: 0.8 }) : [];
    if (at === 1 || at === 18) out.push(n("relay", 2.5, 60, 0.8));
    // Once round it sticks.
    return bar % 56 >= 28 && at === 9 ? [n("relay", 1, 57, 0.6)] : out;
  },
};

/** A hut on a pass: two clocks, and one is not quite the other. */
const HUT: Score = {
  bpm: 60, beats: 8, room: 1.4, under: wind(-20, 340),
  bar: ({ bar }) => [
    ...Array.from({ length: 16 }, (_, i) => n(i % 2 === 0 ? "tick" : "tock", i / 2, 60, 0.7)), ...Array.from({ length: 15 }, (_, i) => n((i + bar) % 2 === 0 ? "tick" : "tock", (i * 8) / 15 + 0.11, 54, 0.5)),
    ...(bar % 4 === 1 ? played(SHCHEDRYK.goes, "piano", { to: 6, hard: 0.5, held: 0.9, slow: 1.2 }) : bar % 4 === 2 ? played(SHCHEDRYK.goes, "piano", { from: 6, hard: 0.46, held: 0.9, slow: 1.2 }) : []),
  ],
};

/** Who pulls tonight: the Sugar Plum Fairy's, on the celesta it was written for, and a string walking under it. */
const STABLE: Score = {
  bpm: 66, beats: 8, room: 1.6, under: wind(-23, 380),
  bar: ({ bar }) => {
    const at = bar % 4, out: Told[] = [];
    if (at < 3) for (let i = 0; i < 8; i++) out.push(n("bass", i, nth(["G2", "D2", "G2", "D2", "C2", "Eb2", "D2", "D2"], i), 0.55, 0.3), n("piano", i + 0.5, nth(["Bb3", "Bb3", "D4", "D4", "Eb4", "C4", "C4", "F#3"], i), 0.36, 0.2));
    return at === 0 || at === 3 ? out : [...out, ...played(PLUM, "celesta", { hard: 0.62, up: at === 2 ? -12 : 0 })];
  },
};

/** It got light. One note is left of the four, and he has all day. */
const DAWN: Score = { bpm: 60, beats: 8, room: 2.6, under: wind(-17, 520), bar: ({ bar }) => (bar % 4 === 0 ? [n("box", 3, "G5", 0.7)] : []) };
/** Everybody has theirs. Two bells while the light runs home, nothing in the last house but the room, and then the four notes with the ground under them major at last. */
const HOME: Score = {
  bpm: 88, beats: 3, room: 2.2, under: both(wind(-29, 230), hum(1, -14)),
  bar: ({ bar }) => {
    if (tonight.end !== "page") return tonight.end === "roofs" && bar < 2 ? [n("far", 1, bar === 0 ? "G3" : "D4", 0.7)] : [];
    const [low, a, b, c] = nth([["Eb2", "G3", "Bb3", "Eb4"], ["Bb1", "F3", "Bb3", "D4"], ["F2", "A3", "C4", "F4"], ["Bb1", "F3", "Bb3", "D4"]] as const, bar), out: Told[] = [...played(FOUR, "box", { up: 12, hard: 0.7 }), n("bass", 0, low, 0.7, 2.6), n("piano", 0, a, 0.5, 2.8), n("piano", 0.5, b, 0.42, 2.3), n("piano", 1, c, 0.46, 1.8)];
    if (bar % 8 >= 4) out.push(...played(SHCHEDRYK.answers, "celesta", { up: 12, hard: 0.5 }));
    if (bar % 4 === 0) out.push(n("bell", 0, "Bb3", 0.6));
    return out;
  },
};

// ---- where they are played ---------------------------------------------------------------------------------------------

/** Warm rain, and a hall that hums on the note the fight stands on. */
const OUTSIDE = { 2: rain(-23), 3: hum(0.98, 2) } as const;
const inAll = (p: Score, second: Under = OUTSIDE[2], third: Under = OUTSIDE[3]) => [by(1, p), by(2, p, second), by(3, p, third)] as const;
/** By act, from the first. */
export const FIGHTS = inAll(FIGHT), BOSSES = inAll(BOSS), MAPS = inAll(ROOFS, rain(-15), both(wind(-19, 170), hum(0.98, 3))), DESKS = inAll(DESK), HUTS = inAll(HUT, rain(-18)), STABLES = inAll(STABLE);
export const ONCE = { title: by(1, TITLE), last: by(1, LAST), machine: by(1, MACHINE), dawn: by(1, DAWN), home: by(1, HOME) } as const;

type LastNote = { readonly sound: `desk.last.${Act}` | `desk.low.${Act}`; readonly rate: number; readonly dip?: number; readonly after?: number };
const ends = ({ says, home }: (typeof SILENT)[number], act: Act): readonly LastNote[] => [{ sound: `desk.last.${act}`, rate: 2 ** ((says.at(-1)!.key - 65) / 12), dip: 6 }, { sound: `desk.low.${act}`, rate: 2 ** ((keyOf(home) - 46) / 12), after: 40 }];
/** The last note of what is played at this desk, as two sounds of the table, for it is heard as the page is already turning. */
export const lastNote = (): readonly LastNote[] => ends(nth(SILENT, tonight.desk), tonight.act);
/** And the last note of all, which no desk had. */
export const lastOfAll = (): readonly LastNote[] => ends(SILENT.at(-1)!, 1);

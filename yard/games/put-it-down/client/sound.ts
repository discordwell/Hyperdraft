// What the game sounds like: a piano that people climb about on. Every sound is drawn in the page by the shell's synth, and every one is
// asked for at the time its thing is seen (../fight/times.ts). Each card is a white key with a note of its own, his low, hers high; whoever
// slides runs down the keys; a weight that nobody holds is the only thing here that breaks a string.

import type { Beat, GameAudio, MotionLevel, ObsOf, SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { type Patch, fx } from "../../../packages/shell/src/audio/patches.ts";
import { soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import type { Synth } from "../../../packages/shell/src/audio/synth.ts";
import { type Body, ENDS, type Ev, type Fight, type Shown } from "../fight/beam.ts";
import { CARDS, KEPT } from "../fight/cards.ts";
import { cameDown } from "../fight/moves.ts";
import { cardOf } from "../fight/door.ts";
import { isStuck } from "../fight/moves.ts";
import { COMES, GO_EACH, HERS_LATER, JAMS, PRESS, ROLLS, isOnAt, passes, setsDown, when } from "../fight/times.ts";
import type { PageEvent, Shape } from "./engine.ts";
import { FIGHT, pitched, uidOf } from "./engine.ts";
import { CLIMBS_MS } from "./house.ts";
import { CLOSING, closes, isOnTheWay } from "./music/closing.ts";

/** What is taken flies so long to where it is kept, and is heard as it lands; then the clock in the bar runs to the new time. In ms at Normal. */
export const FLIES_MS = 350, CLOCK_MS = 500;
/** A thing taken up (takes.tsx): the two are there with the piano at `comes`; it goes up at `hops` and is on the lid at `lands`; they go on at `goes`, and are out of the page at `gone`. The page has turned by then: it stands for `ms`. */
export const TAKEN = { comes: 470, hops: 330, lands: 620, goes: 830, gone: 1480, ms: 1230 } as const;
/** Whether it is taken up so: from among those that are laid out for it. */
export const isTakenUp = (flies: { readonly from: string } | undefined): boolean => flies?.from.startsWith("artifact:") === true;
/** A hand is dealt from left to right, a key to an eighth of the fight's beat (82 to the minute, music/states.ts), and each is heard as it lands in the row (key.tsx) and goes down. */
export const DEALT = { gap: 92, sounds: 215 } as const;
/** A key that was played is seen to lie on its pile after so long, and what it does begins: a hand that shoves is there with it (moves.ts `slides`), 0.17 s after the key is let go. */
const LIES_MS = 151;
/** A key that was tuned stays where it is until its note has come right. */
const TUNED_MS = 380;

const semis = (n: number): number => 2 ** (n / 12);

// ---- what the sounds are made of ------------------------------------------------------------------------------------

/** A string struck by a felt hammer: a little stiff, so its partials lie wide. `sour`: one of its three strings has slipped. */
function struck(s: Synth, at: number, f: number, o: { readonly dur?: number; readonly peak?: number; readonly dark?: number; readonly sour?: boolean; readonly hammer?: number; readonly thin?: boolean } = {}): void {
  const { dur = 1.5, peak = 1, dark = 1, sour = false, hammer = 0.35, thin = false } = o;
  // One among many needs one string and fewer partials to be heard, and a tenth of the time to draw.
  const strings = thin ? [0] : sour ? [0, -34, 9] : [-0.7, 0.9];
  for (let n = 1; n <= (thin ? 5 : 8); n++) {
    const p = f * n * Math.sqrt(1 + 0.0005 * n * n);
    if (p > 9500) break;
    for (const cents of strings) s.tone({ type: "sine", freq: p * 2 ** (cents / 1200), at, dur: dur / (1 + 0.42 * (n - 1)), peak: (peak * (n === 2 ? 0.8 : 1)) / n ** (0.75 + dark * 0.6) / strings.length, attack: 0.002 });
  }
  s.burst({ at, dur: 0.028, type: "bandpass", freq: Math.min(5200, 900 + f * 2.2), q: 0.7, attack: 0.0008, peak: peak * hammer });
  s.tone({ type: "sine", freq: 130, to: 88, at, dur: 0.07, peak: peak * hammer * 0.6, attack: 0.001 });
}
/** Keys side by side, all at once. */
const cluster = (s: Synth, at: number, f: number, steps: readonly number[], o: Parameters<typeof struck>[3]): void => steps.forEach((n, i) => struck(s, at + i * 0.004, f * semis(n), { thin: true, ...o }));
/** A box of wood, knocked on. */
function wood(s: Synth, at: number, f: number, peak = 1, dur = 0.14): void {
  s.modal(at, [{ f, decay: dur, amp: peak }, { f: f * 1.63, decay: dur * 0.6, amp: peak * 0.5 }, { f: f * 2.71, decay: dur * 0.35, amp: peak * 0.3 }]);
  s.burst({ at, dur: 0.018, type: "bandpass", freq: f * 6, q: 0.8, attack: 0.0006, peak: peak * 0.5 });
}
/** Wood that gives: it sticks and slips, quicker or slower, up or down. */
function creak(s: Synth, at: number, dur: number, from: number, to: number, slips: number, peak = 1): void {
  for (let i = 0; i < slips; i++) {
    const u = i / slips, f = s.vary(from * (to / from) ** u, 0.05);
    const t = at + dur * (u + (s.rng() * 0.4) / slips);
    s.modal(t, [{ f, decay: 0.045, amp: peak * (0.5 + 0.5 * Math.sin(u * Math.PI)) }, { f: f * 2.32, decay: 0.03, amp: peak * 0.42 }, { f: f * 3.9, decay: 0.016, amp: peak * 0.2 }]);
  }
}
const thump = (s: Synth, at: number, from: number, to: number, dur: number, peak = 1): void => {
  s.tone({ type: "sine", freq: from, to, at, dur, peak, attack: 0.002 });
  s.burst({ at, dur: dur * 0.35, type: "lowpass", freq: 620, q: 0.7, attack: 0.001, peak: peak * 0.7 });
};
/** All the open strings answering something that shook them. */
const murmur = (s: Synth, at: number, dur: number, peak: number, fs: readonly number[]): void => fs.forEach((f) => s.chain(s.osc("sine", s.vary(f, 0.004), at, dur), s.env(at, 0.05, dur, peak / Math.sqrt(fs.length))));
const LOW = [82.4, 110, 146.8, 164.8, 220] as const;

/** The notes six strings are drawn at; every other is one of them, played a little faster or slower. */
const DRAWN = [98, 164.81, 261.63, 440, 783.99, 1567.98] as const;
const notes = Object.fromEntries(DRAWN.flatMap((f, i) => ([false, true] as const).map((sour): [string, Patch] => [
  `note.${i}${sour ? ".sour" : ""}`,
  fx(1700, -3, (s) => struck(s, 0, s.vary(f, 0.0035), { dur: s.vary(1.6 - i * 0.14, 0.05), dark: 1.15 - i * 0.12 + s.between(-0.1, 0.1), sour }), 3),
])));

const PATCHES: Readonly<Record<string, Patch>> = {
  ...notes,
  // The curse: a key with nothing behind it.
  stuck: fx(170, -6, (s) => { wood(s, 0, s.vary(118, 0.05), 0.9, 0.07); s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: 420, attack: 0.002, peak: 0.8 }); }),
  // The hand on the page: felt, and a key's own small click.
  felt: fx(70, -17, (s) => s.burst({ at: 0, dur: 0.04, type: "lowpass", freq: s.vary(900, 0.1), attack: 0.004 })),
  press: fx(130, -9, (s) => { wood(s, 0, s.vary(330, 0.05), 0.7, 0.06); s.burst({ at: 0, dur: 0.02, type: "lowpass", freq: 1500, attack: 0.001, peak: 0.6 }); }),
  pedal: fx(1100, -5, (s) => {
    thump(s, 0, s.vary(92, 0.05), 58, 0.13, 0.9);
    wood(s, 0.012, s.vary(205, 0.05), 0.35, 0.08);
    // The dampers come off all the strings at once.
    s.chain(s.noise(0.02, 1), s.filter("bandpass", 700, 0.6), s.swell(0.02, 0.09, 0.05, 0.6, 0.11));
    murmur(s, 0.03, 1, 0.2, LOW);
  }),

  // An end let down, and an end lifted.
  "end.down": fx(420, -7, (s) => creak(s, 0, s.vary(0.3, 0.08), s.vary(520, 0.06), 230, 13)),
  "end.up": fx(460, -5, (s) => {
    const dur = 0.36, f = s.vary(84, 0.04);
    s.chain(s.osc("sawtooth", f, 0, dur, f * 1.62), s.filter("lowpass", 340, 2.2, { to: 980, at: 0, until: dur }), s.swell(0, 0.09, 0.17, 0.1, 0.5));
    creak(s, 0.04, 0.3, s.vary(260, 0.05), 640, 12, 0.6);
    s.burst({ at: 0.02, dur: 0.32, type: "bandpass", freq: 700, to: 1500, q: 1.4, attack: 0.16, peak: 0.25 });
  }),
  "end.sets": fx(220, -8, (s) => { wood(s, 0, s.vary(148, 0.05), 0.8, 0.1); murmur(s, 0, 0.2, 0.12, LOW); }),

  // Somebody slides: he slips, he runs down the keys, he hits.
  slips: fx(150, -13, (s) => creak(s, 0, 0.11, s.vary(720, 0.08), 980, 6)),
  run: fx(520, -8, (s) => struck(s, 0, s.vary(261.63, 0.005), { dur: s.vary(0.42, 0.1), dark: 0.7, hammer: 0.6 }), 3),
  hit: fx(760, 0, (s) => {
    cluster(s, 0, s.vary(196, 0.012), [0, 1, 3, 4, 6], { dur: 0.62, peak: 0.55, dark: 0.75, hammer: 0.5 });
    wood(s, 0, s.vary(170, 0.05), 0.7, 0.09);
    s.burst({ at: 0, dur: 0.05, type: "lowpass", freq: 2100, attack: 0.0008, peak: 0.8 });
  }),
  "hit.far": fx(1300, 0, (s) => {
    thump(s, 0, s.vary(118, 0.05), 44, 0.24, 1);
    cluster(s, 0, s.vary(73.4, 0.01), [0, 1, 5, 7, 8], { dur: 1.2, peak: 0.5, dark: 0.9, hammer: 0.3 });
  }),
  over: fx(330, -13, (s) => s.burst({ at: 0, dur: 0.29, type: "bandpass", freq: s.vary(1500, 0.06), to: 420, q: 1.3, attack: 0.09 })),
  fall: fx(1500, 1, (s) => {
    thump(s, 0, s.vary(104, 0.05), 40, 0.26, 1);
    s.burst({ at: 0, dur: 0.06, type: "lowpass", freq: 2600, attack: 0.0008, peak: 0.6 });
    murmur(s, 0.02, 1.4, 0.34, [55, ...LOW]);
  }),
  "fall.on": fx(420, -3, (s) => { cluster(s, 0, s.vary(311, 0.015), [0, 1, 2, 5], { dur: 0.34, peak: 0.5, dark: 0.7, hammer: 0.7 }); s.tone({ type: "triangle", freq: s.vary(290, 0.04), to: 150, at: 0.02, dur: 0.16, peak: 0.5, attack: 0.012 }); }),
  "crate.breaks": fx(560, -3, (s) => { wood(s, 0.09, s.vary(260, 0.06), 0.9, 0.1); s.grains({ at: 0.1, span: 0.34, count: 12, dur: [0.012, 0.035], freq: [500, 2600], q: 3, db: [-12, -2], accel: 1.5 }); }),

  // A hand in somebody's back: cloth, and what is in him goes out.
  shoves: fx(300, 0, (s) => {
    thump(s, 0, s.vary(168, 0.05), 74, 0.11, 1);
    s.burst({ at: 0, dur: 0.045, type: "bandpass", freq: s.vary(1150, 0.08), q: 0.8, attack: 0.001, peak: 0.9 });
    s.burst({ at: 0.03, dur: 0.17, type: "bandpass", freq: s.vary(760, 0.06), to: 380, q: 2.4, attack: 0.03, peak: 0.4 });
  }),
  // A crate that comes down beside somebody, on his toes: a hollow knock, and the breath he draws.
  knocks: fx(420, 0, (s) => {
    wood(s, 0, s.vary(196, 0.05), 1.1, 0.13);
    wood(s, 0.028, s.vary(330, 0.05), 0.7, 0.07);
    thump(s, 0, s.vary(140, 0.05), 58, 0.13, 0.9);
    s.burst({ at: 0.07, dur: 0.15, type: "bandpass", freq: s.vary(1300, 0.06), to: 2300, q: 3, attack: 0.05, peak: 0.28 });
  }),
  // An end under the hand: a rung further down, a rung back up, and the strings under it, which nobody has struck.
  "hand.down": fx(210, -7, (s) => creak(s, 0, s.vary(0.14, 0.1), s.vary(430, 0.05), 285, 7)),
  "hand.up": fx(210, -8, (s) => creak(s, 0, s.vary(0.13, 0.1), s.vary(300, 0.05), 440, 7, 0.9)),
  murmurs: fx(1200, -9, (s) => { murmur(s, 0, 1.1, 0.5, [55, 82.4, 123.5, 164.8, 246.9]); murmur(s, 0.02, 0.7, 0.16, [330, 494]); }),

  // What they do as a turn ends, each in his own way. The sitter lets himself down and eats on; whoever climbs has two hands and a knee on the lid; one who
  // hangs slaps his hands to the edge and the wood gives; the aunt lifts, and it comes down full of oranges; the boy springs off the boards.
  munches: fx(760, -4, (s) => {
    s.burst({ at: 0, dur: 0.2, type: "bandpass", freq: 420, to: 250, q: 2.6, attack: 0.07, peak: 0.5 });
    thump(s, 0.13, s.vary(88, 0.05), 54, 0.18, 1);
    creak(s, 0.17, 0.2, s.vary(260, 0.06), 180, 6, 0.5);
    for (const at of [0.42, 0.54, 0.66]) s.grains({ at, span: 0.05, count: 4, dur: [0.006, 0.016], freq: [1300, 3400], q: 2.5, db: [-9, -2] });
  }),
  climbs: fx(420, -4, (s) => {
    for (const [at, p] of [[0, 0.8], [0.07, 0.65]] as const) { s.burst({ at, dur: 0.02, type: "bandpass", freq: s.vary(1700, 0.08), q: 0.9, attack: 0.0008, peak: p }); wood(s, at, s.vary(230, 0.05), 0.5 * p, 0.06); }
    s.burst({ at: 0.1, dur: 0.12, type: "bandpass", freq: 900, to: 1700, q: 1.1, attack: 0.05, peak: 0.3 });
    thump(s, 0.22, s.vary(112, 0.05), 66, 0.12, 0.9);
  }),
  grabs: fx(520, -3, (s) => {
    for (const at of [0, 0.045]) { s.burst({ at, dur: 0.022, type: "bandpass", freq: s.vary(1500, 0.08), q: 0.8, attack: 0.0008, peak: 0.9 }); wood(s, at, s.vary(178, 0.05), 0.6, 0.08); }
    creak(s, 0.09, 0.34, s.vary(640, 0.05), 250, 14, 0.8);
  }),
  heaves: fx(230, -7, (s) => { const f = s.vary(178, 0.04); s.chain(s.osc("sawtooth", f, 0, 0.17, f * 1.3), s.filter("bandpass", 720, 2.2, { to: 980, at: 0, until: 0.17 }), s.swell(0, 0.05, 0.06, 0.06, 0.9)); }),
  oranges: fx(520, -3, (s) => {
    wood(s, 0, s.vary(216, 0.05), 1, 0.11); wood(s, 0.05, s.vary(290, 0.06), 0.45, 0.07); thump(s, 0, 118, 70, 0.1, 0.6);
    for (const at of [0.1, 0.17, 0.22, 0.3, 0.41]) s.tone({ type: "sine", freq: s.vary(330, 0.16), to: 210, at: at + s.rng() * 0.02, dur: 0.05, peak: 0.34 - at * 0.4, attack: 0.002 });
  }),
  springs: fx(420, -4, (s) => { const f = s.vary(150, 0.04); s.tone({ type: "triangle", freq: f, to: f * 2.7, at: 0, dur: 0.24, peak: 0.7, attack: 0.004 }); for (let i = 0; i < 5; i++) wood(s, i * 0.034, f * (1.7 + i * 0.22), 0.4 - i * 0.06, 0.04); }),
  patters: fx(90, -8, (s) => { s.burst({ at: 0, dur: 0.018, type: "bandpass", freq: s.vary(2100, 0.1), q: 0.9, attack: 0.0008, peak: 0.8 }); wood(s, 0, s.vary(420, 0.08), 0.4, 0.03); }),
  slippers: fx(210, -10, (s) => s.burst({ at: 0, dur: 0.17, type: "bandpass", freq: s.vary(820, 0.1), to: 1500, q: 0.7, attack: 0.07, peak: 0.8 })),
  boots: fx(260, -6, (s) => { thump(s, 0, s.vary(120, 0.06), 70, 0.08, 0.9); for (const at of [0.03, 0.06, 0.1]) s.modal(at + s.rng() * 0.01, [{ f: s.vary(3900, 0.12), decay: 0.05, amp: 0.2 }, { f: s.vary(5300, 0.1), decay: 0.035, amp: 0.13 }]); }),

  "gets.on": fx(620, -4, (s) => { wood(s, 0, s.vary(150, 0.06), 0.9, 0.12); wood(s, s.between(0.05, 0.08), s.vary(172, 0.06), 0.6, 0.1); murmur(s, 0.01, 0.55, 0.2, LOW); }),
  foot: fx(110, -11, (s) => s.footfall(0, 1, s.vary(1500, 0.15))),
  lands: fx(900, -1, (s) => { thump(s, 0, s.vary(128, 0.05), 60, 0.18, 1); wood(s, 0, s.vary(139, 0.05), 0.8, 0.16); cluster(s, 0.004, s.vary(130.8, 0.01), [0, 2, 3], { dur: 0.8, peak: 0.3, hammer: 0.2 }); }),
  pulls: fx(300, -5, (s) => { creak(s, 0, 0.2, s.vary(860, 0.06), 1350, 15, 0.7); s.tone({ type: "sawtooth", freq: s.vary(98, 0.05), to: 74, at: 0.02, dur: 0.2, peak: 0.35, attack: 0.05 }); }),
  "crate.on": fx(300, -3, (s) => { wood(s, 0, s.vary(228, 0.05), 1, 0.11); wood(s, 0.045, s.vary(300, 0.06), 0.4, 0.07); thump(s, 0, 120, 72, 0.09, 0.5); }),
  "lift.rises": fx(760, -4, (s) => {
    const dur = 0.56, f = s.vary(58, 0.03);
    for (const n of [1, 2.01, 3.02]) s.chain(s.osc("sawtooth", f * n, 0, dur, f * n * 1.22), s.filter("lowpass", 520, 1.5), s.swell(0, 0.1, 0.36, 0.1, 0.34 / n));
    s.modal(dur, [{ f: s.vary(410, 0.03), decay: 0.2, amp: 0.8 }, { f: 655, decay: 0.14, amp: 0.5 }]);
    thump(s, dur, 90, 50, 0.16, 0.8);
  }),
  "lift.opens": fx(900, -6, (s) => { s.modal(0, [{ f: s.vary(1318, 0.004), decay: 0.8, amp: 0.7 }, { f: 2640, decay: 0.4, amp: 0.25 }, { f: 3990, decay: 0.2, amp: 0.1 }]); s.burst({ at: 0.18, dur: 0.34, type: "bandpass", freq: 460, to: 820, q: 1.2, attack: 0.12, peak: 0.5 }); wood(s, 0.52, 190, 0.6, 0.08); }),

  // The weight is counted. Held: the wood takes it. Not held: it groans, it is driven down, a rung cracks and a string goes with it.
  held: fx(360, -11, (s) => { creak(s, 0, 0.16, s.vary(210, 0.05), 180, 5); wood(s, 0.14, s.vary(120, 0.05), 0.6, 0.1); }),
  groans: fx(800, -2, (s) => {
    const dur = 0.66, f = s.vary(71, 0.03);
    const throat = s.osc("sawtooth", f, 0, dur, f * 0.7);
    const shake = s.osc("sine", 19, 0, dur), deep = s.ctx.createGain();
    deep.gain.value = 5;
    shake.connect(deep);
    deep.connect(throat.frequency);
    for (const [at, q, peak] of [[310, 7, 1], [640, 9, 0.6], [1180, 9, 0.24]] as const) s.chain(throat, s.filter("bandpass", at, q, { to: at * 0.74, at: 0, until: dur }), s.swell(0, 0.22, 0.3, 0.12, peak * 2.4));
    creak(s, 0.06, 0.58, s.vary(330, 0.05), 150, 17, 0.55);
  }),
  snaps: fx(1500, 2, (s) => {
    thump(s, 0, s.vary(84, 0.04), 36, 0.3, 1);
    // The rung.
    for (const [t, p] of [[0, 1], [0.021, 0.7], [0.052, 0.45]] as const) { s.burst({ at: t, dur: 0.012, type: "highpass", freq: 1900, attack: 0.0004, peak: p }); s.modal(t, [{ f: s.vary(890, 0.06), decay: 0.04, amp: 0.8 * p }, { f: s.vary(1720, 0.06), decay: 0.025, amp: 0.5 * p }]); }
    // The string: it whips away, sharp first and then slack.
    const f = s.vary(1240, 0.03);
    for (const [n, a] of [[1, 0.5], [2.13, 0.32], [3.41, 0.2], [5.2, 0.1]] as const) s.tone({ type: "triangle", freq: f * n, to: f * n * 0.31, at: 0.012, dur: 0.95 / Math.sqrt(n), peak: a, attack: 0.001 });
    s.grains({ at: 0.3, span: 0.5, count: 8, dur: [0.01, 0.03], freq: [700, 2400], q: 5, db: [-22, -10], accel: 0.8 });
  }),

  // Somebody goes home; a word. The last of them has music (music/closing.ts).
  goes: fx(900, -9, (s) => { struck(s, 0, s.vary(392, 0.003), { dur: 0.7, dark: 1.5, hammer: 0.1 }); struck(s, 0.16, s.vary(523.25, 0.003), { dur: 0.7, dark: 1.5, hammer: 0.1 }); }),
  word: fx(260, -7, (s) => { const f = s.vary(262, 0.04); for (const t of [0, 0.075]) s.modal(t, [{ f: f * (t === 0 ? 1.19 : 1), decay: 0.11, amp: 0.9 }, { f: f * 4, decay: 0.03, amp: 0.3 }]); }),

  // It is on the floor: everything it has, at once.
  "slips.away": fx(330, -6, (s) => { creak(s, 0, 0.24, s.vary(300, 0.04), 95, 10); s.burst({ at: 0.08, dur: 0.22, type: "lowpass", freq: 300, to: 900, attack: 0.17, peak: 0.7 }); }),
  "all.strings": fx(6500, 5, (s) => {
    thump(s, 0, 74, 25, 0.9, 1.3);
    wood(s, 0, 96, 1, 0.4);
    s.burst({ at: 0, dur: 0.09, type: "lowpass", freq: 3800, attack: 0.0006, peak: 1 });
    for (let i = 0; i < 26; i++) struck(s, 0.004 + s.rng() * 0.045, 41.2 * semis(i * 2 + (i % 3)), { dur: 5.8 - i * 0.13, peak: 0.34 - i * 0.006, dark: 0.7, hammer: 0.12, thin: true });
    s.grains({ at: 0.12, span: 0.6, count: 9, dur: [0.02, 0.05], freq: [200, 1200], q: 4, db: [-18, -8] });
  }, 1),
  won: fx(4200, 0, (s) => [65.41, 130.81, 196, 261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => struck(s, i * 0.07, f, { dur: 3.6 - i * 0.16, peak: 0.6, hammer: 0.25, thin: true })), 1),
};

// ---- a card's own note ----------------------------------------------------------------------------------------------

/** The white keys of a whole piano. There are as many of ours but one or two: those are left free under his lowest. */
const WHITE: readonly number[] = Array.from({ length: 88 }, (_, i) => i + 21).filter((midi) => ![1, 3, 6, 8, 10].includes(midi % 12));
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** Each hand's cards lie on keys side by side, dealt by steps of `by`, so that cards that come early in the table sound well together. */
const KEY_OF: ReadonlyMap<string, number> = (() => {
  const keys = new Map<string, number>(), free = Math.max(0, WHITE.length - KEPT.filter((id) => CARDS[id]!.build !== "curse").length);
  for (const [who, least] of [["his", 3], ["both", 1], ["hers", 2]] as const) {
    const mine = KEPT.filter((id) => CARDS[id]!.by === who && CARDS[id]!.build !== "curse");
    const from = free + keys.size;
    let by: number = least;
    while (gcd(by, mine.length) !== 1) by++;
    mine.forEach((id, n) => keys.set(id, WHITE[Math.min(WHITE.length - 1, from + ((n * by) % mine.length))]!));
  }
  // One that is no longer to be had sounds like another of the same hand: only a run that was saved with it still plays it.
  for (const [id, c] of Object.entries(CARDS)) if (c.gone === true) keys.set(id, keys.get(KEPT.find((x) => CARDS[x]!.by === c.by)!)!);
  return keys;
})();
/** The note a card is: clean once it is tuned, a little sour before. */
function noteOf(id: string, level: number): { readonly sound: string; readonly rate: number } {
  const midi = KEY_OF.get(id);
  if (midi === undefined) return { sound: "stuck", rate: 1 };
  return keyAt(midi, level);
}
function keyAt(midi: number, level: number): { readonly sound: string; readonly rate: number } {
  const f = 440 * semis(midi - 69);
  const i = DRAWN.reduce((best, d, n) => (Math.abs(Math.log(d / f)) < Math.abs(Math.log(DRAWN[best]! / f)) ? n : best), 0);
  return { sound: `note.${i}${level > 0 ? "" : ".sour"}`, rate: f / DRAWN[i]! };
}
/** The keys a hand is dealt on, up to the C over the middle one: five to the octave, so that they sound well over every chord the two hands of the fight are at. */
const RUN: readonly number[] = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72];
/** What is heard as a key lands in the row: the hand is one run up the keys, and its last key the C, whatever the cards are. Each is as sour as its card is, and a curse has nothing behind it. */
function dealtAt(f: Fight, uid: string, deals: number): SoundAsk {
  const { id, level } = cardOf(f, uid), place = pitched(f, f.hand).indexOf(uid);
  return CARDS[id]?.build === "curse" ? { sound: "stuck", gain: -4 } : { ...keyAt(RUN[Math.max(0, RUN.length - deals + place)]!, level), gain: -8 };
}

// ---- what is heard when ---------------------------------------------------------------------------------------------

const SCALE = [0, 2, 4, 5, 7, 9, 11] as const;
const degree = (n: number): number => 12 * Math.floor(n / 7) + SCALE[n % 7]!;
const steps = (n: number, from: number, each: number, gain: number, fades = 0, foot = "foot"): SoundAsk[] => Array.from({ length: n }, (_, i) => ({ sound: foot, after: from + i * each, rate: i % 2 === 0 ? 1 : 1.09, gain: gain - fades * i }));
const HER = 1.22;

/** The card a step begins with: it was in the hand, and is not any more. */
function playedIn(shown: Shown, before: ObsOf<Shape> | null): SoundAsk[] {
  const page = before?.page;
  if ((shown.nth ?? 0) > 0 || page === undefined || !("at" in page) || page.at !== "fight" || (shown.ev?.t === "act" && shown.ev.now !== true) || shown.ev?.t === "weigh") return [];
  const was = page.fight as Fight;
  const uid = was.hand.find((c) => !shown.fight.hand.includes(c)), card = was.cards.find((c) => c.uid === uid);
  return card === undefined ? [] : [noteOf(card.id, card.level)];
}

/** How the act ends, from when the piano is down: the man underneath comes along in his slippers and hangs up his sign, or the piano is rolled in, the gates shut and the lamps go out. */
const endsWith = (f: Fight, down: number): SoundAsk[] =>
  isStuck(f) ? [...steps(4, down + JAMS.he.comes + 60, 140, -3, 0, "slippers"), { sound: "press", after: down + JAMS.he.sign, gain: 2 }]
  : f.cage !== undefined ? [{ sound: "lift.rises", after: down + ROLLS.from, rate: 0.9 }, { sound: "lift.opens", after: down + ROLLS.to + 40, rate: 0.8 }, { sound: "snaps", after: down + ROLLS.shuts + 40, rate: 1.6, gain: -8 }]
  : [];
/** The bang with which the lift jams, and its lamp. */
const jams: readonly SoundAsk[] = [{ sound: "fall", after: JAMS.at, rate: 0.55, gain: 3, dip: 8 }, { sound: "groans", after: JAMS.at + 120, rate: 0.7 }, { sound: "snaps", after: JAMS.dark - 60, rate: 1.6, gain: -8 }];
/** Nobody is left: his end comes to the floor, and hers, and what closes the fight ends with them. */
const putDown = (ev: Ev, f: Fight): SoundAsk[] => ((sets) => (sets === null ? [] : [{ sound: "end.down", after: sets.from, rate: 0.8, gain: -4 }, { sound: "held", after: sets.to - 140, rate: 0.8, gain: 6 }, { sound: "held", after: sets.to + HERS_LATER - 140, rate: 0.95, gain: 6 }, ...endsWith(f, sets.to), ...closes(ev, f.lift !== null)]))(setsDown(ev));

/** The sound of a step that is one's own: the boy is barefoot, the man off the night shift in slippers, the caretaker has his keys on him. */
const STEP: Readonly<Record<string, string>> = { boy: "patters", night: "slippers", keeper: "boots" };
/** The heavier one is, the lower his weight is heard. */
const heft = (w: Pick<Body, "weight"> | undefined): number => semis(5 - 2 * (w?.weight ?? 2));

/** How five keys of 12-24 are heard as they are played: the iron, the crate, the floor under the castor, a shoe that slips, a door. */
const FIVE = (f: Fight, was: Fight): readonly SoundAsk[][] => [
  ...(f.stay.heavy > was.stay.heavy ? [[{ sound: "crate.on", rate: 0.6 }, { sound: "groans", after: 90, rate: 1.2, gain: -8 }]] : []),
  ...(f.stay.racket > was.stay.racket ? [[{ sound: "crate.on" }, { sound: "note.3", after: 110, rate: semis(-12), gain: -4 }]] : []),
  // A door flies open, and somebody calls down the stairs.
  ...(f.stay.next > was.stay.next ? [[{ sound: "lift.opens", rate: 1.5, gain: -4 }, { sound: "goes", after: 150, rate: semis(5), gain: -2 }]] : []),
  ...(f.just.floor > was.just.floor ? [[{ sound: "held", rate: 0.8, gain: 2 }]] : []),
  ...(f.just.halves > was.just.halves ? [[{ sound: "slips", rate: 1.4, gain: -4 }]] : []),
  ...(f.stay.third + f.stay.half > was.stay.third + was.stay.half ? [[{ sound: "lift.opens", rate: 1.5, gain: -6 }]] : []),
];
/** `was`: the fight as it stood before the moment, where the page had one. */
function heardIn(ev: Ev, shown: Shown, was: Fight | null = null): SoundAsk[] {
  const { wind, at, land } = when(ev), one = "uid" in ev ? shown.fight.who.find((w) => w.uid === ev.uid) : undefined, foot = STEP[one?.id ?? ""] ?? "foot";
  switch (ev.t) {
    case "slide": {
      // Each one after the first starts higher, and every one runs down to where he is stopped.
      const up = Math.min(12, 2.5 * ev.chain), gain = Math.min(2, -7 + ev.far);
      const run = Array.from({ length: Math.max(0, ev.far - 1) }, (_, i): SoundAsk => ({ sound: "run", after: Math.round(wind + (at - wind) * passes(i + 1, ev.far)), rate: semis(up + degree(ev.far - 1 - i)), gain: -6 + i * 0.6 }));
      // On the skateboard its wheels run low under him.
      const slips: SoundAsk = ev.rides === true ? { sound: "lift.rises", after: wind, rate: 2, gain: -3 } : (shown.nth ?? 0) === 0 ? { sound: "shoves", rate: heft(one) } : { sound: "slips", rate: semis(up / 2) };
      // Pushed along, and nothing in his way: he skids to a stand.
      if (Object.keys(ev.lost).length === 0 && ev.off === undefined) return [slips, ...run, { sound: "slips", after: at, rate: 0.7 }];
      if (ev.off === undefined) return [slips, ...run, { sound: "hit", after: at, rate: semis(4 - 0.8 * ev.far + up * 0.7), gain }, ...(ev.far >= 5 ? [{ sound: "hit.far", after: at, rate: semis(up * 0.4), gain: ev.far - 9, dip: 6 }] : [])];
      const thing = shown.fight.who.every((w) => w.uid !== ev.uid);
      const onSomebody = Object.keys(ev.lost).some((uid) => uid !== ev.uid);
      return [slips, ...run, { sound: "over", after: at }, { sound: "fall", after: land, rate: semis(3 - 0.6 * ev.far + up * 0.4), gain: Math.min(2, gain + 1), dip: 6 }, ...(onSomebody ? [{ sound: "fall.on", after: land, rate: semis(up * 0.6) }] : []), ...(thing ? [{ sound: "crate.breaks", after: land }] : [])];
    }
    case "tip": {
      if (ev.sink === true) return [{ sound: "slips.away" }, { sound: "all.strings", after: at }];
      const moved = ENDS.filter((e) => ev.to[e] !== ev.from[e]);
      // It is put down for a moment, softly, and nobody saw it.
      const down: SoundAsk[] = moved.some((e) => ev.to[e] === 0) ? [{ sound: "held", after: at - 60, rate: 0.7, gain: 5 }, { sound: "note.1", after: at, rate: semis(-7), gain: -6 }] : [];
      return [...down, ...moved.map((e): SoundAsk => ((by) => ({ sound: by > 0 ? "end.up" : "end.down", rate: (e === 1 ? HER : 1) * semis(by > 0 ? by * 0.6 : by * 0.5), gain: Math.min(0, Math.abs(by) - 4) }))(ev.to[e] - ev.from[e])), ...(moved.length === 0 ? [] : [{ sound: "end.sets", after: at, rate: moved[0] === 1 ? HER : 1 }]), ...(ev.hops === undefined ? [] : [{ sound: "over", after: 20, rate: 1.4, gain: -4 }, { sound: "lands", after: at + 30 }])];
    }
    case "weigh": {
      const most = Math.min(PRESS.most, Math.max(...ev.short));
      if (most === 0) return [{ sound: "held" }];
      const her = ev.short[1] > ev.short[0] ? 1.12 : 1;
      return [{ sound: "groans", after: Math.max(0, wind - 280), rate: her }, ...Array.from({ length: most }, (_, k): SoundAsk => ({ sound: "snaps", after: PRESS.first + PRESS.each * k, rate: her * semis(-1.5 * k), dip: 6 }))];
    }
    case "act":
      switch (ev.does) {
        case "on": return [...(ev.far > 0 ? steps(6, 40, 98, -3, 0, foot) : []), { sound: "climbs", after: wind, rate: heft(one) }, { sound: "gets.on", after: at, rate: heft(one), gain: -3 }];
        case "hang": return was?.who.find((w) => w.uid === ev.uid)?.hung === true ? [{ sound: "pulls", after: at, rate: 0.8 }] : [{ sound: "grabs", after: at, rate: heft(one) }];
        case "tug": return [...(ev.far > 0 ? steps(6, 40, 70, -2, 0, foot) : []), { sound: "pulls", after: at }, { sound: "pulls", after: at + 170, rate: 0.88 }];
        case "put": return [{ sound: "heaves", after: wind }, { sound: "oranges", after: at }, ...steps(5, at + 160, 92, -5)];
        case "out": return [{ sound: "note.1", after: wind, rate: semis(3), gain: -7 }, { sound: "climbs", after: wind, rate: heft(one) }, { sound: "gets.on", after: at, rate: heft(one), gain: -3 }, { sound: "crate.on", after: at + 60, rate: 0.9, gain: -6 }];
        case "settle": return [{ sound: "munches", after: Math.max(0, at - 130) }];
        case "walk": return ev.far === 0 ? steps(1, 60, 0, -3, 0, foot) : steps(foot === "slippers" ? ev.far : ev.far * 2, wind + 60, foot === "slippers" ? 150 : 75, -1, 0, foot);
        case "run": return ev.far === 0 ? steps(1, 60, 0, -3, 0, foot) : steps(ev.far, wind + 34, 68, 1, 0, foot);
        case "jump": return [{ sound: "springs", after: wind }, { sound: "lands", after: at, rate: heft(one) }];
      }
      break;
    case "lift":
      switch (ev.does) {
        // The bell, the doors, and it goes.
        case "goes": return [{ sound: "note.5", gain: -4 }, { sound: "note.5", after: 170, rate: semis(-4), gain: -5 }, { sound: "lift.opens", after: 60, rate: 0.9 }, { sound: "lift.rises", after: at, rate: 0.8 }, ...(isStuck(shown.fight) ? jams : []), ...putDown(ev, shown.fight)];
        case "comes": return [{ sound: "lift.rises", after: wind }, { sound: "note.5", after: at, gain: -5 }, { sound: "lift.opens", after: at }];
        case "opens": return [{ sound: "lift.opens" }];
      }
      break;
    // Their steps, and what it weighs on them.
    case "helps": return [...steps(4, wind + 30, 88, -3), ...(ev.carries[0] + ev.carries[1] > 0 ? [{ sound: "heaves", after: at - 40 }, { sound: "groans", after: at + 140, rate: 1.3, gain: -6 }] : [])];
    // His door, and his steps.
    case "comes": return [{ sound: "lift.opens", rate: 1.5, gain: -6 }, ...steps(2, 200, 110, -3)];
    // Two with a piano: they walk, it creaks as they stop, and each who gets on is heard by what he weighs, and the strings under him.
    case "arrives": return [
      ...steps(5, 20, 118, 1, 0.6), { sound: "groans", after: COMES.there - 60, rate: 1.15, gain: -7 },
      ...ev.on.flatMap((uid, i): SoundAsk[] => ((w) => [{ sound: "climbs", after: isOnAt(i) - COMES.hop + 70, rate: heft(w), gain: -5 }, { sound: "gets.on", after: isOnAt(i), rate: heft(w) }, { sound: "note.1", after: isOnAt(i) + 10, rate: semis(3 * (w?.place ?? 0) - 12), gain: -9 }])(shown.fight.who.find((x) => x.uid === uid))),
      ...(ev.lift ? [{ sound: "lift.rises", after: wind } as const, { sound: "note.5", after: at, gain: -5 } as const, { sound: "lift.opens", after: at } as const] : []),
      ...(shown.fight.cage !== undefined ? [{ sound: "lift.rises", after: COMES.cage.from } as const, { sound: "crate.on", after: COMES.cage.to, rate: 0.62 } as const] : []),
    ];
    case "go": return ev.last === true ? [...steps(9, 900, 115, -5, 1.6), ...putDown(ev, shown.fight)] : ev.uids.flatMap((_, i): SoundAsk[] => [{ sound: "goes", after: i * GO_EACH, rate: semis(2 * i) }, ...steps(7, wind + 330 + i * GO_EACH, 118, -2, 2)]);
    // Each crate that crashes is louder than the last and a step higher, and its oranges go down the stairs after it. And whoever goes with him who has just gone gives it up with a sigh.
    case "tell": if (ev.crash !== undefined) return ((nth) => [{ sound: "crate.breaks", rate: 0.8, gain: Math.min(3, nth - 2), dip: 5 }, { sound: "fall", rate: 0.7, gain: -3 }, { sound: "note.3", after: at, rate: semis(degree(Math.min(14, nth - 1)) - 12), gain: Math.min(2, -4 + nth) }, { sound: "oranges", after: at + 40, rate: 1.15, gain: -4 }])(shown.fight.made.music);
      if (ev.after !== undefined) return [{ sound: "goes", after: wind - 60, rate: semis(5), gain: -4 }, ...Object.keys(ev.lost).slice(0, 4).map((_, i): SoundAsk => ({ sound: "word", after: at + 45 * i, rate: semis(-2 * i) }))];
      return ev.music === true ? [-9, -5, -2].map((n, i): SoundAsk => ({ sound: "note.3", after: 40 + i * 90, rate: semis(n), gain: -3 })) : cameDown(shown.fight, shown) !== undefined ? [{ sound: "knocks", dip: 4 }] : [{ sound: "word", after: at - 40 }];
    // He grunts as he sits up, and more so where he was hit.
    case "wakes": return [{ sound: "word", after: at, rate: 0.72 }, ...(Object.values(ev.more).some((n) => n > 0) ? [{ sound: "groans", after: at + 60, rate: 1.5, gain: -5 } as const] : [])];
    // It scrapes round, and sets down.
    case "round": return [{ sound: "groans", after: wind, rate: 0.7 }, { sound: "crate.on", after: at, rate: 0.6 }];
    // Each door that opens in a turn is a step higher than the one before, and the piano rings with it.
    case "next": return ((n) => [{ sound: "note.4", rate: semis(degree(n * 2) - 12), gain: Math.min(3, -4 + 2 * n), dip: 3 }, { sound: "note.5", after: 90, rate: semis(degree(n * 2) - 12), gain: Math.min(2, -7 + 2 * n) }])(shown.fight.nexts ?? 1);
    // He leans back in it, and the canvas gives; the sheets are clipped where they were.
    case "thing": if (ev.id === "chair") return [{ sound: "crate.on", after: wind, rate: 1.5, gain: -7 }, { sound: "groans", after: at, rate: 1.6, gain: -9 }];
      if (ev.id === "stand") return [0, 70, 150].map((after, i): SoundAsk => ({ sound: "felt", after: wind + after, rate: 1.2 + 0.15 * i, gain: 4 }));
      return [{ sound: "note.5", after: wind, rate: semis(3), gain: -8 }, { sound: "note.5", after: at, rate: semis(10), gain: -8 }];
    case "cake": return [{ sound: "slips", after: wind }, { sound: "over", after: at }, { sound: "fall", after: land, rate: 0.75 }, { sound: "slips", after: land + 40, rate: 0.6 }];
    case "crack": return [{ sound: "snaps", after: at }];
    // The lid claps open, he goes through the strings, and they ring on after him.
    case "in": return [{ sound: "crate.on", after: wind, rate: 0.8 }, { sound: "slips", after: wind + 40, rate: 0.8 }, { sound: "fall", after: at, rate: heft(one), gain: -2, dip: 5 }, ...[-12, -5, 0, 3].map((n, i): SoundAsk => ({ sound: "note.1", after: at + 14 * i, rate: semis(n), gain: -5 }))];
    // The hammer on him, and the string he sits on: each key after the one before it is a step higher.
    case "strike": return [{ sound: "knocks", after: at, rate: 1.25 }, { sound: "note.3", after: at, rate: semis(degree(Math.min(14, ev.nth - 1)) - 5), gain: Math.min(2, -3 + ev.nth) }];
    // Only a crate put on says how it came to this (beam.ts `put`); a card that changes nothing one can see is heard by its note.
    case "stay": if (was !== null) for (const asks of FIVE(shown.fight, was)) return asks;
      return was !== null && shown.fight.just.back > was.just.back ? [{ sound: "heaves" }, { sound: "groans", after: 180, rate: 1.15, gain: -5 }] : shown.nth === undefined ? [] : [{ sound: "crate.on", after: at }];
  }
  return [];
}

/** What a step's event does to the page's clock and its loudspeaker. With no motion all of a moment is heard at once, and it stands as long as a number takes to read. */
export function cueOf(e: PageEvent, before: ObsOf<Shape> | null, level: MotionLevel = "light"): readonly Beat[] {
  const said = (asks: readonly SoundAsk[]): Beat[] => asks.map((a) => ({ beat: "sound", ...a }));
  if (e.e === "card") {
    const note = noteOf(e.id, e.level);
    // Tuned: the sour note comes right.
    if (e.what === "upgraded") return [...(level === "off" ? [] : [{ beat: "hold", ms: TUNED_MS } as const]), ...said([{ ...noteOf(e.id, 0), gain: -3 }, { ...note, after: TUNED_MS - 60 }])];
    return said(e.what === "added" ? [{ ...note, gain: -4 }] : [{ sound: "stuck" }]);
  }
  // One that comes with a won fight is there with its page; every other is heard as it lands on the bar (`flies`).
  if (e.e === "artifact") return before !== null && "at" in before.page && before.page.at === "fight" ? said([{ sound: "crate.on" }]) : [];
  if (e.e === "flies") {
    const lands = e.flies.what.map((x): SoundAsk => (x.t === "thing" ? { sound: "crate.on", gain: 2 } : x.t === "rungs" ? { sound: "note.5", rate: semis(3), gain: -6 } : x.t === "out" ? { sound: "crate.on", rate: 0.7, gain: -6 } : { sound: "crate.on", rate: 1.7, gain: -2 }));
    if (level !== "off" && isTakenUp(e.flies)) return [{ beat: "hold", ms: TAKEN.ms }, ...said([...steps(4, 20, 112, 0), { sound: "climbs", after: TAKEN.hops, rate: 0.7, gain: -6 }, { sound: "gets.on", after: TAKEN.lands, rate: 0.72, gain: 2 }, { sound: "note.1", after: TAKEN.lands + 12, rate: semis(-9), gain: -4 }, { sound: "groans", after: TAKEN.lands + 60, rate: 1.1, gain: -5 }, ...steps(4, TAKEN.goes + 30, 104, 1, 1.5)])];
    return level === "off" ? said(lands) : [{ beat: "hold", ms: FLIES_MS }, ...said(lands.map((a) => ({ ...a, after: FLIES_MS - 20 })))];
  }
  // They climb to the next stop, the page turns to it, and the hand comes as a run up the keys, and goes with the felt.
  if (e.e === "climbs") return level === "off" ? [] : [{ beat: "hold", ms: CLIMBS_MS }, ...said(steps(5, 30, 96, 2))];
  if (e.e === "opens") return [{ beat: "cut" }, ...(level === "off" || e.shown.ev === null ? [] : [{ beat: "hold", ms: e.shown.ms } as const, ...said(heardIn(e.shown.ev, e.shown, null))])];
  // The shell has a card that is let go fly from under the pointer, as large as it lies in the hand. Held over somebody it is half as large and
  // hangs below him, so it sprang up to twice that, half of it over the page's edge (filmed 2026-12-24). A frame later it goes from its place.
  if (e.e === "played") return level === "off" ? [] : [{ beat: "hold", ms: 16 }];
  if (e.e === "key") {
    if (e.goes === "in") return [{ beat: "card", uid: uidOf(e.uid), from: "draw", to: "hand", gap: DEALT.gap }, ...said([{ ...dealtAt(e.shown.fight, e.uid, e.deals ?? e.shown.fight.hand.length), ...(level === "off" ? {} : { after: DEALT.sounds }) }])];
    return [{ beat: "card", uid: uidOf(e.uid), from: "hand", to: e.shown.fight.gone.includes(e.uid) ? "discard" : "spent", gap: e.does === true ? LIES_MS : 34, behind: true }, ...said([{ sound: "felt" }])];
  }
  // A cue without a beat would begin with the last moment of the fight and wipe it off the board: these wait till it is over.
  const after: Beat = { beat: "hold", ms: 0 };
  // And the clock in the bar runs on, ticking, by as much as the stop took.
  if (e.e === "now") {
    const gone = level === "off" || before === null || !("at" in before.page && before.page.at !== "fight" || "ask" in before.page) ? 0 : (before.gold ?? 0) - e.view.gold;
    return [after, ...said(Array.from({ length: gone > 0 ? Math.min(6, 2 + Math.floor(gone / 8)) : 0 }, (_, i, all = Math.min(6, 2 + Math.floor(gone / 8))) => ({ sound: "felt", after: Math.round((i * CLOCK_MS) / all), rate: 1.6, gain: 3 })))];
  }
  if (e.e === "end") return [after, ...(e.won ? said([{ sound: "won" }]) : [])];
  if (e.e !== "moment") return [];
  const { shown } = e, { ev } = shown;
  if (ev === null) return [];
  const pedal: SoundAsk[] = (shown.nth ?? 0) === 0 && ((ev.t === "act" && ev.now !== true) || ev.t === "weigh") ? [{ sound: "pedal" }] : [];
  const page = before?.page, was = page !== undefined && "at" in page && page.at === "fight" ? (page.fight as Fight) : null;
  const asks = [...playedIn(shown, before), ...pedal, ...heardIn(ev, shown, was)];
  // The last of them gone home, or the piano on the floor for good.
  const ends: Beat[] = ((ev.t === "go" || ev.t === "lift") && ev.last === true) || (ev.t === "tip" && ev.sink === true) ? [{ beat: "decided", after: level === "off" ? 0 : when(ev).at }] : [];
  if (level !== "off") return [{ beat: "hold", ms: shown.ms }, ...ends, ...said(asks)];
  const once = asks.filter((a, i) => !isOnTheWay(a.sound) && asks.findIndex((b) => b.sound === a.sound) === i).map(({ after: _, ...a }) => a);
  return [{ beat: "hold", ms: ev.t === "tip" && ev.sink === true ? 1400 : Math.min(460, shown.ms) }, ...ends, ...said(once)];
}

/** What plays a sound that no moment and no touch asks for, once the page may be heard (game.ts `byItself`). */
let plays: ((a: SoundAsk) => void) | null = null;
/** Said by a page itself: a slip on the lid of the first page (alive.tsx), a key of the keyboard that does nothing else (front.tsx). */
export const itself = (...asks: readonly SoundAsk[]): void => asks.forEach((a) => plays?.(a));

/** A white key of the keyboard under a page, from the C in the middle on: each has its own note, in the key the music is in. */
export const keyNote = (i: number, gain = 0): SoundAsk => ({ ...keyAt(60 + degree(Math.max(0, i)), 1), gain });
/** Which of them a control of the page is, by where it lies; null for one that is no key. */
function keyOf(id: string): number | null {
  const key = [...(globalThis.document?.querySelectorAll<HTMLElement>(".pid-white") ?? [])].find((k) => k.dataset["control"] === id || k.dataset["actionKey"] === id || k.dataset["setting"] === id);
  return key === undefined ? null : Number(key.style.getPropertyValue("--pid-nth"));
}

/**
 * An end in the hand: the wood creaks at each rung it goes down or comes back up, lower the steeper it lies, and the strings murmur under it. Read
 * off the board as it is drawn (its grip, `data-end`, and what the sign of the slope says), so that nothing is heard that is not seen.
 */
function followsHand(play: (a: SoundAsk) => void): void {
  let grip: string | null = null, stood = 0;
  const topOf = (end: string): number | null => document.querySelector(`[data-end="${end}"]`)?.getBoundingClientRect().y ?? null;
  const steep = (): number => Number(/\d+/.exec(document.querySelector("[data-level]")?.getAttribute("aria-label") ?? "")?.[0] ?? 0);
  const hears = (): void => {
    const y = grip === null ? null : topOf(grip);
    if (y === null || Math.abs(y - stood) < 3) return;
    const by = y - stood;
    stood = y;
    const n = steep(), rate = (grip === "1" ? HER : 1) * semis(-1.1 * n);
    play({ sound: by > 0 ? "hand.down" : "hand.up", rate });
    play(n === 0 ? { sound: "end.sets", gain: -5 } : { sound: "murmurs", rate: semis(-n), gain: Math.min(0, 1.5 * n - 7) });
  };
  document.addEventListener("pointerdown", (e) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-end], [data-front]") : null;
    if (el !== null) grip = (el.dataset["end"] ?? el.dataset["front"])!, stood = topOf(grip) ?? 0;
  }, { capture: true });
  // The board is drawn anew with the rung the hand asks for, a frame later.
  document.addEventListener("pointermove", () => void (grip !== null && requestAnimationFrame(hears)), { capture: true, passive: true });
  // Let go where it began, or put back by Escape: it comes up again. A pull that counts takes the grips away, and its moment is heard by itself.
  for (const t of ["pointerup", "pointercancel"] as const) document.addEventListener(t, () => void (grip !== null && requestAnimationFrame(() => (hears(), (grip = null)))), { capture: true });
}

/** The first key pointed at is heard where the browser lets a page be heard before it is pressed; most wait for the first press, and then all of it is there. */
function hearsEarly(): void {
  if (typeof AudioContext === "undefined") return;
  document.addEventListener("pointerover", function first(e): void {
    if (!(e.target instanceof Element) || e.target.closest("button") === null) return;
    document.removeEventListener("pointerover", first, { capture: true });
    const tries = new AudioContext();
    // Let in, the shell's own is made as by a press (packages/shell/src/audio/install.ts `windowPresses`).
    const nth = Number((e.target.closest(".pid-white") as HTMLElement | null)?.style.getPropertyValue("--pid-nth") || NaN);
    setTimeout(() => {
      if (tries.state === "running") {
        window.dispatchEvent(new Event("touchend"));
        if (!Number.isNaN(nth)) setTimeout(() => itself(keyNote(nth, -17)), 80);
      }
      void tries.close();
    }, 60);
  }, { capture: true });
}

/** The card under the hand, by its picture: a card in an offer has no place in the deck yet. */
function noteAt(on: Touched): { readonly sound: string; readonly rate: number } | null {
  const all = [...(globalThis.document?.querySelectorAll<HTMLElement>(`[data-card-uid="${on.id}"]`) ?? [])];
  const card = all.find((c) => c.matches(":hover")) ?? all[0];
  const id = card?.querySelector("[data-art^='card/']")?.getAttribute("data-art")?.slice(5);
  return card === undefined || id === undefined ? null : noteOf(id, card.dataset["upgraded"] === "true" ? 1 : 0);
}
function touch(what: Touch, on: Touched): SoundAsk | null {
  if (on.kind === "card") {
    const note = noteAt(on);
    if (what === "over") return note === null ? { sound: "felt" } : { ...note, gain: -21 };
    if (what === "lift") return note === null ? { sound: "felt" } : { ...note, gain: -14 };
    return what === "refused" ? { sound: "stuck" } : what === "back" ? { sound: "felt", gain: 4 } : null;
  }
  if (what === "refused") return { sound: "stuck", gain: -3 };
  // A key of the piano under a page sounds its own note, pointed at and pressed.
  const nth = what === "over" || what === "press" ? keyOf(on.id) : null;
  if (nth !== null) return keyNote(nth, what === "over" ? -17 : -3);
  const rung = /^lift:[01]=(\d)$/.exec(on.id.startsWith(FIGHT) ? on.id.slice(FIGHT.length) : "");
  if (what === "over") return { sound: "felt", ...(rung === null ? {} : { rate: semis(Number(rung[1]) * 2 - 8) }) };
  // What an act of the fight does is heard by itself.
  return what === "press" && !on.id.startsWith(FIGHT) ? { sound: "press" } : null;
}

export const audio: GameAudio<Shape> = {
  sounds: { ...soundsFrom(PATCHES), ...CLOSING },
  beds: {},
  bed: () => null,
  // A last chord is not cut off by the page that comes after it, and a run down nine keys is nine notes.
  mix: { ringOn: true, voices: 12 },
  touch,
  byItself: (play) => {
    plays = play;
    if (typeof document !== "undefined") followsHand(play), hearsEarly();
  },
  blow: { sound: "hit" },
};

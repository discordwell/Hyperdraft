/** What the street sounds like: rubber and air, string, cloth, paper, coins, a brass bell, and a crowd that is there all the
 *  time. (Bell, coins and paper began as the recipes in the yard's `shell/src/audio/patches.ts`.) */
import type { Cue, Palette, Room, Voice } from '../../audio';
import type { Synth } from '../../audio/synth';
import { LARGE_LOAN, pumped } from './blow';
import { calls } from './calls';
import { nthIn } from './goes';
import { AH, air, EH, OH, squeak, voice } from './throat';
import { list, rateOn, type Card, type FinanceBoard } from './types';

const db = (n: number) => 10 ** (n / 20);

/** A brass bell struck: its hum, its strike and what rings over them, not quite in tune with each other. */
function bell(s: Synth, at: number, f: number, decay: number, peak = 1) {
  s.modal(at, [[0.5, 1.1, 0.35], [1, 1, 1], [1.19, 0.75, 0.42], [1.5, 0.55, 0.3], [2, 0.62, 0.5], [2.74, 0.3, 0.28], [3.76, 0.18, 0.2], [5.4, 0.1, 0.12]].map(([k, d, a]) => ({ f: s.vary(f * k, 0.002), decay: decay * d, amp: a * peak * 0.4 })));
  s.burst({ at, dur: 0.02, type: 'highpass', freq: 3500, peak: peak * 0.35 });
}
/** Many of them at once, up and down again. */
function people(s: Synth, at: number, dur: number, n: number, peak: number, mouth: readonly [number, number], bend: number) {
  for (let i = 0; i < n; i++) {
    const pitch = s.between(115, 330);
    voice(s, at + s.between(0, dur * 0.22), dur * s.between(0.6, 0.85), pitch, mouth, peak / Math.sqrt(n), pitch * bend * s.between(0.94, 1.06));
  }
  s.chain(s.noise(at, dur), s.filter('bandpass', mouth[1] * 1.3, 0.6), s.swell(at, dur * 0.3, dur * 0.15, dur * 0.5, peak * 0.5));
}
/** Something hollow and full of air is struck. */
function bonk(s: Synth, at: number, f: number, dur: number, peak: number) {
  s.tone({ type: 'sine', freq: f * 1.7, to: f, at, dur: dur * 1.2, hold: dur * 0.15, peak, attack: 0.002 });
  s.tone({ type: 'sine', freq: f * 3.3, to: f * 2.2, at, dur: dur * 0.7, peak: peak * 0.5, attack: 0.001 });
  s.burst({ at, dur: 0.03, type: 'bandpass', freq: 1500, q: 0.8, peak: peak * 0.7 });
}
/** A sandbag, a boot, a lead weight: it stays a moment on the stones before it is still. */
function thud(s: Synth, at: number, f: number, dur: number, peak: number) {
  s.tone({ type: 'sine', freq: f * 1.7, to: f * 0.75, at, dur: dur * 1.2, hold: dur * 0.2, peak: peak * 0.8, attack: 0.002 });
  s.tone({ type: 'triangle', freq: f * 3.6, to: f * 2.1, at, dur: dur * 0.75, hold: dur * 0.08, peak: peak * 0.42, attack: 0.002 });
  s.burst({ at, dur: dur * 0.5, type: 'lowpass', freq: 900, to: 260, peak: peak * 0.8, attack: 0.001 });
}
const clink = (s: Synth, at: number, peak: number) => {
  const f = s.between(2350, 3300);
  s.modal(at, [{ f, decay: 0.16, amp: peak * 0.5 }, { f: f * 1.52, decay: 0.24, amp: peak * 0.4 }, { f: f * 2.43, decay: 0.1, amp: peak * 0.25 }]);
  s.burst({ at, dur: 0.006, type: 'highpass', freq: 5000, peak: peak * 0.4 });
};
const rip = (s: Synth, at: number, span: number, peak: number) => s.grains({ at, span, count: Math.round(span * 150), dur: [0.006, 0.018], freq: [1100, 4200], q: 1.2, db: [-16, 0].map((d) => d + 20 * Math.log10(peak)) as [number, number], accel: 0.8 });
const flap = (s: Synth, at: number, peak: number, f = 700) => {
  s.burst({ at, dur: 0.07, type: 'bandpass', freq: s.vary(f, 0.2), to: f * 0.5, q: 0.8, attack: 0.004, peak });
  s.burst({ at, dur: 0.02, type: 'highpass', freq: 2600, peak: peak * 0.3 });
};
const paper = (s: Synth, at: number, span: number, peak: number) => s.grains({ at, span, count: 9, dur: [0.005, 0.02], freq: [1800, 6200], q: 0.9, db: [-14 + 20 * Math.log10(peak), 20 * Math.log10(peak)] });
/** What comes back from the houses across the street. */
const echo = (s: Synth, at: number, peak: number) => {
  for (const [late, down, f] of [[0.085, 0.3, 1300], [0.16, 0.17, 850], [0.27, 0.09, 600]]) s.burst({ at: at + late, dur: 0.12 + late * 0.6, type: 'bandpass', freq: f, q: 0.5, attack: 0.006, peak: peak * down });
};

const often = { variants: 3 } as const;
const voices: Record<string, Voice> = {
  // The hand.
  press: { ms: 110, level: 'press', ...often, draw: (s) => { s.modal(0, [{ f: s.vary(980, 0.05), decay: 0.035, amp: 0.5 }, { f: s.vary(2140, 0.05), decay: 0.02, amp: 0.3 }]); s.burst({ at: 0, dur: 0.012, type: 'highpass', freq: 2500, peak: 0.6 }); s.tone({ type: 'sine', freq: 260, to: 170, at: 0.001, dur: 0.05, peak: 0.6 }); s.burst({ at: 0.055, dur: 0.01, type: 'bandpass', freq: 3200, q: 1, peak: 0.2 }); } },
  over: { ms: 60, level: 'pointer', ...often, draw: (s) => { s.tone({ type: 'sine', freq: s.vary(520, 0.12), to: 380, at: 0, dur: 0.035, attack: 0.002 }); s.burst({ at: 0, dur: 0.018, type: 'bandpass', freq: 1500, q: 0.9, peak: 0.35 }); } },
  lift: { ms: 190, level: 'lifted', ...often, draw: (s) => { air(s, 0, 0.13, 700, 2100, 0.6, 0.03); squeak(s, 0.012, 0.09, s.vary(560, 0.1), 820, 0.5); } },
  aim: { ms: 110, level: 'press', ...often, draw: (s) => { s.tone({ type: 'triangle', freq: s.vary(392, 0.02), at: 0, dur: 0.08, attack: 0.004, peak: 0.7 }); s.tone({ type: 'sine', freq: s.vary(784, 0.02), at: 0.012, dur: 0.06, attack: 0.004, peak: 0.35 }); } },
  drop: { ms: 160, level: 'lifted', ...often, draw: (s) => air(s, 0, 0.12, s.vary(1500, 0.1), 480, 1, 0.012) },
  back: { ms: 330, level: 'lifted', ...often, draw: (s) => { air(s, 0, 0.27, 1900, 420, 0.8, 0.02); squeak(s, 0.02, 0.16, s.vary(640, 0.08), 330, 0.35); } },
  refuse: { ms: 240, level: 'drawn', variants: 2, draw: (s) => { bonk(s, 0, 168, 0.09, 0.9); bonk(s, 0.105, 141, 0.11, 0.8); } },
  // Cards; and the weight of a Trader on the stones.
  deal: { ms: 560, level: 'drawn', draw: (s) => { for (let i = 0; i < 4; i++) { const at = i * 0.085; s.burst({ at, dur: 0.07, type: 'bandpass', freq: 2400, to: 900, q: 0.7, attack: 0.012, peak: 0.6 }); s.burst({ at: at + 0.055, dur: 0.03, type: 'lowpass', freq: 1300, peak: 0.9 }); s.tone({ type: 'sine', freq: s.vary(240, 0.06), to: 150, at: at + 0.055, dur: 0.05, peak: 0.6 }); } } },
  down: { ms: 220, level: 'played', ...often, draw: (s) => { thud(s, 0, s.vary(96, 0.05), 0.16, 1); s.grains({ at: 0.006, span: 0.07, count: 8, dur: [0.004, 0.014], freq: [900, 3200], q: 1, db: [-18, -7] }); } },
  draw: { ms: 260, level: 'drawn', ...often, draw: (s) => { paper(s, 0, 0.05, 0.5); air(s, 0.02, 0.14, 700, 1700, 0.5, 0.05); squeak(s, 0.09, 0.07, s.vary(500, 0.1), 680, 0.35); } },
  play: { ms: 200, level: 'way', ...often, draw: (s) => { air(s, 0, 0.16, 600, 1900, 1, 0.04); paper(s, 0.01, 0.05, 0.35); } },
  // Blows. On a banner: cloth, the pole, a tear. On another balloon: rubber.
  swish: { ms: 200, level: 'way', ...often, draw: (s) => air(s, 0, 0.15, 420, s.vary(1900, 0.15), 1, 0.09) },
  graze: { ms: 230, level: 'light', ...often, draw: (s) => { bonk(s, 0, s.vary(205, 0.05), 0.17, 1); s.burst({ at: 0, dur: 0.14, type: 'lowpass', freq: 700, to: 320, attack: 0.002, peak: 0.8 }); flap(s, 0.004, 0.7, 900); rip(s, 0.03, 0.12, 0.45); } },
  hit: { ms: 480, level: 'blow', variants: 3, draw: (s) => { thud(s, 0, s.vary(98, 0.04), 0.24, 1.2); bonk(s, 0, 175, 0.14, 0.6); flap(s, 0.003, 0.9, 1000); rip(s, 0.05, 0.2, 0.6); echo(s, 0, 0.5); flap(s, 0.17, 0.35, 600); } },
  slam: { ms: 900, level: 'great', variants: 2, draw: (s) => s.hall(0.7, 1500, -12, () => { thud(s, 0, 72, 0.34, 1.2); bonk(s, 0, 132, 0.18, 0.9); s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 1800, peak: 1 }); s.modal(0.004, [{ f: 318, decay: 0.5, amp: 0.3 }, { f: 861, decay: 0.32, amp: 0.2 }, { f: 1604, decay: 0.18, amp: 0.12 }]); rip(s, 0.06, 0.34, 0.9); flap(s, 0.2, 0.5, 520); flap(s, 0.36, 0.35, 460); }) },
  bump: { ms: 230, level: 'light', ...often, draw: (s) => { bonk(s, 0, s.vary(236, 0.07), 0.15, 1); squeak(s, 0.03, 0.09, s.vary(620, 0.12), 470, 0.4); } },
  thump: { ms: 270, level: 'blow', variants: 3, draw: (s) => { bonk(s, 0, s.vary(140, 0.05), 0.2, 1.1); thud(s, 0, 84, 0.16, 0.8); squeak(s, 0.045, 0.16, s.vary(430, 0.1), 300, 0.45); } },
  block: { ms: 230, level: 'works', variants: 2, draw: (s) => { squeak(s, 0, 0.1, 240, 330, 0.6); thud(s, 0.06, 110, 0.1, 0.7); } },
  // One steps forward to attack: the drum of the parade, a stroke for each.
  drum: { ms: 300, level: 'played', ...often, draw: (s) => { for (const [at, k] of [[0, 0.45], [0.075, 1]]) { s.tone({ type: 'sine', freq: s.vary(172, 0.03), to: 92, at, dur: 0.15, hold: 0.02, peak: k, attack: 0.002 }); s.burst({ at, dur: 0.02, type: 'bandpass', freq: 1500, q: 0.8, peak: k * 0.6 }); s.grains({ at: at + 0.004, span: 0.11, count: 16, dur: [0.004, 0.012], freq: [1700, 4600], q: 1, db: [-24 + 20 * Math.log10(k), -11 + 20 * Math.log10(k)] }); } } },
  /** Many of them at once: one roll that swells, and its last stroke. */
  roll: { ms: 640, level: 'played', variants: 2, draw: (s) => { for (let i = 0; i < 11; i++) { const at = i < 10 ? i * 0.036 + s.between(0, 0.004) : 0.385, k = i < 10 ? 0.2 + 0.045 * i : 1; s.tone({ type: 'sine', freq: s.vary(i < 10 ? 186 : 172, 0.03), to: i < 10 ? 120 : 92, at, dur: i < 10 ? 0.06 : 0.17, hold: 0.01, peak: k * 0.9, attack: 0.002 }); s.burst({ at, dur: 0.018, type: 'bandpass', freq: 1500, q: 0.8, peak: k * 0.6 }); s.grains({ at: at + 0.003, span: i < 10 ? 0.04 : 0.12, count: i < 10 ? 6 : 16, dur: [0.004, 0.012], freq: [1700, 4600], q: 1, db: [-24 + 20 * Math.log10(k), -11 + 20 * Math.log10(k)] }); } } },
  // They make up their minds: the crowd draws in its breath, the drum gets faster, and the rubber tighter with it.
  hush: { ms: 1050, level: 'way', draw: (s) => { for (let i = 0; i < 9; i++) { const at = s.between(0, 0.22); s.burst({ at, dur: s.between(0.55, 0.8), type: 'bandpass', freq: s.between(620, 1100), to: s.between(1600, 2900), q: 1.5, attack: 0.5, peak: 0.42 }); } people(s, 0.05, 0.7, 4, 0.22, OH, 1.12); } },
  ...Object.fromEntries([1, 2, 3, 4].map((k): [string, Voice] => [`tense${k}`, { ms: 230, level: 'way', variants: 2, draw: (s) => {
    const f = 118 * 1.09 ** k;
    s.tone({ type: 'sine', freq: s.vary(f * 1.7, 0.02), to: f * 0.8, at: 0, dur: 0.17, hold: 0.02, peak: 1, attack: 0.002 });
    s.tone({ type: 'triangle', freq: f * 3.1, to: f * 2, at: 0, dur: 0.09, peak: 0.4, attack: 0.002 });
    s.burst({ at: 0, dur: 0.018, type: 'bandpass', freq: 1300, q: 0.8, peak: 0.45 });
    squeak(s, 0.05, 0.12, 210 * 1.24 ** k, 262 * 1.24 ** k, 0.12 + 0.07 * k);
  } }])),
  blocked: { ms: 340, level: 'light', variants: 2, draw: (s) => { bonk(s, 0, 190, 0.18, 1); thud(s, 0, 110, 0.12, 0.6); squeak(s, 0.02, 0.18, 700, 420, 0.5); } },
  fall: { ms: 560, level: 'kills', variants: 3, draw: (s) => { s.through([s.filter('lowpass', 7000)], () => s.burst({ at: 0, dur: 0.07, type: 'highpass', freq: 500, attack: 0.001, peak: 0.95 })); s.burst({ at: 0, dur: 0.04, type: 'bandpass', freq: s.vary(1700, 0.15), q: 0.6, attack: 0.001, peak: 0.9 }); s.tone({ type: 'sine', freq: 330, to: 88, at: 0, dur: 0.34, hold: 0.06, peak: 1.25, attack: 0.0015 }); s.tone({ type: 'triangle', freq: 520, to: 170, at: 0, dur: 0.2, hold: 0.02, peak: 0.45, attack: 0.0015 }); s.burst({ at: 0.004, dur: 0.32, type: 'lowpass', freq: 700, to: 180, attack: 0.004, peak: 1.4 }); echo(s, 0, 1); for (const at of [0.06, 0.12, 0.21]) flap(s, at + s.between(0, 0.02), 0.16, 1500); } },
  /** The last of a whole string: the loudest thing in the street. It comes back from the houses, and the scraps come down after it. */
  boom: { ms: 1300, level: 'ends', variants: 2, draw: (s) => s.hall(0.9, 1700, -9, () => {
    s.through([s.filter('lowpass', 7000)], () => s.burst({ at: 0, dur: 0.1, type: 'highpass', freq: 420, attack: 0.0005, peak: 1.5 }));
    s.tone({ type: 'sine', freq: 260, to: 54, at: 0, dur: 0.42, hold: 0.04, peak: 1.4, attack: 0.0008 });
    s.tone({ type: 'triangle', freq: 410, to: 118, at: 0, dur: 0.22, peak: 0.7, attack: 0.0008 });
    s.burst({ at: 0.004, dur: 0.38, type: 'lowpass', freq: 760, to: 150, attack: 0.003, peak: 1.5 });
    echo(s, 0, 1.5);
    for (const [i, at] of [0.1, 0.19, 0.31, 0.46, 0.63].entries()) flap(s, at + s.between(0, 0.02), 0.3 - i * 0.04, 1300 - i * 140);
  }) },
  // The day.
  turn: { ms: 1500, level: 'yours', draw: (s) => { bell(s, 0, 1318, 0.7, 0.7); bell(s, 0.14, 1760, 1.2, 0.8); } },
  theirs: { ms: 1100, level: 'theirs', draw: (s) => { bell(s, 0, 587, 0.9, 0.8); s.burst({ at: 0, dur: 0.5, type: 'lowpass', freq: 320, attack: 0.12, peak: 0.5 }); } },
  begin: { ms: 2300, level: 'great', draw: (s) => { people(s, 0, 1.9, 13, 1, AH, 1.16); for (const [i, at] of [0.5, 0.64].entries()) bell(s, at, 1046, 1.1, 0.35 + i * 0.1); for (const [i, at] of [0.6, 0.71, 0.82, 0.93, 1.08].entries()) flap(s, at, 0.4 - i * 0.04, 620 + i * 40); } }, // the flags run out, the banners are let down
  // What the game says itself, the soonest first: they are drawn in this order. The air that goes into a Trader that comes, in three sizes.
  airs: { ms: 420, level: 'drawn', variants: 2, draw: (s) => { air(s, 0, 0.3, 1500, 3100, 0.8, 0.1); squeak(s, 0.2, 0.1, 480, 720, 0.45); } },
  airm: { ms: 620, level: 'played', variants: 2, draw: (s) => { air(s, 0, 0.46, 1000, 2700, 0.9, 0.16); squeak(s, 0.2, 0.12, 300, 390, 0.35); squeak(s, 0.38, 0.12, 380, 560, 0.5); } },
  airl: { ms: 960, level: 'works', draw: (s) => { air(s, 0, 0.72, 600, 2100, 1, 0.26); s.burst({ at: 0, dur: 0.7, type: 'lowpass', freq: 380, attack: 0.25, peak: 0.5 }); for (const [at, f] of [[0.24, 170], [0.44, 215], [0.62, 290]]) squeak(s, at, 0.15, f, f * 1.32, 0.6); } },
  // The pump, one stroke after another: the tighter the rubber, the higher.
  // Heard more than anything else: the shortest, and soft.
  coin: { ms: 120, level: 'pointer', ...often, draw: (s) => { const f = s.between(2350, 3300); s.modal(0, [{ f, decay: 0.07, amp: 0.5 }, { f: f * 1.52, decay: 0.09, amp: 0.3 }]); s.burst({ at: 0, dur: 0.005, type: 'highpass', freq: 5000, peak: 0.25 }); } },
  ...Object.fromEntries([1, 2, 3, 4, 5].map((k): [string, Voice] => [`pump${k}`, { ms: 330, level: 'works', variants: 2, draw: (s) => {
    const f = 250 * 1.19 ** k;
    s.burst({ at: 0, dur: 0.02, type: 'bandpass', freq: 1900, q: 1.3, peak: 0.6 });
    s.tone({ type: 'sine', freq: 190, to: 120, at: 0, dur: 0.07, peak: 0.7 });
    air(s, 0.012, 0.17, 460 + 60 * k, 1500 + 220 * k, 1, 0.06);
    squeak(s, 0.09, 0.13, f, f * 1.3, 0.35 + 0.09 * k);
    s.burst({ at: 0.2, dur: 0.012, type: 'bandpass', freq: 1300, q: 1.4, peak: 0.35 });
  } }])),
  bell: { ms: 1900, level: 'shown', draw: (s) => { for (const [i, at] of [0, 0.115, 0.23, 0.35].entries()) bell(s, at, 1046, i === 3 ? 1.5 : 0.6, [1, 0.8, 0.88, 0.72][i]); } },
  coins: { ms: 950, level: 'works', variants: 2, draw: (s) => { for (let i = 0; i < 11; i++) clink(s, 0.62 * (i / 11) ** 1.2 + s.between(0, 0.03), db(-s.between(0, 11))); } },
  slip: { ms: 120, level: 'way', ...often, draw: (s) => { s.burst({ at: 0, dur: 0.035, type: 'bandpass', freq: s.vary(2300, 0.15), q: 0.8, peak: 0.9 }); s.tone({ type: 'sine', freq: s.vary(330, 0.08), to: 210, at: 0, dur: 0.045, peak: 0.5 }); } },
  line: { ms: 720, level: 'way', variants: 2, draw: (s) => { for (const at of [0, 0.13, 0.27, 0.38]) flap(s, at + s.between(0, 0.03), s.between(0.5, 1), 620); squeak(s, 0.02, 0.22, 980, 1260, 0.16); squeak(s, 0.3, 0.2, 1080, 1330, 0.13); } },
  paid: { ms: 430, level: 'light', draw: (s) => { thud(s, 0, 92, 0.2, 1); s.modal(0, [{ f: 388, decay: 0.1, amp: 0.4 }]); rip(s, 0.05, 0.3, 0.7); } },
  vent: { ms: 400, level: 'played', variants: 2, draw: (s) => { air(s, 0, 0.32, 2900, 900, 1, 0.012); squeak(s, 0.02, 0.24, 860, 430, 0.4); } },
  // Water: somebody comes up out of it, larger than the street, and is down in it again after 0.32 s; it runs; it comes up under one alone; and it has him.
  surge: { ms: 900, level: 'great', variants: 2, draw: (s) => s.hall(0.6, 1200, -13, () => {
    s.burst({ at: 0, dur: 0.34, type: 'lowpass', freq: 160, to: 1100, attack: 0.24, peak: 0.9 }); s.tone({ type: 'sine', freq: 46, to: 98, at: 0, dur: 0.33, hold: 0.1, attack: 0.2, peak: 0.8 }); squeak(s, 0.03, 0.2, 150, 260, 0.35);
    thud(s, 0.32, 58, 0.42, 1.3); s.burst({ at: 0.32, dur: 0.5, type: 'lowpass', freq: 2600, to: 240, attack: 0.004, peak: 1.3 }); s.burst({ at: 0.325, dur: 0.3, type: 'highpass', freq: 2400, attack: 0.02, peak: 0.45 });
  }) },
  wash: { ms: 1250, level: 'light', variants: 2, draw: (s) => { s.burst({ at: 0, dur: 1, type: 'bandpass', freq: 420, to: 1500, q: 0.6, attack: 0.3, peak: 1 }); s.burst({ at: 0.1, dur: 1.05, type: 'highpass', freq: 3000, attack: 0.5, peak: 0.3 }); s.grains({ at: 0.15, span: 0.95, count: 60, dur: [0.008, 0.03], freq: [600, 2400], q: 2, db: [-24, -9] }); } },
  rises: { ms: 480, level: 'light', variants: 2, draw: (s) => { s.burst({ at: 0, dur: 0.36, type: 'bandpass', freq: 240, to: 1300, q: 0.7, attack: 0.26, peak: 1.2 }); s.tone({ type: 'sine', freq: 80, to: 190, at: 0, dur: 0.33, attack: 0.2, peak: 0.6 }); } },
  splash: { ms: 380, level: 'light', variants: 3, draw: (s) => { s.burst({ at: 0, dur: 0.09, type: 'lowpass', freq: 3200, to: 500, attack: 0.001, peak: 1.2 }); s.tone({ type: 'sine', freq: s.vary(210, 0.05), to: 560, at: 0.012, dur: 0.1, peak: 0.8, attack: 0.004 }); s.burst({ at: 0.02, dur: 0.28, type: 'highpass', freq: 2200, attack: 0.012, peak: 0.4 }); s.grains({ at: 0.06, span: 0.24, count: 12, dur: [0.01, 0.03], freq: [700, 2200], q: 6, db: [-18, -7] }); } },
  gasp: { ms: 900, level: 'way', variants: 2, draw: (s) => people(s, 0, 0.8, 9, 1, OH, 0.78) },
  // His alarm clock: a hammer between two small bells; and a sign that is stamped on somebody.
  alarm: { ms: 760, level: 'works', variants: 2, draw: (s) => {
    for (let i = 0; i < 13; i++) { const f = i % 2 ? 2637 : 2217, at = i * 0.034; s.modal(at, [{ f: s.vary(f, 0.003), decay: i > 10 ? 0.4 : 0.11, amp: 0.5 }, { f: f * 1.51, decay: 0.09, amp: 0.3 }, { f: f * 2.74, decay: 0.05, amp: 0.18 }]); s.burst({ at, dur: 0.006, type: 'highpass', freq: 4200, peak: 0.4 }); }
    s.grains({ at: 0, span: 0.42, count: 26, dur: [0.004, 0.012], freq: [500, 1500], q: 2, db: [-20, -10] }); // its feet on the tin
  } },
  tag: { ms: 170, level: 'played', ...often, draw: (s) => { bonk(s, 0, s.vary(310, 0.04), 0.09, 0.8); s.modal(0, [{ f: s.vary(784, 0.02), decay: 0.09, amp: 0.4 }, { f: s.vary(1568, 0.02), decay: 0.06, amp: 0.25 }]); paper(s, 0.008, 0.04, 0.4); } },
  // Paper.
  order: { ms: 460, level: 'played', variants: 2, draw: (s) => { paper(s, 0, 0.09, 0.9); flap(s, 0.02, 0.7, 1200); air(s, 0.1, 0.27, 500, 2300, 0.6, 0.2); } },
  stamp: { ms: 260, level: 'light', variants: 2, draw: (s) => { thud(s, 0, 105, 0.2, 1); s.modal(0, [{ f: s.vary(430, 0.04), decay: 0.09, amp: 0.4 }, { f: s.vary(1060, 0.04), decay: 0.05, amp: 0.25 }]); paper(s, 0.012, 0.05, 0.5); } },
  // A great thumb comes down on somebody: all the air goes out of him at once. And one of his places for Debt breaks off its row.
  pressed: { ms: 560, level: 'blow', variants: 2, draw: (s) => { thud(s, 0, 78, 0.26, 1.2); bonk(s, 0, 152, 0.16, 0.8); air(s, 0.02, 0.34, 3100, 480, 1, 0.01); squeak(s, 0.03, 0.17, 760, 250, 0.7); squeak(s, 0.23, 0.13, 270, 420, 0.4); } },
  snap: { ms: 190, level: 'works', ...often, draw: (s) => { s.burst({ at: 0, dur: 0.012, type: 'highpass', freq: 2600, attack: 0.001, peak: 0.5 }); s.modal(0, [{ f: s.vary(470, 0.02), decay: 0.13, amp: 0.5 }, { f: s.vary(940, 0.02), decay: 0.1, amp: 0.6 }, { f: s.vary(1720, 0.02), decay: 0.05, amp: 0.3 }]); s.burst({ at: 0.03, dur: 0.07, type: 'bandpass', freq: 1500, to: 700, q: 0.9, peak: 0.3 }); } },
  envelope: { ms: 330, level: 'played', variants: 2, draw: (s) => { paper(s, 0, 0.16, 0.9); s.burst({ at: 0.2, dur: 0.05, type: 'lowpass', freq: 1200, peak: 1 }); s.tone({ type: 'sine', freq: 210, to: 130, at: 0.2, dur: 0.06, peak: 0.7 }); } },
  plank: { ms: 300, level: 'shown', variants: 2, draw: (s) => { thud(s, 0, 88, 0.18, 1); s.modal(0, [{ f: s.vary(310, 0.04), decay: 0.16, amp: 0.7 }, { f: s.vary(742, 0.04), decay: 0.09, amp: 0.4 }, { f: s.vary(1390, 0.04), decay: 0.05, amp: 0.2 }]); thud(s, 0.115, 104, 0.08, 0.28); } },
  rate: { ms: 340, level: 'works', variants: 2, draw: (s) => { flap(s, 0, 0.8, 800); flap(s, 0.09, 0.9, 700); s.modal(0.17, [{ f: 523, decay: 0.16, amp: 0.5 }, { f: 1244, decay: 0.09, amp: 0.3 }]); thud(s, 0.17, 120, 0.1, 0.8); } },
  spring: { ms: 760, level: 'blow', draw: (s) => { paper(s, 0, 0.09, 1); flap(s, 0.02, 0.9, 1300); for (const at of [0.12, 0.2, 0.28]) bell(s, at, 1568, 0.45, 0.5); } },
  /** One of yours: iron jaws clap together, and what it was laid for is there. */
  trap: { ms: 900, level: 'great', draw: (s) => { s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: 900, to: 3200, q: 0.9, attack: 0.07, peak: 0.5 }); for (const [at, f, k] of [[0.1, 1180, 1], [0.128, 1610, 0.8]]) { s.burst({ at, dur: 0.012, type: 'highpass', freq: 1800, attack: 0.0005, peak: k }); s.modal(at, [{ f, decay: 0.12, amp: 0.7 * k }, { f: f * 2.31, decay: 0.07, amp: 0.4 * k }]); } thud(s, 0.1, 92, 0.24, 1.2); for (const [i, at] of [0.24, 0.32, 0.4].entries()) bell(s, at, [1046, 1318, 1568][i], 0.7, 0.5 + 0.1 * i); } },
  take: { ms: 500, level: 'works', draw: (s) => { air(s, 0, 0.36, 500, 2600, 0.9, 0.2); squeak(s, 0.06, 0.26, 340, 700, 0.6); thud(s, 0.38, 104, 0.09, 0.6); } },
  // The end.
  drops: { ms: 1300, level: 'prize', draw: (s) => { s.modal(0, [{ f: 410, decay: 0.12, amp: 0.6 }, { f: 1130, decay: 0.07, amp: 0.4 }]); s.burst({ at: 0, dur: 0.03, type: 'bandpass', freq: 2200, peak: 0.9 }); for (const [i, at] of [0.12, 0.24, 0.35, 0.45, 0.54].entries()) flap(s, at, 0.35 + i * 0.09, 760 - i * 70); thud(s, 0.66, 70, 0.3, 1.2); flap(s, 0.67, 0.8, 380); for (let i = 0; i < 9; i++) clink(s, 0.7 + s.between(0, 0.4), db(-s.between(9, 20))); } },
  // The last page, to its picture: a letter goes up every 50 ms and nudges the air 0.46 s later; the bell on the button swings at 0.81.
  win: { ms: 2900, level: 'great', draw: (s) => {
    for (const [i, f] of [294, 330, 370, 440, 494, 587].entries()) { squeak(s, i * 0.05, 0.17, f * 1.5, f * 2.3, 0.3); bonk(s, 0.46 + i * 0.05, f, 0.16, 0.5); }
    people(s, 0.35, 2.2, 14, 0.9, AH, 1.12);
    s.grains({ at: 0.6, span: 1.8, count: 80, dur: [0.004, 0.012], freq: [900, 2600], q: 1, db: [-28, -14] });
    for (const [i, at] of [0.81, 1.05, 1.27].entries()) bell(s, at, 1046, i === 2 ? 1.5 : 0.5, 0.5);
  } },
  loss: { ms: 2700, level: 'great', draw: (s) => { // they come down with the air going out of them, one here and one there
    air(s, 0, 0.75, 2300, 500, 0.6, 0.03);
    squeak(s, 0.04, 0.6, 620, 220, 0.4);
    for (const [i, f] of [294, 262, 233, 220, 196, 175, 147].entries()) bonk(s, 0.59 + i * 0.032, f, 0.16, 0.4);
    people(s, 0.65, 1.2, 8, 0.45, OH, 0.7);
    bell(s, 0.81, 392, 1.7, 0.7);
  } },
  // What takes all you have is there: a great bell far down the street, struck twice, and a heart.
  peril: { ms: 2300, level: 'prize', draw: (s) => s.hall(1.1, 900, -10, () => {
    for (const [at, k] of [[0, 1], [0.92, 0.8]]) { bell(s, at, 147, 1.6, k); s.tone({ type: 'sine', freq: 74, to: 66, at, dur: 0.9, hold: 0.1, peak: 0.7 * k, attack: 0.004 }); }
    for (const at of [0.34, 0.5, 1.26, 1.42]) s.tone({ type: 'sine', freq: 84, to: 44, at, dur: 0.15, hold: 0.02, peak: 0.55, attack: 0.004 });
  }) },
  ...calls,
};

/** A big street with people in it, a long way below the houses. Now and then: pigeons go up, somebody calls what he sells, a clock strikes far off, a wire prints its prices behind a window. */
const street: Room = { seconds: 37, level: -19, draw(s) {
  s.air({ type: 'lowpass', freq: 190, peak: 0.5, sways: { times: 3, by: 0.3 } });
  s.from(-0.6, () => { s.air({ type: 'bandpass', freq: 430, q: 0.9, peak: 0.6, sways: { times: 71, by: 0.3 } }); s.air({ type: 'bandpass', freq: 980, q: 1.4, peak: 0.3, sways: { times: 113, by: 0.45 } }); });
  s.from(0.6, () => { s.air({ type: 'bandpass', freq: 520, q: 0.9, peak: 0.6, sways: { times: 83, by: 0.3 } }); s.air({ type: 'bandpass', freq: 1150, q: 1.4, peak: 0.26, sways: { times: 127, by: 0.45 } }); });
  s.strew(74, (at, i) => s.from(s.between(-0.9, 0.9), () => voice(s, at, s.between(0.12, 0.34), s.between(100, 260), [AH, OH, EH][i % 3], s.between(0.05, 0.16), s.between(95, 250))));
  s.strew(6, (at) => s.from(s.between(-0.8, 0.8), () => { flap(s, at, 0.13, 500); flap(s, at + 0.16, 0.09, 430); })); // flags on the houses
  s.from(-0.8, () => { for (let i = 0; i < 26; i++) flap(s, 2.5 + i * 0.075 + s.between(0, 0.03), 2.6 * (1 - i / 30) * s.between(0.4, 1), 900 + i * 22); });
  s.from(0.55, () => { for (const [at, dur, f, to] of [[13.2, 0.35, 196, 233], [13.6, 0.8, 233, 175]]) voice(s, at, dur, f, EH, 1.6, to); });
  s.through([s.filter('lowpass', 900)], () => s.from(-0.35, () => { for (const at of [20.5, 22.7]) bell(s, at, 392, 2.6, 0.6); }));
  s.from(0.85, () => { for (let i = 0, at = 29; i < 30; i++, at += i % 9 ? s.between(0.055, 0.08) : 0.32) s.burst({ at, dur: 0.012, type: 'bandpass', freq: s.vary(2600, 0.1), q: 2, attack: 0.001, peak: 1.1 }); });
} };
const rain: Room = { seconds: 35, level: -23, draw(s) {
  s.from(-0.5, () => s.air({ type: 'highpass', freq: 3400, peak: 0.3, sways: { times: 3, by: 0.25 } }));
  s.from(0.5, () => s.air({ type: 'highpass', freq: 2900, peak: 0.3, sways: { times: 2, by: 0.25 } }));
  s.air({ type: 'bandpass', freq: 760, q: 0.5, peak: 0.34, sways: { times: 5, by: 0.2 } });
  s.strew(160, (at) => s.from(s.between(-1, 1), () => s.tone({ type: 'sine', freq: s.between(700, 1900), to: s.between(420, 700), at, dur: 0.035, peak: s.between(0.03, 0.13) }))); // on the awnings
} };
const storm: Room = { seconds: 41, level: -21, draw(s) {
  s.air({ type: 'bandpass', freq: 330, q: 2.2, peak: 1, sways: { times: 4, by: 0.55, moves: 0.45 } });
  s.air({ type: 'bandpass', freq: 720, q: 3, peak: 0.35, sways: { times: 5, by: 0.7, moves: 0.35 } });
  s.strew(2, (at) => { s.burst({ at, dur: 3.2, type: 'lowpass', freq: 420, to: 120, attack: 0.3, peak: 0.9 }); s.burst({ at: at + 0.5, dur: 2.2, type: 'lowpass', freq: 260, attack: 0.5, peak: 0.8 }); });
} };

/** A Trader is heard as it comes down (`Trader.tsx`); before that, the card they hold up. */
const PLAYED: Record<Card['kind'], Cue[] | null> = { trader: null, gear: [{ voice: 'order' }], order: [{ voice: 'order' }], hidden: [{ voice: 'envelope' }], fixture: [{ voice: 'plank', after: 0.28 }] };

const rateOf = (board: FinanceBoard) => rateOn(board.tape?.[0], board.active) ?? 1;
const weather = (rate: number) => ['street', ...(rate >= 2 ? ['rain'] : []), ...(rate >= 3 ? ['storm'] : [])];

export default {
  voices,
  rooms: { street, rain, storm },
  music: () => import('./music'),
  room: (at) => (at.page === 'match' ? weather(rateOf(at.board)) : at.page === 'end' && at.won === false ? ['street', 'rain'] : ['street']),
  hears({ is, step, steps, beat, before, after, usual, theirs, told = theirs }) {
    if (before.phase === 'deal' && after.phase !== 'deal' && usual.some((cue) => cue.voice === 'draw')) return usual.filter((cue) => cue.voice !== 'draw'); // it is heard as it comes, after the first hand has gone down (`Kept`)
    const nth = told && steps ? nthIn(step, steps) : 0;
    const card = step.source ? (after.cards[step.source] ?? before.cards[step.source]) as Card | undefined : undefined;
    if (is === 'move') {
      if (step.kind === 'end') return step.by === 'you' ? null : undefined; // it rang as it was pressed
      if (step.kind === 'play' && card) return PLAYED[card.face_down ? 'hidden' : card.kind] ?? (step.by === 'you' ? null : [{ voice: 'play' }, { voice: 'line', after: 0.28, gain: -4 }]); // it hangs on its string
      if (!step.source && usual.some((cue) => cue.voice === 'play')) return [{ voice: 'envelope' }];
      if (step.kind === 'block') return theirs ? [{ voice: 'swish', gain: -4 }, { voice: 'block', after: 0.25, gain: 3 }] : [{ voice: 'block' }]; // it swings in, and is there
      if (step.kind === 'send') return nth > 1 ? null : [{ voice: nth ? 'roll' : 'drum' }]; // the drum calls the first, and rolls for all that come after
      if (step.kind === 'back') return [{ voice: 'back' }];
      if (step.kind === 'borrow' || step.kind === 'repay') return step.by !== 'you' || told || performance.now() - pumped.at < 1500 ? null : [{ voice: step.kind === 'borrow' ? 'pump2' : 'vent' }]; // at the pump every stroke was heard; what is told is heard as the air goes in
      return usual;
    }
    // What the pictures sound by themselves: a blow, a burst, Capital that is lost, Debt on its way (`Blows.tsx`). An order that does something is heard by what it does.
    const own: Record<string, Cue[] | null> = {
      blow: null, burst: null, owing: [{ voice: 'line', gain: 3 }], bill: null, throw: beat?.alone !== true ? null : list(beat.at).length ? [{ voice: 'stamp', after: 0.35 }] : [{ voice: 'slip' }], wear: null,
      cash: null, air: beat?.good ? [{ voice: 'vent', gain: -2 }] : Number(beat?.much) >= LARGE_LOAN ? [{ voice: 'stamp', gain: 2 }, ...[2, 3, 4, 5].slice(0, Math.min(4, Math.ceil(Number(beat!.much) / 2))).map((k, i) => ({ voice: `pump${k}`, after: 0.1 + i * 0.13, gain: 1 }))] : nth ? [{ voice: `pump${Math.min(5, 2 + nth)}`, gain: -4 }] : [{ voice: 'pump2', gain: -3 }, ...(Number(beat?.much) > 1 ? [{ voice: 'pump4', after: 0.17, gain: -3 }] : [])],
      grow: beat?.cuts ? null : [{ voice: beat?.good === false ? 'vent' : beat?.joined || Number(beat?.ate) > 2 ? 'airl' : beat?.ate ? 'airm' : 'airs' }], home: beat?.water ? null : list(beat?.targets).length ? [{ voice: 'vent', gain: 2 }, { voice: 'back', after: 0.38, gain: 3 }] : null, join: [{ voice: 'vent', gain: -2 }, { voice: 'airm', after: 0.2 }], take: [{ voice: 'take' }], wake: null, barred: null, spring: beat?.by === 'you' ? [{ voice: 'trap' }, { voice: 'gasp', after: 0.3 }] : [{ voice: 'spring' }], rate: [{ voice: 'rate' }], insured: [{ voice: 'stamp' }], bet: [{ voice: 'slip', gain: 5 }],
      turn: [{ voice: 'draw' }], hurt: beat?.flies === true ? null : [{ voice: list(beat?.targets).length > 2 ? 'thump' : 'bump' }], come: null, burn: [{ voice: 'refuse' }],
    };
    if (!beat) return usual.filter((cue) => cue.voice === 'draw' || cue.voice === 'deal');
    if (beat.kind === 'capital') return beat.good ? [{ voice: 'coins' }] : null;
    return beat.kind in own ? own[beat.kind] : usual;
  },
} satisfies Palette<FinanceBoard>;

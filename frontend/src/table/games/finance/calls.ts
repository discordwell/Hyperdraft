/** What each animal says when it comes and when it strikes: they are balloons, so it is rubber and air that sounds like a bull, a hoot, a howl.
 *  With closed eyes one knew none of them from another (2026-12-29). */
import type { Voice } from '../../audio';
import type { Synth } from '../../audio/synth';
import { AH, air, EH, OH, squeak, voice } from './throat';

/** A throat that rattles `rough` times a second: a growl. */
function growl(s: Synth, at: number, dur: number, from: number, to: number, rough: number, dark: number, peak: number) {
  const o = s.osc('sawtooth', from, at, dur, to), shut = s.osc('square', rough, at, dur), depth = s.ctx.createGain(), gate = s.ctx.createGain();
  depth.gain.value = 0.45;
  gate.gain.value = 0.55;
  shut.connect(depth).connect(gate.gain);
  s.chain(o, gate, s.filter('lowpass', dark, 0.9), s.swell(at, dur * 0.18, dur * 0.42, dur * 0.36, peak));
  s.burst({ at, dur, type: 'bandpass', freq: dark * 1.4, q: 0.7, attack: dur * 0.2, peak: peak * 0.35 });
}
/** A whistle that glides from one pitch to the next, [pitch, seconds] each. */
function glides(s: Synth, at: number, way: readonly (readonly [number, number])[], peak: number, type: 'sine' | 'triangle' = 'sine') {
  let from = way[0][0], t = at;
  const all = way.reduce((sum, [, d]) => sum + d, 0), o = s.osc(type, from, at, all + 0.05);
  for (const [f, d] of way) { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + Math.max(0.005, d)); from = f; t += d; }
  s.chain(o, s.swell(at, Math.min(0.06, all * 0.2), all * 0.45, all * 0.4, peak));
}
const clack = (s: Synth, at: number, f: number, peak: number) => { s.burst({ at, dur: 0.022, type: 'bandpass', freq: f, q: 1.6, attack: 0.001, peak }); s.tone({ type: 'triangle', freq: f * 0.3, to: f * 0.18, at, dur: 0.04, peak: peak * 0.6, attack: 0.001 }); };

const DRAWN: Record<string, { ms: number; draw: (s: Synth) => void }> = {
  moo: { ms: 640, draw: (s) => { air(s, 0, 0.13, 1200, 480, 0.8, 0.01); voice(s, 0.11, 0.48, 132, [360, 800], 1.1, 98); } },
  bell: { ms: 600, draw: (s) => { voice(s, 0, 0.22, 200, [560, 1250], 0.8, 330); voice(s, 0.17, 0.4, 335, [520, 1150], 1, 175); } }, // a stag's
  neigh: { ms: 660, draw: (s) => { for (let i = 0; i < 10; i++) voice(s, i * 0.054, 0.062, 880 * 0.925 ** i, [1250, 2500], 1 - 0.06 * i, 820 * 0.925 ** i); air(s, 0.5, 0.13, 1500, 500, 0.5, 0.01); } },
  coo: { ms: 640, draw: (s) => { for (const [at, d, f, to, k] of [[0, 0.11, 400, 450, 0.7], [0.14, 0.24, 520, 455, 1], [0.42, 0.16, 440, 400, 0.6]]) { s.tone({ type: 'sine', freq: f, to, at, dur: d * 1.25, hold: d * 0.5, attack: 0.03, peak: k }); s.burst({ at, dur: d, type: 'bandpass', freq: 900, q: 1.5, attack: 0.03, peak: k * 0.12 }); } } },
  screech: { ms: 520, draw: (s) => { const o = s.osc('sawtooth', 2700, 0, 0.46, 1650); s.chain(o, s.filter('bandpass', 2300, 2.2), s.swell(0, 0.03, 0.2, 0.2, 1)); s.burst({ at: 0, dur: 0.42, type: 'bandpass', freq: 3600, to: 2300, q: 2.5, attack: 0.03, peak: 0.5 }); } },
  hoot: { ms: 680, draw: (s) => { for (const [at, d, f] of [[0, 0.13, 350], [0.22, 0.34, 370]]) { s.tone({ type: 'sine', freq: f, to: f * 0.88, at, dur: d * 1.25, hold: d * 0.55, attack: 0.035, peak: 1 }); s.tone({ type: 'triangle', freq: f * 2, to: f * 1.76, at, dur: d, attack: 0.04, peak: 0.12 }); s.burst({ at, dur: d, type: 'bandpass', freq: 700, q: 1, attack: 0.03, peak: 0.16 }); } } },
  croak: { ms: 520, draw: (s) => { for (let i = 0; i < 9; i++) voice(s, i * 0.046, 0.046, 168 - 5 * i, [680, 1500], 0.5 + 0.09 * Math.min(i, 9 - i), 140 - 5 * i); s.burst({ at: 0, dur: 0.42, type: 'bandpass', freq: 1500, to: 800, q: 0.8, attack: 0.1, peak: 0.3 }); } },
  honk: { ms: 480, draw: (s) => { voice(s, 0, 0.15, 390, [860, 1900], 1, 350); voice(s, 0.18, 0.25, 400, [820, 1800], 1.1, 300); } },
  chatter: { ms: 400, draw: (s) => { for (let i = 0; i < 6; i++) { const at = i * 0.052 + s.between(0, 0.006); s.burst({ at, dur: 0.034, type: 'bandpass', freq: s.vary(2700, 0.06), q: 2.4, attack: 0.002, peak: 1 }); voice(s, at, 0.034, 980 - 30 * i, [1700, 3000], 0.5); } } },
  chirp: { ms: 330, draw: (s) => { for (const [at, f] of [[0, 3600], [0.075, 4300], [0.15, 3900]]) glides(s, at, [[f, 0.004], [f * 1.32, 0.05]], 0.8); for (let i = 0; i < 9; i++) s.burst({ at: i * 0.027, dur: 0.02, type: 'lowpass', freq: 420, attack: 0.006, peak: 0.4 }); } },
  rasp: { ms: 460, draw: (s) => { for (const at of [0, 0.14, 0.28]) s.grains({ at, span: 0.1, count: 13, dur: [0.004, 0.007], freq: [3900, 4700], q: 7, db: [-6, 0] }); } }, // a grasshopper's legs
  growl: { ms: 760, draw: (s) => growl(s, 0, 0.68, 92, 66, 26, 620, 1.2) },
  shark: { ms: 720, draw: (s) => { s.through([s.filter('lowpass', 520)], () => { for (const [at, f, d] of [[0, 82, 0.15], [0.19, 87, 0.3]]) { s.tone({ type: 'sawtooth', freq: f, at, dur: d * 1.3, hold: d * 0.5, attack: 0.02, peak: 0.9 }); s.tone({ type: 'sine', freq: f * 2, at, dur: d, attack: 0.02, peak: 0.5 }); } }); clack(s, 0.56, 1500, 1); } }, // two low notes, and the teeth
  gulp: { ms: 460, draw: (s) => { for (const [at, f] of [[0, 260], [0.08, 380], [0.15, 310], [0.24, 520], [0.31, 680]]) s.tone({ type: 'sine', freq: s.vary(f, 0.05), to: f * 1.9, at, dur: 0.075, attack: 0.006, peak: 0.9 }); } }, // bubbles
  song: { ms: 1150, draw: (s) => s.hall(0.8, 1400, -9, () => { glides(s, 0, [[150, 0.01], [330, 0.34], [410, 0.16], [205, 0.46]], 1); glides(s, 0.02, [[300, 0.01], [660, 0.34], [820, 0.16], [410, 0.46]], 0.22, 'triangle'); }) }, // a whale's
  yip: { ms: 380, draw: (s) => { for (const [at, k] of [[0, 0.8], [0.15, 1]]) { voice(s, at, 0.05, 720, [1100, 2300], k, 1180); voice(s, at + 0.045, 0.1, 1180, [1000, 2200], k, 610); } } },
  howl: { ms: 1050, draw: (s) => { glides(s, 0, [[270, 0.01], [500, 0.28], [520, 0.32], [400, 0.3]], 1, 'triangle'); voice(s, 0, 0.85, 270, OH, 0.4, 480); } },
  laugh: { ms: 640, draw: (s) => { for (let i = 0; i < 7; i++) voice(s, i * 0.078, 0.06, 470 * 1.07 ** Math.min(i, 8 - i), [880, 1900], 0.7 + 0.05 * i, 640 * 1.05 ** Math.min(i, 8 - i)); } },
  woof: { ms: 460, draw: (s) => { for (const at of [0, 0.2]) { voice(s, at, 0.15, 205, [520, 1050], 1.1, 112); s.burst({ at, dur: 0.05, type: 'bandpass', freq: 800, q: 0.7, attack: 0.002, peak: 0.6 }); } } },
  snarl: { ms: 460, draw: (s) => { growl(s, 0, 0.38, 260, 170, 38, 1700, 1); air(s, 0.3, 0.1, 2800, 1400, 0.4, 0.01); } },
  eek: { ms: 260, draw: (s) => { squeak(s, 0, 0.08, 1500, 2300, 1); squeak(s, 0.105, 0.09, 1700, 2500, 0.9); } },
  snuffle: { ms: 420, draw: (s) => { for (const [at, f] of [[0, 1500], [0.09, 1250], [0.17, 1600], [0.28, 1150]]) s.burst({ at, dur: 0.065, type: 'bandpass', freq: s.vary(f, 0.08), to: f * 1.5, q: 1.8, attack: 0.02, peak: 0.9 }); } },
  whistle: { ms: 380, draw: (s) => { glides(s, 0, [[2250, 0.01], [2900, 0.05], [2850, 0.1], [2300, 0.07]], 0.9); s.burst({ at: 0, dur: 0.2, type: 'bandpass', freq: 3200, q: 2, attack: 0.03, peak: 0.2 }); } },
  skitter: { ms: 400, draw: (s) => s.grains({ at: 0, span: 0.34, count: 30, dur: [0.004, 0.01], freq: [2600, 6800], q: 3, db: [-12, 0] }) },
  trumpet: { ms: 800, draw: (s) => { growl(s, 0, 0.16, 300, 420, 44, 2100, 0.7); growl(s, 0.13, 0.52, 430, 610, 36, 2600, 1.1); } },
  meow: { ms: 620, draw: (s) => { voice(s, 0, 0.14, 430, [420, 2000], 0.7, 640); voice(s, 0.1, 0.24, 640, AH, 1, 600); voice(s, 0.28, 0.24, 590, OH, 0.9, 370); } },
  creak: { ms: 560, draw: (s) => { for (let i = 0; i < 8; i++) squeak(s, i * 0.044, 0.05, 210 + 16 * i, 250 + 20 * i, 0.7); clack(s, 0.42, 1900, 0.9); s.modal(0.43, [{ f: 2380, decay: 0.09, amp: 0.4 }, { f: 3610, decay: 0.06, amp: 0.25 }]); } }, // the door of a house, and its key
  groan: { ms: 800, draw: (s) => { voice(s, 0, 0.7, 98, [470, 900], 1, 72); voice(s, 0.04, 0.62, 103, EH, 0.5, 78); air(s, 0.1, 0.5, 700, 400, 0.4, 0.2); } },
  hey: { ms: 340, draw: (s) => { voice(s, 0, 0.09, 250, [540, 1500], 0.9, 300); voice(s, 0.07, 0.2, 300, [420, 2050], 1, 225); } },
  flare: { ms: 700, draw: (s) => { glides(s, 0, [[700, 0.01], [1500, 0.3], [1250, 0.16]], 0.6, 'triangle'); s.burst({ at: 0, dur: 0.55, type: 'bandpass', freq: 600, to: 2200, q: 0.8, attack: 0.25, peak: 0.8 }); s.grains({ at: 0.1, span: 0.45, count: 26, dur: [0.004, 0.014], freq: [1200, 4200], q: 1.2, db: [-16, -4] }); } }, // a bird that burns
};

/** Whose it is, and by how many half tones the small one's is higher. */
const OF: Record<string, readonly [keyof typeof DRAWN, number?]> = {
  'charging-bull': ['moo', -2], 'bull-calf': ['moo', 7], 'golden-calf': ['moo', 5], 'cash-cow': ['moo', 1], stag: ['bell'], unicorn: ['neigh'], dove: ['coo'], hawk: ['screech'], 'night-owl': ['hoot'], vulture: ['croak'],
  'black-swan': ['honk', 3], 'golden-goose': ['honk', -1], magpie: ['chatter'], phoenix: ['flare'], hummingbird: ['chirp'], grasshopper: ['rasp'], grizzly: ['growl'], 'bear-cub': ['growl', 9], crocodile: ['growl', -5],
  'loan-shark': ['shark'], 'pilot-fish': ['gulp', 5], pike: ['gulp', -4], anglerfish: ['gulp', -9], jellyfish: ['gulp', 1], whale: ['song'], fox: ['yip'], 'lone-wolf': ['howl'], hyena: ['laugh'], bloodhound: ['woof'], cheetah: ['snarl'],
  weasel: ['chatter', 4], squirrel: ['chatter', 8], hare: ['eek', -3], lemming: ['eek', 2], hedgehog: ['snuffle'], groundhog: ['whistle'], cockroach: ['skitter', -3], 'baby-roach': ['skitter', 5], elephant: ['trumpet'], 'fat-cat': ['meow'],
  landlord: ['creak'], 'zombie-company': ['groan'], 'day-trader': ['hey'],
};
export const calls: Record<string, Voice> = Object.fromEntries(Object.entries(DRAWN).map(([name, { ms, draw }]) => [`call-${name}`, { ms, level: 'works', draw }]));
/** What to say for whoever is drawn so; nothing for one nobody has given a voice. */
export function callOf(draw: string | undefined): { voice: string; pitch: number } | null {
  const its = OF[draw ?? ''];
  return its ? { voice: `call-${its[0]}`, pitch: its[1] ?? 0 } : null;
}

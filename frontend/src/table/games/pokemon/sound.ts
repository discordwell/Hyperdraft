/**
 * What this game sounds like: thick card stock on a painted court in the open air, glass beads, a coin, and what each kind
 * of Energy is made of. All of it is drawn here and for this game; no tune and no cry of anything is taken from anywhere.
 * Strokes after `card.play`, `hit.attack` and `swish` of the roguelikes' yard (`origin/main:yard/packages/shell/src/audio/patches.ts`).
 */
import type { Cue, Moment, Palette, Rung, Voice } from '../../audio';
import { creak, drone, thud } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';
import { BEAD_MS, DEALT, DEAL_EVERY_MS, THEN_MS, TURNED_MS, USED_MS, energyCame, evolved, handCame, usedUp, uses, usesPower } from './arrive';
import { still } from './strikes';
import type { PkBeat, PokemonBoard, Type } from './types';

const voice = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** Air that a card moves. */
function swish(s: Synth, at: number, dur: number, from: number, to: number, peak = 1) {
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.07), to: s.vary(to, 0.07), q: 1, attack: dur * 0.25, peak });
}

/** Thick card laid flat: the slap of its face, and the ground under it. `heavy` 0 to 1. */
function card(s: Synth, at: number, heavy: number, peak = 1) {
  s.burst({ at, dur: 0.03 + heavy * 0.03, type: 'bandpass', freq: s.vary(2300 - heavy * 900, 0.08), q: 0.9, attack: 0.0008, peak: peak * 0.8 });
  s.tone({ type: 'triangle', freq: s.vary(330 - heavy * 90, 0.05), to: 210 - heavy * 50, at, dur: 0.06 + heavy * 0.06, peak: peak * 0.5, attack: 0.001 });
  s.tone({ type: 'sine', freq: s.vary(150 - heavy * 45, 0.05), to: 78, at, dur: 0.07 + heavy * 0.12, peak: peak * (0.3 + heavy * 0.6), attack: 0.002 });
}

/** A glass bead: two partials that do not belong to one string. */
function glass(s: Synth, at: number, f: number, decay: number, peak = 1) {
  const base = s.vary(f, 0.012);
  s.modal(at, [{ f: base, decay, amp: peak * 0.7 }, { f: base * 2.71, decay: decay * 0.5, amp: peak * 0.3 }, { f: base * 5.2, decay: decay * 0.2, amp: peak * 0.12 }]);
}

/** A body thrown at a body, or on the court: its weight, and the sand that flies from under it. */
function thump(s: Synth, at: number, f: number, dur: number, peak = 1) {
  thud(s, at, f, dur, peak);
  s.burst({ at, dur: dur * 0.6, type: 'bandpass', freq: s.vary(1100, 0.1), to: 380, q: 0.7, attack: 0.001, peak: peak * 0.6 });
}

/** The people round the court, as far as one hears them: a breath of many, never a word. */
function crowd(s: Synth, at: number, rise: number, hold: number, fall: number, freq: number, peak = 1) {
  for (const [part, q] of [[1, 1.2], [1.9, 1.6]] as const) {
    s.chain(s.noise(at, rise + hold + fall), s.filter('bandpass', s.vary(freq * part, 0.04), q), s.swell(at, rise, hold, fall, peak / part));
  }
}

/** The big screen on its way down: the winch over the stadium, the ropes that take its weight, and its lamps, which catch twice. */
function letDown(s: Synth) {
  s.burst({ at: 0, dur: 0.36, type: 'bandpass', freq: 520, to: 260, q: 0.8, attack: 0.1, peak: 0.5 });
  s.grains({ at: 0, span: 0.32, count: 20, dur: [0.004, 0.01], freq: [700, 1800], q: 2, db: [-16, -7], accel: 0.9 });
  thump(s, 0.35, 96, 0.24, 0.75);
  for (const at of [0.26, 0.39]) glass(s, at, 1480, 0.08, 0.4);
}

/** Thick card and the glass over it give way at 0; the pieces are gone after 0.6 s, the beads that lay on it click down from 0.38 on, and the people breathe in. `great`: lower, and a second ring goes over the court at 0.14. */
function breaks(s: Synth, great: boolean) {
  const low = great ? 0.72 : 1;
  thump(s, 0, 104 * low, great ? 0.36 : 0.24, 1.1);
  s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 1500 * low, q: 0.7, attack: 0.0006, peak: 1.1 });
  s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 1100 * low, to: 420, q: 0.7, attack: 0.001, peak: 1.3 });
  for (let i = 0, n = great ? 17 : 11; i < n; i++) { // the pieces, thick at the start
    const at = 0.012 + 0.56 * (i / n) ** 1.7, far = 1 - (0.75 * i) / n;
    glass(s, at, s.between(900, 2600) * low, s.between(0.05, 0.13), 0.6 * far);
    s.burst({ at, dur: s.between(0.012, 0.03), type: 'bandpass', freq: s.between(700, 2300) * low, q: 1, attack: 0.0008, peak: 1 * far });
  }
  if (great) {
    thump(s, 0.14, 74, 0.34, 0.9);
    glass(s, 0.14, 330, 0.6, 0.4);
  }
  for (let i = 0; i < 3; i++) glass(s, 0.38 + i * 0.045, 1250 + 160 * i, 0.09, 0.3);
  crowd(s, 0.16, 0.2, great ? 0.24 : 0.06, great ? 0.7 : 0.46, 540, great ? 0.6 : 0.42);
}

/** Light runs together, higher and tighter, for so many seconds. */
function gathers(s: Synth, dur: number, tones: readonly number[]) {
  s.burst({ at: 0, dur, type: 'bandpass', freq: 500, to: 4600, q: 1.1, attack: dur * 0.85, peak: 0.6 });
  for (const [i, f] of tones.entries()) {
    const at = (i * dur * 0.5) / tones.length;
    s.chain(s.osc('triangle', f, at, dur - at, f * 1.5), s.swell(at, (dur - at) * 0.86, 0.01, (dur - at) * 0.1, 0.28));
  }
}

const CASTS: Record<Type, Voice> = {
  // The way of an attack to whom it hits, by the Energy it is made of: heard from its beginning, over before the contact.
  Fire: voice(620, 'works', (s) => {
    s.burst({ at: 0, dur: 0.55, type: 'bandpass', freq: 320, to: 950, q: 0.6, attack: 0.16 });
    s.grains({ at: 0.06, span: 0.44, count: 26, dur: [0.004, 0.016], freq: [900, 3600], q: 2, db: [-20, -7], accel: 0.8 });
  }, 2),
  Water: voice(620, 'works', (s) => {
    s.burst({ at: 0, dur: 0.55, type: 'bandpass', freq: 700, to: 2100, q: 0.8, attack: 0.2 });
    for (let i = 0; i < 9; i++) s.tone({ type: 'sine', freq: s.between(420, 900), to: s.between(1000, 1900), at: 0.04 + i * 0.055, dur: 0.05, peak: 0.28 });
  }, 2),
  Grass: voice(520, 'works', (s) => {
    s.grains({ at: 0, span: 0.42, count: 34, dur: [0.006, 0.022], freq: [1800, 5200], q: 1.6, db: [-16, -4], accel: 0.75 });
    swish(s, 0.1, 0.34, 900, 2300, 0.6);
  }, 2),
  Lightning: voice(560, 'works', (s) => {
    s.chain(s.osc('sawtooth', 92, 0, 0.5, 188), s.filter('bandpass', 1500, 1.3, { to: 3300, at: 0, until: 0.5 }), s.swell(0, 0.34, 0.1, 0.06, 0.6));
    s.grains({ at: 0, span: 0.48, count: 34, dur: [0.004, 0.012], freq: [1800, 5200], q: 1.4, db: [-20, -8], accel: 0.6 });
  }, 2),
  Psychic: voice(680, 'works', (s) => {
    for (const [f, to, amp] of [[392, 523, 0.5], [588, 790, 0.35], [1180, 1560, 0.12]] as const) s.chain(s.osc('sine', f, 0, 0.62, to), s.swell(0, 0.4, 0.08, 0.14, amp));
    s.burst({ at: 0.05, dur: 0.5, type: 'bandpass', freq: 2600, to: 5200, q: 3, attack: 0.3, peak: 0.25 });
  }, 2),
  Darkness: voice(680, 'works', (s) => {
    s.chain(s.osc('sawtooth', 138, 0, 0.6, 82), s.filter('lowpass', 900, 1.1, { to: 300, at: 0, until: 0.6 }), s.swell(0, 0.36, 0.1, 0.16, 0.7));
    s.burst({ at: 0, dur: 0.58, type: 'bandpass', freq: 1500, to: 420, q: 1.4, attack: 0.3, peak: 0.5 });
  }, 2),
  Fighting: voice(420, 'works', (s) => {
    s.grains({ at: 0, span: 0.24, count: 16, dur: [0.008, 0.03], freq: [300, 1200], q: 1, db: [-14, -5], accel: 0.7 });
    swish(s, 0.14, 0.24, 500, 1500);
  }, 2),
  Metal: voice(460, 'works', (s) => {
    s.burst({ at: 0, dur: 0.36, type: 'bandpass', freq: 2400, to: 4700, q: 5, attack: 0.2 });
    glass(s, 0.04, 1240, 0.3, 0.3);
  }, 2),
  Dragon: voice(560, 'works', (s) => {
    s.chain(s.osc('sawtooth', 118, 0, 0.5, 74), s.filter('lowpass', 1300, 1.2, { to: 420, at: 0, until: 0.5 }), s.swell(0, 0.14, 0.18, 0.2, 0.6));
    swish(s, 0.08, 0.42, 420, 1700, 0.9);
  }, 2),
  Colorless: voice(360, 'works', (s) => swish(s, 0, 0.32, 520, 1900), 2),
};

/** What an attack leaves in the ear at its contact, on top of the blow. */
const SPARKS: Partial<Record<Type, Voice>> = {
  Fire: voice(420, 'light', (s) => {
    s.burst({ at: 0, dur: 0.3, type: 'lowpass', freq: 2400, to: 300, attack: 0.004 });
    s.grains({ at: 0.03, span: 0.34, count: 18, dur: [0.004, 0.014], freq: [1100, 4000], q: 2, db: [-16, -6], accel: 1.3 });
  }, 2),
  Water: voice(420, 'light', (s) => {
    s.burst({ at: 0, dur: 0.26, type: 'bandpass', freq: 2600, to: 700, q: 0.6, attack: 0.003 });
    for (let i = 0; i < 7; i++) s.tone({ type: 'sine', freq: s.between(700, 1500), to: s.between(300, 600), at: 0.05 + i * 0.045, dur: 0.05, peak: 0.25 });
  }, 2),
  Lightning: voice(380, 'light', (s) => {
    s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 2200, attack: 0.0004 });
    s.grains({ at: 0.02, span: 0.3, count: 30, dur: [0.002, 0.008], freq: [1500, 6000], q: 1.3, db: [-12, 0], accel: 1.4 });
    s.chain(s.osc('sawtooth', 210, 0, 0.26, 96), s.filter('bandpass', 1300, 0.9), s.env(0, 0.002, 0.26, 0.9));
    thud(s, 0, 170, 0.12, 0.6);
  }, 2),
  Psychic: voice(520, 'light', (s) => { glass(s, 0, 880, 0.42); glass(s, 0.02, 1318, 0.34, 0.6); }, 2),
  Darkness: voice(460, 'light', (s) => s.chain(s.osc('sawtooth', 190, 0, 0.4, 55), s.filter('lowpass', 1100, 1.4, { to: 200, at: 0, until: 0.4 }), s.env(0, 0.004, 0.42, 0.9)), 2),
  Grass: voice(320, 'light', (s) => s.grains({ at: 0, span: 0.22, count: 22, dur: [0.005, 0.02], freq: [1300, 4200], q: 1.4, db: [-10, -2], accel: 1.5 }), 2),
  Metal: voice(620, 'light', (s) => s.modal(0, [{ f: s.vary(610, 0.02), decay: 0.5, amp: 0.6 }, { f: 1690, decay: 0.34, amp: 0.4 }, { f: 3310, decay: 0.2, amp: 0.25 }]), 2),
};

/** Which place is heard, by the Stadium in play. */
const PLACE: Record<string, string> = { 'Beach Court': 'shore', 'Festival Grounds': 'evening', 'Battle Cage': 'hall' };

const DEEP = 170, LIGHT = 50; // a blow of so much is a great one; of so little, a graze
/** What only they have to do with is heard from beside the court. */
const BESIDE = -3;
const side = (id: string | undefined, b: PokemonBoard): number => (!id ? 0 : id === b.you.active || b.you.bench.includes(id) ? -0.35 : 0.35);

const shines = (used: 'Item' | 'Supporter'): Cue => ({ voice: used === 'Item' ? 'item' : 'supporter', after: USED_MS / 1000 });
/** Cards that leave the deck one after another. */
const draws = (n: number, later = 0): Cue[] => Array.from({ length: Math.min(n, 7) }, (_, i) => ({ voice: n >= DEALT ? 'deal' : 'draw', after: (later + i * DEAL_EVERY_MS) / 1000, gain: -i * 0.7 }));

/** One thing that happens inside a move. */
function happens(b: PkBeat, m: Moment<PokemonBoard>): Cue[] {
  const pan = side(b.on, m.before), gain = b.aside ? BESIDE : 0;
  switch (b.struck_by ? 'damage' : b.kind) {
    case 'strike': return [{ voice: `cast${b.type ?? 'Colorless'}`, pan: side(b.by, m.before), gain }];
    case 'damage': {
      const n = b.n ?? 0;
      if (!n) return [{ voice: 'blocked', pan }, ...(b.held && b.held !== b.on ? [{ voice: `cast${m.before.cards[b.held]?.type ?? 'Colorless'}`, pan, gain: -7 }] : [])]; // and who holds it off
      const yours = !!b.on && pan < 0;
      const blow: Cue = { voice: n >= DEEP ? 'slam' : n <= LIGHT && !yours ? 'graze' : 'hit', pan, gain: n >= DEEP ? Math.min(2, (n - DEEP) / 60) : Math.max(-2, (n - 110) / 40) }; // the least that falls on you is a hit
      return [blow, ...(b.type && SPARKS[b.type] ? [{ voice: `spark${b.type}`, pan, gain: n <= LIGHT ? -4 : 0 }] : []), ...(yours ? [{ voice: 'hurt', after: 0.05, gain: n > LIGHT ? -2 : -5 }] : [])];
    }
    case 'counters': case 'poison': case 'burn': case 'recoil': return [{ voice: 'counter', pan, gain }];
    case 'heal': return [{ voice: 'heal', pan, gain }];
    case 'status': return [{ voice: 'status', pan }];
    case 'shrug': case 'well': return [{ voice: 'heal', pan, gain: -4 }];
    case 'ko': return [{ voice: (m.before.cards[b.on ?? '']?.prizes ?? 1) > 1 ? 'fallGreat' : 'fall', pan }];
    case 'prize': return [...(b.last && (b.seat === 'you' || !still()) ? [{ voice: 'last', after: still() ? 0.05 : TURNED_MS / 1000, pitch: b.seat === 'you' ? 0 : -2 }] : []), { voice: 'prize', after: 0.05 }, ...((b.n ?? 1) > 1 ? [{ voice: 'prize', after: 0.17, gain: 1 }] : [])];
    case 'flip': return [{ voice: 'coin' }, { voice: b.heads ? 'heads' : 'tails', after: 0.56 }];
    case 'draw': return draws(b.n ?? 1);
    case 'find': case 'recover': case 'look': case 'mulligan': return [{ voice: 'spread', gain }];
    case 'discard': return Array.from({ length: Math.min(b.n ?? 1, 4) }, (_, i) => ({ voice: 'draw', after: i * 0.12, gain: BESIDE + 2 - i }));
    case 'nothing': return [{ voice: 'refuse' }];
    default: return [];
  }
}

/** What lies on the court now and did not before, at the moment `Lands.tsx` sets it down; that lets a Pokémon be heard itself, when it is down. */
function arrives({ before, after, step }: Moment<PokemonBoard>): Cue[] {
  const power = usesPower(before, step), used = step.beats.length ? null : usedUp(before, after, step); // with beats it was heard before them
  return [
    ...(used ? [shines(used)] : []),
    ...(power ? [{ voice: `cast${before.cards[power]?.type ?? 'Colorless'}`, pan: side(power, before) }] : []),
    ...draws(handCame(before, after, step).filter((c) => c.from !== 'prizes').length, used ? THEN_MS : 0),
    ...energyCame(before, after).slice(0, 5).map((e, i): Cue => ({ voice: 'energy', after: (BEAD_MS + i * 70) / 1000, gain: -i, pan: side(e.on, after) })),
    ...(still() ? evolved(before, after).slice(0, 1).map((id): Cue => ({ voice: after.cards[id].stage === 'Stage 2' ? 'opensLast' : 'opens', pan: side(id, after) })) : []), // else `Evolve.tsx` lets it be heard, by its own clock
    ...(after.stadium && after.stadium !== before.stadium && step.kind !== 'deal' ? [{ voice: 'stadium' }] : []),
  ];
}

export default {
  voices: {
    // the hand
    over: voice(50, 'pointer', (s) => s.burst({ at: 0, dur: 0.03, type: 'bandpass', freq: s.vary(3000, 0.1), q: 1.4, attack: 0.003 })),
    lift: voice(130, 'lifted', (s) => { swish(s, 0, 0.1, 1300, 2700); s.tone({ type: 'triangle', freq: s.vary(420, 0.04), to: 520, at: 0, dur: 0.05, peak: 0.2 }); }),
    aim: voice(90, 'press', (s) => glass(s, 0, 1046, 0.07)),
    drop: voice(110, 'lifted', (s) => { swish(s, 0, 0.07, 2400, 1300, 0.7); card(s, 0, 0, 0.4); }), // it leaves the hand; `down` and `lands` are where it touches the court
    back: voice(170, 'lifted', (s) => { swish(s, 0, 0.12, 2300, 1000); card(s, 0.1, 0, 0.4); }),
    refuse: voice(170, 'drawn', (s) => { for (const at of [0, 0.075]) s.tone({ type: 'triangle', freq: s.vary(185, 0.02), to: 150, at, dur: 0.06, peak: at ? 0.7 : 1 }); }, 2),
    press: voice(100, 'press', (s) => { s.burst({ at: 0, dur: 0.02, type: 'bandpass', freq: s.vary(1700, 0.05), q: 1.1, attack: 0.002, peak: 0.6 }); s.tone({ type: 'triangle', freq: 540, to: 430, at: 0, dur: 0.09, peak: 0.8, attack: 0.003 }); }),
    // the table
    play: voice(180, 'way', (s) => { swish(s, 0, 0.13, 1300, 2800); swish(s, 0.02, 0.1, 500, 900, 0.5); }),
    down: voice(230, 'played', (s) => { card(s, 0, 0.6); thud(s, 0, 140, 0.12, 0.45); s.grains({ at: 0.01, span: 0.12, count: 7, dur: [0.006, 0.02], freq: [600, 2000], q: 0.8, db: [-24, -14], accel: 1.6 }); }),
    lands: voice(380, 'shown', (s) => { // a Pokémon comes down on the court
      card(s, 0, 1);
      thump(s, 0, 100, 0.2, 0.9);
      s.grains({ at: 0.02, span: 0.26, count: 14, dur: [0.01, 0.04], freq: [500, 1800], q: 0.8, db: [-22, -12], accel: 1.6 });
    }),
    draw: voice(150, 'drawn', (s) => swish(s, 0, s.vary(0.1, 0.1), 2700, 900)),
    deal: voice(130, 'drawn', (s) => { swish(s, 0, 0.07, 2500, 1200); card(s, 0.055, 0.1, 0.6); }),
    spread: voice(420, 'drawn', (s) => { for (let i = 0; i < 7; i++) s.burst({ at: i * 0.042 + s.between(0, 0.012), dur: 0.026, type: 'bandpass', freq: s.between(1700, 3100), q: 1.3, attack: 0.001, peak: 1 - i * 0.09 }); }),
    energy: voice(440, 'works', (s) => { // a bead set into its place, and what it wakes there
      s.burst({ at: 0, dur: 0.012, type: 'bandpass', freq: 2600, q: 1.4, attack: 0.0005, peak: 0.8 });
      glass(s, 0, s.vary(784, 0.004), 0.42);
      s.tone({ type: 'triangle', freq: 196, at: 0, dur: 0.24, peak: 0.6, attack: 0.004 });
      s.burst({ at: 0.03, dur: 0.4, type: 'bandpass', freq: 1200, to: 3400, q: 2.2, attack: 0.16, peak: 0.16 });
    }),
    grows: voice(520, 'works', (s) => gathers(s, 0.48, [220, 330, 495, 742]), 2), // it evolves: light gathers in it, and breaks off where it opens
    growsLast: voice(760, 'light', (s) => { gathers(s, 0.72, [147, 220, 330, 495, 742]); s.grains({ at: 0.1, span: 0.6, count: 26, dur: [0.004, 0.012], freq: [2400, 6400], q: 2.4, db: [-26, -12], accel: 0.6 }); }, 2),
    opens: voice(680, 'prize', (s) => {
      thump(s, 0, 130, 0.22, 0.8);
      s.burst({ at: 0, dur: 0.34, type: 'bandpass', freq: 5200, to: 1500, q: 0.7, attack: 0.002, peak: 0.4 });
      for (const f of [440, 660, 990]) glass(s, 0, f, 0.7, 0.42);
    }, 2),
    opensLast: voice(1900, 'great', (s) => { // what the deck was built for: deeper, wider, and the people have seen it
      thump(s, 0, 92, 0.42, 1.1);
      s.burst({ at: 0, dur: 0.6, type: 'bandpass', freq: 6000, to: 1100, q: 0.6, attack: 0.002, peak: 0.5 });
      for (const [i, f] of [294, 440, 587, 880, 1175].entries()) glass(s, i * 0.035, f, 1.1 - i * 0.1, 0.44);
      for (const [f, at] of [[294, 0.02], [440, 0.06], [587, 0.1]] as const) s.brushed(f, at, 1, 0.3);
      crowd(s, 0.08, 0.18, 0.4, 0.9, 700, 0.6);
    }, 2),
    stadium: voice(1500, 'shown', (s) => { // the place itself opens
      s.burst({ at: 0, dur: 0.8, type: 'bandpass', freq: 240, to: 1500, q: 0.6, attack: 0.3 });
      thump(s, 0.02, 88, 0.3, 0.7);
      crowd(s, 0.2, 0.35, 0.2, 0.6, 620, 0.5);
    }, 2),
    retreat: voice(300, 'drawn', (s) => { swish(s, 0, 0.14, 2100, 800); swish(s, 0.11, 0.14, 900, 2200); }),
    ability: voice(560, 'works', (s) => { s.brushed(294, 0, 0.36, 0.5); glass(s, 0.05, 1174, 0.4, 0.5); s.burst({ at: 0, dur: 0.3, type: 'bandpass', freq: 900, to: 2800, q: 1.2, attack: 0.14, peak: 0.4 }); }, 2),
    item: voice(420, 'works', (s) => { glass(s, 0, 988, 0.24, 0.7); glass(s, 0.055, 1480, 0.28, 0.6); }, 2),
    supporter: voice(560, 'works', (s) => { // someone comes to help: warm, and nearer
      for (const [i, f] of [294, 440, 554].entries()) s.chain(s.osc('triangle', s.vary(f, 0.004), i * 0.035, 0.44), s.filter('lowpass', 1900, 0.7), s.swell(i * 0.035, 0.05, 0.06, 0.3, 0.5 - i * 0.08));
      s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 700, to: 1900, q: 0.9, attack: 0.06, peak: 0.25 });
    }, 2),
    prize: voice(620, 'prize', (s) => { swish(s, 0, 0.12, 1500, 3000, 0.5); s.modal(0.08, [{ f: s.vary(988, 0.004), decay: 0.4, amp: 0.6 }, { f: 1482, decay: 0.32, amp: 0.4 }, { f: 2964, decay: 0.16, amp: 0.14 }]); card(s, 0.08, 0.2, 0.4); }, 2),
    last: voice(1700, 'ends', (s) => { // it is the last one, and all have seen it
      crowd(s, 0, 0.14, 0.7, 0.86, 720, 1);
      thump(s, 0, 98, 0.32, 0.6);
      for (const [i, f] of [587, 740, 880, 1175].entries()) glass(s, i * 0.05, f, 0.7, 0.5 - i * 0.07);
    }, 1),
    // blows
    graze: voice(230, 'light', (s) => { s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1700, 0.08), to: 800, q: 0.9, attack: 0.0008, peak: 0.8 }); thump(s, 0, 165, 0.12); }),
    hit: voice(380, 'blow', (s) => { thump(s, 0, 116, 0.22); s.burst({ at: 0, dur: 0.06, type: 'bandpass', freq: s.vary(1500, 0.08), q: 0.8, attack: 0.0006, peak: 0.8 }); s.grains({ at: 0.05, span: 0.26, count: 12, dur: [0.008, 0.03], freq: [400, 1700], q: 0.9, db: [-22, -11], accel: 1.5 }); }),
    slam: voice(900, 'great', (s) => {
      thump(s, 0, 88, 0.42, 1.2);
      s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: 1300, q: 0.6, attack: 0.0006 });
      s.burst({ at: 0.02, dur: 0.6, type: 'lowpass', freq: 900, to: 160, attack: 0.01, peak: 0.5 });
      s.grains({ at: 0.06, span: 0.5, count: 18, dur: [0.01, 0.04], freq: [300, 1500], q: 0.9, db: [-18, -8], accel: 1.5 });
    }, 2),
    hurt: voice(560, 'great', (s) => { // it goes through yours, and it sinks a little
      thud(s, 0, 84, 0.32);
      s.chain(s.osc('triangle', 233, 0, 0.42, 131), s.filter('lowpass', 1400), s.env(0, 0.01, 0.46, 0.4));
    }, 2),
    blocked: voice(320, 'light', (s) => { s.modal(0, [{ f: s.vary(520, 0.03), decay: 0.26, amp: 0.7 }, { f: 1130, decay: 0.14, amp: 0.3 }]); thud(s, 0, 130, 0.13, 0.7); s.burst({ at: 0, dur: 0.012, type: 'bandpass', freq: 2200, q: 1, attack: 0.0005, peak: 0.6 }); }),
    counter: voice(220, 'works', (s) => { s.modal(0, [{ f: s.vary(340, 0.03), decay: 0.16, amp: 0.8 }, { f: 910, decay: 0.05, amp: 0.35 }]); s.burst({ at: 0, dur: 0.01, type: 'bandpass', freq: 2100, q: 1.2, attack: 0.0005, peak: 0.6 }); }),
    heal: voice(560, 'works', (s) => { for (const [i, f] of [523, 698, 880].entries()) glass(s, i * 0.075, f, 0.32, 0.6); }, 2),
    status: voice(420, 'works', (s) => s.chain(s.osc('triangle', s.vary(415, 0.03), 0, 0.36, 277), s.filter('bandpass', 900, 1), s.env(0, 0.02, 0.36, 1)), 2),
    fall: voice(1050, 'kills', (s) => breaks(s, false), 2), // Knocked Out: the card breaks, and what lay on it goes with it
    fallGreat: voice(1500, 'kills', (s) => breaks(s, true), 2), // one that is worth two Prize cards
    // the coin
    coin: voice(640, 'works', (s) => { glass(s, 0, 2350, 0.3, 0.8); for (let i = 0; i < 11; i++) s.modal(0.06 + i * 0.047, [{ f: s.vary(3100, 0.01), decay: 0.03, amp: 0.18 + 0.02 * i }]); }, 2),
    heads: voice(420, 'shown', (s) => { card(s, 0, 0.1, 0.5); glass(s, 0, 1568, 0.34); glass(s, 0.06, 2093, 0.3, 0.7); }, 1),
    tails: voice(220, 'shown', (s) => { card(s, 0, 0.3, 0.7); glass(s, 0, 932, 0.24, 0.7); }, 1),
    // the match
    end: voice(320, 'works', (s) => { card(s, 0, 0.3, 0.7); s.tone({ type: 'triangle', freq: 330, to: 247, at: 0.02, dur: 0.24, peak: 0.45, attack: 0.008 }); }, 2),
    turn: voice(780, 'yours', (s) => { for (const [i, f] of [330, 495].entries()) { s.brushed(f, i * 0.12, 0.5, 0.5); glass(s, i * 0.12, f * 2, 0.5, 0.35); } }, 1),
    theirs: voice(620, 'theirs', (s) => { for (const [i, f] of [330, 247].entries()) s.brushed(f, i * 0.12, 0.38, 0.5); }, 1),
    begin: voice(1500, 'great', (s) => { crowd(s, 0, 0.5, 0.2, 0.7, 640, 0.7); thump(s, 0, 98, 0.3, 0.6); for (const [i, f] of [247, 370, 494].entries()) s.brushed(f, 0.1 + i * 0.13, 0.7, 0.4); }, 1),
    // The last page, to its picture: the big screen runs down on its ropes and is there at 0.35 s; its lamps catch at 0.26 and for good at 0.39.
    win: voice(2500, 'great', (s) => {
      letDown(s);
      crowd(s, 0.25, 0.35, 0.8, 1, 760, 0.8);
      for (const [f, at, dur] of [[294, 0.39, 0.4], [440, 0.52, 0.4], [370, 0.68, 1.3], [587, 0.68, 1.3], [880, 0.68, 1.3]] as const) { s.brushed(f, at, dur, 0.4); glass(s, at, f * 2, dur * 0.7, 0.2); }
      thump(s, 0.68, 104, 0.24, 0.5);
    }, 1),
    loss: voice(2300, 'great', (s) => { // the seats sigh
      letDown(s);
      crowd(s, 0.35, 0.25, 0.2, 1.1, 430, 0.6);
      for (const [f, at] of [[330, 0.42], [294, 0.7], [220, 1]] as const) s.brushed(f, at, at > 0.9 ? 1.1 : 0.45, 0.5);
    }, 1),
    ...Object.fromEntries(Object.entries(CASTS).map(([type, v]) => [`cast${type}`, v])),
    ...Object.fromEntries(Object.entries(SPARKS).map(([type, v]) => [`spark${type}`, v])),
  },
  rooms: {
    /** Wind over grass, a few small birds far off, each a turn of two or three notes that never comes the same. */
    meadow: { seconds: 37, level: -18, draw(s) {
      s.from(-0.5, () => s.air({ type: 'bandpass', freq: 420, q: 0.5, peak: 0.28, sways: { times: 3, by: 0.45, moves: 0.3 } }));
      s.from(0.5, () => s.air({ type: 'bandpass', freq: 760, q: 0.6, peak: 0.18, sways: { times: 4, by: 0.5, moves: 0.35 } }));
      s.air({ type: 'highpass', freq: 3600, peak: 0.02, sways: { times: 5, by: 0.6 } });
      s.strew(9, (at) => s.from(s.between(-0.9, 0.9), () => {
        const f = s.between(2300, 3900), n = 2 + Math.floor(s.rng() * 3);
        for (let i = 0; i < n; i++) s.tone({ type: 'sine', freq: f * s.between(0.9, 1.15), to: f * s.between(0.85, 1.2), at: at + i * s.between(0.09, 0.17), dur: 0.09, attack: 0.02, peak: s.between(0.08, 0.19) });
      }));
      s.from(-0.7, () => s.chain(s.osc('sawtooth', 172, 9, 3.4, 148), s.filter('lowpass', 900), s.swell(9, 1.5, 0.3, 1.6, 0.16))); // a bee goes by
      s.from(0.8, () => { for (const at of [2.6, 3.1, 3.45, 22, 22.42, 23.3]) s.tone({ type: 'sine', freq: s.vary(205, 0.05), to: 120, at, dur: 0.12, peak: 0.3 }); }); // a ball on another court
      s.strew(3, (at) => s.from(s.between(-0.8, 0.8), () => s.grains({ at, span: 1.6, count: 40, dur: [0.01, 0.04], freq: [2200, 5200], q: 0.8, db: [-38, -27] }))); // leaves
    } },
    shore: { seconds: 41, tail: 5, level: -18, draw(s) {
      s.air({ type: 'lowpass', freq: 640, peak: 0.48, sways: { times: 4, by: 0.25 } });
      s.strew(6, (at, i) => s.from(i % 2 ? 0.4 : -0.4, () => { // a wave comes in and runs out
        s.chain(s.noise(at, 5), s.filter('bandpass', 500, 0.5, { to: 1300, at, until: at + 2 }), s.swell(at, 1.9, 0.2, 2.6, 0.42));
      }));
      s.through([s.filter('lowpass', 2400)], () => s.from(0.8, () => { for (const [at, f] of [[14, 1250], [14.5, 1320], [15.1, 1180]] as const) s.tone({ type: 'triangle', freq: f, to: f * 0.72, at, dur: 0.34, attack: 0.05, peak: 0.07 }); })); // a gull
      s.from(-0.7, () => { for (const at of [27, 29.3]) creak(s, at, 0.7, 62, 0.35); }); // a boat on its rope
    } },
    evening: { seconds: 38, level: -18, draw(s) {
      s.air({ type: 'bandpass', freq: 360, q: 0.5, peak: 0.2, sways: { times: 3, by: 0.4 } });
      s.air({ type: 'bandpass', freq: 600, q: 1.3, peak: 0.14, sways: { times: 6, by: 0.35 } }); // many people, far off
      s.strew(14, (at) => s.from(s.between(-0.9, 0.9), () => { for (let i = 0; i < 4; i++) s.tone({ type: 'sine', freq: s.vary(4100, 0.02), at: at + i * 0.055, dur: 0.035, attack: 0.008, peak: 0.05 }); }));
      s.strew(3, (at, i) => crowd(s, at, 0.5, 0.2, 1.1, [620, 700, 540][i], 0.3)); // they laugh about something
      s.from(-0.6, () => { for (const at of [3, 3.52, 3.83, 4.41, 21, 21.47]) s.tone({ type: 'sine', freq: 118, to: 82, at, dur: 0.24, peak: 0.34 }); }); // a drum at the end of the street
      s.from(0.7, () => { for (const [at, f] of [[30, 1568], [30.3, 2093], [30.9, 1760]] as const) glass(s, at, f, 0.9, 0.11); }); // chimes at a stall
    } },
    /** A cage of steel under a roof, people behind it. */
    hall: { seconds: 39, level: -18, draw(s) {
      s.air({ type: 'bandpass', freq: 300, q: 0.6, peak: 0.27, sways: { times: 2, by: 0.3 } });
      s.air({ type: 'bandpass', freq: 640, q: 1.4, peak: 0.158, sways: { times: 5, by: 0.4 } });
      s.strew(4, (at) => s.from(s.between(-0.7, 0.7), () => crowd(s, at, 0.8, 0.3, 1.6, s.between(480, 640), 0.35)));
      s.hall(1.6, 1200, -6, () => {
        s.from(0.8, () => s.modal(3.2, [{ f: 176, decay: 1.4, amp: 0.24 }, { f: 412, decay: 0.8, amp: 0.14 }, { f: 933, decay: 0.4, amp: 0.08 }])); // somebody leans on the bars
        s.from(-0.8, () => { for (const at of [24, 24.2, 24.45]) s.modal(at, [{ f: 233, decay: 0.6, amp: 0.17 }, { f: 611, decay: 0.3, amp: 0.1 }]); });
      });
    } },
    /** One of the two has a Prize card or two left: the people hold their breath, and a low note comes and goes. */
    close: { seconds: 43, level: -24, draw(s) {
      s.air({ type: 'bandpass', freq: 480, q: 0.7, peak: 0.34, sways: { times: 4, by: 0.35, moves: 0.15 } }); // nobody on the stands sits any more
      s.strew(3, (at, i) => drone(s, at, [147, 131, 110][i], 5, 0.16));
      s.strew(5, (at, i) => s.from(i % 2 ? 0.6 : -0.6, () => crowd(s, at, 1.6, 0.4, 1.8, s.between(420, 620), 0.26)));
      s.strew(4, (at) => { for (const [late, peak] of [[0, 0.26], [0.24, 0.17]]) s.tone({ type: 'sine', freq: 74, to: 52, at: at + late, dur: 0.26, attack: 0.012, peak }); }); // a heart, not all the time
    } },
  },
  room(at) {
    if (at.page !== 'match' && at.page !== 'end') return ['meadow'];
    const { board } = at;
    const name = board.stadium ? board.cards[board.stadium]?.name : undefined;
    const place = PLACE[name ?? ''] ?? 'meadow';
    const near = at.page === 'match' && board.turn > 0 && Math.min(board.you.prizes_left, board.foe.prizes_left) <= 2;
    return near ? [place, 'close'] : [place];
  },
  hears(m) {
    if (m.beat) return happens(m.beat as unknown as PkBeat, m);
    if (m.is === 'beat') {
      // What its beats have shown is not heard once more as the move settles.
      const own = arrives(m), told = m.step.beats.length ? /^(hit|graze|slam|hurt|heal|fall|blocked|draw)$/ : own.some((c) => c.voice === 'draw' || c.voice === 'deal') ? /^draw$/ : null;
      // What evolves has the Hit Points of another card: fewer of them are no blow, and more of them heal nothing.
      const grown = evolved(m.before, m.after).length > 0;
      return [...m.usual.filter((c) => !told?.test(c.voice) && !(grown && /^(hit|graze|slam|hurt|heal)$/.test(c.voice))), ...own];
    }
    switch (m.step.kind) {
      case 'energy': return [{ voice: 'draw' }];
      case 'bench': case 'evolve': return [{ voice: 'play' }];
      case 'stadium': case 'ability': return [{ voice: 'ability', gain: m.theirs ? BESIDE : 0 }];
      case 'retreat': case 'promote': return [{ voice: 'retreat' }];
      case 'attack': return [];
      default: {
        const used = m.step.beats.length ? uses(m.before, m.step) : null;
        return used ? [...m.usual, shines(used)] : undefined;
      }
    }
  },
} satisfies Palette<PokemonBoard>;

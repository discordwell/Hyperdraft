/**
 * What this land sounds like: stone, wood, earth and flame, a morning with wind and water, a night with crickets. All of it is
 * drawn here by the synth, nothing is taken from anywhere. How a blow is built of a slap, a body and a low fall was learned from
 * the yard's shared patches (`origin/main:yard/packages/shell/src/audio/patches.ts`).
 */
import type { Cue, Palette, Voice } from '../../audio';
import type { Rung } from '../../audio/ladder';
import { drone, thud as weight } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';
import { still } from '../../kit/motion';
import type { Beat, Step } from '../../types';
import { COMING_MS, LAST_MS, MOBS, TOSS_MS, WAKE_MS, blasts, comingOf, known, type Coming, type McBoard, type McCard } from './board';
import { OPENS, ROARS, STANDS } from './scene/giants';

const voice = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });

/** Wood struck: two short partials that do not agree, and the slap of it. */
function wood(s: Synth, at: number, f: number, amp = 1): void {
  const p = s.vary(f, 0.05);
  s.modal(at, [{ f: p, decay: 0.09, amp }, { f: p * 2.62, decay: 0.045, amp: amp * 0.45 }, { f: p * 4.3, decay: 0.02, amp: amp * 0.2 }]);
  s.burst({ at, dur: 0.012, type: 'bandpass', freq: 2300, q: 0.9, attack: 0.0005, peak: amp * 0.5 });
}
/** Stone on stone: hardly a tone, a hard edge, and grit after it. */
function stone(s: Synth, at: number, amp = 1, grit = 5): void {
  s.burst({ at, dur: 0.028, type: 'bandpass', freq: s.vary(1750, 0.12), q: 1.4, attack: 0.0005, peak: amp });
  s.modal(at, [{ f: s.vary(410, 0.08), decay: 0.05, amp: amp * 0.55 }, { f: s.vary(1130, 0.06), decay: 0.03, amp: amp * 0.3 }]);
  if (grit) s.grains({ at: at + 0.02, span: 0.11, count: grit, dur: [0.006, 0.018], freq: [1300, 3600], q: 1.6, db: [-22, -10], accel: 0.7 });
}
/** Something heavy meets the ground, and the earth of it. `heavy` 0 to 1. */
function thud(s: Synth, at: number, heavy: number): void {
  weight(s, at, 138 - heavy * 46, 0.12 + heavy * 0.24, 0.9);
  s.burst({ at, dur: 0.06 + heavy * 0.1, type: 'lowpass', freq: 900 + heavy * 500, to: 300, q: 0.7, attack: 0.0008, peak: 0.5 });
}
/** A blow on somebody: cloth and body, not bone. */
function blow(s: Synth, heavy: number): void {
  s.burst({ at: 0, dur: 0.04 + heavy * 0.04, type: 'bandpass', freq: s.vary(1350 - heavy * 350, 0.08), q: 0.8, attack: 0.0006 });
  thud(s, 0, heavy);
  if (heavy > 0.6) s.burst({ at: 0.015, dur: 0.3, type: 'lowpass', freq: 520, to: 160, q: 0.8, attack: 0.004, peak: 0.6 });
}
const flame = (s: Synth, at: number, dur: number, peak = 1) => {
  s.burst({ at, dur, type: 'bandpass', freq: 420, to: 1100, q: 0.8, attack: dur * 0.25, peak });
  s.grains({ at: at + dur * 0.3, span: dur, count: 7, dur: [0.004, 0.012], freq: [1800, 4600], q: 2, db: [-20, -8] });
};
/** Out of a deep throat: a low string that rattles, through a mouth that opens and closes again, and the breath in it. */
function roar(s: Synth, dur: number): void {
  const rattle = s.ctx.createGain(), depth = s.ctx.createGain(), f = s.vary(74, 0.05);
  rattle.gain.value = 0.6;
  depth.gain.value = 0.4;
  s.osc('triangle', s.vary(27, 0.08), 0, dur, 19).connect(depth).connect(rattle.gain);
  for (const [mouth, q, peak] of [[250, 1.6, 1], [560, 2.6, 0.7]] as const) {
    s.through([s.filter('bandpass', mouth * 0.7, q, { to: mouth * 1.15, at: 0, until: dur * 0.35 }), rattle], () => {
      for (const off of [1, 1.013, 1.5]) s.chain(s.osc('sawtooth', f * off, 0, dur, f * off * 0.72), s.swell(0, 0.05, dur * 0.35, dur * 0.58, peak * (off > 1.1 ? 0.35 : 0.6)));
      s.chain(s.noise(0, dur), s.swell(0, 0.07, dur * 0.25, dur * 0.6, peak * 0.5));
    });
  }
}
const notes = (s: Synth, list: readonly (readonly [f: number, at: number, dur: number])[], peak = 0.7) => list.forEach(([f, at, dur]) => s.brushed(f, at, dur, peak));

/** A small bird of our own: a few short glides. */
function bird(s: Synth, at: number): void {
  const f = s.between(2300, 3300);
  const many = Math.floor(s.between(2, 5));
  for (let i = 0; i < many; i++) s.tone({ type: 'sine', freq: f * s.between(0.9, 1.12), to: f * s.between(0.85, 1.25), at: at + i * s.between(0.1, 0.16), dur: 0.07, attack: 0.012, peak: s.between(0.08, 0.17) });
}

const water = (s: Synth, peak: number) => s.air({ type: 'bandpass', freq: 1500, q: 0.45, peak, sways: { times: 5, by: 0.12, moves: 0.06 } });

const isStone = (card: McCard | undefined) => !!card && card.kind === 'block';
const isBuilt = (card: McCard | undefined) => !!card && !MOBS.has(card.kind) && card.kind !== 'player';
/** How it lies between the left edge and the right: your side is left. */
const panOf = (board: McBoard, id: string | undefined): number => {
  const side = id === board.you.id ? 'you' : id === board.foe.id ? 'foe' : id ? board.cards[id]?.side : undefined;
  return side === 'you' ? -0.35 : side === 'foe' ? 0.35 : 0;
};
/** What each of them is heard to be made of, as it comes and as it strikes (29 December 2026: all struck with one voice). Our own sounds, after no recording; people have the plain swing. */
const MADE: Record<string, readonly string[]> = {
  bones: ['Skeleton Archer', 'Wither Skeleton', 'Wither', 'Carnophage', 'Vorinclex, Voice of Hunger'],
  growl: ['Wolf Pack', 'Panda Forager', 'Ravager', 'Zombie', 'Zombie Child', 'Hollowed Villager', 'Ratman', 'Cave Dweller'],
  iron: ['Iron Golem', 'Shulker Sentry', 'Elder Guardian', 'Phyrexian Walker', 'Phyrexian Crusader'],
  legs: ['Spider', 'Sheoldred, the Whispering One', 'Shadow Crawler'],
  wings: ['Phantom', 'Ender Dragon', 'Allay Courier', 'Atraxa, Grand Unifier'],
  spits: ['Blaze'],
  wet: ['Compleated Villager', 'Compleated Steve', 'Sangromancer', 'Glissa, the Traitor', 'Skinwalker'],
  dark: ['Enderman', 'The Man from the Fog', 'Lost Soul', 'Sleep-Stealer', 'Whispering Wraith', 'Herobrine', 'The Old Watcher'],
};
export const madeOf = (card: McCard | undefined): string | undefined => (known(card) ? Object.keys(MADE).find((voice) => MADE[voice].includes(card.name)) : undefined);
/** What falls on you, by how much it takes: a scratch, a blow, and a heavy one with the ground under it. One health lost had sounded like five (29 December 2026: 1.2 dB apart over a whole match). */
const onYou = (n: number, pan: number): Cue[] => (n <= 1 ? [{ voice: 'graze', gain: 1, pan }] : n < 5 ? [{ voice: 'hurt', gain: (n - 4) * 1.6, pan }] : [{ voice: 'hurt', pan }, { voice: 'slam', gain: Math.min(2, n - 7), pan }]);
const more = (n: number) => Math.min(5, Math.max(-3, (n - 3) * 1.2));

/** Somebody blows itself up: the ground, and the fire after it. */
const BLAST: Cue[] = [{ voice: 'slam', gain: 2 }, { voice: 'burn', gain: 3 }];

/** Whoever falls for good goes over when the world has stood still, and is heard to come down. */
const lies = (): Cue[] => [{ voice: 'last', after: still() ? 0 : (LAST_MS.flies + LAST_MS.still) / 1000 }];

/** The largest of all come in a way of their own (`scene/giants.ts`): the ground breaks open, or wings come down, or a weight does. */
function giantHeard(card: McCard, id: string, way: Coming, pan: number): Cue[] {
  const at = (k: number) => (k * COMING_MS[way] * (card.side === 'you' ? 0.8 : 1)) / 1000;
  const roar: Cue[] = /^(Warden|Ender Dragon)$/.test(card.name) ? [{ voice: 'roar', after: at(ROARS), pan, gain: 1, pitch: card.name === 'Warden' ? 0 : 5 }] : [];
  if (way === 'ground') return [{ voice: 'crumble', gain: -5, pan }, { voice: 'chip', gain: -2, after: at(OPENS / 2), pan }, { voice: 'slam', gain: 2, after: at(OPENS), pan }, { voice: 'land', gain: 2, after: at(STANDS.ground), pan }, ...roar];
  return [{ voice: 'land', gain: 4, touch: id, after: at(STANDS[way]), pan }, ...(way === 'falls' ? [{ voice: 'slam', after: at(STANDS.falls), pan }] : []), ...roar];
}

/** The Warden roars before each of its blows, and they are the heaviest there are. */
const isWarden = (card: McCard | undefined) => known(card) && card.name === 'Warden';

function ofBeat(step: Step<McBoard>, beat: Beat, before: McBoard, after: McBoard, usual: Cue[]): Cue[] | undefined {
  const heard = beatHeard(beat, before, after, usual);
  const source = step.source ?? '';
  if (!isWarden(before.cards[source] ?? after.cards[source])) return heard;
  const pan = panOf(after, source);
  if (beat.kind === 'strike' || beat.kind === 'swing') return [...(heard ?? []), { voice: 'roar', pan }];
  if (beat.kind !== 'hurt') return heard;
  return [{ voice: 'slam', gain: 1, pan: step.kind === 'play' ? pan : panOf(before, beat.targets?.[0]) }, ...(heard ?? []).filter((c) => !/^(slam|hit|graze)$/.test(c.voice))];
}
function beatHeard(beat: Beat, before: McBoard, after: McBoard, usual: Cue[]): Cue[] | undefined {
  const id = beat.targets?.[0];
  const card = id ? before.cards[id] : undefined;
  const n = typeof beat.n === 'number' ? beat.n : 1;
  const pan = panOf(before, id);
  const blast = beat.blast || beat.tnt ? BLAST : [];
  switch (beat.kind) {
    case 'strike': case 'swing': return blasts(before.cards[beat.source ?? '']) ? [{ voice: 'snuff', gain: 2, pan: panOf(before, beat.source ?? undefined) }] : [{ voice: madeOf(before.cards[beat.source ?? '']) ?? 'swing', after: 0.05, pan: panOf(before, beat.source ?? undefined), gain: more(n) / 2 }];
    case 'hurt': { // the board says it in the picture of the contact
      if (typeof beat.back === 'number' && beat.targets![1] === before.you.id) return [...onYou(beat.back, 0), { voice: 'graze', gain: -3, pan }, ...(beat.falls ? [{ voice: 'fall', after: 0.4, pan: 0 }] : [])]; // you struck, and are struck back
      const falls = beat.falls ? [{ voice: 'fall', after: 0.4, pan }] : [];
      if (blast.length) return [...blast, ...(id === before.you.id ? [{ voice: 'hurt', gain: -3, pan }] : []), ...falls, ...(beat.last ? lies() : [])];
      if (id === before.you.id) return [...onYou(n, pan), ...falls, ...(beat.last ? lies() : [])];
      if (beat.last) return [{ voice: 'slam', gain: 1, pan }, ...lies()];
      if (isStone(card)) return [{ voice: 'chip', gain: more(n), pan }];
      if (isBuilt(card)) return [{ voice: 'knock', gain: more(n), pan }];
      return [...falls, { voice: n >= 5 ? 'slam' : n >= 2 ? 'hit' : 'graze', gain: n >= 5 ? 0 : more(n) / 2, pan }];
    }
    case 'die': {
      const gone = Object.keys(before.cards).filter((k) => beat.set && standsIn(before, k) && !standsIn(after, k)).map((k) => before.cards[k])[0];
      if (gone?.keywords?.includes('Bed')) return [{ voice: 'splinter', gain: 3 }, { voice: 'slam', gain: 1 }]; // nobody wakes in it any more; what comes then the board says itself (`toll`, `rend`)
      return [...blast, ...(beat.breathed ? [{ voice: 'slam', gain: 2 }, { voice: 'burn', gain: 2 }] : []), { voice: isStone(gone) ? 'crumble' : isBuilt(gone) ? 'splinter' : 'fall', pan: gone?.side === 'you' ? -0.35 : 0.35 }];
    }
    case 'dark': return blast.length ? blast : [{ voice: 'snuff' }, ...(Object.keys(before.cards).some((k) => standsIn(before, k) && !standsIn(after, k)) ? [{ voice: 'splinter', gain: -4 }] : [])];
    case 'light': return [{ voice: 'kindle', after: still() ? 0 : TOSS_MS / 1000 }]; // where it was thrown
    case 'burn': return [{ voice: 'burn', pan }];
    case 'frozen': return [{ voice: 'frost', pan }];
    case 'oil': return [{ voice: 'drip', pan }, ...(beat.last ? lies() : [])];
    case 'heal': return [{ voice: 'heal', pan }];
    case 'wake': return [{ voice: 'wake', pan }, { voice: 'splinter', gain: -3, after: still() ? 0 : WAKE_MS.breaks / 1000, pan }];
    case 'sky': return [{ voice: after.clock.fog && !before.clock.fog ? 'mist' : after.clock.now === 'night' ? 'dusk' : 'dawn' }];
    case 'come': return [...arrives(before, after), ...(beat.breathes ? [{ voice: 'spits', gain: 5, after: 0.95 }] : [])];
    case 'step': return [{ voice: 'steps' }];
    case 'gain': return [{ voice: beat.stolen ? 'pocket' : 'dig', pan }];
    case 'rob': return [{ voice: 'snatch', pan }];
    case 'discard': return [{ voice: 'draw', pan }]; // the board says it when it is torn, and when what is carried off is put down
    case 'cast': return [{ voice: 'swing', gain: -3, pan: panOf(before, id) }]; // what it does is heard when it is there
    case 'reaches': return [{ voice: beat.good ? 'pocket' : 'swing', gain: -4, pan: panOf(before, beat.source ?? undefined) }];
    case 'gust': return [{ voice: 'gust', pan: panOf(before, beat.source ?? undefined) }];
    case 'carry': return [{ voice: 'chip', gain: -3, pan }];
    case 'wear': return [{ voice: 'gear', pan }];
    default: return usual;
  }
}
const standsIn = (board: McBoard, id: string): boolean => (['you', 'foe'] as const).some((who) => board[who].base.some((q) => q.piece === id) || board.lanes.some((l) => l[who].mobs.includes(id)));

/** What has just come to stand somewhere is heard by what it is and how heavy, when the ground has it. */
function arrives(before: McBoard, after: McBoard): Cue[] {
  const id = Object.keys(after.cards).find((k) => standsIn(after, k) && !standsIn(before, k));
  const card = id ? after.cards[id] : undefined;
  if (!known(card)) return [{ voice: 'drop' }];
  const pan = card.side === 'you' ? -0.35 : 0.35;
  const when = { pan, touch: id, after: 0.21 }, way = comingOf(card);
  if (way) return giantHeard(card, id!, way, pan);
  if (card.name === 'Torch') return [{ voice: 'kindle', ...when, after: still() ? 0 : 0.5 }]; // it is thrown there
  if (isStone(card)) return [{ voice: 'set', ...when }];
  if (isBuilt(card)) return [{ voice: 'build', ...when }];
  const own = blasts(card) ? 'fuse' : madeOf(card);
  return [{ voice: card.kind === 'monster' ? 'rise' : 'land', gain: Math.min(4, ((card.attack ?? 0) + (card.health ?? 0) - 6) / 2), ...when }, ...(own ? [{ voice: own, ...when, after: when.after + 0.16 }] : [])];
}

export default {
  voices: {
    // what the first turns need is drawn first
    swing: voice(330, 'way', (s) => s.burst({ at: 0, dur: 0.2, type: 'bandpass', freq: s.vary(420, 0.1), to: s.vary(1500, 0.1), q: 1.1, attack: 0.1 })),
    /** Dry sticks that knock on each other, none like the last. */
    bones: voice(330, 'way', (s) => { for (const [i, at] of [0, 0.05, 0.085, 0.15, 0.19].entries()) s.modal(at, [{ f: s.vary(880 + (i % 3) * 210, 0.12), decay: 0.035, amp: 0.9 - i * 0.12 }, { f: s.vary(2150, 0.1), decay: 0.014, amp: 0.4 }]); }),
    /** Deep in a chest, through teeth. */
    growl: voice(420, 'way', (s) => {
      const f = s.vary(92, 0.12), shakes = s.ctx.createGain(), depth = s.ctx.createGain();
      shakes.gain.value = 0.55; depth.gain.value = 0.45;
      s.osc('triangle', s.vary(31, 0.1), 0, 0.4, 24).connect(depth).connect(shakes.gain);
      s.through([s.filter('bandpass', 420, 1.3, { to: 700, at: 0, until: 0.22 }), shakes], () => { for (const off of [1, 1.02]) s.chain(s.osc('sawtooth', f * off, 0, 0.4, f * off * 0.8), s.swell(0, 0.05, 0.14, 0.2, 0.8)); });
      s.burst({ at: 0.02, dur: 0.3, type: 'bandpass', freq: 900, to: 520, q: 0.9, attack: 0.07, peak: 0.3 });
    }),
    /** A plate that gives, and rings short. */
    iron: voice(400, 'way', (s) => { const f = s.vary(196, 0.05); s.modal(0, [{ f, decay: 0.24, amp: 0.8 }, { f: f * 2.41, decay: 0.16, amp: 0.45 }, { f: f * 4.17, decay: 0.08, amp: 0.25 }]); s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: 640, to: 1500, q: 2.2, attack: 0.02, peak: 0.45 }); weight(s, 0, 84, 0.16, 0.7); }),
    /** Many small feet, quicker and quicker. */
    legs: voice(360, 'way', (s) => { s.grains({ at: 0, span: 0.3, count: 17, dur: [0.005, 0.013], freq: [1100, 2900], q: 2.4, db: [-14, -3], accel: 0.65 }); s.burst({ at: 0.04, dur: 0.26, type: 'highpass', freq: 3400, to: 5200, q: 0.7, attack: 0.12, peak: 0.16 }); }),
    /** Two beats of something broad. */
    wings: voice(430, 'way', (s) => { for (const [at, peak] of [[0, 1], [0.19, 0.75]] as const) { s.burst({ at, dur: 0.17, type: 'lowpass', freq: s.vary(760, 0.1), to: 240, q: 0.8, attack: 0.05, peak }); weight(s, at + 0.05, 96, 0.09, 0.35 * peak); } }),
    /** Fire that is thrown: it catches, and rushes off. */
    spits: voice(460, 'way', (s) => { s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 1500, q: 0.7, attack: 0.002, peak: 0.6 }); flame(s, 0.02, 0.26, 0.9); s.burst({ at: 0.05, dur: 0.34, type: 'bandpass', freq: 620, to: 1900, q: 0.8, attack: 0.1, peak: 0.8 }); }),
    /** Something thick lets go of itself. */
    wet: voice(360, 'way', (s) => { for (const [at, f] of [[0, 250], [0.07, 180], [0.17, 330]] as const) s.tone({ type: 'sine', freq: s.vary(f, 0.1), to: f * 2.3, at, dur: 0.075, attack: 0.006, peak: 0.6 }); s.burst({ at: 0.01, dur: 0.24, type: 'bandpass', freq: 520, to: 1250, q: 1.8, attack: 0.05, peak: 0.6 }); }),
    /** Air that goes the wrong way: it grows, and is cut off. */
    dark: voice(480, 'way', (s) => { s.burst({ at: 0, dur: 0.42, type: 'bandpass', freq: 420, to: 1500, q: 2.2, attack: 0.3, peak: 0.9 }); for (const f of [292, 310]) s.tone({ type: 'triangle', freq: s.vary(f, 0.03), to: f * 0.7, at: 0, dur: 0.4, attack: 0.22, peak: 0.28 }); }),
    /** A cord that burns down. */
    fuse: voice(520, 'way', (s) => { s.burst({ at: 0, dur: 0.48, type: 'bandpass', freq: 3100, to: 4300, q: 0.8, attack: 0.06, peak: 0.5 }); s.grains({ at: 0.02, span: 0.44, count: 24, dur: [0.003, 0.009], freq: [2300, 5600], q: 1.8, db: [-16, -4], accel: 0.8 }); }),
    chip: voice(190, 'light', (s) => { stone(s, 0, 0.6, 8); weight(s, 0, 150, 0.12, 0.5); s.burst({ at: 0, dur: 0.12, type: 'lowpass', freq: 1500, q: 0.8, attack: 0.002, peak: 0.8 }); s.tone({ type: 'triangle', freq: 280, to: 130, at: 0, dur: 0.13, attack: 0.002, peak: 0.9 }); }),
    knock: voice(260, 'light', (s) => { wood(s, 0, 250, 1); wood(s, 0.012, 410, 0.5); weight(s, 0, 126, 0.14, 0.8); }),
    dig: voice(560, 'works', (s) => { for (const at of [0, 0.16]) stone(s, at, 0.8, 4); s.grains({ at: 0.24, span: 0.26, count: 9, dur: [0.012, 0.03], freq: [600, 2400], q: 1.6, db: [-14, -5] }); wood(s, 0.34, 480, 0.4); wood(s, 0.43, 540, 0.35); }),
    kindle: voice(620, 'works', (s) => { s.grains({ at: 0, span: 0.07, count: 5, dur: [0.004, 0.012], freq: [2400, 5200], q: 1.8, db: [-10, -2] }); flame(s, 0.06, 0.34); }, 2),
    rise: voice(560, 'shown', (s) => { thud(s, 0, 0.35); s.burst({ at: 0, dur: 0.42, type: 'lowpass', freq: 260, to: 760, q: 1, attack: 0.2 }); s.grains({ at: 0, span: 0.42, count: 20, dur: [0.01, 0.03], freq: [300, 1500], q: 1.2, db: [-16, -5], accel: 0.8 }); }, 2),
    land: voice(300, 'shown', (s) => { thud(s, 0, 0.35); stone(s, 0.004, 0.25, 4); }),
    set: voice(300, 'played', (s) => { stone(s, 0, 0.8, 4); thud(s, 0, 0.3); }),
    build: voice(420, 'played', (s) => { wood(s, 0, 300, 0.9); weight(s, 0, 150, 0.09, 0.5); wood(s, 0.12, 360, 0.7); wood(s, 0.22, 335, 0.85); }),
    crumble: voice(640, 'kills', (s) => { stone(s, 0, 1, 0); s.grains({ at: 0.01, span: 0.45, count: 26, dur: [0.01, 0.035], freq: [350, 2600], q: 1.3, db: [-16, -3], accel: 1.5 }); thud(s, 0.05, 0.5); }, 2),
    snuff: voice(480, 'works', (s) => { s.burst({ at: 0, dur: 0.4, type: 'highpass', freq: 1800, to: 4200, q: 0.6, attack: 0.012 }); s.tone({ type: 'sine', freq: 330, to: 130, at: 0, dur: 0.14, attack: 0.002, peak: 0.5 }); }, 2),
    // the hand
    over: voice(110, 'pointer', (s) => wood(s, 0, 900, 0.5)),
    lift: voice(130, 'lifted', (s) => { s.burst({ at: 0, dur: 0.09, type: 'bandpass', freq: s.vary(900, 0.08), to: 1900, q: 0.9, attack: 0.02 }); wood(s, 0, 620, 0.25); }),
    aim: voice(90, 'press', (s) => wood(s, 0, 470, 0.7)),
    drop: voice(120, 'lifted', (s) => { s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: s.vary(1900, 0.08), to: 900, q: 0.9, attack: 0.012, peak: 0.6 }); wood(s, 0, 520, 0.35); }), // it leaves the hand
    back: voice(170, 'lifted', (s) => { s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 1700, to: 800, q: 0.9, attack: 0.03 }); wood(s, 0.1, 420, 0.35); }),
    refuse: voice(210, 'drawn', (s) => { wood(s, 0, 230, 0.9); wood(s, 0.085, 205, 0.9); }, 2),
    press: voice(110, 'press', (s) => { wood(s, 0, 520, 0.9); s.tone({ type: 'sine', freq: 210, to: 150, at: 0, dur: 0.05, attack: 0.001, peak: 0.6 }); }),
    // cards
    draw: voice(150, 'drawn', (s) => s.burst({ at: 0, dur: 0.11, type: 'bandpass', freq: s.vary(2300, 0.07), to: 900, q: 1, attack: 0.024 })),
    dealt: voice(140, 'drawn', (s) => { s.burst({ at: 0, dur: 0.08, type: 'bandpass', freq: s.vary(2000, 0.08), to: 1000, q: 1, attack: 0.012 }); wood(s, 0.05, 560, 0.35); }),
    play: voice(190, 'way', (s) => { s.burst({ at: 0, dur: 0.14, type: 'bandpass', freq: s.vary(900, 0.08), to: 2100, q: 0.9, attack: 0.04 }); wood(s, 0, 620, 0.2); }),
    // blows
    graze: voice(230, 'light', (s) => { weight(s, 0, 160, 0.12, 0.7); s.burst({ at: 0, dur: 0.07, type: 'bandpass', freq: s.vary(1700, 0.08), q: 0.7, attack: 0.003, peak: 0.7 }); s.tone({ type: 'triangle', freq: s.vary(290, 0.06), to: 160, at: 0, dur: 0.12, attack: 0.002, peak: 0.9 }); }),
    hit: voice(380, 'blow', (s) => { blow(s, 0.4); s.grains({ at: 0.05, span: 0.2, count: 7, dur: [0.008, 0.024], freq: [500, 2200], q: 1.2, db: [-24, -13], accel: 0.7 }); }),
    slam: voice(760, 'great', (s) => { blow(s, 1); s.burst({ at: 0.06, dur: 0.6, type: 'lowpass', freq: 420, to: 110, attack: 0.03, peak: 0.6 }); s.grains({ at: 0.03, span: 0.5, count: 20, dur: [0.008, 0.024], freq: [500, 2200], q: 1.2, db: [-20, -9], accel: 0.6 }); }),
    roar: voice(900, 'great', (s) => roar(s, 0.85), 2), // it was softer than a scratch
    hurt: voice(480, 'great', (s) => { blow(s, 0.8); s.tone({ type: 'triangle', freq: 220, to: 104, at: 0.01, dur: 0.3, attack: 0.006, peak: 0.5 }); }),
    blocked: voice(280, 'light', (s) => { stone(s, 0, 0.8, 5); wood(s, 0, 300, 0.7); weight(s, 0, 140, 0.13, 0.8); }),
    block: voice(200, 'works', (s) => { stone(s, 0, 0.6, 2); weight(s, 0, 160, 0.08, 0.3); }),
    // what goes
    fall: voice(520, 'kills', (s) => { s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: 900, to: 300, q: 0.8, attack: 0.05, peak: 0.5 }); thud(s, 0.17, 0.5); }),
    splinter: voice(300, 'kills', (s) => { wood(s, 0, 300, 1); weight(s, 0, 128, 0.14, 0.7); s.grains({ at: 0.005, span: 0.2, count: 14, dur: [0.004, 0.014], freq: [900, 3400], q: 2.2, db: [-14, -3], accel: 1.4 }); wood(s, 0.09, 210, 0.6); }, 2),
    /** The heart of whoever has no Bed any more: one dry crack in the stillness. */
    rend: voice(420, 'blow', (s) => { stone(s, 0, 1, 0); s.burst({ at: 0, dur: 0.05, type: 'highpass', freq: 2100, q: 0.7, attack: 0.0006, peak: 0.8 }); s.modal(0, [{ f: 640, decay: 0.09, amp: 0.7 }, { f: 1510, decay: 0.05, amp: 0.4 }]); s.grains({ at: 0.03, span: 0.12, count: 9, dur: [0.003, 0.01], freq: [1500, 4600], q: 2.2, db: [-12, -3], accel: 0.8 }); weight(s, 0.1, 118, 0.2, 0.5); }, 1),
    /** A Bed is broken: it goes over the whole land, as from very far and very large. */
    toll: voice(3000, 'great', (s) => s.hall(1.9, 900, -9, () => {
      s.through([s.filter('lowpass', 1300, 0.8, { to: 380, at: 0, until: 1.5 })], () => {
        for (const [f, at, dur, peak] of [[73.4, 0, 2.1, 0.9], [110, 0.02, 1.9, 0.75], [174.6, 0.05, 1.6, 0.6], [146.8, 0.42, 2, 0.8], [220, 0.46, 1.5, 0.34]] as const) for (const off of [1, 1.006]) s.chain(s.osc('sawtooth', f * off * 1.03, at, dur, f * off), s.swell(at, 0.07, 0.25, dur - 0.34, peak * 0.42));
      });
      weight(s, 0, 88, 0.5, 0.9);
      s.burst({ at: 0, dur: 1.1, type: 'lowpass', freq: 480, to: 120, attack: 0.03, peak: 0.6 });
    }), 1),
    last: voice(1500, 'ends', (s) => { s.tone({ type: 'sine', freq: 98, to: 41, at: 0, dur: 1.1, attack: 0.004 }); s.tone({ type: 'triangle', freq: 240, to: 110, at: 0, dur: 0.6, attack: 0.004, peak: 0.5 }); s.burst({ at: 0.55, dur: 0.3, type: 'lowpass', freq: 700, q: 0.7, attack: 0.002, peak: 0.8 }); s.grains({ at: 0.58, span: 0.5, count: 16, dur: [0.01, 0.03], freq: [400, 1800], q: 1.2, db: [-22, -10] }); }, 1),
    // what comes
    steps: voice(420, 'stirs', (s) => { for (const [i, at] of [0, 0.13, 0.27].entries()) { s.burst({ at, dur: 0.04, type: 'lowpass', freq: s.vary(1100, 0.15), q: 0.8, attack: 0.002, peak: 0.8 - i * 0.12 }); s.grains({ at, span: 0.05, count: 3, dur: [0.005, 0.012], freq: [1500, 3200], q: 1.4, db: [-22, -12] }); } }),
    /** Out of somebody's store: a quick hand, and what it takes knocks together. */
    snatch: voice(230, 'works', (s) => { s.burst({ at: 0, dur: 0.16, type: 'bandpass', freq: s.vary(700, 0.08), to: 2600, q: 1.1, attack: 0.03 }); stone(s, 0.02, 0.7, 3); s.modal(0.09, [{ f: s.vary(1480, 0.03), decay: 0.12, amp: 0.4 }, { f: 2210, decay: 0.07, amp: 0.2 }]); }),
    /** Into another's. */
    pocket: voice(250, 'works', (s) => { wood(s, 0, 400, 0.8); stone(s, 0.07, 0.5, 2); wood(s, 0.1, 330, 0.6); weight(s, 0, 140, 0.09, 0.4); }),
    /** A card in two: it gives slowly, and then all at once. */
    tear: voice(430, 'works', (s) => { s.grains({ at: 0, span: 0.24, count: 34, dur: [0.004, 0.012], freq: [1500, 5200], q: 1.3, db: [-14, -2], accel: 1.8 }); s.burst({ at: 0.02, dur: 0.24, type: 'bandpass', freq: 1300, to: 3900, q: 0.8, attack: 0.15, peak: 0.8 }); s.burst({ at: 0.24, dur: 0.12, type: 'bandpass', freq: 2600, to: 900, q: 0.7, attack: 0.002, peak: 0.5 }); }),
    /** A breath that puts out lights. */
    gust: voice(620, 'works', (s) => { s.burst({ at: 0, dur: 0.55, type: 'bandpass', freq: 260, to: 1150, q: 0.9, attack: 0.3 }); s.burst({ at: 0.05, dur: 0.5, type: 'lowpass', freq: 420, q: 0.7, attack: 0.25, peak: 0.6 }); }, 2),
    gear: voice(340, 'works', (s) => { const f = s.vary(1240, 0.02); s.modal(0, [{ f, decay: 0.36, amp: 0.5 }, { f: f * 1.51, decay: 0.26, amp: 0.3 }, { f: f * 2.74, decay: 0.14, amp: 0.18 }]); s.burst({ at: 0, dur: 0.02, type: 'highpass', freq: 2600, attack: 0.0006, peak: 0.5 }); }, 2),
    burn: voice(760, 'works', (s) => { flame(s, 0, 0.5); s.tone({ type: 'triangle', freq: 180, to: 320, at: 0, dur: 0.4, attack: 0.08, peak: 0.3 }); }, 2),
    frost: voice(480, 'works', (s) => { for (const [i, f] of [2100, 2650, 3150, 2380].entries()) s.modal(i * 0.055, [{ f: s.vary(f, 0.02), decay: 0.3, amp: 0.4 }]); s.grains({ at: 0, span: 0.3, count: 10, dur: [0.004, 0.01], freq: [3200, 6200], q: 2, db: [-20, -10] }); }, 2),
    drip: voice(300, 'works', (s) => { s.tone({ type: 'sine', freq: s.vary(290, 0.06), to: 620, at: 0, dur: 0.07, attack: 0.004 }); s.tone({ type: 'sine', freq: s.vary(240, 0.06), to: 480, at: 0.11, dur: 0.09, attack: 0.004, peak: 0.7 }); }),
    heal: voice(560, 'works', (s) => notes(s, [[392, 0, 0.3], [523.3, 0.1, 0.38]]), 1),
    wake: voice(1400, 'prize', (s) => { thud(s, 0, 0.3); s.burst({ at: 0, dur: 0.5, type: 'bandpass', freq: 300, to: 1200, q: 0.7, attack: 0.26, peak: 0.6 }); notes(s, [[196, 0.24, 0.8], [293.7, 0.32, 0.8], [392, 0.42, 0.8]]); }, 1),
    mist: voice(1500, 'works', (s) => s.chain(s.noise(0, 1.5), s.filter('lowpass', 500, 0.8, { to: 1300, at: 0, until: 0.8 }), s.swell(0, 0.35, 0.4, 0.7)), 1),
    dusk: voice(1900, 'yours', (s) => { notes(s, [[220, 0, 1.1], [164.8, 0.32, 1.4]], 0.6); s.chain(s.noise(0, 1.8), s.filter('bandpass', 700, 0.7, { to: 240, at: 0, until: 1.6 }), s.swell(0, 0.4, 0.4, 0.9, 0.4)); }, 1),
    dawn: voice(1600, 'yours', (s) => { notes(s, [[261.6, 0, 0.8], [392, 0.22, 1.1]], 0.55); for (const at of [0.55, 0.95]) bird(s, at); }, 1),
    // the match
    end: voice(200, 'works', (s) => { wood(s, 0, 300, 0.9); wood(s, 0.07, 225, 0.8); }, 2),
    turn: voice(520, 'yours', (s) => { s.modal(0, [{ f: 523.3, decay: 0.24, amp: 0.7 }, { f: 1370, decay: 0.08, amp: 0.2 }]); s.modal(0.11, [{ f: 784, decay: 0.32, amp: 0.7 }, { f: 2050, decay: 0.08, amp: 0.2 }]); }, 1),
    theirs: voice(300, 'theirs', (s) => s.modal(0, [{ f: 294, decay: 0.3, amp: 0.8 }, { f: 770, decay: 0.09, amp: 0.2 }]), 1),
    begin: voice(1300, 'great', (s) => { thud(s, 0, 0.4); notes(s, [[196, 0.05, 0.8], [293.7, 0.17, 0.85], [440, 0.3, 0.8]], 0.6); }, 1),
    // The last page, to its picture: blocks come down at 0.12, 0.26 and 0.4 s (each says `set`), the words stand at 0.56, who struck last lands at 0.78.
    // As loud as the blow that won it, and it lasts: it had been softer than the defeat (29 December 2026).
    win: voice(3200, 'ends', (s) => s.hall(1.5, 2600, -13, () => {
      stone(s, 0, 0.5, 0);
      for (const [i, at] of [0.12, 0.26, 0.4].entries()) { stone(s, at, 0.6, 0); weight(s, at, 110 + i * 14, 0.14, 0.6); }
      notes(s, [[261.6, 0.12, 0.35], [329.6, 0.26, 0.35], [392, 0.4, 0.35]], 0.9);
      thud(s, 0.56, 1);
      notes(s, [[130.8, 0.56, 2], [196, 0.56, 1.9], [261.6, 0.56, 1.8], [329.6, 0.56, 1.8], [523.3, 0.56, 1.5]]);
      notes(s, [[392, 0.78, 1.7], [659.3, 0.78, 1.6], [784, 1.0, 1.9]], 0.9); // who struck last lands, and the top of it
      flame(s, 0.5, 0.5, 0.35); // the two torches
    }), 1),
    loss: voice(2300, 'great', (s) => { // laid as well, but no torch on them
      stone(s, 0, 0.4, 3);
      notes(s, [[293.7, 0.12, 0.5], [233.1, 0.56, 0.7], [196, 0.95, 0.7], [146.8, 1.35, 0.9]], 0.7);
      thud(s, 0.56, 0.8);
    }, 1),
  },
  rooms: {
    /** Wind in leaves, the water that falls in the middle of the land, a bird now and then; somebody at a tree, and a stone that rolls. */
    day: {
      seconds: 37, tail: 3, level: -20,
      draw(s) {
        s.air({ type: 'lowpass', freq: 480, peak: 0.193, sways: { times: 3, by: 0.35, moves: 0.3 } });
        s.from(0.1, () => water(s, 0.056));
        s.strew(7, (at) => s.from(s.between(-0.8, 0.8), () => bird(s, at)));
        s.through([s.filter('lowpass', 1100)], () => s.from(-0.75, () => { for (const at of [2.4, 3.3, 4.25, 18.1, 19]) wood(s, at, s.vary(215, 0.03), 0.6); }));
        s.from(0.8, () => { for (let i = 0, at = 27; i < 5; i++, at += 0.34 - i * 0.05) stone(s, at, 0.28 - i * 0.04, 0); });
      },
    },
    /** The same water, a lower wind, crickets on both sides, something that calls from far. */
    night: {
      seconds: 39, tail: 3, level: -22,
      draw(s) {
        s.air({ type: 'lowpass', freq: 300, peak: 0.24, sways: { times: 2, by: 0.35, moves: 0.25 } });
        s.from(0.1, () => water(s, 0.04));
        for (const [pan, f] of [[-0.7, 3900], [0.75, 4300]] as const) s.from(pan, () => s.strew(15, (at) => { for (let i = 0; i < 4; i++) s.tone({ type: 'sine', freq: f, at: at + i * 0.055, dur: 0.035, attack: 0.008, peak: 0.028 }); }));
        s.strew(2, (at) => s.from(s.between(-0.6, 0.6), () => { s.tone({ type: 'sine', freq: 392, to: 370, at, dur: 0.5, attack: 0.08, peak: 0.07 }); s.tone({ type: 'sine', freq: 294, to: 277, at: at + 0.6, dur: 0.8, attack: 0.1, peak: 0.06 }); }));
      },
    },
    /** Torches after dark. */
    fire: {
      seconds: 34, tail: 2, level: -25,
      draw(s) {
        s.air({ type: 'bandpass', freq: 380, q: 0.6, peak: 0.14, sways: { times: 11, by: 0.35 } });
        s.strew(3, (at) => s.from(s.between(-0.5, 0.5), () => flame(s, at, 0.5, 0.25))); // a draught
        s.strew(44, (at) => s.from(s.between(-0.5, 0.5), () => s.grains({ at, span: 0.03, count: 2, dur: [0.003, 0.01], freq: [1600, 4200], q: 1.8, db: [-18, -4] })));
      },
    },
    /** Somebody is near the end: a low note that comes and goes, G or D, which the music has by day and by night, and the ground answers. */
    tight: {
      seconds: 41, tail: 3, level: -26,
      draw(s) {
        s.air({ type: 'bandpass', freq: 210, q: 1.2, peak: 0.5, sways: { times: 5, by: 0.6, moves: 0.3 } });
        s.strew(3, (at, i) => drone(s, at, [146.8, 98, 73.4][i], 5, 0.32));
        s.strew(3, (at) => s.from(s.between(-0.6, 0.6), () => { s.burst({ at, dur: 1.5, type: 'lowpass', freq: 190, to: 80, attack: 0.25, peak: 1.2 }); s.grains({ at: at + 0.3, span: 0.8, count: 9, dur: [0.01, 0.03], freq: [500, 1700], q: 1.2, db: [-32, -22] }); }));
      },
    },
  },
  music: () => import('./music'),
  room(at) {
    if (at.page !== 'match' && at.page !== 'end') return ['day'];
    const { clock, lanes, you, foe } = at.board;
    const dark = clock.now === 'night';
    const rooms = [dark ? 'night' : 'day'];
    if (at.page === 'end') return rooms;
    if (dark && !clock.fog && lanes.some((l) => l.torch)) rooms.push('fire');
    if (Math.min(you.health, foe.health) <= 6 || Math.max(you.oil, foe.oil) >= 6) rooms.push('tight');
    return rooms;
  },
  hears({ is, step, beat, before, after, usual }) {
    if (is === 'beat') return beat ? ofBeat(step, beat, before, after, usual) : ofLanding(step.kind, before, after, usual);
    switch (step.kind) {
      case 'mine': case 'work': return [{ voice: 'dig', after: 0.12, pan: panOf(before, step.source ?? undefined) }];
      case 'strike': case 'hit': return null; // its beats are heard
      case 'step': return [{ voice: 'steps' }];
      case 'craft': return step.by === 'you' ? null : usual; // it is heard where it comes to stand
      case 'end_turn': return step.by === 'you' ? usual : usual.filter((c) => c.voice !== 'end'); // that yours begins is heard in the same moment
      default: return usual;
    }
  },
} satisfies Palette<McBoard>;

/** Your own building shows with the board of the step, without a beat. */
function ofLanding(kind: string, before: McBoard, after: McBoard, usual: Cue[]): Cue[] | undefined {
  if (/^(mine|work|step|strike|hit|end_turn)$/.test(kind)) return usual.filter((c) => /^(draw|theirs)$/.test(c.voice)); // 29: that their turn begins was never heard
  const cues: Cue[] = [];
  if (Object.keys(after.cards).some((id) => standsIn(after, id) && !standsIn(before, id))) cues.push(...arrives(before, after));
  if (after.lanes.some((l, n) => l.torch && !before.lanes[n].torch)) cues.push({ voice: 'kindle' });
  for (const who of ['you', 'foe'] as const) if (JSON.stringify(after[who].gear) !== JSON.stringify(before[who].gear)) cues.push({ voice: 'gear' });
  return cues.length ? [...cues, ...usual.filter((c) => c.voice === 'draw')] : undefined;
}

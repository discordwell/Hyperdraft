/**
 * What a house full of cats sounds like: paws on wool and on boards, fur, claws, a bowl, the springs of the couch, throats, and
 * for what is not a thing a plucked string and the bell of a collar. All of it is drawn here by the synth, nothing is taken
 * from anywhere. How a throat speaks through a mouth that opens was learned from the cow of the yard's Last Train
 * (`origin/main:yard/games/last-train/audio/patches.ts`), blows and wood from its shared patches.
 */
import type { Cue, Moment, Palette, Rung, Voice } from '../../audio';
import { creak, knock, note, splash, struck, thud, wood } from '../../audio/stuff';
import type { Synth } from '../../audio/synth';
import { still } from '../../kit/motion';
import { RINGS_MS, landsMs, roomNow, type CatBeat } from './beats';
import type { CatsBoard, Who } from './types';

const voice = (ms: number, level: Rung, draw: (s: Synth) => void, variants: 1 | 2 | 3 = 3): Voice => ({ ms, level, variants, draw });
/** Part of the way through, 0 to 1, and what it is there. */
type Path = readonly (readonly [part: number, value: number])[];
function along(param: AudioParam, at: number, dur: number, path: Path): void {
  param.setValueAtTime(path[0][1], at);
  for (const [part, value] of path.slice(1)) param.linearRampToValueAtTime(value, at + part * dur);
}

/** A cat says something: a buzz in the throat through the resonances of a mouth that opens and shuts again. `pitch`: where its voice goes; `open`: how wide, 0 to 1; `rough`: how much it shakes. */
function meow(s: Synth, at: number, dur: number, pitch: Path, { open = 0.7, peak = 1, rough = 0 }: { open?: number; peak?: number; rough?: number } = {}): void {
  const { ctx } = s, own = s.vary(1, 0.05), throat = ctx.createOscillator(), said = ctx.createGain(), air = ctx.createGain(), mouth = ctx.createGain(), shake = ctx.createGain();
  throat.type = 'sawtooth';
  throat.frequency.value = pitch[0][1] * own;
  along(throat.frequency, at, dur, pitch.map(([part, f]) => [part, f * own]));
  shake.gain.value = 60 + 300 * rough;
  s.noise(at, dur).connect(s.filter('lowpass', 24, 0.5)).connect(shake).connect(throat.detune);
  if (rough) {
    const growls = ctx.createGain();
    growls.gain.value = 90 * rough;
    s.osc('sine', s.vary(31, 0.1), at, dur).connect(growls).connect(throat.frequency);
  }
  throat.start(at);
  throat.stop(at + dur);
  throat.connect(said);
  air.gain.value = 0.12 + 0.2 * rough;
  s.noise(at, dur).connect(air).connect(said);
  mouth.gain.setValueAtTime(0, 0);
  along(mouth.gain, at, dur, [[0, 0], [0.08, 0.22 * peak], [0.2, 0.35 * peak], [0.42, peak], [0.66, 0.8 * peak], [1, 0]]);
  s.chain(mouth);
  const wide = 0.55 + 0.45 * open;
  for (const { path, q, level } of [
    { path: [[0, 420], [0.18, 520], [0.45, 1080 * wide], [0.75, 880 * wide], [1, 460]], q: 4, level: 1 },
    { path: [[0, 1500], [0.18, 2150], [0.45, 1850], [0.75, 1400], [1, 950]], q: 6, level: 0.55 },
    { path: [[0, 2900], [0.45, 3300], [1, 2700]], q: 8, level: 0.14 },
  ] as const) {
    const f = s.filter('bandpass', path[0][1], q), g = ctx.createGain();
    along(f.frequency, at, dur, path);
    g.gain.value = level;
    said.connect(f).connect(g).connect(mouth);
  }
}
/** What is said with the mouth shut, a small question: "prrt". */
function chirrup(s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void {
  const rolls = s.ctx.createGain(), depth = s.ctx.createGain(), f = s.vary(from, 0.04);
  rolls.gain.value = 0.6;
  depth.gain.value = 0.4;
  s.osc('sine', s.vary(30, 0.08), at, dur).connect(depth).connect(rolls.gain);
  s.chain(s.osc('sawtooth', f, at, dur, f * (to / from)), s.filter('bandpass', 820, 1.6, { to: 1250, at, until: at + dur }), s.filter('lowpass', 2600), rolls, s.swell(at, dur * 0.2, dur * 0.35, dur * 0.45, peak));
}
/** One breath of a purr: the same small beat some 25 times a second. */
function purrs(s: Synth, at: number, dur: number, peak = 1, out = true): void {
  const beats = s.ctx.createGain(), depth = s.ctx.createGain(), body = s.ctx.createGain();
  beats.gain.value = 0.42;
  depth.gain.value = 0.58;
  s.osc('sawtooth', s.vary(out ? 24 : 27, 0.03), at, dur).connect(depth).connect(beats.gain);
  body.gain.value = 0.5;
  s.osc('triangle', out ? 118 : 136, at, dur).connect(body).connect(beats);
  s.noise(at, dur).connect(s.filter('bandpass', out ? 340 : 460, 0.7)).connect(beats);
  s.chain(beats, s.filter('lowpass', 1100), s.swell(at, dur * 0.25, dur * 0.4, dur * 0.35, peak));
}
/** A paw put down: hardly anything on wool, a little more on boards. */
function paw(s: Synth, at: number, peak = 1, hard = 0): void {
  s.burst({ at, dur: 0.04, type: 'lowpass', freq: s.vary(780 + 700 * hard, 0.12), to: 380, q: 0.7, attack: 0.003 - 0.002 * hard, peak });
  s.tone({ type: 'triangle', freq: s.vary(250 + 60 * hard, 0.08), to: 150, at, dur: 0.05 + 0.03 * hard, attack: 0.002, peak: 0.55 * peak });
}
/** Fur against wool or air. */
const fur = (s: Synth, at: number, dur: number, from: number, to: number, peak = 1): void =>
  s.burst({ at, dur, type: 'bandpass', freq: s.vary(from, 0.08), to: s.vary(to, 0.08), q: 0.6, attack: dur * 0.35, peak });
/** A string plucked with a finger: round, dry, and gone. */
function pluck(s: Synth, at: number, f: number, ring = 0.26, peak = 1): void {
  s.modal(at, [{ f, decay: ring, amp: 0.7 * peak }, { f: f * 2.003, decay: ring * 0.6, amp: 0.34 * peak }, { f: f * 3.01, decay: ring * 0.36, amp: 0.16 * peak }, { f: f * 4.02, decay: ring * 0.2, amp: 0.08 * peak }]);
  s.burst({ at, dur: 0.014, type: 'bandpass', freq: f * 3.4, q: 1, attack: 0.0008, peak: 0.24 * peak });
}
/** The bell on a collar. */
const bell = (s: Synth, at: number, f = 2350, peak = 1, ring = 0.24): void =>
  s.modal(at, [{ f: s.vary(f, 0.006), decay: ring, amp: 0.5 * peak }, { f: f * 1.483, decay: ring * 0.6, amp: 0.22 * peak }, { f: f * 2.12, decay: ring * 0.3, amp: 0.1 * peak }]);
/** Claws through something. */
const claws = (s: Synth, at: number, dur: number, peak = 1): void =>
  s.grains({ at, span: dur, count: Math.round(dur * 150), dur: [0.003, 0.01], freq: [1100, 3000], q: 1.3, db: [20 * Math.log10(peak) - 14, 20 * Math.log10(peak) - 3] });
/** Something large and soft comes down on somebody: all the air goes out. */
function flump(s: Synth, at: number, peak = 1): void {
  thud(s, at, 104, 0.28, peak);
  s.burst({ at: at + 0.004, dur: 0.26, type: 'lowpass', freq: 1500, to: 360, q: 0.6, attack: 0.004, peak: 1.5 * peak });
}

const notes = (s: Synth, list: readonly (readonly [name: string, at: number])[], ring: number, peak = 0.8) => list.forEach(([name, at]) => pluck(s, at, note(name), ring, peak));

/** Which side of the room a house is heard from: theirs is across the garden. */
const PAN: Record<Who, number> = { you: 0.12, foe: -0.12 };

/** The points a beat brings a house are heard as they get to its plate (`paidScene`); where nothing moves, and where a house has less, here. */
function points(before: CatsBoard, after: CatsBoard, at: number): Cue[] {
  return (['you', 'foe'] as const).flatMap((who) => {
    const more = after[who].score - before[who].score;
    return more > 0 ? !still() ? [] : [{ voice: who === 'you' ? 'points' : 'theirpoints', after: at, gain: Math.min(4, more - 3), pan: PAN[who] }] : more < 0 ? [{ voice: 'lost', after: at, pan: PAN[who] }] : [];
  });
}

function ofBeat({ beat, before, after, usual }: Moment<CatsBoard>): Cue[] {
  const { kind, side } = (beat ?? {}) as Partial<CatBeat>, cues: Cue[] = [], pan = side && PAN[side];
  if (kind === 'sick') cues.push({ voice: 'sick', pan }, { voice: 'splat', after: 0.72, pan });
  else if (kind === 'well') cues.push({ voice: 'well', pan });
  else if (kind === 'leaves' || kind === 'visits') cues.push({ voice: 'scurry', pan, gain: kind === 'visits' ? -3 : 0 });
  else if (usual.some((c) => c.voice === 'draw')) cues.push({ voice: 'draw' });
  if (kind !== 'sick' && kind !== 'counts' && kind !== 'falls' && !(kind === 'points' && (beat as CatBeat).gains)) cues.push(...points(before, after, (still() ? 0 : landsMs(beat as CatBeat | null, before.trick, roomNow()) / 1000) || 0.12));
  if (after.turn > before.turn && after.phase !== 'over') cues.push(...(after.turn === after.rounds ? [0, 0.5].map((s) => ({ voice: 'round', after: RINGS_MS / 1000 + s, pitch: -5 })) : [{ voice: 'round', after: RINGS_MS / 1000 }])); // the last one is struck twice, and lower. Rung in once the points of the one before are on their plates
  return cues; // a fight, a cat that comes down, and points that are counted out are said by the scene that shows them (scene.ts)
}

/** What is heard the moment a move is made. Your own cat has been heard by then, as the hand let go of it; one of theirs is heard when it jumps off the hedge (`overHedge`), or here where it comes under a blanket and nobody sees who. */
function ofMove({ step: { kind, by }, after, usual }: Moment<CatsBoard>): Cue[] | undefined {
  if (kind === 'place' && by === 'you') return [{ voice: 'drop', gain: -2, pan: PAN.you }]; // no cat was in the hand
  const seen = by === 'you' || !after.trick?.covered || !!after.trick.lead;
  return seen && (kind === 'lead' || kind === 'answer') ? usual.filter((cue) => cue.voice !== 'play') : undefined;
}

export default {
  voices: {
    // the hand
    over: voice(80, 'pointer', (s) => paw(s, 0, 1, 0.15)),
    lift: voice(210, 'lifted', (s) => {
      fur(s, 0, 0.12, 700, 1900, 0.8);
      chirrup(s, 0.02, s.between(0.13, 0.17), 430, 640, 0.75);
    }),
    aim: voice(200, 'press', (s) => bell(s, 0, s.vary(2350, 0.02), 1, 0.17)),
    drop: voice(170, 'lifted', (s) => {
      fur(s, 0, 0.09, 1500, 600, 0.7);
      paw(s, 0.012, 1, 0.5);
      paw(s, 0.05, 0.6, 0.5);
    }),
    back: voice(230, 'lifted', (s) => {
      fur(s, 0, 0.15, 1700, 700);
      paw(s, 0.13, 0.7);
    }),
    refuse: voice(260, 'drawn', (s) => {
      chirrup(s, 0, 0.1, 300, 250);
      chirrup(s, 0.12, 0.12, 262, 200, 0.9);
    }, 2),
    press: voice(90, 'press', (s) => {
      wood(s, 0, s.vary(540, 0.03), 0.8, 0.05);
      paw(s, 0, 0.5);
    }),
    perks: voice(330, 'lifted', (s) => { // some sit up, and ask: me?
      fur(s, 0, 0.1, 600, 1500, 0.6);
      chirrup(s, 0.05, 0.1, 470, 700, 0.8);
      chirrup(s, 0.19, 0.09, 590, 860, 0.55);
    }),
    // a cat goes somewhere and comes down
    play: voice(140, 'way', (s) => { // one of theirs lets go of the hedge; of yours the hand has said it (`drop`)
      fur(s, 0, 0.12, 620, 1900);
      paw(s, 0, 0.7, 0.4);
    }),
    pad: voice(110, 'way', (s) => {
      paw(s, 0);
      paw(s, 0.042, 0.65);
    }),
    thump: voice(140, 'played', (s) => { // onto the sill, twice in every trick: the most heard of all, so a light cat hardly is, and a heavy one is (`downScene`)
      wood(s, 0, 196, 0.55, 0.09);
      thud(s, 0, 140, 0.09, 0.4);
      paw(s, 0, 1, 0.8);
      paw(s, 0.034, 0.8, 0.8);
      s.tone({ type: 'sine', freq: 170, to: 95, at: 0, dur: 0.1, attack: 0.002, peak: 0.6 });
    }),
    couch: voice(460, 'works', (s) => {
      s.burst({ at: 0, dur: 0.16, type: 'lowpass', freq: 1000, to: 320, q: 0.6, attack: 0.006 });
      s.tone({ type: 'triangle', freq: 210, to: 120, at: 0, dur: 0.14, attack: 0.003, peak: 0.6 });
      for (const [i, f] of [s.vary(233, 0.05), s.vary(311, 0.05)].entries()) { // two springs that do not agree
        const wobble = s.ctx.createGain(), spring = s.osc('triangle', f, 0.03, 0.42, f * 0.93);
        wobble.gain.value = f * 0.045;
        s.osc('sine', s.vary(13, 0.1), 0.03, 0.42).connect(wobble).connect(spring.frequency);
        s.chain(spring, s.filter('bandpass', f * 3, 1.2), s.env(0.03 + 0.02 * i, 0.012, 0.42, 1.1));
      }
    }),
    sun: voice(1050, 'works', (s) => {
      wood(s, 0, 233, 0.4, 0.09);
      paw(s, 0, 1, 0.7);
      paw(s, 0.036, 0.8, 0.7);
      purrs(s, 0.2, 0.8, 0.8);
    }),
    munch: voice(620, 'works', (s) => {
      struck(s, { at: 0, f: s.vary(880, 0.03), ring: 0.2, peak: 0.3, dull: 1.2 });
      paw(s, 0, 0.6, 0.6);
      for (const [i, at] of [0.1, 0.27, 0.43].entries()) {
        s.grains({ at, span: 0.07, count: 9, dur: [0.004, 0.012], freq: [700, 2300], q: 1.4, db: [-12, -2 - 2 * i], accel: 1.3 });
        s.burst({ at, dur: 0.05, type: 'lowpass', freq: 620, q: 0.8, attack: 0.004, peak: 0.5 });
      }
    }),
    draw: voice(420, 'drawn', (s) => {
      creak(s, 0, 0.13, 210, 0.7);
      for (const at of [0.12, 0.19, 0.25, 0.31]) paw(s, at, 0.9, 0.3);
    }),
    scurry: voice(720, 'works', (s) => {
      for (let i = 0, at = 0; i < 9; i++, at += s.between(0.05, 0.075)) paw(s, at, 1 - i * 0.09, 0.9);
      fur(s, 0.42, 0.26, 900, 2400, 0.5);
    }, 2),
    whisk: voice(300, 'shown', (s) => {
      fur(s, 0, 0.21, 420, 2300);
      fur(s, 0.1, 0.12, 1900, 800, 0.4);
      chirrup(s, 0.12, 0.13, 390, 560, 0.3);
    }, 2),
    // a fight on the sill
    growl: voice(420, 'way', (s) => meow(s, 0, 0.4, [[0, 172], [0.35, 206], [1, 158]], { open: 0.1, rough: 0.8 })), // at somebody, before it
    crouch: voice(330, 'way', (s) => {
      chirrup(s, 0, 0.26, 180, 235, 0.9);
      claws(s, 0.08, 0.16, 0.25);
    }),
    swipe: voice(200, 'way', (s) => fur(s, 0, 0.13, 650, 2700)),
    slink: voice(520, 'way', (s) => {
      for (const [i, name] of (['E3', 'G3', 'Bb3'] as const).entries()) pluck(s, i * 0.15, note(name), 0.13, 0.6 + 0.2 * i);
      fur(s, 0.32, 0.16, 900, 2600, 0.6);
    }, 1),
    hit: voice(360, 'blow', (s) => {
      thud(s, 0, 128, 0.2);
      s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: s.vary(1050, 0.08), to: 480, q: 0.6, attack: 0.0008, peak: 1.5 });
      wood(s, 0, 206, 0.35, 0.16); // the sill
      claws(s, 0.004, 0.12, 0.6);
    }),
    flop: voice(400, 'blow', (s) => {
      flump(s, 0);
      wood(s, 0.004, 175, 0.5, 0.12);
    }),
    slam: voice(640, 'great', (s) => s.hall(0.5, 1400, -13, () => {
      thud(s, 0, 98, 0.34);
      s.burst({ at: 0, dur: 0.12, type: 'bandpass', freq: 950, to: 380, q: 0.6, attack: 0.0008, peak: 1.8 });
      wood(s, 0, 165, 0.9, 0.18); // the sill
      for (const [i, at] of [0.05, 0.1, 0.17, 0.26].entries()) struck(s, { at, f: s.between(1500, 2100), ring: 0.05, peak: 0.2 * 0.75 ** i, dull: 1.4 }); // the panes
    }), 2),
    hurt: voice(460, 'great', (s) => {
      flump(s, 0, 0.9);
      s.tone({ type: 'triangle', freq: 262, to: 185, at: 0.01, dur: 0.34, attack: 0.01, peak: 0.5 });
    }, 2),
    cracks: voice(240, 'light', (s) => { // the number on the collar of the one that is beaten
      struck(s, { at: 0, f: s.vary(1660, 0.03), ring: 0.05, peak: 0.6, dull: 1.6 });
      struck(s, { at: 0.026, f: s.vary(1180, 0.04), ring: 0.07, peak: 0.4, dull: 1.6 });
      s.grains({ at: 0.004, span: 0.1, count: 12, dur: [0.002, 0.007], freq: [1500, 4200], q: 1.6, db: [-16, -5] });
      wood(s, 0.02, 240, 0.3, 0.05);
    }),
    clink: voice(190, 'drawn', (s) => { // and it falls on the sill
      struck(s, { at: 0, f: s.vary(1420, 0.03), ring: 0.12, peak: 0.5, dull: 1.3 });
      wood(s, 0, 330, 0.4, 0.05);
    }),
    mew: voice(330, 'light', (s) => meow(s, 0, 0.3, [[0, 640], [0.35, 860], [1, 610]], { open: 0.4 })),
    yowl: voice(620, 'kills', (s) => meow(s, 0, 0.58, [[0, 430], [0.3, 760], [0.55, 700], [1, 330]], { open: 1, rough: 0.5 })),
    // what becomes of the houses
    tick: voice(170, 'works', (s) => { // one point goes onto the plate (`paidScene`), and the next a step higher
      pluck(s, 0, note('D5'), 0.13, 0.9);
      bell(s, 0, note('D7'), 0.22, 0.09);
      wood(s, 0, 420, 0.16, 0.03);
    }),
    points: voice(420, 'prize', (s) => {
      bell(s, 0, note('D7'), 0.7);
      bell(s, 0.075, note('A7'), 0.8, 0.3);
    }, 2),
    theirpoints: voice(420, 'prize', (s) => { // the other way
      bell(s, 0, note('D7'), 0.7);
      bell(s, 0.075, note('G6'), 0.9, 0.3);
    }, 2),
    // Many points at once: one string for each cat that brings some, higher from cat to cat (`countScene`), and then what they come to, together.
    count: voice(300, 'works', (s) => {
      paw(s, 0, 0.35, 0.3);
      pluck(s, 0.004, note('D4'), 0.24, 0.9);
      bell(s, 0.004, note('D6'), 0.34, 0.14);
    }),
    sum: voice(1100, 'prize', (s) => {
      for (const [i, name] of (['D4', 'A4', 'D5', 'F#5'] as const).entries()) pluck(s, i * 0.014, note(name), 0.5, 0.6);
      bell(s, 0.03, note('D7'), 0.7, 0.4);
      bell(s, 0.1, note('A7'), 0.5, 0.45);
      purrs(s, 0.16, 0.85, 0.4);
    }, 2),
    // The end of a match is a count (last-count.ts): a plate is set down on the sill, or has all it gets; and in the house that lost somebody turns the lamp off, two clicks of its switch, and the dark after it.
    stands: voice(160, 'works', (s) => {
      wood(s, 0, 262, 0.8, 0.09);
      struck(s, { at: 0.002, f: s.vary(1180, 0.02), ring: 0.16, peak: 0.34, dull: 1.3 });
    }),
    dark: voice(900, 'ends', (s) => s.hall(0.6, 900, -14, () => {
      knock(s, 0, 2100, 0.9);
      wood(s, 0.002, 392, 0.6, 0.05);
      knock(s, 0.06, 1500, 0.7);
      wood(s, 0.062, 294, 0.8, 0.07);
      thud(s, 0.066, 82, 0.4, 0.9);
      s.tone({ type: 'triangle', freq: 220, to: 104, at: 0.07, dur: 0.62, attack: 0.02, peak: 0.42 }); // what hummed runs down
    }), 1),
    lamp: voice(260, 'works', (s) => { // the last round: somebody pulls the cord of a lamp; the click is at 0, and the beads of the cord run back
      knock(s, 0, 2300, 0.9, 0.009);
      wood(s, 0.001, 494, 0.7, 0.06);
      knock(s, 0.045, 1500, 0.5, 0.01);
      s.grains({ at: 0.06, span: 0.14, count: 9, dur: [0.003, 0.007], freq: [2400, 4200], q: 3, db: [-22, -13], accel: 1.3 });
      s.tone({ type: 'triangle', freq: 196, at: 0.01, dur: 0.2, attack: 0.03, peak: 0.16 });
    }, 2),
    lost: voice(340, 'prize', (s) => notes(s, [['E4', 0], ['C4', 0.1]], 0.2), 1),
    sick: voice(820, 'works', (s) => {
      for (const [at, dur, f] of [[0, 0.17, 210], [0.25, 0.18, 225], [0.5, 0.24, 260]] as const) meow(s, at, dur, [[0, f], [0.5, f * 1.25], [1, f * 0.9]], { open: 0.55, rough: 1 });
    }, 2),
    splat: voice(240, 'works', (s) => {
      splash(s, 0, 0.2, 1300, 420, 1, 5);
      s.tone({ type: 'triangle', freq: 240, to: 120, at: 0, dur: 0.12, attack: 0.002, peak: 0.6 });
      struck(s, { at: 0.02, f: 830, ring: 0.18, peak: 0.16, dull: 1.3 });
    }, 2),
    // It does something in the other house, or has filled a bowl (`didScene`).
    did: voice(300, 'works', (s) => {
      chirrup(s, 0, 0.18, 380, 820);
      bell(s, 0.15, note('A6'), 0.7, 0.2);
    }, 2),
    well: voice(1300, 'works', (s) => {
      chirrup(s, 0, 0.2, 420, 610);
      purrs(s, 0.24, 1, 1);
    }, 1),
    // the match
    turn: voice(330, 'yours', (s) => {
      chirrup(s, 0, 0.21, 460, 780);
      bell(s, 0.16, 2350, 0.3, 0.16);
    }),
    // The couch does more for the cats of your hand than before, or less: one string for each, higher from cat to cat, or lower.
    better: voice(230, 'way', (s) => {
      pluck(s, 0, note('D5'), 0.17, 0.8);
      bell(s, 0, note('D7'), 0.16, 0.1);
    }),
    theirs: voice(300, 'theirs', (s) => s.through([s.filter('lowpass', 1200)], () => chirrup(s, 0, 0.24, 420, 330)), 2),
    round: voice(700, 'works', (s) => {
      struck(s, { at: 0, f: note('E6'), ring: 0.5, peak: 0.55, modes: [1, 1.5, 2.4, 3.6], dull: 1.1 });
      struck(s, { at: 0.13, f: note('E6'), ring: 0.42, peak: 0.4, modes: [1, 1.5, 2.4, 3.6], dull: 1.1 });
      knock(s, 0, 2400, 0.4);
    }, 1),
    deal: voice(520, 'drawn', (s) => {
      creak(s, 0, 0.34, 170, 0.9);
      fur(s, 0.12, 0.3, 700, 1700, 0.6);
    }, 1),
    begin: voice(1500, 'great', (s) => {
      wood(s, 0, 210, 0.6, 0.12); // the window goes up
      fur(s, 0.02, 0.5, 600, 1500, 0.35);
      notes(s, [['D3', 0.12], ['A3', 0.26], ['D4', 0.4], ['F#4', 0.54]], 0.42, 0.8);
      meow(s, 0.78, 0.42, [[0, 520], [0.35, 720], [1, 560]], { open: 0.6, peak: 0.5 });
    }, 1),
    end: voice(150, 'works', (s) => paw(s, 0, 1, 0.6), 2),
    // The last page, to its picture: each letter jumps 45 ms after the one before it and is down 0.36 s later; at 0.6 it says why.
    win: voice(2700, 'great', (s) => {
      for (const [i, name] of (['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'] as const).entries()) {
        fur(s, i * 0.045, 0.2, 700, 1900, 0.22);
        paw(s, 0.36 + i * 0.045, 0.45, 0.4);
        pluck(s, 0.36 + i * 0.045, note(name), 0.5, 0.6);
      }
      bell(s, 0.66, 2350, 0.5);
      for (const [f, at] of [[note('D5'), 0.8], [note('F#5'), 0.92], [note('A5'), 1.04]] as const) meow(s, at, 0.55, [[0, f * 0.86], [0.3, f], [0.7, f], [1, f * 0.8]], { open: 0.7, peak: 0.36 });
      purrs(s, 1.6, 0.95, 0.5);
    }, 1),
    loss: voice(2750, 'great', (s) => { // the last of them does not keep its feet: it leans, and lies at 1.48
      for (const [i, name] of (['D4', 'C4', 'Bb3', 'A3', 'G3', 'F3', 'D3'] as const).entries()) {
        fur(s, i * 0.045, 0.2, 600, 1400, 0.22);
        paw(s, 0.36 + i * 0.045, 0.5, 0.1);
        pluck(s, 0.36 + i * 0.045, note(name), 0.4, 0.55);
      }
      claws(s, 1.14, 0.3, 0.2);
      paw(s, 1.48, 1, 0.1);
      pluck(s, 1.48, note('D3'), 0.6, 0.6);
      meow(s, 1.68, 0.95, [[0, 470], [0.25, 540], [0.6, 430], [1, 270]], { open: 0.7, peak: 0.5, rough: 0.15 });
    }, 1),
  },
  rooms: {
    /** The room you live in: its air, somebody asleep, and what one hears of a house if one listens: a clock on another floor for a while, the pipes, a spoon in a cup. */
    house: {
      seconds: 41, tail: 3, level: -22, // two of these are heard at a time
      draw(s) {
        s.air({ type: 'lowpass', freq: 420, peak: 0.05, sways: { times: 3, by: 0.3, moves: 0.2 } });
        s.air({ type: 'bandpass', freq: 700, q: 0.7, peak: 0.02, sways: { times: 5, by: 0.4, moves: 0.2 } });
        s.from(0.55, () => s.through([s.filter('lowpass', 1500)], () => {
          for (let i = 0; i < 9; i++) wood(s, 12 + i * 1.02 + s.between(0, 0.02), i % 2 ? 610 : 700, 0.05 * Math.sin((Math.PI * (i + 1)) / 10), 0.05);
          for (const at of [26, 26.31, 26.58, 27.1]) struck(s, { at, f: s.vary(1370, 0.03), ring: 0.16, peak: 0.05, dull: 1.2 });
        }));
        s.from(0.8, () => s.through([s.filter('lowpass', 600)], () => { for (const [at, f] of [[34, 168], [34.5, 151], [35.4, 160]] as const) wood(s, at, f, 0.14, 0.2); }));
        s.from(-0.45, () => {
          for (const from of [4, 28.5]) for (let i = 0; i < 4; i++) purrs(s, from + i * 1.35, i % 2 ? 0.95 : 1.2, 0.1 * [0.6, 1, 1, 0.7][i], i % 2 === 0);
        });
        s.strew(2, (at) => s.from(s.between(-0.7, 0.7), () => creak(s, at, 0.3, 150, 0.05)));
      },
    },
    /** Through the open window, while it is light: leaves, small birds, a bee now and then. */
    garden: {
      seconds: 37, tail: 3, level: -21,
      draw(s) {
        s.from(-0.3, () => s.air({ type: 'bandpass', freq: 900, q: 0.5, peak: 0.03, sways: { times: 4, by: 0.45, moves: 0.3 } }));
        s.strew(8, (at) => s.from(s.between(-0.8, 0.3), () => {
          const f = s.between(2300, 3200), many = Math.floor(s.between(2, 5));
          for (let i = 0; i < many; i++) s.tone({ type: 'sine', freq: f * s.between(0.92, 1.1), to: f * s.between(0.86, 1.2), at: at + i * s.between(0.11, 0.17), dur: 0.08, attack: 0.014, peak: 0.055 });
        }));
        s.from(0.4, () => s.chain(s.osc('sawtooth', 184, 17, 3, 156), s.filter('lowpass', 1000), s.swell(17, 1.3, 0.2, 1.5, 0.02))); // the bee
        s.strew(3, (at) => s.from(s.between(-0.8, 0.8), () => s.grains({ at, span: 1.5, count: 36, dur: [0.01, 0.04], freq: [1900, 4800], q: 0.8, db: [-46, -35] })));
      },
    },
    /** The same garden when the lamps are lit: crickets on both sides, and one cat far away. */
    evening: {
      seconds: 39, tail: 3, level: -21,
      draw(s) {
        s.air({ type: 'lowpass', freq: 340, peak: 0.055, sways: { times: 2, by: 0.35, moves: 0.25 } });
        for (const [pan, f] of [[-0.7, 3700], [0.6, 4150]] as const) s.from(pan, () => s.strew(16, (at) => {
          for (let i = 0; i < 4; i++) s.tone({ type: 'sine', freq: f, at: at + i * 0.058, dur: 0.036, attack: 0.008, peak: 0.03 });
        }));
        s.strew(1, (at) => s.from(-0.6, () => s.through([s.filter('lowpass', 1100)], () => meow(s, at, 0.9, [[0, 470], [0.35, 610], [1, 380]], { open: 0.8, peak: 0.12 }))));
      },
    },
  },
  room(at) {
    if (at.page !== 'match' && at.page !== 'end') return ['garden'];
    const late = at.board.turn > at.board.rounds * 0.7;
    return ['house', late || at.page === 'end' ? 'evening' : 'garden'];
  },
  hears(m) {
    return m.is === 'beat' ? ofBeat(m) : ofMove(m);
  },
} satisfies Palette<CatsBoard>;

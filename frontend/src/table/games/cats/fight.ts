/**
 * How two cats on the sill settle a trick, moment by moment: whoever is led stalks towards the middle while somebody chooses
 * who comes to meet it (`stalks`), and as that one comes both are there, larger (`nears`); they glare; the better one crouches
 * and wiggles, goes at the other, and at the contact both stand still for a blink; then the other flies the way it was hit, as
 * far as it was beaten by, and the winner walks back. Each kind of cat has a way of its own. Plain numbers, so that the picture,
 * the bits that fly and the sound all fall on the same moment.
 */
import type { CatsBoard, Breed, Trick } from './types';

/** All times below are of a fight this long; it is played in the time its beat has. */
const PLAN = 1365;
/** Before that they glare, hardly. */
const GLARE = 90;
/** So much longer they look at each other: where the two are as good as even, and nobody can know it at a glance; and where one of them is so much better, and takes its time over it. */
export const looksMs = (margin: number): number => (Math.abs(margin) <= 1 ? 230 : Math.abs(margin) >= 8 ? 200 : 0);
/** How much of its pace a beat takes for so much of the plan, theirs a little slower: what `lasts` of the fight is (beats.ts). */
export const lastsOf = (theirs: boolean, margin: number): number => ((GLARE + looksMs(margin) + PLAN) / 1000) * (theirs ? 2.28 : 1.7);
/** How long who is sat on lies flat under a large cat, legs to both sides. */
const FLAT = [560, 1080] as const;
/** How long a hit is held. */
const HELD = 70;

export interface Bout {
  ms: number;
  /** When they have glared enough. */
  met: number;
  /** When each hit lands; the last is the one that decides. */
  hits: number[];
  hold: number;
  /** From when until when who is hit lies under the other one, as flat as it goes. */
  flat?: [from: number, until: number];
  best: Keyframe[];
  lost: Keyframe[];
  /** Where the two stand at its end, from their places in the ring and in its measure, if one of them takes the other home (`takes`). */
  ends?: { best: number; lost: number };
  /** In the ring and back to where they sat, for one who has so far to go there, to the right; over `best` and `lost`, by properties of their own. */
  home: (x: number) => Keyframe[];
}

const HITS: Record<Breed, number[]> = { sleek: [410], fluffy: [560], scrappy: [370, 520, 690], sneaky: [640] };

/** How hard it is hit, 0 to 1: by how much it was beaten, and hardest in the last round. */
export function hardOf(trick: Trick, board: Pick<CatsBoard, 'turn' | 'rounds'>): number {
  const by = trick.number == null || trick.answer_number == null ? 4 : Math.abs(trick.number - trick.answer_number);
  const hard = trick.why === 'power' ? 0.75 : trick.why === 'tie' ? 0.12 : Math.min(1, 0.14 + 0.13 * by);
  return board.turn >= board.rounds ? Math.min(1, hard * 0.7 + 0.4) : hard;
}

/** `away`: from the winner to the other in the ring, in pixels, to the left below 0. `px`: pixels to one of the desk's drawing. `wide`: how wide a cat is. `grow`: how much larger all this is seen there, so that they jump less high. `takes`: how far the mouth of the winner is before its feet, if it takes the other home: then nobody walks back, it goes up to the other and has it by the scruff. */
export function boutOf(breed: Breed, away: number, hard: number, beatMs: number, px: number, wide = 142 * px, grow = 1, takes?: number, margin = 4): Bout {
  const looks = looksMs(margin), even = Math.abs(margin) <= 1, glare = GLARE + looks, WHOLE = glare + PLAN, HOLD = HELD + (hard > 0.6 ? 28 : 0);
  const d = Math.sign(away) || 1, far = (20 + 54 * hard) * px, turn = 8 + 16 * hard;
  const k = (at: number, transform: string, more: Keyframe = {}): Keyframe => ({ offset: (at + glare) / WHOLE, transform, ...more });
  const high = px / grow ** 1.25;
  /** The winner: so much of the way to the other, so high over the sill. */
  const w = (part: number, up = 0, more = '') => `translate(${(away * part).toFixed(1)}px, ${(-up * high).toFixed(1)}px) ${more}`;
  /** The other: so far the way it is hit. */
  const o = (x: number, up = 0, more = '') => `translate(${(d * x).toFixed(1)}px, ${(-up).toFixed(1)}px) ${more}`;
  const strikes = { easing: 'cubic-bezier(.6,0,.9,.5)' }, eases = { easing: 'cubic-bezier(.2,.7,.3,1)' }, falls = { easing: 'cubic-bezier(.5,0,.9,.6)' };
  /** How far the other lies from its place when it is all over; and so much of the way to it the winner stands then. */
  const lies = far * { sleek: 1.15, fluffy: 0, scrappy: 0.7, sneaky: 0.63 }[breed], beside = takes === undefined ? 0 : 1 + (lies - takes) / Math.abs(away);
  /** The end of it for who is taken: it sits where it fell, and is lifted. */
  const lifted = (at: number): Keyframe[] => [k(Math.min(at, PLAN - 160), o(lies, 0, 'scale(1.05, .9)'), { easing: 'ease-in-out' }), k(PLAN - 130, o(lies, 0, 'scale(1.08, .82)'), { easing: 'ease-out' }), k(PLAN, o(lies, 16 * high, 'scale(.93, 1.12)'))];
  const back = (from: string, at: number): Keyframe[] => (takes !== undefined ? [
    k(at, from, { easing: 'ease-in' }), k(at + 70, `${from} scale(1.06, .88)`, { easing: 'ease-out' }), k(1130, w(beside, 14, 'scale(.98, 1.03)'), { easing: 'ease-in' }), k(1200, w(beside, 0, 'scale(1.08, .88)'), { easing: 'ease-out' }), k(PLAN - 90, w(beside, 0, `rotate(${d * 9}deg) scale(1.04, .94)`)), k(PLAN, w(beside, 4, `rotate(${d * 2}deg)`)),
  ] : [
    k(at, from, { easing: 'ease-in' }), k(at + 70, `${from} scale(1.08, .86)`, { easing: 'ease-out' }), k(1130, w(0.3, 40, 'scale(.97, 1.05)'), { easing: 'ease-in' }), k(1240, w(0, 0, 'scale(1.12, .82)'), { easing: 'ease-out' }), k(PLAN, 'none'),
  ]);
  const [last] = HITS[breed].slice(-1), held = last + HOLD;
  /** Hit, held, thrown, down, up again. */
  const thrown = (hit: string, much = 1): Keyframe[] => [
    k(last, hit), k(held, hit, eases),
    k(held + 130, o(far * 0.9 * much, far * 0.5 * much, `rotate(${d * turn}deg)`), falls),
    k(held + 260, o(far * 1.15 * much, 0, `rotate(${d * 3}deg) scale(1.24, .68)`), eases),
    k(held + 380, o(far * 1.15 * much, 0, 'scale(.97, 1.04)')),
    ...(takes !== undefined ? lifted(held + 480) : [k(held + 480, o(far * 1.15 * much, 0, 'scale(1.05, .9)'), { easing: 'ease-in-out' }), k(PLAN, 'scale(1.03, .92)')]),
  ];
  const crouch = (at: number, deep = 0.74): Keyframe[] => [
    k(0, 'none', { easing: 'ease-out' }), k(at * 0.55, w(-0.07, 0, `scale(1.12, ${deep})`)),
    k(at * 0.7, w(-0.075, 0, `rotate(-2.5deg) scale(1.13, ${deep})`)), k(at * 0.85, w(-0.075, 0, `rotate(2.5deg) scale(1.13, ${deep})`)), k(at, w(-0.085, 0, `scale(1.16, ${deep - 0.04})`), strikes),
  ];
  const way: { best: Keyframe[]; lost: Keyframe[] } = {
    sleek: () => {
      const near = Math.max(0.3, Math.min(0.74, 1 - (0.84 * wide) / Math.abs(away))), hit = w(near, 44, `rotate(${d * 16}deg) scale(1.12, .94)`);
      return {
        best: [...crouch(300), k(last, hit), k(held, hit, eases), k(620, w(near * 0.84, 0, 'scale(1.1, .84)')), k(710, w(near * 0.8)), ...back(w(near * 0.8), 960)],
        lost: [k(0, 'none'), k(280, o(4 * px, 0, 'scale(.97, 1.05)')), k(last - 1, o(4 * px, 0, 'scale(.97, 1.05)')), ...thrown(o(10 * px, 0, `rotate(${d * 8}deg) scale(.82, 1.06)`))],
      };
    },
    fluffy: () => {
      const hit = w(0.98, 26, 'scale(1.3, .68)'), under = (n: number) => `scale(${(1.16 - 0.16 * n + 0.08 * hard).toFixed(3)}, ${n})`;
      return { // it sits on the other one, once and again; under it that one is another picture, `flat`, until it jumps off
        best: [...crouch(230, 0.7).slice(0, -1), k(230, w(-0.06, 0, 'scale(1.18, .68)'), { easing: 'cubic-bezier(.1,.6,.5,1)' }), k(420, w(0.86, 176, 'scale(.95, 1.12)')), k(470, w(0.93, 184, 'scale(1.06, 1)'), strikes),
          k(last, hit), k(held, hit, eases), k(730, w(0.98, 60 + 30 * hard, 'scale(.95, 1.1)'), falls), k(840, w(0.98, 34, 'scale(1.16, .84)'), eases), k(920, w(0.98, 40)), ...back(w(0.98, 40), 980)],
        lost: [k(0, 'none'), k(430, 'scale(.96, 1.06)'), k(last - 1, 'scale(.96, 1.06)'), k(last, under(0.78)), k(held, under(0.78), eases), k(730, under(1.12), falls), k(840, under(0.84), eases), k(920, under(1)), k(1079, under(1)), k(1080, 'scale(1.2, .5)', eases), k(1140, 'scale(.86, 1.2)'), ...(takes !== undefined ? lifted(1200) : [k(1215, 'scale(1.1, .88)'), k(PLAN, 'scale(1.03, .92)')])],
      };
    },
    scrappy: () => {
      const mill = (x: number, sign: number): Keyframe[] => [330, 400, 460, 530, 590, 650].map((at, i) => k(at, `translate(${(x + (i % 2 ? 14 : -14) * px * sign).toFixed(1)}px, ${(-(i % 3) * 16 * px).toFixed(1)}px) rotate(${(i % 2 ? 22 : -22) * sign}deg) scale(.92)`));
      const mid = o(-Math.abs(away) * 0.42);
      return {
        best: [...crouch(180), ...mill(away * 0.5, 1), k(last, w(0.56, 10, `rotate(${d * 18}deg) scale(1.12, .92)`)), k(held, w(0.56, 10, `rotate(${d * 18}deg) scale(1.12, .92)`), eases), k(890, w(0.5)), ...back(w(0.5), 980)],
        lost: [k(0, 'none'), k(180, o(3 * px, 0, 'scale(1.06, .86)'), strikes), ...mill(-d * Math.abs(away) * 0.42, -1), k(last, `${mid} rotate(${d * 14}deg) scale(.84, 1.06)`), k(held, `${mid} rotate(${d * 14}deg) scale(.84, 1.06)`, eases),
          k(held + 170, o(-Math.abs(away) * 0.12, far * 0.7 + 30 * px, `rotate(${d * turn * 1.4}deg)`), falls), k(held + 300, o(far * 0.7, 0, 'scale(1.26, .66)'), eases), k(held + 400, o(far * 0.7, 0, 'scale(.97, 1.04)')), ...(takes !== undefined ? lifted(held + 480) : [k(PLAN, 'scale(1.03, .92)')])],
      };
    },
    sneaky: () => {
      const hit = w(0.97, 46, 'scale(1.2, .84)');
      return {
        best: [k(0, 'none', { opacity: 1, easing: 'ease-in' }), k(150, 'scale(1.16, .3)', { opacity: 1 }), k(230, w(0.08, -30, 'scale(1, .08)'), { opacity: 0, easing: 'step-end' }), k(500, w(1.02, 128, 'scale(.8)'), { opacity: 0, easing: 'ease-out' }), k(550, w(1.0, 156, 'scale(1.06, 1.02)'), { opacity: 1, ...strikes }),
          k(last, hit, { opacity: 1 }), k(held, hit, { opacity: 1, ...eases }), k(830, w(0.94, 20, 'scale(1.05, .95)'), { opacity: 1 }), ...back(w(0.94, 20), 980)],
        lost: [k(0, 'none'), k(230, 'none'), k(300, 'rotate(-5deg)'), k(370, 'rotate(-5deg)'), k(450, 'rotate(5deg)'), k(540, 'rotate(5deg)'), k(last - 1, 'scale(.98, 1.03)'), ...thrown(o(4 * px, 0, 'scale(1.24, .58)'), 0.63 / 1.15)],
      };
    },
  }[breed]();
  /** Down on its paws, then up, as large as it can make itself. */
  const z = beatMs / WHOLE;
  const glares: Keyframe[] = [{ offset: 0, transform: 'scale(1.09, .88)', easing: 'cubic-bezier(.2,.8,.3,1)' }, { offset: (0.6 * GLARE) / WHOLE, transform: 'scale(1.04, 1.09)' }];
  /** Longer than a moment: two that are even go nose to nose, and neither gives; else the better one gets down and wiggles, and the other one shrinks. */
  const looked = (best: boolean): Keyframe[] => (!looks ? [] : even
    ? [0.4, 0.65, 0.88].map((part, i) => ({ offset: (GLARE + looks * part) / WHOLE, transform: `${best ? w(0.05, 0) : o(-0.05 * Math.abs(away), 0)} scale(1.02, ${[1.12, 1.08, 1.13][i]}) rotate(${(best ? d : -d) * [3, 1.5, 3.5][i]}deg)` }))
    : [0.35, 0.55, 0.75, 0.95].map((part, i) => ({ offset: (GLARE + looks * part) / WHOLE, transform: best ? `${w(-0.05, 0)} rotate(${i % 2 ? 2.6 : -2.6}deg) scale(1.12, .8)` : `${o(3 * px * i, 0)} scale(${1 - 0.02 * i}, ${(1.02 - 0.05 * i).toFixed(2)})` })));
  const home = (x: number): Keyframe[] => {
    const there = nearAt(x, grow), sat = nearAt(0, 1);
    if (takes !== undefined) return [{ offset: 0, ...there }, { offset: 1, ...there }];
    return [{ offset: 0, ...there }, { offset: (1075 + glare) / WHOLE, ...there, easing: 'cubic-bezier(.4,0,.4,1)' }, { offset: (1290 + glare) / WHOLE, ...sat }, { offset: 1, ...sat }];
  };
  return { ms: beatMs, met: glare * z, hits: HITS[breed].map((at) => (at + glare) * z), hold: HOLD * z, flat: breed === 'fluffy' ? [(FLAT[0] + glare) * z, (FLAT[1] + glare) * z] : undefined, best: [...glares, ...looked(true), ...way.best], lost: [...glares, ...looked(false), ...way.lost], home, ends: takes === undefined ? undefined : { best: away * beside, lost: d * lies } };
}

/** So far from where it sits, and so large there. */
export const nearAt = (x: number, grow: number) => ({ translate: `${x.toFixed(1)}px 0px`, scale: grow.toFixed(3) });

/** From where it would come down to the middle while it is still in the air, from `since` of its flight on; it is there a little before the flight is over. */
export const arrives = (x: number, grow: number, since: number): Keyframe[] => [{ offset: 0, ...nearAt(0, 1) }, { offset: since, ...nearAt(0, 1), easing: 'cubic-bezier(.4,0,.5,1)' }, { offset: 0.86, ...nearAt(x, grow) }, { offset: 1, ...nearAt(x, grow) }];

/** Low over the ground, a paw at a time, each step shorter than the one before it: so far towards the other, and larger the nearer it is. */
export function stalks(x: number, grow: number): { goes: Keyframe[]; low: Keyframe[] } {
  const at = [0, 0.34, 0.6, 0.8, 0.93, 1], n = at.length - 1;
  return {
    goes: at.map((part, i) => ({ offset: i / n, ...nearAt(x * part, 1 + (grow - 1) * part), easing: 'cubic-bezier(.5,0,.3,1)' })),
    low: at.flatMap((_, i) => (i < n ? [{ offset: i / n, transform: 'scale(1.03, .95)' }, { offset: (i + 0.45) / n, transform: `scale(1.08, .87) rotate(${i % 2 ? 1.2 : -1.2}deg)` }] : [{ offset: 1, transform: 'none' }])),
  };
}

/** The rest of the way as the other one comes, from wherever it is by then; it lands and they are there. `walks`: it sat until now. */
export function nears(from: { translate: string; scale: string }, x: number, grow: number, walks: boolean, px: number): { goes: Keyframe[]; steps: Keyframe[] } {
  const hop = (offset: number, turn: number): Keyframe => ({ offset, transform: `translateY(${-9 * px}px) rotate(${turn}deg)` });
  return {
    goes: [{ offset: 0, ...from }, { offset: 0.2, ...from, easing: 'cubic-bezier(.4,0,.3,1)' }, { offset: 1, ...nearAt(x, grow) }],
    steps: walks ? [{ offset: 0, transform: 'none' }, { offset: 0.2, transform: 'scale(1.05, .92)' }, hop(0.4, -2), { offset: 0.6, transform: 'scale(1.03, .96)' }, hop(0.8, 2), { offset: 1, transform: 'scale(1.09, .88)' }]
      : [{ offset: 0, transform: 'none' }, { offset: 0.25, transform: 'scale(1.1, .82)' }, { offset: 0.7, transform: 'scale(1.1, .82)' }, { offset: 1, transform: 'scale(1.09, .88)' }],
  };
}

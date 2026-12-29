/** How the paper creatures move: each kind of blow with its wind-up, its contact and its way back, and how whoever is hit gives way. */
import type { Motion } from './blows';

type Pose = (x: number, y: number, turn?: number, wide?: number, tall?: number) => string;
const pose: Pose = (x, y, turn = 0, wide = 1, tall = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${wide.toFixed(3)}, ${tall.toFixed(3)})`;
const REST = pose(0, 0);

/** One of the vast in front: so wide and so tall, in px. */
export interface Heavy {
  w: number;
  h: number;
}
/** So large a one neither jumps nor tips over: it leans from its foot, slowly. */
const rooted = ({ w, h }: Heavy): Pose => (x, y, turn = 0, wide = 1, tall = 1) => {
  const most = (Math.asin(Math.min(1, (h * 0.09) / (w * 0.5))) * 180) / Math.PI;
  return pose(x, -Math.min(-y * 0.3, h * 0.04), Math.max(-most, Math.min(most, turn * 0.7)), wide, tall);
};
const poseOf = (heavy?: Heavy): Pose => (heavy ? rooted(heavy) : pose);

interface Swing {
  wind: string;
  /** Between the wind-up and the contact: at which share of that way, how, and how much of it is seen. */
  way?: readonly (readonly [number, string, number?])[];
  hit: string;
}

/** `dx`, `dy`: the way to whoever is struck; `h`: how tall the one that strikes is; `d`: 1 when it goes to the right. */
function swingOf(motion: Motion, dx: number, dy: number, h: number, d: number, pose: Pose): Swing {
  switch (motion) {
    case 'charge': return { wind: pose(-d * h * 0.17, 0, -9 * d, 1.03, 0.95), hit: pose(dx * 0.56, dy * 0.6, 10 * d, 1.05, 0.98) };
    case 'pounce': return { wind: pose(-d * h * 0.08, h * 0.03, -2 * d, 1.12, 0.8), way: [[0.5, pose(dx * 0.4, dy * 0.4 - h * 0.44, -13 * d, 0.97, 1.05)]], hit: pose(dx * 0.66, dy * 0.7, 15 * d, 1.05, 0.95) };
    case 'rear': return { wind: pose(-d * h * 0.1, -h * 0.04, -15 * d, 1.09, 1.09), hit: pose(dx * 0.2, 0, 13 * d, 1.08, 1.02) };
    case 'swing': return { wind: pose(-d * h * 0.07, 0, -18 * d, 1.02, 1), hit: pose(dx * 0.28, dy * 0.2, 19 * d, 1.05, 1) };
    case 'spin': return { wind: pose(-d * h * 0.05, 0, 0, 1.08, 0.94), way: [[0.35, pose(dx * 0.05, -h * 0.07, 0, 0.08, 1.05)], [0.68, pose(dx * 0.09, -h * 0.09, 0, -1, 1.05)], [0.86, pose(dx * 0.12, -h * 0.06, 0, 0.1, 1.03)]], hit: pose(dx * 0.15, 0, 7 * d, 1.08, 0.98) };
    case 'dive': return { wind: pose(-d * h * 0.03, h * 0.03, 3 * d, 1.09, 0.85), way: [[0.45, pose(dx * 0.1, -h * 0.68, -14 * d, 0.98, 1.05)]], hit: pose(dx * 0.64, dy * 0.7 - h * 0.04, 22 * d, 1.03, 1) };
    case 'sneak': return { wind: pose(-d * h * 0.06, 0, -6 * d, 0.92, 1.03), way: [[0.35, pose(dx * 0.2, 0, 0, 0.9, 1), 0], [0.6, pose(dx * 0.7, dy * 0.8, -8 * d, 0.95, 1), 0]], hit: pose(dx * 0.74, dy * 0.8, 9 * d, 1.05, 0.98) };
    case 'hop': return { wind: pose(0, h * 0.03, 0, 1.13, 0.82), way: [[0.5, pose(dx * 0.12, -h * 0.34, -10 * d, 0.95, 1.07)]], hit: pose(dx * 0.22, 0, 5 * d, 1.13, 0.86) };
    case 'shake': return { wind: pose(0, h * 0.02, 0, 1.07, 0.93), way: [0.2, 0.4, 0.6, 0.8].map((at, i) => [at, pose((i % 2 ? h : -h) * 0.05, 0, i % 2 ? 6 : -6)] as const), hit: pose(d * h * 0.06, 0, 8 * d, 1.05, 1.02) };
    case 'stretch': return { wind: pose(-d * h * 0.07, 0, -3 * d, 1.17, 0.8), hit: pose(dx * 0.14, 0, 8 * d, 0.98, 1.24) };
    default: return { wind: pose(-d * h * 0.12, 0, -15 * d, 0.98, 1.02), hit: pose(dx * 0.18, -h * 0.02, 15 * d, 1.07, 1.03) };
  }
}

/** From the least blow (0) to the greatest (1). */
export const force = (damage: number) => Math.min(1, Math.max(0, (damage - 1) / 6));
/** For so long the two that touch stand still, in ms. */
export const held = (f: number) => 50 + 40 * f;
const BACK = 300;

/** The whole blow of the one that strikes. It `lands` after so many ms, and stands there a moment. */
export function strikes(motion: Motion, dx: number, dy: number, h: number, d: number, lands: number, f: number, heavy?: Heavy): { frames: Keyframe[]; ms: number } {
  const { wind, way = [], hit } = swingOf(motion, dx, dy, h, d, poseOf(heavy));
  const ms = lands + held(f) + BACK;
  const drawn = Math.min(190, Math.max(100, lands * 0.44)), goes = drawn + lands * 0.1;
  const at = (t: number, transform: string, easing = 'linear', opacity = 1): Keyframe => ({ transform, easing, opacity, offset: Math.min(1, t / ms) });
  return { ms, frames: [
    at(0, REST, 'cubic-bezier(.2,.7,.4,1)'), at(drawn, wind), at(goes, wind, 'cubic-bezier(.55,0,.85,.55)'),
    ...way.map(([share, how, seen]) => at(goes + (lands - goes) * share, how, 'ease-in', seen)),
    at(lands, hit), at(lands + held(f), hit, 'cubic-bezier(.25,.8,.35,1)'), at(ms, REST),
  ] };
}

/** It has just struck and will again after `next` ms: a step back, and in once more. */
export function strikesAgain(motion: Motion, dx: number, dy: number, h: number, d: number, next: number, f: number, heavy?: Heavy): { frames: Keyframe[]; ms: number } {
  const { hit } = swingOf(motion, dx, dy, h, d, poseOf(heavy));
  const ms = next + held(f) + BACK;
  const at = (t: number, transform: string, easing = 'linear'): Keyframe => ({ transform, easing, offset: Math.min(1, t / ms) });
  return { ms, frames: [
    at(0, hit), at(held(f), hit, 'cubic-bezier(.2,.7,.4,1)'), at(next * 0.62, poseOf(heavy)(dx * 0.12, 0, -10 * d, 0.98, 1.02), 'cubic-bezier(.6,0,.9,.6)'), at(next, hit), at(next + held(f), hit, 'cubic-bezier(.25,.8,.35,1)'), at(ms, REST),
  ] };
}

/** How whoever is hit lies in the air. */
export const thrown = (d: number, h: number, f: number, heavy?: Heavy) => poseOf(heavy)(d * h * (0.05 + 0.13 * f), -h * 0.02 * f, d * (4 + 10 * f), 1 - 0.05 * f, 1 - 0.03 * f);

/** Whoever is hit is thrown back the way the blow goes, and comes back; or stays there, if it was the last. All of it is white for a blink, but one of the vast only from a hard
 * blow: a small one is felt where it goes in (`dents`). */
export function givesWay(d: number, h: number, f: number, stays: boolean, heavy?: Heavy): { frames: Keyframe[]; ms: number } {
  const away = thrown(d, h, f, heavy), stand = 40 + held(f), ms = stand + 330;
  const at = (t: number, transform: string, filter: string, easing = 'linear'): Keyframe => ({ transform, filter, easing, offset: t / ms });
  const bright = heavy && !stays ? 0.25 + f : 1, [white, plain] = [`brightness(${(1 + 1.6 * Math.min(1, bright)).toFixed(2)}) saturate(${(1 - 0.7 * Math.min(1, bright)).toFixed(2)})`, 'brightness(1) saturate(1)'];
  if (stays) return { ms, frames: [at(0, REST, white), at(40, away, white), at(stand, away, white), at(stand + 40, away, plain), at(ms, away, 'brightness(.8) saturate(.7)')] };
  return { ms, frames: [at(0, REST, white), at(40, away, white), at(stand, away, white, 'cubic-bezier(.3,0,.4,1)'), at(stand + 40, away, plain, 'cubic-bezier(.3,0,.4,1)'), at(stand + 180, pose(-d * h * 0.02, 0, -d * 2 * (1 + f), 1.02, 0.99), plain, 'ease-in-out'), at(ms, REST, plain)] };
}
/** The paper gives where it is struck: pressed in the way the blow goes, white-hot, and it springs back past its place twice. `by`: how far, in px. */
export function dents(d: number, by: number, f: number): { frames: Keyframe[]; ms: number } {
  const stand = 46 + held(f), ms = stand + 330;
  const at = (t: number, x: number, scale: number, light: number, easing = 'ease-in-out'): Keyframe => ({ transform: `translate(${(d * by * x).toFixed(1)}px, ${(by * x * 0.22).toFixed(1)}px) scale(${scale})`, filter: `brightness(${light})`, easing, offset: t / ms });
  return { ms, frames: [at(0, 0, 1, 1.9, 'ease-out'), at(46, 1, 0.93, 1.9), at(stand, 1, 0.93, 1.6), at(stand + 90, -0.42, 1.05, 1.1), at(stand + 180, 0.2, 0.99, 1), at(stand + 262, -0.08, 1.01, 1), at(ms, 0, 1, 1)] };
}

/** Folded flat on the cloth, a figure stands up out of its card, as in a book. */
export const STANDS_UP: Keyframe[] = [
  { transform: 'perspective(1100px) rotateX(88deg)', opacity: 0, easing: 'cubic-bezier(.3,.4,.4,1)' },
  { opacity: 1, offset: 0.06 }, // until then only its card lies there
  { transform: 'perspective(1100px) rotateX(-16deg) scaleY(1.05)', offset: 0.48, easing: 'ease-in-out' },
  { transform: 'perspective(1100px) rotateX(6deg)', offset: 0.75, easing: 'ease-in-out' },
  { transform: 'perspective(1100px) rotateX(0deg)' },
];

/** It takes a bite, swallows, and is content. */
export const EATS = (d: number): Keyframe[] => [
  { transform: REST, easing: 'ease-out' }, { transform: pose(0, 0, 5 * d, 1.03, 0.97), offset: 0.22 }, { transform: pose(0, 0, 5 * d, 1.03, 0.97), offset: 0.46, easing: 'ease-in' },
  { transform: pose(0, 0, -3 * d, 0.93, 1.08), offset: 0.62, easing: 'ease-out' }, { transform: pose(0, 0, 1 * d, 1.06, 0.94), offset: 0.8, easing: 'ease-in-out' }, { transform: REST },
];

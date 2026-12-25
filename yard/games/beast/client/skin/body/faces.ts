// Which face the Beast makes (2026-12-24, asked for so): he grins; his mouth is wide open as he frightens somebody or
// shouts, a round oh as something bursts or comes in, clenched as he is hit, and small while less than a quarter of his
// health is left. Now and then he blinks, and after a door that paid much he winks into the camera, once. His eyes are on
// whom he aims at, and in the camera as he talks to the crowd.
//
// Plain numbers, no three: bones.ts puts them on his features. The names are those of the faces in his file (`faces`).

import type { MotionName } from "../motions.ts";

export const MOUTHS = ["grin", "open", "oh", "clenched", "small"] as const;
export type Mouth = (typeof MOUTHS)[number];
/** The names a file gives its faces. */
export const FACES = [...MOUTHS, "line", "wink", "blink"] as const;

/** How much of each he makes: the mouths come to 1. `aside` and `up`: how far his eyes are turned in his head, radians, to the picture's right and up. */
export type Face = Record<Mouth, number> & { wink: number; blink: number; aside: number; up: number };
export const faceAs = (mouth: Mouth): Face => ({ grin: 0, open: 0, oh: 0, clenched: 0, small: 0, [mouth]: 1, wink: 0, blink: 0, aside: 0, up: 0 });

const clamp = (v: number, low = 0, high = 1): number => Math.min(high, Math.max(low, v));
const ease = (v: number): number => { const u = clamp(v); return u * u * (3 - 2 * u); };

/**
 * What his lips do for a face. His "oh" is a pair of lips of its own, a thin ring that waits behind his mouth, so whatever
 * mouth he makes shuts to a line first, and the ring opens out of that line; back the same way. `others`: how much is left
 * of what the other mouths have him do; `line`: how far it is shut; `ring`: how far the ring is open, null while it waits.
 * Regression (seen, 2026-12-24): the one went over into the other in between, so he had two mouths
 * side by side and his teeth on his moustache.
 */
export type Lips = { readonly others: number; readonly line: number; readonly ring: number | null };
export function lipsOf({ oh }: Pick<Face, "oh">): Lips {
  if (oh <= 0.5) return { others: oh >= 1 ? 0 : (1 - 2 * oh) / (1 - oh), line: 2 * oh, ring: null };
  const ring = ease(2 * oh - 1);
  // His own lips are well behind it before one can look in.
  return { others: 0, line: clamp(1 - 2.4 * ring), ring };
}

/** What he does at a moment, as his face goes by it. */
export type Does = {
  /** The stage's clock, seconds; 0 on a page that is held, where his face is there at once. */
  readonly time: number;
  /** The motion he plays and how far through it he is, 0 to 1, its blow in the middle; null while he only stands there. */
  readonly motion: MotionName | null;
  readonly at: number;
  /** How far the motion has his mouth open and his eyes, 0 shut, 1 as they are. */
  readonly jaw: number;
  readonly eyes: number;
  /** How far a blow on him has him out of his stance, how afraid he is, and how far he says no, each 0 to 1. */
  readonly hit: number;
  readonly fear: number;
  readonly no: number;
  /** He keeps his eyes on what stands still for it. */
  readonly stares: boolean;
  /** Since when something has burst or come in that he starts at, in seconds, or null; and since when he winks. */
  readonly startled: number | null;
  readonly winks: number | null;
};

/** How long he keeps the face of a blow after it, an oh and a wink, in seconds. */
export const HOLDS = { clenched: 0.42, oh: 0.62, wink: 0.62 } as const;
/** How fast one mouth goes over into another, in seconds: a mouth flies open and comes back slowly. His round one is two steps, so it takes a little longer. */
const TURNS = { fast: 0.035, slow: 0.085, oh: 0.05 } as const;
/** From where on a jaw that opens is an open mouth and no longer his grin, and where it is wide. */
const OPENS = { from: 0.28, wide: 0.72 } as const;
/** A gap in the clock longer than this, seconds: he is found with the face he is to have. */
const GAP = 0.25;

/** The motions whose own words are not an open mouth: as he winds up, as the blow lands and after it. */
const OF: Readonly<Partial<Record<MotionName, readonly [wind: Mouth | null, blow: Mouth | null, after: Mouth | null]>>> = {
  // Down behind his arm, his teeth together.
  duck: ["oh", "clenched", "clenched"],
  // His shoulder at the door, or all that steel over his head.
  slam: ["clenched", null, null],
  bars: ["clenched", null, null],
  // It goes off in his own hands.
  pop: ["clenched", "oh", null],
  hush: ["oh", "oh", "oh"],
  // That was close.
  wipes: ["oh", "oh", "grin"],
  falls: ["oh", "clenched", "small"],
  // No grin at that door, nor as he goes from it.
  walksOff: ["small", "small", "small"],
  // Who locked this?
  sits: ["oh", "oh", "oh"],
};
/** How round his mouth is for that: a small one. */
const WHO_LOCKED = 0.8;
/** The mouth he is to make, for as much as that is one: what a blow, a fright and his fear say goes before what he does. */
export function mouthOf(does: Does, hitFor: number | null): Readonly<Record<Mouth, number>> {
  const { motion, at, jaw, fear, no, startled, time } = does, out = { grin: 0, open: 0, oh: 0, clenched: 0, small: 0 };
  if (hitFor !== null && hitFor < HOLDS.clenched && motion !== "falls") return { ...out, clenched: 1 };
  if (startled !== null && time - startled >= 0 && time - startled < HOLDS.oh && motion === null) return { ...out, oh: 1 };
  const shut = Math.max(motion === null ? fear : 0, no);
  const own = motion === null ? undefined : OF[motion]?.[at < 0.5 - 0.02 ? 0 : at < 0.62 ? 1 : 2];
  const wide = ease((jaw - OPENS.from) / (OPENS.wide - OPENS.from)), rest = own ?? null;
  if (rest === null) [out.open, out.grin] = [wide, 1 - wide];
  else if (motion === "sits") [out.oh, out.grin] = [WHO_LOCKED, 1 - WHO_LOCKED];
  else out[rest] = 1;
  if (shut === 0) return out;
  for (const mouth of MOUTHS) out[mouth] *= 1 - shut;
  out.small += shut;
  return out;
}

/** His lids by themselves: once in a while, twice as often as he is afraid, and never on a beat one could count. Seconds in, 0 to 1 out. */
export function blinksAt(time: number, fear = 0): number {
  if (time === 0) return 0;
  const every = fear > 0.5 ? 1.9 : 3.7, k = Math.floor(time / every), chance = Math.sin((k + 1) * 12.9898) * 43758.5453, at = time - k * every - 0.4 - 0.7 * (every - 1) * (chance - Math.floor(chance));
  return at < 0 || at > 0.19 ? 0 : at < 0.06 ? at / 0.06 : at < 0.1 ? 1 : 1 - (at - 0.1) / 0.09;
}
/** A wink, `t` seconds in. */
const winkAt = (t: number): number => (t < 0 || t >= HOLDS.wink ? 0 : Math.min(1, t / 0.08, (HOLDS.wink - t) / 0.12));
/** Whether he winks now, for whoever has his head and his eyes go to the camera with it. */
export const winking = ({ winks, time }: Pick<Does, "winks" | "time">): number => (winks === null || time === 0 ? 0 : winkAt(time - winks));

/** Keeps his face from one picture to the next. */
export function faceClock(): (does: Does) => Face {
  const now = faceAs("grin");
  let last = 0, hit: number | null = null, was = 0, asked = "";
  return (does) => {
    const { time, eyes } = does, gone = time - last, runs = gone > 0 && gone < GAP;
    // A blow counts from when it comes, whatever is left of it later.
    if (does.hit > 0.12 && does.hit > was) hit = time;
    if (!runs && does.hit <= 0.12 && gone !== 0) hit = null;
    was = does.hit;
    last = time;
    const to = mouthOf(does, does.hit > 0.12 ? 0 : hit === null ? null : time - hit), wink = winking(does), asks = MOUTHS.map((mouth) => to[mouth].toFixed(3)).join();
    // The same moment drawn twice stays as it is, and another picture of the same moment is another face.
    const stays = gone === 0 && time !== 0 && asks === asked;
    asked = asks;
    for (const mouth of MOUTHS) {
      const w = stays ? 0 : runs ? 1 - Math.exp(-gone / (to[mouth] > now[mouth] ? (to.oh > 0.5 ? TURNS.oh : TURNS.fast) : to.oh > 0.5 ? TURNS.oh : TURNS.slow)) : 1;
      now[mouth] += (to[mouth] - now[mouth]) * w;
    }
    const all = MOUTHS.reduce((sum, mouth) => sum + now[mouth], 0) || 1;
    for (const mouth of MOUTHS) now[mouth] /= all;
    // One who winks grins with it.
    if (wink > 0) for (const mouth of MOUTHS) now[mouth] += (Number(mouth === "grin") - now[mouth]) * wink;
    now.wink = wink;
    now.blink = Math.max(clamp(1 - eyes), wink > 0 || does.motion !== null || does.stares ? 0 : blinksAt(time, does.fear));
    return now;
  };
}

/** The motions in which he talks to whoever watches: his eyes are in the camera, from when on, to when. */
const TALKS: Readonly<Partial<Record<MotionName, readonly [from: number, to: number]>>> = {
  wave: [0.3, 1], selfie: [0, 1], dare: [0.3, 1], read: [0.4, 0.7], dance: [0.2, 1], hush: [0.3, 0.9], gift: [0, 0.25], thumb: [0, 1], leans: [0, 1], over_there: [0, 1], wipes: [0.2, 1], so_tall: [0, 1], counts: [0, 1], rears: [0, 1],
};
export const talksIn = (motion: MotionName | null, at: number): boolean => { const of = motion === null ? undefined : TALKS[motion]; return of !== undefined && at >= of[0] && at <= of[1]; };

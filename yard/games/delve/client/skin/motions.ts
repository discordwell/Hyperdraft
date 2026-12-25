// What Wren's body does for a card: each motion is a few poses on the act's own clock, `at`: 0 as it begins, 0.5 on the
// very frame its first blow lands and its number shows, 1 as it ends. The way there and the feet on that way are the
// actor's (actor.ts); a motion says how she winds up, what she does, and how the weight of it carries her on.
//
// A pose names only the numbers it means to set (wren.ts `Body`); every other keeps running between the poses that name it.

import { REST, type Body } from "./wren.ts";

type Ease = (u: number) => number;
const out: Ease = u => 1-(1-u)**3;
/** Slow to start and hard to land: the way into every blow. */
const fall: Ease = u => u**2.6;
const both: Ease = u => u*u*(3-2*u);
const line: Ease = u => u;
/** A little past, and back: a thing let go of its own weight. */
const past: Ease = u => 1+2.4*(u-1)**3+1.4*(u-1)**2;

type Key<B> = readonly [at: number, pose: Partial<B>, ease?: Ease];
export type Motion<B = Body> = {
  readonly keys: readonly Key<B>[];
  /** Where a blow after the first is drawn back to, from the blow before it; none, the pose before the first. */
  readonly backs?: Partial<B>;
  /** It goes on round to its next blow, and is never drawn back. */
  readonly round?: true;
  /** What it strikes with is down so far (0 to 1) from one landing to the next, where the blow has a way to go from there. */
  readonly down?: number;
  /** She is there after so much of its way in, where what she does before it lands is done there too. None: as it lands. */
  readonly there?: number;
  /** She stands so in her place once her row is done, as she does at this share of it, until her next turn or a blow that gets to her. None: as she always stands. */
  readonly stays?: number;
  /** What she sends off goes from one to the next of them by itself: she makes it once, and looks after it. */
  readonly once?: true;
};

const HALF = .5;

/** The pose of a motion at `at`; while its later blows land, `next` runs 0 to 1 from one landing to the next. */
export function poseAt(m: Motion, at: number, next?: number): Body;
export function poseAt<B extends Numbers<B>>(m: Motion<B>, at: number, next: number, from: B): B;
export function poseAt<B extends Numbers<B>>(m: Motion<B>, at: number, next = 0, from: B = REST as unknown as B): B {
  const body = track(m.keys, at, from);
  if (next <= 0) return body;
  if (m.round) return next < .7 ? track(m.keys, HALF+next*.55, from) : track(m.keys, .4+(next-.7)/3, from);
  const hit = track(m.keys, HALF, from), up = { ...track(m.keys, topOf(m), from), ...m.backs };
  const u = Math.min(1, next/(m.down ?? 1)), f = u < .55 ? out(u/.55) : 1-fall((u-.55)/.45);
  return Object.fromEntries((Object.keys(from) as (keyof B & string)[]).map(k => [k, hit[k]+(up[k]-hit[k])*f])) as unknown as B;
}
type Numbers<B> = { readonly [K in keyof B]: number };
const topOf = <B>(m: Motion<B>) => Math.max(0, ...m.keys.map(k => k[0]).filter(t => t < HALF));

function track<B extends Numbers<B>>(keys: readonly Key<B>[], at: number, rest: B): B {
  const value = (c: keyof B): number => {
    let a: Key<B> | undefined, b: Key<B> | undefined;
    for (const k of keys) {
      if (k[1][c] === undefined) continue;
      if (k[0] <= at) a = k;
      else { b = k; break; }
    }
    if (a === undefined) return b === undefined ? rest[c] : b[1][c]!;
    if (b === undefined) return a[1][c]!;
    const u = (at-a[0])/(b[0]-a[0]);
    return a[1][c]!+(b[1][c]!-a[1][c]!)*(b[2] ?? both)(u);
  };
  return Object.fromEntries((Object.keys(rest) as (keyof B & string)[]).map(c => [c, value(c)])) as unknown as B;
}

/** A haft held out level in both hands and carried round her, `angle` from the foe (0) by way of her back (180): the hands and the tool. */
const level = (angle: number, low = 0): Partial<Body> => {
  const a = angle*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  return { hx: 11*c, hz: 10*s, hy: 17-low*(.5+.5*c), ta: 88+low*.8, tz: angle, haft: 1, hs: -4 };
};

/** When her boot is on what she kicks off, as a share of the way in: it is at the first of them as the blow lands. */
export const KICKED = .72;
/** When she lets go of the bone, as a share of the way in. */
export const TOSSED = .56;
/** When her two pats are on the stone, as shares of the way in: she stays on the second a moment, and the light in it is up. */
export const PATS = [.44, .84] as const;

export const MOTIONS = {
  /** A point struck down: raised over the shoulder in both hands, down into it, pulled free. */
  strike: { keys: [
    [0, { yaw: 42, twist: -12, look: 58, lean: 5, x: -1, y: 0, hx: 3, hy: 14, hz: -3, ta: -25, haft: 1, hs: -4, fx: 0, bx: 0 }],
    [.18, { yaw: 26, twist: -30, look: 60, lean: -7, x: -3, y: -1, hx: -5, hy: 24, hz: 1, ta: -70, haft: 1, fx: 4, fy: 1, bx: -4 }, out],
    [.3, { yaw: 20, twist: -40, look: 62, lean: -13, x: -4, y: -2, hx: -8, hy: 28, hz: 2, ta: -100, fx: 5, fy: 2, bx: -5 }],
    [.42, { yaw: 38, twist: -14, look: 66, lean: 8, x: 0, y: 1, hx: 2, hy: 29, hz: 0, ta: -68, fx: 5, fy: 1, bx: -5 }, out],
    [.5, { yaw: 65, twist: 18, look: 73, lean: 20, nod: 4, x: 3, y: -2, hx: 11, hy: 18, hz: -1, ta: 72, haft: 1, fx: 7, fy: 0, ft: 0, bx: -8, by: 0, bt: 38 }, fall],
    [.58, { lean: 26, x: 4, y: -3, hx: 13, hy: 15, ta: 84 }, out],
    [.74, { yaw: 56, twist: 6, look: 64, lean: 16, x: 1, y: -1, hx: 8, hy: 19, ta: 48 }],
    [1, { yaw: 44, twist: 0, look: 54, lean: 3, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -3, ta: 8, haft: .6, fx: 1, bx: -1, bt: 0 }],
  ], backs: { yaw: 20, twist: -40, look: 62, lean: -13, x: -4, y: -2, hx: -8, hy: 28, hz: 2, ta: -100, fx: 5, fy: 2, bx: -5 } },
  /** The heavy head: dropped low behind her, swung up over with a leap, and down with all of her on it. */
  heave: { keys: [
    [0, { yaw: 40, twist: -20, look: 60, lean: 8, y: -3, hx: -4, hy: 9, hz: -2, ta: -70, haft: 1, hs: -5 }],
    [.16, { yaw: 30, twist: -38, lean: 14, x: -3, y: -5, hx: -9, hy: 8, ta: -112, fx: 3, bx: -5 }, out],
    [.36, { yaw: 55, twist: -10, lean: -20, x: 1, y: 7, hx: -2, hy: 31, hz: 0, ta: -58, fx: 5, fy: 9, ft: 20, bx: -5, by: 7, bt: 50 }, out],
    [.41, { lean: -18, y: 8, ta: -40 }],
    [.5, { yaw: 74, twist: 14, look: 76, lean: 42, nod: 8, x: 4, y: -7, hx: 15, hy: 17, hz: -1, ta: 104, haft: 1, fx: 10, fy: 0, ft: 0, bx: -9, by: 0, bt: 50 }, fall],
    [.6, { lean: 48, hy: 13, ta: 112, y: -8 }, out],
    [.78, { lean: 34, hy: 14, ta: 98, y: -6, x: 3 }],
    [1, { yaw: 45, twist: 0, look: 55, lean: 6, nod: 0, x: 0, y: 0, hx: 9, hy: 12, hz: -3, ta: 40, haft: 1, hs: -4, fx: 2, bx: -2, bt: 0 }],
  ] },
  /** An edge set to it with one hand and driven with a hammer in the other: a tap to seat it, then the blow. */
  tap: { keys: [
    [0, { yaw: 60, look: 72, lean: 6, y: -3, hx: 2, hy: 18, hz: 2, ta: -30, gx: 9, gy: 15, gz: -4, ga: 80, haft: 0 }],
    [.14, { twist: -8, hx: 0, hy: 20, ta: -46, gx: 14, gy: 15, ga: 88, fx: 7, bx: -5, y: -4 }, out],
    [.22, { hx: 5, hy: 17, ta: 48 }, fall],
    [.36, { yaw: 48, twist: -34, lean: -8, hx: -5, hy: 25, hz: 1, ta: -96, gx: 14, gy: 15.5 }, out],
    [.41, { ta: -104, lean: -10 }],
    [.5, { yaw: 66, twist: 26, look: 74, lean: 20, x: 3, y: -5, hx: 5, hy: 16.5, hz: 0, ta: 74, gx: 16, gy: 15, gz: -3, ga: 92, fx: 8, bx: -8, bt: 36 }, fall],
    [.62, { hx: 4, hy: 19, ta: 40, gx: 17 }, out],
    [1, { yaw: 48, twist: 0, look: 55, lean: 4, x: 0, y: 0, hx: 7, hy: 14, hz: -3, ta: 10, gx: 4, gy: 13, gz: -5, ga: 40, fx: 2, bx: -2, bt: 0 }],
  ] },
  /** Down behind it: swung round from her back, planted, her shoulder set to it. */
  brace: { keys: [
    [0, { yaw: 14, twist: -4, look: 44, lean: -2, x: -1, y: 0, hx: -4, hy: 18, hz: 1, ta: -18, gx: -2, gy: 17, gz: -5, ga: 0, fx: 0, bx: 0 }],
    [.22, { yaw: 25, twist: -15, look: 58, lean: -11, x: -2, y: 1, hx: 3, hy: 25, hz: -1, ta: -8, gx: 5, gy: 22, gz: -5, fx: 4, fy: 1, bx: -3 }, out],
    [.38, { yaw: 42, twist: -8, look: 66, lean: 2, x: -1, y: -1, hx: 8, hy: 20, hz: -1, ta: 0, gx: 8, gy: 18, gz: -5, fx: 5, bx: -5 }],
    [.5, { yaw: 70, twist: 8, look: 76, lean: 23, nod: 7, x: 0, y: -5, hx: 11, hy: 14, hz: -1, ta: 0, gx: 9, gy: 15, gz: -5, ga: 0, fx: 7, fy: 0, ft: 0, bx: -8, by: 0, bt: 48 }, fall],
    [.62, { yaw: 72, lean: 28, x: 1, y: -6, hx: 12, hy: 13, gx: 10, gy: 15 }, out],
    [.84, { lean: 24, y: -5, x: 1, hx: 11, hy: 14, gx: 9, gy: 15 }],
    [1, { yaw: 42, twist: 0, look: 50, lean: 3, nod: 0, x: 0, y: 0, hx: 9, hy: 13, hz: -4, ta: 0, gx: 2, gy: 14, gz: -4, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** Stone on stone: turned to her heap, back with one in both hands, set down and patted home, a course at a time. */
  build: { keys: [
    [0, { yaw: -30, twist: -4, look: -15, lean: -8, x: -1, y: -3, hx: -5, hy: 8, hz: -4, gx: -8, gy: 8, gz: -6, ta: 0, ga: 0, haft: 0, fx: 1, bx: -3 }],
    [.18, { yaw: -4, twist: -8, look: 18, lean: -12, x: -2, y: -2, hx: 0, hy: 10, hz: -3, gx: -3, gy: 10, gz: -6, ta: 0, ga: 0, fx: 3, fy: 1, bx: -4 }, out],
    [.32, { yaw: 30, twist: -6, look: 46, lean: -4, x: 0, y: 1, hx: 7, hy: 20, hz: -3, gx: 4, gy: 20, gz: -7, ta: 0, ga: 0 }, out],
    [.42, { yaw: 54, twist: 8, look: 62, lean: 12, x: 2, y: -1, hx: 12, hy: 15, hz: -1, gx: 9, gy: 15, gz: -6, fx: 5, bx: -6 }, fall],
    [.5, { yaw: 68, twist: 12, look: 70, lean: 24, nod: 8, x: 3, y: -4, hx: 14, hy: 11, hz: -1, gx: 11, gy: 11, gz: -6, fx: 7, fy: 0, ft: 0, bx: -8, by: 0, bt: 38 }, fall],
    [.62, { lean: 20, x: 3, y: -4, hx: 14, hy: 13, gx: 11, gy: 13 }, out],
    [.72, { yaw: 60, look: 64, lean: 10, x: 2, y: -2, hx: 13, hy: 18, gx: 10, gy: 18 }, out],
    [.84, { hx: 12, hy: 17, gx: 10, gy: 17, lean: 14 }],
    [1, { yaw: 42, look: 50, lean: 3, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -4, gx: 2, gy: 13, gz: -5, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** Up on her toes, the light over her head at the full length of her arm, and held there. */
  light: { keys: [
    [0, { yaw: 20, look: 20, lean: 4, y: -4, hx: 6, hy: 9, hz: -6, ta: 0, gx: -7, gy: 11 }],
    [.16, { lean: 12, y: -6, hx: 7, hy: 7, fx: 1, bx: -2 }, out],
    [.5, { yaw: 14, twist: 6, look: 34, lean: -9, nod: -10, x: 1, y: 3, hx: 6, hy: 33, hz: -5, ta: 0, gx: -9, gy: 15, gz: -3, fx: 3, ft: 18, bx: -2, bt: 34 }, past],
    [.78, { hx: 7, hy: 33.5, lean: -8 }],
    [1, { yaw: 30, twist: 0, look: 40, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 15, gx: -6, gy: 12, fx: 0, ft: 0, bx: 0, bt: 0 }],
  ] },
  /** Side on to the face: the pick drawn back level and driven in at the height of the vein, then levered. */
  dig: { keys: [
    [0, { yaw: 56, look: 74, lean: 2, hx: 5, hy: 16, hz: -3, ta: -10, haft: 1, hs: -4 }],
    [.3, { yaw: 30, twist: -46, look: 70, lean: -10, x: -3, y: -3, hx: -9, hy: 19, hz: -4, ta: -62, haft: 1, fx: 6, bx: -5 }, out],
    [.4, { hx: -10, ta: -70, lean: -12 }],
    [.5, { yaw: 66, twist: 30, look: 78, lean: 16, x: 3, y: -4, hx: 14, hy: 16, hz: -2, ta: 62, haft: 1, fx: 8, bx: -9, bt: 40 }, fall],
    [.6, { hx: 15, ta: 66, lean: 18 }, out],
    [.72, { hx: 11, hy: 20, ta: 30, lean: -2, x: 1 }, out],
    [1, { yaw: 48, twist: 0, look: 60, lean: 3, x: 0, y: 0, hx: 8, hy: 15, hz: -3, ta: 0, haft: 1, fx: 2, bx: -2, bt: 0 }],
  ] },
  /** The whole of her behind it: wound right round to her back, and swept level through all that stands before her. */
  spin: { keys: [
    [0, { yaw: 20, twist: -20, look: 60, lean: 2, y: -2, ...level(-60) }],
    [.26, { yaw: -40, twist: -34, look: 40, lean: 6, y: -6, x: -2, ...level(-150), fx: 7, bx: -6 }, out],
    [.36, { yaw: -44, twist: -40, look: 60, y: -6, ...level(-164) }],
    [.45, { yaw: 40, twist: -16, y: -5, ...level(-84) }, fall],
    [.5, { yaw: 86, twist: 16, look: 76, lean: 10, x: 3, y: -4, ...level(-8, 6), fx: 8, bx: -8, bt: 40 }, line],
    [.6, { yaw: 170, twist: 30, look: 110, lean: 4, y: -2, x: 2, ...level(100) }, line],
    [.72, { yaw: 290, twist: 20, look: 330, lean: -4, y: 0, x: 0, ...level(205), fx: 3, fy: 3, bx: -3 }, line],
    [.86, { yaw: 392, twist: 4, look: 418, lean: 3, y: -3, ...level(292), fx: 3, fy: 0, bx: -4, bt: 0 }, out],
    [1, { yaw: 400, twist: 0, look: 415, lean: 2, y: 0, hx: 8, hy: 15, hz: -6, ta: 30, tz: 360, haft: 1, hs: -4, fx: 2, bx: -2 }],
  ], round: true },
  /** Short and quick from the elbow: up by her ear, down flat, up again. */
  rap: { keys: [
    [0, { yaw: 50, look: 66, lean: 4, hx: 5, hy: 19, hz: -1, ta: -10, gx: -2, gy: 17, gz: 6 }],
    [.3, { yaw: 34, twist: -20, look: 68, lean: -8, y: 0, hx: 1, hy: 29, hz: -2, ta: -52, gx: 7, gy: 19, gz: 2, fx: 6, bx: -3 }, out],
    [.42, { hy: 30, ta: -60 }],
    [.5, { yaw: 60, twist: 14, look: 72, lean: 15, x: 2, y: -2, hx: 14, hy: 20, hz: -3, ta: 78, gx: -4, gy: 15, gz: 6, fx: 7, bx: -7, bt: 26 }, fall],
    [.6, { hx: 11, hy: 25, ta: 34, lean: 6 }, out],
    [1, { yaw: 44, twist: 0, look: 52, lean: 2, x: 0, y: 0, hx: 9, hy: 15, hz: -4, ta: 0, gx: -5, gy: 13, gz: 1, fx: 1, bx: -1, bt: 0 }],
  ], backs: { hx: 4, hy: 28, ta: -34, lean: -2, twist: -12 } },
  /** Overarm from where she stands: a step, her arm right back, and the whole length of her after it as it goes. */
  throw: { keys: [
    [0, { yaw: 30, look: 66, lean: 0, hx: 0, hy: 17, hz: -3, ta: -20, gx: 6, gy: 16 }],
    [.2, { yaw: 6, twist: -34, look: 70, lean: -20, x: -3, y: 0, hx: -12, hy: 25, hz: 0, ta: -64, gx: 13, gy: 22, gz: -2, fx: 7, fy: 9, ft: 10, bx: -4 }, out],
    [.28, { hx: -13, lean: -22, ta: -76 }],
    [.36, { yaw: 74, twist: 20, look: 74, lean: 16, x: 4, y: -2, hx: 12, hy: 29, hz: -2, ta: 60, gx: -4, gy: 15, gz: 5, fx: 10, fy: 0, ft: 0, bx: -7, bt: 44 }, fall],
    [.5, { yaw: 80, twist: 34, lean: 30, x: 5, y: -4, hx: 11, hy: 11, hz: -4, ta: 120, by: 6, bt: 66, gx: -9, gy: 17 }, out],
    [.7, { lean: 20, y: -3, x: 3, by: 0 }],
    [1, { yaw: 40, twist: 0, look: 50, lean: 2, x: 0, y: 0, hx: 9, hy: 13, hz: -5, ta: 20, gx: -6, gy: 12, gz: 0, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** Her weight behind the bit and her arms winding it in. */
  bore: { keys: [
    [0, { yaw: 60, look: 72, lean: 0, hx: 6, hy: 17, hz: -3, ta: 84, haft: 1, hs: 4 }],
    [.28, { yaw: 50, twist: -8, look: 74, lean: -8, x: -4, y: -2, hx: 2, hy: 18, hz: -2, ta: 90, gz: -9, haft: 1, hs: -4, fx: 7, bx: -4 }, out],
    [.5, { yaw: 72, twist: 6, look: 78, lean: 26, x: 5, y: -6, hx: 13, hy: 16, hz: -2, ta: 92, haft: 0, gx: 5, gy: 21, gz: -5, fx: 8, bx: -11, bt: 46 }, fall],
    [.57, { gx: 5, gy: 12, gz: -9, hx: 13.5 }],
    [.64, { gx: 5, gy: 21, gz: -4, hx: 14, lean: 29 }],
    [.71, { gx: 6, gy: 12, gz: -9, hx: 14.5 }],
    [.79, { gx: 6, gy: 20, gz: -4, hx: 15, lean: 31, y: -7 }],
    [1, { yaw: 48, twist: 0, look: 56, lean: 3, x: 0, y: 0, hx: 8, hy: 14, hz: -4, ta: 30, haft: 0, gx: 0, gy: 13, gz: -6, fx: 2, bx: -2, bt: 0 }],
  ] },
  /** Low in under it, and up: the hook set at its foot and her back put into the lift. */
  pry: { keys: [
    [0, { yaw: 50, look: 66, lean: 8, y: -4, hx: 4, hy: 11, hz: -3, ta: 30, haft: 1, hs: -4 }],
    [.26, { yaw: 40, twist: -26, look: 70, lean: 22, x: -2, y: -9, hx: -5, hy: 9, hz: -4, ta: 58, haft: 1, fx: 7, bx: -6, bt: 20 }, out],
    [.36, { hx: -6, ta: 64 }],
    [.5, { yaw: 70, twist: 12, look: 76, lean: 38, x: 4, y: -10, hx: 14, hy: 6, hz: -2, ta: 106, haft: 1, fx: 10, bx: -9, bt: 44 }, fall],
    [.56, { hx: 15, hy: 6 }],
    [.7, { yaw: 54, twist: 0, lean: -16, x: 0, y: 1, hx: 10, hy: 25, ta: 34, fx: 6, bx: -5, bt: 0 }, out],
    [.82, { lean: -14, hy: 26, ta: 28 }],
    [1, { yaw: 44, twist: 0, look: 54, lean: 2, x: 0, y: 0, hx: 9, hy: 14, hz: -4, ta: 8, haft: .7, fx: 2, bx: -2 }],
  ] },
  /** One stone, high: from her knees up over the rest at arm's length, and let down on the top as if it might wake. */
  stack: { keys: [
    [0, { yaw: 30, look: 40, lean: 26, nod: 12, y: -9, hx: 9, hy: 4, hz: -2, gx: 7, gy: 4, gz: -8, fx: 4, bx: -4 }],
    [.12, { yaw: 40, lean: 20, y: -9, hx: 8, hy: 6, gx: 6, gy: 6 }],
    [.36, { yaw: 60, look: 66, lean: -8, nod: -8, y: 4, x: 1, hx: 11, hy: 32, hz: -1, gx: 10, gy: 32, gz: -7, fx: 4, ft: 16, bx: -3, bt: 34 }, out],
    [.5, { lean: 6, nod: 2, y: 1, x: 2, hx: 15, hy: 25, gx: 14, gy: 25 }],
    [.64, { hx: 15, hy: 26, gx: 14, gy: 26 }],
    [.8, { hx: 11, hy: 25, hz: -5, gx: 9, gy: 25, gz: -9, lean: -6, y: 0, ft: 0, bt: 0 }, out],
    [1, { yaw: 40, look: 46, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -5, gx: -2, gy: 13, gz: -4, fx: 1, bx: -1 }],
  ] },
  /** A great weight off her shoulder: carried bent, swung out, dropped, and dust. */
  plant: { keys: [
    [0, { yaw: 40, look: 50, lean: 20, y: -5, hx: 1, hy: 20, hz: -1, ta: -50, gx: 5, gy: 23, gz: -5, haft: 0 }],
    [.26, { yaw: 30, twist: -14, look: 60, lean: -14, y: -2, x: -2, hx: 1, hy: 27, hz: -1, ta: -28, gx: 6, gy: 25, gz: -6, fx: 6, fy: 5, bx: -4 }, out],
    [.36, { lean: -16, hy: 28, ta: -24 }],
    [.5, { yaw: 64, twist: 6, look: 60, lean: 30, nod: 12, x: 2, y: -9, hx: 14, hy: 13, hz: -1, ta: 0, gx: 12, gy: 18, gz: -7, fx: 9, fy: 0, bx: -7, bt: 36 }, fall],
    [.58, { y: -10, lean: 33 }, out],
    [.8, { hx: 12, hy: 18, lean: 8, y: -3, gx: 9, gy: 20 }],
    [1, { yaw: 40, twist: 0, look: 46, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -5, gx: -3, gy: 13, gz: -3, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** The light held shut against her, then thrown open at them at the full length of both arms. */
  flash: { keys: [
    [0, { yaw: 40, look: 50, lean: 10, y: -4, hx: 2, hy: 16, hz: -6, ta: 0, gx: 3, gy: 14, gz: -8 }],
    [.28, { yaw: 10, twist: -30, look: 40, lean: 18, nod: 8, x: -3, y: -7, hx: -5, hy: 14, hz: -5, ta: -10, gx: -2, gy: 16, gz: -9, fx: 5, bx: -4 }, out],
    [.38, { hx: -6 }],
    [.5, { yaw: 78, twist: 10, look: 72, lean: -6, nod: -4, x: 4, y: -2, hx: 19, hy: 24, hz: -1, ta: 8, gx: 17, gy: 20, gz: -5, fx: 11, bx: -8, bt: 20 }, fall],
    [.56, { lean: -12, x: 3 }, out],
    [.8, { lean: -9, hx: 18.5, hy: 24.5, gx: 16, gy: 21 }],
    [1, { yaw: 40, twist: 0, look: 50, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -5, ta: 0, gx: -4, gy: 13, gz: -2, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** Down on a knee, the tool across her, and the stone drawn the length of it: once to find the edge, once to make it. */
  hone: { keys: [
    [0, { yaw: 18, look: 26, lean: 12, nod: 10, y: -6, hx: 3, hy: 11, hz: -8, ta: 60, gx: -4, gy: 14, gz: -8, ga: 70 }],
    [.2, { yaw: 14, look: 30, lean: 16, nod: 16, y: -9, hx: -4, hy: 11, hz: -8, ta: 78, gx: -5, gy: 14, gz: -9, ga: 78, fx: 6, bx: -7, bt: 58 }, out],
    [.34, { gx: 9, gy: 15.5, lean: 20 }],
    [.42, { gx: -5, gy: 16, lean: 14 }, out],
    [.5, { gx: 12, gy: 15.5, lean: 25, nod: 18, x: 1 }, fall],
    [.62, { gx: 17, gy: 22, lean: 14 }, out],
    [.78, { hx: 4, hy: 20, hz: -7, ta: 30, gx: -4, gy: 15, lean: 0, nod: -4, y: -4, look: 40 }],
    [1, { yaw: 30, look: 40, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -5, ta: 5, gx: -6, gy: 12, gz: -2, ga: 0, fx: 0, bx: 0, bt: 0 }],
  ] },
  /** Down on a knee to it, her palm laid on the stone and her ear after it, then up, and her arm along the row. */
  look: { keys: [
    [0, { yaw: 50, look: 56, lean: 14, nod: 6, y: -4, hx: 5, hy: 13, hz: -6, gx: 4, gy: 12, gz: -6 }],
    [.3, { yaw: 52, look: 60, lean: 26, nod: 10, x: 1, y: -9, hx: 4, hy: 15, hz: -7, ta: 0, gx: 13, gy: 8, gz: -7, fx: 8, bx: -7, bt: 56 }, out],
    [.5, { yaw: 56, look: 30, lean: 44, nod: 26, x: 3, y: -11, hx: 2, hy: 15, hz: -7, gx: 18, gy: 1.5, gz: -7, fx: 9, bx: -8, bt: 60 }],
    [.64, { nod: 30, look: 26, lean: 46 }],
    [.82, { yaw: 66, look: 80, lean: -6, nod: -4, x: 0, y: 1, hx: 6, hy: 17, hz: -6, gx: 19, gy: 25, gz: -3, fx: 5, bx: -4, bt: 14 }, out],
    [1, { yaw: 38, look: 46, lean: 0, nod: 0, y: 0, hx: 9, hy: 13, hz: -5, gx: -5, gy: 12, gz: -2, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** Her hand to her mouth, her head back, and her shoulders up and down with it. */
  rest: { keys: [
    [0, { yaw: 12, look: 20, lean: 4, y: -1, hx: 7, hy: 15, hz: -8, ta: 0, gx: -6, gy: 12 }],
    [.24, { yaw: 14, look: 34, lean: 9, nod: 8, y: -3, hx: 6, hy: 21, hz: -9, ta: 24, gx: 1, gy: 19, gz: -8 }, out],
    [.5, { yaw: 16, look: 36, lean: -14, nod: -16, y: 2, x: -1, hx: 5.5, hy: 24.5, hz: -9, ta: 40, gx: -9, gy: 14, gz: -1, fx: 3, bx: -3, shut: 1 }, both],
    [.68, { lean: -15, nod: -18, hy: 25, y: 2.5, shut: 1 }],
    [.82, { lean: 5, nod: 4, y: -2, hx: 8, hy: 15, shut: 0 }, out],
    [1, { yaw: 24, look: 34, lean: 0, nod: 0, x: 0, y: 0, hx: 9.5, hy: 13, hz: -6, ta: 0, gx: -7, gy: 12, gz: -1, fx: 0, bx: 0 }],
  ] },
  /** Her shoulder to it and both feet pushing: it leans, it holds, and it goes, and she nearly goes with it. */
  topple: { keys: [
    [0, { yaw: 66, look: 72, lean: 14, y: -3, hx: 9, hy: 18, hz: -2, gx: 9, gy: 19, gz: -7 }],
    [.16, { yaw: 74, twist: -10, look: 78, lean: 30, x: 1, y: -7, hx: 10, hy: 18, hz: -1, gx: 9, gy: 21, gz: -7, fx: 2, bx: -13, bt: 40 }, out],
    [.38, { lean: 34, x: 2, y: -7, hx: 11, gx: 10, bx: -15, bt: 48, fx: 0 }],
    [.5, { yaw: 78, twist: 6, lean: 46, nod: -10, x: 6, y: -8, hx: 21, hy: 17, gx: 20, gy: 20, fx: 9, bx: -15, bt: 58 }, fall],
    [.64, { lean: 38, x: 7, y: -8, hx: 19, hy: 12, gx: 17, gy: 13, fx: 12 }, out],
    [.84, { lean: 4, nod: 0, x: 2, y: -2, hx: 10, hy: 15, gx: 0, gy: 14, fx: 5, bx: -4, bt: 0 }],
    [1, { yaw: 42, twist: 0, look: 48, lean: 0, x: 0, y: 0, hx: 9, hy: 13, hz: -5, gx: -6, gy: 12, gz: -2, fx: 1, bx: -1 }],
  ] },
  /** Stooped to the ground, both arms under it, and all of it up and over her shoulder. */
  gather: { keys: [
    [0, { yaw: 40, look: 46, lean: 24, nod: 12, y: -7, hx: 9, hy: 8, hz: -4, ta: 30, gx: 7, gy: 8, gz: -8 }],
    [.26, { yaw: 58, look: 52, lean: 50, nod: 14, x: 3, y: -11, hx: 16, hy: 1, hz: -3, ta: 84, gx: 13, gy: 3, gz: -8, haft: 0, fx: 7, bx: -8, bt: 40 }, out],
    [.36, { hx: 18, hy: 1.5, gx: 15 }],
    [.5, { yaw: 24, twist: -16, look: 20, lean: -16, nod: -6, x: -1, y: 1, hx: -2, hy: 28, hz: -2, ta: -40, gx: 5, gy: 24, gz: -6, fx: 4, bx: -4, bt: 0 }, out],
    [.62, { hx: -8, hy: 27, ta: -86, lean: -12, twist: -26, gx: 1 }],
    [.8, { hx: -4, hy: 22, ta: -50, lean: 0, twist: -8, y: -1 }],
    [1, { yaw: 30, twist: 0, look: 40, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 13, hz: -5, ta: 0, gx: -6, gy: 12, gz: -2, fx: 0, bx: 0 }],
  ] },
  /** A pick in each fist (2026-12-24, as asked: "two picks at once"): both of them up over her head, a hop, and both down together. */
  both: { keys: [
    [0, { yaw: 56, look: 66, lean: 4, x: -1, y: -1, hx: 6, hy: 16, hz: -7, ta: 10, gx: 5, gy: 16, gz: 6, ga: 10, haft: 0, fx: 0, bx: 0 }],
    [.2, { yaw: 72, look: 72, lean: -14, x: -3, y: -3, hx: -3, hy: 27, hz: -8, ta: -62, gx: -3, gy: 27, gz: 7, ga: -62, fx: 5, fy: 1, bx: -5 }, out],
    [.34, { lean: -24, nod: -8, x: -5, y: -1, hx: -5, hy: 31, ta: -112, gx: -5, gy: 31, ga: -112, fx: 6, fy: 3 }],
    [.42, { lean: 2, x: 0, y: 5, hx: 4, hy: 32, ta: -46, gx: 4, gy: 32, ga: -46, fy: 7, by: 5, bt: 40 }, out],
    [.5, { yaw: 82, look: 80, lean: 34, nod: 8, x: 4, y: -6, hx: 13, hy: 15, ta: 92, gx: 13, gy: 15, ga: 92, fx: 10, fy: 0, bx: -9, by: 0, bt: 46 }, fall],
    [.58, { lean: 40, y: -7, hx: 14, hy: 13, ta: 100, gx: 14, gy: 13, ga: 100 }, out],
    [.76, { lean: 26, y: -5, x: 3, hx: 11, hy: 16, ta: 74, gx: 11, gy: 16, ga: 74 }],
    [1, { yaw: 46, look: 54, lean: 3, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -5, ta: 14, gx: -3, gy: 13, gz: 2, ga: 14, fx: 1, bx: -1, bt: 0 }],
  ] },
  /** Her bare hand on its shoulder: "two pats on the stone" (2026-12-24, as asked). She is by it before the first. */
  pat: { keys: [
    [0, { yaw: 60, look: 64, lean: 4, y: -1, hx: 5, hy: 14, hz: -7, gx: -4, gy: 13, gz: 2 }],
    [.14, { look: 70, lean: -6, y: 1, hx: 13, hy: 33, hz: -6, fx: 6, ft: 10, bx: -4, bt: 26 }, out],
    [PATS[0]/2, { lean: 24, nod: 6, y: -3, hx: 23, hy: 17, ft: 0 }, fall],
    [.27, { hx: 23, hy: 17.5 }],
    [.35, { lean: -4, nod: -6, y: 1, hx: 14, hy: 33, ft: 10, bt: 32 }, out],
    [PATS[1]/2, { yaw: 66, look: 66, lean: 28, nod: 8, x: 2, y: -4, hx: 24, hy: 16, fx: 8, ft: 0, bx: -6, bt: 30 }, fall],
    [.5, { hx: 24.5, hy: 15.5 }],
    [.68, { look: 48, lean: 24, nod: 2, hx: 23.5, hy: 17 }],
    [.86, { yaw: 40, look: 50, lean: -6, nod: -4, x: -1, y: 0, hx: 12, hy: 20, fx: 3, bx: -4, bt: 0 }, out],
    [1, { yaw: 40, look: 46, lean: 0, nod: 0, x: 0, y: 0, hx: 9, hy: 13, hz: -5, gx: -5, gy: 12, gz: -2, fx: 1, bx: -1, bt: 0 }],
  ], there: .36 },
  /** The pick set down on its head, both hands on the end of it and her chin on them (2026-12-24): she looks at them, and that is all. */
  chin: { keys: [
    [0, { yaw: 40, look: 60, lean: 4, x: -1, y: 0, hx: 9, hy: 18, hz: -5, ta: 20, gx: -3, gy: 13, gz: -3, haft: 0 }],
    [.16, { yaw: 50, look: 66, lean: -8, y: 2, hx: 12, hy: 31, ta: 130, gx: 8, gy: 26, gz: -6, fx: 3, bt: 16 }, out],
    [.28, { lean: 8, y: -1, hx: 14, hy: 24, hz: -4, ta: 180, gx: 13, gy: 26, gz: -5, fx: 4, bx: -4, bt: 0 }, fall],
    [.42, { yaw: 30, look: 26, lean: 14, nod: 0, x: 0, y: -2, hx: 15, hy: 24, hz: -3, ta: 180, gx: 15, gy: 27, gz: -5 }],
    [.5, { look: 26, lean: 18, nod: 6, x: 1, y: -3, bx: -6, bt: 40 }],
    [.62, { look: 14, nod: -20, shut: 1 }],
    [.8, { look: 28, nod: 6, shut: 0, lean: 18, y: -3, hx: 15, hy: 24, hz: -3, ta: 180, gx: 15, gy: 27, gz: -5 }],
    [1, { yaw: 30, look: 44, lean: 0, nod: 0, x: 0, y: 0, hx: 10, hy: 13, hz: -5, ta: 0, gx: -6, gy: 12, gz: -1, fx: 0, bx: 0, bt: 0 }, out],
  ], stays: .5 },
  /**
   * A lump of ore pressed back where it came from (2026-12-24, its picture: "with her thumb, like a loose tooth, and looks over
   * her shoulder to see who noticed"): set to its hole, leaned on with all she has; and she stands in her place with her
   * hands behind her and her eyes on nobody.
   */
  thumb: { keys: [
    [0, { yaw: 60, look: 50, lean: 6, y: -1, hx: 8, hy: 15, hz: -6, gx: 6, gy: 14, gz: -8 }],
    [.26, { yaw: 74, look: 74, lean: 2, x: -1, hx: 14, hy: 21, hz: -5, gx: 11, gy: 20, gz: -7, fx: 6, bx: -4, bt: 10 }, out],
    [.5, { yaw: 78, look: 72, lean: 30, nod: 10, x: 5, y: -3, hx: 21, hy: 20.5, gx: 4, gy: 16, fx: 10, bx: -10, bt: 50 }, fall],
    [.66, { lean: 27, x: 4.5 }],
    [.86, { yaw: 40, look: -34, lean: 2, nod: 0, x: 0, y: 0, hx: 4, hy: 13, hz: 3, gx: -6, gy: 12, gz: 2, fx: 2, bx: -2, bt: 0 }, out],
    [1, { yaw: 26, look: -30, nod: -6, hx: 1, hy: 11, hz: 5, gx: -5, gy: 11, gz: 4, fx: 1, bx: -1 }, out],
  ], stays: 1 },
  /**
   * A match lit along her thigh on the way and set to the block before her, and she is off it backwards (2026-12-24, its
   * picture: "Wren, on the near side, blows out a match"). She stands with it lit in her place, and blows it out as the first of them falls (actor.ts).
   */
  match: { keys: [
    [0, { yaw: 44, look: 54, lean: 3, y: 0, hx: 4, hy: 12, hz: -8, ta: 0, gx: -5, gy: 12, gz: -2 }],
    [.14, { yaw: 50, lean: 9, nod: 10, y: -1, hx: -4, hy: 8, hz: -9, ta: -30 }, out],
    [.28, { lean: -3, nod: -2, y: 0, look: 40, hx: 13, hy: 25, hz: -8, ta: 0 }, fall],
    [.5, { yaw: 66, look: 66, lean: 42, nod: 14, x: 3, y: -9, hx: 17, hy: 5, hz: -6, ta: 78, gx: -7, gy: 15, fx: 8, bx: -8, bt: 50 }, fall],
    [.6, { lean: 40, hx: 16.5 }],
    [.78, { yaw: 40, look: 60, lean: -12, nod: -6, x: -5, y: 4, hx: 11, hy: 23, ta: 0, gx: -6, gy: 19, fx: -2, bx: -8, bt: 10 }, out],
    [.9, { yaw: 30, look: 46, lean: 2, nod: 2, x: 0, y: 0, hx: 18, hy: 20, hz: -7, ta: 0, gx: -6, gy: 12, gz: -1, fx: 1, bx: -1, bt: 0 }],
    [1, { x: 0 }],
  ], stays: 1 },
  /** Back on one leg with her arms out, the sole of her boot against it and a shove; and a hand to her brow to see how far it gets (Runaway Cart, 2026-12-24). */
  kick: { keys: [
    [0, { yaw: 60, look: 66, lean: 4, y: 0, hx: 9, hy: 16, hz: -6, gx: -4, gy: 14, gz: 2 }],
    [.2, { yaw: 66, lean: -18, x: -2, y: -1, hx: 2, hy: 20, hz: -10, gx: -8, gy: 20, gz: 6, fx: -3, fy: 12, ft: -18, bx: -2 }, out],
    [KICKED/2, { yaw: 74, look: 74, lean: -30, nod: 14, x: 3, y: -2, hx: -5, hy: 22, hz: -10, gx: -12, gy: 21, gz: 6, fx: 15, fy: 8, ft: -30, bx: -4, bt: 8 }, fall],
    [.5, { lean: -32, fx: 16, fy: 9 }],
    [.7, { lean: 10, nod: 0, x: 2, y: 0, fx: 8, fy: 0, ft: 0, hx: 9, hy: 30, hz: -6, gx: -5, gy: 13, gz: -1 }, out],
    [1, { yaw: 50, look: 84, lean: 13, hx: 9, hy: 31, bx: -5, bt: 0 }],
  ], once: true },
  /** Up on her toes, one low swing and it is let go of, high and far; then a finger to her lips, and not a sound (Throw It a Bone, 2026-12-24; its picture: "tiptoeing back to the seam"). */
  toss: { keys: [
    [0, { yaw: 44, look: 56, lean: 8, y: 1, hx: 7, hy: 13, hz: -6, ta: 0, gx: 2, gy: 15, gz: -4 }],
    [.15, { yaw: 26, twist: -26, look: 62, lean: 20, x: -3, y: -1, hx: -11, hy: 10, hz: -4, ta: -70, gx: 12, gy: 20, gz: -4, fx: 7, bx: -5, bt: 20 }, out],
    [TOSSED/2, { yaw: 66, twist: 14, look: 66, lean: -6, x: 3, y: 2, hx: 16, hy: 25, hz: -5, ta: 70, gx: -7, gy: 14, gz: 3, fx: 7, bx: -7, bt: 44 }, fall],
    [.5, { lean: -14, nod: -12, y: 4, hx: 11, hy: 34, ta: 110, bt: 56 }, out],
    [.68, { yaw: 40, twist: 0, look: 26, lean: 10, nod: 6, x: 0, y: 3, hx: 9, hy: 14, hz: -6, ta: 0, gx: 8, gy: 27, gz: -7, fx: 2, bx: -3, bt: 0 }, both],
    [.86, { look: 20, gx: 8, gy: 27.5, y: 3 }],
    [1, { yaw: 40, look: 50, lean: 6, nod: 0, y: 1, hx: 9, hy: 13, hz: -5, gx: -6, gy: 13, gz: 0, fx: 1, bx: -1 }, out],
  ] },
  /** Her heel on the floor, once and hard; then over the edge with her lamp, and a small wave down (See You Downstairs, 2026-12-24; its picture: she "leans over with her lamp to look after it"). */
  floor: { keys: [
    [0, { yaw: 50, look: 62, lean: 4, y: 0, hx: 8, hy: 16, hz: -6, gx: -4, gy: 14, gz: 0 }],
    [.24, { yaw: 60, look: 64, lean: -12, x: -1, y: 1, fx: 8, fy: 14, ft: -14, bx: -3, hx: 4, hy: 20, gx: -9, gy: 21, gz: 4 }, out],
    [.36, { fy: 15, lean: -13 }],
    [.5, { yaw: 64, look: 70, lean: 14, nod: 10, x: 2, y: -2, fx: 9, fy: 0, ft: 0, bx: -5, bt: 10, hx: 8, hy: 17, gx: -8, gy: 15 }, fall],
    [.64, { yaw: 66, look: 70, lean: 30, nod: 24, x: 1, y: -3, hx: 18, hy: 22, hz: -6, gx: -4, gy: 22, gz: -4, bx: -7, bt: 26 }, both],
    [.74, { gx: 6, gy: 32, gz: -9 }, out],
    [.81, { gx: 9, gz: -4 }], [.88, { gx: 5, gz: -10 }],
    [1, { yaw: 40, look: 50, lean: 4, nod: 0, x: 0, y: 0, hx: 9, hy: 14, hz: -5, gx: -6, gy: 13, gz: 0, fx: 1, bx: -1, bt: 0 }, out],
  ] },
  /** Her tool arm up and bent, "the grease rubbed in" at the elbow (2026-12-24, as asked), and her fist up over it. */
  rub: { keys: [
    [0, { yaw: 0, look: 14, lean: 4, nod: 8, y: -1, hx: 11, hy: 18, hz: -6, ta: 20, gx: 1, gy: 12, gz: -9, haft: 0 }],
    [.12, { yaw: -26, look: 16, nod: 12, hx: 15, hy: 26, hz: -4, ta: 24, gx: 7, gy: 14.5, gz: -9, fx: 2, bx: -2 }, out],
    [.24, { gx: 13.5, gy: 18.5, gz: -8 }],
    [.36, { gx: 7, gy: 14.5, gz: -9 }],
    [.5, { yaw: -28, gx: 14, gy: 18.5, gz: -8, lean: 7, nod: 16, y: -2 }, fall],
    [.66, { yaw: 14, look: 44, hx: 15, hy: 32, hz: -5, ta: 6, gx: 0, gy: 14, gz: -6, lean: -7, nod: -6, y: 1 }, out],
    [.8, { hy: 32.5, lean: -8 }],
    [1, { yaw: 24, look: 36, lean: 0, nod: 0, y: 0, hx: 9.5, hy: 13, hz: -6, ta: 0, gx: -6, gy: 12, gz: -1, fx: 0, bx: 0 }],
  ] },
} as const satisfies Record<string, Motion>;

export type MotionName = keyof typeof MOTIONS;

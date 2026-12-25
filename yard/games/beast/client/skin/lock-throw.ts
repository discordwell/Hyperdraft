// The Doorman at the Chains throws a lock (2026-12-24, as asked): he holds out his glove to the one that has just sprung open,
// it comes off the rail into it, as every lock does for him, and he throws it underhand; it lands on the Beast with the weight
// of a lock, falls on the floor and is gone by the next turn. One path for all who show it: his arm (big/doorman.ts), his
// body (foe-acts.ts) and the lock itself, which is the page's over the stage (../thrown.tsx). He keeps his place. No three here.

import { ease, swell, trip } from "./foe-pose.ts";

type Point = { readonly x: number; readonly y: number };
/** Somebody as the page lays him out: where his feet are, and how high he is. */
export type Stood = { readonly feet: Point; readonly height: number };

/** In ms at Normal: it leaves the rail, it is in his hand and that is back, he lets it go, it lands on the Beast, it is on the floor, and it lies still; and how long his act is. */
export const THROW = { plucks: 300, back: 520, lets: 670, lands: 950, falls: 1190, lies: 1330, ms: 1040 } as const;

/** One unit of a figure's model, and how far over its feet the model's middle is, in the height the page gives it (the shell's cinema/stage.tsx). */
const UNIT = 0.92, MIDDLE = 0.53;
/** A point of the page from somebody's middle, in units of his model, up over 0. */
export const fromHim = (p: Point, { feet, height }: Stood): Point => ({ x: (p.x - feet.x) / (height * UNIT), y: ((feet.y - p.y) / height - MIDDLE) / UNIT });
const onPage = (p: Point, { feet, height }: Stood): Point => ({ x: feet.x + p.x * height * UNIT, y: feet.y - (MIDDLE + p.y * UNIT) * height });

/** His free arm in his own units: its shoulder, and where its hand is as he stands. */
const SHOULDER = { x: 0.18, y: 0.28 }, RESTS = { x: 0.265, y: -0.035 };
/** Where the hand is as he draws back and as he lets go: how far round from straight down, away from the Beast over 0, and how far out. */
const BACK = { turn: 0.95, out: 0.31 }, LETS = { turn: -1.25, out: 0.33 }, AFTER = { turn: -1.95, out: 0.31 };
const swung = (turn: number, out: number): Point => ({ x: SHOULDER.x + out * Math.sin(turn), y: SHOULDER.y - out * Math.cos(turn) });
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Where his body goes with it, in his own units: a little to the rail, back, and after the lock. */
export const leansAt = (t: number): number => -0.12 * trip(t, 0, THROW.plucks, THROW.plucks + 40, THROW.back) - 0.1 * swell(t, THROW.back, THROW.lets, THROW.ms);

/** Where his hand is `t` ms in, for a lock at `lock`, both from his middle in his own units, and how far it is out of its rest, 0 to 1; as far as the lock while that is on the rail, where his arm only points to it (big/doorman.ts). */
export function handAt(t: number, lock: Point): Point & { readonly held: number } {
  if (t < THROW.plucks) {
    const k = ease(t, 0, THROW.plucks);
    return { x: mix(RESTS.x, lock.x, k), y: mix(RESTS.y, lock.y, k), held: ease(t, 0, 120) };
  }
  const from = { turn: Math.atan2(lock.x - SHOULDER.x, SHOULDER.y - lock.y), out: Math.hypot(lock.x - SHOULDER.x, lock.y - SHOULDER.y) };
  // The lock is at his glove before that swings past his feet.
  const back = ease(t, THROW.plucks, THROW.back), short = ease(t, THROW.plucks, THROW.plucks + 100);
  const thrown = Math.min(1, Math.max(0, (t - THROW.back) / (THROW.lets - THROW.back))) ** 2, after = ease(t, THROW.lets, THROW.lets + 150);
  const at = swung(mix(mix(mix(from.turn, BACK.turn, back), LETS.turn, thrown), AFTER.turn, after), mix(mix(mix(from.out, BACK.out, short), LETS.out, thrown), AFTER.out, after));
  return { ...at, held: 1 - ease(t, THROW.lets + 120, THROW.ms) };
}

export type LockAt = Point & {
  /** Turned, in degrees, as the page turns. */
  readonly turn: number;
  /** How large, 1 as it hangs on the rail: it comes nearer to whoever looks. */
  readonly big: number;
};
/** How large it is as it lands, and lies. */
const NEAR = 1.9;

/** Where the lock is `t` ms in: on the rail as it `hangs`, in his hand, through the air, off the Beast and on the floor beside him. */
export function lockAt(t: number, hangs: LockAt, him: Stood, beast: Stood): LockAt {
  if (t <= THROW.plucks) return hangs;
  const rail = fromHim(hangs, him), hand = (at: number): Point => onPage(handAt(at, rail), him);
  if (t <= THROW.lets) {
    const at = hand(t), k = ease(t, THROW.plucks, THROW.lets);
    return { ...at, turn: mix(hangs.turn, -70, k), big: mix(1, 1.35, k) };
  }
  const from = hand(THROW.lets), high = beast.height;
  const hit = { x: beast.feet.x + 0.14 * high, y: beast.feet.y - 0.52 * high }, floor = { x: beast.feet.x + 0.36 * high, y: beast.feet.y - 0.02 * high };
  if (t <= THROW.lands) {
    const u = (t - THROW.lets) / (THROW.lands - THROW.lets);
    return { x: mix(from.x, hit.x, u), y: mix(from.y, hit.y, u) - 0.3 * high * 4 * u * (1 - u), turn: mix(-70, -500, u), big: mix(1.35, NEAR, u) };
  }
  if (t <= THROW.falls) {
    const u = (t - THROW.lands) / (THROW.falls - THROW.lands);
    return { x: mix(hit.x, floor.x, u * 0.85), y: mix(hit.y, floor.y, u * u), turn: mix(-500, -430, u), big: NEAR };
  }
  // It gives one small hop, and is too heavy for a second.
  const u = Math.min(1, (t - THROW.falls) / (THROW.lies - THROW.falls));
  return { x: mix(hit.x, floor.x, 0.85 + 0.15 * u), y: floor.y - 0.05 * high * 4 * u * (1 - u), turn: mix(-430, -445, u), big: NEAR };
}

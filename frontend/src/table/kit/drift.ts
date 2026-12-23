/**
 * The way of a card while it is read. It never stands: it goes on, slowly and evenly, toward what it is for (its place, whom
 * it is aimed at, its pile), and from there into what it does. Pure sums; `comesUp` in shown.ts moves it, `Announce` in Over.tsx says where to.
 */
import { covered, type Box } from './clear';

/** How it goes, in its game's own hand (`GameModule.drifts`). `slides`: over the table, leaning into its way. `heavy`: straight
 * and level. `floats`: it rolls, as in water. `swings`: it hangs from something above. `blown`: it flutters. */
export type Drifts = 'slides' | 'heavy' | 'floats' | 'swings' | 'blown';

export interface Point { x: number; y: number }
/** Px from where its game stands it: where it begins and where it ends. */
export interface Way { from: Point; to: Point }

/** So much of its own width in a second: every word can be read, and it is seen to go. */
const SPEED = 0.17;
/** It is never through before it is taken down, though a timer comes late. */
export const LATE_MS = 400;
/** How far a card so wide goes in that time. */
export const goesFar = (wide: number, ms: number): number => (SPEED * wide * (ms + LATE_MS)) / 1000;

const STEP = 3;
/** Off the straight way, in degrees, where something lies in it. */
const BENDS = [0, 20, -20, 40, -40, 60, -60, 80, -80, 90, -90, 100, -100];
const CLOSE = 4;

export const middleOf = (b: Box): Point => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

/**
 * From `home` toward `goal`, `px` long, over none of `about` and inside `room`. Where it cannot go so far it begins further back,
 * and where something lies in the way it goes past that; it never goes away from its goal.
 */
export function wayOf(home: Box, goal: Point, about: readonly Box[], room: Box, px: number): Way {
  const at = middleOf(home), far = Math.hypot(goal.x - at.x, goal.y - at.y), ahead = Math.atan2(goal.y - at.y, goal.x - at.x);
  const near = about.map((b): Box => ({ left: b.left - CLOSE, top: b.top - CLOSE, width: b.width + 2 * CLOSE, height: b.height + 2 * CLOSE })), over = covered(home, near) + 1;
  const free = ({ left, top }: Box) => left >= Math.min(room.left, home.left) && top >= Math.min(room.top, home.top)
    && left + home.width <= Math.max(room.left + room.width, home.left + home.width) && top + home.height <= Math.max(room.top + room.height, home.top + home.height)
    && covered({ ...home, left, top }, near) <= over;
  const reach = (angle: number, most: number) => {
    let is = 0;
    while (is + STEP <= most && free({ ...home, left: home.left + Math.cos(angle) * (is + STEP), top: home.top + Math.sin(angle) * (is + STEP) })) is += STEP;
    return is;
  };
  let best = { is: -1, angle: ahead, on: 0, back: 0 };
  for (const bend of BENDS) {
    const angle = ahead + (bend * Math.PI) / 180, on = reach(angle, Math.min(px, bend ? px : far)), back = reach(angle + Math.PI, px - on), is = (on + back * 0.8) * (1 - Math.abs(bend) / 220);
    if (is > best.is + 1) best = { is, angle, on, back };
  }
  const x = Math.cos(best.angle), y = Math.sin(best.angle);
  return { from: { x: -x * best.back, y: -y * best.back }, to: { x: x * best.on, y: y * best.on } };
}

/** What was read and hangs there until it happens goes on for so many px, as fast as it was going and then more and more gently. */
export const hangsOn = (wide: number, px: number) => ({ duration: (1500 * px) / (SPEED * wide), easing: 'cubic-bezier(.3, .45, .6, 1)' });

const INTO = 0.4;
/** Where a card goes in the end that was on its way to `goal`: into that, small, or on its `pile` where it was going there all the time. */
export function endOf(card: Box, goal: Point | null, pile: Box | undefined): Box | undefined {
  if (!goal || (pile && goal.x >= pile.left && goal.x <= pile.left + pile.width && goal.y >= pile.top && goal.y <= pile.top + pile.height)) return pile;
  const [width, height] = [card.width * INTO, card.height * INTO];
  return { left: goal.x - width / 2, top: goal.y - height / 2, width, height };
}

/** The easing of what follows, over `far` px in `ms`: it begins as fast as the card was going, and ends like a thing let fall. */
export function onward(wide: number, far: number, ms: number): string {
  const slope = Math.min(1, (SPEED * wide * ms) / 1000 / Math.max(1, far));
  return `cubic-bezier(.45, ${(0.45 * slope).toFixed(3)}, .9, .6)`;
}

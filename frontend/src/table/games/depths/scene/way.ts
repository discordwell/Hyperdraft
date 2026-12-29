/** How a torpedo goes: out of the bow and off at once, slowly at first, then faster and faster. How far it has come is a part of its way, 0 to 1. */
import { type XY } from './maths';

export interface Way {
  at: number;
  /** In parts of its way a second. */
  speed: number;
}

/** While it is not decided who takes it, it goes steadily up to here, which is for as long as an answer mostly needs, then slower and slower. It never
 * stands, and never gets as far as `FAR`, however long somebody thinks. */
const STEADY = 0.36;
const FAR = 0.58;
/** So fast, in parts of its way a second; where they lie close to each other faster, or it would never be out of the tube. */
export const calm = (long: number, phone: boolean): number => Math.min(1.05, Math.max(0.7, (phone ? 300 : 550) / long)); // it is off at once: at half of this it hung before its own bow (2026-12-29)

/** Where it is so many seconds after it has left the tube, as long as nobody has decided. */
export function glide(s: number, speed: number): Way {
  const slows = s * speed - STEADY;
  if (slows <= 0) return { at: s * speed, speed };
  const left = FAR - STEADY, k = left / (left + slows);
  return { at: FAR - left * k, speed: speed * k * k };
}

/** It is decided: from where it is, and as fast as it is, until it strikes after `dur` seconds. `t`: so much of that has gone by, 0 to 1. */
export const run = ({ at, speed }: Way, dur: number, t: number): number => at + speed * dur * t + (1 - at - speed * dur) * t ** 2.1;

/** Its line: level out of the bow, whichever way that looks, and round to who it is meant for. */
export const line = (a: XY, b: XY, dir: 1 | -1): XY => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  return { x: a.x + dir * Math.max(dir * dx * 0.5, Math.abs(dy) * 0.3), y: a.y + dy * 0.06 };
};

/** The line on from here when somebody comes in its way: on as it was going, and round to them; the closer and the more to the side they are, the tighter. */
export const bend = (a: XY, b: XY, an: number): XY => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const far = 0.12 * Math.hypot(dx, dy) + 0.33 * Math.max(0, dx * Math.cos(an) + dy * Math.sin(an));
  return { x: a.x + Math.cos(an) * far, y: a.y + Math.sin(an) * far };
};

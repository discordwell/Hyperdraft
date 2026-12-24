/**
 * A blow in its parts, for everybody who has to do with one: what is seen of it (motion.tsx), what is heard (heard.ts) and
 * the numbers that fly off it all fall on the same moment. Pure.
 */
import type { Beat, Step } from '../types';

/** The kinds of a beat or a step in which its source goes at its target. */
export const LUNGES = /attack|strike|fight/i;

/** In ms from its beginning: it draws back until `winds`, is there at `lands`, stays there until `holds`, and is home at `ms`. */
export interface Swing {
  winds: number;
  lands: number;
  holds: number;
  ms: number;
}

const SWING: Swing = { winds: 110, lands: 200, holds: 265, ms: 520 };
/** Under this a blow has no parts any more that an eye could tell apart. */
const LEAST = 0.55;

/** The parts of a blow that has this long; a quicker pace keeps all of them and makes each shorter. */
export function swingOf(has = SWING.ms): Swing {
  const by = Math.max(LEAST, Math.min(1, has / SWING.ms));
  return { winds: SWING.winds * by, lands: SWING.lands * by, holds: SWING.holds * by, ms: SWING.ms * by };
}

/** What a pace gives a blow in a step that has no beats, as a part of it. */
export const SWINGS = 0.4;

/** When a blow in this beat (or this step, if it has none) lands, in ms after it begins to be shown: as its game says, or as the frame strikes. Null where there is no blow. */
export function landsAt(game: { lands?: (of: Beat | Step, has: number) => number | null | undefined }, of: Beat | Step, has = SWING.ms): number | null {
  return game.lands?.(of, has) ?? (LUNGES.test(String(of.kind ?? '')) ? swingOf(has).lands : null);
}

const at = (x: number, y: number, more: Keyframe): Keyframe => ({ translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, ...more });

/** The one who strikes: back a little, then faster and faster until it is `(x, y)` away, a moment there, and home. */
export function strikes(x: number, y: number, heavy: number, swing: Swing): Keyframe[] {
  const far = Math.hypot(x, y) || 1, back = Math.min(26, far * 0.16) * (0.7 + 0.6 * heavy), ux = x / far, uy = y / far;
  const turns = Math.max(-7, Math.min(7, ux * 7)) * (0.5 + heavy);
  return [
    at(0, 0, { scale: '1', rotate: '0deg', easing: 'cubic-bezier(.2,.7,.3,1)' }),
    at(-ux * back, -uy * back, { scale: String(1.05 + 0.05 * heavy), rotate: `${(-turns).toFixed(1)}deg`, offset: swing.winds / swing.ms, easing: 'cubic-bezier(.7,0,1,.55)' }),
    at(x, y, { scale: String(1.05 + 0.03 * heavy), rotate: `${turns.toFixed(1)}deg`, offset: swing.lands / swing.ms, easing: 'linear' }),
    at(x + ux * 3, y + uy * 3, { scale: '1.02', rotate: `${(turns * 0.8).toFixed(1)}deg`, offset: swing.holds / swing.ms, easing: 'cubic-bezier(.4,0,.2,1)' }),
    at(0, 0, { scale: '1', rotate: '0deg' }),
  ];
}

export const RECOILS_MS = 300;
/** The one who is struck: knocked along the blow at once, and back in its own time. `(ux, uy)`: the way of the blow, one long. */
export function recoils(ux: number, uy: number, heavy: number): Keyframe[] {
  const by = 6 + 24 * heavy, turns = (ux || 0.4) * (2 + 6 * heavy);
  return [
    at(0, 0, { rotate: '0deg', easing: 'cubic-bezier(.05,.8,.2,1)' }),
    at(ux * by, uy * by, { rotate: `${turns.toFixed(1)}deg`, offset: 0.2, easing: 'cubic-bezier(.4,0,.3,1)' }),
    at(-ux * by * 0.15, -uy * by * 0.15, { rotate: `${(-turns * 0.15).toFixed(1)}deg`, offset: 0.68, easing: 'ease-in-out' }),
    at(0, 0, { rotate: '0deg' }),
  ];
}

interface Box { left: number; top: number; width: number; height: number }
/** How far the striker goes: until its edge is in the other's, wherever on the board the two stand. */
export function reach(from: Box, to: Box): { x: number; y: number } {
  const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2, far = Math.hypot(x, y);
  if (!far) return { x: 0, y: 0 };
  const half = (b: Box) => Math.min(b.width / 2 / Math.max(1e-6, Math.abs(x) / far), b.height / 2 / Math.max(1e-6, Math.abs(y) / far));
  const goes = Math.max(far * 0.4, far - (half(from) + half(to)) * 0.78) / far;
  return { x: x * goes, y: y * goes };
}

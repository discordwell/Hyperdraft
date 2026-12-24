/**
 * The end of a match, told as a count: the heads of the two houses come to the window sill with their points, both numbers go
 * up from 0 at one pace, the lower one stops, the other goes on alone, and where that one stops the light answers. So 19 to 18
 * is open to its last moment, and 29 to 8 is not. Plain numbers, for the room, its sound and the time the last page comes.
 */
import { still } from '../../kit/motion';
import type { Step } from '../../types';
import type { CatsBoard } from './types';

/** `comes`: they are on their way to the sill. `counts`. `told`: it is over, and everybody holds their breath. `falls`: what comes of it, and then the last page. */
export type Act = 'comes' | 'counts' | 'told' | 'falls';

export const COMES_MS = 560, HELD_MS = 360, FALLS_MS = 400;
/** Where nothing may move the last page comes after as long as ever. */
const STILL_MS = 2200;
/** A tick for each point, and no more than this for all of them, ms. */
const TICK_MS = 60, LEAST_MS = 250, MOST_MS = 880;

/** Whether the points have decided it: nobody counts where somebody gave up. */
export const isCounted = ({ phase }: Pick<CatsBoard, 'phase'>): boolean => phase === 'over';

/** Both count from the same number: from 0, or from what a sick house is below it. */
export interface Count { from: number; top: number; ms: number }
export function countOf(you: number, foe: number): Count {
  const from = Math.min(0, you, foe), top = Math.max(you, foe);
  return { from, top, ms: top === from ? 0 : Math.min(MOST_MS, LEAST_MS + TICK_MS * (top - from)) };
}
/** When it gets to `n`, ms after it begins: fast at first, and the last ones are waited for. */
export const whenAt = ({ from, top, ms }: Count, n: number): number => (top === from ? 0 : ms * (1 - Math.sqrt(1 - Math.min(1, (n - from) / (top - from)))));
/** How far it has got after so many ms. */
export const countedBy = ({ from, top, ms }: Count, after: number): number => (after >= ms ? top : from + Math.floor((top - from) * (1 - (1 - Math.max(0, after) / ms) ** 2) + 1e-6));

/** Closer than this two ticks are one sound, ms. */
const APART_MS = 48;
/** The numbers that are heard, the last of them always. */
export function heardOf(count: Count): number[] {
  const heard: number[] = [];
  for (let n = count.top; n > count.from; n--) if (!heard.length || whenAt(count, heard[0]) - whenAt(count, n) >= APART_MS) heard.unshift(n);
  return heard;
}

/** How long after the last cat has lain down, or somebody has given up, the last page comes. */
export function endsMs(steps: readonly Step<CatsBoard>[]): number {
  if (still()) return STILL_MS;
  const { board } = steps[steps.length - 1];
  return (isCounted(board) ? COMES_MS + countOf(board.you.score, board.foe.score).ms : 0) + HELD_MS + FALLS_MS;
}

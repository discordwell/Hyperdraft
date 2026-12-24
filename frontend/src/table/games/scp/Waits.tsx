/** While somebody makes up their mind in the corridor, the one who does it and what it is done to show it, a little sooner and a little more
 *  each time. The answer cuts it off, and is seen at once. It tells who is asked and what for, never what they could answer. */
import { useEffect, useRef, type RefObject } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { HANGS } from './Climb';
import type { Scp } from './types';

/** `door`: it is tried; `cloth`: a hand lies on it; `steps`: they shift their feet; `leaves`: somebody has a hand on the lever. */
type Stirs = 'door' | 'cloth' | 'steps' | 'leaves';
const OF: Record<string, Stirs> = { break: 'door', way: 'door', open: 'cloth', take: 'steps', close: 'leaves', leave: 'steps' };
const VOICE: Record<Stirs, string> = { door: 'tries', cloth: 'aim', steps: 'step', leaves: 'lever' };

const AFTER_MS = 70, ROUND_MS = 520, LEAST_MS = 300;
/** The nth time, from 0: how much, and how long until the next. */
export const round = (n: number): { much: number; ms: number } => ({ much: Math.min(1, 0.4 + 0.15 * n), ms: Math.max(LEAST_MS, ROUND_MS * 0.9 ** n) });

/** The crew before an open door while the guards make up their mind about it, as on the ladder (`HANGS`): the first of them leans forward to listen
 *  and stays so for a while, twice; then the others shift their feet. Over and over, and heard the first few times. */
export const listening = (n: number): { first: boolean; ms: number } => ({ first: n % 3 !== 2, ms: HANGS.stirs[n % HANGS.stirs.length] });

const there = (x: number, y: number, turn: number, u: number) => ({ transform: `translate(${(x * u).toFixed(1)}px, ${(y * u).toFixed(1)}px) rotate(${turn.toFixed(2)}deg)` });
const HOME = { transform: 'none' };
const jerks = (by: number, u: number): Keyframe[] => [HOME, there(by, 0, 0, u), there(-0.7 * by, 0, 0, u), there(0.5 * by, 0, 0, u), HOME];

/** Returns what a pressed button says: under a pointer that has not moved it is never seen aimed. */
export function useWaits(own: RefObject<HTMLElement>, u: number, last: boolean, shut: boolean): (kind: string | undefined) => void {
  const { board, table, aimed, marked, sent } = usePlay<Scp>(), meant = useRef<string | null>(null);
  const now = marked ?? aimed;
  if (now && !sent) meant.current = now.kind;
  const thieves = board[board.active].side === 'thieves' ? board.active : board.active === 'you' ? 'foe' : 'you';
  // Yours is on its way; or the other side is asked. Of the thieves only their feet are seen, of the guards the open door.
  const stirs = !board.run || table.lookingBack || table.over ? null : sent ? OF[meant.current ?? ''] ?? null : !table.thinking ? null : thieves === 'foe' ? 'steps' : last ? null : 'leaves';
  useEffect(() => {
    if (!stirs || still()) return;
    let n = 0, timer = 0, moves: Animation[] = [];
    const once = () => {
      const { much, ms } = round(n), all = (of: string) => [...own.current?.querySelectorAll<HTMLElement>(of) ?? []], long = Math.min(ms * 0.8, 380), first = n++ === 0;
      const goes = (of: string, frames: (el: HTMLElement) => Keyframe[], duration = long) => all(of).flatMap((el) => el.animate?.(frames(el), { duration, easing: 'ease-in-out' }) ?? []);
      const leans = (x: number, y: number, turn: number) => goes('.scp-figure[data-main] img', () => [HOME, { ...there(x * much, y * much, turn * much, u), offset: 0.4 }, HOME]);
      moves = stirs === 'door' ? [...leans(38, 6, 4), ...goes('.scp-doorway[data-now] > .scp-leaves', () => jerks(3 + 8 * much, u), long * 0.7)]
        : stirs === 'cloth' ? [...leans(34, 0, 3), ...goes('.scp-doorway[data-now] > .scp-cloth', () => [HOME, { transform: `scale(${1 + 0.05 * much}, 1) skewX(${(first ? 1 : -1.6) * much}deg)`, offset: 0.45 }, HOME], ms)]
        : stirs === 'steps' ? leans(n % 2 ? 12 : 18, -8, n % 2 ? 1.6 : -1)
        : ['l', 'r'].flatMap((side) => goes(`.scp-doorway[data-now] > .scp-leaves .scp-leaf-${side}`, () => { const by = (side === 'l' ? 9 : -9) * much; return [HOME, { transform: `translateX(${by}%)`, offset: 0.35 }, { transform: `translateX(${by * 0.4}%)`, offset: 0.6 }, HOME]; }));
      if (n < 9) say(VOICE[stirs], { gain: -7 + 7 * much, pan: stirs === 'steps' ? -0.35 : 0 });
      timer = window.setTimeout(once, ms);
    };
    timer = window.setTimeout(once, AFTER_MS);
    return () => {
      clearTimeout(timer);
      moves.forEach((m) => m.cancel());
    };
  }, [stirs, own, u]);
  const listens = !!board.run && !last && !table.lookingBack && !table.over && !sent && (thieves === 'foe' ? table.yours : table.thinking) && !shut;
  useEffect(() => {
    if (!listens || still()) return;
    let n = 0, timer = 0, moves: Animation[] = [];
    const once = () => {
      const { first, ms } = listening(n), leans = first ? [HOME, { ...there(24, -5, 2.4, u), offset: 0.28 }, { ...there(21, -4, 2, u), offset: 0.74 }, HOME] : [HOME, { ...there(-10, -5, -2, u), offset: 0.35 }, { ...there(5, 0, 0.8, u), offset: 0.7 }, HOME];
      moves = [...own.current?.querySelectorAll<HTMLElement>(`.scp-figure${first ? '[data-main]' : ':not([data-main])'} img`) ?? []].flatMap((el, i) => el.animate?.(leans, { duration: first ? Math.min(ms * 0.95, 1900) : 780, delay: i * 140, easing: 'ease-in-out' }) ?? []);
      if (n < 5 && moves.length) say('step', { gain: -10, pan: -0.35 });
      n++;
      timer = window.setTimeout(once, ms);
    };
    timer = window.setTimeout(once, 700);
    return () => {
      clearTimeout(timer);
      moves.forEach((m) => m.cancel());
    };
  }, [listens, own, u]);
  return (kind) => {
    if (kind && !sent) meant.current = kind;
  };
}

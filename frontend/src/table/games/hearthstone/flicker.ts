/**
 * What moves on the board when nothing happens: the fire, the dust in the light. All of it moves at once, twelve and a half
 * times a second, as drawn fire does, so that a machine without a graphics card draws the board that often and no more. It
 * stands still while a card is held (one thing moves at a time) unless the fire is what it is held over, and where the
 * person wants no movement.
 */
import { useLayoutEffect, useRef } from 'react';
import { still } from '../../kit/motion';

const EVERY_MS = 80;
const all = new Set<(seconds: number) => void>();
let timer: ReturnType<typeof setInterval> | undefined;

const tick = () => {
  if (document.hidden || (document.querySelector('.t-play[data-holding]') && !document.querySelector('[data-fire=roars]'))) return;
  for (const move of all) move(performance.now() / 1000);
};

/** `move` is called with the time in seconds, over and over, for as long as the thing is on the page. */
export function useFlicker(move: (seconds: number) => void): void {
  const now = useRef(move);
  now.current = move;
  useLayoutEffect(() => { // not `useEffect`: that one ends a moment after the thing is off the page and its ref empty
    if (still()) return;
    const mine = (seconds: number) => now.current(seconds);
    mine(performance.now() / 1000);
    all.add(mine);
    timer ??= setInterval(tick, EVERY_MS);
    return () => {
      all.delete(mine);
      if (all.size) return;
      clearInterval(timer);
      timer = undefined;
    };
  }, []);
}

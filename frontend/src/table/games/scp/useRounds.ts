import { useEffect, useRef } from 'react';
import { still } from '../../kit/motion';

/** While the other side makes up its mind: again and again, a little sooner each time, and heard the first few. It begins with every pause
 *  of theirs, and tells no more than that. */
const FIRST_MS = 220, AGAIN_MS = [780, 700, 630, 570, 520], LATER_MS = 2600;
export function useRounds(on: boolean, once: (nth: number, next: number, heard: boolean) => void) {
  const does = useRef(once);
  does.current = once;
  useEffect(() => {
    if (!on || still()) return;
    let timer = 0, times = 0;
    const again = () => {
      const next = AGAIN_MS[times] ?? LATER_MS;
      does.current(times, next, times++ < AGAIN_MS.length);
      timer = window.setTimeout(again, next);
    };
    timer = window.setTimeout(again, FIRST_MS);
    return () => clearTimeout(timer);
  }, [on]);
}

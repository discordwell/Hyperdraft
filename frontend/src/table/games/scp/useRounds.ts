import { useEffect, useRef } from 'react';
import { still } from '../../kit/motion';

/** While the other side makes up its mind: again and again, a little sooner each time. It begins with every pause of theirs, and tells no more than
 *  that; so the first round is only seen, and the next few are heard, when a pause has become a wait (2026-12-24: 45 sounds a match). */
const FIRST_MS = 220, AGAIN_MS = [780, 700, 630, 570, 520], LATER_MS = 2600;
export function useRounds(on: boolean, once: (nth: number, next: number, heard: boolean) => void) {
  const does = useRef(once);
  does.current = once;
  useEffect(() => {
    if (!on || still()) return;
    let timer = 0, times = 0;
    const again = () => {
      const next = AGAIN_MS[times] ?? LATER_MS;
      does.current(times, next, times > 0 && times < AGAIN_MS.length);
      times++;
      timer = window.setTimeout(again, next);
    };
    timer = window.setTimeout(again, FIRST_MS);
    return () => clearTimeout(timer);
  }, [on]);
}

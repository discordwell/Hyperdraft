/** Whose turn it is comes with the beater of the loom: the beam as wide as the cloth goes over it from whoever's turn has ended, beats once on the hem between
 * the halves, where one reads it, and goes on over the half of whoever weaves now. The light goes with it (`ty-sweep`). */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { still } from '../../kit/motion';
import { jolts } from '../../magic/felt';
import type { Who } from '../../types';

const LANDS = 120; // ms: the frame lets it be heard then

export function TurnSign({ to, words, brief, ms }: { to: Who; words: string; brief: boolean; ms: number }) {
  const own = useRef<HTMLDivElement>(null), [at] = useState(() => { const r = document.querySelector('.ty-seam')?.getBoundingClientRect(); return r ? r.top : window.innerHeight * 0.45; });
  useLayoutEffect(() => {
    if (!words || still() || typeof own.current?.animate !== 'function') return;
    const down = to === 'you' ? 1 : -1, goes = brief ? 0.66 : 0.74, lands = Math.min(0.4, LANDS / ms), rests = Math.min(90 / ms, (goes - lands) * 0.7), far = window.innerHeight * 0.62, y = (px: number) => `translateY(${px * down}px)`;
    own.current.animate([
      { transform: y(-far), opacity: 1, easing: 'cubic-bezier(.45, .1, .9, .7)' }, { transform: y(5), offset: lands, easing: 'ease-out' }, { transform: y(-4), offset: lands + rests * 0.45, easing: 'ease-in-out' },
      { transform: y(0), offset: lands + rests }, { transform: y(4), opacity: 1, offset: goes, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: y(far * 0.8), opacity: 0 },
    ], { duration: ms, fill: 'both' });
    jolts(document.querySelectorAll<HTMLElement>('.ty-woven'), 0, down, brief ? 0.6 : 1.6, LANDS);
  }, [to, words, brief, ms]);
  return words ? <div ref={own} className="ty-beats" data-to={to} style={{ top: at } as CSSProperties} aria-live="polite"><i /><b>{words}</b></div> : null;
}

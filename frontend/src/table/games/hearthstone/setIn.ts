/** A match begins with the two windows of the door: they stay where they were as the door goes, are carried to their places in the
 *  wall and set there, one after the other, and then the fire is lit (`Kiln`). It hides nothing and holds nothing up: the cards come
 *  down meanwhile, and a press ends it. */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { useCovered } from '../../../turning';

type Who = 'you' | 'foe';
/** Where the two stand on the door, and when it was last looked at: once that is over, when the door was left. */
const stood: { ms: number; at: Partial<Record<Who, DOMRect>> } = { ms: -Infinity, at: {} };
const FRESH_MS = 5000;
export function leaveWindow(who?: Who, at?: DOMRect): void {
  stood.ms = performance.now();
  if (who && at) stood.at[who] = at;
}
export const windowsLeft = (): typeof stood.at | null => (performance.now() - stood.ms < FRESH_MS ? stood.at : null);

const CARRIED = 520;
/** Theirs is set this much later. */
const THEN = 110;
/** The window touches its stone at this part of the way; the rest is weight. */
const SET = 0.8;

export function useSetIn(board: RefObject<HTMLElement>): void {
  const covered = useCovered(), way = useRef<Animation[]>([]);
  useLayoutEffect(() => {
    const from = windowsLeft(), all: Animation[] = [];
    if (!from || still() || typeof document.body.animate !== 'function') return;
    const go = (el: Element, frames: Keyframe[], who: Who, ease = 'linear') => {
      const a = el.animate(frames, { duration: CARRIED, delay: who === 'foe' ? THEN : 0, fill: 'backwards', easing: ease });
      a.pause();
      all.push(a);
      return a;
    };
    for (const who of ['you', 'foe'] as const) {
      const hero = board.current?.querySelector<HTMLElement>(`.hs-hero[data-who=${who}]`), to = hero?.getBoundingClientRect(), was = from[who];
      if (!hero || !to?.width || !was?.width) continue;
      const x = was.left + was.width / 2 - to.left - to.width / 2, y = was.top - to.top, k = was.width / to.width;
      hero.style.transformOrigin = '50% 0';
      hero.style.zIndex = '14';
      go(hero, [
        { transform: `translate(${x}px, ${y}px) scale(${k})`, easing: 'cubic-bezier(.5, 0, .5, 1)' },
        { transform: `translate(0, -7px) scale(1.035)`, offset: SET - 0.16, easing: 'cubic-bezier(.6, 0, 1, .6)' },
        { transform: 'none', offset: SET }, { transform: 'translateY(1.5px)', offset: SET + 0.07 }, { transform: 'none' },
      ], who).onfinish = () => { hero.style.removeProperty('z-index'); hero.style.removeProperty('transform-origin'); };
      for (const on of hero.querySelectorAll(':scope > .hs-glass > .hs-on')) go(on, [{ opacity: 0.9 }, { opacity: 0.9, offset: SET }, {}], who);
      for (const gem of hero.querySelectorAll(':scope > .hs-gem')) go(gem, [{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: SET - 0.1 }, { transform: 'scale(1.18)', offset: SET + 0.1 }, { transform: 'none' }], who);
    }
    way.current = all;
    return () => { for (const a of all) a.cancel(); };
  }, [board]);
  useEffect(() => {
    if (covered || !way.current.length) return;
    const all = way.current, end = () => { for (const a of all) if (a.playState !== 'finished') a.finish(); };
    for (const a of all) a.play();
    for (const [voice, after, pan] of [['set', (CARRIED * SET) / 1000, -0.45], ['setLight', (CARRIED * SET + THEN) / 1000, 0.45]] as const) say(voice, { after, pan });
    window.addEventListener('pointerdown', end, { capture: true, once: true });
    return () => window.removeEventListener('pointerdown', end, true);
  }, [covered]);
}

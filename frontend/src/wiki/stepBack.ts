/** The page itself steps back under the wiki, as a whole: it is no picture of it, so it is never out of date, and to go on is only to let it go. */
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { roomNow, stands } from './room';

const STEP_MS = 190;
const EASE = 'cubic-bezier(.3, .9, .3, 1)';
const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `home`: it is the page. `table`: one step back, and what has an entry can be pointed at. `rail`: small on the wiki's rail. */
export function useStepBack(table: RefObject<HTMLElement>, how: 'home' | 'table' | 'rail'): void {
  const before = useRef<Element | null>(null), landing = useRef<ReturnType<typeof setTimeout>>();
  useLayoutEffect(() => {
    const page = table.current;
    if (!page || (how === 'home' && !page.hasAttribute('inert'))) return;
    const { style } = page, move = calm() ? 'none' : `transform ${STEP_MS}ms ${EASE}`;
    clearTimeout(landing.current);
    if (how === 'home') {
      const there = () => {
        style.transform = style.transition = style.clipPath = style.transformOrigin = '';
        delete page.dataset.aside;
      };
      page.removeAttribute('inert');
      style.transition = move;
      style.transform = 'none';
      landing.current = setTimeout(there, calm() ? 0 : STEP_MS + 20);
      if (before.current instanceof HTMLElement && before.current.isConnected) before.current.focus({ preventScroll: true });
      before.current = null;
      return;
    }
    const stand = (moves: boolean) => {
      const { x, y, k } = stands(how, roomNow());
      style.transformOrigin = '0 0';
      style.transition = moves ? move : 'none';
      style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      style.clipPath = `inset(0 round ${(how === 'rail' ? 4 : 10) / k}px)`; // as round as a card, however small it is drawn
    };
    if (!page.hasAttribute('inert')) before.current = document.activeElement;
    page.dataset.aside = how;
    page.setAttribute('inert', '');
    stand(true);
    const again = () => stand(false);
    window.addEventListener('resize', again);
    return () => window.removeEventListener('resize', again);
  }, [table, how]);
  useLayoutEffect(() => () => clearTimeout(landing.current), []);
}

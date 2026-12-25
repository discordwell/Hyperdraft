/** A panel comes out of what it belongs to (the pile that was opened, the card that asks, the button that was pressed) and goes back into it. */
import { useLayoutEffect, type RefObject } from 'react';
import { say } from '../audio';
import { still } from './motion';

const COMES_MS = 190;
const GOES_MS = 150;

const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
/** Where it is when it is no larger than `at`. */
const small = (own: DOMRect, at: DOMRect) => {
  const a = middle(own), b = middle(at);
  return `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${Math.max(0.06, Math.min(0.9, Math.max(at.width / own.width, at.height / own.height)))})`;
};

/**
 * `own`: the panel; `from`: what it belongs to, asked again when it goes (undefined: it rises where it stands). `heard`: what is
 * heard as it comes. The panel is taken off the page at once, so that nothing waits for it: what goes back is only its picture,
 * and not even that where it has been answered (`data-said`).
 */
export function useOpens(own: RefObject<HTMLElement>, from: () => Element | null | undefined, heard?: 'draw' | 'deal'): void {
  useLayoutEffect(() => {
    const it = own.current;
    if (!it) return;
    const moves = typeof it.animate === 'function' && !still(), at = from()?.getBoundingClientRect();
    if (heard) say(heard);
    const comes = moves && at?.width ? it.animate([{ transform: small(it.getBoundingClientRect(), at), opacity: 0.3 }, { opacity: 1, offset: 0.5 }, { transform: 'none' }], { duration: COMES_MS, easing: 'cubic-bezier(.2,.8,.25,1)' }) : null;
    const homes: Element[] = [];
    for (let up: Element | null = it; up; up = up.parentElement) homes.push(up);
    return () => {
      const stood = it.getBoundingClientRect(), to = from()?.getBoundingClientRect();
      comes?.cancel();
      if (!moves || !stood.width || it.dataset.said !== undefined) return;
      queueMicrotask(() => {
        // The page has let go of it, with whatever was around it alone; the board itself is still there, or nobody is here to see it.
        const n = homes.findIndex((h) => h.isConnected), shell = homes[n - 1] as HTMLElement | undefined, home = homes[n];
        if (!shell || !home?.closest('.t-table') || shell.querySelector('.t-board')) return;
        shell.setAttribute('aria-hidden', 'true');
        shell.inert = true;
        shell.classList.add('t-goes');
        it.removeAttribute('role');
        home.append(shell);
        const dense = it.querySelector('[data-taken]') ? 0.35 : 0.9; // what was taken out of it is on its way behind it
        const goes = it.animate([{ transform: 'none', opacity: 1 }, { opacity: dense, offset: 0.5 }, to?.width ? { transform: small(stood, to), opacity: 0 } : { transform: 'translateY(10px)', opacity: 0 }], { duration: GOES_MS, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
        goes.onfinish = goes.oncancel = () => shell.remove();
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

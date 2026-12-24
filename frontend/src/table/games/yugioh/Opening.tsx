/** What somebody new has to know, on two slabs of the court: they come down on it before the cards are dealt, and again when it is asked
 *  for. One picture moves at a time, so that the eye is in one place. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useCovered } from '../../../turning';
import { isAside } from '../../aside';
import { still } from '../../kit/motion';
import { say } from '../../audio';
import { dust, footOf, jolt } from './grit';
import { HIGH, PAGES, WIDE } from './intro';

const FALLS = 230, APART = 190, GOES = 190;

/** How large a picture is: both slabs, their words and the button stand in the window, on a desk between the lives and the decks. On a
 *  low phone it is cut above and below. */
function sizeOf(w: number, h: number): [wide: number, high: number] {
  const wide = Math.round(w > 700 ? Math.max(300, Math.min(WIDE, w * 0.68 / 2 - 50, (h - 410) * 1.88)) : w - 52), whole = (wide * HIGH) / WIDE;
  return [wide, w > 700 ? whole : Math.min(whole, Math.max(84, (h - 474) / 2))];
}
const now = () => sizeOf(window.innerWidth, window.innerHeight);

export function Opening({ onClose }: { onClose: () => void }) {
  const own = useRef<HTMLDivElement>(null), begin = useRef<HTMLButtonElement>(null), goes = useRef(false), covered = useCovered(), [[wide, high], setSize] = useState(now);
  const close = () => {
    if (goes.current) return;
    goes.current = true;
    if (still() || typeof own.current?.animate !== 'function') return onClose();
    say('lay', { gain: 4 });
    own.current.dataset.goes = '';
    setTimeout(onClose, GOES);
  };
  const leave = useRef(close);
  leave.current = close;
  useEffect(() => {
    if (!covered) begin.current?.focus({ preventScroll: true });
  }, [covered]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || isAside()) return;
      e.stopImmediatePropagation();
      leave.current();
    }, fit = () => setSize(now());
    window.addEventListener('keydown', key, true);
    window.addEventListener('resize', fit);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', fit);
    };
  }, []);
  useLayoutEffect(() => {
    if (covered) return; // the page before is still turning away
    const slabs = [...own.current!.querySelectorAll<HTMLElement>('.yg-lesson')], timers: ReturnType<typeof setTimeout>[] = [], calm = still();
    slabs.forEach((slab, i) => {
      const lands = calm ? 0 : FALLS + i * APART;
      say('settles', { after: lands / 1000, gain: -4, pan: i ? 0.25 : -0.25 });
      if (calm || typeof slab.animate !== 'function') return;
      slab.animate([{ transform: 'translateY(-90px) scale(1.07)', opacity: 0, easing: 'cubic-bezier(.5, 0, 1, .6)' }, { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: FALLS, delay: i * APART, fill: 'backwards' });
      timers.push(setTimeout(() => {
        dust(footOf(slab), 0.9);
        jolt([0, 1], 5);
      }, lands));
    });
    if (calm || typeof own.current!.getAnimations !== 'function') return () => timers.forEach(clearTimeout);
    // Each picture goes through once and gives the word to the other.
    const moves = slabs.map((slab) => slab.querySelector('.yg-lesson-shows')!.getAnimations({ subtree: true }));
    moves.flat().forEach((a) => a.pause());
    const show = (i: number) => {
      const long = Math.max(0, ...moves[i].map((a) => Number(a.effect?.getTiming().duration) || 0));
      moves[i].forEach((a) => {
        a.currentTime = 0;
        a.play();
      });
      timers.push(setTimeout(() => show(1 - i), Math.max(1200, long)));
    };
    timers.push(setTimeout(() => show(0), FALLS + APART + 500));
    return () => timers.forEach(clearTimeout);
  }, [covered]);
  return (
    <div ref={own} className="yg-opening" role="dialog" aria-modal="true" aria-label="How it plays" data-waits={covered ? '' : undefined} style={{ '--wide': `${wide}px` } as CSSProperties}>
      <div className="yg-lessons">
        {PAGES.map(({ title, text, Shows }) => (
          <section key={title} className="yg-lesson">
            <div className="yg-lesson-shows" style={{ height: high }} aria-hidden><div style={{ top: (high - (wide * HIGH) / WIDE) * 0.36, scale: String(wide / WIDE) }}><Shows /></div></div>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
      <button ref={begin} type="button" className="yg-begin" onClick={close}>Play</button>
    </div>
  );
}

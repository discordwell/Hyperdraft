/** Nothing happens, and the court is still a place: the shadow of a bird goes over the floor, a leaf comes down the water. Under all stones and
 *  numbers, never while somebody moves something or a thing is told, and nothing of it for whoever wants no motion. */
import { useEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { useCourt } from './Slab';
import type { DuelBoard } from './types';

const BIRD = '<svg viewBox="-104 -60 208 120"><path d="M0-36C6-32 9-24 10-15C34-28 62-26 98-4C76-7 60 1 46 6C33 9 20 9 11 11C10 21 12 30 19 41L0 35L-19 41C-12 30-10 21-11 11C-20 9-33 9-46 6C-60 1-76-7-98-4C-62-26-34-28-10-15C-9-24-6-32 0-36Z"/></svg>';
const LEAF = '<svg viewBox="-20 -12 40 24"><ellipse cx="1" cy="2" rx="17" ry="8" fill="#0d3f66" opacity=".35"/><path d="M-17 0C-8-11 8-10 17-1C8 9-8 9-17 0Z" fill="#d9a13b"/><path d="M-17 0C-8-11 8-10 17-1Z" fill="#f0c765"/><path d="M-19 0L15-1" stroke="#8a5a1c" stroke-width="1.4"/></svg>';
/** One breath, and how long until the next one draws his, from and by so much more, in ms. */
const BREATHES = 1900, BREATHS = [2300, 1500];
const FIRST = 3200, EVERY = [55000, 75000], GLIDES = 3800, DRIFTS = 15000;
/** When something may come by next: about once a minute, however often somebody moved in between (critic-14d, 2026-12-24: every 6 to 11 s). */
let due = 0, came = Math.floor(Math.random() * 4);

export function Rest() {
  const own = useRef<HTMLDivElement>(null), court = useCourt(), { table, hold } = usePlay<DuelBoard>(), calm = !table.coming && !table.busy && !table.over && !table.lookingBack && !hold;
  useEffect(() => {
    const into = own.current;
    if (!calm || !into || still() || typeof into.animate !== 'function') return;
    const { s, W, H } = court, water = court.project(0, 0, 0)[1];
    let timer: ReturnType<typeof setTimeout>, bird: HTMLElement | null = null;
    const thing = (className: string, inside: string) => {
      const made = document.createElement('i');
      made.className = className;
      made.innerHTML = inside;
      into.append(made);
      return made;
    };
    const glides = () => { // from one side to the other, across the water
      const way = came % 4 < 2 ? 1 : -1, up = came % 2 ? 1 : -1, wide = (court.phone ? 330 : 420) * s, y0 = water + up * H * 0.3, y1 = water - up * H * 0.26, x0 = way > 0 ? -wide : W + wide, x1 = way > 0 ? W + wide : -wide, turn = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90;
      const made = bird = thing('yg-bird', BIRD), at = (x: number, y: number) => `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${turn.toFixed(1)}deg)`;
      made.style.width = `${wide}px`;
      made.firstElementChild!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.72)' }, { transform: 'scaleX(1.03)' }, { transform: 'scaleX(.78)' }, { transform: 'scaleX(1)' }], { duration: 1500, delay: 500, easing: 'ease-in-out' });
      const goes = made.animate([{ transform: at(x0, y0) }, { transform: at((x0 + x1) / 2, (y0 + y1) / 2 - H * 0.05), offset: 0.5 }, { transform: at(x1, y1) }], { duration: GLIDES });
      goes.onfinish = goes.oncancel = () => made.remove();
    };
    const drifts = () => {
      if (into.querySelector('.yg-leaf')) return;
      const made = thing('yg-leaf', LEAF), wide = 34 * s * (court.phone ? 1.3 : 1), y = water + 3 * s;
      made.style.width = `${wide}px`;
      const goes = made.animate(Array.from({ length: 13 }, (_, i) => ({ transform: `translate(${(-wide + ((W + 2 * wide) * i) / 12).toFixed(0)}px, ${(y + Math.sin(i * 1.9) * 5 * s).toFixed(1)}px) rotate(${(Math.sin(i * 1.3) * 24).toFixed(0)}deg)`, easing: 'ease-in-out' })), { duration: DRIFTS });
      goes.onfinish = goes.oncancel = () => made.remove();
    };
    const next = () => {
      timer = setTimeout(() => {
        due = performance.now() + EVERY[0] + Math.random() * (EVERY[1] - EVERY[0]);
        if (!document.hidden) (came++ % 3 === 1 ? drifts : glides)();
        next();
      }, Math.max(FIRST, due - performance.now()));
    };
    next();
    return () => {
      clearTimeout(timer);
      const flown = bird;
      if (flown?.isConnected) flown.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => flown.remove();
    };
  }, [calm, court]);
  // Whoever stands there is alive: one after the other they draw breath in their stone, and the light goes over them. Never two at once, and for a moment only:
  // without a graphics card all of a stone is painted again while something in it moves (two pairs of eyes, 29 December 2026: "the table stands like a photograph").
  useEffect(() => {
    if (!calm || still()) return;
    let timer: ReturnType<typeof setTimeout>, last: Element | null = null, moves: Animation[] = [];
    const next = () => {
      timer = setTimeout(() => {
        const all = [...document.querySelectorAll('.yg-mon:not([data-ghost], [data-stands=set]) .yg-paint')], some = all.length > 1 ? all.filter((e) => e !== last) : all, one = some[Math.floor(Math.random() * some.length)], art = one?.querySelector<HTMLElement>('.t-painting');
        if (art && !document.hidden && typeof art.animate === 'function') {
          last = one;
          moves = [
            art.animate([{ scale: '1', translate: '0 0', easing: 'cubic-bezier(.4, 0, .4, 1)' }, { scale: '1.07', translate: '0 -1.6%', offset: 0.42, easing: 'cubic-bezier(.4, 0, .5, 1)' }, { scale: '1', translate: '0 0' }], { duration: BREATHES }),
            art.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.16)', offset: 0.42 }, { filter: 'brightness(1)' }], { duration: BREATHES }),
          ];
        }
        next();
      }, BREATHS[0] + Math.random() * BREATHS[1]);
    };
    next();
    return () => {
      clearTimeout(timer);
      moves.forEach((m) => m.cancel());
    };
  }, [calm]);
  return <div ref={own} className="yg-rest" aria-hidden />;
}

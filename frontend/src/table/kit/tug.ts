/**
 * A thing that cannot be used and is taken hold of all the same: it comes up a hand's breadth, stiffly, and springs back when it is let go; one that is only
 * pressed shakes where it lies. It did not move at all, and a label answered (Clankers, Pokémon; 2026-12-29). A board that says so itself (`data-own-refusal`
 * on its root, and `play.notes`) is left alone.
 */
import { say } from '../audio';
import { still } from './motion';

const MOST = 58, STIFF = 0.42; // px it comes at the most; and how much of a small pull it follows
const HOME_MS = 330, SHAKE_MS = 300;

const own = (el: Element | null | undefined): boolean => !!el?.closest('.t-play')?.querySelector('.t-board [data-own-refusal]');
/** The thing, and the large card that has come up from it under the mouse. */
const parts = (id: string, el: HTMLElement | null): HTMLElement[] => {
  const up = el?.closest('.t-table')?.querySelector<HTMLElement>(`.t-read[data-up][data-of="${CSS.escape(id)}"]`);
  return [el, up].filter((e): e is HTMLElement => !!e);
};

export interface Tug { to: (dx: number, dy: number) => void; lets: () => void }
/** Takes hold of it. Null: it does not move here. */
export function tug(id: string, el: HTMLElement | null): Tug | null {
  if (!el || own(el) || still()) return null;
  let at = { x: 0, y: 0 };
  return {
    to: (dx, dy) => {
      const far = Math.hypot(dx, dy) || 1, comes = MOST * (1 - Math.exp((-STIFF * far) / MOST));
      at = { x: (dx / far) * comes, y: (dy / far) * comes };
      for (const e of parts(id, el)) Object.assign(e.style, { transition: 'none', translate: `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px` }); // a hand's cards glide to where they are told, and would begin anew with every pixel
    },
    lets: () => {
      const { x, y } = at;
      for (const e of parts(id, el)) {
        Object.assign(e.style, { translate: '', transition: '' });
        e.animate?.([{ translate: `${x}px ${y}px`, easing: 'cubic-bezier(.3, 0, .7, .4)' }, { translate: `${-0.16 * x}px ${-0.16 * y}px`, offset: 0.42, easing: 'ease-out' }, { translate: `${0.07 * x}px ${0.07 * y}px`, offset: 0.7 }, { translate: '0 0' }], { duration: HOME_MS });
      }
    },
  };
}

/** Pressed and not pulled, it says no where it lies. `heard`: there is no word to it, which would be heard by itself. */
export function shakes(id: string, el: HTMLElement | null, heard = false): void {
  if (heard) say('refuse');
  if (!el || own(el) || still()) return;
  for (const e of parts(id, el)) e.animate?.([{ translate: '0 0' }, { translate: '-6px -7px', offset: 0.2 }, { translate: '5px -7px', offset: 0.45 }, { translate: '-3px -3px', offset: 0.7 }, { translate: '0 0' }], { duration: SHAKE_MS, easing: 'ease-out' });
}

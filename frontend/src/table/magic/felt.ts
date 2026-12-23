/** What a blow does to whom it hits and to all that lies round it: larger and louder the more it took. */

export type Weight = 'graze' | 'hit' | 'slam';
export const weigh = (n: number, dies = false): Weight => (dies || n >= 5 ? 'slam' : n <= 1 ? 'graze' : 'hit');

/** Gives way along the blow and comes back. Added to how it stands. */
export function gives(el: HTMLElement | null | undefined, dx: number, dy: number, n: number, { after, grow = 1, turn = 1 }: { after: number; grow?: number; turn?: number }): void {
  if (!el || typeof el.animate !== 'function') return;
  const far = Math.hypot(dx, dy) || 1, px = Math.min(46, 11 + n * 5) / grow, x = (dx / far) * px, y = (dy / far) * px, lean = Math.min(13, 3 + n * 1.5) * turn * (dx < 0 ? -1 : 1);
  el.animate([
    { transform: 'none', easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${x}px, ${y}px) rotate(${lean}deg)`, offset: 0.24 },
    { transform: `translate(${-x * 0.28}px, ${-y * 0.28}px) rotate(${-lean * 0.4}deg)`, offset: 0.6 }, { transform: 'none' },
  ], { duration: 260 + Math.min(160, n * 22), delay: after, composite: 'add' });
}

/** The brightest light, for as long as the blow is held. */
export const flares = (el: HTMLElement | null | undefined, from: number, to: number, bright = 2): void => void el?.animate?.([{ filter: `brightness(${bright}) saturate(.6)` }, { filter: `brightness(${bright}) saturate(.6)` }], { delay: from, duration: Math.max(40, to - from) });

/** All that is on the table feels it. A little larger while it does, so that no edge shows. */
export function jolts(all: Iterable<HTMLElement>, dx: number, dy: number, n: number, after: number): void {
  const far = Math.hypot(dx, dy) || 1, px = Math.min(13, 1.5 + n * 1.3), x = (dx / far) * px, y = (dy / far) * px;
  for (const el of all) {
    el.animate?.([
      { transform: 'scale(1.012)' }, { transform: `translate(${x}px, ${y}px) scale(1.016)`, offset: 0.14 }, { transform: `translate(${-x * 0.6}px, ${-y * 0.6}px) scale(1.012)`, offset: 0.36 },
      { transform: `translate(${x * 0.3}px, ${y * 0.3}px) scale(1.007)`, offset: 0.62 }, { transform: 'none' },
    ], { duration: 240 + Math.min(200, n * 20), delay: after });
  }
}

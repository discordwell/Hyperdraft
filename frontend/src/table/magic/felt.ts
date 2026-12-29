/** What a blow does to whom it hits and to all that lies round it: larger and louder the more it took. */
import { fromNow } from '../kit/motion';

/** All that has just been set moving `within` goes by the clock of its sound and its numbers, and not from whenever the browser draws it first: on a busy machine a number fell and the cloth was torn
 * 0.15 s before the one who strikes had moved. To be called at the end of what sets it moving. */
export const onTime = (within: Element | null | undefined): void => within?.getAnimations?.({ subtree: true }).forEach((a) => { if (a.startTime === null && a.constructor.name === 'Animation') fromNow(a); });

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

/** Before the blow that ends the match everything that has no part in it (`all`) steps back, under a `veil` that has a hole where it will land; when it is over the light comes back, or whatever the CSS says of a match that is lost. */
export function stepsBack(all: Iterable<HTMLElement>, veil: HTMLElement | null | undefined, wind: number, until: number): void {
  const lasts = until + 420, there = (light: Keyframe, dark: Keyframe): Keyframe[] => [light, { ...dark, offset: (wind * 0.6) / lasts }, { ...dark, offset: until / lasts }, {}];
  veil?.animate?.(there({ opacity: 0 }, { opacity: 1 }), { duration: lasts, easing: 'ease-in-out' });
  for (const el of all) el.animate?.(there({ filter: 'none' }, { filter: 'brightness(.36) saturate(.5)' }), { duration: lasts, easing: 'ease-in-out' });
}

/** All that is on the table feels it. `whole`: it is one piece, a little larger while it does so that no edge shows. */
export function jolts(all: Iterable<HTMLElement>, dx: number, dy: number, n: number, after: number, whole = true): void {
  const far = Math.hypot(dx, dy) || 1, px = Math.min(13, 1.5 + n * 1.3), x = (dx / far) * px, y = (dy / far) * px;
  const at = (k: number, grow: number, offset?: number): Keyframe => ({ transform: `translate(${x * k}px, ${y * k}px)${whole ? ` scale(${grow})` : ''}`, offset });
  for (const el of all) el.animate?.([at(0, 1.012), at(1, 1.016, 0.14), at(-0.6, 1.012, 0.36), at(0.3, 1.007, 0.62), at(0, 1)], { duration: 240 + Math.min(200, n * 20), delay: after, composite: 'add' });
}

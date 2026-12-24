/** How the cats of the door come and go: in a bow into a basket and out of it, and theirs behind the hedge. From wherever they are, for the next deck may be pressed while they still run. */
import { moves } from '../act';

export interface Way { x: number; y: number; size: number }
const HOME: Way = { x: 0, y: 0, size: 1 };

/** How far it is from its place just now, and how large. */
function isAt(el: HTMLElement): Way {
  const { translate, scale } = getComputedStyle(el), [x = 0, y = 0] = (translate ?? '').split(' ').map((n) => parseFloat(n) || 0);
  return { x, y, size: parseFloat(scale) || 1 };
}
const put = ({ x, y, size }: Way, lift = 0): Keyframe => ({ translate: `${x.toFixed(1)}px ${(y - lift).toFixed(1)}px`, scale: size.toFixed(3) });

/** Over or behind what it is while it is on its way: said once and not in the keyframes, where it would have the whole page looked at for every picture. */
const over = (el: HTMLElement, z: number) => el.style.setProperty('--over', `${z}`);
/** It is in its own place, as if it had never been away. */
export function rests(el: HTMLElement): void {
  for (const run of el.getAnimations?.() ?? []) run.cancel();
  el.style.removeProperty('--over');
}

interface How { ms: number; delay?: number; high?: number; z?: number; from?: Way; /** It is not to be seen before it starts, or once it is there. */ hides?: 'before' | 'after' }

/** In a bow to where `to` is, from where it is or from `from`; there it stays until something else moves it. */
export function bows(el: HTMLElement, to: Way = HOME, { ms, delay = 0, high = 0, z = 31, from = isAt(el), hides }: How): Animation | null {
  const old = el.getAnimations?.() ?? [], steps = 8;
  over(el, z);
  const run = moves(el, Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, at = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, size: from.size + (to.size - from.size) * t };
    return { ...put(at, high * 4 * t * (1 - t)), opacity: (hides === 'before' && i === 0) || (hides === 'after' && i === steps) ? 0 : 1 };
  }), ms, { delay, fill: 'both', easing: 'cubic-bezier(.35,.1,.6,1)' });
  for (const one of old) one.cancel();
  return run;
}

/** Straight over the floor, each foot before the other (`cats-walks`). */
export function goes(el: HTMLElement, to: Way, ms: number, z: number): Animation | null {
  const from = isAt(el), old = el.getAnimations?.() ?? [];
  over(el, z);
  const run = moves(el, [put(from), put(to)], ms, { fill: 'both', easing: 'linear' });
  for (const one of old) one.cancel();
  return run;
}

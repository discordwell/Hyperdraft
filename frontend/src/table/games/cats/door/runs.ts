/** How the cats of the door come and go: in a bow into a basket and out of it, and theirs behind the hedge. From wherever they are, for the next deck may be pressed while they still run. */
import { lands, moves } from '../act';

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

interface How { ms: number; delay?: number; high?: number; z?: number; from?: Way; /** It is not to be seen before it starts, or once it is there. */ hides?: 'before' | 'after'; easing?: string }

/** In a bow to where `to` is, from where it is or from `from`; there it stays until something else moves it. */
export function bows(el: HTMLElement, to: Way = HOME, { ms, delay = 0, high = 0, z = 31, from = isAt(el), hides, easing = 'cubic-bezier(.35,.1,.6,1)' }: How): Animation | null {
  const old = el.getAnimations?.() ?? [], steps = 8;
  over(el, z);
  const run = moves(el, Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, at = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, size: from.size + (to.size - from.size) * t };
    return { ...put(at, high * 4 * t * (1 - t)), opacity: (hides === 'before' && i === 0) || (hides === 'after' && i === steps) ? 0 : 1 };
  }), ms, { delay, fill: 'both', easing });
  for (const one of old) one.cancel();
  return run;
}

const GATHERS_MS = 190, JUMP_MS = 420;
/**
 * Up on a shelf: it sits (`sits`), is in the air (`leaps`) as long as the jump takes, over the edge and down on it, and sits again. All of it is
 * told to the browser at once, for the page is busy with the match meanwhile, and a cat that waited for the page to sit down hung in the air.
 */
export function jumps(el: HTMLElement, sits: Element, leaps: Element, to: Way, z: number): Animation | null {
  const ms = GATHERS_MS + JUMP_MS, off = GATHERS_MS / ms, turns = (one: Element, before: number) => moves(one, [[0, before], [off, before], [off, 1 - before], [1, 1 - before], [1, before]].map(([offset, opacity]) => ({ offset, opacity })), ms, { fill: 'both' });
  turns(sits, 1);
  turns(leaps, 0);
  lands(sits, 0.4, ms);
  return bows(el, to, { ms: JUMP_MS, delay: GATHERS_MS, high: Math.abs(to.y - isAt(el).y) / 2, z, easing: 'linear' });
}

/** Straight over the floor, each foot before the other (`cats-walks`). */
export function goes(el: HTMLElement, to: Way, ms: number, z: number): Animation | null {
  const from = isAt(el), old = el.getAnimations?.() ?? [];
  over(el, z);
  const run = moves(el, [put(from), put(to)], ms, { fill: 'both', easing: 'linear' });
  for (const one of old) one.cancel();
  return run;
}

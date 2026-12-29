/** One that costs a tribute, and one of 2500 and more, comes down harder than any other: the court falls dark under its shadow, its painting stands
 *  over it, it hangs over its place, and drops; the floor breaks round it in its colour, what it is made of comes up out of the cracks
 *  (element.ts), and all that stands there jumps. */
import { fromNow, still } from '../../kit/motion';
import { cracks } from './cracks';
import { appears, erupts, lightOf, strikesLast } from './element';
import { chips, dust, footOf, jolt } from './grit';
import type { Block, Court } from './layout';
import { paintingOf } from './paintings';
import { FLOOR } from './stone';
import type { Card } from './types';

const GREAT = 2500, KING = 0.72;
/** How great it is: 0 for any that is just laid there, 1 for the greatest. */
export const rank = (card: Card | undefined): number => {
  if (card?.kind !== 'monster' || card.hidden || card.stands === 'set') return 0;
  return Number(card.atk) >= GREAT || (card.tributes ?? 0) > 1 ? 1 : card.tributes ? KING : 0;
};
export const great = (card: Card | undefined): boolean => rank(card) > 0;

/** Who comes to stand now, and out of where: `Passing` writes it before the board changes, and the stone reads it as it is there. */
export const comesOut: { id: string; rect: DOMRect | null } = { id: '', rect: null };

/** How long it is in the air, in ms: brought from somewhere, and let go over its hollow. `beat`: the time there is, where there is a beat. */
export const airOf = (from: DOMRect | null, beat: number): number => (from ? Math.min(600, beat ? beat * 0.56 : 520) : 440);

/** How far into its sound it is there, in s. */
export const FALLS = 0.13;
/** Parts of that: over its place, and from there down. */
const OVER = 0.6, DOWN = 0.8, SETTLES = 200, NIGHT = 620; // the night stays a moment longer, for the light out of the cracks
/** How much nearer to the eye it is up there. */
const UP = 1.38;

/** From `from`, or from where it hangs, up over its place and down. */
export function towers(block: HTMLElement, body: HTMLElement, from: DOMRect | null, s: number, air: number, card: Card): void {
  const at = block.getBoundingClientRect(), top = body.querySelector<HTMLElement>('.yg-top')?.getBoundingClientRect(), court = block.closest('.yg-court');
  if (!court || !at.width || typeof body.animate !== 'function') return;
  const wide = top?.width || at.width, x = from ? from.left + from.width / 2 - at.left - at.width / 2 : 0, y = from ? from.top + from.height / 2 - at.top - at.height / 2 : -20 * s, ms = air + SETTLES, part = air / ms;
  // Up there it is larger, and still all of it inside the court.
  const wall = court.getBoundingClientRect(), wider = (at.width * (UP - 1)) / 2 + 12 * s, aside = Math.max(0, wall.left + wider - at.left) - Math.max(0, at.right + wider - wall.right);
  const room = at.top - wall.top - (at.height * (UP - 1)) / 2, high = Math.max(0, Math.min(118 * s, room - 10 * s));
  const pose = (dx: number, dy: number, sx: number, sy = sx) => ({ translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, scale: `${sx.toFixed(3)} ${sy.toFixed(3)}` });
  fromNow(block.animate([{ zIndex: 40 }, { zIndex: 40 }], { duration: ms }));
  fromNow(body.animate([
    { ...pose(x, y, from ? from.width / wide : 1.03), easing: 'cubic-bezier(.25, .1, .3, 1)' }, { ...pose(aside, -high, UP - 0.03), offset: part * OVER, easing: 'ease-in-out' }, { ...pose(0, -high, UP), offset: part * DOWN, easing: 'cubic-bezier(.7, 0, 1, .7)' },
    { ...pose(0, 0, 1), offset: part, easing: 'ease-out' }, { ...pose(0, 3 * s, 1.075, 0.89), offset: part + (1 - part) * 0.22, easing: 'ease-in-out' }, { ...pose(0, -2 * s, 0.988, 1.022), offset: part + (1 - part) * 0.6 }, pose(0, 0, 1),
  ], { duration: ms }));
  const painting = card.art ? paintingOf(card.art) : null;
  if (painting) fromNow(body.animate([{ opacity: 1 }, { opacity: 1, offset: part * 0.16 }, { opacity: 0, offset: part * 0.3 }, { opacity: 0, offset: part * 0.93 }, { opacity: 1, offset: part * 0.97 }, { opacity: 1 }], { duration: ms })); // it is the figure until it falls
  // Its shadow is on the floor before it is, and grows darker as it falls.
  for (const own of body.querySelectorAll('.yg-shade')) fromNow(own.animate([{ opacity: 0 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }], { duration: air }));
  const lies = document.createElement('i'), night = document.createElement('i');
  lies.className = 'yg-looms';
  night.className = 'yg-nightfall';
  block.prepend(lies);
  court.prepend(night);
  const time = { duration: ms, fill: 'both' } as const;
  fromNow(lies.animate([{ transform: 'scale(.5)', opacity: 0, easing: 'ease-out' }, { transform: 'scale(1.5)', opacity: 0.5, offset: part * OVER }, { transform: 'scale(1.42)', opacity: 0.6, offset: part * DOWN, easing: 'ease-in' }, { transform: 'scale(1)', opacity: 1, offset: part }, { transform: 'scale(1)', opacity: 0 }], time));
  const dark = air / (air + NIGHT), gone = fromNow(night.animate([{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: dark * OVER }, { opacity: 1, offset: dark, easing: 'cubic-bezier(.4, 0, .6, 1)' }, { opacity: 0 }], { duration: air + NIGHT, fill: 'both' }));
  gone.onfinish = gone.oncancel = () => {
    lies.remove();
    night.remove();
  };
  if (painting) appears(court, painting, at, lightOf(card), ms, part);
}

/** It is there. */
export function quakes(court: Court, block: HTMLElement, { x, z, w }: Block, card: Card): void {
  const into = block.closest('.yg-court'), foot = footOf(block);
  if (still() || !into || !foot) return;
  const much = rank(card);
  erupts(card.attribute, foot, much);
  if (card.attribute === 'FIRE') block.querySelector('.yg-shade')?.animate([{ opacity: 1 }, { opacity: 0, offset: 0.12 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], 1050); // fire has light of its own
  if (card.attribute === 'WATER') dust(foot, 0.5); // the frost is to be seen
  else {
    dust(foot, 1.5);
    dust({ ...foot, w: foot.w * 1.5 }, 0.9, 50);
  }
  for (const way of [1, -1]) chips(foot.x + way * foot.w * 0.4, foot.y, [way, -0.15], 0.6, FLOOR[z < 0 ? 'foe' : 'you']);
  jolt([0, 1], 13 * much);
  // Whatever else stands there is thrown up, the nearest highest and first.
  const mid = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [cx, cy] = mid(block);
  for (const other of into.querySelectorAll<HTMLElement>('.yg-block:not([data-ghost])')) {
    const body = other === block ? null : other.querySelector<HTMLElement>('.yg-body'), [ox, oy] = mid(other), far = Math.hypot(ox - cx, oy - cy) / Math.max(1, foot.w), hop = (20 * much * court.s) / Math.max(1, far);
    if (body && hop > 1) fromNow(body.animate([{ translate: '0 0', easing: 'cubic-bezier(.2, .7, .5, 1)' }, { translate: `0 ${-hop}px`, offset: 0.42, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { translate: '0 0' }], { duration: 170 + hop * 5, delay: far * 26 }));
  }
  const split = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), near = Math.sign(z), river = 24;
  split.setAttribute('class', 'yg-split');
  split.style.setProperty('--el', lightOf(card));
  const d = cracks(court, { x, z }, [0.15, 0.95, 1.75, 2.6, 3.35, 4.1, 4.95, 5.7].map((a, i) => ({ a, wide: w * (i % 2 ? 0.075 : 0.1), steps: Math.max(3, Math.round(w / (i % 2 ? 62 : 46))) })), (at) => at * near >= river);
  split.innerHTML = `<path class="yg-ruin-light" d="${d}"/><path d="${d}"/>`;
  into.prepend(split);
  const goes = fromNow(split.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: 1700 }));
  goes.onfinish = goes.oncancel = () => split.remove();
  const wells = document.createElement('i');
  wells.className = 'yg-wells';
  wells.style.setProperty('--el', lightOf(card));
  Object.assign(wells.style, { left: `${foot.x}px`, top: `${foot.y}px`, width: `${foot.w * 3.4}px`, height: `${foot.w * 2.1}px` });
  into.prepend(wells);
  const ebbs = fromNow(wells.animate([{ opacity: 0, scale: '.4' }, { opacity: 1, scale: '1', offset: 0.09 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0, scale: '1.12' }], { duration: 1500 }));
  ebbs.onfinish = ebbs.oncancel = () => wells.remove();
}

/** The blow that ends the match: the court falls dark, and whoever strikes stands as tall as it beside the life and strikes that. `from`: where its stone is, which
 *  is not seen until it is over. Without its painting the stone strikes. */
export function finishes(card: Card | undefined, body: HTMLElement | null, from: { x: number; y: number; w: number }, at: { x: number; y: number; w: number; h: number }, way: -1 | 1, meets: number, whole: number): void {
  const court = document.querySelector('.yg-court'), base = court?.getBoundingClientRect();
  if (!court || !base || typeof court.animate !== 'function') return;
  const night = document.createElement('i'), lit = document.createElement('i'), all = whole + 260;
  night.className = 'yg-nightfall yg-last-night';
  lit.className = 'yg-flash';
  court.prepend(night);
  court.append(lit);
  const goes = fromNow(night.animate([{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: (meets * 0.45) / all }, { opacity: 1, offset: (meets + 90) / all, easing: 'ease-in' }, { opacity: 0 }], { duration: all, fill: 'both' }));
  goes.onfinish = goes.oncancel = () => night.remove();
  const flashes = fromNow(lit.animate([{ opacity: 0 }, { opacity: 0, offset: 0.001 }, { opacity: 0.34, offset: 0.1 }, { opacity: 0 }], { duration: 260, delay: meets - 20, fill: 'both' }));
  flashes.onfinish = flashes.oncancel = () => lit.remove();
  const painting = card?.art ? paintingOf(card.art) : null;
  if (!painting) return;
  strikesLast(court, painting, lightOf(card), from, at, way, whole, meets / whole);
  if (body) fromNow(body.animate([{ opacity: 1 }, { opacity: 0, offset: 0.05 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], { duration: whole + 900 }));
}

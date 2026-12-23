/**
 * What a sign says: an icon, a number, a mark, a place, a button without words. Whatever on the page is no card says what it means with
 * `data-say` (or `title`), and what it is called with `aria-label`: under a pointer at rest and under a held finger that is told on the
 * game's own strip (`Inspect.tsx`). It is looked for by where it is drawn and not by what the pointer hits: much of a board lets that through.
 */
import type { Box } from './clear';

const BIG = 0.3; // of the window: a box as large as that is only what holds the sign, which is drawn by what is in it
const EDGE = { finger: 6, mouse: 2 }; // px around it that still are the sign
const NAMED = 'button, [role=button], [role=switch], [role=img], .t-stat'; // told under a pointer by their name alone; anything else that has only that, under a finger
const NO_SIGN = '[data-hand], [data-thing], [data-look], [role=dialog], [role=radiogroup], h1, h2, h3, .t-board, .t-read *, .t-note *, .t-choice-row, form';
const HUSHED = 'data-titled'; // a title for as long as the mouse is on it (`hushed`)
const PANEL = '.t-sheet, .t-choice, .t-read, .t-shade';

/** What it means, in the game's words. */
export const saidOf = (el: Element): string => (el as HTMLElement).dataset?.say ?? el.getAttribute('title') ?? el.getAttribute(HUSHED) ?? (el.matches('svg') ? el.querySelector(':scope > title')?.textContent : null) ?? '';
export const nameOf = (el: Element): string => el.getAttribute('aria-label') ?? '';
/** Says what it does itself: a button with a word on it. */
const speaks = (el: Element): boolean => /\p{L}{2}/u.test((el as HTMLElement).innerText ?? el.textContent ?? '');

const around = (all: readonly Box[]): Box | null => {
  if (!all.length) return null;
  const left = Math.min(...all.map((b) => b.left)), top = Math.min(...all.map((b) => b.top));
  return { left, top, width: Math.max(...all.map((b) => b.left + b.width)) - left, height: Math.max(...all.map((b) => b.top + b.height)) - top };
};
const vast = (el: Element): boolean => {
  const { width, height } = el.getBoundingClientRect();
  return width * height > window.innerWidth * window.innerHeight * BIG;
};
/** Where a sign is drawn: its own box, or where that is none or the whole board, what lies in it. */
export function boxOf(el: Element, deep = 3): Box | null {
  const { left, top, width, height } = el.getBoundingClientRect(), area = width * height, big = vast(el);
  if (area > 0 && !big) return { left, top, width, height };
  const inside = deep ? around([...el.children].flatMap((c) => boxOf(c, deep - 1) ?? [])) : null;
  return inside ?? (big && saidOf(el) ? { left, top, width, height } : null);
}
export const within = (b: Box, x: number, y: number, edge = EDGE.mouse): boolean => x >= b.left - edge && x <= b.left + b.width + edge && y >= b.top - edge && y <= b.top + b.height + edge;
const shows = (el: Element): boolean => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

/** The sign at a point: of several, the smallest. `isCard`: a thing of this id is told of itself, and with it all the signs it wears, but for one
 * that takes its own touch and says something. */
export function signAt(root: Element, x: number, y: number, touch: boolean, isCard: (id: string) => boolean): HTMLElement | null {
  const top = document.elementFromPoint(x, y);
  if (!top || !root.contains(top)) return null;
  const ofCard = (el: Element) => {
    const at = el.closest<HTMLElement>('[data-thing], [data-look]'), own = el.closest('[data-own-touch][data-say]');
    return !!at && isCard(at.dataset.thing ?? at.dataset.look!) && !(own && at.contains(own));
  };
  if (ofCard(top)) return null;
  const panel = top.closest(PANEL), button = top.closest('button, a');
  if (button && !saidOf(button) && speaks(button)) return null;
  let best: { el: HTMLElement; area: number } | null = null;
  for (const el of root.querySelectorAll<HTMLElement>(`[data-say], [title], [${HUSHED}], [aria-label], svg`)) {
    if (button && !button.contains(el) && !el.contains(button)) continue;
    const said = saidOf(el);
    if (!said && (!nameOf(el) || el.matches(NO_SIGN) || !(touch || el.matches(NAMED)) || (el.matches('button, a, [role=button]') && speaks(el)))) continue;
    if (el.closest(PANEL) !== panel || el.closest('.t-read, .t-note') || ofCard(el)) continue;
    const box = boxOf(el);
    if (!box || !(within(box, x, y, touch ? EDGE.finger : EDGE.mouse) || (el !== top && el.contains(top) && !vast(el))) || !shows(el)) continue; // a part of it may hang out of its box
    const area = box.width * box.height * (said ? 1 : 1.5); // of a number and the plate it stands on, the one that says what it means
    if (!best || area < best.area) best = { el, area };
  }
  return best?.el ?? null;
}

/** The browser's own grey slip does not come beside ours: a title is off its element while the mouse is there. */
export function hushed() {
  const off = new Set<Element>();
  return (on: Element | null) => {
    for (const el of off) {
      if (on && el.contains(on)) continue;
      if (!el.hasAttribute('title')) el.setAttribute('title', el.getAttribute(HUSHED)!);
      el.removeAttribute(HUSHED);
      off.delete(el);
    }
    for (let el = on?.closest('[title]'); el; el = el.parentElement?.closest('[title]')) {
      el.setAttribute(HUSHED, el.getAttribute('title')!);
      el.removeAttribute('title');
      off.add(el);
    }
  };
}

/**
 * What a sign says: an icon, a number, a mark, a place, a button without words. Whatever on the page is no card says what it means with
 * `data-say` (or `title`), and what it is called with `aria-label`: under a pointer at rest and under a held finger that is told on the
 * game's own strip (`Inspect.tsx`). It is looked for by where it is drawn and not by what the pointer hits: much of a board lets that through.
 */
import type { Play } from '../here';
import type { Box } from './clear';

const BIG = 0.3; // of the window: a box as large as that is only what holds the sign, which is drawn by what is in it
const EDGE = { finger: 6, mouse: 2 }; // px around it that still are the sign
const NAMED = 'button, [role=button], [role=switch], [role=img], .t-stat'; // told under a pointer by their name alone
const SMALL = 9000; // square px: so is what is no larger than a number and its icon; an empty place of the board that has only a name tells it to a finger
const NO_SIGN = '[data-hand], [role=dialog], [role=radiogroup], h1, h2, h3, .t-board, .t-read *, .t-note *, .t-choice-row, form';
const HUSHED = 'data-titled'; // a title for as long as the mouse is on it (`hushed`)
const PANEL = '.t-sheet, .t-choice, .t-read, .t-shade';

/** What it means, in the game's words. */
export const saidOf = (el: Element): string => (el as HTMLElement).dataset?.say ?? el.getAttribute('title') ?? el.getAttribute(HUSHED) ?? (el.matches('svg') ? el.querySelector(':scope > title')?.textContent : null) ?? '';
export const nameOf = (el: Element): string => el.getAttribute('aria-label') ?? '';
const named = (el: Element): boolean => /\p{L}/u.test(nameOf(el)); // a bare number tells nobody anything: the place it stands on may
/** Says what it does itself: a button with a word on it, which a pile with "3 left" is not. */
const speaks = (el: Element): boolean => !el.matches('.t-pile') && /\p{L}{2}/u.test((el as HTMLElement).innerText ?? el.textContent ?? '');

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
/** With what hangs out of it, as the number does under a pile. */
export const wholeOf = (el: Element): Box | null => around([boxOf(el), ...[...el.children].map((c) => (vast(c) || !shows(c) ? null : boxOf(c, 1)))].filter((b) => b !== null));
export const within = (b: Box, x: number, y: number, edge = EDGE.mouse): boolean => x >= b.left - edge && x <= b.left + b.width + edge && y >= b.top - edge && y <= b.top + b.height + edge;
const shows = (el: Element): boolean => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

/** Its words and nothing between them: " their capital 22 ". */
const bare = (s: string): string => ` ${(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ')} `;
/** The sign that one stands on: a number on its plate, a picture beside its number. */
const holderOf = (el: Element, says: (el: Element) => boolean): HTMLElement | null => {
  for (let up = el.parentElement; up && !up.matches('.t-board, .t-table, [data-thing], [data-hand]'); up = up.parentElement) if (says(up) && !vast(up)) return up;
  return null;
};
/** It is the plate of this one sign, and not of a row of them. */
const holds = (plate: Element, el: Element): boolean => [...plate.querySelectorAll('[data-say], [title], [aria-label]')].every((e) => e.contains(el) || el.contains(e));
/** What is told of a sign: a number that has only its name, with what the plate under it says of it; and nothing twice. */
export function tellOf(el: Element): { name: string; text: string } {
  const name = nameOf(el), plate = saidOf(el) ? el : holderOf(el, (up) => !!saidOf(up) && holds(up, el)), text = plate ? saidOf(plate) : '';
  return !text || !(bare(name).includes(bare(text)) || bare(text).startsWith(bare(name))) ? { name, text } : { name: '', text };
}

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
  const panel = top.closest(PANEL), button = top.closest('button, a'), itself = !!button && speaks(button);
  let best: { el: HTMLElement; area: number } | null = null;
  for (const el of root.querySelectorAll<HTMLElement>(`[data-say], [title], [${HUSHED}], [aria-label], svg`)) {
    const said = saidOf(el);
    if (button && !button.contains(el) && !(itself ? el === button.parentElement : el.contains(button))) continue;
    if (itself && !said) continue; // its word is on it: only what somebody says about it, on it, in it or right round it
    if (!said && (!named(el) || el.matches(NO_SIGN) || !(touch || el.matches(NAMED) || el.offsetWidth * el.offsetHeight < SMALL) || (el.matches('button, a, [role=button]') && speaks(el)))) continue;
    if (el.closest(PANEL) !== panel || el.closest('.t-read, .t-note') || ofCard(el)) continue;
    const box = boxOf(el);
    if (!box || !(within(box, x, y, touch ? EDGE.finger : EDGE.mouse) || (el !== top && el.contains(top) && !vast(el))) || !shows(el)) continue; // a part of it may hang out of its box
    const area = box.width * box.height * (said ? 1 : 1.5); // of a number and the plate it stands on, the one that says what it means
    if (!best || area < best.area) best = { el, area };
  }
  let at: HTMLElement | null = best?.el ?? null;
  // Of "wood" on "wood: 3", the one that says more.
  for (let up = at; at && up;) {
    up = holderOf(up, (e) => named(e) || !!saidOf(e));
    if (up && bare(`${nameOf(up)} ${saidOf(up)}`).includes(bare(saidOf(at) || nameOf(at)))) at = up;
  }
  return at;
}

/** What the signs a card wears say that `told` of it does not say yet: a sentence each, and mere names (its Tool, its Energy) together in one line. */
export function wornBy(card: Element, told: readonly (string | null | undefined)[]): string[] {
  const all = bare(told.join(' ')), own = [...card.querySelectorAll('[data-say], [title], [data-titled]')].filter((e) => shows(e) && !e.closest('[data-own-touch]')).map(saidOf);
  const more = [...new Set(own)].filter((s) => s && !all.includes(bare(s))), names = more.filter((s) => s.split(/\s+/).length < 4);
  return [...more.filter((s) => !names.includes(s)), names.join(', ')].filter(Boolean);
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

const SIGN = 6000; // square px: one larger than this is a place and no sign
const FREE = 3; // px between it and what is held clear of it
/** What a person who has a card in hand still needs to see, on a small window: where it can go, what it is paid with and the rest of their own numbers, the signs about it, and the buttons. */
export function neededOf({ keys, el }: Pick<Play, 'keys' | 'el'>, board: Element): Box[] {
  const signs = [...board.querySelectorAll<HTMLElement>('[data-say], [title], .t-stat')].filter((e) => !e.closest('[data-thing], [data-place]') && e.offsetWidth * e.offsetHeight < SIGN);
  const mine = keys().filter((key) => key.startsWith('stat:you.')).map(el);
  return [...new Set([...board.querySelectorAll<HTMLElement>('[data-can=spot], .t-controls > *'), ...mine, ...signs])].flatMap((e) => {
    const r = e && !e.closest('[data-hand]') ? e.getBoundingClientRect() : null;
    return r?.width ? { left: r.left - FREE, top: r.top - FREE, width: r.width + 2 * FREE, height: r.height + 2 * FREE } : [];
  });
}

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
const NO_SIGN = '[data-hand], [role=dialog], [role=radiogroup], h1, h2, h3, .t-board, .t-read *, .t-note *, .t-choice-row, form, .t-record, .t-record *, .t-record-guest, .t-record-deck'; // (the marks of your matches tell of themselves: `YourRecord.tsx`)
const HUSHED = 'data-titled'; // a title for as long as the mouse is on it (`hushed`)
const PANEL = '.t-sheet, .t-choice, .t-read, .t-shade, .t-ending'; // what lies over the board: nothing behind it is told of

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
const small = (el: Element): boolean => {
  const { width, height } = el.getBoundingClientRect();
  return width * height < SMALL;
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
export const shows = (el: Element): boolean => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

/** Its words and nothing between them: " their capital 22 ". */
const bare = (s: string): string => ` ${(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ')} `;
/** The sign that one stands on: a number on its plate, a picture beside its number. */
const holderOf = (el: Element, says: (el: Element) => boolean): HTMLElement | null => {
  for (let up = el.parentElement; up && !up.matches('.t-board, .t-table, [data-thing], [data-hand]'); up = up.parentElement) if (says(up) && !vast(up)) return up;
  return null;
};
/** It is the plate of this one sign, and not of a row of them. */
const holds = (plate: Element, el: Element): boolean => [...plate.querySelectorAll('[data-say], [title], [aria-label]')].every((e) => e.contains(el) || el.contains(e));
/** The words that carry what is said. */
const wordsOf = (s: string): string[] => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !/^(it|this|that|the|an?)$/.test(w));
const sentencesOf = (s: string): string[] => s.match(/[^.!?\n]+[.!?]*\s*/g) ?? [];
/** What is told says it too, each sentence of it in one of its own, in whatever order. */
export const saidIn = (what: string, told: string): boolean => {
  const there = sentencesOf(told).map((one) => new Set(wordsOf(one)));
  return sentencesOf(what).every((one) => there.some((has) => wordsOf(one).every((w) => has.has(w))));
};
const counted = (s: string): string => s.replace(/\b1 cards\b/g, '1 card');
/** The one number (or picture with a name) that stands on a plate. */
const numberIn = (plate: Element): string => {
  const all = [...plate.querySelectorAll('[aria-label]')].filter((e) => named(e) && shows(e));
  return all.length === 1 ? nameOf(all[0]) : '';
};
const numbersOf = (s: string): string[] => s.match(/\d+/g) ?? [];
/** Without its rules: "2 points for each cat" does not say that there are 2 now. */
const countsOf = (text: string): string => sentencesOf(text).filter((one) => !/\beach\b/i.test(one)).join('');
/** The number that stands on a sign, where its sentence does not have it: "1 money." before "It pays for cards", and "Their library: 50." as it is. */
export function numberFirst(name: string, text: string, drawn = ''): string {
  const [, what, count, then = ''] = name.match(/^(.*?)\s+[+−-]?(\d+)(, .*)?$/) ?? [], number = count ?? numbersOf(name)[0];
  if (!number || numbersOf(countsOf(text)).includes(number)) return '';
  if (/:|^[+−-]?\d/.test(name)) return `${name}. `; // a count, though it is drawn as so many matches or in the glass of a gem
  if (!numbersOf(drawn).includes(number)) return '';
  if (!what) return `${name}. `;
  const thing = what.replace(/^(your|their|the \S+['’]s?)\s+/i, '');
  return counted(`${number} ${thing === what ? thing.replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase()) : thing}${then}. `);
}
/** What is told of a sign: its own sentence, or that of the plate its number stands on, with the number before it if it is not in it. One without a sentence has only its name. */
export function tellOf(el: Element): { name: string; text: string } {
  const plate = saidOf(el) ? el : holderOf(el, (up) => !!saidOf(up) && holds(up, el)), name = nameOf(el) || numberIn(el), text = counted(plate ? saidOf(plate) : '');
  if (!name || saidIn(name, countsOf(text))) return { name: '', text };
  const rest = sentencesOf(text);
  while (rest.length && !numbersOf(rest[0]).length && saidIn(rest[0], name)) rest.shift(); // "Their money. It pays for cards", of "Their money 1"
  return rest.length ? { name: '', text: `${numberFirst(name, rest.join(''), (plate ?? el).textContent ?? '')}${rest.join('').trim()}` } : { name: counted(name), text: '' };
}

/** A game says so when another view stands there from now on, as SCP's corridor does for its house. What was read of the last one goes, and nothing
 *  opens again before the mouse has moved on purpose: a hand that has just pressed a cell was pointing at the door behind it, and its sign lay over
 *  what was to be decided there (2026-12-24). A game that never says it notices nothing. */
export const newView = (board: Element | null): void => void board?.dispatchEvent(new CustomEvent('t-view', { bubbles: true }));

export interface Card { id: string; at: HTMLElement }
/** What is told at a point: a sign, or the card whose plate, number or picture is drawn there (`on`: that). */
export type Asked = { sign: HTMLElement } | (Card & { on: Element });
type IsCard = (id: string) => boolean;

/** The card an element belongs to, which is told of with all the signs it wears, but for one that takes its own touch and says something. */
const cardOf = (el: Element, isCard: IsCard): Card | null => {
  const at = el.closest<HTMLElement>('[data-thing], [data-look]'), id = at?.dataset.thing ?? at?.dataset.look, own = el.closest('[data-own-touch][data-say]');
  return at && id !== undefined && isCard(id) && !(own && at.contains(own)) ? { id, at } : null;
};
const tells = (el: Element, touch: boolean): boolean => !el.matches('[data-tells]') && (!!saidOf(el)
  || (named(el) && !el.matches(NO_SIGN) && (touch || el.matches(NAMED) || small(el)) && !(el.matches('button, a, [role=button]') && speaks(el)))); // `told.tsx` tells those: the score stood there in two boxes (Nine Fires, 2026-12-29)

/** All that is drawn at a point, the uppermost first, the signs too that let the pointer through to what lies under them (`data-asked`, kit.css). */
const drawnAt = (root: Element, x: number, y: number): Element[] => {
  root.setAttribute('data-asked', '');
  const all = document.elementsFromPoint?.(x, y) ?? [document.elementFromPoint(x, y)];
  root.removeAttribute('data-asked');
  return all.filter((el): el is Element => !!el && root.contains(el) && !el.closest('.t-read, .t-read-shade, .t-note'));
};

/** Of "wood" on "wood: 3", the one that says more. */
const fuller = (sign: HTMLElement): HTMLElement => {
  let at = sign;
  for (let up: HTMLElement | null = at; up;) {
    up = holderOf(up, (e) => named(e) || !!saidOf(e));
    if (up && bare(`${nameOf(up)} ${saidOf(up)}`).includes(bare(saidOf(at) || nameOf(at)))) at = up;
  }
  return at;
};

/** The sign about a point, where none is drawn right there: of several, the smallest. */
function signAbout(root: Element, top: Element, x: number, y: number, touch: boolean, isCard: IsCard): HTMLElement | null {
  const panel = top.closest(PANEL), button = top.closest('button, a'), itself = !!button && speaks(button);
  // Whoever stands uppermost there with a sentence of its own is meant, however large: not the smaller ground behind it.
  const stands = top.closest<HTMLElement>('[data-thing]'), figure = stands && saidOf(stands) && !vast(stands) && !cardOf(stands, isCard) ? stands : null;
  let best: { el: HTMLElement; area: number } | null = null;
  for (const el of root.querySelectorAll<HTMLElement>(`[data-say], [title], [${HUSHED}], [aria-label], svg`)) {
    const said = saidOf(el);
    if (figure && !figure.contains(el)) continue;
    if (button && !button.contains(el) && !(itself ? el === button.parentElement : el.contains(button))) continue;
    if (itself && !said) continue; // its word is on it: only what somebody says about it, on it, in it or right round it
    if (!tells(el, touch) || el.closest(PANEL) !== panel || el.closest('.t-read, .t-note') || cardOf(el, isCard)) continue;
    const box = boxOf(el);
    if (!box || !(within(box, x, y, touch ? EDGE.finger : EDGE.mouse) || (el !== top && el.contains(top) && !vast(el))) || !shows(el)) continue; // a part of it may hang out of its box
    const area = box.width * box.height * (said ? 1 : 1.5); // of a number and the plate it stands on, the one that says what it means
    if (!best || area < best.area) best = { el, area };
  }
  return best?.el ?? null;
}

/** What is told at a point: the uppermost small sign or card there, and else the sign about it. One that has only a name does not hide the card under it. */
export function toldAt(root: Element, x: number, y: number, touch: boolean, isCard: IsCard): Asked | null {
  const drawn = drawnAt(root, x, y), [top] = drawn;
  if (!top) return null;
  let number: Element | null = null;
  for (const el of drawn) {
    const card = cardOf(el, isCard);
    if (card) return { ...card, on: el };
    if (el.closest(PANEL)) break;
    if (el.matches('[data-own-touch][data-say]')) return { sign: el as HTMLElement };
    if (el.closest('button, a')) break;
    if (el.matches('[data-thing]') && saidOf(el) && !vast(el)) break; // whoever stands there is meant, and not a smaller sign behind them (`signAbout`)
    if (!small(el) || !tells(el, touch) || !shows(el)) continue;
    if (saidOf(el)) return { sign: fuller((number && el.contains(number) ? number : el) as HTMLElement) };
    number ??= el;
  }
  const sign = signAbout(root, top, x, y, touch, isCard);
  return sign && { sign: fuller(sign) };
}

/** The sign nearest to a finger on a card that is held open, where the finger lies on one or right beside it. */
export function signNear(face: Element, x: number, y: number): Element | null {
  const all = [...face.querySelectorAll('[data-say]')].flatMap((el) => { const box = boxOf(el); return box && shows(el) && within(box, x, y, EDGE.finger) ? [{ el, area: box.width * box.height }] : []; });
  return all.sort((a, b) => a.area - b.area)[0]?.el ?? null;
}

/** What a finger's tap asks for where it does nothing else: the card or the sign right under it. */
export function tappedAt(root: Element, x: number, y: number, isCard: IsCard): Asked | null {
  const it = toldAt(root, x, y, true, isCard), box = it && boxOf('sign' in it ? it.sign : it.on);
  return box && within(box, x, y) ? it : null;
}

/** The sign on a card that was pointed at, if it says what it means. */
export function signOn({ at, on }: Card & { on: Element }): Element | null {
  for (let el: Element | null = on; el && el !== at; el = el.parentElement) if (saidOf(el)) return el;
  return null;
}

/** What the signs a card wears say that `told` of it does not say yet: a sentence each; and the words among them that the game explains. A word alone
 * that it does not explain ("wood", on the picture of its price) says nothing there. A number that every card of the game has is marked `data-if-asked`:
 * it is told to whoever points at it and not each time the card is read. */
export function wornBy(card: Element, told: readonly (string | null | undefined)[], explains: Record<string, string>): { lines: string[]; terms: string[] } {
  const all = told.filter(Boolean).join('\n'), own = [...card.querySelectorAll('[data-say], [title], [data-titled]')].filter((e) => shows(e) && !e.closest('[data-own-touch], [data-if-asked]')).map((e) => counted(saidOf(e)));
  const more = [...new Set(own)].filter((s) => s && !saidIn(s, all)), terms = Object.keys(explains).filter((t) => more.some((s) => s.toLowerCase() === t.toLowerCase()));
  const lines = more.filter((s) => /\S\s+\S/.test(s) && !terms.some((t) => t.toLowerCase() === s.toLowerCase())), names = lines.filter((s) => s.split(/\s+/).length < 4);
  return { lines: [...lines.filter((s) => !names.includes(s)), names.join(', ')].filter(Boolean), terms };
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
/** What a person who has a card in hand still needs to see, on a small window: where it can go, what it is paid with and the rest of their own numbers, the signs about it, what the game
 * marks `data-weighed` just then (the rock that has what the card still lacks), and the buttons. */
export function neededOf({ keys, el }: Pick<Play, 'keys' | 'el'>, board: Element): Box[] {
  const signs = [...board.querySelectorAll<HTMLElement>('[data-say], [title], .t-stat')].filter((e) => !e.closest('[data-thing], [data-place]') && e.offsetWidth * e.offsetHeight < SIGN);
  const mine = keys().filter((key) => key.startsWith('stat:you.')).map(el);
  return [...new Set([...board.querySelectorAll<HTMLElement>('[data-can=spot], [data-weighed], .t-controls > *'), ...mine, ...signs])].flatMap((e) => {
    const r = e && !e.closest('[data-hand]') ? (e.querySelector(':scope > [data-core]') ?? e).getBoundingClientRect() : null; // of a place that is larger than what one needs to see of it (`data-core`)
    return r?.width ? { left: r.left - FREE, top: r.top - FREE, width: r.width + 2 * FREE, height: r.height + 2 * FREE } : [];
  });
}

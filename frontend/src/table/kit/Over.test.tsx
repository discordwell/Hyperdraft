import { afterEach, expect, it } from 'vitest';
import { standClear } from './Over';

afterEach(() => { document.body.innerHTML = ''; });

const at = (el: Element, left: number, top: number, width: number, height: number) => { el.getBoundingClientRect = () => new DOMRect(left, top, width, height); };

// Finance on a phone, found in a film of 23 December 2026: Forced Sale was held up over the very Whale it destroys. Its words are hidden there, and a
// hidden box says it lies at 0, 0.
it('a card held up moves off what it is about, though its words are hidden', () => {
  document.body.innerHTML = '<div><div></div><p></p></div>';
  Object.assign(window, { innerWidth: 390, innerHeight: 844 });
  const box = document.body.firstElementChild as HTMLElement;
  at(box, 112, 382, 165, 231);
  at(box.children[0], 112, 382, 165, 231);
  at(box.children[1], 0, 0, 0, 0);
  standClear(box, [new DOMRect(222, 553, 118, 110), new DOMRect(7, 396, 46, 163)]);
  const left = parseFloat(box.style.left), top = parseFloat(box.style.top);
  expect(left > 53 || top + 231 < 396).toBe(true);
  expect(left + 165 <= 222 || top + 231 <= 553).toBe(true);
});

// Pokémon at a desk, in a film of 23 December 2026: Bravery Charm, for one at their back, was held up over their Active for a second and a half.
it('puts its words beside it where only they lie over what it is about, and stays where their cards stand', () => {
  document.body.innerHTML = '<div><div></div><p></p></div>';
  Object.assign(window, { innerWidth: 1728, innerHeight: 930 });
  const box = document.body.firstElementChild as HTMLElement, [face, words] = [...box.children] as HTMLElement[], target = new DOMRect(1470, 450, 120, 190);
  at(box, 1450, 60, 250, 430);
  at(face, 1450, 60, 250, 350);
  words.getBoundingClientRect = () => (box.dataset.beside === undefined ? new DOMRect(1440, 420, 270, 70) : new DOMRect(1190, 340, 250, 70));
  expect({ ...standClear(box, [target]) }).toEqual({ left: 1450, top: 60, width: 250, height: 350 });
  expect([box.dataset.beside, box.style.left]).toEqual(['', '']);
  standClear(box, [new DOMRect(1470, 300, 120, 190)]); // its picture lies over this one as well: it goes aside with all of it
  expect(box.dataset.beside).toBeUndefined();
  expect(parseFloat(box.style.left)).toBeLessThanOrEqual(1470 - 250);
});

// Magic on a phone, in a film of 23 December 2026: No More Lies left the creature it was aimed at, and lay over the hand and the big button.
it('and never moves over your hand', () => {
  document.body.innerHTML = '<div class="t-table"><div class="t-play"><div data-hand></div></div><div id="box"><div></div></div></div>';
  Object.assign(window, { innerWidth: 390, innerHeight: 844 });
  const box = document.querySelector<HTMLElement>('#box')!;
  at(document.querySelector('[data-hand]')!, 0, 667, 390, 130);
  for (const el of [box, box.children[0]]) at(el, 72, 60, 246, 300);
  standClear(box, [new DOMRect(130, 330, 130, 100)]);
  expect(parseFloat(box.style.top || '60') + 300).toBeLessThanOrEqual(667);
});

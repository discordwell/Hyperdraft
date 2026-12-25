/** The door: who is chosen stands there, on the side where they are chosen, and has come while it was dark. */
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import decks from './decks.json';
import { DoorPicture, GUARDS, THIEVES } from './Front';

let calm = false;
beforeEach(() => {
  calm = false;
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(document, 'hidden');
  vi.unstubAllGlobals();
});
const pass = (ms: number) => { for (let at = 0; at < ms; at += 50) act(() => void vi.advanceTimersByTime(50)); };
function door(you: string, foe: string) {
  const page = render(<DoorPicture you={you} foe={foe} />), find = (what: string) => page.container.querySelector(what)!;
  return {
    pick: (y: string, f: string) => page.rerender(<DoorPicture you={y} foe={f} />),
    stands: () => [find('.scp-front').getAttribute('data-guards'), find('.scp-front-guard').getAttribute('src'), find('.scp-front-thief > img').getAttribute('src')],
    gone: () => find('.scp-front').getAttribute('data-gone'),
    near: () => find('.scp-front').getAttribute('data-near'),
  };
}

it('has somebody to stand there for every deck', () => {
  expect([...Object.keys(GUARDS), ...Object.keys(THIEVES)].sort()).toEqual(Object.keys(decks).sort());
  for (const one of [...Object.values(GUARDS), ...Object.values(THIEVES)]) expect(one.src).toMatch(/\.webp/);
});

it('puts the guards above and the thieves below, on the side where each is picked, and they change places in the dark', () => {
  const page = door('corridor', 'graves');
  expect(page.stands()).toEqual(['left', GUARDS.corridor.src, THIEVES.graves.src]);
  page.pick('redrite', 'secondchance');
  expect(page.stands()[0]).toBe('left'); // it only grows dark
  expect(page.gone()).toBe('odd');
  pass(200);
  expect(page.stands()).toEqual(['right', GUARDS.secondchance.src, THIEVES.redrite.src]);
  page.pick('wreckers', 'secondchance');
  expect(page.stands()[2]).toBe(THIEVES.wreckers.src); // whoever comes into the drain has a light of their own
  expect(page.gone()).toBe('odd');
});

it('brings her nearer each time the light goes, and back the fourth time, and lets a page nobody looks at alone', () => {
  const page = door('corridor', 'graves'), seen = [page.near()];
  pass(1700);
  for (let i = 0; i < 4; i++) { seen.push(page.near()); pass(8250); }
  expect(seen).toEqual(['0', '1', '2', '3', '0']);
  const now = page.near();
  Object.defineProperty(document, 'hidden', { configurable: true, value: true });
  pass(60_000);
  expect(page.near()).toBe(now);
});

it('stands still for who wants less motion, and shows at once who is chosen', () => {
  calm = true;
  const page = door('corridor', 'graves');
  pass(30_000);
  expect([page.gone(), page.near()]).toEqual([null, '0']);
  page.pick('serpent', 'nightshift');
  expect(page.stands()).toEqual(['right', GUARDS.nightshift.src, THIEVES.serpent.src]);
});

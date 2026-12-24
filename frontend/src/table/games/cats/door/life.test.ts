import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { layoutOf } from '../layout';
import type { Actor, Cast } from './cast';
import { covers, leaves, uncovers } from './cover';
import { livesIn } from './places';
import { lives } from './life';

vi.mock('../bake', async (real) => ({ ...(await real<object>()), bake: () => Promise.resolve(null) }));
let hidden = false, calm = false;
beforeEach(() => {
  hidden = calm = false;
  let dice = 7;
  vi.spyOn(Math, 'random').mockImplementation(() => (dice = (dice * 16807) % 2147483647) / 2147483647);
  vi.useFakeTimers();
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce') }));
});
afterEach(() => {
  uncovers();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const at = layoutOf(1728, 894);
/** Everybody of one deck, and how many of them have something to do just now. */
function house(): { cast: Cast; busy: () => number; did: () => number } {
  const doing = new Set<string>();
  let did = 0;
  const cast: Cast = new Set(livesIn(at, 'you', 'Couch Empire').map((l): Actor => {
    const el = document.createElement('span');
    el.innerHTML = '<span data-may-stir></span>';
    return { k: l.k, who: 'you', lies: l, x: l.x, y: l.y, flip: false, awake: true, el, turn: 0, looks: () => {}, shows: (act) => {
      if (act) did++;
      if (act) doing.add(l.k);
      else doing.delete(l.k);
    } };
  }));
  return { cast, busy: () => doing.size + [...cast].filter((a) => !doing.has(a.k) && a.el.querySelector('[data-stirs]')).length, did: () => did };
}

it('while one looks something is done on the door, by three at the most', async () => {
  const { cast, busy, did } = house(), ends = lives(cast, document.body, at, () => 'Couch Empire'), many: number[] = [];
  for (let ms = 0; ms < 30_000; ms += 200) {
    await vi.advanceTimersByTimeAsync(200);
    many.push(busy());
  }
  expect(Math.max(...many)).toBeLessThanOrEqual(3);
  expect(many.filter(Boolean).length).toBeGreaterThan(many.length / 2);
  expect(did()).toBeGreaterThan(2);
  ends();
});

it('in the background, and for who wants less motion, nobody does anything and nothing waits to', async () => {
  const { cast } = house();
  hidden = true;
  const ends = lives(cast, document.body, at, () => 'Couch Empire');
  expect(vi.getTimerCount()).toBe(0);
  ends();
  [hidden, calm] = [false, true];
  lives(cast, document.body, at, () => 'Couch Empire')();
  expect(vi.getTimerCount()).toBe(0);
});

it('the room lies over the page until the match stands, and not for ever where none comes', () => {
  const room = document.body.appendChild(document.createElement('div')), over = () => document.querySelector('.cats-cover');
  room.innerHTML = '<canvas></canvas>';
  covers(room);
  expect(over()?.querySelectorAll('canvas')).toHaveLength(1);
  uncovers();
  vi.advanceTimersByTime(1000);
  expect(over()).toBeNull();
  covers(room);
  leaves();
  vi.advanceTimersByTime(7000);
  expect(over()).toBeNull();
});

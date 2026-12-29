import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { asksAgain } from './asksAgain';

let stop: () => void;
beforeEach(() => { vi.useFakeTimers(); stop = asksAgain(); });
afterEach(() => { stop(); vi.useRealTimers(); document.body.replaceChildren(); });

// 29 December 2026, Kindling on the live site: a picture asked for in the seconds of a deploy stayed torn until the page was loaded anew.
it('a picture that did not come is asked for again, stops when it is there, and once more when somebody comes back to the page', () => {
  const img = Object.assign(document.createElement('img'), { src: '/wyrm.webp' }), asked = vi.spyOn(img, 'setAttribute'), times = () => asked.mock.calls.filter(([name]) => name === 'src').length;
  document.body.append(img);
  img.dispatchEvent(new Event('error'));
  expect(img.dataset.torn).toBe('');
  vi.advanceTimersByTime(2000);
  expect(times()).toBe(1);
  for (let i = 0; i < 8; i++) { img.dispatchEvent(new Event('error')); vi.advanceTimersByTime(60_000); }
  const gaveUp = times();
  expect(gaveUp).toBeLessThan(8); // one that is not to be had is not asked for all day
  document.dispatchEvent(new Event('visibilitychange'));
  expect(times()).toBe(gaveUp + 1);
  img.dispatchEvent(new Event('load'));
  vi.advanceTimersByTime(60_000);
  document.dispatchEvent(new Event('visibilitychange'));
  expect([times(), img.dataset.torn]).toEqual([gaveUp + 1, undefined]);
});

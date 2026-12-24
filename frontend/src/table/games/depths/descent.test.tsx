/** What goes down from the door into the match: whatever becomes of that, nobody is left behind it. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { turnsBehind } from '../../../turning';
import { areDown, goDown, leaveDown } from './descent';

vi.mock('../../../turning', () => ({ turnsBehind: vi.fn() }));
const lies = () => document.querySelector('.dp-descent');
const door = () => {
  document.body.innerHTML = '<span class="dp-door"><span class="dp-door-boat"><img /></span><span class="dp-door-boat"><img data-dark="" /></span></span>';
  return document.querySelector<HTMLElement>('.dp-door')!;
};
const TO = [{ x: 300, y: 400, w: 200 }, { x: 900, y: 420, w: 220 }];
let calm = false;
beforeEach(() => {
  calm = false;
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  areDown();
  vi.runAllTimers();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('lies over the page until the table stands, and is gone a moment later', async () => {
  goDown(door(), TO);
  expect(lies()?.querySelectorAll('img')).toHaveLength(2);
  vi.advanceTimersByTime(20_000);
  expect(lies()).not.toBeNull();
  areDown();
  vi.advanceTimersByTime(1000);
  expect(lies()).toBeNull();
});

it('is waited for by nobody who presses', async () => {
  goDown(door(), TO);
  const there = vi.fn();
  void vi.mocked(turnsBehind).mock.lastCall![0]!.then(there);
  await vi.advanceTimersByTimeAsync(100);
  expect(there).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('pointerdown'));
  await vi.advanceTimersByTimeAsync(0);
  expect(there).toHaveBeenCalled();
});

it('goes by itself where nobody speaks of a match any more, and is not there for who wants less motion', () => {
  goDown(door(), TO);
  leaveDown();
  vi.advanceTimersByTime(7000);
  expect(lies()).toBeNull();
  calm = true;
  goDown(door(), TO);
  expect(lies()).toBeNull();
});

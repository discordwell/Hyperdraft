/** From the door into the match: whatever becomes of that, nobody is left behind the likeness of the door, and nobody waits for it who presses. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { turnsBehind } from '../../../turning';
import { arrived, leaves, leftBehind } from './leaves';

vi.mock('../../../turning', () => ({ turnsBehind: vi.fn() }));
vi.mock('./scene/stage', () => ({ paintBackdrop: vi.fn() }));
const lies = () => document.querySelector('.mc-leaves');
const door = () => {
  document.body.innerHTML = '<div class="t-table" data-game="minecraft"><main class="t-door"><div class="mc-door" data-light="night"><div class="mc-door-land"></div></div><button disabled>Regular</button></main></div>';
  return document.querySelector<HTMLElement>('.t-table')!;
};
let calm = false;
beforeEach(() => {
  calm = false;
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  arrived();
  vi.runAllTimers();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('is the door in the light of the morning, and lies over the page until the match stands', () => {
  leaves(door());
  expect(lies()?.querySelector<HTMLElement>('.mc-door')?.dataset.light).toBe('day');
  expect(lies()?.querySelector('button')?.disabled).toBe(false);
  vi.advanceTimersByTime(20_000);
  expect(lies()).not.toBeNull();
  arrived();
  vi.advanceTimersByTime(1000);
  expect(lies()).toBeNull();
});

it('is waited for by nobody who presses', async () => {
  leaves(door());
  const there = vi.fn();
  void vi.mocked(turnsBehind).mock.lastCall![0]!.then(there);
  await vi.advanceTimersByTimeAsync(100);
  expect(there).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('pointerdown'));
  await vi.advanceTimersByTimeAsync(0);
  expect(there).toHaveBeenCalled();
});

it('goes by itself where nobody speaks of a match any more, and is not there for who wants less motion', () => {
  leaves(door());
  leftBehind();
  vi.advanceTimersByTime(7000);
  expect(lies()).toBeNull();
  calm = true;
  leaves(door());
  expect(lies()).toBeNull();
});

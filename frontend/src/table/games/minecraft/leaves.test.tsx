/** From the door into the match (promised 24 December 2026): whatever becomes of that, nobody is left behind the likeness of the door, and nobody waits for it who presses. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { turnsBehind } from '../../../turning';
import { arrived, goInstead, isLaid, leap, leaves, leftBehind } from './leaves';

vi.mock('../../../turning', () => ({ turnsBehind: vi.fn() }));
vi.mock('./scene/stage', () => ({ paintBackdrop: vi.fn(), DROPS_IN: [40, 230], LAND_MS: [250, 440] }));
const lies = () => document.querySelector('.mc-leaves');
const door = () => {
  document.body.innerHTML = '<div class="t-table" data-game="minecraft"><main class="t-door"><div class="mc-door" data-light="night"><div class="mc-door-land"></div></div><div class="t-door-seats">' + ['raider', 'miner'].map((deck) => `<span class="t-seat-face"><span class="mc-leader" data-deck="${deck}"></span></span>`).join('') + '</div><button disabled>Regular</button></main></div>';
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
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('lies over the page until the match stands, and no longer', () => {
  leaves(door());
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

// 29: the chosen two leapt up, and in the tutorial two others came down.
it('into the tutorial go the two who play in it, once', () => {
  const who = () => [...document.querySelectorAll<HTMLElement>('.mc-leaves .mc-leader')].map((e) => e.dataset.deck);
  goInstead(['raider', 'builder']);
  leaves(door());
  expect(who()).toEqual(['raider', 'builder']);
  arrived();
  vi.advanceTimersByTime(1000);
  leaves(door());
  expect(who()).toEqual(['raider', 'miner']);
});

// 25: the match began with nobody there.
describe('the two who lead', () => {
  const to = [{ x: 200, y: 300, falls: 60, high: 90, deck: 'raider' }, { x: 900, y: 300, falls: 60, high: 90, deck: 'miner' }] as const;
  const faces = () => lies()?.querySelectorAll('.t-seat-face').length ?? 0;
  const finish = vi.fn();
  beforeEach(() => {
    finish.mockClear();
    HTMLElement.prototype.animate = (() => ({ finish })) as unknown as typeof HTMLElement.prototype.animate;
    HTMLElement.prototype.getAnimations = () => [{ finish }] as unknown as Animation[];
  });

  it('stand on the land of the match when it is laid, and leave it only when the match shows each of them', () => {
    leaves(door());
    isLaid();
    vi.advanceTimersByTime(900);
    expect(faces()).toBe(2);
    const { after, seen } = leap(to);
    expect(after).toBeGreaterThan(0);
    vi.advanceTimersByTime(after + 1000);
    seen(0);
    seen(0);
    vi.advanceTimersByTime(500);
    expect(faces()).toBe(2);
    seen(1);
    vi.advanceTimersByTime(500);
    expect(lies()).toBeNull();
  });

  it('do not stay for ever where the match never shows them, and are there at once for who presses', () => {
    leaves(door());
    isLaid();
    leap(to);
    window.dispatchEvent(new Event('pointerdown'));
    expect(finish).toHaveBeenCalledTimes(2);
    expect(faces()).toBe(2);
    vi.advanceTimersByTime(5000);
    expect(lies()).toBeNull();
    leaves(door());
    window.dispatchEvent(new Event('pointerdown'));
    isLaid();
    expect(leap(to).after).toBe(0);
    vi.advanceTimersByTime(500);
    expect(lies()).toBeNull();
  });
});

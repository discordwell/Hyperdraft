/** The door of Cats: who lives there goes and comes with the deck, and a match is waited for behind that, never longer for it. */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { turnsBehind } from '../../../../turning';
import type { Deck } from '../../../types';
import { uncovers } from './cover';
import { DoorPicture } from './Home';
import { HOMES } from './places';

vi.mock('../../../../turning', async (real) => ({ ...(await real<object>()), turnsBehind: vi.fn() }));
/** The painter: a picture is done when `paints` says so. */
let paints: () => Promise<null> = async () => null;
vi.mock('../bake', async (real) => ({ ...(await real<object>()), bake: () => paints() }));
const decks = Object.keys(HOMES).map((id) => ({ id, name: id, line: '', makes: [] }) as unknown as Deck);
const door = (you: string, going = false) => <main className="t-door"><DoorPicture you={you} foe="Snack Rush" decks={decks} going={going} /></main>;
const mine = () => document.querySelectorAll('.cats-house[data-who=you] .cats-lives').length;
const count = (deck: string) => { const { head, ...places } = HOMES[deck]; return Object.values(places).flat().length + (head ? 1 : 0); };
let calm = false;
beforeEach(() => {
  calm = false;
  paints = async () => null;
  vi.useFakeTimers();
  vi.stubGlobal('fetch', () => new Promise(() => {}));
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  cleanup();
  uncovers();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.mocked(turnsBehind).mockClear();
});

it('another deck: within a second only its cats are there, however fast one presses', () => {
  const { rerender } = render(door('Couch Empire'));
  expect(mine()).toBe(count('Couch Empire'));
  for (const deck of ['Shadow Cats', 'Naptime Tyrants', "Greg's Diary"]) {
    rerender(door(deck));
    act(() => void vi.advanceTimersByTime(60));
  }
  act(() => void vi.advanceTimersByTime(1000));
  expect(mine()).toBe(count("Greg's Diary"));
});

it('a match that is asked for waits until they are away, and for nobody who presses', async () => {
  const { rerender } = render(door('Couch Empire')), away = vi.fn();
  rerender(door('Couch Empire', true));
  void vi.mocked(turnsBehind).mock.lastCall![0]!.then(away);
  await vi.advanceTimersByTimeAsync(100);
  expect(away).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('pointerdown'));
  await vi.advanceTimersByTimeAsync(0);
  expect(away).toHaveBeenCalled();
});

it('whatever still loads: in the room that lies over the page meanwhile the heads of both houses sit, and nobody hangs in a leap', async () => {
  const runs = new Map<Element, { finish: () => void; commitStyles: () => void }[]>(); // a browser's movements, of which only how they end counts here
  const moving = vi.fn(function (this: HTMLElement, frames: Keyframe[], { duration, fill }: KeyframeAnimationOptions) {
    const run = { effect: { getComputedTiming: () => ({ endTime: duration, iterations: 1 }) }, finished: new Promise(() => {}), cancel() {}, finish() {}, commitStyles: () => void (fill && 'opacity' in frames.at(-1)! && (this.style.opacity = `${frames.at(-1)!.opacity}`)) };
    runs.set(this, [...(runs.get(this) ?? []), run]);
    return run;
  });
  Object.assign(HTMLElement.prototype, { animate: moving, getAnimations: () => [...runs.values()].flat() });
  try {
    const { rerender } = render(door('Couch Empire'));
    rerender(door('Couch Empire', true));
    await vi.advanceTimersByTimeAsync(1000);
    const over = document.querySelector('.cats-cover')!, seen = (what: string) => [...over.querySelectorAll<HTMLElement>(`[data-head] > ${what}`)].map((cat) => cat.style.opacity);
    expect(seen('.cats-waits')).toEqual(['1', '1']);
    expect(seen('.cats-leaps')).toEqual(['0', '0']);
  } finally {
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    delete (HTMLElement.prototype as Partial<HTMLElement>).getAnimations;
  }
});

it('who is at home comes into sight once all are painted, and the page waits for that', async () => {
  let last = () => {};
  const painted = new Promise<null>((done) => { last = () => done(null); });
  paints = () => painted;
  render(door('Couch Empire'));
  await act(() => vi.advanceTimersByTimeAsync(3000));
  expect(document.querySelector('.cats-home')).toHaveAttribute('data-arriving');
  last();
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(document.querySelector('.cats-home')).not.toHaveAttribute('data-arriving');
});

it('a match that does not open: they come home again, and the words are back', () => {
  const { rerender } = render(door('Couch Empire'));
  rerender(door('Couch Empire', true));
  expect(document.querySelector('.t-door')).toHaveAttribute('data-leaves');
  rerender(door('Couch Empire'));
  act(() => void vi.advanceTimersByTime(4000));
  expect(document.querySelector('.t-door')).not.toHaveAttribute('data-leaves');
  expect(turnsBehind).toHaveBeenLastCalledWith(null);
  expect(mine()).toBe(count('Couch Empire'));
});

it('for who wants less motion nobody runs, and the page turns at once', () => {
  calm = true;
  const { rerender } = render(door('Couch Empire'));
  rerender(door('Couch Empire', true));
  expect(document.querySelector('.t-door')).not.toHaveAttribute('data-leaves');
  expect(vi.mocked(turnsBehind).mock.calls.filter(([shut]) => shut)).toEqual([]);
});

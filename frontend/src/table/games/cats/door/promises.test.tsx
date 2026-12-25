/** The door of Cats: who lives there goes and comes with the deck, and a match is waited for behind that, never longer for it (24 December 2026). */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { turnsBehind } from '../../../../turning';
import type { Deck } from '../../../types';
import { covers, leaves, uncovers } from './cover';
import { DoorPicture } from './Home';
import { HOMES } from './places';

vi.mock('../../../../turning', async (real) => ({ ...(await real<object>()), turnsBehind: vi.fn() }));
vi.mock('../bake', async (real) => ({ ...(await real<object>()), bake: async () => null }));
const decks = Object.keys(HOMES).map((id) => ({ id, name: id, line: '', makes: [] }) as unknown as Deck);
const door = (you: string, going = false) => <main className="t-door"><DoorPicture you={you} foe="Snack Rush" decks={decks} going={going} /></main>;
const mine = () => document.querySelectorAll('.cats-house[data-who=you] .cats-lives').length;
const count = (deck: string) => { const { head, ...places } = HOMES[deck]; return Object.values(places).flat().length + (head ? 1 : 0); };
let calm = false;
beforeEach(() => {
  calm = false;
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

it('a match that is asked for waits until they are away, and for nobody who presses; one that does not open has them home again', async () => {
  const { rerender } = render(door('Couch Empire')), away = vi.fn();
  rerender(door('Couch Empire', true));
  void vi.mocked(turnsBehind).mock.lastCall![0]!.then(away);
  await vi.advanceTimersByTimeAsync(100);
  expect(away).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('pointerdown'));
  await vi.advanceTimersByTimeAsync(0);
  expect(away).toHaveBeenCalled();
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

it('the room lies over the page until the match stands, and not for ever where none comes', () => {
  const room = document.body.appendChild(document.createElement('div')), over = () => document.querySelector('.cats-cover');
  room.innerHTML = '<canvas></canvas>';
  covers(room);
  expect(over()?.querySelectorAll('canvas')).toHaveLength(1);
  leaves();
  vi.advanceTimersByTime(7000);
  expect(over()).toBeNull();
  room.remove();
});

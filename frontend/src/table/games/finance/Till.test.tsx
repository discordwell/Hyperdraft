import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move } from '../../types';
import { Till } from './Till';

const borrow = (x: number) => ({ id: `borrow${x}`, kind: 'borrow', label: `Borrow ${x}`, source: 'calf', targets: [], placement: 'pump', x, why_not: null }) as unknown as Move;
const MOVES = [1, 2, 3].map(borrow);
const rest = vi.fn(), make = vi.fn();
/** A Trader in the hand over the pump. The pump is 40 px wide and stands at 100 to 150. */
const at = (more: Partial<Play>) => {
  const els = new Map<string, HTMLElement>();
  const board = { you: { cash: 0, library: 9, empty_draw_costs: 1, discard: [] }, cards: {} };
  const play = {
    game: { Face: () => null }, board, table: { moves: MOVES, yours: true, look: () => Promise.resolve({ ok: false }) }, hold: { source: 'calf', picked: [] }, by: 'drag', aim: 'place:pump', ways: null, sent: false, pointer: { current: { x: 20, y: 120, touch: true } },
    bind: (key: string) => (e: HTMLElement | null) => { if (e) { els.set(key, e); e.getBoundingClientRect = () => new DOMRect(0, 100, 40, 50); } }, el: (key: string) => els.get(key) ?? null,
    open: () => true, standing: () => null, zone: () => [], card: () => undefined, preview: null, lands: null, rest, make, note: () => {}, ...more,
  } as unknown as Play;
  return <Here.Provider value={play}><Till pumping={false} /></Here.Provider>;
};
const goes = (...ys: number[]) => act(() => ys.forEach((clientY) => window.dispatchEvent(new MouseEvent('pointermove', { clientX: 20, clientY }))));
const waits = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const shows = () => rest.mock.calls.filter(([m]) => m).pop()?.[0].x;

beforeEach(() => { vi.useFakeTimers(); vi.clearAllMocks(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); });

// One Debt came after another by the clock: whoever held a Trader there to read what it costs had borrowed twice (a critic on a phone, 2026-12-23).
it('a Trader that lies on the pump borrows one Debt however long it lies there, and one more for each pull', () => {
  const { rerender } = render(at({}));
  waits(8000);
  expect(shows()).toBe(1);
  goes(121, 119, 122);
  waits(3000);
  expect(shows()).toBe(1);
  goes(130, 140);
  expect(shows()).toBe(2);
  goes(120, 140);
  expect(shows()).toBe(3);
  goes(120, 140);
  rerender(at({ ways: MOVES, by: 'click' }));
  expect(make.mock.calls).toEqual([[MOVES[2]]]);
});

it('carried past the pump on its way to the coin it borrows nothing; it does where it comes to lie, or turns to pump', () => {
  render(at({}));
  for (let y = 122; y < 150; y += 4) { goes(y); waits(30); }
  expect(rest).not.toHaveBeenCalled();
  goes(135);
  expect(shows()).toBe(1);
  goes(155);
  expect(shows()).toBe(2);
});

it('let go before anything was seen, it is one Debt; tapped there, one is asked how much', () => {
  const { rerender, unmount } = render(at({}));
  rerender(at({ ways: MOVES, by: 'click' }));
  expect(make.mock.calls).toEqual([[MOVES[0]]]);
  unmount();
  const tapped = render(at({ by: 'tap' }));
  waits(3000);
  tapped.rerender(at({ by: 'tap', ways: MOVES }));
  expect(make).toHaveBeenCalledTimes(1);
  expect(rest).not.toHaveBeenCalled();
});

it('shows which way to pull to one who waits there, until they have pulled once', () => {
  const { container, unmount } = render(at({}));
  waits(1500);
  expect(container.querySelector('.fi-pump em')).not.toBeNull();
  goes(140);
  expect(container.querySelector('.fi-pump em')).toBeNull();
  unmount();
  const again = render(at({}));
  waits(1500);
  expect(again.container.querySelector('.fi-pump em')).toBeNull();
});

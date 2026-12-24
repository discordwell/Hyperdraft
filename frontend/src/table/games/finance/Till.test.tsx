import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move } from '../../types';
import { Till } from './Till';
import { slipDoes } from './Trader';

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

/** On 2026-12-24 a newcomer took up the pump, and then the coin, and brought them to his calf, on the desk and with a finger: nothing moved and nothing was said. */
it.each(['mouse', 'touch'])('the pump and the coin taken up and brought to a Trader do what they do for one that is brought to them, or say why not: %s', (pointerType) => {
  const note = vi.fn(), calf = new DOMRect(300, 0, 100, 60), dove = new DOMRect(500, 0, 100, 60), owl = new DOMRect(700, 0, 100, 60);
  const pay = { ...borrow(1), id: 'repay1', kind: 'repay', placement: 'cash' } as Move, short = { ...pay, id: 'short', source: 'dove', why_not: '1 Cash short' } as Move;
  const board = { phase: 'main', you: { cash: 0, library: 9, empty_draw_costs: 1, discard: [], floor: ['calf', 'dove'] }, foe: { floor: ['owl'] }, cards: { calf: { side: 'you', credit: 3 }, dove: { side: 'you', credit: 2 }, owl: { side: 'foe' } } };
  const stand = new Map<string, HTMLElement>(Object.entries({ calf, dove, owl }).map(([id, r]) => { const e = document.createElement('i'); e.getBoundingClientRect = () => r; return [`thing:${id}`, e] as const; }));
  const play = at({ board, table: { moves: [MOVES[1], MOVES[0], pay, short], yours: true, look: () => Promise.resolve({ ok: false }) }, hold: null, by: null, aim: null, note, look: () => {}, el: (key: string) => stand.get(key) ?? null, open: () => false } as unknown as Partial<Play>);
  const { container } = render(play), up = pointerType === 'mouse' ? 0 : 34; // a finger holds it from below
  const bring = (tool: string, r: DOMRect) => {
    const it = container.querySelector(tool)!, goes = (type: string, x: number, y: number) => fireEvent(it, new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1 }));
    goes('pointerdown', 20, 120);
    goes('pointermove', 60, 100);
    goes('pointermove', r.x + 50, r.y + 30 + up);
    const lit = [...stand].filter(([, e]) => e.dataset.takes !== undefined).map(([id, e]) => id.slice(6) + (e.dataset.takes && '!'));
    goes('pointerup', r.x + 50, r.y + 30 + up);
    fireEvent.click(it);
    return lit;
  };
  expect(bring('.fi-pump', calf)).toEqual(['calf!']);
  expect(rest).toHaveBeenCalledWith(MOVES[0]); // what comes of it is seen before it is let go
  expect(bring('.fi-cash', calf)).toEqual(['calf!']);
  expect(make.mock.calls).toEqual([[MOVES[0]], [pay]]); // one Debt, however many it could take
  expect(note).not.toHaveBeenCalled();
  expect(bring('.fi-pump', dove)).toEqual(['calf']);
  bring('.fi-cash', dove);
  bring('.fi-pump', owl);
  expect(note.mock.calls).toEqual([['Its Credit is used up', 'thing:dove'], ['1 Cash short', 'thing:dove'], ['Only your own Traders borrow for you', 'thing:owl']]);
  expect(make).toHaveBeenCalledTimes(2);
  fireEvent.pointerDown(container.querySelector('.fi-pump')!);
  fireEvent.click(container.querySelector('.fi-pump')!);
  expect(note).toHaveBeenLastCalledWith('Bring a Trader to the pump', 'place:pump');
  expect(stand.get('thing:calf')!.dataset.takes).toBeUndefined();
});

it('a slip says that a touch pays it back, or why it does not; a place for one that a touch borrows', () => {
  const pay = { ...borrow(1), kind: 'repay' } as Move;
  expect(slipDoes(pay)).toBe('A Debt. Touch it to pay it back for 1 Cash.');
  expect(slipDoes({ ...pay, why_not: 'Taken this turn: you can pay it back from the next' } as Move)).toBe('A Debt. Taken this turn: you can pay it back from the next.');
  expect(slipDoes(borrow(2))).toBe('Room for Debt. Touch it to borrow 2: 2 Cash now, and 2 more Attack.');
});

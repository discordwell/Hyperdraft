import { act, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PackCard } from './api';
import { Cards } from './touch';

const NAMES = ['Naga', 'Kari Zev', 'Golem', 'Spider'];
const cards = Object.fromEntries(NAMES.map((name) => [name, { name, cost: '{R}', line: 'Instant', text: '', types: [], value: 1, colors: ['R'], rarity: 'common', art: '/a', face: '/f' } as unknown as PackCard]));
let now: number;

beforeEach(() => {
  now = 10_000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(280); // as wide as in a pack on a phone: it can be read where it lies
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Row({ leafs, pack }: { leafs?: boolean; pack: string }) {
  const [taken, take] = useState<string[]>([]);
  return (
    <Cards cards={cards} came={pack} does={() => '+'} onTap={(name) => take((was) => [...was, name])} onDrop={(name, place) => take((was) => [...was, `${name} to ${place}`])}>
      <div data-leaf={leafs ? '' : undefined}>{NAMES.filter((n) => !taken.includes(n)).map((n) => <i key={n} data-card={n} role="button" aria-label={n} />)}</div>
      <p>{taken.join(', ')}</p>
    </Cards>
  );
}
const point = (el: EventTarget, type: string, x: number, y: number, pointerType: string) =>
  act(() => { el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 }), { pointerId: 1, isPrimary: true, pointerType })); });
const tap = (name: string, x: number, pointerType: string) => {
  const el = screen.getByRole('button', { name });
  for (const type of ['pointerdown', 'pointerup']) point(el, type, x, 300, pointerType);
};
const taken = () => document.querySelector('p')!.textContent;

// The critic, 23 December 2026: the next card slides under the finger, and the second tap of an impatient thumb took that one too, unread.
it('two quick taps on the row of a pack take one card', () => {
  render(<Row leafs pack="1" />);
  tap('Naga', 180, 'touch');
  now += 306;
  tap('Kari Zev', 270, 'touch');
  expect(taken()).toBe('Naga');
  now += 300;
  tap('Kari Zev', 180, 'touch');
  expect(taken()).toBe('Naga, Kari Zev');
});

it('with a mouse the same spot is deaf for as long, and another card is not', () => {
  render(<Row pack="1" />);
  tap('Naga', 100, 'mouse');
  now += 200;
  tap('Kari Zev', 104, 'mouse');
  expect(taken()).toBe('Naga');
  tap('Golem', 600, 'mouse');
  expect(taken()).toBe('Naga, Golem');
});

it('a pack that has only just come is not taken from by the tap that brought it', () => {
  const { rerender } = render(<Row leafs pack="1" />);
  now += 5000;
  rerender(<Row leafs pack="2" />);
  now += 300;
  tap('Naga', 180, 'touch');
  expect(taken()).toBe('');
  now += 300;
  tap('Naga', 180, 'touch');
  expect(taken()).toBe('Naga');
});

it('a card that is held up under the finger comes along when it is pulled', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  document.elementFromPoint = () => document.querySelector('p');
  render(<Row leafs pack="1" />);
  document.querySelector('p')!.dataset.drop = 'mine';
  const naga = screen.getByRole('button', { name: 'Naga' });
  point(naga, 'pointerdown', 180, 300, 'touch');
  act(() => { vi.advanceTimersByTime(500); });
  expect(screen.getByRole('tooltip', { name: 'Naga' })).toBeInTheDocument();
  point(window, 'pointermove', 200, 300, 'touch');
  expect(screen.queryByRole('tooltip')).toBeNull();
  expect(naga).toHaveAttribute('data-lifted');
  point(window, 'pointermove', 200, 500, 'touch');
  point(window, 'pointerup', 200, 500, 'touch');
  expect(taken()).toBe('Naga to mine');
  vi.useRealTimers();
});

// The owner, 23 December 2026: on the page an icon and its number, and pointing at it or holding a finger on it explains it.
it('a finger that stays on a sign is told what it means, and presses nothing', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const pressed = vi.fn();
  render(<div className="t-table"><Cards cards={cards}><button type="button" aria-label="Undo" data-say="Takes back what you changed last." onClick={pressed}>↶</button></Cards></div>);
  const undo = screen.getByRole('button', { name: 'Undo' });
  undo.getBoundingClientRect = () => new DOMRect(100, 100, 40, 40);
  document.elementFromPoint = () => undo;
  point(undo, 'pointerdown', 120, 120, 'touch');
  act(() => { vi.advanceTimersByTime(500); });
  expect(screen.getByRole('tooltip')).toHaveTextContent('Takes back what you changed last.');
  point(undo, 'pointerup', 120, 120, 'touch');
  act(() => undo.click());
  expect(pressed).not.toHaveBeenCalled();
  act(() => undo.click()); // and the next tap is one
  expect(pressed).toHaveBeenCalledOnce();
  vi.useRealTimers();
});

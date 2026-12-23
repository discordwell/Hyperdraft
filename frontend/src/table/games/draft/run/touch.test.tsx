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
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Row({ leafs, pack }: { leafs?: boolean; pack: string }) {
  const [taken, take] = useState<string[]>([]);
  return (
    <Cards cards={cards} came={pack} onTap={(name) => take((was) => [...was, name])} onDrop={() => undefined}>
      <div data-leaf={leafs ? '' : undefined}>{NAMES.filter((n) => !taken.includes(n)).map((n) => <i key={n} data-card={n} role="button" aria-label={n} />)}</div>
      <p>{taken.join(', ')}</p>
    </Cards>
  );
}
const tap = (name: string, x: number, pointerType: string) => {
  const el = screen.getByRole('button', { name }), at = { bubbles: true, clientX: x, clientY: 300, button: 0 };
  act(() => { for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(Object.assign(new MouseEvent(type, at), { pointerId: 1, isPrimary: true, pointerType })); });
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

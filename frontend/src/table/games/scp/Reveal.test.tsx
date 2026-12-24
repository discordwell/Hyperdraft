import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { peekAt } from './Peek';
import { Cloth } from './Reveal';
import { Torn } from './Torn';
import type { Site } from './plan';
import type { Card } from './types';

// On a phone the door hides its curtain, so it had no width, and painting it took the whole page down (2026-12-22).
it('paints no curtain that is out of sight', () => {
  const paint = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
    throw new Error('painted');
  });
  expect(() => render(<Cloth power={1} />)).not.toThrow();
  expect(paint).not.toHaveBeenCalled();
});

// A monster burned two of six cards, and only the history said which (2026-12-24).
it('shows the hand as it was, and marks in it what is burnt', () => {
  const s = { u: 1, w: 1728, h: 890, x: 0, y: 0, phone: false } as Site, find = (id: string) => ({ name: `Card ${id}`, kind: 'job', side: 'thieves', text: '' }) as unknown as Card;
  const { container } = render(<Torn hand={['a', 'b', 'c']} burned={['b', 'c']} s={s} k={1} find={find} />);
  expect([...container.querySelectorAll('.scp-torn > span')].map((card) => card.hasAttribute('data-burns'))).toEqual([false, true, true]);
});

it('hangs the small curtain over its cell, whole on the page', () => {
  const s = { w: 1000, h: 800, phone: false };
  expect(peekAt(s, { x: 450, y: 350, w: 100, h: 100 })).toEqual({ x: 250, y: 200, w: 500, h: 400 });
  expect(peekAt(s, { x: 900, y: 700, w: 100, h: 100 })).toEqual({ x: 476, y: 376, w: 500, h: 400 });
  expect(peekAt(s, { x: 0, y: 0, w: 100, h: 100 })).toMatchObject({ x: 24, y: 24 });
});

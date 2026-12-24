import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PackCard } from './api';
import { Slices, pays } from './piles';

const bolt = { name: 'Lightning Bolt', cost: '{R}', line: 'Instant', text: '', types: [], value: 1, colors: ['R'], rarity: 'common', art: '/api/pic/cube/art/bolt', face: '/api/pic/cube/face/bolt' } as unknown as PackCard;
let come: () => void;

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(130);
  const line = new Promise<void>((ok) => { come = ok; });
  Object.defineProperty(HTMLImageElement.prototype, 'decode', { configurable: true, value: () => line });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLImageElement.prototype, 'decode');
});

// The critic, 23 December 2026: the card one takes was a black sheet until the pile's own picture of it had come, 42 times a draft.
it('shows the card itself in the pile until the picture of its slice has come', async () => {
  const { container } = render(<Slices names={[bolt.name]} cards={{ [bolt.name]: bolt }} across />);
  const slice = container.querySelector('.dr-slice')!, own = () => [...slice.children].find((el) => el.tagName === 'IMG')?.getAttribute('src') ?? '';
  expect(slice).toHaveAttribute('data-bare');
  expect(slice.querySelector('.dr-whole img')?.getAttribute('src')).toContain('/cube/face/bolt');
  expect(own()).toBe('');
  await act(async () => { come(); });
  expect(slice).not.toHaveAttribute('data-bare');
  expect(own()).toContain('/cube/art/bolt');
});

it('knows which cards a deck’s lands pay for', () => {
  const costs = (cost: string) => pays({ ...bolt, cost } as PackCard, { W: 8, R: 9, U: 0 });
  expect(['{R}', '{2}{W}{R}', '{R/W}', '{U/R}', '{X}{R}', '{4}', '', '{U/P}'].filter((c) => !costs(c))).toEqual([]);
  expect(['{U}', '{1}{B}', '{G/U}', '{R}{G}'].filter(costs)).toEqual([]);
});

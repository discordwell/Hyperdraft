import { expect, it } from 'vitest';
import { fit } from './fit';

const DESK = { most: 132, least: 56, gap: 8, head: 27 }, PHONE = { most: 92, least: 44, gap: 5, head: 20 };
const high = (groups: number[], { card, across }: { card: number; across: number }, { gap, head }: typeof DESK) =>
  groups.reduce((sum, n) => sum + Math.ceil(n / across) * (card * 1.4 + gap), 0) + groups.length * head;

it('lays two full graveyards out with every card in view, as wide as that allows', () => {
  for (const groups of [[1], [3, 2], [10, 11], [21, 24]]) {
    const laid = fit(groups, 484, 688, DESK);
    expect(high(groups, laid, DESK)).toBeLessThanOrEqual(688);
    expect(laid.across * (laid.card + 8) - 8).toBeLessThanOrEqual(484);
    expect(laid.card).toBeGreaterThanOrEqual(56);
  }
  expect(fit([1], 484, 688, DESK).card).toBe(132);
  expect(fit([10, 11], 484, 688, DESK).card).toBeGreaterThan(fit([21, 24], 484, 688, DESK).card);
});

it('goes no smaller than a finger can hit, and then as many lie in a line as there is room for', () => {
  const laid = fit([21, 24], 350, 260, PHONE);
  expect(laid.card).toBe(44);
  expect(laid.across).toBe(7);
});

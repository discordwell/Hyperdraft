import { expect, it } from 'vitest';
import { rank } from './towers';
import type { Card } from './types';

/** The critic, 2026-12-24: a Monarch arrived like anybody. Only those of 2500 and more came down from high above. */
it('counts whoever costs a tribute among the great, and two tributes as much as 2500', () => {
  const of = (atk: number, tributes?: number, more: Partial<Card> = {}) => rank({ kind: 'monster', stands: 'atk', atk, tributes, ...more } as unknown as Card);
  expect([of(1900), of(1900, 1) > 0, of(2400, 1) < of(3000, 2), of(3000), of(2800, 2)]).toEqual([0, true, true, 1, 1]);
  expect([of(3000, 2, { stands: 'set' }), of(3000, 2, { hidden: true }), of(3000, 2, { kind: 'trap' }), rank(undefined)]).toEqual([0, 0, 0, 0]);
});

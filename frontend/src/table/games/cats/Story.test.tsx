import { expect, it } from 'vitest';
import { turningOf } from './Story';

/** How far you are ahead after each round, and the round that is named. */
const named = (...stood: number[]) => turningOf(stood.map((n, i) => ({ round: i + 1, swing: n - (stood[i - 1] ?? 0) })), stood[stood.length - 1], stood.length);

it('names the round that decided the match, not a larger one after it', () => {
  expect(named(0, 2, 0, -3, -11, -17, -17, -17, -20, -29)).toBe(5);
});

it('names the round that took the lead away, also when the match stayed open to its last trick', () => {
  expect(named(2, 0, 4, 3, 1, 5, 7, 9, -1, -2)).toBe(9);
});

it('does not name a round the loser made good again', () => {
  expect(named(-8, -6, 1, 3, 0, 2, -4, -6, -7, -9)).toBe(7);
  expect(named(4, 0, 2, 0, 1, 0, 2, 3, 1, 0)).toBeNull();
});
